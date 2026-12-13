# Next steps: polish locally, then deploy on Vercel

This is the hand-off from the build session (6 Dec 2026). M0–M6 are built, tested and pushed to origin/main.

**The plan:** run the site locally and do about 10–12 polish iterations. Only then do the final checks and deploy on Vercel (M7).

Read this file first in a new session, then `docs/PROGRESS.md`.

Background:
- `docs/FACT_CHECK.md` is the independent audit.
- `docs/DECISIONS.md` lists every judgement call (D-001 to D-040).

| Phase | What | When |
|---|---|---|
| A | Polish iterations, local only | now, ×10–12 |
| B | Checks that can be done any time | during phase A, whenever convenient |
| C | Final checks on the finished version | after the last iteration |
| D | Deploy on Vercel | last |

---

## Phase A: polish iterations (local)

### Run the site locally
```bash
cd site
npm run dev        # http://localhost:4321, hot reload, for making changes
```
Use `npm run build && npm run preview` (also on port 4321) to see exactly what Vercel will serve. The dev server is close to it, but not identical.

To view the site on your phone on the same Wi-Fi:
1. Run `npm run dev -- --host`.
2. Open the "Network" URL it prints.

### The feedback loop: one iteration, fast (feedback-agent)
feedback-agent is installed and runs on `npm run dev` only. It is never in the build, and Vercel doesn't need it.

1. Run `cd site && npm run dev` and open http://localhost:4321 (on your phone, add `-- --host`).
2. To leave a note on part of a page:
   1. Press **Feedback** (bottom right).
   2. Click the part of the page you mean.
   3. Write what should change.
   4. Press **Save** (or ⌘ + Enter).
3. For a note about the whole page, press **Notes** → **Note on whole page**.
4. Leave as many notes as you like across pages. They're saved in `feedback/notes.json`, with a readable copy in `feedback/FEEDBACK.md`. That folder is git-ignored.
5. In Claude Code, say **"fix the feedback"** or run **`/feedback-fix`**. Claude then:
   - sorts each note;
   - opens the page at your URL and screen size;
   - fixes the issue within SPEC.md and the rules below;
   - runs the tests;
   - removes each note it has dealt with;
   - commits.
   - Notes that would break the spec or need your decision stay open, and Claude asks you about them.
6. Reload the dev site, check the result, and leave the next round of notes.

Useful commands (run in `site/`):
- `npm run feedback:open`: lists open notes.
- `npm run feedback:show`: shows the notes in full.

The buttons are hidden in automated browsers, so they never appear in Playwright tests or screenshots. If the buttons don't appear, check that `~/.feedback-agent` exists (it links to `~/Documents/Projects/feedback-agent`; run `bash install.sh` there if it's missing).

### What to change where
| To change… | Edit… | Then… |
|---|---|---|
| Page layout and copy | `site/src/pages/*.astro` | Save; the dev server reloads |
| Shared components | `site/src/components/` | Save |
| Colours, type, spacing | `site/src/styles/global.css` | Save |
| A fact, rule text or source | `data/seed/*.yaml` | `cd pipeline && uv run seuil export` |
| An assumption (capture, export share…) | `data/seed/assumptions.yaml` | `cd pipeline && uv run seuil build scores && uv run seuil export` (or `uv run seuil all`) |
| Scoring or flexibility maths | `pipeline/seuil/build/` **and** `site/src/lib/` (they must match) | `uv run seuil all`, then `npx vitest run` (parity check) |

### At the end of each iteration
```bash
cd site
npx astro check            # expect 0 errors
npx vitest run             # expect 11/11
npm run build
npx playwright test        # expect 34/34 (375 px and 1440 px, no sideways scroll, no console errors)
```
**Stop `npm run dev` before running Playwright.** Both use port 4321, and Playwright reuses whatever server is already there. With the dev server still running, Playwright would test the dev version instead of the build.
Then commit with a short message, e.g. "Polish 3: tighter Home hero, clearer Routes table".

Two helpers are useful for reviewing a version. Both need the site running on port 4321:
- `node scripts/dev/shots.mjs <folder> / /rule /routes`: full-page screenshots at 375 px and 1440 px.
- `node scripts/dev/overflow.mjs 375 /routes`: lists anything sticking out past the screen edge.

In Claude Code, `/polish-review` audits the running site against UI polish rules. It works well alongside your own feedback notes.

### Rules to keep while polishing
These come from SPEC §0 and are easy to break by accident:
- Never invent data. Every number comes from `site/public/data/`, and every fact from a `verified: true` seed row.
- **No € values anywhere.** The one exception is the required note on /flexibility (D-033).
- No Axle logos or images. Keep the "not an Axle product" disclaimer.
- No names of individuals. Installers appear only as counts by department.
- Keep the "In scope by size" note next to every count of covered sites.
- Keep the copy cautious: sites "can be ordered to stop", never "must stop" (see Part 2).
- Fully static: no server code, no API keys. The only tracking is Vercel Web Analytics (cookieless page views, D-110).
- Record any deliberate departure from SPEC.md in `docs/DECISIONS.md` as D-041, D-042 and so on.

---

## Phase B: checks you can do any time (they don't change with polishing)

- [ ] **Read the /rule facts against Légifrance.** Two AI passes are not a human check.
  - Open `data/seed/rule.yaml`. For each field in `fields:`, open its `source_url` and confirm that the `quote` and `value` match.
  - Légifrance blocks automated download, so these texts were only read as short extracts.
  - Check these first: `stop_signal` (1 = full stop, 0 = no stop), `threshold_old` (12 MWc → 10 MWc → 1 MWc), `date_over_5mw`, `date_1_to_5mw` and `technologies`.
- [ ] **Spot-check the other seed files:**
  - `data/seed/facts.yaml` (each fact has a source URL and a recorded quote)
  - `inverter_brands.yaml`, against the two Hello Watt pages
  - `axle_partners.yaml`, against Axle's blog posts
- [ ] **Turn off anything you disagree with.** Set `verified: false` and run `uv run seuil export`; it disappears from the site.
  - Optional: change `verified_by: claude-automated` to your name on the rows you checked.
- [x] **Settle the CR-contract question.** Done 2026-12-07: the current L. 311-12 (in force since 12 Mar 2023) has 1° = purchase contract and 2° = CR, so `q_cr_contracts` is resolved (D-043).
- [x] **20-site spot-check:** `docs/SPOT_CHECK_M2.md`. Done 2026-12-06: 20/20, plus a full recount against an independent ODRÉ download.
- [ ] **Your links:** fill `{{EMAIL}}`, `{{LINKEDIN}}` and `{{GITHUB}}` in `data/seed/builder.yaml`, then run `uv run seuil export`.
- [ ] **About page:** edit the "Why I built this" draft in `site/src/pages/about.astro`.
- [ ] **Two headlines** (approve or change them):
  - **Home H1:** "Nearly 1,800 French solar sites are about to become controllable." (D-027)
  - **Routes H1:** "Axle's French partners reach at most about 6% of home solar." Only SolaX's French launch covers home solar, and its share sits inside the 6% "Other" (D-041).

---

## Phase C: final checks after the last polish iteration

Do these on the finished version, close to deploy day.

- [ ] **Refresh the data,** if a newer register export is out. The current data is as of 30 Sep 2026.
  1. `cd pipeline && uv run seuil fetch all --force`
  2. Update `REGISTER_AS_OF` in `pipeline/seuil/config.py` and the register entry in `sources.yaml`.
  3. `uv run seuil all` (D-039). All validation checks must pass.
  4. Check whether the headline numbers moved, and that the H1s still read right.
- [ ] **Re-check the claims about Axle's website.** They describe a live company website and can change any day.
  - `facts.yaml → axle_fr_no_rule`: Axle's French page and blog still don't mention France's 1 MW rule, French negative prices or 1–5 MW sites; EDF OA still appears only in the SolaX post.
  - `axle_solaredge_fr_ci` and `axle_solax_fr`: the posts are still up.
  - `axle_partners.yaml`:
    - check for new partner announcements on axle.energy/blog and /fr/blog;
    - the homepage logo wall should still show Deye, Sigenergy and GivEnergy;
    - Enphase, APsystems and Hoymiles should still not be partners.
    - A new partner changes the Routes H1 and the 6% figure.
- [ ] **Check Légifrance for any new arrêté** since 6 Dec 2026 that changes thresholds or dates.
- [ ] **Two-person, two-minute test** on the final version: `docs/HUMAN_TEST_M6.md`. Polishing changes what people take away, so run it last.
- [ ] **Full test run:**
  ```bash
  cd pipeline && uv run pytest -q          # 31/31
  cd ../site && npx astro check && npx vitest run && npm run build && npx playwright test
  ```
- [ ] **Lighthouse (mobile) on `npm run preview`:** performance ≥ 90 and accessibility ≥ 95 on every page (last results: 96–99 and 100).
- [ ] **Search the build for euro values:** `grep -rn "€" site/dist`. Only the /flexibility note should appear.
- [ ] Commit and push.

---

## Phase D: deploy on Vercel (M7)

The site is fully static: `output: 'static'`, no adapter and no server code. The data JSON is committed in `site/public/data/`, so Vercel doesn't need Python or the pipeline.

1. Import the GitHub repo into Vercel. Name the project after the site, e.g. `french-solar-curtailment`, not "axle" (D-046).
2. Project settings are in the repo (D-110), so the defaults work:
   - **Root directory:** `site` (uses `site/vercel.json`: Astro preset, `npm ci`, `npm run build`, output `dist`). Leaving it at the repo root also works (root `vercel.json` builds `site/` and serves `site/dist`).
   - **Node:** 24.x, from `engines` in `package.json`.
   - **Environment variables:** none needed.
3. `site:` in `site/astro.config.mjs` is filled from Vercel's production domain (`VERCEL_PROJECT_PRODUCTION_URL`) at build time; nothing to edit. For a custom domain, set it as the production domain in Vercel.
4. Check the deploy preview:
   - every page loads, with no console errors;
   - the CSV download works;
   - the map works on a phone;
   - an unknown path shows the site's 404 page.
5. Run Lighthouse on the live URL.
6. Check the SPEC.md M7 acceptance list:
   - a public URL with no login;
   - static output only, with no functions and no environment variables;
   - a search of the build finds no keys, and no external fetches other than `/data/` and Vercel's own `/_vercel/insights/` (same origin);
   - the snapshot date stamp is correct;
   - `README.md` explains how to re-run the pipeline.
7. Record the URL and results in `docs/PROGRESS.md`.

**Web Analytics (D-110):** the builder asked for it, overriding the spec's "no analytics". In the Vercel project, open **Analytics → Enable Web Analytics**, then redeploy. The `<Analytics />` component (`@vercel/analytics`) is in `site/src/layouts/Base.astro` and renders only in Vercel builds, so a local `npm run build` has no analytics script. After the first visits, check that page views appear, as `/routes` rather than `/routes/`.

---

## Part 2: precautions when you publish, present or quote this

1. **Always say "in scope by size", never "covered".**
   - The national register has no contract-type field, so the 1,789 solar sites of 1–5 MW include some that the rule doesn't cover (CR contracts, or no state support).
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
   - "Remote shutdowns" is pv magazine's wording, not the law's.
   - If you mention EDF OA preparing operators, attribute it to pv magazine. No primary source was found.
5. **The brand shares are a sample.**
   - They come from Hello Watt app users and cover homes only, nationally.
   - The 6% partner reach is a ceiling. Only SolaX's French launch covers home solar, and its share sits inside the 6% "Other". SolarEdge (C&I sites) and APsystems (home batteries) are French partners, but not for home solar (D-041).
   - Nothing public says which inverters the 1–5 MW sites use (the "open gap").
6. **The flexibility numbers are model outputs, not forecasts.**
   - About 1,138 MW at default settings ("a sunny May lunchtime"), of which about 562 MW is from 1–5 MW sites.
   - Present them as "about 1,100 MW at default settings".
   - No € values are shown, on purpose.
7. **This is not an Axle product.**
   - Keep the disclaimer.
   - Use no Axle logos or images.
   - Partner status comes only from Axle's public pages.
   - Never show individuals' names.
8. **Some facts are secondary-only:**
   - `edf_remote_stop` and `edf_preparing` (pv magazine)
   - `residential_2025` (pv magazine, citing Enedis and RTE)
   - the Enphase–Ensol release, read on a GlobeNewswire copy
9. **Dates.**
   - The /sites-1-5mw countdown switches automatically after 1 March 2027.
   - Around that date, check for a new arrêté.
10. **Still open,** and shown on /rule under "Still to confirm":
    - which older contract generations actually receive stop requests (legally all are covered);
    - MW vs MWc;
    - whether the 2027 budget law extends the rule below 1 MW (PLF 2027 art. 82; re-check after the Senate vote and the Conseil constitutionnel decision).
    - Resolved on 7 Dec 2026: CR contracts are not covered, and a site of exactly 5 MW is in the March group (D-043).

---

## Key numbers (as of the 30 Sep 2026 register)

| What | Value |
|---|---|
| 1–5 MW solar sites | 1,789 (4,836 MW) |
| 1–5 MW onshore wind sites | 258 (listed, not sized) |
| Sites ≥ 1 MW (in scope by size) | 5,126 (39,074 MW) |
| Sites ≥ 10 MW (before the change) | 1,825 |
| Flexibility, default | ~1,138 MW (1–5 MW: ~562 MW) |
| Flexibility ceiling | ~21,180 MW |
| Home solar Axle's French partners can reach | ≤ ~6% (SolaX only; inside "Other") |
| Top 3 micro brands (APsystems: French partner for batteries only; Enphase, Hoymiles: no public partnership) | ~69% |
