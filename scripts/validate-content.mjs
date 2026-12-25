// Content validation gates for src/content/parts/*.md (npm run validate:content).
// Exit 1 on any gate failure. Gates (plan Task 3 / design §6.4):
// - slug parity: every PartDef slug has a LearnPage content file, content
//   slugs are exactly the PartDefs plus going-train (LearnPage-only), and
//   each file's slug matches its filename.
// - every history item has date + text + sourceUrl (a URL).
// - Tier-1 <= 7 words.
// - no ALL-CAPS app copy: name/tier1/tier2/tier3 fail if >80% of letters
//   are uppercase (calm sentence-case tone rule).
// - seeAlso entries are known Learn slugs or timeline#<anchor> links whose
//   anchor is derived from a history item (see historyAnchor).
// Part pages having a ?part=<slug> link is checked in Task 4 build output.
// Task 8 (headless determinism probe) needs no gate here: CI runs the
// vitest determinism test alongside validate:content.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  READING_ORDER,
  historyAnchor,
  loadContent,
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
  'tier3',
  'role',
  'connections',
  'inSimulator',
];

export function validateContent(entries, partSlugs) {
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
    if (!Array.isArray(data.tier2) || data.tier2.length === 0 ||
        data.tier2.some((l) => typeof l !== 'string' || l.trim() === '')) {
      errors.push(`${where}: tier2 must be a non-empty array of strings`);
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
      ['tier3', data.tier3],
      ...(Array.isArray(data.tier2) ? data.tier2.map((l, i2) => [`tier2[${i2}]`, l]) : []),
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

  return { errors, anchors };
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

  const { errors } = validateContent(entries, partDefSlugs());
  if (errors.length > 0) {
    console.error(`validate-content: ${errors.length} error(s):`);
    for (const e of errors) console.error(`- ${e}`);
    process.exit(1);
  }
  console.log(
    `validate-content: ok — ${entries.length} content files (${READING_ORDER.length} Learn slugs)`,
  );
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) main();
