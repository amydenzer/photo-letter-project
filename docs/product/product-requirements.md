# Product requirements

- **Status:** Draft for owner review
- **Related:** [Decision register](decisions.md), [Artwork builder specification](artwork-builder-specification.md), [Implementation roadmap](implementation-roadmap.md)

## Problem

People want artwork that means something: a child's name, a family name, a word that marks a place or a promise. Photo Letter Project already owns what makes that special: an original alphabet of letters found in the real world by a collective of photographers.

Today, turning those photographs into a finished piece is hard. Customers can't see their word before they buy, can't easily tell which photographs are available for each letter, and can't see the price or size up front ([research](research/existing-storefronts.md)). The craft is premium; the buying experience is not.

## Vision

> Spell something that matters, choose a photograph for every letter, and watch it become a finished piece of art before you buy it.

The product is a **builder first and a store second**. Making the artwork is the experience. Checkout is a short last step.

## Goals

| ID | Goal | Measured by (targets to be set with the owner) |
| --- | --- | --- |
| G-1 | Customers can create and buy personalized artwork without help. | Share of builder sessions that reach checkout; contact requests about how to order |
| G-2 | The builder is enjoyable, and customers feel ownership of their design. | Average photo changes per design; shuffle and lock use; qualitative feedback |
| G-3 | Every order is correct the first time. | Orders needing correction or reprint |
| G-4 | The owner runs the catalog, pricing and fulfillment without a developer. | Catalog and price changes made through admin screens |
| G-5 | The photography stays protected. | No original or print-resolution file reachable without authorization ([PD-04](decisions.md#pd-04-private-original-photography)) |

## Non-goals for launch

- Customer accounts, saved designs across devices, or wish lists ([PD-01](decisions.md#pd-01-guest-checkout))
- Customers uploading their own photographs
- Automated print-lab integration ([PD-03](decisions.md#pd-03-manual-fulfillment-at-launch))
- Multiple currencies, languages or marketplaces
- Gift cards, discount codes and subscriptions (candidates for [phase 6](implementation-roadmap.md#phase-6-growth))

## Functional requirements

Priority: **Must** = required for launch, **Should** = expected at launch if feasible, **Could** = later.

### Composition

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | A customer enters a word or name. Each supported character becomes a **letter slot** in order. | Must |
| FR-02 | Each slot shows only photographs of its character and starts with a pre-selected photograph so the preview is never empty. | Must |
| FR-03 | Each slot is chosen **independently**, including repeated letters: the two Ns in "ANNA" can show different photographs. | Must |
| FR-04 | Unsupported characters and length limits are explained the moment they are typed, not at checkout ([OI-04](decisions.md#oi-04-word-length-limits), [OI-05](decisions.md#oi-05-character-set)). | Must |

### Browsing and filtering

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-05 | A customer can browse every published photograph for a slot and filter by **theme**. Themes can be mixed freely across slots. | Must |
| FR-06 | A theme filter can be applied to the **whole word** ("make it all Aloha") or to one slot. | Should |
| FR-07 | Photos are presented visually, with an accessible text description for each. | Must |

### Shuffle and lock

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-08 | **Shuffle** replaces the photographs of all unlocked slots with other valid photographs, respecting the active filters. One slot can also be shuffled on its own. | Must |
| FR-09 | **Lock** keeps a slot's photograph through shuffles. Locked state is visible and can be toggled. | Must |
| FR-10 | Shuffle, selection and rearranging can be **undone and redone**. | Should |

### Rearranging

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-10a | A customer can **drag** letter slots to rearrange them and drag photographs between slots of the same letter, with an equivalent keyboard and button alternative ([OI-07](decisions.md#oi-07-rearranging-letters)). | Must |

### Preview

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-11 | A **real-time preview** shows the complete artwork in the chosen product and options, at correct proportions, updating within one frame of interaction for local changes. | Must |
| FR-11a | The preview can be viewed larger, and in a room setting where feasible. | Could |

### Products and pricing

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-12 | A customer chooses **framed print** or **individual tiles**, plus that product's options ([OI-03](decisions.md#oi-03-product-dimensions-and-formats)). | Must |
| FR-13 | The **price is visible at all times** and updates as the design changes. The server calculates the authoritative price ([PD-02](decisions.md#pd-02-configurable-pricing)). | Must |
| FR-14 | Prices, options and availability are managed by the owner without a code change. | Must |

### Checkout

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-15 | A customer reviews the design, product, options and price, then pays through **Square guest checkout** ([PD-01](decisions.md#pd-01-guest-checkout)). | Must |
| FR-16 | Before payment, the customer explicitly confirms the spelling. Personalized goods are hard to return ([OI-13](decisions.md#oi-13-returns-and-reprints)). | Must |
| FR-17 | The order records an exact snapshot of the design, product, options and price that was paid. | Must |
| FR-18 | A customer receives a confirmation email with a preview of the artwork and a link to the order status. | Must |
| FR-19 | Several designs can be purchased in one order (a cart). | Should |

### Fulfillment and administration

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-20 | The owner sees paid orders in a queue and downloads a print-ready file for each item ([PD-03](decisions.md#pd-03-manual-fulfillment-at-launch)). | Must |
| FR-21 | The owner advances orders through fulfillment states, and the customer is emailed at key changes. | Must |
| FR-22 | The owner uploads, tags, publishes and retires photographs ([photography management](photography-management.md)). | Must |
| FR-23 | The owner can see **catalog coverage**: how many published photographs each letter has, per theme. | Should |

### Continuity

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-24 | A design in progress survives a page reload on the same device. | Must |
| FR-25 | A design can be shared or resumed through a link. | Could |

## Non-functional requirements

| ID | Area | Requirement |
| --- | --- | --- |
| NFR-01 | Accessibility | WCAG 2.2 AA. The builder is fully usable with a keyboard and a screen reader, including drag and drop alternatives. axe-core checks pass in CI. |
| NFR-02 | Responsive | Designed for phones first, and equally good on tablets and desktops. |
| NFR-03 | Performance | Core Web Vitals in the "good" range on mobile for the home page and builder (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1). Images are sized and formatted for each device. |
| NFR-04 | Security | Server-side validation of every input, row-level security on all tables, and webhook signature verification ([ADR-0001](../adr/0001-application-stack.md), [ADR-0002](../adr/0002-credentials-and-photograph-handling.md)). |
| NFR-05 | Payment integrity | The server recalculates the price before checkout. Payment processing is idempotent, so a repeated webhook never creates a second order or charge. |
| NFR-06 | Image protection | Originals are never public. Previews are size-limited, and print files are available only for paid orders ([PD-04](decisions.md#pd-04-private-original-photography)). |
| NFR-07 | Privacy | Only the personal data needed to fulfill an order is collected. Retention is documented. Analytics don't store personal data. |
| NFR-08 | Reliability | A failure in email or another non-payment service never loses an order. Failed side effects are retried and visible to the owner. |
| NFR-09 | Observability | Errors in checkout, webhooks and fulfillment are logged with an order reference and are visible to the owner. |

## Assumptions

- Most customers buy one design, often as a gift, so they are first-time buyers.
- Most traffic arrives on phones.
- The existing catalog (about 300 photographs per product family) has enough coverage for common names, but some letters (for example Q, X, Z) may have few options. The coverage report (FR-23) will show this.

## Risks

| Risk | Mitigation |
| --- | --- |
| Too few photographs for some letters makes shuffle feel repetitive | Coverage report (FR-23); a defined minimum number of options per letter before launch |
| The preview doesn't match the printed product | Preview rendering uses the same layout rules as print-file generation ([builder spec](artwork-builder-specification.md#preview-and-print-parity)) |
| Spelling mistakes in personalized orders | Spelling confirmation (FR-16), and the word shown prominently throughout |
| Drag and drop is hard to make accessible | Keyboard and button alternatives are part of the specification from the start (FR-10a, NFR-01) |
| Undecided commercial details delay launch | Tracked in the [decision register](decisions.md), with placeholder defaults so design and engineering can proceed |
