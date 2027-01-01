import { test, expect } from '@playwright/test';

test('the full header collapses to a centered menu and expands on hover or keyboard input', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 1440, height: 800});
  await page.goto('/');
  const header = page.locator('.home-header');
  const footer = page.locator('.site-footer');
  const command = header.getByRole('button', {name:'Copy npm i silica-ui'});
  const navigation = header.getByRole('navigation', {name: 'Primary destinations'});
  const menu = header.locator('.home-menu-toggle');
  await expect(header).toHaveCSS('position', 'sticky');
  await expect(header).toHaveCSS('height', '64px');
  await expect(header).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(footer).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(navigation).toBeVisible();
  await expect(command).toBeVisible();
  await command.click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npm i silica-ui');
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(command).toBeHidden();
  const pill = await header.boundingBox();
  expect(pill.width).toBeLessThan(250);
  await expect(menu).toHaveText('Silica UI');
  await expect(header.getByRole('button', {name:'Search documentation'})).toBeVisible();
  await expect(header.getByRole('button', {name:'Light theme'})).toBeVisible();
  expect(pill.height).toBeLessThan(50);
  expect(Math.abs(pill.x + pill.width / 2 - 720)).toBeLessThan(1);
  await menu.hover();
  await expect(navigation).toBeInViewport();
  await expect(command).toBeInViewport();
  await page.mouse.move(10, 200);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(navigation.getByRole('link', { name: 'Docs' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(command).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(command).toBeInViewport();
  await header.getByRole('button', { name: 'Light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(header).toHaveCSS('background-color', 'rgb(248, 249, 251)');
  await expect(footer).toHaveCSS('background-color', 'rgb(248, 249, 251)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('touch opens the compact menu and a tap outside dismisses it', async ({ browser, baseURL }) => {
  const page = await browser.newPage({viewport: {width: 320, height: 740}, hasTouch: true, reducedMotion: 'reduce'});
  try {
    await page.goto(baseURL);
    const header = page.locator('.home-header');
    await expect(header.getByRole('navigation')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
    const button = header.locator('.home-menu-toggle');
    await button.tap();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(header.getByRole('link', { name: 'Examples' })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.touchscreen.tap(4, 40);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  } finally {
    await page.close();
  }
});

test('getting started uses the minimal shared sidebar and copyable setup', async ({ page, context }, testInfo) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:1440,height:800});
  await page.goto('/getting-started');
  await expect(page.getByRole('heading', {name:'Getting started', exact: true})).toBeVisible();
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(page.locator('.component-catalog')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(page.locator('.catalog-detail-section')).toHaveCount(5);
  await expect(page.locator('#css-bundles')).toBeVisible();
  await page.screenshot({path: testInfo.outputPath('getting-started.png')});
  const installation = page.locator('#installation');
  await expect(installation.locator('pre')).toContainText('npm install silica-ui@1.3.0');
  await installation.getByRole('button', {name:'pnpm', exact:true}).click();
  await installation.getByRole('button', {name:'Copy code'}).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pnpm add silica-ui@1.3.0');
  const usage = page.locator('#usage');
  for (const [framework, expected] of [['HTML / JS', 'silica-ui/register/button'], ['React', 'silica-ui/react'], ['Vue', 'silica-ui/vue'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
    await usage.getByRole('button', {name:framework, exact:true}).click();
    await expect(usage.locator('.catalog-example-card pre')).toContainText(expected);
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
  await expect(page).toHaveTitle('Silica UI – Web Components for React, Vue, Angular & HTML');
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
  await expect(page).toHaveTitle('Web Components Catalog \u2013 All 59 Families | Silica UI');
  expect(await page.locator('.catalog-brand-mark').evaluate(el => el.src)).toBe(href);
  await page.locator('.catalog-index-link[href="/components/button"]').click();
  await expect(page).toHaveTitle('Button Web Component \u2013 Usage & API | Silica UI');
  await page.goBack();
  await expect(page).toHaveTitle('Web Components Catalog \u2013 All 59 Families | Silica UI');
  await page.getByRole('link', { name: 'Design system', exact: true }).click();
  await expect(page).toHaveTitle('Design System \u2013 Themes, Tokens & Layout Utilities | Silica UI');
  await page.getByRole('link', { name: 'Examples', exact: true }).click();
  await expect(page).toHaveTitle('Application Examples & Workflows | Silica UI');
  await page.getByRole('link', { name: 'Getting started', exact: true }).click();
  await expect(page).toHaveTitle('Getting Started \u2013 Install & Setup | Silica UI');
  await page.getByRole('navigation', { name: 'Website links' }).getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveTitle('Silica UI – Web Components for React, Vue, Angular & HTML');
});

test('home search is discoverable and opens the versioned documentation', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search documentation', exact: true });
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(trigger).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await expect(page.getByRole('link', { name: 'Skip to content' })).not.toBeInViewport();
  await trigger.click();
  const field = page.getByRole('combobox', { name: 'Search Silica UI' });
  await expect(field).toBeFocused();
  await expect(page.getByRole('option')).toHaveCount(5);
  await expect(page.locator('dialog.docs-search-dialog')).toHaveCSS('background-color', 'rgb(16, 16, 16)');
  await expect(page.locator('dialog.docs-search-dialog')).toHaveCSS('animation-name', 'none');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: testInfo.outputPath('desktop-search.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await field.fill('dialog');
  await expect(page.getByRole('option', { name: /Dialog/ }).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('home-search.png') });
  await field.press('Enter');
  await expect(page).toHaveURL(/\/components\/dialog$/);
  await expect(page.locator('h1')).toHaveText('Dialog');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://silica-ui.space/components/dialog');
});

test('search palette scrolls internally, aligns the close control and locks the background', async ({ page }, testInfo) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1000, height: 650 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search documentation', exact: true });
  await expect(trigger).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.locator('.home-menu-toggle').hover();
  await trigger.click();

  const palette = page.getByRole('dialog', { name: 'Search Silica UI documentation' });
  const field = palette.getByRole('combobox', { name: 'Search Silica UI' });
  const close = palette.getByRole('button', { name: 'Close search', exact: true });
  const results = palette.getByRole('listbox', { name: 'Search results' });
  await expect(field).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-search-open', '');
  await expect(palette).toHaveCSS('animation-name', 'docs-search-enter');
  const pagePosition = await page.evaluate(() => window.scrollY);
  const centerOffset = await palette.evaluate(dialog => {
    // Sample both controls in the same frame during the entrance animation.
    const input = dialog.querySelector('.docs-search-input').getBoundingClientRect();
    const closeButton = dialog.querySelector('.docs-search-close').getBoundingClientRect();
    return Math.abs(input.y + input.height / 2 - closeButton.y - closeButton.height / 2);
  });
  expect(centerOffset).toBeLessThanOrEqual(1);

  await field.fill('d');
  await expect.poll(() => results.getByRole('option').count()).toBeGreaterThan(10);
  const dimensions = await results.evaluate(element => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    bottom: element.getBoundingClientRect().bottom,
    panelBottom: element.closest('dialog').getBoundingClientRect().bottom,
  }));
  expect(dimensions.scrollHeight).toBeGreaterThan(dimensions.clientHeight);
  expect(dimensions.bottom).toBeLessThan(dimensions.panelBottom);

  await results.hover();
  await page.mouse.wheel(0, 350);
  await expect.poll(() => results.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(pagePosition);

  await page.mouse.wheel(0, 5000);
  await expect.poll(() => results.evaluate(element =>
    Math.abs(element.scrollHeight - element.clientHeight - element.scrollTop)
  )).toBeLessThanOrEqual(2);
  await page.mouse.wheel(0, 500);
  expect(await page.evaluate(() => window.scrollY)).toBe(pagePosition);

  await field.fill('di');
  await field.fill('d');
  await field.press('ArrowUp');
  await expect(results.getByRole('option').last()).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => results.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await page.screenshot({ path: testInfo.outputPath('desktop-search-scrolled.png') });

  await palette.getByRole('button', { name: 'Clear search', exact: true }).click();
  await expect(field).toBeFocused();
  await expect(results.getByRole('option')).toHaveCount(5);

  await page.setViewportSize({ width: 320, height: 568 });
  await field.fill('d');
  await expect.poll(() => results.getByRole('option').count()).toBeGreaterThan(10);
  const mobile = await palette.boundingBox();
  expect(mobile.x).toBeGreaterThanOrEqual(0);
  expect(mobile.x + mobile.width).toBeLessThanOrEqual(320);
  expect(mobile.y + mobile.height).toBeLessThanOrEqual(568);
  await page.screenshot({ path: testInfo.outputPath('mobile-search-many-results.png') });

  await close.click();
  await expect(palette).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-search-open', '');
  await expect(trigger).toBeFocused();

  await page.mouse.move(160, 400);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(pagePosition);

  const menu = page.locator('.home-menu-toggle');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Control+k');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(palette).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('branded loader is present during lazy loading of a missing route', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 800 });
  let releaseBoot;
  const boot = new Promise(resolve => { releaseBoot = resolve; });
  let releaseRoute;
  const routeReady = new Promise(resolve => { releaseRoute = resolve; });
  let routeRequested;
  const requested = new Promise(resolve => { routeRequested = resolve; });
  await page.route(/\/assets\/index-[^/]+\.js$/, async route => {
    await boot;
    await route.continue();
  });
  await page.route(/\/assets\/NotFoundPage-[^/]+\.js$/, async route => {
    routeRequested();
    await routeReady;
    await route.continue();
  });

  try {
    await page.goto('/missing-page', { waitUntil: 'commit' });
    releaseBoot();
    await requested;
    const loader = page.locator('.route-loader');
    const mark = loader.locator('.route-loader-logo');
    const track = loader.locator('.route-loader-track');
    await expect(loader).toBeVisible();
    await expect(loader).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    await expect.poll(() => mark.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect.poll(() => track.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('route-loader-orbit');
    await page.screenshot({ path: testInfo.outputPath('site-loader.png') });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => track.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
    await page.setViewportSize({ width: 320, height: 568 });
    const bounds = await loader.locator('.route-loader-stage').boundingBox();
    expect(Math.abs(bounds.x + bounds.width / 2 - 160)).toBeLessThanOrEqual(1);
    expect(Math.abs(bounds.y + bounds.height / 2 - 284)).toBeLessThanOrEqual(1);
    await expect(loader.locator('.route-loader-label')).toHaveText('Loading Silica UI');
  } finally {
    releaseBoot();
    releaseRoute();
  }
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('.route-loader')).toHaveCount(0);
});

test('missing routes use the interactive 404 design and recover through site navigation', async ({ page }, testInfo) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/missing-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page).toHaveTitle('silica-ui | Page not found');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, follow');
  const digits = page.locator('.not-found-digits .silica-letter-box');
  await expect(digits).toHaveCount(3);
  await expect(page.locator('.not-found-water canvas')).toBeVisible();
  await expect(page.locator('.not-found-editorial')).toHaveCSS('opacity', '1');
  await page.screenshot({ path: testInfo.outputPath('404-desktop.png') });
  await digits.first().click();
  await expect.poll(() => digits.first().locator('.silica-letter-visible').evaluate(el => {
    return new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
  }), { timeout: 4000 }).toBeGreaterThan(45);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.not-found-water canvas')).toHaveCount(0);
  await expect(page.locator('.not-found-still-water')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 568 });
  const home = page.getByRole('link', { name: 'Go home' });
  const browse = page.getByRole('link', { name: 'Browse components' });
  await expect(home).toBeInViewport();
  await expect(browse).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: testInfo.outputPath('404-mobile.png') });

  await page.goto('/components/missing-component');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('.component-catalog')).toHaveCount(0);
  await browse.click();
  await expect(page).toHaveURL(/\/components$/);
  await expect(page.getByRole('heading', { name: 'Components', exact: true })).toBeVisible();
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'index, follow');
  await page.goBack();
  await expect(home).toBeVisible();
  await home.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.home-header')).toBeVisible();
});

test('deployed routing middleware agrees with the site routes and preserves static assets', async () => {
  const { readFileSync } = await import('node:fs');
  const { onRequest } = await import('../functions/_middleware.js');
  const catalogRoutes = JSON.parse(readFileSync(new URL('../src/data/catalog-routes.json', import.meta.url), 'utf8'));
  const validRoutes = [...catalogRoutes.pages, ...catalogRoutes.componentSlugs.filter(slug => slug && slug !== 'login' && !catalogRoutes.componentAliases[slug]).map(slug => '/components/' + slug)];
  const cases = [
    ...validRoutes.map(route => [route, 'text/html', 200]),

    ['/missing-page', 'text/html', 404],
    ['/components/missing-component', 'text/html', 404],
    ['/components/button/unknown', 'text/html', 404],
    ['/components%2Fbutton', 'text/html', 404],
    ['/getting-started%2F', 'text/html', 404],
    ['/assets/index.js', 'text/javascript', 200],
    ['/assets/missing.js', 'text/html', 404],
    ['/sitemap.xml', 'application/xml', 200],
  ];
  for (const [route, contentType, status] of cases) {
    const response = await onRequest({
      request: new Request('https://silica-ui.space' + route),
      next: async () => new Response('response', { headers: { 'Content-Type': contentType } }),
    });
    expect(response.status, route).toBe(status);
    expect(await response.text()).toBe('response');
  }
  for (const [from, to] of [
    ['/Components/button/', '/components/button'],
    ['/components/%62utton', '/components/button'],
    ['/components/button%2F', '/components/button'],
    ['/components/modal?source=docs', '/components/dialog?source=docs'],
    ['/components/login', '/components'],
  ]) {
    const redirect = await onRequest({
      request: new Request('https://silica-ui.space' + from),
      next: async () => { throw new Error('Unexpected asset request'); },
    });
    expect(redirect.status).toBe(301);
    expect(redirect.headers.get('location')).toBe('https://silica-ui.space' + to);
  }
  const redirect = await onRequest({
    request: new Request('https://silica-ui.pages.dev/unknown'),
    next: async () => { throw new Error('Unexpected asset request'); },
  });
  expect(redirect.status).toBe(301);
  expect(redirect.headers.get('location')).toBe('https://silica-ui.space/unknown');
});
