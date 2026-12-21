import { test, expect } from '@playwright/test';

test('changing the exhibit theme preserves the live switch state and applies package colors', async ({ page }) => {
  await page.goto('/');
  const exhibit = page.getByRole('region', { name: 'Component exhibit' });
  const toggle = exhibit.getByRole('switch', { name: 'Notifications' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  const host = exhibit.locator('sil-switch');
  for (const [name, id, palette] of [['Graphite', 'dark', 'graphite'], ['Chalk', 'light', 'chalk']]) {
    await exhibit.getByRole('button', { name, exact: true }).click();
    await expect(host).toHaveAttribute('data-theme', id);
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    const colors = await host.evaluate((el, raw) => {
      const styles = getComputedStyle(el);
      return [styles.getPropertyValue('--sil-accent').trim(), styles.getPropertyValue('--sil-raw-' + raw + '-accent').trim()];
    }, palette);
    expect(colors[0]).toBe(colors[1]);
  }
});

test('design tokens change theme and size across the working controls', async ({ page }) => {
  await page.goto('/design-system#live-tokens');
  const lab = page.locator('#live-tokens');
  await lab.getByLabel('Specimen theme').selectOption('nocturne');
  await lab.getByLabel('Control size').selectOption('lg');
  for (const tag of ['sil-button', 'sil-input', 'sil-switch']) {
    await expect(lab.locator(tag)).toHaveAttribute('data-theme', 'nocturne');
    await expect(lab.locator(tag)).toHaveAttribute('size', 'lg');
  }
  await expect(lab.locator('output')).toContainText('52 px');
  await lab.getByRole('button', { name: 'Save workspace' }).click();
  await expect(lab.getByRole('button', { name: 'Saved' })).toBeVisible();
});
