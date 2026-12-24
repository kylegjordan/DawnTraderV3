// P-4 form method (form leg only; Langston 1585737116493553726). Classifies each census G/H clause from the TypeScript
// parse tree at the pin, instead of the census rule's line and indent heuristics.
// Run from the rerun folder: node FORM_MATCHER.mjs <pin checkout> <rows.json> [--only tagged|all] [--seeds [--seedset 1|2]]
// Input rows come from FORM_MATCHER_ROWS.py. Output: one line per row, then counts.
//
// The class it reports (first match wins):
//   different-file      cut and read are in different files
//   other-function      the innermost function holding the cut is not the one holding the read
//   (a line's position is its first token after any leading `}`, `)`, `]` and `else`)
//   same-line           cut and read are the same line; the row gives no column, so the parse tree cannot place the read
//   no-construct        nothing heads a construct on the cut line (if, else, catch, finally, try, loop, switch, case)
//   inside-arm          the read is inside the arm the cut line opens            (the head-contains / not-entered family)
//   in-head             the read is inside the construct's head (a multi-line condition), so it is evaluated
//   read-before-cut     the read starts before the construct
//   arm-leaves          the read is after the arm (or in a sibling arm) and the arm has a return / throw / continue / break
//                       as a direct child that also leaves the read's scope        (the guard-arm-terminates family)
//   sibling-arm         the read is in another arm of the same if-chain and the cut's arm has no such direct-child exit
//   arm-does-not-leave  the read is after the construct and the arm has no direct-child exit (registered G error shape)
//   all-branches-leave  no direct-child exit, but the arm's last statement is an if/else whose every branch exits
//                       (not decided by the registered text; routed to a hand read)
//   throw-caught        the exit is a throw inside a try with a catch, and the read is not inside that try block
//   jump-misses-read    the exit is a continue / break whose target does not contain the read
// A row PASSES when its class is in its census class's family: head-contains <- inside-arm;
// guard-arm-terminates <- arm-leaves. Anything else is a DISAGREEMENT for a hand read.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const [pin, rowsFile, ...flags] = process.argv.slice(2);
const only = flags.includes('--only') ? flags[flags.indexOf('--only') + 1] : 'all';
const doSeeds = flags.includes('--seeds');
const seedSet = flags.includes('--seedset') ? flags[flags.indexOf('--seedset') + 1] : '1';
const { rows } = JSON.parse(fs.readFileSync(rowsFile, 'utf8'));
const cache = new Map();
function parse(rel, text) {
  if (text === undefined) {
    if (cache.has(rel)) return cache.get(rel);
    text = fs.readFileSync(path.join(pin, rel), 'utf8');
  }
  const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  if (arguments.length === 1) cache.set(rel, sf);
  return sf;
}
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
function lineStart(sf, line) {
  const p = sf.getPositionOfLineAndCharacter(line - 1, 0);
  // Skip leading whitespace, closing brackets and an `else` keyword: on a `} else if (x.y) {` line the read is in the
  // chained head, and the `}` belongs to the previous arm's block.
  const t = sf.text; let q = p;
  for (;;) {
    while (q < t.length && (t[q] === ' ' || t[q] === '\t')) q++;
    if (t[q] === '}' || t[q] === ')' || t[q] === ']') { q++; continue; }
    if (t.startsWith('else', q) && !/[A-Za-z0-9_$]/.test(t[q + 4] ?? '')) { q += 4; continue; }
    return q;
  }
}
const inside = (sf, node, pos) => node && node.getStart(sf) <= pos && pos < node.end;
function walk(node, fn) { fn(node); ts.forEachChild(node, (c) => walk(c, fn)); }
function innermostFn(sf, pos) {
  let best = sf;
  walk(sf, (n) => {
    if (ts.isFunctionLike(n) && n.body && inside(sf, n, pos)) {
      if (best === sf || (n.getStart(sf) >= best.getStart(sf) && n.end <= best.end)) best = n;
    }
  });
  return best;
}
// The construct the cut line heads: the leftmost node of a heading kind that starts on the line. An `else {` or
// `finally {` line heads the block that starts there.
function headed(sf, line) {
  let best = null;
  const consider = (node, arm, sibling, head) => {
    if (!best || head < best.head) best = { node, arm, sibling, head };
  };
  walk(sf, (n) => {
    if (ts.isIfStatement(n)) {
      if (lineOf(sf, n.getStart(sf)) === line) consider(n, n.thenStatement, n.elseStatement, n.getStart(sf));
      const e = n.elseStatement;
      if (e && !ts.isIfStatement(e) && lineOf(sf, e.getStart(sf)) === line) consider(n, e, n.thenStatement, e.getStart(sf));
    } else if (ts.isCatchClause(n) && lineOf(sf, n.getStart(sf)) === line) consider(n, n.block, null, n.getStart(sf));
    else if (ts.isTryStatement(n)) {
      if (lineOf(sf, n.getStart(sf)) === line) consider(n, n.tryBlock, null, n.getStart(sf));
      if (n.finallyBlock && lineOf(sf, n.finallyBlock.getStart(sf)) === line) consider(n, n.finallyBlock, null, n.finallyBlock.getStart(sf));
    } else if (ts.isIterationStatement(n, false) && lineOf(sf, n.getStart(sf)) === line) consider(n, n.statement, null, n.getStart(sf));
    else if ((ts.isCaseClause(n) || ts.isDefaultClause(n)) && lineOf(sf, n.getStart(sf)) === line) consider(n, n, null, n.getStart(sf));
    else if (ts.isSwitchStatement(n) && lineOf(sf, n.getStart(sf)) === line) consider(n, n.caseBlock, null, n.getStart(sf));
  });
  return best;
}
const armStatements = (arm) => (ts.isBlock(arm) ? arm.statements : ts.isCaseClause(arm) || ts.isDefaultClause(arm) ? arm.statements : [arm]);
const isExit = (s) => ts.isReturnStatement(s) || ts.isThrowStatement(s) || ts.isContinueStatement(s) || ts.isBreakStatement(s);
function allBranchesExit(s) {
  if (isExit(s)) return true;
  if (ts.isBlock(s)) return s.statements.some(isExit) || (s.statements.length > 0 && allBranchesExit(s.statements[s.statements.length - 1]));
  if (ts.isIfStatement(s)) return !!s.elseStatement && allBranchesExit(s.thenStatement) && allBranchesExit(s.elseStatement);
  return false;
}
function ancestors(node) { const a = []; for (let p = node.parent; p; p = p.parent) a.push(p); return a; }
// Does this exit statement, taken at the construct, leave the scope that holds the read?
function exitCovers(sf, exit, construct, readPos, fn) {
  const up = ancestors(construct).filter((a) => a.pos >= fn.pos && a.end <= fn.end);
  if (ts.isReturnStatement(exit)) return { ok: true };
  if (ts.isThrowStatement(exit)) {
    for (const a of up) {
      if (ts.isTryStatement(a) && a.catchClause && inside(sf, a.tryBlock, construct.getStart(sf))) {
        return inside(sf, a.tryBlock, readPos) ? { ok: true } : { ok: false, cls: 'throw-caught' };
      }
    }
    return { ok: true };
  }
  const label = exit.label ? exit.label.text : null;
  const isBreak = ts.isBreakStatement(exit);
  for (const a of up) {
    if (label) {
      if (ts.isLabeledStatement(a) && a.label.text === label) return inside(sf, isBreak ? a : a.statement.statement ?? a.statement, readPos) ? { ok: true } : { ok: false, cls: 'jump-misses-read' };
    } else if (ts.isIterationStatement(a, false) || (isBreak && ts.isSwitchStatement(a))) {
      const body = ts.isSwitchStatement(a) ? a.caseBlock : a.statement;
      return inside(sf, body, readPos) ? { ok: true } : { ok: false, cls: 'jump-misses-read' };
    }
  }
  return { ok: false, cls: 'jump-misses-read' };
}
export function classify(row, sfOverride) {
  if (row.cutFile !== row.readFile) return { cls: 'different-file' };
  const sf = sfOverride ?? parse(row.cutFile);
  const cutPos = lineStart(sf, row.cutLine), readPos = lineStart(sf, row.readLine);
  const fC = innermostFn(sf, cutPos), fR = innermostFn(sf, readPos);
  if (fC !== fR) return { cls: 'other-function' };
  if (row.cutLine === row.readLine) return { cls: 'same-line' };
  const h = headed(sf, row.cutLine);
  if (!h) return { cls: 'no-construct' };
  const c = h.node;
  if (inside(sf, h.arm, readPos)) return { cls: 'inside-arm', h };
  if (readPos < c.getStart(sf)) return { cls: 'read-before-cut', h };
  const sib = h.sibling && inside(sf, h.sibling, readPos);
  if (!sib && inside(sf, c, readPos) && readPos < h.arm.getStart(sf)) return { cls: 'in-head', h };
  const exit = armStatements(h.arm).find(isExit);
  if (exit) {
    const cov = exitCovers(sf, exit, c, readPos, fC);
    return cov.ok ? { cls: 'arm-leaves', h, exit, sibling: !!sib } : { cls: cov.cls, h, exit };
  }
  if (sib) return { cls: 'sibling-arm', h };
  const st = armStatements(h.arm);
  if (st.length && allBranchesExit(st[st.length - 1])) return { cls: 'all-branches-leave', h };
  return { cls: 'arm-does-not-leave', h };
}
const FAMILY = { 'head-contains': ['inside-arm'], 'guard-arm-terminates': ['arm-leaves'] };
const pass = (row, cls) => FAMILY[row.census].includes(cls);
const sel = rows.filter((r) => only === 'all' || (only === 'tagged' && (r.tags.length || r.shape)));
const counts = {};
let disagree = 0;
for (const r of sel) {
  const res = classify(r);
  const ok = pass(r, res.cls);
  if (!ok) disagree++;
  const k = `${r.census} -> ${res.cls}`;
  counts[k] = (counts[k] ?? 0) + 1;
  const ex = res.exit ? ` exit:${lineOf(parse(r.cutFile), res.exit.getStart(parse(r.cutFile)))}` : '';
  console.log(`${ok ? 'PASS' : 'DISAGREE'}\t${r.i}\t${r.tags.join(',') || '-'}${r.shape ? ' shape' : ''}\t${r.census}\t${res.cls}${res.sibling ? '(sibling)' : ''}${ex}\t${r.card} ${r.cell} ${r.fork}\t${r.cutFile.split('/').pop()}:${r.cutLine} -> ${r.readLine}`);
}
console.log(`\nROWS ${sel.length} (${only}); PASS ${sel.length - disagree}; DISAGREE ${disagree}`);
for (const k of Object.keys(counts).sort()) console.log(`  ${k}: ${counts[k]}`);
if (doSeeds) {
  // Seeded failures (Langston condition 2(b)): each mutation must turn a hand-read good row into a DISAGREE.
  const byTag = (t) => rows.find((r) => r.tags.includes(t));
  const seeds = [];
  // Each seed carries the class it is EXPECTED to land in, named before the run (Langston 1585743340274585702 item 2):
  // a mutant that fails into the wrong class is a MISS, and the unmutated original must PASS in the same run.
  const CONTAIN_FAIL = ['arm-leaves', 'arm-does-not-leave', 'sibling-arm', 'all-branches-leave', 'read-before-cut', 'in-head'];
  const readOut = (t, expect) => {  // move the read out of the arm: the first non-blank line after the construct closes
    const r = byTag(t); const sf = parse(r.cutFile); const h = headed(sf, r.cutLine);
    let line = lineOf(sf, h.node.end) + 1;
    while (!sf.text.split('\n')[line - 1].trim()) line++;
    seeds.push({ name: `${t} read moved out of the arm (:${r.readLine} -> :${line})`, orig: r, row: { ...r, readLine: line }, expect });
  };
  const readIn = (t, expect) => {  // move the read into the arm: the arm's first statement
    const r = byTag(t); const sf = parse(r.cutFile); const h = headed(sf, r.cutLine);
    const st = armStatements(h.arm); const line = lineOf(sf, st[0].getStart(sf));
    seeds.push({ name: `${t} read moved into the arm (:${r.readLine} -> :${line})`, orig: r, row: { ...r, readLine: line }, expect });
  };
  const termUnder = (t, expect) => {  // push the arm's first direct-child exit under a further condition, line count unchanged
    const r = byTag(t); const sf = parse(r.cutFile); const h = headed(sf, r.cutLine);
    const exit = armStatements(h.arm).find(isExit);
    const text = sf.text.slice(0, exit.getStart(sf)) + 'if (__seed) { ' + exit.getText(sf) + ' }' + sf.text.slice(exit.end);
    seeds.push({ name: `${t} exit at :${lineOf(sf, exit.getStart(sf))} put under if (__seed)`, orig: r, row: r, sf: parse(r.cutFile, text), expect });
  };
  if (seedSet === '1') {  // run at 8a0821f64 with no expected classes named beforehand; kept so that run is reproducible
    readOut('H2-2'); readOut('H2-8'); termUnder('G2-3'); termUnder('G2-7'); readIn('G2-10'); readIn('G2-12');
  } else if (seedSet === '2') {  // registered in P4_FORM_R2H_AND_SEEDS2.md before this set was run
    readOut('H2-5', CONTAIN_FAIL); readOut('H2-9', CONTAIN_FAIL); readOut('H2-11', CONTAIN_FAIL);
    termUnder('G2-4', ['arm-does-not-leave']); termUnder('G2-9', ['arm-does-not-leave']); termUnder('G2-11', ['arm-does-not-leave']);
    readIn('G2-1', ['inside-arm']); readIn('G2-6', ['inside-arm']);
  }
  console.log(`\nSEEDED FAILURES, set ${seedSet} (original must PASS; mutant must DISAGREE${seedSet === '1' ? '' : ' in its expected class'}):`);
  let caught = 0;
  for (const s of seeds) {
    const base = classify(s.orig);
    const res = classify(s.row, s.sf);
    const origOk = pass(s.orig, base.cls);
    const mutOk = !pass(s.row, res.cls) && (!s.expect || s.expect.includes(res.cls));
    const ok = origOk && mutOk;
    if (ok) caught++;
    console.log(`  ${ok ? 'CAUGHT' : 'MISSED'}\t${s.name}\toriginal ${base.cls} (${origOk ? 'PASS' : 'NOT PASS'})\tmutated ${res.cls}${s.expect ? ` (expected ${s.expect.join('|')})` : ''}`);
  }
  console.log(`SEEDS ${seeds.length}; CAUGHT ${caught}`);
}
