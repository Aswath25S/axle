// Countdown to a rule date, computed client-side (SPEC §8.2 Home). Dates are calendar days in Europe/Paris.

/** Calendar date (YYYY-MM-DD) of `now` in Europe/Paris. */
export function parisDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Whole days from today's Paris date to `target` (0 on the day, negative after). */
export function daysUntil(target: string, now: Date = new Date()): number {
  return dayNumber(target) - dayNumber(parisDate(now));
}

export interface CountdownState {
  inForce: boolean;
  days: number;
  label: string;
}

/** Label for the countdown chip, e.g. "1 MARCH 2027 · 86 DAYS" or "IN FORCE SINCE 1 MARCH 2027". */
export function countdown(target: string, targetLabel: string, now: Date = new Date()): CountdownState {
  const days = daysUntil(target, now);
  if (days <= 0) return { inForce: true, days, label: `IN FORCE SINCE ${targetLabel}` };
  return { inForce: false, days, label: `${targetLabel} · ${days} DAY${days === 1 ? '' : 'S'}` };
}
