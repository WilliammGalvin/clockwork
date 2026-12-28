import { expect, test } from '@playwright/test';

/**
 * Embedded isolated working models (simulator refactor Phase 4):
 * the sandbox module in isolated configuration on learning pages —
 * lazy-mounted on approach, minimal chrome, scoped keyboard, paused
 * under reduced motion, suspended offscreen, placeholder without JS.
 */

const embedOf = (page: import('@playwright/test').Page) =>
  page.locator('[data-sim-embed]').first();

test('part page embed mounts a minimal isolated model when scrolled to', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  const embed = embedOf(page);
  await expect(embed).toBeVisible(); // placeholder state

  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(embed.locator('[data-sim-embed-placeholder]')).toHaveCount(0);

  // Minimal chrome: transport only — no tray, inspector, or captions.
  const play = embed.locator('.sim-transport-play');
  await expect(play).toBeVisible();
  // Autoplay on (default motion): the model is running at Study speed.
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect(embed.locator('.sim-tray')).toHaveCount(0);
  await expect(embed.locator('.sim-inspector')).toHaveCount(0);
  await expect(embed.locator('.sim-captions')).toHaveCount(0);
  await expect(embed.getByRole('button', { name: 'Load example train' })).toHaveCount(0);
});

test('embed keyboard shortcuts are scoped to the embed subtree', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  const embed = embedOf(page);
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  const play = embed.locator('.sim-transport-play');
  await expect(play).toHaveAttribute('aria-pressed', 'true');

  // Space on the article (outside the embed) must not toggle it.
  await page.locator('h1').first().click();
  await page.keyboard.press('Space');
  await expect(play).toHaveAttribute('aria-pressed', 'true');

  // Space inside the embed (stage focused by the click) pauses.
  await embed.locator('.sim-stage').click();
  await page.keyboard.press('Space');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('embed suspends offscreen and resumes on return', async ({ page }) => {
  await page.goto('/learn/parts/pallet-fork/');
  const embed = embedOf(page);
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(embed).toHaveAttribute('data-sim-state', 'mounted');

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(embed).toHaveAttribute('data-sim-state', 'suspended', { timeout: 10_000 });

  await embed.scrollIntoViewIfNeeded();
  await expect(embed).toHaveAttribute('data-sim-state', 'mounted');
});

test('reduced-motion embed loads only on request and starts paused', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/learn/parts/centre-wheel/');
  const embed = embedOf(page);
  await embed.scrollIntoViewIfNeeded();

  await expect(embed.locator('[data-sim-embed-load]')).toBeVisible();
  await expect(embed.locator('canvas[data-sim-canvas]')).toHaveCount(0);

  await embed.locator('[data-sim-embed-load]').click();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(embed.locator('.sim-transport-play')).toHaveAttribute('aria-pressed', 'false');
  await context.close();
});

test('without JavaScript the placeholder remains and no canvas mounts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/learn/parts/pallet-fork/');
  const embed = embedOf(page);
  await expect(embed.locator('[data-sim-embed-placeholder]')).toBeVisible();
  await expect(embed.locator('[data-sim-embed-placeholder]')).toContainText(
    'A working model of this part loads here when you scroll to it.',
  );
  await expect(embed.locator('canvas')).toHaveCount(0);
  await context.close();
});

test('gear ratios guide embed mounts the whole example train', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  const embed = embedOf(page);
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(embed.locator('.sim-transport-play')).toBeVisible();
});

test('guided step embed mounts framed on the step part', async ({ page }) => {
  await page.goto('/learn/guided/escape-wheel/');
  const embed = embedOf(page);
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(embed.locator('.sim-stage')).toHaveAttribute(
    'aria-label',
    /selected Escape wheel/,
  );
});
