import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');

const PART_SLUGS = [
  'mainspring-barrel',
  'centre-wheel',
  'third-wheel',
  'fourth-wheel',
  'going-train',
  'escape-wheel',
  'pallet-fork',
  'balance-wheel',
  'hairspring',
  'bridges-and-cocks',
  'mainplate-and-jewels',
  'dial',
  'hands',
];

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name === 'index.html' ? [path] : [];
  });
}

/** Route for a dist index.html, e.g. dist/learn/parts/dial/index.html -> /learn/parts/dial/ */
function routeOf(file: string): string {
  const dir = relative(DIST, file).replace(/index\.html$/, '');
  return dir ? `/${dir}` : '/';
}

function routeKey(pathname: string): string {
  if (pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

const files = htmlFiles(DIST);
const htmlByRoute = new Map(files.map((file) => [routeOf(file), readFileSync(file, 'utf8')]));
const idsByRoute = new Map(
  [...htmlByRoute].map(([route, html]) => [
    route,
    new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
  ]),
);

function checkHref(fromRoute: string, rawHref: string, problems: string[]): void {
  const href = rawHref.replace(/&amp;/g, '&');
  if (!href || /^(https?:)?\/\//.test(href) || href.startsWith('mailto:')) return;

  const url = new URL(href, `http://local${fromRoute}`);
  if (url.origin !== 'http://local') return;

  // Simulator deep links: ?part= must be a known part, ?train=example only.
  if (url.pathname === '/simulator' || url.pathname === '/simulator/') {
    for (const part of url.searchParams.getAll('part')) {
      if (!PART_SLUGS.includes(part)) {
        problems.push(`${fromRoute}: simulator ?part=${part} is not a known part`);
      }
    }
    for (const train of url.searchParams.getAll('train')) {
      if (train !== 'example') {
        problems.push(`${fromRoute}: simulator ?train=${train} is not "example"`);
      }
    }
  }

  // Asset hrefs (stylesheets, favicon) resolve to files in dist.
  if (/\.[a-z0-9]+$/i.test(url.pathname)) {
    if (!existsSync(join(DIST, url.pathname))) {
      problems.push(`${fromRoute}: href "${rawHref}" has no file in dist`);
    }
    return;
  }

  const targetRoute = routeKey(url.pathname);
  if (!htmlByRoute.has(targetRoute)) {
    problems.push(`${fromRoute}: href "${rawHref}" has no page at ${targetRoute}`);
    return;
  }
  if (url.hash) {
    const id = decodeURIComponent(url.hash.slice(1));
    if (!idsByRoute.get(targetRoute)?.has(id)) {
      problems.push(`${fromRoute}: href "${rawHref}" anchor #${id} missing on ${targetRoute}`);
    }
  }
}

describe('internal link integrity (dist)', () => {
  test('dist pages were built', () => {
    expect(files.length).toBeGreaterThan(40);
    expect(htmlByRoute.has('/')).toBe(true);
  });

  test('every internal href resolves to a page/file and every anchor to an id', () => {
    const problems: string[] = [];
    for (const [route, html] of htmlByRoute) {
      for (const match of html.matchAll(/href="([^"]+)"/g)) {
        checkHref(route, match[1], problems);
      }
    }
    expect(problems).toEqual([]);
  });

  test('every search-index href resolves with its anchor', () => {
    const searchIndex = JSON.parse(readFileSync(join(DIST, 'search-index.json'), 'utf8')) as {
      href: string;
    }[];
    const problems: string[] = [];
    for (const entry of searchIndex) {
      checkHref('(search-index)', entry.href, problems);
    }
    expect(problems).toEqual([]);
  });

  test('no orphan pages: every route is reachable from home by internal links', () => {
    const adjacency = new Map<string, Set<string>>();
    for (const [route, html] of htmlByRoute) {
      const targets = new Set<string>();
      for (const match of html.matchAll(/href="([^"]+)"/g)) {
        const href = match[1].replace(/&amp;/g, '&');
        if (!href.startsWith('/') || href.startsWith('//')) continue;
        const { pathname } = new URL(href, 'http://local');
        if (/\.[a-z0-9]+$/i.test(pathname)) continue;
        const key = routeKey(pathname);
        if (htmlByRoute.has(key)) targets.add(key);
      }
      adjacency.set(route, targets);
    }
    const seen = new Set(['/']);
    const queue = ['/'];
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const next of adjacency.get(current) ?? []) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    // /simulator/ is a canonical alias of /sandbox/ kept for old deep
    // links: intentionally not linked internally, not in the sitemap.
    const aliasRoutes = new Set(['/simulator/']);
    const orphans = [...htmlByRoute.keys()].filter(
      (route) => !seen.has(route) && !aliasRoutes.has(route),
    );
    expect(orphans).toEqual([]);
  });
});
