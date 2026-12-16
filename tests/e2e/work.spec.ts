import { test, expect } from '@playwright/test';
import { WORK_IDS } from './routes';


for (const id of WORK_IDS) {
  test(`case study ${id} has a title, results and the standard sections`, async ({ page }) => {
    const res = await page.goto(`/work/${id}/`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    if (id !== 'ibex-atm-monitoring') expect(await page.locator('.tile').count()).toBeGreaterThan(0);
    const h2s = await page.locator('article h2').allTextContents();
    expect(h2s).toContain('Problem');
    expect(h2s).toContain('My role');
  });
}

test('switchboard offers a walkthrough and never links the private repo', async ({ page }) => {
  await page.goto('/work/switchboard/');
  await expect(page.locator('body')).toContainText('walkthrough on request');
  await expect(page.locator('a[href*="github.com/pushkarr999/switchboard"]')).toHaveCount(0);
});

test('jlpt says it was co-built', async ({ page }) => {
  await page.goto('/work/jlpt-registration/');
  await expect(page.locator('body')).toContainText('co-built');
});

test('the work index lists every case study', async ({ page }) => {
  await page.goto('/work/');
  await expect(page.locator('.work-card h2 a')).toHaveCount(WORK_IDS.length);
});
