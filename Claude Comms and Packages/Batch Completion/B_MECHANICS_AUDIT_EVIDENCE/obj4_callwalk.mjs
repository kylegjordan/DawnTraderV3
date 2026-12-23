#!/usr/bin/env node
// OBJ-4 caller walk, compiler-built (Langston ruling 1585194203175190552). A UNION input, supplied to readers
// SECOND, never a verdict. For each site (path:line under the root), finds the innermost enclosing function,
// then walks UP: findReferences on the function's name node, the enclosing function of each reference, and so on,
// until (a) a reference sits at top level (module load / registration), (b) no references, (c) an anonymous
// function with no name to search (callback, route handler) -- reported, not walked, or (d) a cycle.
// API: TypeScript LanguageService.findReferences over one Program built from the root tsconfig, server/tsconfig
// and the test globs (same file set as scripts/crew-tooling/code-refs.mjs).
// MEASURED (controls 2026-12-23 at 8c8b46bf6): typed receiver FOUND (CTL2 recordOpenFailed, 31/31 non-test calls);
// call through a declared interface FOUND from the implementer (CTL4 PaperOrderPlacer.openOrder <- AEE:8314/8316);
// any-typed receiver NOT FOUND (CTL3 handleTradeEvent <- telemetry-service.ts:98) -- surfaced instead by
// text_only_member_uses, a textual `.name` / `['name` sweep of the Program on every walked function.
// Not yet shown by a control (hypotheses): structural satisfaction with no `implements`; re-export barrels beyond what TS aliases;
// .call/.apply/bind; string-keyed dispatch (obj[name]); route tables and DI registration (a function handed to a
// registrar is one reference, the dispatch is not); callbacks held in arrays or maps; dynamic import() with a
// computed path; every .js/.mjs/.cjs file and TypeScript outside the three file sets (most of scripts/).
// Usage: node obj4_callwalk.mjs --root <checkout> --sites <file with one "id path:line" per line> --out <json>
import { createRequire } from 'node:module';
import { resolve, relative, join } from 'node:path';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root'));
const sitesFile = opt('--sites');
const outFile = opt('--out');
const ts = createRequire(join(ROOT, 'package.json'))('typescript');

function parse(cfgPath) {
  const abs = join(ROOT, cfgPath);
  if (!existsSync(abs)) return null;
  const read = ts.readConfigFile(abs, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(abs, '..'), undefined, abs);
}
const rootCfg = parse('tsconfig.json');
const serverCfg = parse('server/tsconfig.json');
const ANY = '**', STAR = '*';
const TEST_GLOBS = [`server/${ANY}/${STAR}.test.ts`, `shared/${ANY}/${STAR}.test.ts`, `client/src/${ANY}/${STAR}.test.ts`, `server/tests/${ANY}/${STAR}.ts`];
const testCfg = ts.parseJsonConfigFileContent({ compilerOptions: {}, include: TEST_GLOBS, exclude: ['node_modules'] }, ts.sys, ROOT);
const files = [...new Set([...rootCfg.fileNames, ...(serverCfg ? serverCfg.fileNames : []), ...testCfg.fileNames])];
const options = { ...rootCfg.options, noEmit: true };
const host = {
  getScriptFileNames: () => files, getScriptVersion: () => '0',
  getScriptSnapshot: (f) => (ts.sys.fileExists(f) ? ts.ScriptSnapshot.fromString(ts.sys.readFile(f)) : undefined),
  getCurrentDirectory: () => ROOT, getCompilationSettings: () => options,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists, readFile: ts.sys.readFile, readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists, getDirectories: ts.sys.getDirectories,
};
const ls = ts.createLanguageService(host, ts.createDocumentRegistry());
const program = ls.getProgram();
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const isTest = (f) => /\.test\.ts$/.test(f) || f.includes('/tests/');
const byRel = new Map(program.getSourceFiles().map((sf) => [rel(sf.fileName), sf]));
const inProgram = new Set(files.map((f) => rel(resolve(f))));
const tracked = execFileSync('git', ['-C', ROOT, 'ls-files'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\n').filter((f) => /\.(ts|tsx|mts|cts|js|mjs|cjs)$/.test(f) && !f.startsWith('node_modules/'));
const EXCLUDED = tracked.filter((f) => !inProgram.has(f));
const excludedText = new Map(EXCLUDED.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]));
const bucket = (list) => { const m = {}; for (const f of list) { const k = f.includes('/') ? f.split('/').slice(0, f.startsWith('server/') || f.startsWith('client/') ? 2 : 1).join('/') : '(root)'; const e = f.split('.').pop(); const kk = `${k} .${e}`; m[kk] = (m[kk] || 0) + 1; } return m; };
// Member-use index, built ONCE: every `.name` / `['name` / `["name` token in non-test, non-.d.ts Program files.
// Same matches as the per-name regex `(\.|\[['"])NAME\b` (the token is the whole identifier), without rescanning per call.
const memberIndex = new Map();
for (const [f, sf] of byRel) { if (f.includes('node_modules/') || /\.d\.ts$/.test(f) || isTest(f)) continue;
  sf.text.split('\n').forEach((l, i) => { for (const m of l.matchAll(/(?:\.|\[['"])([A-Za-z_$][\w$]*)/g)) { let a = memberIndex.get(m[1]); if (!a) memberIndex.set(m[1], (a = new Set())); a.add(`${f}:${i + 1}`); } }); }
function textOnly(name, refSet, defAt) {
  const bare = name.replace(/^new /, ''); if (bare.length < 4) return { skipped: 'name under 4 chars' };
  const hits = [...(memberIndex.get(bare) || [])].filter((k) => !refSet.has(k) && k !== defAt);
  return { count: hits.length, first: hits.slice(0, 15) };
}
// Per-row guard (Langston item 3): a NO REFERENCES zero is swept textually over the excluded set for the name.
function sweepExcluded(name) {
  const bare = name.replace(/^new /, ''); const re = new RegExp(`\\b${bare.replace(/[$]/g, '\\$')}\\b`);
  const hits = []; for (const [f, t] of excludedText) { const i = t.split('\n').findIndex((l) => re.test(l)); if (i >= 0) hits.push(`${f}:${i + 1}`); }
  return hits;
}

function nodeAt(sf, pos) {
  let found = sf;
  const visit = (n) => { if (pos >= n.getStart(sf) && pos < n.getEnd()) { found = n; ts.forEachChild(n, visit); } };
  ts.forEachChild(sf, visit);
  return found;
}
const isFn = (n) => ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n);
function enclosingFn(n) { let p = n.parent; while (p && !isFn(p)) p = p.parent; return p || null; }
function inTry(n, stopAt) {
  let p = n.parent;
  while (p && p !== stopAt) { if (ts.isTryStatement(p) && n.getStart() >= p.tryBlock.getStart() && n.getEnd() <= p.tryBlock.getEnd()) return p; p = p.parent; }
  return null;
}
// The node whose references stand for "calls of this function".
function nameNode(fn) {
  if (fn.name && (ts.isIdentifier(fn.name) || ts.isPrivateIdentifier(fn.name))) return { node: fn.name, label: fn.name.text };
  if (ts.isConstructorDeclaration(fn) && fn.parent && fn.parent.name) return { node: fn.parent.name, label: `new ${fn.parent.name.text}` };
  const p = fn.parent;
  if (p && ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) return { node: p.name, label: p.name.text };
  if (p && (ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p)) && p.name && ts.isIdentifier(p.name)) return { node: p.name, label: p.name.text };
  return null;
}
function describeAnon(fn, sf) {
  const p = fn.parent;
  if (p && ts.isCallExpression(p)) return `anonymous function passed to ${p.expression.getText(sf).slice(0, 80)}`;
  return `anonymous function (${ts.SyntaxKind[p ? p.kind : 0]})`;
}
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

function refsOf(sf, node) {
  let groups;
  try { groups = ls.findReferences(sf.fileName, node.getStart(sf)) || []; }
  catch (e) { const err = new Error('FINDREFS-ERROR: ' + (e && e.message ? e.message.slice(0, 80) : String(e))); err.findrefs = true; throw err; }
  const out = [], seen = new Set();
  for (const g of groups) for (const r of g.references) {
    if (r.isDefinition) continue;
    const k = `${r.fileName}:${r.textSpan.start}`; if (seen.has(k)) continue; seen.add(k);
    const rsf = program.getSourceFile(r.fileName); if (!rsf) continue;
    let rn = nodeAt(rsf, r.textSpan.start);
    // A destructured binding (e.g. const { f } = await import(...)) is an alias: follow the local name to its calls.
    if (rn.parent && ts.isBindingElement(rn.parent) && ts.isIdentifier(rn.parent.name)) {
      // findReferences on the alias also returns the export's own group; keep only the local name's uses in this file.
      for (const a of refsOf(rsf, rn.parent.name)) if (a.sf === rsf && a.node.getStart(rsf) > rn.getStart(rsf)) out.push({ ...a, via: `alias at ${rel(r.fileName)}:${lineOf(rsf, r.textSpan.start)}` });
      continue;
    }
    if (rn.parent && ts.isImportSpecifier(rn.parent)) continue; // the import line itself; its uses are separate references
    out.push({ sf: rsf, node: rn, file: rel(r.fileName), line: lineOf(rsf, r.textSpan.start), text: rsf.text.split('\n')[lineOf(rsf, r.textSpan.start) - 1].trim().slice(0, 140) });
  }
  return out;
}

const MEMO = new Map();
function walk(sf, fn, depth, stack) {
  const nm = nameNode(fn);
  const here = { fn: nm ? nm.label : describeAnon(fn, sf), at: `${rel(sf.fileName)}:${lineOf(sf, fn.getStart(sf))}` };
  if (!nm) { here.stop = 'ANONYMOUS: no name to search; the reader walks it'; return here; }
  const key = `${sf.fileName}:${nm.node.getStart(sf)}`;
  if (stack.has(key)) { here.stop = 'CYCLE'; return here; }
  if (MEMO.has(key)) { here.stop = `SEEN: expanded earlier at ${MEMO.get(key)}`; return here; }
  MEMO.set(key, here.at);
  let refs;
  try { refs = refsOf(sf, nm.node); } catch (e) { if (!e.findrefs) throw e; here.stop = e.message + ' (the reader walks this level)'; return here; }
  { const refSet = new Set(refs.map((r) => `${r.file}:${r.line}`)); const t = textOnly(nm.label, refSet, `${rel(sf.fileName)}:${lineOf(sf, nm.node.getStart(sf))}`); if (t.skipped || t.count) here.text_only_member_uses = t; }
  if (!refs.length) { here.stop = 'NO REFERENCES in the program (script zero; not an UNREACHED-ASSERTED by itself)'; here.excluded_sweep = sweepExcluded(nm.label); here.excluded_sweep_verdict = here.excluded_sweep.length ? 'PRESENT in the excluded set: reader walks it' : `absent from all ${EXCLUDED.length} excluded files (textual)`; return here; }
  here.callers = [];
  const next = new Set(stack); next.add(key);
  for (const r of refs) {
    const efn = enclosingFn(r.node);
    const t = inTry(r.node, efn);
    const c = { ref: `${r.file}:${r.line}`, text: r.text, test: isTest(r.file), via: r.via, try_at: t ? `${r.file}:${lineOf(r.sf, t.getStart(r.sf))}` : null };
    if (c.test) { c.stop = 'TEST FILE (listed, not walked)'; here.callers.push(c); continue; }
    if (r.node.parent && (ts.isMethodSignature(r.node.parent) || ts.isPropertySignature(r.node.parent))) { c.stop = 'INTERFACE MEMBER DECLARATION (not a call; calls through the interface are listed separately)'; here.callers.push(c); continue; }
    if (!efn) { c.stop = 'TOP LEVEL: module load or registration'; here.callers.push(c); continue; }
    if (t && t.catchClause) { c.stop = `INSIDE TRY WITH CATCH at ${c.try_at}: that handler decides (if the call is awaited or synchronous); the reader reads it`; here.callers.push(c); continue; }
    if (depth >= 15) { c.stop = 'DEPTH 15 (script guard, not a terminator: the reader continues)'; here.callers.push(c); continue; }
    c.up = walk(r.sf, efn, depth + 1, next);
    here.callers.push(c);
  }
  return here;
}

const results = [];
for (const raw of readFileSync(sitesFile, 'utf8').split(/\r?\n/)) {
  const m = raw.trim().match(/^(\S+)\s+(\S+):(\d+)$/); if (!m) continue;
  const [, id, path, line] = m;
  const sf = byRel.get(path.startsWith('server/') || path.startsWith('shared/') ? path : `server/${path}`);
  if (!sf) { results.push({ id, site: `${path}:${line}`, error: 'file not in the program' }); continue; }
  const pos = sf.getPositionOfLineAndCharacter(Number(line) - 1, 0);
  const lineText = sf.text.split('\n')[Number(line) - 1];
  const n = nodeAt(sf, pos + (lineText.length - lineText.trimStart().length));
  const fn = isFn(n) ? n : enclosingFn(n);
  if (!fn) { results.push({ id, site: `${path}:${line}`, top_level: true }); continue; }
  const t = inTry(n, fn);
  results.push({ id, site: `${path}:${line}`, own_try: t ? `${rel(sf.fileName)}:${lineOf(sf, t.getStart(sf))}` : null, walk: walk(sf, fn, 0, new Set()) });
}
const tally = {}; const count = (w) => { if (!w) return; if (w.stop) { const k = w.stop.split(' at ')[0].split(':')[0].split(' (')[0]; tally[k] = (tally[k] || 0) + 1; } for (const c of w.callers || []) { if (c.stop) { const k = c.stop.split(' at ')[0].split(':')[0].split(' (')[0]; tally[k] = (tally[k] || 0) + 1; } count(c.up); } };
for (const r of results) count(r.walk);
const head = execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
writeFileSync(outFile, JSON.stringify({ tool: 'obj4_callwalk.mjs', root: ROOT, head, ts_version: ts.version, program_files: files.length, program_by_dir: bucket([...inProgram]), excluded_files: EXCLUDED.length, excluded_by_dir: bucket(EXCLUDED), stop_tally: tally, results }, null, 1));
console.log(`head ${head} program ${files.length} excluded ${EXCLUDED.length} stops ${JSON.stringify(tally)}`);
console.log(`sites ${results.length}, errors ${results.filter((r) => r.error).length}`);
