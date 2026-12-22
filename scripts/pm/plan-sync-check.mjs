#!/usr/bin/env node
// PM hourly plan-sync check: each building session's actual position against the one canonical order in
// 1-system-manual/MASTER_PLAN.md section 2 (one "### <session>" part per session).
//
// Checks per session:
//   1 extract batch ids (B-[A-Z0-9-]+) and plan rows (row N / rows N) named in the master-plan part
//   2 extract the current batch/row from each workflow STEP line of the session's MEMORY file
//   3 PLAN-DRIFT if a POSITION batch has none of its ids/rows anywhere in the master-plan part AND no row in
//     section 3 (interrupted/open batches); 3p if it is parked in section 3 but its return point is OWED
//     (a parked batch with a recorded return point is legitimate and prints nothing)
//   4 PLAN-DRIFT if the task-list working-order section orders items differently from the part. Each numbered
//     list line or numbered table row is ONE item, named by the ids in its first 80 characters (an id mentioned
//     later in passing, e.g. "returns the cost shared with rows 112-113", does not name the item). A task item
//     matches the first plan item that shares its leading id, or whose leading id it carries ("Row 19 B-X" in one
//     file and "B-X" in the other is the same item). Drift = the matched plan positions are not in rising order.
//   5 PLAN-DRIFT if the task list never mentions MASTER_PLAN.md
//
// OUTPUT: PLAN-DRIFT|<alias>|<check#>|<detail> per finding; COUNT|<sessions checked>|<findings> last.
// Any unreadable/unparseable input prints CHECK FAILED|<reason>, exit 2 — never "no drift".
// Reads origin/migration/aws-supabase via git show after `git fetch -q`; --worktree reads the working tree.
// --self-test runs built-in fixtures.
//
// CANNOT SEE: whether a POSITION line is current or history (older/closed lines are skipped by a text rule:
// "(older)", or "STEP: 11 of 11" with CONFIRMED/DONE/closed); a position that is named only by an issue number;
// an id the plan part writes without a B- prefix or "row" (e.g. bare "5h1" or "2a0j" is not extracted).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const REF = 'origin/migration/aws-supabase';
const PLAN = '1-system-manual/MASTER_PLAN.md';
const SESSIONS = [
  { alias: 'CC-A', heading: /^###\s+OLD Claude/i, task: '1-system-manual/CC_A_SESSION_TASK_LIST.md', mem: '.claude/memory/MEMORY_CC_A.md' },
  { alias: 'CC-B', heading: /^###\s+NEW Claude/i, task: '1-system-manual/CC_B_SESSION_TASK_LIST.md', mem: '.claude/memory/MEMORY_CC_B.md' },
  { alias: 'CC-C', heading: /^###\s+ANALYST Claude/i, task: '1-system-manual/CC_C_SESSION_TASK_LIST.md', mem: '.claude/memory/MEMORY_CC_C.md' },
  { alias: 'CC-INFRA', heading: /^###\s+Infra Claude/i, task: '1-system-manual/CC_INFRA_SESSION_TASK_LIST.md', mem: '.claude/memory/MEMORY_CC_INFRA.md' },
];
const ORDER_HEADING = /^##\s.*(WORKING ORDER|CURRENT ORDER|CALIBRATION-FIRST ORDER)/;

class Fail extends Error {}

export function ids(text) {
  const out = [];
  const re = /\bB-[A-Z0-9]+(?:-[A-Z0-9]+)*|\brows?\s+\**(\d+[a-z]?\d?)/gi;
  let m;
  while ((m = re.exec(text))) {
    const k = m[1] ? `row ${m[1].toLowerCase()}` : m[0].toUpperCase();
    if (/^B-/.test(k) && k !== m[0]) continue; // lowercase "b-..." is prose, not an id
    out.push(k);
  }
  return out;
}
const uniq = (a) => [...new Set(a)];

// the ordered items of a section: one per numbered list line ("3. ...") or numbered table row ("| 3 | ...")
export function items(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(?:\d+\.\s|\|\s*\d+\s*\|)/.exec(line);
    if (!m) continue;
    const head = uniq(ids(line.slice(m[0].length, m[0].length + 80)));
    if (head.length) out.push({ lead: head[0], set: new Set(head), text: line.slice(m[0].length, m[0].length + 50).trim() });
  }
  return out;
}

// the plan position of each task item that matches a plan item, in task order
export function matchedOrder(taskItems, planItems) {
  const seq = [];
  for (const t of taskItems) {
    const k = planItems.findIndex((p) => p.set.has(t.lead) || t.set.has(p.lead));
    if (k >= 0 && !seq.some((x) => x.k === k)) seq.push({ k, lead: t.lead });
  }
  return seq;
}

// a row id also counts as present when the part writes it bare, e.g. "2a `B-X` (9j)"
const rowBare = (body, id) => id.startsWith('row ') && new RegExp(`(^|[^0-9a-z])${id.slice(4)}([^0-9a-z]|$)`, 'i').test(body);

export function planPart(plan, heading) {
  const lines = plan.split(/\r?\n/);
  let s = lines.findIndex((l) => l.startsWith('## 2.'));
  if (s < 0) throw new Fail('MASTER_PLAN section 2 not found');
  let e = lines.findIndex((l, i) => i > s && /^##\s/.test(l) && !/^###/.test(l));
  if (e < 0) e = lines.length;
  const sec = lines.slice(s, e);
  const h = sec.findIndex((l) => heading.test(l));
  if (h < 0) throw new Fail(`MASTER_PLAN section 2 part ${heading} not found`);
  let t = sec.findIndex((l, i) => i > h && /^###\s/.test(l));
  if (t < 0) t = sec.length;
  const body = sec.slice(h + 1, t).join('\n');
  if (!ids(body).length) throw new Fail(`MASTER_PLAN part ${heading} names no batch id or row (unparseable)`);
  return body;
}

// section 3 rows: { ids, owed } per table row of "## 3." (the interrupted/open batches and their return points)
export function parkedRows(plan) {
  const lines = plan.split(/\r?\n/);
  const s = lines.findIndex((l) => l.startsWith('## 3.'));
  if (s < 0) throw new Fail('MASTER_PLAN section 3 not found');
  let e = lines.findIndex((l, i) => i > s && /^##\s/.test(l));
  if (e < 0) e = lines.length;
  return lines.slice(s, e).filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).map((l) => {
    const cells = l.split('|').slice(1, -1);
    return { ids: uniq(ids(cells.slice(1, -1).join(' '))), owed: /OWED/.test(cells[cells.length - 1] || '') };
  }).filter((r) => r.ids.length);
}

export function positions(mem) {
  const out = [];
  for (const line of mem.split(/\r?\n/)) {
    const m = /STEP:\s*(\d+) of (10|11)\b/.exec(line);
    if (!m) continue;
    if (/\(older\)/i.test(line)) continue;
    if (m[2] === '11' && m[1] === '11' && /CONFIRMED|DONE|closed/i.test(line)) continue;
    const suffix = line.slice(m.index + m[0].length);
    if (m[2] === '10' && m[1] === '10' && /^\**\s*(?:[·—:.-]\s*)?\**(?:CONFIRMED|DONE|CLOSED)\b/i.test(suffix)) continue;
    const before = line.slice(Math.max(0, m.index - 220), m.index);
    const after = line.slice(m.index, m.index + 40);
    const found = uniq(ids(before + ' ' + after));
    out.push({ step: m[1], ids: found, text: line.slice(0, 90) });
  }
  return out;
}

export function orderSection(task) {
  const lines = task.split(/\r?\n/);
  const s = lines.findIndex((l) => ORDER_HEADING.test(l));
  if (s < 0) throw new Fail('task list has no WORKING ORDER / CURRENT ORDER section');
  let e = lines.findIndex((l, i) => i > s && /^##\s/.test(l) && !/^###/.test(l));
  if (e < 0) e = lines.length;
  return lines.slice(s + 1, e).join('\n');
}

export function checkSession(alias, planBody, task, mem, parked = []) {
  const f = [];
  const planIds = uniq(ids(planBody));
  const planSet = new Set(planIds);
  const pos = positions(mem);
  if (!pos.length) f.push(`PLAN-DRIFT|${alias}|2|no workflow STEP position line found in the memory file`);
  else if (!pos.some((p) => p.ids.length)) f.push(`PLAN-DRIFT|${alias}|2|${pos.length} STEP lines, none names a batch id or row`);
  for (const p of pos) {
    if (!p.ids.length) continue; // a line naming no id cannot be compared; flagged only when ALL lines are such
    if (p.ids.some((i) => planSet.has(i) || rowBare(planBody, i))) continue;
    const row = parked.find((r) => r.ids.some((i) => p.ids.includes(i)));
    if (!row) f.push(`PLAN-DRIFT|${alias}|3|position ${p.ids.join('/')} (STEP ${p.step}) is in neither the master-plan part nor section 3`);
    else if (row.owed) f.push(`PLAN-DRIFT|${alias}|3p|position ${p.ids.join('/')} (STEP ${p.step}) is parked in section 3 with its return point OWED`);
  }
  const seq = matchedOrder(items(orderSection(task)), items(planBody));
  const ks = seq.map((x) => x.k);
  if (ks.some((k, i) => i > 0 && k < ks[i - 1])) {
    f.push(`PLAN-DRIFT|${alias}|4|task-list order [${seq.map((x) => `${x.lead}=plan#${x.k + 1}`).join(', ')}] is not the plan order`);
  }
  if (!/MASTER_PLAN\.md/.test(task)) f.push(`PLAN-DRIFT|${alias}|5|task list does not point to MASTER_PLAN.md`);
  return f;
}

function selfTest() {
  const plan = '## 2. Order\n### OLD Claude (CC-A)\n1. Row 19 `B-ONE` x\n2. `B-TWO` y\n3. Row 152 `B-THREE`\n### NEW Claude (CC-B)\n1. `B-N`\n## 3. x\n';
  const part = planPart(plan, /^###\s+OLD Claude/i);
  const goodTask = '# t\n> see MASTER_PLAN.md\n## 000. CURRENT ORDER\n1. B-ONE first\n2. B-TWO then\n3. row 152\n## 1. other\nB-THREE\n';
  const goodMem = '- B-TWO · STEP: 3 of 11\n- row 152 B-THREE STEP: 2 of 11\n- B-OLDGONE STEP: 11 of 11 CONFIRMED\n';
  let bad = 0;
  const expect = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} (got ${got}, want ${want})`); };
  const has = (f, n) => f.some((x) => x.split('|')[2] === String(n));
  const good = checkSession('CC-A', part, goodTask, goodMem);
  expect('good case silent', good.length, 0);
  const mixed = positions([
    '- B-ONE STEP: 10 of 11',
    '- B-OLDGONE STEP: 11 of 11 CONFIRMED',
    '- B-TWO STEP: 9 of 10',
    '- B-THREE STEP: 10 of 10 · awaiting close review, CI DONE',
    '- B-NEWGONE **STEP: 10 of 10** — **CLOSED**',
  ].join('\n'));
  expect('old and new in-flight positions remain visible', JSON.stringify(mixed.map((p) => [p.ids[0], p.step])),
    JSON.stringify([['B-ONE', '10'], ['B-TWO', '9'], ['B-THREE', '10']]));
  expect('check3 fires', has(checkSession('CC-A', part, goodTask, '- B-ZZZ STEP: 4 of 11\n'), 3), true);
  const pk = parkedRows('## 3. x\n| s | b | at | rp |\n|---|---|---|---|\n| OLD | `B-ZZZ` | Step 4 | **OWED** |\n| OLD | `B-YYY` | Step 2 | OLD item 3 |\n## 4. y\n');
  expect('parked rows parsed', pk.length, 2);
  expect('check3p fires for OWED park', has(checkSession('CC-A', part, goodTask, '- B-ZZZ STEP: 4 of 11\n', pk), '3p'), true);
  expect('parked with return point silent', checkSession('CC-A', part, goodTask, goodMem + '- B-YYY STEP: 2 of 11\n', pk).length, 0);
  expect('check4 fires', has(checkSession('CC-A', part, '> MASTER_PLAN.md\n## 0. WORKING ORDER\n1. B-TWO\n2. B-ONE\n3. B-THREE\n', goodMem), 4), true);
  expect('check4 table rows fire', has(checkSession('CC-A', part, '> MASTER_PLAN.md\n## 0. WORKING ORDER\n| 1 | Row 152 x |\n| 2 | Row 19 y |\n', goodMem), 4), true);
  expect('passing mention is not an item', checkSession('CC-A', part, '> MASTER_PLAN.md\n## 0. WORKING ORDER\n1. Row 19 x, shares cost with row 152\n2. **Row 152** z\n', goodMem).length, 0);
  expect('bare row in plan counts', checkSession('CC-A', '1. `B-Q` (9j)\n', '> MASTER_PLAN.md\n## 0. CURRENT ORDER\n1. B-Q\n', '- row 9j STEP: 5 of 11\n').length, 0);
  expect('check5 fires', has(checkSession('CC-A', part, '## 0. CURRENT ORDER\nB-ONE B-TWO row 152\n', goodMem), 5), true);
  expect('check2 fires', has(checkSession('CC-A', part, goodTask, '- no id here STEP: 4 of 11\n'), 2), true);
  let failed = false;
  try { orderSection('# no order heading'); } catch (e) { failed = e instanceof Fail; }
  expect('missing order section fails', failed, true);
  failed = false;
  try { planPart('## 2. x\n### OLD Claude\nprose only\n', /^###\s+OLD Claude/i); } catch (e) { failed = e instanceof Fail; }
  expect('unparseable plan part fails', failed, true);
  console.log(bad ? `SELF-TEST FAILED|${bad}` : 'SELF-TEST PASSED');
  process.exit(bad ? 1 : 0);
}

function reader(worktree) {
  if (!worktree) {
    const r = spawnSync('git', ['-C', REPO, 'fetch', '-q'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    if (r.status !== 0) throw new Fail(`git fetch failed (exit ${r.status})`);
  }
  return (p) => {
    if (worktree) {
      try { return readFileSync(join(REPO, p), 'utf8'); } catch (e) { throw new Fail(`cannot read ${p}: ${e.code || e.message}`); }
    }
    const r = spawnSync('git', ['-C', REPO, 'show', `${REF}:${p}`], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'inherit'] });
    if (r.status !== 0 || !r.stdout) throw new Fail(`git show ${REF}:${p} failed (exit ${r.status})`);
    return r.stdout;
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) return selfTest();
  try {
    const read = reader(args.includes('--worktree'));
    const plan = read(PLAN);
    const out = [];
    const parked = parkedRows(plan);
    for (const s of SESSIONS) out.push(...checkSession(s.alias, planPart(plan, s.heading), read(s.task), read(s.mem), parked));
    for (const l of out) console.log(l);
    console.log(`COUNT|${SESSIONS.length}|${out.length}`);
  } catch (e) {
    console.log(`CHECK FAILED|${e instanceof Fail ? e.message : e.stack || e}. This is NOT "no drift".`);
    process.exit(2);
  }
}
main();
