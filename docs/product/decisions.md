# Decision register

One place for every product decision: decided, proposed, or waiting on the owner. Other documents link here instead of restating decisions.

| Status | Meaning |
| --- | --- |
| **Decided** | Confirmed by the owner. |
| **Proposed** | Recommended and documented. Becomes Decided when the owner approves this pull request or says otherwise. |
| **Needs owner input** | Can't be decided without business knowledge. The default shown is used only to keep design work moving. |

## Decided

| ID | Decision | Source |
| --- | --- | --- |
| D-01 | Customers compose artwork from the business's original photographic alphabet. | Owner brief |
| D-02 | Each letter position gets its own photograph, and repeated letters are customized independently. | Owner brief |
| D-03 | Two product families: framed prints and individual tiles. | Owner brief |
| D-04 | Payment through Square. | Owner brief, [ADR-0001](../adr/0001-application-stack.md) |
| D-05 | The repository has no open-source license for now (all rights reserved). | Owner, 2026-12-15 |

## Proposed product decisions

### PD-01: Guest checkout

Customers buy without creating an account. Square's hosted checkout collects contact, shipping and payment details. After paying, the customer gets an order-status link by email that works without signing in.

- **Why:** Account creation is the most common reason people abandon a checkout, and most customers buy personalized art once or twice (often as a gift). An account adds friction for little return at launch.
- **Consequences:** Orders are identified by an unguessable reference plus the purchaser's email, not by a user ID. The status link must be a signed, expiring or revocable token, never a sequential number. Saved designs and order history (see [roadmap phase 6](implementation-roadmap.md#phase-6-growth)) need either accounts or emailed links later. Supabase Auth is still used for administrators from the start.

### PD-02: Configurable pricing

Prices, product options and price rules live in the database as versioned configuration, not in code. The server calculates every price, and each order keeps a snapshot of the price and the configuration version used.

- **Why:** The owner must be able to change prices, add a frame finish or run a promotion without a code release, and a past order must never change when prices do.
- **Consequences:** An admin screen for pricing is needed before launch, and so are pricing tests driven by configuration data. Details: [product and pricing configuration](product-and-pricing-configuration.md).

### PD-03: Manual fulfillment at launch

Paid orders go to a fulfillment queue. The owner downloads a print-ready file, produces or orders the print, and records each step (in production, shipped with tracking, or ready for pickup) in an admin screen. Those updates send the customer's emails automatically.

- **Why:** The production process (in-house or a print lab) isn't settled, and automating an unproven process locks in its mistakes. Manual steps with clear states keep quality high and show where automation will pay off later.
- **Consequences:** The order lifecycle is modeled now as if it were automated, so a print-lab integration can later replace the manual steps without changing the data. Details: [order and fulfillment lifecycle](order-and-fulfillment-lifecycle.md).

### PD-04: Private original photography

Original photographs are kept only in private storage and are never sent to a browser. Customers see watermarked, size-limited previews. Print-resolution files are generated for paid orders only and are reachable only through short-lived signed links.

- **Why:** The photographs are the business's inventory. Anything a browser can download at print quality can be printed elsewhere.
- **Consequences:** Every image shown publicly is a derivative made by the server. Details: [ADR-0002](../adr/0002-credentials-and-photograph-handling.md) and [photography management](photography-management.md).

## Needs owner input

The default column is only a placeholder to keep design moving. None of these are decided.

| ID | Question | Why it matters | Default until decided |
| --- | --- | --- | --- |
| <a id="oi-01-pricing-model"></a>OI-01 | **Pricing model:** what determines the price (per letter, by size, by frame, by finish, a flat price per word length)? | Drives the pricing rules and how the price display works. | A base price per product plus a per-letter amount plus option surcharges (the model is supported; the amounts are blank). |
| <a id="oi-02-actual-prices"></a>OI-02 | **Actual prices** for every product and option. | Required before launch. | None. Shown as "price to be set" in prototypes. |
| <a id="oi-03-product-dimensions-and-formats"></a>OI-03 | **Product dimensions and formats:** print sizes, tile sizes, frame styles and colors, mats, glazing, tile material. | Drives the preview layout and print-file generation. | Abstract proportions only. No real measurements. |
| <a id="oi-04-word-length-limits"></a>OI-04 | **Minimum and maximum letters** per product, and whether multiple words, line breaks or spaces are allowed. | Drives input validation and layout. | 1 to 12 letters, a single line, for prototypes only. |
| <a id="oi-05-character-set"></a>OI-05 | **Supported characters** beyond A–Z: numbers, symbols such as hearts or "&", accented letters. The existing site has empty "Numbers" and "Hearts" galleries. | Decides which characters need photographs and how unsupported ones are explained. | A–Z only. |
| <a id="oi-06-repeated-photographs"></a>OI-06 | **Repeated photographs:** may the same photograph appear twice in one artwork (for example both Ns in "ANNA")? | Affects shuffle and selection rules. | Allowed, but shuffle prefers different photographs and the builder points out duplicates. |
| <a id="oi-07-rearranging-letters"></a>OI-07 | **What "rearrange letters" means:** reordering letter positions (which changes the spelled word), swapping photographs between two positions of the same letter, or arranging tiles in a layout (for example on a shelf). | Changes the builder's main interaction. | Reordering positions and swapping photographs, as specified in the [builder spec](artwork-builder-specification.md#rearranging). |
| <a id="oi-08-themes"></a>OI-08 | **The theme list** (for example rustic, city architecture, travel, nature, Aloha) and whether a photograph can belong to several themes. | Drives filtering and the catalog structure. | Several themes per photograph. The list is to be supplied. |
| <a id="oi-09-photographer-credit"></a>OI-09 | **Photographer credit:** the existing site describes a collective of photographers. Should photographers be credited publicly, and does pricing or royalties differ by photographer? | Affects the catalog, the about page and licensing records. | Credit is stored, shown only when approved. |
| <a id="oi-10-fulfillment-method"></a>OI-10 | **Production:** in-house printing and framing, or a print lab (which one)? Tile production method? | Affects print-file specification, turnaround and cost. | Manual fulfillment (PD-03) with a downloadable print file. |
| <a id="oi-11-shipping-and-pickup"></a>OI-11 | **Shipping regions, rates, pickup or local delivery, and turnaround promises.** | Affects checkout, emails and customer expectations. | Collect a shipping address through Square. Rates are to be set. |
| <a id="oi-12-tax"></a>OI-12 | **Sales tax handling:** Square calculates it, or tax-inclusive pricing? | Legal and financial requirement. | Defer to Square's tax settings. |
| <a id="oi-13-returns-and-reprints"></a>OI-13 | **Returns, cancellation window and damaged-in-transit policy** for personalized goods. | Must be stated before launch. | None. Shown as a placeholder page. |
| <a id="oi-14-photo-catalog-source"></a>OI-14 | **Catalog source:** which existing photographs (Zenfolio, Square, archives) move into the new catalog, and are originals available at print resolution with clear ownership? | Decides the size of the launch catalog and the import work. | Import the existing set, after an ownership and quality check. |
| <a id="oi-15-brand-and-domain"></a>OI-15 | **Brand identity:** a logo, type or colors to keep, and the domain the new site will use. | Affects the design system and email sender domain. | A new identity proposed in the [design brief](design-brief.md). Keep the name "Photo Letter Project". |
| <a id="oi-16-existing-storefronts"></a>OI-16 | **What happens to the Square and Zenfolio sites** at launch: redirect, run in parallel, or close? | Affects SEO, existing customers and links. | Run in parallel until the new site is proven, then redirect. |
| <a id="oi-17-watermark"></a>OI-17 | **Preview watermark:** visible mark, subtle mark, or none (relying on size limits)? | Balances protection against how premium the previews look. | A subtle mark, kept off the builder canvas if testing shows it hurts the experience. |
