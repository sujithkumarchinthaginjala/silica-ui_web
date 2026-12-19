import { test, expect } from '@playwright/test';

test('legacy modal URL redirects to live 1.1.0 dialog examples', async ({ page }) => {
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

