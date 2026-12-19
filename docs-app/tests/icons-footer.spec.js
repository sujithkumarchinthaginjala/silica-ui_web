import { test, expect } from '@playwright/test';
import { listRegisteredIcons } from 'silica-ui';

test('the exhibition displays the complete native icon library', async ({page}) => {
  await page.goto('/');
  const card = page.locator('[data-demo=icon]');
  await card.scrollIntoViewIfNeeded();
  const icons = card.locator('[data-icon-library] sil-icon');
  const names = listRegisteredIcons();
  await expect(icons).toHaveCount(names.length);
  expect(await icons.evaluateAll(elements => elements.map(element => element.getAttribute('name')))).toEqual(names);
  expect(await icons.evaluateAll(elements => elements.every(element => Boolean(element.shadowRoot?.querySelector('svg'))))).toBe(true);
  await page.goto('/components/icon');
  await expect(page.locator('.catalog-detail [data-icon-library] sil-icon')).toHaveCount(names.length);
});

test('compact footer keeps links and the cursor glow strip', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  const footer = page.locator('.caustic-footer');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('navigation')).toHaveCount(0);
  await expect(footer.getByRole('link',{name:'GitHub'})).toBeVisible();
  await expect(footer.getByRole('link',{name:'npm'})).toBeVisible();
  const bounds = await footer.boundingBox();
  expect(bounds.height).toBeLessThan(185);
  await footer.hover({position:{x:Math.round(bounds.width*.6),y:16}});
  await expect.poll(() => footer.evaluate(el => el.style.getPropertyValue('--caustic-x'))).not.toBe('');
  await expect.poll(() => footer.locator('.caustic-pointer-glint').evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(.9);
  await page.setViewportSize({width:390,height:844});
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('button',{name:'Back to top'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await footer.getByRole('button',{name:'Back to top'}).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
});
