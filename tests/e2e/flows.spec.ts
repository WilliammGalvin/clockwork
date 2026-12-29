import { expect, test } from '@playwright/test';
import {
  BALANCE_RIM_RADIUS_MM,
  placeViaTrayEnter,
  trayDragToWorld,
  waitForSimulator,
  worldToClient,
} from './helpers';

/**
 * Critical user flows (plan Task 3). Assertions use exact copy-doc
 * strings (docs/superpowers/specs/2026-12-25-timepiece-copy.md).
 *
 * Note on flow (a) and B1: EXAMPLE_TRAIN now includes the coupled
 * pallet fork and balance, so the example build is complete and
 * eligible to beat. The load edit itself fires no milestones 2–5
 * (asserted headlessly in session.test exampleLoadFiresNoMilestones);
 * at UI level the load shows only the example-train caption. First
 * beat shows no narration caption (removed in the Phase 3 tips
 * pass, copy doc §16) — the transport beat readout is the feedback.
 */

const captions = (page: import('@playwright/test').Page) => page.locator('.sim-captions');
const transportStatus = (page: import('@playwright/test').Page) =>
  page.locator('.sim-transport-status');

test('landing → example train → Play at Study ticks, pause freezes the phase label', async ({
  page,
}) => {
  await page.goto('/');
  // 2026-12-29: the hero no longer links straight to the example train.
  // Enter the sandbox from the hero, then load the example there.
  await page.getByRole('link', { name: 'Enter the sandbox' }).click();
  await expect(page).toHaveURL(/\/sandbox\/$/);
  await waitForSimulator(page);
  await page.getByRole('button', { name: 'Load example train' }).click();

  // B1 at UI level: the load alone shows only the example-train caption
  // (copy doc §6.3) — no ticking milestone before Play — and the loaded
  // build is the complete seven-part train including fork and balance.
  await expect(captions(page)).toContainText(
    'Example train loaded. Take it apart and rebuild it.',
  );
  await expect(captions(page)).not.toContainText("It is ticking.");
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(7);
  await expect(page.locator('.sim-speed-badge')).toContainText('Study speed · 10× slower');

  // Play at Study (default preset): no first-beat narration caption
  // (Phase 3 removal); the beat readout below carries the feedback.
  await page.locator('.sim-transport-play').click();
  await expect(captions(page)).not.toContainText("It is ticking.");
  // While playing, the beat readout shows the raw phase word at the
  // landing instant ("Beat 10 · lock"); the copy-doc §6.4 word forms
  // (locked/unlocking/impulse/drop) are the paused labels asserted below.
  await expect(transportStatus(page)).toHaveText(
    /^Beat \d+ · (lock|unlock|impulse|drop|locked|unlocking)$/,
  );

  // Pause mid-beat freezes the phase label (§6.4) and it stays frozen.
  await page.locator('.sim-transport-play').click();
  await expect(transportStatus(page)).toHaveText(/^Paused: (locked|unlocking|impulse|drop)$/);
  const frozen = (await transportStatus(page).textContent())?.trim();
  expect(frozen).toBeTruthy();
  await page.waitForTimeout(1300);
  await expect(transportStatus(page)).toHaveText(frozen!);
});

test('drag barrel → centre wheel magnet-snaps into mesh with the meshed caption', async ({
  page,
}) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);

  // Barrel onto the plate, centre wheel aimed just off the exact 12 mm
  // centre distance (84T great wheel r=10.5 + 12-leaf pinion r=1.5) so
  // the release exercises the magnet snap onto the ideal distance.
  await trayDragToWorld(page, 'mainspring-barrel', { x: 0, y: 0 });
  await trayDragToWorld(page, 'centre-wheel', { x: 12.1, y: 0 });

  // Meshed diagnostic caption (retained feedback, not narration):
  // the milestone "Power is waiting" line was removed in Phase 3.
  await expect(captions(page)).toContainText(
    'Meshed: 84 teeth drive a 12-leaf pinion. The pinion spins faster.',
  );

  // The dropped centre wheel is selected, meshed with the barrel and
  // ungated (waiting for the escapement) — the snap landed in tolerance.
  const inspector = page.locator('.sim-inspector');
  await expect(inspector.locator('.sim-inspector-heading')).toHaveText('Centre wheel 1');
  await expect(inspector).toContainText('Meshes with');
  await expect(inspector).toContainText('Barrel 1');
  await expect(inspector).toContainText('Meshed, waiting for the escapement');
});

test('cold visit has no proactive tips; help and diagnostics carry the guidance', async ({
  page,
}) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  // Phase 3 (copy doc §16): no onboarding banner, no Dismiss button, no
  // opening caption — building is taught in the guided overview, and
  // the sandbox itself answers only at the moment of action.
  await expect(page.getByRole('button', { name: 'Dismiss tips' })).toHaveCount(0);
  await expect(page.locator('.sim-onboarding')).toHaveCount(0);
  await expect(captions(page)).toHaveText('');

  // Placing a part shows no tier-1 narration.
  await placeViaTrayEnter(page, 'mainspring-barrel');
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);
  await expect(captions(page)).toHaveText('');

  // Play with an incomplete chain still names the first missing link.
  await page.locator('.sim-transport-play').click();
  await expect(captions(page)).toContainText('is missing, so the train cannot run.');

  // The user-invoked help overlay lists the keyboard shortcuts.
  await page.keyboard.press('?');
  await expect(page.locator('.sim-help')).toContainText('play or pause');
  await page.keyboard.press('Escape');
  await expect(page.locator('.sim-help')).toBeHidden();
});

test('changing speed preset while paused announces the new speed (C2-03)', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  const live = page.locator('.sim-playback [aria-live="polite"]');
  await page.getByRole('button', { name: 'Real time' }).click();
  await expect(page.locator('.sim-speed-badge')).toContainText('Real time');
  await expect(live).toContainText('Paused · Real time');
  await page.getByRole('button', { name: 'Slow' }).click();
  await expect(live).toContainText('Slow · 3× slower');
});

test('skip-link lands focus on main with no outline box (C2-04, revised)', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  const outline = await page.evaluate(() => {
    const main = document.getElementById('main')!;
    const style = getComputedStyle(main);
    return { focused: document.activeElement === main, style: style.outlineStyle };
  });
  // The full-height brass box around all content was removed at the
  // site owner's request; focus still lands on main and tabs onward.
  expect(outline.focused).toBe(true);
  expect(outline.style).toBe('none');
  await page.keyboard.press('Tab');
  await expect(page.locator('.hero-ctas a').first()).toBeFocused();
});

test('rim-flick on the balance sets the inspector amplitude readout above zero', async ({
  page,
}) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);

  await trayDragToWorld(page, 'balance-wheel', { x: 0, y: 0 });
  const inspector = page.locator('.sim-inspector');
  await expect(inspector.locator('.sim-inspector-heading')).toHaveText('Balance wheel 1');
  await expect(inspector).toContainText('Amplitude ≈0°, at rest');

  // Grab the rim and sweep tangentially in a small arc (≥20° classifies
  // as a flick; a centre grab would move the part instead).
  const centre = await worldToClient(page, { x: 0, y: 0 });
  // Convert a world radius to pixels via two known world points.
  const probe = await worldToClient(page, { x: BALANCE_RIM_RADIUS_MM, y: 0 });
  const pxPerMm = Math.abs(probe.x - centre.x) / BALANCE_RIM_RADIUS_MM;
  const arcPoint = (deg: number): { x: number; y: number } => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: centre.x + BALANCE_RIM_RADIUS_MM * pxPerMm * Math.cos(rad),
      y: centre.y - BALANCE_RIM_RADIUS_MM * pxPerMm * Math.sin(rad),
    };
  };

  const start = arcPoint(0);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (let deg = 10; deg <= 90; deg += 10) {
    const p = arcPoint(deg);
    await page.mouse.move(p.x, p.y, { steps: 4 });
  }
  await page.mouse.up();

  await expect(inspector).toContainText(/Amplitude ≈[1-9]\d*°/);
  const text = (await inspector.textContent()) ?? '';
  const match = text.match(/Amplitude ≈(\d+)°/);
  expect(match).not.toBeNull();
  expect(Number(match![1])).toBeGreaterThan(0);
  expect(Number(match![1])).toBeLessThanOrEqual(315);
});

test('learn → types hub → quartz subpage → back, and balance page reaches the simulator', async ({
  page,
}) => {
  await page.goto('/learn/');
  await page.getByRole('link', { name: /Types of timekeeping device/ }).click();
  await expect(page).toHaveURL(/\/learn\/types\/$/);
  await expect(page.getByRole('heading', { name: 'Types of timekeeping device' })).toBeVisible();

  await page.getByRole('link', { name: /Quartz clocks/ }).click();
  await expect(page).toHaveURL(/\/learn\/types\/quartz-clocks\/$/);
  await expect(page.getByRole('heading', { name: 'Quartz clocks' })).toBeVisible();
  await expect(page.getByText('What it keeps time by')).toBeVisible();

  await page.goto('/learn/types/balance-wheel/');
  await page.getByRole('link', { name: 'Load the example train and watch it count' }).click();
  await expect(page).toHaveURL(/\/sandbox\?train=example$/);
  await waitForSimulator(page);
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(7);
});

test('inspector amplitude decays live after a flick at real time', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  await placeViaTrayEnter(page, 'balance-wheel');
  const inspector = page.locator('.sim-inspector');
  await expect(inspector).toContainText('Amplitude ≈0°, at rest');

  await page.getByRole('button', { name: 'Flick balance' }).click();
  await expect(inspector).toContainText(/Amplitude ≈29\d°/);

  await page.getByRole('button', { name: 'Real time' }).click();
  await page.getByRole('button', { name: 'Play the simulation' }).click();
  await page.waitForTimeout(6000);
  const text = (await inspector.textContent()) ?? '';
  const match = text.match(/Amplitude ≈(\d+)°/);
  expect(match, text).not.toBeNull();
  // Uncoupled balance decays with a 20 s sim half-life: after ~6 s at
  // REAL the inspector must show a visibly smaller amplitude, not the
  // stale flick value.
  expect(Number(match![1])).toBeLessThan(265);
});
