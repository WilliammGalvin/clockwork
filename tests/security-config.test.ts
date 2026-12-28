import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const readRoot = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');

interface VercelHeader { key: string; value: string }
interface VercelHeaderEntry { source: string; headers?: VercelHeader[] }

const loadVercel = (): { headers: VercelHeaderEntry[] } => JSON.parse(readRoot('vercel.json'));

const walkFiles = (dir: string, include: (name: string) => boolean): string[] => {
  const out: string[] = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walkFiles(p, include));
    else if (include(e.name)) out.push(p);
  }
  return out;
};

describe('CSP header value is exact (Task 7)', () => {
  test('vercel.json sends the exact strict CSP on the catch-all route', () => {
    const cfg = loadVercel();
    const values: string[] = [];
    for (const entry of cfg.headers ?? []) {
      for (const h of entry.headers ?? []) {
        if (h.key.toLowerCase() === 'content-security-policy') values.push(h.value);
      }
    }
    // Exactly one CSP definition, with exactly this value — no loosening
    // directives (unsafe-inline/eval, wildcard hosts) may creep in.
    // Styles ship as external files (astro inlineStylesheets: 'never'),
    // so style-src needs no 'unsafe-inline'.
    expect(values).toEqual([
      "default-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    ]);
  });
});

describe('no inline <style> in built pages (CSP production regression)', () => {
  test('dist HTML links external stylesheets and contains no <style> blocks', () => {
    const htmlFiles = walkFiles('dist', (n) => n.endsWith('.html'));
    expect(htmlFiles.length).toBeGreaterThan(0);
    for (const f of htmlFiles) {
      const html = readFileSync(f, 'utf8');
      expect(html, `${f} has an inline <style> block — blocked by CSP in production`).not.toContain('<style');
      expect(html, `${f} has no external stylesheet link`).toMatch(/<link[^>]+rel="stylesheet"/);
    }
  });
});

describe('cache rules: immutable assets, HTML excluded (Task 7)', () => {
  test('hashed/self-hosted asset prefixes are exactly public immutable 1y', () => {
    const cfg = loadVercel();
    const bySource = new Map<string, string>();
    for (const entry of cfg.headers ?? []) {
      const cc = (entry.headers ?? []).find((h) => h.key === 'Cache-Control');
      if (cc) bySource.set(entry.source, cc.value);
    }
    // Only /_astro/ filenames are content-hashed. public/ asset and font
    // filenames are stable, so they revalidate daily instead of being
    // frozen immutably (an update would otherwise never propagate).
    expect(bySource.get('/_astro/(.*)')).toBe('public, max-age=31536000, immutable');
    expect(bySource.get('/assets/(.*)')).toBe('public, max-age=86400, must-revalidate');
    expect(bySource.get('/fonts/(.*)')).toBe('public, max-age=86400, must-revalidate');
  });

  test('catch-all HTML rule revalidates and is never immutable', () => {
    const cfg = loadVercel();
    const cacheBySource = new Map<string, string>();
    for (const entry of cfg.headers ?? []) {
      const cc = (entry.headers ?? []).find((h) => h.key === 'Cache-Control');
      if (cc) cacheBySource.set(entry.source, cc.value);
    }
    expect(cacheBySource.get('/(.*)')).toBe('max-age=0, must-revalidate');
    // HTML is served by the catch-all; no immutable rule may match it.
    for (const [source, value] of cacheBySource) {
      if (source === '/(.*)') expect(value).not.toContain('immutable');
      // Any immutable rule must be scoped to a non-HTML asset prefix.
      if (value.includes('immutable')) {
        expect(source.startsWith('/_astro/') || source.startsWith('/assets/') || source.startsWith('/fonts/')).toBe(true);
      }
    }
  });
});

describe('no innerHTML-family sinks in src/ (Task 7)', () => {
  test('src has no innerHTML/outerHTML/insertAdjacentHTML/document.write at all', () => {
    const files = walkFiles(join(ROOT, 'src'), (n) => /\.(ts|astro|mjs|js)$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    const offenders: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      if (/\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write/.test(text)) {
        offenders.push(file.slice(ROOT.length + 1));
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('external links carry rel="noopener" in all dist HTML (Task 7)', () => {
  test('every http(s) anchor and every target=_blank anchor has noopener', () => {
    const pages = walkFiles(DIST, (n) => n.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(0);
    let externalCount = 0;
    const offenders: string[] = [];
    for (const page of pages) {
      const html = readFileSync(page, 'utf8');
      for (const m of html.matchAll(/<a\b[^>]*>/g)) {
        const tag = m[0];
        const href = tag.match(/\bhref="(https?:\/\/[^"]+)"/)?.[1];
        const rel = tag.match(/\brel="([^"]*)"/)?.[1] ?? '';
        const relTokens = rel.split(/\s+/).filter(Boolean);
        if (href) {
          externalCount += 1;
          if (!relTokens.includes('noopener')) offenders.push(`${page.slice(ROOT.length + 1)}: ${href}`);
        }
        if (/\btarget="_blank"/.test(tag) && !relTokens.includes('noopener')) {
          offenders.push(`${page.slice(ROOT.length + 1)} target=_blank without noopener: ${tag}`);
        }
      }
    }
    expect(externalCount).toBeGreaterThan(0);
    expect(offenders).toEqual([]);
  });
});

describe('no secrets or env files tracked (Task 7)', () => {
  test('git ls-files contains no .env (except .env.example), keys, or credential files', () => {
    const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean);
    expect(tracked.length).toBeGreaterThan(0);
    const offenders = tracked.filter((p) => {
      const base = p.split('/').pop() ?? p;
      if (base === '.env.example') return false;
      return (
        /(^|\/)\.env($|\.)/.test(p) ||
        /\.pem$/.test(base) ||
        /\.key$/.test(base) ||
        base === '.netrc' ||
        /(^|\/)credentials($|\.)/i.test(p) ||
        /(^|\/)secrets?\//.test(p)
      );
    });
    expect(offenders).toEqual([]);
  });

  test('.gitignore keeps env files out of the tree', () => {
    const gitignore = readRoot('.gitignore');
    expect(gitignore).toMatch(/^\.env\*?$/m);
    expect(gitignore).toMatch(/^\.env\./m);
  });
});

describe('?debug=1 markers absent from production build output (Task 7)', () => {
  test('no debug readout markers anywhere in dist text output', () => {
    const markers = ['data-sim-debug-readout', 'sim-debug-readout', 'Frame p95', '?debug=1'];
    const files = walkFiles(DIST, (n) => /\.(html|js|css|json|xml|txt)$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    const offenders: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const marker of markers) {
        if (text.includes(marker)) offenders.push(`${file.slice(ROOT.length + 1)}: ${marker}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
