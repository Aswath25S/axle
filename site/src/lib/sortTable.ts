// Sortable table columns (F-076, D-106). A header holds <button class="th-sort" data-sort="key" data-type="num|text">;
// each row carries data-<key> values. Clicking a header sorts by it (numbers high→low first, text A→Z first);
// clicking again flips the order. aria-sort on the <th> tells screen readers the current order.
// Phones hide the header row (the table becomes cards), so an optional <select> with "key:ascending|descending" values
// drives the same sort there (D-109); the two stay in step.
export function initSortableTable(table: HTMLTableElement, select?: HTMLSelectElement | null): void {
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
    // Mark the sorted column's cells, so phone cards (no header row) show which number the list is ordered by.
    const th = buttons.find((b) => b.dataset.sort === key)?.closest('th');
    const col = th ? [...(th.parentElement as HTMLTableRowElement).cells].indexOf(th as HTMLTableCellElement) : -1;
    for (const r of sorted) [...r.cells].forEach((c, i) => c.classList.toggle('is-sorted', i === col));
    for (const b of buttons) {
      const th = b.closest('th');
      if (!th) continue;
      if (b.dataset.sort === key) th.setAttribute('aria-sort', dir);
      else th.removeAttribute('aria-sort');
    }
    if (select) {
      const v = `${key}:${dir}`;
      if ([...select.options].some((o) => o.value === v) && select.value !== v) {
        select.value = v;
        select.dispatchEvent(new Event('sort-sync')); // lets a styled dropdown (selectMenu) redraw its label
      }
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
  const pre = table.querySelector('th[aria-sort] button.th-sort') as HTMLButtonElement | null;
  if (pre) sortBy(pre.dataset.sort!, pre.dataset.type ?? 'num', pre.closest('th')!.getAttribute('aria-sort') as 'ascending' | 'descending');
  select?.addEventListener('change', () => {
    const [key, dir] = select.value.split(':') as [string, 'ascending' | 'descending'];
    const type = buttons.find((b) => b.dataset.sort === key)?.dataset.type ?? 'num';
    sortBy(key, type, dir);
  });
}
