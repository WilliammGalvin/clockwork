import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { z as zod } from 'astro/zod';

// One content file per LearnPage (12 placeable PartDefs + going-train).
// Numbers never live here — they are generated from src/data/parts.ts.
const parts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/parts' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    tier1: z.string(),
    tier2: z.array(z.string()).min(1),
    tier3: z.string(),
    role: z.string(),
    connections: z.string(),
    inSimulator: z.string(),
    history: z
      .array(
        z.object({
          date: z.string(),
          text: z.string(),
          sourceUrl: z.string().regex(/^https?:\/\//),
        }),
      )
      .default([]),
    seeAlso: z.array(z.string()).default([]),
  }),
});

// One content file per timekeeping device type (copy doc section 10).
// No PartDef numbers live here; every history/example claim carries a sourceUrl.
const types = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/types' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    summary: z.string(),
    regulator: z.string(),
    howItWorks: z.string(),
    limits: z.string(),
    example: z.object({
      name: z.string(),
      text: z.string(),
      sourceUrl: z.string().regex(/^https?:\/\//),
    }),
    history: z
      .array(
        z.object({
          date: z.string(),
          text: z.string(),
          sourceUrl: z.string().regex(/^https?:\/\//),
        }),
      )
      .default([]),
    seeAlso: z.array(z.string()).default([]),
    imageAlt: z.string().default(''),
    imageCredit: z.string().default(''),
    imageLicenceUrl: z.string().default(''),
    imageSourceUrl: z.string().default(''),
  }),
});

// One content file per notable timepiece (copy doc section 11).
const timepieces = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/timepieces' }),
  schema: zod.object({
    slug: zod.string(),
    name: zod.string(),
    year: zod.number(),
    dateLabel: zod.string(),
    standfirst: zod.string(),
    image: zod.object({
      src: zod.string(),
      alt: zod.string(),
      credit: zod.string(),
      licence: zod.string(),
      licenceUrl: zod.string().regex(/^https:\/\//),
      sourceUrl: zod.string().regex(/^https:\/\//),
      caption: zod.string().optional(),
    }),
    sources: zod
      .array(
        zod.object({
          label: zod.string(),
          url: zod.string().regex(/^https?:\/\//),
        }),
      )
      .min(1),
    relatedPart: zod.string().optional(),
    related: zod
      .object({
        label: zod.string(),
        href: zod.string().regex(/^\/(learn\/timeline\/|learn\/timepieces\/)#[a-z0-9-]+$/),
      })
      .optional(),
  }),
});

// One content file per watch brand (copy doc section 12). Logos are
// self-hosted in public/assets/brands/; every fact carries a source.
const brands = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brands' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    foundedYear: z.number().int(),
    foundedLabel: z.string(),
    location: z.string(),
    summary: z.string(),
    knownFor: z.string(),
    inHouse: z.object({
      level: z.enum(['yes', 'partly', 'no']),
      text: z.string(),
    }),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().regex(/^https?:\/\//),
        }),
      )
      .min(1),
    image: z.object({
      src: z.string(),
      alt: z.string(),
      credit: z.string(),
      sourceUrl: z.string().regex(/^https:\/\//),
    }),
  }),
});

// Timeline entries live in frontmatter only (short entries; one field to
// validate). Markdown bodies are ignored for this collection.
const timeline = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/timeline' }),
  schema: z.object({
    slug: z.string(),
    dateLabel: z.string(),
    sortYear: z.number(),
    heading: z.string(),
    kind: z.enum(['Clock', 'Watch', 'Movement part', 'Material', 'Electronic', 'Context']),
    text: z.string(),
    sourceUrl: z.string().regex(/^https?:\/\//),
    partSlugs: z.array(z.string()).default([]),
    anchors: z.array(z.string()).default([]),
    image: z
      .union([
        z.object({ type: z.literal('part'), slug: z.string() }),
        z.object({ type: z.literal('diagram'), name: z.string() }),
        z.object({
          type: z.literal('photo'),
          src: z.string(),
          alt: z.string(),
          credit: z.string(),
          licence: z.string(),
          licenceUrl: z.string().regex(/^https:\/\//),
          sourceUrl: z.string().regex(/^https:\/\//),
        }),
      ])
      .nullable()
      .default(null),
  }),
});

// One content file per supporting guide (copy doc section 14). Short
// worked guides that follow one idea across several parts; per-part
// numbers stay on the part pages and are linked from the guide body.
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    summary: z.string(),
    order: z.number().int(),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().regex(/^https:\/\//),
          kind: z.enum(['primary', 'horology-reference', 'engineering-reference']),
        }),
      )
      .min(2),
    seeAlso: z.array(z.string()).default([]),
  }),
});

export const collections = { parts, types, timepieces, timeline, brands, guides };
