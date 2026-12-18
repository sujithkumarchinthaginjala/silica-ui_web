import { test, expect } from '@playwright/test';

async function scrollStory(page, fraction) {
  await page.evaluate(fraction => {
    const distance = document.querySelector('.silica-story').offsetHeight -
      document.querySelector('.silica-scene').offsetHeight;
    window.scrollTo({ top: fraction * distance, behavior: 'instant' });
  }, fraction);
}

for (const [width,height] of [[390,844],[1280,800],[360,640]]) {
  test('logo expands and reveals links at ' + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({width,height});
    await page.goto('/');
    const logo = page.locator('.silica-emblem');
    await expect(logo).toBeVisible();
    const before = await logo.boundingBox();
    const links = page.locator('.silica-sample:not([inert])');
    await expect(links).toHaveCount(0);
    await scrollStory(page, .56);
    await expect(links).toHaveCount(1);
    expect((await logo.boundingBox()).width).toBeGreaterThan(before.width * 2);
    await scrollStory(page, 1);
    await expect(links).toHaveCount(6);
    for (const link of await links.all()) await expect(link).toBeInViewport({ratio:.99});
    const overlaps = await links.evaluateAll(items => {
      const boxes = items.map(item => item.getBoundingClientRect());
      return boxes.some((a,i) => boxes.slice(i+1).some(b =>
        a.left < b.right && a.right > b.left && a.bottom > b.top && a.top < b.bottom));
    });
    expect(overlaps).toBe(false);
    await scrollStory(page, 0);
    await expect(links).toHaveCount(0);
  });
}

test('reduced motion shows the completed composition immediately', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.silica-sample:not([inert])')).toHaveCount(6);
  await page.getByRole('link', {name:'Open button documentation'}).click();
  await expect(page.locator('h1')).toHaveText('Button');
});
