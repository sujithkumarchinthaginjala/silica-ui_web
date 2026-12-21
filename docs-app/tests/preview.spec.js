import { test, expect } from '@playwright/test';

test('selected component previews stay visible without hovering', async ({ page }) => {
  await page.goto('/');
  const exhibit = page.getByRole('region', { name: 'Component exhibit' });
  const index = exhibit.getByRole('complementary', { name: 'Component index' });
  for (const [name, tag] of [['Carousel','sil-carousel'], ['Snackbar','sil-snackbar'], ['Card','sil-card'], ['Command','sil-command']]) {
    await index.getByRole('button', { name, exact: true }).click();
    await expect(exhibit.locator('.exhibit-surface').locator(tag).first()).toBeVisible();
  }
});

test.describe('touch previews', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('component is directly interactive on touch screens', async ({ page }) => {
    await page.goto('/');
    const exhibit = page.getByRole('region', { name: 'Component exhibit' });
    await exhibit.getByRole('complementary', { name: 'Component index' }).getByRole('button', { name: 'Button', exact: true }).tap();
    const button = exhibit.locator('sil-button').first();
    await button.evaluate(el => el.addEventListener('sil-click', () => el.setAttribute('data-test-clicked', ''), { once: true }));
    await button.getByRole('button', { name: /Create project/ }).tap();
    await expect(button).toHaveAttribute('data-test-clicked', '');
  });
});
