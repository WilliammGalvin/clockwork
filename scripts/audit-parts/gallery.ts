/* Audit gallery: renders one reusable part asset per ?part=<id> for screenshots/GLB export. */
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import {
  PART_ASSETS,
  assetBoundingRadius,
  buildPartAsset,
  type AssetFamily,
} from '../../src/render/part-assets';

const canvas = document.getElementById('c') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
// Colour pipeline pinned explicitly (record v2): three 0.188 defaults are
// sRGB output + NoToneMapping; NoToneMapping blows out metal highlights, so
// the gallery uses NeutralToneMapping (hue-preserving) at exposure 1.0.
// ?tone=aces|none exists only for A/B record reviews; default is neutral.
THREE.ColorManagement.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const toneParam = new URLSearchParams(location.search).get('tone');
renderer.toneMapping =
  toneParam === 'aces'
    ? THREE.ACESFilmicToneMapping
    : toneParam === 'none'
      ? THREE.NoToneMapping
      : THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
// 1800px master renders (2x supersample of the 900px display size), MSAA on.
renderer.setSize(1800, 1800, false);
renderer.setPixelRatio(1);
canvas.style.width = '1800px';
canvas.style.height = '1800px';

const scene = new THREE.Scene();
scene.environmentIntensity = 1.0;
scene.background = new THREE.Color(0x17142b);
scene.add(new THREE.AmbientLight(0xffffff, 0.55));
const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
key.position.set(18, 24, 40);
scene.add(key);
const fill = new THREE.DirectionalLight(0xbfd4ff, 0.9);
fill.position.set(-24, -10, 30);
scene.add(fill);

try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3a3560, side: THREE.BackSide })));
  for (const [color, x, y, z] of [[0xfff2d8, 0, 8, 0], [0xbfd4ff, -8, 2, 4], [0xffd9a0, 8, 3, -2]] as const) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color }));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); envScene.add(p);
  }
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
} catch { /* screenshots still legible without env */ }

const STYLE: Record<AssetFamily, { color: number; metalness: number; roughness: number }> = {
  brass: { color: 0xc9a24b, metalness: 0.85, roughness: 0.38 },
  gold: { color: 0xd8af5e, metalness: 0.95, roughness: 0.28 },
  steel: { color: 0xb9bdc6, metalness: 0.9, roughness: 0.32 },
  bluedSteel: { color: 0x2b4fd8, metalness: 0.85, roughness: 0.35 },
  pinionSteel: { color: 0x6d7fb8, metalness: 0.85, roughness: 0.35 },
  ruby: { color: 0xd81e3c, metalness: 0.1, roughness: 0.2 },
  plate: { color: 0x8f97a8, metalness: 0.6, roughness: 0.55 },
  bridge: { color: 0x9aa0ad, metalness: 0.85, roughness: 0.45 },
  dialBlue: { color: 0x1d2a52, metalness: 0.4, roughness: 0.5 },
  dialBlack: { color: 0x111114, metalness: 0.3, roughness: 0.6 },
  black: { color: 0x17171c, metalness: 0.4, roughness: 0.6 },
};

function buildGroup(id: string): THREE.Group {
  const group = new THREE.Group();
  group.name = id;
  for (const c of buildPartAsset(id)) {
    const s = STYLE[c.family];
    const mesh = new THREE.Mesh(c.geometry, new THREE.MeshStandardMaterial({ ...s }));
    mesh.name = c.family;
    mesh.position.z = c.zMm;
    group.add(mesh);
  }
  return group;
}

const params = new URLSearchParams(location.search);
const id = params.get('part') ?? PART_ASSETS[0].id;
const group = buildGroup(id);
scene.add(group);
void assetBoundingRadius;
const bbox = new THREE.Box3().setFromObject(group);
const centre = bbox.getCenter(new THREE.Vector3());
const size = bbox.getSize(new THREE.Vector3());
const half = Math.max(size.x, size.y, 1) * 0.68;
const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 500);
cam.position.set(centre.x + half * 0.3, centre.y - half * 0.65, centre.z + half * 2.2);
cam.lookAt(centre.x, centre.y, centre.z);
renderer.render(scene, cam);

const w = window as unknown as Record<string, unknown>;
w.__assetIds = PART_ASSETS.map((a) => a.id);
w.__ready = true;
w.__exportGLB = async (): Promise<string> => {
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(group, { binary: true });
  const bytes = new Uint8Array(result as ArrayBuffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
