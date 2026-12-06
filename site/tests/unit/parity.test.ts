// Parity: the TypeScript maths must reproduce the Python pipeline's results within 1e-9 (SPEC §12).
// Fixture written by `uv run seuil validate` → src/lib/__fixtures__/parity.json.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { score, sizeComponent, clusterComponent, rankIds } from '../../src/lib/score';
import { flexByBand, sumBands, ceilingParams, homeReach, type FlexParams } from '../../src/lib/flex';

const path = new URL('../../src/lib/__fixtures__/parity.json', import.meta.url);
const fx = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;

describe.skipIf(!fx)('Python ↔ TypeScript parity', () => {
  const tol: number = fx?.tolerance ?? 1e-9;

  it('size and cluster components', () => {
    for (const c of fx.size_cases) expect(Math.abs(sizeComponent(c.mw) - c.expected)).toBeLessThanOrEqual(tol);
    for (const c of fx.cluster_cases) expect(clusterComponent(c.count)).toBe(c.expected);
  });

  it('scores and ranks for every weight set', () => {
    for (const set of fx.score_cases) {
      const scored = set.items.map((it: { id: string; mw: number; components: never; expected: number }) => {
        const s = score(it.components, set.weights);
        expect(Math.abs(s - it.expected)).toBeLessThanOrEqual(tol);
        return { id: it.id, mw: it.mw, score: s };
      });
      const ranks = rankIds(scored);
      for (const [id, r] of Object.entries(set.ranks)) expect(ranks.get(id)).toBe(r);
    }
  });

  it('flexibility by band, total, ceiling and home reach', () => {
    for (const c of fx.flex_cases) {
      expect(Math.abs(homeReach(fx.brands, c.selected) - c.reach_home)).toBeLessThanOrEqual(tol);
      const params = c.params as FlexParams;
      const bb = flexByBand(params, fx.profiles, c.kind, c.month, c.hour);
      for (const [b, v] of Object.entries(c.by_band)) expect(Math.abs((bb as Record<string, number>)[b] - (v as number))).toBeLessThanOrEqual(tol);
      expect(Math.abs(sumBands(bb) - c.total)).toBeLessThanOrEqual(tol);
      const ceil = flexByBand(ceilingParams(params), fx.profiles, c.kind, c.month, c.hour);
      expect(Math.abs(sumBands(ceil) - c.ceiling_total)).toBeLessThanOrEqual(tol);
    }
  });
});
