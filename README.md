# axle

**seuil** — an independent, fully static demo showing which French solar sites the new 1 MW curtailment rule makes controllable, how much flexibility they hold (MW only), and which partners and channels reach them. Built from public open data. Not affiliated with or endorsed by Axle Energy.

- Build spec: [SPEC.md](SPEC.md) · progress: [docs/PROGRESS.md](docs/PROGRESS.md) · decisions: [docs/DECISIONS.md](docs/DECISIONS.md)

## Layout

- `pipeline/` — Python pipeline (uv). Fetches open data, builds sites/profiles/scores, writes `site/public/data/`.
- `site/` — Astro static site.
- `data/seed/` — hand-entered, sourced seed files. `data/raw/` and `data/interim/` are gitignored caches.

## Run the site

```sh
cd site
npm install
npm run build && npm run preview   # http://localhost:4321
npm test                            # vitest
```
