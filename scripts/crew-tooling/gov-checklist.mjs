#!/usr/bin/env node
// B-WORKFLOW-TRIM OBJ-5 (KD-232): print the Step 10 governance checklist for one batch, generated from
// the governance checker's own table AT THE REF (never a copy), so a required document cannot be
// silently left off (it removes omission; mis-marking is still the checker's and the reviewer's to catch).
// usage: node scripts/crew-tooling/gov-checklist.mjs <batch-id> [--ref <ref>] [--class <class>]
// Reads at the ref: scripts/governance-checker/config.mjs (DOCS, CLASS_DOCSET, REQUIRED_IF,
// LEDGER_ROWS, CHANGE_CLASS_MARKER), the batch's scope file (its change-class line), and
// SPRINT_TO_LIVE_PLAN.md (is the batch a sprint row?). Langston's rows (1580703633945661483):
// MEMORY.md required in every class; a sprint-row batch gets the running plan REQUIRED and
// PHASE_19_PLAN as an N/A row. Exit 0 = printed; 2 = a read failed (never prints a partial list).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, chmodSync, writeFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const a = process.argv.slice(2);
const bid = a.find((x, i) => !x.startsWith('--') && !['--ref', '--class'].includes(a[i - 1]));
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const ref = opt('--ref') || 'origin/migration/aws-supabase';
if (!bid) { console.error('usage: gov-checklist.mjs <batch-id> [--ref <ref>] [--class <class>]'); process.exit(64); }
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
const die = (m) => { console.error(`GOV-CHECKLIST REFUSED: ${m}`); process.exit(2); };

let sha, cfgSrc;
try { sha = git('rev-parse', ref).trim(); cfgSrc = git('show', `${sha}:scripts/governance-checker/config.mjs`); }
catch (e) { die(`cannot read the checker table at ${ref}: ${e.message.split('\n')[0]}`); }
// The config blob AT THE REF is materialised to a private 0700 dir under the account's home (not shared /tmp, #979)
// and imported from there; the working copy is never read.
const base = join(homedir(), '.govck'); mkdirSync(base, { recursive: true, mode: 0o700 }); chmodSync(base, 0o700);
const dir = mkdtempSync(join(base, 'r-'));
writeFileSync(join(dir, 'config.mjs'), cfgSrc);
const C = await import(pathToFileURL(join(dir, 'config.mjs')).href);
rmSync(dir, { recursive: true, force: true });

// B-BATCH-ID-ALIAS-GRAMMAR P-7: the alias file is materialised AT THE SAME REF as the table above and parsed by that table's
// own parser, so a document filed under either name of the batch is found. A ref whose table has no alias file (it predates
// the batch) is graded by its own one-name rule, said so in the output; a ref whose table HAS one refuses if it cannot read it.
let fileRe, aliasNote;
if (C.ALIAS_FILE) {
  let aliases;
  try { aliases = C.parseAliasFile(git('show', `${sha}:${C.ALIAS_FILE}`)); }
  catch (e) { die(`cannot read the batch-id alias file ${C.ALIAS_FILE} at ${ref}: ${e.message.split('\n')[0]}`); }
  fileRe = C.batchNamesToFileRegex(bid, aliases);
  const names = C.batchNames(bid, aliases);
  aliasNote = names.length > 1 ? `names searched: ${names.join(', ')} (${C.ALIAS_FILE})` : `no alias for ${bid} in ${C.ALIAS_FILE}`;
} else {
  fileRe = C.batchIdToFileRegex(bid);
  aliasNote = `the table at ${ref} has no alias file, so only ${bid} was searched: a document filed under another name of this batch reads MISSING`;
}
let cls = opt('--class'), clsNote = cls ? 'given on the command line' : '';
let scopePath = null;
if (!cls) {
  let names;
  try { names = git('ls-tree', '-r', '--name-only', sha, '--', C.SCOPE_DIR).split('\n').filter(Boolean); }
  catch (e) { die(`cannot list ${C.SCOPE_DIR} at ${ref}: ${e.message.split('\n')[0]}`); }
  const scopes = names.filter((n) => C.DOCS.scope.match.test(n) && !C.DOCS.pre_audit.match.test(n) && fileRe.test(n.split('/').pop()));
  if (scopes.length) {
    scopePath = scopes.sort().pop();
    const m = git('show', `${sha}:${scopePath}`).match(C.CHANGE_CLASS_MARKER);
    if (m && C.VALID_CLASSES.includes(m[1].toLowerCase())) { cls = m[1].toLowerCase(); clsNote = `declared in ${scopePath}`; }
  }
  if (!cls) { cls = C.DEFAULT_CLASS; clsNote = `FLAG: no parseable change-class${scopePath ? ` in ${scopePath}` : ' (no scope file found)'}; strictest set used`; }
}
const set = C.CLASS_DOCSET[cls]; if (!set) die(`unknown class ${cls}`);

// Which table of the sprint plan holds the batch decides what grades it (Langston C-3): the per-close plan-line alert
// reads sections 4 and 5 only; a row in section 0/0a is covered by the weekly census, so nothing pages at close.
let sprint = false, table = '', planGrade = '';
try {
  let head = '';
  for (const line of git('show', `${sha}:1-system-manual/SPRINT_TO_LIVE_PLAN.md`).split('\n')) {
    if (/^## /.test(line)) head = line.replace(/^## /, '').trim();
    if (!sprint && fileRe.test(line)) { sprint = true; table = head; }
  }
} catch (e) { die(`cannot read SPRINT_TO_LIVE_PLAN.md at ${ref}: ${e.message.split('\n')[0]}`); }
if (sprint) planGrade = /^[45]\./.test(table) ? 'checker: plan-line alert at close' : 'weekly census only; no alert at close';

const rows = [];
const where = (k) => { const d = C.DOCS[k]; return d ? (d.path || `${d.dir}/ (file named for the batch)`) : k; };
const add = (k, status, why, grade) => { if (!rows.some((r) => r.k === k)) rows.push({ k, where: where(k), status, why, grade }); };
const both = set.required.filter((k) => set.conditional.includes(k));
if (both.length) console.error(`FLAG: ${both.join(', ')} listed as both required and conditional for ${cls} at ${ref}; shown as REQUIRED`);
for (const k of set.required) add(k, 'REQUIRED', `class ${cls}`, 'checker: doc-gap alert');
for (const [k, pred] of Object.entries(C.REQUIRED_IF || {})) if (pred(bid)) add(k, 'REQUIRED', 'predicate on the batch id', 'checker: doc-gap alert');
if (sprint) {
  rows.push({ k: 'sprint_plan', where: `1-system-manual/SPRINT_TO_LIVE_PLAN.md, table "${table}" (the batch row: status + report link)`, status: 'REQUIRED', why: 'batch is a sprint row', grade: planGrade });
  if (!rows.some((r) => r.k === 'phase_19_plan')) rows.push({ k: 'phase_19_plan', where: where('phase_19_plan'), status: 'N/A', why: `a CONDITIONAL doc for class ${cls}; N/A because the running plan carries a sprint-row batch`, grade: 'ungraded' });
}
for (const k of Object.keys(C.LEDGER_ROWS || {})) rows.push({ k, where: 'the owning session task list (CC_<X>_SESSION_TASK_LIST.md), cited in the completion report', status: 'REQUIRED', why: 'Tier-1 ledger row, every class', grade: 'checker: ledger-row alert' });
rows.push({ k: 'memory', where: 'MEMORY.md (shared) and the owner\'s MEMORY_<X>.md, both copies', status: 'REQUIRED', why: 'every class (Langston 1580703633945661483)', grade: 'ungraded: reviewer' });
rows.push({ k: 'master_plan', where: '1-system-manual/MASTER_PLAN.md (the batch\'s item: status)', status: 'REQUIRED', why: 'the one order of work (KD-218)', grade: 'ungraded: reviewer' });
for (const k of set.conditional) if (!(sprint && k === 'phase_19_plan')) add(k, 'CONDITIONAL', 'judge it: updated, or N/A with the reason', 'ungraded: reviewer');
rows.push({ k: 'governance_exceptions', where: '1-system-manual/GOVERNANCE_EXCEPTIONS.md (a declared-open row)', status: 'CONDITIONAL', why: 'only if the batch enters OBSERVATION on a progress report: the completion glob cannot match a *_PROGRESS_REPORT.md, so only the open row suspends the deadline', grade: 'ungraded: reviewer' });

console.log(`# Governance checklist — ${bid}`);
console.log(`ref ${ref} = ${sha} · checker table read at that ref · class ${cls} (${clsNote})${sprint ? ' · sprint row' : ''}`);
console.log(`${aliasNote}\n`);
console.log('| document | where | status | why | graded by | verdict (updated <sha> / N/A: reason) |');
console.log('|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.k} | ${r.where} | ${r.status} | ${r.why} | ${r.grade} | |`);
console.log('\nThis list removes OMISSION, not mis-marking: nothing stops an N/A typed into a REQUIRED row. Rows graded by the checker alert at the ref; ungraded rows rest on the reviewer.');
