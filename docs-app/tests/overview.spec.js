import { test, expect } from '@playwright/test';

for (const width of [390,1440]) {
  test('Snackbar overview at ' + width, async ({ page }) => {
    await page.setViewportSize({width, height:900});
    await page.goto('/components/snackbar');
    const overview = page.locator('#overview');
    await expect(overview.locator('h1')).toHaveText('Snackbar');
    await expect(overview.locator('pre').first()).toContainText('npm install silica-ui');
    await expect(overview.locator('pre').last()).toContainText('silica-ui/react');
    await overview.getByRole('button',{name:'pnpm',exact:true}).click();
    await expect(overview.locator('#installation pre')).toContainText('pnpm add silica-ui');
    await overview.getByRole('button',{name:'Web Component'}).click();
    await expect(overview.locator('pre').last()).toContainText('silica-ui/snackbar');
    await overview.locator('.overview-notes summary').click();
    await expect(overview.locator('.doc-badges')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await overview.getByText('Try example').click();
    await expect(page.locator('#basic-usage')).toBeInViewport();
    await overview.getByText('Playground').click();
    await expect(page.locator('#playground')).toBeInViewport();
  });
}

