# Artwork builder specification

- **Status:** Draft for owner review
- **Implements:** [FR-01 to FR-13, FR-24, FR-25](product-requirements.md#functional-requirements), [NFR-01 to NFR-03](product-requirements.md#non-functional-requirements)
- **Related:** [Design brief](design-brief.md), [Product and pricing configuration](product-and-pricing-configuration.md), [Photography management](photography-management.md)

## Purpose

The builder is where a customer turns a word into artwork. It is the product's center: most design and engineering effort belongs here.

## Concepts

| Term | Meaning |
| --- | --- |
| **Design** | Everything the customer has chosen: the word, one photograph per slot, the product and its options. |
| **Slot** | One position in the word. A slot has a character, a selected photograph and a locked flag. "ANNA" has four slots. |
| **Character** | The letter a slot represents (A–Z at launch, [OI-05](decisions.md#oi-05-character-set)). |
| **Candidate photographs** | The published photographs of a slot's character that match the active filters. |
| **Theme** | A tag on a photograph, such as a style or place ([OI-08](decisions.md#oi-08-themes)). Filters use themes. |
| **Lock** | Marks a slot's photograph as chosen, so shuffle doesn't change it. |

### State model

The builder's state is a single, serializable value, changed only by named actions. This makes every behavior below testable as a pure function, and makes undo, persistence and sharing simple.

```text
Design {
  word: string                   // normalized, e.g. "ANNA"
  slots: Slot[]                  // one per character, in display order
  filters: { global: ThemeId[] } // applies to every slot without its own filter
  product: ProductId | null
  options: { [optionId]: valueId }
}

Slot {
  id: string            // stable identity, survives reordering
  character: "A".."Z"
  photoId: PhotoId
  locked: boolean
  filter: ThemeId[] | null   // overrides the global filter for this slot
}
```

Actions: `setWord`, `selectPhoto`, `shuffleAll`, `shuffleSlot`, `toggleLock`, `moveSlot`, `swapPhotos`, `setFilter`, `setProduct`, `setOption`, `undo` and `redo`.

## Layout

| Region | Phone | Tablet and desktop |
| --- | --- | --- |
| Artwork preview | Top, full width, always visible | Center, as large as possible |
| Word field | Above the preview | Above the preview |
| Photo browser | Bottom sheet that opens when a slot is selected | Side panel |
| Product and options | Step in the bottom sheet | Side panel tab |
| Price and *Review* | Sticky footer | Panel footer |
| Shuffle, undo, redo | Toolbar beside the preview | Toolbar beside the preview |

The artwork stays visible while photographs are browsed, so every choice is seen in context.

## Behaviors

### Entering a word

1. The customer types into the word field. Input is converted to upper case. Letters A–Z become slots.
2. Unsupported characters are **not silently dropped**. An inline message names the character and says what is supported ([OI-05](decisions.md#oi-05-character-set)). Spaces and line breaks are handled according to [OI-04](decisions.md#oi-04-word-length-limits).
3. Length limits come from the selected product's configuration, not from code ([pricing configuration](product-and-pricing-configuration.md)). Reaching the limit is explained before the customer types past it.
4. **Editing the word keeps existing choices where possible.** Slots are matched by character and order. Typing "ANNE" after "ANNA" keeps the first three slots and adds a new E.
5. New slots get a pre-selected photograph immediately (FR-02), using the shuffle rules below.

### Selecting a photograph

1. Selecting a slot (tap, click, or Enter/Space on the focused slot) opens the photo browser for that slot's character.
2. The browser shows candidate photographs as a grid, with the current selection marked.
3. Choosing a photograph updates the preview immediately. The browser stays open, so the customer can compare.
4. "Next letter" and "Previous letter" controls move through slots without closing the browser.
5. Choosing a photograph **locks the slot automatically**. The customer made a deliberate choice, so a later shuffle shouldn't undo it. The lock is visible and can be toggled. This auto-lock is to be confirmed in prototype testing.

### Browsing and filtering

- Filters are **themes**. Several themes combine as "any of" (union). A photograph appears if it has at least one selected theme.
- The **global filter** applies to every slot that doesn't have its own filter (FR-06). A slot filter overrides it for that slot only (FR-05).
- Each theme chip shows how many candidates it gives for the current slot. A chip that gives zero is shown disabled, with an explanation.
- If the global filter leaves a slot with **no candidates**, the slot keeps its current photograph and shows a gentle notice: "No B in Aloha yet. Showing all B photographs." The customer is never blocked.

### Shuffle

- **Shuffle all** (FR-08) replaces the photograph in every **unlocked** slot with a random candidate.
- **Shuffle one** replaces one slot's photograph (available from the slot or the browser).
- Rules, in order of priority:
  1. Only candidates for that slot's character and active filter.
  2. Never the photograph the slot currently shows, when another candidate exists.
  3. Prefer photographs not already used in another slot of the same design ([OI-06](decisions.md#oi-06-repeated-photographs)).
  4. Otherwise, uniformly random.
- The random source is injectable, so tests are deterministic.
- When every slot is locked, the shuffle control is disabled and says why.
- Shuffle is one undoable step.

### Lock

- Toggled from the slot (an icon button) or the browser. State is shown visually and announced: "A, slot 1, locked".
- Locked slots are unaffected by shuffle and filter changes. They can still be changed by selecting a photograph directly.
- "Unlock all" is available when at least one slot is locked.

### Rearranging

The default interpretation, pending [OI-07](decisions.md#oi-07-rearranging-letters):

- **Move slot:** Dragging a slot to a new position moves it together with its photograph and lock. The word updates to match the new order, and the change is announced. Because this changes the spelling, the word field shows the result, and the review step's spelling confirmation (FR-16) catches accidents.
- **Swap photographs:** Dropping one slot's photograph onto another slot of the **same character** swaps their photographs. Dropping onto a different character is not allowed, and the target shows that.
- **Drag from the browser:** A photograph can be dragged from the browser onto any slot of its character.

Implementation uses dnd-kit with pointer, touch and keyboard sensors:

| Input | Behavior |
| --- | --- |
| Mouse or pen | Drag with a small activation distance, so clicks still select |
| Touch | Press and hold briefly to start dragging, so scrolling still works |
| Keyboard | Focus a slot, press Space to pick up, arrow keys to move, Space to drop, Escape to cancel. Each step is announced through a live region. |
| Single pointer, no dragging | "Move left" and "Move right" buttons in the slot's menu |

### Undo and redo

- Every action except product and option changes is undoable (FR-10). Product and option changes can always be changed back directly.
- History holds at least the last 50 actions and is cleared on a new design.
- Keyboard shortcuts: Ctrl/Cmd+Z, and Shift+Ctrl/Cmd+Z.

### Preview

- The preview renders the selected product at **correct proportions**, with its options: frame finish, mat, and tile spacing ([OI-03](decisions.md#oi-03-product-dimensions-and-formats)).
- Local changes appear immediately (FR-11). Higher-resolution images load progressively without moving the layout.
- Images are served as preview derivatives sized to the device ([photography management](photography-management.md)), never originals.

#### Preview and print parity

The preview and the print file are produced from the **same layout description** (slot order, positions, spacing, crop and frame or tile geometry), computed by one shared module. The browser renders it with preview images; the server renders it with print-resolution images. This is how "what you see is what you get" is enforced, not just intended.

### Price

- The price is shown at all times once a product is selected (FR-13).
- The builder shows a price calculated from the same configuration the server uses. **The server recalculates** at review and before checkout. If the two ever differ (for example, a price changed during the session), the customer sees the new price and the reason before paying.
- Price changes are visible: a short highlight, plus an announcement for screen readers.

### Persistence and sharing

- The design is saved to the device's local storage on every change (FR-24). Opening the builder offers to continue the last design.
- *Share this design* (FR-25, Could) stores the design on the server and produces `/create?design=<id>` ([IA](information-architecture.md#builder-url-state)).
- A saved design that refers to a retired photograph or option opens with that slot replaced by a valid candidate, and says so. It never fails to load.

## Validation at the boundary

The browser's design is **untrusted**. At review and checkout, the server validates it with Zod and checks it against the database:

- the word length and characters are allowed for the product;
- each slot's photograph exists, is published, and matches the slot's character;
- the product and options exist, are active and are compatible;
- the price is recalculated from the current configuration.

Any failure returns a specific, recoverable message to the builder.

## Accessibility requirements

- The preview is a labeled group. Each slot is a button named with its character, position, photograph description and lock state.
- Every drag interaction has a keyboard path and a button alternative (see [Rearranging](#rearranging)).
- Live-region announcements for shuffle results, price changes, reordering and validation messages, kept brief and not duplicated.
- Focus is managed: opening the browser moves focus into it, and closing it returns focus to the slot.
- Respects reduced motion, and remains usable at 400% zoom and in high-contrast modes.

## Acceptance criteria

Representative scenarios. Each becomes an automated test.

| # | Given | When | Then |
| --- | --- | --- | --- |
| AC-1 | An empty builder | The customer types "anna" | Four slots appear (A, N, N, A), each with a photograph of its letter, and the preview is complete |
| AC-2 | "ANNA" with both Ns showing the same photograph | The customer chooses a different photograph for the second N | Only the second N changes |
| AC-3 | Slots 1 and 3 locked | The customer shuffles all | Slots 1 and 3 are unchanged, and slots 2 and 4 change when other candidates exist |
| AC-4 | A global "Aloha" filter, with no Aloha B photograph | The word includes B | The B slot shows a non-Aloha photograph and a notice, and checkout is not blocked |
| AC-5 | Keyboard only | The customer moves slot 2 to position 4 | The order changes, the word updates, and each step is announced |
| AC-6 | A price change on the server during the session | The customer continues to review | The new price is shown with an explanation before payment |
| AC-7 | A tampered design naming a photograph of the wrong letter | It is submitted for review | The server rejects it with a recoverable message |
| AC-8 | A design in progress | The page reloads | The same design is restored |

## Test strategy

| Layer | Tool | Covers |
| --- | --- | --- |
| State and rules | Vitest | Every action, shuffle rules with a seeded random source, word-edit matching, undo/redo, price calculation |
| Server validation | Vitest | Zod schemas and database checks (AC-7) |
| Components | React Testing Library and axe-core | Slot, browser and filter behavior, focus management, announcements, accessibility violations |
| Journeys | Playwright and axe-core | AC-1 to AC-8 on phone and desktop viewports, keyboard-only rearranging, reload persistence |
