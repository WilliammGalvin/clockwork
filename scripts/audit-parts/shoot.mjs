/* Screenshot + GLB-export part assets. Usage: node scripts/audit-parts/shoot.mjs [baseUrl] [--only <id>] */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const base = process.argv[2] ?? 'http://localhost:5199/scripts/audit-parts/gallery.html';
// fileURLToPath (not .pathname): .pathname breaks on paths needing URL-escaping.
const shotsDir = fileURLToPath(new URL('../../docs/qa/demo-audit/parts/', import.meta.url));
const glbDir = fileURLToPath(new URL('../../public/assets/parts/', import.meta.url));
await mkdir(shotsDir, { recursive: true });
await mkdir(glbDir, { recursive: true });

const browser = await chromium.launch();
const onlyIdx = process.argv.indexOf('--only');
const onlyId = onlyIdx > 1 ? process.argv[onlyIdx + 1] : null;
const page = await browser.newPage({ viewport: { width: 1800, height: 1800 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto(`${base}?part=${encodeURIComponent(onlyId ?? 'mainspring-barrel')}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
const allIds = await page.evaluate(() => window.__assetIds);
const ids = onlyId ? allIds.filter((id) => id === onlyId) : allIds;
if (onlyId && ids.length === 0) { console.error(`unknown asset: ${onlyId}`); process.exit(1); }
console.log(`assets: ${ids.length}`);
for (const id of ids) {
  await page.goto(`${base}?part=${encodeURIComponent(id)}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  await page.screenshot({ path: join(shotsDir, `${id}.png`) });
  const b64 = await page.evaluate(() => window.__exportGLB());
  await writeFile(join(glbDir, `${id}.glb`), Buffer.from(b64, 'base64'));
  console.log(`shot+glb ${id}`);
}
await browser.close();
console.log('done');
