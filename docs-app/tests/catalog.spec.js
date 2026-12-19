import { test, expect } from '@playwright/test';

for (const width of [390, 1366]) {
  test('catalog navigation at ' + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/components');
    await expect(page.locator('.catalog-index-link')).toHaveCount(49);
    await expect(page.locator('.catalog-overview .catalog-preview')).toHaveCount(0);
    await expect(page.locator('.site-header')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.screenshot({ path: testInfo.outputPath('catalog.png') });
    const search = page.getByRole('searchbox', { name: 'Search components' });
    if (width === 390) await page.getByRole('button', { name: 'Toggle component navigation' }).click();
    await search.fill('<sil-button>');
    await expect(page.locator('.catalog-index-link')).toHaveCount(1);
    await page.reload();
    if (width === 390) await page.getByRole('button', { name: 'Toggle component navigation' }).click();
    await expect(search).toHaveValue('<sil-button>');
    if (width === 390) await page.getByRole('button', { name: 'Toggle component navigation' }).click();
    await page.locator('.catalog-index-link[href="/components/button"]').click();
    await expect(page.locator('h1')).toHaveText('Button');
    await page.goBack();
    if (width === 390) await page.getByRole('button', { name: 'Toggle component navigation' }).click();
    await expect(search).toHaveValue('<sil-button>');
    await search.fill('missing component');
    await expect(page.getByText('No matching components')).toBeVisible();
    if (width === 390) await page.getByRole('button', { name: 'Toggle component navigation' }).click();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.locator('.catalog-index-link')).toHaveCount(49);
    await expect(page.locator('.catalog-overview .catalog-preview')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('every 1.1.0 family opens a detail page with registered elements', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/components');
  const links = page.locator('.catalog-index-link');
  await expect(links).toHaveCount(49);
  const routes = await links.evaluateAll(items => items.map(item => item.pathname));
  expect(new Set(routes).size).toBe(49);
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('.catalog-detail h1')).toBeVisible();
    await expect(page.locator('#api .catalog-api-item').first()).toBeAttached();
    const tag = (await page.locator('.catalog-tag').textContent()).replace(/[<>]/g, '');
    expect(await page.evaluate(name => Boolean(customElements.get(name)), tag)).toBe(true);
  }
  expect(errors).toEqual([]);
});

