# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A kid-friendly Arabic flashcard PWA: 11 decks, 713 cards, fully offline after first load. Plain HTML/CSS/JS with classic `<script defer>` tags — no framework, no modules, no build step, no package manager, no tests, no linter.

- `app/` — the deployable site. Everything a static host needs is in here. `app/PROJECT.md` is the feature and deck overview; keep it current when features or deck counts change.
- `app-sources/` — masters that are not served: the PNG/JPG image each WebP was encoded from (same folder layout as `app/`), the TTF fonts, and the uncompressed 512px icon.
- `original-word-images-512/media/` — 512×512 source PNGs for the 140 alphabet-deck illustrations. Not served.
- `backup/` — dated snapshots of `app/`. Never edit; `app-v55-2026-11-29` is the last version that shipped PNG/JPG fallbacks.

## Running

Serve `app/` over HTTP. The service worker is skipped on `file://`, so opening `index.html` directly works but never exercises offline caching.

```powershell
python -m http.server 8765 --directory app
```

`.claude/launch.json` defines this server as `arabic-cards` for the preview pane.

Deep links are the fastest way to reach a card: `#<deck>-<n>` (1-based), e.g. `#verbs-3`. The alphabet deck uses a bare number, `#12`.

## Architecture

### Decks are global arrays, loaded by script order

Each `app/src/<deck>.js` assigns one global (`window.ARABIC_VERBS`, …). `app/index.html` loads all eleven, then `app/src/main.js` last. `main.js` is a single IIFE holding all behaviour; its `decks` registry maps a deck key to its global, a hardcoded `count`, labels, and a `localStorage` key.

The alphabet deck's key is `words`, not `alphabet`, and its global is `ARABIC_CARDS`.

Every card ends up with the same shape — `word`, `meaning`, `src`, `letterName`, `letter`, `letterIndex`, `wordIndex`, `progress`, `counter`, and five palette colours (`bg`, `accent`, `halo`, `border`, `deco`) — but the files reach it two ways:

- **Pre-baked JSON objects** (one long line): `cards`, `vocabulary`, `shapes`, `body`, `days`, `feelings`, `verbs`. The `progress` and `counter` strings embed the position and deck total, so inserting or removing a card means renumbering every later card.
- **Compact tuples expanded by `.map()`**: `colors`, `numbers`, `opposites`, `sentences`. Position strings are derived from the array index, but the deck total is still a literal inside the template.

### Adding a deck or changing a deck's size touches several files

`main.js` aborts with "The flashcard data could not be loaded" if any deck's array length differs from its registry `count`. A new deck needs all of:

1. `app/src/<deck>.js` and a `<script>` tag in `index.html` before `main.js`
2. a `decks` entry in `main.js`, plus membership in the classification arrays (below)
3. the deck name in both hash regexes (`isCardHash`, `modeFromHash`)
4. a `data-deck` button in the deck menu in `index.html`
5. the script and every image in `sw.js`, and a cache version bump

### Deck behaviour is driven by three arrays at the top of `main.js`

- `WORDLIKE_DECKS` — decks whose image `src` is swapped to `.webp` directly. Every deck except `opposites` (own path, below).
- `NEW_DECKS` — decks that reuse the `sentences-layout` card and the text-style overview grid.
- `LONGTEXT_DECKS` — decks whose Arabic text starts at a smaller font size and may shrink further (all decks auto-shrink to fit; these get a lower range).

The alphabet deck is the only one with letter grouping: 28 letters × 5 words, indexed as `letterIndex * 5 + wordIndex`. Up/down arrows, the word dots, and the "28 LETTERS" overview all depend on that arithmetic and are hidden for other decks.

### Images

`app/` ships WebP only. The data `src` still names a `.png`/`.jpg` path that exists only in `app-sources/`; the app swaps the extension to `.webp` at runtime. The PNG/JPG fallback code paths remain but will 404, so treat WebP as required.

To add or replace an image, put the master in `app-sources/<same path>` and encode it into `app/`:

```powershell
ffmpeg -i app-sources/verbs/run-m.png -c:v libwebp -quality 65 -compression_level 6 app/verbs/run-m.webp
```

- Word decks: transparent 384×384 cutouts. Sentences: opaque scenes in `sentences/varied/`.
- Opposites: the data names `opposites/cat/<pair>.jpg`; `oppositeParts()` rewrites it to `<pair>-left` and `<pair>-right` halves. The left half illustrates the first English meaning; the Arabic pair is stored in display order, so the top word is the *second* Arabic word.

### Service worker (`app/sw.js`)

Two hand-maintained lists: `CORE` (the app shell — HTML, CSS, scripts, fonts, icons — precached at install) and `FULL_ASSETS` (`CORE` plus every card image; fetched six at a time by the "Download all cards" button via a `cache-all` message with progress over a `MessageChannel`). Images outside `CORE` are cached as they are viewed. Every file in `app/` except `sw.js` and `PROJECT.md` must appear in `FULL_ASSETS`.

Strategy: network-first (revalidating, `cache: 'no-cache'`) for navigations, JS and CSS; cache-first for everything else. Because images are cache-first, **replacing an image in place is invisible to returning users until `CACHE` (`arabic-alphabet-cards-vNN`) is bumped**. Bump it on every change to shipped files. Old caches with that prefix are deleted on activate.

### Layout

`styles.css` lays the card out on a fixed logical stage — 960×540, or 390×720 for portrait phones — and `fitStage()` scales it to the viewport. Position and size things in stage pixels, not viewport units. Per-card colours are set as CSS custom properties on the stage by `render()`.

### Persistence

All state is in `localStorage`: last deck (`arabic-last-mode`), per-deck position (`arabic-<deck>-last-card`, `arabic-alphabet-last-card` for the alphabet), per-deck seen set (`arabic-viewed-<deck>`), view mode, and the download-complete flag. Renaming a key silently drops users' progress.

`render()` is async around image decoding and guarded by a `renderToken`; anything added to it must re-check the token after each `await`, or rapid navigation will paint stale cards.

## Content conventions

- Arabic text carries full harakat. Each text element sets `lang="ar" dir="rtl"`.
- Words must not repeat across decks. Compare after stripping harakat and folding أ/إ/آ→ا, ة→ه, ى→ي.
- Illustration style: square cutouts on a transparent background, soft 3D plush children's-book look. Sentences are full scenes; opposites are 4:3 landscape scenes.
