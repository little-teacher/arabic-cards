# Arabic Learning Flashcards — Project Overview

A kid-friendly, offline-capable Arabic flashcard web app. Plain HTML/CSS/JS — no framework, no build step. Open `index.html` from any static host and it works; a service worker makes it fully offline after the first visit.

## Features

- **11 card decks, 713 cards total**, each with Arabic word (with harakat), English meaning, and a custom-generated illustration
- **Three card views** — normal, word only, or picture only with the English meaning retained for recall practice
- **Deck menu** with per-deck resume (remembers where you left off, per deck)
- **Shuffle mode** — random order through a deck, with a fresh progress run each time
- **Progress bar** on every card showing unique cards seen vs. remaining, including during rapid navigation (per deck, persisted in `localStorage`; resets on each new shuffle run; jumping with the overview menu, START or `Home` restarts the count from the chosen card so the bar matches the position), with explicit seen/left labels and a separate current-card counter
- **START button** (and `Home` key) to jump back to the first card of any deck
- **Overview grid** to jump directly to any card
- **"Download all cards" button** in the deck menu — caches all 754 assets for fully offline, instant use, with live progress
- Keyboard navigation (arrow keys, `Home`), responsive desktop + mobile layouts, reduced-motion support, ARIA roles/labels

## Decks

| Deck | Cards | Data file | Images |
|---|---|---|---|
| Alphabet (by letter) | 140 | `src/cards.js` | `media/` |
| Colors | 12 | `src/colors.js` | `colors/` |
| Numbers | 28 | `src/numbers.js` | `numbers/` |
| Opposites | 20 | `src/opposites.js` | `opposites/` |
| Sentences | 200 | `src/sentences.js` | `sentences/` |
| Vocabulary | 200 | `src/vocabulary.js` | `vocabulary/` |
| Shapes | 12 | `src/shapes.js` | `shapes/` |
| Body parts | 14 | `src/body.js` | `body/` |
| Days of the week | 7 | `src/days.js` | `days/` |
| Feelings | 20 | `src/feelings.js` | `feelings/` |
| Verbs (masculine + feminine forms) | 60 | `src/verbs.js` | `verbs/` |

## File guide

### App shell
- **`index.html`** — page structure: card, toolbar (deck menu, overview, START, shuffle, view modes), deck menu with the download-all button, letter/card overview dialog, resume prompt, progress bar. Loads all 12 scripts and preloads fonts.
- **`styles.css`** — full styling: fixed logical stages (960×540 desktop, 390×720 portrait) scaled to the viewport, card layouts (default / sentences / opposites), toolbar, menus, overview, progress bar, mobile media queries.
- **`manifest.webmanifest`** — PWA manifest (installable).
- **`sw.js`** — service worker. Precaches only the app shell (about 0.5 MB) at install; card images are cached as they are viewed, or all at once by the `cache-all` message (six parallel downloads, progress reported over a MessageChannel) behind the download-all button. It is network-first for HTML/JS/CSS, cache-first for images/fonts, cleans up old cache versions on activate. Cache name is versioned (`arabic-alphabet-cards-vNN`) and bumped on every change.

### Logic
- **`src/main.js`** — all app logic: deck registry, rendering, image preloading, navigation (buttons/keyboard/hash URLs like `#verbs-3`), per-deck resume in `localStorage`, shuffle, three view modes, overview grid, deck menu, viewed-card progress tracking, cache-all wiring, stage scaling.

### Content data (`src/*.js`)
Each deck file defines a global array (e.g. `window.ARABIC_VERBS = [...]`) of card objects with: Arabic `word`, English `meaning`, `letterName`, image `src`, palette colors, `progress` ("WORD 3 OF 5") and `counter` ("003 / 140") strings.

### Assets
- **Image folders** (`media/`, `vocabulary/`, `verbs/`, …) — AI-generated illustrations, WebP only (quality 65). Word decks are 384×384 transparent cutouts; sentences and opposites are opaque scenes/halves. The PNG/JPG masters they were encoded from live outside the app in `../app-sources/`; the deck data still names the `.png`/`.jpg` path and the app swaps the extension to `.webp`.
- **`fonts/`** — Noto Naskh Arabic (Regular + Bold) and Quattrocento Sans, self-hosted as WOFF2.
- **`icons/`** — PWA icons.

## Conventions

- Card images are square cutouts on transparent background (soft 3D plush children-book style), except sentences which are full scenes and opposites which use landscape 4:3 scenes.
- The sentence deck includes 66 verb-initial جمل فعلية examples, evenly distributed through the 200 cards.
- Arabic dedupe across decks normalizes harakat and letter variants (أإآ→ا, ة→ه, ى→ي).
- Deep links: `#<deck>-<1-based card number>`, e.g. `#vocabulary-42`.
- The total payload is ~15 MB (755 files); the download-all button caches everything for offline use.
