# Project memory

## Product intent & audience

- E-commerce fragrance shop (Vite + React) selling colognes/perfume bottles.
- Owner-managed catalog: user asks assistant to "add cologne" items; each add follows a fixed sourcing/pricing workflow.
- Sourcing is from discount fragrance retailers (e.g., Jomashop, FragranceNet).

## Brand personality & voice

- Informal, direct communication with the owner; catalog itself styled like existing product cards.

## Visual design & UX direction

- Product cards follow an established existing style; new bottles must include a real product photo of the actual bottle matching current card styling.
- Product listing includes: photo, sale price, buy source (store + link), and profit shown.

## Decisions, constraints & rationale

- Default adds are **men's fragrances only**; women's only when explicitly requested.
- "Add a mix" = add exactly the requested count, split between Middle Eastern houses (Lattafa, Afnan, Armaf, etc.) and designer houses (Dior, YSL, Versace, etc.).
- Pricing rule: every item must guarantee **at least $7 profit** based on real buy price from the sourcing retailer.
- Each added item must state where to buy it and the profit, matching existing sourcing-info format.
- These rules are stored as a persistent skill/instruction file in the project so future sessions follow them automatically.

## Open questions & assumptions

- Unconfirmed: for non-"mix" requests, assistant picks any reasonable blend of houses — user may prefer every add default to a mix (asked, awaiting answer).