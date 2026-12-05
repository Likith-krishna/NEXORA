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
| `--hot` · `--hotd` | `#ff2e7e` · `#d81b63` | Primary actions |
| `--ok` · `--info` · `--warn` · `--bad` | `#11795a` · `#1f5f8b` · `#8a5200` · `#c0262d` | Status |

Type: Space Grotesk (headings), Inter (body), JetBrains Mono (addresses,
hashes, ids), loaded from Google Fonts. Under the API's strict CSP
(`font-src 'self'`) those requests are blocked and system fonts are used.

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
