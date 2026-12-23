// Shared row definitions for the printable checklist and combined-close preview.
export const TIER_LEDGER_PATH = '.claude/skills/workflow-10-governance/SKILL.md';
export const COMBINED_HEADER = '| document | where | status | why | graded by | verdict (✅ what changed / N/A: fact about this diff / BLOCKED: reference) |';

// Tier-ledger rows whose document is not a path in config DOCS.
const NAMED_ROWS = [
  [/^the batch SCOPE$/, 'scope'], [/^the batch PRE_AUDIT$/, 'pre_audit'], [/^the COMPLETION_REPORT$/, 'completion_report'],
  [/SPRINT_TO_LIVE_PLAN\.md$/, 'sprint_plan'], [/^MASTER_PLAN\.md$/, 'master_plan'], [/^shared MEMORY\.md/, 'memory'],
  [/^THE FOUR SESSION TASK LISTS$/, 'task_lists'], [/^Langston.s .*MEMORY\.md$/, 'langston_memory'], [/^the Observation column/, 'observation_column'],
];

// The tier ledger is the only document list. Read its rows from the skill rather than keeping a second list here.
export function tierLedgerRows(C, text) {
  const lines = text.split(/\r?\n/), isRow = (line) => /^\| \*\*T[12]\*\* \|/.test(line);
  const start = lines.findIndex((line) => line.startsWith('| # | document | WHEN IT APPLIES |')) + 2;
  const table = start > 1 ? lines.slice(start, lines.indexOf('', start)) : [];
  // A row that no longer reads as a row would drop its document from every checklist without a word.
  const broken = table.find((line) => !isRow(line)) ?? (lines.filter(isRow).length > table.length ? 'a row outside the table' : undefined);
  if (broken !== undefined) throw new Error(`the tier ledger in ${TIER_LEDGER_PATH} has a line that is not a T1 or T2 row: ${broken.slice(0, 80)}`);
  const rows = table.map((line) => {
    const [tier, document, when] = line.slice(1, -1).split(/(?<!\\)\|/).map((cell) => cell.trim());
    const name = document.replace(/[*`★]/g, '').split(' — ')[0].trim();
    const path = Object.entries(C.DOCS).find(([, doc]) => doc.path?.split('/').at(-1) === name)?.[0];
    const k = path ?? NAMED_ROWS.find(([pattern]) => pattern.test(name))?.[1] ?? name.toLowerCase().replace(/\.md\b/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return { k, tier: tier.replace(/\*/g, ''), name, when, files: [...document.matchAll(/`([^`]+(?:\.md|\/))`/g)].map(([, file]) => file) };
  });
  if (!rows.length || new Set(rows.map((row) => row.k)).size !== rows.length) throw new Error(`the tier ledger in ${TIER_LEDGER_PATH} is missing or repeats a document`);
  return rows;
}

export function governanceChecklistRows(C, { batch, changeClass, planTable, planGrade, combined = false, hasOpenDeclaration = false, inMasterPlan = true, tierLedger = [] }) {
  const { required, conditional } = C.CLASS_DOCSET[changeClass];
  // An empty table name is still a sprint row: its first mention sits above the first `## ` heading.
  const sprint = planTable !== undefined;
  const rows = [];
  const where = (k) => { const d = C.DOCS[k]; return d ? (d.path || `${d.dir}/ (file named for the batch)`) : k; };
  const add = (k, status, why, grade) => { if (!rows.some((r) => r.k === k)) rows.push({ k, where: where(k), status, why, grade }); };
  for (const k of required) add(k, 'REQUIRED', `class ${changeClass}`, 'checker: doc-gap alert');
  if (combined && changeClass === 'hotfix') {
    add('completion_report', 'REQUIRED', 'combined close requires a completion note', 'reviewer');
    add('batch_catalog', 'REQUIRED', 'combined close requires the catalog record', 'reviewer');
  }
  for (const [k, pred] of Object.entries(C.REQUIRED_IF || {})) if (pred(batch)) add(k, 'REQUIRED', 'predicate on the batch id', 'checker: doc-gap alert');
  if (sprint) {
    rows.push({ k: 'sprint_plan', where: `1-system-manual/SPRINT_TO_LIVE_PLAN.md, table "${planTable}" (the batch row: status + report link)`, status: 'REQUIRED', why: 'batch is a sprint row', grade: planGrade });
    if (!rows.some((r) => r.k === 'phase_19_plan')) rows.push({ k: 'phase_19_plan', where: where('phase_19_plan'), status: 'N/A', why: `a CONDITIONAL doc for class ${changeClass}; N/A because the running plan carries a sprint-row batch`, grade: 'ungraded' });
  }
  for (const k of Object.keys(C.LEDGER_ROWS || {})) rows.push({ k, where: 'the owning session task list (CC_<X>_SESSION_TASK_LIST.md), cited in the completion report', status: 'REQUIRED', why: 'Tier-1 ledger row, every class', grade: 'checker: ledger-row alert' });
  rows.push({ k: 'memory', where: 'MEMORY.md (shared) and the owner\'s MEMORY_<X>.md, both copies', status: 'REQUIRED', why: 'every class (Langston 1580703633945661483)', grade: 'ungraded: reviewer' });
  rows.push({ k: 'master_plan', where: '1-system-manual/MASTER_PLAN.md (the batch\'s item: status)', status: combined && !inMasterPlan ? 'N/A' : 'REQUIRED', why: combined && !inMasterPlan ? 'the batch has no item in MASTER_PLAN.md at entry' : 'the one order of work (KD-218)', grade: 'ungraded: reviewer' });
  for (const k of conditional) if (!(sprint && k === 'phase_19_plan')) add(k, 'CONDITIONAL', 'judge it: updated, or N/A with the reason', 'ungraded: reviewer');
  rows.push({ k: 'governance_exceptions', where: '1-system-manual/GOVERNANCE_EXCEPTIONS.md (a declared-open row)', status: combined && hasOpenDeclaration ? 'REQUIRED' : 'CONDITIONAL', why: 'only if the batch enters OBSERVATION on a progress report: the completion glob cannot match a *_PROGRESS_REPORT.md, so only the open row suspends the deadline', grade: 'ungraded: reviewer' });
  if (combined) for (const { k, tier, name, when } of tierLedger) {
    const status = k === 'langston_memory' ? 'REQUIRED' : 'CONDITIONAL';
    const trigger = when.length > 160 ? `${when.slice(0, 160).replace(/\\?\|?[^\s]*$/, '').trim()} …` : when;
    if (!rows.some((r) => r.k === k)) rows.push({ k, where: name, status, why: `${tier}: ${trigger.replace(/[*`]/g, '')}`, grade: 'ungraded: reviewer' });
  }
  return rows;
}

export function closeDeclarationRows(text, batch) {
  return text.replace(/<!--[^]*?-->/g, '').split(/\r?\n/).flatMap((line) => {
    if (!line.startsWith('|')) return [];
    const [, filedAt, id, type, evidence] = line.split('|').map((cell) => cell.trim());
    return id === batch && (type === 'open' || type === 'open-retired') ? [{ filedAt, type, evidence }] : [];
  });
}
