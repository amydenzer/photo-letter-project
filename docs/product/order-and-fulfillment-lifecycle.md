# Order and fulfillment lifecycle

- **Status:** Draft for owner review
- **Implements:** [PD-01 guest checkout](decisions.md#pd-01-guest-checkout), [PD-03 manual fulfillment](decisions.md#pd-03-manual-fulfillment-at-launch), [FR-15 to FR-21](product-requirements.md#checkout), [NFR-05, NFR-08, NFR-09](product-requirements.md#non-functional-requirements)
- **Waiting on:** [OI-10 production](decisions.md#oi-10-fulfillment-method), [OI-11 shipping and pickup](decisions.md#oi-11-shipping-and-pickup), [OI-13 returns and reprints](decisions.md#oi-13-returns-and-reprints)

## Principles

1. **Square confirms payment; the browser doesn't.** An order becomes paid only when a verified Square webhook says so. The customer's redirect back to the site is a courtesy, not evidence.
2. **Every transition is explicit and recorded:** who or what made it, when, and why.
3. **Repeats are harmless.** Webhooks can arrive twice or out of order. Processing them again changes nothing (NFR-05).
4. **The model is automation-ready.** Manual steps today ([PD-03](decisions.md#pd-03-manual-fulfillment-at-launch)) use the same states a print-lab integration would later use.
5. **Customers hear about what matters**, and only that.

## States

```mermaid
stateDiagram-v2
  [*] --> awaiting_payment: Checkout created
  awaiting_payment --> paid: Square payment completed (webhook)
  awaiting_payment --> expired: Checkout abandoned or link expired
  paid --> in_production: Owner starts production
  paid --> on_hold: Problem found
  in_production --> on_hold: Problem found
  on_hold --> in_production: Resolved
  in_production --> shipped: Tracking recorded
  in_production --> ready_for_pickup: Pickup offered (OI-11)
  shipped --> completed: Delivered or after a set period
  ready_for_pickup --> completed: Collected
  paid --> canceled: Canceled before production
  on_hold --> canceled: Cannot be fulfilled
  canceled --> refunded: Refund completed (webhook)
  completed --> [*]
  expired --> [*]
  refunded --> [*]
```

| State | Meaning | Set by |
| --- | --- | --- |
| `awaiting_payment` | Design validated, price calculated, Square checkout created | System |
| `expired` | No payment within the checkout window | System (scheduled check) |
| `paid` | Verified payment received, so the order enters the fulfillment queue | Square webhook |
| `in_production` | Print file generated and production started | Owner |
| `on_hold` | Something needs attention (a file issue, an address problem, a customer request) | Owner |
| `shipped` | Handed to the carrier, tracking recorded | Owner |
| `ready_for_pickup` | Available for collection, if pickup is offered ([OI-11](decisions.md#oi-11-shipping-and-pickup)) | Owner |
| `completed` | Delivered or collected | Owner, or automatically after a period set by the owner |
| `canceled` | Will not be fulfilled | Owner |
| `refunded` | Money returned (fully or partly), as confirmed by Square | Square webhook |

Partial refunds (for example a reprint credit) are recorded as refund records on the order without necessarily changing its state.

## Checkout and payment

```mermaid
sequenceDiagram
  participant C as Customer
  participant A as Our server
  participant S as Square
  C->>A: Continue to checkout (design ID)
  A->>A: Validate design, recalculate price
  A->>S: Create checkout (idempotency key = order ID)
  S-->>A: Checkout URL
  A-->>C: Redirect to Square
  C->>S: Pay
  S-->>C: Redirect to confirmation page
  S->>A: Webhook: payment completed
  A->>A: Verify signature, record event, mark paid
  A->>C: Confirmation email
```

1. The server creates the order in `awaiting_payment` **before** contacting Square, with the full snapshot ([pricing configuration](product-and-pricing-configuration.md#server-authority-and-checkout)).
2. The Square checkout request uses an **idempotency key derived from the order**, so a retry never creates a second checkout.
3. The confirmation page shows "We're confirming your payment" until the webhook arrives, then the full confirmation. It never claims payment on its own.

## Webhook processing

| Step | Rule |
| --- | --- |
| Verify | Check Square's HMAC-SHA256 signature over the registered notification URL plus the raw request body, using the signature key. Reject anything that fails, and log it. |
| Record | Store the event ID with a **unique constraint** before acting. A duplicate ID is acknowledged and ignored. |
| Apply | Look up the order from Square's reference and apply the transition **only if it is valid from the current state**. Late or out-of-order events that would move an order backward are recorded but not applied. |
| Respond | Return success quickly. Slow side effects (emails, print-file generation) run afterward and are retried on failure (NFR-08). |
| Reconcile | A scheduled job compares recent Square payments with orders, catching any webhook that never arrived. |

## Manual fulfillment workflow

1. **Notify:** A new `paid` order appears in the admin **Today** view, and the owner gets an email.
2. **Prepare:** The owner opens the order, checks the preview, spelling and address, and generates the print file ([photography management](photography-management.md#print-file-generation)).
3. **Produce:** The owner marks the order `in_production` and produces the piece, or orders it from a lab ([OI-10](decisions.md#oi-10-fulfillment-method)).
4. **Ship or hand over:** The owner records the carrier and tracking number (`shipped`) or marks it `ready_for_pickup`.
5. **Close:** The order becomes `completed`.

Any step can move to `on_hold` with a note. Long-waiting orders are highlighted in **Today**.

## Customer communication

| Trigger | Email | Contents |
| --- | --- | --- |
| `paid` | Order confirmation | Artwork preview, items, price breakdown, what happens next, status link |
| `in_production` | Your piece is being made | Expected timing ([OI-11](decisions.md#oi-11-shipping-and-pickup)) |
| `shipped` | On its way | Carrier and tracking link |
| `ready_for_pickup` | Ready to collect | Pickup details |
| `on_hold` (customer-facing reasons only) | We need a quick check | What's needed and how to reply |
| `canceled`, `refunded` | Cancellation or refund confirmation | Amount and timing |

Emails are sent through Resend from a verified domain ([OI-15](decisions.md#oi-15-brand-and-domain)). Each send is recorded on the order, and failures are visible in **Today** with a resend action.

The **order status page** (`/order/[reference]`) is reached through a link containing an unguessable token. It shows the current state, the history and the artwork preview, and nothing that would expose other orders.

## Data and retention

- An order stores the purchaser's name, email and shipping address as provided by Square, and nothing more than fulfillment needs (NFR-07).
- Card details never reach our systems. Square handles them.
- Retention periods for order records and print files are set with the owner. Print files can be regenerated from the snapshot, so they can be deleted soon after completion.
