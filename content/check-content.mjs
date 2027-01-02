// Mechanical checks for the course JSON files. Finds breakage, not wrong facts:
//   - missing or empty per-module sections, duplicate ids, malformed resources
//   - code damaged by extraction (control characters, regex escapes that lost "\")
//   - Python samples that do not parse (needs Python; reported as SKIPPED without it)
//   - an inventory of model names and "as of" dates, to check by hand
//
// Run: node content/check-content.mjs [course] [--links]
// Exit code 1 if anything fails. A skipped check is not a pass.
import fs from 'fs';
import { spawnSync } from 'child_process';

const COURSES = [
  { course: 'ai-eng', json: 'content.json' },
  { course: 'ai-foundations', json: 'ai-foundations.json' }, // its samples are pseudocode
  { course: 'ai-architect', json: 'ai-architect.json' },
];
const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith('--'));
const picked = COURSES.filter((c) => !only || c.course === only);
if (!picked.length) {
  console.error(`Unknown course "${only}". Use one of: ${COURSES.map((c) => c.course).join(', ')}`);
  process.exit(1);
}

const fails = [];
const samples = [];
const links = new Map();
const strings = (x, path, visit) => {
  if (typeof x === 'string') visit(x, path);
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) strings(v, `${path}.${k}`, visit);
};

for (const { course, json } of picked) {
  const d = JSON.parse(fs.readFileSync(new URL('./' + json, import.meta.url), 'utf8'));
  const ids = d.MODULES.map((m) => m.id);
  const names = new Map();
  const dates = new Map();
  const params = new Map();
  const note = (map, key, where) => map.set(key, (map.get(key) || new Set()).add(where));

  for (const id of new Set(ids)) {
    if (ids.filter((x) => x === id).length > 1) fails.push(`${course} ${id}: duplicate module id`);
    for (const part of ['PLAIN', 'DEEP', 'DEPTH', 'PATTERNS', 'QUIZ']) {
      const v = d[part]?.[id];
      if (!v || (Array.isArray(v) && !v.length)) fails.push(`${course} ${id}: ${part} is missing`);
    }
    for (const r of d.DEEP?.[id]?.res || []) {
      if (!Array.isArray(r) || r.length !== 3 || !r[0]) {
        fails.push(`${course} ${id}: malformed resource ${JSON.stringify(r).slice(0, 80)}`);
      } else if (/^https?:/.test(r[1])) note(links, r[1], `${course} ${id}`);
    }
    const code = d.PATTERNS?.[id]?.code || '';
    // Settings some current models reject: check each against the model it is sent to.
    for (const m of code.matchAll(/\b(temperature|top_p|top_k|budget_tokens|tool_choice)\b\s*[=:"']/g)) note(params, m[1], `PATTERNS.${id}.code`);
    if (/(^|\n)\s*(import|from)\s+\w+/.test(code) && course !== 'ai-foundations') samples.push({ where: `${course} ${id}`, code });
    // e.g. r"ignores+(all" or r"d{3}-d{2}": \s or \d that lost its backslash
    for (const m of code.matchAll(/\br(["'])((?:(?!\1)[^\n])*)\1/g)) {
      if (/[a-z)]s[+*][a-z(]|(^|[^\\a-z])d\{\d/.test(m[2])) fails.push(`${course} ${id}: regex may have lost its backslashes: ${m[0].slice(0, 70)}`);
    }
  }
  // Learners' flashcard progress is saved under these ids: never reuse or renumber one.
  const cardIds = new Set();
  d.CARDS.forEach((c, i) => {
    if (c.id === undefined || c.id === '') fails.push(`${course} card ${i}: no id`);
    else if (cardIds.has(String(c.id))) fails.push(`${course} card ${i}: duplicate id ${c.id}`);
    cardIds.add(String(c.id));
    if (!ids.includes(c.m)) fails.push(`${course} card ${i}: unknown module ${c.m}`);
  });
  // The marketing pages keep their own copy of titles, minutes and module counts.
  const site = (f) => fs.readFileSync(new URL('../app-next/lib/' + f, import.meta.url), 'utf8');
  const section = site('syllabus.ts').split(`"${course}": [`)[1]?.split(/\n  \],/)[0] || '';
  const listed = [...section.matchAll(/\["([^"]+)", (\d+)\]/g)].map((m) => `${m[1]}|${m[2]}`);
  if (listed.join('\n') !== d.MODULES.map((m) => `${m.title}|${m.estMin}`).join('\n')) fails.push(`${course}: app-next/lib/syllabus.ts does not match the modules`);
  const count = Number(site('courses.ts').split(`slug: "${course}"`)[1]?.match(/moduleCount: (\d+)/)?.[1]);
  if (count !== ids.length) fails.push(`${course}: courses.ts says ${count} modules, the content has ${ids.length}`);
  for (const [id, steps] of Object.entries(d.STEPS || {})) {
    steps.forEach((s, i) => {
      const at = `${course} STEPS.${id}[${i}]`;
      for (const k of ['title', 'scene', 'q', 'say', 'key']) if (!s[k]) fails.push(`${at}: ${k} is missing`);
      if (!(s.o?.length > 1) || s.o.some((o) => o.length !== 2 || !o[0] || !o[1])) fails.push(`${at}: every option needs text and feedback`);
      if (!s.o?.[s.a]) fails.push(`${at}: the answer is not one of the options`);
      if (s.try?.kind === 'compare') {
        const keys = s.try.groups.reduce((acc, g) => acc.flatMap((a) => g.opts.map((_, n) => [...a, n])), [[]]).map((k) => k.join('-'));
        for (const k of keys) if (!s.try.views[k]?.items?.length || !s.try.views[k].note) fails.push(`${at}: no view for choice ${k}`);
      } else if (s.try && !['flow', 'bars'].includes(s.try.kind)) fails.push(`${at}: unknown activity ${s.try.kind}`);
    });
  }
  for (const part of ['PLAIN', 'DEEP', 'DEPTH', 'PATTERNS', 'QUIZ', 'STEPS']) {
    for (const id of Object.keys(d[part] || {})) if (!ids.includes(id)) fails.push(`${course}: ${part}.${id} has no module`);
  }
  strings(d, '', (s, path) => {
    const p = path.split('.').slice(1, 4).join('.');
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)) fails.push(`${course} ${p}: control character (a damaged escape)`);
    for (const m of s.matchAll(/\b(claude-[a-z]+-[\d-]+|(?:Opus|Sonnet|Haiku|Fable|Mythos|GPT|Gemini|Gemma|Llama|Grok|DeepSeek|Qwen|Kimi|Mistral|GLM|MiniMax|Phi)[- ]?[A-Z]?\d+(?:\.\d+)*)/g)) note(names, m[0], p);
    for (const m of s.matchAll(/\b(?:as of (?:[A-Z][a-z]+ )?|(?:January|February|March|April|May|June|July|August|September|October|November|December) )20\d\d/gi)) note(dates, m[0], p);
  });

  console.log(`\n=== ${course}: ${ids.length} modules ===`);
  const show = (label, map) => {
    console.log(`${label}: ${map.size || 'none'}`);
    for (const [k, w] of [...map].sort()) console.log(`  ${k} (${w.size}): ${[...w].slice(0, 4).join(', ')}${w.size > 4 ? ', ...' : ''}`);
  };
  show('Model names to verify', names);
  show('Dated statements', dates);
  show('API settings some models reject', params);
}

// Parse only; nothing is executed.
const py = [['python3'], ['python'], ['py', '-3']].find(([c, ...a]) => {
  const r = spawnSync(c, [...a, '-c', 'print("ok")'], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.trim() === 'ok';
});
if (!py) console.log(`\nSKIPPED: Python syntax of ${samples.length} samples (Python is not installed)`);
else {
  for (const s of samples) {
    const r = spawnSync(py[0], [...py.slice(1), '-c', 'import ast,sys; ast.parse(sys.stdin.buffer.read().decode("utf-8"))'], { input: s.code, encoding: 'utf8' });
    if (r.status !== 0) fails.push(`${s.where}: Python does not parse: ${(r.stderr || '').trim().split('\n').slice(-1)[0]}`);
  }
  console.log(`\nPython syntax: ${samples.length} samples parsed`);
}

if (args.includes('--links')) {
  const queue = [...links];
  let blocked = 0;
  const check = async ([url, where]) => {
    try {
      const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0' } });
      await r.body?.cancel();
      if (r.status === 404 || r.status === 410) fails.push(`dead link ${r.status}: ${url} (${[...where].join(', ')})`);
      else if (!r.ok) { blocked++; console.log(`check by hand, HTTP ${r.status}: ${url}`); }
      else if (r.redirected && r.url.replace(/[/#?].{0,1}$/, '') !== url.replace(/#.*$|\/$/g, '')) console.log(`moved: ${url} -> ${r.url}`);
    } catch (e) { blocked++; console.log(`check by hand, ${e.cause?.code || e.name}: ${url}`); }
  };
  await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await check(queue.shift()); }));
  console.log(`Links: ${links.size} checked, ${blocked} could not be confirmed`);
}

console.log(fails.length ? `\n${fails.length} problem(s):\n- ${fails.join('\n- ')}` : '\nNo mechanical problems found.');
process.exitCode = fails.length ? 1 : 0;
