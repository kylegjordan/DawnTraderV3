// Replay of the BRANCH HEAD's alert lock (server/services/system-alert-file-lock.mjs, withAlertFileLock) under the
// markDecided burst shape. Owed by B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md §2.3(b) "Which lock, stated" (Langston
// 1585653345882865818): nothing may tune WAIT_MS or RETRY_MS until a replay of the head's lock exists.
// Unlike alert-lock-drift-replay.mjs this does NOT reimplement the lock: it imports the real module, passed as a path
// (extract it at a ref first: git show <ref>:server/services/system-alert-file-lock.mjs > /tmp/lock.mjs).
// N writers each do W ms of synchronous work under the lock (the whole-file write); an engine-clock setInterval
// measures drift the way central-clock.ts does (lastTickTime + INTERVAL). It also counts writers that THREW
// (the head lock gives up after WAIT_MS and throws; the old in-file lock force-acquired instead).
// Usage: node alert-headlock-drift-replay.mjs <lock-module-path> <N> <W ms> forget|await
import os from 'os'; import path from 'path'; import fs from 'fs'; import { pathToFileURL } from 'url';
const [MOD, Nraw, Wraw, MODE] = process.argv.slice(2);
const N = +Nraw, W = +Wraw;
if (!MOD || !(N > 0) || !(W >= 0) || !['forget', 'await'].includes(MODE)) {
  console.error('usage: node alert-headlock-drift-replay.mjs <lock-module-path> <N> <W ms> forget|await'); process.exit(2);
}
const { withAlertFileLock } = await import(pathToFileURL(path.resolve(MOD)).href);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'headlock-replay-'));
const LEDGER = path.join(dir, 'ledger.jsonl');
const busy = ms => { const t = Date.now(); while (Date.now() - t < ms) {} };
const INTERVAL = 1000; let last = Date.now(); const drifts = [];
const clk = setInterval(() => { const now = Date.now(); const d = now - (last + INTERVAL); if (d > 100) drifts.push(d); last = now; }, INTERVAL);
let ok = 0, threw = 0; const other = [];
const one = () => withAlertFileLock(LEDGER, () => busy(W)).then(() => { ok++; }, e => {
  if (/failed to acquire lock/.test(String(e && e.message))) threw++; else other.push(String(e && e.message));
});
setTimeout(async () => {
  const t0 = Date.now();
  if (MODE === 'forget') { const ps = []; for (let i = 0; i < N; i++) ps.push(one()); await Promise.all(ps); }
  else { for (let i = 0; i < N; i++) await one(); }
  const span = Date.now() - t0;
  setTimeout(() => {
    clearInterval(clk);
    const left = fs.readdirSync(dir).filter(f => f !== 'ledger.jsonl');
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(`node=${process.version} platform=${process.platform} mode=${MODE} N=${N} W=${W}ms span=${span}ms ok=${ok} threw_timeout=${threw} other_errors=${other.length} max_drift=${Math.max(0, ...drifts)}ms drift_lines=${drifts.length} sum_drift=${drifts.reduce((a, b) => a + b, 0)}ms leftover_files=${left.length}`);
    if (other.length) console.log('other:', other.slice(0, 3).join(' | '));
  }, 1500);
}, 1200);
