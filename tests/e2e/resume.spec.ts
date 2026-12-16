import { test, expect } from '@playwright/test';

test('every resume link serves a PDF', async ({ page, request }) => {
  await page.goto('/resume/');
  const hrefs = await page.locator('main a[href$=".pdf"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hrefs).toHaveLength(4);
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
    expect(res.headers()['content-type'], href).toContain('application/pdf');
  }
});

test('the home page resume link points at a real PDF', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('.hero a[href$=".pdf"]').getAttribute('href');
  expect((await request.get(href!)).status()).toBe(200);
});
