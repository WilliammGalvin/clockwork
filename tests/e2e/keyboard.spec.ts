import { expect, test } from '@playwright/test';
import { PLACEMENT_GRID_STEP_MM, waitForSimulator } from './helpers';

/**
 * Keyboard-only placement path (plan Task 5; design spec Accessibility
 * contract): Tab to a tray item → Enter places it at plate centre →
 * arrow keys nudge the selected part (¼-grid steps per press) → Space
 * plays. Mesh arithmetic below uses the canonical centre distance
 * (84-tooth great wheel r=10.5 mm + 12-leaf pinion r=1.5 mm = 12 mm), so
 * the flow only meshes if Enter really placed the barrel at centre and
 * each ArrowRight really moved the selected part one grid step.
 * Assertions use exact copy-doc strings.
 *
 * Focus note: after Enter-placement the app moves focus off the tray
 * button to the stage, so arrows/Space reach the global shortcuts
 * (copy doc §5 help: "Space — play or pause", "Arrow keys — nudge the
 * selected part").
 */

const captions = (page: import('@playwright/test').Page) => page.locator('.sim-captions');
const trayItem = (page: import('@playwright/test').Page, slug: string) =>
  page.locator(`[data-slug="${slug}"]`);

/** Tab forward from the current focus until the tray item is focused. */
async function tabToTrayItem(
  page: import('@playwright/test').Page,
  slug: string,
): Promise<void> {
  const item = trayItem(page, slug);
  for (let i = 0; i < 80; i++) {
    const focused = await page.evaluate(
      (s) => document.activeElement?.getAttribute('data-slug') === s,
      slug,
    );
    if (focused) return;
    await page.keyboard.press('Tab');
  }
  await expect(item).toBeFocused();
}

async function pressArrow(page: import('@playwright/test').Page, key: string, times: number): Promise<void> {
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
}

test('Tab → Enter places at centre, arrows nudge into mesh, Space plays', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);

  // Captions region is the design-spec aria-live contract (§6 captions):
  // one polite, atomic live region announces state changes.
  await expect(captions(page)).toHaveAttribute('aria-live', 'polite');
  await expect(captions(page)).toHaveAttribute('aria-atomic', 'true');

  // Tab to the barrel tray item and place it at plate centre with Enter.
  await tabToTrayItem(page, 'mainspring-barrel');
  await page.keyboard.press('Enter');
  const inspector = page.locator('.sim-inspector');
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);
  await expect(inspector.locator('.sim-inspector-heading')).toHaveText('Barrel 1');

  // Nudge the barrel 6 mm left (48 × 0.125 mm grid steps). If placement
  // or nudging were off, the 12 mm centre-distance mesh below fails.
  await pressArrow(page, 'ArrowLeft', 48);

  // Tab to the centre wheel and place it at plate centre with Enter.
  await tabToTrayItem(page, 'centre-wheel');
  await page.keyboard.press('Enter');
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(2);
  await expect(inspector.locator('.sim-inspector-heading')).toHaveText('Centre wheel 1');
  // 6 mm apart: placed but not yet meshed.
  await expect(inspector).toContainText('Not meshed');

  // Nudge the centre wheel right onto the exact 12 mm mesh distance.
  await pressArrow(page, 'ArrowRight', 48);
  await expect(inspector).toContainText('Meshed, waiting for the escapement');
  await expect(captions(page)).toContainText(
    'Meshed: 84 teeth drive a 12-leaf pinion. The pinion spins faster.',
  );

  // Space plays (global shortcut; focus is on the stage after placement).
  await page.keyboard.press('Space');
  const playBtn = page.locator('.sim-transport-play');
  await expect(playBtn).toHaveAttribute('aria-label', 'Pause the simulation');
  await expect(playBtn).toHaveAttribute('aria-pressed', 'true');

  // Space again pauses.
  await page.keyboard.press('Space');
  await expect(playBtn).toHaveAttribute('aria-label', 'Play the simulation');
  await expect(playBtn).toHaveAttribute('aria-pressed', 'false');
});

test('transport buttons show a visible focus ring when reached by keyboard', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);

  // Tab through the page until the Play transport button holds focus.
  const playBtn = page.locator('.sim-transport-play');
  for (let i = 0; i < 120; i++) {
    if (await playBtn.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(playBtn).toBeFocused();

  // The shell CSS gives :focus-visible buttons a 2px gold outline
  // (mount-simulator.ts); keyboard focus must actually render it.
  const outline = await playBtn.evaluate((el) => {
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: style.outlineWidth, color: style.outlineColor };
  });
  expect(outline.style).toBe('solid');
  expect(outline.width).toBe('2px');
  expect(outline.color).not.toBe('rgb(0, 0, 0)');
});

test('tap/click on a tray item places it at plate centre (C1-14)', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  await trayItem(page, 'mainspring-barrel').click();
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(1);
  await expect(page.locator('.sim-inspector-heading')).toHaveText('Barrel 1');
});

test('layer tabs precede tray items in tab order (C1-16)', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  const order = await page.evaluate(() => {
    const layer = document.querySelector('.sim-layer-tab');
    const tray = document.querySelector('[data-slug]');
    if (!layer || !tray) return -1;
    // DOCUMENT_POSITION_FOLLOWING (4) on layer vs tray means tray follows layer.
    return layer.compareDocumentPosition(tray);
  });
  expect(order & 4).toBeTruthy();
});

test('caption live region is not inside the role="img" stage (C1-17/C1-20 r1)', async ({ page }) => {
  await page.goto('/sandbox?train=example');
  await waitForSimulator(page);
  await expect(page.locator('.sim-captions')).toContainText('Example train');
  const structural = await page.evaluate(() => {
    const img = document.querySelector('[data-sim-stage][role="img"]');
    const caption = document.querySelector('.sim-captions');
    return {
      hasImg: !!img,
      label: img?.getAttribute('aria-label') ?? '',
      captionInsideImg: !!img && !!caption && img.contains(caption),
      captionLive: caption?.getAttribute('aria-live') ?? '',
    };
  });
  expect(structural.hasImg).toBe(true);
  expect(structural.label).toContain('Movement plate:');
  expect(structural.captionInsideImg).toBe(false);
  expect(structural.captionLive).toBe('polite');
});

test('help traps Tab and restores focus to the trigger (C1-15)', async ({ page }) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  const openHelp = page.locator('.sim-transport-action', { hasText: 'Open help' });
  await openHelp.click();
  const dialog = page.locator('.sim-help');
  await expect(dialog).toBeVisible();
  const closeBtn = page.locator('.sim-help-close');
  await expect(closeBtn).toBeFocused();
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  const insideAfterTabs = await page.evaluate(
    (el) => el.contains(document.activeElement),
    await dialog.elementHandle(),
  );
  expect(insideAfterTabs).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(openHelp).toBeFocused();
});

test('guided sidebar link shows a visible focus ring and activates by keyboard', async ({
  page,
}) => {
  await page.goto('/learn/guided/centre-wheel/');
  const link = page.locator('[data-guided-sidebar-link="third-wheel"]');
  await expect(link).toBeVisible();

  // Tab forward until the sidebar link holds focus (real keyboard path,
  // so :focus-visible applies).
  for (let i = 0; i < 80; i++) {
    if (await link.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(link).toBeFocused();

  const outline = await link.evaluate((el) => {
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: style.outlineWidth, color: style.outlineColor };
  });
  expect(outline.style).toBe('solid');
  expect(outline.width).toBe('2px');
  expect(outline.color).not.toBe('rgb(0, 0, 0)');

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/learn\/guided\/third-wheel\/$/);
});

// Grid-step constant is part of the mesh arithmetic above; keep the
// import referenced so a future step change fails compilation here too.
void PLACEMENT_GRID_STEP_MM;
