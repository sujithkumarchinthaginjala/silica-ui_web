import { test, expect } from '@playwright/test';

test('gallery cards inherit the document theme without replacing native elements', async ({ page }) => {
  await page.goto('/');
  const gallery = page.locator('.bia-gallery-section');
  const card = gallery.locator('[data-demo=button]');
  await card.scrollIntoViewIfNeeded();
  const button = card.locator('sil-button');
  await expect(button).toBeVisible();
  await expect(gallery.locator('[data-theme]')).toHaveCount(0);
  await button.evaluate(el => { el.dataset.testIdentity = 'retained'; });
  for (const [theme, palette] of [['dark', 'graphite'], ['light', 'chalk']]) {
    if (theme === 'light') await page.getByRole('button', { name: 'Light theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const colors = await button.evaluate((el, raw) => {
      const style = getComputedStyle(el);
      return [style.getPropertyValue('--sil-accent'), style.getPropertyValue('--sil-raw-' + raw + '-accent')];
    }, palette);
    expect(colors[0]).toBe(colors[1]);
    await expect(button).toHaveAttribute('data-test-identity', 'retained');
  }
});

test('scrolling pauses gallery hover effects', async ({ page }) => {
  test.setTimeout(35000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Build with Silica CSS' })).toHaveCount(0);
  const gallery = page.locator('.bia-masonry-grid');
  await gallery.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(gallery.locator('[data-in-viewport]').first()).toBeAttached();
  await page.mouse.move(420, 400);
  const during = await gallery.evaluate(async el => {
    const start = scrollY;
    const began = performance.now();
    let step = 0;
    await new Promise(resolve => {
      const timer = setInterval(() => {
        window.scrollTo({ top: start + (step++ % 2 === 0 ? 12 : 0), behavior: 'instant' });
        if (performance.now() - began > 7500) { clearInterval(timer); resolve(); }
      }, 75);
    });
    const scrolling = el.classList.contains('is-scrolling');
    const expanded = el.querySelectorAll('[data-expanded]').length;
    return { scrolling, expanded };
  });
  expect(during).toEqual({ scrolling: true, expanded: 0 });
  await expect(gallery).not.toHaveClass(/is-scrolling/);
});
