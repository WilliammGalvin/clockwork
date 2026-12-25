/**
 * Caption queue (design R8): one caption at a time, single-slot,
 * latest-wins at equal priority; a higher-priority caption pre-empts,
 * lower-priority pushes are dropped while a higher one shows.
 * Priority: lock/conflict > broken chain > milestone/first-beat >
 * mesh/placement > Tier-1 encounter. Tier-1 lines are suppressed after
 * 3 showings per part; Tier-3 lines never show before the first beat.
 * All strings are transcribed from docs/.../2026-12-25-timepiece-copy.md.
 */
import captionsJson from '../generated/captions.json';
import { PART_BY_SLUG } from '../data/parts';
import type { PartDef } from '../data/types';
import type { Instance } from '../sim/types';
import { displayName, type SimEvent } from '../sim/session';

export type CaptionPriorityName =
  | 'lock'
  | 'brokenChain'
  | 'milestone'
  | 'mesh'
  | 'tier1';

export const CAPTION_PRIORITIES: Record<CaptionPriorityName, number> = {
  lock: 5,
  brokenChain: 4,
  milestone: 3,
  mesh: 2,
  tier1: 1,
};

export interface CaptionRequest {
  priority: CaptionPriorityName | number;
  /** 'tier1' | 'tier2' | 'tier3' | 'state' | 'milestone' */
  tier: string;
  text: string;
  /** Tier-1 suppression / first-encounter key (usually the part slug). */
  key?: string;
}

export interface Caption {
  text: string;
  tier: string;
  priority: number;
  key?: string;
  /** True only the first time this key/text is shown (typed reveal). */
  firstEncounter: boolean;
}

type Listener = (caption: Caption | undefined) => void;
type ShowListener = (caption: Caption) => void;

const MAX_TIER1_SHOWINGS = 3;

export class CaptionQueue {
  private currentCaption: Caption | undefined;
  private readonly listeners = new Set<Listener>();
  private readonly tier1Showings = new Map<string, number>();
  private readonly seenKeys = new Set<string>();
  private firstBeatSeen = false;

  constructor(
    private readonly opts: { onShow?: ShowListener } = {},
  ) {}

  private priorityOf(request: CaptionRequest): number {
    return typeof request.priority === 'number'
      ? request.priority
      : CAPTION_PRIORITIES[request.priority];
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  noteFirstBeat(): void {
    this.firstBeatSeen = true;
  }

  get hasFirstBeat(): boolean {
    return this.firstBeatSeen;
  }

  current(): Caption | undefined {
    return this.currentCaption;
  }

  /** Returns true when the caption was shown (not dropped/suppressed). */
  push(request: CaptionRequest): boolean {
    if (request.tier === 'tier3' && !this.firstBeatSeen) return false;
    const priority = this.priorityOf(request);
    const key = request.key ?? request.text;
    if (request.tier === 'tier1') {
      const count = this.tier1Showings.get(key) ?? 0;
      if (count >= MAX_TIER1_SHOWINGS) return false;
    }
    if (this.currentCaption && priority < this.currentCaption.priority) {
      return false; // dropped, never stacked
    }
    const firstEncounter = !this.seenKeys.has(key);
    this.seenKeys.add(key);
    if (request.tier === 'tier1') {
      this.tier1Showings.set(key, (this.tier1Showings.get(key) ?? 0) + 1);
    }
    this.currentCaption = {
      text: request.text,
      tier: request.tier,
      priority,
      key: request.key,
      firstEncounter,
    };
    this.opts.onShow?.(this.currentCaption);
    for (const fn of this.listeners) fn(this.currentCaption);
    return true;
  }

  private notifyCleared(): void {
    for (const fn of this.listeners) fn(undefined);
  }

  dismiss(): void {
    if (!this.currentCaption) return;
    this.currentCaption = undefined;
    this.notifyCleared();
  }

  clear(): void {
    this.dismiss();
  }

  /**
   * Clear (and notify) only when the current caption's key starts with
   * `keyPrefix` — e.g. onboarding dismisses its own tip without
   * disturbing a later non-onboarding caption (C1-20 persistence).
   * Returns true when a caption was cleared.
   */
  dismissKeyed(keyPrefix: string): boolean {
    if (!this.currentCaption?.key?.startsWith(keyPrefix)) return false;
    this.currentCaption = undefined;
    this.notifyCleared();
    return true;
  }
}

/* ------------------------------------------------------------------ */
/* Copy (transcribed from the copy doc; templates carry {slots})       */
/* ------------------------------------------------------------------ */

const MILESTONE_CAPTIONS: Record<string, string> = {
  firstPlacement: 'On the plate. Now mesh it with the barrel.',
  firstMesh: 'Meshed — the teeth are talking now.',
  firstPoweredPair:
    'Power is waiting. The fork will let it through, beat by beat.',
  chainReachesEscape: 'Nearly there — fork and balance next.',
  firstBeat: "It's ticking — this is where time is cut.",
  sustainedRun: '21,600 beats an hour, quietly.',
  fullDress: 'Dressed — the bridges hold, the dial watches.',
  conflictResolved: 'Free. Loops have to agree on one speed.',
};

export function captionForMilestone(name: string): string | undefined {
  return MILESTONE_CAPTIONS[name];
}

export const EXAMPLE_LOADED_CAPTION =
  'Example train — now take it apart and rebuild it, piece by piece.';
export const PLATE_FULL_CAPTION = 'Plate full — remove a part to make room.';
export const COINCIDENT_CAPTION = 'Two shafts, one hole — move one.';
export const EMPTY_PLATE_PLAY_CAPTION =
  'An empty plate — drag the barrel in, or load the example train.';

export function conflictCaption(instanceName: string, teeth: number): string {
  return `Locked — ${instanceName} (${teeth}T) is being asked for two speeds at once. Remove one link in the red loop.`;
}

export function poweredUngatedCaption(missingLinkName: string): string {
  return `Power is waiting — ${missingLinkName} is missing. Nothing counts without it.`;
}

export function meshedCaption(wheelTeeth: number, pinionLeaves: number): string {
  return `Meshed — ${wheelTeeth} teeth drive ${pinionLeaves}: watch the small one spin faster.`;
}

const PART_NAMES: Record<string, string> = {
  'mainspring-barrel': 'Mainspring barrel',
  'centre-wheel': 'Centre wheel',
  'third-wheel': 'Third wheel',
  'fourth-wheel': 'Fourth wheel',
  'escape-wheel': 'Escape wheel',
  'pallet-fork': 'Pallet fork',
  'balance-wheel': 'Balance wheel',
  hairspring: 'Hairspring',
  'bridges-and-cocks': 'Bridges and cocks',
  'mainplate-and-jewels': 'Mainplate and jewels',
  dial: 'Dial',
  hands: 'Hands',
  'going-train': 'Going train',
};

export function partDisplayName(slug: string): string {
  return PART_NAMES[slug] ?? slug;
}

interface TierLines {
  tier1: string;
  tier2: string[];
  tier3: string;
}

export const CAPTIONS_BY_SLUG: Record<string, TierLines> = captionsJson as Record<
  string,
  TierLines
>;

export function tier1Caption(slug: string): string | undefined {
  return CAPTIONS_BY_SLUG[slug]?.tier1;
}

export function tier3Caption(slug: string): string | undefined {
  return CAPTIONS_BY_SLUG[slug]?.tier3;
}

function teethOf(def: PartDef | undefined, id: string): number {
  if (!def) return 0;
  const inst = id;
  void inst;
  return def.wheel?.teeth ?? def.greatWheel?.teeth ?? 0;
}

/**
 * Map a SimEvent to a caption push (pure; returns false when the event
 * carries no caption). Milestone suppression for example loads is the
 * session's job (rule B1) — exampleLoaded gets its own line instead.
 */
export function captionForEvent(
  queue: CaptionQueue,
  event: SimEvent,
  instances: Instance[],
): boolean {
  const byId = new Map(instances.map((i) => [i.id, i]));
  switch (event.kind) {
    case 'placed': {
      const tier1 = tier1Caption(event.slug);
      return tier1
        ? queue.push({ priority: 'tier1', tier: 'tier1', text: tier1, key: event.slug })
        : false;
    }
    case 'meshed': {
      const a = byId.get(event.aId);
      const b = byId.get(event.bId);
      const defA = a ? PART_BY_SLUG.get(a.slug) : undefined;
      const defB = b ? PART_BY_SLUG.get(b.slug) : undefined;
      const wheelTeeth = Math.max(teethOf(defA, event.aId), teethOf(defB, event.bId));
      const pinionLeaves = Math.min(
        defA?.pinion?.teeth ?? Number.POSITIVE_INFINITY,
        defB?.pinion?.teeth ?? Number.POSITIVE_INFINITY,
      );
      const text =
        wheelTeeth > 0 && Number.isFinite(pinionLeaves)
          ? meshedCaption(wheelTeeth, pinionLeaves)
          : MILESTONE_CAPTIONS.firstMesh!;
      return queue.push({ priority: 'mesh', tier: 'tier2', text, key: `meshed:${event.aId}:${event.bId}` });
    }
    case 'locked': {
      const first = event.ids.map((id) => byId.get(id)).find(Boolean);
      const text = first
        ? conflictCaption(
            displayName(first),
            teethOf(PART_BY_SLUG.get(first.slug), first.id),
          )
        : 'Locked — this loop asks for two speeds at once.';
      return queue.push({ priority: 'lock', tier: 'state', text });
    }
    case 'brokenChain': {
      const text =
        event.firstMissingLink !== undefined
          ? poweredUngatedCaption(
              partDisplayName(event.firstMissingLink).toLowerCase(),
            )
          : 'Power is waiting — the chain is broken. Nothing counts without it.';
      return queue.push({ priority: 'brokenChain', tier: 'state', text });
    }
    case 'couplingBroken': {
      const text =
        event.slug === 'escape-wheel'
          ? 'Escape wheel moved — the fork lost the beat.'
          : event.slug === 'balance-wheel'
            ? 'Balance moved — its jewel is out of the fork.'
            : 'Pallet fork moved — the jewel is out of the fork.';
      return queue.push({ priority: 'brokenChain', tier: 'state', text });
    }
    case 'balanceSettledToLock':
      return queue.push({
        priority: 'brokenChain',
        tier: 'state',
        text: 'Balance removed — locked at the pallets.',
      });
    case 'milestone': {
      const text = captionForMilestone(event.milestone);
      return text
        ? queue.push({ priority: 'milestone', tier: 'milestone', text, key: `milestone:${event.milestone}` })
        : false;
    }
    case 'exampleLoaded':
      return queue.push({
        priority: 'milestone',
        tier: 'milestone',
        text: EXAMPLE_LOADED_CAPTION,
      });
    case 'plateFull':
      return queue.push({ priority: 'mesh', tier: 'state', text: PLATE_FULL_CAPTION });
    case 'coincidenceRefused':
      return queue.push({ priority: 'mesh', tier: 'state', text: COINCIDENT_CAPTION });
    default:
      return false;
  }
}

/**
 * DOM region: an aria-live="polite" single slot, top-left in the shell.
 * Typed reveal is applied only on a first encounter, and never under
 * prefers-reduced-motion. The latest caption stays visible until it
 * is replaced or dismissed, so slow readers never lose it (C1-20);
 * `fadeMs` is accepted for call-site compatibility and ignored.
 */
export function mountCaptionRegion(
  root: HTMLElement,
  queue: CaptionQueue,
  _opts: { fadeMs?: number } = {},
): { destroy(): void; element: HTMLElement } {
  const region = document.createElement('div');
  region.className = 'sim-captions';
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  root.appendChild(region);

  const reducedMotion =
    typeof globalThis.matchMedia === 'function' &&
    globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const unsubscribe = queue.subscribe((caption) => {
    if (!caption) {
      region.textContent = '';
      region.classList.remove('sim-captions--typed');
      return;
    }
    region.textContent = caption.text;
    region.classList.toggle('sim-captions--typed', caption.firstEncounter && !reducedMotion);
  });

  return {
    element: region,
    destroy() {
      unsubscribe();
      region.remove();
    },
  };
}
