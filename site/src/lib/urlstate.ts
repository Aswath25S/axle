// Deep-linkable state in the query string (SPEC §8.1). Pure functions so they can be unit-tested.

export type StateValue = string | number | boolean | string[] | null | undefined;
export type StateSpec = Record<string, StateValue>;

/** Serialise state to a query string, omitting values equal to their defaults. Arrays are comma-joined. */
export function toQuery(state: StateSpec, defaults: StateSpec = {}): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) {
    if (v === null || v === undefined || v === '') continue;
    if (equal(v, defaults[k])) continue;
    if (Array.isArray(v)) p.set(k, [...v].sort().join(','));
    else if (typeof v === 'boolean') p.set(k, v ? '1' : '0');
    else p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

function equal(a: StateValue, b: StateValue): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return [...a].sort().join(',') === [...b].sort().join(',');
  return a === b;
}

/** Parse a query string using `defaults` for types. Unknown or malformed values fall back to the default. */
export function fromQuery<T extends StateSpec>(search: string, defaults: T): T {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const out: StateSpec = { ...defaults };
  for (const [k, def] of Object.entries(defaults)) {
    const raw = p.get(k);
    if (raw === null) continue;
    if (Array.isArray(def)) out[k] = raw === '' ? [] : raw.split(',').filter(Boolean);
    else if (typeof def === 'number') {
      const n = Number(raw);
      out[k] = Number.isFinite(n) ? n : def;
    } else if (typeof def === 'boolean') out[k] = raw === '1' || raw === 'true';
    else out[k] = raw;
  }
  return out as T;
}

/** Clamp a number into [min, max]. */
export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Replace the current URL's query without adding history entries (browser only). */
export function writeUrl(state: StateSpec, defaults: StateSpec = {}): void {
  const q = toQuery(state, defaults);
  const url = `${location.pathname}${q}${location.hash}`;
  history.replaceState(null, '', url);
}

/** Read and merge a query parameter list; e.g. brands=enphase,hoymiles. */
export function parseList(raw: string | null): string[] {
  return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
}
