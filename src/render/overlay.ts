/**
 * 2D overlay layer (exempt from pixelation): pitch circles, escapement reach
 * rings and mesh link lines, drawn on a canvas absolutely positioned over the
 * WebGL canvas at the same CSS size, synced by the shared camera transform.
 *
 * Camera transform: `zoom` is CSS pixels per world millimetre, (cx, cy) is
 * the world point at the centre of the viewport. World +y maps to screen up,
 * matching the renderer's orthographic top-down camera.
 */
import { PART_BY_SLUG } from '../data/parts';
import type { ElementDef, LayerId } from '../data/types';
import { ESCAPEMENT } from '../sim/escapement';
import {
  BALANCE_DISTANCE_MM,
  ESCAPE_PITCH_RADIUS_MM,
  PALLET_DISTANCE_MM,
} from '../sim/session';
import type { Instance } from '../sim/types';

export interface OverlayCamera {
  cx: number;
  cy: number;
  zoom: number;
  width?: number;
  height?: number;
}

export interface OverlaySnapshot {
  instances: Instance[];
  selectedId?: string;
  /** Ids whose pitch circles are emphasised (selected / being dragged).
   * When absent, only the selected instance's rings are drawn. */
  emphasisedIds?: ReadonlySet<string>;
  /** Shafts in the solver-running component: mesh links between two of
   * these are lit as the power path (help legend: "a lit path means
   * power is flowing"). */
  runningIds?: ReadonlySet<string>;
  /** True when the full chain is eligible: escapement links light too. */
  powerFlowing?: boolean;
  activeLayer?: LayerId;
  conflicts?: string[][];
  width?: number;
  height?: number;
}

export function worldToScreen(
  x: number,
  y: number,
  camera: OverlayCamera,
  viewportWidth: number,
  viewportHeight: number,
): { x: number; y: number } {
  return {
    x: (x - camera.cx) * camera.zoom + viewportWidth / 2,
    y: viewportHeight / 2 - (y - camera.cy) * camera.zoom,
  };
}

function elementsOf(slug: string): ElementDef[] {
  const def = PART_BY_SLUG.get(slug);
  if (!def) return [];
  return [def.greatWheel, def.wheel, def.pinion].filter((el): el is ElementDef => !!el);
}

/** Mesh pairs by the shared rule: wheel↔pinion elements, equal module, centre distance ≈ Σ pitch radii (±2%). */
export function overlayMeshPairs(instances: Instance[]): [Instance, Instance][] {
  const pairs: [Instance, Instance][] = [];
  for (let i = 0; i < instances.length; i++) {
    for (let j = i + 1; j < instances.length; j++) {
      const a = instances[i];
      const b = instances[j];
      if (a.id === b.id) continue;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      let meshed = false;
      for (const ea of elementsOf(a.slug)) {
        for (const eb of elementsOf(b.slug)) {
          if (ea.moduleMm !== eb.moduleMm) continue;
          const aIsWheel = ea === PART_BY_SLUG.get(a.slug)?.wheel || ea === PART_BY_SLUG.get(a.slug)?.greatWheel;
          const bIsWheel = eb === PART_BY_SLUG.get(b.slug)?.wheel || eb === PART_BY_SLUG.get(b.slug)?.greatWheel;
          if (aIsWheel === bIsWheel) continue;
          const sum = ea.pitchRadiusMm + eb.pitchRadiusMm;
          if (Math.abs(dist - sum) <= 0.02 * sum) meshed = true;
        }
      }
      if (meshed) pairs.push([a, b]);
    }
  }
  return pairs;
}

type Ctx2d = CanvasRenderingContext2D;

export function drawOverlay(
  ctx2d: Ctx2d,
  snap: OverlaySnapshot,
  camera: OverlayCamera,
): void {
  if (!ctx2d || typeof ctx2d.arc !== 'function') return;
  const canvasWidth =
    (ctx2d.canvas?.width as number | undefined) || camera.width || snap.width || 0;
  const canvasHeight =
    (ctx2d.canvas?.height as number | undefined) || camera.height || snap.height || 0;
  if (canvasWidth <= 0 || canvasHeight <= 0) return;

  if (typeof ctx2d.clearRect === 'function') {
    ctx2d.clearRect(0, 0, canvasWidth, canvasHeight);
  }
  const toScreen = (x: number, y: number) =>
    worldToScreen(x, y, camera, canvasWidth, canvasHeight);
  const circle = (x: number, y: number, radiusMm: number) => {
    const c = toScreen(x, y);
    ctx2d.beginPath();
    ctx2d.arc(c.x, c.y, radiusMm * camera.zoom, 0, Math.PI * 2);
    ctx2d.stroke();
  };
  const line = (a: Instance, b: Instance) => {
    const p = toScreen(a.x, a.y);
    const q = toScreen(b.x, b.y);
    ctx2d.beginPath();
    ctx2d.moveTo(p.x, p.y);
    ctx2d.lineTo(q.x, q.y);
    ctx2d.stroke();
  };

  ctx2d.lineWidth = 1;

  // Pitch circles only for emphasised parts (selected / dragged):
  // drawing every element's rings at all times buried the plate in
  // overlapping circles at default framing (2026-12-27 overhaul).
  ctx2d.strokeStyle = 'rgba(216, 178, 106, 0.75)';
  for (const inst of snap.instances) {
    const emphasised = snap.emphasisedIds
      ? snap.emphasisedIds.has(inst.id)
      : snap.selectedId === inst.id;
    if (!emphasised) continue;
    for (const el of elementsOf(inst.slug)) {
      circle(inst.x, inst.y, el.pitchRadiusMm);
    }
  }

  // Escapement reach rings: escape→pallet (1.155R about the escape centre)
  // and pallet→balance (fork length + jewel radius about the fork arbor).
  const forks = snap.instances.filter((i) => i.slug === 'pallet-fork');
  const balances = snap.instances.filter((i) => i.slug === 'balance-wheel');
  const palletTolMm = (ESCAPEMENT.palletDistanceTolPct / 100) * ESCAPE_PITCH_RADIUS_MM;
  for (const esc of snap.instances.filter((i) => i.slug === 'escape-wheel')) {
    const inTol = forks.some(
      (f) => Math.abs(Math.hypot(esc.x - f.x, esc.y - f.y) - PALLET_DISTANCE_MM) <= palletTolMm,
    );
    ctx2d.strokeStyle = inTol ? 'rgba(126, 211, 160, 0.95)' : 'rgba(148, 197, 255, 0.75)';
    circle(esc.x, esc.y, PALLET_DISTANCE_MM);
  }
  for (const fork of forks) {
    const inTol = balances.some(
      (b) =>
        Math.abs(Math.hypot(fork.x - b.x, fork.y - b.y) - BALANCE_DISTANCE_MM) <=
        ESCAPEMENT.balanceDistanceTolMm,
    );
    ctx2d.strokeStyle = inTol ? 'rgba(126, 211, 160, 0.95)' : 'rgba(148, 197, 255, 0.75)';
    circle(fork.x, fork.y, BALANCE_DISTANCE_MM);
  }

  // Link lines: engaged meshes, escapement links, then conflict cycles in red.
  // Links inside the running component are lit (brighter + thicker) so
  // the power path reads at a glance; idle meshes keep the dimmer tone.
  const litStyle = 'rgba(240, 208, 140, 0.98)';
  for (const [a, b] of overlayMeshPairs(snap.instances)) {
    const lit = snap.runningIds?.has(a.id) && snap.runningIds?.has(b.id);
    ctx2d.strokeStyle = lit ? litStyle : 'rgba(216, 178, 106, 0.8)';
    ctx2d.lineWidth = lit ? 2.2 : 1;
    line(a, b);
  }
  ctx2d.lineWidth = 1;
  ctx2d.strokeStyle = snap.powerFlowing ? litStyle : 'rgba(148, 197, 255, 0.8)';
  if (snap.powerFlowing) ctx2d.lineWidth = 1.6;
  const byId = new Map(snap.instances.map((i) => [i.id, i]));
  for (const fork of forks) {
    for (const esc of snap.instances) {
      if (esc.slug === 'escape-wheel') line(esc, fork);
    }
    for (const bal of balances) line(fork, bal);
  }
  ctx2d.lineWidth = 1;

  if (snap.conflicts && snap.conflicts.length > 0) {
    ctx2d.strokeStyle = 'rgba(240, 110, 110, 0.95)';
    ctx2d.lineWidth = 2;
    for (const cycle of snap.conflicts) {
      for (let i = 0; i < cycle.length; i++) {
        const a = byId.get(cycle[i]);
        const b = byId.get(cycle[(i + 1) % cycle.length]);
        if (a && b) line(a, b);
      }
    }
    ctx2d.lineWidth = 1;
  }

  // Selection ring.
  if (snap.selectedId) {
    const selected = byId.get(snap.selectedId);
    if (selected) {
      const els = elementsOf(selected.slug);
      const radiusMm =
        Math.max(...els.map((el) => el.pitchRadiusMm), 1) * 1.25;
      ctx2d.strokeStyle = 'rgba(240, 235, 220, 0.95)';
      circle(selected.x, selected.y, radiusMm);
    }
  }

  if (typeof ctx2d.setLineDash === 'function') ctx2d.setLineDash([]);
}
