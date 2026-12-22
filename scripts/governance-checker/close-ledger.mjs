import { governanceChecklistRows } from './close-checklist-rows.mjs';
import * as config from './config.mjs';

const HEADER = '| document | where | status | why | graded by | verdict (updated <sha> / N/A: reason) |';
const SEPARATOR = '|---|---|---|---|---|---|';

// Find the filled table in the report itself. A displayed example does not count.
function ledgerTables(report) {
  const tables = [];
  let fence = null;
  let table = null;
  for (const raw of report.replace(/<!--[^]*?(?:-->|$)/g, '').split(/\r?\n/)) {
    const line = raw.trimEnd();
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      continue;
    }
    if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) {
      fence = marker[1];
      table = null;
      continue;
    }
    if (line === HEADER) {
      table = [];
      tables.push(table);
    } else if (table && line.startsWith('|') && line.endsWith('|')) {
      table.push(line);
    } else {
      table = null;
    }
  }
  return tables;
}

// `recordState(key)` returns 'own', 'other' or 'unchanged' for a shared document, or null when the preview cannot read one.
// `contradictions` maps a row to the reason this batch cannot mark it N/A.
export function inspectCloseLedger({
  batch, changeClass, planTable, hasOpenDeclaration, inMasterPlan, report, scopePresent, auditPresent, recordState, contradictions = {},
}) {
  const tables = ledgerTables(report);
  if (tables.length !== 1 || tables[0][0] !== SEPARATOR) {
    return ['ledger: expected one filled governance checklist in the completion artifact'];
  }
  const expected = new Map(governanceChecklistRows(config, {
    batch, changeClass, planTable, combined: true, hasOpenDeclaration, inMasterPlan,
  }).map((row) => [row.k, row.status]));

  const errors = [];
  const seen = new Set();
  for (const line of tables[0].slice(1)) {
    const cells = line.slice(1, -1).split(/(?<!\\)\|/).map((cell) => cell.trim());
    const [key, , status, , , verdict] = cells;
    if (cells.length !== 6 || seen.has(key) || !expected.has(key)) {
      errors.push(`ledger: unexpected, malformed or duplicate row ${key || '(unnamed)'}`);
      continue;
    }
    seen.add(key);
    const obligation = expected.get(key);
    if (status !== obligation) errors.push(`ledger: ${key} must be marked ${obligation}`);
    if (/^BLOCKED\b/i.test(verdict)) {
      errors.push(`ledger: ${key} remains blocked`);
      continue;
    }
    if (/^N\/A\s*[:—-]\s*\S/i.test(verdict)) {
      if (obligation === 'REQUIRED') errors.push(`ledger: ${key} cannot be marked N/A`);
      else if (/^N\/A\s*[:—-]\s*(?:not applicable|n\/a)[.!]?$/i.test(verdict)) {
        errors.push(`ledger: ${key} needs a checkable N/A reason`);
      } else if (obligation === 'CONDITIONAL' && contradictions[key]) {
        errors.push(`ledger: ${key} is marked N/A but ${contradictions[key]}`);
      }
      continue;
    }
    if (!/^(?:updated\s+|✅\s+)\S/i.test(verdict) || obligation === 'N/A') {
      errors.push(`ledger: ${key} needs a supported verdict`);
      continue;
    }
    if ((key === 'scope' && !scopePresent) || (key === 'pre_audit' && !auditPresent)) {
      errors.push(`ledger: ${key} is missing for ${batch}`);
    }
    const state = recordState(key);
    if (state === 'unchanged') errors.push(`ledger: ${key} has no change in the close candidate`);
    if (state === 'other') errors.push(`ledger: ${key} changed in the close candidate, but no changed record names ${batch}`);
  }
  for (const key of expected.keys()) {
    if (!seen.has(key)) errors.push(`ledger: missing ${key} row`);
  }
  return errors;
}
