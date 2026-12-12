// Site-styled dropdown for a native <select> (F-041, D-073).
// The native select stays in the page as the source of truth (form value, URL state, 'change' events); it is hidden
// and replaced on screen by a button and a list that always opens below it, in the site's type and colours.
// Keyboard: Enter, Space or the arrow keys open it; arrows, Home and End move; Enter or Space picks; Escape or Tab
// closes; typing jumps to the first option starting with those letters.

let uid = 0;

export function enhanceSelect(select: HTMLSelectElement): { sync: () => void } {
  const id = `sm-${++uid}`;
  const wrap = document.createElement('div');
  wrap.className = 'sm';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'select sm-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', `${id}-list`);
  const label = select.closest('label')?.querySelector('.field-label')?.textContent?.trim();
  const list = document.createElement('ul');
  list.className = 'sm-list';
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  if (label) list.setAttribute('aria-label', label);
  list.hidden = true;

  const opts = [...select.options];
  const items = opts.map((o, i) => {
    const li = document.createElement('li');
    li.id = `${id}-${i}`;
    li.setAttribute('role', 'option');
    li.className = 'sm-opt';
    li.textContent = o.textContent;
    li.dataset.i = String(i);
    list.appendChild(li);
    return li;
  });

  // The button goes first inside the <label>, so clicking the label text opens the list.
  select.before(wrap);
  wrap.append(btn, list);
  select.classList.add('sm-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  if (label) btn.setAttribute('aria-label', `${label}: ${select.selectedOptions[0]?.textContent ?? ''}`);

  let active = select.selectedIndex;
  let typed = '';
  let typedAt = 0;

  const sync = () => {
    const i = select.selectedIndex;
    btn.textContent = opts[i]?.textContent ?? '';
    if (label) btn.setAttribute('aria-label', `${label}: ${btn.textContent}`);
    items.forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
  };
  const setActive = (i: number) => {
    active = Math.max(0, Math.min(items.length - 1, i));
    items.forEach((li, k) => li.classList.toggle('is-active', k === active));
    list.setAttribute('aria-activedescendant', items[active].id);
    const li = items[active];
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
  };
  const open = () => {
    if (!list.hidden) return;
    document.dispatchEvent(new CustomEvent('sm:open', { detail: wrap }));
    list.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    setActive(select.selectedIndex);
    list.focus({ preventScroll: true });
  };
  const close = (focusBtn = true) => {
    if (list.hidden) return;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focusBtn) btn.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    if (i !== select.selectedIndex) {
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    sync();
    close();
  };

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    list.hidden ? open() : close();
  });
  btn.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
  });
  list.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowDown') setActive(active + 1);
    else if (k === 'ArrowUp') setActive(active - 1);
    else if (k === 'Home') setActive(0);
    else if (k === 'End') setActive(items.length - 1);
    else if (k === 'PageDown') setActive(active + 8);
    else if (k === 'PageUp') setActive(active - 8);
    else if (k === 'Enter' || k === ' ') pick(active);
    else if (k === 'Escape') close();
    else if (k === 'Tab') { close(false); return; }
    else if (k.length === 1 && /\S/.test(k)) {
      const now = Date.now();
      typed = now - typedAt > 700 ? k.toLowerCase() : typed + k.toLowerCase();
      typedAt = now;
      const hit = opts.findIndex((o) => (o.textContent ?? '').toLowerCase().startsWith(typed));
      const byName = hit >= 0 ? hit : opts.findIndex((o) => (o.textContent ?? '').toLowerCase().split('· ')[1]?.startsWith(typed));
      if (byName >= 0) setActive(byName);
    } else return;
    e.preventDefault();
  });
  list.addEventListener('click', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
    if (li) pick(Number(li.dataset.i));
  });
  list.addEventListener('pointermove', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
    if (li && Number(li.dataset.i) !== active) setActive(Number(li.dataset.i));
  });
  // Clicks inside the <label> but outside the button would otherwise re-open via the label's activation.
  wrap.addEventListener('click', (e) => e.preventDefault());
  document.addEventListener('pointerdown', (e) => { if (!wrap.contains(e.target as Node)) close(false); });
  document.addEventListener('sm:open', (e) => { if ((e as CustomEvent).detail !== wrap) close(false); });
  select.addEventListener('change', sync);
  wrap.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget as Node)) close(false); });

  sync();
  return { sync };
}

export function enhanceSelects(root: ParentNode = document): void {
  root.querySelectorAll<HTMLSelectElement>('select.select:not(.sm-native)').forEach((s) => enhanceSelect(s));
}
