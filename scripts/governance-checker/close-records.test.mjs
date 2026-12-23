import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { inspectCloseCandidate } from './close-candidate.mjs';
import { COMBINED_HEADER, governanceChecklistRows, TIER_LEDGER_PATH, tierLedgerRows } from './close-checklist-rows.mjs';
import { criterionLines, openIssuesHomedAt, recordChange, withoutSiblingFiles } from './close-records.mjs';
import * as config from './config.mjs';

const { DOCS, PLAN_LINE } = config;
const TIER_LEDGER = readFileSync(new URL(`../../${TIER_LEDGER_PATH}`, import.meta.url), 'utf8');
const tierLedger = tierLedgerRows(config, TIER_LEDGER);

// Build the -U0 hunk header for one run of added lines.
const change = (key, batch, lines, first, last = first) => recordChange({
  key, batch, diff: `@@ -1,0 +${first},${last - first + 1} @@\n`, text: lines.join('\n'),
});

test('a passage counts only in a record that belongs to the batch', () => {
  const history = ['# History', '### Dec 1 — B-YY (CC-A)', 'shipped', '### Dec 2 — B-XX (CC-B)', 'shipped', '### Dec 3 — P19-B8.5', 'P19-B8.5a shipped'];
  assert.equal(change('phase_history', 'B-XX', history, 5).own, 1);
  assert.equal(change('phase_history', 'B-XX', history, 3).own, 0);
  assert.equal(change('phase_history', 'B-XX', history, 2, 5).own, 1);
  assert.equal(change('phase_history', 'P19-B8.5a', history, 7).own, 1);
  assert.equal(change('phase_history', 'P19-B8', history, 6, 7).own, 0);

  // Another batch's record that merely mentions this one counts only where records are not kept per batch.
  const mention = ['### Dec 1 — B-YY', 'follows B-XX'];
  assert.equal(change('phase_history', 'B-XX', mention, 2).own, 0);
  assert.equal(change('system_manual', 'B-XX', mention, 2).own, 1);
  assert.equal(change('system_manual', 'B-XX', ['## Feeds', 'new limit'], 2).own, 0);

  // A longer id that starts with this one is another batch, in the heading and in the body.
  const sibling = ['### Dec 1 — B-XX-LATER', 'B-XX-LATER shipped', '### Dec 2', 'B-XX-LATER shipped'];
  assert.equal(change('phase_history', 'B-XX', sibling, 1, 4).own, 0);
  assert.equal(change('system_manual', 'B-XX', sibling, 1, 4).own, 0);
  assert.equal(change('phase_history', 'B-XX-LATER', sibling, 1, 4).own, 2);
  const byReport = ['## Issue', 'Record: `B_XX_COMPLETION_REPORT.md`', '## Issue', 'Record: `B_XX_LATER_COMPLETION_REPORT.md`'];
  assert.equal(change('running_issues', 'B-XX', byReport, 1, 4).own, 1);

  const table = ['| B-YY | open |', '| B-XX | closed |'];
  assert.deepEqual(change('batch_catalog', 'B-XX', table, 1), { passages: 1, own: 0 });
  assert.deepEqual(change('batch_catalog', 'B-XX', table, 1, 2), { passages: 2, own: 1 });
  assert.equal(recordChange({ key: 'sim', batch: 'B-XX', diff: '@@ -4,2 +3,0 @@\n', text: 'B-XX' }).own, 0);
});

test('a file claimed by a longer known id is not this batch\'s file', () => {
  const names = ['B_XX_SCOPE.md', 'B_XX_P2_PROGRESS_REPORT.md', 'B_XX_LATER_SCOPE.md', 'B_XX_LATER_COMPLETION_REPORT.md'];
  assert.deepEqual(withoutSiblingFiles('B-XX', names, '| B-XX | | B-XX-LATER |'), names.slice(0, 2));
  assert.deepEqual(withoutSiblingFiles('B-XX-LATER', names, '| B-XX | | B-XX-LATER |'), names);
});

test('an open issue is found by its latest home', () => {
  const issues = [
    '### #11 OPEN — one', 'HOME: B-YY, owner CC-A', 'HOME: `B-XX`, owner CC-A',
    '### #12 CLOSED — two', 'HOME: B-XX, owner CC-A',
    '### #13 OPEN — three', 'HOME: B-XX, owner CC-A', 'HOME: B-ZZ, owner CC-A',
    '### #14 OPEN — four', 'HOME: B-XX-LATER, owner CC-A',
    '### #15 OPEN — five', '**HOME:** folded into **`B-XX`** (row 3), owner CC-A, after `B-YY`',
    '### #16 OPEN — six', 'HOME: `B-YY`, owner CC-A, placed at row 4, after `B-XX`',
    '### #17 OPEN — seven', 'HOME: `B_LONG_ARC` leg A, owner CC-B, see B_XX_SCOPE.md',
  ].join('\n');
  const homes = (batch) => openIssuesHomedAt(issues, batch).map(({ number, homed }) => [number, homed]);
  assert.deepEqual(homes('B-XX'), [['11', true], ['15', true], ['16', false]]);
  assert.deepEqual(homes('B-LONG-ARC'), [['17', true]]);
});

test('a registered criterion runs to the next heading at its level', () => {
  const report = ['# OPEN — waits on the criterion', 'intro', '## 3. PRE-REGISTERED CLOSE CRITERION', 'PASS: 30 closes', '### Detail', '```', '# not a heading', '```', '', '## 4. Residual', 'later'];
  assert.deepEqual(criterionLines(report.join('\n')), ['PASS: 30 closes', '```', '# not a heading', '```']);
  assert.deepEqual(criterionLines('# Report\n## Results\nmet the criterion'), []);
  assert.deepEqual(criterionLines('## 6 — THE HORIZON, PRE-REGISTERED\n24 hours\n## 7. Close criteria\n30 closes'), ['24 hours', '30 closes']);
});

test('the combined close checks records, deleted code and open issues', (t) => {
  const repo = mkdtempSync(join(tmpdir(), 'close-records-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
  const write = (files) => {
    for (const [file, contents] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, file)), { recursive: true });
      writeFileSync(join(repo, file), `${contents}\n`);
    }
  };
  const commit = (subject) => { git('add', '-A'); git('commit', '-qm', subject); return git('rev-parse', 'HEAD'); };
  git('init', '-q');
  git('config', 'user.email', 'close-fixture@example.invalid');
  git('config', 'user.name', 'Close fixture');
  git('config', 'core.autocrlf', 'false');

  const report = 'B_XX_COMPLETION_REPORT.md';
  const master = '1-system-manual/MASTER_PLAN.md';
  const taskList = '1-system-manual/CC_A_SESSION_TASK_LIST.md';
  const plan = (status, link, observation = []) => [
    '## 0a. Pre-sprint', PLAN_LINE.s0aHeader, '|---|---|---|---|---|---|---|---|---|', '',
    '## 4. Sprint', PLAN_LINE.s4Header, '|---|---|---|---|---|---|---|', `| 7 | Fixture | B-XX | CC-A | ${status} | ${link} | — |`, '',
    '## 5. Observation', PLAN_LINE.s5Header, '|---|---|---|---|', ...observation,
  ].join('\n');
  const catalog = (link) => ['| Batch | Date | Commit Hash | Description | Scope File | Completion Report |', '|---|---|---|---|---|---|', `| B-XX | — | — | target | — | ${link} |`].join('\n');
  const history = (yy, xx) => `### B-YY\n${yy}\n\n### B-XX\n${xx}`;
  const issue = (home) => `### #11 OPEN — fixture\nHOME: ${home}, owner CC-A`;
  write({
    [PLAN_LINE.path]: plan('STEP 8', '—'), [DOCS.batch_catalog.path]: catalog('—'), [DOCS.phase_history.path]: history('open', 'open'),
    [DOCS.running_issues.path]: issue('B-YY'), '1-system-manual/GOVERNANCE_EXCEPTIONS.md': '# Exceptions', [TIER_LEDGER_PATH]: TIER_LEDGER,
    [master]: '1. `B-XX` open\n2. `B-YY` open', [taskList]: 'B-XX open',
    [`${DOCS.scope.dir}/B_XX_SCOPE.md`]: 'change-class: non_architecture', [`${DOCS.scope.dir}/B_XX_PRE_AUDIT.md`]: 'audit',
    [`${DOCS.completion_report.dir}/B_YY_COMPLETION_REPORT.md`]: 'control', 'server/old.ts': 'legacy',
  });
  const entry = commit('Independent close entry');

  const rows = governanceChecklistRows(config, { batch: 'B-XX', changeClass: 'non_architecture', planTable: '4. Sprint', combined: true, tierLedger });
  const ledger = (updated = []) => [COMBINED_HEADER, '|---|---|---|---|---|---|',
    ...rows.map((row) => `| ${row.k} | — | ${row.status} | — | — | ${row.status === 'REQUIRED' || updated.includes(row.k) ? '✅ here' : 'N/A: no related change'} |`)].join('\n');
  let notes;
  const close = (overrides = {}, updated) => {
    write({
      [PLAN_LINE.path]: plan('DONE', report), [DOCS.batch_catalog.path]: catalog(report), [DOCS.phase_history.path]: history('open', 'closed'),
      [master]: '1. `B-XX` closed\n2. `B-YY` open', [taskList]: 'B-XX closed', [`${DOCS.completion_report.dir}/${report}`]: ledger(updated), ...overrides,
    });
    const candidate = commit('B-XX close');
    const { errors, notes: found } = inspectCloseCandidate({ repo, batch: 'B-XX', entry, candidate, combined: true });
    notes = found;
    git('reset', '-q', '--hard', `${candidate}^`);
    return errors;
  };

  assert.deepEqual(close(), []);
  assert.deepEqual(close({ [DOCS.phase_history.path]: history('edited', 'open') }), [
    'ledger: phase_history changed in the close candidate, but no changed record names B-XX',
  ]);
  assert.deepEqual(close({ [master]: '1. `B-XX` open\n2. `B-YY` closed' }), [
    'ledger: master_plan changed in the close candidate, but no changed record names B-XX',
  ]);
  assert.deepEqual(close({ [taskList]: 'B-XX open' }), ['ledger: task_lists has no change in the close candidate']);

  write({ [DOCS.running_issues.path]: issue('B-XX') });
  commit('File an issue against the batch');
  assert.deepEqual(close(), [
    'ledger: running_issues is marked N/A but issue #11 is open and names this batch as its home',
    'issues: #11 is open, names this batch as its home and has no onward disposition in this candidate',
  ]);
  assert.deepEqual(close({ [DOCS.running_issues.path]: `${issue('B-XX')}\nHOME: B-YY, owner CC-A, moved by B-XX` }, ['running_issues']), []);
  git('reset', '-q', '--hard', entry);

  // An issue placed after this batch is shown to the reviewer, not refused.
  write({ [DOCS.running_issues.path]: '### #11 OPEN — fixture\nHOME: B-YY, owner CC-A, after B-XX' });
  commit('File an issue queued after the batch');
  assert.deepEqual(close(), []);
  assert.deepEqual(notes, ['issues: open and naming this batch later in the home line, the reviewer confirms none is homed here: #11']);
  git('reset', '-q', '--hard', entry);

  // A sibling's report and progress report never stand in for, or block, this batch's own.
  write({
    [DOCS.batch_catalog.path]: `${catalog('—')}\n| B-XX-LATER | — | — | sibling | — | — |`,
    [`${DOCS.completion_report.dir}/B_XX_LATER_COMPLETION_REPORT.md`]: 'sibling', [`${DOCS.completion_report.dir}/B_XX_LATER_PROGRESS_REPORT.md`]: 'sibling',
  });
  commit('B-XX-LATER reports');
  assert.deepEqual(close({ [DOCS.batch_catalog.path]: `${catalog(report)}\n| B-XX-LATER | — | — | sibling | — | — |` }), []);
  git('reset', '-q', '--hard', entry);

  git('rm', '-q', 'server/old.ts');
  git('commit', '-qm', 'B-YY remove a file');
  assert.deepEqual(close(), []);
  git('reset', '-q', '--hard', entry);
  git('rm', '-q', 'server/old.ts');
  git('commit', '-qm', 'B-XX remove a file');
  assert.deepEqual(close(), [
    'ledger: deleted_log is marked N/A but this batch deleted 1 existing code file(s), including server/old.ts',
  ]);
  git('reset', '-q', '--hard', entry);

  // A parked batch cannot close on its progress report, and its return must carry the registered criterion.
  const progress = `${DOCS.completion_report.dir}/B_XX_PROGRESS_REPORT.md`;
  const exceptions = '1-system-manual/GOVERNANCE_EXCEPTIONS.md';
  const declaration = (type, evidence) => `| 2026-12-20T13:00:00Z | B-XX | ${type} | ${evidence} | cc-a | Record \`B_XX_PROGRESS_REPORT.md\` |`;
  const criterion = '## Pre-registered close criterion\nPASS: 30 closes, none late.\nFAIL: any late close.';
  write({
    [progress]: `# OPEN — waiting on 30 closes\n\n${criterion}`, [exceptions]: declaration('open', 'open since the deploy'),
    [PLAN_LINE.path]: plan('OBSERVATION', 'B_XX_PROGRESS_REPORT.md', ['| B-XX | CC-A | 30 closes | B_XX_PROGRESS_REPORT.md |']),
    [DOCS.system_manual.path]: 'Feeds: see `B_XX_PROGRESS_REPORT.md`.',
  });
  commit('B-XX enter observation');
  const declared = governanceChecklistRows(config, { batch: 'B-XX', changeClass: 'non_architecture', planTable: '4. Sprint', combined: true, hasOpenDeclaration: true, tierLedger });
  rows.splice(0, rows.length, ...declared);
  const parked = close({ [PLAN_LINE.path]: plan('DONE', report, ['| B-XX | CC-A | 30 closes | B_XX_PROGRESS_REPORT.md |']) });
  for (const error of ['report: a matching progress report remains at close', 'plan: the batch still has an active §5 observation row', 'exceptions: a declaration remains open at close']) {
    assert.ok(parked.includes(error), error);
  }
  const convert = (registered, manual = `Feeds: see \`${report}\`.`) => {
    git('rm', '-q', '--', progress);
    return close({
      [exceptions]: declaration('open-retired', `closed on \`${report}\``),
      [`${DOCS.completion_report.dir}/${report}`]: `# B-XX\n\n${registered}\n\n31 closes, none late. Langston accepted.\n\n${ledger(['system_manual', 'governance_exceptions'])}`,
      [DOCS.system_manual.path]: `${manual} B-XX set the limit.`,
    });
  };
  assert.deepEqual(convert(criterion), []);
  assert.deepEqual(notes, ['report: 2 registered criterion line(s) found in B_XX_PROGRESS_REPORT.md']);
  assert.deepEqual(convert(criterion.replace('30 closes', '20 closes')), [
    'report: 1 line(s) of the criterion registered in B_XX_PROGRESS_REPORT.md are missing or changed, starting "PASS: 30 closes, none late."',
  ]);
  assert.deepEqual(convert(criterion, 'Feeds: see `B_XX_PROGRESS_REPORT.md`.'), [
    `report: 1 document(s) still link to B_XX_PROGRESS_REPORT.md: ${DOCS.system_manual.path}`,
  ]);
});
