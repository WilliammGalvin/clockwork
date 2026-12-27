import { describe, expect, test } from 'vitest';
import { PART_DEFS } from '../../data/parts';
import {
  PART_ASSET_BY_ID,
  PART_ASSETS,
  assetBoundingRadius,
  buildPartAsset,
} from '../part-assets';

describe('demo part assets (docs/qa/demo-audit/part-design-plan.md)', () => {
  test('every canonical simulator part has a reusable asset', () => {
    for (const def of PART_DEFS) {
      expect(PART_ASSET_BY_ID.has(def.slug), def.slug).toBe(true);
    }
  });

  test('every part shown in the demos has an asset', () => {
    for (const id of [
      'coaxial-escape-wheel',
      'coaxial-pallet-fork',
      'ratchet-wheel',
      'rotor',
      'dial-chronograph',
      'hands-chronograph',
      'case-royal-oak',
      'case-speedmaster',
      'bezel-octagonal',
      'bezel-tachymeter',
      'chronograph-wheel',
      'clutch-wheel',
      'heart-cam',
      'hammer',
      'screw',
      'jewel-chaton',
      'crown',
      'pusher',
      'bracelet',
    ]) {
      expect(PART_ASSET_BY_ID.has(id), id).toBe(true);
    }
  });

  test('all assets build finite, bounded, non-empty components (<=5 draws)', () => {
    expect(PART_ASSETS.length).toBeGreaterThanOrEqual(28);
    for (const def of PART_ASSETS) {
      const components = buildPartAsset(def.id);
      expect(components.length, def.id).toBeGreaterThan(0);
      expect(components.length, def.id).toBeLessThanOrEqual(5);
      const radius = assetBoundingRadius(components);
      expect(Number.isFinite(radius), def.id).toBe(true);
      expect(radius, def.id).toBeGreaterThan(0.3);
      for (const c of components) {
        const pos = c.geometry.attributes.position;
        expect(pos.count, def.id).toBeGreaterThan(0);
        for (let i = 0; i < pos.count; i++) {
          expect(Number.isFinite(pos.getX(i)), def.id).toBe(true);
          expect(Number.isFinite(pos.getY(i)), def.id).toBe(true);
          expect(Number.isFinite(pos.getZ(i)), def.id).toBe(true);
        }
      }
    }
    // Builds 28+ procedural assets (extrusions); generation time, not
    // an assertion under test, so allow more than the 5s default.
  }, 30_000);

  test('unknown asset id throws', () => {
    expect(() => buildPartAsset('no-such-part')).toThrow(/unknown part asset/);
  });
});
