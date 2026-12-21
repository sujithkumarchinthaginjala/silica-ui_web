import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test('live exhibit filters all 59 families and updates the running specimen at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const exhibit = page.getByRole('region', { name: 'Component exhibit' });
    const index = exhibit.getByRole('complementary', { name: 'Component index' });
    const state = exhibit.getByLabel('Current state');
    const switchControl = exhibit.getByRole('switch', { name: 'Notifications' });
    await expect(index.locator('.exhibit-index-list button')).toHaveCount(59);
    await switchControl.focus();
    await page.keyboard.press('Space');
    await expect(state).toHaveText('On');
    await expect(exhibit.getByLabel('Current markup')).toContainText('checked');

    await index.getByLabel('Component category').selectOption('AI & chat');
    await expect(index.locator('.exhibit-index-list button')).toHaveCount(6);
    await index.getByRole('button', { name: 'Prompt input' }).click();
    await expect(exhibit.locator('sil-prompt-input')).toBeVisible();
    await expect(exhibit.getByRole('link', { name: 'API reference' })).toHaveAttribute('href', '/components/prompt-input#api');

    await index.getByLabel('Component category').selectOption('All');
    await index.getByRole('searchbox').fill('<sil-input>');
    await expect(index.locator('.exhibit-index-list button')).toHaveCount(1);
    await index.getByRole('button', { name: 'Input', exact: true }).click();
    await exhibit.getByRole('button', { name: 'Invalid', exact: true }).click();
    await expect(state).toHaveText('Invalid email');
    await expect(exhibit.getByText('Enter a complete email address.', { exact: true })).toBeVisible();
    await exhibit.getByRole('textbox', { name: 'Email address' }).fill('visitor@example.com');
    await expect(state).toHaveText('Valid email');
    await expect(exhibit.getByLabel('Current markup')).toContainText('visitor@example.com');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test('release workflow supports manual OTP and publishing at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const stage = page.getByRole('article', { name: 'Interactive release demo' });
    await stage.getByRole('button', { name: 'Use demo account' }).click();
    await stage.getByRole('button', { name: 'Sign in', exact: true }).click();
    await stage.locator('sil-otp input').fill('111111');
    await stage.getByRole('button', { name: 'Verify code' }).click();
    await expect(stage.getByText(/That code does not match/)).toBeVisible();
    await stage.locator('sil-otp input').fill('248613');
    await stage.getByRole('button', { name: 'Verify code' }).click();
    await expect(stage.getByText('Verification successful')).toBeVisible();
    await expect(stage.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await stage.getByRole('textbox', { name: 'Release name' }).fill('Autumn release');
    await stage.getByRole('textbox', { name: 'Announcement' }).fill('New controls are available.');
    await expect(stage.locator('sil-carousel-slide').first()).toContainText('Autumn release');
    await stage.getByRole('button', { name: 'Review release' }).click();
    const review = stage.locator('sil-popover [part=content]');
    await expect(review).toHaveCSS('position', 'static');
    await expect(stage.locator('.workflow-demo-review')).toContainText('Autumn release');
    await stage.getByRole('button', { name: 'Publish release' }).click();
    await expect(stage.getByText('Release published', { exact: true })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Release workflow stages' }).locator('[aria-current="step"]')).toHaveText('Published');
  });
}

test('automatic playback advances the release and keeps the surrounding page still', async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const stage = page.getByRole('article', { name: 'Interactive release demo' });
  await stage.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const before = await page.evaluate(() => ({ y: scrollY, height: document.documentElement.scrollHeight }));
  await expect(stage.getByRole('heading', { name: 'Verify your sign-in' })).toBeVisible({ timeout: 7500 });
  await expect(stage.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 8500 });
  await expect(stage.getByText('Release published', { exact: true })).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => ({ y: scrollY, height: document.documentElement.scrollHeight }))).toEqual(before);
});
