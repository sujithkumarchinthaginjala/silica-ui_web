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

test('footer shows its reflected wordmark and keeps links usable', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveCSS('height', '450px');
  await expect(footer.getByRole('navigation')).toHaveCount(0);
  await expect(footer.locator('.gh-star-pill svg')).toHaveCSS('fill', 'rgb(255, 201, 67)');
  await expect(footer.getByRole('link',{name:'GitHub'})).toBeVisible();
  await expect(footer.getByRole('link',{name:'npm'})).toBeVisible();
  await expect(footer.locator('.silica-wordmark')).toHaveText('Silica UI');
  const reflection = footer.locator('canvas');
  await expect(reflection).toBeVisible();
  await expect.poll(() => reflection.evaluate(canvas => canvas.toDataURL().length)).toBeGreaterThan(10000);
  await page.setViewportSize({width:390,height:844});
  await expect(footer).toHaveCSS('height', '422px');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('button',{name:'Back to top'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await footer.getByRole('button',{name:'Back to top'}).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
});
