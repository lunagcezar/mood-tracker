import { expect, test } from '@playwright/test';

function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const today = localToday();
const importPayload = {
  app: 'mood-tracker',
  schemaVersion: 1,
  exportedAt: '2026-01-02T00:00:00.000Z',
  entries: [
    {
      id: `mood:${today}`,
      entryDate: today,
      dayRating: 7,
      dayDetails: 'Imported note',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      schemaVersion: 1,
    },
  ],
};

test('creates an entry, shows it on the calendar and deletes it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Year Average')).toBeVisible();

  await page.getByRole('button', { name: 'Create a new entry' }).click();
  await expect(page).toHaveURL(/\/create$/);

  await page.getByLabel('Entry details').fill('A calm day');
  await page.getByRole('button', { name: 'Save mood entry' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('5.00').first()).toBeVisible();

  await page.goto('/calendar');
  await expect(page.getByText('Mood details')).toBeVisible();
  await expect(page.getByText('A calm day')).toBeVisible();

  await page.getByRole('button', { name: 'Delete mood entry' }).click();
  await expect(page.getByText('Delete this entry?')).toBeVisible();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();

  await expect(page.getByText('Mood details')).not.toBeVisible();
});

test('exports the history as JSON', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Create a new entry' }).click();
  await page.getByLabel('Entry details').fill('Export me');
  await page.getByRole('button', { name: 'Save mood entry' }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/settings');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export data/ }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/^mood-tracker-\d{4}-\d{2}-\d{2}\.json$/);
});

test('imports a JSON export additively', async ({ page }) => {
  await page.goto('/settings');

  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /Import data/ }).click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({
    name: 'mood-tracker-export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(importPayload)),
  });

  await expect(page.getByText(/Imported: 1/)).toBeVisible();
  await page.goto('/calendar');
  await expect(page.getByText('Imported note')).toBeVisible();
});

test('switches the interface language to Portuguese', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('button', { name: /Language/ }).click();
  await page.getByText('Portuguese (Brazil)').click();
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('Idioma')).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('Média do Ano')).toBeVisible();
});
