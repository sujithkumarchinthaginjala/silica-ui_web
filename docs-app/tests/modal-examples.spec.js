import { test, expect } from '@playwright/test';

test('legacy modal URL redirects to live dialog examples', async ({ page }) => {
  await page.goto('/components/modal');
  await expect(page).toHaveURL(/components\/dialog$/);
  const card = page.locator('.catalog-detail > .catalog-example-card');
  const dialog = card.locator('sil-dialog');
  await card.locator('sil-button').filter({ hasText: 'Open dialog' }).click();
  await expect(dialog).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');

  const persistent = page.locator('.catalog-example-section').filter({ hasText: 'Persistent dialog' });
  await persistent.locator('sil-button').filter({ hasText: 'Open confirmation' }).click();
  await expect(persistent.locator('sil-dialog')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(persistent.locator('sil-dialog')).toHaveAttribute('open', '');
  await persistent.locator('sil-button').filter({ hasText: 'Cancel' }).click();
  await expect(persistent.locator('sil-dialog')).not.toHaveAttribute('open', '');

  const sheet = page.locator('.catalog-example-section').filter({ hasText: 'Sheet placement' });
  await sheet.locator('sil-button').filter({ hasText: 'Open sheet' }).click();
  await expect(sheet.locator('sil-dialog')).toHaveAttribute('placement', 'sheet');
  await sheet.locator('sil-button').filter({ hasText: 'Done' }).click();
  await expect(sheet.locator('sil-dialog')).not.toHaveAttribute('open', '');

  const multi = page.locator('.catalog-example-section').filter({ hasText: 'Multiple views' });
  await multi.locator('sil-button').filter({ hasText: 'Open review' }).click();
  await multi.locator('sil-button').filter({ hasText: 'Continue' }).click();
  await expect(multi.locator('sil-dialog')).toHaveAttribute('view', 'confirm');
  await multi.locator('sil-button').filter({ hasText: 'Confirm' }).click();
  await expect(multi.locator('sil-dialog')).not.toHaveAttribute('open', '');
});

for (const width of [390, 1440]) {
  test('the exhibition dialog has meaningful content and stays in the viewport at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const card = page.locator('[data-demo=modal]');
    await card.scrollIntoViewIfNeeded();
    await card.locator('sil-button').filter({ hasText: 'Open dialog' }).click();
    const dialog = card.locator('sil-dialog');
    await expect(dialog).toHaveAttribute('open', '');
    await expect(dialog.locator('dl')).toContainText('Primary region');
    await expect(dialog.locator('dl')).toContainText('Project visibility');
    await expect.poll(() => dialog.locator('[part=surface]').evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left >= -1 && box.top >= -1 &&
        box.right <= window.innerWidth + 1 && box.bottom <= window.innerHeight + 1;
    })).toBe(true);
    await dialog.locator('sil-button').filter({ hasText: 'Cancel' }).click();
    await expect(dialog).not.toHaveAttribute('open', '');
  });
}


test('normal-motion dialog closes without shrinking its surface underneath visible content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/components/dialog');
  await page.evaluate(() => customElements.whenDefined('sil-dialog'));
  const card = page.locator('.catalog-detail > .catalog-example-card');
  const source = card.locator('sil-button').filter({ hasText: 'Open dialog' });
  await source.click();
  const dialog = card.locator('sil-dialog');
  await expect(dialog).toHaveAttribute('open', '');
  await expect.poll(() => dialog.locator('[part=content]').evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.99);
  await expect(source).toHaveCSS('opacity', '1');

  const mismatch = dialog.evaluate(el => new Promise(resolve => {
    const surface = el.shadowRoot.querySelector('[part=surface]');
    const content = el.shadowRoot.querySelector('[part=content]');
    let maximum = 0;
    let frame;
    function sample() {
      if (Number(getComputedStyle(content).opacity) > 0.05) {
        maximum = Math.max(maximum, Math.abs(surface.getBoundingClientRect().width - content.getBoundingClientRect().width));
      }
      frame = requestAnimationFrame(sample);
    }
    el.addEventListener('sil-dialog-close', () => {
      cancelAnimationFrame(frame);
      resolve(maximum);
    }, { once: true });
    sample();
  }));
  await dialog.locator('sil-button').filter({ hasText: 'Cancel' }).click();
  expect(await mismatch).toBeLessThan(2);
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(source).toBeFocused();
});


test.describe('pre-rendered Dialog documentation', () => {
  test.use({ javaScriptEnabled: false });

  test('publishes the installation and API reference in the initial HTML', async ({ page }) => {
    const response = await page.goto('/components/dialog');
    expect(response.status()).toBe(200);
    await expect(page).toHaveTitle('Dialog Web Component \u2013 Usage & API | Silica UI');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Silica UI Dialog web component/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://silica-ui.space/components/dialog');
    await expect(page.getByRole('heading', { name: 'Dialog', level: 1 })).toBeVisible();
    await expect(page.locator('#installation pre').first()).toContainText('npm install silica-ui@1.2.1');
    await expect(page.getByRole('heading', { name: 'API reference', exact: true })).toBeVisible();
    await expect(page.locator('#api table').first()).toBeVisible();
    await expect(page.locator('.route-loader')).toHaveCount(0);
  });
});

test('direct Dialog visits hydrate the pre-rendered content and activate the demo', async ({ page }) => {
  test.setTimeout(60000);
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  let release;
  const boot = new Promise(resolve => { release = resolve; });
  await page.route(/\/assets\/index-[^/]+\.js$/, async route => {
    await boot;
    await route.continue();
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  let initialMain;
  try {
    await page.goto('/components/dialog#usage', { waitUntil: 'commit' });
    const main = page.locator('#catalog-main');
    await expect(main.getByRole('heading', { name: 'Dialog', level: 1 })).toBeVisible();
    initialMain = await main.elementHandle();
  } finally {
    release();
  }

  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByRole('group', { name: 'Choose framework' })).toBeVisible({ timeout: 15000 });
  expect(await initialMain.evaluate(element => element === document.getElementById('catalog-main'))).toBe(true);
  const demo = page.locator('.catalog-detail > .catalog-example-card');
  const dialog = demo.locator('sil-dialog');
  await demo.locator('sil-button').filter({ hasText: 'Open dialog' }).click();
  await expect(dialog).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(page).toHaveTitle('Dialog Web Component \u2013 Usage & API | Silica UI');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://silica-ui.space/components/dialog');
  expect(errors).toEqual([]);
});
