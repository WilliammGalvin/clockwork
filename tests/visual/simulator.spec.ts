import { expect, test } from '@playwright/test';
import { stableStageGeometry, waitForSimulator } from '../e2e/helpers';

/**
 * Visual regression baselines (plan Task 4).
 *
 * Baseline set: example train at default framing, escapement at max
 * zoom, landing desktop, and one Learn part page — all at the spec's
 * named 1440×900 viewport, tolerance maxDiffPixelRatio 0.02 with a
 * 0.2 per-pixel threshold for cross-environment antialiasing.
 * Baselines are rendered in an Ubuntu 24.04 container with the same
 * fonts-liberation pin, Node 22 and pinned Chromium + SwiftShader
 * args CI uses (host fontconfig hinting differs enough to shift body
 * text by a few px and fail every page in CI at 1–3% of pixels);
 * updating them is a reviewed PR change via
 * `podman run --rm -v "$PWD:/work" -w /work ubuntu:24.04 bash -lc '… npx playwright test --project=visual --update-snapshots'`
 * plus human review of the PNGs — never an auto-commit from CI.
 * Local runs on non-Ubuntu hosts may therefore differ; CI is the
 * canonical visual gate.
 *
 * Determinism measures: the visual project emulates
 * prefers-reduced-motion (no typed caption reveal, landing gears at
 * rest) and every screenshot disables CSS animations. Simulator shots
 * wait for the stage-anchored example-train caption to settle (it now
 * stays until replaced, C1-20, so the same text is in every run),
 * and for the stage geometry to settle before zooming/shooting.
 * Simulator shots are taken paused (example train loads paused at
 * Study speed), so no gear is mid-motion.
 */

// Tolerance: Liberation Sans is font-identical between the baseline
// container and CI, but glyph rasterisation (hinting/subpixel AA)
// still differs by a few px on text edges — up to ~8% of pixels on
// mobile text-heavy pages at exact-match. threshold 0.2 ignores
// per-pixel antialiasing deltas, and the 2% ratio budget still fails
// on real layout/content changes (which shift whole blocks).
const VISUAL_OPTS = { maxDiffPixelRatio: 0.02, threshold: 0.2, animations: 'disabled' as const };

/** Wait until webfonts are usable and two animation frames have painted. */
async function settlePage(page: import('@playwright/test').Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
}

/**
 * Wait until the caption slot holds the example-train line, so runs
 * differ by nothing transient (captions persist until replaced).
 */
async function waitForCaptionExpired(page: import('@playwright/test').Page): Promise<void> {
  const captions = page.locator('.sim-captions');
  await expect
    .poll(async () => (await captions.textContent())?.trim() ?? '', { timeout: 20_000 })
    .not.toBe('');
}

test('example train at default framing (1440×900)', async ({ page }) => {
  await page.goto('/sandbox?train=example');
  await waitForSimulator(page);
  await expect(page.locator('.sim-inspector-list-item')).toHaveCount(7);
  // Exact copy-doc §6.3 caption proves the load landed before settling.
  await expect(page.locator('.sim-captions')).toContainText(
    'Example train loaded. Take it apart and rebuild it.',
  );
  await waitForCaptionExpired(page);
  await stableStageGeometry(page);
  await settlePage(page);
  await expect(page).toHaveScreenshot('example-train-default.png', VISUAL_OPTS);
});

test('escapement at max zoom', async ({ page }) => {
  // Deep link centres the camera on the placed escape wheel
  // (?part + ?focus, design spec deep-link contract). Saturating the
  // wheel-zoom OUT to the app's min-zoom clamp first makes the start
  // zoom deterministic regardless of boot-time stage size; a fixed
  // wheel-in from there lands on the spec's camera endpoint
  // ("escapement fills screen", design spec Play controls) where the
  // 15 club teeth and the fork/balance coupling are legible. (The
  // literal max-zoom clamp lands inside the escape arbor — an
  // illegible mush frame, rejected on review of the first candidate.)
  // The cursor sits at the stage centre — the escape wheel's screen
  // position after focusing — so zooming keeps it centred.
  await page.goto('/sandbox?train=example&part=escape-wheel&focus=escape-wheel&speed=study');
  await waitForSimulator(page);
  await expect(page.locator('.sim-inspector-heading')).toHaveText('Escape wheel 1');
  await waitForCaptionExpired(page);
  await stableStageGeometry(page);
  const stage = page.locator('[data-sim-stage]');
  const box = await stage.boundingBox();
  if (!box) throw new Error('simulator stage has no bounding box');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 1000);
    await page.waitForTimeout(40);
  }
  await page.mouse.wheel(0, -1000);
  await page.waitForTimeout(150);
  await settlePage(page);
  await expect(page).toHaveScreenshot('escapement-max-zoom.png', VISUAL_OPTS);
});

test('landing desktop (1440×900)', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Horology' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('landing-desktop.png', VISUAL_OPTS);
});

test('landing mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Horology' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('landing-mobile.png', VISUAL_OPTS);
});

test('types hub (1440×900)', async ({ page }) => {
  await page.goto('/learn/types/');
  await expect(
    page.getByRole('heading', { name: 'Types of timekeeping device' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('types-hub.png', VISUAL_OPTS);
});

test('sundials type page (1440×900)', async ({ page }) => {
  await page.goto('/learn/types/sundials/');
  await expect(page.getByRole('heading', { name: 'Sundials' })).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('types-sundials.png', VISUAL_OPTS);
});

test('timeline desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/timeline/');
  await expect(
    page.getByRole('heading', { name: 'Dates in the history of the movement' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-timeline.png', VISUAL_OPTS);
});

test('Learn hub with two-path choice', async ({ page }) => {
  await page.goto('/learn');
  await expect(
    page.getByRole('heading', { name: 'Ways to learn' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-hub.png', VISUAL_OPTS);
});

test('guides hub (1440×900)', async ({ page }) => {
  await page.goto('/learn/guides/');
  await expect(
    page.getByRole('heading', { name: 'Supporting guides' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('guides-hub.png', VISUAL_OPTS);
});

test('gear ratios guide (1440×900)', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  await expect(
    page.getByRole('heading', { name: 'Gear ratios: how tooth counts set the speed of every wheel' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-guide-gear-ratios.png', VISUAL_OPTS);
});

test('Guided path index', async ({ page }) => {
  await page.goto('/learn/guided/');
  await expect(
    page.getByRole('heading', { name: 'Work through a complete movement' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('guided-index.png', VISUAL_OPTS);
});

test('Guided step page — centre wheel', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  await expect(
    page.getByRole('heading', { name: 'Meet the centre wheel' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('guided-step-centre.png', VISUAL_OPTS);
});

test('Guided step page mobile — centre wheel (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/guided/centre-wheel/');
  await expect(
    page.getByRole('heading', { name: 'Meet the centre wheel' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('guided-step-centre-mobile.png', VISUAL_OPTS);
});

test('Learn part page — pallet fork', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  await expect(page.getByRole('heading', { name: 'Pallet fork' })).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-part-pallet-fork.png', VISUAL_OPTS);
});

test('notable timepieces desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/timepieces/');
  await expect(
    page.getByRole('heading', { name: 'Notable timepieces' }),
  ).toBeVisible();
  // The first entry's photograph sits at the foot of the top viewport;
  // wait for its lazy load so the baseline is not a placeholder frame.
  await page.locator('.entry figure img').first().evaluate((img) => {
    const image = img as HTMLImageElement;
    return image.complete && image.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
        });
  });
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-timepieces.png', VISUAL_OPTS);
});

test('notable timepieces entry — Cartier Santos', async ({ page }) => {
  await page.goto('/learn/timepieces/#cartier-santos');
  await expect(
    page.getByRole('heading', { name: 'Cartier Santos (1904)' }),
  ).toBeVisible();
  await page.locator('#cartier-santos').scrollIntoViewIfNeeded();
  await page.locator('figure img[src*="cartier-santos"]').evaluate((img) => {
    const image = img as HTMLImageElement;
    return image.complete && image.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
        });
  });
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-timepieces-cartier-santos.png', VISUAL_OPTS);
});

async function waitForLogoLoaded(page: import('@playwright/test').Page): Promise<void> {
  await page.locator('.brand-logo').first().evaluate((img) => {
    const image = img as HTMLImageElement;
    return image.complete && image.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
        });
  });
}

test('watch brands index desktop (1440×900)', async ({ page }) => {
  await page.goto('/brands/');
  await expect(
    page.getByRole('heading', { name: 'Watch brands' }),
  ).toBeVisible();
  await waitForLogoLoaded(page);
  await settlePage(page);
  await expect(page).toHaveScreenshot('brands-index.png', VISUAL_OPTS);
});

test('watch brand page — Rolex (1440×900)', async ({ page }) => {
  await page.goto('/brands/rolex/');
  await expect(page.getByRole('heading', { name: 'Rolex' })).toBeVisible();
  await waitForLogoLoaded(page);
  await settlePage(page);
  await expect(page).toHaveScreenshot('brands-rolex.png', VISUAL_OPTS);
});

test('watch brands index mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/brands/');
  await expect(
    page.getByRole('heading', { name: 'Watch brands' }),
  ).toBeVisible();
  await waitForLogoLoaded(page);
  await settlePage(page);
  await expect(page).toHaveScreenshot('brands-index-mobile.png', VISUAL_OPTS);
});

test('part page working model embed (1440×900)', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  // The visual project emulates reduced-motion: the embed loads only
  // on request and stays paused, giving a deterministic still frame.
  await embed.locator('[data-sim-embed-load]').click();
  await embed.locator('canvas[data-sim-canvas]').waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(600);
  await expect(embed).toHaveScreenshot('part-page-embed.png', VISUAL_OPTS);
});

test('gear ratios guide working model embed (1440×900)', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await embed.locator('[data-sim-embed-load]').click();
  await embed.locator('canvas[data-sim-canvas]').waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(600);
  await expect(embed).toHaveScreenshot('gear-ratios-embed.png', VISUAL_OPTS);
});

test('notable timepieces mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/timepieces/');
  await expect(
    page.getByRole('heading', { name: 'Notable timepieces' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-timepieces-mobile.png', VISUAL_OPTS);
});

test('standards desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/standards/');
  await expect(
    page.getByRole('heading', { name: 'Standards and certifications' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-standards.png', VISUAL_OPTS);
});

test('standards mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/standards/');
  await expect(
    page.getByRole('heading', { name: 'Standards and certifications' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-standards-mobile.png', VISUAL_OPTS);
});

test('standards category desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/standards/in-the-water/');
  await expect(page.getByRole('heading', { name: 'In the water' })).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-standards-category.png', VISUAL_OPTS);
});

test('standards category mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/standards/in-the-water/');
  await expect(page.getByRole('heading', { name: 'In the water' })).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-standards-category-mobile.png', VISUAL_OPTS);
});

test('watch types desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/watch-types/');
  await expect(
    page.getByRole('heading', { name: 'Watch types, by function' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-watch-types.png', VISUAL_OPTS);
});

test('watch type detail desktop (1440×900)', async ({ page }) => {
  await page.goto('/learn/watch-types/dive-watches/');
  await expect(page.getByRole('heading', { name: 'Dive watches' })).toBeVisible();
  await page.locator('.entry-figure img').evaluate((img) => {
    const image = img as HTMLImageElement;
    return image.complete && image.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
        });
  });
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-watch-type-dive.png', VISUAL_OPTS);
});

test('watch types mobile (390×844)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/watch-types/');
  await expect(
    page.getByRole('heading', { name: 'Watch types, by function' }),
  ).toBeVisible();
  await settlePage(page);
  await expect(page).toHaveScreenshot('learn-watch-types-mobile.png', VISUAL_OPTS);
});
