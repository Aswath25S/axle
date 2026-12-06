// Priority score for 1–5 MW sites (SPEC §5.4). MIRRORS pipeline/seuil/build/scoring.py.
// The score ranks who to approach first. It is not a revenue estimate.

export interface Weights {
  size: number;
  sun: number;
  cluster: number;
}
export interface Components {
  size: number;
  sun: number;
  cluster: number;
}

/** Round half up to 1 decimal, identically to Python's floor(x * 10 + 0.5) / 10. */
export function round1(x: number): number {
  return Math.floor(x * 10 + 0.5) / 10;
}

/** size: linear within the band, (MW − 1) / (5 − 1) × 100, clamped to 0–100. */
export function sizeComponent(mw: number, minMw = 1, maxMw = 5): number {
  const v = ((mw - minMw) / (maxMw - minMw)) * 100;
  return Math.min(100, Math.max(0, v));
}

/** cluster: min(100, count × 10), count = other solar sites ≥ 1 MW within the radius. */
export function clusterComponent(count: number): number {
  return Math.min(100, count * 10);
}

/** Weighted score. Weights are normalised by their sum (defaults sum to 1, so this is Σ w × c). */
export function score(c: Components, w: Weights): number {
  const total = w.size + w.sun + w.cluster;
  if (total <= 0) return 0;
  const raw = (w.size * c.size + w.sun * c.sun + w.cluster * c.cluster) / total;
  return round1(raw);
}

export interface Rankable {
  id: string;
  mw: number;
  score: number;
}

/** Rank by score desc, then MW desc, then id asc. Returns id → rank (1-based). */
export function rankIds<T extends Rankable>(items: T[]): Map<string, number> {
  const sorted = [...items].sort((a, b) => b.score - a.score || b.mw - a.mw || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const out = new Map<string, number>();
  sorted.forEach((it, i) => out.set(it.id, i + 1));
  return out;
}
