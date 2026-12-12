// Browser controller for the ranked site table on /sites-1-5mw.
// State lives in the URL query string (SPEC §8.1 deep links).
import { fetchSites } from './sites';
import { fromQuery, writeUrl } from './urlstate';
import { defaultListState, filterSites, rankSites, pageOf, weightsOf, csvRows, CSV_COLUMNS, type ListState, type Ranked } from './siteList';
import { toCsv, downloadText } from './csv';
import { fmtInt, fmtMW, yearOf, DASH } from './format';
import type { Site, BandId } from './types';

export interface ListOptions {
  bands: BandId[];
  onChange?: (sites: Site[], state: ListState) => void;
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const RULE_CHIP: Record<string, [string, string]> = {
  focus: ['From 1 Mar 2027', ''],
  mid: ['In force since 1 Dec 2026', 'chip-dark'],
  large: ['Already covered', 'chip-grey'],
};

function chip(band: string): string {
  const [t, c] = RULE_CHIP[band] ?? ['Not covered', 'chip-outline'];
  return `<span class="chip chip-sm ${c}">${t}</span>`;
}

function rowHtml(r: Ranked, i: number, state: ListState): string {
  const s = r.site;
  const w = weightsOf(state);
  const tot = w.size + w.sun + w.cluster || 1;
  const mwPct = Math.min(100, (s.mw / (s.band === 'focus' ? 5 : s.band === 'mid' ? 10 : 100)) * 100);
  const scorePct = r.score ?? 0;
  // Details panel (F-044, D-077): one block per score part (points out of 100, a bar, what it means, how much it adds),
  // under a line that sums the parts to the score. It slides open; closed, it takes no space and is inert.
  const parts: [string, number, number, string][] = [
    ['Size', w.size / tot, s.s_size ?? 0, `${fmtMW(s.mw, { dp: 2 })} MW, on a scale from 1 MW (0) to 5 MW (100).`],
    ['Sun', w.sun / tot, s.s_sun ?? 0, `${esc(s.dept_name)} produces ${fmtInt(s.yield_kwh_kwp)} kWh a year per kW of panels, ranked against the 94 mainland departments.`],
    ['Cluster', w.cluster / tot, s.s_cluster ?? 0, `${fmtInt(s.cluster_n)} other solar site${s.cluster_n === 1 ? '' : 's'} of 1 MW or more within 15 km (10 points each, up to 100).`],
  ];
  const why =
    r.score === null
      ? ''
      : `<tr class="why-row" id="why-${i}"><td colspan="9" class="full"><div class="why-anim"><div class="why-inner" inert>
        <div class="why-panel">
          <p class="why-head">Score <strong>${r.score.toFixed(1)}</strong> = ${parts.map(([k, wt, c]) => `<span class="nowrap">${(wt * c).toFixed(1)} from ${k.toLowerCase()}</span>`).join(' + ')}</p>
          <div class="why-parts">
            ${parts.map(([k, wt, c, d]) => `<div class="why-part">
              <p class="why-k"><span>${k}</span><span class="why-w">weight ${wt.toFixed(2)}</span></p>
              <p class="why-v"><strong>${fmtInt(c)}</strong><span>/100</span></p>
              <span class="why-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, c))}%"></i></span>
              <p class="why-d">${d}</p>
            </div>`).join('')}
          </div>
          <p class="why-foot">Sources: national register (MW, commune), PVGIS (yield). Location approximate (commune centre).</p>
        </div>
      </div></div></td></tr>`;
  // The whole row opens its details (F-038); the "Why?" button stays as the keyboard and screen-reader control.
  return `<tr${r.score === null ? '' : ` class="row-expandable" data-row="${i}"`}>
    <td class="num" data-label="Rank">${r.rank}</td>
    <td class="card-title" data-label="Site"><span style="color:var(--ink);font-weight:500">${esc(s.name)}</span>${s.tech === 'wind_onshore' ? ' <span class="chip chip-sm chip-outline">Wind</span>' : ''}<br><span class="small muted">${esc(s.commune)}</span></td>
    <td data-label="Department" class="dept-cell"><a class="prose-link" href="/departments/${esc(s.dept)}">${esc(s.dept_name)}</a> <span class="small muted">${esc(s.dept)}</span></td>
    <td class="num" data-label="MW"><span class="bar-cell">${fmtMW(s.mw, { dp: 2 })}<span class="slim-bar"><i style="width:${mwPct}%"></i></span></span></td>
    <td class="num" data-label="Score"><span class="bar-cell">${r.score === null ? DASH : r.score.toFixed(1)}<span class="slim-bar coral"><i style="width:${scorePct}%"></i></span></span></td>
    <td class="num" data-label="Commissioned">${yearOf(s.commissioned)}</td>
    <td class="num" data-label="Cluster">${s.cluster_size ?? DASH}</td>
    <td data-label="Rule" style="white-space:nowrap">${chip(s.band)}</td>
    <td data-label="" class="full">${r.score === null ? '' : `<button type="button" class="why-btn" aria-expanded="false" aria-controls="why-${i}" data-why="${i}">Why?<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`}</td>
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

  // Changing page keeps the pager under the pointer instead of jumping to the top of the list (F-043, D-076).
  const turn = (page: number) => {
    const pager = $('pg-label')?.closest('nav');
    const before = pager?.getBoundingClientRect().top ?? 0;
    state.page = page;
    update();
    const after = pager?.getBoundingClientRect().top ?? 0;
    if (after !== before) window.scrollBy({ top: after - before, behavior: 'instant' as ScrollBehavior });
  };
  $('pg-prev')?.addEventListener('click', () => turn(Math.max(1, state.page - 1)));
  $('pg-next')?.addEventListener('click', () => turn(state.page + 1));

  let all: Site[] = [];
  let ranked: Ranked[] = [];
  table.addEventListener('click', (e) => {
    const target = e.target as Element;
    const tr = target.closest<HTMLTableRowElement>('tr[data-row]');
    if (!tr || (target.closest('a') && !target.closest('[data-why]'))) return; // links keep working
    if (window.getSelection()?.toString()) return; // selecting text isn't a click
    const btn = tr.querySelector<HTMLButtonElement>('[data-why]');
    const row = document.getElementById(`why-${tr.dataset.row}`);
    if (!btn || !row) return;
    const open = !row.classList.contains('open');
    row.classList.toggle('open', open);
    row.querySelector('.why-inner')?.toggleAttribute('inert', !open);
    btn.setAttribute('aria-expanded', String(open));
    tr.classList.toggle('is-open', open);
  });
  $('dl-filtered')?.addEventListener('click', () => {
    const csv = toCsv(CSV_COLUMNS, csvRows(ranked, weightsOf(state)));
    downloadText('french-solar-curtailment-sites-1-5mw-filtered.csv', csv);
  });

  function update() {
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
      table.innerHTML = `<div style="overflow-x:auto;position:relative"><table class="data-table cards"><thead><tr><th class="num">Rank</th><th>Site</th><th>Dept</th><th class="num">MW</th><th class="num">Score</th><th class="num">Year</th><th class="num">Cluster</th><th>Rule</th><th><span class="sr-only">Details</span></th></tr></thead><tbody>${pg.rows.map((r, i) => rowHtml(r, i, state)).join('')}</tbody></table></div>`;
    }
    table.setAttribute('aria-busy', 'false');
    writeUrl(state, defaults);
    opts.onChange?.(filtered, state);
  }

  try {
    all = await fetchSites();
  } catch (err) {
    table.innerHTML = `<p class="note coral">Couldn't load the site list (${esc((err as Error).message)}). The full list is in <a class="prose-link" href="/data/sites.csv">sites.csv</a>.</p>`;
    return;
  }
  update();
}
