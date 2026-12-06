# Seuil — Build Specification (France 1 MW rule demo for Axle Energy)

> Hand this file to Claude Code. Put it at the repo root as `SPEC.md`, add a `CLAUDE.md` containing one line ("Follow SPEC.md"), and start with:
> *"Read SPEC.md end to end, then build Seuil milestone by milestone (section 13). After each milestone, run its acceptance checks and commit."*

*Seuil* is French for "threshold", a nod to the rule's threshold dropping from 10 MW to 1 MW.

---

## 0. Instructions for the coding agent (read first)

1. **Work in milestones** (section 13). Finish one, meet its acceptance criteria, commit, then move on.
2. **Zero running cost, zero paid services.**
   - No API keys, no LLM calls, no paid APIs, no paid map tiles.
   - Every data source in this spec is free and keyless (section 4).
   - The deployed site is **fully static**: HTML, CSS, JS and JSON only. No server code, no API routes, no environment variables.
3. **Never invent data.**
   - Every number on the site must trace to pipeline output or a seed file with a source URL.
   - Unknown values show as "—" and are logged.
   - Facts not yet verified carry `verified: false` in their seed file and **must not appear on the site** until a human sets them to `true`.
4. **This is an unofficial demo.**
   - Do not use Axle's logo, wordmark, illustrations, photography or brand name as the site's name.
   - The visual design is *inspired by* axle.energy (section 9), not a copy.
   - Add the disclaimer from section 8.1 to the footer and the About page.
5. **Don't repeat what Axle already does.** The site is an add-on for three things Axle doesn't publish (section 1.3). Do **not** build:
   - price dashboards or negative-price trackers;
   - dispatch or optimisation simulations;
   - € revenue models for flexibility markets;
   - homeowner earnings calculators;
   - general explainers about the grid or flexibility.
6. **Respect licences and privacy.**
   - Attribute all sources on the Method page and in the footer (section 11).
   - Never show names of individuals. The register already anonymises installation names that match family names ("Confidentiel"); keep that as is.
   - Do not enrich sites with owner or company lookups.
   - Show installer data only as department-level counts, never as a list of firms.
7. **Prefer simple, boring, working code.** Small modules, type hints, and tests for logic that matters: banding, rule mapping, scoring, flexibility maths, and parity between the Python and TypeScript versions of the maths.
8. **Record decisions.** Any deviation, schema surprise or judgement call goes in `docs/DECISIONS.md`, with the reason.
9. **One-off snapshot.** The pipeline runs once on the builder's laptop. Output is committed and the site is deployed. No cron, schedulers or background jobs.

---

## 1. What we are building

### 1.1 One line
A static, multi-page website that shows **which French solar sites the new 1 MW rule makes controllable**, with a focus on **1–5 MW sites**. It also shows **how much flexibility those sites could give Axle to sell to RTE**, and **which partners and channels Axle lacks to reach them**.

### 1.2 Background (for copy and for the agent's understanding)
- **Negative prices.** France often produces more power than it needs at midday: nuclear runs all day and solar peaks at noon. Wholesale prices then fall below zero.
- **The rule.** A ministerial order (arrêté of 20 July 2026, published in the Journal Officiel on 24 July 2026) lowers the size threshold above which solar and onshore-wind sites under state-backed contracts can be told to stop producing during negative prices, from **10 MW to 1 MW**, in two steps:
  - **Over 5 MW:** from **1 December 2026**.
  - **1–5 MW:** from **1 March 2027**.
- **How stops work.** EDF Obligation d'Achat (EDF OA) sends the stop orders and is preparing affected sites for remote shutdown. Existing compensation stays in place, so owners don't lose money when they stop.
- **Why it matters for Axle.** Thousands of mid-sized sites must become **remotely controllable** for the first time. A site that can be switched off on command could also provide flexibility that RTE pays for.
- **Axle's current position.** Axle's public solar-curtailment product works through **inverter makers' apps** (mostly homes). Its public materials don't mention the rule, EDF OA, negative prices or 1–5 MW sites, and its French "for installers" link is a placeholder.

All facts used in copy live in `data/seed/facts.yaml` with source URLs (section 4.6).

### 1.3 The three add-ons (the whole scope)
1. **The 1–5 MW segment: a new customer group** *(main focus).* Every in-scope site, tagged by rule date, with the 1–5 MW group profiled and ranked by a transparent priority score. Downloadable as CSV.
2. **Segment sizing for RTE.** Controllable MW by size band and rule date. Capture sliders turn this into "MW of flexibility Axle could offer RTE", by hour and month. **MW only, no €.**
3. **Ways to reach these sites: partnership and channel gaps.**
   - **Homes, through inverter brands:** French brand shares compared with Axle's French partners.
   - **Homes, through installers:** certified installers by department.
   - **1–5 MW sites:** an open gap. They're reached through the companies that build and maintain them (EPC and O&M firms), and no public data exists on them.

### 1.4 Audience and the 2-minute test
- **Readers:** Axle's founders, Karl Bach (CEO) and Archy de Berker (CTO). Technical, busy, often reading on a phone.
- **The 2-minute test:** they receive **one link**. Within 2 minutes, without help, they must understand:
  - what changed (the rule);
  - who it affects (the 1–5 MW list);
  - how much it's worth (MW);
  - what stands between Axle and those sites (partners and channels).

---

## 2. Size bands and rule status (core definitions)

Capacity comes from the register's installed-capacity field (section 4.1). Before coding, confirm on day one whether it's kW or MW, and whether solar capacity is peak DC (kWc) or AC. The rule's thresholds are written in MW and MWc. Record what you find in `docs/DECISIONS.md`.

| band id | label | capacity P | rule status | rule date | default shown |
|---|---|---|---|---|---|
| `home` | Homes (under 36 kW) | P < 36 kW | Not covered | — | Routes page only |
| `commercial` | Commercial (36 kW–1 MW) | 36 kW ≤ P < 1 MW | Not covered | — | Aggregated by department |
| `focus` | **1–5 MW (focus)** | 1 MW ≤ P ≤ 5 MW | Covered from 1 Mar 2027 | 2027-03-01 | **Default everywhere** |
| `mid` | 5–10 MW | 5 MW < P < 10 MW | Covered since 1 Dec 2026 | 2026-12-01 | Yes |
| `large` | 10 MW and above | P ≥ 10 MW | Already covered before the change | — | Context |

- **Boundaries.** Sites at exactly 5 MW or exactly 10 MW need checking against the official text. Put the thresholds and inclusive/exclusive flags in `data/seed/rule.yaml`, never hard-coded.
- **Technologies.** `solar` (all ground, rooftop, barn and car-park canopy sites; the register may not separate them) and `wind_onshore`.
  - Wind is **listed** in the pipeline with a filter but **not sized** (no wind output model).
  - Offshore wind, hydro, biomass, storage and everything else are excluded.
- **Geography.** Mainland France only, which means metropolitan departments **excluding Corsica (2A, 2B)** and all overseas departments and territories. These are not on the mainland grid. Record this in DECISIONS.
- **Status.** In-service sites only. Use the register's commissioning-date or status fields; confirm which on day one.
- **Contract caveat.** The register shows no contract type (OA or CR, the two state-backed contract types). Every covered site is therefore **"in scope by size"**, and the copy must say so wherever counts appear. If a contract-type field turns out to exist, use it and update the copy.

---

## 3. Architecture

```
┌──────────── Offline pipeline (Python, run ONCE on the builder's laptop) ─────────────┐
│ National register (RTE/ODRÉ via data.gouv.fr) ─► filter & band ─► sites ≥ 1 MW        │
│                                               └► home & commercial aggregates by dept │
│ geo.api.gouv.fr commune centres ─► approximate site locations                         │
│ PVGIS (EU JRC, free) ─► hourly solar output per kWp per department                    │
│   ─► capacity-weighted output profiles per band (12 months × 24 hours, mean and P90)  │
│ ADEME RGE list (free) ─► certified PV installers per department (counts only)         │
│ Seed files (hand-entered, sourced) ─► rule, facts, inverter brands, partner status    │
│ Scoring ─► priority score per 1–5 MW site (components stored)                         │
│ Validation ─► totals reconciled against published national figures                    │
│ Export ─► site/public/data/*.json + sites.csv                                         │
└───────────────────────────────────────────────────────────────────────────────────────┘
                    │ commit data snapshot ─► static deploy (Vercel / Netlify / GH Pages)
┌──────────── Website (Astro, static output) ───────────────────────────────────────────┐
│ 100% static: HTML/CSS/JS + JSON. Sliders, filters, re-ranking: all client-side.        │
│ Map: D3-geo SVG from department GeoJSON (no tiles, no keys).                           │
│ Charts: Observable Plot (SVG), styled per section 9.                                   │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### Stack
- **Pipeline:**
  - Python 3.11+, managed with `uv`;
  - `pandas` (or `polars`), `httpx`, `tenacity` (retries), `pydantic` v2, `typer` (CLI), `pyyaml`, `numpy`;
  - `pytest`.
- **Web:**
  - Astro (latest stable) with `output: 'static'`, TypeScript;
  - Tailwind CSS mapped to the tokens in section 9;
  - `d3-geo` + `d3-scale` for the map;
  - `@observablehq/plot` for charts;
  - fonts self-hosted via `@fontsource`;
  - interactive parts as small vanilla-TS (or Preact) islands;
  - `vitest` and `@playwright/test`.
- **Hosting:** Vercel Hobby (or Netlify or GitHub Pages), static folder only, no environment variables, public URL, no login.

### Repository layout
```
seuil/
  SPEC.md
  CLAUDE.md                     # "Follow SPEC.md"
  README.md                     # how to run pipeline + site
  docs/DECISIONS.md  docs/DAY_ONE_CHECKS.md
  pipeline/
    pyproject.toml
    seuil/
      cli.py  config.py  paths.py
      fetch/register.py  fetch/communes.py  fetch/geojson.py  fetch/pvgis.py  fetch/rge.py
      build/sites.py        # filter, band, rule status, locations
      build/aggregates.py   # home + commercial by department
      build/profiles.py     # PVGIS → band output profiles
      build/scoring.py      # priority score
      build/flex.py         # flexibility maths (mirrors site/src/lib/flex.ts)
      build/routes.py       # inverter brands + installers
      build/departments.py
      build/validate.py
      export/write.py
    tests/
  data/
    seed/ rule.yaml facts.yaml assumptions.yaml inverter_brands.yaml axle_partners.yaml
          national_checks.yaml sources.yaml builder.yaml
    raw/       # gitignored download cache (with retrieved_at + sha256 sidecars)
    interim/   # gitignored
  site/
    astro.config.mjs  tailwind.config.mjs
    src/pages/ index.astro rule.astro sites-1-5mw.astro pipeline.astro
               departments/[code].astro flexibility.astro routes.astro method.astro about.astro
    src/components/  src/lib/flex.ts  src/lib/score.ts  src/lib/format.ts  src/styles/tokens.css
    public/data/*.json  public/data/sites.csv  public/data/departments.geojson
```

---

## 4. Data sources and seed files

On day one (M1), **verify every URL, field name and licence below**. Record findings in `docs/DAY_ONE_CHECKS.md`, and cache every download in `data/raw/` with a `.meta.json` sidecar (`url`, `retrieved_at`, `sha256`, `licence`).

### 4.1 National register of electricity production installations (primary)
- **What:** RTE's *Registre national des installations de production et de stockage d'électricité*. It covers every installation connected to public grids, including Enedis and local distribution data.
- **Where:**
  - The latest quarterly snapshot on data.gouv.fr. At the time of writing that's **"au 30/09/2026"**: https://www.data.gouv.fr/datasets/registre-national-des-installations-de-production-et-de-stockage-delectricite-au-30-09-2026 (CSV of roughly 40 MB).
  - Also on ODRÉ / Agence ORE as `registre-national-installation-production-stockage-electricite-agrege`.
  - Use the newest snapshot available on build day and record its as-of date.
- **Documentation:** the glossary .docx attached to the dataset (column order = file order). Read it first.
- **Known structure (verify):**
  - Installations **under 36 kW are aggregated** into rows named "Agrégation des installations de moins de 36KW", with a count of installations. These rows feed the `home` band.
  - Some installation names are anonymised to "Confidentiel".
  - Each installation has an EIC code (`codeEICResourceObject`), IRIS and INSEE commune codes (`codeIRIS`, `codeINSEECommune`), department and region, grid operator, energy type (*filière*), technology, installed capacity, commissioning date and connection voltage. Map the actual column names in `config.py`.
- **Licence:** Licence Ouverte / Etalab 2.0 (verify). Attribution: "RTE, Enedis, EDF SEI, ELD, via ODRÉ / data.gouv.fr".

### 4.2 Commune centres (approximate locations)
- **What:** coordinates of every commune's centre, used to place sites on the map. The register has no exact coordinates; locations are **approximate (commune centre)** and must be labelled so.
- **Where:** `https://geo.api.gouv.fr/communes?fields=code,nom,centre,codeDepartement,codeRegion&format=json&geometry=centre` (free, no key). Verify the parameters.
- **Communes that no longer exist:** an INSEE code may have merged into another commune. Try a fallback (`geo.api.gouv.fr` merged communes, or a COG history file from INSEE). Log anything left unmatched.
- **Display jitter:** offset points that share a commune by a deterministic amount (hash of the EIC code, ≤ 1.5 km) so they don't overlap. Store the raw centre and the displayed point separately.

### 4.3 Department boundaries
- **What:** simplified GeoJSON of French departments.
- **Where:** `https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson` (verify the licence and keep the credit).
- Drop Corsica and overseas departments. Simplify further if the file is over 300 KB (`mapshaper` via npx, or `topojson-simplify`).

### 4.4 PVGIS (solar output model)
- **What:** EU JRC's free PV simulation. No key.
- **Endpoint:** `https://re.jrc.ec.europa.eu/api/v5_3/seriescalc` with:
  - `lat`, `lon`;
  - `pvcalculation=1`, `peakpower=1`, `loss=14`;
  - `angle=30`, `aspect=0` (or `optimalangles=1`; record the choice);
  - `startyear=2019`, `endyear=2023`;
  - `raddatabase=PVGIS-SARAH3`;
  - `outputformat=json`.
- **Coordinates:** call once per mainland department, at the **capacity-weighted centroid of that department's solar sites of 36 kW and above** (fall back to the department centroid). That's about 94 calls.
- **Rate limit:** at most 1 request per second, with retries on HTTP 529 or 429. Cache the responses.
- **Timestamps:** PVGIS returns them in UTC. Convert to `Europe/Paris` before any month or hour grouping.
- **Outputs:**
  - per department: annual yield (kWh per kWp per year);
  - per department: an hourly series of output per kWp (`P` in W ÷ 1000).

### 4.5 Certified installers (ADEME RGE list)
- **What:** ADEME's daily list of RGE-certified companies and their work domains. RGE is the certification French installers need for customers to get state aid.
- **Where:** "Liste des entreprises RGE" on data.gouv.fr (`https://www.data.gouv.fr/datasets/liste-des-entreprises-rge`) and data.ademe.fr. Use the full CSV download, not the paginated API.
- **Use:**
  - Keep rows whose domain is solar PV (e.g. "Panneaux photovoltaïques"; verify the exact label).
  - **Deduplicate by SIRET** (company ID), because one company can hold several qualifications.
  - Count companies per department from their address postcode.
  - **Publish counts only.** Never publish names, SIRETs or addresses, since many are sole traders, i.e. individuals.
- **Licence:** Licence Ouverte / Etalab 2.0 (verify).

### 4.6 Seed files (hand-entered, every row sourced)
All seed rows have `source_url`, `source_name`, `retrieved` (date) and `verified` (bool).

**`rule.yaml`:** thresholds, inclusive/exclusive flags, dates, covered technologies, who sends stop orders, and whether compensation is maintained.
- Sources:
  - pv-magazine, 10 Aug 2026: https://www.pv-magazine.com/2026/08/10/france-expands-renewable-curtailment-mechanism-amid-negative-prices-lowers-threshold-to-1-mw/
  - the arrêté on Légifrance (find the official URL and verify the dates and thresholds against it).
- Open questions to resolve and record:
  - Are thresholds MW or MWc?
  - Are sites of exactly 5 MW in the December or the March group?
  - Are all existing OA contracts covered, or only some contract generations?
  - How does the rule apply to CR contracts?

**`facts.yaml`:** every factual sentence used in copy. Starter list (verify each):

| id | fact | source |
|---|---|---|
| `threshold_change` | Threshold falls from 10 MW to 1 MW; over 5 MW from 1 Dec 2026, 1–5 MW from 1 Mar 2027 | pv-magazine 2026-08-10 (above) + Légifrance |
| `edf_remote_stop` | EDF OA is preparing affected operators for remote shutdown; existing compensation maintained | pv-magazine 2026-08-10 |
| `curtailed_2025` | RTE: renewable output curtailed during negative-price periods nearly doubled in 2025 vs 2024, to almost 3 TWh | https://www.pv-magazine.com/2026/03/02/pv-curtailment-surges-in-france-as-grid-adapts-to-rising-solar-output/ |
| `cre_pv_forgone_2025` | CRE: negative prices led to ~1.6 TWh of solar output forgone in 2025, ~20% of the potential output of PV plants under CR | https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/2026/260305_Note_PV_Stockage.pdf |
| `neg_hours_2025` | France had over 500 negative-price hours in 2025 (509 per Montel, 513 per Modo Energy) | https://www.pv-magazine.com/2026/02/03/germany-france-netherlands-curtail-3-9-twh-of-renewables-in-2025/ ; https://modoenergy.com/research/fr/france-cre-hybrid-tender-pv-battery |
| `fr_pv_2025` | France installed ~6.1 GW AC (7.4 GW DC) of PV in 2025 | https://iea-pvps.org/wp-content/uploads/2026/08/National-Survey-Report-of-PV-Power-Applications-in-France-2025.pdf |
| `residential_2025` | Residential (<36 kW) installs: 929 MW in 2025, down from 1,080 MW in 2024 | https://www.pv-magazine.com/?p=331040 |
| `axle_curtailment_product` | Axle's solar-curtailment product pauses inverter export through partners' apps | https://www.axle.energy/product/solar-curtailment |
| `axle_fr_no_rule` | Axle's French page and blog don't mention the 1 MW rule, EDF OA or negative prices (as of 5 Dec 2026) | https://www.axle.energy/fr ; https://www.axle.energy/blog |
| `enphase_vpp` | Enphase describes itself as a supplier of microinverters, batteries and VPP solutions, and partnered with Ensol on home batteries in France (Mar 2026) | https://investor.enphase.com/news-releases/news-release-details/enphase-energy-and-ensol-partner-expand-home-battery-adoption |

**`inverter_brands.yaml`:** French **home** installed base, 2025.

| brand | share (primary) | share range across sources | type | source |
|---|---|---|---|---|
| Enphase | 37% | 35–40.4% | micro | Hello Watt (70,582 installs) https://www.hellowatt.fr/blog/top-onduleur-2025/ ; Hello Watt alt. https://www.hellowatt.fr/panneaux-solaires-photovoltaiques/marques-onduleurs-france ; Xpair https://conseils.xpair.com/actualites/comment-se-repartit-le-marche-francais-du-solaire-photovoltaique |
| APsystems | 18% | 17.5–19% | micro | same |
| Hoymiles | 14% | 14–14.6% | micro | same |
| Huawei | 7% | 6.4–7% | central/hybrid | same |
| SolarEdge | 6% | — | central + optimisers | Hello Watt |
| SMA | 4% | — | central | Hello Watt |
| Bourgeois Global | 3% | — | — (verify) | Hello Watt |
| Fronius | 2% | — | central | Hello Watt |
| Deye | 2% | — | hybrid | Hello Watt |
| Sofar | 1% | — | central/hybrid | Hello Watt |
| Other (incl. SolaX) | 6% | — | — | remainder to 100% |

- **Note on the data:** these figures are a sample of app users, cover homes only and are national only. The site must say so wherever brand shares appear.

**`axle_partners.yaml`:** Axle partner status per brand.
- `fr_partner`: publicly launched with Axle in France. Expected: **SolarEdge**, **SolaX**. Verify on https://www.axle.energy/blog, e.g. "SolarEdge: From a UK trial to flexibility across markets and borders" (18 Aug 2026), "SolaX: VPP-as-a-service" (17 Jul 2026), "SolaX and Axle Announce Global Partnership" (25 Feb 2026). Note the URL and the sentence that confirms France.
- `partner_elsewhere`: on Axle's partner logo wall or blog but **France not confirmed**. Expected candidates: Deye, Fox ESS, Solis, Sigenergy, GivEnergy, AlphaESS, LuxPower.
- `not_partner`: everything else in `inverter_brands.yaml`.
- Every row needs a `source_url`. If France can't be confirmed for a brand, it's `partner_elsewhere`, never `fr_partner`.

**`assumptions.yaml`:** defaults for the flexibility maths (section 6), each with a one-line rationale and the label **"assumption"**.

**`national_checks.yaml`:** published national totals used to sanity-check the register, e.g. total installed solar capacity in mainland France at the register's as-of date (from the RTE, SDES or ODRÉ panorama; find a source and verify).

**`builder.yaml`:** `name: Aswath Suresh`, `email`, `linkedin`, `github` (placeholders `{{EMAIL}}`, `{{LINKEDIN}}`, `{{GITHUB}}` until filled).

---

## 5. Pipeline: build steps

CLI: `seuil <command>`, with every step cached and resumable.
```
seuil fetch all            # register, communes, geojson, rge (PVGIS fetched in `profiles`)
seuil build sites          # filter, band, rule status, locations
seuil build aggregates     # home + commercial by department
seuil build profiles       # PVGIS calls + band-weighted output profiles
seuil build scores
seuil build routes         # inverter brands + installers
seuil build departments
seuil validate             # writes validation.json, fails loudly on hard checks
seuil export               # writes site/public/data/*
seuil all                  # everything, in order
```

### 5.1 `build sites`
1. Load the register, map its columns via `config.py`, and normalise capacity to **kW**.
2. Keep in-service mainland rows with technology `solar` or `wind_onshore` (section 2).
3. Split:
   - aggregated under-36 kW rows → `home` aggregates;
   - individual rows → band by capacity using `rule.yaml`.
4. Every individual site of 1 MW and above gets:
   - `id` (EIC code, or a stable hash if missing), `name` (as in the register; "Confidentiel" kept), `tech`;
   - `kw`, `mw`, `band`, `rule_status`, `rule_date`;
   - `commissioned` (date, if present), `grid_operator`, `voltage` (if present);
   - `insee`, `commune`, `dept`, `dept_name`, `region`;
   - `lat`, `lon` (displayed, jittered), `lat_raw`, `lon_raw`, `loc_precision: "commune_centre"`.
5. Commercial-band sites (36 kW–1 MW) are **aggregated by department and technology** (count, MW) and not published individually.
6. Log row counts at every filter step to `interim/funnel_log.json`. These numbers feed the funnel chart and the Method page.

### 5.2 `build aggregates`
Per department and band: number of installations (for `home`, the sum of the aggregated counts), total MW, and solar vs wind.

### 5.3 `build profiles`
1. For each department, call PVGIS (section 4.4) and build an hourly output series per kWp, in local time, for 2019–2023.
2. For each band `b` (solar only), build a **national capacity-weighted series**: `s_b(t) = Σ_d MW_{b,d} · pv_d(t) / Σ_d MW_{b,d}`.
3. For each band and each (month, hour), compute:
   - `mean`: the average output per kW installed;
   - `p90`: the 90th percentile across days, i.e. "a sunny day".
4. Also write the department annual yield (kWh/kWp) for scoring.
5. Output `pv_profiles.json`: `{band: {mean: [12][24], p90: [12][24]}}` (values 0–1) and `dept_yield.json`.

### 5.4 `build scores`: priority score for 1–5 MW sites
The score is transparent and adjustable. It ranks which sites to approach first. It is **not** a prediction of revenue.

| component | definition | normalisation (0–100) | default weight |
|---|---|---|---|
| `size` | site MW | linear within band: (MW − 1) / (5 − 1) × 100 | 0.40 |
| `sun` | department annual yield (kWh/kWp) | percentile rank among mainland departments | 0.30 |
| `cluster` | number of **other** solar sites of 1 MW and above within 15 km (haversine on raw commune centres) | min(100, count × 10) | 0.30 |

- `score = Σ weight × component`, rounded to 1 decimal. Store all three components per site.
- Weights live in `assumptions.yaml` under `score_weights` and are **adjustable on the site** (section 8.2, `/sites-1-5mw`). The TypeScript in `site/src/lib/score.ts` must give identical results to Python (parity test, section 12).
- Also compute `rank_national` and `rank_in_dept` for the default weights.
- **Cluster ID:** for the map, group 1–5 MW sites into clusters with single-linkage at 15 km. Store `cluster_id` and `cluster_size`.

### 5.5 `build routes`
- **Inverter reach:**
  - Join `inverter_brands.yaml` with `axle_partners.yaml`.
  - Compute `reach_fr_partners` (sum of shares of `fr_partner` brands, plus a note that SolaX sits inside "Other" with an unknown share, i.e. a lower bound).
  - Compute `reach_with_elsewhere` (adds `partner_elsewhere` brands).
  - Compute `top3_micro_share` (Enphase + APsystems + Hoymiles).
- **Installers:** for each department, `pv_installers` (unique SIRETs), `home_installations` (from the register), and `installers_per_1000_homes`. Also flag "high solar, few installers" departments: top quartile for home installations and bottom half for installers per 1,000.

### 5.6 `build departments`
For each mainland department:
- name, code, region;
- per band: count and MW;
- top 10 sites in the 1–5 MW band (by default score);
- yield;
- PV installers;
- cluster count.

### 5.7 `validate`
Writes `validation.json`, shown on the Method page.

**Hard checks** (the pipeline fails if any is violated):
- no duplicate IDs;
- every 1 MW+ site has a band, a rule status and coordinates (or is logged as unlocated);
- the sum of department MW equals the national MW per band;
- the Python and TypeScript flexibility and score fixtures match (written as a fixture file the vitest suite reads).

**Soft checks** (shown, not fatal):
- register mainland solar total vs `national_checks.yaml` (flag if off by more than 10%);
- share of sites with a missing commissioning date;
- number of unmatched communes;
- number of "Confidentiel" names.

---

## 6. Flexibility maths (one formula, two implementations)

Implement it identically in `pipeline/seuil/build/flex.py` and `site/src/lib/flex.ts`. **Results are MW, never €.**

For band `b`, month `m`, hour `h`, and profile type `k ∈ {mean, p90}`:

```
flex_MW[b][m][h] = installed_MW[b] × profile_k[b][m][h] × export_share[b] × reach[b] × capture[b]
```

| term | meaning | default (`assumptions.yaml`, all labelled "assumption") |
|---|---|---|
| `installed_MW[b]` | solar MW in band (pipeline) | from data |
| `profile_k[b][m][h]` | output per MW installed (0–1), from PVGIS | from data |
| `export_share[b]` | share of output exported, not used on site | `large`, `mid`, `focus` = 1.0 (these sites usually sell all their output); `commercial` = 0.7; `home` = 0.5 |
| `reach[b]` | share of the band Axle can technically reach | `large`, `mid`, `focus` = 1.0 (route = direct/EPC/O&M; see Routes); `commercial` = 0.10 (no brand data); `home` = sum of shares of the **selected** inverter brands (default: `fr_partner` brands) |
| `capture[b]` | share of reachable capacity that signs up | `focus` 15%, `mid` 10%, `large` 5%, `commercial` 5%, `home` 10% |

- **Headline number:** the sum over bands of `flex_MW` at **p90, May, 13:00**, labelled *"a sunny May lunchtime"*, at default settings. Also show `focus` on its own.
- **Ceiling line:** the same calculation with `capture = 100%` and `reach = 100%`, i.e. "if everyone joined".
- **Annual availability (optional, still MW-based):** the number of hours per year in which `focus` flexibility is at least 50% of its May-noon value. This shows how often the capacity exists.
- Wind is excluded from sizing (listed only). Say so on the page.

---

## 7. Exported data files (`site/public/data/`)

Every JSON file has a top-level `meta`: `{generated_at, register_as_of, sources: [source ids], notes}`.

| file | contents | approx size |
|---|---|---|
| `meta.json` | snapshot date, register as-of date, source list with URLs, licences, retrieval dates | small |
| `headline.json` | counts and MW per band and status, headline flexibility (default), `reach_fr_partners`, `top3_micro_share`, days to 1 Mar 2027 at build time | small |
| `funnel.json` | MW and count at each layer: all mainland solar → ≥ 1 MW → newly covered (1–10 MW) → 1–5 MW | small |
| `sites.json` | all individual sites of 1 MW and above (solar + onshore wind), **compact column arrays** (`{columns:[...], rows:[[...]]}`) | < 1.5 MB |
| `sites.csv` | same as `sites.json` plus score components, UTF-8 with BOM (Excel-friendly), semicolon-free | — |
| `dept_summary.json` | per department: all band stats, yield, installers, clusters | small |
| `departments.geojson` | simplified mainland departments | < 300 KB |
| `pv_profiles.json` | per band: mean and p90 [12][24] | small |
| `flex_inputs.json` | installed MW per band + all defaults from `assumptions.yaml` with rationales | small |
| `inverter_brands.json` | brands, shares, ranges, type, partner status, sources | small |
| `installers_by_dept.json` | per department: PV installers, home installations, per 1,000, flag | small |
| `facts.json` | verified facts only (`verified: true`), with sources | small |
| `rule.json` | from `rule.yaml`, verified fields only | small |
| `validation.json` | hard and soft checks | small |

---

## 8. Website: pages and behaviour

### 8.1 Global rules
- **Lead with the answer.** Every page opens with an eyebrow, an H1 that is the conclusion, and a one-sentence subhead, before any controls.
- **Provenance everywhere.** Every number and chart has an ⓘ tooltip covering what it is, the source, the as-of date, and whether it's data or an assumption. Assumptions get an `ASSUMPTION` chip.
- **"In scope by size" note** next to every count of covered sites.
- **Snapshot stamp** in the header: e.g. `DATA · REGISTER 30 SEP 2026`.
- **Deep links:** filters, slider values and selected brands live in the URL query string.
- **Mobile first:** 375 px; tables become cards.
- **Speed:** lazy-load `sites.json` only on pages that need it.
- **Fully static:** no runtime fetches outside `/data/`, and no analytics or cookies.
- **Disclaimer** (footer + About): *"Independent demo by Aswath Suresh, built for the Founders Associate application at Axle Energy. Not affiliated with or endorsed by Axle Energy. Built from public open data; all figures are estimates with stated sources and assumptions."*

### 8.2 Pages

Navigation (mono uppercase): `THE RULE` · `1–5 MW SITES` · `PIPELINE` · `FLEXIBILITY` · `ROUTES` · `METHOD`. Right side: outline pill **About**, coral pill **Download the list** (→ `sites.csv`).

---

**`/` Home**
- **Hero** (left-aligned, light gradient wash):
  - Eyebrow: `FRANCE · THE 1 MW RULE`
  - H1 (draft): **"Thousands of French solar sites are about to become controllable."**
  - Subhead (draft): "From 1 March 2027, solar sites between 1 and 5 MW on state-backed contracts must be able to stop on command. This site lists them, sizes the flexibility they hold, and shows how Axle could reach them."
  - Buttons: coral pill **"See the 1–5 MW sites"** → `/sites-1-5mw`; outline pill **"How this was built"** → `/method`.
  - **Countdown chip:** `1 MARCH 2027 · {n} DAYS`, computed client-side. Once the date has passed it reads `IN FORCE SINCE 1 MARCH 2027`. A second chip: `>5 MW · IN FORCE SINCE 1 DEC 2026`.
- **Stat row** (4 tiles, mono labels):
  - 1–5 MW sites (count);
  - 1–5 MW capacity (MW);
  - flexibility at default capture, sunny May lunchtime (MW);
  - share of French home solar on Axle's French partners (%).
- **Funnel section.** Eyebrow `FROM ALL FRENCH SOLAR TO THE FOCUS GROUP`, H2 "Where the 1–5 MW sites sit". Horizontal bars from `funnel.json`, with the 1–5 MW bar in coral and the rest grey. One-line caption under each.
- **Three cards** (icon tiles, as in section 9.3). Eyebrow `WHAT THIS ADDS`, H2 "Three things Axle doesn't publish yet":
  1. **Who to call:** "Every 1–5 MW site, ranked, with a download." → `/sites-1-5mw`
  2. **How much flexibility:** "MW Axle could offer RTE at any sign-up rate." → `/flexibility`
  3. **How to reach them:** "Which inverter partners and installers are missing." → `/routes`
- **Numbered steps band** (1 → 2 → 3 with connecting line): **Find** (the national register) → **Size** (the solar model) → **Reach** (brands and installers). One sentence each.
- **Footer.**

---

**`/rule` The rule**
- **Layout:** article style (section 9.3). Left column: tag chips (`REGULATION`, `FRANCE`), "Sources" list and "Last checked" date. Right column: prose.
- **H1:** "The 1 MW rule, in two minutes".
- **Before and after:** two comparison cards side by side. Left (grey): "Before: 10 MW and above". Right (blue border, tag `FROM 1 DEC 2026 / 1 MAR 2027`): "After: 1 MW and above". Under each, a **dot grid** where 1 dot = N sites (chosen so each grid has 20–100 dots), filled to show how many sites each threshold covers. This mirrors section 9.3.
- **Timeline** (horizontal, mono labels): 22 Dec 2025 (first decree) → 20/24 Jul 2026 (arrêté signed and published) → 1 Dec 2026 (over 5 MW) → 1 Mar 2027 (1–5 MW).
- **Short sections:**
  - Who's covered.
  - What they must do (stop on order from EDF OA, with remote shutdown being prepared).
  - What they get (compensation maintained).
  - Why this matters for flexibility: one paragraph, with sites that can stop on command now being controllable.
- **"Still to confirm" box:** the open questions from `rule.yaml`, honestly listed.
- **Rendering rule:** only `verified: true` facts are rendered; the rest show as "To be confirmed".

---

**`/sites-1-5mw` The 1–5 MW segment** *(main page)*
- **Hero:**
  - Eyebrow `ADD-ON 1 · THE FOCUS GROUP`.
  - H1 (draft): "{n} sites, {MW} MW, and {d} days to get them ready."
  - Subhead: "Solar and onshore wind sites between 1 and 5 MW join the rule on 1 March 2027. Most are owned by farms, warehouses and small developers without trading teams."
  - The second sentence is a hypothesis and needs a `HYPOTHESIS` chip unless backed by a source.
- **Profile** (4 small charts in a 2×2 grid, chart-panel style):
  - capacity distribution (histogram, 1–5 MW);
  - sites by region (bar);
  - commissioning year (bar; "unknown" bucket shown);
  - grid operator (bar).
- **Priority list:**
  - **Weight sliders** (size / sun / cluster), which re-rank client-side. A "Reset to defaults" link.
  - **Ranked table:** rank, site name, commune, department, MW (with a slim bar), score (with a slim coral bar), commissioning year, cluster size, rule chip.
  - Each row has a **"Why?"** expander showing the three components, their weights and raw values.
  - Filters: region, department, technology (solar default), minimum MW, cluster size ≥ N. Plus search.
  - Pagination: 25 rows.
  - **Download** button: the filtered CSV is generated client-side, and the full CSV is linked.
- **Note:** "Score ranks who to approach first. It's not a revenue estimate."

---

**`/pipeline` All covered sites**
- H1 (draft): "Every site the rule covers, on one map."
- **Map** (D3 SVG):
  - departments shaded by 1–5 MW capacity (sequential blue);
  - points for sites (1–5 MW coral, sized by √MW; 5–10 MW dark grey; 10 MW and above light grey, smaller);
  - hover/tap card shows name, MW, commune, rule chip and score;
  - clicking a department opens `/departments/[code]`;
  - legend in mono;
  - a "Locations are approximate (commune centre)" note.
- **Band toggles** (chips): 1–5 MW (on), 5–10 MW (on), 10 MW+ (off), wind (off).
- **Table** below the map, with the same columns as the priority list plus the band chip, sharing the filter state with the map.
- **Commercial band note:** "36 kW–1 MW sites aren't covered by the rule; they're shown as department totals on department pages."

---

**`/departments/[code]`** (one static page per mainland department)
- **Header:** department name and code, region, breadcrumb.
- **Stat tiles:** 1–5 MW sites and MW (first), 5–10 MW, 10 MW+, commercial (count, MW), homes (installations, MW), annual yield, PV installers.
- **Mini map** of the department with its sites.
- **Top 10 sites** in the 1–5 MW band (default weights), plus a link to `/pipeline?dept={code}`.
- **"Nearby clusters":** a list of clusters with size of 3 or more.

---

**`/flexibility` Segment sizing for RTE**
- **Hero:**
  - Eyebrow `ADD-ON 2 · SIZING`.
  - H1 (draft): "How much flexibility the newly controllable sites hold."
  - Subhead: "Move the sliders to see how many MW Axle could offer RTE at different sign-up rates. MW only. Axle knows its market revenues better than any public model."
- **Headline tile:** total MW at current settings (sunny May lunchtime), with the 1–5 MW share in coral. Next to it, the ceiling ("if everyone joined").
- **Controls:**
  - one card per band, 1–5 MW **first and expanded**, the others under a "Rest of the market" disclosure;
  - each card has a capture slider (0–50%, step 1) and an `ASSUMPTION` chip;
  - an "export share" field visible under "Advanced";
  - the home card's reach shows "{x}% via current French partners", with a link to `/routes` to change brands. The selected brands are shared through the URL.
- **Day chart** (styled like a solar-day chart, section 9.4):
  - stacked areas by band across 24 hours for the selected month (month selector chips, May default), p90 profile;
  - a toggle for "typical day (mean)" vs "sunny day (P90)";
  - a light coral shaded window at 11:00–16:00 labelled "Midday surplus window";
  - a tooltip card with the time in mono and MW per band.
- **Heatmap:** month × hour for the 1–5 MW band (blue scale), "When this flexibility exists".
- **Assumptions panel** (collapsible table): every term from section 6 with its value, rationale and source or "assumption".
- **Explicit note:** "Wind sites are listed but not sized. No € values are shown on purpose."

---

**`/routes` Ways to reach these sites**
- **Hero:**
  - Eyebrow `ADD-ON 3 · PARTNERS & CHANNELS`.
  - H1 (draft): "Axle's French partners reach under {x}% of home solar."
  - Subhead: "Three microinverter brands sit on about two-thirds of French roofs. None is an Axle partner today."
  - **Generate the numbers in both sentences from data**, and soften the wording automatically if the data disagrees.
- **Section A, Homes through inverter brands:**
  - **Comparison cards** (section 9.3), side by side:
    - Left (grey card, tag `TODAY`): "Axle's French partners", with a 100-dot grid where brands marked `fr_partner` are blue and the rest grey. Caption: "Reaches **{x}%** of French home solar."
    - Right (blue-bordered card, tag `WITH SELECTED PARTNERS`): the same grid, updated by the brand checkboxes below. Caption: "Would reach **{y}%**, adding **~{MW} MW** of home flexibility at current settings."
  - **Brand list:** one row per brand with share (and range), type (micro / central / hybrid), status chip (`FR PARTNER` / `PARTNER ELSEWHERE` / `NOT A PARTNER`) and a checkbox. Partner rows are pre-ticked and locked on. The selection is synced to the URL and used by `/flexibility`.
  - **Note card on Enphase:** both a possible partner and a possible competitor. It offers its own VPP solutions and is pushing home batteries in France (source: `enphase_vpp`). Neutral, factual tone.
  - **Caveats:** sample of app users; homes only; national only.
- **Section B, Homes through installers:**
  - Choropleth of PV installers per 1,000 home installations (blue scale), with flagged departments outlined in coral.
  - Table of the top 15 departments by home installations: home installations, PV installers, per 1,000, flag.
  - Copy: "Axle's French site has a 'for installers' link with nothing behind it. These are the departments where an installer channel would matter most."
- **Section C, 1–5 MW sites through builders and maintainers:**
  - A single card in dark style. Title: "The open gap: who controls the 1–5 MW sites?"
  - Text: these sites are typically reached through the firms that build them (EPC) and maintain them (O&M), and through commercial inverter brands. No public brand or operator data exists, so this demo doesn't estimate it.
  - Two open questions for Axle's team:
    - does the current control route work for commercial inverters?
    - will EDF's remote-stop requirement put a controller on these sites anyway?
  - **No named firms.**

---

**`/method` Method and limits**
- **Pipeline diagram** (inline SVG, numbered-step style): Register → Filter & band → Locate → Solar model → Score → Size → Routes → Export.
- **Data sources table:** name, what was used, as-of date, licence, link.
- **Definitions:** bands, rule status, score formula (rendered from `assumptions.yaml`), flexibility formula (section 6).
- **Validation:** hard and soft checks from `validation.json`, including the register-vs-national total comparison.
- **Filter funnel log:** row counts at each step.
- **Limits** (dark section, plain bullets):
  - contract type unknown ("in scope by size");
  - locations approximate (commune centre);
  - output modelled, not measured;
  - flexibility is a range driven by assumptions;
  - brand shares come from samples of app users (homes only);
  - partner status based on public announcements;
  - open legal questions on the rule;
  - wind not sized;
  - no Axle internal data;
  - one-time snapshot.
- **How to refresh:** `uv run seuil all` with a newer register snapshot, then redeploy.

---

**`/about`**
- **Builder:** Aswath Suresh. Short bio: JHU MS Data Science; ex-Founding Engineer at Eligio AI; data scientist at Campbell's; consulting background. Fill details from `builder.yaml`.
- **Why I built this:** two or three sentences on the Founders Associate role, written in first person. Keep it short; the builder will edit it.
- **Contact links,** the disclaimer, and "built with": the stack and data list.

---

## 9. Visual design (inspired by axle.energy)

The look should be clean, airy and technical, with mono eyebrows, big grotesk headlines, sky-blue data accents and a coral call to action. **Do not** use Axle's logo, wordmark, illustrations or imagery. Our wordmark is **"seuil"**: lowercase, Space Grotesk 700, tight tracking, followed by a small mono tag `1 MW` in a light-blue chip.

### 9.1 Tokens (`site/src/styles/tokens.css` + Tailwind theme)
```css
:root{
  --bg:#FFFFFF;
  --wash-top:#F3F9FD;          /* faint blue wash behind header/hero */
  --ink:#0B0B0C;               /* headlines */
  --ink-2:#1F2937;             /* body strong */
  --muted:#6B7280;             /* body grey, subheads */
  --line:#E5E7EB;              /* hairlines, card borders */
  --surface:#FAFAFA;           /* card fill */
  --cream:#F9F7F2;             /* chart panels */
  --blue:#4FBFF5;              /* data accent: dots, fills, highlighted card border */
  --blue-strong:#0A7DB8;       /* AA-safe blue for small text */
  --blue-soft:#EAF6FD;         /* chip background */
  --coral:#EF4B45;             /* CTA, highlighted series, focus band */
  --coral-strong:#D7352F;      /* AA-safe coral for button fills with white text and small coral text */
  --dark:#0E0F11;              /* dark section, label pills */
  --grey-dot:#E4E4E7;          /* unfilled dots */
  --radius-card:4px;           /* cards are near-square */
  --radius-pill:999px;
  --radius-chip:4px;
}
.wash{ background: linear-gradient(180deg, var(--wash-top) 0%, #FFFFFF 100%); }
```
- Check every text/background pair with a contrast checker. Small blue or coral text uses the `-strong` variants.
- Light theme only, with an explicit white `body` background.

### 9.2 Typography
- **Display:** Space Grotesk 500–600, tracking −0.02em, line-height 1.05.
  - H1: 64 px desktop / 40 px mobile.
  - H2: 48 px / 30 px.
  - H3 (card titles): 24 px.
- **Body:** Inter 400, 18 px desktop / 16 px mobile, line-height 1.55, `--muted` for subheads and card text.
- **Mono:** IBM Plex Mono 400–500, uppercase, letter-spacing 0.14em, 13–14 px. Used for eyebrows, nav, chips, tags, axis labels, legends and stat labels.
- **Stats:** Space Grotesk 600, 48 px, with a mono caption underneath.

### 9.3 Components (match the reference patterns)
- **Header:**
  - white with the `.wash` gradient, a 1 px `--line` bottom border, sticky;
  - wordmark left; mono uppercase nav centre, each item followed by a small four-dot glyph (decorative);
  - right side: snapshot chip (outline pill), outline pill **About**, coral pill **Download the list** (with a soft coral shadow, `0 6px 16px rgba(239,75,69,.25)`);
  - on mobile, nav collapses into a menu sheet.
- **Buttons:** pill-shaped, 52 px tall, 18 px Inter 500.
  - Primary: `--coral-strong` fill, white text.
  - Secondary: white with a 1 px `--line` border and ink text.
- **Eyebrow:** mono uppercase `--muted`, 24 px above the H2.
- **Chips / tags:** mono uppercase 12–13 px, `--blue-strong` text on `--blue-soft`, radius 4, 6×12 px padding.
  - Status variants: `FROM 1 MAR 2027` (blue), `IN FORCE SINCE 1 DEC 2026` (dark fill, white text), `ALREADY COVERED` (grey fill), `NOT COVERED` (outline), `ASSUMPTION` (outline, muted), `HYPOTHESIS` (outline, coral-strong text).
- **Feature cards** (3-up grid):
  - `--surface` fill, 1 px `--line` border, 40 px padding;
  - top-left **icon tile**: a 64 px square, white, 1 px border, with a 28 px blue outline icon (lucide);
  - bold H3 title, grey body.
- **Numbered steps:** 3 cards in a row joined by a 1 px blue horizontal line. Each card has a small square number badge (`--blue-soft` fill, blue mono number), a centred H3 and centred grey text.
- **Comparison cards:** two side by side.
  - Left: neutral (`--surface`, 1 px `--line`), with a mono tag top-right in muted text.
  - Right: highlighted with a 2 px `--blue` border and a mono tag in a `--blue-soft` box.
  - Each holds a title, a one-line description, a **dot grid** in a bordered inner panel, and a caption with the key phrase in **bold ink**.
- **Dot grid:** circles of 28–36 px with 12 px gaps, in rows of 10.
  - Filled = `--blue`; empty = `--grey-dot`; a "previous state" variant uses `--dark` dots.
  - Animate fills with a 30 ms stagger when the selection changes (respecting reduced motion).
  - Include an accessible text equivalent ("{n} of 100 dots filled").
- **Article layout** (Rule and Method pages): 12-column grid.
  - Left 4 columns: tag chips, "Sources" list, "Last checked".
  - Right 7 columns: prose at 20 px Inter, line-height 1.6, ink colour, bold lead-ins, numbered lists.
- **Stat tiles:** big number + mono caption + ⓘ, separated by vertical hairlines on desktop and stacked on mobile.
- **Tables:**
  - no vertical rules, 1 px row lines, 56 px rows;
  - mono uppercase header row in `--muted`;
  - numbers right-aligned in tabular figures;
  - slim 4 px bars for MW (grey) and score (coral);
  - become cards under 640 px.
- **Sliders:** 4 px track in `--line` with the filled part in `--blue`, an 18 px white thumb with a blue border, and the value in mono to the right.
- **Dark section:** `--dark` background, white H2, grey-300 body. Use one per long page (Method → Limits; Routes → open gap).
- **Footer:**
  - white, with a 1 px top line;
  - columns: Pages, Data sources, About;
  - disclaimer text in small muted type;
  - attributions (section 11).
- **Motion:** 150–250 ms ease-out, respecting `prefers-reduced-motion`.
- **Icons:** lucide (outline, 1.5 px stroke).

### 9.4 Charts and map
- **Chart panel:** `--cream` background, 32 px padding.
  - Title: Space Grotesk 28 px in `--coral`.
  - Subtitle: grey Inter 16 px stating what is plotted, the unit and the period.
  - Bottom line: small grey source note.
- **Series colours:**
  - the focus band (1–5 MW) is always `--coral`;
  - context bands are greys (`#9CA3AF`, `#D1D5DB`);
  - "solar output" curves are `--blue` with a 15% blue gradient fill.
- **Annotation pills:** small rounded labels (6 px radius) on key points, dark fill with white text for context and coral fill for the highlight, with a 1 px leader line.
- **Axes:** mono 12 px muted, minimal gridlines (`--line`), y-axis unit label top-left.
- **Day chart:** x axis 0:00–23:00 in mono; light coral shaded band over the midday window, with a white tooltip card (mono time on top, value below).
- **Map:**
  - departments filled on a `--blue-soft` → `--blue-strong` sequential scale, with white strokes of 0.75 px;
  - points in coral at 0.85 opacity with a 0.5 px white stroke;
  - no basemap tiles;
  - mono legend;
  - "Locations approximate (commune centre)" note under the map.
- Every chart has a `<figcaption>` and a hidden data table for screen readers.

### 9.5 Layout
- Max content width 1200 px, 24 px side padding on mobile.
- Section spacing of 120 px desktop / 72 px mobile; left-aligned headings.

---

## 10. Copy guidelines
- **Plain English.** Short sentences, no jargon without a one-line definition on first use: OA, CR, EDF OA, RTE, EPC, O&M, RGE, P90.
- **Lead with outcomes:** "212 sites in Occitanie…" rather than "This section shows…".
- **Every number comes from data or a verified fact.** Draft copy in this spec with `{placeholders}` must be filled from JSON at build time, never typed in by hand.
- **Neutral and respectful about Axle and other companies.** Never claim knowledge of Axle's internal plans. Write "Axle's public materials don't mention…", not "Axle doesn't do…".
- **Label uncertainty** with `ASSUMPTION`, `HYPOTHESIS` and "To be confirmed".
- **Empty states help:** e.g. "No sites match these filters. Try lowering the minimum MW."

---

## 11. Licences and attribution
- **Register:** "Source: RTE, Enedis, EDF SEI, ELD — Registre national des installations de production et de stockage d'électricité (as of {date}), via ODRÉ / data.gouv.fr — Licence Ouverte / Etalab 2.0" (verify the licence).
- **Communes:** "geo.api.gouv.fr (Etalab / IGN / INSEE)".
- **Department boundaries:** credit the france-geojson repository and its upstream source.
- **PVGIS:** "PVGIS © European Union, 2001–2026, JRC" (use the attribution PVGIS asks for).
- **RGE:** "ADEME — Liste des entreprises RGE — Licence Ouverte" (counts only).
- **Inverter shares:** Hello Watt and Xpair, linked and summarised in our own words, numbers only.
- **News and regulator facts:** link each one; no quotes longer than a short phrase.

---

## 12. Testing
- **pytest:**
  - band and rule mapping, including the boundary values in `rule.yaml`;
  - mainland filter (Corsica and overseas excluded);
  - aggregation of under-36 kW rows;
  - jitter is deterministic and ≤ 1.5 km;
  - score components and ranking;
  - cluster counting on a fixture;
  - flexibility formula on a fixture;
  - PVGIS UTC → Europe/Paris conversion (including DST days);
  - installer SIRET deduplication;
  - validation hard checks.
- **Parity:**
  - the pipeline writes `site/src/lib/__fixtures__/parity.json` (inputs → expected scores and flexibility);
  - vitest asserts that `score.ts` and `flex.ts` reproduce the values within 1e-9.
- **vitest:** URL-state serialisation, CSV export of filtered rows, countdown logic (before and after 1 Mar 2027).
- **Playwright smoke test:**
  - every route loads with no console errors at 375 px and 1440 px;
  - moving the 1–5 MW capture slider changes the headline;
  - ticking Enphase on `/routes` changes the dot grid and the `/flexibility` home figure via the URL;
  - CSV download works.

---

## 13. Milestones and acceptance criteria

**M0 – Scaffold and design system** (≈ 1 day)
- Astro site with all routes using clearly marked mock JSON (`"_mock": true`), tokens, fonts, header, footer and the components from section 9.3 on a `/styleguide` page (removed or `noindex` before deploy).
- **Accept:**
  - renders at 375 px and 1440 px;
  - no Axle assets;
  - disclaimer present;
  - Lighthouse mobile performance ≥ 90 and accessibility ≥ 95 on Home.

**M1 – Day-one checks and fetch** (≈ 0.5 day)
- `docs/DAY_ONE_CHECKS.md` completed:
  - register columns, units (kW/MW, AC/DC), status field, contract-type field present or not, under-36 kW aggregation;
  - the rule's open questions (with sources);
  - Axle partner status in France per brand (with URLs);
  - RGE PV domain label and fields;
  - PVGIS parameters;
  - licences.
- All raw files cached with sidecars.
- **Accept:** every item marked confirmed, changed (with the change recorded in DECISIONS) or unresolved (with how the site handles it).

**M2 – Sites, bands and locations** (≈ 1 day)
- **Accept:**
  - funnel log produced;
  - more than 98% of 1 MW+ sites located;
  - band counts sensible (spot-check 20 random sites against the register by hand and log the results);
  - soft check vs the national total within 10%, or explained.

**M3 – Profiles, scoring, departments** (≈ 1 day)
- **Accept:**
  - PVGIS cached for all departments;
  - profiles peak around 13:00–14:00 local time in summer;
  - May p90 is above the May mean;
  - scores and clusters computed;
  - parity fixtures written;
  - all department pages build.

**M4 – Pages: Home, 1–5 MW, Pipeline, Departments** (≈ 1.5 days)
- **Accept:**
  - real data everywhere (no `_mock`);
  - re-ranking with sliders works;
  - filtered CSV download works;
  - map interactions work on touch;
  - "in scope by size" note present next to every count.

**M5 – Flexibility and Routes** (≈ 1 day)
- **Accept:**
  - formula parity tests pass;
  - assumptions panel complete;
  - brand selection is shared through the URL between `/routes` and `/flexibility`;
  - installer map and table built from counts only;
  - no € anywhere on the site (grep the build for `€` and `EUR`, excluding the Method page's limits text).

**M6 – Rule, Method, About, polish** (≈ 1 day)
- **Accept:**
  - only verified facts rendered;
  - validation shown;
  - every number has an ⓘ with source and as-of date;
  - Playwright smoke test passes;
  - two people unfamiliar with the project can, from Home within 2 minutes, explain what changed, how many 1–5 MW sites exist, and what blocks Axle from reaching them.

**M7 – Deploy (one time)** (≈ 0.5 day)
- **Accept:**
  - public URL, no login;
  - static output only (no functions, no env vars);
  - a grep of the build finds no keys and no external fetches other than `/data/`;
  - snapshot stamp correct;
  - `README.md` explains how to re-run.

**Total: about 6–7 working days.**

---

## 14. Definition of done
- [ ] One public link. A cold reader understands the rule, the 1–5 MW opportunity, the MW at stake and the reach gap within 2 minutes.
- [ ] The three add-ons, and nothing that duplicates Axle's public work: no price dashboards, no dispatch simulation, no €, no homeowner earnings.
- [ ] Every number traces to data or a verified, sourced fact, with an as-of date. Assumptions are labelled and adjustable.
- [ ] "In scope by size" and "approximate location" caveats appear wherever relevant. Open legal questions are listed.
- [ ] No personal data. Installer data shown only as counts.
- [ ] Design in the same family as axle.energy, with none of its brand assets, plus the disclaimer.
- [ ] Fully static and free: no keys, no paid services, no runtime APIs.
- [ ] Decisions and day-one checks documented. Tests and parity checks pass.
