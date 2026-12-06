#!/usr/bin/env node
// B-MUTATION-ANCHOR-CHECK (row 5h1, KD-214) — does every mutation harness's find-anchor still
// match EXACTLY ONCE in the file it mutates?
//
// A mutation harness proves a guard by breaking it: it finds a line of source, replaces it, and
// expects the guard's test to fail. If the find-anchor stops matching (the source was rewritten),
// most harnesses report "NOT APPLIED" — but only when someone runs them, and 37 of the 49 are not
// in CI. This checker reads every harness's anchors WITHOUT running the harness and counts each
// one in its target. It never imports or executes harness code: Python harnesses are read by
// mutation-anchor-extract.py (AST only), JS harnesses by the TypeScript compiler API (parse only).
//
// Statuses per arm (one find, one target):
//   EXACTLY-ONCE  the anchor matches once                                   ok
//   ZERO          it matches nowhere — the harness can no longer apply       FAIL
//   MULTIPLE      it matches more than once — the harness may mutate the wrong place   FAIL
//   UNCHECKED     the anchor is computed at run time and cannot be counted  ok ONLY when pinned
//                 in the manifest's `unchecked` list (id, line, reason, count); unpinned FAILS
//   EXCEPTED      a ZERO/MULTIPLE named in the manifest's `excepted` list   ok; a stale entry FAILS
// Also fails: a harness whose extracted entry count differs from the manifest's `declared` count
// (Langston C-1), an unreadable harness or target, a stale pin, and — the discovery cross-check —
// a tracked file that looks like a mutation harness but is neither listed nor on `not_harnesses`.
//
// Line endings (Langston Step-4 F-1). The target is counted with the line ending a checkout of it
// actually has, which is what `git check-attr eol` says for that path — never a per-harness knob (the
// manifest's old `eol` field is now a stale-field finding) and never this machine's core.autocrlf.
// The text is normalised CRLF -> LF, then LF -> CRLF when the attribute is `crlf`. An anchor that
// contains a line break makes its target's line ending LOAD-BEARING: if that target has no `eol`
// attribute the count would depend on who checked it out, so the arm FAILS until `.gitattributes`
// pins it. `match: "line"` counts whole lines equal to the find, splitting on CRLF or LF.
//
// Usage: node scripts/crew-tooling/mutation-anchor-check.mjs [--root DIR] [--manifest FILE]
//                                                             [--ci] [--verbose]
//   exit 0 = clean · 1 = findings · 2 = the checker itself could not run.
//   --ci   every finding is ALSO printed as a GitHub ::error:: annotation; the exit code is
//          unchanged. The CI step is blocking (P-6 removed its `continue-on-error`), as the proofs in
//          test-mutation-anchor-check.mjs have been from day one: a broken checker is not a warning.
//   ⛔ typescript is loaded INSIDE a try (not a static import), so a missing or broken typescript is
//      "could not run" (exit 2) like every other crash. A static import failed at module link time,
//      before any of this file ran, and node exited 1, which reads as "findings" (Langston, Step-4 re-review).

import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
let ts = null;
let tsLoadError = null;
try { ts = (await import('typescript')).default; } catch (e) { tsLoadError = e; }

const HERE = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const o = { root: resolve(HERE, '..', '..'), manifest: null, ci: false, verbose: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') o.root = resolve(argv[++i]);
    else if (a === '--manifest') o.manifest = resolve(argv[++i]);
    else if (a === '--ci') o.ci = true;
    else if (a === '--verbose') o.verbose = true;
    else throw new Error(`unknown argument: ${a}`);
  }
  if (!o.manifest) o.manifest = join(o.root, 'scripts', 'crew-tooling', 'mutation-anchor-manifest.json');
  return o;
}

// ---- JS harnesses: parse with the TypeScript compiler, never run -------------------------------
function literalText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return null;
}

export function extractJs(root, spec) {
  const path = join(root, spec.harness);
  const text = readFileSync(path, 'utf8');
  const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  let container = null;
  const find = (n) => {
    if (container) return;
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.name.text === spec.container
        && n.initializer && ts.isArrayLiteralExpression(n.initializer)) { container = n.initializer; return; }
    ts.forEachChild(n, find);
  };
  find(sf);
  if (!container) return { id: spec.id, entries: null, arms: [], error: `container ${spec.container} not found` };
  const arms = [];
  for (const el of container.elements) {
    const eline = lineOf(el);
    const parts = ts.isArrayLiteralExpression(el) ? el.elements : [el];
    // target: a fixed `target`, or an identifier element named in the `targets` map
    let targets = spec.target ? [spec.target] : null;
    if (spec.targets) {
      const ids = parts.filter((p) => ts.isIdentifier(p) && p.text in spec.targets);
      targets = ids.length === 1 ? [spec.targets[ids[0].text]] : null;
    }
    const fn = parts.find((p) => ts.isArrowFunction(p) || ts.isFunctionExpression(p));
    if (!fn) {
      const call = parts.find((p) => ts.isCallExpression(p));
      const reason = call ? `mutation is built by a helper call: ${call.getText(sf).slice(0, 100)}` : 'entry has no mutation function';
      arms.push({ line: eline, find: null, targets: null, reason });
      continue;
    }
    const calls = [];
    const walk = (n) => {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
          && (n.expression.name.text === 'replace' || n.expression.name.text === 'replaceAll')) calls.push(n);
      ts.forEachChild(n, walk);
    };
    walk(fn.body);
    if (calls.length === 0) { arms.push({ line: eline, find: null, targets: null, reason: 'mutation function makes no replace call' }); continue; }
    calls.sort((a, b) => a.getStart(sf) - b.getStart(sf));
    for (const c of calls) {
      const arg = c.arguments[0];
      const lit = arg ? literalText(arg) : null;
      const line = lineOf(c);
      if (lit !== null) {
        arms.push(targets ? { line, find: lit, targets, reason: null }
                          : { line, find: lit, targets: null, reason: 'target identifier not in the manifest targets map' });
      } else {
        const kind = !arg ? 'no argument' : ts.isRegularExpressionLiteral(arg) ? 'a regular expression'
          : ts.isTemplateExpression(arg) ? 'a template with substitutions' : 'an expression';
        arms.push({ line, find: null, targets: null, reason: `anchor is ${kind}: ${arg ? arg.getText(sf).slice(0, 80) : ''}` });
      }
    }
  }
  return { id: spec.id, entries: container.elements.length, arms };
}

// ---- counting ----------------------------------------------------------------------------------
export function normaliseTarget(text, eol) {
  let t = text.replace(/\r\n/g, '\n');
  if (eol === 'crlf') t = t.replace(/\n/g, '\r\n');
  return t;
}

export const PINNED_EOL = new Set(['lf', 'crlf']);
export const eolLoadBearing = (find) => /[\r\n]/.test(find);

// `git check-attr -z --stdin eol` over every target, once: path -> lf | crlf | unspecified | unset | set
export function eolAttrs(root, paths) {
  const map = new Map();
  if (!paths.length) return map;
  const r = spawnSync('git', ['check-attr', '-z', '--stdin', 'eol'],
    { cwd: root, input: paths.join('\0') + '\0', encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`git check-attr failed: ${(r.stderr || r.error || '').toString().trim()}`);
  const f = r.stdout.split('\0');
  for (let i = 0; i + 2 < f.length; i += 3) map.set(f[i], f[i + 2]);
  for (const p of paths) if (!map.has(p)) throw new Error(`git check-attr returned nothing for ${p}`);
  return map;
}

export function countAnchor(target, find, spec) {
  if (spec.match === 'line') return target.split(/\r?\n/).filter((l) => l === find).length;
  if (find === '') return Infinity;
  let n = 0, i = 0;
  for (;;) { const j = target.indexOf(find, i); if (j < 0) break; n++; i = j + find.length; }
  return n;
}

// ---- discovery cross-check ---------------------------------------------------------------------
const NAME_RX = /(^|\/)(mutate[^/]*|[^/]*_mutations\.py|[^/]*mutation[^/]*)$/i;
const PY_CONTENT_RX = /\b(MUTATIONS|MUTANTS)\b|NOT APPLIED|\.count\([^)\n]*\)\s*!=\s*1\b/;
// a JS/TS test file: test-*, *.test.*, *.spec.*, or anything under a tests/ or __tests__/ folder
const JS_EXT_RX = /\.(m?js|cjs|ts|mts)$/i;
const JS_TEST_RX = /(^|\/)(tests?|__tests__)\/|(^|\/)test-[^/]*$|\.(test|spec)\.[^/]+$/i;
// the JS `.replace(` shapes whose first argument is a find-anchor: a string literal (P-2), a call to an
// exactly-once helper `once(` (the P-7 fences), or a bare identifier followed by a comma (an anchor held in a
// variable). A member expression (`a.b,`) or any other computed first argument is NOT matched.
const JS_CONTENT_RX = /\.replace(All)?\(\s*(['"`]|once\(|[A-Za-z_$][\w$]*\s*,)/;
export const MANIFEST_SCHEMA = 'mutation-anchor-manifest/1';
export const BLIND_SPOT = 'a harness that matches none of these patterns is found only by adding it to the manifest';
// F-G (Langston, Step-4 delta review of 83085305b): a not_harnesses row whose reason claims the file asserts
// its own anchor COUNT (a self-asserting fence) names that assertion as `requires`, text the file must still
// contain. Without it the row is re-checked only for being discovered, and deleting the in-file count leaves
// the row green while the fence loses exactly the MULTIPLE protection this checker exists to give.
// Scope, stated (Langston F-G review): the obligation is keyed on the word `self-asserting` in the reason, so
// it is opt-in by wording — a reason stating the same count claim in other words is not gated, and rows whose
// reason rests on some other property of the file (a fixture, a helper) carry no obligation at all.
// Presence only: it proves the assertion text is still in the file — including inside a comment — not that
// it runs or that every mutating arm calls it. Closing either needs a TS reader this checker does not have.
const SELF_ASSERTING_RX = /self-asserting/i;
const requiredTexts = (x) => (Array.isArray(x.requires) ? x.requires.filter((s) => typeof s === 'string' && s) : []);

function globToRx(g) {
  return new RegExp('^' + g.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$');
}

export function discover(root, manifest) {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) return { error: `git ls-files failed: ${r.stderr.trim()}` };
  const files = r.stdout.split('\0').filter(Boolean);
  const listed = new Set(manifest.harnesses.map((h) => h.harness));
  const rejects = (manifest.not_harnesses || []).map((x) => ({ ...x, rx: globToRx(x.path) }));
  const used = new Set();
  const found = new Set();
  const unlisted = [];
  const unmet = [];
  for (const f of files) {
    const isPy = f.endsWith('.py'), isJs = JS_EXT_RX.test(f);
    if (!isPy && !isJs) continue;
    let hit = NAME_RX.test(f) ? 'name' : null;
    let text = null;
    if (!hit && (isPy || JS_TEST_RX.test(f))) {
      try { text = readFileSync(join(root, f), 'utf8'); } catch { continue; }
      if (isPy ? PY_CONTENT_RX.test(text) : JS_CONTENT_RX.test(text)) hit = 'content';
    }
    if (!hit) continue;
    if (listed.has(f)) { found.add(f); continue; }
    const rej = rejects.find((x) => x.rx.test(f));
    if (rej) {
      used.add(rej.path);
      // F-G: the row's stated property is re-verified every run, not only its path
      const req = requiredTexts(rej);
      if (req.length) {
        if (text === null) { try { text = readFileSync(join(root, f), 'utf8'); } catch { text = ''; } }
        const lf = text.replace(/\r\n/g, '\n');
        for (const s of req) if (!lf.includes(s)) unmet.push({ path: f, text: s });
      }
      continue;
    }
    unlisted.push({ path: f, by: hit });
  }
  const staleRejects = rejects.filter((x) => !x.path.includes('*') && !used.has(x.path)).map((x) => x.path);
  const missed = [...listed].filter((h) => !found.has(h));
  return { files: files.length, unlisted, staleRejects, unmet, listedFound: found.size, listedTotal: listed.size, missed };
}

// ---- main --------------------------------------------------------------------------------------
export function run(opts) {
  if (!ts) throw new Error(`typescript could not be loaded: ${tsLoadError && tsLoadError.message}`);
  const out = [];
  const findings = [];
  const fail = (msg) => findings.push(msg);
  const manifest = JSON.parse(readFileSync(opts.manifest, 'utf8'));
  // F-C: the manifest names its schema; a manifest of any other shape is refused, never half-read.
  if (manifest.schema !== MANIFEST_SCHEMA) throw new Error(`manifest schema is ${JSON.stringify(manifest.schema)}, expected ${JSON.stringify(MANIFEST_SCHEMA)}`);
  const specs = manifest.harnesses;
  const py = spawnSync(process.env.PYTHON || 'python3',
    ['-I', join(HERE, 'mutation-anchor-extract.py'), opts.root, opts.manifest],
    { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (py.status !== 0) throw new Error(`extractor exited ${py.status}: ${(py.stderr || py.error || '').toString().trim()}`);
  const byId = new Map(JSON.parse(py.stdout).harnesses.map((h) => [h.id, h]));
  for (const s of specs) {
    if (s.lang !== 'js') continue;
    try { byId.set(s.id, extractJs(opts.root, s)); }
    catch (e) { byId.set(s.id, { id: s.id, entries: null, arms: [], error: `${e.name}: ${e.message}` }); }
  }

  const pins = (manifest.unchecked || []).map((p) => ({ ...p, seen: 0 }));
  const excs = (manifest.excepted || []).map((x) => ({ ...x, used: false }));
  const tally = { 'EXACTLY-ONCE': 0, ZERO: 0, MULTIPLE: 0, UNCHECKED: 0, EXCEPTED: 0 };
  const cache = new Map();
  const readTarget = (p) => {
    if (!cache.has(p)) { const f = join(opts.root, p); cache.set(p, existsSync(f) ? readFileSync(f, 'utf8') : null); }
    return cache.get(p);
  };

  const allTargets = new Set();
  for (const h of byId.values()) for (const a of h.arms || []) for (const t of a.targets || []) allTargets.add(t);
  const eols = eolAttrs(opts.root, [...allTargets]);

  for (const s of specs) {
    if ('eol' in s) fail(`#${s.id} ${s.harness}: manifest field "eol" is no longer read — the line ending comes from .gitattributes (F-1); remove it`);
    // F-C: there is no out-of-class lane. A file that is not a source-anchor harness goes on not_harnesses.
    if (s.lang !== 'py' && s.lang !== 'js') { fail(`#${s.id} ${s.harness}: lang ${JSON.stringify(s.lang)} is not py or js — a file with no source anchors belongs on not_harnesses`); continue; }
    const h = byId.get(s.id);
    if (!h || h.error) { fail(`#${s.id} ${s.harness}: harness could not be read — ${h ? h.error : 'no extractor output'}`); continue; }
    if (h.entries !== s.declared) fail(`#${s.id} ${s.harness}: ${h.entries} entries extracted, manifest declares ${s.declared} (C-1)`);
    const counts = { 'EXACTLY-ONCE': 0, ZERO: 0, MULTIPLE: 0, UNCHECKED: 0, EXCEPTED: 0 };
    for (const a of h.arms) {
      if (a.find === null || a.targets === null) {
        counts.UNCHECKED++; tally.UNCHECKED++;
        const pin = pins.find((p) => p.id === s.id && p.line === a.line && p.reason === a.reason);
        if (pin) pin.seen++;
        else fail(`#${s.id} ${s.harness}:${a.line} UNCHECKED and not pinned — ${a.reason}`);
        continue;
      }
      for (const t of a.targets) {
        const text = readTarget(t);
        const eol = eols.get(t);
        if (eolLoadBearing(a.find) && !PINNED_EOL.has(eol)) {
          fail(`#${s.id} ${s.harness}:${a.line} anchor contains a line break but ${t} has eol=${eol} — pin its line ending in .gitattributes (F-1)`);
        }
        let status, n = 0;
        if (text === null) status = 'ZERO';
        else { n = countAnchor(normaliseTarget(text, eol), a.find, s); status = n === 1 ? 'EXACTLY-ONCE' : n === 0 ? 'ZERO' : 'MULTIPLE'; }
        if (status !== 'EXACTLY-ONCE') {
          const x = excs.find((e) => e.id === s.id && e.line === a.line && e.target === t && e.status === status);
          if (x) { x.used = true; status = 'EXCEPTED'; }
          else fail(`#${s.id} ${s.harness}:${a.line} ${status}${text === null ? ' (target missing)' : n > 1 ? ` (${n} matches)` : ''} in ${t} — find ${JSON.stringify(a.find.slice(0, 90))}`);
        }
        counts[status]++; tally[status]++;
      }
    }
    if (opts.verbose || counts.ZERO || counts.MULTIPLE || counts.UNCHECKED || counts.EXCEPTED || h.entries !== s.declared) {
      out.push(`#${s.id} ${s.harness}: entries ${h.entries}/${s.declared} · ` +
        Object.entries(counts).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(' · '));
    }
  }
  for (const p of pins) {
    if (p.seen !== p.count) fail(`pin #${p.id}:${p.line} expects ${p.count} UNCHECKED arm(s), found ${p.seen}${p.seen === 0 ? ' — STALE pin' : ''} (${p.reason})`);
  }
  for (const x of excs) if (!x.used) fail(`exception #${x.id}:${x.line} ${x.status} in ${x.target} no longer applies — STALE exception`);

  // F-G: `requires` is a non-empty list of non-empty strings, on an exact row only (a glob row names no one
  // file whose property it could state); a reason claiming a self-asserting fence must carry it.
  for (const x of manifest.not_harnesses || []) {
    if ('requires' in x) {
      const ok = Array.isArray(x.requires) && x.requires.length > 0 && x.requires.every((s) => typeof s === 'string' && s);
      if (!ok) fail(`not_harnesses entry ${x.path}: requires must be a non-empty list of non-empty strings (F-G)`);
      if (x.path.includes('*')) fail(`not_harnesses entry ${x.path}: requires is for an exact row, not a glob (F-G)`);
    } else if (SELF_ASSERTING_RX.test(x.reason || '')) {
      fail(`not_harnesses entry ${x.path}: its reason claims a self-asserting fence but it names no requires text to re-verify it (F-G)`);
    }
  }

  const d = discover(opts.root, manifest);
  if (d.error) fail(`discovery: ${d.error}`);
  else {
    for (const u of d.unlisted) fail(`discovery: ${u.path} looks like a mutation harness (by ${u.by}) but is neither in the manifest nor on not_harnesses`);
    for (const r of d.staleRejects) fail(`discovery: not_harnesses entry ${r} matches no candidate file — STALE`);
    for (const m of d.unmet) fail(`discovery: not_harnesses entry ${m.path} no longer contains its required text ${JSON.stringify(m.text.slice(0, 90))} — the reason it is not a harness is no longer true (F-G)`);
    for (const m of d.missed) out.push(`discovery: listed harness ${m} is not matched by the search (the manifest still covers it)`);
    out.push(`discovery blind spot: ${BLIND_SPOT}.`);
  }

  const summary = `RESULT: ${specs.length} harnesses, ` +
    `${Object.values(tally).reduce((a, b) => a + b, 0)} arms: ` +
    Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(', ') +
    (d.error ? '' : `; discovery over ${d.files} tracked files: found ${d.listedFound} of ${d.listedTotal} listed, ${d.unlisted.length} unlisted`) +
    `; ${findings.length} finding(s)`;
  return { out, findings, summary };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  let res;
  try { res = run(opts); }
  catch (e) {
    const msg = `mutation-anchor-check could not run: ${e.message}`;
    if (opts.ci) console.log(`::error::${msg}`);
    console.error(msg); process.exit(2);
  }
  for (const l of res.out) console.log(l);
  for (const f of res.findings) console.log(opts.ci ? `::error::mutation-anchor: ${f}` : `FAIL ${f}`);
  console.log(res.summary);
  process.exit(res.findings.length ? 1 : 0);
}
