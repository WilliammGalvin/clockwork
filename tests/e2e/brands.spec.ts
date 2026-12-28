import { expect, test } from '@playwright/test';

/**
 * Watch brands flow: header nav reaches the uniform logo grid, a card
 * reaches its brand page, and the page carries sourced facts.
 * Strings match the shipped pages (/brands/).
 */

test('nav reaches the brands grid and a brand page with sources', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Brands', exact: true }).click();
  await expect(page).toHaveURL(/\/brands\/?$/);
  await expect(
    page.getByRole('heading', { name: 'Watch brands' }),
  ).toBeVisible();
  await page.getByRole('link', { name: /Rolex/ }).click();
  await expect(page).toHaveURL(/\/brands\/rolex\/?$/);
  await expect(page.getByRole('heading', { name: 'Rolex' })).toBeVisible();
  await expect(page.getByText('Movements made in-house')).toBeVisible();
  await expect(page.getByText('Yes. Integrated manufacture')).toBeVisible();
  const source = page
    .locator('section[aria-labelledby="brand-sources-heading"]')
    .getByRole('link')
    .first();
  await expect(source).toHaveAttribute('href', /^https:\/\//);
});

test('brand page older/newer links follow founding order', async ({ page }) => {
  await page.goto('/brands/cartier/');
  await page.getByRole('link', { name: 'Newer: Omega' }).click();
  await expect(page).toHaveURL(/\/brands\/omega\/?$/);
  await expect(page.getByRole('heading', { name: 'Omega' })).toBeVisible();
  await page.getByRole('link', { name: 'Older: Cartier' }).click();
  await expect(page).toHaveURL(/\/brands\/cartier\/?$/);
});
