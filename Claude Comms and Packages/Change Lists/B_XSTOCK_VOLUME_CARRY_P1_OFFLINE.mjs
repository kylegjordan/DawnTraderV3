// Step 2 A3 offline control. Run from the OLD clone root with Node and TypeScript installed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const sourceRef = '9e85639f4b5b483add47c91fc458f8067d74ca38';
const service = 'server/services/';
const sources = new Map();
const quiet = { log() {}, warn() {}, error() {} };

function load(path, imports = {}) {
  if (!sources.has(path)) {
    const source = execFileSync('git', ['show', `${sourceRef}:${path}`], { encoding: 'utf8' });
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    });
    sources.set(path, outputText);
  }
  const exports = {};
  runInNewContext(sources.get(path), {
    exports,
    console: quiet,
    process: { env: { NODE_ENV: 'test' } },
    require(name) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected import ${name} from ${path}`);
      return imports[name];
    },
  }, { filename: path });
  return exports;
}

const moduleName = 'friction_divergence';
const names = ['max_divergence_bps', 'min_notional_delta_max', 'min_reanchor_interval_ms', 'impact_k'];
const key = (assetClass) => ({ exchange: 'kraken', assetClass, strategy: '*', regime: '*' });
const rows = (xstockMax) => ['xstock_spot', 'crypto_spot'].flatMap(assetClass =>
  names.map((constantName, index) => ({
    ...key(assetClass), moduleName, constantName,
    value: [assetClass === 'xstock_spot' ? xstockMax : 25, 3, 86_400_000, 1][index],
  })));

const reads = [];
const cache = load(service + 'module-constants-service.ts', {
  '../db.js': { db: { select: () => ({ from: () => ({ where: () => {
    assert.ok(reads.length, 'Unexpected cache DB dependency');
    return reads.shift();
  } }) }) } },
  '../../shared/schema.js': { moduleConstants: {} },
  'drizzle-orm': { eq() {} },
});
const queue = value => reads.push(Promise.resolve(value));
const max = assetClass => cache.getCachedNumberRequired(moduleName, names[0], key(assetClass));

queue(rows(25));
await cache.prefetchModule(moduleName);
const startValue = max('xstock_spot');
cache.invalidateModuleCache(moduleName);
assert.equal(max('xstock_spot'), 25, 'Invalidation still serves the current sync value');

let finishOldLoad;
reads.push(new Promise(resolve => { finishOldLoad = resolve; }));
const oldLoad = cache.getConstant(moduleName, names[0], key('xstock_spot'));
queue(rows(40));
await cache.prefetchModule(moduleName);
assert.equal(max('xstock_spot'), 40);
assert.equal(max('crypto_spot'), 25, 'Class-specific resolver positive');
finishOldLoad(rows(25));
assert.equal(await oldLoad, 25);
assert.equal(max('xstock_spot'), startValue, 'The same pin value can hide a changed install');
queue(rows(25));
assert.equal(await cache.prefetchModule(moduleName), 8, 'Same-value prefetch still completes');
const failedRefresh = new Error('injected refresh failure');
reads.push(Promise.reject(failedRefresh));
await assert.rejects(cache.prefetchModule(moduleName), failedRefresh);
assert.equal(max('xstock_spot'), 25);
assert.equal(reads.length, 0);

const floorField = 'lowPriceMinPositionNotional';
const { buildGuardrailAuditEntries } = load(service + 'guardrail-audit.ts');
const auditFloor = (oldValue, newValue) => buildGuardrailAuditEntries(
  { [floorField]: oldValue }, { [floorField]: newValue }, [floorField], 'synthetic', 'paper',
).length;
assert.equal(auditFloor(60, 80), 1);
assert.equal(auditFloor(60, 60), 0);
assert.equal(auditFloor(80, 60), 1);

const math = load('server/core/math/friction-divergence.ts');
const cases = [
  { id: 'outside', assetClass: 'xstock_spot', floor: '60', expected: 'split', delta: [1, 1, 0, 0] },
  { id: 'no-split', assetClass: 'crypto_spot', floor: '40', expected: 'no-split', delta: [1, 0, 0, 0] },
  { id: 'absent', floor: null, expected: 'absent', delta: [1, 0, 0, 0] },
  { id: 'invalid', floor: '0', expected: 'invalid', delta: [1, 0, 0, 0] },
  { id: 'failed', floor: 'error', expected: 'failed', delta: [1, 0, 0, 0] },
  { id: 'unreached', liquidityUsd: 0, expected: 'unreached', delta: [0, 0, 1, 0] },
  { id: 'mirror-failed', mirrorFails: true, expected: 'unreached', delta: [0, 0, 1, 0] },
  { id: 'late-error', policyFails: true, floor: '60', expected: 'split', delta: [1, 1, 0, 1] },
  { id: 'action', floor: '60', notional: 10_000, expected: 'no-split', delta: [1, 0, 0, 0] },
  { id: 'live', mode: 'live', expected: 'unreached', delta: [0, 0, 0, 0] },
];

async function exercise(fixture, observe) {
  const trace = [];
  const observation = [];
  const assetClass = fixture.assetClass ?? 'xstock_spot';
  const mode = fixture.mode ?? 'paper';
  const notional = fixture.notional ?? 100;
  const record = (stage, value) => {
    if (observe && mode === 'paper') observation.push([stage, value]);
  };
  const { evaluateDivergenceAtOpen, getDivergenceStats } = load(service + 'friction-divergence-evaluator.ts', {
    '../core/math/friction-divergence': {
      computeDivergence(input) {
        trace.push(['calculate', input]);
        return math.computeDivergence(input);
      },
      evaluateReanchorTrigger(input) {
        trace.push(['policy', input]);
        return math.evaluateReanchorTrigger(input);
      },
    },
    './module-constants-service': { getCachedNumberRequired(...args) {
      const value = cache.getCachedNumberRequired(...args);
      trace.push(['knob', args[1], value]);
      record('knob', [args[1], value]);
      return value;
    } },
    './portfolio-anchor-service.js': {
      async getAnchorState() {
        trace.push(['anchor']);
        await fixture.waitForAnchor?.();
        return { balance: 1000 };
      },
      async getLastAnchorAt() {
        trace.push(['cooldown']);
        if (fixture.policyFails) throw new Error('synthetic post-sample error');
        return null;
      },
      async reanchorToLive(...args) { trace.push(['existing-action', args]); },
    },
    './kraken-mirror-balance.js': { async getKrakenMirrorBalance() {
      trace.push(['mirror']);
      record('mirror', fixture.mirrorFails ? 'failed' : 'positive');
      if (fixture.mirrorFails) throw new Error('synthetic mirror error');
      return { mirrorBalanceUsd: 500 };
    } },
    '../storage': { storage: { async getGuardrailsV2({ mode: floorMode }) {
      trace.push(['floor', floorMode]);
      assert.equal(floorMode, 'paper');
      const value = fixture.floor;
      record('floor', value);
      if (value === 'error') throw new Error('synthetic floor error');
      return value === null ? null : { [floorField]: value };
    } } },
  });
  await evaluateDivergenceAtOpen({
    mode, assetClass, paperNotionalUsd: notional, entryPrice: 100, atr: 1,
    liquidityUsd: fixture.liquidityUsd ?? 10_000,
  });
  const stats = getDivergenceStats();
  const delta = [stats.rolling24hCount, stats.minNotionalSplits24h, stats.evalSkips, stats.evalErrors];
  assert.deepEqual(delta, fixture.delta, fixture.id);
  const { expected } = fixture;
  if (observe && mode === 'paper') {
    const knobRecords = observation.filter(([stage]) => stage === 'knob');
    assert.deepEqual(knobRecords.map(([, [name]]) => name), names);
    const floor = observation.find(([stage]) => stage === 'floor');
    let observed = 'unreached';
    if (floor) {
      if (floor[1] === null) observed = 'absent';
      else if (floor[1] === 'error') observed = 'failed';
      else if (!(Number(floor[1]) > 0)) observed = 'invalid';
      else observed = stats.minNotionalSplits24h ? 'split' : 'no-split';
    }
    assert.equal(observed, expected, fixture.id);
    record('terminal', { observed, sample: stats.rolling24hCount > 0, error: stats.evalErrors > 0 });
  }
  return { trace, observation, stats };
}

const receipts = new Map();
const receiptKey = (process, position, trade) => JSON.stringify([process, position, trade]);
for (const fixture of cases) {
  const baseline = await exercise(fixture, false);
  const observed = await exercise(fixture, true);
  assert.deepEqual(structuredClone(observed.trace), structuredClone(baseline.trace), fixture.id);
  assert.deepEqual(structuredClone(observed.stats), structuredClone(baseline.stats), fixture.id);
  assert.equal(observed.trace.filter(([stage]) => stage === 'existing-action').length, fixture.id === 'action' ? 1 : 0);
  if (fixture.mode === 'live') {
    assert.equal(observed.observation.length, 0);
    assert.equal(observed.trace.length, 0);
    continue;
  }
  receipts.set(receiptKey('same-instance', fixture.id, `trade-${fixture.id}`), observed.observation.at(-1)[1]);
}
const positive = receiptKey('same-instance', 'outside', 'trade-outside');
const pendingAtCutoff = receiptKey('same-instance', 'pending', 'trade-pending');
assert.equal(receipts.get(positive).sample, true);
assert.deepEqual(receipts.get(receiptKey('same-instance', 'late-error', 'trade-late-error')),
  { observed: 'split', sample: true, error: true });
assert.equal(receipts.get(receiptKey('same-instance', 'outside', 'wrong-trade')), undefined);
assert.equal(receipts.get(receiptKey('different-instance', 'outside', 'trade-outside')), undefined);
const removed = new Map(receipts);
removed.delete(positive);
assert.equal(removed.get(positive), undefined);

let enterAnchor;
let releaseAnchor;
const anchorEntered = new Promise(resolve => { enterAnchor = resolve; });
const anchorRelease = new Promise(resolve => { releaseAnchor = resolve; });
const pending = exercise({
  id: 'pending', floor: '60', expected: 'no-split', notional: 10_000, delta: [1, 0, 0, 0],
  waitForAnchor: () => { enterAnchor(); return anchorRelease; },
}, true).then(result => {
  receipts.set(pendingAtCutoff, result.observation.at(-1)[1]);
  return result;
});
await anchorEntered;
const cutoff = new Map(receipts);
queue(rows(40));
await cache.prefetchModule(moduleName);
assert.equal(max('xstock_spot'), 40);
releaseAnchor();
const completed = await pending;
assert.equal(completed.trace.find(([stage]) => stage === 'policy')[1].maxDivergenceBps, 25);
assert.equal(completed.trace.filter(([stage]) => stage === 'existing-action').length, 1);
assert.equal(cutoff.get(pendingAtCutoff), undefined);
assert.equal(receipts.get(pendingAtCutoff).sample, true);

console.log(`PASS: ${cases.length} paired evaluator cases at ${sourceRef}; cache overlap, same-value, failed refresh and an open across a refresh; floor audit restore control; positive, wrong keys, cutoff and removed receipt.`);
