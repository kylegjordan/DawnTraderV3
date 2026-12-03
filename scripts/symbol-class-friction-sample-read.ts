// B-SYMBOL-CLASS-IDENTITY Step 7, D-6 (G4 obligation (6)) — the pre-registered instrument.
//
// Question: how many entries in the crypto friction sample would the OLD sample predicate have
// rejected? Before P10 the sample was
//   getAllCachedSymbols().filter(s => safeResolveAssetClass(s, 'kraken') === 'crypto_spot').slice(0, 500)
// After P10 it is
//   getAllCachedEntries().filter(e => e.assetClass === 'crypto_spot').slice(0, 500)
// (server/services/market-indicators.ts). This script applies the OLD predicate to a sample read
// from the live audit-dump, so n = 0 before the deploy by construction (the positive control) and
// n after the deploy is the measured effect.
//
// The resolver's xStock set is filled at runtime from xstock_spot_universe WHERE is_delisted = false
// (server/asset_classes/xstock_spot/universe-service.ts). Offline it is EMPTY, and every xStock
// ticker then resolves as crypto — the wrong object. So the universe is passed in, read at the time.
//
// Inputs (read on staging, copied here):
//   1. audit-dump JSON:  dt-api GET /api/diagnostics/amr/audit-dump   (strip the "dt-api: HTTP 200" line)
//   2. universe CSV:     dt-sql --csv -c "select symbol from xstock_spot_universe where is_delisted=false order by symbol"
// Run: npx tsx scripts/symbol-class-friction-sample-read.ts <audit-dump.json> <universe.csv> [crypto_spot|xstock_spot]
//
// Proven both ways at writing (2026-12-02 ~15:25Z, old code running): crypto sample 500 of 500 pass
// (reproduces the live predicate); xStock sample 347 of 359 rejected as xstock_spot, 12 pass (the
// collision tickers, which the resolver sends to crypto_spot).
import { readFileSync } from 'node:fs';
import { safeResolveAssetClass, _replaceXstockUniverse } from '../shared/asset-classes';

const DEFAULT_SPREAD = 0.001; // server/config/exchange-defaults.ts:22

const [dumpPath, univPath, klass = 'crypto_spot'] = process.argv.slice(2);
if (!dumpPath || !univPath) {
  console.error('usage: <audit-dump.json> <universe.csv> [crypto_spot|xstock_spot]');
  process.exit(2);
}

const univ = readFileSync(univPath, 'utf8').split(/\r?\n/).slice(1).map(s => s.trim()).filter(Boolean);
if (univ.length === 0) {
  console.error('REFUSED: empty universe — the old predicate cannot be reproduced without it');
  process.exit(3);
}
_replaceXstockUniverse(new Map(univ.map(s => [s, {} as never])));

const raw = readFileSync(dumpPath, 'utf8');
const dump = JSON.parse(raw.slice(raw.indexOf('{')));
const fr = dump?.byClass?.[klass]?.friction;
const samples: Array<{ symbol: string; spread: number; friction: number }> | undefined = fr?.samples;
if (!Array.isArray(samples)) {
  console.error(`REFUSED: no byClass.${klass}.friction.samples in the dump`);
  process.exit(4);
}

const rejected = samples.filter(s => safeResolveAssetClass(s.symbol, 'kraken') !== 'crypto_spot');
const atDefault = samples.filter(s => s.spread === DEFAULT_SPREAD);
console.log(JSON.stringify({
  klass,
  universe: univ.length,
  score: fr.result?.score,
  sampleSize: fr.result?.sampleSize,
  n: rejected.length,
  share: samples.length ? rejected.length / samples.length : null,
  atDefaultSpread: atDefault.length,
  rejected: rejected.map(s => ({
    symbol: s.symbol,
    resolvesTo: safeResolveAssetClass(s.symbol, 'kraken'),
    spread: s.spread,
    friction: s.friction,
  })),
}));
