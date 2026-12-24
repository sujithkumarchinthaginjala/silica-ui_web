import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sitemap = readFileSync(resolve('public/sitemap.xml'), 'utf8');
const sitemapUrls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
const nonRootRoutes = sitemapUrls
  .map(url => new URL(url).pathname)
  .filter(pathname => pathname !== '/');

test('sitemap lists 64 URLs and homepage carries the updated title', async ({ page }) => {
  expect(sitemapUrls).toHaveLength(64);
  await page.goto('/');
  await expect(page).toHaveTitle('Silica UI \u2013 Web Components for React, Vue, Angular & HTML');
});

test.describe('all pre-rendered documentation routes without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every route serves full readable HTML, SEO tags, and no mobile overflow', async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 390, height: 844 });

    for (const pathname of nonRootRoutes) {
      const response = await page.goto(pathname);
      expect(response?.status(), pathname).toBe(200);
      await expect(page.locator('#root'), pathname).toHaveAttribute('data-prerendered', pathname);
      await expect(page.locator('h1').first(), pathname).toBeVisible();
      await expect(page.locator('link[rel="canonical"]'), pathname).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]'), pathname).toHaveAttribute('href', `https://silica-ui.space${pathname}`);
      await expect(page.locator('meta[name="description"]'), pathname).toHaveAttribute('content', /\S+/);
      await expect(page.locator('.route-loader'), pathname).toHaveCount(0);
      expect(await page.title(), pathname).toMatch(/\| Silica UI$/);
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
    } finally {
      release();
    }

    await page.waitForLoadState('domcontentloaded');
    await expect.poll(() => initialMain.evaluate(el => el === document.getElementById('catalog-main'))).toBe(true);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://silica-ui.space${pathname}`);
    expect(errors).toEqual([]);
  });
}
