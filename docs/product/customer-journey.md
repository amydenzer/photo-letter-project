# Customer journey

The end-to-end experience of the primary persona, the [gift giver](customer-personas.md#primary-the-gift-giver), from first visit to the moment the artwork is given. Each stage names what the customer is trying to do, what could go wrong, and what we do about it.

```mermaid
journey
  title Gift giver: from first visit to giving the artwork
  section Discover
    Lands from a share or search: 3: Customer
    Understands the idea in seconds: 4: Customer
  section Create
    Types the name and sees a finished preview: 5: Customer
    Explores photographs, shuffles, locks favorites: 5: Customer
  section Decide
    Chooses framed print or tiles and sees the price: 4: Customer
    Confirms spelling and reviews: 4: Customer
  section Buy
    Pays through Square guest checkout: 3: Customer
    Receives confirmation with preview: 5: Customer
  section Wait
    Gets production and shipping updates: 4: Customer, Owner
  section Receive
    Unboxes and gives the gift: 5: Customer
```

Scores (1 to 5) are the **intended** emotional level, not measured data. The lowest points are where design effort matters most.

## Stages

### 1. Discover

| | |
| --- | --- |
| **Customer goal** | Find out what this is and whether it suits the occasion. |
| **Touchpoints** | Home page, a shared design link, search, social media, word of mouth. |
| **Risks** | The concept isn't clear without explanation, and generic stock photography makes it look like every other "name art" site. |
| **Our response** | The home page shows **real finished pieces** and a word being built, with a single clear action: *Spell a word*. The found-letter story is told in one sentence, not a paragraph. |

### 2. Create

| | |
| --- | --- |
| **Customer goal** | See *their* word as art, then make it theirs. |
| **Touchpoints** | The [artwork builder](artwork-builder-specification.md). |
| **Risks** | An empty canvas, too many choices too early, losing work, and drag and drop that fails on a phone. |
| **Our response** | Typing a name immediately produces a complete, pre-selected preview (FR-02). Choices are made **within the preview**, letter by letter. Shuffle and lock make exploring playful and safe. The design survives a reload (FR-24). |

This is the **emotional peak**. The product succeeds when the customer feels they made something, not just bought something.

### 3. Decide

| | |
| --- | --- |
| **Customer goal** | Choose a format, understand the cost and be sure it's right. |
| **Touchpoints** | Product options, live price, review screen. |
| **Risks** | A price surprise, unclear size, or a spelling mistake noticed after delivery. |
| **Our response** | The price is visible throughout, not revealed at the end (FR-13). Product options are shown at correct proportions. The review screen asks the customer to confirm the spelling, reading the word back letter by letter (FR-16). |

### 4. Buy

| | |
| --- | --- |
| **Customer goal** | Pay quickly and safely. |
| **Touchpoints** | Square hosted checkout, then the confirmation page and email. |
| **Risks** | The jump to an external payment page feels jarring, the customer is asked to create an account, or the price changes. |
| **Our response** | Guest checkout ([PD-01](decisions.md#pd-01-guest-checkout)). The page before Square says what happens next. Square's checkout uses our branding where it allows. The price at Square matches the price shown, because the server set both (NFR-05). The confirmation shows the artwork, not just an order number. |

This is a **low point** in the journey, because the customer leaves our experience. Keep it short and predictable.

### 5. Wait

| | |
| --- | --- |
| **Customer goal** | Know it's being made and when it will arrive. |
| **Touchpoints** | Emails at each fulfillment step, and the order-status page. |
| **Risks** | Silence, or delays without explanation. |
| **Our response** | Automatic emails when an order enters production, ships (with tracking) or is ready for pickup ([order lifecycle](order-and-fulfillment-lifecycle.md)). The status page works without signing in. |

### 6. Receive and give

| | |
| --- | --- |
| **Customer goal** | Unbox something beautiful, and give it with pride. |
| **Touchpoints** | Packaging, the printed piece, a possible insert card. |
| **Risks** | Damage in transit, or the result doesn't match the preview. |
| **Our response** | Preview and print are generated from the same layout rules ([parity](artwork-builder-specification.md#preview-and-print-parity)). The packaging and damage policy are decided with the owner ([OI-13](decisions.md#oi-13-returns-and-reprints)). A follow-up email may invite a photo or review later (phase 6). |

## Journeys for other personas

| Persona | How the journey differs |
| --- | --- |
| [Home curator](customer-personas.md#primary-the-home-curator) | The Create stage is longer and repeats over several visits, so reliable resume and rich filtering matter most. |
| [Place collector](customer-personas.md#secondary-the-place-collector) | Starts from a collection ("Aloha") rather than the home page, so the builder must open with that theme applied. |
| [Repeat or business buyer](customer-personas.md#secondary-the-repeat-or-business-buyer) | Several designs per order, so the cart and a clear multi-item review matter. |
| [Owner](customer-personas.md#the-owner-internal-user) | Its own journey: notification of an order, queue, print file, production, shipping update. Covered in the [order lifecycle](order-and-fulfillment-lifecycle.md). |
