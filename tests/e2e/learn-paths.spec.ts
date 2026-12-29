import { expect, test } from '@playwright/test';

/**
 * Learn two-path flows (plan 2026-12-27-learn-two-paths, Task 7):
 * hub choice -> guided walk -> simulator deep link, and the reference
 * path still reaching part pages untouched.
 */

test('hub choice reaches the guided path and walks barrel to centre', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: 'Work through a complete movement' }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/$/);

  await page.getByRole('link', { name: 'Start with the barrel', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/mainspring-barrel\/$/);
  await expect(page.getByRole('heading', { name: 'Start with the barrel' })).toBeVisible();
  await expect(page.locator('.step-kicker')).toContainText('Step 1 of 13');

  await page.getByRole('link', { name: /Next: Meet the centre wheel/ }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/centre-wheel\/$/);
  await expect(page.locator('.step-kicker')).toContainText('Step 2 of 13');
});

test('guided index starts at the barrel, then continues after a visit', async ({ page }) => {
  await page.goto('/learn/guided/');
  await expect(page.locator('.power-flow-strip')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Start with the barrel', exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Start with the barrel', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/mainspring-barrel\/$/);
  await expect(page.locator('.power-flow-strip')).toHaveCount(0);

  await page.goto('/learn/guided/');
  await expect(
    page.getByRole('link', { name: 'Continue with Meet the centre wheel', exact: true }),
  ).toBeVisible();
  await expect(page.locator('[data-guided-progress]')).toContainText('1 of 13 steps visited');
  await page.locator('[data-course-browser] summary').click();
  await expect(page.locator('[data-guided-row="mainspring-barrel"]')).toContainText('Visited');
  await expect(page.locator('[data-guided-row="mainspring-barrel"] .step-visited')).toBeVisible();

  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(
    page.getByRole('link', { name: 'Start with the barrel', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[data-guided-row="mainspring-barrel"] .step-visited'),
  ).toBeHidden();
});

test('guided browser is closed first, then opens by keyboard to ordered browsing', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  await expect(page.getByRole('heading', { name: 'Browse all steps' })).toBeVisible();
  const browser = page.locator('[data-course-browser]');
  const summary = browser.locator('summary');
  await expect(browser).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-guided-row="centre-wheel"]')).toBeHidden();
  await expect(summary).toContainText('All steps in order');
  await expect(summary).toContainText('Show all steps');

  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(browser).toHaveAttribute('open', '');
  await expect(summary).toContainText('Hide step list');
  await expect(page.getByRole('link', { name: /Start with the whole movement/ })).toBeVisible();
  await expect(page.locator('[data-guided-row]')).toHaveCount(13);
  await expect(page.locator('[data-guided-row="mainspring-barrel"]')).toContainText(
    'Step 1 of 13',
  );
  await expect(page.locator('[data-guided-row="hands"]')).toContainText('Step 13 of 13');

  await page.locator('[data-guided-row="centre-wheel"]').click();
  await expect(page).toHaveURL(/\/learn\/guided\/centre-wheel\/$/);
});

test('seeded session progress moves Continue to the first unvisited step', async ({ page }) => {
  await page.goto('/learn/guided/');
  await page.evaluate(() => {
    window.sessionStorage.setItem(
      'clockwork:guided-visited:v1',
      JSON.stringify(['mainspring-barrel', 'centre-wheel']),
    );
  });
  await page.reload();
  const cont = page.getByRole('link', {
    name: 'Continue with Continue to the third wheel',
    exact: true,
  });
  await expect(cont).toBeVisible();
  await expect(cont).toHaveAttribute('href', '/learn/guided/third-wheel/');
  await expect(page.locator('[data-guided-progress]')).toContainText('2 of 13 steps visited');

  await page.locator('[data-course-browser] summary').click();
  await expect(page.locator('[data-guided-row="mainspring-barrel"] .step-visited')).toBeVisible();
  await expect(page.locator('[data-guided-row="centre-wheel"] .step-visited')).toBeVisible();
  await expect(page.locator('[data-guided-row="third-wheel"] .step-visited')).toBeHidden();
});

test('guided progress does not leak into a fresh tab', async ({ page, context }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const fresh = await context.browser()!.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto('/learn/guided/');
  await expect(
    freshPage.getByRole('link', { name: 'Start with the barrel', exact: true }),
  ).toBeVisible();
  await fresh.close();
});

test('header Learn dropdown opens by keyboard, closes on Escape, and reaches parts and timeline', async ({
  page,
}) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: /Learn/ });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#learn-menu')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#learn-menu')).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await page.getByRole('link', { name: 'Pallet fork', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/parts\/pallet-fork\/$/);

  await page.getByRole('button', { name: /Learn/ }).click();
  await page.getByRole('link', { name: /Timeline/ }).first().click();
  await expect(page).toHaveURL(/\/learn\/timeline\/$/);
});

test('header dropdown fits a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /Learn/ }).click();
  const box = await page.locator('#learn-menu').boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  await page.getByRole('link', { name: /Standards and certifications/ }).click();
  await expect(page).toHaveURL(/\/learn\/standards\/$/);
});

test('hub lists every way to learn and each card reaches its page', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'Ways to learn' })).toBeVisible();

  await page.getByRole('link', { name: 'Read the timeline' }).click();
  await expect(page).toHaveURL(/\/learn\/timeline\/$/);

  await page.goto('/learn');
  await page.getByRole('link', { name: /Notable timepieces/ }).click();
  await expect(page).toHaveURL(/\/learn\/timepieces\/$/);
  await expect(page.getByRole('heading', { name: 'Notable timepieces' })).toBeVisible();

  await page.goto('/learn');
  await page.getByRole('link', { name: /Standards and certifications/ }).click();
  await expect(page).toHaveURL(/\/learn\/standards\/$/);
  await expect(
    page.getByRole('heading', { name: 'Standards and certifications' }),
  ).toBeVisible();
});

test('guided overview teaches building in the sandbox', async ({ page }) => {
  await page.goto('/learn/guided/overview/');
  const panel = page.getByRole('region', { name: 'Building in the sandbox' });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('first missing link in power order');
  await expect(panel).toContainText('remove one link in the red loop to free it');
  await expect(panel).toContainText('Your build lives in this tab');
  await expect(panel.getByRole('link', { name: 'Open the sandbox' })).toHaveAttribute(
    'href',
    '/sandbox',
  );

  await page.goto('/learn/parts/going-train/');
  await expect(page.locator('#main')).toContainText(
    'remove one link in the red loop to free it',
  );
  await page.goto('/learn/parts/balance-wheel/');
  await expect(page.locator('#main')).toContainText('train locks at the pallets');
});

test('recall prompt reveals by keyboard on a step page', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const summary = page.locator('.recall summary');
  // Flashcard treatment (copy doc §3.14): accessible name now opens with
  // "Flashcard:" before the question; the Show/Hide hint is decorative
  // (aria-hidden) because native <details> already announces expanded.
  await expect(summary).toContainText('Flashcard:');
  await expect(summary).toContainText(
    'How many times does the centre arbor turn per barrel turn?',
  );
  await expect(page.locator('.recall-action--show')).toBeVisible();
  await expect(page.locator('.recall-action--hide')).toBeHidden();
  await expect(page.locator('.recall p')).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.recall p')).toContainText('Seven times.');
  await expect(page.locator('.recall-action--show')).toBeHidden();
  await expect(page.locator('.recall-action--hide')).toBeVisible();
});

test('step try-it deep-links into the simulator', async ({ page }) => {
  await page.goto('/learn/guided/escape-wheel/');
  await page.getByRole('link', { name: 'Open the escape wheel in the sandbox' }).click();
  await expect(page).toHaveURL(/\/sandbox\?part=escape-wheel$/);
});

test('reference path opens the parts reference page and part pages link back to guided', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: /Look up an individual part/ }).click();
  await expect(page).toHaveURL(/\/learn\/parts\/$/);
  await expect(page.getByRole('heading', { name: /Watch movements/ })).toBeVisible();

  await page.goto('/learn/parts/pallet-fork/');
  await expect(
    page.getByRole('link', { name: 'Step 7 in the guided path' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Step 7 in the guided path' }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/pallet-fork\/$/);
});

test('guided index reaches a part introduction, which leads into its guided step', async ({ page }) => {
  await page.goto('/learn/guided/');
  await page.locator('[data-course-browser] summary').click();
  await page
    .getByRole('link', { name: 'Introduction to the Centre wheel and pinion' })
    .click();
  await expect(page).toHaveURL(/\/learn\/intro\/centre-wheel\/$/);
  await expect(page.getByRole('heading', { name: 'Centre wheel and pinion' })).toBeVisible();
  await expect(page.locator('.eyebrow')).toContainText('Introduction · Step 2 of 13');
  await expect(page.getByRole('heading', { name: 'What it is' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Why read this first' })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Previous introduction: Mainspring barrel' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Next introduction: Third wheel and pinion' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read the Centre wheel and pinion reference' }),
  ).toHaveAttribute('href', '/learn/parts/centre-wheel/');

  await page
    .getByRole('link', { name: 'Continue to step 2: Meet the centre wheel' })
    .click();
  await expect(page).toHaveURL(/\/learn\/guided\/centre-wheel\/$/);
  await expect(
    page.getByRole('link', { name: 'New to this part? Read its introduction' }),
  ).toHaveAttribute('href', '/learn/intro/centre-wheel/');
});

test('every part has an introduction, including going-train', async ({ page }) => {
  const slugs = [
    'mainspring-barrel',
    'centre-wheel',
    'third-wheel',
    'fourth-wheel',
    'going-train',
    'escape-wheel',
    'pallet-fork',
    'balance-wheel',
    'hairspring',
    'bridges-and-cocks',
    'mainplate-and-jewels',
    'dial',
    'hands',
  ];
  for (const slug of slugs) {
    const response = await page.goto(`/learn/intro/${slug}/`);
    expect(response?.status(), slug).toBe(200);
    await expect(page.getByRole('heading', { name: 'What it is' })).toBeVisible();
  }
  await page.goto('/learn/parts/going-train/');
  await expect(
    page.getByRole('link', { name: 'Read the introduction to this part' }),
  ).toHaveAttribute('href', '/learn/intro/going-train/');
});

test('watch types reachable from hub card and dropdown, standards index navigates', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: /Types of watch by function/ }).click();
  await expect(page).toHaveURL(/\/learn\/watch-types\/$/);
  await expect(page.getByRole('heading', { name: 'Watch types, by function' })).toBeVisible();

  await page.getByRole('link', { name: 'Dive watches' }).click();
  await expect(page).toHaveURL(/\/learn\/watch-types\/#dive-watches$/);

  await page.goto('/learn/standards/');
  await page.getByRole('link', { name: 'In the water' }).click();
  await expect(page).toHaveURL(/\/learn\/standards\/#group-in-the-water$/);
  await page.getByRole('link', { name: /What makes a watch a dive watch, and why it was designed/ }).click();
  await expect(page).toHaveURL(/\/learn\/watch-types\/#dive-watches$/);

  await page.goto('/');
  await page.getByRole('button', { name: /Learn/ }).click();
  await page.getByRole('link', { name: /Types of watch by function/ }).first().click();
  await expect(page).toHaveURL(/\/learn\/watch-types\/$/);
});
