/**
 * Perf smoke budgets that CI can actually run (plan Task 6).
 *
 * These are geometry/draw-call count budgets only: CI runners are not
 * representative GPU hardware, so the frame-time p95 < 16.7 ms gate stays
 * manual on reference hardware per the design spec (see
 * `docs/qa/launch-checklist.md` item (b)). No assertion here depends on a GPU.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { beforeEach, describe, expect, test } from 'vitest';
import { PART_DEFS, PART_BY_SLUG } from '../../data/parts';
import type { ElementDef } from '../../data/types';
import {
  acquireGeometryCache,
  buildGearGeometry,
  disposeGeometryCache,
  gearGeometryKey,
  geometryCacheStats,
} from '../geometry';
import {
  MAX_DRAW_CALLS_PER_PART,
  STATIC_DRAW_CALLS_PER_FRAME,
  gearRenderOptions,
  partDrawCallEstimate,
  rendererStats,
} from '../renderer';

const ROOT = join(import.meta.dirname, '..', '..', '..');

type GearKind = 'greatWheel' | 'wheel' | 'pinion';

function elementsOf(slug: string): { el: ElementDef; kind: GearKind }[] {
  const def = PART_BY_SLUG.get(slug);
  if (!def) return [];
  const out: { el: ElementDef; kind: GearKind }[] = [];
  if (def.greatWheel) out.push({ el: def.greatWheel, kind: 'greatWheel' });
  if (def.wheel) out.push({ el: def.wheel, kind: 'wheel' });
  if (def.pinion) out.push({ el: def.pinion, kind: 'pinion' });
  return out;
}

/** Build every gear variant the registry uses, exactly as the renderer does. */
function buildAllRegistryGears(): string[] {
  const keys: string[] = [];
  for (const def of PART_DEFS) {
    for (const { el, kind } of elementsOf(def.slug)) {
      const opts = gearRenderOptions(def.slug, kind, el);
      buildGearGeometry(el, opts);
      keys.push(gearGeometryKey(el, opts));
    }
  }
  return keys;
}

beforeEach(() => {
  disposeGeometryCache();
});

describe('geometry cache budget', () => {
  test('distinct cached geometries = distinct (type,teeth,module) variants used', () => {
    const usedKeys = buildAllRegistryGears();
    const variantsUsed = new Set(usedKeys);
    const stats = rendererStats();

    // 9 registry elements, but the two 10-leaf pinions (third-wheel and
    // escape-wheel) share teeth/module/pitch/profile, so 8 distinct variants.
    expect(usedKeys).toHaveLength(9);
    expect(variantsUsed.size).toBe(8);
    expect(stats.distinctGearGeometries).toBe(variantsUsed.size);
    expect(stats.distinctGearGeometries).toBeLessThanOrEqual(usedKeys.length);
    expect(new Set(stats.gearGeometryCacheKeys).size).toBe(stats.gearGeometryCacheKeys.length);
    expect(geometryCacheStats().distinct).toBe(stats.distinctGearGeometries);
  });

  test('duplicate instances do not grow the cache (64-part cap worth of rebuilds)', () => {
    buildAllRegistryGears();
    const before = rendererStats().distinctGearGeometries;
    // Rebuild every variant many times over, as duplicate placed parts would.
    for (let round = 0; round < 8; round++) buildAllRegistryGears();
    expect(rendererStats().distinctGearGeometries).toBe(before);
    expect(before).toBe(8);
  });

  test('every (type,teeth,module) variant maps to at most one cached geometry', () => {
    const usedKeys = buildAllRegistryGears();
    const stats = geometryCacheStats();
    expect(stats.keys).toEqual(expect.arrayContaining([...new Set(usedKeys)]));
    expect(stats.distinct).toBeLessThanOrEqual(new Set(usedKeys).size);
  });
});

describe('draw-call estimate budget', () => {
  test('per-part estimate is pinned per slug and within the stated cap', () => {
    // Pinned counts mirror buildPart() in renderer.ts: one mesh per gear
    // element (+1 barrel drum), fork mesh + 2 ruby stones, balance + jewel,
    // hairspring line, bridge + 2x(jewel+screw), mainplate disc + jewel,
    // dial disc, 2 hands.
    const expected: Record<string, number> = {
      'mainspring-barrel': 2,
      'centre-wheel': 2,
      'third-wheel': 2,
      'fourth-wheel': 2,
      'escape-wheel': 2,
      'pallet-fork': 3,
      'balance-wheel': 2,
      hairspring: 1,
      'bridges-and-cocks': 5,
      'mainplate-and-jewels': 2,
      dial: 1,
      hands: 2,
    };
    for (const def of PART_DEFS) {
      expect(partDrawCallEstimate(def.slug), def.slug).toBe(expected[def.slug]);
      expect(partDrawCallEstimate(def.slug), def.slug).toBeLessThanOrEqual(MAX_DRAW_CALLS_PER_PART);
    }
    expect(MAX_DRAW_CALLS_PER_PART).toBe(5);
  });

  test('rendererStats reports the same per-part estimates and cap', () => {
    const stats = rendererStats();
    expect(stats.maxDrawCallsPerPart).toBe(MAX_DRAW_CALLS_PER_PART);
    for (const def of PART_DEFS) {
      expect(stats.drawCallsPerPart[def.slug]).toBe(partDrawCallEstimate(def.slug));
    }
    // Static per-frame draws: plate disc + placement grid + pixelation quad.
    expect(STATIC_DRAW_CALLS_PER_FRAME).toBe(3);
    expect(stats.staticDrawCallsPerFrame).toBe(STATIC_DRAW_CALLS_PER_FRAME);
  });

  test('worst case at the 64-part soft cap stays within the derived frame budget', () => {
    const stats = rendererStats();
    // 64 placed parts (spec soft cap), every one the most expensive part.
    const worstCase = stats.estimatedDrawCallsForParts(
      Array.from({ length: 64 }, () => 'bridges-and-cocks'),
    );
    expect(worstCase).toBe(STATIC_DRAW_CALLS_PER_FRAME + 64 * MAX_DRAW_CALLS_PER_PART);
    expect(worstCase).toBe(323);
    // Example train (7 parts), pinned via the estimator.
    const example = stats.estimatedDrawCallsForParts([
      'mainspring-barrel',
      'centre-wheel',
      'third-wheel',
      'fourth-wheel',
      'escape-wheel',
      'pallet-fork',
      'balance-wheel',
    ]);
    expect(example).toBe(STATIC_DRAW_CALLS_PER_FRAME + 2 + 2 + 2 + 2 + 2 + 3 + 2);
  });
});

describe('no shadow maps (spec B12)', () => {
  test('renderer disables shadow maps and nothing in src/render enables them', () => {
    const renderDir = join(ROOT, 'src/render');
    const files = readdirSync(renderDir).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(0);
    const enablePatterns = [
      /\.shadowMap\.enabled\s*=\s*true/,
      /\.shadowMap\.type\s*=/,
      /\.castShadow\s*=\s*true/,
      /\.receiveShadow\s*=\s*true/,
      /\bcastShadow\s*:\s*true/,
      /\breceiveShadow\s*:\s*true/,
    ];
    const offenders: string[] = [];
    let rendererSource = '';
    for (const file of files) {
      const text = readFileSync(join(renderDir, file), 'utf8');
      if (file === 'renderer.ts') rendererSource = text;
      for (const pattern of enablePatterns) {
        if (pattern.test(text)) offenders.push(`${file}: ${pattern.source}`);
      }
    }
    expect(offenders).toEqual([]);
    expect(rendererSource).toContain('shadowMap.enabled = false');
  });
});

describe('overlay is a single 2D layer', () => {
  test('exactly one overlay canvas is created and appended in the simulator stage', () => {
    const appSource = readFileSync(join(ROOT, 'src/ui/simulator-app.ts'), 'utf8');
    const count = (needle: string) => appSource.split(needle).length - 1;
    expect(count("setAttribute('data-sim-overlay', '')")).toBe(1);
    expect(count("querySelector('canvas[data-sim-overlay]')")).toBe(1);
    expect(count('stage.appendChild(overlay)')).toBe(1);
    // The pixelated WebGL canvas is created separately, exactly once too.
    expect(count("setAttribute('data-sim-canvas', '')")).toBe(1);
    expect(count('stage.appendChild(canvas)')).toBe(1);
  });

  test('render layer never creates DOM canvases (overlay lives in the UI stage)', () => {
    const renderDir = join(ROOT, 'src/render');
    const offenders: string[] = [];
    for (const file of readdirSync(renderDir).filter((f) => f.endsWith('.ts'))) {
      const text = readFileSync(join(renderDir, file), 'utf8');
      if (/createElement\(['"]canvas['"]\)/.test(text)) offenders.push(file);
    }
    expect(offenders).toEqual([]);
  });
});

describe('simulator chunk byte budget (Phase 1)', () => {
  // Baseline measured on the pre-refactor base (1bd9147): the single
  // simulator-app chunk is 647 KB raw / ~171 KB gzip. The budgets below
  // leave headroom only for module-boundary plumbing, so a future
  // feature must argue its bytes here rather than drift.
  test('built simulator chunk stays within raw and gzip budgets', () => {
    const astroDir = join(ROOT, 'dist', '_astro');
    const chunks = readdirSync(astroDir).filter(
      (f) => f.startsWith('simulator-app') && f.endsWith('.js'),
    );
    expect(chunks.length).toBeGreaterThan(0);
    let raw = 0;
    let gz = 0;
    for (const chunk of chunks) {
      const buf = readFileSync(join(astroDir, chunk));
      raw += buf.length;
      gz += gzipSync(buf).length;
    }
    expect(raw).toBeLessThanOrEqual(720 * 1024);
    expect(gz).toBeLessThanOrEqual(200 * 1024);
  });
});

describe('embed lazy loading (Phase 4)', () => {
  test('SimEmbed dynamically imports the simulator chunk, never statically', () => {
    const source = readFileSync(join(ROOT, 'src/components/SimEmbed.astro'), 'utf8');
    expect(source).toContain("import('../ui/simulator-app')");
    expect(source).not.toMatch(/from\s+['"][^'"]*simulator-app['"]/);
    expect(source).not.toMatch(/^\s*import\s+['"][^'"]*simulator-app['"]/m);
  });
});

describe('geometry cache refcount (multiple mounts)', () => {
  test('releasing one holder keeps cached geometry; releasing the last disposes', () => {
    disposeGeometryCache();
    const el = PART_BY_SLUG.get('centre-wheel')?.wheel;
    expect(el).toBeDefined();
    buildGearGeometry(el as ElementDef);
    expect(geometryCacheStats().distinct).toBeGreaterThan(0);
    const releaseA = acquireGeometryCache();
    const releaseB = acquireGeometryCache();
    const before = geometryCacheStats().distinct;
    releaseA();
    expect(geometryCacheStats().distinct).toBe(before);
    releaseA(); // idempotent
    expect(geometryCacheStats().distinct).toBe(before);
    releaseB();
    expect(geometryCacheStats().distinct).toBe(0);
  });
});
