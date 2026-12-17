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

function settleTicks(ticks, events) {
  const receipt = [];
  const unpaired = [];
  for (const tick of ticks) {
    const byIdentity = events.filter(event =>
      event.boot === tick.boot && event.clockEpoch === tick.clockEpoch && event.tick === tick.tick);
    const timeouts = byIdentity.filter(event => event.kind === 'timeout');
    const settlements = byIdentity.filter(event => event.kind === 'settlement');
    const [timeout] = timeouts;
    const [settlement] = settlements;
    if (timeouts.length > 1 || settlements.length !== 1 || settlement.atMs < tick.emittedMs
      || (timeout && (timeout.atMs < tick.emittedMs || timeout.atMs > settlement.atMs))) {
      unpaired.push(tick);
      continue;
    }
    receipt.push({ ...tick, timeoutMs: timeout?.atMs, settlementMs: settlement.atMs, outcome: settlement.outcome });
  }
  return { unpaired, receipt, timedOut: receipt.filter(tick => tick.timeoutMs !== undefined).length };
}

function sweep(arm, ticks, timers, endpoints) {
  const { missing, spans } = locateTimers(timers, endpoints);
  const population = ticks.filter(tick => tick.emittedMs >= arm.startMs && tick.emittedMs < arm.endMs);
  const footprints = population.map(tick => ({
    tick: tick.tick,
    timers: spans.filter(span =>
      span.startMs <= tick.gradeThroughMs && span.endMs >= tick.emittedMs).map(span => span.id),
    stall: tick.delayMs >= 1000 && tick.delayMs < 10_000,
  }));
  const retained = (dropTimer, dropStall) => footprints.filter(tick =>
    !(dropTimer && tick.timers.length) && !(dropStall && tick.stall)).length;
  return {
    disposition: missing.length ? 'inconclusive — timer-unlocated' : 'located',
    missing, footprints, population: population.length,
    withoutTimer: retained(true, false),
    withoutStall: retained(false, true),
    withoutEither: retained(true, true),
  };
}

const arm = { startMs: 1000, endMs: 5000 };
const ticks = [
  { tick: 20, emittedMs: 999, gradeThroughMs: 1000, delayMs: 0 },
  { tick: 21, emittedMs: 1000, gradeThroughMs: 1300, delayMs: 0 },
  { tick: 22, emittedMs: 2000, gradeThroughMs: 2200, delayMs: 1100 },
  { tick: 23, emittedMs: 3000, gradeThroughMs: 3200, delayMs: 0 },
  { tick: 24, emittedMs: 4000, gradeThroughMs: 4200, delayMs: 1100 },
  { tick: 25, emittedMs: 4900, gradeThroughMs: 5100, delayMs: 0 },
  { tick: 26, emittedMs: 5000, gradeThroughMs: 5300, delayMs: 0 },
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
  { id: 'xstock-cleanup', startMs: 5100, endMs: 5120, evictions: 1 },
  { id: 'queued-natural', startMs: 2150, endMs: 2500 },
  { id: 'missed', startMs: 3900, endMs: 4050 },
  { id: 'boot', startMs: 100, endMs: 300 },
  { id: 'manual', startMs: 3400, endMs: 3700 },
  { id: 'reconciled', state: 'skipped', reason: 'policy-before-core' },
];
const complete = sweep(arm, ticks, timers, endpoints);
assert.equal(complete.disposition, 'located');
assert.deepEqual(complete.footprints.map(tick => tick.timers), [
  ['crypto-cleanup'], ['queued-natural'], [], ['missed'], ['xstock-cleanup'],
]);
assert.deepEqual([complete.population, complete.withoutTimer, complete.withoutStall, complete.withoutEither],
  [5, 1, 3, 1]);
const absent = sweep(arm, ticks, timers, endpoints.filter(event => event.id !== 'crypto-cleanup'));
const missingEnd = sweep(arm, ticks, timers,
  endpoints.map(event => event.id === 'xstock-cleanup' ? { ...event, endMs: undefined } : event));
const duplicate = sweep(arm, ticks, timers, [...endpoints, endpoints[0]]);
for (const check of [absent, missingEnd, duplicate]) {
  assert.equal(check.disposition, 'inconclusive — timer-unlocated');
  assert.equal(check.missing.length, 1);
}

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
assert.equal(scanner.timedOut, 1);
assert.equal(scanner.unpaired.length, 0);
assert.equal(scanner.receipt[0].settlementMs, 44_000);
assert.deepEqual(scanner.receipt.map(tick => tick.outcome), ['completed', 'empty', 'caught-error', 'completed']);
const missingSettlement = settleTicks(identities, edges.filter(edge => edge.atMs !== 44_000));
assert.deepEqual(missingSettlement.unpaired, [identities[0]]);

console.log(JSON.stringify({
  evidence: 'offline synthetic serving-observer receipts',
  arm, ticks, timers, endpoints, complete, absent, missingEnd, duplicate, scanner, missingSettlement,
}, null, 2));
