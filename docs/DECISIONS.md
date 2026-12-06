# Decisions log

Every deviation from SPEC.md, schema surprise or judgement call, with the reason (SPEC §0.8).
Newest entries at the bottom of each milestone section.

## Setup

- **D-001 · Project root.** The repo root stands in for the `seuil/` folder in SPEC §3. `pipeline/`, `site/`, `data/`, `docs/` sit at the root.
- **D-002 · Tooling versions.** Python 3.14 (spec asks 3.11+), `uv` 0.13, Node 24, Astro 7.4, Tailwind 4.3, Vitest 5, Playwright 1.65.

## M0 — Scaffold and design system

- **D-003 · Tailwind 4 has no `tailwind.config.mjs`.** Tailwind 4 is configured in CSS. The §9.1 tokens live in `site/src/styles/tokens.css` and are mapped to Tailwind with `@theme inline` in `site/src/styles/global.css`. Component styles (chips, cards, tables, sliders…) are plain CSS classes in `global.css` so they read like the spec.
- **D-004 · Two tokens darkened for AA contrast.** The spec asks to check every pair. Measured (WCAG 2.1):
  - `--blue-strong` #0A7DB8 on `--blue-soft` #EAF6FD = 4.12:1 (fails AA for chip text) → **#0870A6** (4.92:1 on blue-soft, 5.41:1 on white).
  - `--coral-strong` #D7352F on `--cream` #F9F7F2 = 4.42:1 (fails for small coral text on chart panels) → **#CC302A** (4.87:1 on cream, 5.22:1 on white; white on it 5.22:1).
  - `--muted` #6B7280 passes on white (4.83), wash (4.55), surface (4.63), cream (4.52); it is never used on `--blue-soft`.
  - `--coral` #EF4B45 is used only for large text (chart titles ≥ 22 px), bars, dots and fills (3.4:1 on cream, passes AA-large).
- **D-005 · Header layout.** Wordmark + six nav items + snapshot pill + About + Download don't fit in 1200 px. The header uses a 1400 px container; the snapshot pill shows on the right at ≥ 1400 px viewports, and below that the same stamp appears as a small mono line under the wordmark (always visible, including mobile). Nav collapses into a menu sheet below 1180 px.
- **D-006 · ⓘ tooltips are click/tap toggles** (button + `aria-expanded`, Escape and outside-click close), not hover-only, so they work on touch. Markup is phrasing-only (spans) so the tooltip can sit inside paragraphs.
- **D-007 · Score weights are normalised by their sum.** `score = Σ wᵢ·cᵢ / Σ wᵢ`. With the default weights (sum 1.0) this equals the spec's `Σ w × c`; it keeps scores on 0–100 when a reader moves the sliders independently. All-zero weights give 0.
- **D-008 · Rounding rule for parity.** `round1(x) = floor(x·10 + 0.5) / 10` in both Python and TypeScript (Python's `round()` is banker's rounding and would break parity). Ranking ties break by MW desc, then id asc.
- **D-009 · Static charts render at build time; interactive ones in the browser.** Charts that don't change with controls are rendered to SVG during `astro build` (no chart JS shipped); the day chart and heatmap on /flexibility render client-side. Keeps Home well above the Lighthouse targets.
- **D-010 · `sites.csv` format.** "Semicolon-free" is read as: comma-delimited (not the French-Excel semicolon), UTF-8 with BOM, and no semicolons inside values (any are replaced with commas on export).
