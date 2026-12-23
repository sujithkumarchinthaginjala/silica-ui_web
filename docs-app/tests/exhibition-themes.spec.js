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
  const activeTheme = await section.locator('[data-demo=button] .bia-stage-content').getAttribute('data-theme');
  const palette = { dark: 'graphite', light: 'chalk', atelier: 'atelier', nocturne: 'nocturne' }[activeTheme];
  const colors = await button.evaluate((el, raw) => {
    const styles = getComputedStyle(el);
    return [styles.getPropertyValue('--sil-accent').trim(), styles.getPropertyValue('--sil-raw-' + raw + '-accent').trim()];
  }, palette);
  expect(colors[0]).toBe(colors[1]);
});

test('the exhibition pauses theme and hover changes during scrolling', async ({ page }) => {
  test.setTimeout(35000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Build with Silica CSS' })).toHaveCount(0);
  const gallery = page.locator('.bia-masonry-grid');
  await gallery.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(gallery.locator('[data-in-viewport]').first()).toBeAttached();
  const stages = gallery.locator('.bia-stage-content');
  const before = await stages.evaluateAll(els => els.map(el => el.dataset.theme));
  await page.mouse.move(420, 400);
  const during = await gallery.evaluate(async el => {
    const start = scrollY;
    let changes = 0;
    const observer = new MutationObserver(records => {
      changes += records.filter(record => record.target.classList.contains('bia-stage-content')).length;
    });
    observer.observe(el, { subtree: true, attributes: true, attributeFilter: ['data-theme'] });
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
    observer.disconnect();
    return { scrolling, expanded, changes };
  });
  expect(during).toEqual({ scrolling: true, expanded: 0, changes: 0 });
  await expect(gallery).not.toHaveClass(/is-scrolling/);
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await stages.evaluateAll(els => els.map(el => el.dataset.theme))).every((theme, index) => theme !== before[index]), { timeout: 12000 }).toBe(true);
});

