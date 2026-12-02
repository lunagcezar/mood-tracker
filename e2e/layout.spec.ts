import { expect, test } from '@playwright/test';

test('home cards keep consistent lateral padding', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Year Average')).toBeVisible();

  const paddingLeft = await page.evaluate(() => {
    const card = [...document.querySelectorAll('div')].find((element) =>
      element.className.includes('bg-card'),
    );
    const wrapper = card?.parentElement;
    return wrapper ? Number.parseFloat(getComputedStyle(wrapper).paddingLeft) : 0;
  });

  expect(paddingLeft).toBeGreaterThanOrEqual(12);
});

test('offers a shortcut to create an entry for an empty calendar day', async ({ page }) => {
  await page.goto('/calendar');
  await expect(page.getByText('No entry for this day')).toBeVisible();

  const addEntryButton = page.getByRole('button', { name: 'Add entry' });
  await expect(addEntryButton).toBeVisible();
  const iconColor = await addEntryButton
    .locator('svg')
    .evaluate((element) => getComputedStyle(element).color);
  const buttonColor = await addEntryButton.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  expect(iconColor).toBeTruthy();
  expect(iconColor).not.toBe(buttonColor);

  await addEntryButton.click();

  await expect(page).toHaveURL(/\/create\?date=\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByLabel('Entry details')).toBeVisible();
});

test('does not offer an add-entry shortcut for a future day', async ({ page }) => {
  await page.goto('/calendar');
  await page.getByRole('button', { name: 'Next month' }).click();

  const firstFutureDay = page.locator('button[aria-label*=", "]').first();
  await firstFutureDay.click();

  await expect(page.getByRole('button', { name: 'Add entry' })).not.toBeVisible();
});
