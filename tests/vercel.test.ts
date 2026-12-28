import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const readRoot = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');

describe('vercel.json production config (Task 13 Step 1)', () => {
  test('CSP default-src self, cleanUrls, trailing-slash policy', () => {
    const cfg = JSON.parse(readRoot('vercel.json'));
    expect(cfg.cleanUrls).toBe(true);
    // Internal hrefs, canonicals and sitemap locs all carry trailing
    // slashes, so the deployed site must serve them without a redirect.
    expect(cfg.trailingSlash).toBe(true);
    // The simulator's old route 301s to its Sandbox rebrand (the uglify
    // alias page still serves locally and for non-Vercel previews).
    expect(cfg.redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: '/simulator', destination: '/sandbox/', permanent: true }),
        expect.objectContaining({ source: '/simulator/', destination: '/sandbox/', permanent: true }),
      ]),
    );
    const headerValues: Record<string, string> = {};
    for (const entry of cfg.headers ?? []) {
      for (const h of entry.headers ?? []) headerValues[h.key] = h.value;
    }
    expect(headerValues['Content-Security-Policy']).toContain("default-src 'self'");
  });

  test('hashed assets immutable, HTML must-revalidate', () => {
    const cfg = JSON.parse(readRoot('vercel.json'));
    const bySource = new Map<string, string>();
    for (const entry of cfg.headers ?? []) {
      const cc = (entry.headers ?? []).find((h: { key: string }) => h.key === 'Cache-Control');
      if (cc) bySource.set(entry.source, cc.value);
    }
    expect(bySource.get('/_astro/(.*)')).toContain('immutable');
    expect(bySource.get('/(.*)')).toContain('must-revalidate');
    // public/ asset and font filenames are not content-hashed, so they
    // must revalidate instead of being cached immutably for a year.
    expect(bySource.get('/assets/(.*)')).not.toContain('immutable');
    expect(bySource.get('/fonts/(.*)')).not.toContain('immutable');
  });
});

describe('no innerHTML sinks for params (Task 13 Step 1)', () => {
  test('src has no innerHTML/outerHTML/insertAdjacentHTML/document.write sinks', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = join(dir, e.name);
        return e.isDirectory() ? walk(p) : /\.(ts|astro|mjs)$/.test(e.name) ? [p] : [];
      });
    const offenders: string[] = [];
    for (const file of walk(join(ROOT, 'src'))) {
      const text = readFileSync(file, 'utf8');
      if (/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write/.test(text)) {
        offenders.push(file.slice(ROOT.length + 1));
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('all internal links relative in dist Learn pages (Task 13 Step 1)', () => {
  test('every external href in dist Learn pages is a source link with rel=noopener', () => {
    const learnDir = join(DIST, 'learn');
    const pages: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.html')) pages.push(p);
      }
    };
    walk(learnDir);
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      const html = readFileSync(page, 'utf8');
      for (const m of html.matchAll(/<a\b[^>]*>/g)) {
        const href = m[0].match(/\bhref="(https?:\/\/[^"]+)"/)?.[1];
        if (href) {
          expect(m[0], `${page} external link lacks rel=noopener: ${href}`).toContain('rel="noopener"');
        }
      }
      // internal anchor links must not be absolute http(s) to the site
      // domain (canonical/OG URLs are absolute by design now that a real
      // domain is configured, and live in <link>/<meta>, not <a>)
      expect(html).not.toMatch(/<a\b[^>]*href="https?:\/\/[^"]*(\/learn\/|\/sandbox|\/simulator)/);
    }
  });
});

describe('README production project record (Task 13 Steps 3-4)', () => {
  test('README exists and records production wiring', () => {
    const path = join(ROOT, 'README.md');
    expect(existsSync(path), 'README.md should exist').toBe(true);
    const readme = readFileSync(path, 'utf8');
    expect(readme).toContain('main');
    expect(readme.toLowerCase()).toContain('deployment protection');
    expect(readme.toLowerCase()).toContain('first deployment');
    expect(readme.toLowerCase()).toContain('production');
    expect(readme).toContain('site.config.ts');
    expect(readme).toContain('clockwork.williamgalvin.me');
    expect(readme.toLowerCase()).toContain('git integration');
  });
});

describe('domain single source (Task 13)', () => {
  test('site.config.ts holds the clockwork domain as the single source', () => {
    expect(readRoot('site.config.ts')).toContain("'clockwork.williamgalvin.me'");
  });
});

describe('user test protocol doc (Task 13 Step 3)', () => {
  test('docs/qa/user-test-protocol.md states the 3-of-4 protocol', () => {
    const path = join(ROOT, 'docs/qa/user-test-protocol.md');
    expect(existsSync(path), 'user-test-protocol.md should exist').toBe(true);
    const doc = readFileSync(path, 'utf8');
    expect(doc).toContain('3 of 4');
    expect(doc.toLowerCase()).toContain('unmoderated');
    expect(doc.toLowerCase()).toContain('barrel');
    expect(doc).toContain('3 minutes');
    expect(doc.toLowerCase()).toContain('caption');
    expect(doc.toLowerCase()).toContain('spec iteration');
  });
});
