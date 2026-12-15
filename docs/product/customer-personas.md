# Customer personas

These are **proto-personas**: hypotheses built from the owner's brief and the existing storefront, not from interviews or sales data. They exist to make design trade-offs concrete. Each one lists what would confirm or change it.

## Primary: the gift giver

**Situation:** Buying for someone else's milestone: a new baby, a wedding, a graduation, a retirement. Often buying close to a deadline.

#### Goals

- Give something personal that clearly took thought.
- Be confident it will look good and arrive on time.

#### Frustrations

- Can't picture the finished piece before paying.
- Worries about spelling the name wrong or choosing the "wrong" photos.
- Hidden costs or unclear delivery dates late in checkout.

**What the product must do:** Show the finished artwork immediately, keep the price and delivery expectations visible, confirm the spelling, and make the confirmation email something worth forwarding.

**Design implication:** The **first preview must appear within seconds** of typing a name, before any decisions are required. Pre-selected photographs (FR-02) mean the gift giver can buy a beautiful result without touching every letter.

## Primary: the home curator

**Situation:** Decorating their own home with a family name, "HOME", "GATHER", or a place name. Visual and detail-oriented, takes their time, and may return several times before buying.

#### Goals

- Shape every letter to match their style and room.
- Compare themes: all rustic, all coastal, or a deliberate mix.

#### Frustrations

- Not enough choice, or no way to see everything available for a letter.
- Losing work in progress.

**What the product must do:** Rich browsing and filtering, lock and shuffle for exploring, reliable resume (FR-24), and accurate proportions and finishes in the preview.

**Design implication:** Browsing must be **fast and immersive on a phone**, with large photographs, easy filtering, and no page reloads between letters.

## Secondary: the place collector

**Situation:** Has a connection to a place: a honeymoon destination, a hometown, a favorite city. Drawn to location collections (the existing site has an "Aloha Collection").

**Goals:** Spell a word using only photographs from that place or style.

**What the product must do:** Apply a theme to the whole word (FR-06), and say clearly when a letter has no photograph in that theme while offering the closest alternatives.

## Secondary: the repeat or business buyer

**Situation:** A previous customer or a small business ordering several pieces (for example a shop name, or gifts for a team).

**Goals:** Order several designs efficiently and get consistent results.

**What the product must do:** A cart with several designs (FR-19). Later, reorder from a past order and invoicing support ([roadmap phase 6](implementation-roadmap.md#phase-6-growth)).

## The owner (internal user)

**Situation:** Runs the business, curates the photographs, sets prices and fulfills orders, often from a phone.

**Goals:** Add photographs and change prices without help, see what needs to be done today, and never send out a wrong order.

**What the product must do:** A focused admin area: a fulfillment queue, print-file download, catalog management with a coverage report, and pricing configuration ([FR-14](product-requirements.md#products-and-pricing), [FR-20 to FR-23](product-requirements.md#fulfillment-and-administration)).

## Validating these personas

| Persona | What would confirm or change it |
| --- | --- |
| Gift giver | Share of orders shipped to an address that isn't the purchaser's, gift-related words, seasonal peaks |
| Home curator | Return visits before purchase, number of photo changes per design |
| Place collector | Use of theme filters, sales of location collections |
| Repeat or business buyer | Orders with several designs, repeat purchaser emails |

These measures need analytics that respect [NFR-07](product-requirements.md#non-functional-requirements).
