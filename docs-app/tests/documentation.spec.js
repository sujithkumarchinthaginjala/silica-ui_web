import { test, expect } from '@playwright/test';

test('section navigation follows scrolling in both panels and the mobile sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  const sidebar = page.locator('.catalog-nav');
  const toc = page.getByRole('complementary', { name: 'On this page' });
  const current = panel => panel.locator('a[aria-current="location"]');
  const scrollTo = async id => {
    await page.locator(`#${id}`).waitFor({ state: 'visible' });
    await page.evaluate(async () => {
      const tags = new Set(Array.from(document.querySelectorAll('#catalog-main *'))
        .map(el => el.localName)
        .filter(name => name.includes('-')));
      await Promise.all([...tags].map(tag => customElements.whenDefined(tag)));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await page.locator(`#${id}`).evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  };

  await page.goto('/design-system');
  for (const id of ['colors', 'css-class-reference', 'motion', 'theme-overview']) {
    await scrollTo(id);
    await expect(current(sidebar)).toHaveAttribute('href', `/design-system#${id}`);
    await expect(current(toc)).toHaveAttribute('href', `/design-system#${id}`);
  }
  expect(new URL(page.url()).hash).toBe('');
  await toc.getByRole('link', { name: 'CSS bundles', exact: true }).click();
  await expect(current(sidebar)).toHaveAttribute('href', '/design-system#css-bundles');
  await expect(current(toc)).toHaveAttribute('href', '/design-system#css-bundles');
  await scrollTo('colors');
  await expect(current(toc)).toHaveAttribute('href', '/design-system#colors');
  await toc.getByRole('link', { name: 'CSS bundles', exact: true }).click();
  await expect(current(toc)).toHaveAttribute('href', '/design-system#css-bundles');

  await page.goto('/components/button#api');
  await expect(current(toc)).toHaveAttribute('href', '/components/button#api');
  await scrollTo('usage');
  await expect(current(sidebar)).toHaveAttribute('href', '/components/button#usage');
  await expect(current(toc)).toHaveAttribute('href', '/components/button#usage');

  await page.goto('/examples');
  await scrollTo('form-validation');
  await expect(current(sidebar)).toHaveAttribute('href', '/examples#form-validation');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/getting-started');
  await scrollTo('css-bundles');
  await page.getByRole('button', { name: 'Toggle documentation navigation' }).click();
  await expect(current(sidebar)).toHaveAttribute('href', '/getting-started#css-bundles');
  await expect(current(sidebar)).toBeVisible();
});

test('1.3.0 CSS bundles are discoverable and use packaged classes', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/getting-started#css-bundles');
  const setup = page.locator('#css-bundles');
  await expect(setup.getByRole('link', { name: 'all.css', exact: true })).toBeVisible();
  await setup.getByRole('button', { name: 'Modular bundles' }).click();
  for (const name of ['styles', 'layout', 'utilities']) await expect(setup.locator('pre')).toContainText(`silica-ui/${name}.css`);
  await setup.getByRole('button', { name: 'Tokens only' }).click();
  await expect(setup.locator('pre')).toContainText('silica-ui/tokens.css');
  await setup.getByRole('link', { name: 'utilities.css', exact: true }).click();
  await expect(page.locator('.css-bundle-entry')).toHaveCount(5);
  await expect(page.locator('#css-utilities pre')).toContainText('silica-ui/utilities.css');
  const search = page.getByRole('searchbox', { name: 'Search CSS classes' });
  const reference = page.locator('#css-class-reference');
  const directory = page.getByRole('table', { name: 'Layout and utility classes' });
  await expect(directory.getByRole('rowheader')).toHaveCount(4);
  await expect(directory.getByRole('cell')).toHaveCount(8);
  await expect(reference.locator('.css-directory-bundle')).toHaveCount(2);
  await reference.getByRole('button', { name: /layout\.css/ }).click();
  await expect(reference.locator('.css-directory-bundle')).toHaveCount(1);
  await search.fill('sil-card-matte');
  await expect(reference.getByText('No matching CSS classes.')).toBeVisible();
  await reference.getByRole('button', { name: 'Clear filters' }).click();
  await search.fill('sil-card-matte');
  await expect(page.locator('.css-class-list code')).toHaveText(['.sil-card-matte']);
  await reference.getByRole('button', { name: 'Copy sil-card-matte' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('sil-card-matte');
  const status = page.locator('#layout-utilities .sil-success-soft');
  await expect(status).toHaveCSS('padding-top', '12px');
  await expect(status).toHaveCSS('border-top-left-radius', '14px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.goto('/components/select');
  await expect(page.locator('#examples form[data-preview-form] sil-select')).toHaveAttribute('required', '');
  await expect(page.locator('#examples .example-css-classes')).toContainText('.sil-stack');
  await page.goto('/examples');
  await expect(page.locator('#dashboard-table .example-css-classes')).toContainText('.sil-grid');
});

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
    const picker = page.locator('.foundation-theme-switch');
    for (const theme of ['light','atelier','nocturne','dark']) {
      await picker.locator('[data-theme-option=' + theme + ']').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const specimen = page.locator('#theme-overview .catalog-preview');
      for (const tag of ['sil-button', 'sil-input']) {
        const colors = await specimen.locator(tag).evaluate(el => {
          const style = getComputedStyle(el);
          const root = getComputedStyle(document.documentElement);
          return [style.getPropertyValue('--sil-accent'), root.getPropertyValue('--sil-accent')];
        });
        expect(colors[0]).toBe(colors[1]);
      }
    }
    await expect(page.locator('#motion .sil-transition')).toBeVisible();
    await expect(page.locator('#motion [speed]')).toHaveCount(0);
    const setup = page.locator('#themes');
    for (const [framework, expected] of [['HTML / JS', 'sil-theme-change'], ['React', 'SilThemeSwitch'], ['Vue', 'SilThemeSwitch'], ['Angular', 'CUSTOM_ELEMENTS_SCHEMA']]) {
      await setup.getByRole('button', {name:framework, exact:true}).click();
      await expect(setup.locator('pre').filter({hasText:expected})).toBeVisible();
      await expect(setup.locator('pre').filter({hasText:expected})).toContainText(/include-system|includeSystem/);
      await expect(setup.locator('pre').filter({hasText:'setupTheme'})).toContainText("default: 'system'");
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

test('the system theme switch keeps keyboard focus and distinguishes preferences from palettes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/components/theme-switch');
  const control = page.locator('.catalog-preview sil-theme-switch').first();
  const option = name => control.locator('[data-theme-option=' + name + ']');
  await expect(page.locator('.catalog-preview').first()).not.toHaveAttribute('inert', '');
  await option('dark').click();
  await expect(option('dark')).toBeFocused();
  await control.evaluate(el => {
    el.addEventListener('sil-theme-preference-change', event => {
      el.dataset.preference = event.detail.preference;
    });
  });
  await page.keyboard.press('ArrowRight');
  await expect(option('system')).toBeFocused();
  await expect(control).toHaveAttribute('data-preference', 'system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(option('system')).toBeFocused();
  await page.keyboard.press('End');
  await expect(option('dark')).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('application previews inherit the document palette and keep form state', async ({ page }) => {
  await page.goto('/examples');
  const settings = page.locator('#settings-page');
  const workspace = settings.locator('sil-input').first().locator('input');
  await workspace.fill('My workspace');
  await expect(page.locator('.workflow-section [data-theme]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(workspace).toHaveValue('My workspace');
  for (const selector of ['#dashboard-table sil-line-chart', '#settings-page sil-input']) {
    const matches = await page.locator(selector).first().evaluate(el => {
      const style = getComputedStyle(el);
      return style.getPropertyValue('--sil-accent') === style.getPropertyValue('--sil-raw-chalk-accent');
    });
    expect(matches).toBe(true);
  }
  await settings.getByRole('button', { name: 'Code', exact: true }).click();
  for (const framework of ['HTML / JS', 'React', 'Vue', 'Angular']) {
    await settings.getByRole('button', { name: framework, exact: true }).click();
    await expect(settings.locator('pre')).not.toContainText('data-theme=');
    await expect(settings.locator('pre')).toContainText('silica-ui/all.css');
  }
  await settings.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(workspace).toHaveValue('My workspace');
});

