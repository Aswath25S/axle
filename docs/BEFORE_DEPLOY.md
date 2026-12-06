# Before deploy: your checklist

This is the hand-off from the build session (6 Dec 2026). M0–M6 are built, tested and pushed to origin/main. M7 (deploy) has not been started.

Read this file first in a new session, then `docs/PROGRESS.md`.

Background:
- `docs/FACT_CHECK.md` is the independent audit.
- `docs/DECISIONS.md` lists every judgement call (D-001 to D-040).

---

## Part 1: steps to do before deploying

Tick each box as you go.

### 1. Check the facts yourself
Two AI passes are not a human check.

- [ ] **Read the /rule facts against Légifrance.** Open `data/seed/rule.yaml`. For each field in `fields:`, open its `source_url` and confirm that the `quote` and `value` match.
  - Légifrance blocks automated download, so these texts were only read as short extracts.
  - Check these first: `stop_signal` (1 = full stop, 0 = no stop), `threshold_old` (12 MWc → 10 MWc → 1 MWc), `date_over_5mw`, `date_1_to_5mw` and `technologies`.
- [ ] **Spot-check `data/seed/facts.yaml`.** Each fact has a source URL and a recorded quote.
- [ ] **Spot-check `data/seed/inverter_brands.yaml`** against the two Hello Watt pages.
- [ ] **Spot-check `data/seed/axle_partners.yaml`** against Axle's blog posts.
- [ ] **Turn off anything you disagree with.** Set `verified: false` and it disappears from the site after step 5.
- [ ] **Optional:** change `verified_by: claude-automated` to your name on the rows you checked.

### 2. Settle the CR-contract question
- [ ] Read the **current** Légifrance text of Code de l'énergie, article L. 311-12. The checker could only see the 2015 version.
- [ ] If 1° is still purchase contracts (OA) and 2° is still CR (complément de rémunération), set `q_cr_contracts` → `status: resolved` in `data/seed/rule.yaml`.

### 3. Re-check the claims about Axle's website on the day you deploy
These describe a live company website and can change any day.

- [ ] **`facts.yaml → axle_fr_no_rule`:** confirm that Axle's French page and blog still don't mention France's 1 MW rule, French negative prices or 1–5 MW sites, and that EDF OA still appears only in the SolaX post.
  - If that has changed, rewrite the claim or set `verified: false`.
- [ ] **`facts.yaml → axle_solaredge_fr_ci` and `axle_solax_fr`:** confirm the posts are still up.
- [ ] **`axle_partners.yaml`:**
  - [ ] Check for new partner announcements on axle.energy/blog and /fr/blog.
  - [ ] The homepage logo wall should still show Deye, Sigenergy and GivEnergy.
  - [ ] Enphase, APsystems and Hoymiles should still not be partners.
  - A new partner changes the Routes H1 and the 6% figure.

### 4. Finish the human-only tasks
- [ ] **20-site spot-check:** `docs/SPOT_CHECK_M2.md` (~15 min). Compare each site with its ODRÉ link and tick the last column.
- [ ] **Two-person, two-minute test:** `docs/HUMAN_TEST_M6.md` (~10 min). Record the results in that file.
- [ ] **Your links:** fill `{{EMAIL}}`, `{{LINKEDIN}}` and `{{GITHUB}}` in `data/seed/builder.yaml`. The buttons stay hidden until you do.
- [ ] **About page:** edit the "Why I built this" draft in `site/src/pages/about.astro`. It's written in first person for you to rework.
- [ ] **Two headlines** (approve or change them):
  - **Home H1:** "Nearly 1,800 French solar sites are about to become controllable." The spec said "Thousands", which is false for solar (D-027).
  - **Routes H1:** "Axle's French partners reach about 6% of home solar." The spec said "under". But 6% is a minimum, so "under" would be wrong (D-032).

### 5. Rebuild and test after any change
```bash
cd pipeline
uv run seuil validate          # all checks must pass
uv run seuil export            # writes site/public/data/

cd ../site
npx astro check                # expect 0 errors
npm run build
npx vitest run                 # expect 11/11
npx playwright test            # expect 34/34 (starts its own preview server)

cd ../pipeline && uv run pytest -q   # expect 31/31
```
To refresh the register data first (the current data is as of 30 Sep 2026):
1. Run `uv run seuil fetch all --force`.
2. Update `REGISTER_AS_OF` in `pipeline/seuil/config.py` and the register entry in `sources.yaml`.
3. Run `uv run seuil all` (D-039).

Then commit and push to origin main.

### 6. Deploy (M7)
- [ ] Follow SPEC.md M7. The site is fully static: deploy `site/dist/`.
- [ ] After deploying, rerun Lighthouse on the live URL.

---

## Part 2: precautions when you publish, present or quote this

1. **Always say "in scope by size", never "covered".**
   - The national register has no contract-type field, so the 1,789 solar sites of 1–5 MW include some that the rule doesn't cover (sites on CR contracts, or with no state support).
   - Say "up to about 1,800", not "1,800 sites must…".
2. **The 1 MW and 5 MW lines are fuzzy.**
   - The register gives grid-side capacity (AC), but the rule uses panel peak capacity (MWc), which is higher.
   - Assuming panels are about 1.2× the grid figure (IEA PVPS):
     - 291 of the 1,789 sites may actually be over 5 MWc. That puts them in the December group, not March.
     - 197 sites just under 1 MW may actually be covered.
   - Treat the headline count as roughly ±15%.
3. **The rule allows stop requests; it doesn't force stops.**
   - The legal text says the buyer *may* ask (« peut demander »).
   - Today only EDF OA sends requests. CRE expects a gradual ramp-up, and other buyers (local distribution companies and approved bodies) may follow in 2027.
   - Don't imply every site will be stopped from 1 March 2027.
4. **No control device is mandated.**
   - "Remote shutdowns" is pv magazine's wording, not the law's. The arrêté only requires producers to adjust their output plan.
   - If you mention EDF OA preparing operators, attribute it to pv magazine. No primary source was found.
5. **The brand shares are a sample.**
   - They come from Hello Watt app users and cover homes only, nationally.
   - The 6% partner reach is a minimum: SolaX is a French partner, but its share is unknown.
   - Nothing public says which inverters the 1–5 MW sites use. That is the "open gap", and the site says so.
6. **The flexibility numbers are model outputs, not forecasts.**
   - About 1,138 MW at default settings ("a sunny May lunchtime"), of which about 562 MW is from 1–5 MW sites.
   - They depend on the slider assumptions. Present them as "about 1,100 MW at default settings".
   - No € values are shown, on purpose.
7. **This is not an Axle product.**
   - Keep the disclaimer.
   - Use no Axle logos or images.
   - Partner status comes only from Axle's public pages.
   - Never show individuals' names; installers appear only as counts by department.
8. **Some facts are secondary-only:**
   - `edf_remote_stop` and `edf_preparing` (pv magazine)
   - `residential_2025` (pv magazine, citing Enedis and RTE)
   - The Enphase–Ensol release, read on a GlobeNewswire copy because Enphase's site blocked access
9. **Dates.**
   - The /sites-1-5mw countdown switches automatically after 1 March 2027.
   - Around that date, check Légifrance for any new arrêté that changes thresholds or dates.
10. **Things that are still open** are shown on /rule under "Still to confirm":
    - which older contract generations are covered;
    - CR contracts, until you complete step 2;
    - MW vs MWc;
    - whether a site of exactly 5 MW falls in the December or March group.

---

## Key numbers (as of the 30 Sep 2026 register)

| What | Value |
|---|---|
| 1–5 MW solar sites | 1,789 (4,836 MW) |
| 1–5 MW onshore wind sites | 258 (listed, not sized) |
| Sites ≥ 1 MW (all covered bands) | 5,126 (39,074 MW) |
| Sites ≥ 10 MW (before the change) | 1,825 |
| Flexibility, default | ~1,138 MW (1–5 MW: ~562 MW) |
| Flexibility ceiling | ~21,180 MW |
| Axle FR partners' share of home inverters | ~6% (minimum) |
| Top 3 micro brands (none are partners) | ~69% |
