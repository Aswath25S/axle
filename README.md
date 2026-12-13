# French Solar Curtailment Map

An independent, fully static demo showing which French solar sites the new 1 MW curtailment rule makes controllable, how much flexibility they hold (MW only), and which partners and channels reach them. Built from public open data. Not affiliated with or endorsed by Axle Energy.

- Build spec: [SPEC.md](SPEC.md) · progress: [docs/PROGRESS.md](docs/PROGRESS.md) · decisions: [docs/DECISIONS.md](docs/DECISIONS.md)

## Layout

- `pipeline/` — Python pipeline (uv). Fetches open data, builds sites/profiles/scores, writes `site/public/data/`.
- `site/` — Astro static site.
- `data/seed/` — hand-entered, sourced seed files. `data/raw/` and `data/interim/` are gitignored caches.

## Run the site

From the repo root, `npm run dev`, `build`, `preview`, `test`, `test:e2e` and the `feedback:*` scripts are shortcuts for the same scripts in `site/` (root `package.json`). Install once with `npm run setup`. Or work inside `site/`:

```sh
cd site
npm install
npm run build && npm run preview   # http://localhost:4321
npm test                            # vitest (incl. Python ↔ TypeScript parity)
npm run test:e2e                    # Playwright smoke, 375 px + 1440 px (needs a build)
```

`site/scripts/dev/` holds small Playwright helpers used during development (screenshots, overflow finder).

## Deploy on Vercel

The site is static (no server code, no environment variables); the data in `site/public/data/` is committed, so Vercel needs neither Python nor the pipeline. Node 24 (`engines` in both `package.json` files).

1. Import the GitHub repo into Vercel.
2. Either set **Root Directory** to `site` (then `site/vercel.json` applies: Astro preset, `npm ci`, `npm run build`, output `dist`), or leave it at the repo root (then the root `vercel.json` installs and builds `site/` and serves `site/dist`). Nothing else to set.
3. In the project's **Analytics** tab, enable **Web Analytics**. The `<Analytics />` component from `@vercel/analytics` is in `site/src/layouts/Base.astro` and is only rendered in builds made on Vercel (`VERCEL=1`), so local builds, previews and tests carry no analytics script. It counts page views without cookies.

`site` in `astro.config.mjs` is set from Vercel's production domain at build time. Unknown paths get `404.html`.

## Run the pipeline

```sh
cd pipeline
uv sync
uv run seuil fetch all     # downloads into data/raw/ with .meta.json sidecars (cached; --force to refresh)
uv run seuil all           # fetch, build, validate (hard checks stop the run), export to site/public/data/
uv run pytest
```

PVGIS is fetched per department during `build profiles` (94 calls, rate-limited, cached).

### Refresh with a newer register

Moved here from the Method page (feedback F-052), which is now written for readers, not maintainers.

1. When RTE publishes a newer register snapshot, update its as-of date in `pipeline/seuil/config.py` (`REGISTER_AS_OF`) and `data/seed/sources.yaml`.
2. In `pipeline/`, run `uv run seuil fetch all --force`, then `uv run seuil all` (build, validate, export).
3. Review the soft checks in `site/public/data/validation.json` (hard checks stop the run), then rebuild and redeploy the static site (`npm run build` in `site/`).
