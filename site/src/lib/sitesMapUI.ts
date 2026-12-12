// Browser controller for the site map on /sites-1-5mw (moved from /pipeline, F-031, D-066).
// Draws sites as points by size band, with its own band toggles (independent of the ranked list's filters),
// and a hover/tap card per site (shared behaviour in mapPoints.ts).
import { fetchSites } from './sites';
import { makeProjection, radiusFor } from './map';
import { fmtInt } from './format';
import { attachPointCard } from './mapPoints';
import type { Site } from './types';

const NS = 'http://www.w3.org/2000/svg';
const STYLE: Record<string, [string, number]> = { focus: ['#EF4B45', 0.85], mid: ['#4B5563', 0.8], large: ['#C4C8CE', 0.9] };
const ORDER: Record<string, number> = { large: 0, mid: 1, focus: 2 };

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
      frag.appendChild(c);
    });
    layer.replaceChildren(frag);
    cards?.hide();
    if (count) count.textContent = `${fmtInt(shown.length)} site${shown.length === 1 ? '' : 's'} shown`;
  }

  const cards = attachPointCard({ svg, card, siteFor: (c) => shown[Number(c.getAttribute('data-i'))] ?? null });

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
