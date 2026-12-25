import type { Page } from '@playwright/test';
import { EXAMPLE_TRAIN } from '../../src/data/parts';
import { BALANCE_DISTANCE_MM, PALLET_DISTANCE_MM } from '../../src/sim/session';

/**
 * E2E interaction helpers (plan Task 3).
 *
 * The simulator's default camera frames the EXAMPLE_TRAIN bounds at
 * 0.8 fill (defaultSimulatorCamera in src/ui/simulator-app.ts) until the
 * user pans/zooms/fits. Tests replicate that formula from the stage's
 * live size so synthetic pointer targets land on intended world (mm)
 * coordinates; every helper below scrolls the stage into view first and
 * re-reads the size (the ResizeObserver refit settles after edits).
 * The `?debug=1` readout does not expose camera/positions, so pointer
 * targets are computed from the same formula the app uses.
 */

/** Mirrors PLACEMENT_GRID_STEP_MM in src/ui/simulator-app.ts. */
export const PLACEMENT_GRID_STEP_MM = 0.125;

/** Mirrors BALANCE_RIM_RADIUS_MM in src/render/geometry.ts. */
export const BALANCE_RIM_RADIUS_MM = 4.5;

export interface Point {
  x: number;
  y: number;
}

interface StageGeometry {
  w: number;
  h: number;
  left: number;
  top: number;
}

async function readStageGeometry(page: Page): Promise<StageGeometry> {
  return page.evaluate(() => {
    const stage = document.querySelector('[data-sim-stage]');
    if (!stage) throw new Error('simulator stage not found');
    const rect = stage.getBoundingClientRect();
    return {
      w: stage.clientWidth,
      h: stage.clientHeight,
      left: rect.left,
      top: rect.top,
    };
  });
}

/** Stage size after layout settles (two equal reads 150 ms apart). */
export async function stableStageGeometry(page: Page): Promise<StageGeometry> {
  let prev = await readStageGeometry(page);
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(150);
    const next = await readStageGeometry(page);
    if (next.w === prev.w && next.h === prev.h) return next;
    prev = next;
  }
  return prev;
}

export interface CameraModel {
  cx: number;
  cy: number;
  zoom: number;
  stage: StageGeometry;
}

/** Replica of defaultSimulatorCamera (EXAMPLE_TRAIN bounds, 0.8 fill). */
export function defaultCamera(stage: StageGeometry): CameraModel {
  const xs = EXAMPLE_TRAIN.map((p) => p.x);
  const ys = EXAMPLE_TRAIN.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  const zoom = Math.min(
    (Math.max(1, stage.w) * 0.8) / bw,
    (Math.max(1, stage.h) * 0.8) / bh,
  );
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, zoom, stage };
}

/**
 * Client (viewport) coordinates for a world point, scrolling the stage
 * into view first. Throws when the point maps outside the stage so a
 * framing change fails loudly instead of dragging into the void.
 */
export async function worldToClient(page: Page, world: Point): Promise<{ x: number; y: number }> {
  await page.evaluate(() => {
    document
      .querySelector('[data-sim-stage]')
      ?.scrollIntoView({ block: 'center', inline: 'center' });
  });
  await page.waitForTimeout(120);
  const cam = defaultCamera(await stableStageGeometry(page));
  const x = cam.stage.left + cam.stage.w / 2 + (world.x - cam.cx) * cam.zoom;
  const y = cam.stage.top + cam.stage.h / 2 - (world.y - cam.cy) * cam.zoom;
  const inside =
    x >= cam.stage.left &&
    x <= cam.stage.left + cam.stage.w &&
    y >= cam.stage.top &&
    y <= cam.stage.top + cam.stage.h;
  if (!inside) {
    throw new Error(
      `world point (${world.x}, ${world.y}) maps outside the stage at client (${x}, ${y})`,
    );
  }
  return { x, y };
}

/** Drag a tray item to a world point (the tray-drag pointer path). */
export async function trayDragToWorld(page: Page, slug: string, world: Point): Promise<void> {
  const target = await worldToClient(page, world);
  const item = page.locator(`[data-slug="${slug}"]`);
  await item.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const box = await item.boundingBox();
  if (!box) throw new Error(`tray item ${slug} has no bounding box`);
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: 24 });
  await page.mouse.up();
  await page.waitForTimeout(150);
}

/** Keyboard tray path: focus the item and press Enter (places at centre). */
export async function placeViaTrayEnter(page: Page, slug: string): Promise<void> {
  const item = page.locator(`[data-slug="${slug}"]`);
  await item.scrollIntoViewIfNeeded();
  await item.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
}

/** Wait until the simulator shell (transport) is mounted. */
export async function waitForSimulator(page: Page): Promise<void> {
  await page.locator('.sim-transport-play').waitFor({ state: 'visible', timeout: 30_000 });
}

/**
 * Grid-snapped coupled escapement spots west of the example escape
 * wheel: the fork at PALLET_DISTANCE_MM from the escape centre and the
 * balance BALANCE_DISTANCE_MM west of the fork (the same distances the
 * coupling rule checks in src/sim/session.ts). Returns the placement
 * errors so tests can assert they sit inside the coupling tolerances
 * (pallet ±3% of the escape pitch radius, balance ±0.15 mm).
 */
export function coupledEscapementSpots(): {
  fork: Point;
  balance: Point;
  palletErrorMm: number;
  balanceErrorMm: number;
} {
  const escape = EXAMPLE_TRAIN.find((p) => p.slug === 'escape-wheel');
  if (!escape) throw new Error('EXAMPLE_TRAIN has no escape-wheel placement');
  const grid = (v: number): number =>
    Math.round(v / PLACEMENT_GRID_STEP_MM) * PLACEMENT_GRID_STEP_MM;
  const nearestGrid = (ideal: Point, from: Point, distanceMm: number): { point: Point; err: number } => {
    let best: { point: Point; err: number } | undefined;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        const point = {
          x: grid(ideal.x) + dx * PLACEMENT_GRID_STEP_MM,
          y: grid(ideal.y) + dy * PLACEMENT_GRID_STEP_MM,
        };
        const err = Math.abs(
          Math.hypot(point.x - from.x, point.y - from.y) - distanceMm,
        );
        if (!best || err < best.err) best = { point, err };
      }
    }
    if (!best) throw new Error('no grid point found');
    return best;
  };
  const forkBest = nearestGrid(
    { x: escape.x - PALLET_DISTANCE_MM, y: escape.y },
    escape,
    PALLET_DISTANCE_MM,
  );
  const balanceBest = nearestGrid(
    { x: forkBest.point.x - BALANCE_DISTANCE_MM, y: forkBest.point.y },
    forkBest.point,
    BALANCE_DISTANCE_MM,
  );
  return {
    fork: forkBest.point,
    balance: balanceBest.point,
    palletErrorMm: forkBest.err,
    balanceErrorMm: balanceBest.err,
  };
}
