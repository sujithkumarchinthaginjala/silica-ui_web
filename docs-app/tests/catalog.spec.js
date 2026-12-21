import { test, expect } from '@playwright/test';

for (const width of [390, 1366]) {
  test('catalog navigation at ' + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/components');
    await expect(page.locator('.catalog-index-link')).toHaveCount(59);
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
    await expect(page.locator('.catalog-index-link')).toHaveCount(59);
    await expect(page.locator('.catalog-overview .catalog-preview')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('every 1.1.1 family opens a detail page with registered elements', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/components');
  const links = page.locator('.catalog-index-link');
  await expect(links).toHaveCount(59);
  const routes = await links.evaluateAll(items => items.map(item => item.pathname));
  expect(new Set(routes).size).toBe(59);
  const newFamilies = ['copy-button', 'collapsible', 'divider', 'menu', 'pagination', 'theme-switch', 'code-block', 'kbd', 'timeline', 'popover', 'chat'];
  await expect(page.locator('.catalog-index-link .catalog-new-label')).toHaveCount(newFamilies.length);
  for (const id of newFamilies) expect(routes).toContain('/components/' + id);
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('.catalog-detail h1')).toBeVisible();
    await expect(page.locator('#api .catalog-api-item').first()).toBeAttached();
    const tag = (await page.locator('.catalog-tag').textContent()).replace(/[<>]/g, '');
    expect(await page.evaluate(name => Boolean(customElements.get(name)), tag)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('new 1.1.1 menu, popover and pagination previews are interactive', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto('/components/menu');
  const menu = page.locator('.catalog-detail > .catalog-example-card sil-menu');
  await menu.getByRole('button', { name: 'Project options' }).click();
  await expect(menu).toHaveAttribute('data-site-overlay-open', '');
  await menu.getByRole('menuitem', { name: 'Edit project' }).click();
  await expect(menu).toHaveAttribute('value', 'edit');
  await expect(menu).not.toHaveAttribute('data-site-overlay-open', '');

  await page.goto('/components/popover');
  const popover = page.locator('.catalog-detail > .catalog-example-card sil-popover');
  await popover.getByRole('button', { name: 'Project details' }).click();
  await expect(popover.locator('[part=content]')).toBeVisible();
  await expect(popover).toHaveAttribute('data-site-overlay-open', '');
  await page.keyboard.press('Escape');
  await expect(popover.locator('[part=content]')).toBeHidden();

  await page.goto('/components/pagination');
  const pagination = page.locator('.catalog-detail > .catalog-example-card sil-pagination');
  await pagination.getByRole('button', { name: 'Go to next page' }).click();
  await expect(pagination).toHaveAttribute('page', '4');
});

