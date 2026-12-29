import { expect, test } from '@playwright/test';

/**
 * Course mode (2026-12-28): opt-in persistent visited marking.
 * Default off and inert while off; on marks part and guided step
 * visits in localStorage; off hides marking without deleting data.
 */

const ENABLED_KEY = 'clockwork:course-mode:enabled';
const VISITED_KEY = 'clockwork:course-mode:visited';

function courseToggle(page: import('@playwright/test').Page) {
  return page.getByRole('checkbox', { name: 'Course mode' });
}

test('default off: first visit to a part page is unmarked and stores nothing', async ({ page }) => {
  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(courseToggle(page)).not.toBeChecked();
  await expect(page.locator('[data-course-visited]')).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toBeNull();

  await page.goto('/learn/guided/');
  await expect(courseToggle(page)).not.toBeChecked();
  await expect(page.locator('[data-course-progress]')).toBeHidden();
  await expect(page.locator('[data-course-marker]').first()).toBeHidden();
});

test('stored data is inert while course mode is off', async ({ page }) => {
  await page.goto('/learn/guided/');
  await page.evaluate(
    ([enabledKey, visitedKey]) => {
      window.localStorage.setItem(enabledKey, '0');
      window.localStorage.setItem(visitedKey, JSON.stringify(['mainspring-barrel']));
    },
    [ENABLED_KEY, VISITED_KEY] as const,
  );
  await page.reload();
  await expect(courseToggle(page)).not.toBeChecked();
  await expect(page.locator('[data-course-progress]')).toBeHidden();
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeHidden();

  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeHidden();
});

test('on: visiting a part marks it, persists across reload, and shows on the guided index', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  await courseToggle(page).check();
  await expect(page.locator('[data-course-status]')).toContainText(
    'Course mode on. 0 of 13 visited.',
  );
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 visited');

  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeVisible();
  await expect(page.locator('[data-course-visited]')).toContainText('Visited');
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toContain(
    'mainspring-barrel',
  );

  // Persistence across reload.
  await page.reload();
  await expect(courseToggle(page)).toBeChecked();
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await page.goto('/learn/guided/');
  await expect(courseToggle(page)).toBeChecked();
  await expect(page.locator('[data-course-progress]')).toContainText('1 of 13 visited');
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeVisible();
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-marker]'),
  ).toBeHidden();
});

test('on: visiting a guided step records the same part', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  await courseToggle(page).check();
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toContainText('1 of 13 visited');
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-marker]'),
  ).toBeVisible();
});

test('on: guided step sidebar shows course visited ticks and hides them when off', async ({
  page,
}) => {
  await page.goto('/learn/guided/centre-wheel/');
  await courseToggle(page).check();
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  // Sidebar ticks reflect the persistent course store, not the tab session.
  await page.goto('/learn/guided/third-wheel/');
  await expect(
    page.locator('[data-guided-sidebar-link="centre-wheel"] [data-course-marker]'),
  ).toBeVisible();
  await expect(
    page.locator('[data-guided-sidebar-link="hands"] [data-course-marker]'),
  ).toBeHidden();

  await courseToggle(page).uncheck();
  await expect(
    page.locator('[data-guided-sidebar-link="centre-wheel"] [data-course-marker]'),
  ).toBeHidden();
});

test('off hides marking without deleting stored data; on again re-shows it', async ({ page }) => {
  await page.goto('/learn/guided/');
  await courseToggle(page).check();
  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await courseToggle(page).uncheck();
  await expect(page.locator('[data-course-status]')).toContainText(
    'Course mode off. Visited marking is hidden.',
  );
  await expect(page.locator('[data-course-visited]')).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toContain(
    'mainspring-barrel',
  );

  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toBeHidden();
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeHidden();

  await courseToggle(page).check();
  await expect(page.locator('[data-course-progress]')).toContainText('1 of 13 visited');
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeVisible();
});
