/**
 * B-SYMBOL-CLASS-IDENTITY G3b F1 (Langston) — the MCE class-vote failure is named, counted
 * and logged instead of being swallowed.
 *
 * Before G3b, getMarketIndicators wrapped the MCE dominant-regime vote in a bare catch: a
 * throwing MCE collector was silently replaced by the VTS telemetry vote and voteStatus still
 * read LIVE, with nothing emitted. The fallback stays; these fences pin that the failure is now
 * counted per class and warned under [MCE_VOTE_FAILED], and that a healthy vote counts nothing.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mceState: { throwWith: Error | null; returnNull: boolean; telemetryThrowWith: Error | null } = {
  throwWith: null,
  returnNull: false,
  telemetryThrowWith: null,
};

vi.mock('../../services/market-context-engine.js', () => ({
  getMarketContextEngine: () => ({
    getDominantRegimeForClass: () => {
      if (mceState.throwWith) throw mceState.throwWith;
      if (mceState.returnNull) return null;
      return { regime: 'TFS', avgScore: 60, pairCount: 7, percentage: 70 };
    },
  }),
}));

vi.mock('../../services/telemetry-aggregator.js', () => ({
  getTelemetryAggregator: () => ({
    getDominantRegimeForClass: () => {
      if (mceState.telemetryThrowWith) throw mceState.telemetryThrowWith;
      return { regime: 'RANGE', avgRegimeScore: 50, pairCount: 6, percentage: 60 };
    },
  }),
}));

import { getMarketIndicators, getMceVoteFailureCount } from '../../services/market-indicators.js';

describe('B-SYMBOL-CLASS-IDENTITY G3b F1 — MCE vote failure is counted and logged', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    mceState.throwWith = null;
    mceState.returnNull = false;
    mceState.telemetryThrowWith = null;
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
  });

  function mceWarnings(): string[] {
    return warn.mock.calls.map((c) => c.join(' ')).filter((l) => l.includes('[MCE_VOTE_FAILED]'));
  }

  it('a healthy MCE vote counts no failure and warns nothing (negative control)', () => {
    const before = getMceVoteFailureCount('crypto_spot');
    getMarketIndicators('crypto_spot');
    expect(getMceVoteFailureCount('crypto_spot')).toBe(before);
    expect(mceWarnings()).toHaveLength(0);
  });

  it('a throwing MCE vote is counted for that class only, warned once per distinct reason, and still falls back', () => {
    const cryptoBefore = getMceVoteFailureCount('crypto_spot');
    const xstockBefore = getMceVoteFailureCount('xstock_spot');
    mceState.throwWith = new Error('ASSET_SYMBOL_KEY refused: test collector defect');

    const first = getMarketIndicators('crypto_spot');
    getMarketIndicators('crypto_spot');

    expect(getMceVoteFailureCount('crypto_spot')).toBe(cryptoBefore + 2);
    expect(getMceVoteFailureCount('xstock_spot')).toBe(xstockBefore);
    // The telemetry fallback still supplies the vote.
    expect(first.voteStatus).toBe('LIVE');
    const lines = mceWarnings();
    expect(lines.length).toBeGreaterThanOrEqual(1);
    expect(lines[0]).toMatch(/class=crypto_spot/);
    expect(lines[0]).toMatch(/test collector defect/);
    // Fresh module: totals 1 and 2. The first is a new reason (warned); the second is the same
    // reason and 2 is not a power of ten, so it is counted but not re-warned.
    expect(cryptoBefore).toBe(0);
    expect(lines).toHaveLength(1);
  });

  it('an error whose text changes on every throw stops warning per reason at the cap, but is still counted', () => {
    // Runs after the test above, in the same module: crypto_spot has used 1 reason slot and its
    // total stands at 2. 120 distinct reasons on xstock_spot: 49 slots remain, so 49 reason
    // warnings, plus the power-of-ten totals reached outside them (xstock totals 100 only;
    // 1 and 10 fall inside the first 49 and are already warned as new reasons).
    const before = getMceVoteFailureCount('xstock_spot');
    expect(before).toBe(0);
    for (let i = 0; i < 120; i++) {
      mceState.throwWith = new Error(`collector defect at price ${i}`);
      getMarketIndicators('xstock_spot');
    }
    expect(getMceVoteFailureCount('xstock_spot')).toBe(120);
    const lines = mceWarnings().filter((l) => l.includes('class=xstock_spot'));
    expect(lines).toHaveLength(50);
    expect(lines[lines.length - 1]).toMatch(/total failures for class 100\)/);
  });

  it('a telemetry-vote throw after a null MCE vote is NOT counted or named as an MCE failure (G3b r2 FINDING-1)', () => {
    const before = getMceVoteFailureCount('crypto_spot');
    mceState.returnNull = true;
    mceState.telemetryThrowWith = new Error('telemetry aggregator defect');
    expect(() => getMarketIndicators('crypto_spot')).toThrow('telemetry aggregator defect');
    expect(getMceVoteFailureCount('crypto_spot')).toBe(before);
    expect(mceWarnings()).toHaveLength(0);
  });
});
