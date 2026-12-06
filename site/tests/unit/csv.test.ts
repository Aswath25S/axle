import { describe, it, expect } from 'vitest';
import { toCsv, csvCell, BOM } from '../../src/lib/csv';

describe('CSV export', () => {
  it('writes a BOM, header and escaped rows', () => {
    const csv = toCsv(['id', 'name', 'mw'], [
      { id: 'A1', name: 'Ferme "Soleil", Nord', mw: 2.5 },
      { id: 'B2', name: 'Confidentiel', mw: null },
    ]);
    expect(csv.startsWith(BOM)).toBe(true);
    const lines = csv.slice(1).trimEnd().split('\r\n');
    expect(lines[0]).toBe('id,name,mw');
    expect(lines[1]).toBe('A1,"Ferme ""Soleil"", Nord",2.5');
    expect(lines[2]).toBe('B2,Confidentiel,');
  });
  it('handles non-finite numbers as empty', () => {
    expect(csvCell(NaN)).toBe('');
    expect(csvCell('Saint-Étienne')).toBe('Saint-Étienne');
  });
});
