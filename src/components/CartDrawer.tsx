import { useEffect } from 'react';
import { Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  FLAT_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  LOW_STOCK_THRESHOLD,
  STORE_TEST_MODE,
  type FragranceItem,
} from '../data/catalog';
import type { CartItem } from '../types';
import { BottleArtwork } from './BottleArtwork';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  catalog: FragranceItem[];
  onClose: () => void;
  onUpdateQty: (id: string, sizeMl: number, delta: number, packKey?: string) => void;
  onRemoveItem: (id: string, sizeMl: number, packKey?: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  catalog,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const resolved = items
    .map((entry) => {
      const product = catalog.find((f) => f.id === entry.id);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.sizeMl === entry.sizeMl) ?? product.variants[0];
      const packKey = entry.pickedSampleIds?.length
        ? [...entry.pickedSampleIds].sort().join(',')
        : undefined;
      const pickedSampleNames = entry.pickedSampleIds
        ?.map((sid) => catalog.find((f) => f.id === sid)?.name)
        .filter((n): n is string => Boolean(n));
      return {
        ...entry,
        packKey,
        pickedSampleNames,
        product,
        sizeLabel: variant.sizeLabel,
        unitPrice: variant.price,
        lineTotal: variant.price * entry.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolved.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const shipping =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const remainingForFree = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);
  const total = Math.round(subtotal + shipping);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#2C241D] bg-[#14110E] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2A221B] px-6 py-4">
          <h2 className="font-serif text-2xl font-normal text-[#F5EFE6]">
            Your Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free shipping indicator */}
        {subtotal > 0 && (
          <div className="border-b border-[#2A221B] bg-[#1B1612] px-6 py-3">
            <p className="text-xs text-[#D8CEC0]">
              {remainingForFree === 0
                ? 'You unlocked free shipping on this order.'
                : `Add $${remainingForFree} more for free shipping.`}
            </p>
            <div className="mt-2 h-1 w-full bg-[#332A22]">
              <div
                className="h-full bg-[#C9AB7A] transition-all duration-300"
                style={{
                  width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {resolved.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl text-[#F5EFE6]">Your bag is empty</p>
              <p className="mt-2 max-w-[240px] text-sm text-[#A69A8C]">
                Explore the collection and add a fragrance to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 bg-[#F5EFE6] px-6 py-3 text-xs font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A]"
              >
                Browse fragrances
              </button>
              <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#C9AB7A]">
                <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                <span>100% Authentic Guaranteed</span>
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#2A221B]">
              {resolved.map(({ product, sizeMl, sizeLabel, packKey, pickedSampleNames, quantity, unitPrice, lineTotal }) => (
                <li key={`${product.id}-${sizeMl}-${packKey ?? ''}`} className="flex gap-4 py-5 first:pt-0">
                  <div
                    className="h-24 w-20 shrink-0 overflow-hidden border border-[#2C241D]"
                    style={{ backgroundColor: product.cardBg }}
                  >
                    <BottleArtwork item={product} className="!p-1.5" />
                  </div>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                          {product.house}
                        </p>
                        <p className="font-serif text-lg leading-tight text-[#F5EFE6]">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A69A8C]">
                          {sizeLabel} · ${unitPrice} each
                        </p>
                        {pickedSampleNames && pickedSampleNames.length > 0 && (
                          <p className="mt-0.5 text-[11px] leading-snug text-[#D4CBBF]">
                            Includes: {product.name} + {pickedSampleNames.join(' + ')}
                          </p>
                        )}
                        {product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD && (
                          <p className="mt-0.5 text-[10.5px] font-semibold text-[#FF6B6B]">
                            Low stock — buy soon! ({product.stock} left)
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id, sizeMl, packKey)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1 text-[#8A7E71] transition-colors hover:text-[#F5EFE6]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#3B3128]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, sizeMl, -1, packKey)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#A69A8C] hover:text-[#F5EFE6]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums text-[#F5EFE6]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={quantity >= product.stock}
                          onClick={() => onUpdateQty(product.id, sizeMl, 1, packKey)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#A69A8C] hover:text-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-medium tabular-nums text-[#F5EFE6]">
                        ${lineTotal}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {resolved.length > 0 && (
          <div className="border-t border-[#2A221B] bg-[#14110E] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#B8AC9E]">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal}</span>
              </div>
              <div className="flex justify-between text-[#B8AC9E]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2A221B] pt-3 text-base font-medium text-[#F5EFE6]">
                <span>Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-5 w-full bg-[#F5EFE6] py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A]"
            >
              {STORE_TEST_MODE ? `Preview checkout · $${total}` : `Checkout · $${total}`}
            </button>
            {STORE_TEST_MODE && (
              <p className="mt-2.5 text-center text-[11px] font-medium text-[#C9AB7A]">
                Test Mode — no orders or payments can be placed until launch.
              </p>
            )}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#C9AB7A]">
              <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.7} />
              <span>100% Authentic Guaranteed</span>
            </p>
            <p className="mt-2 text-center text-[11px] text-[#8E8275]">
              Next: Verify email or phone, then choose Card, PayPal, Venmo, or Apple Cash.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
