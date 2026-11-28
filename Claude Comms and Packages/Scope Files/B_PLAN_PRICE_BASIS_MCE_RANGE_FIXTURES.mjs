// Execute the pinned producer and consumers with synthetic inputs and isolated dependencies.
import assertions from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import ts from 'typescript';

let assertionCount = 0;
const assert = new Proxy(assertions, {
  get(target, key) {
    return (...args) => {
      target[key](...args);
      assertionCount++;
    };
  },
});
const ref = '5f98bfd179ade573406e693eb1a212b88761ef96';
const git = path => execFileSync('git', ['show', ref + ':' + path], {encoding: 'utf8'});
const parse = path => ts.createSourceFile(path, git(path), ts.ScriptTarget.Latest, true);

function member(file, className, name) {
  const klass = file.statements.find(node => ts.isClassDeclaration(node) && node.name?.text === className);
  const method = klass?.members.find(node => node.name?.getText(file) === name);
  if (!method) throw new Error(`${file.fileName}: missing ${className}.${name}`);
  return method.getText(file).replace(/^private /, '');
}

function declared(file, name) {
  const statement = file.statements.find(node => node.name?.text === name ||
    node.declarationList?.declarations.some(declaration => declaration.name.getText(file) === name));
  if (!statement) throw new Error(`${file.fileName}: missing ${name}`);
  return statement.getText(file).replace(/^export /, '');
}

function loadSource(source, imports = {}) {
  const {outputText} = ts.transpileModule(source, {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
  });
  const exports = {};
  new Function('exports', ...Object.keys(imports), outputText)(exports, ...Object.values(imports));
  return exports;
}
const mce=parse('server/services/market-context-engine.ts');
const engine=parse('server/services/strategy-engine.ts');
const helpers=parse('server/strategies/strategy-helpers.ts');
const scoring=parse('server/core/utils/vts-real-score.ts');
const quality=parse('server/core/metrics/quality_index.ts');
const orchestrator=parse('server/services/signal-orchestrator.ts');
const rangeMethods=['computeHigh24h','computeLow24h'].map(n=>member(mce,'MarketContextEngine',n));
const {Range}=loadSource('export class Range {'+rangeMethods.join('\n')+'}');
const guardNames = [
  'GLOBAL_CONSTANTS', 'clampEffectiveATR', 'validateStopDistance', 'validateRR',
  'validateReachability', 'applyGlobalGuards', 'VTS_TAGGABLE_GUARD_REASONS', 'guardForcesDrop',
];
const guard = loadSource([
  ...guardNames.map(name => declared(helpers, name)),
  'export {clampEffectiveATR, applyGlobalGuards, guardForcesDrop};',
].join('\n'));
const {atrOrZero}=loadSource(git('server/core/calculations/true-range-atr.ts'));
const {computeRealHybridScore}=loadSource(declared(scoring,'computeRealHybridScore')+'\nexport {computeRealHybridScore};');
const seed=git('drizzle/migrations/2026-05-06-b72-2-quant-lever-sweep.sql');
function constants(strategy) {
 const regex=new RegExp("\\('strategy\\."+strategy+"', '\\*', '\\*', '"+strategy+"', '\\*', '([^']+)',\\s*'([^']+)'::jsonb",'g');
 return Object.fromEntries([...seed.matchAll(regex)].map(([,name,value])=>[name,JSON.parse(value)]));
}
const config = {
  'strategy.vwap_pullback': constants('vwap_pullback'),
  'strategy.mean_reversion': constants('mean_reversion'),
};
let nullReason;
let guardVerdict;
let currentGate = {minRR: 1.9, reachAtrMax: 15};
const detectorNames = ['detectVWAPPullback', 'detectMeanReversion', 'detectBullishReversal'];
const {Detector} = loadSource([
  ...['_SE_KEY', 'DEFAULT_MAX_HOLDING_MS', 'computeATR'].map(name => declared(engine, name)),
  'export class Detector {',
  ...detectorNames.map(name => member(engine, 'StrategyEngine', name)),
  '}',
].join('\n'), {
  ...guard,
  atrOrZero,
  getCachedNumbersForModule: (module, key) => ({
    ...config[module],
    volume_confirmation_enabled: key.assetClass === 'xstock_spot' ? 0 : 1,
  }),
  getCachedConstant: () => undefined,
  getPerClassTargetGate: () => currentGate,
  setNullReason: reason => { nullReason = reason; },
  recordGuardEval: (_strategy, rr, pass, reason) => { guardVerdict = {rr, pass, reason}; },
  console: {log() {}},
  detectRange: () => { throw new Error('unexpected alternate mean source'); },
});
const fifteen=15*60_000;
const hour=4*fifteen;
const closeAt=fifteen*96;
const range=new Range();
const detector=new Detector();
const readRange = bars => ({high24h:range.computeHigh24h(bars),low24h:range.computeLow24h(bars)});
function bars(interval, n, open=100.3, high=102, low=98) {
 return Array.from({length:n},(_,k)=>({open,high,low,close:open,volume:100,
   timestamp:closeAt-(n-k)*interval, end:closeAt-(n-k-1)*interval}));
}
const x=bars(fifteen,96);
Object.assign(x[54],{high:125,low:90});
const hourly=bars(hour,24);
Object.assign(hourly[13],{high:125,low:90});
const older=bars(fifteen,121);
Object.assign(older[older.length-99],{high:140,low:70});
const monday=closeAt+56*hour;
const closedWeekendBars=older.slice(-20).map(b=>({...b}));
closedWeekendBars.push({timestamp:monday-fifteen,end:monday,open:100.3,close:100.3,volume:100,high:102,low:98});
Object.assign(closedWeekendBars[0],{high:140,low:70});
const partial={...x.at(-1),high:103,low:97,observedThrough:closeAt-5*60_000};
const revised={...x.at(-1),high:140,low:75,observedThrough:closeAt};
const filterWholeBars=(input,asOf=closeAt)=>input.filter(b=>b.timestamp>=asOf-24*hour && b.end<=asOf);
const elapsedRange=(input,asOf=closeAt)=>{
 const slice=filterWholeBars(input,asOf);
 return {high24h:Math.max(...slice.map(b=>b.high)),low24h:Math.min(...slice.map(b=>b.low))};
};
const small = readRange(x);
const wide = elapsedRange(x);
assert.deepEqual(small,{high24h:102,low24h:98});
assert.deepEqual(wide,{high24h:125,low24h:90});
assert.deepEqual(readRange(hourly),elapsedRange(hourly));
assert.deepEqual(readRange([]),{high24h:0,low24h:0});
assert.deepEqual(readRange([x[54]]),{high24h:125,low24h:90});
assert.deepEqual(elapsedRange(older),{high24h:102,low24h:98});
const gapped=x.filter((_,i)=>i<62||i>=80);
assert.deepEqual(readRange(gapped),wide);
assert.ok(gapped.at(-1).end-gapped.at(-24).timestamp>6*hour);
assert.equal(gapped.length,78);
assert.deepEqual(readRange(closedWeekendBars),{high24h:140,low24h:70});
assert.deepEqual(elapsedRange(closedWeekendBars,monday),small);
assert.deepEqual(readRange([...x.slice(0,-1),partial]),{high24h:103,low24h:97});
assert.deepEqual(readRange([...x.slice(0,-1),revised]),{high24h:140,low24h:75});
const cutoff = partial.observedThrough;
const visibleVersions = [partial, revised].filter(row => row.observedThrough <= cutoff);
assert.deepEqual(visibleVersions, [partial]);
assert.ok(partial.timestamp < cutoff && cutoff < partial.end);
assert.equal(filterWholeBars([partial], cutoff).length, 0);

function findDescendant(node, match) {
  if (match(node)) return node;
  return ts.forEachChild(node, child => findDescendant(child, match));
}
const quantBars = findDescendant(orchestrator,
  node => ts.isVariableDeclaration(node) && node.name.getText(orchestrator) === 'ohlcForRegime' &&
    node.initializer?.getText(orchestrator).includes('c.timestamp || c[0]'));
assert.ok(quantBars);
const evaluationTime = 1_800_000_000_000;
const mapQuantBars = loadSource(
  'export const mapQuantBars = (ohlcData) => ' + quantBars.initializer.getText(orchestrator),
  {Date: {now: () => evaluationTime}},
).mapQuantBars;
const krakenObjectBars = [
  {time: 1_700_000_000, open: 100, high: 102, low: 98, close: 100, volume: 100},
  {time: 1_700_003_600, open: 100, high: 103, low: 97, close: 100, volume: 100},
];
assert.deepEqual(mapQuantBars(krakenObjectBars).map(row => row.timestamp), [evaluationTime, evaluationTime]);
const timestampedBars = krakenObjectBars.map(row => ({...row, timestamp: row.time * 1000}));
assert.deepEqual(mapQuantBars(timestampedBars).map(row => row.timestamp), [1_700_000_000_000, 1_700_003_600_000]);

const volatilityRead = findDescendant(quality,
  node => ts.isVariableDeclaration(node) && node.name.getText(quality) === 'volatility' &&
    node.initializer?.getText(quality).includes('signal.volatility ??'));
assert.ok(volatilityRead);
const {readVolatility} = loadSource(
  declared(quality, 'DEFAULT_VOLATILITY') + '\n' +
  declared(quality, 'estimateVolatility') + '\n' +
  'export const readVolatility = (signal) => ' + volatilityRead.initializer.getText(quality),
);
assert.equal(readVolatility({...small, volatility: 0, entryPrice: 100.5}), 0);
assert.equal(readVolatility({...wide, volatility: 0, entryPrice: 100.5}), 0);
assert.equal(readVolatility({...small, volatility: .015, entryPrice: 100.5}), .015);
assert.equal(readVolatility({...wide, volatility: .015, entryPrice: 100.5}), .015);
assert.notEqual(readVolatility({...small, entryPrice: 100.5}), readVolatility({...wide, entryPrice: 100.5}));
const ind=(p,vwap,r,opts={})=>({volume:250,dbsScore:0,currentPrice:p,vwap,atr:2,...r,...opts});
function pull(range, {
  price = 100.3, vwap = 99, assetClass = 'xstock_spot', mode = 'tag', over, to = x, other = {},
} = {}) {
  nullReason = undefined;
  guardVerdict = undefined;
  const indicators = ind(price, vwap, range, {strongTrendGeometryOverride: over, ...other});
  return detector.detectVWAPPullback(indicators, {}, to, assetClass, mode);
}
const triple=s=>[s.entryPrice,s.stopPrice,s.targetPrice].map(x=>Number(x.toFixed(4)));
assert.deepEqual(triple(pull(small)),[100.5,98,105.5]);
assert.deepEqual(triple(pull(wide)),[100.5,90.2,124.5]);
assert.deepEqual(triple(pull({...small, high24h: wide.high24h})), [100.5, 98, 124.5]);
assert.deepEqual(triple(pull({...small, low24h: wide.low24h})), [100.5, 90.2, 121.1]);
assert.equal(pull(small,{price:98.6,vwap:97.6}),null);
assert.equal(nullReason,'price_position');
assert.ok(pull(wide,{price:98.6,vwap:97.6}));
assert.equal(pull(wide,{to:[]}),null);
assert.equal(nullReason,'insufficient_data');
assert.equal(pull(wide,{other:{atr:0}}),null);
currentGate={minRR:1.9,reachAtrMax:5};
assert.ok(pull(small,{assetClass:'crypto_spot',mode:'enforce'}));
assert.equal(pull(wide,{assetClass:'crypto_spot',mode:'enforce'}),null);
assert.equal(guardVerdict.reason,'unreachable');
assert.ok(pull(wide,{assetClass:'crypto_spot',mode:'tag'}));
assert.equal(guardVerdict.reason,'unreachable');
currentGate={minRR:1.9,reachAtrMax:15};
const over={stopAtrMultiplier:4,targetAsRMultiple:3};
assert.deepEqual(triple(pull(small,{assetClass:'crypto_spot',over})),triple(pull(wide,{assetClass:'crypto_spot',over})));
assert.equal(pull(small,{assetClass:'crypto_spot',price:98.6,vwap:97.6,over}),null);
assert.ok(pull(wide,{assetClass:'crypto_spot',price:98.6,vwap:97.6,over}));
const meanBars=bars(fifteen,96,98.6,99.3,98.3);
Object.assign(meanBars[54],{high:125,low:90});
Object.assign(meanBars[77],{high:102,low:98});
function mean(r) {
 nullReason=undefined;
 return detector.detectMeanReversion(ind(98.6,102.5,r),meanBars,{},'xstock_spot','tag');
}
assert.equal(mean(readRange(meanBars)),null);
assert.equal(nullReason,'indicator_filter');
assert.deepEqual(triple(mean(elapsedRange(meanBars))),[98.6986,97.614,102.295]);
const scoreIndicators = (p,r) => ({...ind(p,100,r),sma:100,volatility:.015,momentum:.004,adx:32});
const score=(n,p,r)=>computeRealHybridScore(n,scoreIndicators(p,r),x,'BULL_STABLE');
const labels=['breakout','range_trade','support_bounce','resistance_fade'];
for(const label of labels) {
 const price=label==='support_bounce'?98.8:101.8;
 assert.notEqual(score(label,price,small),score(label,price,wide),label);
}
assert.equal(score('vwap_pullback',101.8,small),score('vwap_pullback',101.8,wide));
console.log(JSON.stringify({
  assertionCount,
  range: [small, wide],
  defaultPull: [triple(pull(small)), triple(pull(wide))],
  mean: triple(mean(elapsedRange(meanBars))),
  vtsScores: labels.map(label => {
    const price = label === 'support_bounce' ? 98.8 : 101.8;
    return [label, score(label, price, small), score(label, price, wide)];
  }),
}));

// A10e reuses the pinned detector and class settings fixture with the range held fixed.
if (process.argv.includes('--vwap-volume')) {
  const positiveContext = {...small};
  const coinPerHour = 100;
  const hourlyVolume = bars(hour, 24).map(bar => ({...bar, volume: coinPerHour}));
  const xstockHistory = bars(fifteen, 24);
  const checkCount = assertionCount;
  const cryptoEnforce = {assetClass: 'crypto_spot', mode: 'enforce', to: hourlyVolume};
  const cryptoTag = {...cryptoEnforce, mode: 'tag'};
  const marketVolume = (input, volume) => pull(positiveContext, {...input, other: {volume}});
  for (const route of [cryptoEnforce, cryptoTag]) {
    assert.ok(marketVolume(route, 24 * coinPerHour));
    assert.equal(marketVolume(route, coinPerHour), null);
    assert.equal(nullReason, 'price_position');
    assert.ok(marketVolume(route, 150));
    assert.equal(marketVolume(route, 149), null);
    assert.equal(nullReason, 'price_position');
    assert.equal(marketVolume(route, 0), null);
  }
  const xstock = {to: xstockHistory};
  assert.ok(marketVolume(xstock, 0));
  assert.ok(marketVolume(xstock, 149));
  assert.equal(marketVolume({to: xstockHistory.slice(0, 9)}, 2400), null);
  assert.equal(nullReason, 'insufficient_data');
  const noPositiveVolume = xstockHistory.map((bar, i) => ({...bar, volume: i % 2 ? -1 : NaN}));
  assert.equal(marketVolume({to: noPositiveVolume}, 2400), null);
  assert.equal(nullReason, 'insufficient_data');
  assert.ok(marketVolume({to: xstockHistory.slice(0, 10)}, 0));

  const scaled = hourlyVolume.map(bar => ({...bar, volume: 100 * bar.volume}));
  assert.ok(marketVolume({...cryptoEnforce, to: scaled}, 15_000));
  assert.equal(marketVolume({...cryptoEnforce, to: scaled}, 14_900), null);
  const currentBar = {...hourlyVolume.at(-1), volume: 150};
  const finishedPrior = hourlyVolume.slice(0, -1);
  assert.ok(marketVolume({...cryptoEnforce, to: finishedPrior}, 150));
  assert.equal(marketVolume({...cryptoEnforce, to: [...finishedPrior, currentBar]}, 150), null);
  const badSlot = [...hourlyVolume.slice(0, -1), {...hourlyVolume.at(-1), volume: NaN}];
  assert.equal(marketVolume(cryptoEnforce, 143), null);
  assert.ok(marketVolume({...cryptoEnforce, to: badSlot}, 143));

  const alternateSettings = {vwapVolumeMultiplier: '2'};
  const override = volume => detector.detectVWAPPullback(ind(100.3, 99, positiveContext, {volume}),
    alternateSettings, hourlyVolume, 'crypto_spot', 'enforce');
  assert.equal(override(199), null);
  assert.ok(override(200));

  const {CachedContext} = loadSource(
    'export class CachedContext {' + member(mce, 'MarketContextEngine', 'computeContext') + '}',
    {Date: {now: () => 1_000}},
  );
  const contextReader = new CachedContext();
  const originatingContext = {indicators: {volume: 2_400}};
  contextReader.cache = new Map([
    ['AUDIT/USD:crypto_spot', {context: originatingContext, expiresAt: 1_001}],
  ]);
  const freshRead = new Error('reached the fresh calculation');
  contextReader.computeVWAP = () => { throw freshRead; };
  const readContext = assetClass =>
    contextReader.computeContext('AUDIT/USD', hourlyVolume, 100.3, 100, undefined, undefined, assetClass);
  const warm = readContext('crypto_spot');
  assert.equal(warm, originatingContext);
  assert.ok(marketVolume(cryptoEnforce, warm.indicators.volume));
  assert.throws(() => readContext('xstock_spot'), error => error === freshRead);
  contextReader.cache.get('AUDIT/USD:crypto_spot').expiresAt = 1_000;
  assert.throws(() => readContext('crypto_spot'), error => error === freshRead);

  console.log(JSON.stringify({volumeAssertions: assertionCount - checkCount, source: ref}));
}
