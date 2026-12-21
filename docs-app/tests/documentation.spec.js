import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test('shared dark canvas documentation layout at ' + width, async ({ page, context }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 900 });
    for (const [route, title] of [['/getting-started', 'Getting started'], ['/components', 'Components'], ['/design-system', 'Design system'], ['/examples', 'Examples']]) {
      await page.goto(route);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('.component-catalog')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
      await expect(page.locator('.catalog-sidebar')).toHaveCSS('background-color', 'rgb(11, 11, 14)');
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
    for (const [framework, expected] of [['HTML / JS', 'sil-theme-change'], ['React', 'SilThemeSwitch'], ['Vue', 'SilThemeSwitch'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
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
  await expect(page.locator('#auth-flow')).toHaveCount(0);
  await expect(page.locator('#dashboard-table sil-table')).toBeAttached();
  const table = page.locator('#dashboard-table sil-table');
  await table.getByRole('button', { name: 'Go to next page' }).click();
  await expect.poll(() => table.evaluate(el => el.page)).toBe(2);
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
  await expect(form.locator('[data-preview-output]')).toContainText('"registry": "public"');
  await form.locator('sil-button[type="reset"]').click();
  await expect(form.locator('[data-preview-output]')).toBeHidden();
  await page.goto('/examples#overlays');
  await expect(page).toHaveURL(/#modal-notifications$/);
  const dialogs = page.locator('#modal-notifications');
  await dialogs.locator('sil-button').filter({hasText:'Review archive'}).click();
  await expect(dialogs.locator('sil-dialog')).toHaveAttribute('open', '');
  await dialogs.locator('sil-button').filter({hasText:'Review impact'}).click();
  await expect(dialogs.locator('sil-dialog')).toHaveAttribute('view', 'confirm');
  await dialogs.locator('sil-button').filter({hasText:'Confirm archive'}).click();
  await expect(dialogs.locator('sil-dialog')).not.toHaveAttribute('open', '');
  const support = page.locator('#support-workspace');
  await support.locator('sil-chat').getByRole('button', { name: 'Project setup' }).click();
  await expect.poll(() => support.locator('sil-chat').evaluate(el => el.messages.some(message => message.text === 'Project setup'))).toBe(true);
  await expect(support.locator('sil-prompt-input').getByRole('button', { name: 'Reasoning effort' })).toBeVisible();
});

test('application themes are independent and preserve the preview state and copied theme', async ({ page }) => {
  await page.goto('/examples');
  const sections = page.locator('.workflow-section');
  const selectors = sections.locator('.catalog-theme-switch');
  await expect(selectors).toHaveCount(6);
  for (const select of await selectors.all()) await expect(select.locator('[data-theme-option="dark"]')).toHaveAttribute('aria-checked', 'true');

  const dashboard = page.locator('#dashboard-table');
  const settings = page.locator('#settings-page');
  for (const [theme, palette] of [['light', 'chalk'], ['atelier', 'atelier'], ['nocturne', 'nocturne'], ['dark', 'graphite']]) {
    await dashboard.locator(`.catalog-theme-switch [data-theme-option="${theme}"]`).click();
    await expect(dashboard.locator(`.catalog-theme-switch [data-theme-option="${theme}"]`)).toHaveAttribute('aria-checked', 'true');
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
  await settings.locator('.catalog-theme-switch [data-theme-option="atelier"]').click();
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

