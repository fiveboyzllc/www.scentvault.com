import { FRAGRANCES } from '../src/data/catalog.ts';

export const SERVER_FREE_SHIPPING_THRESHOLD = 100; // $100+ ships free
export const SERVER_FLAT_SHIPPING_USD = 6; // $6.00 flat shipping under $100
export const MIN_SAMPLE_BUNDLE_COUNT = 3; // Sample bundles must include at least 3 samples

export interface ServerVariantPrice {
  readonly sizeMl: number;
  readonly sizeLabel: string;
  readonly priceUsd: number;
  readonly unitAmountCents: number;
  readonly packCount?: number;
}

export interface ServerCatalogProduct {
  readonly id: string;
  readonly name: string;
  readonly house: string;
  readonly variants: ReadonlyMap<number, ServerVariantPrice>;
}

// Authoritative server-side hardcoded price catalog keyed by product ID.
// Prices are read strictly from here — browser-sent prices or shipping values are never trusted.
const RAW_CATALOG_ENTRIES: Array<[string, ServerCatalogProduct]> = FRAGRANCES.map((item) => {
  const variantMap = new Map<number, ServerVariantPrice>();
  for (const variant of item.variants) {
    variantMap.set(
      variant.sizeMl,
      Object.freeze({
        sizeMl: variant.sizeMl,
        sizeLabel: variant.sizeLabel,
        priceUsd: variant.price,
        unitAmountCents: Math.round(variant.price * 100),
        ...(variant.packCount ? { packCount: variant.packCount } : {}),
      }),
    );
  }
  return [
    item.id,
    Object.freeze({
      id: item.id,
      name: item.name,
      house: item.house,
      variants: variantMap,
    }),
  ];
});

export const SERVER_PRICE_CATALOG: ReadonlyMap<string, ServerCatalogProduct> = new Map(
  RAW_CATALOG_ENTRIES,
);

const NAME_TO_PRODUCT_ID: ReadonlyMap<string, string> = new Map(
  FRAGRANCES.flatMap((item) => [
    [item.name.trim().toLowerCase(), item.id] as const,
    [item.fullName.trim().toLowerCase(), item.id] as const,
  ]),
);

export interface ResolvedOrderItem {
  id: string;
  name: string;
  house: string;
  sizeMl: number;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  unitAmountCents: number;
  lineTotal: number;
  lineTotalCents: number;
  pickedSampleNames?: string[];
  selectedScentNames?: string[];
}

export interface ResolvedCartSuccess {
  ok: true;
  items: ResolvedOrderItem[];
  requestedById: Map<string, number>;
  subtotal: number;
  subtotalCents: number;
  shipping: number;
  shippingCents: number;
  total: number;
  totalCents: number;
}

export interface ResolvedCartError {
  ok: false;
  status: number;
  error: string;
}

export function resolveAuthoritativeCart(
  rawItems: unknown,
  stockMap: ReadonlyMap<string, number>,
): ResolvedCartSuccess | ResolvedCartError {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 25) {
    return { ok: false, status: 400, error: 'Your bag is empty.' };
  }

  const lineItems: ResolvedOrderItem[] = [];
  const requestedById = new Map<string, number>();

  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { ok: false, status: 400, error: 'Invalid bag item.' };
    }

    const record = rawItem as Record<string, unknown>;
    // Intentionally read ONLY product ID, sizeMl, quantity, and selected scent IDs/names.
    // Any client-supplied price, unitPrice, subtotal, shipping, or total fields are ignored.
    const id = typeof record.id === 'string' ? record.id.trim() : '';
    const quantity = Number(record.quantity);
    const sizeMl = Number(record.sizeMl);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return { ok: false, status: 400, error: 'Invalid item quantity.' };
    }

    const product = SERVER_PRICE_CATALOG.get(id);
    if (!product) {
      return { ok: false, status: 400, error: 'A selected fragrance is no longer available.' };
    }

    const variant = Number.isFinite(sizeMl) ? product.variants.get(sizeMl) : undefined;
    if (!variant) {
      return {
        ok: false,
        status: 400,
        error: `Please select a valid bottle or pack size for ${product.name}.`,
      };
    }

    let pickedSampleNames: string[] | undefined;
    let selectedScentNames: string[] | undefined;

    if (variant.packCount !== undefined && variant.packCount > 1) {
      const requiredTotal = Math.max(MIN_SAMPLE_BUNDLE_COUNT, variant.packCount);
      const requiredExtras = requiredTotal - 1;

      const resolvedExtras: string[] = [];
      const seenExtraIds = new Set<string>([product.id]);

      if (Array.isArray(record.pickedSampleIds) && record.pickedSampleIds.length > 0) {
        for (const rawPick of record.pickedSampleIds) {
          const pid = typeof rawPick === 'string' ? rawPick.trim() : '';
          const picked = SERVER_PRICE_CATALOG.get(pid);
          if (!picked || seenExtraIds.has(picked.id)) {
            return {
              ok: false,
              status: 400,
              error: `One of the selected samples for ${product.name} is invalid or duplicated.`,
            };
          }
          seenExtraIds.add(picked.id);
          resolvedExtras.push(picked.name);
        }
      } else if (Array.isArray(record.selectedScentNames) && record.selectedScentNames.length > 0) {
        for (const rawName of record.selectedScentNames) {
          const clean = typeof rawName === 'string' ? rawName.trim().toLowerCase() : '';
          const matchedId = NAME_TO_PRODUCT_ID.get(clean);
          const picked = matchedId ? SERVER_PRICE_CATALOG.get(matchedId) : undefined;
          if (!picked) {
            return {
              ok: false,
              status: 400,
              error: `Unknown scent selected in your ${product.name} sample bundle.`,
            };
          }
          if (picked.id === product.id) continue; // Primary scent already counted once
          if (seenExtraIds.has(picked.id)) {
            return {
              ok: false,
              status: 400,
              error: `Duplicate scent selected in your ${product.name} sample bundle.`,
            };
          }
          seenExtraIds.add(picked.id);
          resolvedExtras.push(picked.name);
        }
      }

      if (1 + resolvedExtras.length < MIN_SAMPLE_BUNDLE_COUNT) {
        return {
          ok: false,
          status: 400,
          error: `Sample bundles must include at least ${MIN_SAMPLE_BUNDLE_COUNT} scents. Please choose ${requiredExtras} other samples for ${product.name}.`,
        };
      }

      if (resolvedExtras.length !== requiredExtras) {
        return {
          ok: false,
          status: 400,
          error: `Please select ${requiredExtras} other samples for your ${product.name} ${variant.packCount}-pack.`,
        };
      }

      pickedSampleNames = resolvedExtras;
      selectedScentNames = [product.name, ...resolvedExtras];
    } else {
      selectedScentNames = [product.name];
    }

    requestedById.set(product.id, (requestedById.get(product.id) ?? 0) + quantity);

    const lineTotalCents = variant.unitAmountCents * quantity;
    lineItems.push({
      id: product.id,
      name: product.name,
      house: product.house,
      sizeMl: variant.sizeMl,
      sizeLabel: variant.sizeLabel,
      quantity,
      unitPrice: variant.priceUsd,
      unitAmountCents: variant.unitAmountCents,
      lineTotal: lineTotalCents / 100,
      lineTotalCents,
      ...(pickedSampleNames ? { pickedSampleNames } : {}),
      selectedScentNames,
    });
  }

  for (const [productId, needed] of requestedById.entries()) {
    const product = SERVER_PRICE_CATALOG.get(productId);
    const available = stockMap.get(productId) ?? 0;
    if (needed > available) {
      return {
        ok: false,
        status: 409,
        error:
          available === 0
            ? `${product?.name ?? 'This fragrance'} is currently out of stock.`
            : `Only ${available} left of ${product?.name ?? 'this fragrance'}. Please lower the quantity.`,
      };
    }
  }

  const subtotalCents = lineItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const freeThresholdCents = SERVER_FREE_SHIPPING_THRESHOLD * 100;
  const shippingCents = subtotalCents >= freeThresholdCents ? 0 : SERVER_FLAT_SHIPPING_USD * 100;
  const totalCents = subtotalCents + shippingCents;

  return {
    ok: true,
    items: lineItems,
    requestedById,
    subtotal: subtotalCents / 100,
    subtotalCents,
    shipping: shippingCents / 100,
    shippingCents,
    total: totalCents / 100,
    totalCents,
  };
}
