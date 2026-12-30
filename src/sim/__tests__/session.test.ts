import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN } from '../../data/parts';
import { phaseAt } from '../escapement';
import {
  BALANCE_DISTANCE_MM,
  PALLET_DISTANCE_MM,
  applyEdit,
  chainState,
  couplingState,
  createSession,
  displayName,
  undo,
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

/** Fork one pallet distance from the escape wheel; balance one fork distance beyond. */
const escapementSpots = (): { fork: { x: number; y: number }; balance: { x: number; y: number } } => {
  const esc = at('escape-wheel');
  const fork = { x: esc.x + PALLET_DISTANCE_MM, y: esc.y };
  return { fork, balance: { x: fork.x + BALANCE_DISTANCE_MM, y: fork.y } };
};

function placeAll(session: Session, edits: Edit[]): { session: Session; events: ReturnType<typeof applyEdit>['events'] } {
  let current = session;
  let events: ReturnType<typeof applyEdit>['events'] = [];
  for (const edit of edits) {
    const result = applyEdit(current, edit);
    current = result.session;
    events = result.events;
  }
  return { session: current, events };
}

function placeExampleTrain(session: Session): Session {
  return placeAll(
    session,
    EXAMPLE_TRAIN.map((p) => ({ kind: 'place', slug: p.slug, x: p.x, y: p.y }) as Edit),
  ).session;
}

function placeCompleteChain(session: Session): Session {
  // EXAMPLE_TRAIN already places the coupled fork and balance.
  return placeExampleTrain(session);
}

const bySlug = (session: Session, slug: string): Instance => {
  const found = session.instances.find((i) => i.slug === slug);
  if (!found) throw new Error(`missing placed instance: ${slug}`);
  return found;
};

describe('session edits', () => {
  test('counterNeverReused', () => {
    let { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'centre-wheel', x: 0, y: 0 },
    ]);
    const first = bySlug(session, 'centre-wheel');
    expect(first.id).toBe('centre-wheel-1');
    expect(displayName(first)).toBe('Centre wheel 1');

    session = applyEdit(session, { kind: 'remove', id: first.id }).session;
    session = applyEdit(session, { kind: 'place', slug: 'centre-wheel', x: 5, y: 0 }).session;
    const second = bySlug(session, 'centre-wheel');
    expect(second.id).toBe('centre-wheel-2');
    expect(displayName(second)).toBe('Centre wheel 2');

    // Undoing a placement does not make its number available again either.
    session = undo(session);
    expect(session.instances).toHaveLength(0);
    session = applyEdit(session, { kind: 'place', slug: 'centre-wheel', x: 9, y: 0 }).session;
    expect(bySlug(session, 'centre-wheel').id).toBe('centre-wheel-3');
  });

  test('grabLiftsOutOfGraphImmediately', () => {
    let { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: at('mainspring-barrel').x, y: at('mainspring-barrel').y },
      { kind: 'place', slug: 'centre-wheel', x: at('centre-wheel').x, y: at('centre-wheel').y },
    ]);
    const centre = bySlug(session, 'centre-wheel');
    expect(solveTrain(session.instances).shafts.get(centre.id)?.state).toBe('ungated');

    const grabbed = applyEdit(session, { kind: 'grab', id: centre.id });
    expect(grabbed.session.instances.some((i) => i.id === centre.id)).toBe(false);
    expect(grabbed.events).toContainEqual(expect.objectContaining({ kind: 'unmeshed', aId: centre.id }));
    const solved = solveTrain(grabbed.session.instances);
    expect(solved.shafts.has(centre.id)).toBe(false);
    expect(solved.shafts.get('mainspring-barrel-1')?.state).toBe('still');
  });

  test('dropPhasePreservedModuloPitch', () => {
    const angle = 0.37;
    const centre: Instance = { id: 'centre-wheel-1', slug: 'centre-wheel', x: 0, y: 0, shaftAngle: angle };
    let session: Session = {
      ...createSession(),
      instances: [{ id: 'mainspring-barrel-1', slug: 'mainspring-barrel', ...at('mainspring-barrel'), shaftAngle: 0 }],
      counters: { 'mainspring-barrel': 1 },
    };
    session = { ...session, instances: [...session.instances, centre] };
    const grabbed = applyEdit(session, { kind: 'grab', id: centre.id }).session;
    const dropped = applyEdit(grabbed, {
      kind: 'drop',
      id: centre.id,
      x: at('centre-wheel').x,
      y: at('centre-wheel').y,
    }).session;
    const back = bySlug(dropped, 'centre-wheel');
    // Preserved exactly, hence preserved modulo one pitch of either element.
    expect(back.shaftAngle).toBe(angle);
    expect(back.shaftAngle % ((2 * Math.PI) / 80)).toBeCloseTo(angle % ((2 * Math.PI) / 80), 12);
  });

  test('drop follows the part home layer', () => {
    const centre: Instance = { id: 'centre-wheel-1', slug: 'centre-wheel', x: 0, y: 0, shaftAngle: 0 };
    const session: Session = {
      ...createSession(),
      activeLayer: 'bridges',
      instances: [centre],
      counters: { 'centre-wheel': 1 },
    };
    const grabbed = applyEdit(session, { kind: 'grab', id: centre.id }).session;
    const dropped = applyEdit(grabbed, { kind: 'drop', id: centre.id, x: 20, y: 20 }).session;
    expect(dropped.activeLayer).toBe('gear-train');
  });

  test('balanceRemovedMidImpulseSettlesToLock', () => {
    let session = placeCompleteChain(createSession());
    const esc = at('escape-wheel');
    // Mid-impulse: fraction 0.72 of a beat (IMPULSE spans 0.55-0.90).
    const midImpulseS = phaseAt(0).beat === 0 ? (0.72 * 1) / 6 : 0;
    session = { ...session, simTimeS: midImpulseS };
    const before = bySlug(session, 'escape-wheel').shaftAngle;
    const balance = bySlug(session, 'balance-wheel');

    const result = applyEdit(session, { kind: 'remove', id: balance.id });
    const after = bySlug(result.session, 'escape-wheel').shaftAngle;
    const advanceDeg = ((after - before) * 180) / Math.PI;
    expect(advanceDeg).toBeGreaterThan(0);
    expect(advanceDeg).toBeLessThanOrEqual(12 + 1e-9);
    expect(result.events.some((e) => (e.kind as string) === 'tick')).toBe(false);
    expect(result.events).toContainEqual(expect.objectContaining({ kind: 'brokenChain' }));
    expect(esc.x).toBe(at('escape-wheel').x);
  });

  test('undoRestoresGraphNotClock', () => {
    let session = applyEdit(createSession(), {
      kind: 'place',
      slug: 'mainspring-barrel',
      x: 0,
      y: 0,
    }).session;
    session = { ...session, simTimeS: 12.5, amplitudeDeg: 180, phaseOffset: 0.25 };
    session = applyEdit(session, { kind: 'place', slug: 'centre-wheel', x: 20, y: 0 }).session;
    expect(session.instances).toHaveLength(2);

    const undone = undo(session);
    expect(undone.instances.map((i) => i.slug)).toEqual(['mainspring-barrel']);
    expect(undone.simTimeS).toBe(12.5);
    expect(undone.amplitudeDeg).toBe(180);
    expect(undone.phaseOffset).toBe(0.25);
  });

  test('exampleLoadFiresNoMilestones', () => {
    const loaded = applyEdit(createSession(), { kind: 'loadExample' });
    expect(loaded.session.instances).toHaveLength(EXAMPLE_TRAIN.length);
    expect(loaded.events.some((e) => e.kind === 'milestone')).toBe(false);
    expect(loaded.session.milestones.size).toBe(0);
    expect(loaded.session.simTimeS).toBe(0);
    // B1: the loaded example is nevertheless a complete coupled build,
    // eligible to beat as soon as the user presses Play.
    const chain = chainState(loaded.session.instances);
    expect(chain.coupled).toBe(true);
    expect(chain.powered).toBe(true);
    expect(chain.eligible).toBe(true);

    // A user place that meshes does fire milestones.
    const user = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: at('mainspring-barrel').x, y: at('mainspring-barrel').y },
      { kind: 'place', slug: 'centre-wheel', x: at('centre-wheel').x, y: at('centre-wheel').y },
    ]);
    expect(user.events).toContainEqual(expect.objectContaining({ kind: 'milestone', milestone: 'firstMesh' }));
    expect(user.session.milestones.has('firstPlacement')).toBe(true);
    expect(user.session.milestones.has('firstMesh')).toBe(true);
    expect(user.session.milestones.has('firstPoweredPair')).toBe(true);
  });

  test('plateFullRefusesPlacementBeyond64', () => {
    let session = createSession();
    for (let i = 0; i < 64; i++) {
      session = applyEdit(session, { kind: 'place', slug: 'centre-wheel', x: i * 10, y: 0 }).session;
    }
    expect(session.instances).toHaveLength(64);
    const refused = applyEdit(session, { kind: 'place', slug: 'third-wheel', x: 1000, y: 0 });
    expect(refused.events).toContainEqual({ kind: 'plateFull' });
    expect(refused.session.instances).toHaveLength(64);
    expect(refused.session.instances).toBe(session.instances);
  });

  test('coincidenceRefusedOnDropSpringsBack', () => {
    let { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: at('mainspring-barrel').x, y: at('mainspring-barrel').y },
      { kind: 'place', slug: 'centre-wheel', x: at('centre-wheel').x, y: at('centre-wheel').y },
    ]);
    const centre = bySlug(session, 'centre-wheel');
    const original = { x: centre.x, y: centre.y };
    session = applyEdit(session, { kind: 'grab', id: centre.id }).session;
    const dropped = applyEdit(session, {
      kind: 'drop',
      id: centre.id,
      x: at('mainspring-barrel').x,
      y: at('mainspring-barrel').y,
    });
    expect(dropped.events).toContainEqual(
      expect.objectContaining({ kind: 'coincidenceRefused', id: centre.id }),
    );
    const back = bySlug(dropped.session, 'centre-wheel');
    expect(back.x).toBeCloseTo(original.x, 12);
    expect(back.y).toBeCloseTo(original.y, 12);
  });

  test('hands may share a shaft with centre/fourth wheels (coaxial exemption)', () => {
    let session = applyEdit(createSession(), {
      kind: 'place',
      slug: 'centre-wheel',
      x: 10,
      y: 5,
    }).session;
    const hands = applyEdit(session, { kind: 'place', slug: 'hands', x: 10, y: 5 });
    expect(hands.events).toContainEqual(expect.objectContaining({ kind: 'placed', slug: 'hands' }));
    expect(hands.events).not.toContainEqual(expect.objectContaining({ kind: 'coincidenceRefused' }));
    session = hands.session;
    expect(session.instances).toHaveLength(2);

    // Hands on a non-arbor shaft (third wheel) are still refused.
    session = applyEdit(session, { kind: 'place', slug: 'third-wheel', x: 30, y: 5 }).session;
    const refused = applyEdit(session, { kind: 'place', slug: 'hands', x: 30, y: 5 });
    expect(refused.events).toContainEqual(expect.objectContaining({ kind: 'coincidenceRefused' }));
    expect(refused.session.instances).toHaveLength(3);

    // A carrier wheel dropped exactly onto coaxial hands is likewise
    // allowed (isolated pair: no other shaft at that spot).
    const handsOnly = applyEdit(createSession(), {
      kind: 'place',
      slug: 'hands',
      x: 10,
      y: 5,
    }).session;
    const wheelOnHands = applyEdit(handsOnly, {
      kind: 'place',
      slug: 'fourth-wheel',
      x: 10,
      y: 5,
    });
    expect(wheelOnHands.events).not.toContainEqual(
      expect.objectContaining({ kind: 'coincidenceRefused' }),
    );
  });

  test('flickCarriesPhaseOffsetWhenProvided', () => {
    const session = applyEdit(createSession(), {
      kind: 'place',
      slug: 'balance-wheel',
      x: 0,
      y: 0,
    }).session;
    const flicked = applyEdit(session, { kind: 'flick', deg: 250, phaseOffset: 1.25 });
    expect(flicked.session.phaseOffset).toBeCloseTo(1.25, 12);
    // Omitting it preserves the previous phase.
    const again = applyEdit(flicked.session, { kind: 'flick', deg: 200 });
    expect(again.session.phaseOffset).toBeCloseTo(1.25, 12);
  });

  test('flickClampsAmplitudeAndIsNotUndoable', () => {
    const session = applyEdit(createSession(), {
      kind: 'place',
      slug: 'balance-wheel',
      x: 0,
      y: 0,
    }).session;
    const flicked = applyEdit(session, { kind: 'flick', deg: 400 });
    expect(flicked.session.amplitudeDeg).toBe(315);
    expect(flicked.events).toContainEqual({ kind: 'flick', deg: 315 });

    const undone = undo(flicked.session);
    // Undo reverts the placement (the last undoable edit), never a clock/flick value.
    expect(undone.instances).toHaveLength(0);
    expect(undone.amplitudeDeg).toBe(315);
  });

  test('duplicateOffsetsSelectsAndKeepsOriginal', () => {
    const session = applyEdit(createSession(), {
      kind: 'place',
      slug: 'centre-wheel',
      x: 3,
      y: 4,
    }).session;
    const original = bySlug(session, 'centre-wheel');
    const dup = applyEdit(session, { kind: 'duplicate', id: original.id });
    expect(dup.session.instances).toHaveLength(2);
    const copy = dup.session.instances.find((i) => i.id !== original.id)!;
    expect(copy.slug).toBe(original.slug);
    expect(copy.x).toBeGreaterThan(original.x);
    expect(copy.y).toBeGreaterThan(original.y);
    expect(dup.session.selectedId).toBe(copy.id);
    expect(bySlug(dup.session, 'centre-wheel').id).toBe(original.id);
  });

  test('clearIsUndoableAndCountersSurvive', () => {
    let session = placeExampleTrain(createSession());
    session = applyEdit(session, { kind: 'clear' }).session;
    expect(session.instances).toHaveLength(0);
    const restored = undo(session);
    expect(restored.instances).toHaveLength(EXAMPLE_TRAIN.length);
    expect(restored.counters['centre-wheel']).toBe(1);
  });

  test('nudgeMovesInstanceAndBreaksMesh', () => {
    let { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'mainspring-barrel', x: at('mainspring-barrel').x, y: at('mainspring-barrel').y },
      { kind: 'place', slug: 'centre-wheel', x: at('centre-wheel').x, y: at('centre-wheel').y },
    ]);
    const centre = bySlug(session, 'centre-wheel');
    const nudged = applyEdit(session, { kind: 'nudge', id: centre.id, dx: 5, dy: 0 });
    expect(bySlug(nudged.session, 'centre-wheel').x).toBeCloseTo(centre.x + 5, 12);
    expect(nudged.events).toContainEqual(expect.objectContaining({ kind: 'unmeshed' }));
  });

  test('undoStackCappedAt50Snapshots', () => {
    let session = createSession();
    for (let i = 0; i < 60; i++) {
      session = applyEdit(session, { kind: 'place', slug: 'centre-wheel', x: i * 10, y: 0 }).session;
    }
    expect(session.undoStack?.length).toBeLessThanOrEqual(50);
    let current = session;
    for (let i = 0; i < 50; i++) current = undo(current);
    // 10 placements remain: only the newest 50 snapshots were kept.
    expect(current.instances).toHaveLength(10);
  });

  test('applyEditDoesNotMutateInputSession', () => {
    const session = createSession();
    const result = applyEdit(session, { kind: 'place', slug: 'dial', x: 1, y: 2 });
    expect(session.instances).toHaveLength(0);
    expect(result.session.instances).toHaveLength(1);
    expect(result.session.instances[0].x).toBe(1);
  });

  test('couplingStateReportsEachDistanceIndependently', () => {
    const { fork, balance } = escapementSpots();
    const esc: Instance = { id: 'escape-wheel-1', slug: 'escape-wheel', ...at('escape-wheel'), shaftAngle: 0 };
    const forkInst: Instance = { id: 'pallet-fork-1', slug: 'pallet-fork', ...fork, shaftAngle: 0 };

    const noBalanceNear = couplingState([
      esc,
      forkInst,
      { id: 'balance-wheel-1', slug: 'balance-wheel', x: balance.x + 5, y: balance.y, shaftAngle: 0 },
    ]);
    expect(noBalanceNear.palletOk).toBe(true);
    expect(noBalanceNear.balanceOk).toBe(false);
    expect(noBalanceNear.coupled).toBe(false);

    const forkTooFar = couplingState([
      esc,
      { ...forkInst, x: fork.x + 2 },
      { id: 'balance-wheel-1', slug: 'balance-wheel', x: balance.x + 2, y: balance.y, shaftAngle: 0 },
    ]);
    expect(forkTooFar.palletOk).toBe(false);
    expect(forkTooFar.balanceOk).toBe(true);
    expect(forkTooFar.coupled).toBe(false);

    const coupled = couplingState([
      esc,
      forkInst,
      { id: 'balance-wheel-1', slug: 'balance-wheel', ...balance, shaftAngle: 0 },
    ]);
    expect(coupled).toMatchObject({
      coupled: true,
      palletOk: true,
      balanceOk: true,
      escapeId: 'escape-wheel-1',
      forkId: 'pallet-fork-1',
      balanceId: 'balance-wheel-1',
    });
  });

  test('fourthWheelMeshesThirdAtTriangleSpotWithoutLocking', () => {
    // At the centre-third-fourth triangle spot (distances 11.25 / 8.5 /
    // 16.25 mm) the fourth wheel meshes the third wheel's pinion only: its
    // wheel sits on plane 3, the centre pinion on plane 0, so no loop can
    // close with canonical parts and nothing locks.
    const dCT = 11.25;
    const dCF = 16.25;
    const dTF = 8.5;
    const fx = (dCF * dCF - dTF * dTF + dCT * dCT) / (2 * dCT);
    const fy = Math.sqrt(Math.max(0, dCF * dCF - fx * fx));
    const { session } = placeAll(createSession(), [
      { kind: 'place', slug: 'centre-wheel', x: 0, y: 0 },
      { kind: 'place', slug: 'third-wheel', x: dCT, y: 0 },
    ]);
    const placed = applyEdit(session, { kind: 'place', slug: 'fourth-wheel', x: fx, y: fy });
    const fourth = bySlug(placed.session, 'fourth-wheel');
    expect(placed.events).toContainEqual(
      expect.objectContaining({ kind: 'meshed', aId: fourth.id, bId: 'third-wheel-1' }),
    );
    expect(placed.events.some((e) => e.kind === 'locked')).toBe(false);
    expect(solveTrain(placed.session.instances, fourth.id).conflicts).toEqual([]);
  });
});
