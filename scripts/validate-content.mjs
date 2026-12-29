// Content validation gates for src/content/parts/*.md (npm run validate:content).
// Exit 1 on any gate failure. Gates (plan Task 3 / design §6.4):
// - slug parity: every PartDef slug has a LearnPage content file, content
//   slugs are exactly the PartDefs plus going-train (LearnPage-only), and
//   each file's slug matches its filename.
// - every history item has date + text + sourceUrl (a URL).
// - Tier-1 <= 7 words.
// - no ALL-CAPS app copy: name/tier1 fail if >80% of letters
//   are uppercase (calm sentence-case tone rule).
// - seeAlso entries are known Learn slugs or timeline#<anchor> links whose
//   anchor is derived from a history item (see historyAnchor).
// - guided steps in src/data/learn.ts (text-scanned; this script is plain
//   Node ESM and cannot import TS): slug order is overview + READING_ORDER,
//   intros are non-empty and at most 25 words, recall fields at most 20
//   words, and no curriculum field contains an em dash.
// - models (src/content/models/**/*.md, may be empty): unique slugs matching
//   filenames, brandSlug resolving to a brands entry, sourced specs with
//   enum-checked categories/movement/status/source kinds, image licence
//   allowlist plus file under public/assets/models/, no em dashes in copy.
// - intros (src/content/intros/*.md): slugs are exactly READING_ORDER
//   (all 13 parts, including going-train), each slug matches its filename,
//   overview/whyBeforeGuided are non-empty, within word caps, not ALL-CAPS,
//   and carry no em dash or exclamation mark (copy doc section 20).
// - timepieces (src/content/timepieces/*.md, may be empty): unique slugs
//   matching filenames, required strings present, numeric year, at least
//   one http(s) source, image fields non-empty with an allowlisted licence
//   and https licence/source URLs, relatedPart (when present) an existing
//   part slug, and no em dash in name/standfirst/dateLabel/body.
// Part pages having a ?part=<slug> link is checked in Task 4 build output.
// Task 8 (headless determinism probe) needs no gate here: CI runs the
// vitest determinism test alongside validate:content.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  READING_ORDER,
  historyAnchor,
  loadContent,
  parseFrontmatter,
  upperShare,
  wordCount,
} from './build-captions.mjs';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..');

export function partDefSlugs(partsFile = join(ROOT, 'src', 'data', 'parts.ts')) {
  const source = readFileSync(partsFile, 'utf8');
  return [...source.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
}

const REQUIRED_STRING_FIELDS = [
  'slug',
  'name',
  'tier1',
  'role',
  'connections',
  'inSimulator',
];

const GUIDED_FIELDS = ['title', 'intro', 'recallQuestion', 'recallAnswer'];

/**
 * Text-scan GUIDED_STEPS out of src/data/learn.ts. The entries are single
 * lines of single-quoted strings without escapes, so a bounded scan over
 * each object literal is enough; anything unmatched is not a step.
 */
export function parseGuidedSteps(source) {
  const steps = [];
  const re =
    /slug:\s*'([^']+)'\s*,\s*title:\s*'([^']*)'\s*,\s*intro:\s*'([^']*)'\s*,\s*recallQuestion:\s*'([^']*)'\s*,\s*recallAnswer:\s*'([^']*)'/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    steps.push({
      slug: m[1],
      title: m[2],
      intro: m[3],
      recallQuestion: m[4],
      recallAnswer: m[5],
    });
  }
  return steps;
}

export function validateGuidedSteps(steps, readingOrder = READING_ORDER) {
  const errors = [];
  const expected = ['overview', ...readingOrder];
  const slugs = steps.map((s) => s.slug);
  if (slugs.length !== expected.length || slugs.some((s, i) => s !== expected[i])) {
    errors.push(
      `guided steps: slug order is [${slugs.join(', ')}], expected [${expected.join(', ')}]`,
    );
  }
  for (const step of steps) {
    const where = `guided step "${step.slug}"`;
    for (const field of GUIDED_FIELDS) {
      const value = step[field];
      if (typeof value !== 'string' || value.trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
        continue;
      }
      if (value.includes('—')) {
        errors.push(`${where}: ${field} contains an em dash: "${value}"`);
      }
    }
    if (typeof step.intro === 'string') {
      const n = wordCount(step.intro);
      if (n > 25) {
        errors.push(`${where}: intro is ${n} words (max 25 words): "${step.intro}"`);
      }
    }
    for (const field of ['recallQuestion', 'recallAnswer']) {
      if (typeof step[field] === 'string') {
        const n = wordCount(step[field]);
        if (n > 20) {
          errors.push(`${where}: ${field} is ${n} words (max 20 words): "${step[field]}"`);
        }
      }
    }
  }
  return errors;
}

export function validateContent(entries, partSlugs, guidedSteps) {
  const errors = [];
  const learnSlugs = new Set([...partSlugs, 'going-train']);
  const slugs = new Map();

  // Timeline anchors derived from every history item across all parts.
  const anchors = new Set();
  for (const { data } of entries) {
    if (Array.isArray(data.history)) {
      for (const item of data.history) {
        if (item && typeof item.date === 'string' && typeof data.slug === 'string') {
          anchors.add(historyAnchor(data.slug, item.date));
        }
      }
    }
  }

  for (const { file, data } of entries) {
    const where = `${file}`;
    for (const field of REQUIRED_STRING_FIELDS) {
      if (typeof data[field] !== 'string' || data[field].trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      }
    }
    if (!Array.isArray(data.history)) {
      errors.push(`${where}: history must be an array`);
    }
    if (!Array.isArray(data.seeAlso)) {
      errors.push(`${where}: seeAlso must be an array`);
    }

    const slug = data.slug;
    if (typeof slug === 'string') {
      if (slugs.has(slug)) errors.push(`${where}: duplicate slug "${slug}"`);
      slugs.set(slug, file);
      if (file !== `${slug}.md`) {
        errors.push(`${where}: slug "${slug}" must match its filename`);
      }
      if (!learnSlugs.has(slug)) {
        errors.push(
          `${where}: unknown slug "${slug}" — no PartDef (and not going-train)`,
        );
      }
    }

    if (typeof data.tier1 === 'string') {
      const n = wordCount(data.tier1);
      if (n > 7) {
        errors.push(`${where}: Tier-1 / tier1 is ${n} words (max 7): "${data.tier1}"`);
      }
    }

    const capsFields = [
      ['name', data.name],
      ['tier1', data.tier1],
    ];
    for (const [field, value] of capsFields) {
      if (typeof value === 'string' && upperShare(value) > 0.8) {
        errors.push(`${where}: ${field} is ALL-CAPS (>80% uppercase letters): "${value}"`);
      }
    }

    if (Array.isArray(data.history)) {
      data.history.forEach((item, idx) => {
        const at = `${where}: history[${idx}]`;
        if (!item || typeof item !== 'object') {
          errors.push(`${at}: must be a {date, text, sourceUrl} item`);
          return;
        }
        if (typeof item.date !== 'string' || item.date.trim() === '') {
          errors.push(`${at}: missing date`);
        }
        if (typeof item.text !== 'string' || item.text.trim() === '') {
          errors.push(`${at}: missing text`);
        }
        if (typeof item.sourceUrl !== 'string' || item.sourceUrl.trim() === '') {
          errors.push(`${at}: missing sourceUrl`);
        } else if (!/^https?:\/\/\S+$/.test(item.sourceUrl)) {
          errors.push(`${at}: sourceUrl is not a URL: "${item.sourceUrl}"`);
        }
      });
    }

    if (Array.isArray(data.seeAlso)) {
      for (const ref of data.seeAlso) {
        if (typeof ref !== 'string') {
          errors.push(`${where}: seeAlso entries must be strings`);
        } else if (ref.startsWith('timeline#')) {
          const anchor = ref.slice('timeline#'.length);
          if (!anchors.has(anchor)) {
            errors.push(`${where}: seeAlso timeline anchor "#${anchor}" does not exist`);
          }
        } else if (!learnSlugs.has(ref)) {
          errors.push(`${where}: seeAlso references unknown slug "${ref}"`);
        }
      }
    }
  }

  for (const slug of partSlugs) {
    if (!slugs.has(slug)) {
      errors.push(`missing LearnPage content for PartDef slug "${slug}"`);
    }
  }
  if (!slugs.has('going-train')) {
    errors.push('missing LearnPage content for slug "going-train" (LearnPage-only)');
  }

  if (guidedSteps !== undefined) {
    errors.push(...validateGuidedSteps(guidedSteps));
  }

  return { errors, anchors };
}

/** Teaching order of the device types. Mirrors TYPES_ORDER in src/data/learn.ts. */
export const TYPES_ORDER = [
  'sundials',
  'water-clocks',
  'mechanical-verge',
  'pendulum-clocks',
  'balance-wheel',
  'quartz-clocks',
  'atomic-clocks',
];

const TYPE_REQUIRED_FIELDS = ['slug', 'name', 'summary', 'regulator', 'howItWorks', 'limits'];

export function validateTypes(entries, { partSlugs, anchors, imageDir }) {
  const errors = [];
  const typeSlugs = new Set(TYPES_ORDER);
  const learnSlugs = new Set([...partSlugs, 'going-train']);
  const slugs = new Map();

  const noEmDash = (where, field, value) => {
    if (typeof value === 'string' && value.includes('—')) {
      errors.push(`${where}: "${field}" contains an em dash (copy doc section 10 bans them)`);
    }
  };

  for (const { file, data } of entries) {
    const where = `${file}`;
    for (const field of TYPE_REQUIRED_FIELDS) {
      if (typeof data[field] !== 'string' || data[field].trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      }
    }
    const slug = data.slug;
    if (typeof slug === 'string') {
      if (slugs.has(slug)) errors.push(`${where}: duplicate slug "${slug}"`);
      slugs.set(slug, file);
      if (file !== `${slug}.md`) errors.push(`${where}: slug "${slug}" must match its filename`);
      if (!typeSlugs.has(slug)) errors.push(`${where}: unknown type slug "${slug}"`);
    }
    if (typeof data.summary === 'string') {
      const n = wordCount(data.summary);
      if (n > 12) errors.push(`${where}: summary is ${n} words (max 12): "${data.summary}"`);
      if (upperShare(data.summary) > 0.8) errors.push(`${where}: summary is ALL-CAPS`);
    }
    for (const field of [...TYPE_REQUIRED_FIELDS, 'imageAlt', 'imageCredit']) {
      noEmDash(where, field, data[field]);
    }
    const ex = data.example;
    if (!ex || typeof ex !== 'object' || typeof ex.name !== 'string' || ex.name.trim() === '' ||
        typeof ex.text !== 'string' || ex.text.trim() === '') {
      errors.push(`${where}: example must have name and text`);
    } else {
      noEmDash(where, 'example.text', ex.text);
      if (!/^https?:\/\/\S+$/.test(ex.sourceUrl ?? '')) {
        errors.push(`${where}: example.sourceUrl is not a URL: "${ex.sourceUrl}"`);
      }
    }
    if (!Array.isArray(data.history)) {
      errors.push(`${where}: history must be an array`);
    }
    if (Array.isArray(data.history)) {
      data.history.forEach((item, idx) => {
        const at = `${where}: history[${idx}]`;
        if (!item || typeof item !== 'object') {
          errors.push(`${at}: must be a {date, text, sourceUrl} item`);
          return;
        }
        noEmDash(at, 'text', item.text);
        if (typeof item.date !== 'string' || item.date.trim() === '') errors.push(`${at}: missing date`);
        if (typeof item.text !== 'string' || item.text.trim() === '') errors.push(`${at}: missing text`);
        if (!/^https?:\/\/\S+$/.test(item.sourceUrl ?? '')) {
          errors.push(`${at}: sourceUrl is not a URL: "${item.sourceUrl}"`);
        }
      });
    }
    if (!Array.isArray(data.seeAlso)) {
      errors.push(`${where}: seeAlso must be an array`);
    }
    if (Array.isArray(data.seeAlso)) {
      for (const ref of data.seeAlso) {
        if (typeof ref !== 'string') {
          errors.push(`${where}: seeAlso entries must be strings`);
        } else if (ref.startsWith('timeline#')) {
          const anchor = ref.slice('timeline#'.length);
          if (!anchors.has(anchor)) errors.push(`${where}: seeAlso timeline anchor "#${anchor}" does not exist`);
        } else if (!learnSlugs.has(ref) && !typeSlugs.has(ref)) {
          errors.push(`${where}: seeAlso references unknown slug "${ref}"`);
        }
      }
    }
    // Image credit gate: a shipped photo must carry alt + credit; a credit
    // without its file is a broken promise.
    const hasImage = existsSync(join(imageDir, `${slug}.jpg`));
    const hasCredit = typeof data.imageCredit === 'string' && data.imageCredit.trim() !== '';
    const hasAlt = typeof data.imageAlt === 'string' && data.imageAlt.trim() !== '';
    if (hasImage && (!hasCredit || !hasAlt)) {
      errors.push(`${where}: image exists but imageCredit/imageAlt is empty`);
    }
    if (hasImage && (typeof data.imageLicenceUrl !== 'string' || !/^https?:\/\/\S+$/.test(data.imageLicenceUrl) ||
        typeof data.imageSourceUrl !== 'string' || !/^https?:\/\/\S+$/.test(data.imageSourceUrl))) {
      errors.push(`${where}: image exists but imageLicenceUrl/imageSourceUrl is missing or not a URL`);
    }
    if (!hasImage && (hasCredit || hasAlt)) {
      errors.push(`${where}: imageCredit/imageAlt set but no image at public/assets/types/${slug}.jpg`);
    }
  }

  for (const slug of TYPES_ORDER) {
    if (!slugs.has(slug)) errors.push(`missing type content for slug "${slug}"`);
  }

  return { errors };
}

const TIMEPIECE_REQUIRED_STRING_FIELDS = ['slug', 'name', 'dateLabel', 'standfirst'];

const TIMEPIECE_IMAGE_FIELDS = ['src', 'alt', 'credit', 'licence', 'licenceUrl', 'sourceUrl'];

const TIMEPIECE_LICENCE_RE = /^(Public domain|CC0|CC BY [0-9.]+|CC BY-SA [0-9.]+( [a-z]{2})?)$/;

export function validateTimepieces(entries, partSlugs) {
  const errors = [];
  const knownParts = new Set(partSlugs ?? []);
  const slugs = new Map();

  for (const entry of entries ?? []) {
    const { file, data, body } = entry;
    const where = `${file}`;
    if (!data || typeof data !== 'object') {
      errors.push(`${where}: missing frontmatter data`);
      continue;
    }

    for (const field of TIMEPIECE_REQUIRED_STRING_FIELDS) {
      if (typeof data[field] !== 'string' || data[field].trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      }
    }

    const year = data.year;
    const yearNumber =
      typeof year === 'number' ? year : typeof year === 'string' && year.trim() !== '' ? Number(year) : NaN;
    if (!Number.isFinite(yearNumber)) {
      errors.push(`${where}: year is not a number: "${year}"`);
    }

    const slug = data.slug;
    if (typeof slug === 'string' && slug.trim() !== '') {
      if (slugs.has(slug)) errors.push(`${where}: duplicate slug "${slug}"`);
      slugs.set(slug, file);
      if (file !== `${slug}.md`) {
        errors.push(`${where}: slug "${slug}" must match its filename`);
      }
    }

    const sources = data.sources;
    if (!Array.isArray(sources) || sources.length === 0) {
      errors.push(`${where}: sources must have at least one source`);
    } else {
      sources.forEach((source, idx) => {
        const at = `${where}: sources[${idx}]`;
        if (!source || typeof source !== 'object') {
          errors.push(`${at}: must be a {label, url} item`);
          return;
        }
        if (typeof source.label !== 'string' || source.label.trim() === '') {
          errors.push(`${at}: missing or empty "label"`);
        }
        if (typeof source.url !== 'string' || source.url.trim() === '') {
          errors.push(`${at}: missing or empty "url"`);
        } else if (!/^https?:\/\/\S+$/.test(source.url)) {
          errors.push(`${at}: url is not http(s): "${source.url}"`);
        }
      });
    }

    const image = data.image;
    if (!image || typeof image !== 'object' || Array.isArray(image)) {
      errors.push(`${where}: missing image object`);
    } else {
      for (const field of TIMEPIECE_IMAGE_FIELDS) {
        if (typeof image[field] !== 'string' || image[field].trim() === '') {
          errors.push(`${where}: image.${field} is missing or empty`);
        }
      }
      if (typeof image.licence === 'string' && image.licence.trim() !== '' &&
          !TIMEPIECE_LICENCE_RE.test(image.licence.trim())) {
        errors.push(
          `${where}: image.licence "${image.licence}" is not in the allowlist (Public domain | CC0 | CC BY x.y | CC BY-SA x.y)`,
        );
      }
      if (image.caption !== undefined &&
          (typeof image.caption !== 'string' || image.caption.trim() === '' || image.caption.includes('—'))) {
        errors.push(`${where}: image.caption must be a non-empty string with no em dash`);
      }
      for (const field of ['licenceUrl', 'sourceUrl']) {
        const value = image[field];
        if (typeof value === 'string' && value.trim() !== '' && !/^https:\/\/\S+$/.test(value)) {
          errors.push(`${where}: image.${field} is not https: "${value}"`);
        }
      }
    }

    if (data.related !== undefined && data.related !== null) {
      const rel = data.related;
      if (!rel || typeof rel !== 'object' || Array.isArray(rel) ||
          typeof rel.label !== 'string' || rel.label.trim() === '' || rel.label.includes('—') ||
          typeof rel.href !== 'string' ||
          !/^(\/(learn\/timeline\/|learn\/timepieces\/)#[a-z0-9-]+|\/learn\/watch-types\/[a-z0-9-]+\/)$/.test(rel.href)) {
        errors.push(`${where}: related must be {label, href} with href /learn/timeline/#<anchor>, /learn/timepieces/#<slug> or /learn/watch-types/<slug>/`);
      }
    }

    if (data.relatedPart !== undefined && data.relatedPart !== null && data.relatedPart !== '') {
      if (typeof data.relatedPart !== 'string' || !knownParts.has(data.relatedPart)) {
        errors.push(`${where}: relatedPart "${data.relatedPart}" is not an existing part slug`);
      }
    }

    for (const field of ['name', 'standfirst', 'dateLabel']) {
      const value = data[field];
      if (typeof value === 'string' && value.includes('—')) {
        errors.push(`${where}: ${field} contains an em dash: "${value}"`);
      }
    }
    if (typeof body === 'string' && body.includes('—')) {
      errors.push(`${where}: body contains an em dash`);
    }
  }

  return errors;
}

const TIMELINE_KINDS = ['Clock', 'Watch', 'Movement part', 'Material', 'Electronic', 'Context'];

/** Primary timeline id for an entry: first legacy anchor, else its slug. */
export function timelinePrimaryId(data) {
  if (Array.isArray(data.anchors) && data.anchors.length > 0) return data.anchors[0];
  return data.slug;
}

export function validateTimeline(entries, learnSlugs, partEntries = []) {
  const errors = [];
  const allowed = new Set(learnSlugs);
  const slugs = new Map();
  const seenAnchors = new Map();
  const allIds = new Set();

  for (const { file, data } of entries) {
    const where = `timeline: ${file}`;
    if (typeof data.slug !== 'string' || data.slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
    } else {
      if (slugs.has(data.slug)) errors.push(`${where}: duplicate slug "${data.slug}"`);
      slugs.set(data.slug, file);
      if (file !== `${data.slug}.md`) {
        errors.push(`${where}: slug "${data.slug}" must match its filename`);
      }
    }
    for (const field of ['dateLabel', 'heading', 'text']) {
      if (typeof data[field] !== 'string' || data[field].trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      }
    }
    // The shared frontmatter parser yields scalars as strings; the Astro
    // schema enforces a real number at build. Accept a numeric string here.
    const sortYear = typeof data.sortYear === 'string' ? Number(data.sortYear) : data.sortYear;
    if (typeof sortYear !== 'number' || !Number.isFinite(sortYear) || data.sortYear === '') {
      errors.push(`${where}: sortYear must be a number`);
    }
    if (!TIMELINE_KINDS.includes(data.kind)) {
      errors.push(`${where}: kind "${data.kind}" is not one of ${TIMELINE_KINDS.join(', ')}`);
    }
    if (typeof data.sourceUrl !== 'string' || !/^https?:\/\/\S+$/.test(data.sourceUrl)) {
      errors.push(`${where}: sourceUrl is not a URL: "${data.sourceUrl}"`);
    }
    if (typeof data.text === 'string' && (data.text.includes('—') || data.text.includes('!'))) {
      errors.push(`${where}: text must not contain em dashes or exclamation marks`);
    }
    if (typeof data.heading === 'string' && (data.heading.includes('—') || data.heading.includes('!'))) {
      errors.push(`${where}: heading must not contain em dashes or exclamation marks`);
    }
    if (!Array.isArray(data.partSlugs)) {
      errors.push(`${where}: partSlugs must be an array`);
    } else {
      for (const s of data.partSlugs) {
        if (!allowed.has(s)) errors.push(`${where}: partSlugs references unknown slug "${s}"`);
      }
    }
    if (!Array.isArray(data.anchors)) {
      errors.push(`${where}: anchors must be an array`);
    } else {
      for (const a of data.anchors) {
        if (typeof a !== 'string' || a.trim() === '') {
          errors.push(`${where}: anchors entries must be non-empty strings`);
        } else if (seenAnchors.has(a)) {
          errors.push(`${where}: duplicate anchor "${a}" (also in ${seenAnchors.get(a)})`);
        } else {
          seenAnchors.set(a, file);
          allIds.add(a);
        }
      }
    }
    // Entries with no legacy anchors are addressed by their slug.
    if (Array.isArray(data.anchors) && data.anchors.length === 0 && typeof data.slug === 'string') {
      allIds.add(data.slug);
    }
    // The shared parser yields the YAML null literal as the string "null".
    if (data.image != null && data.image !== 'null') {
      if (typeof data.image !== 'object' || Array.isArray(data.image)) {
        errors.push(`${where}: image must be {type:"part",slug}, {type:"diagram",name}, {type:"photo",...} or null`);
      } else if (data.image.type === 'part') {
        if (!allowed.has(data.image.slug)) {
          errors.push(`${where}: image slug "${data.image.slug}" is not a known Learn slug`);
        }
      } else if (data.image.type === 'diagram') {
        if (typeof data.image.name !== 'string' || data.image.name.trim() === '') {
          errors.push(`${where}: diagram image must have a name`);
        }
      } else if (data.image.type === 'photo') {
        const photo = data.image;
        for (const field of ['src', 'alt', 'credit', 'licence', 'licenceUrl', 'sourceUrl']) {
          if (typeof photo[field] !== 'string' || photo[field].trim() === '') {
            errors.push(`${where}: photo image.${field} is missing or empty`);
          }
        }
        if (typeof photo.licence === 'string' && photo.licence.trim() !== '' &&
            !TIMEPIECE_LICENCE_RE.test(photo.licence.trim())) {
          errors.push(
            `${where}: photo image.licence "${photo.licence}" is not in the allowlist (Public domain | CC0 | CC BY x.y | CC BY-SA x.y)`,
          );
        }
        for (const field of ['licenceUrl', 'sourceUrl']) {
          const value = photo[field];
          if (typeof value === 'string' && value.trim() !== '' && !/^https:\/\//.test(value)) {
            errors.push(`${where}: photo image.${field} is not https: "${value}"`);
          }
        }
        if (typeof photo.src === 'string' && photo.src.trim() !== '') {
          if (!/^\/assets\/timeline\/[a-z0-9-]+\.webp$/.test(photo.src)) {
            errors.push(`${where}: photo image.src must be /assets/timeline/<slug>.webp: "${photo.src}"`);
          } else if (!existsSync(join(ROOT, 'public', photo.src))) {
            errors.push(`${where}: photo image.src "${photo.src}" does not exist under public/`);
          }
        }
        if (typeof photo.alt === 'string' && photo.alt.includes('—')) {
          errors.push(`${where}: photo image.alt must not contain an em dash`);
        }
      } else {
        errors.push(`${where}: image type "${data.image.type}" is not supported`);
      }
    }
  }

  // Every timeline#<anchor> referenced from a part seeAlso must exist here.
  for (const { file, data } of partEntries) {
    if (!Array.isArray(data.seeAlso)) continue;
    for (const ref of data.seeAlso) {
      if (typeof ref === 'string' && ref.startsWith('timeline#')) {
        const anchor = ref.slice('timeline#'.length);
        if (!allIds.has(anchor)) {
          errors.push(
            `timeline: ${file}: seeAlso timeline anchor "#${anchor}" has no timeline entry id`,
          );
        }
      }
    }
  }

  return { errors, ids: allIds };
}

const BRAND_IN_HOUSE_LEVELS = ['yes', 'partly', 'no'];

/** Watch brand entries (copy doc section 12): sourced facts and logo files. */
export function validateBrands(entries, { imageDir } = {}) {
  const errors = [];
  const seen = new Set();
  for (const { file, data } of entries) {
    const where = `brands: ${file}`;
    if (typeof data.slug !== 'string' || data.slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
      continue;
    }
    if (seen.has(data.slug)) errors.push(`${where}: duplicate slug "${data.slug}"`);
    seen.add(data.slug);
    if (file !== `${data.slug}.md`) {
      errors.push(`${where}: slug "${data.slug}" must match its filename`);
    }
    for (const field of ['name', 'foundedLabel', 'location', 'summary', 'knownFor']) {
      const value = data[field];
      if (typeof value !== 'string' || value.trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      } else if (value.includes('—')) {
        errors.push(`${where}: ${field} contains an em dash`);
      }
    }
    if (typeof data.summary === 'string' && wordCount(data.summary) > 60) {
      errors.push(`${where}: summary is ${wordCount(data.summary)} words (max 60)`);
    }
    const foundedYear = Number(data.foundedYear);
    if (!Number.isInteger(foundedYear) || foundedYear < 1400 || foundedYear > 2026) {
      errors.push(`${where}: foundedYear must be an integer year, got ${JSON.stringify(data.foundedYear)}`);
    }
    const inHouse = data.inHouse;
    if (!inHouse || typeof inHouse !== 'object' || Array.isArray(inHouse)) {
      errors.push(`${where}: missing inHouse object`);
    } else {
      if (!BRAND_IN_HOUSE_LEVELS.includes(inHouse.level)) {
        errors.push(`${where}: inHouse.level "${inHouse.level}" is not one of ${BRAND_IN_HOUSE_LEVELS.join(' | ')}`);
      }
      if (typeof inHouse.text !== 'string' || inHouse.text.trim() === '' || inHouse.text.includes('—')) {
        errors.push(`${where}: inHouse.text must be a non-empty string with no em dash`);
      }
    }
    if (!Array.isArray(data.sources) || data.sources.length === 0) {
      errors.push(`${where}: sources must be a non-empty array`);
    } else {
      data.sources.forEach((source, idx) => {
        const at = `${where}: sources[${idx}]`;
        if (!source || typeof source !== 'object' || Array.isArray(source)) {
          errors.push(`${at}: must be a {label, url} object`);
          return;
        }
        if (typeof source.label !== 'string' || source.label.trim() === '') {
          errors.push(`${at}: missing or empty "label"`);
        }
        if (typeof source.url !== 'string' || !/^https?:\/\/\S+$/.test(source.url)) {
          errors.push(`${at}: url is not http(s): "${source.url}"`);
        }
      });
    }
    const image = data.image;
    if (!image || typeof image !== 'object' || Array.isArray(image)) {
      errors.push(`${where}: missing image object`);
    } else {
      for (const field of ['src', 'alt', 'credit', 'sourceUrl']) {
        if (typeof image[field] !== 'string' || image[field].trim() === '') {
          errors.push(`${where}: image.${field} is missing or empty`);
        }
      }
      if (typeof image.src === 'string' && !image.src.startsWith('/assets/brands/')) {
        errors.push(`${where}: image.src must point at /assets/brands/: "${image.src}"`);
      }
      if (typeof image.sourceUrl === 'string' && image.sourceUrl.trim() !== '' &&
          !/^https:\/\/\S+$/.test(image.sourceUrl)) {
        errors.push(`${where}: image.sourceUrl is not https: "${image.sourceUrl}"`);
      }
      if (imageDir && typeof image.src === 'string') {
        const fileName = image.src.split('/').pop();
        if (fileName && !existsSync(join(imageDir, fileName))) {
          errors.push(`${where}: image file missing at public/assets/brands/${fileName}`);
        }
      }
    }
  }
  return errors;
}

const GUIDE_SOURCE_KINDS = ['primary', 'horology-reference', 'engineering-reference'];

/** Supporting guides (copy doc section 14): worked guides with sources. */
export function validateGuides(entries, { partSlugs } = {}) {
  const errors = [];
  // going-train is a LearnPage with no PartDef, but it has a part page.
  const knownParts = new Set([...(partSlugs ?? []), 'going-train']);
  const seen = new Set();
  const seenOrders = new Set();
  for (const { file, data, body } of entries) {
    const where = `guides: ${file}`;
    if (!data || typeof data !== 'object') {
      errors.push(`${where}: missing frontmatter data`);
      continue;
    }
    if (typeof data.slug !== 'string' || data.slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
      continue;
    }
    if (seen.has(data.slug)) errors.push(`${where}: duplicate slug "${data.slug}"`);
    seen.add(data.slug);
    if (file !== `${data.slug}.md`) {
      errors.push(`${where}: slug "${data.slug}" must match its filename`);
    }
    for (const field of ['title', 'summary']) {
      const value = data[field];
      if (typeof value !== 'string' || value.trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      } else if (value.includes('—')) {
        errors.push(`${where}: ${field} contains an em dash`);
      } else if (value.includes('!')) {
        errors.push(`${where}: ${field} contains an exclamation mark`);
      }
    }
    if (typeof data.summary === 'string' && data.summary.trim() !== '' && wordCount(data.summary) > 60) {
      errors.push(`${where}: summary is ${wordCount(data.summary)} words (max 60)`);
    }
    const order = Number(data.order);
    if (!Number.isInteger(order)) {
      errors.push(`${where}: order must be an integer, got ${JSON.stringify(data.order)}`);
    } else if (seenOrders.has(order)) {
      errors.push(`${where}: duplicate order ${order}`);
    } else {
      seenOrders.add(order);
    }
    if (!Array.isArray(data.sources) || data.sources.length < 2) {
      errors.push(`${where}: sources must have at least two sources`);
    } else {
      let hasPrimary = false;
      data.sources.forEach((source, idx) => {
        const at = `${where}: sources[${idx}]`;
        if (!source || typeof source !== 'object' || Array.isArray(source)) {
          errors.push(`${at}: must be a {label, url, kind} object`);
          return;
        }
        if (typeof source.label !== 'string' || source.label.trim() === '') {
          errors.push(`${at}: missing or empty "label"`);
        }
        if (typeof source.url !== 'string' || !/^https:\/\/\S+$/.test(source.url)) {
          errors.push(`${at}: url is not https: "${source.url}"`);
        }
        if (!GUIDE_SOURCE_KINDS.includes(source.kind)) {
          errors.push(`${at}: kind "${source.kind}" is not one of ${GUIDE_SOURCE_KINDS.join(' | ')}`);
        } else if (source.kind === 'primary') {
          hasPrimary = true;
        }
      });
      if (!hasPrimary) errors.push(`${where}: sources must include at least one primary source`);
    }
    if (!Array.isArray(data.seeAlso)) {
      errors.push(`${where}: seeAlso must be an array`);
    } else {
      for (const ref of data.seeAlso) {
        if (typeof ref !== 'string' || !knownParts.has(ref)) {
          errors.push(`${where}: seeAlso references unknown part slug "${ref}"`);
        }
      }
    }
    if (typeof body === 'string') {
      if (body.includes('—')) errors.push(`${where}: body contains an em dash`);
      if (body.includes('!')) errors.push(`${where}: body contains an exclamation mark`);
    }
  }
  return errors;
}

export const MODEL_CATEGORIES = [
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
];

export const MODEL_MOVEMENT_TYPES = ['automatic', 'manual', 'quartz'];

export const MODEL_MOVEMENT_ORIGINS = ['in-house', 'partly', 'sourced', 'unknown'];

export const MODEL_STATUSES = ['in-production', 'discontinued', 'heritage-only'];

export const MODEL_SOURCE_KINDS = ['official', 'press', 'museum'];

/**
 * Recursive variant of loadContent for the models collection: files may
 * sit flat in the content dir or nested one level per brand, matching
 * the collection glob (all markdown files). Entry `file` is relative to
 * the content dir, so the slug check compares basenames.
 */
function loadContentRecursive(contentDir) {
  const entries = [];
  const walk = (dir) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(full);
      } else if (ent.isFile() && ent.name.endsWith('.md')) {
        const file = relative(contentDir, full).split('\\').join('/');
        const text = readFileSync(full, 'utf8');
        const { data, body } = parseFrontmatter(text, file);
        entries.push({ file, data, body });
      }
    }
  };
  walk(contentDir);
  return entries.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}

/** Watch model entries (copy doc section 13): sourced specs and photos. */
export function validateModels(entries, options = {}) {
  const opts =
    options instanceof Set || Array.isArray(options) ? { brandSlugs: options } : options ?? {};
  const brandSlugs = opts.brandSlugs instanceof Set ? opts.brandSlugs : new Set(opts.brandSlugs ?? []);
  const imageDir = opts.imageDir;
  const timepieceSlugs =
    opts.timepieceSlugs instanceof Set
      ? opts.timepieceSlugs
      : opts.timepieceSlugs
        ? new Set(opts.timepieceSlugs)
        : null;
  const errors = [];
  const seen = new Set();

  const noEmDash = (where, field, value) => {
    if (typeof value === 'string' && value.includes('—')) {
      errors.push(`${where}: ${field} contains an em dash`);
    }
  };
  const reqString = (where, obj, field, label = field) => {
    if (!obj || typeof obj[field] !== 'string' || obj[field].trim() === '') {
      errors.push(`${where}: missing or empty "${label}"`);
      return false;
    }
    return true;
  };

  for (const { file, data } of entries ?? []) {
    const where = `models: ${file}`;
    if (!data || typeof data !== 'object') {
      errors.push(`${where}: missing frontmatter data`);
      continue;
    }

    if (typeof data.slug !== 'string' || data.slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
      continue;
    }
    if (seen.has(data.slug)) errors.push(`${where}: duplicate slug "${data.slug}"`);
    seen.add(data.slug);
    if (basename(file) !== `${data.slug}.md`) {
      errors.push(`${where}: slug "${data.slug}" must match its filename`);
    }

    for (const field of ['brandSlug', 'name', 'dateLabel', 'summary', 'intendedUse', 'whyExists', 'statusNote']) {
      reqString(where, data, field);
    }
    if (brandSlugs.size > 0 && typeof data.brandSlug === 'string' && data.brandSlug.trim() !== '' &&
        !brandSlugs.has(data.brandSlug)) {
      errors.push(`${where}: brandSlug "${data.brandSlug}" is not an existing brand slug`);
    }

    const yearIntroduced = Number(data.yearIntroduced);
    if (!Number.isInteger(yearIntroduced) || yearIntroduced < 1400 || yearIntroduced > 2026) {
      errors.push(`${where}: yearIntroduced must be an integer year, got ${JSON.stringify(data.yearIntroduced)}`);
    }

    if (!Array.isArray(data.categories) || data.categories.length === 0) {
      errors.push(`${where}: categories must be a non-empty array`);
    } else {
      data.categories.forEach((cat, idx) => {
        if (typeof cat !== 'string' || !MODEL_CATEGORIES.includes(cat)) {
          errors.push(`${where}: categories[${idx}] "${cat}" is not one of ${MODEL_CATEGORIES.join(', ')}`);
        }
      });
    }

    if (typeof data.summary === 'string' && wordCount(data.summary) > 60) {
      errors.push(`${where}: summary is ${wordCount(data.summary)} words (max 60)`);
    }
    for (const field of ['name', 'summary', 'intendedUse', 'whyExists']) {
      noEmDash(where, field, data[field]);
    }

    if (!Array.isArray(data.innovations) || data.innovations.length === 0) {
      errors.push(`${where}: innovations must be a non-empty array`);
    } else {
      data.innovations.forEach((item, idx) => {
        if (typeof item !== 'string' || item.trim() === '') {
          errors.push(`${where}: innovations[${idx}] must be a non-empty string`);
        } else {
          noEmDash(where, `innovations[${idx}]`, item);
        }
      });
    }

    const refs = data.references;
    if (!refs || typeof refs !== 'object' || Array.isArray(refs)) {
      errors.push(`${where}: missing references object`);
    } else {
      if (!Array.isArray(refs.current)) {
        errors.push(`${where}: references.current must be an array`);
      } else {
        refs.current.forEach((ref, idx) => {
          if (typeof ref !== 'string' || ref.trim() === '' || ref.trim() === 'TBD') {
            errors.push(`${where}: references.current[${idx}] must be a non-empty string (no TBD sentinel)`);
          }
        });
      }
      if (!Array.isArray(refs.notableDiscontinued)) {
        errors.push(`${where}: references.notableDiscontinued must be an array`);
      } else {
        refs.notableDiscontinued.forEach((item, idx) => {
          const at = `${where}: references.notableDiscontinued[${idx}]`;
          if (!item || typeof item !== 'object' || Array.isArray(item)) {
            errors.push(`${at}: must be a {ref, label} object`);
            return;
          }
          reqString(at, item, 'ref');
          reqString(at, item, 'label');
        });
      }
    }

    if (!MODEL_STATUSES.includes(data.status)) {
      errors.push(`${where}: status "${data.status}" is not one of ${MODEL_STATUSES.join(' | ')}`);
    }

    const movement = data.movement;
    if (!movement || typeof movement !== 'object' || Array.isArray(movement)) {
      errors.push(`${where}: missing movement object`);
    } else {
      for (const field of ['calibre', 'originText']) {
        reqString(`${where}: movement`, movement, field, `movement.${field}`);
      }
      // Optional fields: when present they must be valid (a present "TBD"
      // string fails the numeric checks below); when absent the draft value
      // was TBD or conflicting and is honestly omitted instead.
      for (const field of ['frequency', 'powerReserveLabel']) {
        if (movement[field] !== undefined &&
            (typeof movement[field] !== 'string' || movement[field].trim() === '' || movement[field].trim() === 'TBD')) {
          errors.push(`${where}: movement.${field} must be a non-empty string when present, got ${JSON.stringify(movement[field])}`);
        }
      }
      if (!MODEL_MOVEMENT_TYPES.includes(movement.type)) {
        errors.push(`${where}: movement.type "${movement.type}" is not one of ${MODEL_MOVEMENT_TYPES.join(' | ')}`);
      }
      if (!MODEL_MOVEMENT_ORIGINS.includes(movement.origin)) {
        errors.push(`${where}: movement.origin "${movement.origin}" is not one of ${MODEL_MOVEMENT_ORIGINS.join(' | ')}`);
      }
      if (movement.jewels !== undefined) {
        const jewels = Number(movement.jewels);
        if (!Number.isInteger(jewels) || jewels <= 0) {
          errors.push(`${where}: movement.jewels must be a positive integer, got ${JSON.stringify(movement.jewels)}`);
        }
      }
      if (movement.powerReserveHours !== undefined) {
        const powerReserveHours = Number(movement.powerReserveHours);
        if (!Number.isFinite(powerReserveHours) || powerReserveHours <= 0) {
          errors.push(`${where}: movement.powerReserveHours must be a positive number, got ${JSON.stringify(movement.powerReserveHours)}`);
        }
      }
    }

    const caseObj = data.case;
    if (!caseObj || typeof caseObj !== 'object' || Array.isArray(caseObj)) {
      errors.push(`${where}: missing case object`);
    } else {
      for (const field of ['material', 'diameterLabel']) {
        reqString(`${where}: case`, caseObj, field, `case.${field}`);
      }
      if (caseObj.waterResistanceLabel !== undefined &&
          (typeof caseObj.waterResistanceLabel !== 'string' || caseObj.waterResistanceLabel.trim() === '' || caseObj.waterResistanceLabel.trim() === 'TBD')) {
        errors.push(`${where}: case.waterResistanceLabel must be a non-empty string when present, got ${JSON.stringify(caseObj.waterResistanceLabel)}`);
      }
      // Optional numerics: validated only when present (see movement note).
      if (caseObj.diameterMm !== undefined) {
        const diameterMm = Number(caseObj.diameterMm);
        if (!Number.isFinite(diameterMm) || diameterMm <= 0) {
          errors.push(`${where}: case.diameterMm must be a positive number, got ${JSON.stringify(caseObj.diameterMm)}`);
        }
      }
      if (caseObj.waterResistanceM !== undefined) {
        const waterResistanceM = Number(caseObj.waterResistanceM);
        if (!Number.isFinite(waterResistanceM) || waterResistanceM < 0) {
          errors.push(`${where}: case.waterResistanceM must be a non-negative number, got ${JSON.stringify(caseObj.waterResistanceM)}`);
        }
      }
      if (!Array.isArray(caseObj.signatureElements) || caseObj.signatureElements.length === 0 ||
          caseObj.signatureElements.some((el) => typeof el !== 'string' || el.trim() === '')) {
        errors.push(`${where}: case.signatureElements must be a non-empty array of strings`);
      }
    }

    if (!Array.isArray(data.variants) || data.variants.length === 0) {
      errors.push(`${where}: variants must be a non-empty array`);
    } else {
      data.variants.forEach((variant, idx) => {
        const at = `${where}: variants[${idx}]`;
        if (!variant || typeof variant !== 'object' || Array.isArray(variant)) {
          errors.push(`${at}: must be a {name, reference, yearLabel, note} object`);
          return;
        }
        for (const field of ['name', 'note']) {
          reqString(at, variant, field);
        }
        for (const field of ['reference', 'yearLabel']) {
          if (variant[field] !== undefined &&
              (typeof variant[field] !== 'string' || variant[field].trim() === '' || variant[field].trim() === 'TBD')) {
            errors.push(`${at}: ${field} must be a non-empty string when present`);
          }
        }
        noEmDash(at, 'note', variant.note);
      });
    }

    if (!Array.isArray(data.sources) || data.sources.length < 2) {
      errors.push(`${where}: sources must have at least two sources`);
    } else {
      data.sources.forEach((source, idx) => {
        const at = `${where}: sources[${idx}]`;
        if (!source || typeof source !== 'object' || Array.isArray(source)) {
          errors.push(`${at}: must be a {label, url, kind} object`);
          return;
        }
        if (typeof source.label !== 'string' || source.label.trim() === '') {
          errors.push(`${at}: missing or empty "label"`);
        }
        if (typeof source.url !== 'string' || !/^https:\/\/\S+$/.test(source.url)) {
          errors.push(`${at}: url is not https: "${source.url}"`);
        }
        if (!MODEL_SOURCE_KINDS.includes(source.kind)) {
          errors.push(`${at}: kind "${source.kind}" is not one of ${MODEL_SOURCE_KINDS.join(' | ')}`);
        }
      });
    }

    const image = data.image;
    if (!image || typeof image !== 'object' || Array.isArray(image)) {
      errors.push(`${where}: missing image object`);
    } else {
      for (const field of ['src', 'alt', 'credit', 'licence', 'licenceUrl', 'sourceUrl']) {
        if (typeof image[field] !== 'string' || image[field].trim() === '') {
          errors.push(`${where}: image.${field} is missing or empty`);
        }
      }
      if (typeof image.src === 'string' && image.src.trim() !== '' && !/^\/assets\/models\//.test(image.src)) {
        errors.push(`${where}: image.src must point at /assets/models/: "${image.src}"`);
      }
      if (typeof image.licence === 'string' && image.licence.trim() !== '' &&
          !TIMEPIECE_LICENCE_RE.test(image.licence.trim())) {
        errors.push(
          `${where}: image.licence "${image.licence}" is not in the allowlist (Public domain | CC0 | CC BY x.y | CC BY-SA x.y)`,
        );
      }
      for (const field of ['licenceUrl', 'sourceUrl']) {
        const value = image[field];
        if (typeof value === 'string' && value.trim() !== '' && !/^https:\/\/\S+$/.test(value)) {
          errors.push(`${where}: image.${field} is not https: "${value}"`);
        }
      }
      noEmDash(where, 'image.alt', image.alt);
      if (image.caption !== undefined && image.caption !== null) {
        if (typeof image.caption !== 'string' || image.caption.trim() === '') {
          errors.push(`${where}: image.caption must be a non-empty string with no em dash`);
        } else {
          noEmDash(where, 'image.caption', image.caption);
        }
      }
      if (imageDir && typeof image.src === 'string' && image.src.startsWith('/assets/models/')) {
        const rel = image.src.slice('/assets/models/'.length);
        if (rel && !existsSync(join(imageDir, rel))) {
          errors.push(`${where}: image file missing at public/assets/models/${rel}`);
        }
      }
    }

    if (data.relatedTimepieceSlug !== undefined && data.relatedTimepieceSlug !== null &&
        data.relatedTimepieceSlug !== '' && data.relatedTimepieceSlug !== 'TBD' &&
        timepieceSlugs && !timepieceSlugs.has(data.relatedTimepieceSlug)) {
      errors.push(`${where}: relatedTimepieceSlug "${data.relatedTimepieceSlug}" is not an existing timepiece slug`);
    }
    if (data.relatedWatchTypeSlug !== undefined && data.relatedWatchTypeSlug !== null &&
        (typeof data.relatedWatchTypeSlug !== 'string' || data.relatedWatchTypeSlug.trim() === '')) {
      errors.push(`${where}: relatedWatchTypeSlug must be a non-empty string when present`);
    }
  }
  return errors;
}

/** Watch types by function (copy doc section 19). Mirrors WATCH_TYPES_ORDER in src/data/learn.ts. */
export const WATCH_TYPES_ORDER = ['dive-watches', 'gmt', 'chronographs', 'pilot-field', 'reversible'];

export const WATCH_TYPE_CATEGORIES = ['dive', 'gmt', 'chronograph', 'pilot-field', 'reversible'];

export const WATCH_TYPE_SOURCE_KINDS = ['official', 'museum', 'reference'];

/** Optional hub-tile glyphs (IconName in src/components/Icon.astro). */
export const WATCH_TYPE_ICONS = [
  'home', 'book', 'tag', 'flask', 'search', 'compass', 'gear', 'clock',
  'grid', 'watch', 'gauge', 'seal', 'external', 'play', 'arrow-right',
  'arrow-left', 'waves', 'globe', 'stopwatch', 'crosshair', 'flip',
];

const WATCH_TYPE_RELATED_RE =
  /^\/(learn\/standards\/[a-z0-9-]+\/#entry-[a-z0-9-]+|learn\/timepieces\/#[a-z0-9-]+|brands\/[a-z0-9-]+\/|watches\/[a-z0-9-]+\/[a-z0-9-]+\/)$/;

/** Watch types by function entries (copy doc section 19): sourced types with photos. */
export function validateWatchTypes(entries, options = {}) {
  const brandSlugs = options.brandSlugs instanceof Set ? options.brandSlugs : new Set(options.brandSlugs ?? []);
  const timepieceSlugs =
    options.timepieceSlugs instanceof Set ? options.timepieceSlugs : new Set(options.timepieceSlugs ?? []);
  const standardsAnchors = options.standardsAnchors ?? null;
  const imageDir = options.imageDir;
  const errors = [];
  const seen = new Set();
  const knownOrder = new Set(WATCH_TYPES_ORDER);

  const noEmDash = (where, field, value) => {
    if (typeof value === 'string' && value.includes('—')) {
      errors.push(`${where}: ${field} contains an em dash`);
    }
  };

  for (const { file, data, body } of entries ?? []) {
    const where = `watch-types: ${file}`;
    if (!data || typeof data !== 'object') {
      errors.push(`${where}: missing frontmatter data`);
      continue;
    }
    if (typeof data.slug !== 'string' || data.slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
      continue;
    }
    if (seen.has(data.slug)) errors.push(`${where}: duplicate slug "${data.slug}"`);
    seen.add(data.slug);
    if (file !== `${data.slug}.md`) {
      errors.push(`${where}: slug "${data.slug}" must match its filename`);
    }
    if (!knownOrder.has(data.slug)) {
      errors.push(`${where}: unknown watch type slug "${data.slug}"`);
    }
    for (const field of ['name', 'standfirst']) {
      if (typeof data[field] !== 'string' || data[field].trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
      } else {
        noEmDash(where, field, data[field]);
      }
    }
    if (!WATCH_TYPE_CATEGORIES.includes(data.category)) {
      errors.push(`${where}: category "${data.category}" is not one of ${WATCH_TYPE_CATEGORIES.join(', ')}`);
    }
    if (data.icon !== undefined && data.icon !== null && !WATCH_TYPE_ICONS.includes(data.icon)) {
      errors.push(`${where}: icon "${data.icon}" is not one of ${WATCH_TYPE_ICONS.join(', ')}`);
    }

    if (!Array.isArray(data.sources) || data.sources.length < 2) {
      errors.push(`${where}: sources must have at least two sources`);
    } else {
      let hasOfficialOrMuseum = false;
      data.sources.forEach((source, idx) => {
        const at = `${where}: sources[${idx}]`;
        if (!source || typeof source !== 'object' || Array.isArray(source)) {
          errors.push(`${at}: must be a {label, url, kind} object`);
          return;
        }
        if (typeof source.label !== 'string' || source.label.trim() === '') {
          errors.push(`${at}: missing or empty "label"`);
        }
        if (typeof source.url !== 'string' || !/^https:\/\/\S+$/.test(source.url)) {
          errors.push(`${at}: url is not https: "${source.url}"`);
        }
        if (!WATCH_TYPE_SOURCE_KINDS.includes(source.kind)) {
          errors.push(`${at}: kind "${source.kind}" is not one of ${WATCH_TYPE_SOURCE_KINDS.join(' | ')}`);
        } else if (source.kind === 'official' || source.kind === 'museum') {
          hasOfficialOrMuseum = true;
        }
      });
      if (!hasOfficialOrMuseum) {
        errors.push(`${where}: sources must include at least one official or museum source`);
      }
    }

    const image = data.image;
    if (!image || typeof image !== 'object' || Array.isArray(image)) {
      errors.push(`${where}: missing image object`);
    } else {
      for (const field of ['src', 'alt', 'credit', 'licence', 'licenceUrl', 'sourceUrl']) {
        if (typeof image[field] !== 'string' || image[field].trim() === '') {
          errors.push(`${where}: image.${field} is missing or empty`);
        }
      }
      if (typeof image.src === 'string' && image.src.trim() !== '') {
        if (image.src !== `/assets/watch-types/${data.slug}.webp`) {
          errors.push(`${where}: image.src must be /assets/watch-types/${data.slug}.webp: "${image.src}"`);
        } else if (imageDir && !existsSync(join(imageDir, `${data.slug}.webp`))) {
          errors.push(`${where}: image file missing at public/assets/watch-types/${data.slug}.webp`);
        }
      }
      if (typeof image.licence === 'string' && image.licence.trim() !== '' &&
          !TIMEPIECE_LICENCE_RE.test(image.licence.trim())) {
        errors.push(
          `${where}: image.licence "${image.licence}" is not in the allowlist (Public domain | CC0 | CC BY x.y | CC BY-SA x.y)`,
        );
      }
      for (const field of ['licenceUrl', 'sourceUrl']) {
        const value = image[field];
        if (typeof value === 'string' && value.trim() !== '' && !/^https:\/\/\S+$/.test(value)) {
          errors.push(`${where}: image.${field} is not https: "${value}"`);
        }
      }
      noEmDash(where, 'image.alt', image.alt);
      if (image.caption !== undefined && image.caption !== null) {
        if (typeof image.caption !== 'string' || image.caption.trim() === '') {
          errors.push(`${where}: image.caption must be a non-empty string with no em dash`);
        } else {
          noEmDash(where, 'image.caption', image.caption);
        }
      }
    }

    if (data.related !== undefined && data.related !== null) {
      if (!Array.isArray(data.related)) {
        errors.push(`${where}: related must be an array`);
      } else {
        data.related.forEach((rel, idx) => {
          const at = `${where}: related[${idx}]`;
          if (!rel || typeof rel !== 'object' || Array.isArray(rel) ||
              typeof rel.label !== 'string' || rel.label.trim() === '' ||
              typeof rel.href !== 'string' || !WATCH_TYPE_RELATED_RE.test(rel.href)) {
            errors.push(`${at}: must be {label, href} with an allowed internal href`);
            return;
          }
          noEmDash(at, 'label', rel.label);
          const brandMatch = rel.href.match(/^\/brands\/([a-z0-9-]+)\/$/);
          if (brandMatch && brandSlugs.size > 0 && !brandSlugs.has(brandMatch[1])) {
            errors.push(`${at}: href "${rel.href}" has no brand entry`);
          }
          const timepieceMatch = rel.href.match(/^\/learn\/timepieces\/#([a-z0-9-]+)$/);
          if (timepieceMatch && timepieceSlugs.size > 0 && !timepieceSlugs.has(timepieceMatch[1])) {
            errors.push(`${at}: href "${rel.href}" has no timepiece entry`);
          }
          const standardsMatch = rel.href.match(/^\/learn\/standards\/[a-z0-9-]+\/#entry-([a-z0-9-]+)$/);
          if (standardsMatch && standardsAnchors && !standardsAnchors.has(standardsMatch[1])) {
            errors.push(`${at}: href "${rel.href}" has no standards entry`);
          }
        });
      }
    }

    if (typeof body === 'string' && body.includes('—')) {
      errors.push(`${where}: body contains an em dash`);
    }
  }

  for (const slug of WATCH_TYPES_ORDER) {
    if (!seen.has(slug)) errors.push(`watch-types: missing watch type content for slug "${slug}"`);
  }

  return errors;
}

/** Part introductions (copy doc section 20): one per READING_ORDER slug. */
export function validateIntros(entries, readingOrder = READING_ORDER) {
  const errors = [];
  const expected = new Set(readingOrder);
  const seen = new Set();
  const caps = { overview: 80, whyBeforeGuided: 40 };
  for (const { file, data } of entries ?? []) {
    const where = `intros: ${file}`;
    if (!data || typeof data !== 'object') {
      errors.push(`${where}: missing frontmatter data`);
      continue;
    }
    const slug = data.slug;
    if (typeof slug !== 'string' || slug.trim() === '') {
      errors.push(`${where}: missing or empty "slug"`);
    } else {
      if (seen.has(slug)) errors.push(`${where}: duplicate slug "${slug}"`);
      seen.add(slug);
      if (file !== `${slug}.md`) errors.push(`${where}: slug "${slug}" must match its filename`);
      if (!expected.has(slug)) errors.push(`${where}: unknown slug "${slug}" (not in READING_ORDER)`);
    }
    for (const field of ['overview', 'whyBeforeGuided']) {
      const value = data[field];
      if (typeof value !== 'string' || value.trim() === '') {
        errors.push(`${where}: missing or empty "${field}"`);
        continue;
      }
      if (value.includes('—')) errors.push(`${where}: ${field} contains an em dash`);
      if (value.includes('!')) errors.push(`${where}: ${field} contains an exclamation mark`);
      if (upperShare(value) > 0.8) errors.push(`${where}: ${field} is ALL-CAPS`);
      const n = wordCount(value);
      if (n > caps[field]) errors.push(`${where}: ${field} is ${n} words (max ${caps[field]}): "${value}"`);
    }
  }
  for (const slug of readingOrder) {
    if (!seen.has(slug)) errors.push(`intros: missing introduction content for slug "${slug}"`);
  }
  return errors;
}

function main() {
  const arg = process.argv.find((a) => a.startsWith('--content-dir='));
  const contentDir = arg ? resolve(arg.slice('--content-dir='.length)) : join(ROOT, 'src', 'content', 'parts');

  let entries;
  try {
    entries = loadContent(contentDir);
  } catch (err) {
    console.error(`validate-content: ${err.message}`);
    process.exit(1);
  }

  let timelineEntries;
  try {
    timelineEntries = loadContent(join(ROOT, 'src', 'content', 'timeline'));
  } catch (err) {
    console.error(`validate-content: timeline: ${err.message}`);
    process.exit(1);
  }

  const learnArg = process.argv.find((a) => a.startsWith('--learn-file='));
  const learnFile = learnArg
    ? resolve(learnArg.slice('--learn-file='.length))
    : join(ROOT, 'src', 'data', 'learn.ts');
  let guidedSteps;
  try {
    guidedSteps = parseGuidedSteps(readFileSync(learnFile, 'utf8'));
    if (guidedSteps.length === 0) {
      console.error(`validate-content: no guided steps found in ${learnFile}`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`validate-content: ${err.message}`);
    process.exit(1);
  }

  const timepiecesArg = process.argv.find((a) => a.startsWith('--timepieces-dir='));
  const timepiecesDir = timepiecesArg
    ? resolve(timepiecesArg.slice('--timepieces-dir='.length))
    : join(ROOT, 'src', 'content', 'timepieces');
  let timepieceEntries;
  try {
    timepieceEntries = loadContent(timepiecesDir);
  } catch (err) {
    console.error(`validate-content: ${err.message}`);
    process.exit(1);
  }

  const partSlugs = partDefSlugs();
  const { errors, anchors } = validateContent(entries, partSlugs, guidedSteps);
  const timelineResult = validateTimeline(timelineEntries, READING_ORDER, entries);
  errors.push(...timelineResult.errors);
  errors.push(...validateTimepieces(timepieceEntries, partSlugs));

  const introsArg = process.argv.find((a) => a.startsWith('--intros-dir='));
  const introsDir = introsArg
    ? resolve(introsArg.slice('--intros-dir='.length))
    : join(ROOT, 'src', 'content', 'intros');
  let introEntries = [];
  try {
    introEntries = loadContent(introsDir);
  } catch (err) {
    errors.push(`intros content: ${err.message}`);
  }
  errors.push(...validateIntros(introEntries));

  let typeEntries = [];
  try {
    typeEntries = loadContent(join(ROOT, 'src', 'content', 'types'));
  } catch (err) {
    errors.push(`types content: ${err.message}`);
  }
  if (typeEntries.length > 0) {
    const typeResult = validateTypes(typeEntries, {
      partSlugs,
      // Timeline ids rendered on the timeline page (primary slug ids
      // included), not only part-history anchors: type seeAlso entries
      // may point at slug-addressed entries with no part anchors.
      anchors: new Set([...anchors, ...timelineResult.ids]),
      imageDir: join(ROOT, 'public', 'assets', 'types'),
    });
    errors.push(...typeResult.errors);
  }

  const brandsArg = process.argv.find((a) => a.startsWith('--brands-dir='));
  const brandsDir = brandsArg
    ? resolve(brandsArg.slice('--brands-dir='.length))
    : join(ROOT, 'src', 'content', 'brands');
  let brandEntries = [];
  try {
    brandEntries = loadContent(brandsDir);
  } catch (err) {
    errors.push(`brands content: ${err.message}`);
  }
  if (brandEntries.length > 0) {
    errors.push(...validateBrands(brandEntries, {
      imageDir: join(ROOT, 'public', 'assets', 'brands'),
    }));
  }

  const guidesArg = process.argv.find((a) => a.startsWith('--guides-dir='));
  const guidesDir = guidesArg
    ? resolve(guidesArg.slice('--guides-dir='.length))
    : join(ROOT, 'src', 'content', 'guides');
  let guideEntries = [];
  try {
    guideEntries = loadContent(guidesDir);
  } catch (err) {
    errors.push(`guides content: ${err.message}`);
  }
  if (guideEntries.length > 0) {
    errors.push(...validateGuides(guideEntries, { partSlugs }));
  }

  const modelsArg = process.argv.find((a) => a.startsWith('--models-dir='));
  const modelsDir = modelsArg
    ? resolve(modelsArg.slice('--models-dir='.length))
    : join(ROOT, 'src', 'content', 'models');
  let modelEntries = [];
  try {
    modelEntries = loadContentRecursive(modelsDir);
  } catch (err) {
    errors.push(`models content: ${err.message}`);
  }
  if (modelEntries.length > 0) {
    errors.push(...validateModels(modelEntries, {
      brandSlugs: new Set(
        brandEntries.map((e) => e.data.slug).filter((s) => typeof s === 'string' && s.trim() !== ''),
      ),
      timepieceSlugs: new Set(
        timepieceEntries.map((e) => e.data.slug).filter((s) => typeof s === 'string' && s.trim() !== ''),
      ),
      imageDir: join(ROOT, 'public', 'assets', 'models'),
    }));
  }

  const watchTypesArg = process.argv.find((a) => a.startsWith('--watch-types-dir='));
  const watchTypesDir = watchTypesArg
    ? resolve(watchTypesArg.slice('--watch-types-dir='.length))
    : join(ROOT, 'src', 'content', 'watch-types');
  let watchTypeEntries = [];
  try {
    watchTypeEntries = loadContent(watchTypesDir);
  } catch (err) {
    errors.push(`watch-types content: ${err.message}`);
  }
  if (watchTypeEntries.length > 0) {
    // Standards entry ids, text-scanned from src/data/learn.ts (plain
    // Node ESM cannot import TS; ids are the `id: '<x>'` fields of
    // STANDARD_ENTRIES, the only such fields in that block).
    let standardsAnchors = null;
    try {
      const learnSource = readFileSync(learnFile, 'utf8');
      const blockStart = learnSource.indexOf('STANDARD_ENTRIES');
      const blockEnd = learnSource.indexOf('STANDARD_GROUPS', blockStart);
      if (blockStart >= 0 && blockEnd > blockStart) {
        standardsAnchors = new Set(
          [...learnSource.slice(blockStart, blockEnd).matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]),
        );
      }
    } catch {
      standardsAnchors = null;
    }
    errors.push(...validateWatchTypes(watchTypeEntries, {
      brandSlugs: new Set(
        brandEntries.map((e) => e.data.slug).filter((s) => typeof s === 'string' && s.trim() !== ''),
      ),
      timepieceSlugs: new Set(
        timepieceEntries.map((e) => e.data.slug).filter((s) => typeof s === 'string' && s.trim() !== ''),
      ),
      standardsAnchors,
      imageDir: join(ROOT, 'public', 'assets', 'watch-types'),
    }));
  }

  if (errors.length > 0) {
    console.error(`validate-content: ${errors.length} error(s):`);
    for (const e of errors) console.error(`- ${e}`);
    process.exit(1);
  }
  console.log(
    `validate-content: ok — ${entries.length} content files (${READING_ORDER.length} Learn slugs), ${timelineEntries.length} timeline files, ${typeEntries.length} type files, ${timepieceEntries.length} timepieces, ${brandEntries.length} brands, ${guideEntries.length} guides, ${modelEntries.length} models, ${watchTypeEntries.length} watch types, ${introEntries.length} intros, ${guidedSteps.length} guided steps`,
  );
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) main();
