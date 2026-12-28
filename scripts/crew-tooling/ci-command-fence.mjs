#!/usr/bin/env node
// B-CI-SPLIT-SLOW-TESTS P-2 (OBJ-2): the CI command fence.
//
// Every command line of every `run:` block in the CI workflow is recorded with the job it sits in, the job's `if:`
// and the step's `if:`. That multiset is compared against a committed frozen list. A command that is dropped,
// duplicated, moved to another job, or placed under a different `if:` (say `if: false`) changes the multiset, and
// the fence exits 1 naming each difference. The frozen list is never hand-edited: `ci-command-fence-gen.mjs`
// writes it mechanically from the PARENT ref's workflow plus the batch's declared moves, and the fence's proof
// (`test-ci-command-fence.mjs`) byte-compares the COMMITTED list against a fresh regeneration from the parent its
// header names. So a mistake made the same way in ci.yml and in the list is red there, not here (R2 BLOCKER-1,
// Langston 1587129655318544517: before that comparison existed, a twinned edit passed both). Stated precisely, it is
// red AGAINST THE PARENT THE LIST NAMES (R2, Langston 1587168318656217131): moving the header's sha to a crafted
// ancestor whose ci.yml carries the drift, and in which all the moves still match once, would regenerate
// consistently. That needs a history edit, and the header line sits in the reviewed diff.
//
// Plain Node, builtins only. It reads the workflow as text: jobs are the two-space keys under `jobs:`, steps start
// at `      - `, a step's keys sit at eight spaces, and a `run: |` block is every following line indented deeper than
// its key. Blank lines and shell comment lines inside a block are not commands and are skipped. Anything the
// reader cannot place exits 2, never a silent pass.
//
// Pipefail POSITION is fenced too (R2 BLOCKER-2): the multiset sees that `set -o pipefail` is in a job, never where.
// So every run block that pipes a runner through the tally check must open with `set -o pipefail` as its FIRST
// command; otherwise GitHub's default `bash -e` takes the pipe's exit from the tally check alone, and a runner that
// prints a good tally and then exits non-zero is green. A block that breaks this exits 1, named.
//
// WHAT THE FENCE DOES NOT SEE (R2 FINDING-4): job and step attributes other than `if:` and `needs:` --
// `continue-on-error`, `timeout-minutes`, `env:`, `runs-on`, `services`, `with:` -- and any `run:` inside a reusable
// workflow or composite action (there are none today). Its reach is commands, their job and `if:`s, job `needs:`,
// and the pipefail position. An attribute fence is a proposal for Kyle's list, not part of this batch.
//
// Job ordering is fenced too (R1 finding 2, Langston 1587126960520171671): a `needs:` makes one job wait for another,
// which would serialise the split jobs with every command still in place. So each job's `needs:` is a record of its
// own, `@needs <TAB> job <TAB> sorted,comma,list`, in the same multiset: adding, dropping or changing one is red. Only
// the inline forms are read (`needs: a`, `needs: [a, b]`); the block-list form exits 2.
//
// Usage: node scripts/crew-tooling/ci-command-fence.mjs [--workflow <path>] [--list <path>] [--emit]
//   --emit prints the workflow's records in list form (for the generator and for review), exit 0.
// Exit: 0 match · 1 mismatch (each difference printed) · 2 unreadable workflow, list or arguments.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const DEFAULT_WORKFLOW = ".github/workflows/ci.yml";
export const DEFAULT_LIST = "scripts/crew-tooling/ci-command-fence.list";
const SEP = "\t";

export class FenceError extends Error {}

const indentOf = (l) => l.length - l.trimStart().length;
const unquote = (v) => {
  const s = v.trim();
  return s.length >= 2 && (s[0] === "'" || s[0] === '"') && s[s.length - 1] === s[0] ? s.slice(1, -1) : s;
};

/** Records [{job, jobIf, stepIf, cmd, line}] for every command line in every run block. */
export function extract(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const jobsAt = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (jobsAt < 0) throw new FenceError("no top-level `jobs:` key");
  const out = [];
  let job = null, jobIf = "", step = null;
  for (let i = jobsAt + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim() || l.trimStart().startsWith("#")) continue;
    const ind = indentOf(l);
    if (ind === 0) break; // a later top-level key ends the jobs map
    let m;
    if (ind === 2) {
      if (!(m = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(l))) throw new FenceError(`line ${i + 1}: unreadable job key`);
      job = m[1]; jobIf = ""; step = null;
      continue;
    }
    if (!job) throw new FenceError(`line ${i + 1}: content before the first job`);
    if (ind === 4) {
      step = null;
      if ((m = /^ {4}if:\s*(.*)$/.exec(l))) jobIf = unquote(m[1]);
      continue;
    }
    // a step starts at "      - "; its first key may sit on the dash line
    let body = null;
    if ((m = /^ {6}- (.*)$/.exec(l))) { step = { job, jobIf, if: "", runs: [] }; body = m[1]; out.push(step); }
    else if (ind === 8 && step) body = l.slice(8);
    else if (step && ind > 8) continue; // the body of a non-run key (with:, env:, a folded name) — not a command
    else if (ind === 6) continue; // `steps:` itself sits at four; six-space non-dash lines are list continuations
    if (body === null) continue;
    if ((m = /^if:\s*(.*)$/.exec(body))) { step.if = unquote(m[1]); continue; }
    if (!(m = /^run:\s*(.*)$/.exec(body))) continue;
    const v = m[1].trim();
    const keyInd = ind === 6 ? 8 : ind; // a key on the dash line behaves as if at eight
    if (/^[|>][-+]?$/.test(v)) {
      let blockInd = null;
      for (let j = i + 1; j < lines.length; j++) {
        const b = lines[j];
        if (!b.trim()) continue;
        const bi = indentOf(b);
        if (bi <= keyInd) { i = j - 1; break; }
        if (blockInd === null) blockInd = bi;
        if (bi < blockInd) throw new FenceError(`line ${j + 1}: run block dedents inside itself`);
        const cmd = b.slice(blockInd).trimEnd();
        if (!cmd.trimStart().startsWith("#")) step.runs.push({ cmd, line: j + 1 });
        if (j === lines.length - 1) i = j;
      }
    } else if (v) {
      step.runs.push({ cmd: unquote(v), line: i + 1 });
    } else {
      throw new FenceError(`line ${i + 1}: empty run value`);
    }
  }
  const recs = [];
  out.forEach((s, step) => { for (const r of s.runs) recs.push({ job: s.job, jobIf: s.jobIf, stepIf: s.if, cmd: r.cmd, line: r.line, step }); });
  if (!recs.length) throw new FenceError("no run commands found: refusing an empty fence");
  return recs;
}

export const key = (r) => [r.job, r.jobIf, r.stepIf, r.cmd].join(SEP);

export const NEEDS = "@needs";
export const TALLY_PIPE = "| python3 scripts/crew-tooling/ci-tally-check.py";
export const PIPEFAIL = "set -o pipefail";

/** Run blocks that pipe through the tally check but do not open with `set -o pipefail`: [{job, line, first}]. */
export function pipefailFindings(recs) {
  const steps = new Map();
  for (const r of recs) (steps.get(r.step) || steps.set(r.step, []).get(r.step)).push(r);
  const out = [];
  for (const runs of steps.values()) {
    if (!runs.some((r) => r.cmd.includes(TALLY_PIPE))) continue;
    const first = [...runs].sort((a, b) => a.line - b.line)[0];
    if (first.cmd !== PIPEFAIL) out.push({ job: first.job, line: first.line, first: first.cmd });
  }
  return out;
}

/** `@needs` keys, one per job that declares `needs:`, the job names sorted and comma-joined. */
export function extractNeeds(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const jobsAt = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (jobsAt < 0) throw new FenceError("no top-level `jobs:` key");
  const out = [];
  let job = null, m;
  for (let i = jobsAt + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim() || l.trimStart().startsWith("#")) continue;
    const ind = indentOf(l);
    if (ind === 0) break;
    if (ind === 2 && (m = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(l))) { job = m[1]; continue; }
    if (ind !== 4 || !(m = /^ {4}needs:\s*(.*?)\s*$/.exec(l))) continue;
    let v = m[1].replace(/\s+#.*$/, "");
    if (!v) throw new FenceError(`line ${i + 1}: job ${job} declares needs: as a block list, which the fence does not read`);
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1);
    const names = v.split(",").map(unquote).filter(Boolean);
    if (!names.length || names.some((n) => !/^[A-Za-z0-9_-]+$/.test(n)))
      throw new FenceError(`line ${i + 1}: job ${job} has an unreadable needs: value ${JSON.stringify(m[1])}`);
    out.push([NEEDS, job, [...names].sort().join(",")].join(SEP));
  }
  return out;
}

/** Parse a frozen list: comment lines start with `#`; every other line is one record key. */
export function readList(text) {
  const keys = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l && !l.startsWith("#"));
  for (const k of keys) {
    const n = k.startsWith(NEEDS + SEP) ? 3 : 4;
    if (k.split(SEP).length !== n) throw new FenceError(`list line is not ${n === 3 ? "three" : "four"} tab-separated fields: ${JSON.stringify(k)}`);
  }
  if (!keys.length) throw new FenceError("the frozen list holds no records: refusing an empty fence");
  return keys;
}

const tally = (keys) => keys.reduce((m, k) => m.set(k, (m.get(k) || 0) + 1), new Map());

/** Differences between two key multisets: [{key, want, got}] with want != got. */
export function compare(wantKeys, gotKeys) {
  const w = tally(wantKeys), g = tally(gotKeys), diffs = [];
  for (const k of new Set([...w.keys(), ...g.keys()])) {
    const a = w.get(k) || 0, b = g.get(k) || 0;
    if (a !== b) diffs.push({ key: k, want: a, got: b });
  }
  return diffs.sort((x, y) => (x.key < y.key ? -1 : 1));
}

function main(argv) {
  let workflow = DEFAULT_WORKFLOW, list = DEFAULT_LIST, emit = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--workflow") workflow = argv[++i];
    else if (argv[i] === "--list") list = argv[++i];
    else if (argv[i] === "--emit") emit = true;
    else throw new FenceError(`unknown argument ${argv[i]}`);
    if (workflow === undefined || list === undefined) throw new FenceError("missing value");
  }
  const text = readFileSync(workflow, "utf8");
  const recs = extract(text), needs = extractNeeds(text);
  if (emit) { for (const r of recs) console.log(key(r)); for (const n of needs) console.log(n); return 0; }
  const diffs = compare(readList(readFileSync(list, "utf8")), [...recs.map(key), ...needs]);
  const pf = pipefailFindings(recs);
  for (const f of pf) console.log(`FENCE PIPEFAIL job=${f.job} line ${f.line}: a run block piping through the tally check opens with ${JSON.stringify(f.first)}, not ${JSON.stringify(PIPEFAIL)}`);
  if (pf.length && !diffs.length) { console.log(`CI COMMAND FENCE RED ${pf.length} pipefail finding(s)`); return 1; }
  if (!diffs.length) { console.log(`CI COMMAND FENCE OK ${recs.length} commands and ${needs.length} needs: match ${list}`); return 0; }
  for (const d of diffs) {
    if (d.key.startsWith(NEEDS + SEP)) {
      const [, job, value] = d.key.split(SEP);
      console.log(`FENCE ${d.got < d.want ? "MISSING" : "EXTRA"} want ${d.want} got ${d.got} :: job=${job} needs: ${value}`);
      continue;
    }
    const [job, jobIf, stepIf, cmd] = d.key.split(SEP);
    console.log(`FENCE ${d.got < d.want ? "MISSING" : "EXTRA"} want ${d.want} got ${d.got} :: job=${job} job-if=${JSON.stringify(jobIf)} step-if=${JSON.stringify(stepIf)} :: ${cmd}`);
  }
  console.log(`CI COMMAND FENCE RED ${diffs.length} difference(s) against ${list}${pf.length ? ` and ${pf.length} pipefail finding(s)` : ""}`);
  return 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { process.exit(main(process.argv.slice(2))); }
  catch (e) { console.log(`CI COMMAND FENCE REFUSED ${e instanceof FenceError ? e.message : e.stack}`); process.exit(2); }
}
