// Build src/generated/captions.json from src/content/parts/*.md.
//
// The simulator bundles only this captions-only JSON (tier1/2/3 per slug),
// never the longform Learn prose. This module also owns the small YAML
// frontmatter parser shared with scripts/validate-content.mjs: the content
// files use a deliberately small YAML subset (plain/quoted scalars, block
// scalars, lists, and lists of small maps for history items), so no extra
// dependency is pulled in for authoring-time tooling.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const READING_ORDER = [
  'mainspring-barrel',
  'centre-wheel',
  'third-wheel',
  'fourth-wheel',
  'going-train',
  'escape-wheel',
  'pallet-fork',
  'balance-wheel',
  'hairspring',
  'bridges-and-cocks',
  'mainplate-and-jewels',
  'dial',
  'hands',
];

export function wordCount(s) {
  return (String(s).match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) ?? []).length;
}

export function upperShare(s) {
  const letters = String(s).replace(/[^A-Za-z]/g, '');
  if (letters.length === 0) return 0;
  return letters.replace(/[^A-Z]/g, '').length / letters.length;
}

export function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Timeline anchor for a history item, derived from its date + part slug. */
export function historyAnchor(slug, date) {
  return `${slugify(date)}-${slug}`;
}

function unquote(value) {
  const v = value.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) {
    return v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}

function parseFlowList(value) {
  const inner = value.trim().slice(1, -1).trim();
  if (inner === '') return [];
  return inner.split(',').map((part) => unquote(part));
}

/**
 * Parse the frontmatter subset used by src/content/parts/*.md.
 * Returns { data, body }.
 */
export function parseFrontmatter(text, source = '<content>') {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${source}: missing --- frontmatter block`);
  const lines = match[1].split(/\r?\n/);
  const body = match[2] ?? '';
  let i = 0;

  const indentOf = (line) => line.match(/^ */)[0].length;
  const isBlank = (line) => line.trim() === '';

  function skipBlanks() {
    while (i < lines.length && isBlank(lines[i])) i += 1;
  }

  function parseBlockScalar(style, parentIndent) {
    const folded = style.startsWith('>');
    const collected = [];
    let blockIndent = null;
    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        collected.push('');
        i += 1;
        continue;
      }
      const ind = indentOf(line);
      if (ind <= parentIndent) break;
      if (blockIndent === null) blockIndent = ind;
      collected.push(line.slice(blockIndent));
      i += 1;
    }
    while (collected.length && collected[collected.length - 1] === '') collected.pop();
    return folded
      ? collected.map((l) => l.trim()).filter(Boolean).join(' ')
      : collected.join('\n');
  }

  function parseValue(inline, keyIndent) {
    const v = (inline ?? '').trim();
    if (v === '>' || v === '>-' || v === '|' || v === '|-') {
      return parseBlockScalar(v, keyIndent);
    }
    if (v.startsWith('[') && v.endsWith(']')) return parseFlowList(v);
    if (v !== '') return unquote(v);
    // Empty inline value: nested block (list or map) on following lines.
    skipBlanks();
    if (i >= lines.length || indentOf(lines[i]) <= keyIndent) return null;
    return parseBlockAt(indentOf(lines[i]));
  }

  function splitKey(line) {
    const idx = line.indexOf(':');
    if (idx === -1) return null;
    const rest = line.slice(idx + 1);
    if (rest !== '' && !rest.startsWith(' ')) return null;
    return { key: line.slice(0, idx).trim(), inline: rest.trim() };
  }

  function parseBlockAt(indent) {
    skipBlanks();
    if (i >= lines.length) return null;
    const first = lines[i].slice(indent);
    if (first.startsWith('- ') || first === '-') return parseList(indent);
    return parseMap(indent);
  }

  function parseMap(indent, firstEntry) {
    const obj = firstEntry ? { ...firstEntry } : {};
    while (i < lines.length) {
      if (isBlank(lines[i])) {
        i += 1;
        continue;
      }
      const ind = indentOf(lines[i]);
      if (ind < indent) break;
      if (ind > indent) throw new Error(`${source}: unexpected indent at: ${lines[i]}`);
      const entry = splitKey(lines[i].slice(indent));
      if (!entry) throw new Error(`${source}: expected "key: value" at: ${lines[i]}`);
      i += 1;
      obj[entry.key] = parseValue(entry.inline, indent);
    }
    return obj;
  }

  function parseList(indent) {
    const list = [];
    while (i < lines.length) {
      if (isBlank(lines[i])) {
        i += 1;
        continue;
      }
      const ind = indentOf(lines[i]);
      if (ind !== indent) break;
      const rest = lines[i].slice(indent);
      if (!rest.startsWith('- ') && rest !== '-') break;
      const itemText = rest === '-' ? '' : rest.slice(2);
      i += 1;
      if (itemText.trim() === '') {
        skipBlanks();
        list.push(i < lines.length ? parseBlockAt(indentOf(lines[i])) : null);
        continue;
      }
      const entry = splitKey(itemText);
      if (entry && !itemText.startsWith('"') && !itemText.startsWith("'")) {
        // Map item: first key on the "- " line, sibling keys indented to match.
        const itemIndent = indent + 2;
        const firstValue = parseValue(entry.inline, itemIndent);
        list.push(parseMap(itemIndent, { [entry.key]: firstValue }));
      } else {
        list.push(unquote(itemText));
      }
    }
    return list;
  }

  const data = parseBlockAt(0) ?? {};
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${source}: frontmatter must be a map`);
  }
  return { data, body };
}

export function loadContent(contentDir) {
  const files = readdirSync(contentDir)
    .filter((f) => f.endsWith('.md'))
    .sort();
  return files.map((file) => {
    const text = readFileSync(join(contentDir, file), 'utf8');
    const { data, body } = parseFrontmatter(text, file);
    return { file, data, body };
  });
}

function argValue(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

export function main() {
  const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
  const contentDir = resolve(root, argValue('content-dir', 'src/content/parts'));
  const outFile = resolve(
    root,
    argValue('out', 'src/generated/captions.json'),
  );

  let entries;
  try {
    entries = loadContent(contentDir);
  } catch (err) {
    console.error(`build-captions: ${err.message}`);
    process.exit(1);
  }

  const bySlug = new Map();
  for (const { file, data } of entries) {
    if (typeof data.slug !== 'string' || data.slug === '') {
      console.error(`build-captions: ${file}: missing slug`);
      process.exit(1);
    }
    bySlug.set(data.slug, data);
  }

  const ordered = [
    ...READING_ORDER.filter((s) => bySlug.has(s)),
    ...[...bySlug.keys()].filter((s) => !READING_ORDER.includes(s)).sort(),
  ];
  const captions = {};
  for (const slug of ordered) {
    const d = bySlug.get(slug);
    captions[slug] = { tier1: d.tier1, tier2: d.tier2, tier3: d.tier3 };
  }

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify(captions, null, 2)}\n`);
  console.log(`build-captions: wrote ${ordered.length} slugs to ${outFile}`);
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (invokedDirectly) main();
