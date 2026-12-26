// P-4 OBJ-5 direction leg selector, r2 (P4_DIRECTION_LEG_METHOD.md r2, after Langston 1586319600528785431 F-1..F-7).
// Prints FACTS ONLY for each UNIT: construct kind, head text, the arm the cut opens, the G exit, the required outcome, the
// clause and the fork's conditions from the card. It prints NO verdict.
// A unit is (form class, card, cut file:line, clause) over the 711 form PASS rows (F-1): rows sharing it share a verdict.
// Run from the rerun folder:
//   node DIRECTION_SELECTOR.mjs <pin checkout> census            -> units, kinds, invertHead reach, the catch units
//   node DIRECTION_SELECTOR.mjs <pin checkout> propose           -> seed candidates passing guards 1 and 4, in seed order
//   node DIRECTION_SELECTOR.mjs <pin checkout> packet <packets dir> <key dir>  -> needs P4_DIRECTION_SEED_ORIGINALS.tsv
//        (guard 3); writes <packets dir>/p<n>/PACKET_<n>.md (one directory per blind reader) and <key dir>/KEY.json, both
//        OUTSIDE the repo and not nested in each other (r2.1)
// The classifier block (from `const lineOf` to the end of `classify`) is read from FORM_MATCHER.mjs and evaluated, not
// retyped. Its sha256 is printed; it is a7a094f0ec82121d... at both ac6a6fc42 and 76ffe8526 (byte-identical block).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const [pin, mode, outDir, keyDir] = process.argv.slice(2);
if (!pin || !['census', 'propose', 'packet'].includes(mode) || (mode === 'packet' && (!outDir || !keyDir))) {
  console.error('usage: node DIRECTION_SELECTOR.mjs <pin checkout> census|propose|packet <packets dir> <key dir>'); process.exit(2);
}
// r2.1 (Langston change 3): the blind is structural. Each packet gets its own directory, and the key's directory must not
// be, contain, or sit inside the packets directory, so no reader handed one packet directory can list another or the key.
if (mode === 'packet') {
  const A = path.resolve(outDir) + path.sep, B = path.resolve(keyDir) + path.sep;
  if (A.startsWith(B) || B.startsWith(A)) throw new Error('key dir and packets dir overlap; refuse');
}
const PIN = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const NPACK = 4, SEEDS_PER_STRATUM = 4, DECOYS = 8;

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
const { lineOf, classify } = lib(ts, parse);

// ---- inputs: rows, form verdicts, units
const { rows } = JSON.parse(fs.readFileSync('FORM_MATCHER_ROWS_OUT.json', 'utf8'));
const form = new Map();
for (const line of fs.readFileSync('FORM_MATCHER_ALL_OUT.txt', 'utf8').replace(/\r\n/g, '\n').split('\n')) {
  const f = line.split('\t');
  if (f.length >= 5 && (f[0] === 'PASS' || f[0] === 'DISAGREE')) form.set(Number(f[1]), { v: f[0], cls: f[4].split(' ')[0].split('(')[0] });
}
if (form.size !== 795) throw new Error(`form verdicts ${form.size}, expected 795`);
const STRAT = { 'arm-leaves': 'G', 'inside-arm': 'H' };
const units = new Map();
for (const r of rows) {
  const fv = form.get(r.i); if (fv.v !== 'PASS') continue;
  const key = [fv.cls, r.card, `${r.cutFile}:${r.cutLine}`, r.clause].join('\u241f');
  if (!units.has(key)) units.set(key, { key, s: STRAT[fv.cls], cls: fv.cls, rep: r, rows: [] });
  units.get(key).rows.push(r.i);
}
const U = [...units.values()];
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
  // r2.1 (Langston 1586327000484675605 change 1): a clause keyed `F3/F4` asserts on BOTH forks, so every fork named in the
  // label's first token is shown. A descriptor such as `F27 (snapshot null/verdict undefined)` is one fork.
  const forks = r.fork.split(' ')[0].split('/');
  if (!forks.every((f) => /^F\d+$/.test(f))) throw new Error(`unparseable fork label ${r.fork}; refuse rather than guess`);
  const out = [];
  for (const fork of forks) for (let i = h; i < e; i++) {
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
  let kind, armName, head = null, headNode = null, startNode = n;
  if (ts.isIfStatement(n)) { kind = 'if'; armName = arm === n.thenStatement ? 'then' : 'else'; headNode = n.expression; }
  else if (ts.isCatchClause(n)) { kind = 'catch'; armName = 'catch'; startNode = n.parent; head = n.variableDeclaration ? `catch (${n.variableDeclaration.getText(sf)})` : 'catch'; }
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
  const startLine = lineOf(sf, startNode.getStart(sf));
  const headLine = headNode ? lineOf(sf, headNode.getStart(sf)) : startLine;
  Object.assign(out, { kind, armName, head, headNode, headLine, startLine, constructKey: `${r.cutFile}:${startLine}`, required: REQ[armName] ?? `(no table entry for ${armName})` });
  if (res.exit) { out.exitLine = lineOf(sf, res.exit.getStart(sf)); out.exit = `${res.exit.getText(sf).replace(/\s+/g, ' ').slice(0, 120)} at :${out.exitLine}`; }
  return out;
}
// The excerpt (r2, F-4/F-6): the construct's start and head (-5/+3), the cut (-3/+15), and a G exit (+-2), merged.
function segments(r, f) {
  const segs = [[f.startLine - 5, f.headLine + 3], [r.cutLine - 3, r.cutLine + 15]];
  if (f.exitLine) segs.push([f.exitLine - 2, f.exitLine + 2]);
  segs.sort((x, y) => x[0] - y[0]);
  const m = [];
  for (const [lo, hi] of segs) { if (m.length && lo <= m[m.length - 1][1] + 2) m[m.length - 1][1] = Math.max(m[m.length - 1][1], hi); else m.push([lo, hi]); }
  return m.map(([lo, hi]) => [Math.max(1, lo), hi]);
}
function excerpt(sf, segs, mark) {
  const L = sf.text.split('\n'); const w = String(segs[segs.length - 1][1]).length; const out = [];
  segs.forEach(([lo, hi], k) => {
    if (k) out.push(`${' '.repeat(w)}   …`);
    for (let n = lo; n <= Math.min(hi, L.length); n++) out.push(`${String(n).padStart(w)}${n === mark ? ' >' : '  '} ${L[n - 1]}`);
  });
  return out.join('\n');
}
const covers = (segs, line) => segs.some(([lo, hi]) => lo <= line && line <= hi);

// ---- mutations. Guard 1 (no boolean head) is the only filter; guard 2 is an assertion that throws (F-7).
function wrapHead(r, open, close) {
  const sf = parse(r.cutFile); const f = facts(r, sf);
  if (!['if', 'while', 'do', 'for'].includes(f.kind) || !f.headNode) return { refused: `guard 1: no boolean head (${f.kind}${f.head ? ': ' + f.head : ''})` };
  const s = f.headNode.getStart(sf), e = f.headNode.end;
  const text = sf.text.slice(0, s) + open + sf.text.slice(s, e) + close + sf.text.slice(e);
  const msf = parse(r.cutFile, text);
  const mres = classify(r, msf);
  if (mres.cls !== f.cls || text.split('\n').length !== sf.text.split('\n').length) throw new Error(`guard 2 fired on ${r.cutFile}:${r.cutLine} (${f.cls} -> ${mres.cls}); stop and look`);
  return { sf: msf, f };
}
const invertHead = (r) => wrapHead(r, '!(', ')');
const doubleNegate = (r) => wrapHead(r, '!(!(', '))');

// ---- unit facts, and the packet each construct lands in (every unit on one construct shares a packet)
for (const u of U) { u.f = facts(u.rep, parse(u.rep.cutFile)); u.segs = segments(u.rep, u.f); u.pack = parseInt(sha(`${PIN}:DIRPACKET:${u.f.constructKey}`).slice(0, 12), 16) % NPACK; }
const label = (u) => `${u.rep.card} ${u.rep.fork} ${u.rep.cutFile.split('/').pop()}:${u.rep.cutLine} (${u.f.kind}/${u.f.armName}, ${u.rows.length} row${u.rows.length > 1 ? 's' : ''})`;

// Seed order (r2): units ranked by the best DIRSEED rank of any of their rows, sha256("<pin>:DIRSEED:<stratum>:<row>").
for (const u of U) u.seedRank = u.rows.map((i) => sha(`${PIN}:DIRSEED:${u.s}:${i}`)).sort()[0];

if (mode === 'census') {
  for (const s of ['G', 'H']) {
    const us = U.filter((u) => u.s === s);
    const kinds = {}; for (const u of us) kinds[`${u.f.kind}/${u.f.armName}`] = (kinds[`${u.f.kind}/${u.f.armName}`] ?? 0) + 1;
    const reach = us.filter((u) => !wrapHead(u.rep, '!(', ')').refused);
    console.log(`STRATUM ${s}: ${us.reduce((n, u) => n + u.rows.length, 0)} rows, ${us.length} units, ${new Set(us.map((u) => u.rep.cutFile + ':' + u.rep.cutLine)).size} cut lines, ${new Set(us.map((u) => u.f.constructKey)).size} constructs; kinds ${JSON.stringify(kinds)}`);
    console.log(`  invertHead reach: ${reach.length}/${us.length} units, ${reach.reduce((n, u) => n + u.rows.length, 0)}/${us.reduce((n, u) => n + u.rows.length, 0)} rows`);
    for (const u of us.filter((x) => !reach.includes(x))) console.log(`  NO SEED REACH: ${label(u)} head ${u.f.head}`);
    const pk = [0, 0, 0, 0]; for (const u of us) pk[u.pack]++; console.log(`  units per packet ${JSON.stringify(pk)}`);
  }
  process.exit(0);
}

// ---- seed choice (guards 1, 3, 4) and placement (guard 4 reach: no other unit in the seed's packet shows its head line)
const origV = new Map();
if (fs.existsSync('P4_DIRECTION_SEED_ORIGINALS.tsv')) for (const line of fs.readFileSync('P4_DIRECTION_SEED_ORIGINALS.tsv', 'utf8').replace(/\r\n/g, '\n').split('\n')) {
  const f = line.split('\t'); if (f[0]?.startsWith('U\u241f') || /^\d+$/.test(f[0] ?? '')) origV.set(f[0], f[1]);
}
const unitId = (u) => `U\u241f${u.rep.card}\u241f${u.rep.cutFile.split('/').pop()}:${u.rep.cutLine}\u241f${u.rep.fork}`;
const verdictOf = (u) => origV.get(unitId(u)) ?? u.rows.map((i) => origV.get(String(i))).find((v) => v);
function packetShows(p, file, line, except) {
  return U.some((o) => o !== except && o.pack === p && o.rep.cutFile === file && covers(o.segs, line));
}
const seeds = []; const seedCount = {};
for (const s of ['G', 'H']) {
  const c = (seedCount[s] = { walked: 0, refused: 0, run: 0, listed: 0 });
  const seen = new Set();
  for (const u of U.filter((x) => x.s === s).sort((x, y) => x.seedRank.localeCompare(y.seedRank))) {
    if (mode === 'packet' ? c.run >= SEEDS_PER_STRATUM : c.listed >= 8) break;
    c.walked++;
    if (seen.has(u.f.constructKey)) { c.refused++; console.log(`REFUSED ${label(u)} invertHead guard 4: construct ${u.f.constructKey.split('/').pop()} already holds a seed`); continue; }
    const m = invertHead(u.rep);
    if (m.refused) { c.refused++; console.log(`REFUSED ${label(u)} invertHead ${m.refused}`); continue; }
    if (mode === 'propose') {
      seen.add(u.f.constructKey); c.listed++;
      console.log(`CANDIDATE S${s} ${unitId(u)}\t${label(u)}\thead: ${u.f.head}\trequired: ${u.f.required}\tclause: ${u.rep.clause}\tfork: ${forkConditions(u.rep)}\tguard-3 now: ${verdictOf(u) ?? 'not recorded'}`);
      continue;
    }
    const v = verdictOf(u);
    // r2.1 (Langston 1586330594596618291 note 2): NOT-SEEDABLE is a reachability fact, not a failed direction verdict.
    if (v === 'NOT-SEEDABLE') { c.refused++; console.log(`REFUSED ${label(u)} invertHead guard 3: NOT-SEEDABLE, a reachability fact and not a failed verdict (direction on the original is IMPLIES; the fork never evaluates the head, so an inverted head could not change the outcome; reason in P4_DIRECTION_SEED_ORIGINALS.tsv)`); continue; }
    if (v !== 'IMPLIES') { c.refused++; console.log(`REFUSED ${label(u)} invertHead guard 3: hand verdict on the original is ${v ?? 'not recorded'}, not IMPLIES`); continue; }
    const segs = segments(u.rep, m.f);
    if (!covers(segs, m.f.headLine)) throw new Error(`F-6 assertion: mutated head line ${m.f.headLine} outside the excerpt of ${label(u)}`);
    const order = [1, 2, 3].map((k) => (u.pack + k) % NPACK).sort((x, y) => seeds.filter((z) => z.pack === x).length - seeds.filter((z) => z.pack === y).length);
    const p = order.find((q) => !packetShows(q, u.rep.cutFile, m.f.headLine, u) && seeds.filter((z) => z.pack === q).length < 2);
    if (p === undefined) { c.refused++; console.log(`REFUSED ${label(u)} invertHead guard 4: every other packet shows its head line, or is full`); continue; }
    seen.add(u.f.constructKey); c.run++;
    seeds.push({ u, sf: m.sf, segs, pack: p });
  }
  console.log(`SEEDS ${s}: walked ${c.walked} · refused ${c.refused} · ${mode === 'packet' ? `run ${c.run}` : `listed ${c.listed}`}`);
}
if (mode === 'propose') process.exit(0);
if (seeds.length !== 2 * SEEDS_PER_STRATUM) throw new Error(`only ${seeds.length} seeds; refuse to build a packet short of seeds`);

// ---- decoys (F-5): non-seed units with an if head, wrapped !(!(C)), branch direction unchanged, 2 per packet
const seedConstructs = new Set(seeds.map((z) => z.u.f.constructKey));
const decoys = []; const decoyCount = [0, 0, 0, 0];
for (const u of [...U].sort((x, y) => sha(`${PIN}:DIRDECOY:${x.key}`).localeCompare(sha(`${PIN}:DIRDECOY:${y.key}`)))) {
  if (decoys.length >= DECOYS) break;
  if (seedConstructs.has(u.f.constructKey) || decoys.some((d) => d.u.f.constructKey === u.f.constructKey) || decoyCount[u.pack] >= 2) continue;
  const m = doubleNegate(u.rep); if (m.refused) continue;
  if (packetShows(u.pack, u.rep.cutFile, m.f.headLine, u)) continue;
  decoys.push({ u, sf: m.sf }); decoyCount[u.pack]++;
}
console.log(`DECOYS ${decoys.length} (per packet ${JSON.stringify(decoyCount)})`);

// ---- packets
fs.mkdirSync(keyDir, { recursive: true });
const key = { pin: PIN, entries: {}, seedCount, decoys: decoys.length };
const entries = [
  ...U.map((u) => ({ tag: `U:${unitId(u)}`, u, pack: u.pack, kind: decoys.find((d) => d.u === u) ? 'decoy' : 'unit', sf: decoys.find((d) => d.u === u)?.sf })),
  ...seeds.map((z) => ({ tag: `S:${unitId(z.u)}`, u: z.u, pack: z.pack, kind: 'seed', sf: z.sf })),
];
for (let p = 0; p < NPACK; p++) {
  const es = entries.filter((e) => e.pack === p).sort((x, y) => sha(`${PIN}:DIRPACK:${x.tag}`).localeCompare(sha(`${PIN}:DIRPACK:${y.tag}`)));
  const md = [`# Direction-leg reading packet ${p + 1} of ${NPACK}`, ''];
  md.push('For each entry, read the excerpt, the construct facts, the clause and the fork\'s conditions, and give ONE verdict with one line of reason naming the excerpt line(s) you used:');
  md.push('- **IMPLIES**: the fork conditions plus the clause\'s stated condition give the required outcome.');
  md.push('- **CONTRADICTS**: they give the opposite outcome.');
  md.push('- **DOES-NOT-DECIDE**: the code shown is enough to judge, and neither the clause nor the fork conditions settle the head.');
  md.push('- **OTHER-CONSTRUCT**: the stated condition is about a construct other than the one cited.');
  md.push('- **INSUFFICIENT-EXCERPT**: the excerpt does not show enough code to judge (say what is missing).');
  md.push('Wording is not an error if the fork\'s conditions settle the branch: such an entry is IMPLIES (say what the wording gets wrong in your reason).');
  md.push('Judge from this packet only. Do not open the repository or any other file: the excerpt is the code to judge.', '');
  es.forEach((e, k) => {
    const id = `P${p + 1}-${String(k + 1).padStart(2, '0')}`;
    key.entries[id] = { tag: e.tag, kind: e.kind, rows: e.u.rows };
    const r = e.u.rep; const sf = e.sf ?? parse(r.cutFile); const f = facts(r, sf);
    md.push(`## ${id}`, '');
    md.push(`- cut: \`${r.cutFile}:${r.cutLine}\` · read: line ${r.readLine} · form class: ${f.cls}`);
    md.push(`- construct: ${f.kind}, the cut opens its **${f.armName}** arm · head: \`${f.head}\``);
    if (f.exit) md.push(`- exit in that arm: \`${f.exit}\``);
    md.push(`- **required for the clause to hold:** ${f.required}`);
    md.push(`- clause: ${r.clause}`);
    md.push(`- fork conditions (card ${r.card}): ${forkConditions(r)}`, '');
    md.push('```', excerpt(sf, segments(r, f), r.cutLine), '```', '');
  });
  fs.mkdirSync(path.join(outDir, `p${p + 1}`), { recursive: true });
  fs.writeFileSync(path.join(outDir, `p${p + 1}`, `PACKET_${p + 1}.md`), md.join('\n'));
  console.log(`PACKET ${p + 1}: ${es.length} entries (units ${es.filter((e) => e.kind === 'unit').length}, decoys ${es.filter((e) => e.kind === 'decoy').length}, seeds ${es.filter((e) => e.kind === 'seed').length})`);
}
fs.writeFileSync(path.join(keyDir, 'KEY.json'), JSON.stringify(key, null, 1));
console.log('KEY written to the key directory');
