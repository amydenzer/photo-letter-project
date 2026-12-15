# Information architecture

- **Status:** Draft for owner review
- **Related:** [Customer journey](customer-journey.md), [Design brief](design-brief.md), [Artwork builder specification](artwork-builder-specification.md)

## Principles

1. **One primary path:** *Home → Create → Review → Checkout.* Everything else supports it.
2. **Every page has one job.** If two pages share a job, merge them.
3. **Short, readable, stable URLs** that can be shared, especially for designs and collections.
4. **The admin area is separate**: a different layout and navigation, and never linked from public pages.

## Site map

```mermaid
flowchart TD
  Home["Home /"] --> Create["Create /create"]
  Home --> Collections["Collections /collections"]
  Collections --> Collection["Collection /collections/[slug]"]
  Collection -->|"Spell with this theme"| Create
  Home --> Products["Products /products"]
  Products -->|"Start with this format"| Create
  Home --> How["How it works /how-it-works"]
  Home --> About["About /about"]
  Create --> Review["Review /review"]
  Review --> Square(["Square hosted checkout"])
  Square --> Confirmation["Confirmation /order/confirmation"]
  Confirmation -.->|"Emailed link"| Status["Order status /order/[reference]"]
```

## Public pages

| Page | URL | Job | Primary action |
| --- | --- | --- | --- |
| Home | `/` | Show what this is and start creating | *Spell a word* (opens the builder with focus in the word field) |
| Create | `/create` | Compose and preview the artwork ([builder spec](artwork-builder-specification.md)) | *Review your design* |
| Review | `/review` | Confirm spelling, product, options and price. Cart of one or more designs (FR-19). | *Continue to secure checkout* |
| Confirmation | `/order/confirmation` | Reassure, show the artwork and the next steps | *View order status* |
| Order status | `/order/[reference]` | Show where the order is, without signing in ([PD-01](decisions.md#pd-01-guest-checkout)) | none (informational) |
| Collections | `/collections` | Browse themes and places, for inspiration | *Spell with this collection* |
| Collection | `/collections/[slug]` | One theme's photographs and story | *Spell with this collection* |
| Products | `/products` | Explain framed prints and tiles: formats, options and what's included | *Start with this format* |
| How it works | `/how-it-works` | Three steps, then production, delivery and care | *Spell a word* |
| About | `/about` | The collective and the found-letter story ([OI-09](decisions.md#oi-09-photographer-credit)) | *Spell a word* |
| Help | `/help` | FAQ, shipping, returns and contact ([OI-11](decisions.md#oi-11-shipping-and-pickup), [OI-13](decisions.md#oi-13-returns-and-reprints)) | *Contact us* |
| Legal | `/privacy`, `/terms` | Privacy notice and terms of sale | none |

### Builder URL state

The builder's state lives in the URL **query string** where practical, so a design can be resumed and shared (FR-24, FR-25), and so a collection or product link can open the builder pre-configured:

- `/create?word=ANNA`: start with a word.
- `/create?theme=aloha`: apply a theme to every letter.
- `/create?product=tiles`: start with a product family.
- A complete design is stored as a short, opaque design ID: `/create?design=<id>`. It is not a list of photo IDs, so the catalog structure isn't exposed.

The exact encoding is decided during the builder's technical design.

## Global navigation

| Area | Phone | Desktop |
| --- | --- | --- |
| Header | Logo, *Create* button, menu | Logo, Collections, Products, How it works, About, *Create* button |
| Menu or footer | Collections, Products, How it works, About, Help, Legal | Help, Legal, social links |
| Inside the builder | **Minimal header**: logo (with a "leave design?" safeguard only if unsaved), price, *Review* | Same |

The builder hides the full navigation so the artwork has the whole screen and the customer has one way forward. The design is preserved on leaving (FR-24), so the safeguard is rarely needed.

## Admin area

Accessible only to signed-in administrators (Supabase Auth with an admin role, enforced by RLS).

| Page | URL | Job |
| --- | --- | --- |
| Today | `/admin` | Orders waiting for action, and alerts (failed emails, webhook errors) |
| Orders | `/admin/orders`, `/admin/orders/[reference]` | Fulfillment queue, print-file download and status changes ([order lifecycle](order-and-fulfillment-lifecycle.md)) |
| Photographs | `/admin/photos`, `/admin/photos/[id]` | Upload, tag, publish and retire photographs ([photography management](photography-management.md)) |
| Coverage | `/admin/photos/coverage` | Published photographs per letter and theme (FR-23) |
| Themes | `/admin/themes` | Create, order and describe themes and collections |
| Products and pricing | `/admin/products` | Products, options and price rules ([pricing configuration](product-and-pricing-configuration.md)) |

## Content model (what the pages are made of)

| Content | Managed in | Used by |
| --- | --- | --- |
| Photographs, themes and collections | Admin (database) | Builder, collections, home |
| Products, options and prices | Admin (database) | Builder, products page, review |
| Marketing copy (home, about, how it works, help, legal) | Code at launch (version-controlled content files) | Public pages |
| Order and fulfillment status | System | Order status, emails, admin |

Marketing copy starts in version-controlled files because it changes rarely and benefits from review. A content management system is a later decision if the owner needs to edit pages often.

## Search and discovery

- No site-wide search at launch. The catalog is browsed through the builder and collections, and that is enough at this size.
- SEO focuses on the home page, collections, products and how-it-works, with descriptive titles and real product imagery. Builder and order pages are excluded from indexing.
