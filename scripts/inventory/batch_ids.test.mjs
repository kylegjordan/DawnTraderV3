#!/usr/bin/env node
// B-BATCH-ID-ALIAS-GRAMMAR P-8: scripts/inventory/batch_ids.py carries a COPY of the checker's grammar (Python cannot import
// config.mjs). This pins the copy: on the shared fixture list (batch-id-fixtures.json) the copy must read exactly what
// BATCH_ID_PATTERNS reads, and its alias loader must return exactly what the checker's parseAliasFile returns, with the
// same refusals. Run: node scripts/inventory/batch_ids.test.mjs   (exit 0 = all pass; needs python3 or python on PATH)
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractBatchId, parseAliasFile } from '../governance-checker/config.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const PY = join(HERE, 'batch_ids.py');
const FIX = JSON.parse(readFileSync(join(ROOT, 'scripts/governance-checker/batch-id-fixtures.json'), 'utf8'));
let passed = 0, failed = 0;
const ok = (name, cond, detail = '') => { if (cond) passed++; else { failed++; console.log(`  FAIL: ${name} ${detail}`); } };
const python = ['python3', 'python'].find((p) => spawnSync(p, ['-c', 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)']).status === 0);
if (!python) { console.log('batch_ids tests: REFUSED - no python3/python on PATH'); process.exit(2); }
const py = (args, input) => spawnSync(python, ['-X', 'utf8', '-I', PY, ...args], { input, encoding: 'utf8' });

// 1. The grammar: every fixture, read by both, whole or nothing.
const subjects = [...FIX.ids, ...FIX.not_ids];
const r = py(['--read'], JSON.stringify(subjects));
ok('the Python copy runs', r.status === 0, r.stderr);
const pyRead = r.status === 0 ? JSON.parse(r.stdout) : [];
subjects.forEach((s, i) => {
  const js = extractBatchId(s);
  const jsWhole = js === s ? [s] : [];
  ok(`${s}: Python copy agrees with BATCH_ID_PATTERNS`, JSON.stringify(pyRead[i]) === JSON.stringify(jsWhole), `py=${JSON.stringify(pyRead[i])} js=${js}`);
});
ok('every fixture id reads whole in the checker (the list itself is sound)', FIX.ids.every((s) => extractBatchId(s) === s), JSON.stringify(FIX.ids.filter((s) => extractBatchId(s) !== s)));
ok('no fixture non-id reads as a whole id in the checker', FIX.not_ids.every((s) => extractBatchId(s) !== s));

// 1b. The unquoted form (ANY) and the whole-id test (is_batch_id), used by status_pass.py, dup_sweep.py and unify.py.
const t = py(['--read-text'], JSON.stringify(subjects));
ok('the unquoted reader runs', t.status === 0, t.stderr);
const pyText = t.status === 0 ? JSON.parse(t.stdout) : [];
subjects.forEach((s, i) => {
  const js = extractBatchId(`x ${s} y`);
  ok(`${s}: unquoted Python read agrees with BATCH_ID_PATTERNS`, JSON.stringify(pyText[i]?.[0]) === JSON.stringify(js ? [js] : []), `py=${JSON.stringify(pyText[i]?.[0])} js=${js}`);
  ok(`${s}: is_batch_id agrees`, pyText[i]?.[1] === (js === s));
});
// 1d. The LIVE population, not only the fixtures (Langston Step-4 Part B (i), 1586733530417733740: this is the control
// that found B-NEW-53.1, a real form the 43 fixtures left out). Every backtick token in the four governed documents that
// name batches, read by both: the Python whole-id test must equal the checker's, and the Python unquoted read must
// return what the checker returns. A token list that is empty or small fails, so a broken read cannot pass as agreement.
// IF A CORPUS CHECK EVER FIRES, the governed documents now hold a form the two copies read differently: pin that token into
// batch-id-fixtures.json and fix the copy that is wrong. Never weaken, narrow or skip this control to make it pass.
const DOCS = ['1-system-manual/PHASE_19_PLAN.md', '1-system-manual/SPRINT_TO_LIVE_PLAN.md', '1-system-manual/RUNNING_ISSUES.md', '1-system-manual/BATCH_CATALOG.md'];
const tokens = [...new Set(DOCS.flatMap((d) => [...readFileSync(join(ROOT, d), 'utf8').matchAll(/`([^`\s]{2,80})`/g)].map((m) => m[1])))];
ok('the corpus read finds the governed documents\' tokens (control: more than 5,000)', tokens.length > 5000, `tokens=${tokens.length}`);
ok('the corpus holds the B-NEW sub-batch form (control: a B-NEW-<n>.<n> token is present)', tokens.some((x) => /^B-NEW-\d+\.\d+$/.test(x)));
const c = py(['--read-text'], JSON.stringify(tokens));
ok('the corpus read runs in Python', c.status === 0, c.stderr);
const pyCorpus = c.status === 0 ? JSON.parse(c.stdout) : [];
const disagree = [];
tokens.forEach((s, i) => {
  const js = extractBatchId(`x ${s} y`);
  const pyFirst = pyCorpus[i]?.[0]?.[0] ?? null;
  if (pyCorpus[i]?.[1] !== (extractBatchId(s) === s) || pyFirst !== js) disagree.push(`${s} py=${pyFirst}/${pyCorpus[i]?.[1]} js=${js}`);
});
ok(`the Python copy agrees with BATCH_ID_PATTERNS on all ${tokens.length} corpus tokens`, disagree.length === 0, disagree.slice(0, 10).join('; '));

// 1c. Every inventory script reads ids through batch_ids.py and holds no grammar of its own.
for (const f of ['unify.py', 'inventory.py', 'issues_deep.py', 'status_pass.py', 'dup_sweep.py']) {
  const src = readFileSync(join(HERE, f), 'utf8');
  ok(`${f} imports from batch_ids`, /^from batch_ids import /m.test(src));
  ok(`${f} carries no batch-id grammar literal of its own`, !/\(\?:B\||\(B\|F\||B-\[A-Z0-9\]\[A-Z0-9-\]|P19-B\[0-9\]/.test(src));
}
ok('unify.py no longer carries its own batch EQUIV table', !/^EQUIV\s*=/m.test(readFileSync(join(HERE, 'unify.py'), 'utf8')));

// 2. The aliases: same map as the checker, from the same file.
const a = py(['--aliases']);
const jsMap = parseAliasFile(readFileSync(join(ROOT, 'scripts/governance-checker/batch-id-aliases.json'), 'utf8'));
ok('the Python loader reads the committed alias file', a.status === 0, a.stderr);
if (a.status === 0) ok('the Python loader returns the checker\'s map', JSON.stringify(JSON.parse(a.stdout)) === JSON.stringify(Object.fromEntries([...jsMap].sort())));

// 3. The refusals: a bad file exits 2 naming the file, never an empty map.
const dir = mkdtempSync(join(tmpdir(), 'bid-'));
try {
  const cases = { missing: null, empty: ' \n', unparseable: '{"aliases": [', 'no rows': '{"aliases": []}',
    'retired one-letter form': JSON.stringify({ aliases: [{ alias: 'B-R-FROM-COST', canonical: 'B-AA', ruling: 'x' }] }),
    chain: JSON.stringify({ aliases: [{ alias: 'B-AA-OLD', canonical: 'B-AA', ruling: 'x' }, { alias: 'B-AA', canonical: 'B-BB', ruling: 'x' }] }) };
  for (const [name, text] of Object.entries(cases)) {
    const f = join(dir, `${name.replace(/ /g, '_')}.json`);
    if (text !== null) writeFileSync(f, text);
    const x = py(['--aliases', f]);
    ok(`the Python loader refuses a ${name} file (exit 2, names the file)`, x.status === 2 && x.stderr.includes(f) && !x.stdout.trim(), `status=${x.status} ${x.stderr.trim()}`);
  }
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log(`batch_ids tests: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
