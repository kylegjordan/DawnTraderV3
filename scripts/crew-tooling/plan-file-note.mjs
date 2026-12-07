#!/usr/bin/env node
// B-PM-DISCIPLINE OBJ-7 (PM Claude, 2026-12-07): a one-line reminder when a session reads one of the
// two OLD plan files, so nobody takes the order of work from them. MASTER_PLAN.md is the one order
// (KD-218). Design: B_PM_DISCIPLINE_PRE_AUDIT.md §4.5 (Langston PROCEED 53c5ee4cd).
//
// Used by two hooks, both WARN-ONLY and FAIL-OPEN:
//   - guard-measurement-shape.mjs (PreToolUse Bash): the command text;
//   - warn-plan-file.mjs (PreToolUse Read|Grep): the file or folder path.
// Each note is shown once per session (warn-dedupe kinds below) until the next compaction.
// Codex runs no Claude hooks: it reaches the same note through the banner at the top of each file.
//
//   node scripts/crew-tooling/plan-file-note.mjs --self-test

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const NOTES = [
  {
    kind: 'plan-note-p19',
    test: /PHASE_19_PLAN/i,
    say: 'PHASE_19_PLAN.md is flipping to history (#1126): finish in-flight rows there; the order of work is MASTER_PLAN.md (KD-218).',
  },
  {
    kind: 'plan-note-s2l',
    test: /SPRINT_TO_LIVE_PLAN/i,
    say: 'SPRINT_TO_LIVE_PLAN.md holds row detail and you update your row at close; the order of work is MASTER_PLAN.md (KD-218).',
  },
];

// Returns the notes whose file is named in `text`. Never throws.
export function planFileNote(text) {
  try {
    const s = typeof text === 'string' ? text : '';
    return s ? NOTES.filter((n) => n.test.test(s)) : [];
  } catch { return []; }
}

function selfTest() {
  const kinds = (t) => planFileNote(t).map((n) => n.kind).join(',');
  const cases = [
    ['cat 1-system-manual/PHASE_19_PLAN.md', 'plan-note-p19'],
    ['C:\\DawnTraderV3-pm\\1-system-manual\\SPRINT_TO_LIVE_PLAN.md', 'plan-note-s2l'],
    ['grep x 1-system-manual/MASTER_PLAN.md', ''],
    ['cat README.md', ''],
    [undefined, ''],
    ['diff PHASE_19_PLAN.md SPRINT_TO_LIVE_PLAN.md', 'plan-note-p19,plan-note-s2l'],
  ];
  const bad = cases.filter(([t, want]) => kinds(t) !== want);
  console.log(bad.length ? `SELF-TEST FAIL|${JSON.stringify(bad)}` : `SELF-TEST PASS|${cases.length} cases`);
  return bad.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = process.argv.includes('--self-test') ? selfTest() : 0;
}
