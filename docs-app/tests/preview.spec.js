import { test, expect } from '@playwright/test';

test('preview expands below the entire poster and collapses on exit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('.bia-case-card').first().waitFor();
  await page.locator('.splash-root').waitFor({state:'hidden'});
  for (const id of ['carousel', 'snackbar', 'dropdown', 'card']) {
    const card = page.locator('[data-demo=' + id + ']');
    await page.mouse.move(0,0);
    await card.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
    const stage = card.locator('.bia-card-stage');
    await expect(stage).toBeHidden();
    const start = await card.boundingBox();
    await card.locator('.bia-card-title').hover();
    await expect.poll(() => stage.evaluate(el => el.clientHeight > 0 && el.clientHeight === el.querySelector('.bia-stage-content').offsetHeight)).toBe(true);
    await stage.hover();
    await expect(stage).toBeVisible();
    const panel = await stage.boundingBox();
    const art = await card.locator('.control-print').boundingBox();
    expect(art.y + art.height).toBeLessThanOrEqual(panel.y);
    expect((await card.boundingBox()).height).toBeCloseTo(start.height + panel.height, 0);
    await page.mouse.move(0,0);
    await expect(stage).toBeHidden();
    expect((await card.boundingBox()).height).toBeCloseTo(start.height, 0);
    await card.locator('a').first().focus();
    await expect(stage).toBeVisible();
    await card.locator('a').first().blur();
  }
});

test.describe('touch previews', () => {
  test.use({hasTouch:true,viewport:{width:390,height:844}});
  test('tap to open and close', async ({page}) => {
    await page.goto('/');
    const card = page.locator('[data-demo=button]');
    const stage = card.locator('.bia-card-stage');
    await card.getByRole('button',{name:'Try'}).tap();
    await expect(stage).toBeVisible();
    await card.getByRole('button',{name:'Close'}).tap();
    await expect(stage).toBeHidden();
  });
});
