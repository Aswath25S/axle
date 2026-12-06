# Fact check of `data/seed/` (independent re-check)

Checked 2026-12-06. The audit itself was read-only. **The fixes were applied afterwards: see "Applied" at the end and DECISIONS D-040.**

Every row marked `verified_by: claude-automated` was opened again against its source, or against another primary copy where the cited page was blocked. Each row was tested as a claim, without relying on the earlier pass. Quotes are verbatim. French quotes have an English translation in brackets.

## Scope note: 42 markers, 40 checkable rows

`grep -c claude-automated` returns 42 matches, but two of them are header comments (`rule.yaml` line 2 and the `facts.yaml` header). The single match in `axle_partners.yaml` is also a header comment, and it covers all 17 partner entries in that file. So the checked rows are:

- `rule.yaml`: 11 fields
- `facts.yaml`: 14 facts
- `inverter_brands.yaml`: 11 brands
- `national_checks.yaml`: 3 checks
- `axle_partners.yaml`: the whole file, as 1 row, with each entry checked inside it

That is **40 rows**. Separate sections cover `fnccr_estimate` and the `rule.yaml` timeline and open questions.

## Summary

| Verdict | Count |
|---|---|
| CONFIRMED | 31 |
| WORDING | 7 |
| WRONG | 2 |
| UNSUPPORTED | 0 |
| UNREACHABLE | 0 |
| **Total** | **40** |

Outside those 40 rows:

- **`fnccr_estimate`:** a primary FNCCR page exists, and its figures match the YAML. The row can be verified against the FNCCR page, with a wording tweak.
- **Timeline:** one entry is **WRONG** (the "First arrêté (10 MW threshold)" label), and two dated steps are missing.
- **Open questions:** one answer has wrong reasoning (`q_exactly_10mw`). Two answers can be made stronger with primary sources (`q_cr_contracts`, `q_contract_generations`).

The most serious finding: **`stop_signal` has the α values the wrong way round.** In the arrêté, α = 1 means a full stop and α = 0 means no stop. The Rule page shows this text as it stands.

## Primary sources used

| Short name | URL | How read |
|---|---|---|
| Arrêté 20 Jul 2026 (JORF) | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054471154 | WebFetch (curl gets 403) |
| Arrêté 22 Dec 2025, consolidated (in force 6 Dec 2026) | https://www.legifrance.gouv.fr/loda/id/JORFTEXT000053158242 | WebFetch |
| Arrêté 22 Dec 2025, original JORF | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053158242 | WebFetch |
| CRE délibération 2026-61 (12 Mar 2026) | https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260312_2026-61_Avis_arrete_prix_negatifs.pdf | PDF, full text |
| CRE délibération 2026-135 (2 Jul 2026) | https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260702_2026-135_Avis_arrete_Smart_OA.pdf | PDF, full text |
| CRE délibération 2025-261 (27 Nov 2025) | https://www.cre.fr/fileadmin/Documents/Deliberations/2025/251127_2025-261_Avis_application_II_IV_C_article_175.pdf | PDF, full text |
| CRE note PV + stockage (5 Mar 2026) | https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/2026/260305_Note_PV_Stockage.pdf | PDF, full text |
| RTE Bilan électrique 2025, principaux résultats | https://assets.rte-france.com/prod/public/2026-02/Bilan-electrique-2025-principaux-resultats.pdf | PDF, full text |
| IEA PVPS National Survey Report France 2025 | https://iea-pvps.org/wp-content/uploads/2026/08/National-Survey-Report-of-PV-Power-Applications-in-France-2025.pdf | PDF, full text |
| SDES T3 2026 xlsx | cached `data/raw/sdes/sdes_pv_dep_reg_2026T3.xlsx`, plus the live pages | openpyxl, WebFetch |
| FNCCR news item on the 20 Jul 2026 arrêté | https://www.fnccr.asso.fr/actualites/arrete-du-20-juillet-2026-modifiant-larrete-du-22-decembre-2025-relatif-a-la-reduction-du-seuil-de-coupure-en-cas-de-prix-negatifs-pour-les-installations-de-production-enr-en-oa-a-1-mw-1mwc/ | WebFetch |
| Axle pages: /, /fr, /product/solar-curtailment, /fr/product/solar-curtailment, all 31 posts on /blog and /fr/blog, site CSS | axle.energy | curl, raw HTML |
| Hello Watt (2 pages) | see `inverter_brands.yaml` | curl, raw HTML |

---

## Results table

### rule.yaml

| id | Claim (short) | Verdict | Evidence (verbatim → translation) | URL | Proposed fix |
|---|---|---|---|---|---|
| arrete_title | Title, NOR ECOR2616029A, JORF n°0171 of 24 Jul 2026, texte n°22 | CONFIRMED | Title as in YAML; « NOR : ECOR2616029A »; « JORF n°0171 du 24 juillet 2026 »; « Texte n°22 » | JORFTEXT000054471154 | none |
| threshold_new | 1 MW (1 MWc PV; 1 MW others), down from 10 MW | CONFIRMED | Art. 1: « Au I de l'article 2 de l'arrêté du 22 décembre 2025 susvisé, les mots : « 10 mégawatts-crête » sont remplacés par les mots : « 1 mégawatt-crête » et les mots : « 10 mégawatts » sont remplacés par les mots : « 1 mégawatt » » → [in I of art. 2 … "10 MWp" is replaced by "1 MWp" and "10 MW" by "1 MW"] | JORFTEXT000054471154 | none. The 1 MW figure applies from 1 Mar 2027 (see the date rows). |
| threshold_old | 10 MW (10 MWc for PV) | WORDING | True just before the July 2026 order (see the art. 1 quote above). But the first arrêté set **12 MWc** for PV. Original art. 2 I: « est supérieure ou égale à 12 mégawatts-crête pour les installations dont la puissance installée est définie en mégawatts-crête, et 10 mégawatts pour les autres » → [≥ 12 MWp for capacity defined in MWp, and 10 MW for others]. CRE 2026-61: « supérieure à 10 MWc (au lieu de 12 MWc à ce jour) » → [above 10 MWp (instead of 12 MWp at present)]. CRE 2026-135: « L'arrêté du 19 mars 2026 permet d'étendre … entre 10 MWc et 12 MWc » → [the 19 Mar 2026 arrêté extends … to 10–12 MWp]. | jorf/id/JORFTEXT000053158242; CRE 2026-61; CRE 2026-135 | `value: "10 MW (10 MWc for solar PV since the arrêté of 19 March 2026; the December 2025 arrêté had set 12 MWc for PV)"` |
| date_over_5mw | 2026-12-01 for > 5 MW | CONFIRMED | Art. 2: « Le présent arrêté entre en vigueur le 1er décembre 2026 pour les installations dont la puissance installée est supérieure à 5 mégawatts crête … et supérieure à 5 mégawatts pour les autres » → [enters into force on 1 Dec 2026 for installations above 5 MWp … and above 5 MW for others] | JORFTEXT000054471154 | none |
| date_1_to_5mw | 2027-03-01 for 1–5 MW | CONFIRMED | Art. 2: « le 1er mars 2027 pour les installations dont la puissance installée est comprise entre 1 et 5 mégawatts crête … et compris entre 1 et 5 mégawatts pour les autres » → [1 Mar 2027 for installations between 1 and 5 MWp … and between 1 and 5 MW for others] | JORFTEXT000054471154 | none |
| technologies | PV (ground, building, barn/hangar, car-park canopy) and onshore wind **must stop**; offshore can be stopped or limited | WORDING | Art. 2 I: « 1° L'arrêt de la production des installations s'applique aux installations utilisant l'énergie solaire photovoltaïque, implantées au sol ou sur bâtiment, hangar ou ombrière ainsi qu'aux installations utilisant l'énergie mécanique du vent implantées à terre ; 2° L'arrêt ou la limitation de la production … implantées en mer. » → [1° stopping production applies to PV installations on the ground or on a building, shed or canopy, and to onshore wind; 2° stopping or limiting applies to offshore wind]. The arrêté says what **can be requested**: « l'acheteur obligé peut demander l'arrêt » → [the obligated purchaser may request a stop]. It sets no standing duty to stop. « Ombrière » means any shade canopy, not only car-park canopies. | loda/id/JORFTEXT000053158242 | `value: "Solar PV (ground-mounted, on buildings, sheds/hangars or shade canopies) and onshore wind can be ordered to stop fully; offshore wind can be ordered to stop or to limit output"` |
| stop_orders_by | The obligated purchaser asks for the stop; the arrêté does not name EDF OA | CONFIRMED | Art. 2 III: « l'acheteur obligé peut demander l'arrêt ou la limitation aux installations de production ». EDF is not named anywhere in the text. | loda/id/JORFTEXT000053158242 | Optional: "asks" → "can ask". |
| stop_signal | Binary order: **full stop (α = 0) or no stop (α = 1)**; until 31 Dec 2027, ≥ 30 min before the network access deadline; from 2028, ≥ 2 h before | **WRONG** | Art. 2 III: « un indicateur α qui est égal soit à 0, correspondant à un fonctionnement de l'installation de production sans consigne d'arrêt, soit à 1, correspondant à une consigne d'arrêt total de l'installation » → [α equals either 0, meaning operation with no stop order, or 1, meaning a full-stop order]. So **α = 1 is the stop**. The same mapping is in the original JORF text and in CRE 2025-261: « compris entre 0 (pas de demande d'arrêt …) et 1 (demande d'arrêt complet) ». Timing: « Jusqu'au 31 décembre 2027 … au plus tard trente minutes avant l'heure limite d'accès au réseau » for « la veille de la date de livraison » → [no later than 30 min before the network-access deadline on the day before delivery]. « A partir du 1er janvier 2028 … au plus tard deux heures avant le début de l'unité de temps concernée ». The YAML leaves out "the day before delivery". | loda/id/JORFTEXT000053158242; CRE 2025-261 | `value: "For solar PV and onshore wind the order is binary: a full stop (α = 1) or no stop (α = 0). Until 31 Dec 2027 the purchaser sends orders no later than 30 minutes before the network-access deadline on the day before delivery; from 1 Jan 2028, no later than two hours before the start of the period concerned."` Also fix the quote's ellipsis so it doesn't hide the mapping. |
| compensation | Output injected during a stop is unpaid; monthly compensation (Pcomp); July order doesn't change this | CONFIRMED | Art. 2 V: « Lors d'un épisode d'arrêt ou de limitation tel que défini dans le II du présent article, le volume injecté n'est pas rémunéré au titre du contrat d'achat »; « La compensation … est versée mensuellement »; « Pcomp est la compensation mensuelle allouée aux producteurs ». pv magazine (secondary): "The order does not change the compensation arrangements established under the previous regulation." The July arrêté's art. 1 only replaces the threshold words. | loda/id/JORFTEXT000053158242; pv magazine 10 Aug 2026 | none |
| first_order | Arrêté of 22 Dec 2025, JORF 24 Dec 2025, applying art. 175 of loi 2025-127 | CONFIRMED | « JORF n°0301 du 24 décembre 2025 », NOR ECOR2523255A, title as quoted | loda/id/JORFTEXT000053158242 | Optional: add "(initial thresholds 12 MWc PV / 10 MW wind)". |
| edf_preparing | EDF OA preparing operators: new management tools, technical sessions | CONFIRMED (secondary) | pv magazine: "EDF preparing affected operators for remote shutdowns while maintaining existing compensation arrangements."; "EDF Obligation d'Achat has already begun preparing for the expanded scope through new management tools and technical sessions for producers" | https://www.pv-magazine.com/2026/08/10/france-expands-renewable-curtailment-mechanism-amid-negative-prices-lowers-threshold-to-1-mw/ | none. The existing note (the arrêté doesn't say "remote") is correct: there is no « à distance » or « pilotable » in either arrêté. |

### facts.yaml

| id | Claim (short) | Verdict | Evidence (verbatim → translation) | URL | Proposed fix |
|---|---|---|---|---|---|
| threshold_change | 10 MW → 1 MW; > 5 MW from 1 Dec 2026, 1–5 MW from 1 Mar 2027 | CONFIRMED | See `date_over_5mw` and `date_1_to_5mw` above. | JORFTEXT000054471154 | none |
| edf_remote_stop | EDF OA preparing operators for remote shutdowns; compensation unchanged | CONFIRMED (secondary) | See `edf_preparing`. | pv magazine 10 Aug 2026 | none. Keep the pv magazine attribution visible. |
| curtailed_2025 | RTE: curtailment during negative prices nearly doubled in 2025, to almost 3 TWh | WORDING | The cited secondary source says it: pv magazine: "renewable energy curtailed during negative-price periods nearly doubled compared with 2024, reaching almost 3 TWh." **The RTE primary** says something slightly different: « Le volume de modulation des parcs solaires et éoliens en 2025 lors d'épisodes de prix spot négatifs a doublé par rapport à l'année précédente, atteignant environ 3 TWh dont 1,3 TWh de production éolienne terrestre et 1,6 TWh de production solaire. » → [solar and wind modulation during negative spot-price episodes in 2025 doubled versus the previous year, reaching about 3 TWh, of which 1.3 TWh onshore wind and 1.6 TWh solar]. So RTE says "doubled", not "nearly doubled", and it covers solar and wind rather than all renewables. | RTE Bilan électrique 2025, principaux résultats (p. 8) | `text: "RTE: solar and wind output reduced during negative spot-price periods doubled in 2025 compared with 2024, to about 3 TWh (1.6 TWh solar, 1.3 TWh onshore wind)."` Set `source_url` to the RTE PDF and keep pv magazine as `extra_sources`. |
| cre_pv_forgone_2025 | CRE citing RTE: about 1.6 TWh of solar forgone in 2025, around 20% of the output of CR plants | CONFIRMED | « les épisodes de prix négatifs ont conduit, selon RTE, à renoncer à 1,6 TWh de production solaire, soit environ 20 % du productible total des centrales PV sous complément de rémunération (CR) » → [negative-price episodes led, per RTE, to forgoing 1.6 TWh of solar output, about 20% of the total potential output of PV plants under CR] | CRE note 5 Mar 2026, p. 1 | none ("about 1.6" is slightly more cautious than the source, which is fine) |
| neg_hours_2025 | Over 500 negative hours in 2025: 509 (Montel, day-ahead) and 513 (Modo) | CONFIRMED | pv magazine: "with Germany recording 539, France 509 and the Netherlands 584" (in a sentence about "negative day ahead prices"). Modo: « En 2025, la France a enregistré 513 heures de prix négatifs ». The RTE primary also gives 513: « d'heures à prix négatif (513 en 2025 contre 352 en 2024) » | pv magazine 3 Feb 2026; Modo 30 Mar 2026; RTE Bilan 2025 | Optional: cite RTE (primary) for 513 instead of Modo. |
| fr_pv_2025 | ~6.1 GW AC (7.4 GW DC) connected in 2025, a record | CONFIRMED | "France's photovoltaic market reached a new record in 2025. Around 7.4 GW DC (6.1 GW AC) of new capacity were connected during the year" | IEA PVPS NSR France 2025, §1 | none |
| official_stats_ac | Official stats report AC; support thresholds are in peak DC | CONFIRMED | "Official statistics report the AC power of photovoltaic fields, despite eligibility for Feed-in Tariffs and Tender support mechanisms being indicated in peak DC power thresholds." | IEA PVPS NSR France 2025 | none |
| residential_2025 | Residential (< 36 kW) "totalled 929 MW in 2025", down from 1,080 MW | WORDING (secondary) | pv magazine: "The residential segment comprising all installations under 36 kW also faces uncertainty. After a slight decline in 2025, the segment totaled 929 MW, down from 1,080 MW in 2024." The article is about annual deployment (headline "France deploys 5.9 GW of PV in 2025") and attributes the data to "French grid operators Enedis and RTE". "Totalled 929 MW" on its own reads like the installed base, which is about 6 GW on this site's own Homes band. | https://www.pv-magazine.com/2026/01/26/france-deploys-5-9-gw-of-pv-in-2025/ | `text: "New residential installations (under 36 kW) added 929 MW in 2025, down from 1,080 MW in 2024 (pv magazine, citing Enedis and RTE)."` |
| axle_curtailment_product | Axle pauses surplus export from the inverter; owners link their inverter in a partner's app and join Axle's VPP | CONFIRMED | "Axle pauses the surplus export from the inverter."; "The owner links their inverter in your app and joins the Axle Virtual Power Plant" (the page addresses partners: "Monetise your inverter base in flexibility markets") | https://www.axle.energy/product/solar-curtailment | none |
| axle_fr_no_rule | Axle FR page **and blog** don't mention the 1 MW rule, **negative prices** or 1–5 MW sites; EDF OA appears once | **WRONG** (one clause) | The Axle blog does mention negative prices. /blog/net-zero (also listed on /fr/blog): "drives electricity prices negative. This is increasingly common: prices in the UK were negative for over 60 hours in April 2024". The rest holds. No Axle page I read mentions the French 1 MW rule, « arrêté », « obligation d'achat », « prix négatifs » or 1–5 MW sites (raw HTML of /fr, /fr/product/solar-curtailment and all 31 posts in both languages). "EDF OA" appears only in /blog/solax-vpp-as-a-service: "existing EDF OA export revenues are unaffected". "EDF" alone also appears, about nuclear, in /blog/a-summer-peak-in-a-winter-peaking-grid. | https://www.axle.energy/blog/net-zero ; https://www.axle.energy/fr/blog/solax-vpp-as-a-service | `text: "As of 6 December 2026, Axle's French page and blog don't mention France's 1 MW rule, French negative prices or 1–5 MW sites. EDF OA appears once, in a note that SolaX owners' EDF OA export revenues are unaffected."` Re-check on the day of publishing. |
| axle_installers_placeholder | The "Pour les installateurs" link on /fr points to "#", a placeholder | WORDING (risky) | The raw HTML is `<div class="ncb-card-02__action-col temp-hide"><a href="#" …>Pour les installateurs</a>`, and Axle's own stylesheet has `.ncb-card-02__action-col.temp-hide { display: none; }`. So the link **is hidden from visitors**. It isn't a visible broken link. | https://www.axle.energy/fr ; axle-energy.shared.f77958035.css | Preferred: **drop this fact**. If kept: `text: "Axle's French page has a hidden 'Pour les installateurs' link (not shown to visitors, target '#'); there is no installer page yet (6 Dec 2026)."` |
| axle_solaredge_fr_ci | SolarEdge launched with Axle as its first flexibility partner in France; C&I first, residential batteries to follow (18 Aug 2026) | CONFIRMED | "SolarEdge is now launching with Axle as its first flexibility partner in France, starting with C&I curtailment and with residential batteries to follow."; "the first focus is commercial and industrial (C&I) solar curtailment"; dated "August 18, 2026" | https://www.axle.energy/blog/solaredge-from-a-uk-trial-to-flexibility-across-markets-and-borders | Optional: "launched" → "announced it is launching", which matches the source's tense. |
| axle_solax_fr | SolaX partnership launched in the UK and France (17 Jul 2026) | CONFIRMED | "The partnership launched in the UK and France, with more European markets to follow."; dated "July 17, 2026" | https://www.axle.energy/blog/solax-vpp-as-a-service | none |
| enphase_vpp | Enphase: supplier of microinverter-based solar and battery systems and VPP solutions; Ensol partnership (16 Mar 2026), Ensol aggregates batteries into a VPP | CONFIRMED (via wire copy) | "FREMONT, Calif., March 16, 2026 (GLOBE NEWSWIRE)"; "is the world's leading supplier of microinverter-based solar and battery systems, EV chargers, home energy management systems, and virtual power plant (VPP) solutions"; "Ensol also aggregates enrolled batteries into a virtual power plant (VPP)"; "Ensol's battery subscription program for French homeowners" | investor.enphase.com and enphaseenergy.gcs-web.com both return 403; read on the StockTitan copy of the GlobeNewswire release | none |

### inverter_brands.yaml

The source is Hello Watt, "top onduleur 2025" (modified « 6 février 2026 à 10h07 »): « Classement des marques d'onduleurs en France en 2025 (70 582 installations) ». The second source is Hello Watt, "marques-onduleurs-france" (« Mis à jour le 23 octobre 2025 »).

| id | Claim | Verdict | Evidence | Proposed fix |
|---|---|---|---|---|
| enphase | 37%, range 35–37%, micro | CONFIRMED | « Enphase 37 % »; page 2: « Enphase : 35 % »; micro: « les micro-onduleurs … Deux fabricants (Enphase et APsystems) représentent à eux seuls 55 % des installations » | none |
| apsystems | 18%, range 17.5–18%, micro | CONFIRMED | « APsystems 18 % »; page 2: « APsystems : 17,5 % »; « Spécialisée dans les micro-onduleurs multi-modules » | none |
| hoymiles | 14%, range 14–14.2%, micro + string | CONFIRMED | « Hoymiles 14 % »; page 2: « Hoymiles : 14,2 % »; « conçoit à la fois des micro-onduleurs et des onduleurs de chaîne » (page 2 also says « … et des onduleurs centralisés » in another place) | none |
| huawei | 7%, central | CONFIRMED | « Huawei 7 % »; « Environ 20 % des installations sont, quant à elles, équipées d'un onduleur central (Huawei, SolarEdge, SMA, Fronius et Sofar) » | see the note under "Risky to publish" on the word "central" |
| solaredge | 6%, central | CONFIRMED | « SolarEdge 6 % »; same "onduleur central" sentence | as above |
| sma | 4%, central | CONFIRMED | « SMA 4 % »; same sentence | as above |
| bourgeois_global | 3%, type null | CONFIRMED | « Bourgeois Global 3 % »; no type given | none |
| fronius | 2%, central | CONFIRMED | « Fronius 2 % »; same sentence | as above |
| deye | 2%, type null | CONFIRMED | « Deye 2 % »; no type given | none |
| sofar | 1%, central | CONFIRMED | « Sofar 1 % »; same sentence | as above |
| other | Remainder (6%), "Other (incl. SolaX)" | WORDING | The 6% is computed (100 − 94). Hello Watt lists no "autres" bucket and never mentions SolaX. That SolaX sits inside the remainder is our inference, not something the source says. | `name: "Other brands (not listed by Hello Watt; would include SolaX)"`. Add a note that the remainder is computed. |

The sample size is stated inconsistently on the Hello Watt page: « plus de 70 000 utilisateurs », « 70 500 utilisateurs », « plus de 55 000 utilisateurs » and « 70 582 installations ». "About 70,000" in `sample_note` is fair.

### national_checks.yaml

| id | Claim | Verdict | Evidence | URL | Fix |
|---|---|---|---|---|---|
| solar_mainland_mw | 34,397.5 MW = Total métropole 34,690.4 − Corse 292.9, at 30 Sep 2026, provisional | CONFIRMED | xlsx sheet "solaire PV", 2026-09-30 column: Total métropole 34,690.435539; Corse 292.89796. The 13 mainland regions **including** Corse sum to 34,690.4, so subtracting Corse is right. Notes in the sheet: « p : provisoire »; « Le parc inclut également les installations raccordées au réseau d'Enedis sans convention d'injection. » Page: « une utilisation accrue du registre national des installations de production et de stockage » (methodology revised from the T2 2026 publication). | SDES T3 2026 page and xlsx | none |
| solar_france_mw | 35,367.5 MW France total | CONFIRMED | xlsx Total France 35,367.490439. Page: « Au 30 septembre 2026, la puissance du parc solaire photovoltaïque atteint 35,4 GW. » | same | none |
| wind_onshore_mw | 24,600 MW onshore, scope not stated | CONFIRMED | « le parc éolien français atteint une puissance de 26,9 GW » … « dont 24,6 GW d'éolien terrestre »; the page gives no geographic scope; « Publié le 26/11/2026 » | https://www.statistiques.developpement-durable.gouv.fr/tableau-de-bord-eolien-troisieme-trimestre-2026 | none |

### axle_partners.yaml (1 row, covering 17 entries)

**Verdict for the row: WORDING.** One quote is not verbatim. Every status checks out.

| entry | Check | Result |
|---|---|---|
| solaredge (fr_partner) | Quote and date 2026-08-18 | Verbatim; date matches |
| solax (fr_partner) | Quote and date 2026-07-17; 25 Feb 2026 post | Verbatim; dates match. The Feb post says "The partnership will begin in the UK and France". |
| deye, sigenergy, givenergy (partner_elsewhere) | Homepage logo wall "Trusted by leading energy brands" | All three logos are in the wall (`Deye.png`, `Sigenergy.png`, `GiveEnergy.png`). None of the three is named in text on any page read. |
| foxess (partner_elsewhere) | Quote "Axle Energy announces partnership with FoxESS UK" | **Not found verbatim.** The post says: "FoxESS, the UK's leading provider of residential energy storage solutions, has partnered with Axle Energy to bring cutting-edge energy market expertise to FoxESS users". UK-only is confirmed ("deep integration into UK energy markets"). Date January 6, 2026 matches. **Fix:** replace the quote with the sentence above. |
| solis | Quote and date 2026-03-04 | Verbatim; matches |
| alphaess | Quote and date 2026-10-14 | Verbatim; matches |
| luxpower | Quote and date 2026-11-20 | Verbatim; matches |
| enphase, apsystems, hoymiles, huawei, sma, bourgeois_global, fronius, sofar (not_partner) | Not mentioned on any Axle page read | Confirmed: 0 whole-word matches across /, /fr, both solar-curtailment pages and all 31 blog posts in both languages (6 Dec 2026). |
| other | Bucket note | Fine, but see the `inverter_brands.other` wording. |

---

## fnccr_estimate

**A primary source exists.** FNCCR's own news item on the 20 Jul 2026 arrêté, « Mis à jour le mardi 11 août 2026 », is public:

> « Cet arrêté inclura 1007 installations supplémentaires dans le dispositif, d'une puissance cumulée de 2,6 GWc pour le photovoltaïque et 2 GW pour l'éolien bénéficiant d'un contrat d'obligation d'achat. »
> → [This arrêté will bring 1,007 additional installations into the scheme, with a combined capacity of 2.6 GWp for PV and 2 GW for wind under a purchase-obligation contract.]

URL: https://www.fnccr.asso.fr/actualites/arrete-du-20-juillet-2026-modifiant-larrete-du-22-decembre-2025-relatif-a-la-reduction-du-seuil-de-coupure-en-cas-de-prix-negatifs-pour-les-installations-de-production-enr-en-oa-a-1-mw-1mwc/

- The numbers in the YAML match.
- FNCCR states them as fact, with no « environ » and no source, so "about" in the YAML is our hedge. FNCCR's own source is unknown.
- "Wind" in FNCCR is not split onshore/offshore. Offshore was unaffected by the July order, so read it as onshore.
- The CRE primary agrees on capacity, though not on installation count. CRE 2026-135: PV 2.4 → 4.8 GW and onshore wind 5.4 → 7.5 GW at the start of 2027, « représentant au total une puissance installée cumulée de 4,6 GW en 2027 » → [4.6 GW added in total in 2027]. That is EDF OA + ELD + approved-body scope, and close to FNCCR's 2.6 + 2.

**Proposal:** set `verified: true` with `source_url` = the FNCCR page, and `text: "According to FNCCR, the order brings 1,007 more installations into the scheme: 2.6 GWc of solar PV and 2 GW of wind under purchase-obligation contracts."` Optionally add the CRE cross-check: "CRE puts the added capacity at about 4.6 GW in 2027."

---

## rule.yaml timeline

| date | label | Verdict | Evidence / fix |
|---|---|---|---|
| 2025-12-22 | First arrêté (10 MW threshold) | **WRONG** | The original JORF text reads « supérieure ou égale à 12 mégawatts-crête … et 10 mégawatts pour les autres », and CRE 2026-61 confirms 12 MWc. **Fix:** `label: "First arrêté (12 MWc solar, 10 MW wind)"` |
| missing | (19 Mar 2026 amendment) | MISSING | CRE 2026-135: « L'arrêté du 19 mars 2026 permet d'étendre la possibilité … entre 10 MWc et 12 MWc » → [extends the option to PV of 10–12 MWp]. The July arrêté's visas also cite the 2025 arrêté « modifié par l'arrêté du 19 mars 2026 ». **Add:** `{date: "2026-03-19", label: "Solar threshold lowered from 12 MWc to 10 MWc", source_url: CRE 2026-135 PDF}`. Its exact JORF publication date was not found. |
| missing (optional) | (stop orders start for > 10 MW) | MISSING | CRE 2026-135: « le lancement du dispositif pour les installations de plus de 10 MW/MWc à partir du 15 avril 2026 » → [launch of the mechanism for installations over 10 MW/MWp from 15 Apr 2026]. This is CRE's description of the launch, not a legal date. |
| 2026-07-20 | Arrêté signed (published in the JO on 24 Jul 2026) | CONFIRMED | « Arrêté du 20 juillet 2026 … JORF n°0171 du 24 juillet 2026 » |
| 2026-12-01 | Over 5 MW covered | CONFIRMED | Art. 2 (quoted above) |
| 2027-03-01 | 1–5 MW covered | CONFIRMED | Art. 2 (quoted above) |

## rule.yaml open questions

| id | status | Assessment |
|---|---|---|
| q_mw_or_mwc | partly_resolved | **Answer supported, and the source can be stronger.** IEA PVPS names the register explicitly: "Capacity data published by the SDES and in the National register of electricity generation and storage facilities is given as the AC power of systems." It also gives "For systems > 1 MW, the conversion coefficient is 1.20". So a site of about 0.83 MW AC may be 1 MWc, and one of about 4.2 MW AC may be over 5 MWc. Add the IEA URL next to Légifrance. The arrêté defines capacity by reference to the contract (« telle que définie dans le cahier des charges … et dans les arrêtés mentionnés à l'article R. 314-12 »), which supports "contract MWc, not register AC". |
| q_exactly_5mw | partly_resolved | **The answer is fair.** One addition: the lower end is settled elsewhere. Consolidated art. 2 I reads « supérieure ou égale à 1 mégawatt-crête », so exactly 1 MWc is covered. Only the 5 MW end depends on reading « comprise entre ». |
| q_contract_generations | open | **The answer is accurate.** Art. 2 I references L. 311-12 1°, L. 314-1 and arts. 8 and 10 of loi 2000-108, with no date cut-off. Worth adding: CRE 2026-135 says that at present only EDF OA sends orders. « les installations sous OA dans le périmètre des ELD ou des organismes agréés, y compris d'une puissance installée de plus de 10 MW/MWc, ne sont pas sollicitées » → [OA installations in the scope of local distribution companies or approved bodies, even above 10 MW, are not being asked]. CRE will examine 2027 solicitation for those sites (0.9 GW). This matters for which 1–5 MW sites actually receive orders. |
| q_cr_contracts | open | **The answer understates what the text shows.** The arrêté's scope cites only the purchase-contract provisions: L. 311-12 **1°** and L. 314-1. L. 311-12 **2°** is the CR contract (« 2° Soit d'un contrat offrant un complément de rémunération à l'électricité produite », Légifrance; I could read only the 2015 version, not the current one). CRE 2026-61/135 describe the mechanism as applying to « cocontractants des contrats d'obligation d'achat (OA) ». The CRE note (5 Mar 2026) says CR contracts already carry « une incitation à limiter la production ». **Suggested answer:** "Not covered: the arrêté applies to purchase-obligation contracts (L. 311-12 1°, L. 314-1); CR contracts (L. 311-12 2°) are outside it and already carry a negative-price incentive (CRE)." Suggested status: `partly_resolved`, or `resolved` after a human reads the current L. 311-12. |
| q_exactly_10mw | resolved | **WORDING: the answer is right but the reasoning is wrong.** It says "the original read 'supérieure ou égale à 10'". The December 2025 original read « 12 mégawatts-crête » for PV; 10 MWc came from the 19 Mar 2026 amendment. **Fix:** `answer: "Yes. Just before the July 2026 order, art. 2 I read 'supérieure ou égale à 10 mégawatts-crête' for PV (since the arrêté of 19 March 2026; the December 2025 original said 12 MWc) and '10 mégawatts' for other technologies. Article 1 of the July order replaced exactly those words with '1 mégawatt-crête' and '1 mégawatt'."` |

---

## Risky to publish

1. **α inverted (`stop_signal`).** The Rule page states the opposite of the legal text. Fix this before deploy.
2. **"First arrêté (10 MW threshold)".** This is wrong for solar, which was 12 MWc until March 2026. The rule page's "Before: 10 MW and above" card is fine, because it is labelled "Until 30 Nov 2026" and 10 MWc applied from March 2026.
3. **Claims about Axle's own website.**
   - `axle_installers_placeholder` describes a link that Axle hides with CSS. Presenting it as a visible placeholder misrepresents a named company's site. Drop it.
   - `axle_fr_no_rule` is literally false on "negative prices".
   - Both are point-in-time claims about a third party's site. Re-check them on the day of publishing.
4. **"Covered since 1 Dec 2026" reads as "will be stopped".**
   - The arrêté only lets the obligated purchaser *request* stops (« peut demander »).
   - CRE backed EDF OA using it from 1 Dec 2026 only « si cette date permet une extension du dispositif dans de bonnes conditions opérationnelles » [if that date allows an orderly roll-out], with a progressive ramp-up.
   - ELD and approved-body contracts are not being solicited at all yet.
   - Suggested framing: "can be ordered to stop from …".
5. **Counts are by size, not by contract.** CR-contract and unsupported sites are counted but aren't covered. The site says so ("in scope by size"). Keep that caveat next to every count.
6. **AC vs DC.** With the IEA's 1.20 ratio for systems over 1 MW, many register sites of about 0.83–1 MW AC are likely ≥ 1 MWc, and sites of about 4.2–5 MW AC may fall in the December group. Band counts near the edges are uncertain, and the Method page should keep saying so.
7. **"Remote shutdowns".** This is pv magazine's word. The arrêté requires the producer to adjust its schedule (« Le producteur acquitte sa prise de connaissance de cette demande … et ajuste son programme de production en conséquence »). It does not require remote control. Keep the attribution.
8. **"central" inverter type.** Hello Watt's « onduleur central » means one box per installation, as opposed to micro-inverters. In English, "central inverter" usually means a utility-scale unit. "String" would be the clearer English label. This is a translation choice, not a source error.
9. **Site copy outside the seed files** (`rule.astro`): "solar sites of 1–5 MW that never had to respond to the grid will need a way to do it". Only OA-contract sites are in scope, CR sites already respond to negative prices, and the arrêté does not mandate a control device. Consider "OA-contract solar sites of 1–5 MW that were never asked to stop before will need to be able to".
10. **Secondary-only facts.** `edf_remote_stop`, `edf_preparing` and `residential_2025` rest on pv magazine alone. They are labelled as such, which is acceptable, but no primary was found for the EDF OA preparations.

---

## Applied (2026-12-06)

Every fix proposed above was applied to `data/seed/` and the site copy. The details are in DECISIONS D-040. The main checks were confirmed directly in the primary PDFs before applying:

- CRE 2026-61: « au lieu de 12 MWc à ce jour »
- CRE 2026-135: arrêté of 19 Mar 2026; launch on 15 Apr 2026; ELD and approved bodies « ne sont pas sollicitées »
- RTE Bilan 2025: « a doublé … environ 3 TWh »; « 513 en 2025 contre 352 »

After the fixes, the full test suite was rerun:

| Check | Result |
|---|---|
| pytest | 31/31 |
| vitest | 11/11 |
| Playwright | 34/34 |
| astro check | 0 errors |
| All validation checks | pass |

Still for a human:

- **`q_cr_contracts`:** read the current text of L. 311-12.
- **Publish-day re-check:** re-read the Axle-site claims.
