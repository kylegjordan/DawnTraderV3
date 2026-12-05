/**
 * B-SYMBOL-CLASS-IDENTITY follow-up 2 — Step 7 READ 1 (addendum r2 §6): offline replay, old code vs new.
 * Scratch driver, copied unchanged into an OLD worktree (4df40d4ec^) and a NEW worktree (a9ea042a2,
 * whose telemetry-aggregator.ts is byte-identical to the deployed re-cut 27e33d6c9).
 * Input: the KD-121 event chain as committed at 4df40d4ec^ (old key fixture) + six real staging VTS opens
 * for CVX/USD and DASH/USD under BOTH classes (collision.json), appended after the chain in real order.
 * Same input, same pinned clock; the only variable is the code. Prints one JSON line prefixed READ1.
 */
import { it, vi } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { TelemetryAggregatorService } from '../../services/telemetry-aggregator';
import { seedFeeModelForTests } from '../helpers/fee-model-fixture';

type Ev = { t: number; symbol: string; data: Record<string, any> };

it('READ1', () => {
  seedFeeModelForTests();
  vi.useFakeTimers();
  const chain: Ev[] = JSON.parse(readFileSync(process.env.READ1_CHAIN!, 'utf8')).events;
  const coll: Ev[] = JSON.parse(readFileSync(process.env.READ1_COLL!, 'utf8'));
  const events = [...chain, ...coll];
  const until = events[events.length - 1].t + 60_000;

  const make = (cls: string) => {
    const Ctor: any = TelemetryAggregatorService;
    return Ctor.length >= 1 ? new Ctor(cls) : new Ctor();
  };
  const crypto = make('crypto_spot');
  for (const e of events) {
    vi.setSystemTime(e.t);
    crypto.recordPairTelemetry(e.symbol, e.data);
  }
  vi.setSystemTime(until);

  const ranked: any[] = crypto.getRankedPairs(1000);
  const tickers = new Set(ranked.map(p => p.symbol));
  const keys = new Set(ranked.map(p => `${p.assetClass ?? '?'}|${p.symbol}`));
  const per = (sym: string) => ranked.filter(p => p.symbol === sym).map(p => ({ cls: p.assetClass ?? '(none)', score: +(+p.score).toFixed(4), regime: p.regime }));

  // What the crypto scanner reads. The class of each returned ticker is looked up from the INPUT:
  // a ticker counts as xStock-built if any input event for it carried xstock_spot.
  const xsInput = new Set(events.filter(e => e.data.assetClass === 'xstock_spot').map(e => e.symbol));
  const crInput = new Set(events.filter(e => e.data.assetClass === 'crypto_spot').map(e => e.symbol));
  const top: string[] = crypto.getTopPairs(1000);
  const topWithPool: any[] = crypto.getTopPairsWithPool(1000);
  const idealFromCrypto = topWithPool.filter(p => p.pool === 'ideal').map(p => p.symbol);
  const rot: any[] = crypto.getRotationalPairsWithPool(10, ['CVX/USD', 'DASH/USD', 'BTC/USD']);

  const out = {
    code: process.env.READ1_LABEL,
    events: events.length, collisionEvents: coll.length,
    pairCount: crypto.getPairCount(),
    rankedRows: ranked.length, distinctTickers: tickers.size, distinctKeys: keys.size,
    CVX: per('CVX/USD'), DASH: per('DASH/USD'),
    cryptoTopPairs: top.length,
    cryptoTopPairsXstockOnly: top.filter(s => xsInput.has(s) && !crInput.has(s)),
    cryptoTopPairsColliding: top.filter(s => xsInput.has(s) && crInput.has(s)),
    cryptoIdeal: idealFromCrypto,
    availableIdealPoolCount: crypto.getAvailableIdealPoolCount(),
    rotational: rot.map(p => ({ s: p.symbol, pool: p.pool, score: p.score === undefined ? undefined : +(+p.score).toFixed(4) })),
  };
  // eslint-disable-next-line no-console
  console.log('READ1 ' + JSON.stringify(out));
});
