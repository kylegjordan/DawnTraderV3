#!/usr/bin/env node
// B-CI-SPLIT-SLOW-TESTS P-2 (r2, Langston): the generator of the CI command fence's frozen list.
//
// It never reads the workflow it is about to fence. It reads the PARENT ref's workflow out of git, applies the
// batch's declared moves BY EXACT COMMAND STRING, and writes the list. The fence then compares the new workflow
// against that list. So a command dropped, duplicated or mis-placed while editing ci.yml is red, because the list
// was derived from the workflow as it stood before the edit, not from the edit.
//
// A move names one command, the job it goes to, and its tally; the moved record takes the target job with no job `if:`
// and no step `if:` (pre-audit P-1: the new jobs carry neither). Each move must match EXACTLY ONE record of the
// parent, or the generator refuses: a command that is missing, or present twice, has no unambiguous destination.
// The tally (Langston ruling (A), 1585273037450903614) is the ONE change a move may make to its command: the moved
// record's command becomes `<parent command> | python3 scripts/crew-tooling/ci-tally-check.py <tally>`, where
// <tally> is `suite` or `mutants <harness path>` (pre-audit P-3). The runner part stays the exact parent string, so
// a dropped, duplicated or mis-placed runner is still red, and so is a missing or altered tally pipe. A move row is
// validated before it generates anything: three tab-free strings, and a tally of exactly one of those shapes.
// The third shape is the word `none` (P-10, Langston gate R5 1587110884411449385): the moved record keeps the parent
// command UNCHANGED, for a runner whose last line the tally check cannot read (the P10 suite prints "PASS n FAIL n
// SKIP n", its serial mutant runner "n mutants, n not killed"). It is a declared word, not an empty field, so a
// dropped tally still refuses; and a bare move whose command later gains a pipe is red, like any other drift.
// The parent's `@needs` records (R1 finding 2) are carried through unchanged: no move or add changes a job's needs:,
// and the new jobs declare none, so a needs: added to any job is red.
// ADDS are commands the batch introduces (the fence's own step, the tally checks of P-3); they are declared here,
// reviewed with this file, and appended as written.
//
// Usage: node scripts/crew-tooling/ci-command-fence-gen.mjs --parent <ref> [--out <path>] [--identity]
//   --identity applies no moves and no adds (the positive control: the list of the parent as it stands).
// Exit: 0 written · 2 refused (unreadable ref, a move that does not match exactly once, bad arguments).
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_LIST, DEFAULT_WORKFLOW, FenceError, extract, extractNeeds, key } from "./ci-command-fence.mjs";

// The move of pre-audit P-1, by exact command string as it stands in the storage step today, with each runner's tally.
export const TALLY_CHECK = "python3 scripts/crew-tooling/ci-tally-check.py";
export const MOVES = [
  ["python3 comms-infra/staging/tests/dt_sql_tests.py", "dt-sql-mutations", "suite"],
  ["python3 comms-infra/staging/tests/dt_sql_login_tests.py", "dt-sql-mutations", "suite"],
  ["python3 comms-infra/staging/tests/dt_sql_role_setup_tests.py", "dt-sql-mutations", "suite"],
  ["python3 comms-infra/staging/tests/dt_sql_mutations.py", "dt-sql-mutations", "mutants comms-infra/staging/tests/dt_sql_mutations.py"],
  ["python3 token-watch/tests/test_birthcap.py", "birthcap-mutations", "suite"],
  ["python3 token-watch/tests/mutate_birthcap.py", "birthcap-mutations", "mutants token-watch/tests/mutate_birthcap.py"],
  // P-10 (Langston gate R5): the P10 suite and its grader-driven mutants move together, bare
  ["python3 token-watch/tests/test_p10_measure.py", "p10-mutations", "none"],
  ["python3 token-watch/tests/mutate_p10_measure.py", "p10-mutations", "none"],
];

// Commands the cut-over introduces, as [job, jobIf, stepIf, cmd]. `set -o pipefail` opens each new job's run block
// (Langston condition 1, 1585273037450903614): a fenced line, so deleting it is red, where a `defaults: run: shell:`
// block is invisible to extract(); and fail-closed, since on a shell without the builtin the step errors. The fence's
// own step is added in the cut-over commit, with ci.yml, so this file is reviewed with the edit it fences.
export const ADDS = [
  ["dt-sql-mutations", "", "", "set -o pipefail"],
  ["birthcap-mutations", "", "", "set -o pipefail"],
  ["p10-mutations", "", "", "set -o pipefail"],
  // The fence's own step in Test Suite (P-2), with the proofs of the fence and of the tally check (P-3), so a change to
  // either tool is graded by CI, and the fence reads the workflow the run itself is executing.
  ["test", "", "${{ !cancelled() }}", "node scripts/crew-tooling/test-ci-command-fence.mjs"],
  ["test", "", "${{ !cancelled() }}", "python3 scripts/crew-tooling/test-ci-tally-check.py"],
  ["test", "", "${{ !cancelled() }}", "node scripts/crew-tooling/ci-command-fence.mjs"],
  // R1 finding 3 (Langston 1587126960520171671): ci-wait.sh's own self-test, which pins the seven-job REQ set and
  // its exit table, had no CI carrier; it runs against a fake gh, so it needs no network and no token.
  ["test", "", "${{ !cancelled() }}", "bash scripts/crew-tooling/chores/ci-wait-self-test.sh"],
];

// LATER: a command a LATER batch adds to the workflow after the cut-over, as [batch-id, job, jobIf, stepIf, cmd]. The
// list stays derived from the same parent, so the batch that edits ci.yml declares its line here, regenerates the list,
// and commits all three together; the fence then proves the edit added exactly the declared line and dropped none, and
// that batch's Step 4 reviews this row with its ci.yml hunk. Appended after ADDS, in the order written.
// Scope, stated: ADDS only. A later batch that DROPS or CHANGES a fenced command has no declared path here: the fence
// reads red, and that is the ruled behaviour (fail-closed; B-CI-SPLIT-SLOW-TESTS, Langston 1587207656190378155). Such a
// batch builds its own declared path, reviewed with its ci.yml hunk.
// Prune rule (Langston 1587194196308000951): when a later batch moves the parent
// past the commit that landed a LATER row, it deletes that row in the same commit. Left in, the list declares the
// command twice (once from the parent, once from the row) and the fence reads `FENCE MISSING want 2 got 1`.
export const LATER = [
  // B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 (Langston PROCEED 1587161038229602446): the last_seen trim suite, in Test Suite's
  // storage step beside the other P10 suites
  ["B-TOKEN-WATCH-FOLLOWUP-MEMORY", "test", "", "${{ !cancelled() }}", "python3 token-watch/tests/test_p10_last_seen_trim.py"],
  // P-11 adds the parser cases and mutants after the measured P-8 population closed.
  ["B-CI-SPLIT-SLOW-TESTS", "test", "", "${{ !cancelled() }}", "python3 scripts/test-obs-windows.py"],
  ["B-CI-SPLIT-SLOW-TESTS", "test", "", "${{ !cancelled() }}", "python3 scripts/test-obs-windows.py --mutate"],
];

/** Refuse a LATER row that is not [batch-id, job, jobIf, stepIf, cmd] as five tab-free strings with a batch id. */
export function checkLater(r) {
  if (!Array.isArray(r) || r.length !== 5 || r.some((f) => typeof f !== "string" || f.includes("\t")) || !/^[A-Z][A-Z0-9]*-[A-Z0-9-]+$/.test(r[0]) || r[4] === "")
    throw new FenceError(`later-batch add ${JSON.stringify(r)} is not [batch-id, job, jobIf, stepIf, cmd] as tab-free strings`);
  return r.slice(1);
}

const TALLY = /^(suite|mutants [^\s]+|none)$/;

/** Refuse a move row that is not [cmd, job, tally] as three tab-free strings with a well-formed tally. */
export function checkMove(m) {
  if (!Array.isArray(m) || m.length !== 3 || m.some((f) => typeof f !== "string" || f === "" || f.includes("\t")))
    throw new FenceError(`move ${JSON.stringify(m)} is not three non-empty tab-free strings [cmd, job, tally]`);
  if (!TALLY.test(m[2])) throw new FenceError(`move ${JSON.stringify(m)} has tally ${JSON.stringify(m[2])}, not "suite", "mutants <path>" or "none"`);
  return m;
}

/** Apply moves and adds to parent records; returns the list's keys in parent order, adds last. */
export function generate(parentText, moves = MOVES, adds = [...ADDS, ...LATER.map(checkLater)]) {
  const recs = extract(parentText).map((r) => ({ ...r }));
  for (const m of moves) {
    const [cmd, job, tally] = checkMove(m);
    const hits = recs.filter((r) => r.cmd === cmd);
    if (hits.length !== 1) throw new FenceError(`move ${JSON.stringify(cmd)} matches ${hits.length} parent records, not exactly 1`);
    Object.assign(hits[0], { job, jobIf: "", stepIf: "", cmd: tally === "none" ? cmd : `${cmd} | ${TALLY_CHECK} ${tally}` });
  }
  for (const a of adds) if (!Array.isArray(a) || a.length !== 4 || a.some((f) => typeof f !== "string" || f.includes("\t")))
    throw new FenceError(`add ${JSON.stringify(a)} is not four tab-free strings`);
  return [...recs.map(key), ...adds.map((a) => a.join("\t")), ...extractNeeds(parentText)];
}

/** The whole list file, header included: deterministic in (parent sha, blob, parent text), so the committed list can
 * be byte-compared against it (R2 BLOCKER-1). */
export function render(sha, blob, text, identity = false) {
  const keys = identity ? generate(text, [], []) : generate(text);
  const head = [
    "# CI command fence frozen list. GENERATED by scripts/crew-tooling/ci-command-fence-gen.mjs; never hand-edit.",
    `# parent ${sha} ${DEFAULT_WORKFLOW} blob ${blob}; ${identity ? "identity (no moves, no adds)" : `${MOVES.length} moves, ${ADDS.length} adds, ${LATER.length} later-batch adds`}`,
    "# fields: job <TAB> job if <TAB> step if <TAB> command; or @needs <TAB> job <TAB> needed jobs (sorted, comma-joined)",
  ];
  return { keys, text: [...head, ...keys, ""].join("\n") };
}

function main(argv) {
  let parent = null, out = DEFAULT_LIST, identity = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--parent") parent = argv[++i];
    else if (argv[i] === "--out") out = argv[++i];
    else if (argv[i] === "--identity") identity = true;
    else throw new FenceError(`unknown argument ${argv[i]}`);
  }
  if (!parent || !out) throw new FenceError("--parent <ref> is required");
  const sha = execFileSync("git", ["rev-parse", "--verify", `${parent}^{commit}`], { encoding: "utf8" }).trim();
  const blob = execFileSync("git", ["rev-parse", `${sha}:${DEFAULT_WORKFLOW}`], { encoding: "utf8" }).trim();
  const text = execFileSync("git", ["cat-file", "blob", blob], { encoding: "utf8", maxBuffer: 1 << 24 });
  const { keys, text: file } = render(sha, blob, text, identity);
  writeFileSync(out, file);
  console.log(`CI COMMAND FENCE LIST WRITTEN ${keys.length} records to ${out} from ${sha.slice(0, 12)}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { process.exit(main(process.argv.slice(2))); }
  catch (e) { console.log(`CI COMMAND FENCE LIST REFUSED ${e instanceof FenceError ? e.message : e.message || e}`); process.exit(2); }
}
