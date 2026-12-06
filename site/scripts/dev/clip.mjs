// Dev helper: screenshot one element at a given viewport width.
import { chromium } from '@playwright/test';
const [out, route, selector, width = '375'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 900 } });
await p.goto('http://localhost:4321' + route); await p.waitForLoadState('networkidle'); await p.waitForTimeout(300);
await p.locator(selector).first().screenshot({ path: out });
await b.close();
