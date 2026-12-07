#!/usr/bin/env node
// PM history: the running change log and the search over every PM record (KD-227).
//
// One file holds the running log: 1-system-manual/pm/CHANGE_LOG.md, append-only, one line per
// event. The superseded text of a board, plan or register lives in 1-system-manual/pm/archive/
// (written by snapshot.mjs), and every earlier version of a plan file is in git.
//
// Usage
//   node scripts/pm/history.mjs <word> [<word> ...]       search (every word must match, any case)
//        [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--kind <kind>] [--no-git] [--limit N]
//        [--records]                                     also every scope, pre-audit and completion report
//        [--batch <id>]                                  only lines naming that batch, plus its own files
//                                                        (implies --records; B-PM-DISCIPLINE, 2026-12-07)
//   node scripts/pm/history.mjs --add --kind <kind> --what "<what changed>" --source "<KD-n | message id | sha>"
//        [--link <archive or file path>]                  append one line to the change log
//   node scripts/pm/history.mjs --at YYYY-MM-DD[THH:MMZ] --file <repo path>
//                                                        print that file as it stood then (from git)
//   node scripts/pm/history.mjs --self-test
//
// Search reads: CHANGE_LOG.md, DECISIONS.md, INTENT_REGISTER.md, SYNC_LEDGER.md,
// STALL_AND_DRIFT_LOG.md, OPEN_BATCH_REGISTER.md, PM_TASK_LIST.md, PM_BOARD.md, PM's notebook
// (.claude/memory/MEMORY_PM.md), MASTER_PLAN.md, RUNNING_ISSUES.md, BATCH_CATALOG.md, every file
// under pm/archive/, and (unless --no-git) the commit subjects of the plan files. SESSION_LOG.md is
// searched only with --session-log, because it is about 1 MB of hourly rows. --records adds the
// batch records in Claude Comms and Packages/ (Scope Files/ and Batch Completion/, about 32 MB).
//
// Growth: the change log gains about 200 KB a year; whole-file search stays well under a second.
// When CHANGE_LOG.md passes about 1 MB, PM moves its rows to pm/archive/changelog/<YYYY>.md (searched
// automatically, being under archive/) and starts a fresh file with the same header. Search is word
// matching: it finds records, it does not judge them, so narrow with --since, --kind and --batch.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(here, '..', '..');
const PM = '1-system-manual/pm';
export const CHANGE_LOG = `${PM}/CHANGE_LOG.md`;
export const KINDS = ['decision', 'plan', 'batch-open', 'batch-close', 'board', 'register', 'workflow', 'snapshot', 'note'];
const PLAN_FILES = [
  '1-system-manual/MASTER_PLAN.md',
  '1-system-manual/SPRINT_TO_LIVE_PLAN.md',
  '1-system-manual/PHASE_19_PLAN.md',
  '1-system-manual/POST_AUDIT_ROADMAP.md',
  `${PM}/OPEN_BATCH_REGISTER.md`,
  `${PM}/PM_BOARD.md`,
];
const SEARCH_FILES = [
  CHANGE_LOG,
  `${PM}/DECISIONS.md`,
  `${PM}/INTENT_REGISTER.md`,
  `${PM}/SYNC_LEDGER.md`,
  `${PM}/STALL_AND_DRIFT_LOG.md`,
  `${PM}/OPEN_BATCH_REGISTER.md`,
  `${PM}/PM_TASK_LIST.md`,
  `${PM}/PM_BOARD.md`,
  '.claude/memory/MEMORY_PM.md',
  '1-system-manual/MASTER_PLAN.md',
  '1-system-manual/RUNNING_ISSUES.md',
  '1-system-manual/BATCH_CATALOG.md',
];
const RECORD_DIRS = ['Claude Comms and Packages/Scope Files', 'Claude Comms and Packages/Batch Completion'];

// A batch id in a file name uses _ where the id uses - (B-PM-DISCIPLINE -> B_PM_DISCIPLINE_SCOPE.md).
const norm = (s) => String(s).toLowerCase().replace(/_/g, '-');

function listRecords(root) {
  const out = [];
  for (const d of RECORD_DIRS) {
    const base = join(root, d);
    if (!existsSync(base)) continue;
    for (const name of readdirSync(base)) if (name.endsWith('.md') && statSync(join(base, name)).isFile()) out.push(`${d}/${name}`);
  }
  return out.sort();
}

function cell(text) {
  return String(text).replace(/\r?\n/g, ' ').replace(/\|/g, '/').trim();
}

export function utcNow() {
  return new Date().toISOString().slice(0, 16) + 'Z';
}

// Append one line to the change log. Returns the line written. Refuses an unknown kind or empty fields.
export function addEntry({ root = REPO, kind, what, source, link = '-', when = utcNow() }) {
  if (!KINDS.includes(kind)) throw new Error(`unknown kind "${kind}" (use one of: ${KINDS.join(', ')})`);
  if (!what || !source) throw new Error('--what and --source are both required');
  const path = join(root, CHANGE_LOG);
  if (!existsSync(path)) throw new Error(`${CHANGE_LOG} not found`);
  const text = readFileSync(path, 'utf8');
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const line = `| ${cell(when)} | ${kind} | ${cell(what)} | ${cell(source)} | ${cell(link)} |`;
  appendFileSync(path, (text.endsWith(nl) || text.length === 0 ? '' : nl) + line + nl, 'utf8');
  const after = readFileSync(path, 'utf8');
  if (!after.includes(line)) throw new Error('change log line not found after append');
  return line;
}

function listArchive(root) {
  const base = join(root, PM, 'archive');
  const out = [];
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.md')) out.push(relative(root, p).replace(/\\/g, '/'));
    }
  };
  walk(base);
  return out.sort();
}

function dateOf(line, fallback) {
  const m = line.match(/\b(20\d\d-\d\d-\d\d)/);
  return m ? m[1] : fallback;
}

export function search({ root = REPO, words, since, until, kind, git = true, sessionLog = false, records = false, batch, limit = 200 }) {
  const needles = words.map((w) => w.toLowerCase());
  const files = [...SEARCH_FILES, ...listArchive(root)];
  if (sessionLog) files.push(`${PM}/SESSION_LOG.md`);
  if (records || batch) files.push(...listRecords(root));
  const b = batch ? norm(batch) : '';
  const hits = [];
  for (const f of files) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    let heading = '';
    const ownFile = b && norm(f.split('/').pop()).includes(b);
    readFileSync(p, 'utf8').split(/\r?\n/).forEach((line, i) => {
      if (line.startsWith('## ')) heading = line;
      const low = line.toLowerCase();
      if (!needles.every((n) => low.includes(n))) return;
      if (b && !ownFile && !norm(line).includes(b)) return;
      if (kind && f === CHANGE_LOG && !line.includes(`| ${kind} |`)) return;
      if (kind && f !== CHANGE_LOG) return;
      hits.push({ date: dateOf(line, dateOf(heading, '')), where: `${f}:${i + 1}`, text: line.trim() });
    });
  }
  if (git && !kind && !batch) {
    let log = '';
    try {
      log = execFileSync('git', ['log', '--format=%ad|%h|%s', '--date=short', 'origin/migration/aws-supabase', '--', ...PLAN_FILES], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    } catch (e) {
      hits.push({ date: '', where: 'git', text: `GIT SEARCH FAILED: ${e.message.split('\n')[0]} (plan-file commits not searched)` });
    }
    for (const row of log.split('\n')) {
      if (!row) continue;
      if (!needles.every((n) => row.toLowerCase().includes(n))) continue;
      const [date, sha, ...rest] = row.split('|');
      hits.push({ date, where: `git ${sha}`, text: rest.join('|') });
    }
  }
  const kept = hits
    .filter((h) => (!since || !h.date || h.date >= since) && (!until || !h.date || h.date <= until))
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  return { total: kept.length, shown: kept.slice(-limit), files: files.length };
}

export function fileAt({ root = REPO, at, file }) {
  const before = at.length === 10 ? `${at}T23:59:59Z` : at;
  const sha = execFileSync('git', ['rev-list', '-1', `--before=${before}`, 'origin/migration/aws-supabase', '--', file], { cwd: root, encoding: 'utf8' }).trim();
  if (!sha) throw new Error(`no commit of ${file} at or before ${at}`);
  const text = execFileSync('git', ['show', `${sha}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { sha, text };
}

function parseArgs(argv) {
  const a = { words: [], git: true, limit: 200 };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === '--add') a.add = true;
    else if (x === '--self-test') a.selfTest = true;
    else if (x === '--no-git') a.git = false;
    else if (x === '--session-log') a.sessionLog = true;
    else if (x === '--records') a.records = true;
    else if (['--batch', '--kind', '--what', '--source', '--link', '--since', '--until', '--at', '--file', '--limit'].includes(x)) a[x.slice(2)] = argv[++i];
    else if (x.startsWith('--')) throw new Error(`unknown argument ${x}`);
    else a.words.push(x);
  }
  a.limit = Number(a.limit);
  return a;
}

function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), 'pm-history-'));
  try {
    const g = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' });
    g('init', '-q');
    const pmDir = join(dir, PM);
    mkdirSync(join(pmDir, 'archive', 'plan'), { recursive: true });
    writeFileSync(join(dir, CHANGE_LOG), '| UTC | kind | what changed | source | link |\n|---|---|---|---|---|\n');
    writeFileSync(join(pmDir, 'DECISIONS.md'), '| KD-1 | 2026-11-04 | Alpha widget ordering |\n');
    writeFileSync(join(pmDir, 'archive', 'plan', '2026-12.md'), '## 2026-12-06T10:00Z · KD-9 · abc\nold alpha plan text\n');
    g('add', '-A'); g('commit', '-q', '-m', 'seed');
    g('update-ref', 'refs/remotes/origin/migration/aws-supabase', 'HEAD');
    const line = addEntry({ root: dir, kind: 'plan', what: 'alpha moved after beta', source: 'KD-9', when: '2026-12-07T10:00Z' });
    let ok = line === '| 2026-12-07T10:00Z | plan | alpha moved after beta | KD-9 | - |';
    let refused = false;
    try { addEntry({ root: dir, kind: 'bogus', what: 'x', source: 'y' }); } catch { refused = true; }
    const r = search({ root: dir, words: ['ALPHA'], git: false });
    const where = r.shown.map((h) => h.where.split(':')[0]);
    ok = ok && refused && r.total === 3 && where.includes(CHANGE_LOG) && where.includes(`${PM}/DECISIONS.md`) && where.includes(`${PM}/archive/plan/2026-12.md`);
    const k = search({ root: dir, words: ['alpha'], kind: 'plan', git: false });
    ok = ok && k.total === 1;
    const at = fileAt({ root: dir, at: '2099-01-01', file: `${PM}/DECISIONS.md` });
    ok = ok && at.text.includes('Alpha widget');
    // batch records: not searched by default; --records finds them; --batch keeps only that batch
    mkdirSync(join(dir, RECORD_DIRS[0]), { recursive: true });
    writeFileSync(join(dir, RECORD_DIRS[0], 'B_ALPHA_ONE_SCOPE.md'), 'alpha scope line\n');
    writeFileSync(join(dir, RECORD_DIRS[0], 'B_BETA_SCOPE.md'), 'alpha beta line\nalpha see B-ALPHA-ONE\n');
    const d0 = search({ root: dir, words: ['alpha'], git: false }).total;
    const d1 = search({ root: dir, words: ['alpha'], git: false, records: true }).total;
    const d2 = search({ root: dir, words: ['alpha'], git: false, batch: 'B-ALPHA-ONE' });
    const okR = d0 === 3 && d1 === 6 && d2.total === 2 && d2.shown.every((h) => /B_ALPHA_ONE|B-ALPHA-ONE/.test(h.where + h.text));
    ok = ok && okR;
    console.log(ok ? 'SELF-TEST PASS|add, refuse unknown kind, search 3 sources, kind filter, file-at, records, batch filter' : `SELF-TEST FAIL|${JSON.stringify({ line, refused, r: r.total, k: k.total, d0, d1, d2: d2.total })}`);
    return ok ? 0 : 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.selfTest) return selfTest();
  if (a.add) {
    console.log(`ADDED|${addEntry({ kind: a.kind, what: a.what, source: a.source, link: a.link })}`);
    return 0;
  }
  if (a.at) {
    if (!a.file) throw new Error('--at needs --file');
    const { sha, text } = fileAt({ at: a.at, file: a.file });
    console.log(`FILE-AT|${a.file}|${a.at}|${sha}`);
    process.stdout.write(text);
    return 0;
  }
  if (a.words.length === 0) throw new Error('give search words, or --add, --at, --self-test');
  const r = search({ words: a.words, since: a.since, until: a.until, kind: a.kind, git: a.git, sessionLog: a.sessionLog, records: a.records, batch: a.batch, limit: a.limit });
  for (const h of r.shown) console.log(`${h.date || '----------'} | ${h.where} | ${h.text.slice(0, 400)}`);
  console.log(`COUNT|${r.total} matches|${r.shown.length} shown|${r.files} files searched${a.git && !a.kind && !a.batch ? ' + plan-file commits' : ''}${a.batch ? ` (batch ${a.batch})` : ''}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main();
  } catch (e) {
    console.log(`HISTORY FAILED|${e.message}`);
    process.exitCode = 2;
  }
}
