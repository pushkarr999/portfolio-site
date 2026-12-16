import { test, expect } from '@playwright/test';

test('about page tells the career story with real facts', async ({ page }) => {
  await page.goto('/about/');
  const body = page.locator('main');
  for (const text of ['AI Division Lead', 'Aug 2024', '9.61', '30+']) await expect(body).toContainText(text);
});

test('about page shows headshot or monogram, no broken images', async ({ page }) => {
  await page.goto('/about/');
  const photo = page.locator('img[alt="Pushkar Sutar"], [role="img"][aria-label="Pushkar Sutar"]');
  await expect(photo.first()).toBeVisible();
  const broken = await page.locator('img').evaluateAll((imgs) =>
    (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
  );
  expect(broken).toEqual([]);
});

test('projects page links Broke Prod and marks private work', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('a[href="https://brokeprod.pages.dev"]')).toHaveCount(1);
  await expect(page.locator('main')).toContainText('Not public yet');
});
