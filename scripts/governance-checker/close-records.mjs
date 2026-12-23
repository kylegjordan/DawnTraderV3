// B-CLOSE-MERGE, KD-243. A shared document changing is not evidence that THIS batch's record changed.
// Attribute each added passage to the record it sits in, then to a batch.
import { deMark, planRowsByBatch, presprintRows } from './checker.mjs';
import { batchIdToFileRegex, extractBatchId } from './config.mjs';

// Documents made of one record per batch: a passage inside another batch's record never counts.
// In every other document a passage may sit under a component, issue or section heading, so naming the batch is the evidence.
const ONE_RECORD_PER_BATCH = new Set(['phase_history', 'changes_and_fixes', 'batch_catalog', 'deleted_log']);

const isParent = (owner, batch) => /^P\d/.test(owner) && batch.startsWith(owner) && /^[.a-z]/i.test(batch.slice(owner.length));
const HEADING = /^#{1,6} /;

// Runs of consecutive added lines, as [first, last] line numbers in the new file, from `git diff -U0`.
function addedRuns(diff) {
  return [...diff.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].flatMap(([, start, count]) => {
    const length = count === undefined ? 1 : Number(count);
    return length ? [[Number(start), Number(start) + length - 1]] : [];
  });
}

export function recordChange({ key, batch, diff, text }) {
  const names = batchIdToFileRegex(batch);
  const lines = text.split(/\r?\n/);
  const passages = [];
  for (const [first, last] of addedRuns(diff)) {
    let heading = '';
    for (let i = first - 1; i >= 0; i--) if (HEADING.test(lines[i - 1] ?? '')) { heading = lines[i - 1]; break; }
    let block = [];
    const flush = (record = heading) => { if (block.some((line) => line.trim())) passages.push({ record, body: block.join('\n') }); block = []; };
    for (const line of lines.slice(first - 1, last)) {
      if (HEADING.test(line)) { flush(); heading = line; block.push(line); }
      else if (line.startsWith('|')) { flush(); block = [line]; flush(line); }
      else block.push(line);
    }
    flush();
  }
  const owns = ({ record, body }) => {
    if (names.test(record)) return true;
    if (!names.test(body)) return false;
    const owner = extractBatchId(record);
    // A sub-batch may be written inside its parent's record (P19-B8.5a under P19-B8.5).
    return !ONE_RECORD_PER_BATCH.has(key) || !owner || isParent(owner, batch);
  };
  return { passages: passages.length, own: passages.filter(owns).length };
}

// The plan rows a batch owns, and its observation rows. A line that only mentions the batch is not a row.
export function ownedPlanRows(plan, batch) {
  const sprint = planRowsByBatch(plan).rows.get(batch);
  const presprint = presprintRows(plan).items.filter((row) => row.ids.includes(batch) && !row.planRow);
  return {
    owned: [
      ...(sprint?.s4 ?? []).map((row) => ({ ...row, location: `§4 row ${row.rowNo}` })),
      ...presprint.map((row) => ({ ...row, location: `§0a ${deMark(row.stage)} item ${deMark(row.order)}`, report: row.waitingOn })),
    ],
    observation: sprint?.s5 ?? [],
  };
}

// Issues still OPEN whose latest HOME line names the batch. A close that leaves one untouched orphans it.
export function openIssuesHomedAt(text, batch) {
  return text.split(/(?=^### #\d+ )/m).flatMap((record) => {
    const [, number, state] = /^### #(\d+) (\S+)/.exec(record) ?? [];
    const home = [...record.matchAll(/HOME: *`?([A-Za-z0-9][A-Za-z0-9._-]*)/g)].at(-1)?.[1].replace(/[.-]+$/, '');
    return state === 'OPEN' && home === batch ? [{ number, record }] : [];
  });
}

// The text a progress report registered as its close criterion before the data arrived.
export function criterionLines(text) {
  const lines = [];
  let depth = 0, fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^(#{1,6})\s/.exec(line);
    if (heading) {
      if (heading[1].length <= depth) depth = 0;
      if (!depth && heading[1].length > 1 && /criteri/i.test(line) && /pre-?regist/i.test(line)) depth = heading[1].length;
    } else if (depth && line.trim()) lines.push(line.trim());
  }
  return lines;
}
