// B-BATCH-ID-ALIAS-GRAMMAR OBJ-3 — the historical re-attribution, ENUMERATED (not estimated).
// OFFLINE, READ-ONLY: no alert IO, no fetch, no writes.
//
// usage (repo root):  node "Claude Comms and Packages/Batch Completion/B_BATCH_ID_ALIAS_GRAMMAR_EVIDENCE/obj3_enumerate.mjs" --cutoff <ISO> [--ref <ref>]
//
// What it reads, all AT THE REF:
//   * every commit subject reachable from the ref (whole history), committer time, changed files;
//   * the checker's own grammar (config.mjs extractLeadingBatchId, batchIdToFileRegex) and commit classifier
//     (checker.mjs classifyCommit), imported from the working tree ONLY after asserting that
//     scripts/governance-checker is byte-identical to the ref (ref-equality arm, scope OBJ-5);
//   * the box's grandfathering cutoff, passed as --cutoff (it lives in a staging drop-in, not the repo);
//   * the document listings of Scope Files and Batch Completion at the ref (git ls-tree), handed to findGlobDoc;
//   * the alias table EQUIV in scripts/inventory/unify.py at the ref.
//
// For every subject whose leading token the checker CANNOT parse, the token is classified into the four
// classes of scope section 1. For each id it reports: commits (whole history / before / after the cutoff /
// inside the tick's 300-commit window, poller.mjs gitFetchAndLog n=300), which of scope / pre-audit /
// completion report exist BY ID and BY ALIAS (Langston Step-2 carry C-1: the two lookups differ for F-G),
// and what the live tick would do with it if it were parseable today, replicating its enrolment:
// window commits -> computeBatchStates-style lastCode over CODE commits -> completion-report first-add anchor
// (anchorClosedBatches) -> applyCutoff. It does NOT replicate: exceptions, class reads, plan-line and census
// legs, the dedupe cache or the orphan sweep. Those are OBJ-5's dry run.
//
// It also lists every OTHER leading token the checker cannot parse (since the cutoff), so the scope's
// "not batch ids" exclusion is a list, not a judgement.
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ref = arg('--ref', 'origin/migration/aws-supabase');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });
const sha = git('rev-parse', ref).trim();

try { git('diff', '--quiet', sha, '--', 'scripts/governance-checker'); }
catch { console.error(`REFUSED: the working tree's scripts/governance-checker differs from ${sha}; check out the ref first`); process.exit(3); }

const C = await import(pathToFileURL(join(ROOT, 'scripts/governance-checker/config.mjs')).href);
const K = await import(pathToFileURL(join(ROOT, 'scripts/governance-checker/checker.mjs')).href);

// The box's cutoff is NOT in the repo: it is set by the staging drop-in
// /etc/systemd/system/governance-checker.service.d/go-live.conf (Environment=GOV_CUTOFF=...), and the
// config.mjs default (2026-06-23) differs from it. So it is a REQUIRED argument; there is no fallback.
const cutoffIso = arg('--cutoff', null);
if (!cutoffIso) { console.error('REFUSED: --cutoff <ISO> is required (read it from go-live.conf on staging: systemctl cat governance-checker.service)'); process.exit(3); }
const cutoffMs = Date.parse(cutoffIso);
if (!Number.isFinite(cutoffMs)) { console.error(`REFUSED: unparseable cutoff ${cutoffIso}`); process.exit(3); }

const unify = git('show', `${sha}:scripts/inventory/unify.py`);
const eqBlock = /EQUIV\s*=\s*\{([\s\S]*?)\}/.exec(unify);
if (!eqBlock) { console.error('REFUSED: no EQUIV dict in unify.py at the ref'); process.exit(3); }
const EQUIV = Object.fromEntries([...eqBlock[1].matchAll(/"([^"]+)"\s*:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));
if (Object.keys(EQUIV).length === 0) { console.error('REFUSED: EQUIV parsed empty'); process.exit(3); }

const listing = (dir) => git('ls-tree', '--name-only', `${sha}:${dir}`).split('\n').map((s) => s.trim()).filter(Boolean);
const NAMES = { scope: listing(C.DOCS.scope.dir), completion_report: listing(C.DOCS.completion_report.dir) };
NAMES.pre_audit = NAMES.scope;
const docsFor = (id) => Object.fromEntries(['scope', 'pre_audit', 'completion_report'].map((k) =>
  [k, K.findGlobDoc(id, k, NAMES[k]).map((p) => p.replace(/\\/g, '/').split('/').pop())]));
const firstAdd = new Map();
const firstAddMs = (dir, name) => {
  const p = `${dir}/${name}`;
  if (!firstAdd.has(p)) {
    const out = git('log', sha, '--diff-filter=A', '--format=%cI', '--', p).trim().split('\n').filter(Boolean);
    firstAdd.set(p, out.length ? Date.parse(out[out.length - 1]) : null);
  }
  return firstAdd.get(p);
};

// whole history, newest first (git log order), as the tick reads it
const raw = git('log', sha, '--pretty=COMMIT|%H|%cI|%s', '--name-only');
const commits = []; let cur = null;
for (const line0 of raw.split('\n')) {
  const line = line0.replace(/\r$/, '');
  if (line.startsWith('COMMIT|')) { if (cur) commits.push(cur); const [, hash, date, ...s] = line.split('|'); cur = { hash, date, subject: s.join('|'), files: [] }; }
  else if (line.trim() && cur) cur.files.push(line.trim());
}
if (cur) commits.push(cur);
const WINDOW = 300;

const CLASSES = [
  ['F-G', /^F-G(?:-\d+[a-z]?)?$/],
  ['R-<NAME>', /^R-[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/],
  ['reorg-B<n>', /^reorg-B\d+(?:\.\d+)*[a-z]?$/],
  ['P<n>-B-<NAME>', /^P\d{1,3}-B-[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/],
];
// r2 (Langston Step-2 C-2): the token is read AT INDEX 0, as the grader reads it
// (config.mjs:77-83, m.index === 0 after trimming whitespace). A subject that leads with '[' is
// not classed here: the grader returns null for it whatever id it carries (config.mjs:74-76
// NOTE), so bracketed subjects are reported in their own section below, with the ids inside.
const leadToken = (s) => { const m = /^([A-Za-z][A-Za-z0-9._-]*)/.exec(s.replace(/^\s+/, '')); return m ? m[1].replace(/[._-]+$/, '') : null; };
const bracketToken = (s) => { const m = /^\s*\[([A-Za-z][A-Za-z0-9._-]*)/.exec(s); return m ? m[1].replace(/[._-]+$/, '') : null; };

const ids = new Map(); const other = new Map(); const bracketed = new Map();
commits.forEach((c, i) => {
  if (C.extractLeadingBatchId(c.subject)) return;
  const t = Date.parse(c.date);
  const bt = bracketToken(c.subject);
  if (bt) { if (t >= cutoffMs) { const b = bracketed.get(bt) || { n: 0 }; b.n++; bracketed.set(bt, b); } return; }
  const tok = leadToken(c.subject);
  if (!tok) return;
  const cls = CLASSES.find(([, re]) => re.test(tok));
  if (!cls) { if (t >= cutoffMs) other.set(tok, (other.get(tok) || 0) + 1); return; }
  if (!ids.has(tok)) ids.set(tok, { id: tok, cls: cls[0], all: 0, pre: 0, post: 0, inWindow: 0, first: t, last: t, windowLastCode: null, sample: c.hash.slice(0, 9) });
  const r = ids.get(tok);
  r.all++; if (t >= cutoffMs) r.post++; else r.pre++;
  r.first = Math.min(r.first, t); r.last = Math.max(r.last, t);
  if (i < WINDOW) {
    r.inWindow++;
    const { code } = K.classifyCommit(c.files);
    if (code) r.windowLastCode = Math.max(r.windowLastCode ?? 0, t);
  }
});

const iso = (ms) => (ms == null ? '-' : new Date(ms).toISOString().replace('.000Z', 'Z'));
const aliasNames = (id) => {
  const a = Object.entries(EQUIV).filter(([, v]) => v === id).map(([k]) => k);
  if (/^reorg-B/.test(id)) a.push('P19-REORG-' + id.slice(6));   // Q2 owner-proposed canonical, HELD
  return a;
};
const rows = [...ids.values()].sort((a, b) => CLASSES.findIndex(([n]) => n === a.cls) - CLASSES.findIndex(([n]) => n === b.cls) || b.all - a.all);
console.log(`OBJ-3 ENUMERATION at ${ref} @ ${sha}`);
console.log(`whole history: ${commits.length} commits · cutoff ${cutoffIso} (--cutoff, from staging go-live.conf) · tick window ${WINDOW} commits, oldest in window ${commits[Math.min(WINDOW, commits.length) - 1]?.date}`);
console.log(`alias table EQUIV (unify.py): ${JSON.stringify(EQUIV)}\n`);
console.log('| class | id | commits all / pre-cutoff / post-cutoff / in window | first..last | docs BY ID (scope · pre-audit · completion) | docs BY ALIAS | tick today if parseable |');
console.log('|---|---|---|---|---|---|---|');
const totals = new Map();
for (const r of rows) {
  const byId = docsFor(r.id);
  const al = aliasNames(r.id).map((n) => [n, docsFor(n)]).filter(([, d]) => Object.values(d).some((v) => v.length));
  const fmt = (d) => ['scope', 'pre_audit', 'completion_report'].map((k) => d[k].length ? d[k].join(', ') : '-').join(' · ');
  let tick;
  if (r.inWindow === 0) tick = 'not in window: not enrolled';
  else {
    const reports = byId.completion_report;
    const cAdd = reports.length ? Math.min(...reports.map((n) => firstAddMs(C.DOCS.completion_report.dir, n)).filter((x) => x != null)) : null;
    const lastCode = cAdd != null ? cAdd : r.windowLastCode;   // anchorClosedBatches pin (reopen not modelled: noted)
    if (lastCode == null) tick = 'in window, no code commit: not enrolled (applyCutoff, lastCode null)';
    else if (lastCode < cutoffMs) tick = 'grandfathered (lastCode before cutoff)';
    else tick = cAdd != null ? 'ENROLLED, report by id: deadline/open-state + doc-set + ledger-row' : 'ENROLLED, no report by id: deadline/open-state only';
    if (cAdd == null && al.some(([, d]) => d.completion_report.length)) tick += ' ⚠ report exists only under an alias (C-1 lookup defect)';
  }
  const t = totals.get(r.cls) || { ids: 0, all: 0, post: 0, win: 0 };
  t.ids++; t.all += r.all; t.post += r.post; t.win += r.inWindow > 0 ? 1 : 0; totals.set(r.cls, t);
  console.log(`| ${r.cls} | \`${r.id}\` | ${r.all} / ${r.pre} / ${r.post} / ${r.inWindow} | ${iso(r.first).slice(0, 10)}..${iso(r.last).slice(0, 10)} | ${fmt(byId)} | ${al.map(([n, d]) => `${n}: ${fmt(d)}`).join('; ') || '-'} | ${tick} |`);
}
let gi = 0, ga = 0, gp = 0, gw = 0;
console.log('\nTOTALS by class (ids · commits whole history · commits after cutoff · ids with a commit in the window):');
for (const [n] of CLASSES) { const t = totals.get(n) || { ids: 0, all: 0, post: 0, win: 0 }; gi += t.ids; ga += t.all; gp += t.post; gw += t.win; console.log(`  ${n.padEnd(14)} ${t.ids} · ${t.all} · ${t.post} · ${t.win}`); }
console.log(`  ${'ALL'.padEnd(14)} ${gi} · ${ga} · ${gp} · ${gw}`);
const bk = [...bracketed.entries()].sort((a, b) => b[1].n - a[1].n);
const bkClass = (tok) => { const c = CLASSES.find(([, re]) => re.test(tok)); return c ? c[0] : (C.extractLeadingBatchId(tok) === tok ? 'parseable form' : 'not an id form'); };
console.log(`\nBRACKETED subjects after the cutoff (leading '['; the grader returns null for all of them): ${bk.length} distinct tokens, ${bk.reduce((s, [, b]) => s + b.n, 0)} subjects:`);
console.log(bk.map(([k, b]) => `${k} ${b.n} [${bkClass(k)}]`).join(' · ') || '(none)');

const o = [...other.entries()].sort((a, b) => b[1] - a[1]);
console.log(`\nOTHER unparsed leading tokens after the cutoff (${o.length} distinct, ${o.reduce((s, [, n]) => s + n, 0)} subjects), every one:`);
console.log(o.map(([k, n]) => `${k} ${n}`).join(' · '));

// r2 (Langston Step-2 C-3): the candidate test, applied to EVERY OTHER token.
//  THE TEST  CLAUDE.md section 3.0 gives every batch form a dash or a digit (Phase NN,
//            P<phase>-B<n>, B-<NAME>, B-NEW-NN, sub-batch suffixes). A token with neither cannot
//            be a batch id; every token with one is a CANDIDATE and gets a disposition.
//  Each candidate is printed with (a) a rule class, where one of the fixed rules below matches,
//  and (b) SHORTENS: every batch id named in BATCH_CATALOG / MASTER_PLAN / SPRINT_TO_LIVE_PLAN /
//  PHASE_19_PLAN at the ref, or derived from a Scope Files / Batch Completion name, that holds the
//  token as a whole run of its dash segments (case-insensitive). A shortens hit is a lead that the
//  token is an informal short form of a real batch, and is dispositioned by hand.
//  The no-dash-no-digit tokens get the same SHORTENS check, printed, so the exclusion is visible.
const RULES = [
  ['crew name', /^(CC-(A|B|C|INFRA)|PM-HEARTBEAT)$/i],
  ['decision id (KD)', /^KD-\d+(\.\.\d+)?$/],
  ['workflow label', /^(Step-\d+|OBJ-\d+[a-z]?|r\d+|R2prime|S\d+|F\d+|Q\d+|BLOCKER-\d+|workflow-\d+|Pre-audit|Pre-register(ation)?)$/i],
  ['phase reference', /^(P\d+|Phase-\d+|Pre-Phase-\d+)$/],
  ['plan-item label', /^(P-\d+|C-P\d+)$/],
  ['document name', /^[A-Z0-9]+(_[A-Z0-9]+)+$/],
];
const REG = ['1-system-manual/BATCH_CATALOG.md', '1-system-manual/MASTER_PLAN.md', '1-system-manual/SPRINT_TO_LIVE_PLAN.md', '1-system-manual/PHASE_19_PLAN.md']
  .map((f) => git('show', `${sha}:${f}`)).join('\n');
const MP = git('show', `${sha}:1-system-manual/MISTAKE_PATTERNS.md`).toLowerCase();
const knownIds = new Set();
for (const m of REG.matchAll(/(?<![A-Za-z0-9-])(P\d+-B\d+(?:\.\d+)*[a-z]?|B-[A-Z0-9][A-Z0-9.]*(?:-[A-Z0-9.]+)*)/g)) knownIds.add(m[1].replace(/[.]+$/, '').toUpperCase());
for (const d of [...NAMES.scope, ...NAMES.pre_audit, ...NAMES.completion_report]) {
  const m = /^(P\d+_B\d+(?:_\d+)*[a-z]?|B_[A-Z0-9_]+?)_(SCOPE|PRE_AUDIT|COMPLETION_REPORT|PROGRESS_REPORT)/i.exec(d);
  if (m) knownIds.add(m[1].replace(/^(P\d+)_B/i, '$1-B').replace(/^(P\d+-B\d+)((?:_\d+)*)/i, (x, a, b) => a + b.replace(/_/g, '.')).replace(/^B_/i, 'B-').replace(/_/g, '-').toUpperCase());
}
const shortens = (tok) => {
  const t = tok.toUpperCase().split('-');
  const out = [];
  for (const id of knownIds) {
    if (id === tok.toUpperCase()) continue;
    const seg = id.split('-');
    for (let k = 0; k + t.length <= seg.length; k++) if (t.every((x, j) => seg[k + j] === x)) { out.push(id); break; }
  }
  return out.sort();
};
const cand = [], s0 = [], s0short = [];
for (const [tok, n] of o) {
  if (!/[-\d]/.test(tok)) { s0.push([tok, n]); const sh = shortens(tok); if (sh.length) s0short.push(`${tok} ${n} -> ${sh.length} ids (${sh.slice(0, 3).join(', ')}${sh.length > 3 ? ' ...' : ''})`); continue; }
  let cls = (RULES.find(([, re]) => re.test(tok)) || [null])[0];
  if (!cls && MP.includes('`' + tok.toLowerCase() + '`')) cls = 'MISTAKE_PATTERNS slug';
  const sh = shortens(tok);
  cand.push(`${tok} ${n} | ${cls || '-'} | ${sh.length ? 'SHORTENS ' + sh.join(', ') : '-'}`);
}
console.log(`\nCANDIDATE TEST over the ${o.length} OTHER tokens (test: the token holds a dash or a digit, CLAUDE.md 3.0):`);
console.log(`  pass: ${cand.length} tokens, ${cand.reduce((a, x) => a + Number(x.split(' ')[1]), 0)} subjects; every one, as token count | rule class | shortens:`);
console.log(cand.map((x) => '    ' + x).join('\n'));
console.log(`  fail (no dash, no digit): ${s0.length} tokens, ${s0.reduce((a, [, n]) => a + n, 0)} subjects. Of these, ${s0short.length} are a whole dash segment of a known batch id (shown; not an id form, so not dispositioned as candidates):`);
console.log(s0short.map((x) => '    ' + x).join('\n'));
console.log(`  known batch ids the SHORTENS check searched: ${knownIds.size}`);
