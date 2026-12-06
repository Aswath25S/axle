// Dev helper: full-page screenshots of routes at 375 and 1440 px into a given folder.
import { chromium } from '@playwright/test';
const [out, ...routes] = process.argv.slice(2);
const b = await chromium.launch();
for (const w of [375, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const r of routes) {
    await p.goto('http://localhost:4321' + r); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${r.replace(/[^a-z0-9]+/gi, '_') || 'home'}_${w}.png`, fullPage: true });
  }
}
await b.close();
