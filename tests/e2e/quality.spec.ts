import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES } from './routes';

test.describe('quality', () => {
  // These checks don't depend on the device profile; run them once.
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'mobile', 'run once'));

  for (const route of ROUTES) {
    test(`${route}: no horizontal overflow at 360px`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(route);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(360);
    });

    test(`${route}: no accessibility violations`, async ({ page }) => {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });

    test(`${route}: works without JavaScript`, async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('nav[aria-label="Main"] a')).toHaveCount(4);
      await ctx.close();
    });
  }

  test('every internal link resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    const queue = ['/'];
    const broken: string[] = [];
    while (queue.length) {
      const path = queue.shift()!;
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await request.get(path);
      if (res.status() !== 200) { broken.push(`${path} → ${res.status()}`); continue; }
      if (!(res.headers()['content-type'] ?? '').includes('text/html')) continue;
      await page.goto(path);
      const links = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      for (const l of links) queue.push(l.split('#')[0] || '/');
    }
    expect(broken).toEqual([]);
    expect(seen.size).toBeGreaterThan(10);
  });

  test('links that open a new tab are safe', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      const unsafe = await page.locator('a[target="_blank"]:not([rel~="noopener"])').count();
      expect(unsafe, route).toBe(0);
    }
  });
});
