import { test, expect } from '@playwright/test';

test('checkbox live preview and framework code remain available', async ({ page }) => {
  await page.goto('/components/checkbox');
  const card = page.locator('.catalog-detail > .catalog-example-card');
  const checkbox = card.locator('sil-checkbox');
  await expect.poll(() => checkbox.evaluate(el => el.checked)).toBe(true);
  await checkbox.click();
  await expect.poll(() => checkbox.evaluate(el => el.checked)).toBe(false);
  await card.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(card.locator('pre')).toContainText('SilCheckbox');
  await card.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect.poll(() => checkbox.evaluate(el => el.checked)).toBe(false);
});

test('password fields and notification examples use real elements', async ({ page }) => {
  await page.goto('/components/input#examples');
  const password = page.locator('sil-input[type="password"]').locator('input[type="password"]');
  await password.fill('sample-text');
  await expect(password).toHaveValue('sample-text');
  await page.goto('/components/snackbar#examples');
  await page.locator('sil-button').filter({ hasText: 'Show snackbar' }).click();
  await expect(page.locator('#examples sil-snackbar')).toHaveAttribute('open', '');
});
