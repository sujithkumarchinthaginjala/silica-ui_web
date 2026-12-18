import { test, expect } from '@playwright/test';

test('cover selection, code and preview stay in sync', async ({page}) => {
  await page.goto('/components/card#basic-usage');
  const lab = page.locator('.lesson-lab');
  const event = lab.locator('.lesson-event');
  await lab.locator('.cover-print').first().click();
  await expect(event).toContainText('cardId: "orbit"');
  await lab.getByText('Fold',{exact:true}).first().click();
  await expect(event).toContainText('cardId: "fold"');
  await expect(lab.locator('.cover-result')).toContainText('Fold');
  await lab.getByRole('tab',{name:'Code',exact:true}).click();
  await expect(lab.locator('pre')).toContainText('onUiCardSelect');
  await lab.getByRole('tab',{name:'Preview',exact:true}).click();
  await expect(lab.locator('.cover-result')).toContainText('Fold');
  await lab.locator('.cover-print').last().click();
  await expect(event).toContainText('selected: false');
  await expect(lab.locator('.cover-result')).toContainText('No cover chosen');
});

test('notification replacement and field privacy', async ({page}) => {
  await page.goto('/components/snackbar#basic-usage');
  const lab = page.locator('.lesson-lab');
  await lab.getByText('Trigger Success').click();
  await expect(lab.locator('.lesson-event')).toContainText('variant: "success"');
  await lab.getByText('Trigger Info').click();
  await expect(lab.locator('.lesson-event')).toContainText('ui-snackbar-replace');
  await page.goto('/components/input#basic-usage');
  await lab.locator('input[type=password]').fill('sample-text');
  await expect(lab.locator('.lesson-event')).toContainText('Field updated');
  await expect(lab.locator('.lesson-event')).not.toContainText('sample-text');
});
