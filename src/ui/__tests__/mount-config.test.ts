import { describe, expect, test, vi } from 'vitest';
import {
  disposeAudio,
  playMeshClick,
  resetAudioForTests,
  setAudioContextFactoryForTests,
  unlockAudio,
  type AudioContextLike,
} from '../audio';
import { resolveMountConfig } from '../simulator-app';
import { EXAMPLE_TRAIN, isolatedDemoPlacements, PART_BY_SLUG } from '../../data/parts';

describe('resolveMountConfig sandbox defaults (Phase 1: zero behaviour change)', () => {
  test('no opts resolves to the full sandbox shell', () => {
    const cfg = resolveMountConfig();
    expect(cfg.mode).toBe('sandbox');
    expect(cfg.transport).toBe('full');
    expect(cfg.sound).toBe(true);
    expect(cfg.autoplay).toBe(false);
    expect(cfg.editable).toBe(true);
    expect(cfg.scopeKeys).toBe(false);
    expect(cfg.chrome).toEqual({
      tray: true,
      layers: true,
      inspector: true,
      help: true,
      captions: true,
    });
  });

  test('sandbox search is preserved for boot parsing', () => {
    expect(resolveMountConfig({ search: '?train=example' }).search).toBe('?train=example');
    expect(resolveMountConfig({}).search).toBeUndefined();
  });
});

describe('resolveMountConfig isolated defaults', () => {
  test('isolated mode hides editing chrome, minimises transport, scopes keys, mutes', () => {
    const cfg = resolveMountConfig({ mode: 'isolated', part: 'centre-wheel' });
    expect(cfg.mode).toBe('isolated');
    expect(cfg.transport).toBe('minimal');
    expect(cfg.sound).toBe(false);
    expect(cfg.editable).toBe(false);
    expect(cfg.scopeKeys).toBe(true);
    expect(cfg.chrome).toEqual({
      tray: false,
      layers: false,
      inspector: false,
      help: false,
      captions: false,
    });
    expect(cfg.part).toBe('centre-wheel');
    // Isolated mounts must never read the host page URL.
    expect(cfg.search).toBeUndefined();
  });

  test('explicit opts override isolated defaults field by field', () => {
    const cfg = resolveMountConfig({
      mode: 'isolated',
      part: 'escape-wheel',
      train: 'example',
      speed: 'slow',
      autoplay: true,
      sound: true,
      transport: 'none',
      chrome: { captions: true },
    });
    expect(cfg.part).toBe('escape-wheel');
    expect(cfg.train).toBe('example');
    expect(cfg.speed).toBe('slow');
    expect(cfg.autoplay).toBe(true);
    expect(cfg.sound).toBe(true);
    expect(cfg.transport).toBe('none');
    expect(cfg.chrome.captions).toBe(true);
    expect(cfg.chrome.tray).toBe(false);
  });

  test('invalid isolated part slug and speed are dropped, never thrown', () => {
    const cfg = resolveMountConfig({
      mode: 'isolated',
      part: 'not-a-part', // runtime validation is the point of this test
      // @ts-expect-error runtime validation is the point of this test
      speed: 'ludicrous',
    });
    expect(cfg.part).toBeUndefined();
    expect(cfg.speed).toBeUndefined();
  });
});

describe('isolated placements', () => {
  test('every Learn slug resolves to placements containing its part', () => {
    const learnSlugs = [
      'mainspring-barrel', 'centre-wheel', 'third-wheel', 'fourth-wheel',
      'going-train', 'escape-wheel', 'pallet-fork', 'balance-wheel',
      'hairspring', 'bridges-and-cocks', 'mainplate-and-jewels', 'dial', 'hands',
    ];
    for (const slug of learnSlugs) {
      const placements = isolatedDemoPlacements(slug);
      expect(placements.length).toBeGreaterThanOrEqual(EXAMPLE_TRAIN.length);
      if (PART_BY_SLUG.has(slug)) {
        expect(placements.some((p) => p.slug === slug), slug).toBe(true);
      }
      for (const p of placements) {
        expect(PART_BY_SLUG.has(p.slug), p.slug).toBe(true);
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
      }
    }
  });

  test('dress parts sit at their canonical arbors', () => {
    const centre = EXAMPLE_TRAIN.find((p) => p.slug === 'centre-wheel')!;
    const balance = EXAMPLE_TRAIN.find((p) => p.slug === 'balance-wheel')!;
    const dial = isolatedDemoPlacements('dial').find((p) => p.slug === 'dial')!;
    expect(dial).toMatchObject({ x: centre.x, y: centre.y });
    const hands = isolatedDemoPlacements('hands').find((p) => p.slug === 'hands')!;
    expect(hands).toMatchObject({ x: centre.x, y: centre.y });
    const bridges = isolatedDemoPlacements('bridges-and-cocks').find(
      (p) => p.slug === 'bridges-and-cocks',
    )!;
    expect(bridges).toMatchObject({ x: balance.x, y: balance.y });
  });

  test('resolveMountConfig keeps only valid isolated placements', () => {
    const cfg = resolveMountConfig({
      mode: 'isolated',
      placements: [
        { slug: 'centre-wheel', x: 1, y: 2 },
        { slug: 'bogus-part', x: 0, y: 0 },
        { slug: 'dial', x: Number.NaN, y: 0 },
      ],
    });
    expect(cfg.placements).toEqual([{ slug: 'centre-wheel', x: 1, y: 2 }]);
    // Sandbox ignores placements entirely.
    expect(
      resolveMountConfig({ placements: [{ slug: 'dial', x: 0, y: 0 }] }).placements,
    ).toBeUndefined();
  });
});

describe('disposeAudio', () => {
  test('closes the shared context and blocks new sound until the next gesture', () => {
    let created = 0;
    const close = vi.fn();
    const param = () => ({
      value: 0,
      setValueAtTime: () => undefined,
      exponentialRampToValueAtTime: () => undefined,
    });
    const factory = (): AudioContextLike => {
      created += 1;
      return {
        currentTime: 0,
        destination: {},
        resume: () => undefined,
        close,
        createOscillator: () => ({
          type: '',
          frequency: param(),
          connect: () => undefined,
          start: () => undefined,
          stop: () => undefined,
        }),
        createGain: () => ({ gain: param(), connect: () => undefined }),
      };
    };
    resetAudioForTests();
    setAudioContextFactoryForTests(factory);
    playMeshClick(); // no gesture yet: silent, no context
    expect(created).toBe(0);
    unlockAudio();
    playMeshClick();
    expect(created).toBe(1);
    disposeAudio();
    expect(close).toHaveBeenCalledTimes(1);
    playMeshClick(); // gesture flag cleared: still silent
    expect(created).toBe(1);
    unlockAudio();
    playMeshClick();
    expect(created).toBe(2);
    resetAudioForTests();
  });
});
