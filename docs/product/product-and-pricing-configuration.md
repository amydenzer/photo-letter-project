# Product and pricing configuration

- **Status:** Draft for owner review
- **Implements:** [PD-02 configurable pricing](decisions.md#pd-02-configurable-pricing), [FR-12 to FR-14, FR-17](product-requirements.md#products-and-pricing), [NFR-05](product-requirements.md#non-functional-requirements)
- **Waiting on:** [OI-01 pricing model](decisions.md#oi-01-pricing-model), [OI-02 actual prices](decisions.md#oi-02-actual-prices), [OI-03 dimensions and formats](decisions.md#oi-03-product-dimensions-and-formats), [OI-12 tax](decisions.md#oi-12-tax)

> This document defines **how** products and prices are modeled. It contains **no real prices, sizes or materials**. All amounts below are placeholders.

## Goals

1. The owner changes products, options and prices **without a code release** (FR-14).
2. The server is the **only authority** on price. The browser displays; the server decides (NFR-05).
3. A **past order never changes** when configuration changes (FR-17).
4. The model supports the likely pricing approaches in [OI-01](decisions.md#oi-01-pricing-model) without redesign.

## Model

```mermaid
erDiagram
  PRODUCT ||--o{ PRODUCT_OPTION : has
  PRODUCT_OPTION ||--o{ OPTION_VALUE : offers
  PRICE_LIST ||--o{ PRICE_RULE : contains
  PRICE_RULE }o--|| PRODUCT : "applies to"
  PRICE_RULE }o--o| OPTION_VALUE : "may depend on"
  ORDER_ITEM }o--|| PRICE_LIST : "priced with (snapshot)"
```

| Entity | Meaning | Example (placeholder) |
| --- | --- | --- |
| **Product** | A family the customer chooses | Framed print; Individual tiles |
| **Product option** | A choice within a product | Size, frame finish, mat, tile finish |
| **Option value** | One answer to an option | (finishes and sizes to be supplied, [OI-03](decisions.md#oi-03-product-dimensions-and-formats)) |
| **Constraints** | Rules on a product or option value | Min and max letters; values that can't be combined |
| **Price list** | A versioned set of price rules. Exactly one is active at a time. | "Launch prices", "Holiday prices" |
| **Price rule** | One component of a price | A base amount, an amount per letter, a surcharge for an option value |

### Layout geometry

Each product (and size value) also stores the **layout geometry** used by the preview and print file: slot proportions, spacing, margins, frame or mat proportions and print resolution. Geometry is configuration, like price, so the preview and print file follow it automatically ([parity](artwork-builder-specification.md#preview-and-print-parity)). Values are supplied with [OI-03](decisions.md#oi-03-product-dimensions-and-formats).

## Price calculation

A single pure function, shared by the browser (for display) and the server (as the authority):

```text
price(design, priceList) =
    base(product)
  + perLetter(product, size) × letterCount
  + Σ surcharge(optionValue)            for each selected option value
  (then any list-level adjustment, e.g. a percentage promotion)
```

- Money is stored and calculated in **integer minor units** (cents), never floating point.
- Rounding happens once, at the end, with a documented rule.
- The function returns a **breakdown** (base, letters, each option), not just a total, so the review screen can explain the price and the tests can assert each part.
- If [OI-01](decisions.md#oi-01-pricing-model) chooses a different model (for example fixed price bands by word length), it is added as a new rule type, without changing the surrounding system.

### Tax and shipping

- **Tax:** Handled by Square's tax settings by default ([OI-12](decisions.md#oi-12-tax)). Prices are shown as "plus tax" unless tax-inclusive pricing is chosen.
- **Shipping:** Not part of the item price. Rates and regions follow [OI-11](decisions.md#oi-11-shipping-and-pickup) and are added at checkout as a separate line.

## Server authority and checkout

1. At review, the server validates the design ([builder spec](artwork-builder-specification.md#validation-at-the-boundary)) and calculates the price with the active price list.
2. At checkout, the server **recalculates again** and creates the Square checkout with line items and amounts it computed itself. Amounts sent by the browser are ignored.
3. The order item stores a **snapshot**: product, options, word, slots and photographs, the price breakdown, and the price list version.

## Versioning

- Price lists and product definitions are **never edited in place once used by an order**. A change creates a new version, and old versions stay readable for order history.
- Retiring an option value hides it from the builder. Orders and saved designs that used it still display correctly.
- Every change records who made it and when.

## Administration

| Task | Admin capability |
| --- | --- |
| Change a price | Edit a draft price list, preview prices for sample words, then activate it |
| Add an option value | Add the value, its geometry and its surcharge, then publish |
| Temporarily stop selling something | Mark the product or value unavailable, with an optional customer-facing reason |
| Check the effect of a change | Side-by-side comparison of sample word prices under the active and draft lists |

## Testing

- Calculation unit tests driven by **configuration fixtures**, covering each rule type, rounding and the breakdown.
- Property tests: a price is never negative, and adding a letter never lowers the price under a per-letter rule.
- Integration tests: server recalculation ignores browser amounts, snapshots are stored, and old orders keep their price after a price-list change.
