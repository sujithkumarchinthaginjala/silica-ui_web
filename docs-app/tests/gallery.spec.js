import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test('gallery showcases every component and restores the categorized filter at ' + width, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: 790 });
    await page.goto('/');
    const gallery = page.getByRole('region', { name: 'Silica UI exported components gallery' });
    const grid = gallery.locator('.bia-masonry-grid');
    const cards = gallery.locator('.bia-case-card');
    const filter = gallery.locator('.bia-orb-btn');
    const index = gallery.locator('.bia-index');
    await expect(cards).toHaveCount(48);
    await expect(gallery.locator("[data-demo=login]")).toHaveCount(0);
    await expect(gallery.locator('.bia-card-wide')).toHaveCount(2);
    await expect(gallery.locator('.bia-card-square')).toHaveCount(46);
    await expect(gallery.locator('[data-demo=stepper]')).toHaveClass(/bia-card-wide/);
    expect(await gallery.locator('.bia-row').evaluateAll(rows => rows.every(row => row.querySelectorAll('.bia-card-wide').length <= 1))).toBe(true);
    const hrefs = await cards.locator('a.bia-card-meta').evaluateAll(links => links.map(link => link.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(48);
    await grid.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await filter.click();
    await expect(index).toBeVisible();
    await expect(grid).toHaveClass(/is-split/);
    await expect(index.locator('summary')).toHaveCount(8);
    await index.locator('summary').filter({hasText:'AI & chat'}).click();
    await index.getByRole('button', {name:'Filter gallery by AI & chat'}).click();
    await expect(cards).toHaveCount(5);
    await expect(index).toBeHidden();
    const prompt = gallery.locator('[data-demo="prompt-input"]');
    await prompt.scrollIntoViewIfNeeded();
    await expect(prompt.locator('.bia-card-stage sil-prompt-input')).toBeVisible();
    await expect(prompt).toHaveClass(/bia-card-square/);
    await filter.click();
    await index.locator('.bia-index-all').click();
    await expect(cards).toHaveCount(48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('data visualization cards use alternating Silica corner radii', async ({ page }) => {
  await page.goto('/');
  for (const id of ['activity-grid', 'bar-chart', 'line-chart', 'ring-chart']) {
    const card = page.locator('[data-demo=' + id + ']');
    await card.scrollIntoViewIfNeeded();
    const surface = card.locator('sil-' + id).locator('[part="card"]');
    await expect(surface).toHaveCSS('border-top-left-radius', '18px');
    await expect(surface).toHaveCSS('border-top-right-radius', '6px');
    await expect(surface).toHaveCSS('border-bottom-right-radius', '18px');
    await expect(surface).toHaveCSS('border-bottom-left-radius', '6px');
  }
  await page.goto('/components/line-chart');
  await expect(page.locator('.catalog-detail sil-line-chart [part="card"]').first()).toHaveCSS('border-bottom-left-radius', '6px');
});

test('stepper indicator aligns with each native step at desktop and mobile widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const card = page.locator('[data-demo=stepper]');
    await card.scrollIntoViewIfNeeded();
    const stepper = card.locator('sil-stepper');
    await expect(stepper).toBeVisible();
    for (const index of [0, 1, 2]) {
      await stepper.locator('[part=plate][data-index="' + index + '"]').click();
      await expect.poll(async () => stepper.evaluate(el => {
        const active = el.shadowRoot.querySelector('[part=plate][aria-current=step]').getBoundingClientRect();
        const indicator = el.shadowRoot.querySelector('[part=lens]').getBoundingClientRect();
        const vertical = getComputedStyle(el.shadowRoot.querySelector('.step-list')).flexDirection === 'column';
        const lengthDifference = vertical ? Math.abs(active.height - indicator.height) : Math.abs(active.width - indicator.width);
        return Math.max(Math.abs(active.left - indicator.left), Math.abs(active.top - indicator.top), lengthDifference);
      })).toBeLessThan(1);
    }
  }
});

