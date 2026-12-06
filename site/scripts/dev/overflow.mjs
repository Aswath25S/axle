// Dev helper: list elements that stick out past the viewport. Usage: node overflow.mjs <width> <route...>
import { chromium } from '@playwright/test';
const [w, ...routes] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: 800 } });
for (const r of routes) {
  await p.goto('http://localhost:4321' + r); await p.waitForLoadState('networkidle');
  const out = await p.evaluate(() => {
    const W = window.innerWidth; const res = [];
    for (const el of document.querySelectorAll('body *')) {
      const rc = el.getBoundingClientRect();
      if (rc.right > W + 1 && rc.width > 0) {
        const par = el.parentElement?.getBoundingClientRect();
        if (!par || par.right <= W + 1) res.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}#${el.id} right=${Math.round(rc.right)} w=${Math.round(rc.width)} :: ${(el.textContent || '').trim().slice(0, 40)}`);
      }
    }
    return { scroll: document.documentElement.scrollWidth - W, res: res.slice(0, 8) };
  });
  console.log(w, r, out);
}
await b.close();
