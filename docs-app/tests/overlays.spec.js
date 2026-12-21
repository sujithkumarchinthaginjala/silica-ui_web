import { test, expect } from '@playwright/test';

async function expectOnscreen(panel) {
  await expect(panel).toBeVisible();
  await expect.poll(() => panel.evaluate(el => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.left >= -1 && box.top >= -1 &&
      box.right <= document.documentElement.clientWidth + 1 && box.bottom <= window.innerHeight + 1;
  })).toBe(true);
}

for (const width of [390, 1440]) {
  test('select overlays escape preview cards at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('/components/select');
    const select = page.locator('.catalog-detail > .catalog-example-card sil-select');
    await select.evaluate(el => el.scrollIntoView({block:'end', behavior:'instant'}));
    await select.locator('[part="trigger"]').click();
    await expect(select).toHaveAttribute('data-site-overlay-open', '');
    await expectOnscreen(select.locator('[part="menu"]'));
    await select.getByRole('option', {name: /Business/}).click();
    await expect.poll(() => select.evaluate(el => el.value)).toBe('business');
    await expect(select).not.toHaveAttribute('data-site-overlay-open', '');

    await page.goto('/examples#settings-page');
    const nested = page.locator('#settings-page sil-select[aria-label="Primary region"]');
    await nested.locator('[part="trigger"]').click();
    await expectOnscreen(nested.locator('[part="menu"]'));
    await nested.getByRole('option', {name: /Mumbai/}).click();
    await expect.poll(() => nested.evaluate(el => el.value)).toBe('ap');
  });
}

test('combobox, navigation, tooltip and model menu stay visible', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 720});
  await page.goto('/components/combobox');
  const combo = page.locator('.catalog-detail > .catalog-example-card sil-combobox');
  await combo.locator('input').click();
  await expectOnscreen(combo.locator('[part="list"]'));
  await combo.getByRole('option', {name: /Sam Patel/}).click();
  await expect.poll(() => combo.evaluate(el => el.value)).toBe('sam');

  await page.goto('/components/navigation-menu');
  const navigation = page.locator('.catalog-detail > .catalog-example-card sil-navigation-menu');
  await navigation.getByRole('button', {name: /Resources/}).click();
  await expectOnscreen(navigation.locator('[part="viewport"]'));

  await page.goto('/components/tooltip');
  const tooltip = page.locator('.catalog-detail > .catalog-example-card sil-tooltip');
  await tooltip.getByRole('button').hover();
  await expectOnscreen(tooltip.locator('[part="bubble"]'));

  await page.goto('/components/prompt-input');
  const prompt = page.locator('.catalog-detail > .catalog-example-card sil-prompt-input');
  await prompt.getByRole('button', {name: 'Select model'}).click();
  await expectOnscreen(prompt.locator('[data-model-menu]'));
  await prompt.getByRole('option', {name: /Fast/}).click();
  await expect.poll(() => prompt.evaluate(el => el.model)).toBe('fast');
});

test('toast stacks keep their native width and drawers use the top layer', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 720});
  await page.goto('/components/toast#examples');
  const example = page.locator('#examples .catalog-example-card');
  await example.locator('sil-button').click();
  const stack = example.locator('sil-toast-stack');
  await expect.poll(() => stack.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(200);
  await expect(stack.locator('sil-toast')).toBeVisible();

  await page.goto('/components/drawer');
  const drawer = page.locator('.catalog-detail > .catalog-example-card sil-drawer');
  await page.locator('.catalog-detail > .catalog-example-card sil-button').filter({hasText:'Open settings'}).click();
  await expect.poll(() => drawer.locator('dialog').evaluate(el => el.matches(':modal'))).toBe(true);
  await drawer.evaluate(el => {
    const select = document.createElement('sil-select');
    select.setAttribute('value', 'dark');
    select.innerHTML = '<option value="dark">Graphite</option><option value="light">Chalk</option>';
    el.append(select);
  });
  await drawer.locator('sil-select [part="trigger"]').click();
  await expectOnscreen(drawer.locator('sil-select [part="menu"]'));
  await drawer.locator('sil-select').getByRole('option', {name: 'Chalk'}).click();
  await drawer.locator('sil-button').filter({hasText:'Done'}).click();
  await expect.poll(() => drawer.locator('dialog').evaluate(el => el.matches(':modal'))).toBe(false);
});

test('date, time and country-code input popovers remain onscreen', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 720});
  for (const type of ['tel', 'date', 'time']) {
    await page.goto('/components/input#examples');
    const input = page.locator(`#examples sil-input[type="${type}"]`);
    await input.getByRole('button', {name: type === 'tel' ? 'Select country dial code' : 'Open picker'}).click();
    await expect(input).toHaveAttribute('data-site-overlay-open', '');
    await expectOnscreen(input.locator('[part="popover"]'));
  }
});

test('homepage select exposes the expanded state and stays in the viewport', async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 800});
  await page.goto('/');
  const exhibit = page.getByRole('region', { name: 'Component exhibit' });
  await exhibit.getByRole('button', { name: 'Select', exact: true }).click();
  const select = exhibit.locator('sil-select');
  await exhibit.getByRole('button', { name: 'Expand options' }).click();
  await expect(select).toHaveAttribute('data-site-overlay-open', '');
  await expect(exhibit.getByLabel('Current state')).toHaveText('Expanded');
  await expectOnscreen(select.locator('[part="menu"]'));
  await select.getByRole('option', {name: /Business/}).click();
  await expect.poll(() => select.evaluate(el => el.value)).toBe('business');
});
