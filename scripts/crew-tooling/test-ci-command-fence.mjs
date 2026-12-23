#!/usr/bin/env node
// B-CI-SPLIT-SLOW-TESTS P-2: proofs for the CI command fence and its generator. Every verdict is the fence's EXIT
// CODE, never a grep of its output. The subject is the real workflow at HEAD; the post-move workflow is built here by
// plain text edits (an implementation independent of the generator's record moves), so a generator mistake and a
// workflow mistake cannot agree by construction.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_WORKFLOW, FenceError, compare, extract, key } from "./ci-command-fence.mjs";
import { MOVES, generate } from "./ci-command-fence-gen.mjs";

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
  const parent = execFileSync("git", ["show", `HEAD:${DEFAULT_WORKFLOW}`], { encoding: "utf8", maxBuffer: 1 << 24 }).replace(/\r\n/g, "\n");
  const recs = extract(parent);
  check("the reader finds commands in every job of the real workflow",
    ["typecheck", "test", "build", "docker"].every((j) => recs.some((r) => r.job === j)), [...new Set(recs.map((r) => r.job))]);
  for (const [cmd] of MOVES)
    check(`each declared move is in the parent exactly once: ${cmd}`, recs.filter((r) => r.cmd === cmd).length === 1);

  // 1. positive control: the identity list of the parent passes the parent, through both CLIs
  const parentWf = put("parent.yml", parent);
  const idList = put("identity.list", listText(generate(parent, [], [])));
  check("CONTROL: the parent passes its own identity list (exit 0)", fence(parentWf, idList).status === 0);
  const gen = spawnSync(process.execPath, [GEN, "--parent", "HEAD", "--identity", "--out", join(work, "gen.list")], { encoding: "utf8" });
  check("the generator CLI writes the identity list from HEAD (exit 0)", gen.status === 0, gen.stdout + gen.stderr);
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
  const pick = (j) => MOVES.filter((m) => m[1] === j).map((m) => m[0]);
  const post = moved.replace(/\n*$/, "\n\n") + job("dt-sql-mutations", "Mutation tests (dt-sql)", pick("dt-sql-mutations"))
    + "\n" + job("birthcap-mutations", "Mutation tests (birth cap)", pick("birthcap-mutations"));
  const list = put("post.list", listText(generate(parent)));
  const postWf = put("post.yml", post);
  check("the post-move workflow passes the generated list (exit 0)", fence(postWf, list).status === 0, fence(postWf, list).stdout);
  check("CONTROL: the parent FAILS the post-move list (exit 1) — the list is not the identity",
    fence(parentWf, list).status === 1);

  // 3. the three run mutants of P-2: each must turn the fence red by exit code
  const target = "          python3 comms-infra/staging/tests/dt_sql_mutations.py\n";
  check("the mutants' anchor sits once in the post-move workflow", post.split(target).length === 2);
  const mutants = {
    "a dropped line": post.replace(target, ""),
    "a duplicated line": post.replace(target, target + target),
    "a line moved under if: false": post.replace("      - name: Mutation tests (dt-sql)\n        run: |\n",
      "      - name: Mutation tests (dt-sql)\n        if: false\n        run: |\n"),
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
  check("the fence refuses a workflow with no jobs (exit 2)", fence(put("nojobs.yml", "name: x\non: push\n"), list).status === 2);
  check("the fence refuses an empty list (exit 2)", fence(parentWf, put("empty.list", "# nothing\n")).status === 2);
  check("the fence refuses a list line that is not four fields (exit 2)", fence(parentWf, put("bad.list", "a\tb\n")).status === 2);
  check("key() keeps all four fields", key({ job: "j", jobIf: "", stepIf: "s", cmd: "c" }) === "j\t\ts\tc");
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
