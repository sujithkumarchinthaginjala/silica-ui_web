import { test, expect } from '@playwright/test';

for (const width of [390, 1366]) {
  test('catalog navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/components');
    const catalog = page.locator('[aria-label="Filter components"]');
    const search = catalog.locator('input');
    await search.fill('<ui-button>');
    await catalog.getByText(/^Actions /).click();
    await expect(catalog.getByRole('status')).toHaveText('1 of 14 components');
    await page.reload();
    await expect(search).toHaveValue('<ui-button>');
    await expect(page.locator('.toc-link')).toHaveCount(1);
    await page.locator('.feature-grid a[href="/components/button"]').click();
    await expect(page.locator('h1')).toHaveText('Button');
    await page.goBack();
    await expect(search).toHaveValue('<ui-button>');
    await search.fill('missing component');
    await expect(catalog.getByRole('status')).toHaveText('0 of 14 components');
    await catalog.getByText('Clear filters').click();
    await expect(page.locator('.feature-grid ui-card')).toHaveCount(14);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('every catalog entry opens a working detail page', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/components');
  const links = page.locator('.feature-grid a[href^="/components/"]');
  await expect(links).toHaveCount(14);
  const routes = await links.evaluateAll(items => items.map(item => item.pathname));
  expect(new Set(routes).size).toBe(14);
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('h1.doc-title')).toBeVisible();
    await expect(page.locator('h1.doc-title')).not.toHaveText(/not found|unable to render/i);
  }
  expect(errors).toEqual([]);
});
