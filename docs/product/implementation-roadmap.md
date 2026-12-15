# Implementation roadmap

- **Status:** Draft for owner review
- **Related:** [Product requirements](product-requirements.md), [Decision register](decisions.md)

The product is built in phases. Each phase ends with something **working, tested and reviewable**, not a collection of half-finished parts. There are no dates: each phase is finished when its exit criteria are met, and the owner decides when to start the next.

## Overview

```mermaid
flowchart LR
  P0["0 Foundation ✓"] --> P1["1 Product discovery"]
  P1 --> P2["2 Platform and catalog"]
  P2 --> P3["3 Artwork builder"]
  P3 --> P4["4 Commerce and fulfillment"]
  P4 --> P5["5 Launch readiness"]
  P5 --> P6["6 Growth"]
```

Every phase follows the [contributing workflow](../../CONTRIBUTING.md): an issue for each feature, feature branches, small commits, pull requests with passing CI and the owner's approval.

## Phase 0: Foundation ✓

Done in [#1](https://github.com/amydenzer/photo-letter-project/issues/1): repository protections, ADR-0001 (stack), ADR-0002 (credentials and photographs), CI and CYC Stack.

## Phase 1: Product discovery

This set of documents ([#3](https://github.com/amydenzer/photo-letter-project/issues/3)).

**Exit criteria:** The owner has reviewed the documents, the proposed decisions (PD-01 to PD-04) are confirmed or changed, and the owner-input questions needed for phase 2 are answered.

## Phase 2: Platform and catalog

**Goal:** A running application with the design system, authentication for the owner, and a real photograph catalog, deployed to a non-production environment.

| Work | Requirements |
| --- | --- |
| Scaffold Next.js, TypeScript (strict), Tailwind CSS and shadcn/ui; extend CI with lint, type check, Vitest, Playwright and axe-core | ADR-0001 |
| Design system: tokens, typography, color and core components, following the chosen direction from the [design brief](design-brief.md) | Design brief |
| Supabase project, migrations, RLS and generated types; admin sign-in | NFR-04 |
| Photo pipeline: upload, validation, Sharp derivatives, three storage tiers | FR-22, NFR-06 |
| Admin catalog: describe, tag, publish and retire photographs; coverage report | FR-22, FR-23 |
| Import of the existing catalog | [OI-14](decisions.md#oi-14-photo-catalog-source) |
| Staging deployment on Render | ADR-0001 |

**Needs before starting:** [OI-08 themes](decisions.md#oi-08-themes), [OI-14 catalog source](decisions.md#oi-14-photo-catalog-source), [OI-15 brand](decisions.md#oi-15-brand-and-domain), and a choice between two visual directions.

**Exit criteria:** The owner can sign in, upload and publish photographs, and see coverage per letter. Originals are verifiably private. CI runs every test layer.

## Phase 3: Artwork builder

**Goal:** The complete creation experience, without payment.

| Work | Requirements |
| --- | --- |
| Builder state model and actions, fully unit-tested | [Builder spec](artwork-builder-specification.md#state-model) |
| Word entry, slots, selection, browser and filters | FR-01 to FR-07 |
| Shuffle, lock, undo and redo | FR-08 to FR-10 |
| Rearranging with dnd-kit, including keyboard and button alternatives | FR-10a, NFR-01 |
| Preview for both product families at correct proportions | FR-11, FR-12 |
| Persistence on the device | FR-24 |
| Prototype test with real people before polishing | [Design brief deliverables](design-brief.md#deliverables) |

**Needs before starting:** [OI-03 dimensions](decisions.md#oi-03-product-dimensions-and-formats), [OI-04 word limits](decisions.md#oi-04-word-length-limits), [OI-05 characters](decisions.md#oi-05-character-set), [OI-06 repeated photographs](decisions.md#oi-06-repeated-photographs), [OI-07 rearranging](decisions.md#oi-07-rearranging-letters).

**Exit criteria:** Builder acceptance criteria AC-1, AC-2, AC-3, AC-4, AC-5 and AC-8 pass in automated tests on phone and desktop. No axe-core violations. Core Web Vitals within the targets in [NFR-03](product-requirements.md#non-functional-requirements) on a mid-range phone profile.

## Phase 4: Commerce and fulfillment

**Goal:** A customer can buy a design in the Square Sandbox, and the owner can fulfill it.

| Work | Requirements |
| --- | --- |
| Pricing configuration, the shared price calculation and admin pricing | FR-13, FR-14, PD-02 |
| Review screen with spelling confirmation, and the cart | FR-15, FR-16, FR-19 |
| Server validation and recalculation; order snapshot | FR-17, AC-6, AC-7 |
| Square checkout, webhook verification, idempotent processing, reconciliation | NFR-05, [lifecycle](order-and-fulfillment-lifecycle.md#webhook-processing) |
| Print-file generation with preview parity | [Photography management](photography-management.md#print-file-generation) |
| Admin fulfillment queue and state changes | FR-20, FR-21 |
| Resend emails and the order status page | FR-18, FR-21 |

**Needs before starting:** [OI-01 pricing model](decisions.md#oi-01-pricing-model), [OI-10 production](decisions.md#oi-10-fulfillment-method), [OI-11 shipping](decisions.md#oi-11-shipping-and-pickup), [OI-12 tax](decisions.md#oi-12-tax). Actual prices ([OI-02](decisions.md#oi-02-actual-prices)) can wait until phase 5.

**Exit criteria:** A full Sandbox purchase works end to end in Playwright, from creating a design to the confirmation email. Duplicate and out-of-order webhook tests pass. A test print matches its preview.

## Phase 5: Launch readiness

**Goal:** Safe to take real orders.

| Work |
| --- |
| Real prices, policies and legal pages ([OI-02](decisions.md#oi-02-actual-prices), [OI-13](decisions.md#oi-13-returns-and-reprints)) |
| Accessibility audit, including manual screen-reader testing on iOS and Android |
| Performance pass against NFR-03 on real devices |
| Security review: RLS policies, webhook handling, secrets, image access ([ADR-0002](../adr/0002-credentials-and-photograph-handling.md)) |
| Error monitoring and alerts (NFR-09) |
| Production environment on Render, with production Square and Supabase credentials |
| Plan for the existing storefronts ([OI-16](decisions.md#oi-16-existing-storefronts)) |
| A small soft launch with friendly customers |

**Exit criteria:** Owner sign-off after the soft launch, with no open critical issues.

## Phase 6: Growth

Candidates, prioritized after launch using real data:

- Shareable design links (FR-25) and room-view preview (FR-11a)
- Customer accounts with saved designs and order history
- Discount codes and gift cards
- Print-lab integration, replacing manual steps ([PD-03](decisions.md#pd-03-manual-fulfillment-at-launch))
- Numbers and symbols, if not at launch ([OI-05](decisions.md#oi-05-character-set))
- Post-delivery follow-up and reviews
- Business and bulk ordering

## How this becomes work

When the owner approves this roadmap, each phase's table becomes a set of GitHub issues using the feature template, grouped by a milestone named after the phase. Each issue links the requirement IDs it implements.
