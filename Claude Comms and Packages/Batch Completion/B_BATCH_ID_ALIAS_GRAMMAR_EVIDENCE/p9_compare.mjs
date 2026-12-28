// B-BATCH-ID-ALIAS-GRAMMAR P-9 — compares two p9_dryrun.mjs outputs (OLD tree, NEW tree, same ref) and prints the
// three pre-registered sets (pre-audit P-9, Langston L1-C1) over (a) the tick, (b) the plan-line rule, (c) the census,
// plus (d) the lookup-defect class and (e) the four P19-B-<NAME> ids.
// Usage: node p9_compare.mjs old.json new.json live_state.txt
//   live_state.txt = the live checker's open alert keys, one per line (read from /var/lib/governance-checker/state.json).
import { readFileSync } from 'node:fs';
const [oldF, newF, liveF] = process.argv.slice(2);
const O = JSON.parse(readFileSync(oldF, 'utf8')), N = JSON.parse(readFileSync(newF, 'utf8'));
const live = new Set(readFileSync(liveF, 'utf8').split(/\r?\n/).filter((l) => /^gov-/.test(l)));
if (O.ref !== N.ref || O.prevRef !== N.prevRef || O.nowMs !== N.nowMs) throw new Error('the two runs were not taken at the same ref/window/time — refusing');
const minus = (a, b) => [...a].filter((x) => !b.has(x)).sort();
const keysOpen = (d) => new Set(d.tick.toOpen.map((a) => a.key));
const resolveK = (d) => new Set(d.tick.toResolveKeys);
const p = (title, arr) => console.log(`${title} (${arr.length})${arr.length ? '\n  ' + arr.join('\n  ') : ''}`);

console.log(`P-9 dry run at ref ${O.ref} (window ${O.commits} commits; census window from ${O.prevRef}); cutoff ${O.cutoff}`);
console.log(`OLD tree aliasAware=${O.aliasAware} batches=${O.batches.length} enforceable=${O.batches.filter((b) => b.enforceable).length}; ` +
  `NEW tree aliasAware=${N.aliasAware} batches=${N.batches.length} enforceable=${N.batches.filter((b) => b.enforceable).length}; live open gov keys=${live.size}\n`);

// ── (a) the tick ──
const oB = new Map(O.batches.map((b) => [b.id, b])), nB = new Map(N.batches.map((b) => [b.id, b]));
console.log('(a) THE TICK — batch rules on the 300-commit window');
// Set 1: would-mint minus already-active. A key the NEW tree would open that is not open live and the OLD tree would not open.
const nOpen = keysOpen(N), oOpen = keysOpen(O);
p('  SET 1 would-mint minus already-active (NEW opens, not open live, OLD would not open)', minus(minus(nOpen, live), oOpen));
p('  SET 1 (context) NEW opens that are already open live', [...nOpen].filter((k) => live.has(k)).sort());
// Set 2: active that would clear. A live-open key the OLD tree keeps (opens or does not resolve) and the NEW tree resolves or no longer opens.
const oRes = resolveK(O), nRes = resolveK(N);
p('  SET 2 active that would clear (open live; OLD keeps it; NEW resolves it)', [...live].filter((k) => !oRes.has(k) && nRes.has(k)).sort());
p('  SET 2 batches graded today that leave grading (enforceable OLD, not NEW)', O.batches.filter((b) => b.enforceable && !(nB.get(b.id)?.enforceable)).map((b) => b.id));
p('  SET 2 (reverse) batches that newly enter grading (enforceable NEW, not OLD)', N.batches.filter((b) => b.enforceable && !(oB.get(b.id)?.enforceable)).map((b) => b.id));
p('  batches in the window only under NEW (the grammar reads them now)', minus(new Set(nB.keys()), new Set(oB.keys())));
p('  batches in the window only under OLD', minus(new Set(oB.keys()), new Set(nB.keys())));
// Set 3: verdict flips per id — pin, reopened, enforceable, close/scope times.
const flips = [];
for (const id of new Set([...oB.keys(), ...nB.keys()])) {
  const a = oB.get(id), b = nB.get(id);
  if (!a || !b) continue;
  const f = ['completionAddTime', 'scopeAddTime', 'pinned', 'reopened', 'enforceable', 'lastCode'].filter((k) => a[k] !== b[k]);
  if (f.length) flips.push(`${id}: ` + f.map((k) => `${k} ${a[k]} -> ${b[k]}`).join('; '));
}
p('  SET 3 verdict flips per id (same id under both trees)', flips.sort());
p('  orphan sweep resolves OLD only (live keys)', minus(new Set(O.tick.sweepResolve), new Set(N.tick.sweepResolve)));
p('  orphan sweep resolves NEW only (live keys)', minus(new Set(N.tick.sweepResolve), new Set(O.tick.sweepResolve)));
console.log(`  orphan sweep over ${N.tick.liveKeys} live keys: OLD resolve ${O.tick.sweepResolve.length} keep ${O.tick.sweepKeep.length}; NEW resolve ${N.tick.sweepResolve.length} keep ${N.tick.sweepKeep.length}`);
p('  tick opens OLD only', minus(oOpen, nOpen)); p('  tick opens NEW only', minus(nOpen, oOpen));
p('  tick resolves OLD only', minus(oRes, nRes)); p('  tick resolves NEW only', minus(nRes, oRes));

// Set 3, whole history: every id the alias file names, graded as the tick would grade it if it were in the window.
console.log('  SET 3 (whole history) every alias-file canonical id, close/scope/pin verdict under each tree');
for (const r of N.aliasRows || []) {
  const a = (O.aliasVerdicts || {})[r.canonical], b = (N.aliasVerdicts || {})[r.canonical];
  const same = JSON.stringify(a) === JSON.stringify(b);
  console.log(`    ${same ? 'same ' : 'FLIP '} ${r.canonical} (alias ${r.alias}): OLD ${JSON.stringify(a)}${same ? '' : `\n           NEW ${JSON.stringify(b)}`}`);
}

// ── (b) the plan-line rule ──
console.log('\n(b) THE PLAN-LINE RULE');
if (!O.plan || !N.plan) console.log(`  plan-line rule not enabled in one tree (OLD ${!!O.plan}, NEW ${!!N.plan})`);
else {
  const po = new Set(O.plan.toOpen), pn = new Set(N.plan.toOpen), ro = new Set(O.plan.toResolveKeys), rn = new Set(N.plan.toResolveKeys);
  p('  SET 1 would-mint minus already-active', minus(minus(pn, live), po));
  p('  SET 2 active that would clear', [...live].filter((k) => !ro.has(k) && rn.has(k)).sort());
  p('  opens OLD only', minus(po, pn)); p('  opens NEW only', minus(pn, po));
  p('  resolves OLD only', minus(ro, rn)); p('  resolves NEW only', minus(rn, ro));
}

// ── (c) the weekly census ──
console.log('\n(c) THE WEEKLY CENSUS (counts are a weekly report, not alerts; a changed count is the change)');
if (O.census.error || N.census.error) console.log(`  census error: OLD ${O.census.error || 'none'} | NEW ${N.census.error || 'none'}`);
else {
  const co = O.census.counts, cn = N.census.counts;
  for (const k of Object.keys({ ...co, ...cn })) if (JSON.stringify(co[k]) !== JSON.stringify(cn[k])) console.log(`  count ${k}: ${JSON.stringify(co[k])} -> ${JSON.stringify(cn[k])}`);
  const lo = O.census.lists || {}, ln = N.census.lists || {};
  for (const k of Object.keys({ ...lo, ...ln })) {
    const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
    const a = new Set(arr(lo[k]).map((x) => JSON.stringify(x))), b = new Set(arr(ln[k]).map((x) => JSON.stringify(x)));
    const gone = minus(a, b), came = minus(b, a);
    if (gone.length || came.length) { p(`  list ${k} leaves`, gone); p(`  list ${k} enters`, came); }
  }
}

// ── (d) the lookup-defect class ──
console.log('\n(d) LOOKUP-DEFECT CLASS — an OLD would-mint whose document the NEW tree finds under an alias');
p('  OLD tick opens a doc alert NEW does not', minus(oOpen, nOpen).filter((k) => /^gov-(doc|missing|ledgerrow|planline)/.test(k) || /:/.test(k)));

// ── (e) the four P19-B-<NAME> ids ──
console.log('\n(e) PER BATCH, the P19-B-<NAME> ids');
const p19 = [...new Set([...oB.keys(), ...nB.keys()])].filter((id) => /^P\d+-B-[A-Z]/.test(id));
for (const id of p19) console.log(`  ${id}: OLD ${oB.has(id) ? JSON.stringify(oB.get(id)) : 'not in window'}\n  ${' '.repeat(id.length)}  NEW ${nB.has(id) ? JSON.stringify(nB.get(id)) : 'not in window'}`);
const p19Keys = [...nOpen, ...oOpen].filter((k) => /P\d+-B-[A-Z]/.test(k));
p('  any tick alert naming one', [...new Set(p19Keys)].sort());
if (!p19.length) console.log('  none of them is in this 300-commit window under either tree');
