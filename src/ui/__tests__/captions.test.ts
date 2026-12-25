import { afterEach, describe, expect, test } from 'vitest';
import { PART_BY_SLUG } from '../../data/parts';
import { createSession, type Edit } from '../../sim/session';
import {
  CaptionQueue,
  captionForMilestone,
} from '../captions';
import {
  playTick,
  resetAudioForTests,
  setAudioContextFactoryForTests,
  unlockAudio,
  type AudioContextLike,
} from '../audio';
import { mountTray, trayPlaceEdit, PLATE_CENTRE } from '../tray';
import { createHelpController } from '../help';
import {
  badgeForPreset,
  formatPhaseStatus,
  SPEED_PRESETS,
} from '../transport';
import { formatPeriodS, periodLine } from '../inspector';
import { LAYER_DEFS, homeLayerForSlug } from '../layers';
import { COLD_VISIT_LINE, ONBOARDING_BEATS } from '../onboarding';

/* Minimal fake DOM for the tray keyboard test (no jsdom in this repo). */
class FakeElement {
  tagName: string;
  children: FakeElement[] = [];
  attributes = new Map<string, string>();
  listeners = new Map<string, ((ev: never) => void)[]>();
  className = '';
  type = '';
  hidden = false;
  disabled = false;
  focused = false;
  private ownText = '';

  constructor(tagName: string) {
    this.tagName = tagName.toUpperCase();
  }
  get textContent(): string {
    return this.ownText + this.children.map((c) => c.textContent).join('');
  }
  set textContent(value: string) {
    this.ownText = value;
    this.children = [];
  }
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }
  appendChild(child: FakeElement) {
    this.children.push(child);
    return child;
  }
  replaceChildren(...nodes: FakeElement[]) {
    this.children = [...nodes];
    this.ownText = '';
  }
  addEventListener(type: string, fn: (ev: never) => void) {
    const list = this.listeners.get(type) ?? [];
    list.push(fn);
    this.listeners.set(type, list);
  }
  removeEventListener(type: string, fn: (ev: never) => void) {
    this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((f) => f !== fn),
    );
  }
  dispatch(type: string, ev: Record<string, unknown> = {}) {
    for (const fn of this.listeners.get(type) ?? []) fn(ev as never);
  }
  focus() {
    this.focused = true;
  }
  findAll(pred: (el: FakeElement) => boolean, out: FakeElement[] = []): FakeElement[] {
    if (pred(this)) out.push(this);
    for (const c of this.children) c.findAll(pred, out);
    return out;
  }
}

function installFakeDocument() {
  const created: FakeElement[] = [];
  const doc = {
    createElement: (tag: string) => {
      const el = new FakeElement(tag);
      created.push(el);
      return el;
    },
  };
  (globalThis as { document?: unknown }).document = doc;
  return { created, root: doc.createElement('div') };
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
  resetAudioForTests();
});

describe('CaptionQueue priority (R8 single-slot, latest wins)', () => {
  test('lock pre-empts tier1, and a later lower-priority caption is dropped', () => {
    const shown: string[] = [];
    const queue = new CaptionQueue({ onShow: (c) => shown.push(c.text) });

    expect(queue.push({ priority: 'tier1', tier: 'tier1', text: 'The hour wheel — carries the minute hand.', key: 'centre-wheel' })).toBe(true);
    expect(queue.current()?.text).toContain('hour wheel');

    // Higher priority pre-empts the showing caption.
    expect(queue.push({ priority: 'lock', tier: 'state', text: 'Locked — Centre wheel 2 (80T) is being asked for two speeds at once. Remove one link in the red loop.' })).toBe(true);
    expect(queue.current()?.text).toContain('Locked');

    // Lower priority while the lock shows is dropped, never stacked.
    expect(queue.push({ priority: 'tier1', tier: 'tier1', text: 'The middle multiplier, steadily faster.', key: 'third-wheel' })).toBe(false);
    expect(queue.current()?.text).toContain('Locked');
    expect(shown).toHaveLength(2);
  });

  test('same priority: latest wins', () => {
    const queue = new CaptionQueue();
    queue.push({ priority: 'mesh', tier: 'tier2', text: 'First mesh line.' });
    queue.push({ priority: 'mesh', tier: 'tier2', text: 'Second mesh line.' });
    expect(queue.current()?.text).toBe('Second mesh line.');
  });

  test('dismissKeyed clears + notifies only a matching-keyed caption', () => {
    const seen: string[] = [];
    const queue = new CaptionQueue();
    queue.subscribe((c) => seen.push(c?.text ?? '(cleared)'));
    queue.push({ priority: 'mesh', tier: 'state', text: 'Onboarding tip.', key: 'onboarding:tip' });
    expect(queue.dismissKeyed('onboarding:')).toBe(true);
    expect(queue.current()).toBeUndefined();
    expect(seen).toEqual(['Onboarding tip.', '(cleared)']);
    // A non-onboarding caption survives an onboarding-keyed clear (C1-20).
    queue.push({ priority: 'mesh', tier: 'state', text: 'Keep me.', key: 'milestone:x' });
    expect(queue.dismissKeyed('onboarding:')).toBe(false);
    expect(queue.current()?.text).toBe('Keep me.');
  });

  test('tier suppression after 3 showings', () => {
    const queue = new CaptionQueue();
    const line = { priority: 'tier1' as const, tier: 'tier1', text: 'One turn a minute — the seconds wheel.', key: 'fourth-wheel' };
    expect(queue.push(line)).toBe(true);
    queue.dismiss();
    expect(queue.push(line)).toBe(true);
    queue.dismiss();
    expect(queue.push(line)).toBe(true);
    queue.dismiss();
    // Fourth showing of the same Tier-1 line is suppressed.
    expect(queue.push(line)).toBe(false);
    expect(queue.current()).toBeUndefined();
    // A different part's Tier-1 line is unaffected.
    expect(queue.push({ priority: 'tier1', tier: 'tier1', text: 'The face the train is for.', key: 'dial' })).toBe(true);
  });

  test('tier3 never shows before the first beat', () => {
    const queue = new CaptionQueue();
    expect(queue.push({ priority: 'milestone', tier: 'tier3', key: 'centre-wheel', text: 'Three of these stages multiply together.' })).toBe(false);
    queue.noteFirstBeat();
    expect(queue.push({ priority: 'milestone', tier: 'tier3', key: 'centre-wheel', text: 'Three of these stages multiply together.' })).toBe(true);
  });

  test('milestone copy is transcribed from the copy doc', () => {
    expect(captionForMilestone('firstPlacement')).toBe('On the plate. Now mesh it with the barrel.');
    expect(captionForMilestone('firstMesh')).toBe('Meshed — the teeth are talking now.');
    expect(captionForMilestone('firstPoweredPair')).toBe('Power is waiting. The fork will let it through, beat by beat.');
    expect(captionForMilestone('chainReachesEscape')).toBe('Nearly there — fork and balance next.');
    expect(captionForMilestone('firstBeat')).toBe("It's ticking — this is where time is cut.");
    expect(captionForMilestone('sustainedRun')).toBe('21,600 beats an hour, quietly.');
    expect(captionForMilestone('fullDress')).toBe('Dressed — the bridges hold, the dial watches.');
  });
});

describe('audio graph creation deferred until after a gesture', () => {
  test('no AudioContext exists before unlock; first playTick after gesture creates exactly one', () => {
    let created = 0;
    let oscillators = 0;
    const factory = (): AudioContextLike => {
      created += 1;
      return {
        currentTime: 0,
        destination: {},
        resume: () => undefined,
        createOscillator: () => {
          oscillators += 1;
          return {
            type: 'sine',
            frequency: { value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
            connect: () => undefined,
            start: () => undefined,
            stop: () => undefined,
          };
        },
        createGain: () => ({
          gain: { value: 0, setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
          connect: () => undefined,
        }),
      } as AudioContextLike;
    };
    setAudioContextFactoryForTests(factory);

    // A tick before any Play gesture must not create the graph.
    playTick(false, 0.5);
    expect(created).toBe(0);

    unlockAudio();
    expect(created).toBe(0); // gesture alone creates nothing

    playTick(false, 0.5);
    expect(created).toBe(1);
    expect(oscillators).toBeGreaterThan(0);

    playTick(true, 0.4);
    expect(created).toBe(1); // single shared context
  });
});

describe('tray keyboard placement', () => {
  test('focus item + Enter emits a place edit at plate centre, grouped with sub-labels', () => {
    const { root } = installFakeDocument();
    const edits: Edit[] = [];
    const handle = mountTray(root as never, {
      onEdit: (e) => edits.push(e),
      session: createSession(),
    });

    const text = root.textContent;
    // Grouped headings and sub-labels from the registry / copy doc.
    expect(text).toContain('Going train');
    expect(text).toContain('80-tooth wheel · 12-leaf pinion');
    expect(text).toContain('On the Bridges layer');

    const buttons = root.findAll((el) => el.tagName === 'BUTTON');
    const centre = buttons.find((b) => b.textContent.includes('Centre wheel'));
    expect(centre).toBeDefined();
    centre!.dispatch('keydown', { key: 'Enter', preventDefault: () => undefined });
    expect(edits).toEqual([{ kind: 'place', slug: 'centre-wheel', x: PLATE_CENTRE.x, y: PLATE_CENTRE.y }]);
    expect(trayPlaceEdit('centre-wheel')).toEqual(edits[0]);

    handle.destroy();
  });

  test('click/tap places at plate centre (C1-14)', () => {
    const { root } = installFakeDocument();
    const edits: Edit[] = [];
    const handle = mountTray(root as never, {
      onEdit: (e) => edits.push(e),
      session: createSession(),
    });
    const buttons = root.findAll((el) => el.tagName === 'BUTTON');
    const barrel = buttons.find((b) => b.textContent.includes('Mainspring barrel'));
    expect(barrel).toBeDefined();
    barrel!.dispatch('click');
    expect(edits).toEqual([{ kind: 'place', slug: 'mainspring-barrel', x: PLATE_CENTRE.x, y: PLATE_CENTRE.y }]);
    handle.destroy();
  });
});

describe('transport presets and badges', () => {
  test('presets are STUDY/SLOW/REAL multipliers with matching badge text', () => {
    expect(SPEED_PRESETS.map((p) => [p.id, p.multiplier])).toEqual([
      ['study', 0.1],
      ['slow', 1 / 3],
      ['real', 1],
    ]);
    expect(badgeForPreset('study')).toBe('Study speed · 10× slower');
    expect(badgeForPreset('slow')).toBe('Slow · 3× slower');
    expect(badgeForPreset('real')).toBe('Real time');
  });

  test('paused phase status uses the copy-doc wording', () => {
    expect(formatPhaseStatus(false, 'IMPULSE')).toBe('Paused — impulse');
    expect(formatPhaseStatus(false, 'UNLOCK')).toBe('Paused — unlocking');
    expect(formatPhaseStatus(false, 'LOCK')).toBe('Paused — locked');
    expect(formatPhaseStatus(false, 'DROP')).toBe('Paused — drop');
  });
});

describe('inspector period formatting', () => {
  test('canonical periods format as in the copy doc', () => {
    expect(formatPeriodS(3600)).toBe('1 hour');
    expect(formatPeriodS(25200)).toBe('7 hours');
    expect(formatPeriodS(450)).toBe('7.5 minutes');
    expect(formatPeriodS(60)).toBe('1 minute');
    expect(formatPeriodS(5)).toBe('5 seconds');
    expect(formatPeriodS(2880)).toBe('48 minutes');
  });

  test('period line names implied vs canonical', () => {
    expect(periodLine(3600, 3600)).toBe('Implied period: 1 hour (canonical 1 hour)');
    expect(periodLine(2880, 3600)).toBe('Implied period: 48 minutes (canonical 1 hour) — this build counts differently');
    void PART_BY_SLUG;
  });
});

describe('layers', () => {
  test('layer labels and home layers come from the copy doc / registry', () => {
    expect(LAYER_DEFS.map((l) => l.label)).toEqual(['Mainplate', 'Gear train', 'Bridges', 'Dial and hands']);
    expect(homeLayerForSlug('bridges-and-cocks')).toBe('bridges');
    expect(homeLayerForSlug('centre-wheel')).toBe('gear-train');
    expect(homeLayerForSlug('dial')).toBe('dial-hands');
  });
});

describe('help auto-pause / restore rule', () => {
  test('close restores prior play state unless Pause was pressed inside Help', () => {
    const calls: string[] = [];
    const controller = createHelpController({
      isPlaying: () => true,
      pause: () => calls.push('pause'),
      resume: () => calls.push('resume'),
    });
    controller.open();
    expect(calls).toEqual(['pause']);
    controller.close();
    expect(calls).toEqual(['pause', 'resume']);

    const calls2: string[] = [];
    const controller2 = createHelpController({
      isPlaying: () => true,
      pause: () => calls2.push('pause'),
      resume: () => calls2.push('resume'),
    });
    controller2.open();
    controller2.noteUserPauseInsideHelp();
    controller2.close();
    expect(calls2).toEqual(['pause']); // no resume: Pause inside Help wins
  });

  test('opening Help while paused does not resume on close', () => {
    const calls: string[] = [];
    const controller = createHelpController({
      isPlaying: () => false,
      pause: () => calls.push('pause'),
      resume: () => calls.push('resume'),
    });
    controller.open();
    controller.close();
    expect(calls).toEqual([]);
  });
});

describe('onboarding copy', () => {
  test('3-beat and cold-visit lines are transcribed verbatim', () => {
    expect(ONBOARDING_BEATS[0]).toBe('Mainspring barrel — drag it onto the plate.');
    expect(ONBOARDING_BEATS[1]).toBe("Centre wheel — settle its pinion into the barrel's teeth.");
    expect(ONBOARDING_BEATS[2]).toBe('Meshed — the teeth are talking now.');
    expect(COLD_VISIT_LINE).toBe('Drag parts on. Mesh them. Press Play — or load the example train.');
  });
});
