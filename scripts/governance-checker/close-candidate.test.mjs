import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { inspectCloseCandidate } from './close-candidate.mjs';
import { ledgerRowInText } from './checker.mjs';
import { COMBINED_HEADER, governanceChecklistRows, TIER_LEDGER_PATH, tierLedgerRows } from './close-checklist-rows.mjs';
import { inspectCloseLedger } from './close-ledger.mjs';
import * as config from './config.mjs';
import { DOCS, PLAN_LINE } from './config.mjs';

const TASK_LIST = '1-system-manual/CC_A_SESSION_TASK_LIST.md';
const TIER_LEDGER = readFileSync(new URL(`../../${TIER_LEDGER_PATH}`, import.meta.url), 'utf8');
const tierLedger = tierLedgerRows(config, TIER_LEDGER);

test('one candidate owns the planned close and its records', (t) => {
  const repo = mkdtempSync(join(tmpdir(), 'close-candidate-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.email', 'close-fixture@example.invalid');
  git('config', 'user.name', 'Close fixture');
  git('config', 'core.autocrlf', 'false');
  const write = (file, contents) => {
    const path = join(repo, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${contents}\n`);
    git('add', '--', file);
  };
  const commit = (subject) => {
    git('commit', '-qm', subject);
    return git('rev-parse', 'HEAD');
  };

  const targetReport = 'B_XX_COMPLETION_REPORT.md';
  const progressReport = 'B_XX_PROGRESS_REPORT.md';
  const reportPath = `${DOCS.completion_report.dir}/${targetReport}`;
  const progressPath = `${DOCS.completion_report.dir}/${progressReport}`;
  const exceptionsPath = '1-system-manual/GOVERNANCE_EXCEPTIONS.md';
  const filedAt = '2026-12-20T13:00:00Z';
  const declaration = (type, evidence) => `| ${filedAt} | B-XX | ${type} | ${evidence} | cc-a | Fixture |`;
  const writeExceptions = (...rows) => write(exceptionsPath, ['# Governance exceptions', '', ...rows].join('\n'));
  const completeReport = () => {
    git('rm', '-q', '--', progressPath);
    write(reportPath, '# Target completion report');
  };
  const sprintRow = (id, status, report) => `| 7 | Fixture | ${id} | CC-A | ${status} | ${report} | — |`;
  const presprintRow = (status) => `| 1 — Setup | 2 | B-XX — fixture | CC-A | none | — | yes | ${status} | — |`;
  const writePlan = (rows, observation = [], presprint = []) => write(PLAN_LINE.path, [
    '## 0a. Pre-sprint', PLAN_LINE.s0aHeader, '|---|---|---|---|---|---|---|---|---|', ...presprint, '',
    '## 4. Sprint', PLAN_LINE.s4Header, '|---|---|---|---|---|---|---|',
    ...rows, '| 8 | Control | B-YY | CC-B | QUEUED | — | — |', '',
    '## 5. Observation', PLAN_LINE.s5Header, '|---|---|---|---|', ...observation,
  ].join('\n'));
  const writeCatalog = (target, other) => write(DOCS.batch_catalog.path, [
    '## Batch Index', '', '| Batch | Date | Commit Hash | Description | Scope File | Completion Report |',
    '|---|---|---|---|---|---|', `| B-XX | — | — | target | — | ${target} |`,
    `| B-YY | — | — | control | — | ${other} |`,
  ].join('\n'));
  writePlan([sprintRow('B-XX', 'STEP 8', '—')]);
  writeCatalog('—', '—');
  writeExceptions();
  write(TIER_LEDGER_PATH, TIER_LEDGER);
  write(`${DOCS.completion_report.dir}/B_YY_COMPLETION_REPORT.md`, '# Unrelated complete report');
  write(progressPath, '# Prior progress report');
  const entry = commit('Independent close entry');
  const inspect = (candidate, at = entry, options = {}) => inspectCloseCandidate({ repo, batch: 'B-XX', entry: at, candidate, ...options });

  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  completeReport();
  writeCatalog(targetReport, 'B_YY_COMPLETION_REPORT.md');
  const complete = commit('Complete candidate');
  assert.deepEqual(inspect(complete).errors, []);

  git('reset', '--hard', entry);
  writeCatalog(targetReport, 'B_YY_COMPLETION_REPORT.md');
  commit('Put the catalog change in the preceding commit');
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  completeReport();
  const split = commit('Close candidate with sibling-owned catalog change');
  assert.equal(git('rev-parse', `${split}^{tree}`), git('rev-parse', `${complete}^{tree}`));
  assert.deepEqual(inspect(split).errors, ['catalog: target record report field already matches in the candidate parent']);

  git('reset', '--hard', entry);
  git('rm', '-q', '--', progressPath);
  commit('Remove the registered progress report before the close');
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  write(reportPath, '# Target completion report');
  writeCatalog(targetReport, 'B_YY_COMPLETION_REPORT.md');
  const splitConversion = commit('Close candidate with sibling-owned progress removal');
  assert.equal(git('rev-parse', `${splitConversion}^{tree}`), git('rev-parse', `${complete}^{tree}`));
  assert.deepEqual(inspect(splitConversion).errors, [
    `report: registered progress report ${progressReport} was removed before the candidate`,
  ]);

  git('reset', '--hard', entry);
  writeCatalog(targetReport, '—');
  commit('Pre-existing target catalog entry');
  writeCatalog(targetReport, 'B_YY_COMPLETION_REPORT.md');
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  completeReport();
  const wrongRecord = commit('Candidate edits only the other record in the catalog');
  assert.deepEqual(inspect(wrongRecord).errors, inspect(split).errors);

  git('reset', '--hard', entry);
  writePlan([]);
  writeCatalog(targetReport, '—');
  completeReport();
  const missingRow = commit('Candidate omits the independently registered row');
  assert.deepEqual(inspect(missingRow).errors, ['plan: expected registered §4 row 7 exactly once in parent and candidate']);

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  writeCatalog(targetReport, '—');
  git('rm', '-q', '--', progressPath);
  const missingReport = commit('Candidate omits its final report');
  assert.equal(inspect(missingReport).errors[0], 'report: expected exactly one matching completion report');

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'STEP 8', targetReport)]);
  completeReport();
  writeCatalog(targetReport, '—');
  assert.deepEqual(inspect(commit('Candidate leaves the plan open')).errors, [
    'plan: §4 row 7 must be closed and name the completion report',
  ]);

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  writeCatalog(targetReport, '—');
  write(reportPath, '# Target completion report');
  assert.deepEqual(inspect(commit('Candidate keeps its progress report')).errors, [
    'report: a matching progress report remains at close',
  ]);

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'DONE', `${targetReport}, previously ${progressReport}`)]);
  writeCatalog(targetReport, '—');
  completeReport();
  assert.deepEqual(inspect(commit('Candidate leaves a link to the removed report')).errors, [
    'plan: §4 row 7 closure fields still reference a converted progress report',
  ]);

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  writeCatalog(`${targetReport}, previously ${progressReport}`, '—');
  completeReport();
  assert.deepEqual(inspect(commit('Catalog leaves a link to the removed report')).errors, [
    'catalog: target record still references a converted progress report',
  ]);

  git('reset', '--hard', entry);
  writePlan([sprintRow('B-XX', 'DONE', targetReport)], [`| B-XX | CC-A | 2026-12-29 | ${targetReport} |`]);
  writeCatalog(targetReport, '—');
  completeReport();
  assert.deepEqual(inspect(commit('Candidate retains an active observation row')).errors, [
    'plan: the batch still has an active §5 observation row',
  ]);

  // An after-live batch has no plan row. It may close, but may not gain a row on the way.
  git('reset', '--hard', entry);
  writePlan([]);
  const noRowEntry = commit('Independent close entry for a batch with no plan row');
  completeReport();
  writeCatalog(targetReport, '—');
  const noRowClose = commit('Close a batch with no plan row');
  const noPlanRow = 'after-live batch, ordered in the master plan only';
  assert.deepEqual(inspect(noRowClose, noRowEntry).errors, ['plan: no owning plan row at entry. State why with --no-plan-row "<reason>"']);
  for (const missing of [' ', '--combined']) assert.equal(inspect(noRowClose, noRowEntry, { noPlanRow: missing }).errors.length, 1);
  const noRow = inspect(noRowClose, noRowEntry, { noPlanRow });
  assert.deepEqual(noRow.errors, []);
  assert.deepEqual([noRow.planLocation, noRow.noPlanRow], [null, noPlanRow]);
  git('reset', '--hard', noRowEntry);
  writePlan([sprintRow('B-XX', 'DONE', targetReport)]);
  completeReport();
  writeCatalog(targetReport, '—');
  assert.deepEqual(inspect(commit('Add a finished row during the close'), noRowEntry, { noPlanRow }).errors, [
    'plan: the batch acquired an owning row after the registered entry',
  ]);

  git('reset', '--hard', entry);
  writePlan([], [], [presprintRow('STEP 9')]);
  writeExceptions(declaration('open', 'Waiting for an observation'));
  const presprintEntry = commit('Independent pre-sprint close entry with open declaration');
  const writePresprintClose = () => {
    writePlan([], [], [presprintRow(`DONE — ${targetReport}`)]);
    writeCatalog(targetReport, '—');
    completeReport();
  };
  const retiredRow = declaration('open-retired', `Closed in ${targetReport}`);
  const missingRetirement = `exceptions: candidate must retire declaration ${filedAt} in place and name the completion report`;
  writePresprintClose();
  writeExceptions(retiredRow);
  const completePresprint = commit('Close pre-sprint row and retire the declaration together');
  assert.deepEqual(inspect(completePresprint, presprintEntry).errors, []);

  git('reset', '--hard', presprintEntry);
  writePresprintClose();
  assert.deepEqual(inspect(commit('Leave declaration active'), presprintEntry).errors, [
    'exceptions: a declaration remains open at close', missingRetirement,
  ]);

  git('reset', '--hard', presprintEntry);
  writePresprintClose();
  writeExceptions();
  assert.deepEqual(inspect(commit('Delete instead of retire declaration'), presprintEntry).errors, [missingRetirement]);

  git('reset', '--hard', presprintEntry);
  writeExceptions(retiredRow);
  commit('Put the declaration retirement in the preceding commit');
  writePresprintClose();
  const earlyRetirement = commit('Close pre-sprint after separate declaration retirement');
  assert.equal(git('rev-parse', `${earlyRetirement}^{tree}`), git('rev-parse', `${completePresprint}^{tree}`));
  assert.deepEqual(inspect(earlyRetirement, presprintEntry).errors, [missingRetirement]);

  git('reset', '--hard', entry);
  writePlan([]);
  write(`${DOCS.scope.dir}/B_XX_SCOPE.md`, 'change-class: hotfix');
  const hotfixEntry = commit('Independent hotfix entry without a plan row');
  const note = 'B_XX_COMPLETION_NOTE.md';
  const writeNote = () => {
    git('rm', '-q', '--', progressPath);
    write(`${DOCS.completion_report.dir}/${note}`, '# Hotfix completion note');
  };
  writeNote();
  writeCatalog(note, '—');
  assert.deepEqual(inspect(commit('Close the hotfix with a note and catalog row'), hotfixEntry, { noPlanRow: 'hotfix' }).errors, []);

  git('reset', '--hard', hotfixEntry);
  completeReport();
  writeCatalog(note, '—');
  assert.equal(inspect(commit('Hotfix omits the mandatory note'), hotfixEntry, { noPlanRow: 'hotfix' }).errors[0],
    'report: expected exactly one matching completion note');

  git('reset', '--hard', hotfixEntry);
  writeNote();
  assert.deepEqual(inspect(commit('Hotfix omits the mandatory catalog update'), hotfixEntry, { noPlanRow: 'hotfix' }).errors, [
    'catalog: expected one keyed catalog record naming the completion report',
  ]);

  git('reset', '--hard', hotfixEntry);
  const checklist = governanceChecklistRows(config, { batch: 'B-XX', changeClass: 'hotfix', combined: true, inMasterPlan: false, tierLedger });
  git('rm', '-q', '--', progressPath);
  write(`${DOCS.completion_report.dir}/${note}`, closeReport(checklist));
  writeCatalog(note, '—');
  write(DOCS.changes_and_fixes.path, '## B-XX — fixture fix');
  write(TASK_LIST, '| B-XX | closed |');
  const combinedHotfix = commit('Close hotfix with a complete ledger and same-commit records');
  const checkCombined = (candidate, at) => inspectCloseCandidate({ repo, batch: 'B-XX', entry: at, candidate, combined: true, noPlanRow: 'hotfix' }).errors;
  assert.deepEqual(checkCombined(combinedHotfix, hotfixEntry), []);

  git('reset', '--hard', hotfixEntry);
  write(DOCS.changes_and_fixes.path, '## B-XX — fixture fix');
  commit('Put the changes record outside the combined close');
  git('rm', '-q', '--', progressPath);
  write(`${DOCS.completion_report.dir}/${note}`, closeReport(checklist));
  writeCatalog(note, '—');
  write(TASK_LIST, '| B-XX | closed |');
  const misplacedHotfixRecord = commit('Close hotfix with a sibling-owned changes record');
  assert.equal(git('rev-parse', `${combinedHotfix}^{tree}`), git('rev-parse', `${misplacedHotfixRecord}^{tree}`));
  assert.deepEqual(checkCombined(misplacedHotfixRecord, hotfixEntry), [
    'ledger: changes_and_fixes has no change in the close candidate',
  ]);
});

function closeReport(rows, verdictFor = (row) => row.status === 'REQUIRED'
  ? `✅ ${row.k} evidence`
  : 'N/A: this diff has no related change') {
  return [
    '# Completion artifact',
    COMBINED_HEADER,
    '|---|---|---|---|---|---|',
    ...rows.map((row) => `| ${row.k} | ${row.where} | ${row.status} | review basis | reviewer | ${verdictFor(row)} |`),
  ].join('\n');
}

test('a damaged tier ledger row is refused, not dropped', () => {
  const row = TIER_LEDGER.split(/\r?\n/).find((line) => line.startsWith('| **T1** | ★ **Langston'));
  const read = (from, to) => { assert.ok(TIER_LEDGER.includes(from)); return () => tierLedgerRows(config, TIER_LEDGER.replace(from, () => to)); };
  assert.ok(tierLedger.some(({ k }) => k === 'langston_memory'));
  assert.throws(read(row, row.replace('**T1**', 'T1')), /not a T1 or T2 row/);
  assert.throws(read(row, row.slice(2)), /not a T1 or T2 row/);
  assert.throws(read(row, `\n${row}`), /not a T1 or T2 row/);
  assert.throws(read('| # | document | WHEN IT APPLIES |', '| document |'), /not a T1 or T2 row/);
  assert.throws(read(row, `${row}\n${row}`), /missing or repeats/);
});

test('a sprint row above the first section heading keeps its plan rows', () => {
  const keys = (planTable) => governanceChecklistRows(config, { batch: 'B-XX', changeClass: 'non_architecture', planTable }).map((row) => row.k);
  assert.ok(keys('').includes('sprint_plan') && keys('').includes('phase_19_plan'));
  assert.deepEqual(keys(''), keys('4. Sprint'));
  assert.ok(!keys(undefined).includes('sprint_plan'));
});

for (const changeClass of ['architecture', 'non_architecture', 'sub_batch', 'hotfix']) {
  test(`combined ledger preserves the ${changeClass} obligations`, () => {
    const batch = changeClass === 'sub_batch' ? 'P19-B8.5a' : 'B-XX';
    const planTable = changeClass === 'hotfix' ? undefined : '4. Sprint';
    const hasOpenDeclaration = changeClass === 'architecture';
    const rows = governanceChecklistRows(config, { batch, changeClass, planTable, hasOpenDeclaration, combined: true, tierLedger });
    const run = (report, overrides) => inspectCloseLedger({
      report, batch, changeClass, planTable, hasOpenDeclaration, scopePresent: true, auditPresent: true,
      inMasterPlan: true, recordState: () => 'own', tierLedger,
      ...overrides,
    });
    const required = {
      architecture: 'system_manual',
      non_architecture: 'phase_history',
      sub_batch: 'phase_19_plan',
      hotfix: 'changes_and_fixes',
    }[changeClass];
    assert.equal(rows.find((row) => row.k === required).status, 'REQUIRED');
    assert.deepEqual(run(closeReport(rows)), []);
    assert.deepEqual(run(closeReport(rows.filter((row) => row.k !== required))), [`ledger: missing ${required} row`]);
    // Every document in the tier ledger gets a row, including those the governance checker does not grade.
    for (const { k } of tierLedger) assert.ok(rows.some((row) => row.k === k), k);
    assert.deepEqual(run(closeReport(rows.filter((row) => row.k !== 'storage_policy'))), ['ledger: missing storage_policy row']);
    assert.deepEqual(run(closeReport(rows, (row) => row.k === 'storage_policy' ? '✅ retention' : row.status === 'REQUIRED' ? '✅ done' : 'N/A: no related change'),
      { recordState: (key) => key === 'storage_policy' ? 'unchanged' : 'own' }), ['ledger: storage_policy has no change in the close candidate']);
    // The live checker reads the same table once the report is on the shared branch.
    assert.equal(ledgerRowInText(closeReport(rows), config.LEDGER_ROWS.task_lists), true);
    assert.equal(ledgerRowInText(closeReport(rows.filter((row) => row.k !== 'task_lists')), config.LEDGER_ROWS.task_lists), false);
    assert.equal(ledgerRowInText(closeReport(rows, () => 'N/A: no related change'), config.LEDGER_ROWS.task_lists), false);
    assert.ok(run(closeReport(rows, () => 'N/A: no related change')).includes(`ledger: ${required} cannot be marked N/A`));
    assert.ok(run(closeReport(rows, () => 'BLOCKED — missing receipt')).includes(`ledger: ${required} remains blocked`));
    assert.deepEqual(run(closeReport(rows), { recordState: (key) => key === required ? 'other' : 'own' }),
      [`ledger: ${required} changed in the close candidate, but no changed record names ${batch}`]);
    const conditional = rows.find((row) => row.status === 'CONDITIONAL').k;
    assert.deepEqual(run(closeReport(rows), { contradictions: { [conditional]: 'evidence says otherwise', [required]: 'unused' } }),
      [`ledger: ${conditional} is marked N/A but evidence says otherwise`]);
    const downgraded = rows.map((row) => row.k === required ? { ...row, status: 'CONDITIONAL' } : row);
    assert.ok(run(closeReport(downgraded)).includes(`ledger: ${required} must be marked REQUIRED`));
    const table = closeReport(rows);
    assert.equal(run(`<!--\n${table}\n-->`)[0], 'ledger: expected one filled governance checklist in the completion artifact');
    assert.equal(run('```markdown\n' + table + '\n```')[0], 'ledger: expected one filled governance checklist in the completion artifact');
    assert.equal(run(`${table}\n\n${table}`)[0], 'ledger: expected one filled governance checklist in the completion artifact');
  });
}
