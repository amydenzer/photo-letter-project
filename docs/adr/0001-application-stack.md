# ADR-0001: Application stack

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [#1](https://github.com/amydenzer/photo-letter-project/issues/1)

## Context

Photo Letter Project sells personalized letter art: a customer spells a word, picks a photograph for each letter, arranges and previews the piece in the browser, and pays for a print.

The product shapes the stack in five ways:

1. **Interactive editing.** Customers rearrange letters and photographs and see the result immediately, on phones as well as desktops.
2. **Valuable images.** Photographs are the business's product. Full-resolution originals must never be publicly reachable, but customers need fast previews.
3. **Money.** Prices change with the customer's choices, so the price the customer pays must be calculated and checked on the server, and a payment must never be recorded twice.
4. **A small team.** One developer builds and runs it, so the stack should mean few separate services to operate.
5. **A public portfolio.** The code should show current, widely recognized practices that a reviewer can evaluate.

## Decision

### Frontend

| Choice | Role |
| --- | --- |
| Next.js (App Router) | Routing, server rendering and the server boundary |
| React | UI components |
| TypeScript, `strict` mode | Static types across client and server |
| Tailwind CSS | Styling |
| shadcn/ui | Accessible UI components, copied into the repository so they can be changed |
| dnd-kit | Drag-and-drop arrangement of letters and photographs |

### Backend

| Choice | Role |
| --- | --- |
| Next.js Route Handlers and Server Actions | Server API. Route Handlers serve external callers such as webhooks; Server Actions handle form changes made from the UI. |
| Supabase PostgreSQL | Primary database |
| Supabase Auth | Customer and administrator accounts |
| Supabase Storage | Photograph and rendered-artwork storage |
| Supabase JavaScript SDK with generated types | Typed database access. Types are generated from the database schema, not written by hand. |
| SQL migrations in version control | Every schema change is a reviewed, repeatable migration |
| Row-level security (RLS) | Access rules enforced in the database itself |
| Zod | Validation of every input that crosses a trust boundary |

### Image processing

| Choice | Role |
| --- | --- |
| Sharp | Resizing, format conversion and metadata removal on the server |
| Private storage bucket | Original photographs; never served directly |
| Optimized previews | Small, watermark-ready derivatives used by the editor |
| Protected print-resolution assets | Produced for fulfillment only, reachable only through short-lived signed URLs |

The detailed rules are in [ADR-0002](0002-credentials-and-photograph-handling.md).

### Commerce

| Choice | Role |
| --- | --- |
| Square Checkout API | Hosted payment page, so card data never touches our servers |
| Square webhooks | Source of truth for payment status |
| Server-side pricing | The server recalculates the price from the order's configuration. It never trusts a price sent by the browser. |
| Idempotent payment processing | Idempotency keys on Square requests, and webhook events recorded by ID so a repeated delivery does nothing |
| Square Sandbox | All development and CI; production credentials exist only in the production environment |

### Email

Resend for transactional email such as order confirmations and shipping updates.

### Testing

| Choice | Role |
| --- | --- |
| Vitest | Unit and integration tests |
| React Testing Library | Component tests that check behavior visible to the user |
| Playwright | End-to-end tests in real browsers |
| axe-core | Automated accessibility checks inside component and end-to-end tests |

### Infrastructure

| Choice | Role |
| --- | --- |
| GitHub Actions | Continuous integration |
| Render | Hosting the Next.js server as a long-running Node.js web service |
| npm | Package manager; `package-lock.json` is committed |
| Node.js 26 (Active LTS, "Lithium") | Runtime, pinned in `.nvmrc` |
| CYC Stack | AI-assisted development workflow with recorded verification (see [CONTRIBUTING](../../CONTRIBUTING.md#ai-assisted-development)) |

## Rationale

- **One framework for the UI and the server.** Next.js covers rendering, the API and server-only code in one deployable unit. Server Components and Server Actions keep secrets and pricing logic on the server by default, which matters for a store.
- **Supabase instead of a hand-assembled backend.** Postgres, authentication and file storage come from one provider with one access model. RLS lets the database enforce "a customer can see only their own orders and photographs", so a mistake in application code doesn't expose other customers' data. The alternatives were separate services (for example, a managed Postgres, Auth.js and S3), which would add services to operate and integrate without solving a problem we have.
- **Migrations and generated types.** Schema changes are reviewed in pull requests like code, and changing the schema updates the TypeScript types, so the compiler catches code that no longer matches the database.
- **Zod at every boundary.** TypeScript types disappear at runtime. Zod checks form data, webhook bodies and environment variables when they arrive, and gives one schema that produces both the type and the check.
- **shadcn/ui and dnd-kit.** Both are built for accessibility. dnd-kit supports keyboard and screen-reader drag and drop, which the editor needs to be usable by everyone. shadcn/ui components are our own code, so they don't add a dependency that limits styling.
- **Sharp on the server.** It is the standard Node.js image library and is what Next.js itself uses for image optimization. Doing the processing on the server means originals are never sent to the browser.
- **Square Checkout.** It is a hosted page, so card data never touches our servers and PCI scope stays minimal. Webhooks, rather than the browser redirect, decide whether an order is paid, because a customer can close the tab before the redirect.
- **Render over serverless hosting.** A long-running Node.js service avoids cold starts and serverless function time limits during image processing, and Sharp's native binaries run there without special packaging.
- **Testing in three layers.** Fast unit tests catch logic errors, component tests catch interaction errors, and a small set of Playwright journeys (for example, compose a letter and pay in the Sandbox) catches integration errors. axe-core runs in the component and end-to-end layers so accessibility regressions fail CI.

## Consequences

- **Supabase is central.** Database, auth and storage share one vendor. Postgres and SQL migrations keep the data portable, but auth and storage would have to be migrated deliberately if we left.
- **RLS has to be tested.** Policies are code. Every table gets policies in the migration that creates it, and tests that check what one user can and can't reach.
- **The Supabase secret key bypasses RLS.** (Older Supabase projects call it the service-role key.) It is used only in server code that genuinely needs it (for example, webhook processing) and never in code that reaches the browser. Browser code uses the publishable key, which RLS restricts.
- **Webhook processing must be idempotent from day one.** Square may deliver an event more than once, or deliver events out of order.
- **Render runs one long-lived server.** Image work that takes too long for a request may later need a background worker. We'll decide that when processing times are measured.
- **The editor is the hardest component.** Drag and drop, live preview and accessibility meet there. It gets the most component and end-to-end tests.

## Open questions

- Guest checkout, required accounts, or both.
- Pricing rules: what changes the price (letter count, size, frame, finish).
- Fulfillment: who prints and how print files reach them.
- How long customer photographs are kept after an order is complete.
- Background job runner for long image processing, if one is needed.
