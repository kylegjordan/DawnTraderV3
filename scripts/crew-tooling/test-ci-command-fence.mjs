#!/usr/bin/env node
// B-CI-SPLIT-SLOW-TESTS P-2: proofs for the CI command fence and its generator. Every verdict is the fence's EXIT
// CODE, never a grep of its output. The subject is the real workflow at HEAD; the post-move workflow is built here by
// plain text edits (an implementation independent of the generator's record moves), so a generator mistake and a
// workflow mistake cannot agree by construction.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_LIST, DEFAULT_WORKFLOW, FenceError, compare, extract, extractNeeds, key, pipefailFindings } from "./ci-command-fence.mjs";
import { LATER, MOVES, TALLY_CHECK, checkLater, checkMove, generate, render } from "./ci-command-fence-gen.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const FENCE = join(HERE, "ci-command-fence.mjs");
const GEN = join(HERE, "ci-command-fence-gen.mjs");
let pass = 0, fail = 0;
const check = (label, cond, detail = "") => {
  if (cond) { pass++; console.log(`  ok   ${label}`); } else { fail++; console.log(`  FAIL ${label} :: ${detail}`); }
};
const work = mkdtempSync(join(tmpdir(), "ci-fence-"));
const put = (name, text) => { const p = join(work, name); writeFileSync(p, text); return p; };
const fence = (wf, list) => spawnSync(process.execPath, [FENCE, "--workflow", wf, "--list", list], { encoding: "utf8" });
const listText = (keys) => ["# test list", ...keys, ""].join("\n");

try {
  // The parent is the workflow the committed list was generated FROM (its header names the commit), not HEAD: once
  // the cut-over lands, HEAD's workflow is the post-move one and the moves are no longer in it. Before any list is
  // committed, the parent is HEAD. Test Suite checks out with fetch-depth 0, so the named commit is present.
  const listHead = existsSync(DEFAULT_LIST) ? readFileSync(DEFAULT_LIST, "utf8").match(/^# parent ([0-9a-f]{40}) /m) : null;
  const parentRef = listHead ? listHead[1] : "HEAD";
  console.log(`  parent workflow from ${parentRef}`);
  const parent = execFileSync("git", ["show", `${parentRef}:${DEFAULT_WORKFLOW}`], { encoding: "utf8", maxBuffer: 1 << 24 }).replace(/\r\n/g, "\n");
  const recs = extract(parent);

  // 0. R2 BLOCKER-1 (Langston 1587129655318544517): the COMMITTED list must be byte-identical to a regeneration from
  // the parent its header names. Without this, an edit made the same way in ci.yml and in the list passed everything.
  if (listHead) {
    const blob = execFileSync("git", ["rev-parse", `${parentRef}:${DEFAULT_WORKFLOW}`], { encoding: "utf8" }).trim();
    const committed = readFileSync(DEFAULT_LIST, "utf8").replace(/\r\n/g, "\n");
    const fresh = render(parentRef, blob, parent).text;
    check("the committed list is byte-identical to a regeneration from its named parent", committed === fresh,
      "regenerate with: node scripts/crew-tooling/ci-command-fence-gen.mjs --parent " + parentRef);
    const twinned = committed.replace("typecheck\t\t\tnode scripts/check-tsc-baseline.mjs\n", "");
    check("CONTROL: a gate deleted from the list copy is caught by that comparison", twinned !== committed && twinned !== fresh);
  }
  check("the reader finds commands in every job of the real workflow",
    ["typecheck", "test", "build", "docker"].every((j) => recs.some((r) => r.job === j)), [...new Set(recs.map((r) => r.job))]);
  for (const [cmd] of MOVES)
    check(`each declared move is in the parent exactly once: ${cmd}`, recs.filter((r) => r.cmd === cmd).length === 1);

  // 1. positive control: the identity list of the parent passes the parent, through both CLIs
  const parentWf = put("parent.yml", parent);
  const idList = put("identity.list", listText(generate(parent, [], [])));
  check("CONTROL: the parent passes its own identity list (exit 0)", fence(parentWf, idList).status === 0);
  const gen = spawnSync(process.execPath, [GEN, "--parent", parentRef, "--identity", "--out", join(work, "gen.list")], { encoding: "utf8" });
  check(`the generator CLI writes the identity list from ${parentRef === "HEAD" ? "HEAD" : "the list's parent"} (exit 0)`, gen.status === 0, gen.stdout + gen.stderr);
  check("and the parent passes the CLI-written list (exit 0)", fence(parentWf, join(work, "gen.list")).status === 0);

  // 2. the post-move workflow, built by text edits: the six lines leave the storage step, two jobs are appended
  let moved = parent;
  for (const [cmd] of MOVES) {
    const line = `          ${cmd}\n`;
    check(`the text edit finds the line once: ${cmd}`, moved.split(line).length === 2);
    moved = moved.replace(line, "");
  }
  const job = (id, name, cmds) => [
    `  ${id}:`, `    name: ${name}`, "    runs-on: ubuntu-latest", "    steps:",
    "      - name: Checkout", "        uses: actions/checkout@v4", "", `      - name: ${name}`, "        run: |",
    ...cmds.map((c) => `          ${c}`), "",
  ].join("\n");
  // the new jobs' run blocks, written here by hand: `set -o pipefail` first, then each runner piped through its tally
  // (a `none` move, P-10, is the bare parent command)
  const pick = (j) => ["set -o pipefail", ...MOVES.filter((m) => m[1] === j).map((m) => m[2] === "none" ? m[0] : `${m[0]} | ${TALLY_CHECK} ${m[2]}`)];
  // the fence's own step in Test Suite (the generator's four "test" ADDS), inserted by text before a step the parent has
  const fenceStep = ["      - name: CI command fence and tally check", "        if: ${{ !cancelled() }}", "        run: |",
    "          node scripts/crew-tooling/test-ci-command-fence.mjs", "          python3 scripts/crew-tooling/test-ci-tally-check.py",
    "          node scripts/crew-tooling/ci-command-fence.mjs", "          bash scripts/crew-tooling/chores/ci-wait-self-test.sh",
    // a later batch's add (LATER) rides the same step here: this builder supports Test Suite rows with that step if:
    // only, and the check below refuses any other shape rather than passing it unbuilt
    ...LATER.filter((r) => r[1] === "test" && r[2] === "" && r[3] === "${{ !cancelled() }}").map((r) => `          ${r[4]}`), "", ""].join("\n");
  check("every LATER row is a shape the post-move builder can place (Test Suite, step if !cancelled())",
    LATER.every((r) => r[1] === "test" && r[2] === "" && r[3] === "${{ !cancelled() }}"), LATER);
  const fenceAnchor = "      - name: Governance checker tests (poller)\n";
  check("the text edit finds the fence step's anchor once", moved.split(fenceAnchor).length === 2);
  moved = moved.replace(fenceAnchor, fenceStep + fenceAnchor);
  const post = moved.replace(/\n*$/, "\n\n") + job("dt-sql-mutations", "Mutation tests (dt-sql)", pick("dt-sql-mutations"))
    + "\n" + job("birthcap-mutations", "Mutation tests (birth cap)", pick("birthcap-mutations"))
    + "\n" + job("p10-mutations", "Mutation tests (Token Watch P10)", pick("p10-mutations"));
  const list = put("post.list", listText(generate(parent)));
  const postWf = put("post.yml", post);
  check("the post-move workflow passes the generated list (exit 0)", fence(postWf, list).status === 0, fence(postWf, list).stdout);
  check("CONTROL: the parent FAILS the post-move list (exit 1) — the list is not the identity",
    fence(parentWf, list).status === 1);

  // 3. the run mutants of P-2 and of ruling (A): each must turn the fence red by exit code
  const dtMut = "python3 comms-infra/staging/tests/dt_sql_mutations.py";
  const bcMut = "python3 token-watch/tests/mutate_birthcap.py";
  const target = `          ${dtMut} | ${TALLY_CHECK} mutants comms-infra/staging/tests/dt_sql_mutations.py\n`;
  const bcLine = `          ${bcMut} | ${TALLY_CHECK} mutants token-watch/tests/mutate_birthcap.py\n`;
  check("the birth-cap mutation line sits once in the post-move workflow", post.split(bcLine).length === 2);
  const p10Mut = "python3 token-watch/tests/mutate_p10_measure.py";
  const p10Line = `          ${p10Mut}\n`;
  check("the P10 mutation line sits once, bare, in the post-move workflow", post.split(p10Line).length === 2);
  check("a none move keeps the parent command unchanged in the list",
    generate(parent).includes(`p10-mutations\t\t\t${p10Mut}`) && !generate(parent).some((k) => k.includes(`${p10Mut} |`)));
  // R1 finding 2 (Langston 1587126960520171671): job ordering. The parent's one needs: (docker on build) is carried.
  const dtHead = "  dt-sql-mutations:\n    name: Mutation tests (dt-sql)\n";
  const dockerNeeds = "    needs: build\n";
  check("the post-move workflow has the dt-sql job header once", post.split(dtHead).length === 2);
  check("the parent's docker needs: build sits once", post.split(dockerNeeds).length === 2);
  check("extractNeeds reads the parent's one needs: as a record",
    JSON.stringify(extractNeeds(parent)) === JSON.stringify(["@needs\tdocker\tbuild"]), JSON.stringify(extractNeeds(parent)));
  check("extractNeeds sorts a list form", JSON.stringify(extractNeeds("jobs:\n  a:\n    needs: [test, build]\n"))
    === JSON.stringify(["@needs\ta\tbuild,test"]));
  check("the generated list carries the parent's needs: record", generate(parent).includes("@needs\tdocker\tbuild"));
  // R2 BLOCKER-2: pipefail is the FIRST command of every run block that pipes through the tally check
  check("the real post-move workflow has no pipefail finding", pipefailFindings(extract(post)).length === 0,
    JSON.stringify(pipefailFindings(extract(post))));
  const pipefailDt = "        run: |\n          set -o pipefail\n          python3 comms-infra/staging/tests/dt_sql_tests.py";
  check("the mutants' anchor sits once in the post-move workflow", post.split(target).length === 2);
  const mutants = {
    "a dropped line": post.replace(target, ""),
    "a duplicated line": post.replace(target, target + target),
    "a line moved under if: false": post.replace("      - name: Mutation tests (dt-sql)\n        run: |\n",
      "      - name: Mutation tests (dt-sql)\n        if: false\n        run: |\n"),
    "the tally suffix dropped from one line": post.replace(target, `          ${dtMut}\n`),
    "the harness paths swapped between the two mutation lines": post
      .replace(target, `          ${dtMut} | ${TALLY_CHECK} mutants token-watch/tests/mutate_birthcap.py\n`)
      .replace(bcLine, `          ${bcMut} | ${TALLY_CHECK} mutants comms-infra/staging/tests/dt_sql_mutations.py\n`),
    "set -o pipefail deleted from one job": post.replace(pipefailDt, pipefailDt.replace("          set -o pipefail\n", "")),
    "set -o pipefail moved to the end of its block": post.replace(pipefailDt, pipefailDt.replace("          set -o pipefail\n", ""))
      .replace(target, target + "          set -o pipefail\n"),
    "set -o pipefail moved into its own sibling step": post.replace(pipefailDt, pipefailDt.replace("          set -o pipefail\n", ""))
      .replace("      - name: Mutation tests (dt-sql)\n        run: |\n",
        "      - name: pipefail\n        run: |\n          set -o pipefail\n\n      - name: Mutation tests (dt-sql)\n        run: |\n"),
    "a job renamed": post.replace("  birthcap-mutations:\n", "  birthcap-mut:\n"),
    "an unlisted command added to a mutation job": post.replace(target, target + "          echo unlisted\n"),
    "a tally pipe added to a bare P10 line": post.replace(p10Line, `          ${p10Mut} | ${TALLY_CHECK} mutants token-watch/tests/mutate_p10_measure.py\n`),
    "the P10 mutation line dropped": post.replace(p10Line, ""),
    "needs: test added to a mutation job (serialises it after Test Suite)": post.replace(dtHead, dtHead + "    needs: test\n"),
    "needs: added to Test Suite": post.replace("  test:\n", "  test:\n    needs: [dt-sql-mutations]\n"),
    "docker's needs: widened": post.replace(dockerNeeds, "    needs: [build, test]\n"),
    "docker's needs: dropped": post.replace(dockerNeeds, ""),
    "the P10 mutation line left in Test Suite as well": post.replace("          python3 token-watch/tests/test_collector.py\n",
      `          ${p10Mut}\n          python3 token-watch/tests/test_collector.py\n`),
  };
  for (const [name, text] of Object.entries(mutants)) {
    check(`mutant applied: ${name}`, text !== post);
    const r = fence(put(`mut-${name.replace(/\W+/g, "-")}.yml`, text), list);
    check(`MUTANT ${name}: the fence exits 1`, r.status === 1, `${r.status} ${r.stdout}`);
  }
  check("compare() names a dropped record as want 1 got 0",
    compare(["a\tb\tc\td"], []).some((d) => d.want === 1 && d.got === 0));

  // 4. refusals: unreadable input is exit 2, never a pass
  const dupParent = parent.replace("          python3 token-watch/tests/test_birthcap.py\n",
    "          python3 token-watch/tests/test_birthcap.py\n          python3 token-watch/tests/test_birthcap.py\n");
  let dupRefused = false;
  try { generate(dupParent); } catch (e) { dupRefused = e instanceof FenceError; }
  check("the generator refuses a move whose command appears twice in the parent", dupRefused);
  const badMoves = {
    "a move with no tally": ["python3 x.py", "dt-sql-mutations"],
    "a move with a fourth field": ["python3 x.py", "dt-sql-mutations", "suite", "extra"],
    "a tally that is neither shape": ["python3 x.py", "dt-sql-mutations", "suites"],
    "mutants with no harness path": ["python3 x.py", "dt-sql-mutations", "mutants"],
    "mutants with two words of path": ["python3 x.py", "dt-sql-mutations", "mutants a b"],
    "a tab inside a field": ["python3 x.py", "dt-sql\tmutations", "suite"],
    "an empty field": ["", "dt-sql-mutations", "suite"],
    "none followed by a path": ["python3 x.py", "p10-mutations", "none x"],
    "an empty tally": ["python3 x.py", "p10-mutations", ""],
  };
  for (const [name, m] of Object.entries(badMoves)) {
    let refused = false;
    try { checkMove(m); } catch (e) { refused = e instanceof FenceError; }
    let genRefused = false;
    try { generate(parent, [m], []); } catch (e) { genRefused = e instanceof FenceError; }
    check(`the generator refuses ${name}`, refused && genRefused);
  }
  for (const bad of [["test", "", "", "x"], ["b-lower", "test", "", "", "x"], ["B-X", "test", "", "", ""], ["B-X", "te\tst", "", "", "x"]]) {
    let laterRefused = false;
    try { checkLater(bad); } catch (e) { laterRefused = e instanceof FenceError; }
    check(`a malformed later-batch add is refused: ${JSON.stringify(bad)}`, laterRefused);
  }
  check("each later-batch add is in the generated list exactly once",
    LATER.every((r) => generate(parent).filter((k) => k === r.slice(1).join("\t")).length === 1));
  check("a missing tally never concatenates undefined", !generate(parent).some((k) => k.includes("undefined")));
  check("the fence refuses a workflow with no jobs (exit 2)", fence(put("nojobs.yml", "name: x\non: push\n"), list).status === 2);
  check("the fence refuses an empty list (exit 2)", fence(parentWf, put("empty.list", "# nothing\n")).status === 2);
  check("the fence refuses a list line that is not four fields (exit 2)", fence(parentWf, put("bad.list", "a\tb\n")).status === 2);
  check("the fence refuses a block-list needs: (exit 2)",
    fence(put("blockneeds.yml", post.replace(dtHead, dtHead + "    needs:\n      - test\n")), list).status === 2);
  check("the fence refuses an @needs list line that is not three fields (exit 2)",
    fence(parentWf, put("badneeds.list", "a\tb\tc\td\n@needs\tdocker\tbuild\textra\n")).status === 2);
  check("key() keeps all four fields", key({ job: "j", jobIf: "", stepIf: "s", cmd: "c" }) === "j\t\ts\tc");
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
