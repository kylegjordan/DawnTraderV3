#!/usr/bin/env node
// B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — the OBJ-3 mutation proof (pre-audit §7.3).
//
// Drops the seconds-to-milliseconds scale in the shared crypto bar converter and requires the two named tests to go
// RED: the ABCD reaches-C test (its A, B and C times are the venue times x 1000) and the hybrid-clock value pin (the
// last converted bar's timestamp equals its venue time x 1000; the orchestrator clock reads exactly that value, pinned
// at source in the ABCD/backfill file). A suite that stays green under the mutation means that leg is untested.
//
// Mechanism: vitest imports the converter by its source path, so the mutation is written IN PLACE and restored in a
// `finally`, with a byte-for-byte check after. A leftover backup from a crashed run refuses the next run rather than
// overwriting it. Registered in scripts/crew-tooling/mutation-anchor-manifest.json (container MUTS): the anchor checker
// fails CI the day the anchor below stops matching exactly once — update the anchor, never loosen it into a regex.
//
// Usage (repo root): node scripts/b-orch-bar-time/mutate-ohlc-bars.mjs        exit 0 = every mutation killed
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, unlinkSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const TARGET = 'server/services/ohlc-bars.ts';
const BACKUP = TARGET + '.mutate-backup';
const SUITE = ['server/tests/unit/b-orch-bar-time-converter.test.ts', 'server/tests/unit/b-orch-bar-time-abcd-backfill.test.ts'];

const MUTS = [
  ['drop the seconds-to-ms scale', (s) => s.replace('    timestamp: b.time * 1000,', '    timestamp: b.time,'),
    ['reaches C and emits; A, B and C times are the venue times × 1000 and increase in ms',
     'writes timestamp in MILLISECONDS: every bar equals its venue time (seconds) × 1000']],
];

if (existsSync(BACKUP)) {
  console.error(`REFUSED: ${BACKUP} exists — a previous run did not restore. Compare it with ${TARGET}, restore by hand, delete it.`);
  process.exit(2);
}
const original = readFileSync(TARGET);
const src = original.toString('utf8');

function runSuite() {
  const out = join(mkdtempSync(join(tmpdir(), 'ohlcmut-')), 'vitest.json');
  const r = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vitest', 'run', ...SUITE, '--reporter=json', `--outputFile=${out}`],
    { encoding: 'utf8', shell: process.platform === 'win32', timeout: 600_000 });
  if (!existsSync(out)) return { status: r.status, failed: null, total: 0, err: (r.stderr || r.stdout || '').slice(-800) };
  const j = JSON.parse(readFileSync(out, 'utf8'));
  const tests = j.testResults.flatMap((f) => f.assertionResults);
  return { status: r.status, failed: new Set(tests.filter((t) => t.status === 'failed').map((t) => t.title)), total: tests.length };
}

let pass = 0, fail = 0;
const check = (name, ok, why) => { ok ? pass++ : fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : '  — ' + why}`); };

const control = runSuite();
check('CONTROL: the unmutated suite runs and is green', control.failed !== null && control.failed.size === 0 && control.total > 0,
  control.failed === null ? `no report: ${control.err}` : `${control.failed.size} failing: ${[...control.failed].join(' | ')}`);

if (fail === 0) {
  writeFileSync(BACKUP, original);
  try {
    for (const [name, mut, mustFail] of MUTS) {
      const mutated = mut(src);
      if (mutated === src) { check(`mutation applied: ${name}`, false, 'patch did not change the source'); continue; }
      writeFileSync(TARGET, mutated, 'utf8');
      const r = runSuite();
      if (r.failed === null) { check(`"${name}" ran`, false, `no report: ${r.err}`); continue; }
      for (const t of mustFail) check(`"${name}" turns RED: ${t}`, r.failed.has(t), 'still green — that leg is untested');
    }
  } finally {
    writeFileSync(TARGET, original);
    const back = readFileSync(TARGET);
    if (Buffer.compare(back, original) !== 0) { console.error(`RESTORE FAILED: ${TARGET} differs; the original is in ${BACKUP}`); process.exit(3); }
    unlinkSync(BACKUP);
  }
}
console.log(`\nmutations: ${MUTS.length}   PASS ${pass}   FAIL ${fail}`);
process.exit(fail ? 1 : 0);
