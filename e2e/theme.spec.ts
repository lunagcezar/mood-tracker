import { expect, test, type Page } from '@playwright/test';

async function themeSnapshot(page: Page) {
  return page.evaluate(() => {
    const heading = document.querySelector('h1');
    let headerBackground = '';
    let node: HTMLElement | null = heading;
    while (node) {
      const background = getComputedStyle(node).backgroundColor;
      if (background !== 'rgba(0, 0, 0, 0)') {
        headerBackground = background;
        break;
      }
      node = node.parentElement;
    }

    const calendarIcon = document.querySelector('a[href="/calendar"] svg');
    const root = document.documentElement;

    return {
      dark: root.classList.contains('dark'),
      headerBackground,
      iconColor: calendarIcon ? getComputedStyle(calendarIcon).color : '',
      rootBackground: getComputedStyle(root).backgroundColor,
    };
  });
}

test('system dark mode darkens the shell and header icons stay visible', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByText('Year Average')).toBeVisible();

  const theme = await themeSnapshot(page);
  expect(theme.dark).toBe(true);
  expect(theme.rootBackground).toBe('rgb(10, 10, 10)');
  expect(theme.headerBackground).toBe('rgb(10, 10, 10)');
  expect(theme.iconColor).toBe('rgb(250, 250, 250)');
});

test('manual light mode overrides a dark system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/settings');
  await page.getByRole('button', { name: /Color scheme/ }).click();
  await page.getByText('Light', { exact: true }).click();
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByRole('button', { name: /Color scheme/ })).toBeVisible();
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  const theme = await themeSnapshot(page);
  expect(theme.dark).toBe(false);
  expect(theme.rootBackground).toBe('rgb(255, 255, 255)');
  expect(theme.headerBackground).toBe('rgb(255, 255, 255)');
  expect(theme.iconColor).toBe('rgb(10, 10, 10)');
});

test('manual dark mode overrides a light system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/settings');
  await page.getByRole('button', { name: /Color scheme/ }).click();
  await page.getByText('Dark', { exact: true }).click();
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByRole('button', { name: /Color scheme/ })).toBeVisible();
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  const theme = await themeSnapshot(page);
  expect(theme.dark).toBe(true);
  expect(theme.rootBackground).toBe('rgb(10, 10, 10)');
  expect(theme.headerBackground).toBe('rgb(10, 10, 10)');
  expect(theme.iconColor).toBe('rgb(250, 250, 250)');
});
