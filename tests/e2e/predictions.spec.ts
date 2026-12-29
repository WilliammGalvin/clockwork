import { expect, test } from '@playwright/test';

/**
 * Prediction exercises in embedded simulations (copy doc §17.1,
 * checked understanding plan Stage 2): an optional two-choice prompt
 * before the model runs, an outcome line only after a choice and a
 * run, and a skip path where the model runs straight away. The
 * prompt never gates the embed.
 */

const playButton = (page: import('@playwright/test').Page) =>
  page.locator('[data-sim-embed] .sim-transport-play');

const outcome = (page: import('@playwright/test').Page) =>
  page.locator('[data-sim-embed] [data-prediction-outcome]');

test('guided centre wheel: choosing then running reveals the outcome', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();

  // The prediction embed starts paused, with the prompt shown first.
  const play = playButton(page);
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('The barrel turns once. How many times does the centre wheel turn?')).toBeVisible();

  await page.getByRole('radio', { name: 'Seven times' }).check();
  // Choosing alone does not reveal the outcome.
  await expect(outcome(page)).toBeHidden();

  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect(outcome(page)).toBeVisible();
  await expect(outcome(page)).toContainText('Seven times. The great wheel has 84 teeth');
  await expect(outcome(page)).toContainText('84 ÷ 12 = 7');
});

test('guided centre wheel: the wrong-choice path shows a curious outcome', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();

  await page.getByRole('radio', { name: 'Once', exact: true }).check();
  await playButton(page).click();

  await expect(outcome(page)).toBeVisible();
  await expect(outcome(page)).toContainText('Most people guess once first. Look at the centre wheel: seven turns.');
});

test('guided centre wheel: skipping the prediction still runs the model', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();

  const play = playButton(page);
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect(outcome(page)).toBeHidden();
});

test('gear ratios guide: the 5,040 chain prediction reveals after running', async ({ page }) => {
  await page.goto('/learn/guides/gear-ratios/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();
  await expect(playButton(page)).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('radio', { name: '5,040 times' }).check();
  await expect(outcome(page)).toBeHidden();
  await playButton(page).click();

  await expect(outcome(page)).toBeVisible();
  await expect(outcome(page)).toContainText('7 × 8 × 7.5 × 12 = 5,040');
});

test('prediction choices are keyboard operable radios with 44px targets', async ({ page }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const embed = page.locator('[data-sim-embed]');
  await embed.scrollIntoViewIfNeeded();
  await expect(embed.locator('canvas[data-sim-canvas]')).toBeVisible();

  const first = page.getByRole('radio', { name: 'Once', exact: true });
  const second = page.getByRole('radio', { name: 'Seven times' });
  await first.focus();
  await expect(first).toBeFocused();
  // Native radio group: arrow keys move and select within the group.
  await page.keyboard.press('ArrowDown');
  await expect(second).toBeChecked();

  for (const radio of [first, second]) {
    const box = await radio.locator('..').boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});
