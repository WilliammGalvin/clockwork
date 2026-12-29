import { expect, test } from '@playwright/test';

/**
 * Course mode (2026-12-28; icon-button popup control 2026-12-29):
 * opt-in persistent visited marking. Default off and inert while off;
 * the popup dialog turns it on/off; on marks part and guided step
 * visits in localStorage; off hides marking without deleting data.
 * Storage keys and semantics are unchanged from the checkbox control.
 */

const ENABLED_KEY = 'clockwork:course-mode:enabled';
const VISITED_KEY = 'clockwork:course-mode:visited';
const CHECKED_KEY = 'clockwork:course-mode:checked';

function courseButton(page: import('@playwright/test').Page) {
  return page.getByRole('button', { name: 'Course mode', exact: true });
}

function courseDialog(page: import('@playwright/test').Page) {
  return page.getByRole('dialog', { name: 'Course mode' });
}

async function turnCourseModeOn(page: import('@playwright/test').Page) {
  await courseButton(page).click();
  await expect(courseDialog(page)).toBeVisible();
  await courseDialog(page).getByRole('button', { name: 'Turn on course mode' }).click();
  await expect(courseDialog(page)).toBeHidden();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'true');
}

async function turnCourseModeOff(page: import('@playwright/test').Page) {
  await courseButton(page).click();
  await expect(courseDialog(page)).toBeVisible();
  await courseDialog(page).getByRole('button', { name: 'Turn off course mode' }).click();
  await expect(courseDialog(page)).toBeHidden();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'false');
}

// Course rows live inside the guided index course browser disclosure:
// open it before asserting row marker visibility on that page.
async function openCourseBrowser(page: import('@playwright/test').Page) {
  await page.locator('[data-course-browser] summary').click();
}

test('default off: first visit to a part page is unmarked and stores nothing', async ({ page }) => {
  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-course-visited]')).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toBeNull();

  await page.goto('/learn/guided/');
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'false');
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
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-course-progress]')).toBeHidden();
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeHidden();

  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeHidden();
});

test('popup: opens from the button, explains course mode, Escape closes and refocuses the button', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  const button = courseButton(page);
  await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();

  const dialog = courseDialog(page);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Course mode' })).toBeVisible();
  await expect(dialog).toContainText(
    'opening a part or a guided step marks that part visited',
  );
  await expect(dialog).toContainText('Your progress stays in this browser.');
  await expect(dialog).toContainText('Course mode is off.');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(
    dialog.getByRole('button', { name: 'Turn on course mode' }),
  ).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  // Escape alone changes nothing.
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-course-progress]')).toBeHidden();
});

test('popup: Close dismisses without changing state and refocuses the button', async ({ page }) => {
  await page.goto('/learn/guided/');
  await courseButton(page).click();
  await courseDialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(courseDialog(page)).toBeHidden();
  await expect(courseButton(page)).toBeFocused();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'false');
});

test('on: visiting a part marks it, persists across reload, and shows on the guided index', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  await turnCourseModeOn(page);
  await expect(courseButton(page)).toBeFocused();
  await expect(page.locator('[data-course-status]')).toContainText(
    'Course mode on. 0 of 13 checked.',
  );
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 checked');

  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeVisible();
  await expect(page.locator('[data-course-visited]')).toContainText('Visited');
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toContain(
    'mainspring-barrel',
  );

  // Persistence across reload.
  await page.reload();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await page.goto('/learn/guided/');
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 checked');
  await openCourseBrowser(page);
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeVisible();
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-marker]'),
  ).toBeHidden();
});

test('on: the popup offers to turn course mode off while it is on', async ({ page }) => {
  await page.goto('/learn/guided/');
  await turnCourseModeOn(page);
  await courseButton(page).click();
  await expect(courseDialog(page)).toContainText('Course mode is on.');
  await expect(
    courseDialog(page).getByRole('button', { name: 'Turn off course mode' }),
  ).toBeVisible();
  await expect(
    courseDialog(page).getByRole('button', { name: 'Turn on course mode' }),
  ).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(courseDialog(page)).toBeHidden();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'true');
});

test('on: visiting a guided step records the same part', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  await turnCourseModeOn(page);
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 checked');
  await openCourseBrowser(page);
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-marker]'),
  ).toBeVisible();
});

test('on: guided step sidebar shows course visited ticks and hides them when off', async ({
  page,
}) => {
  await page.goto('/learn/guided/centre-wheel/');
  await turnCourseModeOn(page);
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  // Sidebar ticks reflect the persistent course store, not the tab session.
  await page.goto('/learn/guided/third-wheel/');
  await expect(
    page.locator('[data-guided-sidebar-link="centre-wheel"] [data-course-marker]'),
  ).toBeVisible();
  await expect(
    page.locator('[data-guided-sidebar-link="hands"] [data-course-marker]'),
  ).toBeHidden();

  await turnCourseModeOff(page);
  await expect(
    page.locator('[data-guided-sidebar-link="centre-wheel"] [data-course-marker]'),
  ).toBeHidden();
});

test('off hides marking without deleting stored data; on again re-shows it', async ({ page }) => {
  await page.goto('/learn/guided/');
  await turnCourseModeOn(page);
  await page.goto('/learn/parts/mainspring-barrel/');
  await expect(page.locator('[data-course-visited]')).toBeVisible();

  await turnCourseModeOff(page);
  await expect(page.locator('[data-course-status]')).toContainText(
    'Course mode off. Visited marking is hidden.',
  );
  await expect(page.locator('[data-course-visited]')).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), VISITED_KEY)).toContain(
    'mainspring-barrel',
  );
  expect(await page.evaluate((key) => window.localStorage.getItem(key), ENABLED_KEY)).toBe('0');

  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toBeHidden();
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeHidden();

  await turnCourseModeOn(page);
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 checked');
  await openCourseBrowser(page);
  await expect(
    page.locator('[data-course-row="mainspring-barrel"] [data-course-marker]'),
  ).toBeVisible();
});

async function revealRecall(page: import('@playwright/test').Page) {
  await page.locator('.recall summary').click();
  await expect(page.locator('.recall')).toHaveAttribute('open', '');
}

test('checked: reveal then "I knew that" marks the step on step page, sidebar and index, and persists', async ({
  page,
}) => {
  await page.goto('/learn/guided/centre-wheel/');
  await turnCourseModeOn(page);

  // Self-check shows only after the answer is revealed.
  await expect(page.locator('[data-self-check]')).toBeHidden();
  await revealRecall(page);
  await expect(page.locator('[data-self-check]')).toBeVisible();
  await expect(page.locator('[data-self-check]')).toContainText(
    'Did you know that before you looked?',
  );

  await page.getByRole('button', { name: 'I knew that' }).click();
  await expect(page.locator('[data-checked-status]')).toContainText(
    'Checked. You knew that one.',
  );
  await expect(
    page.getByRole('button', { name: 'I knew that' }),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate((key) => window.localStorage.getItem(key), CHECKED_KEY)).toContain(
    'centre-wheel',
  );
  await expect(page.locator('[data-course-checked][data-course-current="centre-wheel"]')).toBeVisible();
  await expect(
    page.locator('[data-guided-sidebar-link="centre-wheel"] [data-course-checked-marker]'),
  ).toBeVisible();

  // Persistence across reload; reopening the flashcard says it is checked.
  await page.reload();
  await expect(courseButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-course-checked][data-course-current="centre-wheel"]')).toBeVisible();
  await revealRecall(page);
  await expect(page.locator('[data-checked-status]')).toContainText('This step is checked.');
  await expect(
    page.getByRole('button', { name: 'I knew that' }),
  ).toHaveAttribute('aria-pressed', 'true');

  // The part page shows the checked mark beside visited.
  await page.goto('/learn/parts/centre-wheel/');
  await expect(page.locator('[data-course-checked]')).toBeVisible();
  await expect(page.locator('[data-course-checked]')).toContainText('Checked');

  // Index count and row mark.
  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toContainText('1 of 13 checked');
  await openCourseBrowser(page);
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-checked-marker]'),
  ).toBeVisible();
  await expect(
    page.locator('[data-course-row="centre-wheel"] [data-course-checked-marker]'),
  ).toContainText('Checked');
  await expect(
    page.locator('[data-course-row="hands"] [data-course-checked-marker]'),
  ).toBeHidden();
});

test('checked: "Show me again" leaves the step unchecked, collapses the flashcard, and offers the step again', async ({
  page,
}) => {
  await page.goto('/learn/guided/third-wheel/');
  await turnCourseModeOn(page);
  await revealRecall(page);

  await page.getByRole('button', { name: 'Show me again' }).click();
  await expect(page.locator('[data-checked-status]')).toContainText(
    'Not checked yet. Looking again is fine.',
  );
  await expect(page.locator('.recall')).not.toHaveAttribute('open', '');
  await expect(page.getByRole('link', { name: 'Read this step again' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read this step again' })).toBeFocused();
  expect(
    (await page.evaluate((key) => window.localStorage.getItem(key), CHECKED_KEY)) ?? '',
  ).not.toContain('third-wheel');
  await expect(page.locator('[data-course-checked]')).toBeHidden();

  // Checking then choosing "Show me again" removes the check.
  await revealRecall(page);
  await page.getByRole('button', { name: 'I knew that' }).click();
  await expect(page.locator('[data-course-checked]')).toBeVisible();
  await page.getByRole('button', { name: 'Show me again' }).click();
  await expect(page.locator('[data-course-checked]')).toBeHidden();
  expect(
    (await page.evaluate((key) => window.localStorage.getItem(key), CHECKED_KEY)) ?? '',
  ).not.toContain('third-wheel');

  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toContainText('0 of 13 checked');
});

test('checked: inert while course mode is off; stored checks hidden while off and retained', async ({
  page,
}) => {
  // Default off: revealing the answer records nothing.
  await page.goto('/learn/guided/fourth-wheel/');
  await revealRecall(page);
  await expect(page.locator('[data-self-check]')).toBeHidden();
  await expect(page.locator('[data-course-checked]')).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), CHECKED_KEY)).toBeNull();

  await turnCourseModeOn(page);
  await page.getByRole('button', { name: 'I knew that' }).click();
  await expect(page.locator('[data-course-checked]')).toBeVisible();

  await turnCourseModeOff(page);
  await expect(page.locator('[data-self-check]')).toBeHidden();
  await expect(page.locator('[data-course-checked]')).toBeHidden();
  await expect(
    page.locator('[data-guided-sidebar-link="fourth-wheel"] [data-course-checked-marker]'),
  ).toBeHidden();
  expect(await page.evaluate((key) => window.localStorage.getItem(key), CHECKED_KEY)).toContain(
    'fourth-wheel',
  );

  await turnCourseModeOn(page);
  await expect(page.locator('[data-course-checked]')).toBeVisible();
  await expect(
    page.locator('[data-guided-sidebar-link="fourth-wheel"] [data-course-checked-marker]'),
  ).toBeVisible();
});

test('checked: no JavaScript keeps the native flashcard reveal and shows no self-check', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/learn/guided/centre-wheel/');
  await page.locator('.recall summary').click();
  await expect(page.locator('.recall')).toHaveAttribute('open', '');
  await expect(page.locator('.recall')).toContainText('Seven times.');
  await expect(page.locator('[data-self-check]')).toBeHidden();
  await context.close();
});
