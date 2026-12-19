import { test, expect } from '@playwright/test';

for (const [width, height] of [[390, 844], [1280, 800], [360, 640]]) {
  test('water hero and component navigation at ' + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const hero = page.getByRole('region', { name: 'SILICA UI Hero Showcase' });
    await expect(hero.getByRole('heading', { name: 'SILICA UI' })).toBeVisible();
    expect(await page.locator('.splash-root').count()).toBe(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-splash-state');
    await expect(hero.locator('.silica-letter-visible')).toHaveCount(8);
    await hero.getByRole('button', { name: 'Submerge SILICA UI into water' }).click();
    await expect(hero.getByRole('link', { name: /Explore Components/ })).toBeVisible();
    await hero.getByRole('link', { name: /Explore Components/ }).click();
    await expect(page.locator('h1')).toHaveText('Components');
    await expect(page.locator('.site-header')).toHaveCount(0);
  });
}

test('reduced motion keeps the catalog link accessible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Explore Components/ }).click();
  await expect(page.locator('h1')).toHaveText('Components');
  await page.locator('.catalog-index-link[href="/components/button"]').click();
  await expect(page.locator('h1')).toHaveText('Button');
});

