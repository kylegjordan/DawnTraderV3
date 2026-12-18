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

console.log(JSON.stringify({
  evidence: 'offline synthetic serving-observer receipts',
  arm, ticks, timers, endpoints, complete, neighboringArm, dueEdges, absent, missingEnd, duplicate,
  nextCleanup: { cleanupCoverage, missingCleanupArm, missingZeroEviction, unfinishedCleanup,
    wrongCleanupGeneration, wrongCleanupBoot, earlyCleanup, duplicateCleanup },
  scanner, missingSettlement, orphans, duplicateTimeout,
  nominalPhaseControl: { feedStartsSeconds, cleanupPhasesSeconds: [173, 76], oneStream, twoStreams },
}, null, 2));
