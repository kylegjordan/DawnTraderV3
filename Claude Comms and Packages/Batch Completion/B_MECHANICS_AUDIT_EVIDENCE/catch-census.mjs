#!/usr/bin/env node
// B-MECHANICS-AUDIT OBJ-4 - the catch census instrument (Langston r2 condition 4: OBJ-4 runs a tool, never a hand sweep).
// Lists every site in the TypeScript programs where an error can be caught, absorbed or dropped, using the repo's own
// TypeScript compiler and type checker, so the forms a text search misses are counted:
//   try-catch        a try statement's catch clause
//   dot-catch        a .catch(handler) call
//   then-reject      a .then(onFulfilled, onRejected) call with a rejection handler
//   all-settled      Promise.allSettled(...)
//   void-call        `void f()` - a promise deliberately dropped
//   floating         an expression statement whose value is a promise and is neither awaited, returned, assigned nor caught
//   async-iife       an immediately invoked async function whose promise is not awaited
//   async-callback   an async function passed as a callback (timer, event handler, array method) - a rejection inside it
//                    has no caller to reach unless the function guards itself
// Each handler body is classed: rethrows | empty | log-only | returns | continues | other, and whether it records a
// counter or alert (the "logs and counts, and the count is visible" class needs a human read; the tool only flags calls).
// A LEAD, never a verdict: it cannot see JavaScript files, scripts/ outside the TypeScript programs, or what a handler MEANS.
// Usage: node catch-census.mjs --root <repo checkout> [--json out.json] [--only <path prefix>,...]
import { createRequire } from 'node:module';
import { resolve, relative, join } from 'node:path';
import { existsSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root') || process.cwd());
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const ts = createRequire(join(ROOT, 'package.json'))('typescript');

let ref = 'unknown';
try {
  ref = execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim();
  const dirty = execSync('git status --porcelain', { cwd: ROOT }).toString().split('\n').filter((l) => l && !l.endsWith('node_modules')).length;
  if (dirty) ref += ` + ${dirty} uncommitted change(s)`;
} catch { /* not a git checkout */ }

function parse(cfgPath) {
  const abs = join(ROOT, cfgPath);
  if (!existsSync(abs)) return null;
  const read = ts.readConfigFile(abs, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(abs, '..'), undefined, abs);
}
const rootCfg = parse('tsconfig.json');
const serverCfg = parse('server/tsconfig.json');
const isTest = (f) => /\.test\.tsx?$/.test(f) || /[\\/]server[\\/]tests[\\/]/.test(f);
const files = [...new Set([...rootCfg.fileNames, ...(serverCfg ? serverCfg.fileNames : [])])].filter((f) => !isTest(f));
const program = ts.createProgram(files, { ...rootCfg.options, noEmit: true, incremental: false, tsBuildInfoFile: undefined });
const checker = program.getTypeChecker();

const rel = (f) => relative(ROOT, f).split('\\').join('/');
const sites = [];

function enclosingName(node) {
  for (let n = node.parent; n; n = n.parent) {
    if ((ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) && n.name) return n.name.getText();
    if ((ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && ts.isVariableDeclaration(n.parent)) return n.parent.name.getText();
    if (ts.isPropertyAssignment(n) && n.name) return n.name.getText();
    if (ts.isClassDeclaration(n) && n.name) return `class ${n.name.getText()}`;
  }
  return '(module)';
}

// Statements of a handler body, not descending into nested functions.
function walkNoFn(node, cb) {
  ts.forEachChild(node, (c) => {
    if (ts.isFunctionLike(c)) return;
    cb(c);
    walkNoFn(c, cb);
  });
}
const LOG_RE = /^(console\.(log|warn|error|info|debug)|logger\.\w+|log\.\w+|this\.log\w*|this\.logger\.\w+)$/;
const RECORD_RE = /(alert|Alert|counter|Counter|increment|record|Record|metric|Metric|telemetry|Telemetry|emit|track)/;
function classify(body) {
  if (!body) return { cls: 'none', records: false };
  if (!ts.isBlock(body)) {
    // expression-bodied arrow: (e) => console.warn(e) / () => null / () => { }
    const t = body.getText();
    if (ts.isCallExpression(body) && LOG_RE.test(body.expression.getText())) return { cls: 'log-only', records: false };
    return { cls: 'returns', records: RECORD_RE.test(t) };
  }
  if (body.statements.length === 0) return { cls: 'empty', records: false };
  let rethrows = false, returns = false, cont = false, nonLog = false, records = false;
  walkNoFn(body, (c) => {
    if (ts.isThrowStatement(c)) rethrows = true;
    if (ts.isReturnStatement(c)) returns = true;
    if (ts.isContinueStatement(c) || ts.isBreakStatement(c)) cont = true;
    if (ts.isCallExpression(c)) {
      const callee = c.expression.getText();
      if (RECORD_RE.test(callee)) records = true;
      if (!LOG_RE.test(callee)) nonLog = true;
    }
  });
  const onlyLogs = body.statements.every((s) => ts.isExpressionStatement(s) && ts.isCallExpression(s.expression) && LOG_RE.test(s.expression.expression.getText()));
  const cls = rethrows ? 'rethrows' : onlyLogs ? 'log-only' : returns ? 'returns' : cont ? 'continues' : 'other';
  return { cls, records: records && !rethrows };
}

function isPromiseLike(node) {
  try {
    const t = checker.getTypeAtLocation(node);
    if (!t) return false;
    const types = t.isUnion() ? t.types : [t];
    return types.some((x) => !!checker.getPropertyOfType(x, 'then'));
  } catch { return false; }
}
const isAsyncFn = (n) => (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && !!(ts.getCombinedModifierFlags(n) & ts.ModifierFlags.Async);
function guardedBody(fn) {
  const b = fn.body;
  return !!b && ts.isBlock(b) && b.statements.length > 0 && b.statements.every((s) => ts.isTryStatement(s) || ts.isVariableStatement(s) || ts.isReturnStatement(s)) && b.statements.some((s) => ts.isTryStatement(s));
}

function add(sf, node, kind, extra = {}) {
  const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  const text = sf.text.split(/\r?\n/)[line].trim().slice(0, 160);
  sites.push({ file: rel(sf.fileName), line: line + 1, kind, fn: enclosingName(node), text, ...extra });
}

for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile || !files.includes(sf.fileName)) continue;
  const r = rel(sf.fileName);
  if (ONLY.length && !ONLY.some((p) => r.startsWith(p))) continue;
  const visit = (node) => {
    if (ts.isTryStatement(node) && node.catchClause) {
      const c = classify(node.catchClause.block);
      add(sf, node.catchClause, 'try-catch', { handler: c.cls, records: c.records });
    }
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const name = node.expression.name.getText();
      if (name === 'catch' && node.arguments.length >= 1) {
        const h = node.arguments[0];
        const c = ts.isFunctionLike(h) ? classify(h.body) : { cls: 'reference', records: false };
        add(sf, node.expression.name, 'dot-catch', { handler: c.cls, records: c.records });
      }
      if (name === 'then' && node.arguments.length >= 2) {
        const h = node.arguments[1];
        const c = ts.isFunctionLike(h) ? classify(h.body) : { cls: 'reference', records: false };
        add(sf, node.expression.name, 'then-reject', { handler: c.cls, records: c.records });
      }
      if (name === 'allSettled' && node.expression.expression.getText() === 'Promise') add(sf, node, 'all-settled');
    }
    if (ts.isVoidExpression(node) && ts.isCallExpression(node.expression)) add(sf, node, 'void-call');
    if (ts.isExpressionStatement(node)) {
      let e = node.expression;
      while (ts.isParenthesizedExpression(e)) e = e.expression;
      if (ts.isCallExpression(e)) {
        let callee = e.expression;
        while (ts.isParenthesizedExpression(callee)) callee = callee.expression;
        const isCatchChain = ts.isPropertyAccessExpression(callee) && ['catch', 'finally'].includes(callee.name.getText()) || (ts.isPropertyAccessExpression(callee) && callee.name.getText() === 'then' && e.arguments.length >= 2);
        if (isAsyncFn(callee)) add(sf, node, 'async-iife', { guarded: guardedBody(callee) });
        else if (!isCatchChain && isPromiseLike(e)) add(sf, node, 'floating');
      }
    }
    if (ts.isCallExpression(node)) {
      for (const a of node.arguments) if (isAsyncFn(a)) add(sf, a, 'async-callback', { callee: node.expression.getText().slice(0, 60), guarded: guardedBody(a) });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

const byKind = {}; const byFile = {};
for (const s of sites) {
  byKind[s.kind] = (byKind[s.kind] || 0) + 1;
  byFile[s.file] = (byFile[s.file] || 0) + 1;
}
const result = {
  tool: 'catch-census.mjs', version: '1.0', ref, root: ROOT, files_scanned: files.length, only: ONLY,
  cannot_see: [
    'JavaScript (.mjs/.js/.cjs) files and scripts/ outside the two TypeScript programs; test files are excluded on purpose',
    'what a handler MEANS: "log-only" and "returns" are shapes, not verdicts; whether a count is visible needs a human read',
    'floating promises whose type the checker resolves to any or unknown (counted only when the type has a then member)',
    'rejections of promises stored and never observed (assigned to a variable or a map, awaited nowhere)',
    'errors swallowed inside library code, and EventEmitter error events with no listener',
  ],
  totals: { sites: sites.length, byKind },
  byFile, sites,
};
const outPath = opt('--json');
if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2));
console.log(`CATCH-CENSUS at ${ref} (${files.length} files scanned${ONLY.length ? `, reported for ${ONLY.join(',')}` : ''}): ${sites.length} sites`);
console.log(JSON.stringify(byKind));
