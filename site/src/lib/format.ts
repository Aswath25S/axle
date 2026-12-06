// Number and date formatting. Unknown values render as "—" (SPEC §0.3).

export const DASH = '—';

const nf0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** Integer with thousands separators, e.g. 1,234. */
export function fmtInt(v: number | null | undefined): string {
  return isNum(v) ? nf0.format(Math.round(v)) : DASH;
}

/** MW with sensible precision: ≥100 → 0 dp, else 1 dp. */
export function fmtMW(v: number | null | undefined, opts: { dp?: number } = {}): string {
  if (!isNum(v)) return DASH;
  const dp = opts.dp ?? (Math.abs(v) >= 100 ? 0 : 1);
  return new Intl.NumberFormat('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v);
}

/** Share 0–1 → "37%" (or with dp). */
export function fmtPct(v: number | null | undefined, dp = 0): string {
  if (!isNum(v)) return DASH;
  return `${(v * 100).toFixed(dp)}%`;
}

export function fmt1(v: number | null | undefined): string {
  return isNum(v) ? nf1.format(v) : DASH;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export function monthShort(m: number): string {
  return MONTHS[m - 1] ?? DASH;
}

/** ISO date (YYYY-MM-DD) → "30 Sep 2026". */
export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return DASH;
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return DASH;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** ISO date → "30 SEP 2026" for mono stamps. */
export function fmtDateMono(iso: string | null | undefined): string {
  return fmtDate(iso).toUpperCase();
}

export function yearOf(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 4) : DASH;
}

export function hourLabel(h: number): string {
  return `${String(h).padStart(2, '0')}:00`;
}
