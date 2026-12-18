import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test('gallery slides apart and filters at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 790 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const grid = page.locator('.bia-masonry-grid');
    await grid.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
    const button = grid.locator('.bia-orb-btn');
    const index = grid.locator('.bia-index');
    const cards = grid.locator('.bia-case-card');
    const left = width === 390 ? cards.first() : grid.locator('.bia-col-1 article').first();
    const right = width === 390 ? cards.nth(1) : grid.locator('.bia-col-2 article').first();
    const x = async el => (await el.boundingBox()).x;
    const expectSnugFit = async () => {
      await expect.poll(async () => {
        const l = await left.boundingBox();
        const menu = await index.boundingBox();
        const gaps = [menu.x - l.x - l.width, (await x(right)) - menu.x - menu.width];
        return gaps.every(gap => gap >= -1 && gap <= 12);
      }).toBe(true);
    };
    const path = () => button.locator('g path').first().evaluate(el => getComputedStyle(el).d);
    const logo = await path();
    const line = grid.locator('.bia-connector');
    const closedY = (await button.boundingBox()).y;
    expect((await line.boundingBox()).height).toBe(0);
    expect((await button.boundingBox()).width).toBeLessThanOrEqual(48);
    await button.click();
    await expect.poll(async () => (await line.boundingBox()).height).toBe(26);
    await expect(index.locator('summary .control-print')).toHaveCount(7);
    await index.locator('summary').first().hover();
    await expect(cards.and(grid.locator('[data-dimmed]'))).toHaveCount(13);
    await expect(index.locator('a:visible')).toHaveCount(0);
    await expectSnugFit();
    const menuWidth = (await index.boundingBox()).width;
    expect(menuWidth).toBeGreaterThanOrEqual(224);
    expect(menuWidth).toBeLessThanOrEqual(270);
    await expect.poll(async () => (await button.boundingBox()).y).toBeLessThan(closedY - 80);
    await expect.poll(path).not.toEqual(logo);
    await page.keyboard.press('Escape');
    await expect(index).toBeHidden();
    await expect.poll(path).toEqual(logo);
    await grid.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    const bottom = await cards.evaluateAll(nodes => Math.max(...nodes.map(node => node.getBoundingClientRect().bottom)));
    expect((await button.boundingBox()).y - bottom).toBeGreaterThanOrEqual(32);
    await button.click();
    await index.locator('summary').filter({hasText:'Form Controls'}).click();
    await expect(index.locator('a:visible')).toHaveCount(5);
    await expectSnugFit();
    const expanded = await button.boundingBox();
    expect(expanded.y).toBeGreaterThan(60);
    expect(expanded.y + expanded.height).toBeLessThan(page.viewportSize().height - 32);
    await index.locator('summary').filter({hasText:'Actions'}).click();
    await expect(index.locator('a:visible')).toHaveCount(1);
    await expect(index.locator('a:visible')).toHaveAttribute('href','/components/button');
    await index.getByRole('button', {name:'Filter gallery by Actions'}).click();
    await expect(cards).toHaveCount(1);
    await button.click();
    await index.locator('.bia-index-all').click();
    await expect(cards).toHaveCount(14);
  });
}



