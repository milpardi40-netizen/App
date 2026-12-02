#!/usr/bin/env node
/**
 * Merge a partial (`--only iq`) core-audio index into the published one.
 *
 *   node scripts/content/mergeCoreAudioIndex.mjs <published core-audio-index.json> [partial.iq.json] [--out merged.json]
 *
 * Used when publishing the Iraqi bundles WITHOUT a full CI re-render.
 * On a normal full CI render the index is rebuilt from scratch and this is not needed.
 * The merged file is what gets uploaded to the release as `core-audio-index.json`.
 */
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const publishedPath = argv[0];
const partialPath = argv[1] && !argv[1].startsWith('--') ? argv[1] : 'content-packs/core-bundles/core-audio-index.iq.json';
const outIdx = argv.indexOf('--out');
const outPath = outIdx >= 0 ? argv[outIdx + 1] : 'content-packs/core-bundles/core-audio-index.merged.json';

if (!publishedPath) { console.error('usage: mergeCoreAudioIndex.mjs <published core-audio-index.json> [partial] [--out merged.json]'); process.exit(2); }
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const published = read(publishedPath);
const partial = read(partialPath);

if (!published || typeof published !== 'object' || !published.languages) {
  console.error('published index does not look like core-audio-index.json (missing .languages)');
  process.exit(1);
}
const partialLangs = partial.languages || {};
const langs = Object.keys(partialLangs);
if (!langs.length) { console.error('partial index has no languages to merge'); process.exit(1); }
for (const lang of langs) {
  const list = partialLangs[lang];
  if (lang in published.languages) {
    const before = published.languages[lang].length;
    console.log(`replacing existing ${lang} entries: ${before} -> ${list.length}`);
  } else {
    console.log(`adding ${lang}: ${list.length} entries`);
  }
  for (const entry of list) {
    if (!entry.text || !entry.audio) { console.error(`entry missing text/audio in ${lang}: ${JSON.stringify(entry).slice(0, 120)}`); process.exit(1); }
  }
  published.languages[lang] = list;
}
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(published));
console.log(`merged -> ${outPath}`);
console.log('languages:', Object.keys(published.languages).map(k => `${k}=${published.languages[k].length}`).join(', '));
