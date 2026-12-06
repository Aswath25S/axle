// Map helpers (SPEC §9.4): D3-geo SVG from department GeoJSON, no tiles, no keys.
// The projection is fitted at build time; its parameters are passed to the client so points line up.
import { geoConicConformal, geoPath, geoArea, type GeoProjection } from 'd3-geo';

export const MAP_W = 600;
export const MAP_H = 580;

export interface ProjParams {
  scale: number;
  translate: [number, number];
}

// Lambert-like conic for France (parallels as in Lambert-93).
function base(): GeoProjection {
  return geoConicConformal().parallels([44, 49]).rotate([-3, 0]).center([0, 46.5]);
}

export function makeProjection(p: ProjParams): GeoProjection {
  return base().scale(p.scale).translate(p.translate);
}

type Geo = { type: string; features: { type: string; properties: Record<string, string>; geometry: { type: string; coordinates: unknown } }[] };

/** d3-geo wants clockwise exterior rings; GeoJSON (RFC 7946) is counter-clockwise. Reverse rings when a feature covers more than a hemisphere. */
export function rewind<T extends Geo>(geo: T): T {
  for (const f of geo.features) {
    if (geoArea(f as never) > 2 * Math.PI) {
      const g = f.geometry;
      if (g.type === 'Polygon') (g.coordinates as number[][][]).forEach((r) => r.reverse());
      if (g.type === 'MultiPolygon') (g.coordinates as number[][][][]).forEach((p) => p.forEach((r) => r.reverse()));
    }
  }
  return geo;
}

export function fitProjection(geo: Geo, w = MAP_W, h = MAP_H, pad = 8): ProjParams {
  const p = base().fitExtent([[pad, pad], [w - pad, h - pad]], geo as never);
  const t = p.translate();
  return { scale: p.scale(), translate: [t[0], t[1]] };
}

export function pathFor(p: GeoProjection) {
  return geoPath(p);
}

/** Five-step sequential blue (--blue-soft → --blue-strong). Index 0 is used for zero. */
export const BLUES = ['#F1F5F8', '#D3EDFB', '#9FD7F5', '#5BB7E6', '#2B93CB', '#0870A6'];

/** Quantile thresholds over positive values → 5 classes. */
export function thresholdsFor(values: number[]): number[] {
  const v = values.filter((x) => x > 0).sort((a, b) => a - b);
  if (!v.length) return [1, 2, 3, 4];
  const q = (p: number) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  const t = [q(0.2), q(0.4), q(0.6), q(0.8)];
  return t.map((x) => (x >= 100 ? Math.round(x / 10) * 10 : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10));
}

export function colorFor(value: number, thresholds: number[]): string {
  if (!(value > 0)) return BLUES[0];
  let i = 0;
  while (i < thresholds.length && value >= thresholds[i]) i++;
  return BLUES[i + 1];
}

/** Point radius for a site: √MW, capped. */
export function radiusFor(mw: number, band: string): number {
  if (band === 'large') return 1.6;
  const r = 1.1 + Math.sqrt(Math.max(0, mw)) * 0.95;
  return Math.min(4.2, r);
}
