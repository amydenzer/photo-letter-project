# Architecture Decision Records

This directory records the significant technical decisions behind Photo Letter Project: what was decided, why, and what it costs us.

An ADR is worth writing when a decision:

- is expensive to reverse (a database, a payment provider, a hosting platform),
- constrains how future features are built (a security model, a data layout), or
- would leave a future contributor asking "why is it done this way?"

## Process

1. Copy [`0000-template.md`](0000-template.md) to the next free number, for example `0003-short-title.md`.
2. Open it as **Proposed** in the same pull request as the work it describes, or in its own pull request when the decision comes first.
3. Mark it **Accepted** when the pull request is merged.
4. Do not rewrite accepted ADRs. To change a decision, write a new ADR and mark the old one **Superseded by ADR-NNNN**.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-application-stack.md) | Application stack | Accepted |
| [0002](0002-credentials-and-photograph-handling.md) | Credentials and photograph handling | Accepted |
