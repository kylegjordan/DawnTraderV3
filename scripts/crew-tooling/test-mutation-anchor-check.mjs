#!/usr/bin/env node
// B-MUTATION-ANCHOR-CHECK (row 5h1, KD-214) plan item P-4 — the proofs for mutation-anchor-check.mjs.
//
// Every case is judged by the checker's EXIT CODE plus the output that exit code implies (judge()). Every red case
// is built from a base that is first shown green in the same run, so a red result can only come
// from the one edit the case makes. Fixtures are copies in a temp dir (each its own `git init`,
// because discovery reads `git ls-files`); nothing in the repo is changed.
//
// Cases: green · red zero · red duplicate (Python and JS — JS String.replace misses a second match) ·
// red unparseable · red line-number anchor unpinned (and the same anchor pinned: green) · stale pin ·
// EXCEPTED that applies (green) · EXCEPTED that no longer applies (red) · stale not_harnesses entry ·
// unlisted harness · declared-count mismatch (C-1) · O-3 positive control on drift_mutations.py ·
// F-1 line endings, all from .gitattributes per target (every fixture carries the repo's own
// .gitattributes unless a case overrides it): the measure-gate target written CRLF but attributed lf is
// green · the same target attributed crlf reads its LF-only anchor ZERO · no attribute on a target whose
// anchor spans a line break · a manifest row still carrying the retired `eol` field · the keyholder
// .ps1 green at crlf and red when pinned lf · a match:"line" target attributed crlf still counted ·
// C-2: one REAL harness per target-resolution form (fixed · identifier map · per-arm path under a base,
// in place and restored · the same by scratch copy with a two-edit arm, plus a red on its SECOND edit ·
// call-site) · C-1: JS single, double and no-substitution template anchors counted, a red on the
// double-quoted one, and a substitution template UNCHECKED (red unpinned, green pinned) · F-A: a JS test
// whose first `.replace(` argument is `once(` or a bare identifier is discovered (red unlisted, green on
// not_harnesses), and a member-expression first argument is not (the stated limit, pinned green so a
// widening shows) · F-C: a harness row whose lang is not py or js (red) · a manifest of another schema (exit 2) ·
// F-G: a self-asserting not_harnesses row whose file still holds its `requires` text (green), the same file with
// the assertion deleted (red), a self-asserting reason with no requires (red), requires on a glob row (red) and
// an empty requires list (red) — each red also judged on its own F-G message.
//
// The whole-repo run is NOT here: it is the second CI invocation, its own blocking step since P-6
// (kept separate so a red says which failed: the checker's proofs, or the repo's anchors).
//
// Usage: node scripts/crew-tooling/test-mutation-anchor-check.mjs     exit 0 = every proof held.

import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const CHECK = join(HERE, 'mutation-anchor-check.mjs');
const REAL = JSON.parse(readFileSync(join(HERE, 'mutation-anchor-manifest.json'), 'utf8'));
const GITATTR = readFileSync(join(ROOT, '.gitattributes'), 'utf8');
const temps = [];

function fixture(files, manifest) {
  const dir = mkdtempSync(join(tmpdir(), 'mac-proof-'));
  temps.push(dir);
  for (const [p, body] of Object.entries({ '.gitattributes': GITATTR, ...files })) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  const g = (args) => {
    const r = spawnSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: dir, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`);
  };
  g(['init', '-q']);
  g(['add', '-A']);
  const mpath = join(dir, '..', `${dir.split(/[\\/]/).pop()}.manifest.json`);
  temps.push(mpath);
  writeFileSync(mpath, JSON.stringify({ schema: 'mutation-anchor-manifest/1', not_harnesses: [], unchecked: [], excepted: [], ...manifest }));
  return { dir, mpath };
}

function check({ dir, mpath }) {
  const r = spawnSync(process.execPath, [CHECK, '--root', dir, '--manifest', mpath], { encoding: 'utf8', maxBuffer: 64 << 20 });
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

// replace exactly one occurrence, or refuse: a fixture edit that silently does nothing would make
// its red case unable to fail
function edit(text, find, repl) {
  const n = text.split(find).length - 1;
  if (n !== 1) throw new Error(`fixture edit expects 1 match of ${JSON.stringify(find.slice(0, 60))}, found ${n}`);
  return text.replace(find, () => repl);
}

// Langston, Step-4 re-review finding (b): the exit code alone is not enough. A checker that crashes
// before it runs (the static typescript import did, at module link time) exits 1 with no output, and
// every red case below would have read PASS. So a case also requires the output its exit code implies:
// exit 0 and 1 carry the RESULT: summary line, exit 1 at least one FAIL finding line, exit 2 the
// "could not run" refusal. No case here passes --ci: under --ci a finding prints
// "::error::mutation-anchor: ..." with no "FAIL " line, so a future --ci case breaks the exit-1 rule below.
const SHAPE = {
  0: [/^RESULT: /m],
  1: [/^RESULT: /m, /^FAIL /m],
  2: [/could not run/],
};
let pass = 0, fail = 0;
function judge(name, r, want, also = []) {
  const missing = r.code === want ? [...(SHAPE[want] || []), ...also].filter((rx) => !rx.test(r.out)).map(String) : [];
  const ok = r.code === want && missing.length === 0;
  if (ok) pass++; else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: exit ${r.code}, want ${want}${missing.length ? `, output lacks ${missing.join(' and ')}` : ''}`);
  if (!ok) console.log(r.out.split('\n').map((l) => `    ${l}`).join('\n'));
}
function expect(name, fx, want, also = []) { judge(name, check(fx), want, also); }

// ---- synthetic Python harness (table form) -------------------------------------------------------
const PY_TARGET = 'def f(a, b):\n    if a > 1:\n        return a\n    return b\n';
const PY_HARNESS = [
  'MUTATIONS = [',
  '    ("guard a", "src/mod.py", "    if a > 1:", "    if True:"),',
  '    ("guard b", "src/mod.py", "    return b", "    return None"),',
  ']',
  '',
].join('\n');
const PY_SPEC = { id: 1, harness: 'tools/mutate_demo.py', lang: 'py', container: 'MUTATIONS', forms: [{ find: 2, target: 1 }], declared: 2 };
const py = (o = {}) => fixture({ 'src/mod.py': o.target ?? PY_TARGET, 'tools/mutate_demo.py': o.harness ?? PY_HARNESS, ...(o.extra || {}) },
  { harnesses: [{ ...PY_SPEC, ...(o.spec || {}) }], ...(o.manifest || {}) });

expect('green — every anchor matches once', py(), 0);
expect('red zero — the target line was rewritten', py({ target: edit(PY_TARGET, 'if a > 1:', 'if a >= 1:') }), 1);
expect('red duplicate — the anchor now matches twice', py({ target: PY_TARGET + 'def g(a):\n    if a > 1:\n        pass\n' }), 1);
expect('red unparseable — the harness no longer parses', py({ harness: PY_HARNESS + 'MUTATIONS = [(\n' }), 1);
const LINE_HARNESS = edit(PY_HARNESS, '"    if a > 1:"', '12');
expect('red line-number anchor, unpinned', py({ harness: LINE_HARNESS }), 1);
expect('line-number anchor, pinned — green', py({ harness: LINE_HARNESS,
  manifest: { unchecked: [{ id: 1, line: 2, count: 1, reason: 'anchor is not a string: 12' }] } }), 0);
expect('red stale pin — a pin that matches no arm', py({
  manifest: { unchecked: [{ id: 1, line: 9, count: 1, reason: 'anchor is computed at run time: x' }] } }), 1);
const ZERO_TARGET = edit(PY_TARGET, 'if a > 1:', 'if a >= 1:');
expect('EXCEPTED that applies — green', py({ target: ZERO_TARGET,
  manifest: { excepted: [{ id: 1, line: 2, target: 'src/mod.py', status: 'ZERO' }] } }), 0);
expect('red EXCEPTED that no longer applies — the anchor matches again', py({
  manifest: { excepted: [{ id: 1, line: 2, target: 'src/mod.py', status: 'ZERO' }] } }), 1);
expect('red stale not_harnesses entry', py({ manifest: { not_harnesses: [{ path: 'tools/mutate_gone.py', reason: 'gone' }] } }), 1);
expect('red unlisted harness — discovery finds a mutate_* file not in the manifest',
  py({ extra: { 'tools/mutate_other.py': 'MUTATIONS = []\n' } }), 1);
expect('red declared count (C-1) — manifest declares 3, harness has 2', py({ spec: { declared: 3 } }), 1);

// ---- synthetic JS harness ----------------------------------------------------------------------
const JS_TARGET = 'export function g(x) {\n  if (x > 1) return x;\n  return 0;\n}\n';
const JS_HARNESS = [
  'const MUTS = [',
  "  ['guard x', (s) => s.replace('if (x > 1) return x;', 'return x;')],",
  "  ['guard zero', (s) => s.replace('  return 0;', '  return 1;')],",
  '];',
  '',
].join('\n');
const JS_SPEC = { id: 2, harness: 'tools/test-demo.mjs', lang: 'js', container: 'MUTS', declared: 2, target: 'src/g.mjs' };
const js = (target) => fixture({ 'src/g.mjs': target, 'tools/test-demo.mjs': JS_HARNESS }, { harnesses: [JS_SPEC] });
expect('JS green', js(JS_TARGET), 0);
expect('JS red duplicate — String.replace would mutate only the first', js(JS_TARGET + 'export function h(x) {\n  if (x > 1) return x;\n}\n'), 1);

// ---- O-3 positive control: the real drift_mutations.py with its pre-re-aim anchor restored ----------
const r22 = REAL.harnesses.find((h) => h.id === 22);
const drift = {};
for (const p of [r22.harness, ...Object.values(r22.targets)]) drift[p] = readFileSync(join(ROOT, p), 'utf8');
const realOnly = (spec) => ({ harnesses: [spec], unchecked: (REAL.unchecked || []).filter((p) => p.id === spec.id),
  excepted: (REAL.excepted || []).filter((e) => e.id === spec.id) });
const o3 = (harness) => fixture({ ...drift, [r22.harness]: harness }, realOnly(r22));
expect('O-3 control base — drift_mutations.py at this ref is green', o3(drift[r22.harness]), 0);
expect('O-3 positive control — the 12-02 anchor restored reads ZERO',
  o3(edit(drift[r22.harness], '\'        if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):\'',
    '\'        if ln.startswith("REFUSED exit="):\'')), 1);

// ---- F-1: the line ending is the target's .gitattributes eol, never the bytes on this disk -------------
const r47 = REAL.harnesses.find((h) => h.id === 47);
const mgH = readFileSync(join(ROOT, r47.harness), 'utf8');
const mgT = readFileSync(join(ROOT, r47.target), 'utf8').replace(/\r\n/g, '\n');
const mgCrlf = mgT.replace(/\n/g, '\r\n');
if (!mgCrlf.includes('\r\n') || mgT.includes('\r')) throw new Error('CRLF fixture did not convert the target');
const mg = (target, attrs, spec = r47) => fixture({ [r47.harness]: mgH, [r47.target]: target,
  ...(attrs === undefined ? {} : { '.gitattributes': attrs }) }, { ...realOnly(r47), harnesses: [spec] });
expect('F-1 base — guard-result-shape target as LF, attribute lf', mg(mgT), 0);
expect('F-1 — the same target written CRLF, attribute still lf: the bytes on disk do not decide', mg(mgCrlf), 0);
expect('F-1 red (iv) — target attributed crlf: the :122 LF-only anchor reads ZERO',
  mg(mgT, `${GITATTR}\n${r47.target} text eol=crlf\n`), 1);
expect('F-1 red (iii) — no eol attribute on a target whose anchor spans a line break', mg(mgT, ''), 1);
expect('F-1 red — a manifest row still carrying the retired `eol` field', mg(mgT, undefined, { ...r47, eol: 'lf' }), 1);
function realFiles(spec) {
  const files = {};
  for (const p of [spec.harness, ...realTargets(spec)]) files[p] = readFileSync(join(ROOT, p), 'utf8');
  return files;
}
const r11 = REAL.harnesses.find((h) => h.id === 11);
const kh = realFiles(r11);
expect('F-1 — #11 keyholder .ps1 resolve crlf from .gitattributes; the literal-CRLF arms match', fixture(kh, realOnly(r11)), 0);
expect('F-1 red — the same .ps1 pinned lf: the literal-CRLF arms read ZERO', fixture({ ...kh,
  '.gitattributes': `${GITATTR}\ncomms-infra/laptop/ssh-keyholder/*.ps1 text eol=lf\n` }, realOnly(r11)), 1);
const r29 = REAL.harnesses.find((h) => h.id === 29);
if (r29.match !== 'line') throw new Error('#29 is no longer the match:"line" harness');
const co = realFiles(r29);
expect('F-1 — #29 match:"line" green at lf', fixture(co, realOnly(r29)), 0);
expect('F-1 — #29 match:"line" with its target attributed crlf: whole lines still counted (split on CRLF or LF)',
  fixture({ ...co, '.gitattributes': `${GITATTR}\n${r29.target} text eol=crlf\n` }, realOnly(r29)), 0);

// ---- C-2: every target-resolution form, each on a REAL harness at this ref -----------------------------
// The harness's runtime mechanics differ (edit the checkout then restore it, or copy the checkout to
// scratch and edit the copy), but in every form the anchor is counted against the CHECKOUT file the
// harness reads first; so each fixture carries the harness plus exactly the files the extractor
// resolves for it, and must come out green. The target list comes from the extractor itself, so a
// resolution that went wrong would put the wrong file in the fixture and read ZERO, not pass.
function realTargets(spec) {
  const mp = join(tmpdir(), `mac-proof-spec-${spec.id}-${process.pid}.json`);
  temps.push(mp);
  writeFileSync(mp, JSON.stringify({ schema: 'mutation-anchor-manifest/1', harnesses: [spec] }));
  const r = spawnSync(process.env.PYTHON || 'python3', ['-I', join(HERE, 'mutation-anchor-extract.py'), ROOT, mp],
    { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`extractor exited ${r.status} on #${spec.id}: ${r.stderr}`);
  const h = JSON.parse(r.stdout).harnesses.find((x) => x.id === spec.id);
  const out = new Set();
  for (const a of h.arms) for (const t of a.targets || []) out.add(t);
  if (!out.size) throw new Error(`#${spec.id}: extractor resolved no target`);
  return [...out];
}
function realCase(id, label, mutate) {
  const spec = REAL.harnesses.find((h) => h.id === id);
  const files = realFiles(spec);
  expect(`C-2 ${label} — #${id} ${spec.harness} at this ref`, fixture(files, realOnly(spec)), 0);
  if (mutate) {
    const [p, find, repl, why] = mutate;
    expect(`C-2 ${label} — red: ${why}`, fixture({ ...files, [p]: edit(files[p], find, repl) }, realOnly(spec)), 1);
  }
}
realCase(9, 'fixed target, edited in place and restored');
realCase(4, 'identifier-mapped targets, edited in place and restored');
realCase(38, 'per-arm path under the harness base, edited in place and restored');
realCase(27, 'per-arm path under the harness base, scratch copy, several edits in one arm', [
  'token-watch/ops/birthcap_mint.py', 'kept = [p for p in failed if now', 'kept = [p for p in failed_pages if now',
  'the SECOND edit of a two-edit arm (mutate_birthcap.py:137-138) no longer matches']);
realCase(50, 'call-site form, each helper mapped to its own file');

// ---- C-1: every first-argument quote form a JS harness uses ---------------------------------------------
const JS_QUOTES = [
  'const MUTS = [',
  "  ['single', (s) => s.replace('if (x > 1) return x;', 'return x;')],",
  '  ["double", (s) => s.replace("  return 0;", "  return 1;")],',
  '  [`template`, (s) => s.replace(`export function g(x) {`, `export function g(y) {`)],',
  '];',
  '',
].join('\n');
const jsq = (harness, extra = {}) => fixture({ 'src/g.mjs': JS_TARGET, 'tools/test-demo.mjs': harness },
  { harnesses: [{ ...JS_SPEC, declared: 3 }], ...extra });
expect('C-1 JS single, double and no-substitution template anchors all counted', jsq(JS_QUOTES), 0);
expect('C-1 JS red — the double-quoted anchor no longer matches',
  fixture({ 'src/g.mjs': edit(JS_TARGET, '  return 0;', '  return -1;'), 'tools/test-demo.mjs': JS_QUOTES },
    { harnesses: [{ ...JS_SPEC, declared: 3 }] }), 1);
const JS_SUBST = edit(JS_QUOTES, 's.replace(`export function g(x) {`', 's.replace(`export function ${name}(x) {`');
expect('C-1 JS red — a template with a substitution is UNCHECKED and unpinned', jsq(JS_SUBST), 1);
expect('C-1 JS — the same substitution template, pinned as UNCHECKED: green', jsq(JS_SUBST, { unchecked: [{ id: 2, line: 4, count: 1,
  reason: 'anchor is a template with substitutions: `export function ${name}(x) {`' }] }), 0);

// ---- F-A: discovery sees the exactly-once helper and the identifier anchor ---------------------------
// Base: 'JS green' above. Each case adds one JS test file the harness rows do not name.
const jsx = (extraBody, extra = {}) => fixture({ 'src/g.mjs': JS_TARGET, 'tools/test-demo.mjs': JS_HARNESS,
  'tests/x.test.mjs': extraBody }, { harnesses: [JS_SPEC], ...extra });
const ONCE_BODY = "const out = src.replace(once('a'), 'b');\n";
const IDENT_BODY = "const anchor = 'a';\nconst out = src.replace(anchor, 'b');\n";
expect('F-A red unlisted — a JS test with .replace(once( is discovered', jsx(ONCE_BODY), 1);
expect('F-A red unlisted — a JS test with .replace(<identifier>, is discovered', jsx(IDENT_BODY), 1);
expect('F-A — the identifier-form test listed on not_harnesses: green',
  jsx(IDENT_BODY, { not_harnesses: [{ path: 'tests/x.test.mjs', reason: 'builds test input, mutates nothing' }] }), 0);
expect('F-A stated limit — a member-expression first argument is not discovered: green',
  jsx("const out = src.replace(cfg.anchor, 'b');\n"), 0);

// ---- F-C: no out-of-class lane, and the manifest must name its schema -------------------------------
expect('F-C red — a harness row whose lang is out-of-class',
  fixture({ 'src/g.mjs': JS_TARGET, 'tools/test-demo.mjs': JS_HARNESS }, { harnesses: [{ ...JS_SPEC, lang: 'out-of-class' }] }), 1);
expect('F-C — a manifest of another schema is refused: exit 2',
  fixture({ 'src/g.mjs': JS_TARGET, 'tools/test-demo.mjs': JS_HARNESS }, { harnesses: [JS_SPEC], schema: 'mutation-anchor-manifest/0' }), 2);

// ---- F-G: a not_harnesses reason that rests on the file names the text it rests on ------------------
// Base: 'JS green'. The row's `requires` is re-verified in discovery every run (presence only). Each red must
// also print its own F-G line, so it cannot pass by going red for some other reason.
const FG_ASSERT = 'expect(src.split(anchor).length - 1).toBe(1);';
const SELF_BODY = `const anchor = 'a';\n${FG_ASSERT}\nconst out = src.replace(anchor, 'b');\n`;
const fgRow = (extra = {}) => ({ not_harnesses: [{ path: 'tests/x.test.mjs', reason: 'self-asserting fence', requires: [FG_ASSERT], ...extra }] });
expect('F-G — a self-asserting row whose file still holds its required text: green', jsx(SELF_BODY, fgRow()), 0);
expect('F-G red — the same row after the in-file assertion is deleted', jsx(IDENT_BODY, fgRow()), 1,
  [/no longer contains its required text .*\(F-G\)/]);
expect('F-G red — a self-asserting reason that names no requires text',
  jsx(SELF_BODY, { not_harnesses: [{ path: 'tests/x.test.mjs', reason: 'self-asserting fence' }] }), 1, [/names no requires text .*\(F-G\)/]);
expect('F-G red — requires on a glob row', jsx(SELF_BODY, { not_harnesses: [
  { path: 'tests/*.test.mjs', reason: 'builds test input', requires: [FG_ASSERT] }] }), 1, [/requires is for an exact row, not a glob \(F-G\)/]);
expect('F-G red — an empty requires list', jsx(SELF_BODY, fgRow({ requires: [] })), 1, [/requires must be a non-empty list .*\(F-G\)/]);

// ---- the crash class: typescript cannot be loaded => exit 2, never a finding ---------------------
// A byte-for-byte copy of the checker (and its Python extractor) in a temp dir with no node_modules
// on its resolution path, so `import('typescript')` fails exactly as a missing dependency would. The
// static import this replaced exited 1 with no output; inside run() an undefined ts would have been
// caught per harness and reported as a finding (exit 1). Positive control: the same fixture through
// the real checker is green (the first expect above runs it).
{
  const iso = mkdtempSync(join(tmpdir(), 'mac-nots-'));
  temps.push(iso);
  for (const f of ['mutation-anchor-check.mjs', 'mutation-anchor-extract.py']) writeFileSync(join(iso, f), readFileSync(join(HERE, f)));
  const fx = py();
  expect('control — the fixture the isolated copy reads is green through the real checker', fx, 0);
  const r = spawnSync(process.execPath, [join(iso, 'mutation-anchor-check.mjs'), '--root', fx.dir, '--manifest', fx.mpath], { encoding: 'utf8' });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  judge('crash class — typescript not loadable: exit 2, "could not run", naming typescript', { code: r.status, out }, 2);
  if (!/typescript could not be loaded/.test(out)) { fail++; console.log('FAIL crash class — the refusal does not name typescript'); }
}

for (const t of temps) rmSync(t, { recursive: true, force: true });
console.log(`RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
