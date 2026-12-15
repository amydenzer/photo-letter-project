# Photo Letter Project

[![CI](https://github.com/amydenzer/photo-letter-project/actions/workflows/ci.yml/badge.svg)](https://github.com/amydenzer/photo-letter-project/actions/workflows/ci.yml)

An interactive full-stack e-commerce application for creating personalized photographic letter art. Customers spell a word, choose a photograph for each letter, arrange and preview the piece in real time, see the price update as they go, and pay through Square.

> **Status:** Product discovery. The engineering foundation is in place, and the product is being defined in [`docs/product/`](docs/product/README.md). The application itself is not built yet. Progress is tracked in [issues](https://github.com/amydenzer/photo-letter-project/issues) and [pull requests](https://github.com/amydenzer/photo-letter-project/pulls).

## Stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript (strict), Tailwind CSS, shadcn/ui, dnd-kit |
| Backend | Next.js Route Handlers and Server Actions, Zod |
| Data | Supabase PostgreSQL with row-level security, Auth and Storage; SQL migrations; generated types |
| Images | Sharp; private originals, optimized previews, protected print-resolution files |
| Payments | Square Checkout API and webhooks, with server-side pricing and idempotent processing |
| Email | Resend |
| Testing | Vitest, React Testing Library, Playwright, axe-core |
| Infrastructure | GitHub Actions, Render, Node.js 26 LTS, npm |

The reasons behind each choice are in [ADR-0001](docs/adr/0001-application-stack.md).

## Engineering approach

- **Decisions are written down.** [Architecture decision records](docs/adr/README.md) explain what was chosen, why, and what it costs.
- **Security is designed in, not added later.** Credentials and photographs follow [ADR-0002](docs/adr/0002-credentials-and-photograph-handling.md), and CI enforces the rules it can check.
- **`main` is protected.** Every change arrives through a pull request linked to an issue, with passing checks and the maintainer's approval. Merge commits keep each branch's commit history.
- **Tests ship with features.** Unit, component, end-to-end and accessibility tests are written alongside the code they cover.
- **Accessibility is a requirement.** The editor must work with a keyboard and a screen reader as well as a mouse or touch.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow and definition of done.

## Repository guide

| Path | Contents |
| --- | --- |
| [`docs/product/`](docs/product/README.md) | Product discovery: requirements, design brief, builder specification, roadmap |
| [`docs/adr/`](docs/adr/) | Architecture decision records |
| [`scripts/repo-policy/`](scripts/repo-policy/) | Dependency-free checker for the ADR-0002 rules, with tests |
| [`.github/`](.github/) | CI workflow, Dependabot, issue and pull request templates |
| [`.cyc/`](.cyc/), [`.claude/`](.claude/) | [CYC Stack](https://github.com/TheDThompsonDev/cyc-stack) AI-assisted workflow (vendored engine and Claude Code hooks) |

## Security

Please report vulnerabilities privately. See [SECURITY.md](SECURITY.md).
