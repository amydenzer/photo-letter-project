# ADR-0002: Credentials and photograph handling

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [#1](https://github.com/amydenzer/photo-letter-project/issues/1), [ADR-0001](0001-application-stack.md)

## Context

This is a public repository for a business whose product is photography. Two kinds of material must never leak:

1. **Credentials:** Supabase, Square and Resend keys. A leaked Square or Supabase secret key can move money or expose every customer's data.
2. **Photographs:** the photographer's originals and customers' uploads. Originals are the business's inventory. Photo files can also carry EXIF metadata such as GPS coordinates, camera serial numbers and timestamps that reveal where and when they were taken.

Anything committed to a public repository should be treated as permanently published, even if it is deleted later. So protection has to stop leaks before they happen, not clean up afterward.

## Decision

### Credentials

1. **Environment variables only.** Secrets are never written in source code, tests, fixtures, documentation or commit messages.
2. **`.env.example` is the only committed environment file.** It lists every variable with a placeholder value and says whether the variable is public or secret. Real values go in `.env.local`, which git ignores.
3. **The `NEXT_PUBLIC_` prefix is reserved for values that are safe to publish.** Next.js sends these to the browser. A secret never gets this prefix.
4. **Secrets are read only in server code.** Modules that read secrets import `server-only`, so a build fails if browser code imports them. Environment variables are validated with Zod when the server starts, so a missing or malformed value fails immediately instead of partway through a checkout.
5. **Each environment has its own credentials.** Development and CI use Square Sandbox and a non-production Supabase project. Production credentials exist only in Render's environment settings and, if a workflow ever needs one, in GitHub Actions secrets.
6. **Automated detection.** GitHub secret scanning and push protection are on for the repository, and CI runs Gitleaks on every pull request.
7. **Respond to a leak by rotating the key.** If a secret is committed, rotate it at the provider first. Removing it from git history is cleanup, not a fix.

### Photographs

1. **No real photographs in git.** Originals, customer uploads and print-resolution files live only in private Supabase Storage buckets. Camera and editing formats (RAW, TIFF, HEIC, PSD and similar) are ignored by git everywhere.
2. **Committed images are limited to known places:** site assets in `public/`, documentation images in `docs/`, and test fixtures in `tests/fixtures/` or `**/__fixtures__/`. CI rejects image files anywhere else.
3. **Committed images contain no metadata.** CI rejects any committed JPEG or PNG that contains EXIF data. Test fixtures are synthetic or license-cleared images, never customer photographs.
4. **Three storage tiers:**

   | Tier | Bucket | Who can read | How |
   | --- | --- | --- | --- |
   | Original upload | private | The owner (enforced by RLS) and server processes | Never served directly |
   | Preview | private, served through short-lived signed URLs, or public only for watermarked catalog images | Shown in the editor | Resized and recompressed by Sharp, metadata removed |
   | Print-resolution | private | Server processes and fulfillment | Signed URLs that expire in minutes |

5. **Metadata is removed on upload.** Every derived image is produced by Sharp with metadata removed. Originals are kept exactly as uploaded but are never served.
6. **Uploads are validated by their content.** The server checks the actual file format and dimensions and ignores the file extension and the declared content type. Size limits are enforced before processing starts.

## Rationale

- Preventing leaks is cheap. Recovering from one in a public repository is not, because forks, caches and scrapers keep copies.
- Enforcing rules in CI, rather than only writing them down, means a tired developer can't break them by accident, and a reviewer can see them enforced.
- Private buckets with signed URLs are Supabase's native model. They work with RLS, so the same ownership rules protect both table rows and files.

## Consequences

- Contributors need their own Supabase and Square Sandbox credentials to run the app. `.env.example` and the contributing guide explain how to get them.
- Test fixtures must be generated or license-cleared, which takes slightly longer than dropping in a photograph.
- Showing a preview needs a server request to create a signed URL. Caching signed URLs is a later performance decision.

## Open questions

- How long customer uploads are kept after fulfillment, and how deletion requests are handled.
- Whether catalog previews are watermarked, and how.
