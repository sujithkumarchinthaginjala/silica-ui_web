import { test, expect } from '@playwright/test';

test('component previews stay visible with no hover or expansion', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.bia-case-card');
  await expect(cards).toHaveCount(59);
  for (const id of ['carousel', 'snackbar', 'dropdown', 'card', 'command']) {
    const card = page.locator('[data-demo=' + id + ']');
    await card.scrollIntoViewIfNeeded();
    const stage = card.locator('.bia-card-stage');
    await expect(stage).toBeVisible();
    await expect(stage.locator('sil-carousel, sil-snackbar, sil-select, sil-card, sil-command').first()).toBeVisible();
    const before = (await stage.boundingBox()).height;
    await card.locator('.bia-card-title').hover();
    expect((await stage.boundingBox()).height).toBeCloseTo(before, 0);
  }
  await expect(page.locator('.bia-demo-toggle')).toHaveCount(0);
});

test.describe('touch previews', () => {
  test.use({hasTouch:true,viewport:{width:390,height:844}});
  test('component is directly interactive on touch screens', async ({page}) => {
    await page.goto('/');
    const card = page.locator('[data-demo=button]');
    const stage = card.locator('.bia-card-stage');
    await card.scrollIntoViewIfNeeded();
    await expect(stage).toBeVisible();
    const button = stage.locator('sil-button');
    await button.evaluate(el => el.addEventListener('sil-click', () => el.setAttribute('data-test-clicked', ''), {once: true}));
    await button.getByRole('button', {name:/Create project/}).tap();
    await expect(button).toHaveAttribute('data-test-clicked', '');
  });
});
