# Product discovery

These documents define what Photo Letter Project is, who it is for, how it should feel, and the order we will build it in. They come before any application code, and every implementation issue should trace back to them.

**Status:** Draft for owner review. Tracked in [#3](https://github.com/amydenzer/photo-letter-project/issues/3).

## Documents

| Document | Question it answers |
| --- | --- |
| [Decision register](decisions.md) | What has been decided, what is proposed, and what needs the owner? |
| [Research: existing storefronts](research/existing-storefronts.md) | What do the current sites teach us? |
| [Product requirements](product-requirements.md) | What must the product do, and how will we know it works? |
| [Customer personas](customer-personas.md) | Who are we designing for? |
| [Customer journey](customer-journey.md) | What does a customer go through, from first visit to hanging the artwork? |
| [Design brief](design-brief.md) | How should it look, feel and sound? |
| [Information architecture](information-architecture.md) | What pages exist, and how are they organized? |
| [Artwork builder specification](artwork-builder-specification.md) | How exactly does the builder behave? |
| [Product and pricing configuration](product-and-pricing-configuration.md) | How are products and prices modeled without hard-coding them? |
| [Photography management](photography-management.md) | How are photographs catalogued, protected and served? |
| [Order and fulfillment lifecycle](order-and-fulfillment-lifecycle.md) | What happens to an order from checkout to delivery? |
| [Implementation roadmap](implementation-roadmap.md) | In what order do we build it, and when is each phase done? |

## Conventions

- **Requirement IDs** (`FR-…`, `NFR-…`) are defined in the product requirements document and referenced everywhere else.
- **Decision IDs** (`PD-…` for proposed product decisions, `OI-…` for questions that need owner input) live in the [decision register](decisions.md). Other documents link to them instead of restating them.
- **No invented commercial facts.** Prices, sizes, frame options, turnaround times and shipping rules are business decisions. Where a document needs one, it names the decision (for example [OI-03](decisions.md#oi-03-product-dimensions-and-formats)) instead of guessing.
- **Personas and journeys are hypotheses** built from the brief and the existing sites, not from customer research. They should be checked against real customers when possible.
