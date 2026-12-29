import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');

const read = (rel: string): string => {
  const path = join(DIST, rel);
  expect(existsSync(path), `${rel} should exist in dist/`).toBe(true);
  return readFileSync(path, 'utf8');
};

const LEARN_SLUGS = [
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

describe('landing page', () => {
  test('contains both CTA hrefs', () => {
    const html = read('index.html');
    // 2026-12-29: hero actions are Start learning (/learn/guided/) and
    // Enter the sandbox (/sandbox/); the example-train hero link is gone.
    expect(html).toContain('href="/learn/guided/"');
    expect(html).toContain('href="/sandbox/"');
    expect(html).not.toContain('href="/sandbox/?train=example"');
    expect(html).toContain('>Horology</h1>');
    expect(html).toContain(
      'Horology is the study of timekeeping devices. This site is an',
    );
    expect(html).toContain('The sections below cover horology, from watch mechanics to the history of watches.');
    expect(html).not.toContain('The example train starts paused.');
    expect(html).not.toContain('Three small steps');
    expect(html).not.toContain('Or start with the textbook');
    expect(html).not.toContain('Seven hundred years');
    expect(html).toContain('Meet the brands');
    expect(html).toContain('property="og:image" content="https://clockwork.williamgalvin.me/og.png"');
    expect(existsSync(join(DIST, 'og.png')), 'og.png in dist/').toBe(true);
    expect(html).toContain('Built with ❤️ by William Galvin');
  });
});

describe('learn part pages', () => {
  test('pallet-fork page exists with Try it deep link', () => {
    const html = read('learn/parts/pallet-fork/index.html');
    expect(html).toContain('Try it');
    expect(html).toContain('href="/sandbox?part=pallet-fork"');
    expect(html).toContain('href="/sandbox?train=example&amp;part=pallet-fork"');
  });

  test('hairspring page contains 1795', () => {
    const html = read('learn/parts/hairspring/index.html');
    expect(html).toContain('1795');
  });

  test('all 13 part pages exist, each with its Try it link', () => {
    for (const slug of LEARN_SLUGS) {
      const html = read(`learn/parts/${slug}/index.html`);
      if (slug === 'going-train') {
        expect(html).toContain('href="/sandbox?train=example"');
      } else {
        expect(html).toContain(`href="/sandbox?part=${slug}"`);
      }
    }
  });

  test('every part page shows its reference image and the asset resolves in dist', () => {
    for (const slug of LEARN_SLUGS) {
      const html = read(`learn/parts/${slug}/index.html`);
      expect(html).toContain(`src="/assets/learn/${slug}.png"`);
      expect(existsSync(join(DIST, `assets/learn/${slug}.png`)), `${slug} image in dist/`).toBe(true);
      expect(existsSync(join(ROOT, `public/assets/learn/${slug}.png`)), `${slug} image in public/`).toBe(true);
    }
  });

  test('part template blocks appear in spec order', () => {
    const html = read('learn/parts/pallet-fork/index.html');
    const headings = [
      'What it does',
      'How it connects',
      'In the simulator',
      'Key numbers',
      'History',
      'Try it',
      'See also',
    ];
    const positions = headings.map((h) => html.indexOf(h));
    for (const [i, pos] of positions.entries()) {
      expect(pos, headings[i]).toBeGreaterThanOrEqual(0);
    }
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  test('key numbers are generated for a geared part', () => {
    const html = read('learn/parts/centre-wheel/index.html');
    expect(html).toContain('80');
    expect(html).toContain('12');
  });

  test('key numbers render as a semantic table on part pages', () => {
    const html = read('learn/parts/centre-wheel/index.html');
    expect(html).toMatch(
      /<table class="key-numbers" aria-labelledby="part-key-numbers-heading"/,
    );
    expect(html).toMatch(/<th scope="row"[^>]*>Wheel<\/th>/);
    expect(html).toMatch(/<td[^>]*>80 teeth<\/td>/);
    expect(html).toMatch(/<th scope="row"[^>]*>Pinion<\/th>/);
    expect(html).toMatch(/<td[^>]*>12 leaves<\/td>/);
    expect(html).toMatch(/<th scope="row"[^>]*>per turn \(canonical\)<\/th>/);
    expect(html).toMatch(/<td[^>]*>1 hour<\/td>/);
    expect(html).not.toContain('key-numbers-list');
  });

  test('key numbers split packed non-geared lines into table rows', () => {
    const html = read('learn/parts/pallet-fork/index.html');
    expect(html).toMatch(/<th scope="row"[^>]*>Pallet span<\/th>/);
    expect(html).toMatch(/<td[^>]*>60° \(2½ teeth\)<\/td>/);
    expect(html).toMatch(/<td[^>]*>≈52°<\/td>/);
  });

  test('unparseable key numbers keep the list fallback', () => {
    const dial = read('learn/parts/dial/index.html');
    expect(dial).toContain('class="key-numbers-list"');
    expect(dial).toContain('None. Sits on the Dial and hands layer.');
    expect(dial).not.toContain('<table class="key-numbers"');
    const hairspring = read('learn/parts/hairspring/index.html');
    expect(hairspring).toContain('class="key-numbers-list"');
    expect(hairspring).toContain('overcoil invented 1795');
  });

  test('prev/next follows reading order', () => {
    const html = read('learn/parts/pallet-fork/index.html');
    expect(html).toContain('href="/learn/parts/escape-wheel/"');
    expect(html).toContain('href="/learn/parts/balance-wheel/"');
  });
});

describe('learn index and timeline', () => {
  test('learn index offers the guided path and links to the parts reference page', () => {
    const html = read('learn/index.html');
    expect(html).toContain('href="/learn/guided/"');
    expect(html).toContain('Work through a complete movement');
    expect(html).toContain('href="/learn/parts/"');
    expect(html).toContain('Look up an individual part');
  });

  test('learn hub lists every way to learn', () => {
    const html = read('learn/index.html');
    expect(html).toContain('id="ways-to-learn-heading"');
    expect(html).toContain('>Ways to learn</h2>');
    for (const href of [
      'href="/learn/guided/"',
      'href="/learn/parts/"',
      'href="/learn/timeline/"',
      'href="/learn/types/"',
      'href="/learn/timepieces/"',
      'href="/learn/standards/"',
    ]) {
      expect(html).toContain(href);
    }
    expect(html.indexOf('Ways to learn')).toBeGreaterThan(-1);
    // The grouped parts list lives on its own page, not on the landing page.
    expect(html).not.toContain('id="watch-movements-heading"');
  });

  test('guided index links to the overview and every step', () => {
    const html = read('learn/guided/index.html');
    expect(html).toContain('href="/learn/guided/overview/"');
    for (const slug of LEARN_SLUGS) {
      expect(html).toContain(`href="/learn/guided/${slug}/"`);
    }
  });

  test('guided step page carries step number, recall, try-it and reference link', () => {
    const html = read('learn/guided/centre-wheel/index.html');
    expect(html).toContain('Step 2 of 13 in the guided path');
    expect(html).toContain('Flashcard:');
    expect(html).toContain('Show answer');
    expect(html).toContain('Hide answer');
    expect(html).toContain('How many times does the centre arbor turn per barrel turn?');
    expect(html).toContain('href="/sandbox?part=centre-wheel"');
    expect(html).toContain('href="/learn/parts/centre-wheel/"');
    expect(html).toContain('Next: Continue to the third wheel');
  });

  test('part pages cross-link into the guided path', () => {
    const html = read('learn/parts/pallet-fork/index.html');
    expect(html).toContain('href="/learn/guided/pallet-fork/"');
    expect(html).toContain('Step 7 in the guided path');
  });

  test('parts reference page links to every part', () => {
    const html = read('learn/parts/index.html');
    expect(html).toContain('id="watch-movements-heading"');
    for (const slug of LEARN_SLUGS) {
      expect(html).toContain(`href="/learn/parts/${slug}/"`);
    }
  });

  test('timeline carries every history anchor referenced by seeAlso', () => {
    const html = read('learn/timeline/index.html');
    const anchors = [
      'c-1400-1430-mainspring-barrel',
      '15th-century-mainspring-barrel',
      'late-17th-century-centre-wheel',
      'late-17th-century-dial',
      'late-17th-century-hands',
      'late-13th-century-escape-wheel',
      'c-1754-1756-escape-wheel',
      'c-1754-1756-pallet-fork',
      '1675-balance-wheel',
      '2006-balance-wheel',
      '1675-hairspring',
      '1795-hairspring',
      '1704-bridges-and-cocks',
      '1934-bridges-and-cocks',
      '1704-mainplate-and-jewels',
      '1902-mainplate-and-jewels',
      '1934-pallet-fork',
    ];
    for (const anchor of anchors) {
      expect(html).toContain(`id="${anchor}"`);
    }
    expect(html).toContain('1795');
    const sourceCount = html.split('Source for ').length - 1;
    expect(sourceCount).toBeGreaterThanOrEqual(11);
  });

  test('timeline carries the full-history entries with their ids', () => {
    const html = read('learn/timeline/index.html');
    for (const id of [
      '1656-huygens-pendulum-clock',
      '1759-harrison-h4',
      '1801-breguet-tourbillon',
      '1810-first-wristwatch-claims',
      '1960-bulova-accutron',
      '1969-seiko-quartz-astron',
    ]) {
      expect(html).toContain(`id="${id}"`);
    }
    for (const s of ['tourbillon', 'pendulum', 'H4', 'Accutron', 'Quartz Astron', '1960', '1969']) {
      expect(html).toContain(s);
    }
    const sourceCount = html.split('Source for ').length - 1;
    expect(sourceCount).toBeGreaterThanOrEqual(17);
  });

  test('timeline uses a spine layout with no date-chip cluster', () => {
    const html = read('learn/timeline/index.html');
    expect(html).not.toContain('date-chip');
    expect(html).not.toContain('date-index');
    expect(html).toContain('class="timeline-spine"');
    expect(html).toContain('The spacing is even, not to scale.');
    const labelCount = html.split('class="entry-date"').length - 1;
    expect(labelCount).toBe(17);
  });

  test('timeline heading and landing teaser carry no numeral', () => {
    const html = read('learn/timeline/index.html');
    const landing = read('index.html');
    expect(html).toContain('Dates in the history of the movement');
    expect(html.toLowerCase()).not.toContain('eleven');
    expect(landing).not.toContain('Eleven dates');
    expect(landing).toContain('>Learn more</h2>');
    expect(landing).not.toContain('>Dates in the history of the movement</h2>');
  });

  test('timeline images resolve in public and dist, behind More information disclosures', () => {
    const html = read('learn/timeline/index.html');
    const dir = join(ROOT, 'src/content/timeline');
    let photoCount = 0;
    let partCount = 0;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const text = readFileSync(join(dir, file), 'utf8');
      const photo = text.match(/type:\s*"photo"\s*\n\s*src:\s*"([^"]+)"/);
      if (photo) {
        photoCount += 1;
        const src = photo[1];
        expect(html, `${file}: timeline photo ${src}`).toContain(`src="${src}"`);
        expect(existsSync(join(ROOT, `public${src}`)), `${src} in public/`).toBe(true);
        expect(existsSync(join(DIST, src.slice(1))), `${src} in dist/`).toBe(true);
      }
      const part = text.match(/type:\s*"part"\s*\n\s*slug:\s*"([^"]+)"/);
      if (part) {
        partCount += 1;
        const slug = part[1];
        expect(html, `${file}: timeline figure for ${slug}`).toContain(
          `src="/assets/learn/${slug}.png"`,
        );
        expect(existsSync(join(ROOT, `public/assets/learn/${slug}.png`)), `${slug} in public/`).toBe(true);
        expect(existsSync(join(DIST, `assets/learn/${slug}.png`)), `${slug} in dist/`).toBe(true);
      }
      expect(/type:\s*"diagram"/.test(text), `${file}: no crude diagram entries remain`).toBe(false);
    }
    expect(photoCount).toBeGreaterThanOrEqual(10);
    expect(partCount).toBeGreaterThanOrEqual(1);
    // Every card carries exactly one More information disclosure.
    const detailsCount = html.split('class="entry-more"').length - 1;
    expect(detailsCount).toBe(17);
    expect(html.split('More information').length - 1).toBeGreaterThanOrEqual(17);
    // The old simulator statements are gone everywhere.
    expect(html).not.toContain('Rendered in this simulator.');
    expect(html).not.toContain('as rendered in this simulator');
    expect(html).not.toContain('Diagram. Not to scale.');
    // Innovation-name headings, not bare years.
    for (const heading of ['The verge escapement', 'The mainspring', 'The silicon hairspring', 'Mudge’s lever escapement'.replace('’', "'")]) {
      expect(html).toContain(heading);
    }
  });

  test('search index builds with expected routes and the header carries the search affordance', () => {
    const indexPath = join(DIST, 'search-index.json');
    expect(existsSync(indexPath), 'search-index.json in dist/').toBe(true);
    const entries = JSON.parse(readFileSync(indexPath, 'utf8')) as Array<{ title: string; href: string; group: string; snippet: string }>;
    expect(entries.length).toBeGreaterThanOrEqual(50);
    const hrefs = new Set(entries.map((e) => e.href));
    for (const href of ['/', '/sandbox', '/learn/', '/learn/parts/hairspring/', '/learn/timeline/', '/learn/guided/hairspring/', '/learn/types/', '/learn/timepieces/', '/learn/standards/', '/brands/']) {
      expect(hrefs.has(href), `search index carries ${href}`).toBe(true);
    }
    // A "hairspring" query over title+group+snippet surfaces the hairspring page.
    const hits = entries.filter((e) => `${e.title} ${e.group} ${e.snippet}`.toLowerCase().includes('hairspring'));
    expect(hits.some((e) => e.href === '/learn/parts/hairspring/')).toBe(true);
    const html = read('index.html');
    expect(html).toContain('id="site-search-toggle"');
    expect(html).toContain('aria-controls="site-search-panel"');
    expect(html).toContain('id="site-search-panel"');
    expect(html).toContain('/scripts/site-search.js');
  });
});

describe('learn type pages', () => {
  const TYPE_SLUGS = [
    'sundials',
    'water-clocks',
    'mechanical-verge',
    'pendulum-clocks',
    'balance-wheel',
    'quartz-clocks',
    'atomic-clocks',
  ];

  test('hub exists, links every type in order, and Learn index links the hub', () => {
    const hub = read('learn/types/index.html');
    let last = -1;
    for (const slug of TYPE_SLUGS) {
      const href = `href="/learn/types/${slug}/"`;
      const pos = hub.indexOf(href);
      expect(pos, slug).toBeGreaterThan(last);
      last = pos;
    }
    const learn = read('learn/index.html');
    expect(learn).toContain('href="/learn/types/"');
  });

  test('every type page exists with sourced history and a credited photo', () => {
    for (const slug of TYPE_SLUGS) {
      const html = read(`learn/types/${slug}/index.html`);
      expect(html, slug).toContain('What it keeps time by');
      expect(html, slug).toContain('A known example');
      expect(html, slug).toContain('Source');
      expect(html, slug).toContain(`src="/assets/types/${slug}.jpg"`);
      expect(html, slug).toContain('Credit:');
      expect(existsSync(join(DIST, `assets/types/${slug}.jpg`)), `${slug} image in dist`).toBe(true);
      expect(existsSync(join(ROOT, `public/assets/types/${slug}.jpg`)), `${slug} image in public`).toBe(true);
    }
  });

  test('balance-wheel type page links the example train; atomic page carries the caesium figure', () => {
    const balance = read('learn/types/balance-wheel/index.html');
    expect(balance).toContain('href="/sandbox?train=example"');
    expect(balance).toContain('href="/learn/parts/balance-wheel/"');
    const atomic = read('learn/types/atomic-clocks/index.html');
    expect(atomic).toContain('9 192 631 770');
    expect(atomic).toContain('Receiving atomic time is not generating it');
  });

  test('type pages have no em dashes', () => {
    for (const slug of TYPE_SLUGS) {
      const html = read(`learn/types/${slug}/index.html`);
      expect(html.includes('—'), slug).toBe(false);
    }
    expect(read('learn/types/index.html').includes('—')).toBe(false);
  });
});

const TIMEPIECE_SLUGS = [
  'harrison-h4',
  'breguet-tourbillon',
  'cartier-santos',
  'rolex-oyster',
  'jaeger-lecoultre-reverso',
  'longines-hour-angle',
  'omega-speedmaster',
  'seiko-quartz-astron-35sq',
];

// Exact built headings, aligned with TIMEPIECE_SLUGS (year order 1759..1969).
const TIMEPIECE_HEADINGS = [
  'Harrison H4 marine timekeeper (1759)',
  'Breguet tourbillon patent (1801)',
  'Cartier Santos (1904)',
  'Rolex Oyster (1926)',
  'Jaeger-LeCoultre Reverso (1931)',
  'Longines Lindbergh Hour Angle watch (1931)',
  'Omega Speedmaster (1965 and 1969)',
  'Seiko Quartz Astron 35SQ (25 December 1969)',
];

describe('notable timepieces', () => {
  test('page exists with all eight anchors and headings', () => {
    const html = read('learn/timepieces/index.html');
    for (const slug of TIMEPIECE_SLUGS) {
      expect(html).toContain(`id="${slug}"`);
    }
    for (const heading of TIMEPIECE_HEADINGS) {
      expect(html).toContain(heading);
    }
  });

  test('entries are on the page in chronological order (1759 to 1969)', () => {
    const html = read('learn/timepieces/index.html');
    const positions = TIMEPIECE_HEADINGS.map((h) => html.indexOf(h));
    for (const [i, pos] of positions.entries()) {
      expect(pos, TIMEPIECE_HEADINGS[i]).toBeGreaterThanOrEqual(0);
    }
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  test('every entry shows its image and the asset exists in dist and public', () => {
    const html = read('learn/timepieces/index.html');
    for (const slug of TIMEPIECE_SLUGS) {
      expect(html).toContain(`src="/assets/timepieces/${slug}.webp"`);
      expect(existsSync(join(DIST, `assets/timepieces/${slug}.webp`)), `${slug} image in dist/`).toBe(true);
      expect(existsSync(join(ROOT, `public/assets/timepieces/${slug}.webp`)), `${slug} image in public/`).toBe(true);
    }
    // Eight entry photographs plus eight decorative rail thumbnails
    // reusing the same assets.
    expect(html.match(/src="\/assets\/timepieces\/[^"]+"/g) ?? []).toHaveLength(16);
  });

  test('quick-jump rail links every entry by anchor with a decorative thumbnail', () => {
    const html = read('learn/timepieces/index.html');
    expect(html).toContain('data-quick-jump');
    expect(html).toContain('aria-label="Timepiece dates"');
    for (const slug of TIMEPIECE_SLUGS) {
      expect(html).toContain(`href="#${slug}" data-target="${slug}"`);
    }
    const thumbs = html.match(/<img class="quick-jump-thumb"[^>]*>/g) ?? [];
    expect(thumbs).toHaveLength(8);
    for (const thumb of thumbs) {
      expect(thumb).toContain('alt=""');
    }
  });

  test('every entry has at least one https source link with rel="noopener"', () => {
    const html = read('learn/timepieces/index.html');
    const sourceLinks = html.match(/href="https:\/\/[^"]+"[^>]*rel="noopener"[^>]*>Source:/g) ?? [];
    expect(sourceLinks.length).toBeGreaterThanOrEqual(8);
    // Per entry: the segment from its anchor to the next anchor carries a source link.
    const anchorPositions = TIMEPIECE_SLUGS.map((slug) => html.indexOf(`id="${slug}"`));
    for (const [i, slug] of TIMEPIECE_SLUGS.entries()) {
      const end = i + 1 < anchorPositions.length ? anchorPositions[i + 1] : html.length;
      const segment = html.slice(anchorPositions[i], end);
      expect(segment, slug).toMatch(/href="https:\/\/[^"]+"[^>]*rel="noopener"[^>]*>Source:/);
    }
  });

  test('every figcaption carries a credit, and its footer carries the licence and source-page links', () => {
    const html = read('learn/timepieces/index.html');
    const captions = html.match(/<figcaption[^>]*>.*?<\/figcaption>/gs) ?? [];
    expect(captions).toHaveLength(8);
    for (const caption of captions) {
      expect(caption).not.toContain('href=');
    }
    const anchorPositions = TIMEPIECE_SLUGS.map((slug) => html.indexOf(`id="${slug}"`));
    for (const [i, slug] of TIMEPIECE_SLUGS.entries()) {
      const end = i + 1 < anchorPositions.length ? anchorPositions[i + 1] : html.length;
      const segment = html.slice(anchorPositions[i], end);
      expect(segment, slug).toMatch(
        /href="https:\/\/creativecommons\.org\/[^"]+"[^>]*rel="noopener"[^>]*>[^<]+ licence for this photograph<\/a>/,
      );
      expect(segment, slug).toMatch(
        /href="https:\/\/commons\.wikimedia\.org\/[^"]+"[^>]*rel="noopener"[^>]*>[^<]+<\/a>/,
      );
      expect(segment, slug).toContain('Photograph:');
    }
  });

  test("every entry's facts line is its last content paragraph (styled as footer meta)", () => {
    const html = read('learn/timepieces/index.html');
    const anchorPositions = TIMEPIECE_SLUGS.map((slug) => html.indexOf(`id="${slug}"`));
    for (const [i, slug] of TIMEPIECE_SLUGS.entries()) {
      const end = i + 1 < anchorPositions.length ? anchorPositions[i + 1] : html.length;
      const segment = html.slice(anchorPositions[i], end);
      const factsAt = segment.indexOf('<strong>Facts:</strong>');
      expect(factsAt, slug).toBeGreaterThanOrEqual(0);
      const afterFacts = segment.slice(factsAt);
      expect(afterFacts, slug).not.toMatch(/<p>/);
    }
  });

  test('landing, Learn index and timeline each link to the timepieces page', () => {
    expect(read('index.html')).toContain('href="/learn/timepieces/"');
    expect(read('learn/index.html')).toContain('href="/learn/timepieces/"');
    expect(read('learn/timeline/index.html')).toContain('href="/learn/timepieces/"');
  });

  test('sitemap contains the timepieces page', () => {
    const xml = read('sitemap.xml');
    expect(xml).toContain('/learn/timepieces/');
  });
});

const BRAND_SLUGS = [
  'vacheron-constantin',
  'breguet',
  'longines',
  'jaeger-lecoultre',
  'patek-philippe',
  'cartier',
  'omega',
  'tag-heuer',
  'audemars-piguet',
  'seiko',
  'rolex',
  'citizen',
];

describe('watch brands', () => {
  test('header nav links to Brands from the landing page', () => {
    const html = read('index.html');
    expect(html).toContain('href="/brands/"');
    expect(html).toContain('>Brands</a>');
  });

  test('index links every brand in founding order with its logo asset', () => {
    const html = read('brands/index.html');
    expect(html).toContain('>Watch brands</h1>');
    let last = -1;
    for (const slug of BRAND_SLUGS) {
      const href = `href="/brands/${slug}/"`;
      const pos = html.indexOf(href);
      expect(pos, slug).toBeGreaterThan(last);
      last = pos;
    }
    const logoSrcs = html.match(/src="\/assets\/brands\/[^"]+"/g) ?? [];
    expect(logoSrcs).toHaveLength(12);
    for (const slug of BRAND_SLUGS) {
      const file = readdirSync(join(DIST, 'assets/brands')).find((f) =>
        f.startsWith(slug),
      );
      expect(file, slug).toBeDefined();
      expect(existsSync(join(ROOT, `public/assets/brands/${file}`)), `${slug} logo in public/`).toBe(true);
    }
  });

  test('every brand page exists with facts, sources and a credited logo', () => {
    for (const slug of BRAND_SLUGS) {
      const html = read(`brands/${slug}/index.html`);
      expect(html, slug).toContain('Movements made in-house');
      expect(html, slug).toContain('Known for');
      expect(html, slug).toMatch(/href="https:\/\/[^"]+"[^>]*rel="noopener"/);
      expect(html, slug).toContain('Source page');
      expect(html.includes('—'), slug).toBe(false);
    }
  });

  test('Rolex page carries its founding and in-house line; Longines is marked not in-house', () => {
    const rolex = read('brands/rolex/index.html');
    expect(rolex).toContain('1905');
    expect(rolex).toContain('Yes. Integrated manufacture');
    const longines = read('brands/longines/index.html');
    expect(longines).toContain('No. Movements are made for Longines by ETA');
  });

  test('sitemap lists the brands index and every brand page', () => {
    const xml = read('sitemap.xml');
    expect(xml).toContain('/brands/');
    for (const slug of BRAND_SLUGS) {
      expect(xml).toContain(`/brands/${slug}/`);
    }
  });
});

describe('watch model encyclopedia', () => {
  test('index groups models by brand and links the model page', () => {
    const html = read('watches/index.html');
    expect(html).toContain('>Watch models</h1>');
    expect(html).toContain('href="/watches/omega/"');
    expect(html).toContain('href="/watches/omega/speedmaster-professional/"');
    expect(html).toContain('Omega Speedmaster Professional');
    expect(html).toContain('Chronograph');
  });

  test('brand-with-models page lists its models and links brand facts', () => {
    const html = read('watches/omega/index.html');
    expect(html).toContain('Omega models');
    expect(html).toContain('href="/watches/omega/speedmaster-professional/"');
    expect(html).toContain('href="/brands/omega/"');
    expect(html).toContain('src="/assets/brands/omega.png"');
  });

  test('model detail renders facts, movement, case, variants, image credit and sources', () => {
    const html = read('watches/omega/speedmaster-professional/index.html');
    expect(html).toContain('Omega Speedmaster Professional');
    for (const label of [
      'Facts',
      'Introduced',
      'Intended use',
      'Current references',
      'Why it exists',
      'Innovations',
      'Movement',
      'Calibre',
      '3861',
      'Case',
      'Variants',
      'Sources',
      'Where to read next',
    ]) {
      expect(html, label).toContain(label);
    }
    expect(html).toContain('src="/assets/models/omega/speedmaster-professional.webp"');
    expect(
      existsSync(join(DIST, 'assets/models/omega/speedmaster-professional.webp')),
      'model image in dist/',
    ).toBe(true);
    expect(
      existsSync(join(ROOT, 'public/assets/models/omega/speedmaster-professional.webp')),
      'model image in public/',
    ).toBe(true);
    // Image credit and licence are linked; the related timepiece resolves.
    expect(html).toContain('href="https://creativecommons.org/licenses/by-sa/2.0"');
    expect(html).toContain('CC BY-SA 2.0');
    expect(html).toContain('href="/learn/timepieces/#omega-speedmaster"');
    expect(html).toContain('href="/brands/omega/"');
    expect(html).not.toContain('TBD');
    expect(html.includes('—')).toBe(false);
  });

  test('sitemap lists the watches index, brand and model pages', () => {
    const xml = read('sitemap.xml');
    expect(xml).toContain('/watches/');
    expect(xml).toContain('/watches/omega/');
    expect(xml).toContain('/watches/omega/speedmaster-professional/');
  });
});

describe('watch types by function', () => {
  const WATCH_TYPE_SLUGS = ['dive-watches', 'gmt', 'chronographs', 'pilot-field', 'reversible'];

  test('hub is an icon-tile grid linking to each type page, keeping legacy anchors', () => {
    const html = read('learn/watch-types/index.html');
    for (const slug of WATCH_TYPE_SLUGS) {
      expect(html).toContain(`href="/learn/watch-types/${slug}/"`);
      expect(html).toContain(`id="${slug}"`);
    }
    expect(html).not.toContain('/learn/watch-types/dive-watches.webp');
  });

  test('each type has its own page with its researched entry', () => {
    const html = read('learn/watch-types/dive-watches/index.html');
    expect(html).toContain('Dive watches');
    expect(html).toContain('Defining characteristics');
    expect(html).toContain('href="/learn/watch-types/gmt/"');
    expect(html).toContain('width="900"');
    expect(html).toContain('height="1200"');
    for (const slug of ['gmt', 'chronographs', 'pilot-field', 'reversible']) {
      expect(existsSync(join(DIST, `learn/watch-types/${slug}/index.html`))).toBe(true);
    }
  });

  test('sitemap lists every watch type page', () => {
    const xml = read('sitemap.xml');
    for (const slug of WATCH_TYPE_SLUGS) {
      expect(xml).toContain(`/learn/watch-types/${slug}/`);
    }
  });
});

describe('sitemap and 404', () => {
  test('404 page exists at dist/404.html', () => {
    const html = read('404.html');
    expect(html).toContain('Page not found.');
  });

  test('sitemap lists all routes', () => {
    const xml = read('sitemap.xml');
    expect(xml).toContain('/learn/parts/');
    expect(xml).toContain('/learn/parts/pallet-fork');
    expect(xml).toContain('/learn/timeline');
    expect(xml).toContain('/learn/types/');
    expect(xml).toContain('/learn/types/atomic-clocks');
    expect(xml).toContain('/sandbox/');
    for (const slug of LEARN_SLUGS) {
      expect(xml).toContain(`/learn/parts/${slug}`);
    }
  });
});
