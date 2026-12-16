import { test, expect } from '@playwright/test';

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('introduces Pushkar with the hero metrics', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Pushkar Sutar');
    const tiles = page.locator('.hero .metric-grid .tile');
    await expect(tiles).toHaveCount(4);
    await expect(tiles.first()).toContainText('mcp.customers');
    await expect(tiles.first()).toContainText('106+');
  });

  test('offers email and the resume PDF', async ({ page }) => {
    await expect(page.locator('.hero a[href="mailto:pushkarsutar1@gmail.com"]')).toHaveCount(1);
    await expect(page.locator('.hero a[href$=".pdf"]')).toHaveCount(1);
  });

  test('links featured work to case studies', async ({ page }) => {
    const hrefs = await page.locator('.work-card h3 a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const h of hrefs) expect(h).toMatch(/^\/work\/[a-z0-9-]+\/$/);
  });

  test('never shows a phone placeholder', async ({ page }) => {
    await expect(page.locator('body')).not.toContainText('[PHONE]');
  });
});
