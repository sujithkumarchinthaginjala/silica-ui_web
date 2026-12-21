import { test, expect } from '@playwright/test';
import { listRegisteredIcons } from 'silica-ui';

test('the exhibition displays the complete native icon library', async ({page}) => {
  await page.goto('/');
  const exhibit = page.getByRole('region', { name: 'Component exhibit' });
  await exhibit.getByRole('button', { name: 'Icon', exact: true }).click();
  const icons = exhibit.locator('[data-icon-library] sil-icon');
  const names = listRegisteredIcons();
  await expect(icons).toHaveCount(names.length);
  expect(await icons.evaluateAll(elements => elements.map(element => element.getAttribute('name')))).toEqual(names);
  expect(await icons.evaluateAll(elements => elements.every(element => Boolean(element.shadowRoot?.querySelector('svg'))))).toBe(true);
  await page.goto('/components/icon');
  await expect(page.locator('.catalog-detail [data-icon-library] sil-icon')).toHaveCount(names.length);
});

test('editorial footer keeps package links and back-to-top navigation', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  const footer = page.locator('.drawing-footer');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('navigation')).toHaveCount(0);
  await expect(footer.getByRole('link',{name:'GitHub'})).toBeVisible();
  await expect(footer.getByRole('link',{name:'npm'})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('button',{name:'Back to top'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await footer.getByRole('button',{name:'Back to top'}).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
});
