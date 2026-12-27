// B-BATCH-ID-ALIAS-GRAMMAR P-9 — the OBJ-5 dry run (pre-audit plan item P-9, Langston L1-C1).
// Runs ONE governance-checker code tree against ONE ref and prints JSON of everything the live tick would decide:
//   (a) the tick's batch rules on the 300-commit window (batch states, pins, the cutoff, decideAlerts' opens/resolves),
//   (b) the plan-line rule (runPlanLineRule), (c) the weekly census (runCensus counts + lists).
// The compare step (p9_compare.mjs) diffs two such outputs: the OLD tree (the pre-change base) and the NEW tree (the
// reviewed commit), both graded at the SAME ref, so the only variable is the code.
// Usage:  GOV_REF=<40-char sha> GOV_SHADOW=0 GOV_CUTOFF=<the unit's value> node p9_dryrun.mjs <code-root> <prevRef> > out.json
// <code-root> is a checkout (a no-checkout worktree is enough) holding scripts/governance-checker at the tree to test.
// Read-only: no alert sink is called, no state file is written, nothing is pushed.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';

const [codeRoot, prevRef] = process.argv.slice(2);
const REF = process.env.GOV_REF;
if (!codeRoot || !prevRef || !/^[0-9a-f]{40}$/.test(REF || '')) {
  console.error('usage: GOV_REF=<40-char sha> node p9_dryrun.mjs <code-root> <prevRef>'); process.exit(2);
}
const mod = (f) => import(pathToFileURL(join(codeRoot, 'scripts/governance-checker', f)).href);
const cfg = await mod('config.mjs');
const chk = await mod('checker.mjs');
const pol = await mod('poller.mjs');
const cen = await mod('census.mjs');
const git = (args) => execFileSync('git', args, { cwd: codeRoot, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

// (a) the tick, step for step as poller.mjs tick() orders it, minus every write.
const out = git(['log', REF, '-n300', '--pretty=COMMIT|%H|%cI|%s', '--name-only']);
const commits = []; let cur = null;
for (const raw of out.split('\n')) {
  const line = raw.replace(/\r$/, '');
  if (line.startsWith('COMMIT|')) { if (cur) commits.push(cur); const [, hash, date, subject] = line.split('|'); cur = { hash, date, subject, files: [] }; }
  else if (line.trim() && cur) cur.files.push(line.trim());
}
if (cur) commits.push(cur);
const aliasAware = typeof chk.loadAliasesAt === 'function';
const aliases = aliasAware ? chk.loadAliasesAt(REF) : null;
const { batches, untaggedCode } = aliasAware ? pol.computeBatchStates(commits, aliases) : pol.computeBatchStates(commits);
for (const b of batches) { b.completionAddTime = chk.completionReportCommitTime(b.batchId); b.scopeAddTime = chk.scopeCommitTime(b.batchId); }
const preAnchor = new Map(batches.map((b) => [b.batchId, b.lastCode]));
pol.anchorClosedBatches(batches);
const enforceable = pol.applyCutoff(batches, cfg.ENFORCEMENT_CUTOFF_MS);
for (const b of enforceable) { const d = chk.readDeclaredClass(b.batchId); b.declaredClass = d.class; b.classDeclared = d.declared; }
const rawExc = chk.showFileAt(REF, '1-system-manual/GOVERNANCE_EXCEPTIONS.md');
if (!rawExc) throw new Error('GOVERNANCE_EXCEPTIONS.md unreadable at the ref — refusing (the tick would refuse too)');
const exceptions = cfg.EXCEPTIONS_V2_ENABLED ? pol.parseExceptions(rawExc) : pol.parseExceptionsLegacy(rawExc);
for (const b of enforceable) { const o = exceptions.classOverride.get(b.batchId); if (o) { b.declaredClass = o; b.classDeclared = true; } }
const confirmedOverride = (bid) => exceptions.classOverride.has(bid);
const nowMs = Number(process.env.P9_NOW_MS || Date.now());
const dec = pol.decideAlerts(enforceable, exceptions, nowMs, { confirmedOverride });

// (a, continued) the orphan sweep over the LIVE open keys (P9_LIVE = a file of them, one per line), as tick() calls it.
const liveKeys = process.env.P9_LIVE ? readFileSync(process.env.P9_LIVE, 'utf8').split(/\r?\n/).filter((l) => /^gov-/.test(l)) : [];
const enforceableIds = new Set(enforceable.map((b) => b.batchId));
const classFor = (bid) => exceptions.classOverride.get(bid) || chk.readDeclaredClass(bid).class;
const isClassDeclared = (bid) => exceptions.classOverride.has(bid) || chk.readDeclaredClass(bid).declared;
const verifyDoc = (bid, doc) => {
  if (chk.docPresent(bid, doc) || exceptions.naConfirmed.has(`${bid}:${doc}`)) return true;
  const required = chk.checkBatchDocset(bid, classFor(bid), { requiredOnly: true }).required;
  return !(doc in required);
};
const sweep = pol.decideOrphanSweep(liveKeys, enforceableIds, verifyDoc, isClassDeclared, pol.makeVerifyLedgerRow(exceptions.naConfirmed), () => false);

// (b) the plan-line rule, at the same ref.
let plan = null;
if (cfg.PLAN_LINE.enabled) {
  const p = pol.runPlanLineRule({ naConfirmed: exceptions.naConfirmed, malformedOpen: false, malformedSig: null },
    { showFileAt: chk.showFileAt, lsTreeNamesAt: chk.lsTreeNamesAt }, REF);
  plan = { toOpen: p.toOpen.map((a) => a.dedupeKey).sort(), toResolveKeys: [...p.toResolveKeys].sort(), liveness: p.liveness };
}

// (c) the weekly census, at the same ref, same window start for both trees.
let census = null;
try {
  // B-PLAN-WINDOW-EXPIRY made the run time a required input (runCensus refuses without it). The ref's own commit time is
  // used for BOTH trees, so the comparison stays deterministic; a tree older than that change ignores the extra field.
  // Its own name, and recorded in the output, so the artifact carries the clock that decided list (w) (Langston gate B).
  const censusNowMs = Date.parse(git(['show', '-s', '--format=%cI', REF]).trim());
  const r = cen.runCensus({ ref: REF, prevRef, readers: cen.gitReaders, nowMs: censusNowMs });
  census = { nowMs: censusNowMs, counts: cen.censusCounts(r), lists: cen.censusLists(r) };
} catch (e) { census = { error: String(e.message || e) }; }

// Set 3 over whole history: every canonical id in the alias file AT THE REF (read here, independent of the tree),
// graded by this tree's own lookups. The OLD tree looks up the canonical name only; the NEW tree finds either name.
const aliasRows = JSON.parse(git(['show', `${REF}:scripts/governance-checker/batch-id-aliases.json`])).aliases;
const aliasVerdicts = {};
const isoT = (ms) => (ms == null ? null : new Date(ms).toISOString());
for (const { canonical } of aliasRows) {
  const c = chk.completionReportCommitTime(canonical), s = chk.scopeCommitTime(canonical);
  const reopened = c != null && s != null && s > c;
  aliasVerdicts[canonical] = { completionAddTime: isoT(c), scopeAddTime: isoT(s), hasCompletionReport: c != null, pinned: c != null && !reopened, reopened };
}
const iso = (ms) => (ms == null ? null : new Date(ms).toISOString());
console.log(JSON.stringify({
  codeRoot, ref: REF, prevRef, aliasAware, cutoff: iso(cfg.ENFORCEMENT_CUTOFF_MS), nowMs, commits: commits.length, untaggedCode,
  batches: batches.map((b) => ({
    id: b.batchId, lastCodeRaw: iso(preAnchor.get(b.batchId)), lastCode: iso(b.lastCode),
    completionAddTime: iso(b.completionAddTime), scopeAddTime: iso(b.scopeAddTime),
    reopened: b.completionAddTime != null && b.scopeAddTime != null && b.scopeAddTime > b.completionAddTime,
    pinned: b.completionAddTime != null && !(b.scopeAddTime != null && b.scopeAddTime > b.completionAddTime),
    enforceable: enforceable.includes(b),
  })).sort((x, y) => x.id.localeCompare(y.id)),
  tick: { toOpen: dec.toOpen.map((a) => ({ key: a.dedupeKey, severity: a.severity, title: a.title })).sort((x, y) => x.key.localeCompare(y.key)),
    toResolveKeys: [...dec.toResolveKeys].sort(), sweepResolve: [...sweep.resolve].sort(), sweepKeep: [...sweep.keep].sort(), liveKeys: liveKeys.length },
  plan, census, aliasRows, aliasVerdicts,
}, null, 1));
