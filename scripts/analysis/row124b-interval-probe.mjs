import assert from 'node:assert/strict';

// Row 124b (P19-B-DROUGHT-2) library-behaviour probe for the two OHLC cleanup timers.
// Both caches arm `setInterval(() => this.cleanup(), 600_000)` in their constructors.
// The question: after a late fire, does the NEXT fire count from the original arm phase
// (arm + k x cadence) or from the late fire's own start? This decides whether serving
// evidence may project later cleanups from one arm receipt, or must carry every actual start.
// Scaled down to a 200 ms cadence. Timing tolerances are generous; the assertions test the
// rescheduling base, not the jitter.

const now = () => Number(process.hrtime.bigint() / 1000000n);
const busy = (forMs) => { const end = now() + forMs; while (now() < end) { /* block the loop */ } };
const CADENCE = 200;
const JITTER = 60;

function lateStartAndLongCallback() {
  return new Promise((resolve) => {
    const t0 = now();
    const starts = [];
    const handle = setInterval(() => {
      starts.push(now() - t0);
      if (starts.length === 2) busy(300);
      if (starts.length === 5) { clearInterval(handle); resolve(starts); }
    }, CADENCE);
    busy(450); // the first fire (nominally 200) cannot start before 450
  });
}

function twoTimersOneBusyTurn() {
  return new Promise((resolve) => {
    const t0 = now();
    const a = [];
    const b = [];
    const ha = setInterval(() => {
      a.push(now() - t0);
      if (a.length === 1) busy(300);
      if (a.length === 4) clearInterval(ha);
    }, CADENCE);
    const hb = setInterval(() => {
      b.push(now() - t0);
      if (b.length === 4) { clearInterval(hb); setTimeout(() => resolve({ a, b }), 20); }
    }, CADENCE);
  });
}

const single = await lateStartAndLongCallback();
const gaps = single.map((value, index) => (index ? value - single[index - 1] : value));
// The first fire was held to >= 450 by the blocked loop.
assert.ok(single[0] >= 450, `first fire ${single[0]}`);
// The second fire counts from the late first start, not from the arm phase (400).
assert.ok(gaps[1] >= CADENCE && gaps[1] < CADENCE + JITTER, `second gap ${gaps[1]}`);
// A 300 ms callback on fire 2 holds fire 3 until the callback returns.
assert.ok(gaps[2] >= 300 && gaps[2] < 300 + JITTER, `third gap ${gaps[2]}`);
// Fire 4 counts from fire 3's late start again.
assert.ok(gaps[3] >= CADENCE && gaps[3] < CADENCE + JITTER, `fourth gap ${gaps[3]}`);
// The fixed-phase projection (arm + 4 x cadence = 800) is wrong by the accumulated lateness.
const fixedPhaseError = single[3] - 4 * CADENCE;
assert.ok(fixedPhaseError > 300, `fixed-phase error ${fixedPhaseError}`);

const pair = await twoTimersOneBusyTurn();
// Timer B was due with A but ran only after A's 300 ms callback, in the same loop turn.
assert.ok(pair.b[0] >= pair.a[0] + 280, `B first ${pair.b[0]} vs A first ${pair.a[0]}`);
// B's next fire counts from B's OWN late start, not from the turn's start (A's start).
const bGap = pair.b[1] - pair.b[0];
assert.ok(bGap >= CADENCE && bGap < CADENCE + JITTER, `B second gap ${bGap}`);

console.log(JSON.stringify({
  evidence: 'local Node library-behaviour probe, scaled cadence',
  node: process.version, cadenceMs: CADENCE,
  lateStartAndLongCallback: { starts: single, gaps, fixedPhaseErrorAtFire4Ms: fixedPhaseError },
  twoTimersOneBusyTurn: { ...pair, bSecondGapMs: bGap },
  reading: 'each repeat counts from that timer\'s own actual start; lateness carries into every later fire',
}, null, 2));
