import { test, expect, type Page } from '@playwright/test';

const ROUTES = ['/', '/rule', '/sites-1-5mw', '/flexibility', '/routes', '/method', '/about', '/departments/13', '/departments/75'];

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

for (const route of ROUTES) {
  test(`loads ${route} without console errors or overflow`, async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(1);
    await expect(page.getByText('Mock data')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('1–5 MW: weight sliders re-rank the list', async ({ page }) => {
  await page.goto('/sites-1-5mw');
  const names = page.locator('#list-table tbody tr:not(.why-row) .card-title');
  await expect(names.first()).toBeVisible();
  const top5 = async () => (await names.allTextContents()).slice(0, 5).join('|');
  const before = await top5();
  await page.locator('#w_size').fill('0');
  await page.locator('#w_cluster').fill('0');
  await expect(page).toHaveURL(/w_size=0/);
  await expect.poll(top5).not.toBe(before);
});

test('1–5 MW: filtered CSV downloads', async ({ page }) => {
  await page.goto('/sites-1-5mw?dept=13');
  await expect(page.locator('#list-table tbody tr').first()).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#dl-filtered').click()]);
  const path = await dl.path();
  const text = await (await import('node:fs/promises')).readFile(path, 'utf8');
  const lines = text.trim().split(/\r?\n/);
  expect(lines.length).toBeGreaterThan(1);
  expect(text.charCodeAt(0)).toBe(0xfeff);
  const shown = Number(((await page.locator('#list-count').textContent()) ?? '').replace(/[^0-9]/g, ''));
  expect(lines.length - 1).toBe(shown);
  const deptCol = lines[0].replace(/^\uFEFF/, '').split(',').indexOf('dept');
  expect(deptCol).toBeGreaterThan(-1);
});

test('1–5 MW sites: the map draws points, a band toggle adds sites, and a tap shows a site card', async ({ page, hasTouch }) => {
  await page.goto('/sites-1-5mw');
  const pts = page.locator('#sites-map g.points circle');
  await expect.poll(async () => pts.count()).toBeGreaterThan(1000);
  const before = await pts.count();
  await page.locator('[data-map-band="mid"]').click();
  await expect.poll(async () => pts.count()).toBeGreaterThan(before);
  const target = pts.nth(50);
  if (hasTouch) await target.tap({ force: true });
  else await target.click({ force: true });
  await expect(page.locator('#map-card')).toBeVisible();
});

test('Every count carries an "in scope by size" note on the 1–5 MW page', async ({ page }) => {
  await page.goto('/sites-1-5mw');
  await expect(page.getByText(/in scope by size/i).first()).toBeVisible();
});

test('Routes: ticking Enphase updates the dot grid and the URL', async ({ page }) => {
  await page.goto('/routes');
  const coral = page.locator('#dots-selected .dot.coral');
  await expect(coral).toHaveCount(0);
  await page.locator('.brand-cb[value="enphase"]').check();
  await expect(page).toHaveURL(/brands=enphase/);
  await expect(coral).toHaveCount(37);
  await expect(page.locator('#reach-selected')).toHaveText('43%');
});

test('Flexibility: moving the 1–5 MW capture slider changes the headline', async ({ page }) => {
  await page.goto('/flexibility');
  const total = page.locator('#flex-total');
  const before = await total.textContent();
  await page.locator('#cap-focus').fill('40');
  await expect(page).toHaveURL(/cap_focus=40/);
  await expect(total).not.toHaveText(before as string);
});

test('1–5 MW: after 1 March 2027 the H1 stops counting down', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-02T12:00:00+01:00'));
  await page.goto('/sites-1-5mw');
  await expect(page.locator('h1')).toContainText('can be ordered to stop since 1 March 2027');
  await expect(page.locator('[data-days-chip]')).toBeHidden();
  await page.goto('/');
  await expect(page.locator('[data-countdown]')).toContainText(/in force since 1 march 2027/i);
});

test('Maps: a hovered site card goes away when the mouse leaves the map (F-033)', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'mouse hover only');
  for (const [url, svg] of [['/sites-1-5mw', '#sites-map'], ['/departments/13', '#dept-map']]) {
    await page.goto(url);
    const pt = page.locator(`${svg} g.points circle`).nth(3);
    await expect.poll(async () => page.locator(`${svg} g.points circle`).count()).toBeGreaterThan(3);
    await pt.scrollIntoViewIfNeeded();
    await pt.hover({ force: true });
    await expect(page.locator('#map-card')).toBeVisible();
    await page.mouse.move(2, 2);
    await expect(page.locator('#map-card')).toBeHidden();
    await expect(page.locator(`${svg} g.points circle.is-active`)).toHaveCount(0);
  }
});

test('1–5 MW list: clicking a row opens its details without moving the columns (F-038)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop table layout');
  await page.goto('/sites-1-5mw');
  const row = page.locator('#list-table tr[data-row]').first();
  await expect(row).toBeVisible();
  const widths = () => page.locator('#list-table thead th').evaluateAll((ths) => ths.map((th) => Math.round(th.getBoundingClientRect().width)));
  const before = await widths();
  await row.locator('td').nth(1).click();
  await expect(page.locator('#why-0')).toHaveClass(/open/);
  await expect(page.locator('#why-0 .why-part').first()).toBeVisible();
  await page.waitForTimeout(350);
  expect(await widths()).toEqual(before);
  await row.locator('td').nth(1).click();
  await expect(page.locator('#why-0')).not.toHaveClass(/open/);
  await expect(page.locator('#why-0 .why-inner')).toHaveAttribute('inert', '');
});

test('1–5 MW list: the department dropdown opens below its button and filters the list (F-041)', async ({ page }) => {
  await page.goto('/sites-1-5mw');
  await expect(page.locator('#list-table tr[data-row]').first()).toBeVisible();
  const btn = page.locator('#f-dept').locator('xpath=preceding-sibling::div[contains(@class,"sm")]').locator('.sm-btn');
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  const list = page.locator('.sm-list:not([hidden])');
  await expect(list).toBeVisible();
  const [b, l] = [await btn.boundingBox(), await list.boundingBox()];
  expect(l!.y).toBeGreaterThanOrEqual(b!.y + b!.height);
  await list.getByRole('option', { name: /^13 · / }).click();
  await expect(btn).toHaveText(/13 · Bouches-du-Rhône/);
  await expect(page).toHaveURL(/dept=13/);
  await expect(page.locator('#list-table tbody tr[data-row]').first()).toContainText('Bouches-du-Rhône');
});

test('1–5 MW list: Next page keeps the pager where it was on screen (F-043)', async ({ page }) => {
  await page.goto('/sites-1-5mw');
  await expect(page.locator('#list-table tr[data-row]').first()).toBeVisible();
  const next = page.locator('#pg-next');
  await next.scrollIntoViewIfNeeded();
  const y0 = (await next.boundingBox())!.y;
  await next.click();
  await expect(page.locator('#pg-label')).toHaveText(/Page 2 of/);
  expect(Math.abs((await next.boundingBox())!.y - y0)).toBeLessThan(2);
});

test('Routes: "Clear selection" unticks every chosen brand (F-051)', async ({ page }) => {
  await page.goto('/routes?brands=enphase,huawei');
  await expect(page.locator('#dots-selected .dot.coral').first()).toBeVisible();
  await page.locator('#brands-clear').click();
  await expect(page.locator('#dots-selected .dot.coral')).toHaveCount(0);
  await expect(page).not.toHaveURL(/brands=/);
  await expect(page.locator('#brands-clear')).toBeDisabled();
});

test('Method: pipeline steps switch on click and with the arrow keys (F-053)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'tabs are shown from 768 px; phones get the full list');
  await page.goto('/method');
  await page.locator('#st-tab-3').click();
  await expect(page.locator('#st-panel-3')).toBeVisible();
  await expect(page.locator('#st-panel-0')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#st-panel-4')).toBeVisible();
  await expect(page.locator('#st-tab-4')).toBeFocused();
});

test('Disclosures open and close (smoothly) on Flexibility (F-050)', async ({ page }) => {
  await page.goto('/flexibility');
  const d = page.locator('details.disclosure').last();
  await d.locator('summary').click();
  await expect(d).toHaveAttribute('open', '');
  await expect(d.locator('.disclosure-body')).toBeVisible();
  await d.locator('summary').click();
  await expect(d).not.toHaveAttribute('open', '');
});

test('Flexibility: on a laptop the 1–5 MW slider and the total share one view (F-060)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'side-by-side layout is for laptops');
  await page.setViewportSize({ width: 1512, height: 868 });
  await page.goto('/flexibility');
  await expect(page.locator('#cap-focus')).toBeInViewport();
  await expect(page.locator('#flex-total')).toBeInViewport();
  await expect(page.locator('input[data-cap]')).toHaveCount(5); // F-078: every segment listed, no disclosure
  await page.locator('#cap-home').scrollIntoViewIfNeeded();
  await expect(page.locator('#flex-total')).toBeInViewport();
});

test('Flexibility: a band slider changes its card, its row in the total and the total; no ceiling (F-069, F-070)', async ({ page }) => {
  await page.goto('/flexibility');
  const total = await page.locator('#flex-total').textContent();
  const card = await page.locator('#mw-mid').textContent();
  await page.locator('#cap-mid').fill('40');
  await expect(page.locator('#mw-mid')).not.toHaveText(card as string);
  await expect(page.locator('#tot-mid')).toHaveText(`${await page.locator('#mw-mid').textContent()} MW`);
  await expect(page.locator('#flex-total')).not.toHaveText(total as string);
  await expect(page.getByText('if everyone joined', { exact: false })).toHaveCount(0);
});

test('Rule: before and after lead with sites and MW (F-068)', async ({ page }) => {
  await page.goto('/rule');
  await expect(page.locator('.compare-card .ba-num')).toHaveCount(4);
  await expect(page.locator('.ba-delta strong').first()).toContainText(/^\+[\d,]+ sites$/);
});

test('Routes: the installer table sorts by any column, both ways (F-076)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'table headers are hidden in the phone card layout');
  await page.goto('/routes');
  const per = () => page.$$eval('#installer-table tbody tr', (r) => r.map((x) => Number(x.dataset.per)));
  const btn = page.locator('button.th-sort[data-sort="per"]');
  await btn.click();
  let v = await per();
  expect(v).toEqual([...v].sort((a, b) => b - a));
  await expect(page.locator('#installer-table th[aria-sort="descending"]')).toContainText('Per 1,000');
  await btn.click();
  v = await per();
  expect(v).toEqual([...v].sort((a, b) => a - b));
});

test('Routes: metric buttons recolour the installer map and swap the legend (F-080)', async ({ page }) => {
  await page.goto('/routes');
  const fills = () => page.$$eval('#installer-map .map-dept', (ps) => ps.map((p) => p.getAttribute('fill')).join());
  const before = await fills();
  await page.locator('[data-metric="per"]').click();
  await expect(page.locator('[data-metric="per"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#metric-title')).toHaveText('Installers per 1,000 homes');
  await expect(page.locator('[data-legend="0"]')).toContainText('per 1,000');
  expect(await fills()).not.toBe(before);
});

test('About: the builder links are listed with captions (F-057)', async ({ page }) => {
  await page.goto('/about');
  for (const label of ['Website', 'LinkedIn', 'GitHub', 'Email', 'The role']) await expect(page.locator('.about-links dt', { hasText: label })).toBeVisible();
  await expect(page.getByText('Stack and data')).toHaveCount(0);
});

// ---- Mobile polish (D-109) ----
const phone = (page: import('@playwright/test').Page) => (page.viewportSize()?.width ?? 0) < 640;

test('Routes: tapping a brand card ticks it; the reach bar follows on phones (D-109)', async ({ page, hasTouch }) => {
  await page.goto('/routes');
  const name = page.locator('#brand-table tr.brand-row', { hasText: 'Huawei' }).locator('td.card-title');
  if (hasTouch) await name.tap();
  else await name.click();
  await expect(page.locator('.brand-cb[value="huawei"]')).toBeChecked();
  await expect(page).toHaveURL(/brands=huawei/);
  test.skip(!phone(page), 'the bottom reach bar is for phones and tablets');
  await page.locator('#brand-table tr', { hasText: 'Sofar' }).scrollIntoViewIfNeeded();
  await expect(page.locator('#reach-dock')).toHaveClass(/is-on/);
  await expect(page.locator('#dock-reach')).toHaveText(await page.locator('#reach-selected').innerText());
});

test('Routes: on phones a sort menu orders the installer cards (D-109)', async ({ page }) => {
  await page.goto('/routes');
  test.skip(!phone(page), 'laptops sort with the column headings');
  await expect(page.locator('.installer-sort .sm-btn')).toBeVisible();
  await page.selectOption('#installer-sort', 'hpi:ascending');
  const v = await page.$$eval('#installer-table tbody tr', (r) => r.map((x) => Number(x.dataset.hpi)));
  expect(v).toEqual([...v].sort((a, b) => a - b));
});

test('Routes: on touch the first tap on a department shows its numbers, not its page (D-109)', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'mouse users get the plain link');
  await page.goto('/routes');
  await page.locator('#installer-map .map-dept[data-code="13"]').tap();
  await expect(page.locator('#installer-card')).toBeVisible();
  await expect(page.locator('#installer-card')).toContainText('Bouches-du-Rhône');
  await expect(page).toHaveURL(/\/routes/);
  await page.locator('#installer-card a').tap();
  await expect(page).toHaveURL(/\/departments\/13/);
});

test('Flexibility: on phones the total stays in a bottom bar while the lower sliders move (D-109)', async ({ page }) => {
  await page.goto('/flexibility');
  test.skip((page.viewportSize()?.width ?? 0) >= 1024, 'laptops keep the totals card beside the sliders');
  await page.locator('#cap-home').scrollIntoViewIfNeeded();
  await page.locator('#cap-home').fill('5');
  await expect(page.locator('#flex-dock')).toHaveClass(/is-on/);
  await expect(page.locator('#dock-total')).toHaveText(await page.locator('#flex-total').innerText());
});

test('No ⓘ icon wraps onto a line of its own on phones (D-109)', async ({ page }) => {
  for (const path of ['/', '/rule', '/sites-1-5mw', '/routes']) {
    await page.goto(path);
    const alone = await page.$$eval('.info-glue', (gs) => gs.filter((g) => g.getBoundingClientRect().height > 40).length);
    expect(alone, path).toBe(0);
  }
});

test('1–5 MW list: the count reads "N sites match" (D-109)', async ({ page }) => {
  await page.goto('/sites-1-5mw');
  await expect(page.locator('#list-count')).toHaveText(/^[\d,]+ sites$/);
  await expect(page.locator('#list-count-sub')).toHaveText('match');
});
