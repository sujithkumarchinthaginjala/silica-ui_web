import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Silica UI Component Library Application (/app/)', () => {
  test('home screen renders only logo and folds, then runs library workbench, how-it-works, code & dark mode cleanly', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/app/');
    await page.evaluate(() =>
      Promise.all(['ui-button', 'ui-input', 'ui-tabs', 'ui-card', 'ui-modal'].map((t) => customElements.whenDefined(t)))
    );

    // 1. Minimal Home Screen: Logo + 4 collapsed library folds
    const homeView = page.locator('#home-view');
    const appShell = page.locator('#app-shell');
    await expect(homeView).toBeVisible();
    await expect(appShell).toBeHidden();
    await expect(homeView.locator('.brand-wordmark')).toHaveText('silica ui');
    await expect(homeView.locator('.fold-btn')).toHaveCount(4);
    await expect(homeView.locator('.fold-panel:not([hidden])')).toHaveCount(0);

    const homeAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(homeAxe.violations).toEqual([]);

    // 2. Unfold 01 Inputs -> Launch Button component page directly (no Getting Started prose)
    await page.locator('#fold-btn-inputs').click();
    await expect(page.locator('#fold-btn-inputs')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#fold-panel-inputs [data-go-page="comp/button"]').first().click();

    await expect(homeView).toBeHidden();
    await expect(appShell).toBeVisible();
    await expect(page.locator('.doc-title')).toHaveText('Button');
    await expect(page.locator('#sidebar-tree .nav-link')).toHaveCount(17);
    await expect(page.locator('#sec-how-it-works .how-card')).toHaveCount(3);
    await expect(page.locator('[data-demo-id="live-workbench"] .demo-code-drawer')).toBeVisible();

    const firstShowCode = page.locator('.demo-box').first().getByRole('button', { name: 'Show code' });
    await firstShowCode.click();
    await expect(page.locator('.demo-box').first().locator('.demo-code-drawer')).toBeVisible();

    // 3. Search modal (Ctrl+K)
    await page.locator('#search-trigger').click();
    await expect(page.locator('#search-modal')).toHaveAttribute('open', '');
    await page.locator('#search-modal-input input').fill('modal');
    await page.locator('#search-results .search-result-btn', { hasText: 'Dialog / Modal' }).click();
    await expect(page.locator('.doc-title')).toHaveText('Dialog / Modal');

    // 4. Dark theme + Axe check
    await page.locator('#ctrl-theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    const darkAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(darkAxe.violations).toEqual([]);

    // 5. Architecture ("How Silica Works"), Release Console & Return Home
    await page.locator('#sidebar-tree .nav-link[data-nav-route="standards"]').click();
    await expect(page.locator('.doc-title')).toHaveText('How Silica Works');
    await expect(page.locator('.how-card')).toHaveCount(4);

    await page.locator('#sidebar-tree .nav-link[data-nav-route="playground"]').click();
    await expect(page.locator('.doc-title')).toHaveText('Release Console');
    await page.locator('#pg-next-btn').click();
    await expect(page.locator('#pg-stepper')).toHaveAttribute('active', '1');

    await page.locator('#back-home-btn').click();
    await expect(homeView).toBeVisible();
    await expect(homeView.locator('.fold-panel:not([hidden])')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
