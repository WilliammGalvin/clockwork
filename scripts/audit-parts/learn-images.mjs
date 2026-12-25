/* Generate Learn-page reference images from the 1800px audit masters.
 *
 * Slugs are parsed from READING_ORDER in src/data/learn.ts (single source
 * of truth — do not duplicate the list here). Each slug's master render is
 * docs/qa/demo-audit/parts/<slug>.png (produced by shoot.mjs); this script
 * downscales it with ffmpeg lanczos to a 900px web derivative at
 * public/assets/learn/<slug>.png, which the Learn part page references.
 *
 * Usage: node scripts/audit-parts/learn-images.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const learnTs = readFileSync(join(root, 'src/data/learn.ts'), 'utf8');
const orderBlock = learnTs.match(/READING_ORDER = \[([\s\S]*?)\]/)?.[1];
if (!orderBlock) throw new Error('READING_ORDER not found in src/data/learn.ts');
const slugs = [...orderBlock.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]);
console.log(`learn parts: ${slugs.length}`);

const mastersDir = join(root, 'docs/qa/demo-audit/parts');
const outDir = join(root, 'public/assets/learn');
mkdirSync(outDir, { recursive: true });

const missing = [];
for (const slug of slugs) {
  const master = join(mastersDir, `${slug}.png`);
  if (!existsSync(master)) {
    missing.push(slug);
    console.log(`MISSING master for ${slug} (${master}) — run shoot.mjs first`);
    continue;
  }
  const out = join(outDir, `${slug}.png`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', master, '-vf', 'scale=900:900:flags=lanczos', out], { stdio: 'inherit' });
  console.log(`learn image ${slug}.png`);
}
if (missing.length) {
  console.error(`missing masters: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('done');
