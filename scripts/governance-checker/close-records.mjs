// B-CLOSE-MERGE, KD-243. A shared document changing is not evidence that THIS batch's record changed.
// Attribute each added passage to the record it sits in, then to a batch.
import { deMark, idsInCell, planRowsByBatch, presprintRows } from './checker.mjs';
import { batchIdToFileRegex } from './config.mjs';

// Documents made of one record per batch: a passage inside another batch's record never counts.
// In every other document a passage may sit under a component, issue or section heading, so naming the batch is the evidence.
const ONE_RECORD_PER_BATCH = new Set(['phase_history', 'changes_and_fixes', 'batch_catalog', 'deleted_log']);

const isParent = (owner, batch) => /^P\d/.test(owner) && batch.startsWith(owner) && /^[.a-z]/i.test(batch.slice(owner.length));
const HEADING = /^#{1,6} /;

// Every document that carries batch ids. A sibling known to none of these is not recognized.
export const KNOWN_ID_PATHS = ['BATCH_CATALOG', 'SPRINT_TO_LIVE_PLAN', 'MASTER_PLAN', 'PHASE_19_PLAN', 'RUNNING_ISSUES']
  .map((name) => `1-system-manual/${name}.md`).concat('Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md');

// File names keep separator-led suffixes, so `B-TOKEN-WATCH` also matches `B_TOKEN_WATCH_AUTH_SCOPE.md`.
// Drop each file that a longer known batch id claims.
export function withoutSiblingFiles(batch, names, knownText) {
  const own = batchIdToFileRegex(batch);
  const siblings = idsInCell(knownText).filter((id) => id !== batch && own.test(id)).map(batchIdToFileRegex);
  return names.filter((name) => !siblings.some((sibling) => sibling.test(name)));
}

// Runs of consecutive added lines, as [first, last] line numbers in the new file, from `git diff -U0`.
function addedRuns(diff) {
  return [...diff.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].flatMap(([, start, count]) => {
    const length = count === undefined ? 1 : Number(count);
    return length ? [[Number(start), Number(start) + length - 1]] : [];
  });
}

export function recordChange({ key, batch, diff, text }) {
  // The exact id, or the exact id at the head of one of its own file names. `B-GOV` never owns a `B-GOV-INTEGRITY-2` record.
  const ownFile = new RegExp(`(?<![A-Za-z0-9])${batch.replace(/[-_.]/g, '[-_.]')}_(?:COMPLETION|PROGRESS|SCOPE|PRE_?AUDIT)`, 'i');
  const names = (passage) => idsInCell(passage).includes(batch) || ownFile.test(passage);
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
    if (names(record)) return true;
    if (!names(body)) return false;
    const owners = idsInCell(record);
    // A sub-batch may be written inside its parent's record (P19-B8.5a under P19-B8.5).
    return !ONE_RECORD_PER_BATCH.has(key) || !owners.length || owners.some((owner) => isParent(owner, batch));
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

// Issues still OPEN whose latest HOME line names the batch. A close that leaves a homed one untouched orphans it.
// The first id on the line is the home. A later id is usually its neighbour in the queue ("placed after B-YY"),
// sometimes a second leg, so it is returned with `homed: false` for the reviewer to read.
export function openIssuesHomedAt(text, batch) {
  return text.split(/(?=^### #\d+ )/m).flatMap((record) => {
    const [, number, state] = /^### #(\d+) (\S+)/.exec(record) ?? [];
    const line = [...record.matchAll(/HOME:(?!.*HOME:)(.*)/g)].at(-1)?.[1] ?? '';
    // Some homes are written in file form (`B_AMR_INPUT_INTEGRITY_ARC`). A file name is not a home.
    const ids = idsInCell(line.replace(/\bB_[A-Z0-9_]+(?![\w]|\.\w)/g, (id) => id.replaceAll('_', '-')));
    return state === 'OPEN' && ids.includes(batch) ? [{ number, record, homed: ids[0] === batch }] : [];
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
      if (!depth && heading[1].length > 1 && /criteri|pre-?regist/i.test(line)) depth = heading[1].length;
    } else if (depth && line.trim()) lines.push(line.trim());
  }
  return lines;
}
