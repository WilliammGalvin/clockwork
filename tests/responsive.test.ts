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

/** All simulator JS/CSS chunks plus the simulator page HTML, concatenated.
 * Styles ship as external files (inlineStylesheets: 'never') so the
 * production CSP allows them — bundle text must include the CSS. */
const simulatorBundleText = (): string => {
  const parts = [readDist('sandbox/index.html')];
  const assetsDir = join(DIST, '_astro');
  for (const name of readdirSync(assetsDir)) {
    if (name.endsWith('.js') || name.endsWith('.css')) parts.push(readFileSync(join(assetsDir, name), 'utf8'));
  }
  return parts.join('\n');
};

/** CSS text of stylesheets linked from a dist HTML page. */
const linkedCssText = (html: string): string => {
  const hrefs = [...html.matchAll(/<link[^>]+href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1]);
  expect(hrefs.length, 'page should link external stylesheets').toBeGreaterThan(0);
  return hrefs.map((h) => readFileSync(join(DIST, h), 'utf8')).join('\n');
};

describe('landing hero (copy doc §1, 2026-12-29 amendment)', () => {
  // Rationale: the mobile-only sub-copy and "Start with Learn" variant
  // are removed. One paragraph and one action row (Start learning /
  // Enter the sandbox) serve every viewport.
  test('carries the unified sub-copy and CTAs from the copy doc', () => {
    const html = readDist('index.html');
    expect(html).toContain('currently focused primarily on watches.');
    expect(html).toContain('Start learning');
    expect(html).toContain('href="/learn/guided/"');
    expect(html).toContain('Enter the sandbox');
    expect(html).toContain('href="/sandbox/"');
    expect(html).not.toContain('Start with Learn');
    expect(html).not.toContain('hero-sub--mobile');
    expect(html).not.toContain('hero-ctas--mobile');
  });

  test('landing CSS keeps the 900px breakpoint for the hero treatment', () => {
    const html = readDist('index.html');
    const css = linkedCssText(html);
    // Astro's CSS minifier may rewrite max-width to range syntax.
    expect(css).toMatch(/(max-width:\s*899px|width<=899px)/);
  });
});

describe('header nav at very narrow widths', () => {
  test('ships a slimmer nav rule below 560px so four items fit at 320px', () => {
    const html = readDist('index.html');
    const css = linkedCssText(html);
    expect(css).toMatch(/(max-width:\s*560px|width<=560px)/);
  });
});

describe('simulator narrow-viewport behaviour', () => {
  test('ships breakpoint CSS for tray strip, inspector sheet and compact transport', () => {
    const bundle = simulatorBundleText();
    expect(bundle).toMatch(/(max-width:\s*899px|width<=899px)/);
    // Tray becomes a bottom strip, inspector a collapsed bottom sheet,
    // transport compacts — all inside the narrow media query block.
    // Several files ship a 899px block (layout, landing, simulator,
    // embeds); the simulator shell's block is the one carrying its
    // classes. Segment by media-query starts so unrelated chunks
    // concatenated into the bundle cannot steal the match.
    const mediaStarts = [...bundle.matchAll(/@media \((max-width:\s*899px|width<=899px)\)/g)].map(
      (m) => m.index,
    );
    const narrowBlock =
      mediaStarts
        .map((start, i) => bundle.slice(start, mediaStarts[i + 1] ?? start + 20000))
        .find((block) => block.includes('.sim-tray') && block.includes('.sim-inspector')) ?? '';
    expect(narrowBlock.length).toBeGreaterThan(0);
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
