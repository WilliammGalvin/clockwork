import type { APIRoute } from 'astro';
import { SITE_DOMAIN } from '../../site.config';
import { GUIDED_STEPS, READING_ORDER, TYPES_ORDER } from '../data/learn';

const isPlaceholder =
  SITE_DOMAIN.includes('TBD') || SITE_DOMAIN.includes('<');
const base = isPlaceholder ? '' : `https://${SITE_DOMAIN}`;

const paths = [
  '/',
  '/learn/',
  '/learn/timeline/',
  '/learn/types/',
  ...TYPES_ORDER.map((slug) => `/learn/types/${slug}/`),
  '/learn/timepieces/',
  '/learn/standards/',
  ...READING_ORDER.map((slug) => `/learn/parts/${slug}/`),
  '/learn/guided/',
  ...GUIDED_STEPS.map((step) => `/learn/guided/${step.slug}/`),
  '/simulator',
];

const xml = (loc: string) =>
  `  <url><loc>${base}${loc}</loc></url>`;

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(xml).join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
