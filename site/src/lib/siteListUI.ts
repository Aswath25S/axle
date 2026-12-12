// Browser controller for the ranked site table on /sites-1-5mw and /pipeline.
// State lives in the URL query string (SPEC §8.1 deep links).
import { fetchSites } from './sites';
import { fromQuery, writeUrl } from './urlstate';
import { defaultListState, filterSites, rankSites, pageOf, weightsOf, csvRows, CSV_COLUMNS, type ListState, type Ranked } from './siteList';
import { toCsv, downloadText } from './csv';
import { fmtInt, fmtMW, yearOf, DASH } from './format';
import type { Site, BandId } from './types';

export interface ListOptions {
  bands: BandId[];
  mode: 'priority' | 'pipeline';
  onChange?: (sites: Site[], state: ListState) => void;
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const RULE_CHIP: Record<string, [string, string]> = {
  focus: ['From 1 Mar 2027', ''],
  mid: ['In force since 1 Dec 2026', 'chip-dark'],
  large: ['Already covered', 'chip-grey'],
};
const BAND_TEXT: Record<string, string> = { focus: '1–5 MW', mid: '5–10 MW', large: '10 MW+' };

function chip(band: string): string {
  const [t, c] = RULE_CHIP[band] ?? ['Not covered', 'chip-outline'];
  return `<span class="chip chip-sm ${c}">${t}</span>`;
}

function rowHtml(r: Ranked, i: number, opts: ListOptions, state: ListState): string {
  const s = r.site;
  const w = weightsOf(state);
  const tot = w.size + w.sun + w.cluster || 1;
  const mwPct = Math.min(100, (s.mw / (s.band === 'focus' ? 5 : s.band === 'mid' ? 10 : 100)) * 100);
  const scorePct = r.score ?? 0;
  const why =
    r.score === null
      ? ''
      : `<tr class="why-row" id="why-${i}" hidden><td colspan="10" class="full" style="background:var(--surface)">
        <div class="grid gap-3 sm:grid-cols-3 small py-2">
          <div><span class="field-label">Size · weight ${(w.size / tot).toFixed(2)}</span><br><strong>${fmtInt(s.s_size)}</strong>/100 <span class="muted">from ${fmtMW(s.mw, { dp: 2 })} MW within 1–5 MW</span></div>
          <div><span class="field-label">Sun · weight ${(w.sun / tot).toFixed(2)}</span><br><strong>${fmtInt(s.s_sun)}</strong>/100 <span class="muted">${fmtInt(s.yield_kwh_kwp)} kWh/kWp/yr in ${esc(s.dept_name)} (percentile among 94 departments)</span></div>
          <div><span class="field-label">Cluster · weight ${(w.cluster / tot).toFixed(2)}</span><br><strong>${fmtInt(s.s_cluster)}</strong>/100 <span class="muted">${fmtInt(s.cluster_n)} other solar sites ≥ 1 MW within 15 km (× 10, max 100)</span></div>
        </div>
        <p class="small muted pb-2">Score = Σ weight × component, weights normalised. Source: register (MW, commune), PVGIS (yield). Location approximate (commune centre).</p>
      </td></tr>`;
  const bandCell = opts.mode === 'pipeline' ? `<td data-label="Band"><span class="chip chip-sm ${s.band === 'focus' ? 'chip-coral' : 'chip-outline'}">${BAND_TEXT[s.band] ?? s.band}</span></td>` : '';
  return `<tr>
    <td class="num" data-label="Rank">${r.rank}</td>
    <td class="card-title" data-label="Site"><span style="color:var(--ink);font-weight:500">${esc(s.name)}</span>${s.tech === 'wind_onshore' ? ' <span class="chip chip-sm chip-outline">Wind</span>' : ''}<br><span class="small muted">${esc(s.commune)}</span></td>
    <td data-label="Department" style="white-space:nowrap"><a class="prose-link" href="/departments/${esc(s.dept)}" title="${esc(s.dept_name)}">${esc(s.dept)}</a>${opts.mode === 'pipeline' ? ` <span class="small muted hidden xl:inline">${esc(s.dept_name)}</span>` : ''}</td>
    ${bandCell}
    <td class="num" data-label="MW"><span class="bar-cell">${fmtMW(s.mw, { dp: 2 })}<span class="slim-bar"><i style="width:${mwPct}%"></i></span></span></td>
    <td class="num" data-label="Score"><span class="bar-cell">${r.score === null ? DASH : r.score.toFixed(1)}<span class="slim-bar coral"><i style="width:${scorePct}%"></i></span></span></td>
    <td class="num" data-label="Commissioned">${yearOf(s.commissioned)}</td>
    <td class="num" data-label="Cluster">${s.cluster_size ?? DASH}</td>
    <td data-label="Rule" style="white-space:nowrap">${chip(s.band)}</td>
    <td data-label="" class="full">${r.score === null ? '' : `<button type="button" class="prose-link small" style="background:none;border:0;cursor:pointer;white-space:nowrap" aria-expanded="false" aria-controls="why-${i}" data-why="${i}">Why?</button>`}</td>
  </tr>${why}`;
}

export async function initSiteList(opts: ListOptions): Promise<void> {
  const root = document.getElementById('list-root');
  if (!root) return;
  const w0 = JSON.parse(root.dataset.weights ?? '{"size":0.4,"sun":0.3,"cluster":0.3}');
  const defaults = defaultListState(w0, opts.bands);
  let state = fromQuery<ListState>(location.search, defaults);
  if (!state.bands.length) state.bands = opts.bands;
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
  const table = $('list-table') as HTMLElement;

  const bindInput = (id: string, key: keyof ListState, num = false) => {
    const el = $<HTMLInputElement | HTMLSelectElement>(id);
    if (!el) return;
    el.value = String(state[key]);
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      (state as Record<string, unknown>)[key] = num ? Number(el.value) || 0 : el.value;
      state.page = 1;
      update();
    });
  };
  bindInput('f-q', 'q');
  bindInput('f-region', 'region');
  bindInput('f-dept', 'dept');
  bindInput('f-tech', 'tech');
  bindInput('f-minmw', 'minmw', true);
  bindInput('f-cl', 'cl', true);

  const sliders = ['w_size', 'w_sun', 'w_cluster'] as const;
  const syncSlider = (id: string) => {
    const el = $<HTMLInputElement>(id);
    if (!el) return;
    el.value = String(state[id]);
    el.style.setProperty('--fill', `${(+el.value / +el.max) * 100}%`);
    const out = $(`${id}-out`);
    if (out) out.textContent = el.value;
  };
  for (const id of sliders) {
    const el = $<HTMLInputElement>(id);
    if (!el) continue;
    syncSlider(id);
    el.addEventListener('input', () => {
      (state as Record<string, unknown>)[id] = Number(el.value);
      syncSlider(id);
      update();
    });
  }
  $('reset-weights')?.addEventListener('click', () => {
    for (const id of sliders) {
      (state as Record<string, unknown>)[id] = defaults[id];
      syncSlider(id);
    }
    update();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-band-toggle]').forEach((b) => {
    const band = b.dataset.bandToggle as string;
    const sync = () => b.setAttribute('aria-pressed', String(band === 'wind' ? state.tech === 'all' : state.bands.includes(band)));
    sync();
    b.addEventListener('click', () => {
      if (band === 'wind') state.tech = state.tech === 'all' ? 'solar' : 'all';
      else state.bands = state.bands.includes(band) ? state.bands.filter((x) => x !== band) : [...state.bands, band];
      state.page = 1;
      document.querySelectorAll<HTMLButtonElement>('[data-band-toggle]').forEach((x) => {
        const bb = x.dataset.bandToggle as string;
        x.setAttribute('aria-pressed', String(bb === 'wind' ? state.tech === 'all' : state.bands.includes(bb)));
      });
      update();
    });
  });

  $('pg-prev')?.addEventListener('click', () => { state.page = Math.max(1, state.page - 1); update(true); });
  $('pg-next')?.addEventListener('click', () => { state.page += 1; update(true); });

  let all: Site[] = [];
  let ranked: Ranked[] = [];
  table.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-why]');
    if (!btn) return;
    const row = document.getElementById(`why-${btn.dataset.why}`);
    if (!row) return;
    row.hidden = !row.hidden;
    btn.setAttribute('aria-expanded', String(!row.hidden));
  });
  $('dl-filtered')?.addEventListener('click', () => {
    const csv = toCsv(CSV_COLUMNS, csvRows(ranked, weightsOf(state)));
    downloadText(`french-solar-curtailment-${opts.mode === 'priority' ? 'sites-1-5mw' : 'sites'}-filtered.csv`, csv);
  });

  function update(scroll = false) {
    const filtered = filterSites(all, state);
    ranked = rankSites(filtered, weightsOf(state));
    const pg = pageOf(ranked, state.page);
    state.page = pg.page;
    const count = $('list-count');
    if (count) count.textContent = `${fmtInt(filtered.length)} site${filtered.length === 1 ? '' : 's'}`;
    const label = $('pg-label');
    if (label) label.textContent = `Page ${pg.page} of ${pg.pages}`;
    ($('pg-prev') as HTMLButtonElement | null)?.toggleAttribute('disabled', pg.page <= 1);
    ($('pg-next') as HTMLButtonElement | null)?.toggleAttribute('disabled', pg.page >= pg.pages);
    if (!filtered.length) {
      table.innerHTML = `<div class="card p-8 mt-2"><p style="color:var(--ink)"><strong>No sites match these filters.</strong></p><p class="small muted mt-2">Try lowering the minimum MW, clearing the search, or choosing "Any" cluster size.</p></div>`;
    } else {
      const bandHead = opts.mode === 'pipeline' ? '<th>Band</th>' : '';
      table.innerHTML = `<div style="overflow-x:auto;position:relative"><table class="data-table cards"><thead><tr><th class="num">Rank</th><th>Site</th><th>Dept</th>${bandHead}<th class="num">MW</th><th class="num">Score</th><th class="num">Year</th><th class="num">Cluster</th><th>Rule</th><th><span class="sr-only">Details</span></th></tr></thead><tbody>${pg.rows.map((r, i) => rowHtml(r, i, opts, state)).join('')}</tbody></table></div>`;
    }
    table.setAttribute('aria-busy', 'false');
    writeUrl(state, defaults);
    opts.onChange?.(filtered, state);
    if (scroll) document.getElementById('list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  try {
    all = await fetchSites();
  } catch (err) {
    table.innerHTML = `<p class="note coral">Couldn't load the site list (${esc((err as Error).message)}). The full list is in <a class="prose-link" href="/data/sites.csv">sites.csv</a>.</p>`;
    return;
  }
  update();
}
