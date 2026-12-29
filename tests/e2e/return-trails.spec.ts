import { expect, test } from '@playwright/test';

/**
 * Checked-understanding Stage 3 (return trails):
 * - with course mode on and stored course data, the guided index continue
 *   action targets the first unchecked step, not the first unvisited;
 * - returning after a gap (stored checks, nothing visited this tab)
 *   shows a one-line re-entry offer to re-check the oldest checked step;
 * - a fresh store keeps today's default start action;
 * - part, model and timeline pages carry the authored lookup trails.
 *
 * Assumed Stage 1 store contract (reconcile on integration):
 * localStorage 'clockwork:course-mode:checked' holds a JSON array of
 * step slugs in check order, keyed like 'clockwork:course-mode:visited'.
 */

const ENABLED_KEY = 'clockwork:course-mode:enabled';
const VISITED_KEY = 'clockwork:course-mode:visited';
const CHECKED_KEY = 'clockwork:course-mode:checked';


async function seedCourse(
  page: import('@playwright/test').Page,
  seed: { visited: string[]; checked: string[]; enabled?: string },
) {
  await page.goto('/learn/guided/');
  await page.evaluate(
    ([enabledKey, visitedKey, checkedKey, s]) => {
      window.localStorage.setItem(enabledKey, s.enabled ?? '1');
      window.localStorage.setItem(visitedKey, JSON.stringify(s.visited));
      window.localStorage.setItem(checkedKey, JSON.stringify(s.checked));
    },
    [ENABLED_KEY, VISITED_KEY, CHECKED_KEY, seed] as const,
  );
  await page.reload();
}

test('fresh store: continue keeps the default start action and no re-entry line', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  const continueLink = page.locator('[data-guided-continue]');
  await expect(continueLink).toHaveText('Start with the barrel');
  await expect(continueLink).toHaveAttribute('href', '/learn/guided/mainspring-barrel/');
  await expect(page.locator('[data-return-reentry]')).toBeHidden();
});

test('course on with seeded stores: continue targets the first unchecked step', async ({
  page,
}) => {
  // Visited but unchecked steps come before the checked ones in course
  // order: continue must go to the weakest unfinished step, not onward.
  await seedCourse(page, {
    visited: ['mainspring-barrel', 'centre-wheel', 'third-wheel'],
    checked: ['third-wheel'],
  });
  const continueLink = page.locator('[data-guided-continue]');
  await expect(continueLink).toHaveAttribute('href', '/learn/guided/mainspring-barrel/');
  await expect(continueLink).toHaveText('Continue with Start with the barrel');
});

test('returning after a gap: re-entry line offers re-checking the oldest checked step', async ({
  page,
}) => {
  await seedCourse(page, {
    visited: ['mainspring-barrel', 'centre-wheel', 'third-wheel'],
    checked: ['centre-wheel', 'third-wheel'],
  });
  const reentry = page.locator('[data-return-reentry]');
  await expect(reentry).toBeVisible();
  await expect(reentry).toContainText('2 of 13 checked, 1 opened but not checked.');
  const recheck = reentry.getByRole('link', { name: 'Re-check the centre wheel and pinion' });
  await expect(recheck).toBeVisible();
  await expect(recheck).toHaveAttribute('href', '/learn/guided/centre-wheel/');
  const box = await recheck.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
});

test('course off: seeded stores stay inert and session behaviour is unchanged', async ({
  page,
}) => {
  await seedCourse(page, {
    enabled: '0',
    visited: ['mainspring-barrel'],
    checked: ['mainspring-barrel'],
  });
  await expect(page.locator('[data-return-reentry]')).toBeHidden();
  await expect(page.locator('[data-guided-continue]')).toHaveText('Start with the barrel');
});

test('part page trail: fourth wheel links the gear-ratios guide and guided step 4', async ({
  page,
}) => {
  await page.goto('/learn/parts/fourth-wheel/');
  const trail = page.locator('.lookup-trail');
  await expect(trail).toBeVisible();
  await expect(trail).toContainText('Go deeper:');
  await expect(
    trail.getByRole('link', { name: 'Gear ratios guide: how to calculate a whole train' }),
  ).toHaveAttribute('href', '/learn/guides/gear-ratios/#how-do-you-calculate-a-whole-train');
  await expect(trail.getByRole('link', { name: 'Guided step 4' })).toHaveAttribute(
    'href',
    '/learn/guided/fourth-wheel/',
  );
  const guideBox = await trail.getByRole('link', { name: /Gear ratios guide/ }).boundingBox();
  expect(guideBox?.height ?? 0).toBeGreaterThanOrEqual(44);
});

test('model page trail: Submariner links the dive watch types page and ISO 6425', async ({
  page,
}) => {
  await page.goto('/watches/rolex/submariner/');
  const trail = page.locator('.lookup-trail');
  await expect(trail).toBeVisible();
  await expect(
    trail.getByRole('link', { name: 'What makes a watch a dive watch' }),
  ).toHaveAttribute('href', '/learn/watch-types/dive-watches/');
  await expect(
    trail.getByRole('link', { name: 'ISO 6425, the divers’ watch standard' }),
  ).toHaveAttribute('href', '/learn/standards/in-the-water/#entry-iso-6425');
});

test('timeline entry trail: the silicon hairspring entry links onward', async ({ page }) => {
  await page.goto('/learn/timeline/');
  const entry = page.locator('.entry', {
    has: page.getByRole('heading', { name: 'The silicon hairspring' }),
  });
  const trail = entry.locator('.lookup-trail');
  await expect(trail).toBeVisible();
  await expect(trail.getByRole('link', { name: 'The hairspring' })).toHaveAttribute(
    'href',
    '/learn/parts/hairspring/',
  );
  await expect(trail.getByRole('link', { name: /ISO 764/ })).toHaveAttribute(
    'href',
    '/learn/standards/knocks-and-magnets/#entry-iso-764',
  );
});

test('pages without an apt pair carry no trail', async ({ page }) => {
  await page.goto('/learn/parts/dial/');
  await expect(page.locator('.lookup-trail')).toHaveCount(0);
  await page.goto('/watches/cartier/tank/');
  await expect(page.locator('.lookup-trail')).toHaveCount(0);
});
