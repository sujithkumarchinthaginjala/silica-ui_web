import { test, expect } from '@playwright/test';

test('exhibition has no manual theme controls and uses packaged palettes', async ({ page }) => {
  await page.goto('/');
  const gallery = page.locator('.bia-gallery-section');
  await expect(gallery.locator('[data-theme-control]')).toHaveCount(0);
  const card = gallery.locator('[data-demo=button]');
  await card.scrollIntoViewIfNeeded();
  const stage = card.locator('.bia-stage-content');
  const button = stage.locator('sil-button');
  await expect(button).toBeVisible();
  const theme = await stage.getAttribute('data-theme');
  await expect(button).toHaveAttribute('data-theme', theme);
  const palette = { dark: 'graphite', light: 'chalk', atelier: 'atelier', nocturne: 'nocturne' }[theme];
  const colors = await button.evaluate((el, raw) => {
    const styles = getComputedStyle(el);
    return [styles.getPropertyValue('--sil-accent').trim(), styles.getPropertyValue('--sil-raw-' + raw + '-accent').trim()];
  }, palette);
  expect(colors[0]).toBe(colors[1]);
});

test('automatic transitions update every card together and retain multiple palettes and native elements', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const section = page.locator('.bia-gallery-section');
  await section.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.mouse.move(0, 0);
  const button = section.locator('[data-demo=button] sil-button');
  await expect(button).toBeVisible();
  await button.evaluate(el => { el.dataset.testIdentity = 'retained'; });
  const stages = section.locator('.bia-stage-content');
  const read = () => stages.evaluateAll(els => els.map(el => el.dataset.theme));
  const before = await read();
  expect(new Set(before).size).toBe(4);
  await expect.poll(async () => (await read()).filter((theme, i) => theme !== before[i]).length, { timeout: 12000, intervals: [100, 150, 250] }).toBe(before.length);
  const after = await read();
  expect(after.every((theme, index) => theme !== before[index])).toBe(true);
  expect(new Set(after).size).toBe(4);
  await expect(button).toHaveAttribute('data-test-identity', 'retained');
  await expect(button).toHaveAttribute('data-theme', await section.locator('[data-demo=button] .bia-stage-content').getAttribute('data-theme'));
});

