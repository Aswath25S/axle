// Shared hover/tap behaviour for site points on SVG maps (/sites-1-5mw and department pages; F-033, F-034, D-069).
// - Mouse: hovering a point outlines it and shows a site card; leaving the point or the map hides it. The other
//   points are left alone (no dimming: restyling thousands of circles on every hover made the map lag, F-036).
// - Click or tap: pins the card until a click elsewhere, so its link can be reached.
// - Coming back to the page from the browser cache resets everything, so no hover state is left stuck.
import { fmtMW, DASH } from './format';

export interface CardSite {
  name: string;
  commune: string;
  dept: string;
  dept_name: string;
  mw: number;
  tech: string;
  band: string;
  score: number | null;
}

const CHIP: Record<string, string> = {
  focus: '<span class="chip chip-sm">From 1 Mar 2027</span>',
  mid: '<span class="chip chip-sm chip-dark">In force since 1 Dec 2026</span>',
  large: '<span class="chip chip-sm chip-grey">Already covered</span>',
};
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function siteCardHtml(s: CardSite, deptLink = true): string {
  return `<p style="color:var(--ink);font-weight:600">${esc(s.name)}</p>
    <p class="small muted">${esc(s.commune)} · ${esc(s.dept_name)} (${esc(s.dept)})</p>
    <p class="mt-2 small"><span class="mono" style="font-size:12px">${fmtMW(s.mw, { dp: 2 })} MW</span> · ${s.tech === 'solar' ? 'Solar' : 'Onshore wind'} · score ${s.score === null ? DASH : s.score.toFixed(1)}</p>
    <p class="mt-2">${CHIP[s.band] ?? ''}</p>
    ${deptLink ? `<p class="mt-2 small"><a class="prose-link" href="/departments/${esc(s.dept)}">Department page →</a></p>` : ''}`;
}

export interface PointCardOptions {
  svg: SVGSVGElement;
  card: HTMLElement;
  siteFor: (circle: SVGCircleElement) => CardSite | null;
  deptLink?: boolean;
}

export interface PointCard {
  /** Outline these points; an empty list clears the highlight. */
  highlight: (circles: SVGCircleElement[]) => void;
  /** Highlight one point and show its card, as if hovered. */
  show: (circle: SVGCircleElement) => void;
  hide: () => void;
}

export function attachPointCard({ svg, card, siteFor, deptLink = true }: PointCardOptions): PointCard {
  const layer = svg.querySelector('g.points') as SVGGElement;
  const wrap = svg.parentElement as HTMLElement;
  let pinned = false;
  let timer = 0;
  let active: SVGCircleElement[] = [];

  const highlight = (circles: SVGCircleElement[]) => {
    active.forEach((c) => c.classList.remove('is-active'));
    active = circles;
    active.forEach((c) => c.classList.add('is-active'));
  };
  const hide = () => {
    clearTimeout(timer);
    pinned = false;
    card.hidden = true;
    highlight([]);
  };
  const show = (c: SVGCircleElement) => {
    const s = siteFor(c);
    if (!s) return;
    clearTimeout(timer);
    highlight([c]);
    card.innerHTML = siteCardHtml(s, deptLink);
    card.hidden = false;
    const rect = wrap.getBoundingClientRect();
    const t = c.getBoundingClientRect();
    card.style.left = `${Math.min(rect.width - card.offsetWidth - 8, Math.max(8, t.right - rect.left + 8))}px`;
    card.style.top = `${Math.min(rect.height - card.offsetHeight - 8, Math.max(8, t.top - rect.top - 8))}px`;
  };
  const hideSoon = () => {
    if (pinned) return;
    clearTimeout(timer);
    timer = window.setTimeout(hide, 180);
  };
  const circleOf = (e: Event) => (e.target as Element).closest?.('circle') as SVGCircleElement | null;

  layer.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || pinned) return;
    const c = circleOf(e);
    if (c) show(c);
  });
  layer.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const to = e.relatedTarget as Element | null;
    if (to && (to.closest('circle') || card.contains(to))) return;
    hideSoon();
  });
  layer.addEventListener('click', (e) => {
    const c = circleOf(e);
    if (!c) return;
    e.preventDefault();
    e.stopPropagation();
    show(c);
    pinned = true;
  });
  card.addEventListener('pointerenter', () => clearTimeout(timer));
  card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideSoon(); });
  // Leaving the map always clears a hover (a pinned card stays until a click elsewhere).
  wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) hide(); });
  document.addEventListener('click', (e) => {
    if (!card.contains(e.target as Node) && !(e.target as Element).closest?.('g.points')) hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) hide(); });
  return { highlight, show, hide };
}
