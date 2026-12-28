import { expect, test } from '@playwright/test';

/** Header site search: static index, keyboard operation, Escape refocus. */

test('searching "hairspring" surfaces the hairspring part page', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Search' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  const input = page.getByLabel('Search Clockwork');
  await input.fill('hairspring');
  await expect(page.getByRole('option', { name: /Hairspring/ }).first()).toBeVisible();
  await expect(page.locator('#site-search-status')).toContainText('result');

  // ArrowDown + Enter follows the active result.
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/learn\/(parts|guided)\/hairspring\/$/);
});

test('Escape closes search and returns focus to the toggle', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Search' });
  await toggle.click();
  await page.getByLabel('Search Clockwork').fill('dial');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});
