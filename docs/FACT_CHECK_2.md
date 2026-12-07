# Fact check 2 (6–7 Dec 2026): independent re-check, builder checks and fixes

This is the second fact-check pass, after `docs/FACT_CHECK.md`. Three independent agents re-read every source on 6 Dec 2026, without relying on the first pass:
- the rule (`rule.yaml`): fields, timeline, open questions and band boundaries, plus anything newer than 20 Jul 2026;
- the other seed files (`facts.yaml`, `inverter_brands.yaml`, `axle_partners.yaml`, `national_checks.yaml`), with Axle's site re-read on the day;
- facts written directly into the page copy (`site/src/pages`, `components`, `lib`).

Their reports are reproduced in full below. Decisions: D-041 to D-045 in `docs/DECISIONS.md`.

## Outcome

- **Legal facts:** no wrong value. Every threshold, date, stop-signal rule and band boundary matches the legal text.
- **Two errors on the site, now fixed:**
  - **APsystems** was shown as "not a partner". APsystems' own press release of 22 Sep 2026 announces a partnership with Axle covering the UK, France and the Netherlands, for home batteries. Axle's own pages don't list it, which is why the first pass missed it.
  - **"Axle's French partners reach about 6% of home solar (lower bound)"** counted SolarEdge, whose French launch covers C&I sites (home batteries to follow), not home solar. The only French launch that covers home solar is SolaX's, whose share sits inside the 6% "Other" remainder. The 6% is therefore a ceiling, not a floor (D-041).
- **Overstatements, now fixed:** headlines that said all sites in the size range "are covered" or "can now be stopped" (D-042).

## Builder checks (7 Dec 2026)

| Item | Result | Effect |
|---|---|---|
| PLF 2027 art. 82 (extension to 0.1 MW) | Not adopted yet. The Senate is debating the expenditure part 7–9 Dec 2026; the Conseil constitutionnel rules after final adoption in late December. | Added as an open question on /rule (`q_plf2027_extension`). **Re-check after 9 Dec and after the Conseil constitutionnel decision.** |
| EDF OA notice that stop requests to sites over 5 MW began on 1 Dec 2026 | None found. EDF OA's Smart OA page (13 Oct 2026) covers ≥ 10 MW/MWc and has only an information note for 1–10 MW. | 5–10 MW status changed to "Can be asked to stop since 1 Dec 2026" (D-045). |
| Décret n° 2026-997 | Neither "article 175" nor "L. 121-7" appears in it. | None: it doesn't touch the rule. |
| Axle logo wall | Deye, Sigenergy and GivEnergy are shown. | Confirms the three "partner elsewhere" statuses. The absence of the eight non-partner brands was not separately confirmed. |
| Enphase release in a browser | Pending. | — |

## Applied

- `rule.yaml`:
  - `q_cr_contracts` → resolved (current L. 311-12: 1° purchase contract, 2° CR);
  - `q_exactly_5mw` → resolved;
  - `q_contract_generations`: the law's "including contracts signed before the law" clause added, and the year fixed;
  - `q_mw_or_mwc` wording;
  - timeline rows carry their own `source_name`; the 15 Apr 2026 row is re-labelled and re-sourced to CRE 2026-68;
  - `compensation` source and `edf_preparing` quote;
  - new open question `q_plf2027_extension`;
  - 5–10 MW `rule_status`.
- `facts.yaml`: `axle_solaredge_fr_ci` now attributes the sentence to Axle's blog; the `enphase_vpp` backup source is a readable GlobeNewswire copy.
- `national_checks.yaml`: the onshore-wind check is now mainland excluding Corsica (24,472.4 MW), like the solar check.
- `axle_partners.yaml`: new status `fr_partner_other_scope` for SolarEdge and APsystems; SolaX stays `fr_partner` (home solar).
- Pipeline (`build/routes.py`): home-solar reach counts only `fr_partner` brands, and the "Other" bucket when it hides one (an upper bound).
- Site copy:
  - Home H1;
  - Pipeline hero;
  - 1–5 MW and department leads;
  - Routes H1, subhead, status chips, caption and section C;
  - the Flexibility reach label, band notes and wording;
  - Rule timeline sources and CR sentence;
  - SIRET wording and map legend.

---

## Report 1: rule.yaml (legal facts)

### Independent fact check: data/seed/rule.yaml (6 Dec 2026)

**Method.** I read the sources myself: Légifrance through WebFetch, and the CRE and Senate PDFs downloaded and converted with pdftotext. I read docs/FACT_CHECK.md only at the end. No project file was edited. A WebFetch quote is limited to about 125 characters, so long legal sentences are quoted in consecutive pieces, joined with " / ".

Short names for the sources:

| Short name | Document | URL |
|---|---|---|
| A2026 | Arrêté of 20 Jul 2026 | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054471154 |
| A2025c | Arrêté of 22 Dec 2025, consolidated (Légifrance shows art. 2 "En vigueur depuis le 01 décembre 2026") | https://www.legifrance.gouv.fr/loda/id/JORFTEXT000053158242 |
| A2025o | Arrêté of 22 Dec 2025, original JORF text | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053158242 |
| LF25-175 | Article 175 of loi 2025-127 (JORF version) | https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000051169453 |
| L311-12 | Code de l'énergie L. 311-12, current version | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000023986357 |
| CRE61 | CRE délibération 2026-61 | https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260312_2026-61_Avis_arrete_prix_negatifs.pdf |
| CRE135 | CRE délibération 2026-135 | https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260702_2026-135_Avis_arrete_Smart_OA.pdf |
| CRE68 | CRE délibération 2026-68 (27 Mar 2026) | https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260327_2026-68_Methodo_CSPE.pdf |
| CRE-note | CRE note PV + stockage | https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/2026/260305_Note_PV_Stockage.pdf |
| SEN | Senate rapport général n° 156, PLF 2027, annexe 11a, recorded 19 Nov 2026 | https://www.senat.fr/rap/l26-156-311-1/l26-156-311-11.pdf |

### 1. fields

| id | Claim (short) | Verdict | Verbatim evidence (FR → EN) | URL | Proposed fix |
|---|---|---|---|---|---|
| arrete_title | Title, NOR ECOR2616029A, JORF n°0171 of 24 Jul 2026, texte n°22 | CONFIRMED | The title matches. NOR ECOR2616029A, JORF n°0171 du 24 juillet 2026, texte n°22. « Fait le 20 juillet 2026. » | A2026 | none |
| threshold_new | 1 MW (1 MWc for PV; 1 MW for others), down from 10 MW | CONFIRMED | Exact string present: « les mots : « 10 mégawatts-crête » sont remplacés par les mots : « 1 mégawatt-crête » ». Second replacement: « 10 mégawatts » sont remplacés par les mots : « 1 mégawatt » → [the words "10 MWp" are replaced by "1 MWp"; "10 MW" by "1 MW"]. Consolidated art. 2 I: « est supérieure ou égale à 1 mégawatt-crête pour les installations dont la puissance installée / est définie en mégawatts-crête, et 1 mégawatt pour les autres » → [is ≥ 1 MWp for installations whose capacity is defined in MWp, and 1 MW for the others]. | A2026 art. 1; A2025c art. 2 I | none. The text says "capacity defined in MWc", not "solar PV"; in practice that means PV. |
| threshold_old | 10 MW (10 MWc for PV since the arrêté of 19 Mar 2026; 12 MWc in Dec 2025) | CONFIRMED | The original text reads « est supérieure ou égale à 12 mégawatts-crête » / « et 10 mégawatts pour les autres ». CRE61: « d'une puissance crête installée supérieure à 10 MWc (au lieu de 12 MWc à ce jour) » → [above 10 MWp (instead of 12 MWp at present)]. CRE135: « L'arrêté du 19 mars 2026 permet d'étendre … entre 10 MWc et 12 MWc » → [the 19 Mar 2026 arrêté extends the option to 10–12 MWp]. A2026 visa: « modifié par l'arrêté du 19 mars 2026 ». | A2025o; CRE61; CRE135; A2026 | none. The quote is accurate. Note that CRE writes "supérieure à" (above), while the legal text is "supérieure ou égale" (at or above). |
| date_over_5mw | 2026-12-01 for > 5 MW | CONFIRMED | Exact string present: « entre en vigueur le 1er décembre 2026 pour les installations dont la puissance installée est supérieure à 5 mégawatts crête », followed by « et supérieure à 5 mégawatts pour les autres » → [enters into force on 1 Dec 2026 for installations above 5 MWp, and above 5 MW for the others]. | A2026 art. 2 | none |
| date_1_to_5mw | 2027-03-01 for 1–5 MW | CONFIRMED | Exact string present: « entre en vigueur le 1er mars 2027 pour les installations dont la puissance installée est comprise entre 1 et 5 mégawatts crête », followed by « et compris entre 1 et 5 mégawatts pour les autres » → [between 1 and 5 MWp … between 1 and 5 MW for the others]. | A2026 art. 2 | none |
| technologies | PV (ground, building, shed/hangar, shade canopy) and onshore wind: full stop; offshore wind: stop or limit | CONFIRMED | Exact string present in art. 2 I 1°: « L'arrêt de la production des installations s'applique aux installations utilisant l'énergie solaire / photovoltaïque, implantées au sol ou sur bâtiment, hangar ou ombrière ainsi qu'aux installations / utilisant l'énergie mécanique du vent implantées à terre ; » → [stopping production applies to PV on the ground, buildings, sheds or canopies, and to onshore wind]. Art. 2 I 2°: « L'arrêt ou la limitation de la production des installations s'applique aux installations utilisant / l'énergie mécanique du vent implantées en mer. » → [stopping or limiting applies to offshore wind]. | A2025c art. 2 I | none |
| stop_orders_by | The obligated purchaser can ask; EDF OA is not named | CONFIRMED | Exact string present: « l'acheteur obligé peut demander l'arrêt ou la limitation aux installations de production » → [the obligated purchaser may request a stop or limitation]. WebFetch: art. 2 contains neither "Electricité de France" nor "EDF". The law names the buyers: « Les acheteurs mentionnés aux articles L. 311-13, L. 314-1 et L. 314-6-1 du code de l'énergie peuvent / demander au producteur l'arrêt ou la limitation » → [the buyers referred to in L. 311-13, L. 314-1 and L. 314-6-1 may ask the producer to stop or limit]. | A2025c art. 2 III; LF25-175 II | none |
| stop_signal | Binary α (1 = stop, 0 = no stop); until 31 Dec 2027, ≥ 30 min before the network-access deadline on the day before delivery; from 2028, ≥ 2 h before | CONFIRMED | Exact string present: « un indicateur α qui est égal soit à 0, correspondant à un fonctionnement de l'installation de production sans consigne d'arrêt, soit à 1, correspondant à une consigne d'arrêt total de l'installation » → [α is 0 for operation with no stop order, 1 for a full-stop order]. Timing: « Jusqu'au 31 décembre 2027, l'acheteur obligé peut demander l'arrêt ou la limitation aux installations / de production au plus tard trente minutes avant l'heure limite d'accès au réseau telle que définie dans les règles / mentionnées à l'article L. 321-10 du code de l'énergie la veille de la date de livraison pour l'unité de temps concernée. » From 2028: « au plus tard deux heures avant le début de l'unité de temps concernée » → [no later than two hours before the start of the time unit concerned]. | A2025c art. 2 III | none |
| compensation | Output injected during a stop is not paid; monthly compensation (Pcomp); the July order does not change this | CONFIRMED (one sourcing tweak) | Exact strings present: « le volume injecté n'est pas rémunéré au titre du contrat d'achat » → [the injected volume is not paid under the purchase contract]; « La compensation mentionnée au troisième alinéa du paragraphe II de l'article 175 est versée mensuellement » → [the compensation is paid monthly]. Pcomp applies « pour les épisodes pour lesquels l'acheteur obligé a demandé l'arrêt de la production dans le mois considéré » → [for episodes where the obligated purchaser requested a stop that month]. The July order has only arts. 1–3: art. 1 changes the threshold words, art. 2 sets the dates, art. 3 orders publication. So "does not change" can be shown from A2026 itself. | A2025c art. 2 V; A2026 | `source_name: "Légifrance, arrêté du 22 décembre 2025 (consolidated), art. 2 V; arrêté du 20 juillet 2026 (arts. 1–3 change only the thresholds and dates)"`. Watch PLF 2027 art. 82 (see section 6): it would cut compensation to between 90% and 100%. It is pending and not law. |
| first_order | Arrêté of 22 Dec 2025 (JORF 24 Dec 2025), art. 175 of loi 2025-127; 12 MWc PV / 10 MW wind | CONFIRMED | « JORF n°0301 du 24 décembre 2025 »; « Fait le 22 décembre 2025. »; « supérieure ou égale à 12 mégawatts-crête » … « et 10 mégawatts pour les autres ». | A2025o | none. "10 MW for wind" is right because the "autres" (others) are onshore and offshore wind. |
| edf_preparing | EDF OA preparing operators: new management tools, technical sessions | CONFIRMED (secondary) / WORDING on the quote | pv magazine, 10 Aug 2026. Body text: "EDF Obligation d'Achat, the EDF subsidiary responsible for purchasing renewable electricity" / "has already begun preparing for the expanded scope, including installations between 1 MW and 10 MW," / "through new management tools and technical sessions for producers." The YAML quote is only the second clause of the standfirst sentence ("The rules target periods of negative electricity prices, with EDF preparing affected operators for remote shutdowns while maintaining existing compensation arrangements."). | pv-magazine.com/2026/08/10/… | `quote: "has already begun preparing for the expanded scope, including installations between 1 MW and 10 MW, through new management tools and technical sessions for producers."` Keep the existing "remote" note. |

### 2. thresholds and bands

| id | Claim | Verdict | Evidence | URL | Proposed fix |
|---|---|---|---|---|---|
| thresholds.focus | ≥ 1,000 kW and ≤ 5,000 kW | CONFIRMED | Lower end: « supérieure ou égale à 1 mégawatt-crête » (≥). Upper end: the December group is « supérieure à 5 » (strictly above), so a site of exactly 5 MW can only start in the March group (« comprise entre 1 et 5 »). That is the only reading that gives such a site a start date. | A2025c; A2026 | none |
| thresholds.mid | > 5,000 kW and < 10,000 kW | CONFIRMED | « supérieure à 5 mégawatts crête ». The upper bound is exclusive because ≥ 10 was covered before (next row). | A2026 | none |
| thresholds.large | ≥ 10,000 kW | CONFIRMED | Just before the July order, the text read « 10 mégawatts-crête » and « 10 mégawatts » inside the « supérieure ou égale à » clause (≥). These are the words that art. 1 of A2026 replaces. | A2026 art. 1; A2025c | none |
| thresholds.commercial / home | Below 1 MW: not covered | CONFIRMED (legal part) | Threshold ≥ 1 MWc / 1 MW. | A2025c | none. The AC/DC caveat stays (q_mw_or_mwc). |
| bands.focus | "Covered from 1 Mar 2027", 2027-03-01 | CONFIRMED | Art. 2, as quoted above. | A2026 | none |
| bands.mid | "Covered since 1 Dec 2026", 2026-12-01 | CONFIRMED (legal) / WORDING | Légifrance shows art. 2 « En vigueur depuis le 01 décembre 2026 ». The rule is only « peut demander » (may request). CRE135 supported EDF OA using it from 1 Dec only « si cette date permet une extension du dispositif dans de bonnes conditions opérationnelles » [if that date allows an orderly roll-out], with a progressive ramp-up. I found no December 2026 report confirming that requests were actually sent (section 6). | A2025c; CRE135 | Optional: `rule_status: "Can be asked to stop since 1 Dec 2026"` |
| bands.large | "Already covered before the change" | CONFIRMED | Onshore wind ≥ 10 MW has been covered since the Dec 2025 arrêté, and PV ≥ 10 MWc since the 19 Mar 2026 arrêté (CRE135). Actual stops began 15 Apr 2026 (CRE68; SEN, below). | CRE135; CRE68 | none |

### 3. timeline

| date | label | Verdict | Evidence | URL | Proposed fix |
|---|---|---|---|---|---|
| 2025-12-22 | First arrêté (12 MWc solar, 10 MW wind) | CONFIRMED | « Fait le 22 décembre 2025 »; « 12 mégawatts-crête » … « 10 mégawatts pour les autres ». | A2025o | none |
| 2026-03-19 | Solar threshold lowered from 12 MWc to 10 MWc | CONFIRMED | CRE135, footnote 4: « Arrêté du 19 mars 2026 modifiant l'arrêté du 22 décembre 2025 … »; « permet d'étendre … entre 10 MWc et 12 MWc ». The A2026 visa cites it. I could not open the 19 Mar text itself: Légifrance's consolidated page lists only the July amendment and has an empty version history. | CRE135 | none |
| 2026-04-15 | Stop requests start for sites over 10 MW (EDF OA, per CRE) | WORDING | CRE68: « EDF OA demandera les premières modulations à la baisse d'installations / photovoltaïques ou éoliennes à terre sur son périmètre seulement à partir du 15 avril 2026 » → [EDF OA will request the first reductions from solar or onshore wind installations only from 15 Apr 2026]. CRE68 also says that offshore wind has had requests « depuis mai 2025 », based on voluntary amendments. SEN quotes the government's impact assessment: « la mise en place des premiers arrêts des installations sous obligation d'achat au printemps 2026 a été très concluante … entre le 15 avril et le 31 mai 2026 » → [the first stops of OA installations in spring 2026 were very conclusive … between 15 April and 31 May 2026]. CRE135 only refers back to « ce qui avait été prévu pour le lancement … à partir du 15 avril 2026 » (what had been planned for the launch), which is weaker. | CRE68 p. 2–3, 15–16; SEN p. 130 | `label: "EDF OA starts stop requests for solar and onshore wind sites over 10 MW"`, `source_url: https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260327_2026-68_Methodo_CSPE.pdf` |
| 2026-07-20 | Arrêté signed (JO 24 Jul 2026) | CONFIRMED | « Fait le 20 juillet 2026. »; JORF n°0171 du 24 juillet 2026. | A2026 | none |
| 2026-12-01 | Over 5 MW covered | CONFIRMED | Art. 2. | A2026 | none |
| 2027-03-01 | 1–5 MW covered | CONFIRMED | Art. 2. | A2026 | none |

### 4. open_questions

| id | Claim | Verdict | Evidence | URL | Proposed fix |
|---|---|---|---|---|---|
| q_mw_or_mwc | MWc for PV, MW for others, "as defined in the site's contract"; the register is AC; DC/AC ratio 1.20 for systems > 1 MW | WORDING (minor) | Arrêté: « Ces dispositions s'appliquent aux installations dont la puissance installée, telle que définie dans le cahier / des charges d'appel d'offres pour les contrats conclus en application du 1° de l'article L. 311-12 / … / et dans les arrêtés mentionnés à l'article R. 314-12 du code de l'énergie pour les contrats conclus / en application de l'article L. 314-1 … » → [capacity as defined in the tender specifications … and in the tariff orders under R. 314-12]. IEA (verbatim): "Capacity data published by the SDES and in the National register of electricity generation and storage facilities is given as the AC power of systems." and "For systems > 1 MW, the conversion coefficient is 1.20". Arithmetic check: 1 ÷ 1.2 = 0.83 and 5 ÷ 1.2 = 4.17. | A2025c; IEA PDF | Replace "as defined in the site's contract" with "as defined in the tender specifications or tariff orders behind the site's contract". |
| q_exactly_5mw | Exactly 5 MW is in the March group; exactly 1 MW is covered; the site treats 5 as included | CONFIRMED | See section 2. | A2026; A2025c | Optional addition: "…; it is also the only reading that gives a 5 MW site a start date." Could be marked `resolved`. |
| q_contract_generations | Scope is L. 311-12 1°, L. 314-1 and the 2000 law; no date cut-off; only EDF OA sends requests; CRE will "study asking them in 2027" | WORDING (and it can be stronger) | The law itself: « Le présent II s'applique aux installations qui bénéficient ou qui ont vocation à bénéficier d'un contrat / conclu en application du 1° de l'article L. 311-12 ou de l'article L. 314-1 du code de l'énergie / ou en application des articles 8 ou 10 de la loi n° 2000-108 … / y compris si le contrat a été conclu avant l'entrée en vigueur de la présente loi. » → [including contracts signed before this law came into force]. The arrêté has no contract-date limit (WebFetch check of art. 2). CRE135: « A ce stade, les installations sous OA dans le périmètre des ELD ou des organismes agrées, y compris d'une puissance installée de plus de 10 MW/MWc, ne sont pas sollicitées » → [at this stage, OA installations of ELDs and approved bodies, even above 10 MW, are not being asked]; « Au cours du second semestre de 2026, la CRE instruira … la possibilité de demander des modulations de production à leur périmètre en 2027 » → [in H2 2026 CRE will examine asking them in 2027]; « 0,9 GW ». "Study asking them in 2027" misplaces the year: the study happens in H2 2026, and any requests would come in 2027. | LF25-175 II; A2025c; CRE135 | `answer: "The law (art. 175 II of the 2025 finance law) covers installations with a contract under L. 311-12 1° (tenders) or L. 314-1 (feed-in) of the Code de l'énergie, or articles 8 or 10 of the 2000 law, 'y compris si le contrat a été conclu avant l'entrée en vigueur de la présente loi' (including contracts signed before the law). Neither the law nor the arrêté sets a contract-date cut-off. In practice, as of July 2026, only EDF OA sends stop requests: CRE says OA contracts held by local distribution companies (ELD) and approved bodies are not being asked, even above 10 MW, and that in the second half of 2026 it is examining whether to ask them in 2027 (about 0.9 GW eligible)."` Status: `partly_resolved`. Legally every generation is covered; in practice it is not yet. |
| q_cr_contracts | Most likely not covered; not resolved until L. 311-12 is checked | WRONG status / answer can be firmer | See section 5. Also CRE135: « la quasi-totalité des nouveaux contrats de soutien attribués à des installations de plus de 100 kW prennent désormais la forme de contr[at] de complément de rémunération comprenant une incitation à l'arrêt des installations en période de prix négatifs » → [almost all new support contracts above 100 kW are now CR contracts with an incentive to stop during negative prices]. CRE-note: « les parcs disposant d'un contrat de complément de rémunération (CR), qui prévoit une incitation à limiter la production » → [plants with a CR contract, which includes an incentive to limit output]. | L311-12; LF25-175; CRE135; CRE-note | `status: resolved`, `answer: "Not covered. The law (art. 175 II of the 2025 finance law) and the arrêté apply only to installations with a contract under L. 311-12 1° or L. 314-1 of the Code de l'énergie (or articles 8 or 10 of the 2000 law). In the current L. 311-12, 1° is a purchase contract ('contrat d'achat') and 2° is a contract 'offrant un complément de rémunération'. CR contracts are therefore outside the rule. CR producers already have an incentive to stop during negative prices under their contracts (CRE)."`, `source_url: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000023986357` |
| q_exactly_10mw | Yes: the text read "supérieure ou égale à 10 mégawatts-crête" (since 19 Mar 2026) and "10 mégawatts"; the July order replaced exactly those words | CONFIRMED | A2026 art. 1 replaces « 10 mégawatts-crête » and « 10 mégawatts ». The surrounding clause is « supérieure ou égale à ». | A2026; A2025c | none |

### 5. L. 311-12 finding

The current version is on Légifrance: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000023986357. The page is labelled « En vigueur au 07/12/2026 » and « En vigueur depuis le 12 mars 2023 », « Modifié par LOI n°2023-175 du 10 mars 2023 - art. 86 (V) ». I found this ID through the hyperlink on "L. 311-12" in the consolidated arrêté.

Verbatim:

> « Les candidats retenus désignés par l'autorité administrative bénéficient, selon les modalités prévues par la procédure de mise en concurrence :
> 1° Soit d'un contrat d'achat pour tout ou partie de l'électricité produite ;
> 2° Soit d'un contrat offrant un complément de rémunération à tout ou partie de l'électricité produite. »

→ [Successful bidders receive, as the tender provides: 1° either a purchase contract for all or part of the electricity produced; 2° or a contract offering a complément de rémunération on all or part of the electricity produced.]

Transitional note on the page: the 2023 wording applies to tenders launched after that law and « Ils ne sont pas applicables aux contrats en cours à cette date » [it does not apply to contracts in progress at that date]. The earlier 2015 wording, seen only as a search snippet, also had 2° as « contrat offrant un complément de rémunération à l'électricité produite ». The 1° = OA / 2° = CR split holds in both versions.

Why the scope excludes CR contracts:

- **The law defines the scope.** Art. 175 II of loi 2025-127: « Le présent II s'applique aux installations qui bénéficient … d'un contrat conclu en application du 1° de l'article L. 311-12 ou de l'article L. 314-1 … ou … des articles 8 ou 10 de la loi n° 2000-108 ». Neither 2° nor L. 314-18 is cited in II. According to WebFetch, "complément de rémunération" appears in that article only in IV.B.
- **The arrêté uses the same references.** Art. 2 I cites « 1° de l'article L. 311-12 » and « L. 314-1 ». Its art. 3 deals with « 2° de l'article L. 311-12 » and L. 314-18 separately, for the IV C reference-price rule. That confirms the drafters treat 2° as the CR regime.

**Verdict:** the claim "1° = purchase contract (OA), 2° = complément de rémunération (CR)" is supported, and CR contracts are outside the stop rule. q_cr_contracts can be marked **resolved**.

Two small caveats:

- I did not open the current text of L. 314-1 or L. 314-18 myself. Fetching L. 314-18 by the link in the arrêté returned 404. The resolution rests on L. 311-12 plus the law's explicit list.
- This is the text's plain reading, not a court ruling.

### 6. "Anything newer" finding (after 20 Jul 2026)

- **No text changes the thresholds or dates, or postpones the rule.** As of 6 Dec 2026, the consolidated A2025c shows only « Modifié par Arrêté du 20 juillet 2026 - art. 1 », with the 1 Dec 2026 / 1 Mar 2027 dates intact. CRE's legal newsletter covers every month up to October 2026 (no. 100); nos. 101–102 are not online. It lists no further amendment to the rule. Searches found no new arrêté, décret or CRE deliberation that changes the 1 MW / 5 MW thresholds, the 1 Dec 2026 / 1 Mar 2027 dates, the α signal or the compensation formula.
- **Did 1 Dec 2026 take effect?** Legally, yes. Légifrance shows art. 2 « En vigueur depuis le 01 décembre 2026 », with the 1 MW text and the staged dates. Operationally, it is unverified. The latest article I found, WattNeuf on 28 Nov 2026, says the date of the first orders « dépend des acheteurs obligés » (depends on the obligated purchasers). I found no December 2026 report or EDF OA notice confirming that requests went out to sites over 5 MW.
- **PENDING: PLF 2027, article 82, section IV (government bill; not law as of the sources I found).** Per SEN p. 138–140, it would:
  - change art. 175 so that the minimum capacity « ne peut être inférieure à 0,1 MW », extending stop requests to OA sites of 0.1–1 MW. The start date would be set « par arrêté au cours de l'année 2027 », possibly staggered by type of installation.
  - replace the compensation rule so that compensation « ne peut excéder le montant que le producteur aurait perçu en l'absence de consigne de l'acheteur obligé et ne peut être inférieur à 90 % de ce même montant » [at most what the producer would have earned, and at least 90% of it].
  - cut CR negative-price premia by up to 10%.

  The Senate finance rapporteur backs the 0.1–1 MW extension (« voit d'un bon œil » [looks favourably on it]). He proposed deleting the compensation and premium cut as « manifestement inconstitutionnelle » [manifestly unconstitutional] (amendment FINC.11). Press (les-energies-renouvelables.eu, 21 Oct 2026) reports that the Assemblée's economic affairs committee voted to delete all of article 82. SEN says the bill was « considéré comme rejeté par l'Assemblée nationale » [considered rejected by the National Assembly] and was before the Senate in late November. I could not find the Senate's vote on article 82 or the final outcome.

  **Impact:** the current seed is still correct. If article 82 passes, the "commercial (36 kW–1 MW): Not covered" band and the compensation wording would need revisiting in 2027.
- **Décret n° 2026-997 of 26 Oct 2026** (JO 28 Oct 2026, on support mechanisms) adds a general compensation framework for periods without remuneration (new R. 314-14-2), floor indemnities for early termination, and other measures. CRE newsletter no. 100 and the Landot summary do not link it to art. 175 or the stop rule, and neither mentions thresholds or dates. I did not read its full text.
- **Side note:** CRE's own newsletter no. 98 says the July arrêté extends the rule to 1–10 MWc « à partir du 1er décembre 2026 » (from 1 Dec 2026). That is the draft wording from CRE135, not the published staging. The site correctly follows the arrêté (> 5 MW from 1 Dec, 1–5 MW from 1 Mar). Don't cite that newsletter for the dates.

### 7. Where I disagree with docs/FACT_CHECK.md

- **q_cr_contracts:** it read only the 2015 L. 311-12. The current 2023 text (quoted above) confirms the split, and the law's own scope sentence settles it. Mark it resolved.
- **15 Apr 2026:** its CRE135 quote is a compressed paraphrase ("le lancement du dispositif … à partir du 15 avril 2026"). CRE135 only refers back to a plan. The primary source for the date is CRE68, and SEN confirms that stops happened from 15 Apr.
- **q_contract_generations:** it did not use the law's explicit « y compris si le contrat a été conclu avant l'entrée en vigueur de la présente loi ». It also kept the "in 2027" misplacement.
- **Newer developments:** it does not cover PLF 2027 art. 82 or décret 2026-997.

### Needs a human

1. **PLF 2027 art. 82:** open the Senate dossier for PLF 2027 (senat.fr, "Projet de loi de finances pour 2027", article 82) and the Senate debate record for the sitting on art. 82. Check whether section IV was adopted: the extension to 0.1–1 MW and the 90% compensation floor. Check again for the final adopted law and the Conseil constitutionnel decision in late December.
2. **Did the 1 Dec 2026 step happen operationally:** check edf-oa.fr (news or producer pages on « arrêt prix négatifs » / « Smart OA ») for a notice that stop requests to sites over 5 MW started on or after 1 Dec 2026. If there is none, keep the "can be asked" wording.
3. **Décret n° 2026-997:** open its JO text on Légifrance and search for « article 175 » or « L. 121-7 ». Confirm that it does not alter the art. 175 compensation for stops the purchaser requests.
4. **Arrêté of 19 Mar 2026 (optional):** I could not open its text; Légifrance's consolidated page does not list it. Look in the JORF of about 20–24 Mar 2026 to confirm the publication date and the exact « 10 mégawatts-crête » wording.

---

## Report 2: facts, brands, partners and national checks

### Independent fact check of seed data (read 6 Dec 2026)

Method: I read every source myself today. HTML came via curl (raw HTML, stripped to text and grepped), PDFs via pdftotext, and SDES xlsx via openpyxl. Légifrance returned 403 to curl, so I read it through WebFetch. I ran a full crawl of axle.energy: the homepage, /fr, /nl, all /product pages (EN and FR), /about, the /blog and /fr/blog indexes, all 31 EN posts with their /fr mirrors, and the partnerships tag page. I read docs/FACT_CHECK.md only after my own checks were done.

Overall: no WRONG values. 2 WORDING items (`axle_solaredge_fr_ci`, `wind_onshore_mw`). 1 primary source can't be reached by automated fetches but is confirmed through a syndicated copy (`enphase_vpp`). The point-in-time claims about Axle's site still hold today.

### data/seed/facts.yaml

| id | claim (short) | verdict | verbatim evidence | URL | proposed fix |
|---|---|---|---|---|---|
| threshold_change | 10 MW to 1 MW; >5 MW from 1 Dec 2026, 1–5 MW from 1 Mar 2027 | CONFIRMED | Art. 1: « les mots : « 10 mégawatts-crête » sont remplacés par les mots : « 1 mégawatt-crête » » [the words "10 MWp" are replaced by "1 MWp"]. Art. 2: « entre en vigueur le 1er décembre 2026 pour les installations dont la puissance installée est supérieure à 5 mégawatts crête … » [comes into force 1 Dec 2026 for installations above 5 MWp]; « … le 1er mars 2027 pour les installations dont la puissance installée est comprise entre 1 et 5 mégawatts crête … » [1 Mar 2027 for 1–5 MWp]. JORF n°0171 du 24 juillet 2026. pv magazine agrees. | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054471154 | None. Optional: for solar the text says MWc (peak DC). |
| edf_remote_stop | EDF OA preparing operators for remote shutdowns; compensation unchanged | CONFIRMED | "with EDF preparing affected operators for remote shutdowns while maintaining existing compensation arrangements." / "The order does not change the compensation arrangements established under the previous regulation." | https://www.pv-magazine.com/2026/08/10/france-expands-renewable-curtailment-mechanism-amid-negative-prices-lowers-threshold-to-1-mw/ | None |
| curtailed_2025 | RTE: modulation during negative prices doubled, ~3 TWh (1.6 solar, 1.3 onshore wind) | CONFIRMED | « Le volume de modulation des parcs solaires et éoliens en 2025 lors d'épisodes de prix spot négatifs a doublé par rapport à l'année précédente, atteignant environ 3 TWh dont 1,3 TWh de production éolienne terrestre et 1,6 TWh de production solaire. » [Solar and wind modulation during negative spot-price episodes in 2025 doubled versus the previous year, reaching about 3 TWh, of which 1.3 TWh onshore wind and 1.6 TWh solar.] | https://assets.rte-france.com/prod/public/2026-02/Bilan-electrique-2025-principaux-resultats.pdf | None |
| cre_pv_forgone_2025 | CRE citing RTE: 1.6 TWh solar forgone, ~20% of CR PV potential output | CONFIRMED | « les épisodes de prix négatifs ont conduit, selon RTE, à renoncer à 1,6 TWh de production solaire, soit environ 20 % du productible total des centrales PV sous complément de rémunération (CR) » [negative-price episodes led, according to RTE, to forgoing 1.6 TWh of solar output, about 20% of the total potential output of PV plants under CR] | https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/2026/260305_Note_PV_Stockage.pdf | None |
| neg_hours_2025 | >500 negative hours: 513 RTE (352 in 2024), 509 Montel | CONFIRMED | RTE: « d'heures à prix négatif (513 en 2025 contre 352 en 2024) » [negative-price hours (513 in 2025 against 352 in 2024)]. pv magazine: "with Germany recording 539, France 509 and the Netherlands 584" (the sentence is about "hours of negative day ahead prices"). Modo: « En 2025, la France a enregistré 513 heures de prix négatifs » [In 2025 France recorded 513 negative-price hours]. | RTE PDF above; https://www.pv-magazine.com/2026/02/03/germany-france-netherlands-curtail-3-9-twh-of-renewables-in-2025/ | None |
| fr_pv_2025 | ~6.1 GW AC (7.4 GW DC) connected in 2025, a record | CONFIRMED | "France's photovoltaic market reached a new record in 2025. Around 7.4 GW DC (6.1 GW AC) of new capacity were connected during the year" | https://iea-pvps.org/wp-content/uploads/2026/08/National-Survey-Report-of-PV-Power-Applications-in-France-2025.pdf | None. Note: pv magazine 26 Jan 2026 gives 5.9 GW, a different source. |
| official_stats_ac | Official stats in AC; thresholds in peak DC | CONFIRMED | "Official statistics report the AC power of photovoltaic fields, despite eligibility for Feed-in Tariffs and Tender support mechanisms being indicated in peak DC power thresholds." | IEA PVPS PDF above | None |
| residential_2025 | <36 kW: 929 MW in 2025, down from 1,080 MW | CONFIRMED | "The residential segment comprising all installations under 36 kW … the segment totaled 929 MW, down from 1,080 MW in 2024." The extra source (Hello Watt) also has « 36 kW », « 929 MW raccordés » [929 MW connected], « 1 080 MW ». | https://www.pv-magazine.com/2026/01/26/france-deploys-5-9-gw-of-pv-in-2025/ | None |
| axle_curtailment_product | Axle pauses surplus export; owner links inverter in partner app, joins VPP | CONFIRMED | "Axle pauses the surplus export from the inverter." / "The owner links their inverter in your app and joins the Axle Virtual Power Plant" | https://www.axle.energy/product/solar-curtailment | None |
| axle_fr_no_rule | As of 6 Dec 2026, Axle FR page and blog don't mention the 1 MW rule, French negative prices or 1–5 MW sites; EDF OA once (SolaX note) | CONFIRMED (re-read today) | Searched /fr, /fr/product/* (including /fr/product/solar-curtailment), /fr/blog and all 31 posts (EN and /fr). No match for 1 MW / mégawatt / 5 MW / seuil / arrêté / any MW figure. "Negative" prices appear only generically or for the UK and Spain ("drives electricity prices negative. This is increasingly common: prices in the UK were negative for…", /blog/net-zero; "pushing prices negative", plug-in battery post). EDF OA appears only in "existing EDF OA export revenues are unaffected" (SolaX post, at both /blog/ and /fr/blog/). "EDF" alone also appears in /blog/a-summer-peak-in-a-winter-peaking-grid, but about nuclear maintenance, not EDF OA. | https://www.axle.energy/fr ; https://www.axle.energy/fr/blog/solax-vpp-as-a-service | None. Re-check if the publish date moves past 6 Dec. |
| axle_solaredge_fr_ci | "SolarEdge announced it is launching with Axle as its first flexibility partner in France…, C&I first, residential batteries to follow (18 Aug 2026)" | WORDING | The sentence is in Axle's own narrative on Axle's blog: "SolarEdge is now launching with Axle as its first flexibility partner in France, starting with C&I curtailment and with residential batteries to follow." It is not in the post's only quotation from SolarEdge (a `<blockquote>` beginning "What we've built with Axle isn't a one-market solution…"), so "SolarEdge announced" attributes the statement to the wrong party. Date "August 18, 2026" confirmed. | https://www.axle.energy/blog/solaredge-from-a-uk-trial-to-flexibility-across-markets-and-borders | `text: "Axle's blog says SolarEdge is launching with Axle as its first flexibility partner in France, starting with commercial and industrial (C&I) solar curtailment, with residential batteries to follow (18 Aug 2026)."` |
| axle_solax_fr | SolaX partnership launched in UK and France (17 Jul 2026) | CONFIRMED (re-read today) | "The partnership launched in the UK and France, with more European markets to follow." Dated "July 17, 2026". Also: "In France, the partnership covers both batteries and solar curtailment." | https://www.axle.energy/blog/solax-vpp-as-a-service | None |
| enphase_vpp | Enphase supplier of microinverter solar/battery and VPP solutions; Mar 2026 Ensol partnership, Ensol aggregates batteries into a VPP | CONFIRMED (via syndicated copy) / primary UNREACHABLE | investor.enphase.com, its gcs-web mirror and StockTitan all return 403. The GlobeNewswire text on finanznachrichten.de ("FREMONT, Calif., March 16, 2026 (GLOBE NEWSWIRE)") reads: "is the world's leading supplier of microinverter-based solar and battery systems, EV chargers, home energy management systems, and virtual power plant (VPP) solutions" and "Ensol also aggregates enrolled batteries into a virtual power plant (VPP) that participates in demand response programs through Réseau de Transport d'Électricité (RTE…" | https://www.finanznachrichten.de/nachrichten-2026-03/67951732-enphase-energy-inc-enphase-energy-and-ensol-partner-to-expand-home-battery-adoption-in-france-399.htm | None to the text. Replace the StockTitan extra_source (403) with the finanznachrichten.de URL above, which is readable. |
| fnccr_estimate | FNCCR: 1,007 more installations, 2.6 GWc PV + 2 GW wind; CRE ~4.6 GW in 2027 | CONFIRMED | FNCCR (« Mis à jour le mardi 11 août 2026 » [updated Tuesday 11 Aug 2026]): « Cet arrêté inclura 1007 installations supplémentaires dans le dispositif, d'une puissance cumulée de 2,6 GWc pour le photovoltaïque et 2 GW pour l'éolien bénéficiant d'un contrat d'obligation d'achat. » [This order will bring 1,007 additional installations into the scheme, with a combined capacity of 2.6 GWp for PV and 2 GW for wind under a purchase-obligation contract.] CRE 2026-135: « représentant au total une puissance installée cumulée de 4,6 GW en 2027 » [representing a total cumulative installed capacity of 4.6 GW in 2027] and « des 4,6 GW supplémentaires » [of the additional 4.6 GW]. | FNCCR URL in YAML; https://www.cre.fr/fileadmin/Documents/Deliberations/2026/260702_2026-135_Avis_arrete_Smart_OA.pdf | None (not used on site) |

### data/seed/inverter_brands.yaml

Primary source: Hello Watt "top onduleur 2025". The page says « Modifié … le 6 février 2026 » [modified 6 Feb 2026] and its table is titled « Classement des marques d'onduleurs en France en 2025 (70 582 installations) » [ranking of inverter brands in France in 2025 (70,582 installations)]. Secondary: Hello Watt "marques-onduleurs-france", « Mis à jour le 23 octobre 2025 » [updated 23 Oct 2025], based on « plus de 60 000 foyers » [over 60,000 households].

| id | claim | verdict | verbatim evidence | URL | proposed fix |
|---|---|---|---|---|---|
| enphase | 37%, range 35–37%, micro | CONFIRMED | Table « Enphase 37 % »; secondary « Enphase : 35 % ». Micro: « micro-onduleurs … Deux fabricants (Enphase et APsystems) représentent à eux seuls 55 % des installations » [micro-inverters … two makers (Enphase and APsystems) alone account for 55% of installations] | hw top + marques | None |
| apsystems | 18%, range 17.5–18%, micro | CONFIRMED | « APsystems 18 % »; « APsystems : 17,5 % »; same micro sentence | both | None |
| hoymiles | 14%, range 14–14.2%, micro + string | CONFIRMED | « Hoymiles 14 % »; « Hoymiles : 14,2 % »; « L'entreprise conçoit à la fois des micro-onduleurs et des onduleurs de chaîne » [the company designs both micro-inverters and string inverters] | both | None |
| huawei | 7%, string | CONFIRMED | « Huawei 7 % »; « Environ 20 % des installations sont, quant à elles, équipées d'un onduleur central (Huawei, SolarEdge, SMA, Fronius et Sofar) » [about 20% of installations have a central inverter (…)] | hw top | None. "string" translates « onduleur central » (one box per home); the literal word is "central". This choice is documented in the YAML. |
| solaredge | 6%, string | CONFIRMED | « SolarEdge 6 % »; same « onduleur central » sentence | hw top | As for huawei |
| sma | 4%, string | CONFIRMED | « SMA 4 % »; same sentence | hw top | As for huawei |
| bourgeois_global | 3%, type null | CONFIRMED | « Bourgeois Global 3 % »; no type given | hw top | None |
| fronius | 2%, string | CONFIRMED | « Fronius 2 % »; same sentence | hw top | As for huawei |
| deye | 2%, type null | CONFIRMED | « Deye 2 % »; no type given | hw top | None |
| sofar | 1%, string | CONFIRMED | « Sofar 1 % »; same sentence | hw top | As for huawei |
| other | Remainder 6%, would include SolaX (inference) | CONFIRMED (as labelled inference) | Top-10 sum = 94% → 6%. "SolaX" occurs 0 times on either Hello Watt page, so the YAML's "our inference" label is accurate. | hw top | None |
| sample_note | "about 70,000 installations" | CONFIRMED, with a source caveat | « 70 000 utilisateurs de l'application Hello Watt ayant déclaré la marque de leur équipement » [70,000 app users who declared their equipment brand] and table « (70 582 installations) ». The same page also says « Ces résultats proviennent des déclarations de plus de 55 000 utilisateurs » [these results come from the declarations of over 55,000 users], so the page contradicts itself. | https://www.hellowatt.fr/blog/top-onduleur-2025/ | None needed. Optionally cite the table figure "70,582 installations". |

### data/seed/axle_partners.yaml

Homepage logo wall ("Trusted by leading energy brands"; /fr shows the same images under « Reconnu par les leaders de l'énergie » [recognised by energy leaders]). The image filenames are: Solax, Monta, Deye, Sync Energy, GiveEnergy [sic], Duracell, Easee, PodPoint, Good Energy, Fox Ess, Hypervolt, Mixergy, Myenergi, Sigenergy, Solaredge, Evec. Newest blog post: LuxPower, November 20, 2026. Nothing newer on /blog, /fr/blog or /blog-tags/partnerships, and a web search found no later announcement.

| id | status | verdict | verbatim evidence | URL | proposed fix |
|---|---|---|---|---|---|
| solaredge | fr_partner | CONFIRMED | "SolarEdge is now launching with Axle as its first flexibility partner in France, starting with C&I curtailment and with residential batteries to follow." (Aug 18, 2026). Logo on the wall (Solaredge.png). | https://www.axle.energy/blog/solaredge-from-a-uk-trial-to-flexibility-across-markets-and-borders | None |
| solax | fr_partner | CONFIRMED | "The partnership launched in the UK and France, with more European markets to follow." (Jul 17, 2026). 25 Feb 2026 post: "The partnership will begin in the UK and France". Logo on the wall. | https://www.axle.energy/blog/solax-vpp-as-a-service | None |
| deye | partner_elsewhere | CONFIRMED | Deye.png on the homepage and /fr logo wall; no France statement on any Axle page | https://www.axle.energy/ | None |
| foxess | partner_elsewhere | CONFIRMED | "FoxESS, the UK’s leading provider of residential energy storage solutions, has partnered with Axle Energy" (Jan 6, 2026); no France mention in the post | https://www.axle.energy/blog/foxess-and-axle-partner-to-boost-battery-earnings | None (the source uses a curly apostrophe "UK’s"; trivial) |
| solis | partner_elsewhere | CONFIRMED | "The collaboration enables eligible UK customers to earn additional income…" (Mar 4, 2026); no France mention | https://www.axle.energy/blog/solis | None |
| sigenergy | partner_elsewhere | CONFIRMED | Sigenergy.png on the logo wall; no France statement | https://www.axle.energy/ | None |
| givenergy | partner_elsewhere | CONFIRMED | Logo on the wall (filename "GiveEnergy.png"); GivEnergy also named in /blog/dfs-case-study (UK DFS); no France statement | https://www.axle.energy/ | None |
| alphaess | partner_elsewhere | CONFIRMED | "AlphaESS UK, part of global energy storage provider AlphaESS, has partnered with Axle Energy" (Oct 14, 2026); no France mention | https://www.axle.energy/blog/alphaess-is-now-live-in-the-axle-virtual-power-plant | None |
| luxpower | partner_elsewhere | CONFIRMED | "…has partnered with Axle Energy to give UK homeowners with a LuxPower system access to Axle Energy's Virtual Power Plant (VPP)." (November 20, 2026); no France mention | https://www.axle.energy/blog/luxpower | None |
| enphase, apsystems, hoymiles, huawei, sma, bourgeois_global, fronius, sofar | not_partner | CONFIRMED (re-read 6 Dec) | 0 matches for each name across the homepage, /fr, /nl, all /product pages EN+FR, /about, the blog indexes and all 31 posts EN+FR, logo-wall image filenames included | https://www.axle.energy/blog | Optional: update the quote date to "(6 Dec 2026)" |
| other | not_partner, contains SolaX | CONFIRMED | See inverter_brands `other` | — | None |

### data/seed/national_checks.yaml

| id | claim | verdict | verbatim evidence | URL | proposed fix |
|---|---|---|---|---|---|
| solar_mainland_mw | 34,397.5 MW = Total métropole 34,690.4 − Corse 292.9, at 30 Sep 2026, provisional | CONFIRMED | xlsx sheet "solaire PV", column 2026-09-30 "puissance": « Total métropole » 34690.435539, « Corse » 292.89796 → 34,397.54. Footnotes: « Le parc inclut également les installations raccordées au réseau d'Enedis sans convention d'injection. » [the fleet also includes Enedis-connected installations without an injection agreement]; « p : provisoire. Les résultats du dernier trimestre sont généralement révisés lors des trimestres suivants. » [p: provisional; last-quarter results are usually revised]. Page: « À partir de la publication sur le deuxième trimestre 2026, la méthodologie a été révisée avec une utilisation accrue du registre national… » [from the Q2 2026 release the method was revised to make more use of the national register] | https://www.statistiques.developpement-durable.gouv.fr/media/9909/download?inline | None |
| solar_france_mw | 35,367.5 MW France total at 30 Sep 2026 | CONFIRMED | xlsx « Total France » 35367.490439; page: « Au 30 septembre 2026, la puissance du parc solaire photovoltaïque atteint 35,4 GW. » [at 30 Sep 2026 PV capacity reaches 35.4 GW] | https://www.statistiques.developpement-durable.gouv.fr/tableau-de-bord-solaire-photovoltaique-troisieme-trimestre-2026 | None |
| wind_onshore_mw | 24,600 MW onshore at 30 Sep 2026, "scope not stated on the page; read as national" | WORDING | The value is right: « le parc éolien français atteint une puissance de 26,9 GW, dont 24,6 GW d'éolien terrestre » [the French wind fleet reaches 26.9 GW, of which 24.6 GW onshore]. But the scope is stated: "parc éolien français" [the French wind fleet]. The SDES xlsx (media/9910, sheet éolien_terrestre, 2026-09-30) gives « Total France » 24616.655, « Total métropole » 24502.105, « Corse » 29.7, so mainland excluding Corsica is 24,472.4 MW. | https://www.statistiques.developpement-durable.gouv.fr/tableau-de-bord-eolien-troisieme-trimestre-2026 ; xlsx https://www.statistiques.developpement-durable.gouv.fr/media/9910/download?inline | `description: "Onshore wind capacity, France total (métropole + DROM) at 30 Sep 2026: 24.6 GW per the page (xlsx 'Total France' 24,616.7 MW; mainland excl. Corsica 24,472.4 MW)."` If the register comparison is mainland excluding Corsica like the solar check, use `value_mw: 24472.4`. Either way it is inside the 10% tolerance. |

### Disagreements with docs/FACT_CHECK.md (read afterwards)

- `axle_solaredge_fr_ci`: the earlier pass says CONFIRMED. I say WORDING. The quote is verbatim, but it is Axle's narrative, not a SolarEdge announcement, so "SolarEdge announced" misattributes it.
- `wind_onshore_mw`: the earlier pass says "the page gives no geographic scope". The page says « le parc éolien français » [the French wind fleet], and the xlsx confirms 24.6 GW is the Total France figure.
- `axle_fr_no_rule`: the earlier pass marked it WRONG for "negative prices". The current text says "French negative prices", and that now holds.

### Needs a human

- **enphase_vpp primary source:** investor.enphase.com returns 403 to automated fetches, and so do the gcs-web mirror and StockTitan. A person should open https://investor.enphase.com/news-releases/news-release-details/enphase-energy-and-ensol-partner-expand-home-battery-adoption in a browser and check two sentences: "world's leading supplier of microinverter-based solar and battery systems, EV chargers, home energy management systems, and virtual power plant (VPP) solutions" and "Ensol also aggregates enrolled batteries into a virtual power plant (VPP)". I confirmed both on the GlobeNewswire syndicated copy.
- **Logo wall (visual):** I identified the logos from image filenames in the raw HTML (all alt text is empty). A person should open https://www.axle.energy/ and https://www.axle.energy/fr, look at the "Trusted by leading energy brands" carousel, and confirm that Deye, Sigenergy and GivEnergy logos are shown and that no Enphase, APsystems, Hoymiles, Huawei, SMA, Bourgeois Global, Fronius or Sofar logo appears.

---

## Report 3: hard-coded page copy

### Fact check: hard-coded copy (pages, components, lib), 2026-12-06

Scope: site/src/pages/**, site/src/components/*, site/src/lib/{site,siteListUI,format}.ts, rendered site/dist (index, rule, sites-1-5mw, pipeline), docs/BEFORE_DEPLOY.md "Key numbers". Read-only; no project file edited.
Data-interpolated numbers checked against site/public/data/*.json: all match (1,789 / 4,836 MW solar 1–5 MW; 258 wind / 862 MW; 5,126 sites / 39,074 MW ≥ 1 MW; 1,825 ≥ 10 MW; flex 1,138 MW, 1–5 MW 562 MW, ceiling 21,180 MW; reach 6%; top-3 micro 69%; 0.2% / 41% funnel caption; 1,538 h availability; 94 departments in the sun percentile).

### Table (by severity)

| file:line | claim | class | evidence / source | proposed fix |
|---|---|---|---|---|
| data/seed/axle_partners.yaml (apsystems) → routes.astro:96-106 (table "Status with Axle"), routes.astro:36-40 (sub) | APsystems "Not a partner"; sub: "Three microinverter brands (Enphase, APsystems, Hoymiles) … None is an Axle partner today." | **WRONG** | APsystems press release, 22 Sep 2026, https://apsystems.com/apsystems-and-axle-energy-announce-strategic-partnership-to-accelerate-vpp-integration/ : "APsystems … has entered into a strategic partnership with Axle Energy … to accelerate the integration of residential energy storage systems into VPP services for APsystems solar powered households in the UK , France and the Netherlands". Batteries only; microinverters / curtailment not mentioned. Axle's own blog index does not list it (which is why the seed missed it). | Seed: `apsystems: {status: partner_elsewhere (or a new status), source_url: <APsystems URL>, date: 2026-09-22, quote: "...residential energy storage systems into VPP services for APsystems solar powered households in the UK , France and the Netherlands", note: "Batteries only; no microinverter or solar-curtailment scope stated. Announced by APsystems; not on Axle's blog."}`. Sub then renders via partnerLine: "APsystems is an Axle partner in some market; the others are not." Better: "APsystems partners with Axle on home batteries (UK, France, Netherlands); none of the three has a public solar-curtailment partnership with Axle." Note: putting APsystems in `partner_elsewhere` changes `reach_with_elsewhere`. |
| routes.astro:25-27 (H1), :82 (caption), index.astro:45 (StatTile), flexibility.astro:114/140 (home reach), headline.json reach_fr_partners=0.06 | "Axle's French partners reach about 6% of home solar." / "Lower bound: any SolaX share sits in 'Other'." | **OVERSTATED** | The whole 6% is SolarEdge. Axle blog, 18 Aug 2026: "In France, the opportunity is different: the first focus is commercial and industrial (C&I) solar curtailment." / "starting with C&I curtailment and with residential batteries to follow." No residential solar in France. Only SolaX's France launch covers home solar (Axle blog 17 Jul 2026: "In France, the partnership covers both batteries and solar curtailment"), and its share is unknown (inside the 6% "Other"). So 6% is not a supported lower bound for home solar. | Choose one (product decision, see "Needs a human"): (a) leave SolarEdge out of home-solar reach in France → reach = unknown SolaX share (≤ 6% remainder). H1: "Axle's French partners cover only a small, unmeasured share of home solar."; or (b) keep 6% but say what it is: "Brands launched with Axle in France make about 6% of home inverters. SolarEdge's French launch starts with C&I, not homes." Remove "lower bound" in both cases. Same change in the index StatTile `what`, the flexibility home-reach Info text and the BEFORE_DEPLOY row. |
| index.astro:20-22 (H1, rendered "Nearly 1,800 French solar sites are about to become controllable.") | Every 1–5 MW solar site becomes controllable | **OVERSTATED** | Count is by size only (headline.json focus.solar_count). Only OA-contract sites are covered (rule.yaml stop_orders_by, q_cr_contracts). The ScopeNote is in the stat row below the hero, not next to the H1. rule.astro:99 already says it correctly: "up to … (those on purchase contracts)". | "Up to 1,800 French solar sites could soon be asked to stop at negative prices." (or keep "controllable" with "Up to"). |
| pipeline.astro:26-28 (eyebrow "All covered sites", H1 "Every site the rule covers, on one map.", sub "5,126 … sites … can now be stopped during negative prices, or will be from 1 March 2027") | All 5,126 are covered and can be stopped | **OVERSTATED** | Size-only count (ScopeNote is next to it, but the sentence contradicts it). Arrêté art. 2 III: "l'acheteur obligé peut demander l'arrêt" (= may request). Applies only to OA contracts. | Eyebrow "Sites in scope"; H1 "Every site in the rule's size range, on one map."; sub "5,126 solar and onshore-wind sites of 1 MW and above (39,074 MW) meet the rule's size threshold. Those on purchase contracts can be asked to stop during negative prices now, or from 1 March 2027." |
| sites-1-5mw.astro:70 | "Solar and onshore wind sites between 1 and 5 MW join the rule on 1 March 2027." | **OVERSTATED** | Same contract caveat (rule.yaml q_cr_contracts) | "Solar and onshore wind sites of 1–5 MW on purchase contracts join the rule on 1 March 2027." |
| departments/[code].astro:35 | "N solar sites of 1–5 MW (X MW) join the rule here on 1 March 2027." | **OVERSTATED** (ScopeNote is next to it) | Same | "N solar sites of 1–5 MW (X MW) are in scope by size from 1 March 2027." |
| rule.astro:78 | Timeline ⓘ: source="Légifrance" for every row | **WRONG** (attribution) | Rows 2026-03-19 and 2026-04-15 have source_url = CRE délibération 2026-135 PDF (rule.yaml timeline), but are labelled Légifrance | Add `source_name` per timeline row in rule.yaml and render it; or label by URL host (cre.fr → "CRE délibération 2026-135"). |
| rule.astro:86 | "…and today only EDF OA sends stop requests." | OVERSTATED (date) | Source is the open question q_contract_generations (not a verified field), from CRE 2026-135 dated 2 Jul 2026. "Today" means Dec 2026. | "…and, as of July 2026 (CRE), only EDF OA sends stop requests." |
| routes.astro:170 | "These sites are typically reached through the firms that build them (EPC) and maintain them (O&M), and through commercial inverter brands. No public brand or operator data exists for them" | UNSOURCED | No seed row. "No … data exists" is an absolute negative. | "We assume these sites are reached through … (hypothesis). We found no public brand or O&M data for them, so this demo doesn't estimate it." Add the Hypothesis chip. |
| routes.astro:171 | "How many 1–5 MW sites run SolarEdge inverters is not public." | UNSOURCED (absolute negative) | none | "We found no public figure for how many 1–5 MW sites run SolarEdge inverters." |
| flexibility.astro:22 | bandNote focus: "Newly controllable, no incumbent aggregator by default." | UNSOURCED (assumption stated as fact) | Only in assumptions.yaml capture.focus rationale (label: assumption) | "Covered from 1 Mar 2027. Assumed: no incumbent aggregator." |
| flexibility.astro:179, :316 | "Midday surplus window 11:00–16:00" | UNSOURCED | Only SPEC.md:542 (design spec); no seed row | Add an assumptions.yaml row (label: assumption) and add "(illustrative)" to the legend, or remove the hours. |
| index.astro:44,69; flexibility.astro:73,82,172; Base description | "MW Axle could offer RTE" | UNSOURCED | No seed shows Axle participating in RTE mechanisms in France | "MW an aggregator such as Axle could offer to RTE's mechanisms" or "MW Axle could aggregate". |
| flexibility.astro:151 | "Only exported MW can be curtailed for RTE." | UNSOURCED / imprecise | none | "Only exported MW counts here: curtailing self-consumed output frees nothing for the grid." |
| sites-1-5mw.astro:70 | "Most are owned by farms, warehouses and small developers without trading teams." | UNSOURCED (has a Hypothesis chip) | none (register has no owner field) | OK under the labelling rule. Remove it if you want zero unsourced sentences. |
| routes.astro:133; departments/[code].astro:60 | "Unique companies (SIRET)" | WRONG (minor term) | A SIRET identifies an establishment (the company is the SIREN). pipeline/seuil/build/routes.py:91 dedups by SIRET. | "Unique establishments (SIRET)" or "certified installer establishments". |
| pipeline.astro:44 | "Points sized by √MW." | WRONG (minor) | site/src/lib/map.ts:66-69: 10 MW+ use a fixed r = 1.6; others are capped at 4.2 | "Points sized by √MW (10 MW+ at a fixed small size)." |
| pipeline.astro:44 | "Corsica and overseas departments are not on the mainland grid" | SOURCED-ELSEWHERE (paraphrase, no verbatim quote) | CRE ZNI material (e.g. https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/import/Propositions_de_la_CRE_relatives_aux_ZNI_01.pdf): Corsica is a ZNI (non-interconnected zone), linked to Sardinia/Italy, not to the mainland grid | none (optionally add a seed row) |
| rule.astro:99 | "The rule mandates no particular control device." | SOURCED-ELSEWHERE | Arrêté 22 Dec 2025 (consolidated) art. 2 III, https://www.legifrance.gouv.fr/loda/id/JORFTEXT000053158242 : "Les modalités techniques et opérationnelles de transmission de ces informations sont communiquées" by the purchaser; no device or remote-control requirement (matches the note on rule.yaml edf_preparing) | Add as a verified rule.yaml field |
| rule.astro:89 | Heading "What they must do" | SOURCED-ELSEWHERE (OK) | Same art. 2 III: the producer "acquitte sa prise de connaissance de cette demande" and adjusts its schedule; art. 2 IV tests compliance. No penalty clause in art. 2. | none |
| rule.astro:99 | "…can be asked to stop for the first time, and will need a reliable way to do it" | inference, reasonable | art. 2 IV compliance margin | Optional: "for the first time under this rule" |
| index.astro:28 | "From 1 March 2027, solar sites between 1 and 5 MW on state-backed purchase contracts can be ordered to stop when prices turn negative." | TRACED | rule.yaml date_1_to_5mw, technologies ("can be ordered to stop"), stop_orders_by | none |
| index.astro:35; RuleChip; siteListUI.ts:20-22; pipeline.astro:55-57 | ">5 MW · In force since 1 Dec 2026", "From 1 Mar 2027", "Already covered" | TRACED | rule.yaml date_over_5mw, date_1_to_5mw, bands | none |
| rule.astro:62 | "Before: 10 MW and above · Until 30 Nov 2026" | TRACED | rule.yaml threshold_old, q_exactly_10mw | none |
| rule.astro:86 | "Only sites with a state-backed purchase contract … are covered; sites on CR contracts most likely are not" | TRACED (open-question level) | rule.yaml q_cr_contracts (partly_resolved) | none |
| pipeline.astro:61-62; departments:55,58,109 | "36 kW–1 MW sites aren't covered by the rule" | TRACED | rule.yaml bands commercial/home "Not covered" (the AC/MWc edge case is in q_mw_or_mwc) | none |
| index.astro:66 | "Three things Axle doesn't publish yet" | TRACED (point-in-time) | facts.yaml axle_fr_no_rule (re-check on publish day) | none |
| about.astro:43 | "thousands of megawatts becoming controllable within months, in a market where Axle has just launched" | TRACED | facts.yaml fnccr_estimate (CRE ~4.6 GW in 2027), axle_solax_fr, axle_solaredge_fr_ci | none |
| routes.astro:119 | "Enphase is both a possible partner and a possible competitor." | TRACED (editorial framing) | facts.yaml enphase_vpp | none |
| routes.astro:82 | "computed 'Other' remainder (6%)" (hard-coded) | TRACED, hard-coded | inverter_brands.json other.share = 0.06 | Interpolate `fmtPct(brands.find(b=>b.id==='other').share)` |
| departments/[code].astro:73, :89 | "within 15 km"; "Default weights (size 0.4, sun 0.3, cluster 0.3)" (hard-coded) | TRACED, hard-coded | flex_inputs.json cluster_radius_km 15, score_weights | Interpolate from FLEX |
| method.astro:12; flexibility/dept "30° south, 14% losses, 2019–2023" | PVGIS parameters | TRACED | pv_profiles.json params (angle 30, aspect 0, loss 14, 2019–2023, SARAH3) | method.astro:12: use `years` |
| method.astro:102-106 | size linear, sun percentile over 94 departments, cluster ×10 capped at 100, ties MW then ID, single linkage | TRACED | score.ts, scoring.py, data/interim/dept_yield.json (94) | none |
| method.astro:164 | "small offset where sites share a commune" | TRACED | pipeline/seuil/build/sites.py:105-108 (jitter only if n > 1, ≤ 1.5 km) | none |
| about.astro:16-19 | stack; "Playwright at 375 px and 1440 px, Lighthouse" | TRACED | pipeline/pyproject.toml; site/playwright.config.ts; docs/PROGRESS.md:91 (Lighthouse run by hand, no script) | none |
| ScopeNote.astro | "Source: RTE register glossary (no contract field)" | TRACED, no link | pipeline/seuil/fetch/register.py glossary attachment | Optional: add the glossary URL |

### In-scope-by-size coverage
A ScopeNote is next to: index stat tiles and funnel; rule compare cards and "Who's covered"; sites-1-5mw hero and list count; pipeline hero and list count; department hero and stat tiles; the footer (site-wide).
Missing: the index H1, and docs/BEFORE_DEPLOY.md:238 "Sites ≥ 1 MW (all covered bands)". That doc is internal; suggested wording: "Sites ≥ 1 MW (in scope by size)".

### docs/BEFORE_DEPLOY.md "Key numbers" vs data
All values match headline.json / inverter_brands.json. Two labels are wrong:
- :242 "Axle FR partners' share of home inverters ~6% (minimum)": "minimum" is not supported (SolarEdge row above).
- :243 "Top 3 micro brands (none are partners) ~69%": wrong (APsystems row above).

### Needs a human
1. **APsystems status**: confirm the APsystems–Axle partnership (APsystems press release, 22 Sep 2026; not on Axle's blog) and decide its status. Partner elsewhere, or a new "FR partner (batteries only)"? This changes the Routes sub, the brand table and reach_with_elsewhere.
2. **Home-solar reach**: decide whether SolarEdge's 6% home-inverter share counts as Axle's French home-solar reach, given that SolarEdge's French launch is C&I curtailment plus residential batteries, not home solar. The Routes H1, the index tile, the flexibility home default and BEFORE_DEPLOY all depend on this.
3. **Axle's French product (optional)**: check on axle.energy/fr whether Axle sells flexibility into RTE mechanisms in France. If not, soften "offer RTE" site-wide.
4. **Before publishing**: re-read Axle's blog, /fr page and partner press releases (APsystems shows that third-party releases can be missed).

Sources: [Axle blog: SolarEdge](https://www.axle.energy/blog/solaredge-from-a-uk-trial-to-flexibility-across-markets-and-borders) · [Axle blog: SolaX](https://www.axle.energy/blog/solax-vpp-as-a-service) · [Axle blog index](https://www.axle.energy/blog) · [APsystems–Axle press release](https://apsystems.com/apsystems-and-axle-energy-announce-strategic-partnership-to-accelerate-vpp-integration/) · [Arrêté 22 Dec 2025 (consolidated)](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000053158242) · [CRE ZNI](https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/import/Propositions_de_la_CRE_relatives_aux_ZNI_01.pdf)
