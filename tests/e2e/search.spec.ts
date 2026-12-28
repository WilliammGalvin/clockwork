import { expect, test } from '@playwright/test';

/**
 * Header site search overlay: static index, keyboard operation,
 * Escape refocus. Selectors stay on roles/labels so the presentation
 * can move (centred overlay over a blurred backdrop) without the
 * specs following the styling.
 */

const dialog = (page: import('@playwright/test').Page) =>
  page.getByRole('dialog', { name: /Search Clockwork/ });
// Combobox role, not getByLabel: the dialog shares the "Search
// Clockwork" accessible name (aria-labelledby), so a label query
// would strict-mode-match both elements.
const input = (page: import('@playwright/test').Page) =>
  page.getByRole('combobox', { name: 'Search Clockwork' });
const toggle = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: 'Search', exact: true });

test('searching "hairspring" surfaces the hairspring part page', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog(page)).toBeVisible();
  await expect(input(page)).toBeFocused();

  await input(page).fill('hairspring');
  await expect(page.getByRole('option', { name: /Hairspring/ }).first()).toBeVisible();
  await expect(page.locator('#site-search-status')).toContainText('result');

  // Enter follows the active (first-ranked) result: the part page
  // itself, ahead of its introduction and guided step.
  await input(page).press('Enter');
  await expect(page).toHaveURL(/\/learn\/parts\/hairspring\/$/);
});

test('Cmd/Ctrl+K opens search, focuses the input, and arrows navigate', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(input(page)).toBeFocused();

  await input(page).fill('hairspring');
  await expect(page.getByRole('option', { name: /Hairspring/ }).first()).toBeVisible();
  // ArrowDown moves to the introduction entry; ArrowUp returns to the
  // part page, which Enter then follows.
  await input(page).press('ArrowDown');
  await input(page).press('ArrowUp');
  await input(page).press('Enter');
  await expect(page).toHaveURL(/\/learn\/parts\/hairspring\/$/);
});

test('"/" opens search when not typing in a field', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('/');
  await expect(dialog(page)).toBeVisible();
  await expect(input(page)).toBeFocused();
});

test('"/" types literally inside the search input instead of reopening', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await input(page).press('/');
  await expect(input(page)).toHaveValue('/');
  await expect(dialog(page)).toBeVisible();
});

test('Escape closes search and returns focus to the toggle', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await input(page).fill('dial');
  await page.keyboard.press('Escape');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle(page)).toBeFocused();
  await expect(dialog(page)).toBeHidden();
});

test('Escape after Cmd/Ctrl+K also returns focus to the toggle', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await expect(input(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(toggle(page)).toBeFocused();
});

test('Tab stays inside the open search dialog', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const close = page.getByRole('button', { name: 'Close search' });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    const focusedInside = await page.evaluate(() => {
      const el = document.getElementById('site-search-panel');
      return !!el && el.contains(document.activeElement);
    });
    expect(focusedInside).toBe(true);
  }
  await expect(close).toBeVisible();
});

test('backdrop click closes search and returns focus to the toggle', async ({ page }) => {
  await page.goto('/');
  await toggle(page).click();
  await expect(input(page)).toBeFocused();
  // A corner click lands on the backdrop, outside the centred dialog.
  await page.mouse.click(8, 8);
  await expect(dialog(page)).toBeHidden();
  await expect(toggle(page)).toBeFocused();
});

test('Close button closes search and returns focus to the toggle', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByRole('button', { name: 'Close search' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(toggle(page)).toBeFocused();
});

test('open dialog is centred, overlaying the page without pushing it', async ({ page }) => {
  await page.goto('/');
  const mainBoxBefore = await page.locator('main').boundingBox();
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();

  const box = await dialog(page).locator('.site-search-dialog').boundingBox();
  expect(box).not.toBeNull();
  const centre = box!.x + box!.width / 2;
  expect(Math.abs(centre - 720)).toBeLessThanOrEqual(2); // 1440px viewport centre
  expect(box!.width).toBeLessThanOrEqual(576); // ~36rem cap
  expect(box!.x).toBeGreaterThanOrEqual(0);

  // Opening does not reflow the page underneath.
  const mainBoxAfter = await page.locator('main').boundingBox();
  expect(mainBoxAfter?.y).toBeCloseTo(mainBoxBefore!.y, 0);
});

test('search dialog fits 390px and 320px viewports without h-overflow', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/');
    await page.keyboard.press('Control+k');
    await expect(dialog(page)).toBeVisible();
    await input(page).fill('hairspring');
    await expect(page.getByRole('option', { name: /Hairspring/ }).first()).toBeVisible();

    const box = await dialog(page).locator('.site-search-dialog').boundingBox();
    expect(box, `dialog box at ${width}px`).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('reduced motion: dialog cross-fades without transform motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();
  const transitionProperty = await page.evaluate(() => {
    const el = document.querySelector('.site-search-dialog');
    return el ? getComputedStyle(el).transitionProperty : '';
  });
  expect(transitionProperty).not.toContain('transform');
  await expect(input(page)).toBeFocused();
});
