import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// Single source for the domain is site.config.ts; read its exported
// constant here so the placeholder never becomes a hard-coded site URL.
// Until a real domain is chosen, `site` stays unset and links stay relative.
const configSource = readFileSync(new URL('./site.config.ts', import.meta.url), 'utf8');
const domainMatch = configSource.match(/SITE_DOMAIN\s*=\s*['"]([^'"]+)['"]/);
const domain = domainMatch?.[1];
const isPlaceholder = !domain || domain.includes('TBD') || domain.includes('<');

export default defineConfig({
  ...(isPlaceholder ? {} : { site: `https://${domain}` }),
  // CSP (vercel.json) forbids inline <style> elements under
  // default-src 'self'; force external stylesheets so production
  // styling survives the Content-Security-Policy header.
  build: { inlineStylesheets: 'never' },
});
