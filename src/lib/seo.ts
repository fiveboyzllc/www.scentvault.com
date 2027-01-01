import type { FragranceItem } from '../data/catalog.ts';

export const SITE_NAME = 'Cologne Row';

export interface ReviewSummary {
  count: number;
  avg: number;
}

export interface PublicReviewSnippet {
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PageSeo {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  imageUrl: string;
  ogType: 'website' | 'product';
  robots: string;
  jsonLd: unknown[];
}

export function getFragrancePath(id: string): string {
  return `/fragrance/${encodeURIComponent(id)}`;
}

export function parseFragranceSlugFromPath(pathname: string): string | null {
  const match = /^\/fragrance\/([^/]+)(?:\/([^/]+))?\/?$/i.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).trim().toLowerCase() || null;
  } catch {
    return null;
  }
}

export function parseSizePreference(
  item: FragranceItem,
  pathname: string,
  search: string,
): number | null {
  const pathMatch = /^\/fragrance\/[^/]+\/([^/]+)\/?$/i.exec(pathname);
  const querySize = new URLSearchParams(search).get('size');
  const raw = (pathMatch?.[1] || querySize || '').trim().toLowerCase();
  if (!raw) return null;
  const numMatch = /^(\d{1,3})(?:\s*ml)?$/i.exec(raw);
  if (!numMatch) return null;
  const ml = Number(numMatch[1]);
  if (!Number.isFinite(ml)) return null;
  const exact = item.variants.find((v) => v.sizeMl === ml);
  if (exact) return exact.sizeMl;
  if (ml === 2 || ml === 5) {
    const pack = item.variants.find((v) => v.packCount === 3);
    if (pack) return pack.sizeMl;
  }
  return null;
}

export function parseRequestedSizeLabel(rawSize?: string): string | undefined {
  if (!rawSize) return undefined;
  const match = /^(\d{1,3})\s*ml$/i.exec(rawSize.trim()) || /^(\d{1,3})$/.exec(rawSize.trim());
  if (!match) return undefined;
  const ml = Number(match[1]);
  if (!Number.isFinite(ml) || ml < 1 || ml > 500) return undefined;
  return `${ml} ml`;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
}

function toAbsoluteUrl(origin: string, relativeOrAbs: string): string {
  if (/^https?:\/\//i.test(relativeOrAbs)) return relativeOrAbs;
  const normalizedOrigin = origin.replace(/\/+$/, '');
  const normalizedPath = relativeOrAbs.startsWith('/') ? relativeOrAbs : `/${relativeOrAbs}`;
  return `${normalizedOrigin}${normalizedPath}`;
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? slice.slice(0, lastSpace) : slice).replace(/[.,;:\s-]+$/, '')}.`;
}

export function getStorefrontSeo(origin: string, catalogCount: number): PageSeo {
  const canonicalUrl = toAbsoluteUrl(origin, '/');
  const imageUrl = toAbsoluteUrl(origin, '/logo.jpg');
  const title = `${SITE_NAME} — Authentic Colognes, 5 ml Samples & Travel Sprays`;
  const description = `Shop ${catalogCount}+ authentic men's and women's fragrances, custom 3- & 4-sample packs (5 ml each), and 10 ml travel sprays at fair prices. Fast shipping from ${SITE_NAME}.`;

  return {
    title,
    description,
    keywords:
      'cologne samples, 5 ml sample pack, 2 ml cologne sample, 10 ml travel spray, authentic designer fragrances, niche colognes, Cologne Row',
    canonicalUrl,
    imageUrl,
    ogType: 'website',
    robots: 'index, follow',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Store',
        name: SITE_NAME,
        url: canonicalUrl,
        image: imageUrl,
        description,
        priceRange: '$$',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: canonicalUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${canonicalUrl}?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function getNotFoundSeo(origin: string, requestedPath: string): PageSeo {
  const canonicalUrl = toAbsoluteUrl(origin, requestedPath);
  const imageUrl = toAbsoluteUrl(origin, '/logo.jpg');
  return {
    title: `Fragrance Not Found | ${SITE_NAME}`,
    description: `Browse authentic colognes, 5 ml sample packs, and 10 ml travel sprays at ${SITE_NAME}.`,
    keywords: 'Cologne Row, fragrances, cologne samples',
    canonicalUrl,
    imageUrl,
    ogType: 'website',
    robots: 'noindex, follow',
    jsonLd: [],
  };
}

export function getFragranceSeo(
  item: FragranceItem,
  origin: string,
  liveStock: number,
  reviewStats?: ReviewSummary,
  requestedSizeText?: string,
): PageSeo {
  const canonicalUrl = toAbsoluteUrl(origin, getFragrancePath(item.id));
  const imageUrl = toAbsoluteUrl(origin, item.imageUrl || '/logo.jpg');
  const hasSamplePacks = item.variants.some((v) => v.packCount && v.packCount > 1);
  const minPrice = Math.min(...item.variants.map((v) => v.price));
  const maxPrice = Math.max(...item.variants.map((v) => v.price));
  const inStock = liveStock > 0;
  const stockPhrase = inStock ? 'In stock now & ships fast' : 'Request restock pre-launch';

  let title: string;
  let description: string;
  let keywords: string;

  if (hasSamplePacks) {
    const pack3 = item.variants.find((v) => v.packCount === 3);
    const pack4 = item.variants.find((v) => v.packCount === 4);
    const travel = item.variants.find((v) => !v.packCount);
    const leadSize = requestedSizeText ? `${requestedSizeText} or 5 ml` : '2 ml or 5 ml';

    const displayName = item.name.trim().split(/\s+/).length === 1 ? item.fullName : item.name;
    title =
      displayName.length <= 24
        ? `5 ml ${displayName} Sample & 10 ml Travel Spray | ${SITE_NAME}`
        : `${displayName} 5 ml Sample Pack | ${SITE_NAME}`;

    const optionBits: string[] = [];
    if (pack3) optionBits.push(`3-Pack ($${pack3.price})`);
    if (pack4) optionBits.push(`4-Pack ($${pack4.price})`);
    if (travel) optionBits.push(`${travel.sizeMl} ml ($${travel.price})`);

    description = truncateAtWord(
      `${leadSize} of ${item.name}? Get 5 ml of ${item.fullName} in a ${optionBits.join(', ')} at ${SITE_NAME}. ${inStock ? 'In stock now.' : 'Request restock.'}`,
      160,
    );

    keywords = [
      `5 ml of ${item.name}`,
      `5ml ${item.name}`,
      `2 ml of ${item.name}`,
      `2ml ${item.name}`,
      `${item.name} sample`,
      `${item.fullName} sample`,
      `${item.name} travel spray`,
      `10 ml ${item.name}`,
      `buy ${item.name}`,
      item.house,
      item.family,
      ...item.featuredNotes,
      SITE_NAME,
    ].join(', ');
  } else {
    const sizesShort = item.variants.map((v) => `${v.sizeMl} ml`).join(', ');
    title =
      item.fullName.length <= 36
        ? `${item.fullName} (${sizesShort}) | ${SITE_NAME}`
        : `${item.name} ${item.sizeMl} ml Bottle | ${SITE_NAME}`;

    description = truncateAtWord(
      `Buy ${sizesShort} of ${item.fullName} (${item.concentration}) from $${minPrice} at ${SITE_NAME}. Notes: ${item.featuredNotes.join(', ')}. ${stockPhrase}.`,
      165,
    );

    keywords = [
      item.fullName,
      item.name,
      `${item.sizeMl} ml ${item.name}`,
      `${item.sizeMl}ml of ${item.name}`,
      `buy ${item.fullName}`,
      `${item.name} cologne`,
      `${item.name} price`,
      item.house,
      item.concentration,
      item.family,
      ...item.featuredNotes,
      SITE_NAME,
    ].join(', ');
  }

  const offers =
    item.variants.length === 1
      ? {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'USD',
          price: item.variants[0].price,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: { '@type': 'Organization', name: SITE_NAME },
        }
      : {
          '@type': 'AggregateOffer',
          url: canonicalUrl,
          priceCurrency: 'USD',
          lowPrice: minPrice,
          highPrice: maxPrice,
          offerCount: item.variants.length,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          offers: item.variants.map((v) => ({
            '@type': 'Offer',
            name: `${item.fullName} — ${v.sizeLabel}`,
            url: `${canonicalUrl}?size=${v.sizeMl}`,
            priceCurrency: 'USD',
            price: v.price,
            availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          })),
        };

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: hasSamplePacks ? `${item.fullName} (5 ml Sample Packs & Travel Spray)` : item.fullName,
    description: `${description} ${item.description}`,
    sku: item.id,
    image: [imageUrl],
    category: item.gender === 'women' ? "Women's Fragrance" : "Men's Fragrance",
    brand: {
      '@type': 'Brand',
      name: item.house,
    },
    url: canonicalUrl,
    offers,
  };

  if (reviewStats && reviewStats.count > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(reviewStats.avg.toFixed(1)),
      reviewCount: reviewStats.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: SITE_NAME,
        item: toAbsoluteUrl(origin, '/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: item.gender === 'women' ? "Women's Fragrances" : "Men's Fragrances",
        item: toAbsoluteUrl(origin, '/#catalog'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: item.fullName,
        item: canonicalUrl,
      },
    ],
  };

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    imageUrl,
    ogType: 'product',
    robots: 'index, follow',
    jsonLd: [productSchema, breadcrumbSchema],
  };
}

export function buildFragranceFallbackHtml(
  item: FragranceItem,
  liveStock: number,
  reviews: PublicReviewSnippet[],
): string {
  const hasSamplePacks = item.variants.some((v) => v.packCount && v.packCount > 1);
  const sizesHtml = item.variants
    .map((v) => `<li>${escapeHtml(v.sizeLabel)} — $${escapeHtml(String(v.price))}</li>`)
    .join('');
  const reviewsHtml =
    reviews.length > 0
      ? `<section><h2>Customer Reviews</h2><ul>${reviews
          .slice(0, 10)
          .map(
            (r) =>
              `<li><strong>${escapeHtml(r.reviewerName)}</strong> (${r.rating}/5): ${escapeHtml(r.comment)}</li>`,
          )
          .join('')}</ul></section>`
      : '';

  return `<main style="background:#0E0C0A;color:#F5EFE6;font-family:sans-serif;padding:2rem;max-width:760px;margin:0 auto;">
  <article>
    <p>${escapeHtml(item.house)} · ${escapeHtml(item.concentration)} · ${escapeHtml(item.family)}</p>
    <h1>${escapeHtml(item.fullName)}${hasSamplePacks ? ' — 5 ml Sample Packs &amp; 10 ml Travel Spray' : ` — ${escapeHtml(item.sizeLabel)}`}</h1>
    <p>${liveStock > 0 ? `In stock now (${liveStock} available).` : 'Currently out of stock — available to request pre-launch.'}</p>
    <p>${escapeHtml(item.description)}</p>
    ${
      hasSamplePacks
        ? `<p>Looking for a 2 ml or 5 ml sample of ${escapeHtml(item.name)}? Choose a 5 ml ${escapeHtml(item.name)} sample inside our custom 3-Sample Pack (3×5 ml) or 4-Sample Pack (4×5 ml), or grab a 10 ml travel spray.</p>`
        : ''
    }
    <h2>Available Sizes &amp; Prices</h2>
    <ul>${sizesHtml}</ul>
    <h2>Fragrance Notes</h2>
    <p><strong>Top:</strong> ${escapeHtml(item.notes.top.join(', '))}</p>
    <p><strong>Heart:</strong> ${escapeHtml(item.notes.heart.join(', '))}</p>
    <p><strong>Base:</strong> ${escapeHtml(item.notes.base.join(', '))}</p>
    ${reviewsHtml}
    <p><a href="/">Explore all fragrances at ${escapeHtml(SITE_NAME)}</a></p>
  </article>
</main>`;
}

export function injectSeoIntoHtml(
  baseHtml: string,
  seo: PageSeo,
  rootFallbackHtml?: string,
): string {
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeKeywords = escapeHtml(seo.keywords);
  const safeCanonical = escapeHtml(seo.canonicalUrl);
  const safeImage = escapeHtml(seo.imageUrl);
  const safeRobots = escapeHtml(seo.robots);

  const injectedHeadTags = [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<meta name="keywords" content="${safeKeywords}" />`,
    `<meta name="robots" content="${safeRobots}" />`,
    `<link rel="canonical" href="${safeCanonical}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:type" content="${seo.ogType}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    `<meta property="og:image" content="${safeImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImage}" />`,
    ...(seo.jsonLd.length > 0
      ? [
          `<script id="cr-jsonld" type="application/ld+json">${safeJsonLd(
            seo.jsonLd.length === 1 ? seo.jsonLd[0] : seo.jsonLd,
          )}</script>`,
        ]
      : []),
  ].join('\n    ');

  // Remove existing managed SEO tags so there are no duplicates
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\s+name=["'](?:description|keywords|robots|twitter:[^"']+)["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<script\s+id=["']cr-jsonld["'][^>]*>[\s\S]*?<\/script>/gi, '');

  html = html.replace('</head>', `    ${injectedHeadTags}\n  </head>`);

  if (rootFallbackHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${rootFallbackHtml}</div>`);
  }

  return html;
}

export function buildSitemapXml(
  origin: string,
  items: FragranceItem[],
  stockMap: Map<string, number>,
): string {
  const today = new Date().toISOString().slice(0, 10);
  const homeUrl = escapeXml(toAbsoluteUrl(origin, '/'));
  const entries = [
    `  <url>
    <loc>${homeUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`,
    ...items.map((item) => {
      const liveStock = stockMap.get(item.id) ?? item.stock;
      const loc = escapeXml(toAbsoluteUrl(origin, getFragrancePath(item.id)));
      const img = escapeXml(toAbsoluteUrl(origin, item.imageUrl || '/logo.jpg'));
      const priority = liveStock > 0 ? '0.95' : '0.7';
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${liveStock > 0 ? 'daily' : 'weekly'}</changefreq>
    <priority>${priority}</priority>
    <image:image>
      <image:loc>${img}</image:loc>
      <image:title>${escapeXml(item.fullName)}</image:title>
    </image:image>
  </url>`;
    }),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>`;
}

export function buildRobotsTxt(origin: string): string {
  const sitemapUrl = toAbsoluteUrl(origin, '/sitemap.xml');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /owner',
    'Disallow: /api/',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');
}
