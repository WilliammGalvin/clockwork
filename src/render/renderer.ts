/**
 * Three.js renderer: orthographic top-down scene, Y layers as real Z offsets,
 * materials per part family, no shadow maps, and the pixelation pass — the
 * scene renders into one MSAA target at ~0.85x device pixels and is upscaled with a
 * fullscreen nearest-neighbour quad. Overlay rings live outside this pass
 * (see overlay.ts) and stay crisp.
 *
 * Camera: { cx, cy } is the world centre in mm (1 unit = 1 mm), `zoom` is
 * CSS pixels per mm. Layer Z order: mainplate 0, gear train above it with
 * each element's sub-plane stepping up, bridges above the train, dial above
 * bridges. Inactive layers ghost at 35% / 25% / 20% (gear train / bridges /
 * dial & hands).
 */
import * as THREE from 'three';
import { PART_DEFS, PART_BY_SLUG } from '../data/parts';
import type { ElementDef, LayerId } from '../data/types';
import type { Instance } from '../sim/types';
import {
  BALANCE_JEWEL_OFFSET_MM,
  buildBalanceGeometry,
  buildBridgeGeometry,
  buildForkGeometry,
  forkStoneLayout,
  buildGearGeometry,
  buildHandGeometry,
  buildHairspringGeometry,
  acquireGeometryCache,
  geometryCacheStats,
} from './geometry';
import type { GearOptions } from './geometry';
import type { OverlayCamera } from './overlay';

export type RenderCamera = OverlayCamera;

export interface RenderSnapshot {
  instances: Instance[];
  /** Absolute shaft angles by instance id; falls back to Instance.shaftAngle. */
  shaftAngles?: ReadonlyMap<string, number>;
  activeLayer?: LayerId;
  selectedId?: string;
  conflicts?: string[][];
}

export interface RendererHandle {
  render(snap: RenderSnapshot): void;
  setCamera(c: { cx: number; cy: number; zoom: number }): void;
  /**
   * Gate all drawing (animation loop and render()) while keeping the
   * latest snapshot, for offscreen embeds. Resuming redraws once.
   */
  setSuspended(suspended: boolean): void;
  dispose(): void;
  webglOK: boolean;
}

/**
 * Base pixelation scale: internal target at 0.85x linear device-pixel
 * size. Raised 0.4 → 0.55 → 0.85 across the 2026-12-27 overhaul passes:
 * at default framing the coarser block erased pinion teeth and pallet
 * stones and made the simulation hard to see; legibility wins over
 * chunk. The slight pixel character remains, and the zoom curve still
 * rises to full resolution at escapement zoom.
 */
export const PIXELATION_SCALE = 0.85;
const ZOOM_FULL_SCALE_PX_PER_MM = 80;
const ZOOM_BASE_SCALE_PX_PER_MM = 20;

export function pixelBlockSize(devicePixelRatio: number, zoom = 1): number {
  const base = Math.min(4, Math.max(1, Math.round(devicePixelRatio || 1)));
  const zoomFactor = Math.max(1, zoom);
  return Math.min(4, Math.max(1, Math.round(base / zoomFactor)));
}

/**
 * Internal render scale for a camera zoom (CSS px per mm): base at default
 * framing, rising toward 1 as the user zooms in so the pixel block shrinks
 * and teeth stay legible (legibility wins over chunk).
 */
export function pixelationScaleForZoom(zoomPxPerMm: number): number {
  const t = Math.min(
    1,
    Math.max(
      0,
      (zoomPxPerMm - ZOOM_BASE_SCALE_PX_PER_MM) /
        (ZOOM_FULL_SCALE_PX_PER_MM - ZOOM_BASE_SCALE_PX_PER_MM),
    ),
  );
  return PIXELATION_SCALE + (1 - PIXELATION_SCALE) * t;
}

const LAYER_Z_MM: Record<LayerId, number> = {
  mainplate: 0,
  'gear-train': 1.2,
  bridges: 4.2,
  'dial-hands': 5.6,
};
const SUBPLANE_Z_STEP_MM = 0.35;
const GHOST_OPACITY: Record<LayerId, number> = {
  mainplate: 0.5,
  'gear-train': 0.35,
  bridges: 0.25,
  'dial-hands': 0.2,
};
const PLATE_RADIUS_MM = 52;

/**
 * Stage grid: a faint world-space (mm) square grid inscribed in the
 * mainplate disc, drawn on the plate top face under every part. The view
 * is orthographic top-down (1 unit = 1 mm, camera {cx, cy, zoom}), so a
 * world-space grid pans/zooms with the camera for free and gives scale
 * cues at any framing — no screen-space overlay, no per-frame rebuild.
 * Lines are chord-clipped to the disc, hence visible on empty plate and
 * hidden behind parts. Merged into the plate-rings LineSegments buffer
 * (vertex colours), so the static draw count is unchanged.
 */
export const STAGE_GRID_SPACING_MM = 4;
/** Every Nth minor line (multiples of this spacing) is a major line. */
export const STAGE_GRID_MAJOR_SPACING_MM = 20;
export const STAGE_GRID_RADIUS_MM = PLATE_RADIUS_MM - 0.5;
/** Grid plane: above the plate top face (-0.2), below the rings (-0.16). */
export const STAGE_GRID_Z_MM = LAYER_Z_MM.mainplate - 0.185;

/** DESIGN.md brass token (#d9b26a) converted to working (linear) space
 * by THREE.Color, then scaled down so lines recede at the shared rings
 * opacity (0.22): the vertex colour *is* the alpha tuning. Raw sRGB
 * fractions here would gamma-boost and overpower the parts. */
function brassScaled(scale: number): readonly [number, number, number] {
  const brass = new THREE.Color(0xd9b26a);
  return [brass.r * scale, brass.g * scale, brass.b * scale];
}
export const STAGE_GRID_MINOR_COLOR = brassScaled(0.1);
export const STAGE_GRID_MAJOR_COLOR = brassScaled(0.22);

export interface StageGridSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  major: boolean;
}

/**
 * Pure grid layout: vertical + horizontal chords of the disc radiusMm at
 * spacingMm lattice offsets (integer multiples, through the origin).
 * Lines whose constant coordinate is beyond the disc (zero-length
 * tangents) are skipped. Deterministic for identical inputs.
 */
export function stageGridSegments(
  radiusMm: number,
  spacingMm: number,
  majorSpacingMm: number,
): StageGridSegment[] {
  const segments: StageGridSegment[] = [];
  const kMax = Math.floor(radiusMm / spacingMm);
  for (let side = 0; side < 2; side++) {
    for (let k = -kMax; k <= kMax; k++) {
      const at = k * spacingMm;
      const half = Math.sqrt(radiusMm * radiusMm - at * at);
      if (!(half > 0)) continue;
      const major = Math.abs(at / majorSpacingMm - Math.round(at / majorSpacingMm)) < 1e-9;
      segments.push(
        side === 0
          ? { x1: at, y1: -half, x2: at, y2: half, major }
          : { x1: -half, y1: at, x2: half, y2: at, major },
      );
    }
  }
  return segments;
}

type MaterialFamily = 'brass' | 'steel' | 'pinion' | 'ruby' | 'plate' | 'dial' | 'bridge';

const FAMILY_STYLE: Record<
  MaterialFamily,
  { color: number; metalness: number; roughness: number; emissive?: number }
> = {
  brass: { color: 0xd9a84e, metalness: 0.9, roughness: 0.3 },
  steel: { color: 0xc7ccd6, metalness: 0.9, roughness: 0.28 },
  pinion: { color: 0x5f74c9, metalness: 0.85, roughness: 0.3 },
  ruby: { color: 0xb01e32, metalness: 0.1, roughness: 0.25, emissive: 0x30040a },
  plate: { color: 0x241d33, metalness: 0.45, roughness: 0.65 },
  dial: { color: 0x1a2340, metalness: 0.4, roughness: 0.5 },
  bridge: { color: 0xaeb4c0, metalness: 0.85, roughness: 0.4 },
};

interface PartGroup {
  group: THREE.Group;
  slug: string;
}

export type GearElementKind = 'greatWheel' | 'wheel' | 'pinion';

/** Render options for one gear element: club teeth only on the escape wheel. */
export function gearRenderOptions(
  slug: string,
  kind: GearElementKind,
  el: ElementDef,
): GearOptions {
  return {
    club: slug === 'escape-wheel' && kind === 'wheel',
    spokes: kind === 'pinion' ? 0 : slug === 'escape-wheel' ? 4 : el.pitchRadiusMm >= 5 ? 5 : 0,
  };
}

/** Stated per-part draw-call cap for the perf smoke budgets (Task 6). */
export const MAX_DRAW_CALLS_PER_PART = 5;
/** Per-frame draws outside placed parts: mainplate disc + plate rings/stage-grid lines + pixelation quad. */
export const STATIC_DRAW_CALLS_PER_FRAME = 3;

/**
 * Estimated draw calls for one placed instance of `slug`, mirroring the
 * mesh/line creations in `buildPart` below (one mesh per gear element, +1
 * barrel drum behind a great wheel, plus the per-slug accents). Pure and
 * GPU-free so CI budget tests can assert it headlessly.
 */
export function partDrawCallEstimate(slug: string): number {
  const def = PART_BY_SLUG.get(slug);
  if (!def) return 0;
  let count =
    (def.greatWheel ? 2 : 0) + // great-wheel mesh + barrel drum
    (def.wheel ? 1 : 0) +
    (def.pinion ? 1 : 0);
  switch (slug) {
    case 'pallet-fork':
      count += 3; // fork mesh + 2 ruby pallet-stone accents
      break;
    case 'balance-wheel':
      count += 2; // balance mesh + ruby impulse-jewel accent
      break;
    case 'hairspring':
      count += 1; // spiral line
      break;
    case 'bridges-and-cocks':
      count += 5; // bridge mesh + 2x (ruby jewel + screw)
      break;
    case 'mainplate-and-jewels':
      count += 2; // decorative disc + ruby jewel
      break;
    case 'dial':
      count += 1; // dial disc
      break;
    case 'hands':
      count += 2; // minute + seconds hands
      break;
    default:
      break;
  }
  return count;
}

export interface RendererStats {
  distinctGearGeometries: number;
  gearGeometryCacheKeys: string[];
  drawCallsPerPart: Readonly<Record<string, number>>;
  maxDrawCallsPerPart: number;
  staticDrawCallsPerFrame: number;
  estimatedDrawCallsForParts(slugs: readonly string[]): number;
}

/** Test-only renderer budget snapshot (geometry cache + draw-call estimates). */
export function rendererStats(): RendererStats {
  const cache = geometryCacheStats();
  const drawCallsPerPart: Record<string, number> = {};
  for (const def of PART_DEFS) drawCallsPerPart[def.slug] = partDrawCallEstimate(def.slug);
  return {
    distinctGearGeometries: cache.distinct,
    gearGeometryCacheKeys: cache.keys,
    drawCallsPerPart,
    maxDrawCallsPerPart: Math.max(...Object.values(drawCallsPerPart)),
    staticDrawCallsPerFrame: STATIC_DRAW_CALLS_PER_FRAME,
    estimatedDrawCallsForParts(slugs) {
      return STATIC_DRAW_CALLS_PER_FRAME + slugs.reduce((sum, s) => sum + partDrawCallEstimate(s), 0);
    },
  };
}

export function createRenderer(canvas: HTMLCanvasElement): RendererHandle {
  let camera: RenderCamera = { cx: 0, cy: 0, zoom: 20 };
  let lastSnap: RenderSnapshot | null = null;
  let webglOK = true;
  let renderer: THREE.WebGLRenderer | null = null;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    webglOK = false;
  }
  if (!renderer) {
    webglOK = false;
  }

  const noop: RendererHandle = {
    webglOK: false,
    render(snap) {
      lastSnap = snap;
    },
    setCamera(c) {
      camera = { ...camera, ...c };
    },
    setSuspended() {
      // No GL work exists to gate.
    },
    dispose() {
      lastSnap = null;
    },
  };
  if (!webglOK || !renderer) return noop;
  const gl = renderer;

  gl.setPixelRatio(1);
  gl.shadowMap.enabled = false;
  // Colour pipeline pinned explicitly (ASSET-GENERATION-RECORD v2): the
  // pixelated simulator stage intentionally uses NoToneMapping/sRGB; the
  // higher-quality gallery masters use NeutralToneMapping instead.
  gl.toneMapping = THREE.NoToneMapping;
  gl.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120b16);

  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  ortho.position.set(0, 0, 60);
  ortho.up.set(0, 1, 0);

  // Tiny generated gradient environment via PMREM (no external HDR).
  let envTexture: THREE.Texture | null = null;
  try {
    const envScene = new THREE.Scene();
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(10, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0x3a3560, side: THREE.BackSide }),
    );
    envScene.add(glow);
    const panels: [number, number, number, number][] = [
      [0xfff2d8, 0, 8, 0],
      [0xbfd4ff, -8, 2, 4],
      [0xffd9a0, 8, 3, -2],
    ];
    for (const [color, x, y, z] of panels) {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 3),
        new THREE.MeshBasicMaterial({ color }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      envScene.add(panel);
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    envTexture = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();
  } catch {
    envTexture = null;
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
  keyLight.position.set(18, 24, 40);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xbfd4ff, 0.65);
  fillLight.position.set(-24, -10, 30);
  scene.add(fillLight);

  const materials = new Map<string, THREE.Material>();
  const materialFor = (family: MaterialFamily, opacity: number): THREE.MeshStandardMaterial => {
    const key = `${family}:${opacity.toFixed(2)}`;
    const existing = materials.get(key);
    if (existing) return existing as THREE.MeshStandardMaterial;
    const style = FAMILY_STYLE[family];
    const material = new THREE.MeshStandardMaterial({
      color: style.color,
      metalness: style.metalness,
      roughness: style.roughness,
      emissive: style.emissive ?? 0x000000,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity >= 1,
    });
    materials.set(key, material);
    return material;
  };

  // Mainplate disc + machined concentric rings + faint stage grid
  // (visual reference only): one LineSegments draw carrying the rim,
  // decorative turning rings, and the world-space stage grid (see
  // stageGridSegments), all as vertex colours in a single buffer.
  // Static per-frame draws stay 3 (plate disc + rings/grid + quad).
  const plateGroup = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(PLATE_RADIUS_MM, PLATE_RADIUS_MM, 0.5, 72),
    materialFor('plate', 1),
  );
  plate.rotation.x = Math.PI / 2;
  plate.position.z = LAYER_Z_MM.mainplate - 0.45;
  plateGroup.add(plate);
  const ringRadiiMm = [50.5, 46, 36, 24, 12];
  const ringSegments = 128;
  const gridSegments = stageGridSegments(
    STAGE_GRID_RADIUS_MM,
    STAGE_GRID_SPACING_MM,
    STAGE_GRID_MAJOR_SPACING_MM,
  );
  const segmentCount = ringRadiiMm.length * ringSegments + gridSegments.length;
  const ringPositions = new Float32Array(segmentCount * 2 * 3);
  const ringColors = new Float32Array(segmentCount * 2 * 3);
  const ringColor = new THREE.Color(0x8a7bb8); // linear working space, as before
  const ringRgb = [ringColor.r, ringColor.g, ringColor.b];
  let rp = 0;
  const pushVertex = (x: number, y: number, z: number, rgb: readonly number[]) => {
    ringPositions[rp] = x;
    ringPositions[rp + 1] = y;
    ringPositions[rp + 2] = z;
    ringColors[rp] = rgb[0]!;
    ringColors[rp + 1] = rgb[1]!;
    ringColors[rp + 2] = rgb[2]!;
    rp += 3;
  };
  for (const radius of ringRadiiMm) {
    for (let s = 0; s < ringSegments; s++) {
      const a1 = (s / ringSegments) * Math.PI * 2;
      const a2 = ((s + 1) / ringSegments) * Math.PI * 2;
      pushVertex(Math.cos(a1) * radius, Math.sin(a1) * radius, 0, ringRgb);
      pushVertex(Math.cos(a2) * radius, Math.sin(a2) * radius, 0, ringRgb);
    }
  }
  for (const seg of gridSegments) {
    const rgb = seg.major ? STAGE_GRID_MAJOR_COLOR : STAGE_GRID_MINOR_COLOR;
    // Small Z offset below the rings (baked per-vertex) so grid lines
    // crossing a ring never z-fight at equal depth.
    pushVertex(seg.x1, seg.y1, STAGE_GRID_Z_MM - (LAYER_Z_MM.mainplate - 0.16), rgb);
    pushVertex(seg.x2, seg.y2, STAGE_GRID_Z_MM - (LAYER_Z_MM.mainplate - 0.16), rgb);
  }
  const ringGeometry = new THREE.BufferGeometry();
  ringGeometry.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
  ringGeometry.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));
  const rings = new THREE.LineSegments(
    ringGeometry,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22 }),
  );
  rings.position.z = LAYER_Z_MM.mainplate - 0.16;
  plateGroup.add(rings);
  scene.add(plateGroup);

  const parts = new Map<string, PartGroup>();

  const elementsOf = (slug: string): { el: ElementDef; kind: 'greatWheel' | 'wheel' | 'pinion' }[] => {
    const def = PART_BY_SLUG.get(slug);
    if (!def) return [];
    const out: { el: ElementDef; kind: 'greatWheel' | 'wheel' | 'pinion' }[] = [];
    if (def.greatWheel) out.push({ el: def.greatWheel, kind: 'greatWheel' });
    if (def.wheel) out.push({ el: def.wheel, kind: 'wheel' });
    if (def.pinion) out.push({ el: def.pinion, kind: 'pinion' });
    return out;
  };

  function buildPart(inst: Instance): THREE.Group {
    const group = new THREE.Group();
    const def = PART_BY_SLUG.get(inst.slug);
    const homeLayer: LayerId = def?.homeLayer ?? 'gear-train';
    const layerZ = LAYER_Z_MM[homeLayer];
    const addMesh = (
      geometry: THREE.BufferGeometry,
      family: MaterialFamily,
      zMm: number,
      opacity = 1,
    ) => {
      const mesh = new THREE.Mesh(geometry, materialFor(family, opacity));
      mesh.position.z = zMm;
      group.add(mesh);
      return mesh;
    };

    const els = elementsOf(inst.slug);
    for (const { el, kind } of els) {
      const isPinion = kind === 'pinion';
      const geometry = buildGearGeometry(el, gearRenderOptions(inst.slug, kind, el));
      addMesh(
        geometry,
        isPinion ? 'pinion' : inst.slug === 'escape-wheel' ? 'steel' : 'brass',
        layerZ + el.planeY * SUBPLANE_Z_STEP_MM,
      );
      if (kind === 'greatWheel') {
        // Barrel drum behind the great wheel: smaller than the wheel and
        // in a darker steel tone so the great wheel's spoke openings
        // read against it instead of filling with flat brass.
        const drum = new THREE.Mesh(
          new THREE.CylinderGeometry(el.pitchRadiusMm * 0.62, el.pitchRadiusMm * 0.62, 0.55, 48),
          materialFor('bridge', 1),
        );
        drum.rotation.x = Math.PI / 2;
        drum.position.z = layerZ + el.planeY * SUBPLANE_Z_STEP_MM - 0.35;
        group.add(drum);
      }
    }

    if (inst.slug === 'pallet-fork') {
      const escapeEl = PART_BY_SLUG.get('escape-wheel')?.wheel;
      const z = layerZ + (escapeEl?.planeY ?? 4) * SUBPLANE_Z_STEP_MM + 0.18;
      addMesh(buildForkGeometry(), 'steel', z);
      for (const stone of forkStoneLayout().stonePositionsMm) {
        const accent = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.2, 0.5),
          materialFor('ruby', 1),
        );
        accent.position.set(stone.x, stone.y, z + 0.28);
        accent.rotation.z = Math.atan2(stone.y, stone.x);
        group.add(accent);
      }
    } else if (inst.slug === 'balance-wheel') {
      const z = layerZ + 4 * SUBPLANE_Z_STEP_MM + 0.6;
      addMesh(buildBalanceGeometry(), 'brass', z);
      // Ruby impulse jewel accent on the roller.
      const jewel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.75, 16),
        materialFor('ruby', 1),
      );
      jewel.rotation.x = Math.PI / 2;
      jewel.position.set(BALANCE_JEWEL_OFFSET_MM, 0, z + 0.18);
      group.add(jewel);
    } else if (inst.slug === 'hairspring') {
      // Tube along the hairspring spiral (same centreline as hairspringPoints,
      // plus the overcoil rise) — one mesh, so the draw-call count is unchanged.
      addMesh(
        buildHairspringGeometry(),
        'pinion',
        layerZ + 4 * SUBPLANE_Z_STEP_MM + 1.15,
      );
    } else if (inst.slug === 'bridges-and-cocks') {
      addMesh(buildBridgeGeometry(), 'bridge', layerZ);
      for (const offsetX of [-3, 3]) {
        const jewel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.55, 0.5, 24),
          materialFor('ruby', 1),
        );
        jewel.rotation.x = Math.PI / 2;
        jewel.position.set(offsetX, 0, layerZ + 0.45);
        group.add(jewel);
        const screw = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20),
          materialFor('pinion', 1),
        );
        screw.rotation.x = Math.PI / 2;
        screw.position.set(offsetX * 1.25, 0.8, layerZ + 0.5);
        group.add(screw);
      }
    } else if (inst.slug === 'mainplate-and-jewels') {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 6, 0.4, 48),
        materialFor('plate', 1),
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.z = layerZ + 0.1;
      group.add(disc);
      const jewel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.5, 24),
        materialFor('ruby', 1),
      );
      jewel.rotation.x = Math.PI / 2;
      jewel.position.z = layerZ + 0.35;
      group.add(jewel);
    } else if (inst.slug === 'dial') {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(7.5, 7.5, 0.35, 64),
        materialFor('dial', 1),
      );
      dial.rotation.x = Math.PI / 2;
      dial.position.z = layerZ;
      group.add(dial);
    } else if (inst.slug === 'hands') {
      addMesh(buildHandGeometry(6), 'steel', layerZ + 0.3);
      addMesh(buildHandGeometry(4.4), 'pinion', layerZ + 0.5);
    }

    return group;
  }

  function ghostOpacityFor(slug: string, activeLayer: LayerId): number {
    const def = PART_BY_SLUG.get(slug);
    const home = def?.homeLayer ?? 'gear-train';
    if (home === activeLayer) return 1;
    if (home === 'mainplate') return 1;
    return GHOST_OPACITY[home];
  }

  function angleFor(inst: Instance, snap: RenderSnapshot): number {
    return snap.shaftAngles?.get(inst.id) ?? inst.shaftAngle;
  }

  function forkBaseAngle(fork: Instance, snap: RenderSnapshot): number {
    const escape = snap.instances.find((i) => i.slug === 'escape-wheel');
    const balance = snap.instances.find((i) => i.slug === 'balance-wheel');
    if (balance) return Math.atan2(balance.y - fork.y, balance.x - fork.x);
    if (escape) return Math.atan2(fork.y - escape.y, fork.x - escape.x);
    return 0;
  }

  function sync(snap: RenderSnapshot): void {
    const activeLayer = snap.activeLayer ?? 'gear-train';
    const seen = new Set<string>();
    for (const inst of snap.instances) {
      seen.add(inst.id);
      let part = parts.get(inst.id);
      if (!part || part.slug !== inst.slug) {
        if (part) {
          // Shared cached gear geometry is disposed at renderer dispose.
          scene.remove(part.group);
        }
        part = { group: buildPart(inst), slug: inst.slug };
        parts.set(inst.id, part);
        scene.add(part.group);
      }
      part.group.position.set(inst.x, inst.y, 0);
      let angle = angleFor(inst, snap);
      if (inst.slug === 'pallet-fork') {
        angle = forkBaseAngle(inst, snap) + angle;
      }
      part.group.rotation.z = angle;

      const opacity = ghostOpacityFor(inst.slug, activeLayer);
      part.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh & { material?: THREE.Material | THREE.Material[] };
        if (!mesh.material || Array.isArray(mesh.material)) return;
        const mat = mesh.material as THREE.MeshStandardMaterial & {
          userData: { baseFamily?: MaterialFamily };
        };
        // Swap to the opacity bucket for this family: recover the family from
        // the stored bucket key when first tagged.
        const family: MaterialFamily | undefined =
          mat.userData.baseFamily ?? familyForMaterial(mat, materials);
        if (family) {
          mat.userData.baseFamily = family;
          (mesh as THREE.Mesh).material = materialFor(family, opacity);
        }
      });
    }
    for (const [id, part] of [...parts]) {
      if (!seen.has(id)) {
        scene.remove(part.group);
        parts.delete(id);
      }
    }
  }

  function familyForMaterial(
    mat: THREE.Material,
    table: Map<string, THREE.Material>,
  ): MaterialFamily | undefined {
    for (const [key, value] of table) {
      if (value === mat) return key.split(':')[0] as MaterialFamily;
    }
    return undefined;
  }

  // Pixelation pass: scene -> low-res target -> fullscreen nearest quad.
  let target: THREE.WebGLRenderTarget | null = null;
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadScene = new THREE.Scene();
  const quadMaterial = new THREE.MeshBasicMaterial({ toneMapped: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMaterial);
  quadScene.add(quad);

  function cssSize(): { w: number; h: number } {
    const w = canvas.clientWidth || canvas.width || 1;
    const h = canvas.clientHeight || canvas.height || 1;
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  function resize(): void {
    const { w, h } = cssSize();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const scale = pixelationScaleForZoom(camera.zoom);
    const targetW = Math.max(1, Math.floor(w * dpr * scale));
    const targetH = Math.max(1, Math.floor(h * dpr * scale));
    if (!target || target.width !== targetW || target.height !== targetH) {
      target?.dispose();
      target = new THREE.WebGLRenderTarget(targetW, targetH, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        generateMipmaps: false,
        depthBuffer: true,
        // 4x MSAA inside the pixelation pass: gear edges and teeth stay
        // smooth instead of stair-stepping at capture resolution.
        samples: 4,
      });
      quadMaterial.map = target.texture;
      quadMaterial.needsUpdate = true;
    }
    gl.setSize(w, h, false);
    const halfW = w / (2 * camera.zoom);
    const halfH = h / (2 * camera.zoom);
    ortho.left = -halfW;
    ortho.right = halfW;
    ortho.top = halfH;
    ortho.bottom = -halfH;
    ortho.position.set(camera.cx, camera.cy, 60);
    ortho.lookAt(camera.cx, camera.cy, 0);
    ortho.updateProjectionMatrix();
  }

  function drawFrame(): void {
    if (!target) resize();
    if (!target) return;
    gl.setRenderTarget(target);
    gl.render(scene, ortho);
    gl.setRenderTarget(null);
    gl.render(quadScene, quadCamera);
  }

  const onWindowResize = () => resize();
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onWindowResize);
  }
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);
  }

  // Shared geometry cache is refcounted across coexisting mounts:
  // disposed only when the last renderer releases (Phase 1).
  const releaseGeometryCache = acquireGeometryCache();
  let suspended = false;
  let disposed = false;

  resize();
  gl.setAnimationLoop(() => {
    if (!suspended && lastSnap) drawFrame();
  });

  return {
    webglOK: true,
    render(snap: RenderSnapshot) {
      lastSnap = snap;
      if (suspended) return;
      sync(snap);
      resize();
      drawFrame();
    },
    setCamera(c: { cx: number; cy: number; zoom: number }) {
      camera = { ...camera, cx: c.cx, cy: c.cy, zoom: c.zoom };
      resize();
    },
    setSuspended(next: boolean) {
      suspended = next;
      if (!suspended && !disposed && lastSnap) {
        resize();
        drawFrame();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      gl.setAnimationLoop(null);
      resizeObserver?.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', onWindowResize);
      }
      for (const part of parts.values()) {
        scene.remove(part.group);
      }
      parts.clear();
      for (const material of materials.values()) {
        material.dispose();
      }
      materials.clear();
      scene.traverse((obj) => {
        // Plate/grid geometries are renderer-owned; cached gear geometry is
        // released via the refcounted cache below. Line geometries (hairspring)
        // belong to parts, so dispose them here.
        const line = obj as THREE.Line;
        if (obj instanceof THREE.Line) line.geometry.dispose();
        const mat = (obj as THREE.Mesh).material as THREE.Material | undefined;
        if (mat && !(mat instanceof THREE.MeshStandardMaterial)) mat.dispose();
      });
      releaseGeometryCache();
      target?.dispose();
      target = null;
      quad.geometry.dispose();
      quadMaterial.dispose();
      envTexture?.dispose();
      gl.dispose();
    },
  };
}
