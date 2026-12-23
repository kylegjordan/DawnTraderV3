#!/usr/bin/env node
// Row 124b (P19-B-DROUGHT-2) Step 2, amendment 124b-A2 condition 2: where can serving evidence read a repeat
// timer's loop-time start, and is the in-callback monotonic clock a usable proxy for it?
//
// Standalone, offline, scaled (200 ms cadence stands in for 600,000 ms). Reads the undocumented Timeout field
// `_idleStart`, which Node's lib/internal/timers.js sets in insert() and re-sets in listOnTimeout's finally block
// after each repeat callback, from a `start = binding.getLibuvNow()` read immediately before the callback.
// Nothing here touches the application.
//
// Phase 1 (chain): one repeat timer B, 30 fires, no load, then a negative-control fire.
// Phase 2 (paired rounds): each round arms a fresh blocker A and then B in the same 200 ms list; A blocks the loop
// BLOCK_MS inside its first callback, so B's first callback runs after the block in the same turn. B reads its
// start through a nextTick and both are cleared. Pass --hooks to run inside an AsyncLocalStorage context.
//
// Assertions (exit 1 on any failure):
//  1. Inside B's callback n, `_idleStart` holds B's PREVIOUS start (a read at the next callback lags one).
//  2. A process.nextTick queued inside B's callback n reads B's CURRENT start (same turn, no lag).
//  3. On the loop clock, B's start-to-start gap is never below the cadence.
//  4. Node takes B's start fresh, after A's block: in every paired round B's start is at least BLOCK_MS late
//     (positive control: the block preceded B) and the offset (in-callback performance.now() minus loop start)
//     stays within 2 ms of the unloaded chain's median. The chain's offset spread is the in-callback proxy's error.
//  5. Negative control: clearing B inside its callback suppresses the re-insert, so a nextTick read on that fire
//     returns the PREVIOUS start (a stale value the instrument must not record as a start).
import { performance } from 'node:perf_hooks';
import { AsyncLocalStorage } from 'node:async_hooks';

const CADENCE = 200;
const FIRES = 30;
const ROUNDS = 10;
const BLOCK_MS = 150;
const hooks = process.argv.includes('--hooks');
const als = new AsyncLocalStorage();
const busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end) { /* spin */ } };

function chain(done) {
  const rows = [];
  let n = 0;
  const b = setInterval(() => {
    n++;
    const row = { n, inCallbackIdleStart: b._idleStart, perfNow: performance.now(), tickIdleStart: null };
    rows.push(row);
    process.nextTick(() => { row.tickIdleStart = b._idleStart; });
    if (n === FIRES + 1) { clearInterval(b); setTimeout(() => done(rows), 20); }
  }, CADENCE);
}

function paired(k, out, done) {
  if (k === ROUNDS) return done(out);
  const armedPerf = performance.now();
  const a = setInterval(() => { busy(BLOCK_MS); clearInterval(a); }, CADENCE);
  const armedLoop = a._idleStart;
  const b = setInterval(() => {
    const perfNow = performance.now();
    process.nextTick(() => {
      out.push({ round: k + 1, armedLoop, start: b._idleStart, perfNow, armedPerf });
      clearInterval(b);
      setTimeout(() => paired(k + 1, out, done), 10);
    });
  }, CADENCE);
}

function report(all, pairs) {
  const fails = [];
  const rows = all.slice(0, FIRES);
  const control = all[FIRES];
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].inCallbackIdleStart !== rows[i - 1].tickIdleStart) fails.push(`1/2 at fire ${rows[i].n}`);
    const gap = rows[i].tickIdleStart - rows[i - 1].tickIdleStart;
    if (!(gap >= CADENCE)) fails.push(`3: loop gap ${gap} at fire ${rows[i].n}`);
  }
  const offsets = rows.map((r) => r.perfNow - r.tickIdleStart);
  const median = [...offsets].sort((x, y) => x - y)[Math.floor(offsets.length / 2)];
  const pairRows = pairs.map((p) => ({ round: p.round, latenessMs: p.start - (p.armedLoop + CADENCE), offsetMs: +(p.perfNow - p.start).toFixed(2) }));
  for (const p of pairRows) {
    if (!(p.latenessMs >= BLOCK_MS)) fails.push(`4: round ${p.round} lateness ${p.latenessMs} < ${BLOCK_MS}; block did not precede B`);
    if (Math.abs(p.offsetMs - median) > 2) fails.push(`4: round ${p.round} offset ${p.offsetMs} vs median ${median.toFixed(2)}`);
  }
  if (!control || control.tickIdleStart !== control.inCallbackIdleStart) fails.push(`5: control fire did not read the stale start`);
  console.log(JSON.stringify({
    node: process.version,
    hooks,
    cadenceMs: CADENCE,
    chain: { fires: rows.length, offsetMs: { min: +Math.min(...offsets).toFixed(2), median: +median.toFixed(2), max: +Math.max(...offsets).toFixed(2), spread: +(Math.max(...offsets) - Math.min(...offsets)).toFixed(2) } },
    paired: pairRows,
    control: control && { inCallbackIdleStart: control.inCallbackIdleStart, tickIdleStart: control.tickIdleStart },
    fails,
  }, null, 2));
  process.exit(fails.length ? 1 : 0);
}

const main = () => chain((rows) => paired(0, [], (pairs) => report(rows, pairs)));
if (hooks) als.run({ probe: true }, main); else main();
