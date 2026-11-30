// Offline Step 11 evidence. Run from the repository root with Node.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';
import { build } from 'esbuild';

const servingRef = '8f97c294ed705fab920245762183632eec7bad71';
const evaluatorPath = 'server/asset_classes/xstock_spot/eval-cycle.ts';
const runnerPath = 'server/services/vts-runner.ts';
const enginePath = 'server/services/strategy-engine.ts';
const constantsPath = 'server/services/module-constants-service.ts';
const constantsFixture = `
  export function getCachedNumbersForModule(module, key) {
    if (module !== 'strategy.adaptive_flow' || key.assetClass !== 'xstock_spot' || key.strategy !== 'adaptive_flow') {
      throw new Error('Unexpected fixture constants lookup');
    }
    return {
      volatility_percentile_window_bars: 15,
      momentum_inversion_lookback_bars: 5,
      min_momentum_inversions: 6,
    };
  }
  export function getCachedConstant() { throw new Error('Unexpected cache access'); }
`;
const failOutsideSeam = functionName => `
  export function ${functionName}() { throw new Error('Replay reached a dependency outside the pattern seam'); }
`;
const sourceOverrides = new Map([
  [constantsPath, constantsFixture],
  ['server/core/calculations/expectancy.ts', failOutsideSeam('getPerClassTargetGate')],
  ['server/strategies/guard-eval-tracker.ts', failOutsideSeam('recordGuardEval')],
]);
const source = path => execFileSync('git', ['show', `${servingRef}:${path}`], { encoding: 'utf8' });
function sliceOnce(code, from, to) {
  const start = code.indexOf(from);
  assert(start >= 0 && code.indexOf(from, start + from.length) < 0, from);
  const end = code.indexOf(to, start + from.length);
  assert(end > start, to);
  return code.slice(start, end);
}

// Run the actual selector expression and the Adaptive Flow branch of the
// dispatcher and wrapper. The full scan cycle would start unrelated services.
const selector = sliceOnce(source(evaluatorPath), 'const canonicalPatternType =', '// Strategy detect.');
const dispatch = sliceOnce(source(runnerPath), "case 'adaptive_flow':", "case 'volatility_edge':");
const wrapper = sliceOnce(source(enginePath), 'return detectAdaptiveFlow(indicators, candles, patternSignal', '\n  }');
const replay = `
  import assert from 'node:assert/strict';
  import { CANONICAL_REGIMES, FILTER_FAMILIES, getStrategiesForRegime, normalizePatternToCanonical }
    from './server/config/canonical-regime-strategy-map.ts';
  import { isStrategyEligibleForLane } from './server/asset_classes/xstock_spot/lane-eligibility.ts';
  import { scanPatterns } from './server/services/pattern-recognizer.ts';
  import { detectAdaptiveFlow } from './server/strategies/adaptive-flow.ts';
  import { resetNullReason, getNullReason } from './server/utils/null-reason-tracker.ts';

  const assetClass = 'xstock_spot';
  const symbol = 'FIXTURE/USD';
  const strategy = 'adaptive_flow';
  const candidates = CANONICAL_REGIMES.flatMap(regime =>
    getStrategiesForRegime(assetClass, regime)
      .filter(def => def.strategyKey === strategy)
      .map(def => ({ regime, def }))
  );
  assert.deepEqual(candidates.map(({ regime, def }) => [regime, def.patternType]), [['RANGE_BOUND_STABLE', 'TRI_STAR']]);
  const lanes = FILTER_FAMILIES.map(family => ({ kind: 'family', family, sourcePool: family }));
  lanes.push({ kind: 'pattern', sourcePool: 'pattern' });
  const eligibleLanes = lanes.filter(lane => isStrategyEligibleForLane(strategy, lane)).map(lane => lane.sourcePool);
  assert.deepEqual([...eligibleLanes].sort(), ['reversal', 'trend']);
  console.log(JSON.stringify({ regimesChecked: CANONICAL_REGIMES, lanesChecked: lanes.map(lane => lane.sourcePool), eligibleLanes }));

  const candles = Array.from({ length: 30 }, (_, i) => ({
    timestamp: (i + 1) * 900_000, open: 100, high: 101, low: 99, close: 100, volume: 1000,
  }));
  // The three final bars use the existing THREE_SOLDIERS recognizer test geometry.
  candles.push(
    { timestamp: 31 * 900_000, open: 100, high: 105, low: 99, close: 104, volume: 1000 },
    { timestamp: 32 * 900_000, open: 103, high: 109, low: 102, close: 108, volume: 1100 },
    { timestamp: 33 * 900_000, open: 107, high: 113, low: 106, close: 112, volume: 1200 },
  );
  const detectedPatterns = scanPatterns(candles, symbol, assetClass);
  const soldiers = detectedPatterns.find(pattern => pattern.pattern === 'THREE_SOLDIERS');
  assert(soldiers && soldiers.direction === 'BUY' && soldiers.strength >= 0.5);
  assert.equal(normalizePatternToCanonical(soldiers.pattern), 'MORNING_STAR');
  console.log(JSON.stringify({ recognized: detectedPatterns.map(({ pattern, direction, strength }) => ({ pattern, direction, strength })) }));

  function select(stratDef, detectedPatterns) {
    ${selector}
    return stratPatternInput;
  }
  const strategyEngine = {
    detectAdaptiveFlow(indicators, candles, patternSignal, assetClass, gateDisposition) {
      ${wrapper}
    },
  };
  function detect(strategy, patternInput) {
    const indicators = { currentPrice: 112 };
    const ohlcData = candles;
    const gateDisposition = 'tag';
    switch (strategy) {
      ${dispatch}
      default: throw new Error('Unexpected strategy');
    }
  }
  const { def } = candidates[0];
  const cases = [
    { label: 'served selector', definition: def, patterns: detectedPatterns, pattern: null, reason: 'no_pattern' },
    { label: 'TRI_STAR injection', definition: def, patterns: [{ ...soldiers, pattern: 'TRI_STAR' }], pattern: 'TRI_STAR', reason: 'no_pattern' },
    { label: 'DOJI alias injection', definition: def, patterns: [{ ...soldiers, pattern: 'DOJI' }], pattern: 'TRI_STAR', reason: 'no_pattern' },
    { label: 'selector positive control', definition: { ...def, patternType: 'MORNING_STAR' }, patterns: detectedPatterns, pattern: 'MORNING_STAR', reason: 'indicator_filter' },
  ];
  for (const row of cases) {
    const selected = select(row.definition, row.patterns);
    resetNullReason();
    const signal = detect(strategy, selected);
    const reason = getNullReason();
    assert.equal(selected?.pattern ?? null, row.pattern);
    assert.equal(signal, null);
    assert.equal(reason, row.reason);
    console.log(JSON.stringify({ case: row.label, selected: row.pattern, reason }));
  }
`;

const result = await build({
  stdin: { contents: replay, resolveDir: '.', loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  plugins: [{
    name: 'serving-git-objects',
    setup(builder) {
      builder.onResolve({ filter: /^\./ }, ({ path, importer }) => {
        const relative = posix.normalize(posix.join(posix.dirname(importer), path));
        assert(relative.startsWith('server/'), `Unexpected dependency: ${relative}`);
        const gitPath = relative.endsWith('.ts') ? relative : relative.replace(/\.js$/, '') + '.ts';
        return { path: gitPath, namespace: 'serving' };
      });
      builder.onLoad({ filter: /.*/, namespace: 'serving' }, ({ path }) => ({
        contents: sourceOverrides.get(path) ?? source(path),
        loader: 'ts',
      }));
    },
  }],
});
console.log(JSON.stringify({ servingRef }));
try {
  await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
