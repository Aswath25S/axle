// Smooth open and close for every <details class="disclosure"> (F-050, D-081). The content after <summary> is
// wrapped once, then its height and opacity are animated with the Web Animations API, so it works the same in every
// browser. Reduced-motion users get the native instant toggle.
// F-062: the duration grows with the distance travelled, and the curve starts gently, so a tall panel (the
// assumptions table is ~1,350 px) unrolls instead of filling the screen in the first frames.
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
// F-064: a little quicker (220–450 ms).
const duration = (px: number) => Math.round(Math.min(450, Math.max(220, 200 + px * 0.2)));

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
      const opening = to > from;
      anim = body.animate(
        [
          { height: `${from}px`, opacity: opening ? 0 : 1 },
          { opacity: opening ? 0.6 : 1, offset: opening ? 0.35 : 0.65 },
          { height: `${to}px`, opacity: opening ? 1 : 0 },
        ],
        { duration: duration(Math.abs(to - from)), easing: EASE, fill: 'forwards' },
      );
      // F-064: the finish event arrives a frame late. Without fill: 'forwards' that frame showed the panel at full
      // height again just before it closed; now the end state holds until done() has run, then the effect is dropped.
      const a = anim;
      a.onfinish = () => { done(); a.cancel(); body.style.overflow = ''; if (anim === a) anim = null; };
      a.oncancel = () => { if (anim === a) body.style.overflow = ''; };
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
