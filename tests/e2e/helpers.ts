import type { Page } from '@playwright/test';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../../src/data/parts';

/**
 * E2E interaction helpers (plan Task 3).
 *
 * The simulator's default camera frames the EXAMPLE_TRAIN bounds
 * (expanded by pitch radii, C2-05) at 0.8 fill (defaultSimulatorCamera
 * in src/ui/simulator-app.ts) until the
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

function maxRadius(slug: string): number {
  if (slug === 'balance-wheel') return BALANCE_RIM_RADIUS_MM;
  // Mirrors maxPitchRadiusMm in simulator-app.ts (2026-12-27 overhaul).
  if (slug === 'pallet-fork') return 4;
  if (slug === 'hairspring') return 3.7;
  const def = PART_BY_SLUG.get(slug);
  if (!def) return 0;
  const radii = [def.greatWheel, def.wheel, def.pinion]
    .filter((el) => el !== undefined)
    .map((el) => el!.pitchRadiusMm);
  return radii.length > 0 ? Math.max(...radii) : 0;
}

/** Replica of defaultSimulatorCamera (EXAMPLE_TRAIN bounds incl. radii, 0.8 fill; C2-05). */
export function defaultCamera(stage: StageGeometry): CameraModel {
  const minX = Math.min(...EXAMPLE_TRAIN.map((p) => p.x - maxRadius(p.slug)));
  const maxX = Math.max(...EXAMPLE_TRAIN.map((p) => p.x + maxRadius(p.slug)));
  const minY = Math.min(...EXAMPLE_TRAIN.map((p) => p.y - maxRadius(p.slug)));
  const maxY = Math.max(...EXAMPLE_TRAIN.map((p) => p.y + maxRadius(p.slug)));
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
/** Client point for a world point from the stage's CURRENT rect (no scrolling). */
async function clientForWorld(page: Page, world: Point): Promise<{ x: number; y: number }> {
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

export async function worldToClient(page: Page, world: Point): Promise<{ x: number; y: number }> {
  // The stage is taller than the viewport, so it can never be "fully
  // visible" — scroll only when the target POINT itself is offscreen.
  // An unconditional centre scroll parks tray items under the sticky
  // header, where pointerdown hits the header instead of the tray.
  let pt = await clientForWorld(page, world).catch(() => null);
  const inViewport =
    pt !== null &&
    (await page.evaluate(
      ([x, y]) => x >= 0 && y >= 0 && x <= window.innerWidth && y <= window.innerHeight,
      [pt!.x, pt!.y] as [number, number],
    ));
  if (!inViewport) {
    await page.evaluate(() => {
      document
        .querySelector('[data-sim-stage]')
        ?.scrollIntoView({ block: 'center', inline: 'center' });
    });
    await page.waitForTimeout(120);
    pt = await clientForWorld(page, world);
  }
  return pt!;
}

/** Drag a tray item to a world point (the tray-drag pointer path). */
export async function trayDragToWorld(page: Page, slug: string, world: Point): Promise<void> {
  await worldToClient(page, world); // scrolls stage in if needed + validates
  const item = page.locator(`[data-slug="${slug}"]`);
  await item.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  // scrollIntoViewIfNeeded can park the item under the sticky header
  // (~71px); re-centre it clear of the header when that happens.
  const needsRecentre = await item.evaluate(
    (el) => {
      const r = el.getBoundingClientRect();
      return r.top < 80 || r.bottom > window.innerHeight;
    },
  );
  if (needsRecentre) {
    await item.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center' }));
    await page.waitForTimeout(120);
  }
  // Recompute the drop point AFTER any scrolling (client coords go
  // stale when the page scrolls) and re-read the tray item box.
  const target = await clientForWorld(page, world);
  const box = await item.boundingBox();
  if (!box) throw new Error(`tray item ${slug} had no bounding box after scrolling`);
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
