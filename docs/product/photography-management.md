# Photography management

- **Status:** Draft for owner review
- **Implements:** [PD-04 private original photography](decisions.md#pd-04-private-original-photography), [FR-05, FR-07, FR-22, FR-23](product-requirements.md#functional-requirements), [NFR-03, NFR-06](product-requirements.md#non-functional-requirements)
- **Builds on:** [ADR-0002 credentials and photograph handling](../adr/0002-credentials-and-photograph-handling.md)
- **Waiting on:** [OI-08 themes](decisions.md#oi-08-themes), [OI-09 photographer credit](decisions.md#oi-09-photographer-credit), [OI-14 catalog source](decisions.md#oi-14-photo-catalog-source), [OI-17 watermark](decisions.md#oi-17-watermark)

## Goals

1. Customers see **fast, beautiful previews** on every device.
2. Originals and print files **can't be obtained** by anyone who isn't authorized ([NFR-06](product-requirements.md#non-functional-requirements)).
3. The owner can add and curate photographs **without technical help** (FR-22).
4. The catalog's **coverage** is visible, so gaps are known before customers find them (FR-23).

## Catalog record

| Field | Purpose | Visibility |
| --- | --- | --- |
| ID | Stable identifier | Internal (public IDs are opaque) |
| Character | The letter the photograph shows (A–Z, [OI-05](decisions.md#oi-05-character-set)) | Public |
| Themes | One or more themes or collections ([OI-08](decisions.md#oi-08-themes)) | Public |
| Description | A short accessible description, for example "Letter A formed by a wrought-iron gate" (FR-07) | Public |
| Photographer | Credit, and the internal licensing record ([OI-09](decisions.md#oi-09-photographer-credit)) | Public only if approved |
| Focal crop | The region that frames the letter, used by previews and print files | Internal |
| Print suitability | Maximum print size at an acceptable resolution, derived from the original | Internal |
| Status | Draft, published or retired | Internal |
| Location | **Not stored by default.** A place appears only as a theme (for example "Aloha"), never as coordinates. | none |

## Storage tiers

| Tier | Contents | Bucket | Access |
| --- | --- | --- | --- |
| **Original** | The file exactly as uploaded | Private | Server processes only. Never served. |
| **Preview** | Resized, recompressed derivatives, metadata removed, optional watermark ([OI-17](decisions.md#oi-17-watermark)) | Private, served through a CDN or image route with controlled sizes | Public pages and the builder |
| **Print** | A composed print-ready file for one paid order item | Private | Admin and fulfillment, through signed links that expire in minutes |

Preview sizes are **capped** at what the largest screen layout needs. No public URL ever serves more pixels than that.

## Ingestion pipeline

```mermaid
flowchart LR
  Upload["Owner uploads original"] --> Validate["Validate format, size, dimensions by content"]
  Validate --> Store["Store original privately"]
  Store --> Derive["Sharp: crop, resize to preview sizes, strip metadata, convert to AVIF/WebP/JPEG"]
  Derive --> Draft["Draft record: character, themes, description"]
  Draft --> Review["Owner reviews preview and crop"]
  Review --> Publish["Publish: available in builder"]
```

1. **Validate.** The server checks the real file type and dimensions from the file's content, ignoring its name, and rejects files too small to print at the smallest product size.
2. **Store** the original privately ([ADR-0002](../adr/0002-credentials-and-photograph-handling.md)).
3. **Derive** previews with Sharp: apply the focal crop, generate a small set of widths in modern formats with a JPEG fallback, and **strip all metadata**, including EXIF location.
4. **Describe.** The owner sets the character, themes and description. The form suggests the character from the file name when possible, but a person confirms it.
5. **Publish.** Only published photographs appear to customers. Retiring a photograph hides it without breaking past orders or saved designs.

Bulk upload is supported for the initial catalog import ([OI-14](decisions.md#oi-14-photo-catalog-source)).

## Print-file generation

- Generated **only for a paid order item**, by the server, from the originals and the order's snapshot ([order lifecycle](order-and-fulfillment-lifecycle.md)).
- Uses the same layout description as the preview ([parity](artwork-builder-specification.md#preview-and-print-parity)) at the product's print resolution.
- Output format and color profile follow the production method ([OI-10](decisions.md#oi-10-fulfillment-method)).
- Tiles produce one file per tile, or one sheet, depending on the production method.
- Download links are signed, short-lived, and logged.

## Serving performance

- Responsive images (`srcset` and `sizes`) with modern formats. The builder grid loads small thumbnails first.
- Long-lived caching for immutable derivatives (content-addressed file names), so changes publish under new names.
- Placeholder colors or blurred thumbnails prevent layout shift ([NFR-03](product-requirements.md#non-functional-requirements)).

## Protection measures, and their limits

| Measure | Protects against | Limit |
| --- | --- | --- |
| Originals and print files private | Direct download at print quality | none for unauthorized users |
| Capped preview sizes | Printing previews at product size | A screen-sized image can still be captured |
| Optional watermark ([OI-17](decisions.md#oi-17-watermark)) | Casual reuse of previews | Reduces visual quality, so a trade-off |
| No right-click or drag blocking | n/a. Deliberately **not** used. | It blocks nothing determined and harms accessibility. |

The goal is that **print-quality** files are never exposed. Screen-quality images on a public website can't be fully protected, and pretending otherwise harms real users.

## Coverage report

The admin coverage view (FR-23) shows published photographs **per letter × theme**, highlighting:

- letters below a minimum number of options (the threshold is set by the owner);
- themes that can't spell common words because letters are missing;
- letters whose photographs are all from a single theme.

It is the main tool for deciding what to photograph next.
