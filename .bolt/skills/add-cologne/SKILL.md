---
name: add-cologne
description: Rules for adding colognes/fragrances to the perfume shop catalog. Use whenever the user asks to "add cologne", "add a fragrance", "add men's", "add women's", or any variation — including mixed batches ("add a mix", "add 5 more"). Covers gender rules, batch mixing of Middle Eastern and designer brands, pricing with minimum $7 profit, real product photos, and where to source each bottle.
---

# Adding Colognes

How to add fragrances to this shop. Follow every rule below on every add, even if the user doesn't repeat them.

## Gender: men's by default, women's ONLY on request

- Every fragrance added is **men's** unless the user explicitly says "women's", "for women", "add a woman's", etc.
- If the user says "add cologne" with no gender mentioned, add men's. Never mix in women's fragrances as a "bonus" or "balance". Never ask permission for men's — that IS the default.
- Women's fragrances get added only in the exact amount the user asked for, only when asked.

## Mixed batches: honor the exact count

When the user says "add X colognes", add **exactly X** — no more, no fewer. When they say "add a mix", the batch must contain **both Middle Eastern/clone houses and designer houses** in the count they gave. Never fill a mixed request with all one kind.

- **Middle Eastern / clone houses:** Lattafa, Afnan, Armaf, Rasasi, Al Haramain, Maison Alhambra, Khadlaj, French Avenue, Dumont.
- **Designer houses:** Dior, YSL, Versace, JPG, Rabanne, Valentino, Prada, Armani, Burberry, Tom Ford, etc.

Example: "add 6 colognes, a mix" → 3 Middle Eastern + 3 designer. "Add 4 colognes" (no mix mentioned) → 4 men's, any blend of houses is fine.

## Pricing: minimum $7 profit

- Find the real wholesale/discounted buy price at **Jomashop or FragranceNet only** (never Aura Fragrance or other retailers).
- Set the shop's selling price so it is **at least $7 above the buy price**. Prefer a rounder, more attractive price when it still clears $7+.
- Tell the user, in the chat reply, for each new fragrance: the selling price, the buy price, the profit per bottle, and the store + link to buy it from.
- Record the sourcing entry in the server-only sourcing file (`server/ownerSourcing.ts`), keyed by the same id used in the catalog. Do not put sourcing prices anywhere client-visible beyond the existing owner-only card.

## Product photos: match the existing look

- Every existing card uses a real product shot of the actual bottle, saved locally in `public/images/` with a name like `official_<brand>_<name>.jpg`.
- Find the official product photo of the real bottle (web search the fragrance name + "bottle"), download it into `public/images/` following the same naming pattern, and reference it via the catalog's `imageUrl`.
- Match the existing cards' presentation: a soft neutral `cardBg` hex that complements the bottle, and an `imageFitClass` so the bottle is centered and fills the card like the others do. If the photo has extra whitespace, use the same `scale-[...]` trick the existing entries use.
- Never use a random stock photo, a different fragrance's bottle, or a broken/guessed URL.

## Catalog entry: complete every field

Each new fragrance goes into `FRAGRANCES` in `src/data/catalog.ts` as a full `FragranceItem`, matching the existing entries exactly: unique kebab-case `id`, `gender`, `house`, `name`, `fullName`, `family` (from the existing `ScentFamily` list), `concentration`, `kicker`, `price`, `retailCompare` (typical department-store price), size fields, `variants`, `cardBg`, `imageUrl`, `imageFitClass`, `featuredNotes`, full `notes` (top/heart/base from the real pyramid), a 1–2 sentence `description` in the warm voice used by the existing entries, `longevity` and `sillage` (1–5), `season`, and `stock`.

- Get the real note pyramid and performance from a fragrance database (Fragrantica or similar) — never invent notes.
- Set `isNew: true` so it surfaces in the New Arrivals section.
- Use the bottle's actual size (100 ml / 3.4 oz is typical; keep the existing format `sizeLabel: '100 ml / 3.4 oz'`).
- If the fragrance is genuinely women's because the user asked, set `gender: 'women'`; otherwise always `'men'`.

## Wrapping up

After adding, report per fragrance in plain language: name, who it's for, selling price, buy price + store with link, profit per bottle, and confirm the photo matches the real bottle. Run the build to verify before saying done.
