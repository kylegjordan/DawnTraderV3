#!/usr/bin/env node
// B-BATCH-ID-ALIAS-GRAMMAR P-13 (Q5 ruling, L1 Q5 condition, L2-C3): Langston's memory tool indexes batch-id references
// in his memory text with its own expression (comms-infra/langston-memory/bin/langston_memory.py, ID_RE). It grades
// nothing; a form it misses means a memory entry is not indexed under that id. This test makes drift between that
// expression and the checker's BATCH_ID_PATTERNS VISIBLE: on the shared fixture list it FAILS when the two disagree.
// ⚠️ It reads the REPO copy only. It cannot see the copy installed on Helsinki, and a green result says nothing about the
// installed grammar. Infra Claude owns the install; this batch changes neither copy (Q5).
// ⛔ Deliberately NOT in CI: it is RED by design until Infra Claude aligns the tool (22 agree / 23 disagree of 45 at the landing, 9a259d5f0; it read 21 here, which was wrong).
// Wiring it into ci.yml would red the Test Suite on every push.
// Run: node scripts/governance-checker/langston-id-parity.test.mjs   (exit 0 = the repo copy agrees on every fixture)
import { spawnSync, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractBatchId } from './config.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const TOOL = join(ROOT, 'comms-infra/langston-memory/bin/langston_memory.py');
const FIX = JSON.parse(readFileSync(join(HERE, 'batch-id-fixtures.json'), 'utf8'));
let head = '(unknown)';
try { head = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short=12', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* reported as unknown */ }
console.log(`REPO COPY ONLY: ${TOOL.slice(ROOT.length + 1)} at ${head} (working tree). This test CANNOT see the copy installed on Helsinki; a green result says nothing about the installed grammar.`);
const python = ['python3', 'python'].find((p) => spawnSync(p, ['-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)']).status === 0);
if (!python) { console.log('langston-id-parity: REFUSED - no python3/python on PATH'); process.exit(2); }
// The module is imported for ID_RE only: its top level defines constants and reads nothing (it acts only under __main__).
const prog = 'import importlib.util, json, sys\n' +
  'spec = importlib.util.spec_from_file_location("lm", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)\n' +
  'subs = json.load(sys.stdin)\n' +
  'print(json.dumps([[x for x in m.ID_RE.findall("x " + s + " y") if not x.startswith("#")] for s in subs]))\n';
const subjects = [...FIX.ids, ...FIX.not_ids];
const r = spawnSync(python, ['-X', 'utf8', '-I', '-c', prog, TOOL], { input: JSON.stringify(subjects), encoding: 'utf8' });
if (r.status !== 0) { console.log(`langston-id-parity: REFUSED - could not load ID_RE from ${TOOL}: ${r.stderr.trim().split('\n').pop()}`); process.exit(2); }
const got = JSON.parse(r.stdout);
const disagree = [];
subjects.forEach((s, i) => {
  const js = extractBatchId(`x ${s} y`);
  const want = js ? [js] : [];
  if (JSON.stringify(got[i]) !== JSON.stringify(want)) disagree.push(`${s}: memory tool reads ${JSON.stringify(got[i])}, the checker reads ${JSON.stringify(want)}`);
});
for (const d of disagree) console.log(`  DISAGREE: ${d}`);
console.log(`langston-id-parity: ${subjects.length - disagree.length} agree, ${disagree.length} disagree (of ${subjects.length} fixtures; repo copy only)`);
process.exit(disagree.length ? 1 : 0);
