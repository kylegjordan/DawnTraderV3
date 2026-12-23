#!/usr/bin/env node
// B-CLOSE-MERGE, KD-243. Check the report, owning plan row and Batch Index record
// against one candidate's immediate parent. This preview makes no alert writes.
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cellNamesFile, deMark, findGlobDoc, idsInCell, mapStatus, readDeclaredClass, REPO_ROOT } from './checker.mjs';
import * as config from './config.mjs';
import { batchIdToFileRegex, CODE_PREFIXES, DOCS, extractLeadingBatchId, PLAN_LINE } from './config.mjs';
import { inspectCloseLedger } from './close-ledger.mjs';
import { closeDeclarationRows, TIER_LEDGER_PATH, tierLedgerRows } from './close-checklist-rows.mjs';
import { criterionLines, openIssuesHomedAt, ownedPlanRows, recordChange, withoutSiblingFiles } from './close-records.mjs';

const CATALOG_HEADER = '| Batch | Date | Commit Hash | Description | Scope File | Completion Report |';
const EXCEPTIONS_PATH = '1-system-manual/GOVERNANCE_EXCEPTIONS.md';
const MASTER_PLAN_PATH = '1-system-manual/MASTER_PLAN.md';
const TASK_LIST = /^1-system-manual\/(?:CC_[A-Z]+_SESSION_TASK_LIST|pm\/PM_TASK_LIST)\.md$/;

function catalogIndexRows(text, batch) {
  const lines = text.split(/\r?\n/);
  const header = lines.indexOf(CATALOG_HEADER);
  if (header < 0 || lines.lastIndexOf(CATALOG_HEADER) !== header) {
    throw new Error('Batch Catalog must contain one Batch Index table');
  }
  const rows = [];
  for (const line of lines.slice(header + 2)) {
    if (!line.startsWith('|')) break;
    const cells = line.trimEnd().slice(1, -1).split('|').map((cell) => cell.trim());
    if (extractLeadingBatchId(deMark(cells[0])) !== batch) continue;
    if (cells.length !== 6) throw new Error(`Malformed Batch Index record for ${batch}`);
    rows.push({ report: cells[5] });
  }
  return rows;
}

function catalogSections(text, batch) {
  return text.split(/(?=^## )/m).flatMap((section) => {
    const heading = section.split('\n', 1)[0];
    return heading.startsWith('## ') && extractLeadingBatchId(deMark(heading.slice(3))) === batch
      ? [{ report: heading }]
      : [];
  });
}

export function inspectCloseCandidate({ repo = REPO_ROOT, batch, entry, candidate, combined = false, noPlanRow }) {
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 64 << 20 }).trimEnd();
  if (!batch || extractLeadingBatchId(batch) !== batch || !entry || !candidate) {
    throw new Error('Specify an exact --batch, the registered --entry ref and --candidate ref');
  }
  const commit = (ref) => git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`);
  const entrySha = commit(entry), candidateSha = commit(candidate);
  const [, parent, ...otherParents] = git('rev-list', '--parents', '-n', '1', candidateSha).split(' ');
  if (!parent || otherParents.length) throw new Error('Candidate must have exactly one parent');
  git('merge-base', '--is-ancestor', entrySha, parent);

  const read = (ref, path) => git('show', `${ref}:${path}`);
  const knownIds = [DOCS.batch_catalog.path, PLAN_LINE.path, MASTER_PLAN_PATH]
    .map((path) => git('ls-tree', candidateSha, '--', path) ? read(candidateSha, path) : '').join('\n');
  const list = (ref, path) => withoutSiblingFiles(batch, git('ls-tree', '-z', '--name-only', `${ref}:${path}`).split('\0'), knownIds);
  // Dated records and the retired declaration keep their text as filed, and the report may state its former name.
  const documentsNaming = (name, report) => {
    try {
      return git('grep', '-lzF', '-e', name, candidateSha, '--', '*.md', `:(exclude,literal)${report}`, `:(exclude)${EXCEPTIONS_PATH}`,
        ...['slot-checks', 'archive', '_archive', 'Codex Audits'].map((dir) => [':(exclude,glob)**', dir, '**'].join('/')))
        .split('\0').filter(Boolean).map((path) => path.slice(candidateSha.length + 1));
    } catch (error) {
      if (error.status === 1) return [];
      throw error;
    }
  };
  const declared = readDeclaredClass(batch, {
    scopeNames: () => git('ls-tree', entrySha, '--', DOCS.scope.dir) ? list(entrySha, DOCS.scope.dir) : [],
    readScope: (path) => read(entrySha, path),
  });
  const isHotfix = declared.declared && declared.class === 'hotfix';
  const planRows = (ref) => ownedPlanRows(read(ref, PLAN_LINE.path), batch);
  const registered = planRows(entrySha).owned;
  // After-live and master-plan-only batches have no row here. Closing one takes a stated reason, which the output repeats.
  if (registered.length > 1) throw new Error(`Expected at most one registered owning plan row for ${batch}, found ${registered.length}`);
  const [expected] = registered;
  const errors = [], notes = [];
  if (!expected && !noPlanRow?.trim()) errors.push('plan: no owning plan row at entry. State why with --no-plan-row "<reason>"');
  if (expected && noPlanRow !== undefined) errors.push(`plan: --no-plan-row was given, but ${expected.location} owns this batch`);

  const completionDir = DOCS.completion_report.dir;
  const reports = (names) => findGlobDoc(batch, 'completion_report', names).map((path) => basename(path))
    .filter((name) => !isHotfix || /COMPLETION[_-]NOTE\.md$/i.test(name));
  const parentNames = list(parent, completionDir), candidateNames = list(candidateSha, completionDir);
  const parentReports = reports(parentNames), candidateReports = reports(candidateNames);
  const [report] = candidateReports;
  if (candidateReports.length !== 1) errors.push(`report: expected exactly one matching completion ${isHotfix ? 'note' : 'report'}`);
  else if (parentReports.includes(report)) errors.push('report: completion report already exists in the candidate parent');
  else if (!read(candidateSha, `${completionDir}/${report}`).trim()) errors.push('report: completion report is empty');
  const batchName = batchIdToFileRegex(batch);
  const progress = (names) => names.filter((name) => batchName.test(name) && /PROGRESS[_-]REPORT/i.test(name));
  const parentProgress = progress(parentNames);
  const previousProgress = [...new Set([...progress(list(entrySha, completionDir)), ...parentProgress])];
  for (const name of previousProgress) {
    if (!parentProgress.includes(name)) {
      errors.push(`report: registered progress report ${name} was removed before the candidate`);
    }
  }
  if (progress(candidateNames).length) errors.push('report: a matching progress report remains at close');

  const parentPlan = planRows(parent), candidatePlan = planRows(candidateSha);
  if (candidatePlan.observation.length) errors.push('plan: the batch still has an active §5 observation row');
  const oldRows = parentPlan.owned, newRows = candidatePlan.owned;
  if (!expected) {
    if (oldRows.length || newRows.length) errors.push('plan: the batch acquired an owning row after the registered entry');
  } else if (oldRows.length !== 1 || newRows.length !== 1 ||
      oldRows[0].location !== expected.location || newRows[0].location !== expected.location) {
    errors.push(`plan: expected registered ${expected.location} exactly once in parent and candidate`);
  } else {
    const [before] = oldRows, [after] = newRows;
    const closeCells = after.section === 4 ? [after.report] : [after.status, after.report];
    if (mapStatus(after.status).state !== 'done' || !report || !closeCells.some((cell) => cellNamesFile(cell, report))) {
      errors.push(`plan: ${expected.location} must be closed and name the completion report`);
    } else if (deMark(before.status) === deMark(after.status) && deMark(before.report) === deMark(after.report)) {
      errors.push(`plan: ${expected.location} closure fields already match in the candidate parent`);
    }
    if (previousProgress.some((name) => cellNamesFile(after.status, name) || cellNamesFile(after.report, name))) {
      errors.push(`plan: ${expected.location} closure fields still reference a converted progress report`);
    }
  }

  const catalog = (ref, select) => select(read(ref, DOCS.batch_catalog.path), batch);
  const registeredAsSection = !isHotfix && catalog(entrySha, catalogIndexRows).length === 0 &&
    catalog(entrySha, catalogSections).length === 1;
  const selectRecord = registeredAsSection ? catalogSections : catalogIndexRows;
  const oldCatalog = catalog(parent, selectRecord), newCatalog = catalog(candidateSha, selectRecord);
  if (oldCatalog.length > 1 || newCatalog.length !== 1 || !report || !cellNamesFile(newCatalog[0].report, report)) {
    errors.push('catalog: expected one keyed catalog record naming the completion report');
  } else if (deMark(oldCatalog[0]?.report) === deMark(newCatalog[0].report)) {
    errors.push('catalog: target record report field already matches in the candidate parent');
  }
  if (newCatalog.some((row) => previousProgress.some((name) => cellNamesFile(row.report, name)))) {
    errors.push('catalog: target record still references a converted progress report');
  }

  const exceptions = (ref) => closeDeclarationRows(read(ref, EXCEPTIONS_PATH), batch);
  const parentExceptions = exceptions(parent), finalExceptions = exceptions(candidateSha);
  const openKeys = new Set([...exceptions(entrySha), ...parentExceptions]
    .filter((row) => row.type === 'open').map((row) => row.filedAt));
  if (finalExceptions.some((row) => row.type === 'open')) errors.push('exceptions: a declaration remains open at close');
  for (const filedAt of openKeys) {
    const before = parentExceptions.filter((row) => row.filedAt === filedAt && row.type === 'open');
    const after = finalExceptions.filter((row) => row.filedAt === filedAt && row.type === 'open-retired');
    if (before.length !== 1 || after.length !== 1 || !report || !cellNamesFile(after[0].evidence, report)) {
      errors.push(`exceptions: candidate must retire declaration ${filedAt} in place and name the completion report`);
    }
  }

  if (combined && candidateReports.length === 1) {
    const reportText = read(candidateSha, `${completionDir}/${report}`);
    for (const name of parentProgress) {
      const criterion = criterionLines(read(parent, `${completionDir}/${name}`));
      notes.push(`report: ${criterion.length} registered criterion line(s) found in ${name}${criterion.length ? '' : '. The reviewer reads it for a criterion under another heading'}`);
      const lost = criterion.filter((line) => !reportText.includes(line));
      if (lost.length) errors.push(`report: ${lost.length} line(s) of the criterion registered in ${name} are missing or changed, starting "${lost[0].slice(0, 80)}"`);
      const stale = documentsNaming(name, `${completionDir}/${report}`);
      if (stale.length) errors.push(`report: ${stale.length} document(s) still link to ${name}: ${stale.slice(0, 5).join(', ')}`);
    }
    const scopeNames = list(candidateSha, DOCS.scope.dir);
    const changedPaths = git('diff', '--no-renames', '--diff-filter=AMT', '--name-only', '-z', parent, candidateSha, '--').split('\0');
    const tierLedger = tierLedgerRows(config, read(entrySha, TIER_LEDGER_PATH));
    const recordState = (key) => {
      // A reference document need not name a batch, so only its presence in the candidate is checked. A path outside the repository is the reviewer's.
      const files = DOCS[key] ? [] : (tierLedger.find((row) => row.k === key)?.files ?? []).filter((file) => !file.startsWith('/'));
      if (files.length && !['master_plan', 'task_lists', 'memory'].includes(key)) {
        return changedPaths.some((path) => files.some((file) => path === file || path.endsWith(`/${file}`) || (file.endsWith('/') && path.startsWith(file)))) ? 'own' : 'unchanged';
      }
      const known = key === 'master_plan' ? MASTER_PLAN_PATH : DOCS[key]?.path;
      if (!known && key !== 'task_lists') return null;
      const paths = changedPaths.filter((path) => known ? path === known : TASK_LIST.test(path));
      if (!paths.length) return 'unchanged';
      return paths.some((path) => recordChange({
        key, batch, diff: git('diff', '-U0', '--no-renames', parent, candidateSha, '--', path), text: read(candidateSha, path),
      }).own) ? 'own' : 'other';
    };
    const ownFiles = (filter) => new Set(git('log', '-z', '--format=%x01%s', '--name-only', `--diff-filter=${filter}`, candidateSha, '--', ...CODE_PREFIXES)
      .split('\x01').flatMap((entry) => {
        const [subject, ...files] = entry.split(/[\0\n]+/);
        return extractLeadingBatchId(subject) === batch ? files.filter(Boolean) : [];
      }));
    const added = ownFiles('A');
    const deleted = [...ownFiles('D')].filter((file) => !added.has(file));
    const named = git('ls-tree', candidateSha, '--', DOCS.running_issues.path) ? openIssuesHomedAt(read(candidateSha, DOCS.running_issues.path), batch) : [];
    const issues = named.filter((issue) => issue.homed);
    if (named.length > issues.length) notes.push(`issues: open and naming this batch later in the home line, the reviewer confirms none is homed here: ${named.filter((issue) => !issue.homed).map((issue) => `#${issue.number}`).join(', ')}`);
    const contradictions = {
      ...(deleted.length && { deleted_log: `this batch deleted ${deleted.length} existing code file(s), including ${deleted[0]}` }),
      ...(issues.length && { running_issues: `issue #${issues[0].number} is open and names this batch as its home` }),
    };
    errors.push(...inspectCloseLedger({
      batch,
      changeClass: declared.class,
      planTable: expected?.location,
      hasOpenDeclaration: openKeys.size > 0,
      inMasterPlan: git('ls-tree', entrySha, '--', MASTER_PLAN_PATH) !== '' && idsInCell(read(entrySha, MASTER_PLAN_PATH)).includes(batch),
      report: read(candidateSha, `${completionDir}/${report}`),
      scopePresent: findGlobDoc(batch, 'scope', scopeNames).length > 0,
      auditPresent: findGlobDoc(batch, 'pre_audit', scopeNames).length > 0,
      recordState,
      contradictions,
      tierLedger,
    }));
    const issueText = issues.length ? git('show', `${parent}:${DOCS.running_issues.path}`) : '';
    for (const { number, record } of issues) {
      if (issueText.includes(record.trimEnd())) errors.push(`issues: #${number} is open, names this batch as its home and has no onward disposition in this candidate`);
    }
  }
  return { batch, entry: entrySha, candidate: candidateSha, parent, planLocation: expected?.location ?? null, noPlanRow: noPlanRow ?? null, notes, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => {
    const index = process.argv.indexOf(name, 2);
    return index < 0 ? undefined : process.argv[index + 1];
  };
  try {
    const combined = process.argv.includes('--combined');
    const result = inspectCloseCandidate({ batch: arg('--batch'), entry: arg('--entry'), candidate: arg('--candidate'), combined, noPlanRow: process.argv.includes('--no-plan-row') ? arg('--no-plan-row') ?? '' : undefined });
    console.log(JSON.stringify(result, null, 2));
    console.log('Preview covers the completion report, owning sprint or pre-sprint row, observation row, catalog record and declared-open retirement.');
    if (combined) console.log('Also checked class ledger completeness, that each claimed shared document changed in a record naming this batch, and N/A verdicts against deleted code and open issues. Review the content of each record, the memory row and operational receipts separately.');
    process.exitCode = result.errors.length ? 1 : 0;
  } catch (error) {
    console.error(`CLOSE CANDIDATE REFUSED: ${error.message}`);
    process.exitCode = 2;
  }
}
