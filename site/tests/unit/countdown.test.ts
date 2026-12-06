import { describe, it, expect } from 'vitest';
import { countdown, daysUntil, parisDate } from '../../src/lib/countdown';

describe('countdown', () => {
  it('counts days before 1 March 2027 (Paris calendar)', () => {
    expect(daysUntil('2027-03-01', new Date('2026-12-05T12:00:00Z'))).toBe(86);
    const c = countdown('2027-03-01', '1 MARCH 2027', new Date('2027-02-28T12:00:00Z'));
    expect(c).toEqual({ inForce: false, days: 1, label: '1 MARCH 2027 · 1 DAY' });
  });
  it('uses the Paris date, not UTC, around midnight', () => {
    // 23:30 UTC on 28 Feb is 00:30 on 1 Mar in Paris (UTC+1 in winter)
    expect(parisDate(new Date('2027-02-28T23:30:00Z'))).toBe('2027-03-01');
    expect(countdown('2027-03-01', '1 MARCH 2027', new Date('2027-02-28T23:30:00Z')).inForce).toBe(true);
  });
  it('reads "in force since" on and after the date', () => {
    expect(countdown('2027-03-01', '1 MARCH 2027', new Date('2027-03-01T08:00:00Z')).label).toBe('IN FORCE SINCE 1 MARCH 2027');
    expect(countdown('2027-03-01', '1 MARCH 2027', new Date('2028-01-01T08:00:00Z')).inForce).toBe(true);
  });
});
