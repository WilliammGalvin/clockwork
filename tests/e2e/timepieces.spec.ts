import { expect, test } from '@playwright/test';

/**
 * Notable timepieces flow (plan Task 6): landing panel reaches the
 * page and a sourced entry; the date chips navigate to their entry.
 * Strings match the shipped page (/learn/timepieces/).
 */

test('landing panel reaches a timepiece and its source', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Meet the timepieces' }).click();
  await expect(page).toHaveURL(/\/learn\/timepieces\/?$/);
  await expect(
    page.getByRole('heading', { name: /omega speedmaster/i }),
  ).toBeVisible();
  await page.locator('#omega-speedmaster').scrollIntoViewIfNeeded();
  await expect(
    page.getByRole('heading', { name: /omega speedmaster/i }),
  ).toBeVisible();
  // The id is on the heading; the entry panel is labelled by it.
  const source = page
    .locator('section[aria-labelledby="omega-speedmaster"]')
    .getByRole('link', { name: /source/i })
    .first();
  await expect(source).toHaveAttribute('href', /^https:\/\//);
});

test('date chip navigates to its entry', async ({ page }) => {
  await page.goto('/learn/timepieces/');
  await page.getByRole('link', { name: 'Omega Speedmaster (1965 and 1969)' }).click();
  await expect(page).toHaveURL(/#omega-speedmaster$/);
  const heading = page.getByRole('heading', { name: /omega speedmaster/i });
  await expect(heading).toBeVisible();
  const inView = await heading.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  });
  expect(inView).toBe(true);
});
