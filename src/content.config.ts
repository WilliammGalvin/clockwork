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
        href: zod
          .string()
          .regex(/^(\/(learn\/timeline\/|learn\/timepieces\/)#[a-z0-9-]+|\/learn\/watch-types\/[a-z0-9-]+\/)$/),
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

// One content file per watch model (copy doc section 13). Fields mirror
// the research drafts in docs/research/watch-models/; brandSlug is
// cross-checked against the brands collection by the content validator,
// not here. Images are self-hosted under public/assets/models/.
const models = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/models' }),
  schema: z.object({
    slug: z.string(),
    brandSlug: z.string(),
    name: z.string(),
    yearIntroduced: z.number().int(),
    dateLabel: z.string(),
    categories: z
      .array(
        z.enum([
          'dive',
          'gmt',
          'chronograph',
          'pilot-field',
          'reversible',
          'dress',
          'integrated-sports',
          'shaped',
          'complicated',
          'quartz',
          'electronic',
        ]),
      )
      .min(1),
    summary: z.string(),
    intendedUse: z.string(),
    whyExists: z.string(),
    innovations: z.array(z.string()).min(1),
    references: z.object({
      current: z.array(z.string()),
      notableDiscontinued: z.array(
        z.object({
          ref: z.string(),
          label: z.string(),
        }),
      ),
    }),
    status: z.enum(['in-production', 'discontinued', 'heritage-only']),
    statusNote: z.string(),
    movement: z.object({
      calibre: z.string(),
      type: z.enum(['automatic', 'manual', 'quartz']),
      // Optional: omitted when the researched draft marks the value TBD or
      // sources conflict (never invented; see docs/research/watch-models/).
      jewels: z.number().int().positive().optional(),
      frequency: z.string().optional(),
      powerReserveHours: z.number().positive().optional(),
      powerReserveLabel: z.string().optional(),
      origin: z.enum(['in-house', 'partly', 'sourced', 'unknown']),
      originText: z.string(),
    }),
    case: z.object({
      material: z.string(),
      // Optional: omitted for shaped cases (length/width in diameterLabel)
      // and where sources conflict or no value is sourced.
      diameterMm: z.number().positive().optional(),
      diameterLabel: z.string(),
      waterResistanceM: z.number().nonnegative().optional(),
      waterResistanceLabel: z.string().optional(),
      signatureElements: z.array(z.string()).min(1),
    }),
    variants: z
      .array(
        z.object({
          name: z.string(),
          reference: z.string().optional(),
          yearLabel: z.string().optional(),
          note: z.string(),
        }),
      )
      .min(1),
    image: z.object({
      src: z.string().regex(/^\/assets\/models\//),
      alt: z.string(),
      credit: z.string(),
      licence: z.string(),
      licenceUrl: z.string().regex(/^https:\/\//),
      sourceUrl: z.string().regex(/^https:\/\//),
      caption: z.string().optional(),
    }),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().regex(/^https:\/\//),
          kind: z.enum(['official', 'press', 'museum']),
        }),
      )
      .min(2),
    relatedTimepieceSlug: z.string().optional(),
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

// One content file per watch type by function (copy doc section 19).
// Mirrors timepieces; related href targets are cross-checked by the
// content validator, not here.
const watchTypes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/watch-types' }),
  schema: zod.object({
    slug: zod.string(),
    name: zod.string(),
    category: zod.enum(['dive', 'gmt', 'chronograph', 'pilot-field', 'reversible']),
    // Optional hub-tile glyph (IconName in src/components/Icon.astro); the
    // hub falls back to a category map, then 'watch'.
    icon: zod
      .enum([
        'home', 'book', 'tag', 'flask', 'search', 'compass', 'gear', 'clock',
        'grid', 'watch', 'gauge', 'seal', 'external', 'play', 'arrow-right',
        'arrow-left', 'waves', 'globe', 'stopwatch', 'crosshair', 'flip',
      ])
      .optional(),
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
          url: zod.string().regex(/^https:\/\//),
          kind: zod.enum(['official', 'museum', 'reference']),
        }),
      )
      .min(2),
    related: zod
      .array(
        zod.object({
          label: zod.string(),
          href: zod.string(),
        }),
      )
      .default([]),
  }),
});

// One introduction per Learn part (copy doc section 20), read before the
// guided step at /learn/intro/<slug>/. Copy restates only what the parts
// collection and guided steps already source; parity with READING_ORDER
// is enforced by the content validator, not here.
const intros = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/intros' }),
  schema: z.object({
    slug: z.string(),
    overview: z.string(),
    whyBeforeGuided: z.string(),
  }),
});

export const collections = { parts, intros, types, timepieces, timeline, brands, guides, models, watchTypes };
