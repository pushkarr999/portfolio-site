import { test, expect } from '@playwright/test';
import { ROUTES } from './routes';

for (const route of ROUTES) {
  test(`${route} has description, canonical and a working og:image`, async ({ page, request }) => {
    await page.goto(route);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length, 'description length').toBeGreaterThanOrEqual(50);
    expect(description!.length, 'description length').toBeLessThanOrEqual(160);
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toMatch(/^https:\/\/pushkarsutar\.in\//);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og, 'og:image is absolute').toMatch(/^https:\/\/pushkarsutar\.in\//);
    const res = await request.get(new URL(og!).pathname);
    expect(res.status(), `og:image file ${og}`).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  });
}

test('unknown pages show the 404 page with a way home', async ({ page }) => {
  const res = await page.goto('/this-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('404');
  await expect(page.locator('main a[href="/"]')).toHaveCount(1);
});
