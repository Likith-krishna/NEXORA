# Design system (current web client)

The static client (`frontend/`) keeps its design tokens as CSS custom
properties in `frontend/app.css` (`:root`). The previous React client's
component library was removed with it; an incoming frontend may replace
this file.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#f6fbfd` | Page background |
| `--ice` · `--soft` | `#dff1f7` · `#eaf4f8` | Sidebar, subtle fills |
| `--card` | `#fff` | Cards, tables, dialogs |
| `--ink` · `--mute` | `#06222e` · `#4f6873` | Text, secondary text |
| `--line` | `#c9dde5` | Borders |
| `--hot` | `#ff2e7e` | Brand pink: decorative strokes, progress bars and large display text only (3.4:1 on `--bg`) |
| `--hotd` | `#d81b63` | Primary buttons and counters: white text on it is 4.9:1 |
| `--hott` | `#b3134f` | Pink text and button hover: at least 5.8:1 on every background |
| `--ok` · `--info` · `--warn` · `--bad` | `#11795a` · `#1f5f8b` · `#8a5200` · `#c0262d` | Status |

Type: the system UI font stack (`--sans`, also used for headings as
`--display`) and a system monospace stack (`--mono`) for addresses, hashes and
ids. No web fonts are downloaded, so nothing is blocked by the API's CSP
(`font-src 'self'`) and there is no third-party request.

Contrast and focus: every text colour reaches 4.5:1 on `--bg`, `--ice`,
`--card` and `--soft`; the focus ring is a 2px `--ink` outline (3:1 or more on
every background, including the pink buttons). `frontend/test/static.test.mjs`
checks these ratios from `app.css`.

Layout tweaks inside templates use the `u-*` utility classes at the end of
`app.css` (for example `u-flex u-gap-8 u-mt-16`), never `style=""`: the CSP
blocks inline styles. The static test fails if a template uses a `u-*` class
that `app.css` does not define.

## Patterns

- **Status pills** (`pill()` in `app.js`): every lifecycle, verification and
  transaction state maps to one of success, info, warning, danger or neutral,
  always with a text label.
- **Page header** (`head()`): breadcrumb, title, one-line description,
  actions on the right.
- **Cards and key/value lists** (`card()`, `kv()`), tables with clickable,
  keyboard-reachable rows (`table()`, `bindRows()`).
- **Dialogs** (`modal()`) for anything with consequences; they name the
  effect and the irreversible part.
- **Loading, empty and error pages** for every route; errors offer Retry and a
  link to System health.
- **Provenance labels** for events and journey steps come from the server
  (`PROV` in `app.js`): GitHub-verified, not verified yet, verification
  failed, Manual entry, Simulated (demo), Chain reaction, On-chain.
- Motion (reveal, count-up) is disabled under `prefers-reduced-motion`.

Breakpoints: 1480, 1100, 900, 760 and 520 px.
