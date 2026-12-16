# Ceptyka visual identity

Ceptyka uses the visual language of an independent game archive: numbered entries, poster typography, fine rules, square controls and a small set of strong colors.

## Implemented design

- Graphite/forest surfaces, warm white type and acid-lime actions; a matching paper-colored light theme.
- Archivo Black for the wordmark and display headings, Space Mono for navigation/indexes, and Manrope for longer text. Both added fonts carry their SIL Open Font License texts in `resources/app/web/fonts`.
- A compact numbered navigation rail and a new masthead with search and an explicit Add Game action.
- A collection folio with real game/platform/Steam counts. It becomes compact when the library contains games, leaving more room for the collection.
- Indexed portrait cards with platform labels, artwork controls, a Steam status indicator and recorded playtime where available.
- A dedicated empty shelf, onboarding poster and setup progress treatment, plus matching account, settings, editor and detail surfaces.
- A six-item mobile navigation dock and a two-column mobile collection. Keyboard focus and reduced-motion preferences remain supported.

The old promotional carousel, cartoon onboarding art and sponsorship navigation are absent from the new primary interface. Existing import, account, artwork, launch and synchronization actions retain their original handlers.

## Main implementation files

- `resources/app/web/app.js`: Ceptyka shell, masthead, archive folio, ledger, cards, empty shelf and onboarding markup.
- `resources/app/web/ceptyka.css`: original Ceptyka visual system and responsive overrides. The upstream stylesheet continues to supply underlying functional component styles.
- `resources/app/web/fonts`: bundled typefaces and licenses.
- `tools/make-icon.ps1`: graphite/lime C-arrow application icon.

## Review evidence

The interface was reviewed at the default browser size and a viewport corresponding to the desktop app. Both layouts reported no horizontal document overflow. Six cover images loaded in an isolated preview profile. Search narrowed six cards to one and restored all six when cleared; the detail dialog, Settings navigation, English-only configuration and light/dark toggle were also checked.

The six preview titles and geometric covers were clearly labelled fictional design samples. They exist only under the task's `work/design-profile` directory and are excluded from the source and Windows application packages. A real installation starts with its own empty library.
