import { expect, test } from '@playwright/test';

/**
 * Watch model encyclopedia flow: the /watches/ index reaches a brand
 * page and a model detail page, and the detail page links back to the
 * brand facts page and its related timepiece entry.
 */

test('index reaches a brand page, then a model page with sourced facts', async ({ page }) => {
  await page.goto('/watches/');
  await expect(page.getByRole('heading', { name: 'Watch models' })).toBeVisible();
  await page.getByRole('link', { name: 'Omega', exact: true }).click();
  await expect(page).toHaveURL(/\/watches\/omega\/?$/);
  await expect(page.getByRole('heading', { name: 'Omega models' })).toBeVisible();
  await page.getByRole('link', { name: /Omega Speedmaster Professional/ }).click();
  await expect(page).toHaveURL(/\/watches\/omega\/speedmaster-professional\/?$/);
  await expect(
    page.getByRole('heading', { name: 'Omega Speedmaster Professional' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Movement' })).toBeVisible();
  await expect(page.getByText('3861', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Variants' })).toBeVisible();
  const source = page
    .locator('section[aria-labelledby="model-sources-heading"]')
    .getByRole('link')
    .first();
  await expect(source).toHaveAttribute('href', /^https:\/\//);
});

test('model page links to brand facts and the related timepiece', async ({ page }) => {
  await page.goto('/watches/omega/speedmaster-professional/');
  await page.getByRole('link', { name: 'Read about Omega' }).click();
  await expect(page).toHaveURL(/\/brands\/omega\/?$/);
  await page.goto('/watches/omega/speedmaster-professional/');
  await page.getByRole('link', { name: /Notable timepieces: Omega Speedmaster/ }).click();
  await expect(page).toHaveURL(/\/learn\/timepieces\/#omega-speedmaster$/);
});
