import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_DOMAIN } from '../../site.config';
import { GUIDED_STEPS, READING_ORDER, STANDARD_GROUPS, TYPES_ORDER, WATCH_TYPES_ORDER } from '../data/learn';

const brandEntries = await getCollection('brands');
const BRAND_SLUGS = brandEntries.map((entry) => entry.data.slug).sort();

const guideEntries = [...(await getCollection('guides'))].sort(
  (a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug),
);
const GUIDE_SLUGS = guideEntries.map((entry) => entry.data.slug);
const modelEntries = await getCollection('models');
const MODEL_BRAND_SLUGS = [...new Set(modelEntries.map((entry) => entry.data.brandSlug))].sort();
const MODEL_PATHS = modelEntries
  .map((entry) => `/watches/${entry.data.brandSlug}/${entry.data.slug}/`)
  .sort();
const watchTypeEntries = await getCollection('watchTypes');
const WATCH_TYPE_SLUGS = new Set(watchTypeEntries.map((entry) => entry.data.slug));
const WATCH_TYPE_PATHS = WATCH_TYPES_ORDER.filter((slug) => WATCH_TYPE_SLUGS.has(slug)).map(
  (slug) => `/learn/watch-types/${slug}/`,
);

const isPlaceholder =
  SITE_DOMAIN.includes('TBD') || SITE_DOMAIN.includes('<');
const base = isPlaceholder ? '' : `https://${SITE_DOMAIN}`;

const paths = [
  '/',
  '/learn/',
  '/learn/parts/',
  '/learn/timeline/',
  '/learn/types/',
  ...TYPES_ORDER.map((slug) => `/learn/types/${slug}/`),
  '/learn/timepieces/',
  '/learn/watch-types/',
  ...WATCH_TYPE_PATHS,
  '/learn/standards/',
  ...STANDARD_GROUPS.map((group) => `/learn/standards/${group.slug}/`),
  '/learn/guides/',
  ...GUIDE_SLUGS.map((slug) => `/learn/guides/${slug}/`),
  ...READING_ORDER.map((slug) => `/learn/parts/${slug}/`),
  ...READING_ORDER.map((slug) => `/learn/intro/${slug}/`),
  '/learn/guided/',
  ...GUIDED_STEPS.map((step) => `/learn/guided/${step.slug}/`),
  '/brands/',
  ...BRAND_SLUGS.map((slug) => `/brands/${slug}/`),
  '/watches/',
  ...MODEL_BRAND_SLUGS.map((slug) => `/watches/${slug}/`),
  ...MODEL_PATHS,
  '/sandbox/',
];

const xml = (loc: string) =>
  `  <url><loc>${base}${loc}</loc></url>`;

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(xml).join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
