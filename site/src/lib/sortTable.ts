// Sortable table columns (F-076, D-106). A header holds <button class="th-sort" data-sort="key" data-type="num|text">;
// each row carries data-<key> values. Clicking a header sorts by it (numbers high→low first, text A→Z first);
// clicking again flips the order. aria-sort on the <th> tells screen readers the current order.
export function initSortableTable(table: HTMLTableElement): void {
  const tbody = table.tBodies[0];
  if (!tbody) return;
  const buttons = [...table.querySelectorAll<HTMLButtonElement>('button.th-sort')];
  const rows = [...tbody.rows];
  const original = new Map(rows.map((r, i) => [r, i]));

  const sortBy = (key: string, type: string, dir: 'ascending' | 'descending') => {
    const sign = dir === 'ascending' ? 1 : -1;
    const val = (r: HTMLTableRowElement) => r.dataset[key] ?? '';
    const sorted = [...tbody.rows].sort((a, b) => {
      const d = type === 'num'
        ? (Number(val(a)) || 0) - (Number(val(b)) || 0)
        : val(a).localeCompare(val(b), 'fr');
      return d * sign || (original.get(a)! - original.get(b)!);
    });
    tbody.append(...sorted);
    for (const b of buttons) {
      const th = b.closest('th');
      if (!th) continue;
      if (b.dataset.sort === key) th.setAttribute('aria-sort', dir);
      else th.removeAttribute('aria-sort');
    }
  };

  for (const b of buttons) {
    b.addEventListener('click', () => {
      const key = b.dataset.sort!;
      const type = b.dataset.type ?? 'num';
      const current = b.closest('th')?.getAttribute('aria-sort');
      const dir = current ? (current === 'descending' ? 'ascending' : 'descending') : type === 'num' ? 'descending' : 'ascending';
      sortBy(key, type, dir);
    });
  }
}
