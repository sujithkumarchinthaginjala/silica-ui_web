import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test('shared black documentation layout at ' + width, async ({ page, context }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });
    for (const [route, title] of [['/getting-started', 'Getting started'], ['/components', 'Components'], ['/design-system', 'Design system'], ['/examples', 'Examples']]) {
      await page.goto(route);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('.component-catalog')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
      await expect(page.locator('.catalog-sidebar')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
      await expect(page.locator('.site-header')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (route !== '/components') await page.screenshot({ path: testInfo.outputPath(title.toLowerCase().replace(' ', '-') + '.png') });
    }
    await page.goto('/design-system#colors');
    await expect(page.locator('.foundation-theme-card')).toHaveCount(4);
    await expect(page.locator('.foundation-color-swatch')).toHaveCount(68);
    const canvas = page.locator('[data-color-role=canvas]');
    await expect(canvas.locator('[data-palette=dark] .foundation-color-swatch')).toHaveCSS('background-color', 'rgb(25, 25, 30)');
    await expect(canvas.locator('[data-palette=light] .foundation-color-swatch')).toHaveCSS('background-color', 'rgb(242, 243, 245)');
    await expect(canvas.locator('[data-palette=atelier] .foundation-color-swatch')).toHaveCSS('background-color', 'rgb(240, 234, 224)');
    await expect(canvas.locator('[data-palette=nocturne] .foundation-color-swatch')).toHaveCSS('background-color', 'rgb(28, 26, 23)');
    await page.getByRole('button', { name: 'Copy --sil-canvas', exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('var(--sil-canvas)');
    for (const theme of ['dark','light','atelier','nocturne']) {
      const specimen = page.locator('[data-theme-card=' + theme + ']');
      await expect(specimen.locator('sil-button')).toHaveAttribute('data-theme',theme);
      await expect(specimen.locator('sil-input')).toHaveAttribute('data-theme',theme);
    }
    const setup = page.locator('#themes');
    for (const [framework, expected] of [['HTML / JS', 'sil-select-change'], ['React', 'silica-ui/react'], ['Vue', 'silica-ui/vue'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
      await setup.getByRole('button', {name:framework, exact:true}).click();
      await expect(setup.locator('pre').filter({hasText:expected})).toBeVisible();
      for (const theme of ['dark','light','atelier','nocturne']) {
        await expect(setup.locator('pre').filter({hasText:expected})).toContainText(theme);
      }
    }
    const sizing = page.locator('#sizing');
    await sizing.getByRole('button', { name: 'Code', exact: true }).click();
    await expect(sizing.locator('pre')).toContainText('SilInput');
    await sizing.getByRole('button', { name: 'Vue', exact: true }).click();
    await expect(sizing.locator('pre')).toContainText('silica-ui/vue');
  });
}

test('examples use actual components and live workflow behavior', async ({ page }) => {
  await page.goto('/examples');
  await expect(page.locator('.workflow-section')).toHaveCount(6);
  await expect(page.locator('#auth-flow sil-login')).toBeAttached();
  await expect(page.locator('#dashboard-table sil-table')).toBeAttached();
  const settings = page.locator('#settings-page');
  await settings.locator('sil-button').filter({ hasText: 'Save changes' }).click();
  await expect(settings.locator('sil-snackbar')).toHaveAttribute('open', '');
  await settings.getByRole('button', {name: 'Code', exact: true}).click();
  for (const [framework, expected] of [['HTML / JS', 'silica-ui/register/card'], ['React', 'silica-ui/react'], ['Vue', 'silica-ui/vue'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
    await settings.getByRole('button', {name: framework, exact: true}).click();
    await expect(settings.locator('pre')).toContainText(expected);
    await expect(settings.locator('pre')).toContainText('bindActions');
  }
  const onboarding = page.locator('#profile-onboarding');
  await onboarding.locator('sil-button').filter({hasText: 'Continue'}).click();
  await expect.poll(() => onboarding.locator('sil-stepper').evaluate(el => el.active)).toBe(1);
  const form = page.locator('#form-validation');
  await form.locator('sil-input[name="packageScope"] input').fill('@silica');
  await form.locator('sil-input[name="maintainerEmail"] input').fill('test@example.com');
  await form.locator('sil-checkbox').click();
  await form.locator('sil-button[type="submit"]').click();
  await expect(form.locator('[data-preview-output]')).toBeVisible();
  await expect(form.locator('[data-preview-output]')).toContainText('@silica');
  await expect(form.locator('[data-preview-output]')).toContainText('test@example.com');
  await page.goto('/examples#overlays');
  await expect(page).toHaveURL(/#modal-notifications$/);
  const dialogs = page.locator('#modal-notifications');
  await dialogs.locator('sil-button').filter({hasText:'Review archive'}).click();
  await expect(dialogs.locator('sil-dialog')).toHaveAttribute('open', '');
  await dialogs.locator('sil-button').filter({hasText:'Review impact'}).click();
  await expect(dialogs.locator('sil-dialog')).toHaveAttribute('view', 'confirm');
  await dialogs.locator('sil-button').filter({hasText:'Confirm archive'}).click();
  await expect(dialogs.locator('sil-dialog')).not.toHaveAttribute('open', '');
});

test('application themes are independent and preserve the preview state and copied theme', async ({ page }) => {
  await page.goto('/examples');
  const sections = page.locator('.workflow-section');
  const selectors = sections.locator('.catalog-theme-select select');
  await expect(selectors).toHaveCount(6);
  for (const select of await selectors.all()) await expect(select).toHaveValue('dark');

  const dashboard = page.locator('#dashboard-table');
  const settings = page.locator('#settings-page');
  for (const [theme, palette] of [['light', 'chalk'], ['atelier', 'atelier'], ['nocturne', 'nocturne'], ['dark', 'graphite']]) {
    await dashboard.locator('.catalog-theme-select select').selectOption(theme);
    await expect(dashboard.locator('.catalog-preview')).toHaveAttribute('data-theme', theme);
    await expect(dashboard.locator('sil-line-chart')).toHaveAttribute('data-theme', theme);
    const colors = await dashboard.locator('.catalog-preview-body > div').first().evaluate((el, raw) => {
      const style = getComputedStyle(el);
      return [style.getPropertyValue('--sil-canvas').trim(), style.getPropertyValue('--sil-raw-' + raw + '-canvas').trim()];
    }, palette);
    expect(colors[0]).toBe(colors[1]);
    await expect(settings.locator('.catalog-preview')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  }

  const workspace = settings.locator('sil-input').first().locator('input');
  await workspace.fill('My workspace');
  await settings.locator('.catalog-theme-select select').selectOption('atelier');
  await expect(workspace).toHaveValue('My workspace');
  await expect(settings.locator('sil-input').first()).toHaveAttribute('data-theme', 'atelier');
  await settings.getByRole('button', { name: 'Code', exact: true }).click();
  for (const framework of ['HTML / JS', 'React', 'Vue', 'Angular']) {
    await settings.getByRole('button', { name: framework, exact: true }).click();
    await expect(settings.locator('pre')).toContainText('data-theme="atelier"');
    await expect(settings.locator('pre')).toContainText('--sil-raw-atelier-canvas');
  }
  await settings.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(workspace).toHaveValue('My workspace');
});

test('authentication example keeps its desktop layout within a scrollable preview', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/examples#auth-flow');
    const preview = page.getByRole('region', { name: 'Desktop authentication preview' });
    const login = preview.locator('sil-login');
    await expect(login).toBeVisible();
    const geometry = await login.evaluate(el => {
      const architecture = el.shadowRoot.querySelector('[part=architecture]').getBoundingClientRect();
      const form = el.shadowRoot.querySelector('#login-card').getBoundingClientRect();
      return { width: el.getBoundingClientRect().width, left: architecture.right, right: form.left, formWidth: form.width };
    });
    expect(geometry.width).toBeGreaterThan(580);
    expect(Math.abs(geometry.left - geometry.right)).toBeLessThan(1);
    expect(geometry.formWidth).toBeGreaterThan(300);
    if (width === 390) {
      expect(await preview.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      const email = login.locator('#login-card sil-input[name=email] input');
      const regionBox = await preview.boundingBox();
      const fieldBox = await email.boundingBox();
      expect(fieldBox.x).toBeGreaterThanOrEqual(regionBox.x);
      expect(fieldBox.x + fieldBox.width).toBeLessThanOrEqual(regionBox.x + regionBox.width);
      await email.fill('demo@example.com');
      await expect(email).toHaveValue('demo@example.com');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});


