import { expect, test, type Page } from '@playwright/test';
import {
  defaultCamera,
  stableStageGeometry,
  trayDragToWorld,
  waitForSimulator,
  worldToClient,
  type Point,
} from './helpers';

/**
 * Drag-chip feedback end-to-end (copy doc §5 "Drag chip"): one
 * continuous tray drag of the centre wheel is sampled mid-drag,
 * before mouse-up, at distances from the placed barrel that step
 * through each chip state. Copy is transcribed exactly (sentence
 * case, middle-dot joined), including the bare base text.
 *
 * Geometry: the barrel's 84T great wheel (r = 10.5mm) and the
 * centre wheel's 12-leaf pinion (r = 1.5mm) mesh at an ideal centre
 * distance of 12.0mm. In-tolerance is ±2% (11.76–12.24mm, solid
 * ring, "Mesh will catch here"); brightened is >2% to ≤4% (up to
 * 12.48mm, dashed ring, "Near a mesh, release to catch"); beyond
 * the 4% window but within the 14mm pinch band the chip explains
 * the silence ("No matching mesh here"); further out it is bare.
 * Samples sit mid-window along +x from the barrel at (0, 0):
 * 20mm far, 12.375mm near (a 0.125mm grid step), 12.0mm exact,
 * 13.25mm no-match (midway between the 12.48mm edge and 14mm).
 */

const BASE_CHIP = 'Centre wheel · Gear train layer';

const SAMPLES: { world: Point; chip: string }[] = [
  { world: { x: 20, y: 0 }, chip: BASE_CHIP },
  {
    world: { x: 12.375, y: 0 },
    chip: `${BASE_CHIP} · Near a mesh, release to catch`,
  },
  {
    world: { x: 12, y: 0 },
    chip: `${BASE_CHIP} · Mesh will catch here`,
  },
  {
    world: { x: 13.25, y: 0 },
    chip: `${BASE_CHIP} · No matching mesh here`,
  },
];

/**
 * Client points for world targets from one settled stage read,
 * using the same default-camera formula as `worldToClient` in
 * helpers.ts — but without its scroll-into-view, which would
 * stale the coordinates it returns. Callers must not scroll after
 * this; the tray item is positioned first (below), mirroring
 * `trayDragToWorld`, which recomputes its drop point the same way.
 */
async function clientsForWorlds(
  page: Page,
  worlds: Point[],
): Promise<{ x: number; y: number }[]> {
  const cam = defaultCamera(await stableStageGeometry(page));
  return worlds.map((world) => ({
    x: cam.stage.left + cam.stage.w / 2 + (world.x - cam.cx) * cam.zoom,
    y: cam.stage.top + cam.stage.h / 2 - (world.y - cam.cy) * cam.zoom,
  }));
}

test('drag chip states track the mesh window around a placed barrel mid-drag', async ({
  page,
}) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);

  // A barrel at the origin gives the centre wheel something to aim at.
  await trayDragToWorld(page, 'mainspring-barrel', { x: 0, y: 0 });

  // Scroll the far sample into view and validate it is on the stage
  // (the trayDragToWorld opening move); every other sample lies on
  // the segment between the barrel and this point, so it is too.
  await worldToClient(page, SAMPLES[0].world);

  // Position the centre-wheel tray item for the grab, recentring it
  // if the scroll parked it under the sticky header (same guard as
  // trayDragToWorld in helpers.ts).
  const item = page.locator('[data-slug="centre-wheel"]');
  await item.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const needsRecentre = await item.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.top < 80 || r.bottom > window.innerHeight;
  });
  if (needsRecentre) {
    await item.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center' }));
    await page.waitForTimeout(120);
  }

  // Final coordinates, after the last scroll: no scrolling from
  // here on, so these stay valid for the whole drag.
  const targets = await clientsForWorlds(
    page,
    SAMPLES.map((s) => s.world),
  );
  const box = await item.boundingBox();
  if (!box) throw new Error('centre-wheel tray item had no bounding box after scrolling');
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  const chip = page.locator('.sim-drag-chip');

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    // One continuous drag: sample each state before mouse-up. The
    // chip updates synchronously on pointermove; expect polling
    // then confirms the settled text at this hold position.
    for (let i = 0; i < SAMPLES.length; i++) {
      await page.mouse.move(targets[i].x, targets[i].y, { steps: i === 0 ? 24 : 12 });
      await expect(chip).toBeVisible();
      await expect(chip).toHaveText(SAMPLES[i].chip);
    }
    // Return to the near window and release there: "release to catch"
    // must actually catch (the drop lands on the magnet target, not
    // the grid point 3% off ideal), so the pair meshes.
    await page.mouse.move(targets[1].x, targets[1].y, { steps: 12 });
    await expect(chip).toHaveText(SAMPLES[1].chip);
  } finally {
    await page.mouse.up();
  }

  // Release hides the chip again, and the brightened release meshed.
  await expect(chip).toBeHidden();
  await expect(page.locator('.sim-captions')).toContainText(
    'Meshed: 84 teeth drive a 12-leaf pinion. The pinion spins faster.',
  );
});

test('moving a placed part re-enters the mesh window, and a drop follows its home layer', async ({
  page,
}) => {
  await page.goto('/sandbox');
  await waitForSimulator(page);
  await trayDragToWorld(page, 'mainspring-barrel', { x: 0, y: 0 });
  await trayDragToWorld(page, 'centre-wheel', { x: 12.1, y: 0 });
  await expect(page.locator('.sim-captions')).toContainText(
    'Meshed: 84 teeth drive a 12-leaf pinion. The pinion spins faster.',
  );

  const chip = page.locator('.sim-drag-chip');
  const start = await worldToClient(page, { x: 12, y: 0 });
  const away = await worldToClient(page, { x: 20, y: 0 });
  const near = await worldToClient(page, { x: 12.375, y: 0 });

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  try {
    await page.mouse.move(away.x, away.y, { steps: 16 });
    await expect(chip).toHaveText(BASE_CHIP);
    await page.mouse.move(near.x, near.y, { steps: 12 });
    await expect(chip).toHaveText(`${BASE_CHIP} · Near a mesh, release to catch`);
  } finally {
    await page.mouse.up();
  }
  await expect(page.locator('.sim-captions')).toContainText(
    'Meshed: 84 teeth drive a 12-leaf pinion. The pinion spins faster.',
  );

  // A bridges part dropped while the Gear train tab is active brings
  // the tab home with it, so it is never left dimmed on the wrong layer.
  await trayDragToWorld(page, 'bridges-and-cocks', { x: 34, y: 0 });
  await expect(page.locator('.sim-layer-tab--active')).toContainText('Bridges');

  await page.locator('.sim-layer-tab', { hasText: 'Gear train' }).click();
  await expect(page.locator('.sim-layer-tab--active')).toContainText('Gear train');

  const bridgesStart = await worldToClient(page, { x: 34, y: 0 });
  const bridgesEnd = await worldToClient(page, { x: 36, y: 0 });
  await page.mouse.move(bridgesStart.x, bridgesStart.y);
  await page.mouse.down();
  try {
    await page.mouse.move(bridgesEnd.x, bridgesEnd.y, { steps: 12 });
    await expect(chip).toContainText('Bridges and cocks · Bridges layer');
  } finally {
    await page.mouse.up();
  }
  await expect(page.locator('.sim-layer-tab--active')).toContainText('Bridges');
});
