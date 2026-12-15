# Research: existing storefronts

- **Reviewed:** 2026-12-15
- **Sources:** [photoletters.zenfolio.com](https://photoletters.zenfolio.com/) (home, both product galleries, photo gallery index, About) and [photoletterproject.square.site](https://photoletterproject.square.site/)
- **Method:** Automated page fetch. Findings are limited to what the pages showed as text. Interactive menus, images and visual styling couldn't be assessed this way.

## Limits of this review

- **The Square site couldn't be read.** It renders its content with JavaScript, and the fetch returned an empty page. Its products, prices and ordering flow are **not reflected here** and need a manual walkthrough with the owner ([OI-16](../decisions.md#oi-16-existing-storefronts)).
- **The Zenfolio contact page** returned an access error.
- No customer interviews, sales data or analytics were available, so the findings are observations, not evidence of customer behavior.

## What the business says about itself

- The name is **Photo Letter Project**. Product areas are called "Photo Letter Art – Framed" (also titled "Wall Art") and "Photo Letter Tiles".
- The About page describes **a collective of photographers** who "roam around finding the best and most unique letters", each with their own style, and gives examples such as rustic country letters, modern city architecture, and Paris.
- The tone is warm, enthusiastic and informal.

## Products and catalog (as observed)

- Two products: framed wall art and letter tiles, each with a gallery of about 300 photographs.
- **No prices, sizes, frame options or materials appeared in the page text.** The product pages tell customers to choose a "size word" from a side menu, which the fetch couldn't see.
- Photographs are grouped into sub-galleries with **unexplained short codes** (for example "GBY", "RTF") and a few named collections ("Aloha Collection – Tiles" and "Aloha Collection – Wall Art"). The "Hearts" and "Numbers" galleries exist but are empty.
- Photos have no visible titles, letter labels or theme labels in the page text.

## How ordering works today (as observed)

The only instruction found: choose the size word, then "click purchase everything" to see all the photos. The ordering flow is built on a photo-gallery platform's print-purchase feature, not on a product designed for composing words.

## Friction this suggests

| Observation | Effect on a customer | How the new product addresses it |
| --- | --- | --- |
| Price and size aren't visible up front | Uncertainty, and leaving to ask | Live price and a dimensioned preview at every step ([FR-12](../product-requirements.md#products-and-pricing), [FR-11](../product-requirements.md#preview)) |
| Customers must work out which photo matches which letter | Effort, and errors in the order | The builder shows only valid photos for each letter ([FR-02](../product-requirements.md#composition)) |
| No way to see the finished word before buying | Low confidence for a personal, often gift purchase | A real-time preview of the complete artwork ([FR-11](../product-requirements.md#preview)) |
| Opaque gallery names and empty galleries | The catalog feels unfinished | Human-readable themes, and only published photos are shown ([photography management](../photography-management.md)) |
| The gallery platform's guestbooks show unrelated spam links | Damages trust right before a purchase | No unmoderated public user content at launch |
| Ordering instructions are a single terse sentence | Confusion about how to order several letters | The composition itself is the order. No separate per-photo purchases. |

## What to keep

- **The collective, "found letters" story.** It is distinctive and emotionally appealing: real places, real details, many eyes.
- **Location and style collections** (such as Aloha). Customers may want a word made entirely from one place or mood, which supports theme filtering ([FR-05](../product-requirements.md#browsing-and-filtering)).
- **Both product families**, framed art and tiles.
