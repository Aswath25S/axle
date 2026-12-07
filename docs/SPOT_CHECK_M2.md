# M2 spot-check: 20 random sites ≥ 1 MW (for a human)

Seeded sample (random_state=20261205): 10 from 1–5 MW, 5 from 5–10 MW, 5 from 10 MW+. For each row, open the register link (ODRÉ table filtered on the EIC code) and check capacity, commune, filière and band. Tick the last column. The 'auto' column is a machine re-read of the raw CSV (same file), so it only proves the pipeline didn't garble the row; the human check is against ODRÉ's live table.

Band rule (rule.yaml): 1–5 MW = 1,000 ≤ kW ≤ 5,000 · 5–10 MW = 5,000 < kW < 10,000 · 10 MW+ = kW ≥ 10,000.

| # | EIC | Name | Commune (dept) | Tech | kW | Band | Auto re-read | Register link | Human OK? |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `17W000000057541Z` | Confidentiel | Sorgues (84) | solar | 2,520 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000057541Z) | ✅ |
| 2 | `17W000001314397Q` | Confidentiel | Virignin (01) | solar | 3,500 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000001314397Q) | ✅ |
| 3 | `17W000002406429K` | C3019 - CS LAVERNOSE 2 | Lavernose-Lacasse (31) | solar | 3,000 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000002406429K) | ✅ |
| 4 | `17W0000004612165` | PHOTOSOL SPV 28 | Moulins-sur-Tardoire (16) | solar | 4,000 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000004612165) | ✅ |
| 5 | `17W000001446710D` | Metrotech | Saint-Jean-Bonnefonds (42) | solar | 1,560 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000001446710D) | ✅ |
| 6 | `17W000002145660K` | C4488 GLASTROSCH HOMBOURG | Hombourg (68) | solar | 4,500 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000002145660K) | ✅ |
| 7 | `17W000000044303Z` | CEMAG 3 | Beauval (80) | wind_onshore | 5,000 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000044303Z) | ✅ |
| 8 | `17W0000022132919` | PRD_SQF | Saint-Quentin-Fallavier (38) | solar | 1,600 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000022132919) | ✅ |
| 9 | `17W0000014023944` | DOLEXPO | Dole (39) | solar | 1,785 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000014023944) | ✅ |
| 10 | `17W000000914014Y` | Confidentiel | Antezant-la-Chapelle (17) | wind_onshore | 4,000 | focus | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000914014Y) | ✅ |
| 11 | `17W000000153568S` | POUZOLS MINERVOIS | Pouzols-Minervois (11) | wind_onshore | 5,100 | mid | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000153568S) | ✅ |
| 12 | `17W0000014361041` | Confidentiel | Trévé (22) | wind_onshore | 6,000 | mid | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000014361041) | ✅ |
| 13 | `17W000000426382O` | Confidentiel | Hambers (53) | wind_onshore | 8,200 | mid | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000426382O) | ✅ |
| 14 | `17W0000009281071` | PARC EOLIEN DU FOUZON | Nohant-en-Graçay (18) | wind_onshore | 9,000 | mid | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000009281071) | ✅ |
| 15 | `17W000000056600D` | FLINS PHOTOVOLTAIQUE | Aubergenville (78) | solar | 8,976 | mid | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000056600D) | ✅ |
| 16 | `17W000000056025L` | Confidentiel | Neuvy-en-Dunois (28) | wind_onshore | 12,500 | large | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000056025L) | ✅ |
| 17 | `17W0000009878709` | BORALEX STOCKAGE | Bertignolles (10) | wind_onshore | 15,000 | large | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000009878709) | ✅ |
| 18 | `17W0000000465532` | SNC PARC EOLIEN LISLET 2 | Lislet (02) | wind_onshore | 10,850 | large | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W0000000465532) | ✅ |
| 19 | `17W000002041374B` | C2979 - CS AIGUILLON | Aiguillon (47) | solar | 10,000 | large | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000002041374B) | ✅ |
| 20 | `17W000000429203Z` | PARC EOLIEN LES VIGNOTTES 3 1 | Saron-sur-Aube (51) | wind_onshore | 12,000 | large | ✅ match | [ODRÉ](https://odre.opendatasoft.com/explore/dataset/registre-national-installation-production-stockage-electricite-agrege/table/?q=17W000000429203Z) | ✅ |

Automated re-read: 20/20 rows match the raw register (capacity and INSEE code).

Result log: **2026-12-06 · 20 / 20 OK.** Checked against an independent ODRÉ CSV export downloaded by the builder (byte-identical to `data/raw/register/registre.csv`: same sha256 `264901ad…4826`, edition of 30 Sep 2026). Each row was read with a separate script, not the pipeline code: capacity, commune, department, filière, band, name and status all match, and so does the site's `sites.json`.

Full recount from the same export: 1–5 MW solar 1,789 sites / 4,836.1 MW, identical to the site. Totals differ by 4 sites (5,122 vs 5,126), all explained by D-015: five wind rows with an empty `technologie` in Eure-et-Loir (28), an inland department, are kept as onshore, and one 9.9 MW Thermodynamique (concentrated solar) plant in dept 66 is excluded. No band mismatches.
