/**
 * Layer tabs with solo/eye toggles. Switching layers is view-only
 * (never pauses or re-solves). A part placed from the tray lands on its
 * home layer and the tab auto-switches — homeLayerForSlug is that rule;
 * the shell wires the first-time caption when it fires.
 */
import { PART_BY_SLUG } from '../data/parts';
import type { LayerId } from '../data/types';

export interface LayerDef {
  id: LayerId;
  label: string;
}

/** Copy doc §5, transcribed. */
export const LAYER_DEFS: LayerDef[] = [
  { id: 'mainplate', label: 'Mainplate' },
  { id: 'gear-train', label: 'Gear train' },
  { id: 'bridges', label: 'Bridges' },
  { id: 'dial-hands', label: 'Dial and hands' },
];

export function layerLabel(id: LayerId): string {
  return LAYER_DEFS.find((l) => l.id === id)?.label ?? id;
}

export function homeLayerForSlug(slug: string): LayerId | undefined {
  return PART_BY_SLUG.get(slug)?.homeLayer;
}

/**
 * Solo toggle aria-label: copy doc §5 pattern ("Show only the {layer}
 * layer") prefixed with the visible "Solo" text so the accessible name
 * contains the visible label (WCAG 2.5.3 Label in Name; axe serious).
 */
export function soloAriaLabel(id: LayerId): string {
  return `Solo — show only the ${layerLabel(id)} layer`;
}

export interface LayersHandle {
  destroy(): void;
  setActiveLayer(id: LayerId): void;
  activeLayer(): LayerId;
  soloLayer(): LayerId | null;
}

export function mountLayers(
  root: HTMLElement,
  opts: {
    activeLayer: LayerId;
    onChange?(id: LayerId): void;
    onSoloChange?(id: LayerId | null): void;
  },
): LayersHandle {
  let active: LayerId = opts.activeLayer;
  let solo: LayerId | null = null;
  const disposers: (() => void)[] = [];
  const tabEls = new Map<LayerId, HTMLElement>();
  const soloEls = new Map<LayerId, HTMLElement>();

  const bar = document.createElement('div');
  bar.className = 'sim-layers';
  // A labelled group of toggle buttons, not a tablist: layer switching
  // is view-only over one shared stage (there is no tabpanel per
  // layer), and each tab sits beside its Solo toggle, which a tablist
  // may not contain (axe aria-required-children, critical).
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Layers');

  const refresh = () => {
    for (const [id, el] of tabEls) {
      el.setAttribute('aria-pressed', id === active ? 'true' : 'false');
      el.classList.toggle('sim-layer-tab--active', id === active);
    }
    for (const [id, el] of soloEls) {
      el.setAttribute('aria-pressed', solo === id ? 'true' : 'false');
      el.classList.toggle('sim-layer-solo--active', solo === id);
    }
  };

  for (const def of LAYER_DEFS) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'sim-layer-tab';
    tab.textContent = def.label;
    const onTab = () => {
      active = def.id;
      refresh();
      opts.onChange?.(def.id);
    };
    tab.addEventListener('click', onTab);
    disposers.push(() => tab.removeEventListener('click', onTab));
    tabEls.set(def.id, tab);
    bar.appendChild(tab);

    const soloBtn = document.createElement('button');
    soloBtn.type = 'button';
    soloBtn.className = 'sim-layer-solo';
    soloBtn.setAttribute('aria-label', soloAriaLabel(def.id));
    soloBtn.textContent = 'Solo';
    const onSolo = () => {
      solo = solo === def.id ? null : def.id;
      refresh();
      opts.onSoloChange?.(solo);
    };
    soloBtn.addEventListener('click', onSolo);
    disposers.push(() => soloBtn.removeEventListener('click', onSolo));
    soloEls.set(def.id, soloBtn);
    bar.appendChild(soloBtn);
  }

  root.appendChild(bar);
  refresh();

  return {
    setActiveLayer(id) {
      active = id;
      refresh();
    },
    activeLayer: () => active,
    soloLayer: () => solo,
    destroy() {
      for (const dispose of disposers) dispose();
      root.textContent = '';
    },
  };
}
