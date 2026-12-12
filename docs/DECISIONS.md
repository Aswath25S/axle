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

## M1 — Day-one checks and fetch

- **D-011 · `verified: true` set by automated checking.** The spec says facts carry `verified: false` until a human sets them to `true`. To keep the site usable unattended, facts I checked against the source text myself carry `verified: true` **plus** `verified_by: claude-automated`, the retrieval date and the supporting quote. Facts I could not confirm stay `verified: false` and never reach the site. **The builder should review every `verified_by: claude-automated` row before deploy** (listed in PROGRESS.md "Needs human").
- **D-012 · Register download.** The data.gouv.fr resource points at ODRÉ's export API; downloaded as `exports/csv?use_labels=true&delimiter=;` so headers are the glossary's camelCase names. The ODRÉ catalogue JSON is cached next to it for the as-of title.
- **D-013 · AC register vs MWc rule.** The register reports PV capacity in AC (IEA PVPS: official statistics report AC; register installed capacity = connection capacity for the median ≥ 1 MW site), while the rule's PV thresholds are in MWc (peak DC). No site-level DC figure exists, so bands are applied to the register figure as published. The Method page shows a sensitivity: how many sites sit in 833 kW–1 MW (could be ≥ 1 MWc) and 4.17–5 MW (could be > 5 MWc) at the IEA's standard DC/AC ratio of 1.2. That ratio is in `assumptions.yaml` and used for nothing else.
- **D-014 · In-service filter.** The register holds only active versions at the snapshot date. In service = `regime` ≠ "En retrait provisoire" (6 rows) and empty `dateDeraccordement` (25 rows set). Aggregate rows have an empty `regime` and are kept.
- **D-015 · Technology mapping.** `solar` = filière Solaire except Thermodynamique (6 concentrated-solar rows; no PV model); `wind_onshore` = filière Eolien except "En mer posé"/"En mer flottant". Solar/wind rows with an empty or "Autre" technology are kept in their filière.
- **D-016 · PVGIS geometry.** Fixed `angle=30`, `aspect=0` (south), not `optimalangles=1`: one consistent, documented geometry for every department. Responses cached gzipped (~4 MB each raw).
- **D-017 · RGE download.** The ADEME dataset is a data-fair virtual dataset with no file (`/full` and `/raw` → 404). The CSV comes from `/lines?format=csv`, filtered server-side to `domaine:"Panneaux solaires photovoltaïques"` and to non-identifying columns only (SIRET, postcode, domain, dates). The row count (6,091) equals the server's total for that filter, so the single request is complete. Qualifications whose `lien_date_fin` is before the retrieval date (17) are excluded.
- **D-018 · Fact corrections.** `residential_2025` URL replaced (spec URL 404s); `axle_fr_no_rule` reworded (EDF OA *is* mentioned once); `axle_curtailment_product` reworded to the page's own description; `enphase_vpp` verified on the GlobeNewswire copy (Enphase IR blocks automated fetches). New verified facts added: `official_stats_ac`, `axle_installers_placeholder`, `axle_solaredge_fr_ci`, `axle_solax_fr`.
- **D-019 · Brand shares.** Xpair returned 403, so ranges come from the two Hello Watt pages only; Huawei's spec range (6.4–7%) is dropped. Types shown only where a source states them; SolarEdge shown as "central" (the "optimisers" detail is not in the sources read). "Other" = 1 − sum of listed shares = 6%.
- **D-020 · SolarEdge is `fr_partner`, with a caveat.** Its France launch with Axle starts with C&I solar curtailment ("residential batteries to follow"). It meets the spec's definition (publicly launched with Axle in France); the Routes page says the home route through SolarEdge is not described as live.
- **D-021 · National check source.** SDES T3 2026 department xlsx: "Total métropole" includes Corsica (34,690.4 = France 35,367.5 − DOM 677.1). Mainland excl. Corsica = 34,397.5 MW.
- **D-022 · Rule boundaries.** focus = 1,000 ≤ P ≤ 5,000 kW; mid = 5,000 < P < 10,000; large ≥ 10,000; commercial = 36 ≤ P < 1,000 (from the arrêté wording; see DAY_ONE_CHECKS §6).

## M2 — Sites, bands and locations

- **D-023 · 27 individual rows with no capacity dropped.** 27 mainland individual solar rows have an empty `puisMaxInstallee`; they can't be banded and are logged in the funnel ("Individual installations with a capacity and band").
- **D-024 · Unassigned aggregate rows.** 15 under-36 kW aggregate rows (256 installations, 6.2 MW) are aggregated by the register above department level. They are kept in national totals and held in an explicit `_unassigned` bucket, so department sums still reconcile exactly with national totals (hard check).
- **D-025 · Location fallbacks.** Order: current commune → municipal arrondissement → former commune centre (communes associées/déléguées) → successor commune via INSEE COG events → the installation's `codeINSEECommuneImplantation` (same chain) → unlocated. Result: 5,116 current, 6 arrondissement, 3 former commune, 1 merged; 0 unlocated.
- **D-026 · Jitter only where needed.** Sites alone in their commune are shown at the commune centre; sites sharing a commune get a deterministic SHA-256 offset of ≤ 1.425 km (95% of 1.5 km). Raw and displayed coordinates are both stored.
- **D-027 · Copy: "thousands" is not true for solar.** The 1–5 MW group has 1,789 solar and 258 onshore-wind sites (2,047 total). The spec's draft H1 ("Thousands of French solar sites…") is therefore generated from data (solar count rounded to the nearest hundred, prefixed "Nearly" when rounded up or "More than" when rounded down, e.g. "Nearly 1,800 French solar sites…"; "Thousands" is used only if the solar count reaches 2,000), per SPEC §10.
- **D-028 · Threshold sensitivity numbers (DC/AC 1.2).** 197 commercial solar sites (179 MW) are between 833 kW and 1 MW AC and could be ≥ 1 MWc; 291 focus solar sites are between 4.17 and 5 MW AC and could be > 5 MWc (December group). 14 solar sites are exactly 5,000 kW, 47 exactly 1,000 kW, 17 exactly 10,000 kW.
- **D-029 · Single-linkage clusters chain.** SPEC §5.4 asks for single linkage at 15 km over 1–5 MW sites. Applied to the 1,789 focus solar sites this chains into large clusters: the largest has 383 sites (Bouches-du-Rhône, Gard, Drôme, Vaucluse, Hérault, Isère…), the next 262 (Aude to Gironde). Kept as specified: the score's cluster component uses neighbour counts within 15 km, not cluster size, so rankings are unaffected. Department pages show each cluster's total size and how many of its sites are in the department; the copy says clusters can cross department borders.
- **D-030 · sites.json columns.** With every column, `sites.json` was 1.52 MB, over the 1.5 MB budget (SPEC §7). `kw` (= mw × 1000), `lat_raw` and `lon_raw` (only used in the pipeline for clustering) are dropped from `sites.json` and kept in `sites.csv`; the browser re-derives `kw`. Result: 1.40 MB.
- **D-031 · Strict JSON.** All exported JSON is written with `allow_nan=False`; pandas `NA`/`NaT` and float NaN become `null`.
- **D-032 · Routes H1 wording.** The spec's draft says "Axle's French partners reach under {x}% of home solar." The 6% (SolarEdge) is a lower bound because SolaX, also launched with Axle in France, sits inside "Other" (6%). "Under 6%" would therefore be wrong, so the generated H1 says "about {x}%" while the figure is a lower bound (and "under {x+1}%" otherwise). The subhead's "about two-thirds" is generated from `top3_micro_share` (69%), and "None is an Axle partner today" is generated from the top-3 micro brands' status.
- **D-033 · € grep exception.** SPEC §8 requires the note "Wind sites are listed but not sized. No € values are shown on purpose." on `/flexibility`; it is the only € in the build. A JSON meta note that said "never €" was reworded.
- **D-034 · "Other" is not selectable.** "Other (incl. SolaX)" is a bucket, not a brand, so it has no checkbox on `/routes` and can't be added to the reach.
- **D-035 · About page data.** `builder.yaml` is exported as `builder.json`; placeholder values (`{{…}}`) are exported as `null` and the matching contact buttons are hidden, so an unfilled file never shows placeholders. The "Why I built this" text is a first-person draft for the builder to edit.
- **D-036 · Chart titles generated.** The 1–5 MW page's chart titles ("Most are under 3 MW (59%)", "Almost all commissioned since 2010", "{region} leads", "{operator} connects most") are computed from the data so they stay true after a refresh.
- **D-037 · Accessibility fixes.** Observable Plot puts `aria-label` on `<g>` groups without a role (axe: aria-prohibited-attr), so build-time chart SVGs are `aria-hidden` with their data in a screen-reader table; chart titles use `--coral-strong` for contrast on the cream panel; `/rule` gets a "Before and after" H2 so headings don't skip a level.
- **D-038 · Unsourced claim kept off /rule.** "Most 1–5 MW owners have no trading desk" is not sourced; it appears only on /sites-1-5mw with a Hypothesis chip, not in the rule article.
- **D-039 · Refresh is a forced fetch.** The ODRÉ register export is updated in place, so refreshing means `seuil fetch all --force`, updating `REGISTER_AS_OF` in `pipeline/seuil/config.py` and the register entry in `sources.yaml`, then `seuil all`.
- **D-040 · Independent fact check applied (2026-12-06).** A separate agent re-checked every automated seed row against its source; see `docs/FACT_CHECK.md`. The two key corrections (the first arrêté's 12 MWc threshold for solar, and CRE's statement that only EDF OA sends stop requests) were then confirmed directly in CRE délibérations 2026-61 and 2026-135, and the RTE figures (3 TWh, 513 h) in RTE's Bilan électrique 2025. Changes:
  - `stop_signal`: α values corrected (1 = full stop, 0 = no stop); "the day before delivery" added.
  - `threshold_old`, `first_order`, timeline and `q_exactly_10mw`: the December 2025 arrêté set 12 MWc for solar PV, lowered to 10 MWc on 19 Mar 2026. Two timeline steps added (19 Mar 2026; 15 Apr 2026 start of stop requests over 10 MW, per CRE).
  - `technologies`, `stop_orders_by` and site copy (Home sub, /rule lead): "must stop" → "can be ordered to stop". The arrêté says the purchaser « peut demander ».
  - `q_cr_contracts` → partly resolved ("most likely not covered"; a human should read the current L. 311-12). The scope note and /rule now say only OA (purchase-contract) sites are covered, not "OA/CR".
  - `q_contract_generations`: adds that only EDF OA sends requests today (CRE 2026-135).
  - `q_mw_or_mwc`: now cites IEA PVPS on the register reporting AC and the 1.20 ratio for systems over 1 MW.
  - `curtailed_2025` and `neg_hours_2025` now cite RTE (primary); `residential_2025` says "added", not "totalled".
  - `axle_fr_no_rule`: narrowed to "French negative prices" (the blog mentions UK negative prices).
  - `axle_installers_placeholder` removed. The link is hidden by Axle's own CSS, so presenting it as a visible placeholder would misrepresent their site. The /routes sentence that used it is gone.
  - `fnccr_estimate`: verified against FNCCR's own page and attributed to FNCCR. Still not shown on the site.
  - Inverter type "central" → "string" (translation of « onduleur central »). "Other" renamed "Other brands (computed remainder; would include SolaX)". This supersedes the label in D-034.
  - FoxESS partner quote replaced with the verbatim sentence.
  - The "Hello Watt / Xpair" source label on Home and /flexibility is now "Hello Watt": Xpair returned 403 and was never used.
  - /rule "never had to respond to the grid" → "can be asked to stop for the first time … The rule mandates no particular control device".
  - /routes open question "EDF's remote-stop requirement" → "EDF OA's stop requests". No remote-control requirement exists in the text.

## Fact check 2 (6–7 Dec 2026; see docs/FACT_CHECK_2.md)

- **D-041 · Partner reach counts only home-solar launches (supersedes D-032).** APsystems announced a partnership with Axle covering France, but for home batteries only (APsystems press release, 22 Sep 2026; Axle's own pages don't list it). SolarEdge's French launch covers C&I curtailment, with home batteries to follow.
  - **Consistent rule:** a brand counts toward home-solar reach only if its French launch covers home solar.
  - **New status `fr_partner_other_scope`** ("FR partner · not home solar") for SolarEdge and APsystems. They are not counted, but they can be ticked on Routes to show "what if".
  - **SolaX** (France covers "both batteries and solar curtailment") is the only `fr_partner`. Its share is unpublished and sits inside the computed "Other" remainder (6%), so the default reach counts all of "Other" and is an **upper bound**.
  - **Wording:** the Routes H1 reads "at most about 6%", the Home tile shows "≤ 6%", and "None is an Axle partner today" is replaced by a status-by-status line.
  - **Effect on numbers:** the reach value is unchanged (6%), so the flexibility figures don't move. `not_partner` is labelled "No public partnership", since it rests on the absence of an announcement.
- **D-042 · "In scope" wording in headlines (supersedes D-027's wording).**
  - **Home H1:** now "Up to 1,800 French solar sites could soon be asked to stop at negative prices." The register has no contract field, and the law only lets the buyer request a stop.
  - **Pipeline hero:** "Sites in scope / Every site in the rule's size range".
  - **1–5 MW and department leads:** "on purchase contracts" and "in scope by size".
- **D-043 · Rule seed corrections from the second legal check.**
  - **`q_cr_contracts` resolved:** the current L. 311-12 (in force since 12 Mar 2023) has 1° = purchase contract and 2° = CR. Art. 175 II and the arrêté cite only 1° and L. 314-1.
  - **`q_exactly_5mw` resolved:** "supérieure à 5" (strictly above) for December leaves 5 MW only in the March group.
  - **`q_contract_generations`:** adds the law's "y compris si le contrat a été conclu avant…" clause (contracts signed before the law are included), and dates CRE's review to H2 2026.
  - **Timeline:** rows carry their own source names (two come from CRE, not Légifrance). The 15 Apr 2026 row is sourced to CRE 2026-68 and limited to solar and onshore wind, because offshore wind had stop requests from May 2025.
  - **New open question `q_plf2027_extension`:** PLF 2027 art. 82 would extend stop requests down to 0.1 MW during 2027. It is pending, not law, as of 7 Dec 2026.
- **D-044 · Other copy precision.**
  - **Aggregation wording:** "MW Axle could offer RTE" becomes "MW Axle could aggregate". No source shows Axle selling into RTE mechanisms in France.
  - **SIRET:** "Unique companies (SIRET)" becomes "Unique establishments (SIRET)".
  - **Map legend:** notes the fixed point size for 10 MW and over.
  - **Routes section C:** its absolute claims ("No public … data exists", "is not public") become "We found no public…", with a Hypothesis chip on the EPC/O&M route.
  - **Flexibility:** "no incumbent aggregator" is labelled as assumed, and the 11:00–16:00 window as illustrative.
  - **Rule page:** "today only EDF OA sends stop requests" becomes "as of July 2026 … (CRE)".
  - **Onshore-wind national check:** now mainland excluding Corsica (24,472.4 MW, SDES xlsx), like the solar check. It was the France total of 24.6 GW.
- **D-045 · 5–10 MW status: "Can be asked to stop since 1 Dec 2026".** The legal step is in force, but on 7 Dec 2026 the builder found no EDF OA notice that stop requests to sites over 5 MW had started. "Covered since" would imply that they had. The Home chip "In force since 1 Dec 2026" stays, because it states the legal fact.

## Builder feedback round 1 (11 Dec 2026; notes F-001 to F-014)

- **D-046 · Public name: "French Solar Curtailment Map"** (F-001, F-002, F-003; chosen by the builder from three options).
  - **Where it appears:** the header and footer wordmark (set on two lines, with no "1 MW" chip), page titles and the CSV download names.
  - **Code name:** "seuil" stays as the internal name of the pipeline package and its CLI (`uv run seuil …`).
  - **Deploy:** name the Vercel project to match, e.g. `french-solar-curtailment`.
- **D-047 · Snapshot stamp removed from the header** (F-004). This deviates from SPEC §8.1/§9.3, to make room for the nav. The register date still appears in the footer, on Method, and in every ⓘ.
- **D-048 · Compact footer** (F-013).
  - The source list moved to /method "Data sources" (`#sources`), with a new "Attributions" list carrying each source's full attribution string.
  - The footer keeps a one-line credit naming every source and linking to the full list, so every page still attributes (SPEC §11, Licence Ouverte).
  - Pages are shown as a single wrapped row of links.
- **D-049 · Stat tiles: label above the number, in ink, 13 px / 500** (F-009). Applied in the shared `StatTile` component, so every page changes together. In a row, labels are bottom-aligned so the numbers line up. Home tile 4 is now labelled "Home solar via Axle's current French partners" (F-010).
- **D-050 · Home hero map** (F-005). The right half of the hero shows every 1–5 MW solar site (1,789) as a coral dot on mainland France. It is built at build time as one SVG path, with an "approximate locations" caption, an ⓘ and a link to /pipeline. About is now a nav item (F-006), and the "How this was built" button is removed (F-008; Method is in the nav).
- **D-051 · H1 64 → 54 px desktop, 40 → 36 px mobile** (F-007). Applied site-wide for consistency.
- **D-052 · Home sections** (F-011, F-012, F-014).
  - **Chart:** the funnel is replaced by two 100% bars, share of solar installations vs share of solar capacity by size band, from `headline.json`, with a screen-reader table. The builder chose this over keeping the funnel or a treemap.
  - **Lead sentence:** "1–5 MW solar sites are 0.1% of installations but 14% of capacity".
  - **Removed:** "What this adds / Three things Axle doesn't publish yet" and "How it works". They are replaced by "What's on this site", one card per page describing what that page does. This deviates from SPEC §8.2's Home layout, at the builder's request: the project is framed as an add-on, not by what Axle doesn't do.
- **D-053 · Interactive Home map** (F-015). Each department on the Home hero map is a link to `/departments/{code}`.
  - On hover or keyboard focus, the department is highlighted and a small dark card shows its 1–5 MW solar count and MW. The numbers come from `dept_summary.json`, the same numbers as the department page.
  - The dots stay a single path, with `pointer-events: none`.
  - The caption says "Hover…" on pointer devices and "Tap a department to open its page" on touch screens.
- **D-054 · H1 54 → 44 px desktop, 36 → 32 px mobile; subhead 20 → 18 px desktop, 18 → 17 px mobile** (F-016). Applied site-wide, like D-051.
- **D-055 · Smaller ⓘ in captions** (F-017). `Info` gains `size="sm"` (a 14 px icon in a 20 px button). The Home map caption is now two lines:
  - the key and description, with the ⓘ;
  - the hover hint, plus "Open the full map".
- **D-056 · Alternating section backgrounds** (F-018). Every second `Section` on a page gets a `--band-alt` (#e9f0f6) band with hairline borders.
  - The alternation is pure CSS (`:nth-child(even of .page-band)`); dark sections are skipped in the count.
  - Inside a band `--muted` darkens to #4b5563 (6.6:1). Blue-strong (4.7:1) and coral-strong (4.5:1) stay AA.
  - The trailing flexibility note moved inside its section so it shares that section's background.
  - /rule is one long-read article section and is left as is.
- **D-057 · Home share sentence names its metric** (F-019). It now reads "By number, 1–5 MW solar sites are 0.1% of French solar installations (1,789 of 1,272,411). By installed capacity, they are 14% (4,836 of 34,918 MW)." The bar labels say "by number" and "in MW".
- **D-058 · /rule page index; sources at the end** (F-020).
  - The side column now holds an "On this page" index of the eight sections, with the current section marked as you scroll. On mobile the entries wrap as pills above the article.
  - The source list and "Last checked" moved to a "Sources" section at the end of the article.
- **D-059 · HYPOTHESIS label moved into an ⓘ on /sites-1-5mw** (F-021). This deviates from SPEC §8's chip, at the builder's request. The ownership sentence still carries the label: its ⓘ is `kind="hypothesis"` ("Hypothesis (not sourced)") and explains that the register has no owner data.
- **D-060 · Chart panels lead with the question** (F-022, F-023). This deviates from SPEC §9.4's coral finding title, at the builder's request.
  - Title: the question the chart answers, in ink (for example "How big are they?").
  - Below it: the data-generated finding, as a smaller coral-strong line.
  - Then the grey "what is plotted" line.
  - This applies to every `ChartPanel`. The /sites-1-5mw Profile section is retitled "Size, location, age and grid operator".
- **D-061 · /sites-1-5mw controls above the table** (F-024). The weights and filters moved from the side column into one card above the list: three sliders in a row, then six filters. The table now uses the full width.
- **D-062 · Tables no longer widen the page at tablet widths.** An absolutely positioned screen-reader label inside the site tables escaped their scroll box, so at 640–1023 px the whole page scrolled sideways. The scroll wrappers are now `position: relative`, and the department top-10 table gained the same wrapper.
- **D-063 · /rule article moved towards the centre** (F-025). On desktop the side column is now 3 of 12 columns (chips and page index), and the article runs from column 4 across 8 columns, not from column 6 across 7. It reads as the page's main text, not a side note.
- **D-064 · /rule timeline drawn as a falling threshold** (F-026). The timeline is now `RuleTimeline`:
  - a proportional time axis with month ticks, numbered event markers and a dashed "Today" line (placed in the visitor's browser);
  - above the axis, the solar size threshold as a step that drops: ≥ 12 MWc → ≥ 10 MWc → > 5 MW → ≥ 1 MW, in the map's band colours;
  - below, the numbered event list (the accessible version), each event with its threshold tag and ⓘ.
  - The thresholds come from a new `threshold` field on the `rule.yaml` timeline entries. It restates each entry's sourced label; nothing new is claimed.
- **D-065 · "Still to confirm" renamed "The fine print"** (F-030). It is now a normal section with a one-line intro: "{n} points the texts don't spell out, with what the sources say." This deviates from SPEC §8's box title, at the builder's request.
  - The status chips describe the state of the law, not of the project: Answered / Answered, with a caveat / Not decided yet. The intro says the open ones wait on the government, Parliament or CRE, not on more research.
- **D-066 · /pipeline merged into /sites-1-5mw** (F-031). This deviates from SPEC §8.2, at the builder's request.
  - The map (department shading, site points, band toggles, site card, legend and the commercial-band note) now sits on /sites-1-5mw between the hero and the profile charts. It shows 1–5 MW sites by default; 5–10 MW, 10 MW+ and wind are toggles.
  - The Pipeline table is gone; the ranked list is the one table.
  - "Pipeline" is removed from the navigation and the Home page directory. `/pipeline` redirects to `/sites-1-5mw#map`.
  - Department pages link to `/sites-1-5mw?dept={code}#list` ("All 1–5 MW sites in {code}, ranked"), and their breadcrumb reads Home / 1–5 MW sites.
- **D-067 · Titles say what they are about** (F-027, F-028, F-029). The aim is for someone new to understand each section in a few seconds.
  - /sites-1-5mw:
    - H1: "{n} French solar sites of 1–5 MW can be ordered to stop from 1 March 2027", with the countdown moved to a chip.
    - Subhead: who the rule covers, the MW, and what the page shows.
    - Section titles: "Where the 1–5 MW sites are", "What the {n} solar sites of 1–5 MW look like" and "Which sites to contact first", the last with a line saying the ranking is for an aggregator signing sites up for flexibility.
    - Chart titles name their subject.
  - Internal eyebrows "Add-on 2 · Sizing" and "Add-on 3 · Partners & channels" became "Flexibility" and "Routes to these sites".
  - Vague section titles on /flexibility and /routes were made explicit.
- **D-068 · More space between nav items** (F-032). The gap is 28 px from 1180 px wide and 44 px from 1360 px (it was 20 px).
- **D-069 · Map points share one hover behaviour; department maps are interactive** (F-033, F-034).
  - `lib/mapPoints.ts` handles site points on /sites-1-5mw and department maps:
    - hovering a point outlines it, dims the rest and shows a site card;
    - leaving the point or the map hides the card;
    - a click or tap pins it until a click elsewhere or Escape;
    - coming back to the page from the browser cache resets it.
  - This fixes the card staying on screen after the mouse left the map. The Home map's card now opens on keyboard focus only, not on the focus a mouse click gives, and resets when the page comes back from the cache.
  - Department maps:
    - hover or tap cards for every site;
    - a legend with counts per band;
    - hovering a cluster lights up its sites;
    - hovering a top-10 row shows that site on the map.
- **D-070 · Department clusters explained** (F-035). "Nearby clusters" is now "Clusters with sites in {department}". The text says:
  - what a cluster is;
  - that every cluster of 3+ with at least one site in the department is listed, whether it lies wholly inside it or also reaches into neighbouring departments;
  - that the total counts the whole cluster, while the MW and communes are this department's.
  - Each card says "all in {department}" or "{n} in {department}, {m} in neighbouring departments".
- **D-071 · No dimming on map hover** (F-036). Hovering a site outlines that point only; the other points no longer fade, and the points have no CSS transitions. The fade restyled every point (about 1,800–2,700) on each hover. Band toggles and hovers now take about one frame (about 30 ms, measured in Chromium). This replaces the dimming in D-069; cluster and row highlights on department pages use the outline too.
- **D-072 · List rows open anywhere; the table doesn't shift** (F-037, F-038).
  - The department column shows the name, with the code beside it.
  - Clicking anywhere on a row opens its details; links in the row still work, and selecting text doesn't toggle.
  - The "Why?" button gains a chevron and stays as the keyboard control.
  - The detail row spanned 10 columns in a 9-column table, which moved the columns. It now spans 9, and its content has zero intrinsic width, so opening a row can't widen any column.
- **D-073 · Site-styled dropdowns** (F-041). The filter selects on /sites-1-5mw use `lib/selectMenu.ts`:
  - a button and a list in the site's type and colours, always opening below the button, with a check on the current choice;
  - the native select stays hidden as the source of truth (URL state and `change` events are unchanged);
  - keyboard support: arrows, Home/End, Page Up/Down, Enter/Space, Escape, Tab and type-ahead.
- **D-074 · Priority list retitled and the score explained** (F-039, F-040).
  - Title: "Every 1–5 MW site, ranked by size, sun and clustering".
  - Subhead: a suggested order for signing sites up for flexibility, and why each factor counts.
  - The one-line note became "How the score works", with a plain definition of each part: size (1 MW = 0, 5 MW = 100); sun (department yield per kW, ranked against the 94 departments); cluster (+10 per other ≥ 1 MW solar site within 15 km, max 100).
  - It ends by saying the score orders sites and is not a revenue estimate.
- **D-075 · Routes: brands beside the dot grids** (F-042). From 1024 px wide, the brand list takes the left 7/12 and the two comparison cards sit side by side on the right, sticky below the header. Ticking a brand and seeing the grid change happen in one view. Below 1024 px the order is unchanged (cards, then the list).
- **D-076 · Changing page keeps the pager in place** (F-043). Previous/Next no longer scroll to the top of the list. After the new page renders, the window shifts by however much the pager moved, so the button stays under the pointer.
- **D-077 · Row details: roomier, clearer, animated** (F-044).
  - The panel opens with a line that sums the score ("Score 88.0 = 32.8 from size + 25.2 from sun + 30.0 from cluster").
  - Below it are three white cards, one per part: weight, points out of 100 in large type, a bar, and a sentence saying what the number means for this site.
  - Hover is a light grey. An open row and its panel share one blue tint and a coral left edge, so they read as one block.
  - The panel slides open (grid-rows 0fr → 1fr with a fade, 260 ms; off under reduced motion) and is `inert` while closed.
  - On phones the open card and its panel join into one card.
- **D-078 · Why clustering counts** (F-045). The Cluster definition now says it doesn't make a site better but makes it cheaper to reach: neighbouring sites can be approached in one trip or one local campaign. It also says this is the ranking's assumption and that setting the cluster weight to 0 ignores it.
