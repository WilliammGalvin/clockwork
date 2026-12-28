import { expect, test } from '@playwright/test';

/**
 * Supporting guides flows (copy doc section 14): Learn hub choice ->
 * guides hub -> gear ratios guide -> simulator deep link, plus the
 * header Learn menu entry.
 */

test('hub choice reaches the guides hub and the gear ratios guide', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: /Supporting guides/ }).click();
  await expect(page).toHaveURL(/\/learn\/guides\/$/);
  await expect(page.getByRole('heading', { name: 'Supporting guides' })).toBeVisible();

  await page.getByRole('link', { name: /Gear ratios/ }).click();
  await expect(page).toHaveURL(/\/learn\/guides\/gear-ratios\/$/);
  await expect(
    page.getByRole('heading', { name: 'Gear ratios: how tooth counts set the speed of every wheel' }),
  ).toBeVisible();
  await expect(page.locator('.guide-content')).toContainText('21,600');
  await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
});

test('guide try-it deep-links into the simulator example train', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  await page
    .getByRole('link', { name: 'Load the example train and check its periods' })
    .click();
  await expect(page).toHaveURL(/\/simulator\?train=example$/);
});

test('guide cross-links reach part pages and lists its sources', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  const sourceLinks = page.locator('.source-link');
  await expect(sourceLinks).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    await expect(sourceLinks.nth(i)).toHaveAttribute('href', /^https:\/\//);
  }

  await page.locator('.guide-content').getByRole('link', { name: 'Centre wheel' }).first().click();
  await expect(page).toHaveURL(/\/learn\/parts\/centre-wheel\/$/);
});

test('header Learn dropdown reaches supporting guides', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Learn/ }).click();
  await page.getByRole('link', { name: /Supporting guides/ }).first().click();
  await expect(page).toHaveURL(/\/learn\/guides\/$/);
  await expect(page.getByRole('heading', { name: 'Supporting guides' })).toBeVisible();
});
