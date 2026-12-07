#!/usr/bin/env node
// PM snapshot: file the outgoing text of a board, plan or register BEFORE it is rewritten (KD-224(1),
// KD-227; design in B_PM_DISCIPLINE_PRE_AUDIT.md §4.4, Langston PROCEED 53c5ee4cd).
//
// Usage
//   node scripts/pm/snapshot.mjs --kind board|plan|register --file <repo path> --cause <KD-n | message id | check>
//        [--section "<heading text>"]
//   node scripts/pm/snapshot.mjs --self-test
//
// Steps: read the committed text at HEAD (git show) and its sha; cut the named section if asked;
// append it to 1-system-manual/pm/archive/<kind>/<YYYY-MM>.md under "## <UTC> · <cause> · <sha> · <file>";
// read the archive back and assert the entry is present exactly once; add one line to CHANGE_LOG.md.
// Prints SNAPSHOT OK|<archive>|<sha> (exit 0) or SNAPSHOT FAILED|<reason>|rewrite refused (exit 2).
// A caller that sees anything other than SNAPSHOT OK must not rewrite the file.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO, CHANGE_LOG, addEntry, utcNow } from './history.mjs';

const KINDS = ['board', 'plan', 'register'];

function count(hay, needle) {
  let n = 0;
  let i = 0;
  while ((i = hay.indexOf(needle, i)) !== -1) { n += 1; i += needle.length; }
  return n;
}

// Cut one markdown section: from the heading line that contains `section` to the next heading of the same or higher level.
export function cutSection(text, section) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => /^#{1,6} /.test(l) && l.includes(section));
  if (start === -1) throw new Error(`section "${section}" not found`);
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    const m = lines[i].match(/^(#{1,6}) /);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n').replace(/\s+$/, '') + '\n';
}

export function snapshot({ root = REPO, kind, file, cause, section, when = utcNow(), log = true }) {
  if (!KINDS.includes(kind)) throw new Error(`--kind must be one of ${KINDS.join('|')}`);
  if (!file || !cause) throw new Error('--file and --cause are required');
  const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const sha = git(['rev-parse', '--short=9', 'HEAD']).trim();
  const full = git(['show', `HEAD:${file}`]).replace(/\r\n/g, '\n');
  const body = section ? cutSection(full, section) : full.replace(/\s+$/, '') + '\n';
  const archive = `1-system-manual/pm/archive/${kind}/${when.slice(0, 7)}.md`;
  const path = join(root, archive);
  mkdirSync(dirname(path), { recursive: true });
  const header = `## ${when} · ${cause} · ${sha} · ${file}${section ? ` § ${section}` : ''}`;
  const entry = `${header}\n\n${body}\n`;
  const before = existsSync(path) ? readFileSync(path, 'utf8') : `# PM archive: ${kind}, ${when.slice(0, 7)}\n\nOutgoing text filed by scripts/pm/snapshot.mjs before each rewrite. Newest at the bottom.\n\n`;
  if (!existsSync(path)) writeFileSync(path, before, 'utf8');
  appendFileSync(path, (before.endsWith('\n') ? '' : '\n') + entry, 'utf8');
  const after = readFileSync(path, 'utf8');
  if (count(after, entry) !== 1) throw new Error(`entry not present exactly once in ${archive} after append`);
  if (log) addEntry({ root, kind: 'snapshot', what: `outgoing ${kind} filed: ${file}${section ? ` § ${section}` : ''}`, source: cause, link: `${archive} (${sha})`, when });
  return { archive, sha };
}

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === '--self-test') a.selfTest = true;
    else if (['--kind', '--file', '--cause', '--section'].includes(x)) a[x.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${x}`);
  }
  return a;
}

function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), 'pm-snapshot-'));
  const results = [];
  try {
    const g = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' });
    g('init', '-q');
    mkdirSync(join(dir, '1-system-manual/pm'), { recursive: true });
    writeFileSync(join(dir, CHANGE_LOG), '| UTC | kind | what changed | source | link |\n|---|---|---|---|---|\n');
    writeFileSync(join(dir, 'PLAN.md'), '# Plan\n\n## 2. Order\n- alpha\n- beta\n\n## 3. Open\n- gamma\n');
    g('add', '-A'); g('commit', '-q', '-m', 'seed');
    // (a) happy path, one section
    const a = snapshot({ root: dir, kind: 'plan', file: 'PLAN.md', cause: 'KD-1', section: '2. Order', when: '2026-12-07T11:00Z' });
    const arch = readFileSync(join(dir, a.archive), 'utf8');
    const okA = a.archive === '1-system-manual/pm/archive/plan/2026-12.md' && arch.includes('- alpha\n- beta') && !arch.includes('gamma')
      && readFileSync(join(dir, CHANGE_LOG), 'utf8').includes('| snapshot | outgoing plan filed: PLAN.md § 2. Order | KD-1 |');
    results.push(`a=${okA}`);
    // (c) a second run appends a second entry
    snapshot({ root: dir, kind: 'plan', file: 'PLAN.md', cause: 'KD-2', when: '2026-12-07T11:05Z' });
    const arch2 = readFileSync(join(dir, a.archive), 'utf8');
    const okC = count(arch2, '\n## 2026-12-07T') === 2 && arch2.includes('· KD-2 ·') && arch2.includes('gamma');
    results.push(`c=${okC}`);
    // (b) the archive path is a directory: EISDIR, refused, target file unchanged
    mkdirSync(join(dir, '1-system-manual/pm/archive/board/2026-12.md'), { recursive: true });
    writeFileSync(join(dir, 'BOARD.md'), 'board text\n');
    g('add', '-A'); g('commit', '-q', '-m', 'board');
    const target = readFileSync(join(dir, 'BOARD.md'), 'utf8');
    let okB = false;
    try { snapshot({ root: dir, kind: 'board', file: 'BOARD.md', cause: 'check', when: '2026-12-07T11:10Z' }); } catch (e) { okB = /EISDIR|directory/i.test(e.message); }
    okB = okB && readFileSync(join(dir, 'BOARD.md'), 'utf8') === target;
    results.push(`b=${okB}`);
    // (d) a missing section is refused
    let okD = false;
    try { snapshot({ root: dir, kind: 'plan', file: 'PLAN.md', cause: 'KD-3', section: 'no such', when: '2026-12-07T11:15Z' }); } catch (e) { okD = e.message.includes('not found'); }
    results.push(`d=${okD}`);
    const ok = okA && okB && okC && okD;
    console.log(`${ok ? 'SELF-TEST PASS' : 'SELF-TEST FAIL'}|${results.join(' ')}`);
    return ok ? 0 : 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const a = parseArgs(process.argv.slice(2));
    if (a.selfTest) process.exitCode = selfTest();
    else {
      const r = snapshot({ kind: a.kind, file: a.file, cause: a.cause, section: a.section });
      console.log(`SNAPSHOT OK|${r.archive}|${r.sha}`);
    }
  } catch (e) {
    console.log(`SNAPSHOT FAILED|${String(e.message).split('\n')[0]}|rewrite refused`);
    process.exitCode = 2;
  }
}
