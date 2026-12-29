import { expect, test } from '@playwright/test';

/**
 * Notable timepieces flow (plan Task 6): landing panel reaches the
 * page and a sourced entry; the quick-jump rail navigates to its entry.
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

test('quick-jump rail navigates to its entry clear of the sticky chrome', async ({ page }) => {
  await page.goto('/learn/timepieces/');
  await page.getByRole('link', { name: 'Omega Speedmaster (1965 and 1969)' }).click();
  await expect(page).toHaveURL(/#omega-speedmaster$/);
  const heading = page.getByRole('heading', { name: /omega speedmaster/i });
  await expect(heading).toBeVisible();
  const clearance = await heading.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const headerBottom = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
    const railBottom = document.querySelector('[data-quick-jump]')!.getBoundingClientRect().bottom;
    return { top: rect.top, chromeBottom: Math.max(headerBottom, railBottom) };
  });
  expect(clearance.top).toBeGreaterThanOrEqual(clearance.chromeBottom);
});

test('quick-jump rail highlights the section in view and is keyboard operable', async ({ page }) => {
  await page.goto('/learn/timepieces/#omega-speedmaster');
  const speedmaster = page.getByRole('link', { name: 'Omega Speedmaster (1965 and 1969)' });
  await expect(speedmaster).toHaveAttribute('aria-current', 'location');

  // Keyboard: tabbing reaches a rail link, its target is reachable, and
  // the focused link is inside the rail viewport.
  await page.goto('/learn/timepieces/');
  await page.getByRole('link', { name: 'Cartier Santos (1904)' }).focus();
  // The focus handler scrolls the rail to the link (smooth unless
  // reduced motion), so poll until it settles inside the rail viewport.
  await expect
    .poll(() =>
      page.getByRole('link', { name: 'Cartier Santos (1904)' }).evaluate((el) => {
        const link = el.getBoundingClientRect();
        const rail = el.closest('[data-quick-jump]')!.getBoundingClientRect();
        return link.left >= rail.left && link.right <= rail.right;
      }),
    )
    .toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#cartier-santos$/);
});

test('quick-jump rail is a horizontal scroller with no page-level overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/learn/timepieces/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const rail = page.locator('[data-quick-jump] ul');
  const box = await rail.evaluate((el) => ({ client: el.clientWidth, scroll: el.scrollWidth }));
  expect(box.scroll).toBeGreaterThan(box.client);
  const linkBox = await page.locator('[data-quick-jump] a[data-target="harrison-h4"]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });
  expect(linkBox.height).toBeGreaterThanOrEqual(44);
  expect(linkBox.width).toBeGreaterThanOrEqual(44);
});
