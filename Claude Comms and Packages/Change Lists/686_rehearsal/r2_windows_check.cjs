// #686 r23 F5 and F7 (R2, Langston 1585621940868087819 C1 and 1585622583100047454): check the evidence-window line
// AS READ BACK OUT OF .env, with D's own parser.
//
// Run on staging after INFRA's append (F5, before F6) and again at F7 (dt-deploy leaves .env in place):
//   scp r2_windows_check.cjs root@188.245.193.8:/root/r2_windows_check.cjs
//   ssh root@188.245.193.8 'node /root/r2_windows_check.cjs /home/deploy/dawntrader/.env'
// F7 adds the LOADED mode (PM 1585623964292612097 (b)): a separate short process loads .env the way the app does
// (ecosystem.config.cjs node_args --env-file=.env, cwd the app dir) and parses what Node itself loaded:
//   ssh root@188.245.193.8 'cd /home/deploy/dawntrader && env -u ENTRY_GATE_EVIDENCE_WINDOWS_UTC node --env-file=.env /root/r2_windows_check.cjs --loaded'
//
// parseWindows below is copied unchanged from cb572666b:server/core/observability/entry-gate-evidence.ts:15-37
// (types stripped; the two constants from :1-2). D reads the variable once, at module load (:39).
// Exit 0 only if: exactly one ENTRY_GATE_EVIDENCE_WINDOWS_UTC line, its value has no quote, space or CR, D's parser
// returns exactly the four expected sessions, and the four controls give their known counts. Otherwise exit 1.
'use strict';
const fs = require('fs');
const crypto = require('crypto');

const GUARD_MS = 120_000;
const DRAIN_MS = 900_000;

function parseWindows(value) {
  if (!value) return [];
  const intervals = value.split(',');
  if (intervals.length > 4) return [];
  const windows = [];
  for (const interval of intervals) {
    const bounds = interval.split('/');
    if (bounds.length !== 2 || bounds.some(bound => !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(bound))) {
      return [];
    }
    const [start, end] = bounds.map(Date.parse);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end - start !== 6.5 * 3_600_000) return [];
    if (bounds.some((bound, index) => new Date(index === 0 ? start : end).toISOString() !== bound.replace(/Z$/, '.000Z'))) {
      return [];
    }
    if (windows.some(window => start - GUARD_MS < window.end + DRAIN_MS + GUARD_MS
      && end + DRAIN_MS + GUARD_MS > window.start - GUARD_MS)) {
      return [];
    }
    windows.push({ start, end });
  }
  return windows;
}

const EXPECTED = [
  ['2026-12-29T14:30:00.000Z', '2026-12-29T21:00:00.000Z'],
  ['2026-12-30T14:30:00.000Z', '2026-12-30T21:00:00.000Z'],
  ['2026-12-31T14:30:00.000Z', '2026-12-31T21:00:00.000Z'],
  ['2027-01-06T14:30:00.000Z', '2027-01-06T21:00:00.000Z'],
];
const NAME = 'ENTRY_GATE_EVIDENCE_WINDOWS_UTC';

let ok = true;
const controls = [
  ['span 6.5 h + 1 s', '2026-12-29T14:30:00Z/2026-12-29T21:00:01Z', 0],
  ['absent', undefined, 0],
  ['one good interval', '2026-12-29T14:30:00Z/2026-12-29T21:00:00Z', 1],
  ['five intervals', Array(5).fill(0).map((_, i) => `2027-02-0${i + 1}T14:30:00Z/2027-02-0${i + 1}T21:00:00Z`).join(','), 0],
];
for (const [label, v, want] of controls) {
  const got = parseWindows(v).length;
  console.log(`control ${label}: ${got} (want ${want})`);
  if (got !== want) ok = false;
}

const path = process.argv[2];
if (path === '--loaded') {
  const value = process.env[NAME];
  console.log(`loaded by node --env-file: ${value === undefined ? 'ABSENT' : `bytes ${Buffer.byteLength(value)} sha256 ${crypto.createHash('sha256').update(value).digest('hex')}`}`);
  const w = parseWindows(value).map(x => [new Date(x.start).toISOString(), new Date(x.end).toISOString()]);
  console.log(`D's parser: ${w.length} window(s)`);
  for (const [s, e] of w) console.log(`  ${s} -> ${e}`);
  if (JSON.stringify(w) !== JSON.stringify(EXPECTED)) { console.log('NOT the four expected sessions'); ok = false; }
  console.log(ok ? 'RESULT PASS' : 'RESULT FAIL');
  process.exit(ok ? 0 : 1);
}
if (!path) { console.log('usage: node r2_windows_check.cjs <path to .env> | --loaded'); process.exit(2); }
const raw = fs.readFileSync(path, 'utf8');
const lines = raw.split('\n').filter(l => l.startsWith(NAME + '='));
console.log(`${path}: ${lines.length} line(s) starting ${NAME}=`);
if (lines.length !== 1) {
  ok = false;
} else {
  const value = lines[0].slice(NAME.length + 1);
  const dirty = /["' \t\r]/.test(value);
  console.log(`value bytes ${Buffer.byteLength(value)} sha256 ${crypto.createHash('sha256').update(value).digest('hex')}${dirty ? ' · CONTAINS a quote, space, tab or CR' : ''}`);
  if (dirty) ok = false;
  const w = parseWindows(value).map(x => [new Date(x.start).toISOString(), new Date(x.end).toISOString()]);
  console.log(`D's parser: ${w.length} window(s)`);
  for (const [s, e] of w) console.log(`  ${s} -> ${e}`);
  if (JSON.stringify(w) !== JSON.stringify(EXPECTED)) { console.log('NOT the four expected sessions'); ok = false; }
}
console.log(ok ? 'RESULT PASS' : 'RESULT FAIL');
process.exit(ok ? 0 : 1);
