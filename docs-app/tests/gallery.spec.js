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
    await expect(cards).toHaveCount(59);
    await expect(gallery.locator("[data-demo=login]")).toHaveCount(0);
    await expect(gallery.locator('.bia-card-wide')).toHaveCount(3);
    await expect(gallery.locator('.bia-card-square')).toHaveCount(56);
    await expect(gallery.locator('[data-demo=stepper]')).toHaveClass(/bia-card-wide/);
    expect(await gallery.locator('.bia-row').evaluateAll(rows => rows.every(row => row.querySelectorAll('.bia-card-wide').length <= 1))).toBe(true);
    const hrefs = await cards.locator('a.bia-card-meta').evaluateAll(links => links.map(link => link.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(59);
    await grid.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    await filter.click();
    await expect(index).toBeVisible();
    await expect(grid).toHaveClass(/is-split/);
    await expect(index.locator('summary')).toHaveCount(8);
    await index.locator('summary').filter({hasText:'AI & chat'}).click();
    await index.getByRole('button', {name:'Filter gallery by AI & chat'}).click();
    await expect(cards).toHaveCount(6);
    await expect(index).toBeHidden();
    const prompt = gallery.locator('[data-demo="prompt-input"]');
    await prompt.scrollIntoViewIfNeeded();
    await expect(prompt.locator('.bia-card-stage sil-prompt-input')).toBeVisible();
    await expect(prompt).toHaveClass(/bia-card-square/);
    await filter.click();
    await index.locator('.bia-index-all').click();
    await expect(cards).toHaveCount(59);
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

test('compact gallery controls are centered at desktop, tablet and mobile widths', async ({ page }) => {
  test.setTimeout(90000);
  const specimens = [
    ['copy-button', 'sil-copy-button button'],
    ['breadcrumb', 'sil-breadcrumb nav'],
    ['menu', 'sil-menu [part=trigger]'],
    ['pagination', 'sil-pagination [part=list]'],
    ['theme-switch', 'sil-theme-switch [part=track]'],
    ['kbd', 'sil-kbd span'],
    ['avatar', 'sil-avatar-group [part=row]'],
    ['otp', 'sil-otp [part=wrapper]'],
    ['tool-call', 'sil-tool-call [part=trigger]'],
  ];
  await page.goto('/');
  for (const width of [1440, 1121, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, selector] of specimens) {
      const card = page.locator(`[data-demo="${id}"]`);
      await card.scrollIntoViewIfNeeded();
      const stage = card.locator('.bia-stage-content');
      const control = card.locator(selector).first();
      await expect(control).toBeVisible();
      const stageBox = await stage.boundingBox();
      const box = await control.boundingBox();
      expect(Math.abs(box.x + box.width / 2 - stageBox.x - stageBox.width / 2), `${id} at ${width}px`).toBeLessThan(2);
      if (id === 'otp') expect(box.width).toBeGreaterThan(200);
    }
  }
});

test('masonry cards keep their minimum height and expand only for their own content', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cards = page.locator('.bia-case-card');
  await expect(cards).toHaveCount(59);
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.catalog-preview-body')).toBeVisible();
  }

  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => cards.evaluateAll(elements => {
      const bounds = elements.map(card => {
        const box = card.getBoundingClientRect();
        const heading = card.querySelector('.bia-card-heading').getBoundingClientRect();
        const stage = card.querySelector('.bia-stage-content');
        const content = stage.querySelector('.catalog-preview-body').getBoundingClientRect();
        const style = getComputedStyle(card);
        const stageStyle = getComputedStyle(stage);
        const padding = parseFloat(stageStyle.paddingTop) + parseFloat(stageStyle.paddingBottom);
        const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        const expectedHeight = Math.max(206, heading.height + borders + Math.max(parseFloat(stageStyle.minHeight), content.height + padding));
        return {
          id: card.dataset.demo, box, expectedHeight,
          column: Number(style.gridColumnStart) - 1,
          span: card.classList.contains('bia-card-wide') ? 2 : 1,
        };
      });
      const issues = [];
      for (const { id, box, expectedHeight } of bounds) {
        if (Math.abs(box.height - expectedHeight) > 2) issues.push(id + ' height');
      }
      for (let i = 0; i < bounds.length; i++) {
        for (let j = i + 1; j < bounds.length; j++) {
          const a = bounds[i], b = bounds[j];
          if (Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left) > 1 &&
              Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > 1) issues.push(a.id + ' overlaps ' + b.id);
        }
      }
      if (window.innerWidth >= 720) {
        const columns = Array(window.innerWidth > 1120 ? 4 : 2).fill(-Infinity);
        for (const { box, column, span } of bounds) {
          for (let i = column; i < column + span; i++) columns[i] = Math.max(columns[i], box.bottom);
        }
        if (Math.max(...columns) - Math.min(...columns) > 222) issues.push('uneven gallery bottom');
      }
      return issues;
    })).toEqual([]);
    for (const id of ['button', 'copy-button', 'kbd', 'badge']) {
      const card = page.locator(`[data-demo="${id}"]`);
      expect((await card.boundingBox()).height).toBeCloseTo(206, 0);
    }
    expect((await page.locator('[data-demo=icon]').boundingBox()).height).toBeGreaterThan(300);
  }
});

