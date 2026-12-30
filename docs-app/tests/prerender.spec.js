import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const guides = JSON.parse(readFileSync(resolve('src/data/guides.json'), 'utf8'));
const sitemap = readFileSync(resolve('public/sitemap.xml'), 'utf8');
const sitemapUrls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
const paths = sitemapUrls.map(url => new URL(url).pathname);

test('sitemap covers the catalog and guides with unique URLs', async ({ page }) => {
  expect(new Set(sitemapUrls).size).toBe(sitemapUrls.length);
  expect(paths).toContain('/guides');
  expect(paths.filter(path => path.startsWith('/guides/'))).toEqual(guides.map(guide => '/guides/' + guide.slug));
  await page.goto('/');
  await expect(page).toHaveTitle('Silica UI \u2013 Web Components for React, Vue, Angular & HTML');
});

test.describe('all pre-rendered documentation routes without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every route serves full readable HTML, SEO tags, and no mobile overflow', async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 390, height: 844 });

    await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
    for (const pathname of paths) {
      const response = await page.goto(pathname);
      expect(response?.status(), pathname).toBe(200);
      await expect(page.locator('#root'), pathname).toHaveAttribute('data-prerendered', pathname);
      await expect(page.locator('h1').first(), pathname).toBeVisible();
      await expect(page.locator('link[rel="canonical"]'), pathname).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]'), pathname).toHaveAttribute('href', `https://silica-ui.space${pathname}`);
      await expect(page.locator('meta[name="description"]'), pathname).toHaveAttribute('content', /\S+/);
      await expect(page.locator('.route-loader'), pathname).toHaveCount(0);
      if (pathname === '/guides') {
        await expect(page.locator('#catalog-main a[href^="/guides/"]')).toHaveCount(guides.length);
      } else if (pathname.startsWith('/guides/')) {
        const guide = guides.find(item => pathname === '/guides/' + item.slug);
        await expect(page.locator('h1')).toHaveText(guide.title);
        await expect(page.locator('#usage pre').first()).toBeVisible();
        await expect(page.locator('#verification')).toBeVisible();
      }
      if (pathname === '/') {
        await expect(page.locator('h1')).toHaveAttribute('aria-label', 'SILICA UI');
        await expect(page.locator('.water-hero-lead')).toContainText('Silica UI is an open-source web component library');
        await expect(page.locator('img:not([alt])')).toHaveCount(0);
      } else expect(await page.title(), pathname).toMatch(/\| Silica UI$/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), pathname).toBe(true);
    }
  });
});

for (const pathname of ['/getting-started', '/components', '/design-system', '/examples', '/components/button']) {
  test(`direct visit to ${pathname} hydrates pre-rendered DOM cleanly`, async ({ page }) => {
    test.setTimeout(60000);
    await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
    let release;
    const boot = new Promise(resolve => { release = resolve; });
    await page.route(/\/assets\/index-[^/]+\.js$/, async route => {
      await boot;
      await route.continue();
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    let initialMain;
    try {
      await page.goto(pathname, { waitUntil: 'commit' });
      const main = page.locator('#catalog-main');
      await expect(main.locator('h1').first()).toBeVisible();
      initialMain = await main.elementHandle();
      await expect(page.locator('.catalog-search input')).toBeDisabled();
      if (pathname === '/getting-started') await expect(page.getByRole('button', { name: 'Modular bundles' })).toBeDisabled();
    } finally {
      release();
    }

    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('.catalog-search input')).toBeEnabled();
    if (pathname === '/getting-started') await expect(page.getByRole('button', { name: 'Modular bundles' })).toBeEnabled();
    await expect.poll(() => initialMain.evaluate(el => el === document.getElementById('catalog-main'))).toBe(true);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://silica-ui.space${pathname}`);
    expect(errors).toEqual([]);
  });
}
