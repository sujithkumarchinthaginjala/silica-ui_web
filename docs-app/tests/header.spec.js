import { test, expect } from '@playwright/test';

test('home keeps the title and copy button visible while scrolling', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 1440, height: 800});
  await page.goto('/');
  const command = page.getByRole('button', {name:'Copy npm i silica-ui'});
  const title = page.locator('.home-title');
  const header = page.locator('.home-header');
  const navigation = header.getByRole('navigation', {name: 'Primary destinations'});
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(header).toHaveCSS('backdrop-filter', /blur\(/);
  await expect(navigation).toBeVisible();
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(command).toBeVisible();
  await expect(command).toHaveCSS('height', '36px');
  await command.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm i silica-ui');
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(command).toBeInViewport();
  await expect(title).toBeInViewport();
  await expect(navigation).toBeInViewport();
  expect(Math.abs((await header.boundingBox()).y)).toBeLessThan(1);
  await page.evaluate(() => navigator.clipboard.writeText(''));
  await command.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm i silica-ui');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(command).toBeInViewport();
  await page.setViewportSize({width: 390, height: 844});
  await expect(command).toHaveCSS('height', '34px');
  await expect(navigation).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(command).toBeInViewport();
  await page.reload();
  await expect(command).toBeInViewport();
});

test('getting started uses the minimal shared sidebar and copyable setup', async ({ page, context }, testInfo) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:1440,height:800});
  await page.goto('/getting-started');
  await expect(page.getByRole('heading', {name:'Getting started', exact: true})).toBeVisible();
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(page.locator('.component-catalog')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(page.locator('.catalog-detail-section')).toHaveCount(3);
  await page.screenshot({path: testInfo.outputPath('getting-started.png')});
  const installation = page.locator('#installation');
  await expect(installation.locator('pre')).toContainText('npm install silica-ui@1.1.0');
  await installation.getByRole('button', {name:'pnpm', exact:true}).click();
  await installation.getByRole('button', {name:'Copy code'}).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pnpm add silica-ui@1.1.0');
  const usage = page.locator('#usage');
  for (const [framework, expected] of [['HTML / JS', 'silica-ui/register/button'], ['React', 'silica-ui/react'], ['Vue', 'silica-ui/vue'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
    await usage.getByRole('button', {name:framework, exact:true}).click();
    await expect(usage.locator('pre')).toContainText(expected);
  }
  await usage.getByRole('button', {name:'Preview', exact:true}).click();
  await expect(usage.locator('sil-button')).toBeVisible();
  await page.goto('/getting-started#frameworks');
  await expect(page).toHaveURL(/getting-started#usage$/);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({width,height:800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.setViewportSize({width:390,height:800});
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('searchbox', {name:'Search sections'})).toBeFocused();
  await page.keyboard.press('Escape');
  const menu = page.getByRole('button', {name:'Toggle documentation navigation'});
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.click();
  await page.getByRole('link', {name:/All components/}).click();
  await expect(page).toHaveURL(/components$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button', {name:'Toggle component navigation'}).click();
  await page.getByRole('link', {name:'Getting started',exact:true}).click();
  await expect(page).toHaveURL(/getting-started$/);
});

test('brand icon and dynamic tab names match the current page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('silica-ui');
  const favicon = page.locator('link[rel=icon]');
  await expect(favicon).toHaveAttribute('type', 'image/png');
  const href = await favicon.evaluate(el => el.href);
  const result = await page.request.get(href);
  expect(result.ok()).toBe(true);
  expect(result.headers()['content-type']).toContain('image/png');
  const homeMark = page.locator('.home-brand-mark');
  await expect(homeMark).toBeVisible();
  expect(await homeMark.evaluate(el => el.src)).toBe(href);
  await page.locator('.home-header').getByRole('link', { name: 'Components', exact: true }).click();
  await expect(page).toHaveTitle('silica-ui | Components');
  expect(await page.locator('.catalog-brand-mark').evaluate(el => el.src)).toBe(href);
  await page.locator('.catalog-index-link[href="/components/button"]').click();
  await expect(page).toHaveTitle('silica-ui | Button');
  await page.goBack();
  await expect(page).toHaveTitle('silica-ui | Components');
  await page.getByRole('link', { name: 'Design system', exact: true }).click();
  await expect(page).toHaveTitle('silica-ui | Design system');
  await page.getByRole('link', { name: 'Examples', exact: true }).click();
  await expect(page).toHaveTitle('silica-ui | Examples');
  await page.getByRole('link', { name: 'Getting started', exact: true }).click();
  await expect(page).toHaveTitle('silica-ui | Getting started');
  await page.getByRole('navigation', { name: 'Website links' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveTitle('silica-ui');
});
