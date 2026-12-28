/**
 * Part inspector (S6): instance name, teeth/module, mesh partners,
 * implied-vs-canonical period from solver output, live amplitude for
 * the balance, state line, and Flick/Duplicate/Remove/Learn-more
 * actions. "Learn more" opens in a new tab so the build survives.
 * Rows follow copy doc §5/§9 patterns (British spelling, digits,
 * ° attached, ≈ attached).
 */
import { PART_BY_SLUG } from '../data/parts';
import type { PartDef } from '../data/types';
import {
  chainState,
  displayName,
  type Edit,
  type Session,
} from '../sim/session';
import { meshPairs } from '../sim/solver';
import type { Instance, SolveResult } from '../sim/types';
import { partDisplayName } from './captions';

export function formatPeriodS(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Unknown';
  const tidy = (v: number): string => {
    const rounded = Math.round(v * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  };
  if (seconds >= 3600) {
    const hours = seconds / 3600;
    return `${tidy(hours)} hour${hours === 1 ? '' : 's'}`;
  }
  if (seconds >= 60) {
    const minutes = seconds / 60;
    return `${tidy(minutes)} minute${minutes === 1 ? '' : 's'}`;
  }
  return `${tidy(seconds)} second${seconds === 1 ? '' : 's'}`;
}

/** Copy doc §9: "Implied period: {implied} (canonical {canonical})" + suffix. */
export function periodLine(impliedS: number, canonicalS: number): string {
  const base = `Implied period: ${formatPeriodS(impliedS)} (canonical ${formatPeriodS(canonicalS)})`;
  return impliedS === canonicalS ? base : `${base}. This build counts differently.`;
}

export function teethLine(def: PartDef): string {
  const parts: string[] = [];
  if (def.greatWheel) parts.push(`Great wheel ${def.greatWheel.teeth} teeth`);
  if (def.wheel) parts.push(`Wheel ${def.wheel.teeth} teeth`);
  if (def.pinion) parts.push(`pinion ${def.pinion.teeth} leaves`);
  if (def.wheel || def.pinion) {
    const moduleMm = (def.wheel ?? def.pinion)?.moduleMm;
    if (moduleMm !== undefined) parts.push(`module ${moduleMm} mm`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Not geared';
}

/** Copy doc §9 amplitude pattern: "Amplitude ≈{value}°, {healthy|falling|at rest}". */
export function amplitudeLine(amplitudeDeg: number, coupledRunning: boolean): string {
  if (amplitudeDeg <= 0.5) return 'Amplitude ≈0°, at rest';
  if (coupledRunning) return `Amplitude ≈${Math.round(amplitudeDeg)}°, healthy`;
  return `Amplitude ≈${Math.round(amplitudeDeg)}°, falling. It needs the escapement or a flick`;
}

export function stateLine(
  state: 'running' | 'locked' | 'ungated' | 'still',
  geared: boolean,
): string {
  if (state === 'locked') return 'Locked in a loop';
  if (state === 'running') return 'Meshed and running';
  if (state === 'ungated') return 'Meshed, waiting for the escapement';
  return geared ? 'Not meshed' : 'Resting on the plate';
}

export const EMPTY_SELECTION_LINE =
  'Nothing selected. Select a part to see its numbers, or drag one in from the tray.';

/** Balance key-numbers line, copy doc §3.8 transcribed. */
export const BALANCE_KEY_LINE =
  '21,600 beats an hour · 3 oscillations a second · healthy amplitude ≈290° (peak, one side) · lift angle ≈52°';

export interface InspectorHandle {
  destroy(): void;
  update(session: Session, solve?: SolveResult): void;
}

export function mountInspector(
  root: HTMLElement,
  opts: {
    session: Session;
    onEdit(e: Edit): void;
    onSelect?(id: string): void;
    /** Balance amplitude + coupled-running flag for the live readout. */
    balanceState?(): { amplitudeDeg: number; coupledRunning: boolean };
  },
): InspectorHandle {
  const panel = document.createElement('div');
  panel.className = 'sim-inspector';
  root.appendChild(panel);

  const disposers: (() => void)[] = [];

  function render(session: Session, givenSolve?: SolveResult) {
    const solve = givenSolve ?? chainState(session.instances).solve;
    const selected = session.instances.find((i) => i.id === session.selectedId);
    panel.textContent = '';

    const heading = document.createElement('h2');
    heading.className = 'sim-inspector-heading';
    heading.textContent = selected ? displayName(selected) : 'Part inspector';
    panel.appendChild(heading);

    if (!selected) {
      const empty = document.createElement('p');
      empty.className = 'sim-inspector-empty';
      empty.textContent = EMPTY_SELECTION_LINE;
      panel.appendChild(empty);
    } else {
      const def = PART_BY_SLUG.get(selected.slug);
      const shaft = solve.shafts.get(selected.id);
      const rows = document.createElement('dl');
      rows.className = 'sim-inspector-rows';
      const addRow = (dt: string, dd: string) => {
        const term = document.createElement('dt');
        term.textContent = dt;
        const value = document.createElement('dd');
        value.textContent = dd;
        rows.appendChild(term);
        rows.appendChild(value);
      };

      if (def) addRow('Teeth and module', teethLine(def));

      const partners = meshPairs(session.instances)
        .filter(([a, b]) => a === selected.id || b === selected.id)
        .map(([a, b]) => (a === selected.id ? b : a))
        .map((id) => session.instances.find((i) => i.id === id))
        .filter((i): i is Instance => i !== undefined)
        .map((i) => displayName(i));
      addRow(
        'Meshes with',
        partners.length > 0 ? partners.join(', ') : 'Nothing yet',
      );

      if (def?.canonicalPeriodS !== undefined) {
        addRow(
          'Period',
          shaft?.periodS !== undefined
            ? periodLine(shaft.periodS, def.canonicalPeriodS)
            : `Canonical period: ${formatPeriodS(def.canonicalPeriodS)}`,
        );
      }

      if (selected.slug === 'balance-wheel') {
        const bal = opts.balanceState?.() ?? {
          amplitudeDeg: session.amplitudeDeg,
          coupledRunning: shaft?.state === 'running',
        };
        addRow('Amplitude', amplitudeLine(bal.amplitudeDeg, bal.coupledRunning));
        addRow('Beat', BALANCE_KEY_LINE);
      }

      addRow('State', stateLine(shaft?.state ?? 'still', def?.geared ?? false));
      panel.appendChild(rows);

      const actions = document.createElement('div');
      actions.className = 'sim-inspector-actions';
      const addAction = (label: string, fn: () => void) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sim-inspector-action';
        btn.textContent = label;
        const onClick = () => fn();
        btn.addEventListener('click', onClick);
        disposers.push(() => btn.removeEventListener('click', onClick));
        actions.appendChild(btn);
        return btn;
      };
      if (selected.slug === 'balance-wheel') {
        addAction('Flick balance', () =>
          opts.onEdit({ kind: 'flick', deg: 290 }),
        );
      }
      addAction('Duplicate', () =>
        opts.onEdit({ kind: 'duplicate', id: selected.id }),
      );
      addAction('Remove', () =>
        opts.onEdit({ kind: 'remove', id: selected.id }),
      );
      const learn = document.createElement('a');
      learn.className = 'sim-inspector-action';
      learn.textContent = 'Learn more';
      learn.setAttribute('href', `/learn/parts/${selected.slug}/`);
      learn.setAttribute('target', '_blank');
      learn.setAttribute('rel', 'noopener');
      actions.appendChild(learn);
      panel.appendChild(actions);
    }

    if (session.instances.length > 0) {
      const listHeading = document.createElement('h3');
      listHeading.className = 'sim-inspector-list-heading';
      listHeading.textContent = 'Placed parts';
      panel.appendChild(listHeading);
      const list = document.createElement('ul');
      list.className = 'sim-inspector-list';
      for (const inst of session.instances) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sim-inspector-list-item';
        btn.textContent = `${displayName(inst)} (${partDisplayName(inst.slug)})`;
        if (inst.id === session.selectedId) {
          btn.setAttribute('aria-current', 'true');
        }
        const onClick = () => opts.onSelect?.(inst.id);
        btn.addEventListener('click', onClick);
        disposers.push(() => btn.removeEventListener('click', onClick));
        li.appendChild(btn);
        list.appendChild(li);
      }
      panel.appendChild(list);
    }
  }

  render(opts.session);

  return {
    update(session, solve) {
      render(session, solve);
    },
    destroy() {
      for (const dispose of disposers) dispose();
      root.textContent = '';
    },
  };
}
