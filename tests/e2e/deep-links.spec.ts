import { expect, test } from '@playwright/test';
import { placeViaTrayEnter, waitForSimulator } from './helpers';

/**
 * Deep-link contract (plan Task 3c/d, design spec deep-link section):
 * `?part=` highlights the tray item and never clears a non-empty
 * build; `?train=example` on a non-empty plate asks Replace/Keep mine
 * instead of destroying the build. Same-tab navigation is simulated
 * with history.pushState + a popstate event, matching the app's
 * in-app link handling. Strings are exact copy-doc/design copy.
 */

const trayItem = (page: import('@playwright/test').Page, slug: string) =>
  page.locator(`[data-slug="${slug}"]`);

async function navigateSameTab(page: import('@playwright/test').Page, url: string): Promise<void> {
  await page.evaluate((u) => {
    history.pushState({}, '', u);
    dispatchEvent(new PopStateEvent('popstate'));
  }, url);
  await page.waitForTimeout(200);
}

test('?part=pallet-fork on an empty plate highlights the tray item', async ({ page }) => {
  await page.goto('/simulator?part=pallet-fork');
  await waitForSimulator(page);
  await expect(trayItem(page, 'pallet-fork')).toHaveClass(/sim-tray-item--highlighted/);
  await expect(trayItem(page, 'pallet-fork')).toHaveAttribute('aria-current', 'true');
});

test('?part= on a non-empty plate highlights without clearing; ?train=example asks Replace / Keep mine', async ({
  page,
}) => {
  await page.goto('/simulator');
  await waitForSimulator(page);

  // A one-part user build (keyboard tray path places at plate centre).
  await placeViaTrayEnter(page, 'mainspring-barrel');
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);

  // ?part= on the non-empty plate: highlight only, build survives.
  await navigateSameTab(page, '/simulator?part=pallet-fork');
  await expect(trayItem(page, 'pallet-fork')).toHaveClass(/sim-tray-item--highlighted/);
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);

  // ?train=example on the non-empty plate: confirmation bar, no load yet.
  await navigateSameTab(page, '/simulator?train=example');
  const bar = page.locator('.sim-confirm-replace');
  await expect(bar).toContainText('Replace current build with example train?');
  await expect(bar.getByRole('button', { name: 'Replace' })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Keep mine' })).toBeVisible();
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);

  // Keep mine: bar dismissed, build untouched.
  await bar.getByRole('button', { name: 'Keep mine' }).click();
  await expect(bar).toBeHidden();
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);

  // Ask again and Replace: the example train loads (7 parts incl. fork/balance).
  await navigateSameTab(page, '/simulator?train=example');
  await expect(bar).toBeVisible();
  await bar.getByRole('button', { name: 'Replace' }).click();
  await expect(bar).toBeHidden();
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(7);
  await expect(page.locator('.sim-captions')).toContainText(
    'Example train — now take it apart and rebuild it, piece by piece.',
  );
});

test('Learn part page Try-it CTA lands in the simulator with the part highlighted', async ({
  page,
}) => {
  await page.goto('/learn/parts/pallet-fork/');
  await page.getByRole('link', { name: 'Open the pallet fork in the simulator' }).click();
  await expect(page).toHaveURL(/\/simulator\?part=pallet-fork/);
  await waitForSimulator(page);
  await expect(trayItem(page, 'pallet-fork')).toHaveClass(/sim-tray-item--highlighted/);
});

test('404 page shows the run-down copy and working Home / Learn / Simulator links', async ({
  page,
}) => {
  const response = await page.goto('/this-page-has-run-down');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This page has run down.' })).toBeVisible();
  await expect(page.locator('body')).toContainText(
    "There's nothing at this address. Use the links below.",
  );

  // Scope to <main>: the site header nav carries the same link names.
  const main = page.locator('#main');
  const home = main.getByRole('link', { name: 'Home' });
  const learn = main.getByRole('link', { name: 'Learn' });
  const simulator = main.getByRole('link', { name: 'Simulator' });
  await expect(home).toHaveAttribute('href', '/');
  await expect(learn).toHaveAttribute('href', '/learn/');
  await expect(main.getByRole('link', { name: 'Timeline' })).toHaveAttribute(
    'href',
    '/learn/timeline/',
  );
  await expect(simulator).toHaveAttribute('href', '/simulator');

  await simulator.click();
  await waitForSimulator(page);
  await page.goto('/this-page-has-run-down');
  await learn.click();
  await expect(page).toHaveURL(/\/learn\/?$/);
  await page.goto('/this-page-has-run-down');
  await home.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Build a watch, piece by piece.' })).toBeVisible();
});
