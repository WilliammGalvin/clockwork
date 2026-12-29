import { getCollection } from 'astro:content';
import { GUIDED_STEPS, READING_ORDER, STANDARD_ENTRIES, WATCH_TYPES_ORDER, standardEntryHref } from '../data/learn';
import type { APIRoute } from 'astro';

/** One searchable page. `snippet` carries the searchable text lines. */
interface SearchEntry {
  title: string;
  href: string;
  group: string;
  snippet: string;
}

const firstSentence = (text: string): string => {
  const normalised = text.replace(/\s+/g, ' ').trim();
  const match = normalised.match(/^[^.!?]*[.!?]/);
  return match ? match[0].trim() : normalised;
};

/**
 * Static site search index, emitted at build time to /search-index.json
 * and consumed client-side by public/scripts/site-search.js. No backend.
 */
export const GET: APIRoute = async () => {
  const [parts, intros, types, timepieces, timeline, brands, guides, models, watchTypes] = await Promise.all([
    getCollection('parts'),
    getCollection('intros'),
    getCollection('types'),
    getCollection('timepieces'),
    getCollection('timeline'),
    getCollection('brands'),
    getCollection('guides'),
    getCollection('models'),
    getCollection('watchTypes'),
  ]);
  const watchTypeBySlug = new Map(watchTypes.map((e) => [e.data.slug, e.data]));
  const orderedWatchTypes = WATCH_TYPES_ORDER.map((slug) => watchTypeBySlug.get(slug)).filter(Boolean);
  const brandNameBySlug = new Map(brands.map((e) => [e.data.slug, e.data.name]));

  const bySlug = new Map(parts.map((e) => [e.data.slug, e.data]));
  const orderedParts = READING_ORDER.map((slug) => bySlug.get(slug)).filter(Boolean);

  const entries: SearchEntry[] = [
    { title: 'Home', href: '/', group: 'Page', snippet: 'Horology, explained. Learn more about the watch movement and the sandbox.' },
    { title: 'Sandbox', href: '/sandbox', group: 'Page', snippet: 'Build a watch, piece by piece, in the interactive movement sandbox.' },
    { title: 'Learn', href: '/learn/', group: 'Learn', snippet: 'Ways to learn: guided path, parts reference, timeline, types of timekeeping device, notable timepieces and standards.' },
    { title: 'Parts reference', href: '/learn/parts/', group: 'Learn', snippet: 'Every part of a working movement, grouped by job.' },
    { title: 'Guided path', href: '/learn/guided/', group: 'Learn', snippet: 'Work through a complete movement, one part at a time.' },
    { title: 'Timeline', href: '/learn/timeline/', group: 'Learn', snippet: 'Dates in the history of the movement, each with its source.' },
    { title: 'Types of timekeeping device', href: '/learn/types/', group: 'Learn', snippet: 'Sundials to atomic clocks, grouped by the regulator that keeps count.' },
    { title: 'Notable timepieces', href: '/learn/timepieces/', group: 'Learn', snippet: 'Eight timepieces, each with its source.' },
    { title: 'Types of watch by function', href: '/learn/watch-types/', group: 'Learn', snippet: 'What makes a dive watch a dive watch, what a GMT is for, and why the Reverso flips.' },
    { title: 'Standards and certifications', href: '/learn/standards/', group: 'Learn', snippet: 'What ISO 6425, ISO 22810, COSC and Swiss Made actually require.' },
    { title: 'Supporting guides', href: '/learn/guides/', group: 'Learn', snippet: 'Short worked guides that sit beside the part pages. Start with gear ratios.' },
    { title: 'Brands', href: '/brands/', group: 'Page', snippet: 'Watch brands with their founding, home and claims checked against sources.' },
    ...orderedParts.map(
      (part): SearchEntry => ({
        title: part!.name,
        href: `/learn/parts/${part!.slug}/`,
        group: 'Parts reference',
        snippet: [part!.tier1, part!.role].filter(Boolean).join(' '),
      }),
    ),
    ...READING_ORDER.map(
      (slug): SearchEntry => ({
        title: `Introduction to the ${bySlug.get(slug)?.name ?? slug}`,
        href: `/learn/intro/${slug}/`,
        group: 'Part introductions',
        snippet: intros.find((e) => e.data.slug === slug)?.data.overview ?? '',
      }),
    ),
    ...GUIDED_STEPS.map(
      (step): SearchEntry => ({
        title: step.title,
        href: `/learn/guided/${step.slug}/`,
        group: 'Guided path',
        snippet: step.intro,
      }),
    ),
    ...[...timeline]
      .sort((a, b) => a.data.sortYear - b.data.sortYear || a.data.slug.localeCompare(b.data.slug))
      .map(
        (entry): SearchEntry => ({
          title: entry.data.heading,
          href: `/learn/timeline/#${entry.data.anchors[0] ?? entry.data.slug}`,
          group: 'Timeline',
          snippet: `${entry.data.dateLabel}. ${entry.data.text}`,
        }),
      ),
    ...types.map(
      (entry): SearchEntry => ({
        title: entry.data.name,
        href: `/learn/types/${entry.data.slug}/`,
        group: 'Types of timekeeping device',
        snippet: entry.data.summary,
      }),
    ),
    ...timepieces.map(
      (entry): SearchEntry => ({
        title: entry.data.name,
        href: `/learn/timepieces/#${entry.data.slug}`,
        group: 'Notable timepieces',
        snippet: `${entry.data.dateLabel}. ${firstSentence(entry.data.standfirst)}`,
      }),
    ),
    ...orderedWatchTypes.map(
      (entry): SearchEntry => ({
        title: entry!.name,
        href: `/learn/watch-types/#${entry!.slug}`,
        group: 'Watch types by function',
        snippet: firstSentence(entry!.standfirst),
      }),
    ),
    ...STANDARD_ENTRIES.map(
      (entry): SearchEntry => ({
        title: entry.name,
        href: standardEntryHref(entry.id),
        group: 'Standards and certifications',
        snippet: `${entry.appliesTo} ${firstSentence(entry.summary)}`,
      }),
    ),
    ...brands.map(
      (entry): SearchEntry => ({
        title: entry.data.name,
        href: `/brands/${entry.data.slug}/`,
        group: 'Brands',
        snippet: `${entry.data.foundedLabel}, ${entry.data.location}. ${firstSentence(entry.data.summary)}`,
      }),
    ),
    ...[...guides]
      .sort((a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug))
      .map(
        (entry): SearchEntry => ({
          title: entry.data.title,
          href: `/learn/guides/${entry.data.slug}/`,
          group: 'Supporting guides',
          snippet: entry.data.summary,
        }),
      ),
    ...[...models]
      .sort((a, b) => a.data.name.localeCompare(b.data.name))
      .map(
        (entry): SearchEntry => ({
          title: entry.data.name,
          href: `/watches/${entry.data.brandSlug}/${entry.data.slug}/`,
          group: 'Watch models',
          snippet: `${brandNameBySlug.get(entry.data.brandSlug) ?? entry.data.brandSlug}, ${entry.data.dateLabel}. ${firstSentence(entry.data.summary)}`,
        }),
      ),
  ];

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
