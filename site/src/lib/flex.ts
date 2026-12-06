// Flexibility maths (SPEC §6). MIRRORS pipeline/seuil/build/flex.py — keep the two identical.
// Results are MW, never €.
//
//   flex_MW[b][m][h] = installed_MW[b] × profile_k[b][m][h] × export_share[b] × reach[b] × capture[b]

import type { BandId, Matrix } from './types';

export const SIZED_BANDS: BandId[] = ['focus', 'mid', 'large', 'commercial', 'home'];

export interface BandParams {
  installed_mw: number;
  export_share: number;
  reach: number;
  capture: number;
}
export type FlexParams = Partial<Record<BandId, BandParams>>;
export type Profiles = Partial<Record<BandId, { mean: Matrix; p90: Matrix }>>;
export type ProfileKind = 'mean' | 'p90';

/** flex_MW for one band at one (month 1–12, hour 0–23). */
export function flexBandAt(p: BandParams, profileValue: number): number {
  return p.installed_mw * profileValue * p.export_share * p.reach * p.capture;
}

/** Full [12][24] matrix of flex MW for one band. */
export function flexBandMatrix(p: BandParams, profile: Matrix): Matrix {
  return profile.map((row) => row.map((v) => flexBandAt(p, v)));
}

/** MW per band at a given month (1–12) and hour (0–23). Bands without a profile or params are skipped. */
export function flexByBand(
  params: FlexParams,
  profiles: Profiles,
  kind: ProfileKind,
  month: number,
  hour: number,
): Partial<Record<BandId, number>> {
  const out: Partial<Record<BandId, number>> = {};
  for (const b of SIZED_BANDS) {
    const p = params[b];
    const prof = profiles[b]?.[kind];
    if (!p || !prof) continue;
    out[b] = flexBandAt(p, prof[month - 1][hour]);
  }
  return out;
}

/** Sum of MW over bands, in SIZED_BANDS order (fixed order keeps float sums identical to Python). */
export function sumBands(byBand: Partial<Record<BandId, number>>): number {
  let s = 0;
  for (const b of SIZED_BANDS) if (byBand[b] !== undefined) s += byBand[b] as number;
  return s;
}

/** Same calculation with reach = capture = 100%: "if everyone joined". */
export function ceilingParams(params: FlexParams): FlexParams {
  const out: FlexParams = {};
  for (const b of SIZED_BANDS) {
    const p = params[b];
    if (p) out[b] = { ...p, reach: 1, capture: 1 };
  }
  return out;
}

/** Home reach = sum of shares of the selected inverter brands (0–1). */
export function homeReach(brands: { id: string; share: number | null }[], selected: string[]): number {
  const set = new Set(selected);
  let s = 0;
  for (const b of brands) if (set.has(b.id) && typeof b.share === 'number') s += b.share;
  return Math.min(1, s);
}
