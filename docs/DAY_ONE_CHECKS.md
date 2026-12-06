# Day-one checks (M1)

Checked 2026-12-05. Each item is **CONFIRMED**, **CHANGED** (change recorded in DECISIONS.md), or **UNRESOLVED** (with how the site handles it).
Raw files are cached in `data/raw/` with `.meta.json` sidecars (`url`, `retrieved_at`, `sha256`, `licence`).

## 1. National register (SPEC §4.1)

| Item | Status | Finding |
|---|---|---|
| Newest snapshot | CONFIRMED | "au 30/09/2026" is the newest on data.gouv.fr (searched by creation date; next older is 31/12/2025). ODRÉ catalogue title: "Registre national … (au 30/09/2026)", modified 2026-10-13, 143,712 records. |
| Download | CHANGED | The data.gouv.fr resource is ODRÉ's export URL `…/registre-national-installation-production-stockage-electricite-agrege/exports/csv`. Downloaded with `use_labels=true&delimiter=;` → 44.9 MB, 50 columns (D-012). |
| Glossary | CONFIRMED | `11_Glossaire GPC_Registre des installations vRTE.docx` (ODRÉ attachment), read in full. Column order = file order. |
| Column names | CONFIRMED | Mapped in `pipeline/seuil/config.py`: `nomInstallation`, `codeEICResourceObject`, `codeIRIS`, `codeINSEECommune`, `commune`, `codeDepartement`, `departement`, `codeRegion`, `region`, `dateMiseEnService` (dd/mm/yyyy; also `dateMiseEnservice (format date)` ISO), `tensionRaccordement`, `filiere`, `technologie`, `puisMaxInstallee`, `puisMaxRac`, `nbInstallations`, `regime`, `gestionnaire`, `dateDeraccordement`. |
| Capacity unit | CONFIRMED | `puisMaxInstallee` is **kW** ("Puissance active maximum installée, exprimée en kW"). |
| AC or DC | CHANGED / partly UNRESOLVED | Treated as **AC**. IEA PVPS France 2025: "Official statistics report the AC power of photovoltaic fields, despite eligibility … being indicated in peak DC power thresholds." For solar sites ≥ 1 MW, `puisMaxInstallee / puisMaxRac` has median 1.000 (5th–95th pct 0.998–1.143), i.e. installed capacity is usually the connection (AC) capacity. The rule is written in MWc (DC). Site handling: thresholds applied to the register figure as published; a sensitivity count of sites that might cross a threshold at DC/AC 1.2 is shown on the Method page (D-013). |
| Status field | CONFIRMED | The file holds only "versions en exploitation actives" at the snapshot date (glossary). `regime`: En service 110,240 · En retrait provisoire 6 · empty 33,466 (all aggregate rows). `dateDeraccordement` set on 25 rows. In service = regime ≠ "En retrait provisoire" and no disconnection date (D-014). |
| Contract-type field | CONFIRMED absent | No OA/CR or contract field in the 50 columns or glossary. Every count is "in scope by size". |
| Under-36 kW aggregation | CONFIRMED | 33,466 rows named "Agrégation des installations de moins de 36KW", with `nbInstallations` (sum 1,196,306 across all filières). Aggregated in batches of ≥ 10 at IRIS → INSEE → EPCI → department → region → national level; 47 aggregate rows have no department and 13 have no region (logged, not assignable to a department). No EIC code on aggregate rows. Individual solar rows all have `puisMaxInstallee` ≥ 36.04 kW. |
| "Confidentiel" names | CONFIRMED | 47,516 rows named "Confidentiel" (anonymised family-name matches). Kept as is. |
| EIC uniqueness | CONFIRMED | Individual rows: 0 empty, 0 duplicate EIC codes. |
| Filière / technology | CONFIRMED | Solar: `filiere = Solaire` (Photovoltaïque 134,680; empty 264; Thermodynamique 6; Autre 2). Wind: `filiere = Eolien` (Terrestre 2,437; En mer posé 10; En mer flottant 9; empty 6; Autre 1). `solar` = Solaire except Thermodynamique; `wind_onshore` = Eolien except offshore (D-015). |
| Geography | CONFIRMED | `codeRegion` 01–06 = overseas, 94 = Corsica (`codeDepartement` 2A/2B). Mainland = everything else with a region code. |
| Licence | CONFIRMED | Licence Ouverte v2.0 (Etalab) per the ODRÉ catalogue and data.gouv.fr (`lov2`). Publisher: RTE, Enedis, EDF SEI, ELD. |

## 2. Commune centres (SPEC §4.2)

| Item | Status | Finding |
|---|---|---|
| Endpoint/params | CONFIRMED | `https://geo.api.gouv.fr/communes?fields=code,nom,centre,codeDepartement,codeRegion&format=json&geometry=centre` → 34,969 communes, `centre` as GeoJSON Point [lon, lat]. |
| Arrondissements | CHANGED | Paris/Lyon/Marseille municipal arrondissements are not in the default list; fetched with `type=arrondissement-municipal`. |
| Merged communes | CONFIRMED | Fallbacks fetched: `geo.api.gouv.fr/communes_associees_deleguees` (centres of former communes) and INSEE COG commune events `v_mvt_commune_2026.csv`. Unmatched counts are logged in M2. |
| Licence | CONFIRMED | Licence Ouverte (Etalab / IGN / INSEE). |

## 3. Department boundaries (SPEC §4.3)

| Item | Status | Finding |
|---|---|---|
| URL | CONFIRMED | `gregoiredavid/france-geojson` `departements-version-simplifiee.geojson`: 96 features (metropolitan incl. 2A/2B), properties `code`, `nom`; 569 KB → needs simplifying below 300 KB (M2/M3). |
| Licence | CONFIRMED | Repo README: "Voir conditions d'utilisation d'Admin Express (Licence ouverte)". Sources: IGN Admin Express COG 2018 (tracés), INSEE COG 2018 (codes). Credited in footer and Method. |

## 4. PVGIS (SPEC §4.4)

| Item | Status | Finding |
|---|---|---|
| Endpoint | CONFIRMED | `https://re.jrc.ec.europa.eu/api/v5_3/seriescalc` returns 200 with `pvcalculation=1&peakpower=1&loss=14&angle=30&aspect=0&startyear=2019&endyear=2023&raddatabase=PVGIS-SARAH3&outputformat=json`. |
| Choice: angle/aspect | CONFIRMED | Fixed `angle=30`, `aspect=0` (south), not `optimalangles=1`: one consistent geometry across departments (D-016). |
| Output | CONFIRMED | 43,824 hourly rows (2019–2023), `time` like `20190101:1210` in **UTC**, `P` in W for 1 kWp → kW/kWp = P / 1000. Meteo: PVGIS-SARAH3 + ERA5. ~4 MB per call; cached gzipped. |
| Licence/attribution | CONFIRMED | "PVGIS © European Union, 2001–2026" (JRC reuse notice); credited as "PVGIS © European Union, 2001–2026, JRC". |

## 5. ADEME RGE list (SPEC §4.5)

| Item | Status | Finding |
|---|---|---|
| Download | CHANGED | data.ademe.fr `liste-des-entreprises-rge-2` is a data-fair *virtual* dataset: `/full` and `/raw` return 404. The CSV export is `/lines?format=csv` (≤ 10,000 rows per request). Filtered server-side to the PV domain (6,091 rows = the server's total for that filter, checked) in one request (D-017). |
| PV domain label | CONFIRMED | `domaine = "Panneaux solaires photovoltaïques"` (6,091 rows, 5,663 unique SIRETs). Excluded: "Etude solaire photovoltaïque" (design studies, 1,071 rows) and "Chauffage et/ou eau chaude solaire" (solar thermal). |
| Fields | CONFIRMED | `siret`, `code_postal`, `domaine`, `particulier`, `lien_date_debut`, `lien_date_fin` selected. Names, addresses, phones, e-mails are **never downloaded**. 17 rows have `lien_date_fin` before the retrieval date and are excluded. |
| Licence | CONFIRMED | Licence Ouverte / Open Licence (data-fair metadata); data.gouv.fr `lov2`. Daily update (data updated 2026-12-05). |

## 6. The rule's open questions (SPEC §4.6 rule.yaml)

| Question | Status | Answer (source) |
|---|---|---|
| MW or MWc? | CHANGED | MWc for PV ("1 mégawatt-crête"), MW for others — Légifrance arrêté 20 Jul 2026 art. 1. Register reports AC → handled by D-013. |
| Exactly 5 MW: December or March? | partly RESOLVED | December = "supérieure à 5 mégawatts crête" (strict) → exactly 5 MW is in the March group ("comprise entre 1 et 5"). Inclusivity of "comprise entre" not defined; treated as inclusive. `rule.yaml`: focus = 1000 ≤ P ≤ 5000 kW. |
| Exactly 10 MW | RESOLVED | Only the words "10 mégawatts-crête" were replaced and the consolidated text reads "supérieure ou égale à 1 mégawatt-crête" → the old threshold was "≥ 10". `large` = P ≥ 10,000 kW. |
| All OA contract generations? | UNRESOLVED | Scope is by reference to purchase contracts under L. 311-12 1° and L. 314-1 (and the 2000 law); no contract-date cut-off stated. Site: "Still to confirm" box on /rule. |
| CR contracts? | UNRESOLVED | Not stated in the arrêté. Site: "Still to confirm" box. |
| Who sends stop orders? | CONFIRMED (with nuance) | "l'acheteur obligé" (art. 2 III). EDF OA named only by pv magazine. |
| Compensation | CONFIRMED | Curtailed injection unpaid under the contract; monthly compensation `Pcomp` (art. 2 V). pv magazine: arrangements unchanged by the July order. |
| Remote shutdown | CHANGED | Not in the arrêté text; pv magazine reports EDF OA preparing operators for remote shutdowns. Copy attributes it to pv magazine. |
| Offshore wind | CHANGED | Also covered (stop or limit) — pv magazine omits it. Out of this site's scope (SPEC §2). |
| Dates | CONFIRMED | >5 MW: 1 Dec 2026. 1–5 MW: 1 Mar 2027. First arrêté 22 Dec 2025 (JORF 24 Dec 2025); amending arrêté signed 20 Jul 2026, JORF 24 Jul 2026 (NOR ECOR2616029A). |

## 7. Axle partner status in France (SPEC §4.6 axle_partners.yaml)

| Brand | Status | Evidence |
|---|---|---|
| SolarEdge | fr_partner — CONFIRMED | Axle blog 18 Aug 2026: "SolarEdge is now launching with Axle as its first flexibility partner in France" (C&I solar curtailment first, residential batteries to follow). |
| SolaX | fr_partner — CONFIRMED | Axle blog 17 Jul 2026: "The partnership launched in the UK and France…"; 25 Feb 2026: "will begin in the UK and France". |
| Deye, Sigenergy, GivEnergy | partner_elsewhere — CONFIRMED | Homepage logo wall only (no France statement). |
| Fox ESS, Solis, AlphaESS, LuxPower | partner_elsewhere — CONFIRMED | UK-only blog posts (6 Jan, 4 Mar, 14 Oct, 20 Nov 2026). |
| Enphase, APsystems, Hoymiles, Huawei, SMA, Fronius, Sofar, Bourgeois Global | not_partner — CONFIRMED | Not mentioned on any Axle page read. |
| French page mentions | CHANGED | No mention of the 1 MW rule, negative prices or 1–5 MW sites; **EDF OA is mentioned once** (FR SolaX post, English text). `axle_fr_no_rule` reworded. "Pour les installateurs" → `href="#"` (placeholder) — confirmed. |

## 8. Facts (SPEC §4.6 facts.yaml)

| id | Status | Note |
|---|---|---|
| threshold_change | CONFIRMED | Légifrance + pv magazine. |
| edf_remote_stop | CONFIRMED | pv magazine 10 Aug 2026 (attributed). |
| curtailed_2025 | CONFIRMED | pv magazine 2 Mar 2026 reporting RTE. |
| cre_pv_forgone_2025 | CONFIRMED | CRE note 5 Mar 2026 (PDF text extracted locally). |
| neg_hours_2025 | CONFIRMED | 509 Montel (pv magazine), 513 Modo. |
| fr_pv_2025 | CONFIRMED | IEA PVPS France 2025: 7.4 GW DC (6.1 GW AC). |
| residential_2025 | CHANGED | Spec URL `pv-magazine.com/?p=331040` → 404. Same figures in pv magazine 26 Jan 2026 and Hello Watt; URL replaced. |
| axle_curtailment_product | CHANGED | Reworded to the page's own description ("pauses the surplus export from the inverter"; owner links inverter in the partner's app). |
| axle_fr_no_rule | CHANGED | See §7. |
| enphase_vpp | CHANGED | investor.enphase.com → 403; verified on the GlobeNewswire copy (16 Mar 2026). |
| fnccr_estimate | UNRESOLVED | Secondary source only; `verified: false`, not shown. |

## 9. Inverter brand shares (SPEC §4.6 inverter_brands.yaml)

| Item | Status | Finding |
|---|---|---|
| Hello Watt top 2025 | CONFIRMED | Enphase 37, APsystems 18, Hoymiles 14, Huawei 7, SolarEdge 6, SMA 4, Bourgeois Global 3, Fronius 2, Deye 2, Sofar 1 (%) — sums to 94%; Other = 6% remainder. Sample stated variously as 70,582 installations / >70,000 users. |
| Hello Watt alt page | CONFIRMED | Enphase 35, APsystems 17.5, Hoymiles 14.2 (updated 23 Oct 2025) → ranges. |
| Xpair | UNRESOLVED | HTTP 403. Not used; ranges come from the two Hello Watt pages only (Huawei's 6.4–7% range dropped). |
| Types | CHANGED | Only types the sources state: Enphase/APsystems micro; Hoymiles micro + string; Huawei, SolarEdge, SMA, Fronius, Sofar central. Bourgeois Global, Deye: not stated → "—". |

## 10. National check (SPEC §4.6 national_checks.yaml)

| Item | Status | Finding |
|---|---|---|
| Source | CONFIRMED | SDES "Tableau de bord solaire photovoltaïque — T3 2026" (published 26 Nov 2026): 35.4 GW at 30 Sep 2026. Department xlsx: Total métropole 34,690.4 MW (incl. Corse 292.9 MW), DOM 677.1 MW, France 35,367.5 MW (provisional). |
| Comparison | CONFIRMED | Mainland excl. Corsica: SDES 34,397.5 MW vs register 34,932.9 MW (all mainland solar rows incl. aggregates) → +1.6%, within 10%. Final figure computed in M2 validation. |
| Wind | CONFIRMED | SDES éolien T3 2026: 24.6 GW onshore (scope not stated). |
