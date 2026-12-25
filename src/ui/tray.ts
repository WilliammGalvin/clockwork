/**
 * Parts tray: items grouped by trayGroup with teeth/pitch sub-labels
 * (from the PartDef registry, which carries the copy-doc labels).
 * Keyboard path: focus an item, Enter places it at plate centre;
 * arrow-key nudging of the placed part is wired by the shell/app.
 * Drag from the tray is Task 11's pointer wiring.
 */
import { PART_DEFS } from '../data/parts';
import type { PartDef } from '../data/types';
import type { Edit, Session } from '../sim/session';
import { partDisplayName } from './captions';

export const PLATE_CENTRE = { x: 0, y: 0 } as const;

export function trayPlaceEdit(slug: string): Edit {
  return { kind: 'place', slug, x: PLATE_CENTRE.x, y: PLATE_CENTRE.y };
}

export interface TrayGroup {
  group: string;
  defs: PartDef[];
}

export const TRAY_GROUPS: TrayGroup[] = (() => {
  const order: string[] = [];
  const byGroup = new Map<string, PartDef[]>();
  for (const def of PART_DEFS) {
    if (!byGroup.has(def.trayGroup)) {
      byGroup.set(def.trayGroup, []);
      order.push(def.trayGroup);
    }
    byGroup.get(def.trayGroup)!.push(def);
  }
  return order.map((group) => ({ group, defs: byGroup.get(group)! }));
})();

export interface TrayHandle {
  destroy(): void;
  highlightSlug(slug: string | null): void;
  focusItem(slug: string): void;
}

export function mountTray(
  root: HTMLElement,
  opts: {
    onEdit(e: Edit): void;
    session?: Session;
    onTier1Encounter?(slug: string): void;
  },
): TrayHandle {
  const itemsBySlug = new Map<string, HTMLElement>();
  const disposers: (() => void)[] = [];

  for (const { group, defs } of TRAY_GROUPS) {
    const section = document.createElement('section');
    section.className = 'sim-tray-group';
    // h2, not h3: the tray precedes the inspector's h2 in DOM order,
    // so h3 group headings would skip a level (axe heading-order).
    const heading = document.createElement('h2');
    heading.className = 'sim-tray-group-heading';
    heading.textContent = group;
    section.appendChild(heading);

    for (const def of defs) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'sim-tray-item';
      item.setAttribute('data-slug', def.slug);
      const name = document.createElement('span');
      name.className = 'sim-tray-item-name';
      name.textContent = partDisplayName(def.slug);
      const sub = document.createElement('span');
      sub.className = 'sim-tray-item-sub';
      sub.textContent = def.trayLabel;
      item.appendChild(name);
      item.appendChild(sub);

      // Tap/click places at plate centre (same edit as Enter); a real
      // drag ends with the app setting data-drag-placed, which
      // suppresses this click so a drag does not place twice.
      let lastPlacedAt = 0;
      const placeAtCentre = () => {
        const now = Date.now();
        if (now - lastPlacedAt < 400) return;
        lastPlacedAt = now;
        opts.onTier1Encounter?.(def.slug);
        opts.onEdit(trayPlaceEdit(def.slug));
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          placeAtCentre();
        }
      };
      const onClick = () => {
        const dragPlacedAt = Number(item.getAttribute('data-drag-placed') ?? 0);
        if (dragPlacedAt && Date.now() - dragPlacedAt < 1000) {
          item.removeAttribute('data-drag-placed');
          return;
        }
        placeAtCentre();
      };
      item.addEventListener('keydown', onKeyDown);
      item.addEventListener('click', onClick);
      disposers.push(() => {
        item.removeEventListener('keydown', onKeyDown);
        item.removeEventListener('click', onClick);
      });
      itemsBySlug.set(def.slug, item);
      section.appendChild(item);
    }
    root.appendChild(section);
  }

  return {
    highlightSlug(slug) {
      for (const [s, el] of itemsBySlug) {
        el.classList.toggle('sim-tray-item--highlighted', s === slug);
        if (s === slug) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      }
    },
    focusItem(slug) {
      (itemsBySlug.get(slug) as HTMLElement | undefined)?.focus();
    },
    destroy() {
      for (const dispose of disposers) dispose();
      root.textContent = '';
    },
  };
}
