// Shared row definitions for the printable checklist and combined-close preview.
export function governanceChecklistRows(C, { batch, changeClass, planTable, planGrade, combined = false, hasOpenDeclaration = false, inMasterPlan = true }) {
  const { required, conditional } = C.CLASS_DOCSET[changeClass];
  const rows = [];
  const where = (k) => { const d = C.DOCS[k]; return d ? (d.path || `${d.dir}/ (file named for the batch)`) : k; };
  const add = (k, status, why, grade) => { if (!rows.some((r) => r.k === k)) rows.push({ k, where: where(k), status, why, grade }); };
  for (const k of required) add(k, 'REQUIRED', `class ${changeClass}`, 'checker: doc-gap alert');
  if (combined && changeClass === 'hotfix') {
    add('completion_report', 'REQUIRED', 'combined close requires a completion note', 'reviewer');
    add('batch_catalog', 'REQUIRED', 'combined close requires the catalog record', 'reviewer');
  }
  for (const [k, pred] of Object.entries(C.REQUIRED_IF || {})) if (pred(batch)) add(k, 'REQUIRED', 'predicate on the batch id', 'checker: doc-gap alert');
  if (planTable) {
    rows.push({ k: 'sprint_plan', where: `1-system-manual/SPRINT_TO_LIVE_PLAN.md, table "${planTable}" (the batch row: status + report link)`, status: 'REQUIRED', why: 'batch is a sprint row', grade: planGrade });
    if (!rows.some((r) => r.k === 'phase_19_plan')) rows.push({ k: 'phase_19_plan', where: where('phase_19_plan'), status: 'N/A', why: `a CONDITIONAL doc for class ${changeClass}; N/A because the running plan carries a sprint-row batch`, grade: 'ungraded' });
  }
  for (const k of Object.keys(C.LEDGER_ROWS || {})) rows.push({ k, where: 'the owning session task list (CC_<X>_SESSION_TASK_LIST.md), cited in the completion report', status: 'REQUIRED', why: 'Tier-1 ledger row, every class', grade: 'checker: ledger-row alert' });
  rows.push({ k: 'memory', where: 'MEMORY.md (shared) and the owner\'s MEMORY_<X>.md, both copies', status: 'REQUIRED', why: 'every class (Langston 1580703633945661483)', grade: 'ungraded: reviewer' });
  rows.push({ k: 'master_plan', where: '1-system-manual/MASTER_PLAN.md (the batch\'s item: status)', status: combined && !inMasterPlan ? 'N/A' : 'REQUIRED', why: combined && !inMasterPlan ? 'the batch has no item in MASTER_PLAN.md at entry' : 'the one order of work (KD-218)', grade: 'ungraded: reviewer' });
  for (const k of conditional) if (!(planTable && k === 'phase_19_plan')) add(k, 'CONDITIONAL', 'judge it: updated, or N/A with the reason', 'ungraded: reviewer');
  rows.push({ k: 'governance_exceptions', where: '1-system-manual/GOVERNANCE_EXCEPTIONS.md (a declared-open row)', status: combined && hasOpenDeclaration ? 'REQUIRED' : 'CONDITIONAL', why: 'only if the batch enters OBSERVATION on a progress report: the completion glob cannot match a *_PROGRESS_REPORT.md, so only the open row suspends the deadline', grade: 'ungraded: reviewer' });
  return rows;
}

export function closeDeclarationRows(text, batch) {
  return text.replace(/<!--[^]*?-->/g, '').split(/\r?\n/).flatMap((line) => {
    if (!line.startsWith('|')) return [];
    const [, filedAt, id, type, evidence] = line.split('|').map((cell) => cell.trim());
    return id === batch && (type === 'open' || type === 'open-retired') ? [{ filedAt, type, evidence }] : [];
  });
}
