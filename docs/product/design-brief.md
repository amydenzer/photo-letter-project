# Design brief

- **Status:** Draft for owner review
- **Related:** [Product requirements](product-requirements.md), [Customer personas](customer-personas.md), [Information architecture](information-architecture.md), [OI-15 brand identity](decisions.md#oi-15-brand-and-domain)

## The one-sentence brief

**Let the photographs do the talking, and make creating something personal feel effortless, tactile and a little magical.**

## Objectives

1. **Show the art first.** Every screen gives the photography the most space and the best treatment. Interface chrome recedes.
2. **Make creation the experience.** Typing a name and watching it become art should be the moment people remember and share.
3. **Earn trust for a personal purchase.** Clear prices, honest proportions and a calm checkout path, with nothing that feels like a template store.
4. **Be intuitive without instructions.** If a feature needs a tooltip to explain it, the design isn't finished.

## Audience

Primarily the [gift giver](customer-personas.md#primary-the-gift-giver) and the [home curator](customer-personas.md#primary-the-home-curator): visually aware adults buying something meaningful, mostly on phones, often for the first time.

## Positioning

| We are | We are not |
| --- | --- |
| A gallery of found letters, curated by photographers | A generic personalization or name-sign store |
| Crafted, premium and personal | Cheap, cute or novelty |
| Calm and confident | Busy, salesy or urgent ("only 2 left!") |
| Playful in the builder | Playful everywhere |

## Design principles

Each principle is a test that a design must pass.

1. **Photography leads.** *Is the photography the largest, highest-quality thing on the screen?* Neutral surroundings, generous space, no decorative imagery competing with the letters.
2. **Every element earns its place.** *What does this help the customer do or feel?* If there's no answer, remove it. This applies to words, icons, sections and animations.
3. **Direct manipulation.** *Can the customer act on the artwork itself?* Selecting a letter, swapping a photo or reordering happens in the preview, not in a separate form.
4. **Tactile and physical.** *Does it feel like handling real prints?* Tiles have subtle depth and respond to touch. Movement has weight and follows the finger. Frames and paper read as materials, not flat outlines.
5. **Show the real thing.** *Will the customer get what they see?* Proportions, frame finishes and mat proportions in the preview match the product. No idealized mockups that print differently.
6. **Calm confidence.** *Is the next step obvious, and is there only one primary action?* No surprise costs, no countdowns, no dark patterns.
7. **Accessible is premium.** *Does it work with a keyboard, a screen reader, zoom and reduced motion?* Accessibility is a quality bar, not a separate mode.

## Visual direction

These are starting directions for a design exploration, not final specifications. Brand assets the owner wants to keep take priority ([OI-15](decisions.md#oi-15-brand-and-domain)).

### Color

- A **gallery-neutral palette**: warm off-white and deep charcoal, so photographs of every theme and color sit comfortably together.
- **One restrained accent** for primary actions and the focus state, chosen so it never clashes with photographs and meets WCAG contrast.
- A dark mode is optional. If included, it must also present the photographs well, not just invert the interface.

### Typography

- An **expressive serif or refined display face** for headlines and the customer's own word: editorial and gallery-like.
- A **highly legible sans-serif** for interface text, prices and forms.
- The customer's word appears in type only where needed (for example the spelling confirmation). Elsewhere the photographs *are* the word.

### Imagery

- Real product photographs: finished frames on walls, tiles on shelves, and hands holding prints, in natural light.
- Behind-the-scenes glimpses of finding letters in the world support the collective's story.
- No stock photography and no AI-generated imagery presented as the product.

### Layout

- Large, edge-to-edge photographs, generous white space, and a clear rhythm.
- In the builder, **the artwork occupies the visual center** at every breakpoint. Controls sit at the edges (a bottom sheet on phones, a side panel on larger screens).

### Motion

- Motion explains change: letters settling into place, a shuffle that visibly deals new photographs, a lock that clicks.
- Short and physical (spring-like, not bouncy), and interruptible.
- Fully respects `prefers-reduced-motion`, replacing movement with fades or instant changes.

## Voice and content

- **Warm, plain and brief.** Speak like the photographer handing over a print, not like a store.
- **Name things by what customers want,** not by system concepts: "Choose a photo for this A", not "Select variant".
- **Lead with the customer's word.** "Here's ANNA in Aloha", not "Your configuration".
- Microcopy has a job: reassure (price, delivery, spelling), guide (one next step) or delight (rarely, and never at the cost of clarity).
- No exclamation-mark enthusiasm in the interface. Save warmth for moments that deserve it, such as the order confirmation.

## Key moments to design first

| Moment | Why it matters | Success looks like |
| --- | --- | --- |
| First word appears in the builder | The emotional hook | The customer types a name and sees beautiful finished art at once |
| Choosing a photo for one letter | The core interaction | Browsing feels like flipping through prints, with clear filtering and instant preview |
| Shuffle and lock | Delight and exploration | Feels playful and safe: nothing is lost, and undo is always there |
| Price and product choice | Trust | Price changes are visible and explained, and the product is shown at correct proportions |
| Spelling confirmation | Prevents the most painful error | Hard to skip without being annoying |
| Order confirmation | Memory and sharing | Shows the artwork, the next steps and the timeline |

## Accessibility and responsive requirements

- WCAG 2.2 AA throughout ([NFR-01](product-requirements.md#non-functional-requirements)): contrast, focus visibility, target sizes, and reflow up to 400% zoom.
- Every drag action has a keyboard and a single-pointer (button) alternative.
- Photographs have concise descriptions, for example "Letter A formed by a wrought-iron gate".
- Designed at phone width first. Then confirm tablet and desktop layouts add value, not just space.

## Deliverables

1. Mood board and two contrasting visual directions, for the owner's choice.
2. A design system in code (tokens, typography, color, spacing, motion, and core shadcn/ui components themed to the brand).
3. High-fidelity designs for the key moments above, at phone and desktop widths.
4. A clickable prototype of the builder, tested with at least a few people outside the project before the builder is built.

## Out of scope

Logo design and print packaging design, unless the owner requests them ([OI-15](decisions.md#oi-15-brand-and-domain)).
