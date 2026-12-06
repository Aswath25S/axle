import { describe, it, expect } from 'vitest';
import { toQuery, fromQuery, clamp, parseList } from '../../src/lib/urlstate';

const defaults = { cap_focus: 15, month: 5, kind: 'p90', brands: ['solaredge'], wind: false };

describe('URL state', () => {
  it('omits defaults and round-trips', () => {
    expect(toQuery(defaults, defaults)).toBe('');
    const state = { ...defaults, cap_focus: 30, brands: ['solaredge', 'enphase'], wind: true };
    const q = toQuery(state, defaults);
    expect(q).toBe('?cap_focus=30&brands=enphase%2Csolaredge&wind=1');
    const back = fromQuery(q, defaults);
    expect(back.cap_focus).toBe(30);
    expect(back.brands.sort()).toEqual(['enphase', 'solaredge']);
    expect(back.wind).toBe(true);
    expect(back.kind).toBe('p90');
  });
  it('falls back to defaults on malformed numbers', () => {
    expect(fromQuery('?cap_focus=abc&month=7', defaults)).toMatchObject({ cap_focus: 15, month: 7 });
  });
  it('parses empty lists and clamps', () => {
    expect(fromQuery('?brands=', defaults).brands).toEqual([]);
    expect(parseList('a, b,,c')).toEqual(['a', 'b', 'c']);
    expect(clamp(80, 0, 50)).toBe(50);
  });
});
