import assert from 'node:assert/strict';

// Fixture timestamps are integer millisecond offsets on one boot's clock.
function locateTimers(expected, observed) {
  const missing = [];
  const spans = [];
  for (const { id, kind, requestedMs } of expected) {
    const matches = observed.filter(event => event.id === id);
    if (matches.length !== 1) {
      missing.push(id);
      continue;
    }
    const [event] = matches;
    if (event.state === 'skipped' && kind === 'feed' && event.reason) continue;
    if (!Number.isSafeInteger(event.startMs) || !Number.isSafeInteger(event.endMs)
      || event.startMs < requestedMs || event.endMs < event.startMs
      || (kind !== 'feed' && (!Number.isInteger(event.evictions) || event.evictions < 0))) {
      missing.push(id);
      continue;
    }
    spans.push({ ...event, kind, requestedMs });
  }
  for (const { id } of observed) {
    if (!expected.some(root => root.id === id)) missing.push(id);
  }
  return { missing, spans };
}

// Test one next callback per independently captured timer arm. The arm is a
// separate input from the callback. A callback cannot supply its own due time.
function locateNextCleanups(boot, readThroughMs, arms, callbacks) {
  const timerKinds = ['crypto-ohlc', 'xstock-ohlc'];
  const expected = [];
  const missingArms = [];
  const key = ({ boot, kind, generation }) => JSON.stringify([boot, kind, generation]);
  for (const kind of timerKinds) {
    const matches = arms.filter(arm => arm.boot === boot && arm.kind === kind);
    const [arm] = matches;
    if (matches.length !== 1 || arm.cadenceMs !== 600_000
      || !Number.isSafeInteger(arm.armedMs) || !Number.isSafeInteger(arm.generation)) {
      missingArms.push(kind);
      continue;
    }
    expected.push({ id: key(arm), kind, requestedMs: arm.armedMs + arm.cadenceMs });
  }
  const observed = callbacks.map(callback => ({
    ...callback, id: key(callback), endMs: callback.endMs <= readThroughMs ? callback.endMs : undefined,
  }));
  const { missing, spans } = locateTimers(expected, observed);
  return {
    disposition: missingArms.length || missing.length ? 'inconclusive — timer-unlocated' : 'located',
    expected, missingArms, missing, spans,
  };
}

// Carry every expected cleanup occurrence of each timer through the read window. Node counts
// each repeat from that timer's own actual start (scripts/analysis/row124b-interval-probe.mjs),
// so occurrence k > 1 is due at the previous callback's start + cadence, never at arm + k x
// cadence: one late fire moves every later one. A callback a full cadence or more after its due
// cannot be told apart from a skipped occurrence, so it is refused. The read must extend past the
// last due occurrence until that callback completes, or the result stays inconclusive.
// 124b-A2 r2 (Langston 1585250731785453610): the early-start tolerance is declared by the caller
// before the read (1 ms on captured loop time, the declared proxy bound on an in-callback reading),
// never defaulted. A chain belongs to one process instance: a restart pinned inside the read from
// the deploy record and PM2 counter, or a callback from another boot, refuses the read. Each
// instance is then graded by its own call with the read cut at the restart; the two are never bridged.
// Confirmation round (Langston 1585414986266705931): startMs is captured loop time, the chain's only
// clock. Each callback also carries prevMs (the _idleStart it replaced), monoMs (the in-callback
// monotonic start) and wallMs (placement only, read at callback ENTRY beside monoMs, never at emit,
// so body duration cannot enter the series). A missing prevMs is prev-unreadable; a start that does
// not advance past prevMs is start_not_advanced. start_not_advanced re-types a case 'early' already
// catches (dueMs is the accepted previous start + cadence, so start <= prev implies start <= due -
// cadence); it exists so the F-4 discriminator cannot silently vanish. prev-unreadable catches a case
// nothing else catches: an on-time chain with prevMs absent would otherwise be located (Langston
// F-4, 1585453170165809163). It is checked before early, so an early start with prev absent is
// labelled prev-unreadable, the instrument fault, not a timer fault (F-2). The
// per-instance spread of monoMs - startMs is reported and gated by the pre-registered 2 ms ceiling,
// so an unreadable monoMs refuses. wall - loop is returned as a signed series ordered by loop time
// (a spike and a persistent step, an NTP step and a pause, differ only in the series); a step larger
// than the declared threshold refuses the placement leg (wall_step), never the cadence leg, and
// 'placed' needs at least one step. No threshold is pre-registered until the first read reports the
// series, so an undeclared threshold reports it and places nothing. An armed kind whose read holds
// no due occurrence refuses (no-occurrence): an empty read is never 'located'.
// xStock removals are split: evictionsCache and evictionsAvailability (two maps); crypto has one.
const PROXY_CEILING_MS = 2;
function locateCleanupChain(boot, readThroughMs, arms, callbacks, clockToleranceMs, restartsMs = [],
  { wallStepThresholdMs } = {}) {
  const timerKinds = ['crypto-ohlc', 'xstock-ohlc'];
  const missingArms = [];
  const gaps = [];
  const chains = {};
  const refusals = [];
  if (!Number.isSafeInteger(clockToleranceMs) || clockToleranceMs < 0) refusals.push('undeclared-tolerance');
  if (!Array.isArray(restartsMs) || restartsMs.some(at => !Number.isSafeInteger(at))) refusals.push('restarts-unreadable');
  else if (restartsMs.some(at => at > 0 && at <= readThroughMs)) refusals.push('restart-in-window');
  if (refusals.length) {
    return { disposition: 'inconclusive — timer-unlocated', refusals, missingArms, gaps, chains, clockToleranceMs };
  }
  for (const kind of timerKinds) {
    const matches = arms.filter(arm => arm.boot === boot && arm.kind === kind);
    const [arm] = matches;
    if (matches.length !== 1 || arm.cadenceMs !== 600_000
      || !Number.isSafeInteger(arm.armedMs) || !Number.isSafeInteger(arm.generation)) {
      missingArms.push(kind);
      continue;
    }
    const own = callbacks.filter(callback => callback.kind === kind);
    for (const callback of own) {
      if (callback.boot !== boot) {
        gaps.push({ kind, reason: 'restart-in-window', startMs: callback.startMs });
      } else if (callback.generation !== arm.generation) {
        gaps.push({ kind, reason: 'wrong-identity', startMs: callback.startMs });
      }
    }
    const mine = own.filter(callback => callback.boot === boot && callback.generation === arm.generation)
      .sort((left, right) => left.startMs - right.startMs);
    const chain = [];
    let dueMs = arm.armedMs + arm.cadenceMs;
    let index = 0;
    while (dueMs <= readThroughMs) {
      const callback = mine[index];
      let reason = null;
      if (!callback) reason = 'missing';
      else if (!Number.isSafeInteger(callback.prevMs)) reason = 'prev-unreadable';
      else if (Number.isSafeInteger(callback.startMs) && callback.startMs <= callback.prevMs) reason = 'start_not_advanced';
      else if (!Number.isSafeInteger(callback.startMs) || callback.startMs < dueMs - clockToleranceMs) reason = 'early';
      else if (callback.startMs - dueMs >= arm.cadenceMs) reason = 'late-beyond-cadence';
      else if (!Number.isSafeInteger(callback.endMs) || callback.endMs < callback.startMs
        || callback.endMs > readThroughMs) reason = 'unfinished';
      else if (!isCount(callback.evictionsCache)
        || (kind === 'xstock-ohlc' && !isCount(callback.evictionsAvailability))) reason = 'no-count';
      if (reason) {
        gaps.push({ kind, reason, dueMs, startMs: callback?.startMs });
        break;
      }
      chain.push({ dueMs, startMs: callback.startMs, endMs: callback.endMs, monoMs: callback.monoMs,
        wallMs: callback.wallMs, evictionsCache: callback.evictionsCache,
        ...(kind === 'xstock-ohlc' ? { evictionsAvailability: callback.evictionsAvailability } : {}),
        lateMs: callback.startMs - dueMs });
      dueMs = callback.startMs + arm.cadenceMs;
      index += 1;
    }
    if (!gaps.some(gap => gap.kind === kind)) {
      for (const callback of mine.slice(index)) {
        if (callback.startMs <= readThroughMs) gaps.push({ kind, reason: 'unexpected', startMs: callback.startMs });
      }
    }
    chains[kind] = chain;
    if (!chain.length && !gaps.some(gap => gap.kind === kind)) refusals.push('no-occurrence');
  }
  // One process instance: both kinds share its clocks, so both cross-checks span every chained run.
  const runs = Object.entries(chains).flatMap(([kind, chain]) => chain.map(run => ({ kind, ...run })))
    .sort((left, right) => left.startMs - right.startMs);
  let proxySpreadMs = null;
  if (runs.some(run => !Number.isFinite(run.monoMs))) refusals.push('proxy-unreadable');
  else if (runs.length) {
    const offsets = runs.map(run => run.monoMs - run.startMs);
    proxySpreadMs = Math.max(...offsets) - Math.min(...offsets);
    if (proxySpreadMs > PROXY_CEILING_MS) refusals.push('proxy-spread-over-ceiling');
  }
  const placement = { wallStepThresholdMs: wallStepThresholdMs ?? null, offsetSpreadMs: null, maxStepMs: null,
    series: null, steps: null };
  if (runs.some(run => !Number.isSafeInteger(run.wallMs))) placement.disposition = 'refused — wall-unreadable';
  else if (wallStepThresholdMs !== undefined
    && (!Number.isSafeInteger(wallStepThresholdMs) || wallStepThresholdMs < 0)) {
    placement.disposition = 'refused — undeclared-wall-threshold';
  } else {
    const offsets = runs.map(run => run.wallMs - run.startMs);
    placement.series = runs.map((run, index) => ({ kind: run.kind, loopMs: run.startMs, offsetMs: offsets[index] }));
    placement.steps = offsets.slice(1).map((offset, index) => offset - offsets[index]);
    placement.offsetSpreadMs = offsets.length ? Math.max(...offsets) - Math.min(...offsets) : null;
    placement.maxStepMs = placement.steps.length ? Math.max(...placement.steps.map(Math.abs)) : null;
    placement.disposition = wallStepThresholdMs === undefined ? 'unthresholded — series reported'
      : !placement.steps.length ? 'refused — no-step'
      : placement.maxStepMs > wallStepThresholdMs ? 'refused — wall_step' : 'placed';
  }
  return {
    disposition: missingArms.length || gaps.length || refusals.length ? 'inconclusive — timer-unlocated' : 'located',
    refusals, missingArms, gaps, chains, clockToleranceMs, proxyCeilingMs: PROXY_CEILING_MS, proxySpreadMs, placement,
  };
}
const isCount = value => Number.isInteger(value) && value >= 0;

function settleTicks(ticks, events) {
  const key = ({ boot, clockEpoch, tick }) => JSON.stringify([boot, clockEpoch, tick]);
  const tickCounts = new Map();
  for (const tick of ticks) {
    const identity = key(tick);
    tickCounts.set(identity, (tickCounts.get(identity) ?? 0) + 1);
  }
  const orphanEdges = [];
  const edgesByTick = new Map();
  for (const edge of events) {
    const identity = key(edge);
    if (!tickCounts.has(identity)) {
      orphanEdges.push(edge);
      continue;
    }
    if (!edgesByTick.has(identity)) edgesByTick.set(identity, []);
    edgesByTick.get(identity).push(edge);
  }
  const receipt = [];
  const unpaired = [];
  for (const tick of ticks) {
    const identity = key(tick);
    const byIdentity = edgesByTick.get(identity) ?? [];
    const timeouts = byIdentity.filter(event => event.kind === 'timeout');
    const settlements = byIdentity.filter(event => event.kind === 'settlement');
    const [timeout] = timeouts;
    const [settlement] = settlements;
    if (tickCounts.get(identity) !== 1 || byIdentity.length !== timeouts.length + settlements.length
      || timeouts.length > 1 || settlements.length !== 1
      || !byIdentity.every(({ atMs }) => Number.isSafeInteger(atMs)) || settlement.atMs < tick.emittedMs
      || (timeout && (timeout.atMs < tick.emittedMs || timeout.atMs > settlement.atMs))) {
      unpaired.push(tick);
      continue;
    }
    receipt.push({ ...tick, timeoutMs: timeout?.atMs, settlementMs: settlement.atMs, outcome: settlement.outcome });
  }
  return {
    reconciled: unpaired.length === 0 && orphanEdges.length === 0,
    unpaired, orphanEdges, receipt, timedOut: receipt.filter(tick => tick.timeoutMs !== undefined).length,
  };
}

function sweep(arm, ticks, timers, endpoints) {
  const { missing, spans } = locateTimers(timers, endpoints);
  const footprints = [];
  const excludedStalls = [];
  for (const { tick, previousEmittedMs, emittedMs } of ticks) {
    const dueMs = previousEmittedMs + 1000;
    if (dueMs < arm.startMs || dueMs >= arm.endMs) continue;
    const delayMs = emittedMs - dueMs;
    if (delayMs >= 10_000) {
      excludedStalls.push({ tick, dueMs, delayMs });
      continue;
    }
    const windowStartMs = delayMs > 0 ? dueMs : previousEmittedMs;
    footprints.push({
      tick, dueMs, emittedMs, windowStartMs, delayMs,
      timers: spans.filter(span =>
        span.startMs < emittedMs && span.endMs >= windowStartMs).map(span => span.id),
      stall: delayMs >= 1000,
    });
  }
  const retained = (dropTimer, dropStall) => footprints.filter(tick =>
    !(dropTimer && tick.timers.length) && !(dropStall && tick.stall)).length;
  return {
    disposition: missing.length ? 'inconclusive — timer-unlocated' : 'located',
    missing, footprints, excludedStalls, population: footprints.length,
    withoutTimer: retained(true, false),
    withoutStall: retained(false, true),
    withoutEither: retained(true, true),
  };
}

const arm = { startMs: 1000, endMs: 9000 };
const ticks = [
  { tick: 20, previousEmittedMs: -50, emittedMs: 900 },
  { tick: 21, previousEmittedMs: 900, emittedMs: 1100 },
  { tick: 22, previousEmittedMs: 1100, emittedMs: 3300 },
  { tick: 23, previousEmittedMs: 3300, emittedMs: 3950 },
  { tick: 24, previousEmittedMs: 3950, emittedMs: 6050 },
  { tick: 25, previousEmittedMs: 6050, emittedMs: 9300 },
  { tick: 26, previousEmittedMs: 9300, emittedMs: 10_340 },
];
const timers = [
  { id: 'crypto-cleanup', kind: 'crypto-ohlc', requestedMs: 800, cadenceMs: 600_000 },
  { id: 'xstock-cleanup', kind: 'xstock-ohlc', requestedMs: 4700, cadenceMs: 600_000 },
  { id: 'queued-natural', kind: 'feed', source: 'natural', requestedMs: 1600 },
  { id: 'missed', kind: 'feed', source: 'missed', requestedMs: 400 },
  { id: 'boot', kind: 'feed', source: 'boot', requestedMs: 100 },
  { id: 'manual', kind: 'feed', source: 'manual', requestedMs: 3400 },
  { id: 'reconciled', kind: 'feed', source: 'reconciled', requestedMs: 4100 },
];
const endpoints = [
  { id: 'crypto-cleanup', startMs: 900, endMs: 1000, evictions: 0 },
  { id: 'xstock-cleanup', startMs: 9050, endMs: 9120, evictions: 1 },
  { id: 'queued-natural', startMs: 2150, endMs: 2500 },
  { id: 'missed', startMs: 5300, endMs: 5500 },
  { id: 'boot', startMs: 100, endMs: 300 },
  { id: 'manual', startMs: 3950, endMs: 3990 },
  { id: 'reconciled', state: 'skipped', reason: 'policy-before-core' },
];
const complete = sweep(arm, ticks, timers, endpoints);
assert.equal(complete.disposition, 'located');
assert.deepEqual(complete.footprints.map(tick => tick.timers), [
  ['crypto-cleanup'], ['queued-natural'], [], ['missed'], ['xstock-cleanup'],
]);
assert.deepEqual([complete.population, complete.withoutTimer, complete.withoutStall, complete.withoutEither],
  [5, 1, 2, 1]);
assert.deepEqual(complete.footprints.map(({ tick }) => tick), [21, 22, 23, 24, 25]);
assert.equal(complete.footprints[0].windowStartMs, 900);
assert(complete.footprints[4].dueMs < arm.endMs && complete.footprints[4].emittedMs >= arm.endMs);
const neighboringArm = sweep({ startMs: 9000, endMs: 12_000 }, ticks, timers, endpoints);
assert.deepEqual(neighboringArm.footprints.map(({ tick }) => tick), [26]);
const dueEdges = sweep({ startMs: 1000, endMs: 9000 }, [
  { tick: 1, previousEmittedMs: 0, emittedMs: 1000 },
  { tick: 2, previousEmittedMs: 8000, emittedMs: 8500 },
  { tick: 3, previousEmittedMs: 1000, emittedMs: 12_000 },
], timers, endpoints);
assert.deepEqual(dueEdges.footprints.map(({ tick }) => tick), [1]);
assert.equal(dueEdges.footprints[0].windowStartMs, 0);
assert.deepEqual(dueEdges.excludedStalls, [{ tick: 3, dueMs: 2000, delayMs: 10_000 }]);
const absent = sweep(arm, ticks, timers, endpoints.filter(event => event.id !== 'crypto-cleanup'));
const missingEnd = sweep(arm, ticks, timers,
  endpoints.map(event => event.id === 'xstock-cleanup' ? { ...event, endMs: undefined } : event));
const duplicate = sweep(arm, ticks, timers, [...endpoints, endpoints[0]]);
for (const check of [absent, missingEnd, duplicate]) {
  assert.equal(check.disposition, 'inconclusive — timer-unlocated');
  assert.equal(check.missing.length, 1);
}

const cleanupArms = [
  { boot: 'same-build-boot', kind: 'crypto-ohlc', generation: 1, armedMs: 100, cadenceMs: 600_000 },
  { boot: 'same-build-boot', kind: 'xstock-ohlc', generation: 1, armedMs: 300, cadenceMs: 600_000 },
];
const cleanupCallbacks = [
  { boot: 'same-build-boot', kind: 'crypto-ohlc', generation: 1, startMs: 600_100, endMs: 600_120, evictions: 0 },
  { boot: 'same-build-boot', kind: 'xstock-ohlc', generation: 1, startMs: 600_400, endMs: 600_500, evictions: 2 },
];
const checkCleanup = (arms, callbacks, through = 600_500) =>
  locateNextCleanups('same-build-boot', through, arms, callbacks);
const cleanupCoverage = checkCleanup(cleanupArms, cleanupCallbacks);
assert.equal(cleanupCoverage.disposition, 'located');
assert.deepEqual(cleanupCoverage.expected.map(({ requestedMs }) => requestedMs), [600_100, 600_300]);
assert.deepEqual(cleanupCoverage.spans.map(({ evictions }) => evictions), [0, 2]);

const missingCleanupArm = checkCleanup(cleanupArms.slice(0, 1), cleanupCallbacks);
const missingZeroEviction = checkCleanup(cleanupArms, cleanupCallbacks.slice(1));
const unfinishedCleanup = checkCleanup(cleanupArms, cleanupCallbacks, 600_499);
const wrongCleanupGeneration = checkCleanup(cleanupArms, [cleanupCallbacks[0],
  { ...cleanupCallbacks[1], generation: 2 }]);
const wrongCleanupBoot = checkCleanup(cleanupArms, [cleanupCallbacks[0],
  { ...cleanupCallbacks[1], boot: 'other-boot' }]);
const earlyCleanup = checkCleanup(cleanupArms, [cleanupCallbacks[0],
  { ...cleanupCallbacks[1], startMs: 600_299 }]);
const duplicateCleanup = checkCleanup(cleanupArms, [...cleanupCallbacks,
  { ...cleanupCallbacks[1], endMs: undefined }]);
for (const check of [missingCleanupArm, missingZeroEviction, unfinishedCleanup,
  wrongCleanupGeneration, wrongCleanupBoot, earlyCleanup, duplicateCleanup]) {
  assert.equal(check.disposition, 'inconclusive — timer-unlocated');
}
const [cryptoCleanup, xstockCleanup] = cleanupCoverage.expected;
assert.deepEqual(missingCleanupArm.missingArms, ['xstock-ohlc']);
assert.deepEqual(missingZeroEviction.missing, [cryptoCleanup.id]);
assert.deepEqual(unfinishedCleanup.missing, [xstockCleanup.id]);
assert.deepEqual(earlyCleanup.missing, [xstockCleanup.id]);
assert.deepEqual(duplicateCleanup.missing, [xstockCleanup.id]);
assert.deepEqual(wrongCleanupGeneration.missing, [xstockCleanup.id,
  JSON.stringify(['same-build-boot', 'xstock-ohlc', 2])]);
assert.deepEqual(wrongCleanupBoot.missing, [xstockCleanup.id,
  JSON.stringify(['other-boot', 'xstock-ohlc', 1])]);

const identities = [
  { boot: 'a', clockEpoch: 0, tick: 80, emittedMs: 18_000 },
  { boot: 'a', clockEpoch: 0, tick: 81, emittedMs: 43_005 },
  { boot: 'a', clockEpoch: 1, tick: 80, emittedMs: 50_000 },
  { boot: 'b', clockEpoch: 0, tick: 80, emittedMs: 55_000 },
];
const event = (index, kind, atMs, outcome) => ({ ...identities[index], kind, atMs, outcome });
const edges = [
  event(0, 'timeout', 43_000), event(1, 'settlement', 43_020, 'empty'),
  event(0, 'settlement', 44_000, 'completed'),
  event(2, 'settlement', 50_100, 'caught-error'), event(3, 'settlement', 56_000, 'completed'),
];
const scanner = settleTicks(identities, edges);
assert.equal(scanner.reconciled, true);
assert.equal(scanner.timedOut, 1);
assert.equal(scanner.unpaired.length, 0);
assert.equal(scanner.receipt[0].settlementMs, 44_000);
assert.deepEqual(scanner.receipt.map(tick => tick.outcome), ['completed', 'empty', 'caught-error', 'completed']);
const missingSettlement = settleTicks(identities, edges.filter(edge => edge.atMs !== 44_000));
assert.equal(missingSettlement.reconciled, false);
assert.deepEqual(missingSettlement.unpaired, [identities[0]]);
const orphanSettlement = { ...event(0, 'settlement', 44_000), clockEpoch: 2 };
// An otherwise identical tick number exists in both the other boot and the other clock run.
const unmatchedTimeout = { ...event(0, 'timeout', 43_000), boot: 'c' };
const orphans = settleTicks(identities, [...edges, unmatchedTimeout, orphanSettlement]);
assert.equal(orphans.reconciled, false);
assert.deepEqual(orphans.orphanEdges, [unmatchedTimeout, orphanSettlement]);
assert.equal(orphans.timedOut, 1);
const duplicateTimeout = settleTicks(identities, [...edges, edges[0]]);
assert.equal(duplicateTimeout.reconciled, false);
assert.deepEqual(duplicateTimeout.unpaired, [identities[0]]);

// Recurring cleanup: three occurrences per timer, the second crypto fire 3 s late.
const chainBoot = 'same-build-boot';
const chainCallbacks = [
  { boot: chainBoot, kind: 'crypto-ohlc', generation: 1, startMs: 600_100, endMs: 600_120, evictions: 0 },
  { boot: chainBoot, kind: 'crypto-ohlc', generation: 1, startMs: 1_203_100, endMs: 1_203_130, evictions: 1 },
  { boot: chainBoot, kind: 'crypto-ohlc', generation: 1, startMs: 1_803_100, endMs: 1_803_150, evictions: 0 },
  { boot: chainBoot, kind: 'xstock-ohlc', generation: 1, startMs: 600_400, endMs: 600_500, evictions: 2 },
  { boot: chainBoot, kind: 'xstock-ohlc', generation: 1, startMs: 1_200_400, endMs: 1_200_420, evictions: 0 },
  { boot: chainBoot, kind: 'xstock-ohlc', generation: 1, startMs: 1_800_401, endMs: 1_800_450, evictions: 0 },
];
// Test harness only: fill the confirmed run-line fields a case does not set itself. prevMs is the
// previous distinct start of that kind (the arm's loop time for the first), so a duplicated line
// repeats its twin's prev, as a duplicated log line would. monoMs trails loop time by 8.5 ms (the
// order the v22.18.0 probe measured); wall sits a fixed offset from loop time.
const WALL0 = 1_766_500_000_000;
const withClocks = (callbacks, arms) => callbacks.map((callback) => {
  const arm = arms.find(candidate => candidate.kind === callback.kind) ?? { armedMs: 0 };
  const earlier = [...new Set(callbacks.filter(other => other.kind === callback.kind)
    .map(other => other.startMs))].filter(start => start < callback.startMs);
  const { evictions, ...rest } = callback;
  return {
    prevMs: earlier.length ? Math.max(...earlier) : arm.armedMs,
    monoMs: callback.startMs + 8.5,
    wallMs: WALL0 + callback.startMs,
    evictionsCache: evictions,
    ...(callback.kind === 'xstock-ohlc' ? { evictionsAvailability: 0 } : {}),
    ...rest,
  };
});
const checkChain = (callbacks, through = 1_803_200, arms = cleanupArms, tolerance = 1, restarts = [], options) =>
  locateCleanupChain(chainBoot, through, arms, withClocks(callbacks, arms), tolerance, restarts, options);
const cleanupChain = checkChain(chainCallbacks);
assert.equal(cleanupChain.disposition, 'located');
assert.equal(cleanupChain.proxySpreadMs, 0);
assert.equal(cleanupChain.placement.disposition, 'unthresholded — series reported');
assert.equal(cleanupChain.placement.maxStepMs, 0);
// Langston F-3: the loop coordinate is asserted, not just the offsets; it is each run's loop start.
assert.deepEqual(cleanupChain.placement.series.map(({ kind, loopMs, offsetMs }) => [kind, loopMs, offsetMs]), [
  ['crypto-ohlc', 600_100, WALL0], ['xstock-ohlc', 600_400, WALL0], ['xstock-ohlc', 1_200_400, WALL0],
  ['crypto-ohlc', 1_203_100, WALL0], ['xstock-ohlc', 1_800_401, WALL0], ['crypto-ohlc', 1_803_100, WALL0]]);
// wall is read at entry: body duration alone (ends vary by kind and run) leaves the series flat.
const longBodies = checkChain(chainCallbacks.map((callback, index) => ({ ...callback, endMs: callback.startMs + 5 + index * 17 })));
assert.equal(longBodies.placement.offsetSpreadMs, 0);
assert.deepEqual(cleanupChain.chains['crypto-ohlc'].map(({ dueMs }) => dueMs), [600_100, 1_200_100, 1_803_100]);
assert.deepEqual(cleanupChain.chains['crypto-ohlc'].map(({ lateMs }) => lateMs), [0, 3000, 0]);
assert.deepEqual(cleanupChain.chains['xstock-ohlc'].map(({ dueMs }) => dueMs), [600_300, 1_200_400, 1_800_400]);
// The fixed-phase projection puts crypto fire 3 at arm + 3 x cadence, 3 s before it was due.
const fixedPhaseCryptoThird = cleanupArms[0].armedMs + 3 * 600_000;
assert.equal(cleanupChain.chains['crypto-ohlc'][2].dueMs - fixedPhaseCryptoThird, 3000);
// Read through 1,801,000: the chain expects no third crypto fire yet; a fixed-phase reader would
// demand one by 1,800,100 and find none, a false timer-unlocated.
const chainEarlyRead = checkChain(chainCallbacks.filter(callback => callback.startMs <= 1_801_000), 1_801_000);
assert.equal(chainEarlyRead.disposition, 'located');
assert.ok(fixedPhaseCryptoThird <= 1_801_000 && !chainCallbacks.some(callback =>
  callback.kind === 'crypto-ohlc' && callback.startMs >= fixedPhaseCryptoThird && callback.startMs <= 1_801_000));
const atTolerance = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_803_100
  ? { ...callback, startMs: 1_803_099 } : callback)));
assert.equal(atTolerance.disposition, 'located');

const chainMissingMiddle = checkChain(chainCallbacks.filter(callback => callback.startMs !== 1_203_100));
const chainEarly = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_803_100
  ? { ...callback, startMs: 1_803_098 } : callback)));
// Langston F-2: an early start whose prev is absent is labelled prev-unreadable (checked first).
const chainEarlyPrevUnreadable = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_803_100
  ? { ...callback, startMs: 1_803_098, prevMs: null } : callback)));
const chainUnfinished = checkChain(chainCallbacks, 1_803_140);
const chainDuplicateMid = checkChain([...chainCallbacks,
  { boot: chainBoot, kind: 'xstock-ohlc', generation: 1, startMs: 1_200_400, endMs: 1_200_420, evictions: 0 }]);
const chainDuplicateTail = checkChain([...chainCallbacks,
  { boot: chainBoot, kind: 'crypto-ohlc', generation: 1, startMs: 1_803_180, endMs: 1_803_190, evictions: 0 }]);
const chainWrongGeneration = checkChain([...chainCallbacks,
  { boot: chainBoot, kind: 'crypto-ohlc', generation: 2, startMs: 1_500_000, endMs: 1_500_010, evictions: 0 }]);
const chainNoCount = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_200_400
  ? { ...callback, evictions: undefined } : callback)));
const chainMissingArm = checkChain(chainCallbacks, 1_803_200, cleanupArms.slice(1));
// 124b-A2 r2: the tolerance is the caller's declared bound. A start 4 ms early fails at 1 ms and
// passes under a declared 5 ms bound; an undeclared or negative bound refuses the read. (The study
// declares 1 ms on loop time; option (a) leaves the proxy no tolerance, only the 2 ms ceiling.)
const fourEarly = chainCallbacks.map(callback => (callback.startMs === 1_803_100
  ? { ...callback, startMs: 1_803_096 } : callback));
const proxyBound = checkChain(fourEarly, 1_803_200, cleanupArms, 5);
assert.equal(proxyBound.disposition, 'located');
assert.equal(proxyBound.clockToleranceMs, 5);
// A restart pinned just after the read leaves it intact; one inside the read refuses it.
const restartAfterRead = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [1_803_201]);
assert.equal(restartAfterRead.disposition, 'located');
const chainFourEarly = checkChain(fourEarly);
// Called directly: the test helper's own default would otherwise supply the bound.
const chainUndeclaredTolerance = locateCleanupChain(chainBoot, 1_803_200, cleanupArms, chainCallbacks);
const chainNegativeTolerance = checkChain(chainCallbacks, 1_803_200, cleanupArms, -1);
const chainRestartInRead = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [1_500_000]);
const chainRestartAtCutoff = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [1_803_200]);
const chainUnreadableRestarts = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [Number.NaN]);
// A callback from another boot inside the read is a second process instance, not a stray identity.
const chainOtherBoot = checkChain([...chainCallbacks,
  { boot: 'restarted-boot', kind: 'xstock-ohlc', generation: 1, startMs: 1_500_000, endMs: 1_500_010, evictions: 0 }]);
// Confirmation round. A start that repeats the one it replaced (an interval cleared inside its own
// callback leaves _idleStart stale) is start_not_advanced, not an early or cadence fault.
const chainStartNotAdvanced = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_803_100
  ? { ...callback, startMs: 1_203_100, endMs: 1_803_150, prevMs: 1_203_100 } : callback)));
// The proxy spread is reported; 2 ms exactly is admitted, 2.5 ms refuses the instance.
const proxyAtCeiling = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_200_400
  ? { ...callback, monoMs: callback.startMs + 10.5 } : callback)));
assert.equal(proxyAtCeiling.disposition, 'located');
assert.equal(proxyAtCeiling.proxySpreadMs, 2);
const chainProxyOver = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_200_400
  ? { ...callback, monoMs: callback.startMs + 11 } : callback)));
const chainProxyUnreadable = checkChain(chainCallbacks.map(callback => (callback.startMs === 600_100
  ? { ...callback, monoMs: null } : callback)));
const chainPrevUnreadable = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_203_100
  ? { ...callback, prevMs: null } : callback)));
// Langston C-1: a read holding no due occurrence, or a restarted instance's short read, is never
// located; and one run gives no step, so placement cannot be granted from it.
const chainEmptyRead = locateCleanupChain(chainBoot, 500_000, cleanupArms, [], 1, [], { wallStepThresholdMs: 50 });
assert.equal(chainEmptyRead.placement.disposition, 'refused — no-step');
const oneRun = checkChain(chainCallbacks.filter(callback => callback.startMs === 600_100),
  600_200, cleanupArms.slice(0, 1), 1, [], { wallStepThresholdMs: 50 });
const oneRunBothArmed = checkChain(chainCallbacks.filter(callback => callback.startMs === 600_100),
  600_200, cleanupArms, 1, [], { wallStepThresholdMs: 50 });
assert.equal(oneRun.placement.disposition, 'refused — no-step');
const chainNoAvailability = checkChain(chainCallbacks.map(callback => (callback.startMs === 1_800_401
  ? { ...callback, evictionsAvailability: undefined } : callback)));
// Placement leg: a 120 ms step in wall - loop refuses placement under a declared 50 ms threshold and
// leaves the cadence leg located; undeclared, the series is reported and nothing is placed.
const wallStepped = chainCallbacks.map(callback => (callback.startMs === 1_200_400
  ? { ...callback, wallMs: WALL0 + callback.startMs + 120 } : callback));
const wallStep = checkChain(wallStepped, 1_803_200, cleanupArms, 1, [], { wallStepThresholdMs: 50 });
assert.equal(wallStep.disposition, 'located');
assert.equal(wallStep.placement.disposition, 'refused — wall_step');
assert.equal(wallStep.placement.maxStepMs, 120);
const wallUnthresholded = checkChain(wallStepped);
// Langston C-2: a spike and a persistent step share spread and worst step; only the signed series
// separates them (spike +120 then -120; step +120 then 0; runs ordered by loop time), and the sign separates step from pause.
const wallPersistent = checkChain(chainCallbacks.map(callback => (callback.startMs >= 1_200_400
  ? { ...callback, wallMs: WALL0 + callback.startMs + 120 } : callback)));
assert.equal(wallPersistent.placement.maxStepMs, wallUnthresholded.placement.maxStepMs);
assert.deepEqual(wallUnthresholded.placement.steps, [0, 120, -120, 0, 0]);
assert.deepEqual(wallPersistent.placement.steps, [0, 120, 0, 0, 0]);
// Langston F-5: the loop coordinate is asserted on a STEPPED case too. In the flat case wall - WALL0
// equals the loop start, so a loop axis read off the wall clock passes there; only a stepped series exposes it.
assert.deepEqual(wallPersistent.placement.series.map(({ kind, loopMs, offsetMs }) => [kind, loopMs, offsetMs]), [
  ['crypto-ohlc', 600_100, WALL0], ['xstock-ohlc', 600_400, WALL0], ['xstock-ohlc', 1_200_400, WALL0 + 120],
  ['crypto-ohlc', 1_203_100, WALL0 + 120], ['xstock-ohlc', 1_800_401, WALL0 + 120], ['crypto-ohlc', 1_803_100, WALL0 + 120]]);
const wallPause = checkChain(chainCallbacks.map(callback => (callback.startMs >= 1_200_400
  ? { ...callback, wallMs: WALL0 + callback.startMs - 120 } : callback)));
assert.deepEqual(wallPause.placement.steps, [0, -120, 0, 0, 0]);
// Langston F-1: the worst step is absolute, so a pause under a declared threshold refuses too.
const wallPauseRefused = checkChain(chainCallbacks.map(callback => (callback.startMs >= 1_200_400
  ? { ...callback, wallMs: WALL0 + callback.startMs - 120 } : callback)), 1_803_200, cleanupArms, 1, [],
  { wallStepThresholdMs: 50 });
assert.equal(wallPauseRefused.disposition, 'located');
assert.equal(wallPauseRefused.placement.disposition, 'refused — wall_step');
assert.equal(wallPauseRefused.placement.maxStepMs, 120);
assert.equal(wallUnthresholded.placement.disposition, 'unthresholded — series reported');
assert.equal(wallUnthresholded.placement.offsetSpreadMs, 120);
const wallPlaced = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [], { wallStepThresholdMs: 50 });
assert.equal(wallPlaced.placement.disposition, 'placed');
const wallNegative = checkChain(chainCallbacks, 1_803_200, cleanupArms, 1, [], { wallStepThresholdMs: -1 });
assert.equal(wallNegative.placement.disposition, 'refused — undeclared-wall-threshold');
const wallUnreadable = checkChain(chainCallbacks.map(callback => (callback.startMs === 600_400
  ? { ...callback, wallMs: null } : callback)), 1_803_200, cleanupArms, 1, [], { wallStepThresholdMs: 50 });
assert.equal(wallUnreadable.disposition, 'located');
assert.equal(wallUnreadable.placement.disposition, 'refused — wall-unreadable');
const chainReasons = {};
for (const [name, check] of Object.entries({ chainMissingMiddle, chainEarly, chainUnfinished,
  chainDuplicateMid, chainDuplicateTail, chainWrongGeneration, chainNoCount, chainMissingArm,
  chainFourEarly, chainUndeclaredTolerance, chainNegativeTolerance, chainRestartInRead,
  chainRestartAtCutoff, chainUnreadableRestarts, chainOtherBoot, chainStartNotAdvanced,
  chainProxyOver, chainProxyUnreadable, chainNoAvailability, chainPrevUnreadable, chainEmptyRead,
  oneRunBothArmed, chainEarlyPrevUnreadable })) {
  assert.equal(check.disposition, 'inconclusive — timer-unlocated', name);
  chainReasons[name] = check.refusals.length ? check.refusals
    : check.missingArms.length ? ['missing-arm'] : check.gaps.map(({ reason }) => reason);
}
assert.deepEqual(chainReasons, {
  chainMissingMiddle: ['late-beyond-cadence'], chainEarly: ['early'], chainUnfinished: ['unfinished'],
  chainDuplicateMid: ['early'], chainDuplicateTail: ['unexpected'], chainWrongGeneration: ['wrong-identity'],
  chainNoCount: ['no-count'], chainMissingArm: ['missing-arm'], chainFourEarly: ['early'],
  chainUndeclaredTolerance: ['undeclared-tolerance'], chainNegativeTolerance: ['undeclared-tolerance'],
  chainRestartInRead: ['restart-in-window'], chainRestartAtCutoff: ['restart-in-window'],
  chainUnreadableRestarts: ['restarts-unreadable'], chainOtherBoot: ['restart-in-window'],
  chainStartNotAdvanced: ['start_not_advanced'], chainProxyOver: ['proxy-spread-over-ceiling'],
  chainProxyUnreadable: ['proxy-unreadable'], chainNoAvailability: ['no-count'],
  chainPrevUnreadable: ['prev-unreadable'], chainEmptyRead: ['no-occurrence', 'no-occurrence'],
  oneRunBothArmed: ['no-occurrence'], chainEarlyPrevUnreadable: ['prev-unreadable'],
});

// One allowed nominal phase/jitter placement from Coltrane's ruling, on the registered
// eight-arm schedule. This is a counterexample for dropping the second cleanup stream.
const feedStartsSeconds = [-176, 121, 431, 709, 1010, 1307, 1629];
const cleanupStartsSeconds = (phase) => [phase - 600, phase, phase + 600, phase + 1200];
const nominalRetained = (starts) => {
  const touched = new Set();
  for (const start of starts) {
    for (let second = start; second <= start + 30; second += 1) touched.add(second);
  }
  return [0, 420, 840, 1260].map((armStart) =>
    Array.from({ length: 210 }, (_, index) => armStart + index).filter(second => !touched.has(second)).length);
};
const oneStream = nominalRetained([...feedStartsSeconds, ...cleanupStartsSeconds(173)]);
const twoStreams = nominalRetained([...feedStartsSeconds, ...cleanupStartsSeconds(173), ...cleanupStartsSeconds(76)]);
assert.deepEqual(oneStream, [148, 179, 179, 148]);
assert.deepEqual(twoStreams, [117, 179, 179, 117]);

// Grading mode (row124b-timer-log-reader.mjs writes the input). It runs only after every assertion
// above has passed, so the grader cannot grade unless its own controls hold; it prints only the
// result. With no argument the output below is unchanged.
const chainInputAt = process.argv.indexOf('--chain-input');
if (chainInputAt > 0) {
  const { readFileSync } = await import('node:fs');
  const input = JSON.parse(readFileSync(process.argv[chainInputAt + 1], 'utf8'));
  console.log(JSON.stringify(locateCleanupChain(input.boot, input.readThroughMs, input.arms, input.callbacks,
    input.clockToleranceMs, input.restartsMs, input.wallStepThresholdMs === undefined ? {}
      : { wallStepThresholdMs: input.wallStepThresholdMs }), null, 2));
  process.exit(0);
}
console.log(JSON.stringify({
  evidence: 'offline synthetic serving-observer receipts',
  arm, ticks, timers, endpoints, complete, neighboringArm, dueEdges, absent, missingEnd, duplicate,
  nextCleanup: { cleanupCoverage, missingCleanupArm, missingZeroEviction, unfinishedCleanup,
    wrongCleanupGeneration, wrongCleanupBoot, earlyCleanup, duplicateCleanup },
  cleanupChain: { cleanupChain, chainEarlyRead, atTolerance, proxyBound, restartAfterRead, fixedPhaseCryptoThird,
    proxyAtCeiling, wallStep, wallUnthresholded, wallPersistent, wallPause, wallPauseRefused, wallPlaced, wallNegative,
    wallUnreadable, longBodies, oneRun, chainReasons },
  scanner, missingSettlement, orphans, duplicateTimeout,
  nominalPhaseControl: { feedStartsSeconds, cleanupPhasesSeconds: [173, 76], oneStream, twoStreams },
}, null, 2));
