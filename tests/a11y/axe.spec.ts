import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { waitForSimulator } from '../e2e/helpers';

/**
 * axe-core is injected from the pinned lockfile copy (the axe-core
 * package ships no Playwright builder entry in 4.14.x), then run in the
 * page context as `window.axe.run()`.
 */
const AXE_SOURCE = readFileSync(
  new URL('../../node_modules/axe-core/axe.min.js', import.meta.url),
  'utf8',
);

interface AxeViolationLike {
  id: string;
  impact: string | null;
  nodes: { target: string[] }[];
}

async function runAxe(page: import('@playwright/test').Page): Promise<AxeViolationLike[]> {
  await page.addScriptTag({ content: AXE_SOURCE });
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: () => Promise<{ violations: AxeViolationLike[] }> } }).axe;
    const results = await axe.run();
    return results.violations;
  });
}

/**
 * Accessibility automation (plan Task 5): zero serious/critical axe
 * violations (WCAG 2.2 AA target, design spec Accessibility) on the
 * landing, Learn index, one part page, and the simulator in both the
 * empty-plate and example-loaded states. Moderate/minor findings are
 * reported in the test output but do not fail the suite; any accepted
 * risk is recorded in docs/qa/test-strategy.md with rationale.
 */

async function expectNoSeriousOrCritical(
  page: import('@playwright/test').Page,
  label: string,
): Promise<void> {
  const violations = await runAxe(page);
  // Non-blocking findings are surfaced in output for the accepted-risk
  // record in docs/qa/test-strategy.md; only serious/critical fail.
  console.log(
    `${label} axe (all impacts): ${JSON.stringify(
      violations.map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target) })),
    )}`,
  );
  const blocking = violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    blocking,
    `${label}: serious/critical axe violations:\n${JSON.stringify(
      blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) })),
      null,
      2,
    )}`,
  ).toEqual([]);
}

test('landing page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Horology' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/');
});

test('landing page with search overlay open has no serious/critical axe violations', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Horology' })).toBeVisible();
  await page.keyboard.press('Control+k');
  // Combobox role: the dialog shares this accessible name.
  const input = page.getByRole('combobox', { name: 'Search Clockwork' });
  await expect(input).toBeFocused();
  await input.fill('hairspring');
  await expect(page.getByRole('option', { name: /Hairspring/ }).first()).toBeVisible();
  await expect(page.getByRole('dialog', { name: /Search Clockwork/ })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/ (search open)');
});

test('Learn index has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.getByRole('heading', { name: 'Learn', exact: true })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn');
});

test('Parts reference page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/parts/');
  await expect(
    page.getByRole('heading', { name: 'Parts reference: the parts of a watch movement' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/parts/');
});

test('Notable timepieces page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/timepieces/');
  await expect(
    page.getByRole('heading', { name: /notable timepieces/i }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/timepieces/');
});

test('Guided path index has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/guided/');
  await expect(
    page.getByRole('heading', { name: 'Work through a complete movement' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/');
  await page.locator('[data-course-browser] summary').click();
  await expect(page.locator('[data-guided-row="hands"]')).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/ (course browser open)');
});

test('Guided path index with course mode popup open has no serious/critical axe violations', async ({
  page,
}) => {
  await page.goto('/learn/guided/');
  await page.getByRole('button', { name: 'Course mode', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Course mode' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/ (course mode popup open)');
});

test('Guided path index with course mode on has no serious/critical axe violations', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('clockwork:course-mode:enabled', '1');
    window.localStorage.setItem(
      'clockwork:course-mode:visited',
      JSON.stringify(['mainspring-barrel']),
    );
    window.localStorage.setItem(
      'clockwork:course-mode:checked',
      JSON.stringify(['mainspring-barrel']),
    );
  });
  await page.goto('/learn/guided/');
  await expect(page.locator('[data-course-progress]')).toContainText('1 of 13 checked');
  await expectNoSeriousOrCritical(page, '/learn/guided/ (course mode on)');
});

test('Part page with course mode on has no serious/critical axe violations', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('clockwork:course-mode:enabled', '1');
    window.localStorage.setItem(
      'clockwork:course-mode:visited',
      JSON.stringify(['pallet-fork']),
    );
  });
  await page.goto('/learn/parts/pallet-fork/');
  await expect(page.locator('[data-course-visited]')).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/parts/pallet-fork/ (course mode on)');
});

test('Guided step page (centre wheel) has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  await expect(
    page.getByRole('heading', { name: 'Meet the centre wheel' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/centre-wheel/');
});

test('Guided step page with course mode on has no serious/critical axe violations', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('clockwork:course-mode:enabled', '1');
    window.localStorage.setItem(
      'clockwork:course-mode:visited',
      JSON.stringify(['mainspring-barrel']),
    );
  });
  await page.goto('/learn/guided/centre-wheel/');
  await expect(
    page.locator('[data-guided-sidebar-link="mainspring-barrel"] [data-course-marker]'),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/centre-wheel/ (course mode on)');
});

test('Guided step prediction prompt has no serious/critical axe violations before or after the outcome', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/centre-wheel/ (prediction unanswered)');
  await page.getByRole('radio', { name: 'Seven times' }).check();
  await embed.locator('.sim-transport-play').click();
  await expect(page.locator('[data-prediction-outcome]')).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/centre-wheel/ (prediction outcome shown)');
});

test('Guided step with the recall revealed and a check made has no serious/critical axe violations', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('clockwork:course-mode:enabled', '1');
    window.localStorage.setItem(
      'clockwork:course-mode:checked',
      JSON.stringify(['centre-wheel']),
    );
  });
  await page.goto('/learn/guided/centre-wheel/');
  await page.locator('.recall summary').click();
  await expect(page.locator('[data-self-check]')).toBeVisible();
  await expect(page.locator('[data-course-checked]')).toBeVisible();
  await page.getByRole('button', { name: 'I knew that' }).click();
  await expect(page.locator('[data-checked-status]')).toContainText(
    'Checked. You knew that one.',
  );
  await expectNoSeriousOrCritical(
    page,
    '/learn/guided/centre-wheel/ (recall revealed, checked)',
  );
});

test('Part introduction (centre wheel) has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/intro/centre-wheel/');
  await expect(page.getByRole('heading', { name: 'Centre wheel and pinion' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/intro/centre-wheel/');
});

test('Guided overview has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/guided/overview/');
  await expect(
    page.getByRole('heading', { name: 'Start with the whole movement' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guided/overview/');
});

test('Learn part page (pallet fork) has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  await expect(page.getByRole('heading', { name: 'Pallet fork' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/parts/pallet-fork/');
});

test('timeline page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/timeline/');
  await expect(page.getByRole('heading', { name: 'Dates in the history of the movement' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/timeline/');
});

test('simulator empty plate has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(0);
  // Exact copy-doc §5 empty-selection line proves the shell mounted.
  await expect(page.locator('.sim-inspector')).toContainText(
    'Nothing selected. Select a part to see its numbers, or drag one in from the tray.',
  );
  await expectNoSeriousOrCritical(page, '/sandbox (empty)');
});

test('simulator with the example train loaded has no serious/critical axe violations', async ({
  page,
}) => {
  await page.goto('/sandbox?train=example');
  await waitForSimulator(page);
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(7);
  await expect(page.locator('.sim-captions')).toContainText(
    'Example train loaded. Take it apart and rebuild it.',
  );
  await expectNoSeriousOrCritical(page, '/sandbox?train=example');
});

test('mobile sandbox warning dialog open has no serious/critical axe violations', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/parts/pallet-fork/');
  await page.getByRole('link', { name: 'Open the pallet fork in the sandbox' }).click();
  const dialog = page.locator('#sim-mobile-warning');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('The sandbox works best on a larger screen');
  await expectNoSeriousOrCritical(page, '/sandbox mobile warning dialog');
});

test('embedded working model (mounted) has no serious/critical axe violations', async ({
  page,
}) => {
  await page.goto('/learn/parts/pallet-fork/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/parts/pallet-fork/ (embed mounted)');
});

test('types hub has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/types/');
  await expect(page.getByRole('heading', { name: 'Types of timekeeping device' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/types/');
});

test('brands index has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/brands/');
  await expect(page.getByRole('heading', { name: 'Watch brands' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/brands/');
});

test('Rolex brand page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/brands/rolex/');
  await expect(page.getByRole('heading', { name: 'Rolex' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/brands/rolex/');
});

test('guides hub has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/guides/');
  await expect(page.getByRole('heading', { name: 'Supporting guides' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guides/');
});

test('gear ratios guide has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  await expect(
    page.getByRole('heading', { name: 'Gear ratios: how tooth counts set the speed of every wheel' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/guides/gear-ratios/');
});

test('watch models index has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/watches/');
  await expect(page.getByRole('heading', { name: 'Watch models' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/watches/');
});

test('watch model detail page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/watches/omega/speedmaster-professional/');
  await expect(
    page.getByRole('heading', { name: 'Omega Speedmaster Professional' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/watches/omega/speedmaster-professional/');
});;

test('atomic clocks type page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/types/atomic-clocks/');
  await expect(page.getByRole('heading', { name: 'Atomic clocks' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/types/atomic-clocks/');
});

test('Standards page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/standards/');
  await expect(
    page.getByRole('heading', { name: 'Standards and certifications' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/standards/');
});

test('Standards category page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/standards/keeping-time/');
  await expect(page.getByRole('heading', { name: 'Keeping time' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/standards/keeping-time/');
});

test('Watch types page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/watch-types/');
  await expect(
    page.getByRole('heading', { name: 'Watch types, by function' }),
  ).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/watch-types/');
});

test('Watch type detail page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/watch-types/dive-watches/');
  await expect(page.getByRole('heading', { name: 'Dive watches' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/watch-types/dive-watches/');
});
