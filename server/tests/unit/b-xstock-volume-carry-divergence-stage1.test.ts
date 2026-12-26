/**
 * B-XSTOCK-VOLUME-CARRY (row 19a) stage 1 — the friction-divergence evaluator's observability, with no
 * decision change. Pre-audit amendments A4 to A4.3 (`B_XSTOCK_VOLUME_CARRY_PRE_AUDIT.md`).
 *
 * Each case names the mutation that makes it fail.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const h = vi.hoisted(() => ({
  knobs: {} as Record<string, number>,
  getAnchorState: vi.fn(),
  getLastAnchorAt: vi.fn(),
  reanchorToLive: vi.fn(),
  getKrakenMirrorBalance: vi.fn(),
  getGuardrailsV2: vi.fn(),
}));

vi.mock('../../services/module-constants-service', () => ({
  getCachedNumberRequired: (_module: string, name: string, key: { assetClass: string }) => {
    const v = h.knobs[`${key.assetClass}:${name}`];
    if (v === undefined) throw new Error(`knob missing: ${key.assetClass}:${name}`);
    return v;
  },
}));
vi.mock('../../services/portfolio-anchor-service', () => ({
  getAnchorState: h.getAnchorState,
  getLastAnchorAt: h.getLastAnchorAt,
  reanchorToLive: h.reanchorToLive,
}));
vi.mock('../../services/kraken-mirror-balance', () => ({ getKrakenMirrorBalance: h.getKrakenMirrorBalance }));
vi.mock('../../storage', () => ({ storage: { getGuardrailsV2: h.getGuardrailsV2 } }));

import {
  evaluateDivergenceAtOpen,
  getDivergenceStats,
  classifyOpenInputs,
  __resetDivergenceStateForTests,
} from '../../services/friction-divergence-evaluator';

function seedKnobs(assetClass: string, over: Partial<Record<string, number>> = {}) {
  const base = { max_divergence_bps: 25, min_notional_delta_max: 3, min_reanchor_interval_ms: 86_400_000, impact_k: 1, ...over };
  for (const [k, v] of Object.entries(base)) h.knobs[`${assetClass}:${k}`] = v as number;
}

// Paper $1,000 vs live $2,000: an order of $30 on paper is $60 live, so a $50 floor binds at one balance only.
const open = (over: Record<string, unknown> = {}) => ({
  mode: 'paper' as const,
  assetClass: 'crypto_spot',
  paperNotionalUsd: 30,
  entryPrice: 100,
  atr: 2 as number | undefined,
  liquidityUsd: 1_000_000,
  ...over,
});

beforeEach(() => {
  __resetDivergenceStateForTests();
  h.knobs = {};
  seedKnobs('crypto_spot');
  seedKnobs('xstock_spot');
  h.getAnchorState.mockReset().mockResolvedValue({ balance: 1000 });
  h.getLastAnchorAt.mockReset().mockResolvedValue(null);
  h.reanchorToLive.mockReset().mockResolvedValue(undefined);
  h.getKrakenMirrorBalance.mockReset().mockResolvedValue({ mirrorBalanceUsd: 2000 });
  h.getGuardrailsV2.mockReset().mockResolvedValue({ lowPriceMinPositionNotional: '50.00' });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('D2 — a missing ATR is evaluated with sigma 0, never read as zero volatility', () => {
  it('keeps the sample for splits, flags it, and leaves it out of the median and max', async () => {
    await evaluateDivergenceAtOpen(open({ atr: undefined }));
    const s = getDivergenceStats().byClass.crypto_spot;
    // MUTATION: skip a missing ATR → rolling24hCount 0 and the split is lost.
    expect(s.rolling24hCount).toBe(1);
    expect(s.minNotionalSplits24h).toBe(1);
    // MUTATION: count it as measured → impact-measured count 1, median 0.
    expect(s.rolling24hImpactMeasuredCount).toBe(0);
    expect(s.rolling24hMedianBps).toBeNull();
    expect(s.rolling24hMaxBps).toBeNull();
    expect(s.flagsByReason.atr_missing).toBe(1);
    expect(s.skipsByReason).toEqual({});
  });

  it('makes the same trigger decision as the old zero did (split leg breach fires in both)', async () => {
    seedKnobs('crypto_spot', { min_notional_delta_max: 0 });
    await evaluateDivergenceAtOpen(open({ atr: 0 }));
    expect(h.reanchorToLive).toHaveBeenCalledTimes(1);
    const zeroArgs = h.reanchorToLive.mock.calls[0][2];

    __resetDivergenceStateForTests();
    h.reanchorToLive.mockClear();
    await evaluateDivergenceAtOpen(open({ atr: undefined }));
    // MUTATION: skip a missing ATR → no re-anchor here.
    expect(h.reanchorToLive).toHaveBeenCalledTimes(1);
    expect(h.reanchorToLive.mock.calls[0][2]).toEqual(zeroArgs);
    expect(zeroArgs.divergenceBps).toBe(0);
  });

  it('still skips a present but invalid ATR as atr_invalid', async () => {
    await evaluateDivergenceAtOpen(open({ atr: Number.NaN }));
    const s = getDivergenceStats().byClass.crypto_spot;
    expect(s.rolling24hCount).toBe(0);
    expect(s.skipsByReason).toEqual({ atr_invalid: 1 });
  });
});

describe('the input guard reports one reason by a fixed order and counts every condition', () => {
  it('orders entry_price_invalid > liquidity_absent > atr_invalid', () => {
    expect(classifyOpenInputs({ entryPrice: 0, liquidityUsd: 0, atr: Number.NaN }).skipReason).toBe('entry_price_invalid');
    expect(classifyOpenInputs({ entryPrice: 1, liquidityUsd: 0, atr: Number.NaN }).skipReason).toBe('liquidity_absent');
    expect(classifyOpenInputs({ entryPrice: 1, liquidityUsd: 1, atr: -1 }).skipReason).toBe('atr_invalid');
    expect(classifyOpenInputs({ entryPrice: 1, liquidityUsd: 1, atr: undefined }).skipReason).toBeNull();
  });

  it('counts all conditions that held, so per-condition counts do not depend on the order', async () => {
    await evaluateDivergenceAtOpen(open({ entryPrice: 0, liquidityUsd: 0, atr: Number.NaN }));
    const s = getDivergenceStats().byClass.crypto_spot;
    expect(s.skipsByReason).toEqual({ entry_price_invalid: 1 });
    expect(s.conditionsSeen).toEqual({ entry_price_invalid: 1, liquidity_absent: 1, atr_invalid: 1 });
  });

  it('an xStock open with no liquidity proxy skips visibly as liquidity_absent and adds no sample', async () => {
    await evaluateDivergenceAtOpen(open({ assetClass: 'xstock_spot', liquidityUsd: 0 }));
    const stats = getDivergenceStats().byClass;
    expect(stats.xstock_spot.skipsByReason).toEqual({ liquidity_absent: 1 });
    expect(stats.xstock_spot.rolling24hCount).toBe(0);
  });
});

describe('the split count the trigger reads is class-local', () => {
  it("another class's splits never count toward crypto's bound", async () => {
    seedKnobs('crypto_spot', { min_notional_delta_max: 1 });
    seedKnobs('xstock_spot', { min_notional_delta_max: 99 });
    await evaluateDivergenceAtOpen(open({ assetClass: 'xstock_spot' }));
    await evaluateDivergenceAtOpen(open({ assetClass: 'xstock_spot' }));
    await evaluateDivergenceAtOpen(open());
    // MUTATION: a global split count → 3 > 1 → crypto re-anchors.
    expect(h.reanchorToLive).not.toHaveBeenCalled();
    const s = getDivergenceStats().byClass;
    expect(s.crypto_spot.minNotionalSplits24h).toBe(1);
    expect(s.xstock_spot.minNotionalSplits24h).toBe(2);
  });
});

describe('every early return has its own reason', () => {
  it('splits the old anchor return into missing and non-positive', async () => {
    h.getAnchorState.mockResolvedValueOnce(null);
    await evaluateDivergenceAtOpen(open());
    h.getAnchorState.mockResolvedValueOnce({ balance: 0 });
    await evaluateDivergenceAtOpen(open());
    expect(getDivergenceStats().byClass.crypto_spot.skipsByReason).toEqual({
      paper_anchor_missing: 1,
      paper_anchor_nonpositive: 1,
    });
  });

  it('names a mirror outage and an empty live account, and keeps the last error per class with its time', async () => {
    h.getKrakenMirrorBalance.mockRejectedValueOnce(new Error('kraken down'));
    await evaluateDivergenceAtOpen(open());
    h.getKrakenMirrorBalance.mockResolvedValueOnce({ mirrorBalanceUsd: 0 });
    await evaluateDivergenceAtOpen(open());
    const s = getDivergenceStats().byClass.crypto_spot;
    expect(s.skipsByReason).toEqual({ mirror_unavailable: 1, live_balance_zero: 1 });
    expect(s.lastError).toBe('mirror unavailable: kraken down');
    expect(typeof s.lastErrorAt).toBe('string');
    expect(getDivergenceStats().byClass.xstock_spot).toBeUndefined();
  });

  it('a missing knob row is an error, not a skip', async () => {
    delete h.knobs['crypto_spot:impact_k'];
    await evaluateDivergenceAtOpen(open());
    const s = getDivergenceStats().byClass.crypto_spot;
    expect(s.evalErrors).toBe(1);
    expect(s.skipsByReason).toEqual({});
    expect(s.lastError).toMatch(/knob missing/);
  });
});

describe('the floor leg names why it did not evaluate', () => {
  it.each([
    ['floor_absent', () => h.getGuardrailsV2.mockResolvedValueOnce(null)],
    ['floor_nonpositive', () => h.getGuardrailsV2.mockResolvedValueOnce({ lowPriceMinPositionNotional: '0.00' })],
    ['floor_unparseable', () => h.getGuardrailsV2.mockResolvedValueOnce({ lowPriceMinPositionNotional: 'abc' })],
    ['floor_read_failed', () => h.getGuardrailsV2.mockRejectedValueOnce(new Error('db gone'))],
  ] as const)('%s: flagged, no split, sample still kept', async (flag, arrange) => {
    arrange();
    await evaluateDivergenceAtOpen(open());
    const s = getDivergenceStats().byClass.crypto_spot;
    // MUTATION: restore the silent catch / the NaN fold → no flag.
    expect(s.flagsByReason).toEqual({ [flag]: 1 });
    expect(s.rolling24hCount).toBe(1);
    expect(s.minNotionalSplits24h).toBe(0);
  });

  it('logs the floor used and its read time on every evaluated open (the per-open floor receipt)', async () => {
    const log = vi.spyOn(console, 'log');
    await evaluateDivergenceAtOpen(open());
    const line = log.mock.calls.map((c) => String(c[0])).find((l) => l.startsWith('[B8.2][divergence][EVAL]'));
    expect(line).toMatch(/class=crypto_spot /);
    expect(line).toMatch(/ floor=50 /);
    expect(line).toMatch(/ floorReadAt=\d{4}-\d{2}-\d{2}T/);
    expect(line).toMatch(/ split=true /);
  });
});

describe('fences at the source', () => {
  const read = (p: string) => readFileSync(resolve(__dirname, '../../..', p), 'utf8');

  it('the stats have a reader: an authenticated diagnostics route', () => {
    expect(read('server/routes.ts')).toMatch(
      /apiRouter\.get\('\/diagnostics\/friction-divergence', authenticateToken,[\s\S]{0,200}getDivergenceStats\(\)/,
    );
  });

  it('nothing reads signal.metadata.volume24h any more (the dead arm is deleted)', () => {
    // MUTATION: restore the first arm at the open seam → this matches.
    expect(read('server/services/active-execution-engine.ts')).not.toMatch(/metadata\??\.volume24h/);
  });

  it('the seam passes a missing ATR as undefined, never as 0', () => {
    const aee = read('server/services/active-execution-engine.ts');
    expect(aee).toMatch(/atr: \(signal as any\)\?\.metadata\?\.atr == null \? undefined : Number\(/);
    expect(aee).not.toMatch(/atr: Number\(\(signal as any\)\?\.metadata\?\.atr \?\? 0\)/);
  });

  it('the unaudited guardrails writer is off the storage interface and private', () => {
    const st = read('server/storage.ts');
    // MUTATION: put the declaration back on IStorage, or drop `private` → these fail.
    // Any declaration line on the interface, with or without extra parameters (Langston Step-4 item (c)).
    expect(st).not.toMatch(/^\s*upsertGuardrailsV2\(/m);
    expect(st).toMatch(/private async upsertGuardrailsV2\(data: InsertGuardrailsV2, exec: Pick<typeof db, 'select' \| 'update' \| 'insert'>\)/);
  });
});
