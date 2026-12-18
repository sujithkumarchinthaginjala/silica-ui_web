import { test, expect } from '@playwright/test';

test('compare dialogs and try both Escape behaviors', async ({ page }) => {
  await page.goto('/components/modal#states');
  const states = page.locator('#states');
  const modal = states.locator('ui-modal');
  const title = modal.locator('h3');
  await states.locator('.modal-choices [data-choice=warning]').click();
  await expect(title).toBeVisible();
  await expect(modal).toHaveAttribute('tone', 'warning');
  await page.keyboard.press('Escape');
  await expect(title).toBeHidden();
  await states.getByRole('switch').click();
  await states.locator('.modal-choices [data-choice=danger]').click();
  await expect(title).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal.locator('[role=status]')).toBeVisible();
  await modal.getByText('Cancel', { exact: true }).click();
  await expect(title).toBeHidden();
  for (const [choice, attr] of [['sheet', 'placement'], ['lg', 'size']]) {
    const button = page.locator('.modal-choices [data-choice=' + choice + ']');
    await button.click();
    const active = page.locator('ui-modal[' + attr + '=' + choice + '] .modal-scenario:visible');
    await expect(active).toBeVisible();
    await active.locator('[data-modal-close=confirm]').click();
    await expect(active).toBeHidden();
  }
});
