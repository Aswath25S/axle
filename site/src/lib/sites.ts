// Client-safe helpers for the compact sites file ({columns, rows}).
import type { Site, SitesFile } from './types';

export function decodeSites(f: SitesFile): Site[] {
  return f.rows.map((r) => {
    const o: Record<string, unknown> = {};
    f.columns.forEach((c, i) => (o[c] = r[i]));
    if (o.kw === undefined && typeof o.mw === 'number') o.kw = Math.round(o.mw * 1000 * 1000) / 1000;
    return o as unknown as Site;
  });
}

let cache: Promise<Site[]> | null = null;
/** Lazy-load /data/sites.json once per page (SPEC §8.1: only on pages that need it). */
export function fetchSites(): Promise<Site[]> {
  cache ??= fetch('/data/sites.json')
    .then((r) => {
      if (!r.ok) throw new Error(`sites.json: HTTP ${r.status}`);
      return r.json() as Promise<SitesFile>;
    })
    .then(decodeSites);
  return cache;
}
