# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report privately through GitHub's [private vulnerability reporting](https://github.com/amydenzer/photo-letter-project/security/advisories/new). Include:

- what you found and where,
- steps to reproduce it, and
- the impact you expect.

You should receive an acknowledgment within five business days. Please allow time for a fix before disclosing publicly.

## Scope

In scope: this repository's code, configuration and CI workflows, and the deployed application once it exists.

Out of scope: issues in Supabase, Square, Resend, Render or GitHub themselves. Report those to the provider.

## How the project handles sensitive data

- Card payments are processed on Square's hosted checkout. Card data never reaches this application.
- Credentials and photographs are handled according to [ADR-0002](docs/adr/0002-credentials-and-photograph-handling.md).
- Secret scanning, push protection and Dependabot security updates are enabled for this repository.
