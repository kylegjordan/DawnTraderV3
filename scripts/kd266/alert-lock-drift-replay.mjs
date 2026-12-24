// Replay of 5ecd7ee24's lock + markDecided shape: N fire-and-forget whole-file writers (sync work W ms each),
// lock retry = setTimeout(100) on EEXIST (system-alerts.ts:401-430), and an engine-clock setInterval measuring
// drift the way central-clock.ts does (lastTickTime + INTERVAL). Prints the largest single drift line.
import fs from 'fs'; import os from 'os'; import path from 'path';
const N = +process.argv[2], W = +process.argv[3], MODE = process.argv[4];
const LOCK = path.join(os.tmpdir(), 'replay-' + process.pid + '.lock');
const busy = ms => { const t = Date.now(); while (Date.now() - t < ms) {} };
async function acquire() { for (let i = 0; i < 1000; i++) { try { const fd = fs.openSync(LOCK, 'wx'); fs.closeSync(fd); return; }
  catch (e) { if (e.code !== 'EEXIST') throw e; await new Promise(r => setTimeout(r, 100)); } } throw new Error('lock'); }
async function withLock(fn) { await acquire(); try { return await fn(); } finally { fs.unlinkSync(LOCK); } }
const INTERVAL = 1000; let last = Date.now(); const drifts = [];
const clk = setInterval(() => { const now = Date.now(); const d = now - (last + INTERVAL); if (d > 100) drifts.push(d); last = now; }, INTERVAL);
setTimeout(async () => {
  const t0 = Date.now();
  if (MODE === 'forget') { const ps = []; for (let i = 0; i < N; i++) ps.push(withLock(() => busy(W))); await Promise.all(ps); }
  else { for (let i = 0; i < N; i++) await withLock(() => busy(W)); }
  const span = Date.now() - t0;
  setTimeout(() => { clearInterval(clk); console.log(`mode=${MODE} N=${N} W=${W}ms span=${span}ms max_drift=${Math.max(0,...drifts)}ms drift_lines=${drifts.length} sum_drift=${drifts.reduce((a,b)=>a+b,0)}ms`); }, 1500);
}, 1200);
