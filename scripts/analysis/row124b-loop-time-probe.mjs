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
//  4. Node takes B's start fresh, after A's block: in every paired round B's start is at least BLOCK_MS / 2 late
//     (positive control: the block preceded B), and in one extra round with NO block it is under BLOCK_MS / 2
//     (negative arm: the control is shown to return the other answer when the block is absent). The offset
//     (in-callback performance.now() minus loop start) stays within OFFSET_TOL_MS of the unloaded chain's median.
//
//     TWO CLOCKS (Langston 1585455509606105269, 2026-12-24, cited for Node v20.20.0 / libuv 1.46.0): `_idleStart` is
//     libuv's loop time, `uv__hrtime(UV_CLOCK_FAST)`, which on Linux is CLOCK_MONOTONIC_COARSE whenever its
//     resolution is <= 1 ms (staging: 1 ms); performance.now() and busy() run on uv_hrtime(), the PRECISE clock. The
//     coarse clock lags the precise one by up to CLOCK_FLOOR_MS (measured 1.8641 ms over 300,000 paired samples on
//     staging, 1.4381 ms on Helsinki). So a 150 ms block can read as 149 ms of loop-time lateness, and the in-callback
//     proxy has an error floor of about 0-2 ms that does NOT shrink with more samples. Run T11/T12 failed the old
//     `>= BLOCK_MS` bound for exactly this reason (lateness 149); Langston reproduced it on v22.22.1 (21 of 200).
//     The bound therefore sits at the separation point between the two hypotheses: block preceded B (~150 ms) versus
//     a stale or pre-block start (~0-1 ms). BLOCK_MS / 2 leaves ~75 ms either side, far above the clock seam.
//     Companion bound on the PRECISE clock (Langston 1585457932550676542): armedPerf was collected and never read.
//     Real elapsed from arming to B's callback must be at least CADENCE + LATE_BOUND_MS when blocked, and under it
//     in the negative arm: one separation point for both arms, as for lateness. Blocked, B runs after A spins
//     BLOCK_MS on the precise clock, so elapsed is ~CADENCE + BLOCK_MS; unblocked it is ~CADENCE. The two hypotheses
//     are BLOCK_MS apart and the bound sits halfway (Langston F-6, 1585462908836380928). A bound placed on the
//     expectation instead (CADENCE + BLOCK_MS - CLOCK_FLOOR_MS, the first version) is at the mercy of the host tick:
//     the difference of two downward-truncated coarse reads can EXCEED the true interval by up to one tick, so A can
//     fire up to one coarse tick early in precise terms; at 1 ms resolution that left ~1.4 ms of margin, and on a
//     4 ms-tick host a correct run would fail. The quantity that sets the error is the host tick, which the receipt
//     below records. This bound does not replace the loop-time bound: it shows only that B ran after the block, not
//     that B's loop start was read fresh.
//     RECEIPT: pass --clock-res-ns=<n>, the run host's clock_getres(CLOCK_MONOTONIC_COARSE) in ns read just before
//     the run, so CLOCK_FLOOR_MS stands beside a measurement. Node cannot read it itself; absent, it prints null.
//  5. Negative control: clearing B inside its callback suppresses the re-insert, so a nextTick read on that fire
//     returns the PREVIOUS start (a stale value the instrument must not record as a start).
import { performance } from 'node:perf_hooks';
import { AsyncLocalStorage } from 'node:async_hooks';

const CADENCE = 200;
const FIRES = 30;
const ROUNDS = 10;
const BLOCK_MS = 150;
const LATE_BOUND_MS = BLOCK_MS / 2; // hypothesis separation point, not the nominal block (see assertion 4)
const CLOCK_FLOOR_MS = 2; // coarse-vs-precise clock lag envelope, measured max 1.8641 ms on staging (assertion 4)
const OFFSET_TOL_MS = 2 * CLOCK_FLOOR_MS; // offset and median each carry up to one floor of coarse lag
const ELAPSED_MIN_MS = CADENCE + LATE_BOUND_MS; // companion bound, precise clock, blocked rounds (separation point)
const ELAPSED_NEG_MAX_MS = CADENCE + LATE_BOUND_MS; // companion bound, precise clock, negative arm
const hooks = process.argv.includes('--hooks');
const resArg = process.argv.find((a) => a.startsWith('--clock-res-ns='));
const clockResNs = resArg ? Number(resArg.slice('--clock-res-ns='.length)) : null;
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

// Rounds 1..ROUNDS block; round ROUNDS + 1 is the negative arm (A fires and clears but does not block).
function paired(k, out, done) {
  if (k === ROUNDS + 1) return done(out);
  const blocked = k < ROUNDS;
  const armedPerf = performance.now();
  const a = setInterval(() => { if (blocked) busy(BLOCK_MS); clearInterval(a); }, CADENCE);
  const armedLoop = a._idleStart;
  const b = setInterval(() => {
    const perfNow = performance.now();
    process.nextTick(() => {
      out.push({ round: k + 1, blocked, armedLoop, start: b._idleStart, perfNow, armedPerf });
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
  const pairRows = pairs.map((p) => ({ round: p.round, blocked: p.blocked, latenessMs: p.start - (p.armedLoop + CADENCE), offsetMs: +(p.perfNow - p.start).toFixed(2), elapsedMs: +(p.perfNow - p.armedPerf).toFixed(2) }));
  const negative = pairRows.filter((p) => !p.blocked);
  if (negative.length !== 1) fails.push(`4: expected exactly one negative-arm round, got ${negative.length}`);
  for (const p of pairRows) {
    if (p.blocked && !(p.latenessMs >= LATE_BOUND_MS)) fails.push(`4: round ${p.round} lateness ${p.latenessMs} < ${LATE_BOUND_MS}; block did not precede B`);
    if (!p.blocked && !(p.latenessMs < LATE_BOUND_MS)) fails.push(`4: negative round ${p.round} lateness ${p.latenessMs} >= ${LATE_BOUND_MS} with no block`);
    if (p.blocked && !(p.elapsedMs >= ELAPSED_MIN_MS)) fails.push(`4: round ${p.round} elapsed ${p.elapsedMs} < ${ELAPSED_MIN_MS} on the precise clock`);
    if (!p.blocked && !(p.elapsedMs < ELAPSED_NEG_MAX_MS)) fails.push(`4: negative round ${p.round} elapsed ${p.elapsedMs} >= ${ELAPSED_NEG_MAX_MS} with no block`);
    if (Math.abs(p.offsetMs - median) > OFFSET_TOL_MS) fails.push(`4: round ${p.round} offset ${p.offsetMs} vs median ${median.toFixed(2)} (tolerance ${OFFSET_TOL_MS})`);
  }
  if (!control || control.tickIdleStart !== control.inCallbackIdleStart) fails.push(`5: control fire did not read the stale start`);
  console.log(JSON.stringify({
    node: process.version,
    hooks,
    cadenceMs: CADENCE,
    platform: `${process.platform} ${process.arch}`,
    clockResNs,
    bounds: { blockMs: BLOCK_MS, lateBoundMs: LATE_BOUND_MS, clockFloorMs: CLOCK_FLOOR_MS, offsetTolMs: OFFSET_TOL_MS, elapsedMinMs: ELAPSED_MIN_MS, elapsedNegMaxMs: ELAPSED_NEG_MAX_MS },
    chain: { fires: rows.length, offsetMs: { min: +Math.min(...offsets).toFixed(2), median: +median.toFixed(2), max: +Math.max(...offsets).toFixed(2), spread: +(Math.max(...offsets) - Math.min(...offsets)).toFixed(2) } },
    paired: pairRows,
    control: control && { inCallbackIdleStart: control.inCallbackIdleStart, tickIdleStart: control.tickIdleStart },
    fails,
  }, null, 2));
  process.exit(fails.length ? 1 : 0);
}

const main = () => chain((rows) => paired(0, [], (pairs) => report(rows, pairs)));
if (hooks) als.run({ probe: true }, main); else main();
