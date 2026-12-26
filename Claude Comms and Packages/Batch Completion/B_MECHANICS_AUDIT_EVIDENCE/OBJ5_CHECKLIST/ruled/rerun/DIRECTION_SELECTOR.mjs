// P-4 OBJ-5 direction leg selector (P4_DIRECTION_LEG_METHOD.md sections 4, 6, 7 and 8; registered at 76ffe8526).
// Prints FACTS ONLY for each row: construct kind, head text, the arm the cut opens, the G exit, the required outcome, the
// clause and the fork's conditions from the card. It prints NO verdict.
// Run from the rerun folder:
//   node DIRECTION_SELECTOR.mjs <pin checkout> propose   -> lists seed candidates that pass guards 1, 2 and 4, in hash order
//   node DIRECTION_SELECTOR.mjs <pin checkout> packet    -> needs P4_DIRECTION_SEED_ORIGINALS.tsv (guard 3); writes
//        P4_DIRECTION_PACKET.md (for the blind reader) and P4_DIRECTION_KEY.json (never given to the reader)
// The classifier block (from `const lineOf` to the end of `classify`) is read from FORM_MATCHER.mjs and evaluated, not
// retyped; its sha256 is printed so it can be compared with the same block at ac6a6fc42.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const [pin, mode] = process.argv.slice(2);
if (!pin || !['propose', 'packet'].includes(mode)) { console.error('usage: node DIRECTION_SELECTOR.mjs <pin checkout> propose|packet'); process.exit(2); }
const PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ---- the form classifier, taken verbatim from FORM_MATCHER.mjs
const fm = fs.readFileSync('FORM_MATCHER.mjs', 'utf8').replace(/\r\n/g, '\n');
const a = fm.indexOf('const lineOf = ');
const b = fm.indexOf('const FAMILY = ');
if (a < 0 || b < 0) throw new Error('classifier block not found in FORM_MATCHER.mjs; refuse rather than guess');
const block = fm.slice(a, b);
console.log(`CLASSIFIER BLOCK sha256 ${sha(block)} (${block.length} chars, FORM_MATCHER.mjs from 'const lineOf' to 'const FAMILY')`);
const cache = new Map();
function parse(rel, text) {
  if (text === undefined) {
    if (cache.has(rel)) return cache.get(rel);
    text = fs.readFileSync(path.join(pin, rel), 'utf8').replace(/\r\n/g, '\n');
    const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    cache.set(rel, sf); return sf;
  }
  return ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}
const lib = new Function('ts', 'parse', block.replace('export function classify', 'function classify') +
  '\nreturn { lineOf, lineStart, inside, headed, armStatements, isExit, classify };');
const { lineOf, armStatements, isExit, classify } = lib(ts, parse);

// ---- inputs
const { rows } = JSON.parse(fs.readFileSync('FORM_MATCHER_ROWS_OUT.json', 'utf8'));
const draw = JSON.parse(fs.readFileSync('P4_DIRECTION_DRAW_OUT.json', 'utf8'));
const byI = new Map(rows.map((r) => [r.i, r]));
const cardText = new Map();
function forkConditions(r) {
  // The row's cardfile line is its cell line. Walk back to the card's '## ' header, then forward to the next header,
  // and take the fork's segment from the card's PATH: line (every fork has one) and, where present, its SHAPE-EXITS entry.
  const [file, lnS] = r.cardfile.split(':'); const ln = Number(lnS);
  if (!cardText.has(file)) cardText.set(file, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n'));
  const L = cardText.get(file);
  let h = ln; while (h > 1 && !L[h - 1].startsWith('## ')) h--;
  if (!L[h - 1].startsWith(`## ${r.card} `)) return `(card header for ${r.card} not found above ${file}:${ln})`;
  let e = h + 1; while (e <= L.length && !L[e - 1].startsWith('## ')) e++;
  const fork = r.fork.match(/^F\d+/)[0];
  const out = [];
  for (let i = h; i < e; i++) {
    const t = L[i - 1];
    if (t.startsWith('PATH:')) {
      const m = t.match(new RegExp(`(?:^PATH: | \\| )${fork} \\[([^\\]]*)\\]`));
      out.push(m ? `PATH ${fork} [${m[1]}]` : `PATH: no ${fork} segment`);
    }
    if (t.startsWith('SHAPE-EXITS:')) {
      const m = t.match(new RegExp(`(E\\d+) \\(${fork}\\) \\[([^\\]]*)\\]`));
      if (m) out.push(`SHAPE-EXITS ${m[1]} (${fork}) [${m[2]}]`);
    }
  }
  return out.length ? out.join(' · ') : `(no PATH line on card ${r.card})`;
}
// ---- facts about the construct
function facts(r, sf) {
  const res = classify(r, sf);
  const out = { cls: res.cls };
  if (!res.h) return out;
  const n = res.h.node, arm = res.h.arm;
  let kind, armName, head = null, headNode = null;
  if (ts.isIfStatement(n)) { kind = 'if'; armName = arm === n.thenStatement ? 'then' : 'else'; headNode = n.expression; }
  else if (ts.isCatchClause(n)) { kind = 'catch'; armName = 'catch'; head = n.variableDeclaration ? `catch (${n.variableDeclaration.getText(sf)})` : 'catch'; }
  else if (ts.isTryStatement(n)) { kind = 'try'; armName = arm === n.tryBlock ? 'try' : 'finally'; }
  else if (ts.isWhileStatement(n) || ts.isDoStatement(n)) { kind = ts.isWhileStatement(n) ? 'while' : 'do'; armName = 'loop body'; headNode = n.expression; }
  else if (ts.isForStatement(n)) { kind = 'for'; armName = 'loop body'; headNode = n.condition ?? null; head = n.condition ? null : 'for (;;) — no condition'; }
  else if (ts.isForOfStatement(n) || ts.isForInStatement(n)) { kind = ts.isForOfStatement(n) ? 'for-of' : 'for-in'; armName = 'loop body'; head = `over ${n.expression.getText(sf)}`; }
  else if (ts.isCaseClause(n)) { kind = 'case'; armName = 'case'; head = `case ${n.expression.getText(sf)}`; }
  else if (ts.isDefaultClause(n)) { kind = 'default'; armName = 'default'; head = 'default'; }
  else if (ts.isSwitchStatement(n)) { kind = 'switch'; armName = 'switch block'; head = `switch (${n.expression.getText(sf)})`; }
  else { kind = ts.SyntaxKind[n.kind]; armName = '?'; }
  if (headNode) head = headNode.getText(sf).replace(/\s+/g, ' ');
  const H = res.cls === 'inside-arm';
  const REQ = {
    then: H ? 'head FALSE (the then-arm holding the read is not taken)' : 'head TRUE (the then-arm is taken and its exit runs)',
    else: H ? 'head TRUE (the else arm holding the read is not taken)' : 'head FALSE (the else arm is taken and its exit runs)',
    catch: H ? 'the try block does NOT throw to this catch' : 'the try block THROWS to this catch',
    'loop body': H ? 'the loop body is NOT entered' : 'the loop body IS entered and its exit runs',
    case: H ? 'the discriminant does NOT select this case' : 'the discriminant SELECTS this case',
    default: H ? 'no case falls to default' : 'the discriminant falls to default',
  };
  Object.assign(out, { kind, armName, head, headNode, required: REQ[armName] ?? `(no table entry for ${armName})` });
  if (res.exit) out.exit = `${res.exit.getText(sf).replace(/\s+/g, ' ').slice(0, 120)} at :${lineOf(sf, res.exit.getStart(sf))}`;
  return out;
}
function excerpt(sf, line) {
  const L = sf.text.split('\n'); const lo = Math.max(1, line - 15), hi = Math.min(L.length, line + 15);
  const w = String(hi).length;
  return L.slice(lo - 1, hi).map((t, k) => `${String(lo + k).padStart(w)}${lo + k === line ? ' >' : '  '} ${t}`).join('\n');
}

// ---- the seed mutation and its guard (method section 7)
function invertHead(r) {
  const sf = parse(r.cutFile); const f = facts(r, sf);
  if (!['if', 'while', 'do', 'for'].includes(f.kind) || !f.headNode) return { refused: `guard 1: no boolean head (${f.kind}${f.head ? ': ' + f.head : ''})` };
  const s = f.headNode.getStart(sf), e = f.headNode.end;
  const text = sf.text.slice(0, s) + '!(' + sf.text.slice(s, e) + ')' + sf.text.slice(e);
  const msf = parse(r.cutFile, text);
  const mres = classify(r, msf);
  if (mres.cls !== f.cls) return { refused: `guard 2: form not intact (original ${f.cls}, mutant ${mres.cls})` };
  if (text.split('\n').length !== sf.text.split('\n').length) return { refused: 'guard 2: line count changed' };
  return { sf: msf };
}
const sampleCuts = new Set();
for (const s of ['G', 'H']) for (const i of draw.sample[s]) { const r = byI.get(i); sampleCuts.add(`${r.cutFile}:${r.cutLine}`); }

if (mode === 'propose') {
  console.log('SEED CANDIDATES passing guards 1, 2 and 4, in hash order (guard 3 needs the hand verdict on the original):');
  for (const s of ['G', 'H']) {
    const accepted = new Set(); let drawn = 0, refused = 0, listed = 0;
    for (const i of draw.seedCandidates[s]) {
      if (listed >= 8) break;
      const r = byI.get(i); drawn++;
      const cut = `${r.cutFile}:${r.cutLine}`;
      if (sampleCuts.has(cut) || accepted.has(cut)) { refused++; console.log(`REFUSED row ${i} invertHead guard 4: cut ${cut.split('/').pop()} is also the cut of a ${sampleCuts.has(cut) ? 'sample row' : 'listed candidate'}`); continue; }
      const m = invertHead(r);
      if (m.refused) { refused++; console.log(`REFUSED row ${i} invertHead ${m.refused}`); continue; }
      accepted.add(cut); listed++;
      const f = facts(r, parse(r.cutFile));
      console.log(`CANDIDATE S${s} row ${i}\t${r.card} ${r.cell} ${r.fork}\t${cut.split('/').pop()} -> ${r.readLine}\t${f.kind}/${f.armName}\thead: ${f.head}\trequired: ${f.required}\tclause: ${r.clause}\tfork: ${forkConditions(r)}`);
    }
    console.log(`STRATUM ${s}: walked ${drawn} · refused ${refused} · listed ${listed}`);
  }
  process.exit(0);
}

// ---- packet
const origFile = 'P4_DIRECTION_SEED_ORIGINALS.tsv';
if (!fs.existsSync(origFile)) { console.error(`${origFile} missing: guard 3 needs the committed hand verdicts on the seed originals`); process.exit(3); }
const origV = new Map();
for (const line of fs.readFileSync(origFile, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
  const f = line.split('\t'); if (/^\d+$/.test(f[0] ?? '')) origV.set(Number(f[0]), f[1]);
}
const entries = [];
for (const s of ['G', 'H']) draw.sample[s].forEach((i, k) => entries.push({ label: `D${s}-${k + 1}`, i, seed: false }));
const seedCount = { G: { drawn: 0, refused: 0, run: 0 }, H: { drawn: 0, refused: 0, run: 0 } };
for (const s of ['G', 'H']) {
  const accepted = new Set();
  for (const i of draw.seedCandidates[s]) {
    if (seedCount[s].run >= 4) break;
    const r = byI.get(i); seedCount[s].drawn++;
    const cut = `${r.cutFile}:${r.cutLine}`;
    if (sampleCuts.has(cut) || accepted.has(cut)) { seedCount[s].refused++; console.log(`REFUSED row ${i} invertHead guard 4: cut ${cut.split('/').pop()} shared with a ${sampleCuts.has(cut) ? 'sample row' : 'accepted seed'}`); continue; }
    const m = invertHead(r);
    if (m.refused) { seedCount[s].refused++; console.log(`REFUSED row ${i} invertHead ${m.refused}`); continue; }
    const v = origV.get(i);
    if (v !== 'IMPLIES') { seedCount[s].refused++; console.log(`REFUSED row ${i} invertHead guard 3: hand verdict on the original is ${v ?? 'not recorded'}, not IMPLIES`); continue; }
    accepted.add(cut); seedCount[s].run++;
    entries.push({ label: `S${s}-row${i}`, i, seed: true, sf: m.sf });
  }
  console.log(`SEEDS ${s}: drawn ${seedCount[s].drawn} · refused ${seedCount[s].refused} · run ${seedCount[s].run}`);
}
entries.sort((x, y) => sha(`${PIN}:DIRPACK:${x.label}`).localeCompare(sha(`${PIN}:DIRPACK:${y.label}`)));
const key = {}; const md = [];
md.push('# Direction-leg reading packet', '');
md.push('For each entry, read the excerpt, the construct facts, the clause and the fork\'s conditions, and give ONE verdict:');
md.push('IMPLIES / CONTRADICTS / DOES-NOT-DECIDE / OTHER-CONSTRUCT, with one line of reason naming the excerpt line(s) you used.');
md.push('Judge from this packet only. Do not open the repository: the excerpt is the code to judge.', '');
entries.forEach((e, k) => {
  const id = `D-${String(k + 1).padStart(2, '0')}`; key[id] = { label: e.label, row: e.i, seed: e.seed };
  const r = byI.get(e.i); const sf = e.sf ?? parse(r.cutFile); const f = facts(r, sf);
  md.push(`## ${id}`, '');
  md.push(`- cut: \`${r.cutFile}:${r.cutLine}\` · read: line ${r.readLine} · form class: ${f.cls}`);
  md.push(`- construct: ${f.kind}, the cut opens its **${f.armName}** arm · head: \`${f.head}\``);
  if (f.exit) md.push(`- exit in that arm: \`${f.exit}\``);
  md.push(`- **required for the clause to hold:** ${f.required}`);
  md.push(`- clause: ${r.clause}`);
  md.push(`- fork conditions (card ${r.card}): ${forkConditions(r)}`, '');
  md.push('```', excerpt(sf, r.cutLine), '```', '');
});
fs.writeFileSync('P4_DIRECTION_PACKET.md', md.join('\n'));
fs.writeFileSync('P4_DIRECTION_KEY.json', JSON.stringify({ pin: PIN, entries: key, seedCount }, null, 1));
console.log(`PACKET ${entries.length} entries (sample ${entries.filter((e) => !e.seed).length}, seeds ${entries.filter((e) => e.seed).length}) -> P4_DIRECTION_PACKET.md; key -> P4_DIRECTION_KEY.json`);
