/**
 * B-EXIT-TICKER-LEG-ADAPTER-SIDES OBJ-3, P9 (pre-audit §I r2; Langston APPROVED 1586753193654751336, C-1..C-5).
 *
 * P7: the REST round-trip counter, at the module and at both writers (the price cache's poller and the live
 * pricing adapter). P8: the accepted ticker-age histogram's buckets and its wiring into the exit ladder.
 *
 * POSITIVE CONTROL: before this increment neither module exists and neither writer counts anything, so every test
 * here fails.
 *
 * MUTATIONS (C-5: RUN, and their results are recorded in the Step-4 change list):
 *   M1 move the 100 ms R edge to 101                  → test 1 fails
 *   M2 move the 1,950 ms age edge to 1,951            → test 10 fails
 *   M3 count the poll at completion, not at the send  → tests 3, 7 and 9c fail
 *   M4 drop the adapter's restRttNeverSent             → test 9d fails
 * Test 13 is a SOURCE-TEXT assertion: the engine wiring has no behavioural fence and no mutation was run
 * against it (Langston Step-4 note). It catches deletion of the pinned expression, nothing more.
 * Test 14 is the same class: `_ladderSnapshot` returns Record<string, unknown>, so tsc is blind to the
 * key and this source fence is the only instrument. It reads the function's own body (declaration to
 * its first column-0 `}`), strips comments, slices from the body's top-level `  return {`, and requires
 * the field as an uncommented property line at the literal's own four-space indent. What it enforces:
 * the literal sits on a top-level code line of the returned object literal in `_ladderSnapshot`. It
 * does not execute the function, and it assumes the file's two-space indentation.
 * Mutations run (row 65 Step 4 r6, plus r7's sixth):
 *   old key restored → 13, 14 fail · value reworded → 14 fails · field commented out in place, literal
 *   kept in the comment → 14 fails (13 passes) · field moved to an object between the function and the
 *   next declaration → 14 fails (13 passes) · field moved to an object after the next declaration →
 *   14 fails (13 passes) · field moved to a local object built inside the body above the return →
 *   14 fails (13 also fails, but only because its end anchor is the field) · field nested one level
 *   inside the returned literal → 14 fails (13 passes) · behaviour-neutral line added above the return
 *   → 13, 14 pass (correct code stays green). Test 13's anchor still finds a moved or commented field;
 *   14 is the fence.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  restRttBucket, restRttSend, restRttOk, restRttFailed, restRttNeverSent, getRestRtt, _resetRestRttForTests,
  REST_RTT_EDGES_MS,
} from '../../services/market-data/rest-rtt-telemetry.js';
import { acceptedAgeBucket, acceptedAgeEdgesMs, acceptedAgeKey } from '../../core/trading/accepted-age-hist.js';
import { EXIT_TRIGGER_MAX_AGE_MS } from '../../core/trading/crypto-touch.js';
import { priceCache } from '../../services/price-cache.js';
import { livePricingAdapter } from '../../services/live-pricing-adapter.js';
import { assetSymbolKey } from '../../markets/asset-symbol-key.js';
import { restRateLimiter } from '../../services/market-data/rest-rate-limiter.js';

const pc: any = priceCache;
const lpa: any = livePricingAdapter;
const realVenue = pc.venue;
const realGetTicker = pc.krakenService.getTicker;
const ROOT = resolve(__dirname, '../../..');
const code = (p: string) => readFileSync(resolve(ROOT, p), 'utf8');
const flush = () => new Promise(r => setTimeout(r, 0));

const PAIR = { internal: 'BTC/USD', rest: 'XBTUSD', key: 'XXBTZUSD' };
const fakeVenue = () => ({
  isReady: () => true,
  toKrakenRest: (s: string) => (s.toUpperCase() === PAIR.internal ? PAIR.rest : null),
  resolveByKrakenKey: (k: string) => (k.toUpperCase() === PAIR.key
    ? ({ internalSymbol: PAIR.internal, krakenRestPair: PAIR.rest } as any) : undefined),
});
const tick = () => ({ a: ['100.1', '1', '1'], b: ['99.9', '1', '1'], c: ['100', '0.1'], v: ['1', '1'], h: ['1', '1'], l: ['1', '1'] });

beforeAll(() => { pc.shutdown(); });
beforeEach(() => {
  _resetRestRttForTests();
  restRateLimiter.reset();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  pc.venue = realVenue;
  pc.krakenService.getTicker = realGetTicker;
  pc.currentWeight = 0;
  for (const b of pc.buckets) b.symbols.clear();
  pc.legacyMembers.clear();
  pc.cache.delete(assetSymbolKey('crypto_spot', 'BTC/USD'));
  pc.cache.delete(assetSymbolKey('crypto_spot', 'ZZRTT/USD'));
});

describe('P7 — the round-trip counter module', () => {
  it('1. buckets are half-open [lower, edge): a value AT an edge lands in the bucket above it', () => {
    expect(REST_RTT_EDGES_MS).toEqual([25, 50, 100, 250, 500, 1000, 2000, 5000]);
    expect(restRttBucket(0)).toBe('lt25');
    expect(restRttBucket(24.999)).toBe('lt25');
    expect(restRttBucket(25)).toBe('25-50');
    expect(restRttBucket(99.999)).toBe('50-100');
    expect(restRttBucket(100)).toBe('100-250');
    expect(restRttBucket(4999)).toBe('2000-5000');
    expect(restRttBucket(5000)).toBe('gte5000');
  });

  it('2. "under 100 ms" is readable off the counts alone: the buckets below the 100 edge', () => {
    for (const ms of [10, 30, 60, 99, 100, 300]) {
      const t = restRttSend('rest_adapter');
      (t as any).sentAtMono = performance.now() - ms;
      restRttOk(t, ['P']);
    }
    const h = getRestRtt().writers.rest_adapter.flightHist;
    expect(h['lt25'] + h['25-50'] + h['50-100']).toBe(4);
    expect(h['100-250'] + h['250-500']).toBe(2);
  });

  it('3. ⛔ the poll is counted at the SEND: an unsettled send reads as never-returned (C-1)', () => {
    restRttSend('rest_poller');
    const w = getRestRtt().writers.rest_poller;
    expect(w).toMatchObject({ polls: 1, rSamples: 0, sentFailed: 0, neverReturned: 1 });
  });

  it('4. every send settles once: ok and failed are idempotent, and never-sent is not a poll', () => {
    const a = restRttSend('rest_poller');
    restRttOk(a, ['X', 'Y']); restRttOk(a, ['Z']); restRttFailed(a);
    const b = restRttSend('rest_poller');
    restRttFailed(b); restRttFailed(b); restRttOk(b, ['W']);
    restRttNeverSent('rest_poller');
    restRttFailed(null);
    const w = getRestRtt().writers.rest_poller;
    expect(w).toMatchObject({ polls: 2, rSamples: 1, sentFailed: 1, neverReturned: 0, neverSent: 1, distinctRestPairs: 2 });
  });

  it('5. the writers are counted apart, and the snapshot is a copy (C-2, C-4)', () => {
    restRttOk(restRttSend('rest_poller'), ['A']);
    const snap = getRestRtt();
    expect(snap.writers.rest_adapter.polls).toBe(0);
    snap.writers.rest_poller.flightHist['lt25'] = 999;
    expect(getRestRtt().writers.rest_poller.flightHist['lt25']).toBe(1);
  });

  it('6. each snapshot dates itself: pid, startedAtMs and sinceMs (C-3)', () => {
    _resetRestRttForTests(1_000);
    const s = getRestRtt(61_000);
    expect(s).toMatchObject({ pid: process.pid, startedAtMs: 1_000, sinceMs: 60_000 });
  });

  it('6b. the snapshot states its own reach: two of four writers graded, flight over R samples only (Step-4 C-1, C-3)', () => {
    const s = getRestRtt();
    expect(Object.keys(s.writers).sort()).toEqual(['rest_adapter', 'rest_poller']);
    expect(s.writersGraded).toMatch(/rest_batch and rest_engine are ungraded, not zero/);
    expect(s.flightCoverage).toMatch(/cover rSamples only; a sentFailed send records no duration/);
    const t = restRttSend('rest_adapter');
    (t as any).sentAtMono = performance.now() - 300;
    restRttFailed(t);
    const w = getRestRtt().writers.rest_adapter;
    expect(Object.values(w.flightHist).reduce((a, x) => a + x, 0)).toBe(0); // the failed send's 300 ms is nowhere
    expect(w.maxFlightMs).toBe(0);
  });
});

describe('P7 — the price cache poller', () => {
  function bucketWithPair() {
    pc.venue = fakeVenue();
    const bucket = pc.buckets.find((b: any) => b.type === 'readyToBuy');
    bucket.symbols.add(PAIR.internal);
    return bucket;
  }

  it('7. ⛔ a hung request is counted: one poll, no sample, no throw, one never-returned', async () => {
    const bucket = bucketWithPair();
    pc.krakenService.getTicker = vi.fn(() => new Promise(() => {}));
    void pc.refreshBucket(bucket, Date.now());
    await flush();
    expect(pc.krakenService.getTicker).toHaveBeenCalledTimes(1);
    expect(getRestRtt().writers.rest_poller).toMatchObject({ polls: 1, rSamples: 0, sentFailed: 0, neverReturned: 1, queueSamples: 1 });
  });

  it('8. a returned request is one R sample covering its pairs; a thrown one is sent-and-failed', async () => {
    const bucket = bucketWithPair();
    pc.krakenService.getTicker = vi.fn(async () => ({ [PAIR.key]: tick() }));
    await pc.refreshBucket(bucket, Date.now());
    pc.krakenService.getTicker = vi.fn(async () => { throw new Error('Kraken API error: EGeneral:Internal error'); });
    await pc.refreshBucket(bucket, Date.now());
    expect(getRestRtt().writers.rest_poller).toMatchObject({
      polls: 2, rSamples: 1, sentFailed: 1, neverReturned: 0, neverSent: 0, distinctRestPairs: 1,
    });
  });

  it('9. the rate-budget refusal is never-sent, not a poll and not a failure (C-1 split)', async () => {
    vi.useFakeTimers();
    const bucket = bucketWithPair();
    pc.krakenService.getTicker = vi.fn(async () => ({ [PAIR.key]: tick() }));
    pc.currentWeight = 1_000;
    const p = pc.refreshBucket(bucket, Date.now());
    await vi.advanceTimersByTimeAsync(6_000);
    await p;
    expect(pc.krakenService.getTicker).not.toHaveBeenCalled();
    expect(getRestRtt().writers.rest_poller).toMatchObject({ polls: 0, sentFailed: 0, neverSent: 1 });
  });
});

describe('P7 — the live pricing adapter', () => {
  const SYM = 'ZZRTT/USD';
  const body = { error: [], result: { ZZRTTUSD: { a: ['101', '1', '1.000'], b: ['99', '1', '1.000'], c: ['100', '0.1'] } } };

  it('9b. a processed response is one sample; a thrown fetch, an HTTP error and an error body each fail once', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(body), { status: 200 }));
    await lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    restRateLimiter.reset();
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('TimeoutError'));
    await lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    restRateLimiter.reset();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('{}', { status: 503 }));
    await lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    restRateLimiter.reset();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify({ error: ['EQuery:Unknown asset pair'] }), { status: 200 }));
    await lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    expect(getRestRtt().writers.rest_adapter).toMatchObject({ polls: 4, rSamples: 1, sentFailed: 3, neverReturned: 0, distinctRestPairs: 1 });
    expect(getRestRtt().writers.rest_poller.polls).toBe(0);
  });

  it('9d. the rate-limiter refusal is never-sent at the adapter too: no fetch, no poll (Step-4 C-2)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    vi.spyOn(restRateLimiter, 'check').mockReturnValue(false);
    await lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(getRestRtt().writers.rest_adapter).toMatchObject({ polls: 0, sentFailed: 0, neverSent: 1 });
  });

  it('9c. ⛔ a fetch that has not returned is counted as a poll in flight', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(new Promise(() => {}) as any);
    void lpa.fetchFromKrakenRest(SYM, 'crypto_spot');
    await flush();
    expect(getRestRtt().writers.rest_adapter).toMatchObject({ polls: 1, rSamples: 0, sentFailed: 0, neverReturned: 1 });
  });
});

describe('P8 — the accepted ticker-age histogram', () => {
  it('10. edges derive from the ceiling; lower buckets half-open; the top bucket includes the ceiling', () => {
    expect(EXIT_TRIGGER_MAX_AGE_MS).toBe(2_000);
    expect(acceptedAgeEdgesMs()).toEqual([1000, 1500, 1800, 1900, 1950, 2000]);
    expect(acceptedAgeBucket(999)).toBe('lt1000');
    expect(acceptedAgeBucket(1000)).toBe('1000-1500');
    expect(acceptedAgeBucket(1949.9)).toBe('1900-1950');
    expect(acceptedAgeBucket(1950)).toBe('1950-2000incl');
    expect(acceptedAgeBucket(2000)).toBe('1950-2000incl');
    expect(acceptedAgeBucket(2000.5)).toBe('over2000');
  });

  it('11. a different ceiling moves every edge with it (no literal copy)', () => {
    expect(acceptedAgeEdgesMs(3_000)).toEqual([2000, 2500, 2800, 2900, 2950, 3000]);
    expect(acceptedAgeBucket(3_000, 3_000)).toBe('2950-3000incl');
  });

  it('12. the key is flat: <basis>:<producer>:<bucket>', () => {
    expect(acceptedAgeKey('ticker_bbo', 'rest_poller', 1960)).toBe('ticker_bbo:rest_poller:1950-2000incl');
  });

  it('13. the engine feeds it the ticker rung\'s own age, and the snapshot copies it flat with the ceiling', () => {
    const aee = code('server/services/active-execution-engine.ts');
    // Both anchors must exist: a renamed end anchor gives indexOf -1, and slice(i, -1) would pass vacuously (Step-4 note).
    for (const a of ['function _ladderAccumulate', 'function _ladderShouldFlush', 'function _ladderSnapshot', 'maximaBound:']) {
      expect(aee.indexOf(a)).toBeGreaterThanOrEqual(0);
    }
    const acc = aee.slice(aee.indexOf('function _ladderAccumulate'), aee.indexOf('function _ladderShouldFlush'));
    expect(acc).toMatch(/if \(leg === 'ticker'\) \{\s*const k = acceptedAgeKey\(sel\.quote\.basis, sel\.quote\.producer, sel\.quote\.ageMs\);/);
    const snap = aee.slice(aee.indexOf('function _ladderSnapshot'), aee.indexOf('maximaBound:'));
    expect(snap).toContain('acceptedTickerAgeHist: { ...acc.acceptedTickerAgeHist }');
    expect(snap).toContain('acceptedTickerAgeCeilingMs: EXIT_TRIGGER_MAX_AGE_MS');
    // ⛔ flat by declaration: a nested record would alias the live accumulator through the one-level spread
    expect(aee).toMatch(/acceptedTickerAgeHist: Record<string, number>;/);
  });

  it('14. the stored snapshot states its maxima bound in the value, and the false boolean is gone', () => {
    const aee = code('server/services/active-execution-engine.ts');
    // The snapshot is persisted; a stored row's reader never sees the source comment (Langston carry 3).
    expect(aee).not.toMatch(/maximaAreWindowBounds/);
    // The body is the function itself: from its declaration to the first column-0 `}` (its own close),
    // so an object placed after it, before or after the next declaration, is outside (Step-4 r6).
    const start = aee.indexOf('function _ladderSnapshot');
    expect(start).toBeGreaterThanOrEqual(0);
    const close = aee.slice(start).search(/\r?\n\}/);
    expect(close).toBeGreaterThan(0);
    // Comments are stripped before matching: a commented-out field persists nothing (Step-4 r6).
    const body = aee
      .slice(start, start + close)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split(/\r?\n/)
      .filter((line) => !/^\s*\/\//.test(line))
      .join('\n');
    // Slice from the body's own top-level return (two-space indent), so nothing built above the return
    // can satisfy the fence, and anchor the field at the returned literal's single indent (four spaces),
    // so a field nested one level deeper (persisted where no reader looks) fails too. A behaviour-neutral
    // line above the return stays green (Langston Step-4 r8, the nest mutant).
    const ret = body.indexOf('\n  return {\n');
    expect(ret).toBeGreaterThan(0);
    expect(body.slice(ret)).toMatch(/^ {4}maximaBound: 'independent maxima over the position lifetime to date; not flush-window bounds; not per-event attribution',$/m);
  });
});
