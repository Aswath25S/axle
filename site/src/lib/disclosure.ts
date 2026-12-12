// Smooth open and close for every <details class="disclosure"> (F-050, D-081). The content after <summary> is
// wrapped once, then its height and opacity are animated with the Web Animations API, so it works the same in every
// browser. Reduced-motion users get the native instant toggle.
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
const DURATION = 320;

export function initDisclosures(root: ParentNode = document): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.querySelectorAll<HTMLDetailsElement>('details.disclosure:not([data-smooth])').forEach((d) => {
    const summary = d.querySelector<HTMLElement>(':scope > summary');
    if (!summary) return;
    d.dataset.smooth = '';
    const body = document.createElement('div');
    body.className = 'disclosure-body';
    while (summary.nextSibling) body.appendChild(summary.nextSibling);
    d.appendChild(body);
    let anim: Animation | null = null;

    const run = (from: number, to: number, done: () => void) => {
      anim?.cancel();
      body.style.overflow = 'hidden';
      anim = body.animate([{ height: `${from}px`, opacity: from ? 1 : 0 }, { height: `${to}px`, opacity: to ? 1 : 0 }], { duration: DURATION, easing: EASE });
      anim.onfinish = () => { body.style.overflow = ''; anim = null; done(); };
      anim.oncancel = () => { body.style.overflow = ''; };
    };

    summary.addEventListener('click', (e) => {
      if (reduce.matches) return;
      e.preventDefault();
      const current = body.getBoundingClientRect().height;
      if (d.open && !d.classList.contains('is-closing')) {
        d.classList.add('is-closing');
        run(current, 0, () => { d.open = false; d.classList.remove('is-closing'); });
      } else {
        d.classList.remove('is-closing');
        d.open = true;
        const full = body.scrollHeight;
        run(anim ? current : 0, full, () => {});
      }
    });
  });
}
