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

export const collections = { parts, timepieces };
