// Print one module's full text (every field) for review, without opening the
// one-line JSON files. Text is printed as stored: nothing is stripped.
//
// Run: node content/show-module.mjs <course> <module> [FIELD]
//      node content/show-module.mjs <course>            (list the modules)
import fs from 'fs';

const FILES = { 'ai-eng': 'content.json', 'ai-foundations': 'ai-foundations.json', 'ai-architect': 'ai-architect.json' };
const [, , course, id, field] = process.argv;
if (!Object.hasOwn(FILES, course ?? '')) {
  console.error(`Usage: node content/show-module.mjs <${Object.keys(FILES).join('|')}> [module] [field]`);
  process.exit(1);
}
const d = JSON.parse(fs.readFileSync(new URL('./' + FILES[course], import.meta.url), 'utf8'));
if (!id) {
  for (const m of d.MODULES) console.log(`${m.block}  ${m.id}  ${m.title}`);
  process.exit(0);
}
const mod = d.MODULES.find((m) => m.id === id);
if (!mod) {
  console.error(`No module "${id}" in ${course}. Modules: ${d.MODULES.map((m) => m.id).join(', ')}`);
  process.exit(1);
}
const out = {
  MODULES: mod,
  STEPS: d.STEPS?.[id],
  PLAIN: d.PLAIN[id],
  DEEP: d.DEEP[id],
  DEPTH: d.DEPTH[id],
  PATTERNS: d.PATTERNS[id],
  QUIZ: d.QUIZ[id],
  CARDS: d.CARDS.map((c, i) => ({ i, ...c })).filter((c) => c.m === id),
};
if (field && !Object.hasOwn(out, field)) {
  console.error(`No field "${field}". Fields: ${Object.keys(out).join(', ')}`);
  process.exit(1);
}
const print = (v, path) => {
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) print(x, `${path}.${k}`);
  else console.log(`\n[${path}]\n${v}`);
};
for (const [k, v] of Object.entries(out)) if (!field || field === k) print(v, k);
