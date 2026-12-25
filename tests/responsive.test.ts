import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');

const readDist = (rel: string): string => {
  const path = join(DIST, rel);
  expect(existsSync(path), `${rel} should exist in dist/`).toBe(true);
  return readFileSync(path, 'utf8');
};

/** All simulator JS chunks plus the simulator page HTML, concatenated. */
const simulatorBundleText = (): string => {
  const parts = [readDist('simulator/index.html')];
  const assetsDir = join(DIST, '_astro');
  for (const name of readdirSync(assetsDir)) {
    if (name.endsWith('.js')) parts.push(readFileSync(join(assetsDir, name), 'utf8'));
  }
  return parts.join('\n');
};

describe('landing mobile variant (<900px, copy doc §1)', () => {
  test('carries the mobile sub-copy and CTA from the copy doc', () => {
    const html = readDist('index.html');
    expect(html).toContain('Best on desktop — Learn works anywhere.');
    expect(html).toContain('Start with Learn');
    expect(html).toContain('href="/learn/"');
  });

  test('landing CSS switches copy below the 900px breakpoint', () => {
    const html = readDist('index.html');
    // Astro's CSS minifier may rewrite max-width to range syntax.
    expect(html).toMatch(/(max-width:\s*899px|width<=899px)/);
    expect(html).toContain('hero-sub--mobile');
    expect(html).toContain('hero-ctas--mobile');
  });
});

describe('simulator narrow-viewport behaviour', () => {
  test('ships breakpoint CSS for tray strip, inspector sheet and compact transport', () => {
    const bundle = simulatorBundleText();
    expect(bundle).toMatch(/max-width:\s*899px/);
    // Tray becomes a bottom strip, inspector a collapsed bottom sheet,
    // transport compacts — all inside the narrow media query block.
    const narrowStart = bundle.indexOf('@media (max-width: 899px)');
    expect(narrowStart).toBeGreaterThanOrEqual(0);
    const narrowBlock = bundle.slice(narrowStart, narrowStart + 4000);
    expect(narrowBlock).toContain('.sim-tray');
    expect(narrowBlock).toContain('.sim-inspector');
    expect(narrowBlock).toContain('.sim-transport');
  });
});

describe('debug readout is stripped from the production build', () => {
  test('no debug readout markers in dist simulator output', () => {
    const bundle = simulatorBundleText();
    expect(bundle).not.toContain('data-sim-debug-readout');
    expect(bundle).not.toContain('sim-debug-readout');
    expect(bundle).not.toContain('Frame p95');
  });
});
