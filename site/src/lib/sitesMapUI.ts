// Browser controller for the site map on /sites-1-5mw (moved from /pipeline, F-031, D-066).
// Draws sites as points by size band, with its own band toggles (independent of the ranked list's filters),
// and a hover/tap card per site.
import { fetchSites } from './sites';
import { makeProjection, radiusFor } from './map';
import { fmtInt, fmtMW, DASH } from './format';
import type { Site } from './types';

const NS = 'http://www.w3.org/2000/svg';
const STYLE: Record<string, [string, number]> = { focus: ['#EF4B45', 0.85], mid: ['#4B5563', 0.8], large: ['#C4C8CE', 0.9] };
const ORDER: Record<string, number> = { large: 0, mid: 1, focus: 2 };
const CHIP: Record<string, string> = {
  focus: '<span class="chip chip-sm">From 1 Mar 2027</span>',
  mid: '<span class="chip chip-sm chip-dark">In force since 1 Dec 2026</span>',
  large: '<span class="chip chip-sm chip-grey">Already covered</span>',
};
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function initSitesMap(svgId: string): Promise<void> {
  const svg = document.getElementById(svgId) as unknown as SVGSVGElement | null;
  if (!svg) return;
  const layer = svg.querySelector('g.points') as SVGGElement;
  const card = document.getElementById('map-card') as HTMLElement;
  const count = document.getElementById('map-count');
  const proj = makeProjection(JSON.parse(svg.dataset.proj as string));
  const toggles = [...document.querySelectorAll<HTMLButtonElement>('[data-map-band]')];
  const on = (band: string) => toggles.find((b) => b.dataset.mapBand === band)?.getAttribute('aria-pressed') === 'true';
  let all: Site[] = [];
  let shown: Site[] = [];

  function draw() {
    const wind = on('wind');
    shown = all
      .filter((s) => s.band in STYLE && on(s.band) && (wind || s.tech === 'solar') && s.lat !== null && s.lon !== null)
      .sort((a, b) => ORDER[a.band] - ORDER[b.band] || b.mw - a.mw);
    const frag = document.createDocumentFragment();
    shown.forEach((s, i) => {
      const xy = proj([s.lon as number, s.lat as number]);
      if (!xy) return;
      const c = document.createElementNS(NS, 'circle');
      const [fill, op] = STYLE[s.band];
      c.setAttribute('cx', xy[0].toFixed(1));
      c.setAttribute('cy', xy[1].toFixed(1));
      c.setAttribute('r', String(radiusFor(s.mw, s.band)));
      c.setAttribute('fill', fill);
      c.setAttribute('fill-opacity', String(op));
      c.setAttribute('stroke', '#fff');
      c.setAttribute('stroke-width', '0.5');
      c.setAttribute('data-i', String(i));
      c.style.cursor = 'pointer';
      frag.appendChild(c);
    });
    layer.replaceChildren(frag);
    card.hidden = true;
    if (count) count.textContent = `${fmtInt(shown.length)} site${shown.length === 1 ? '' : 's'} shown`;
  }

  function showCard(i: number, evt: Event) {
    const s = shown[i];
    if (!s) return;
    card.innerHTML = `<p style="color:var(--ink);font-weight:600">${esc(s.name)}</p>
      <p class="small muted">${esc(s.commune)} · ${esc(s.dept_name)} (${esc(s.dept)})</p>
      <p class="mt-2 small"><span class="mono" style="font-size:12px">${fmtMW(s.mw, { dp: 2 })} MW</span> · ${s.tech === 'solar' ? 'Solar' : 'Onshore wind'} · score ${s.score === null ? DASH : s.score.toFixed(1)}</p>
      <p class="mt-2">${CHIP[s.band] ?? ''}</p>
      <p class="mt-2 small"><a class="prose-link" href="/departments/${esc(s.dept)}">Department page →</a></p>`;
    const wrap = svg!.parentElement as HTMLElement;
    const rect = wrap.getBoundingClientRect();
    const t = (evt.target as SVGCircleElement).getBoundingClientRect();
    card.style.left = `${Math.min(rect.width - 252, Math.max(8, t.left - rect.left + 10))}px`;
    card.style.top = `${Math.min(rect.height - 150, Math.max(8, t.top - rect.top + 10))}px`;
    card.hidden = false;
  }

  layer.addEventListener('click', (e) => {
    const i = (e.target as Element).getAttribute('data-i');
    if (i !== null) { e.preventDefault(); e.stopPropagation(); showCard(+i, e); }
  });
  layer.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const i = (e.target as Element).getAttribute('data-i');
    if (i !== null) showCard(+i, e);
  });
  document.addEventListener('click', (e) => { if (!card.contains(e.target as Node) && !(e.target as Element).closest('g.points')) card.hidden = true; });
  toggles.forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    draw();
  }));

  try {
    all = await fetchSites();
  } catch {
    if (count) count.textContent = "Couldn't load the sites.";
    return;
  }
  draw();
}
