import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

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

export const collections = { parts, types };
