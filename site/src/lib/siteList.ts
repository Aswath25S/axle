// Client-side filtering, re-scoring and paging of sites (SPEC §8.2 /sites-1-5mw). Pure functions.
import type { Site, BandId } from './types';
import { score, rankIds, type Weights } from './score';

export interface ListState {
  [k: string]: string | number | boolean | string[];
  w_size: number; // slider values 0–100
  w_sun: number;
  w_cluster: number;
  region: string;
  dept: string;
  tech: string; // 'solar' | 'wind_onshore' | 'all'
  minmw: number;
  cl: number; // neighbours ≥ N: other solar sites ≥ 1 MW within 15 km, the score's cluster input (0 = any; D-079)
  q: string;
  page: number;
  bands: string[];
}

export const PAGE_SIZE = 25;

export function defaultListState(weights: Weights, bands: BandId[] = ['focus']): ListState {
  return {
    w_size: Math.round(weights.size * 100),
    w_sun: Math.round(weights.sun * 100),
    w_cluster: Math.round(weights.cluster * 100),
    region: '',
    dept: '',
    tech: 'solar',
    minmw: 1,
    cl: 0,
    q: '',
    page: 1,
    bands,
  };
}

export function weightsOf(s: ListState): Weights {
  return { size: s.w_size / 100, sun: s.w_sun / 100, cluster: s.w_cluster / 100 };
}

function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function filterSites(sites: Site[], s: ListState): Site[] {
  const q = norm(s.q.trim());
  const bands = new Set(s.bands);
  return sites.filter((x) => {
    if (bands.size && !bands.has(x.band)) return false;
    if (s.tech !== 'all' && x.tech !== s.tech) return false;
    if (s.region && x.region !== s.region) return false;
    if (s.dept && x.dept !== s.dept) return false;
    if (x.mw < s.minmw) return false;
    if (s.cl > 0 && !((x.cluster_n ?? 0) >= s.cl)) return false;
    if (q && !norm(`${x.name} ${x.commune} ${x.dept_name} ${x.id}`).includes(q)) return false;
    return true;
  });
}

export interface Ranked {
  site: Site;
  score: number | null;
  rank: number;
}

/** Re-score 1–5 MW sites with the given weights, then rank within the filtered set (score desc, MW desc, id asc).
 *  Sites without score components (other bands) follow, by MW desc. */
export function rankSites(sites: Site[], w: Weights): Ranked[] {
  const scored = sites.map((site) => {
    const has = site.s_size !== null && site.s_sun !== null && site.s_cluster !== null;
    const sc = has ? score({ size: site.s_size as number, sun: site.s_sun as number, cluster: site.s_cluster as number }, w) : null;
    return { site, score: sc };
  });
  const withScore = scored.filter((r) => r.score !== null);
  const without = scored.filter((r) => r.score === null).sort((a, b) => b.site.mw - a.site.mw || (a.site.id < b.site.id ? -1 : 1));
  const ranks = rankIds(withScore.map((r) => ({ id: r.site.id, mw: r.site.mw, score: r.score as number })));
  withScore.sort((a, b) => (ranks.get(a.site.id) as number) - (ranks.get(b.site.id) as number));
  return [...withScore, ...without].map((r, i) => ({ ...r, rank: i + 1 }));
}

export function pageOf<T>(rows: T[], page: number, size = PAGE_SIZE): { rows: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return { rows: rows.slice((p - 1) * size, p * size), page: p, pages };
}

export const CSV_COLUMNS = [
  'rank', 'score', 'id', 'name', 'tech', 'mw', 'band', 'rule_status', 'rule_date', 'commissioned', 'grid_operator', 'voltage',
  'commune', 'insee', 'dept', 'dept_name', 'region', 'lat', 'lon', 'loc_precision', 'yield_kwh_kwp', 'cluster_n', 'cluster_size',
  's_size', 's_sun', 's_cluster', 'w_size', 'w_sun', 'w_cluster',
];

/** Rows for the filtered CSV export, with the current weights recorded on each row. */
export function csvRows(ranked: Ranked[], w: Weights): Record<string, unknown>[] {
  return ranked.map((r) => ({
    ...r.site,
    rank: r.rank,
    score: r.score,
    w_size: w.size,
    w_sun: w.sun,
    w_cluster: w.cluster,
  }));
}
