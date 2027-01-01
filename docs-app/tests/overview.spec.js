import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test('Snackbar documentation at ' + width, async ({ page, context }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/components/snackbar');
    await expect(page.locator('h1')).toHaveText('Snackbar');
    await expect(page.locator('.catalog-preview sil-snackbar').first()).toHaveAttribute('inline', '');
    await page.screenshot({ path: testInfo.outputPath('snackbar.png') });
    const installation = page.locator('#installation');
    await expect(installation.locator('pre').first()).toContainText('npm install silica-ui@1.3.0');
    await installation.getByRole('button', { name: 'pnpm', exact: true }).click();
    await expect(installation.locator('pre').first()).toContainText('pnpm add silica-ui@1.3.0');
    const usage = page.locator('#usage');
    for (const [framework, text] of [['HTML / JS', 'silica-ui/register/snackbar'], ['React', 'silica-ui/react'], ['Vue', 'silica-ui/vue'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
      await usage.getByRole('button', { name: framework, exact: true }).click();
      await expect(usage.locator('pre')).toContainText(text);
    }
    await usage.getByRole('button', { name: 'Copy code' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('CUSTOM_ELEMENTS_SCHEMA');
    await expect(page.locator('#api')).toContainText('sil-snackbar-dismiss');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
