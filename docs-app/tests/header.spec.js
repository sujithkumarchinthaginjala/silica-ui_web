import { test, expect } from '@playwright/test';

test('home keeps only the title after scrolling until refresh', async ({ page }) => {
  await page.goto('/');
  const command = page.getByRole('button', {name:'Copy npm i silica-ui'});
  const title = page.locator('.home-title');
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(command).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(command).toBeHidden();
  await expect(title).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(command).toBeHidden();
  await page.reload();
  await expect(command).toBeVisible();
});

test('header copies install command and provides mobile navigation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/getting-started');
  const header = page.locator('.site-header');
  await page.setViewportSize({width:1440,height:800});
  const strand = header.locator('.mast-ribbon path').first();
  await expect(strand).toHaveAttribute('d', /^M/);
  const start = await strand.getAttribute('d');
  await header.getByRole('link',{name:'Components'}).focus();
  await expect.poll(() => strand.getAttribute('d')).not.toBe(start);
  await header.getByRole('button', {name:'Copy npm i silica-ui'}).click();
  await expect(header.locator('.install-command')).toHaveAttribute('data-copied','true');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm i silica-ui');
  for (const width of [1440,1300,1151,961,881,768,390,360,320]) {
    await page.setViewportSize({ width, height:800 });
    expect(await header.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  const menu = header.locator('.mast-menu');
  await menu.click();
  await header.getByTestId('theme-switcher').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.click();
  await header.getByRole('link', {name:'Components'}).click();
  await expect(page).toHaveURL(/components$/);
  await header.locator('.mast-search').click();
  await expect(page.locator('ui-modal[open]')).toBeVisible();
});
