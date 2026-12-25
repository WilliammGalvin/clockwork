import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../../data/parts';
import type { ElementDef, PartDef } from '../../data/types';
import { amplitudeAt } from '../escapement';
import {
  BALANCE_DISTANCE_MM,
  PALLET_DISTANCE_MM,
  applyEdit,
  chainState,
  couplingState,
  createSession,
  spinDownFactor,
  type Edit,
  type Session,
} from '../session';
import { solveTrain } from '../solver';
import type { Instance } from '../types';

const at = (slug: string): { x: number; y: number } => {
  const p = EXAMPLE_TRAIN.find((e) => e.slug === slug);
  if (!p) throw new Error(`missing EXAMPLE_TRAIN placement: ${slug}`);
  return p;
};

const escapementSpots = (escapePos = at('escape-wheel')): {
  fork: { x: number; y: number };
  balance: { x: number; y: number };
} => {
  const fork = { x: escapePos.x + PALLET_DISTANCE_MM, y: escapePos.y };
  return { fork, balance: { x: fork.x + BALANCE_DISTANCE_MM, y: fork.y } };
};

function placeAll(
  session: Session,
  edits: Edit[],
): { session: Session; events: ReturnType<typeof applyEdit>['events'] } {
  let current = session;
  let events: ReturnType<typeof applyEdit>['events'] = [];
  for (const edit of edits) {
    const result = applyEdit(current, edit);
    current = result.session;
    events = result.events;
  }
  return { session: current, events };
}

const manual = (id: string, slug: string, x: number, y: number): Instance => ({
  id,
  slug,
  x,
  y,
  shaftAngle: 0,
});

describe('partial-chain matrix B1-B10', () => {
  test('B1_noBarrelGatedCoupledBalanceDecaysWithoutAdvance', () => {
    // No barrel: escape+fourth meshed, fork gated, balance coupled.
    const { fork, balance } = escapementSpots();
    const instances = [
      manual('fourth-wheel-1', 'fourth-wheel', at('fourth-wheel').x, at('fourth-wheel').y),
      manual('escape-wheel-1', 'escape-wheel', at('escape-wheel').x, at('escape-wheel').y),
      manual('pallet-fork-1', 'pallet-fork', fork.x, fork.y),
      manual('balance-wheel-1', 'balance-wheel', balance.x, balance.y),
    ];
    const chain = chainState(instances);
    expect(chain.gated).toBe(true);
    expect(chain.coupled).toBe(true);
    expect(chain.powered).toBe(false);
    // Locked at the pallets: nothing is eligible to beat without power behind it.
    expect(chain.eligible).toBe(false);
    // Coupled but not running: the flicked balance decays, half-life 20 s.
    expect(amplitudeAt({ coupled: chain.coupled, running: chain.eligible }, 290, 20)).toBeCloseTo(145, 9);
    expect(amplitudeAt({ coupled: chain.coupled, running: chain.eligible }, 290, 40)).toBeCloseTo(72.5, 9);
  });

  test('B2_noBarrelForkDisengagedStillBalanceDecays', () => {
    const instances = [
      manual('escape-wheel-1', 'escape-wheel', at('escape-wheel').x, at('escape-wheel').y),
      manual('pallet-fork-1', 'pallet-fork', at('escape-wheel').x + 30, at('escape-wheel').y),
      manual('balance-wheel-1', 'balance-wheel', 80, 80),
    ];
    const coupling = couplingState(instances);
    expect(coupling.palletOk).toBe(false);
    expect(coupling.balanceOk).toBe(false);
    expect(coupling.coupled).toBe(false);
    expect(chainState(instances).eligible).toBe(false);
    expect(solveTrain(instances, 'escape-wheel-1').shafts.get('escape-wheel-1')?.state).toBe('still');
    expect(amplitudeAt({ coupled: false, running: false }, 200, 20)).toBeCloseTo(100, 9);
  });

  test('B3_barrelNoEscapePoweredUngated', () => {
    const { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: at('mainspring-barrel').x, y: at('mainspring-barrel').y },
      { kind: 'place', slug: 'centre-wheel', x: at('centre-wheel').x, y: at('centre-wheel').y },
      { kind: 'place', slug: 'balance-wheel', x: 60, y: 60 },
    ]);
    const solved = solveTrain(session.instances);
    expect(solved.shafts.get('mainspring-barrel-1')?.state).toBe('ungated');
    expect(solved.shafts.get('centre-wheel-1')?.state).toBe('ungated');
    expect(solved.shafts.get('centre-wheel-1')?.periodS).toBeUndefined();
    expect(couplingState(session.instances).coupled).toBe(false);
    expect(chainState(session.instances).powered).toBe(false);
    expect(chainState(session.instances).eligible).toBe(false);
    // Balance beats free and decays (ungated train supplies no impulse).
    expect(amplitudeAt({ coupled: false, running: false }, 290, 20)).toBeCloseTo(145, 9);
  });

  test('B4_barrelEscapeNoForkSpinsDownInSeconds', () => {
    // Geared five only: EXAMPLE_TRAIN now also carries the coupled fork
    // and balance, which this no-fork scenario must exclude.
    const gearedTrain = EXAMPLE_TRAIN.filter((p) => PART_BY_SLUG.get(p.slug)?.geared);
    const { session } = placeAll(
      createSession(),
      gearedTrain.map((p) => ({ kind: 'place', slug: p.slug, x: p.x, y: p.y }) as Edit),
    );
    const chain = chainState(session.instances);
    expect(chain.powered).toBe(true);
    expect(chain.gated).toBe(false);
    expect(chain.coupled).toBe(false);
    expect(chain.eligible).toBe(false);
    const solved = solveTrain(session.instances);
    for (const slug of ['mainspring-barrel', 'centre-wheel', 'third-wheel', 'fourth-wheel', 'escape-wheel']) {
      expect(solved.shafts.get(`${slug}-1`)?.state, slug).toBe('ungated');
    }
    // Spin-down in sim-seconds: full speed at release, stalled within ~2-3 s.
    expect(spinDownFactor(0)).toBe(1);
    expect(spinDownFactor(2.5)).toBeLessThan(0.1);
    expect(spinDownFactor(3)).toBeLessThan(0.05);
    expect(spinDownFactor(1)).toBeGreaterThan(spinDownFactor(2));
  });

  test('B5_escapeForkEngagedBalanceAbsentLockedAtPallets', () => {
    const { fork } = escapementSpots();
    // Geared five plus an engaged fork, balance absent (EXAMPLE_TRAIN
    // itself now also places a balance, which this scenario excludes).
    const gearedTrain = EXAMPLE_TRAIN.filter((p) => PART_BY_SLUG.get(p.slug)?.geared);
    const { session } = placeAll(createSession(), [
      ...gearedTrain.map((p) => ({ kind: 'place', slug: p.slug, x: p.x, y: p.y }) as Edit),
      { kind: 'place', slug: 'pallet-fork', x: fork.x, y: fork.y },
    ]);
    const coupling = couplingState(session.instances);
    expect(coupling.palletOk).toBe(true);
    expect(coupling.balanceOk).toBe(false);
    expect(coupling.coupled).toBe(false);
    const chain = chainState(session.instances);
    expect(chain.gated).toBe(true);
    expect(chain.eligible).toBe(false);
    // Locked at the pallets, not free-running: no seeded period reaches the train.
    const solved = solveTrain(session.instances);
    expect(solved.shafts.get('escape-wheel-1')?.state).not.toBe('running');
    expect(solved.shafts.get('escape-wheel-1')?.periodS).toBeUndefined();
  });

  test('B6_forkBalanceCoupledTrainLockedBalanceFreeDecaysNoTick', () => {
    // Escape island (pinion unmeshed) with fork+balance coupled: train cannot advance.
    const escPos = { x: 0, y: 0 };
    const { fork, balance } = escapementSpots(escPos);
    const placed = placeAll(createSession(), [
      { kind: 'place', slug: 'escape-wheel', x: escPos.x, y: escPos.y },
      { kind: 'place', slug: 'pallet-fork', x: fork.x, y: fork.y },
    ]);
    const completed = applyEdit(placed.session, {
      kind: 'place',
      slug: 'balance-wheel',
      x: balance.x,
      y: balance.y,
    });
    expect(completed.events.some((e) => e.kind === 'firstBeatEligible')).toBe(false);
    expect(completed.events.some((e) => (e.kind as string) === 'tick')).toBe(false);

    const chain = chainState(completed.session.instances);
    expect(chain.coupled).toBe(true);
    expect(chain.powered).toBe(false);
    expect(chain.eligible).toBe(false);
    // Fork stays banked; balance swings its free arc and decays.
    expect(amplitudeAt({ coupled: true, running: false }, 290, 20)).toBeCloseTo(145, 9);
  });

  test('B7_wrongRatioSpareStillRuns', () => {
    // Solver-level spare (96T fourth wheel) inside a complete coupled chain:
    // it runs with wrong implied periods, which is a pass.
    const el = (teeth: number, planeY: number): ElementDef => ({
      teeth,
      moduleMm: 0.25,
      pitchRadiusMm: (0.25 * teeth) / 2,
      planeY,
    });
    const spare: PartDef = {
      slug: 'fourth-wheel-spare',
      geared: true,
      pinion: el(8, 2),
      wheel: el(96, 3),
      homeLayer: 'gear-train',
      trayGroup: 'Going train',
      trayLabel: '96-tooth spare wheel',
    };
    const defs = new Map(PART_BY_SLUG);
    defs.set(spare.slug, spare);
    // Rebuild chain coordinates from pitch radii (same bearings as parts.ts).
    const chain: { slug: string; bearingDeg: number }[] = [
      { slug: 'centre-wheel', bearingDeg: 20 },
      { slug: 'third-wheel', bearingDeg: 100 },
      { slug: 'fourth-wheel-spare', bearingDeg: 10 },
      { slug: 'escape-wheel', bearingDeg: 110 },
    ];
    const radius = (slug: string, kind: 'wheel' | 'pinion' | 'greatWheel'): number => {
      const d = defs.get(slug)!;
      return (kind === 'greatWheel' ? d.greatWheel : kind === 'wheel' ? d.wheel : d.pinion)!.pitchRadiusMm;
    };
    const driverRadius = (slug: string): number =>
      defs.get(slug)!.greatWheel ? radius(slug, 'greatWheel') : radius(slug, 'wheel');
    const instances: Instance[] = [manual('mainspring-barrel-1', 'mainspring-barrel', 0, 0)];
    let prevSlug = 'mainspring-barrel';
    for (const step of chain) {
      const d = driverRadius(prevSlug) + radius(step.slug, 'pinion');
      const b = (step.bearingDeg * Math.PI) / 180;
      const from = instances[instances.length - 1];
      instances.push(manual(`${step.slug}-1`, step.slug, from.x + d * Math.cos(b), from.y + d * Math.sin(b)));
      prevSlug = step.slug;
    }
    const esc = instances.find((i) => i.slug === 'escape-wheel')!;
    const { fork, balance } = escapementSpots(esc);
    instances.push(manual('pallet-fork-1', 'pallet-fork', fork.x, fork.y));
    instances.push(manual('balance-wheel-1', 'balance-wheel', balance.x, balance.y));

    expect(couplingState(instances).coupled).toBe(true);
    const solved = solveTrain(instances, 'escape-wheel-1', defs);
    expect(solved.conflicts).toEqual([]);
    expect(solved.shafts.get('fourth-wheel-spare-1')?.state).toBe('running');
    expect(solved.shafts.get('fourth-wheel-spare-1')?.periodS).toBe(48);
    expect(solved.shafts.get('centre-wheel-1')?.periodS).toBe(2880);
    expect(chainState(instances, defs).eligible).toBe(true);
  });

  test('B8_escapeIslandCoupledNoAdvancePastRecoil', () => {
    const { fork, balance } = escapementSpots({ x: 0, y: 0 });
    const instances = [
      manual('escape-wheel-1', 'escape-wheel', 0, 0),
      manual('pallet-fork-1', 'pallet-fork', fork.x, fork.y),
      manual('balance-wheel-1', 'balance-wheel', balance.x, balance.y),
    ];
    const chain = chainState(instances);
    expect(chain.coupled).toBe(true);
    expect(chain.powered).toBe(false);
    expect(chain.eligible).toBe(false);
    // A lone escape shaft has no mesh to advance through: still, not running.
    expect(solveTrain(instances, 'escape-wheel-1').shafts.get('escape-wheel-1')?.state).toBe('still');
    expect(amplitudeAt({ coupled: true, running: false }, 315, 20)).toBeCloseTo(157.5, 9);
  });

  test('B9_barrelAloneStillNoCreep', () => {
    const { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: 0, y: 0 },
    ]);
    const solved = solveTrain(session.instances);
    expect(solved.shafts.get('mainspring-barrel-1')?.state).toBe('still');
    expect(solved.shafts.get('mainspring-barrel-1')?.periodS).toBeUndefined();
    expect(solved.firstMissingLink).toBe('centre-wheel');
    expect(chainState(session.instances).eligible).toBe(false);
  });

  test('B10_multipleIslandsIndependentAndNeitherForkCouples', () => {
    // Two islands solve independently (barrel-centre ungated; fourth-escape seeded).
    const bySlugPos = new Map(EXAMPLE_TRAIN.map((p) => [p.slug, p]));
    const islands = [
      manual('mainspring-barrel-1', 'mainspring-barrel', bySlugPos.get('mainspring-barrel')!.x, bySlugPos.get('mainspring-barrel')!.y),
      manual('centre-wheel-1', 'centre-wheel', bySlugPos.get('centre-wheel')!.x, bySlugPos.get('centre-wheel')!.y),
      manual('fourth-wheel-1', 'fourth-wheel', bySlugPos.get('fourth-wheel')!.x, bySlugPos.get('fourth-wheel')!.y),
      manual('escape-wheel-1', 'escape-wheel', bySlugPos.get('escape-wheel')!.x, bySlugPos.get('escape-wheel')!.y),
    ];
    const solved = solveTrain(islands, 'escape-wheel-1');
    expect(solved.shafts.get('escape-wheel-1')?.state).toBe('running');
    expect(solved.shafts.get('mainspring-barrel-1')?.state).toBe('ungated');

    // Two forks within both tolerances of one balance: it couples to neither.
    const { fork, balance } = escapementSpots({ x: 0, y: 0 });
    const ambiguous = [
      manual('escape-wheel-1', 'escape-wheel', 0, 0),
      manual('pallet-fork-1', 'pallet-fork', fork.x, fork.y),
      manual('pallet-fork-2', 'pallet-fork', fork.x + 0.01, fork.y),
      manual('balance-wheel-1', 'balance-wheel', balance.x + 0.01, balance.y),
    ];
    const coupling = couplingState(ambiguous);
    expect(coupling.coupled).toBe(false);
    expect(coupling.ambiguousForkIds).toEqual(
      expect.arrayContaining(['pallet-fork-1', 'pallet-fork-2']),
    );

    // Removing one fork restores coupling to the remaining fork.
    const oneRemoved = ambiguous.filter((i) => i.id !== 'pallet-fork-2');
    expect(couplingState(oneRemoved).coupled).toBe(true);
    expect(couplingState(oneRemoved).forkId).toBe('pallet-fork-1');
  });
});
