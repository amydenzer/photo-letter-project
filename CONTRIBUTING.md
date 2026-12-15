# Contributing

This guide describes how changes reach `main`. The same rules apply to every contributor, including the maintainer and AI assistants.

## Workflow

1. **Start from an issue.** Every feature, fix or chore is tracked by a GitHub issue that states the goal and how we'll know it's done.
2. **Branch from `main`** using `<type>/<short-description>`:

   | Prefix | Use for |
   | --- | --- |
   | `feat/` | New user-facing behavior |
   | `fix/` | Bug fixes |
   | `chore/` | Tooling, configuration and dependencies |
   | `docs/` | Documentation only |
   | `refactor/` | Restructuring code without changing behavior |
   | `test/` | Adding or improving tests only |
   | `ci/` | CI and automation |

3. **Commit in small, meaningful steps.** Each commit should leave the project working and do one thing a reviewer can follow. Don't split a change artificially, and don't combine unrelated changes.
4. **Push completed, verified increments** so progress is visible on the pull request.
5. **Open a pull request** using the template. Link the issue (`Closes #N`), explain the technical approach and trade-offs, and describe how the change was verified.
6. **CI must pass.** `main` is protected: changes arrive only through pull requests, force pushes are blocked, and required checks must succeed.
7. **The maintainer approves and merges.** Pull requests are merged with a merge commit, so the branch's individual commits stay in history. Branches are deleted automatically after merging.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional scope>): <imperative summary, 72 characters or fewer>

<body: what changed and why, wrapped at 72 characters>

Refs #N
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. Mark breaking changes with `!` after the type and a `BREAKING CHANGE:` footer.

Commits use the author's GitHub noreply email address so that personal addresses aren't published:

```sh
git config user.email "<id>+<username>@users.noreply.github.com"
```

## Definition of done

A change is ready to merge when:

- [ ] Tests that cover the new behavior are part of the same change.
- [ ] Lint, type checks, tests and accessibility checks pass locally and in CI.
- [ ] UI changes work with a keyboard, at phone and desktop widths, and pass axe-core checks.
- [ ] Security implications are considered: input validation, authorization (RLS), secrets, photographs.
- [ ] Significant decisions are recorded as an [ADR](docs/adr/README.md).
- [ ] Documentation is updated where behavior or setup changed.

## Local setup

The application is not scaffolded yet. This section will cover installing dependencies, starting local Supabase, and running each test layer.

Prerequisites:

- Node.js 26 LTS (`nvm use` reads [`.nvmrc`](.nvmrc))
- npm
- A Supabase development project and a Square Sandbox account (needed once the application exists)

Environment variables are documented in [`.env.example`](.env.example). Copy it to `.env.local`. Never commit real values. See [ADR-0002](docs/adr/0002-credentials-and-photograph-handling.md).

## Checks

CI runs the following on every pull request. They will grow when the application is scaffolded.

| Check | What it enforces | Run locally |
| --- | --- | --- |
| Repository policy | Photograph, image metadata, file-size and environment-file rules from ADR-0002 | `node --test scripts/repo-policy` then `node scripts/repo-policy/check.mjs` |
| Markdown | Consistent, readable documentation | `npx markdownlint-cli2` |
| Workflows | GitHub Actions syntax and common mistakes | [actionlint](https://github.com/rhysd/actionlint) |
| Secrets | No credentials in the history of the pull request | [Gitleaks](https://github.com/gitleaks/gitleaks) |

## AI-assisted development

This project uses [CYC Stack](https://github.com/TheDThompsonDev/cyc-stack) with Claude Code. CYC guides an assistant through Scout → Build → Verify → Deliver, runs the checks configured in [`.cyc/config.json`](.cyc/config.json), and records the evidence.

- The vendored engine lives in `.cyc/engine/` and is managed by the installer. Don't edit it by hand. Update with `npx cyc-stack@<version> init --dry-run`, review the changes, then run without `--dry-run`.
- Per-run data (`.cyc/runtime/`, `.cyc/runs/`, `.cyc/queues/`) stays local and is ignored by git, as are Claude Code's personal files (`.claude/settings.local.json`, `CLAUDE.local.md`).
- Project knowledge that CYC retains in `docs/context/` is committed and **public**. It may describe code, decisions and verified behavior. It must never contain credentials, customer data, photographs, supplier pricing or other private business information. Keep those in the private stores described in ADR-0002.
- The Claude Code hooks in `.claude/settings.json` run `node` on each prompt and when a response ends. Read [`scripts/claude-hooks/cyc.mjs`](scripts/claude-hooks/cyc.mjs) before trusting this folder in Claude Code. You can inspect active hooks with `/hooks`.
- AI-assisted changes follow the same rules as any other change: issues, small commits, pull requests and human review before merging.
