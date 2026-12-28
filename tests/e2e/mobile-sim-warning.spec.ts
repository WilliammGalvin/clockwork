import { expect, test } from '@playwright/test';
import { waitForSimulator } from './helpers';

/**
 * Mobile sandbox warning (copy doc section 20): a narrow-viewport
 * visitor arriving from a learning page gets a native dialog before
 * the simulator boots. Remembering stores `ignored`; continuing
 * unticked re-asks on the next arrival; Escape and Back store
 * nothing. Desktop widths and direct typed URLs never warn.
 */

const STORAGE_KEY = 'clockwork:sandbox-mobile-warning';
const PART_PAGE = '/learn/parts/pallet-fork/';

const warningDialog = (page: import('@playwright/test').Page) =>
  page.locator('#sim-mobile-warning');
const storedChoice = (page: import('@playwright/test').Page) =>
  page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);

async function arriveFromPartPage(page: import('@playwright/test').Page): Promise<void> {
  await page.goto(PART_PAGE);
  await page.getByRole('link', { name: 'Open the pallet fork in the sandbox' }).click();
  await expect(page).toHaveURL(/\/sandbox\?part=pallet-fork/);
}

test.describe('mobile viewport', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('warns before boot, and remember persists across reload', async ({ page }) => {
    await arriveFromPartPage(page);

    const dialog = warningDialog(page);
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('The sandbox works best on a larger screen');
    // Deep-link page behind the modal, simulator not yet interactive.
    await expect(page.locator('.sim-transport-play')).toHaveCount(0);
    const checkbox = page.getByRole('checkbox', { name: 'Remember my choice' });
    await expect(checkbox).toBeChecked();
    await expect(page.locator('#sim-mobile-warning-continue')).toHaveText(
      'Continue and remember my choice',
    );
    // Focus lands inside the modal dialog.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const active = document.activeElement;
          return active instanceof Element && active.closest('#sim-mobile-warning') !== null;
        }),
      )
      .toBe(true);

    await page.locator('#sim-mobile-warning-continue').click();
    await expect(dialog).toBeHidden();
    expect(await storedChoice(page)).toBe('ignored');
    await waitForSimulator(page);
    // The ?part= deep link still applies after dismissing.
    await expect(page.locator('[data-slug="pallet-fork"]')).toHaveClass(
      /sim-tray-item--highlighted/,
    );

    await page.reload();
    await expect(dialog).toBeHidden();
    expect(await page.evaluate((d) => (d as HTMLDialogElement).open, await dialog.elementHandle())).toBe(false);
    await waitForSimulator(page);
  });

  test('unticked continue asks again on reload', async ({ page }) => {
    await arriveFromPartPage(page);
    const dialog = warningDialog(page);
    await expect(dialog).toBeVisible();

    await page.getByRole('checkbox', { name: 'Remember my choice' }).uncheck();
    await expect(page.locator('#sim-mobile-warning-continue')).toHaveText(
      'Continue to the sandbox',
    );
    await page.locator('#sim-mobile-warning-continue').click();
    await waitForSimulator(page);
    expect(await storedChoice(page)).toBeNull();

    await page.reload();
    await expect(dialog).toBeVisible();
  });

  test('Escape dismisses without storing and returns focus to the heading', async ({ page }) => {
    await arriveFromPartPage(page);
    await expect(warningDialog(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(warningDialog(page)).toBeHidden();
    expect(await storedChoice(page)).toBeNull();
    await waitForSimulator(page);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.tagName))
      .toBe('H1');
  });

  test('Back returns to the referring learning page and stores nothing', async ({ page }) => {
    await arriveFromPartPage(page);
    await expect(warningDialog(page)).toBeVisible();

    await page.locator('#sim-mobile-warning-back').click();
    await expect(page).toHaveURL(/\/learn\/parts\/pallet-fork\/?$/);
    expect(await storedChoice(page)).toBeNull();
  });

  test('a direct mobile visit by typed URL shows no warning', async ({ page }) => {
    await page.goto('/sandbox?part=pallet-fork');
    await waitForSimulator(page);
    await expect(warningDialog(page)).toBeHidden();
    await expect(page.locator('[data-slug="pallet-fork"]')).toHaveClass(
      /sim-tray-item--highlighted/,
    );
  });
});

test.describe('desktop viewport', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('never warns, even arriving from a learning page', async ({ page }) => {
    await arriveFromPartPage(page);
    await waitForSimulator(page);
    await expect(warningDialog(page)).toBeHidden();
    expect(await storedChoice(page)).toBeNull();
  });
});
