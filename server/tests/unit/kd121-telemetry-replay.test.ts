/**
 * KD-121 B-VTS-RESTART-REPLAY-PROOF — the VTS telemetry map is a pure function of its durable writes.
 *
 * Claim under test: replaying, through the REAL `recordPairTelemetry` (telemetry-aggregator.ts at
 * 26ebb3596), every durable VTS telemetry write of one process window (restart 719) rebuilds what that
 * process served on `/api/pairs/ranked?limit=1000` at three captured moments — set, order, 4-dp score,
 * regime, source, and (for open-latest pairs) regimeScore — plus the per-class pair counts the same
 * process reported in `globalRegimeByClass`.
 *
 * Fixtures (committed, stamped): server/tests/fixtures/kd121/
 *   events.json          — built from scripts/analysis/kd121_replay_extract.py (crypto opens + all filled
 *                          closes in [boot, snap3]); every event carries caller 'vts'.
 *   snapshots/snapN.json — the live route reads, plus `expected` values from an INDEPENDENT Python
 *                          reimplementation of the :219 prune and the :253-255 success formula.
 *
 * Every assertion is mutation-proved (pre-audit B2): `compare()` must return NO mismatch on the base
 * replay and MUST return the designated field for each of M1-M3. A mutation that passes is a finding.
 * The T−25h control proves the 24 h window is honoured by the ranked/top readers and not by the size count.
 *
 * Proof only — no runtime code is changed by this batch.
 */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { TelemetryAggregatorService } from '../../services/telemetry-aggregator';
import { seedFeeModelForTests } from '../helpers/fee-model-fixture';

type Ev = { t: number; kind: 'open' | 'close'; id: string; symbol: string; data: Record<string, unknown> };
type SnapPair = { rank: number; symbol: string; score: number; regime: string; regimeScore?: number; source: string; lastUpdated: string };
type Snap = {
  stamp: { captured_at: string; ref: string; restart: number };
  pairs: SnapPair[];
  globalRegimeByClass: Record<string, { pairCount: number }>;
  expected: {
    totalSamples: number;
    pairCount: number;
    perSymbol: Record<string, { sampleCount: number; successRate: number; latestKind: 'open' | 'close' }>;
  };
};

const FIX = join(__dirname, '../fixtures/kd121');
const load = <T>(rel: string): T => JSON.parse(readFileSync(join(FIX, rel), 'utf8')) as T;
const fixture = load<{ header: Record<string, unknown>; events: Ev[]; mutations: any }>('events.json');
const SNAPS: Array<[string, Snap]> = ['snap1', 'snap2', 'snap3'].map(n => [n, load<Snap>(`snapshots/${n}.json`)]);
const ms = (iso: string) => Date.parse(iso);
const CLASSES = ['crypto_spot', 'xstock_spot'] as const;

/** Feed events in order through the real writer, clock pinned to each event's durable time. */
function replay(events: Ev[], until: number): { svc: TelemetryAggregatorService; written: number } {
  const svc = new TelemetryAggregatorService();
  let written = 0;
  for (const e of events) {
    if (e.t > until) break;
    vi.setSystemTime(e.t);
    svc.recordPairTelemetry(e.symbol, e.data as any);
    written++;
  }
  vi.setSystemTime(until);
  return { svc, written };
}

/** Every field on the assertion surface; returns the mismatching field names (empty = exact). */
function compare(svc: TelemetryAggregatorService, snap: Snap, events: Ev[]): string[] {
  const bad: string[] = [];
  const ranked = svc.getRankedPairs(1000);
  const live = snap.pairs;

  const a = ranked.map(p => p.symbol);
  const b = live.map(p => p.symbol);
  if (a.length !== b.length || new Set(a).size !== new Set([...a, ...b]).size) bad.push('set');
  else if (a.some((s, i) => s !== b[i])) bad.push('order');

  const bySym = new Map(ranked.map(p => [p.symbol, p] as const));
  const latestEv = new Map<string, Ev>();
  for (const e of events) if (e.t <= ms(snap.stamp.captured_at)) latestEv.set(e.symbol, e);

  for (const p of live) {
    const r = bySym.get(p.symbol) as (typeof ranked)[number] & { regimeScore?: number } | undefined;
    if (!r) continue; // already counted under 'set'
    if (r.score !== p.score) bad.push(`score:${p.symbol}`);
    if (r.regime !== p.regime) bad.push(`regime:${p.symbol}`);
    if (r.source !== p.source) bad.push(`source:${p.symbol}`);
    const ev = latestEv.get(p.symbol);
    // A close carries no regimeScore (absent from the ledger) — asserted for open-latest pairs only.
    if (ev?.kind === 'open' && r.regimeScore !== p.regimeScore) bad.push(`regimeScore:${p.symbol}`);
    // The replay stamps the durable time exactly; the live stamp trails it by the write path's latency.
    if (ev && ms(r.lastUpdated) !== ev.t) bad.push(`lastUpdated-replay:${p.symbol}`);
    const lag = ev ? ms(p.lastUpdated) - ev.t : NaN;
    const band = ev?.kind === 'open' ? 500 : 2000;
    if (!(lag >= 0 && lag <= band)) bad.push(`lastUpdated-band:${p.symbol}`);
  }

  for (const cls of CLASSES) {
    const got = svc.getDominantRegimeForClass(cls)?.pairCount ?? 0;
    if (got !== snap.globalRegimeByClass[cls]?.pairCount) bad.push(`pairCount.${cls}`);
  }

  // Private-map reads for the fields no route exposes; reference = the independent Python replay.
  const map: Map<string, Array<{ sampleCount: number; successRate: number }>> = (svc as any).pairTelemetry;
  let total = 0;
  for (const entries of map.values()) total += entries.length;
  if (total !== snap.expected.totalSamples) bad.push('totalSamples');
  if (svc.getPairCount() !== snap.expected.pairCount) bad.push('pairCount');
  for (const [sym, exp] of Object.entries(snap.expected.perSymbol)) {
    const latest = map.get(sym)?.at(-1);
    if (!latest || latest.sampleCount !== exp.sampleCount) bad.push(`sampleCount:${sym}`);
    if (!latest || Math.abs(latest.successRate - exp.successRate) > 1e-12) bad.push(`successRate:${sym}`);
  }
  return bad;
}

describe('KD-121 — VTS telemetry map is rebuilt exactly by replaying its durable writes', () => {
  beforeAll(() => {
    seedFeeModelForTests();
    vi.useFakeTimers();
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it('fixtures are stamped and every event carries the M70 caller', () => {
    expect(fixture.header.ref).toBe('26ebb3596');
    expect(fixture.header.restart).toBe(719);
    expect(fixture.events.every(e => (e.data as any).caller === 'vts')).toBe(true);
    for (const [, s] of SNAPS) {
      expect(s.stamp.ref).toBe('26ebb3596');
      expect(s.stamp.restart).toBe(719);
    }
  });

  for (const [name, snap] of SNAPS) {
    it(`${name}: the replay matches the live route exactly on every asserted field`, () => {
      const T = ms(snap.stamp.captured_at);
      const { svc, written } = replay(fixture.events, T);
      expect(compare(svc, snap, fixture.events)).toEqual([]);
      expect(svc.getRecordCount()).toBe(written);
      expect(written).toBe(snap.expected.totalSamples);
    });

    it(`${name}: getTopPairs is the ranked set minus the 0.5 and near-zero bands`, () => {
      const T = ms(snap.stamp.captured_at);
      const { svc } = replay(fixture.events, T);
      const expected = svc
        .getRankedPairs(1000)
        .map(p => [p.symbol, svc.getCompositeScore(p.symbol)] as const)
        .filter(([, s]) => Math.abs(s - 0.5) >= 0.001 && s > 0.001)
        .map(([sym]) => sym);
      expect(svc.getTopPairs(1000)).toEqual(expected);
    });
  }

  describe('mutations — each must break exactly its designated field', () => {
    const snap3 = SNAPS[2][1];
    const T3 = ms(snap3.stamp.captured_at);
    const M = fixture.mutations;

    it('M1 asset class: one crypto pair relabelled xStock moves the per-class counts', () => {
      const ev = fixture.events.map(e =>
        e.symbol === M.M1.symbol ? { ...e, data: { ...e.data, assetClass: M.M1.to } } : e,
      );
      const { svc } = replay(ev, T3);
      const bad = compare(svc, snap3, fixture.events);
      expect(bad).toContain('pairCount.crypto_spot');
      expect(bad).toContain('pairCount.xstock_spot');
      for (const cls of CLASSES) {
        expect(svc.getDominantRegimeForClass(cls)?.pairCount).toBe(M.M1.expect_at_snap3[cls]);
      }
    });

    it('M2 window boundary: a pre-boot close the live map lost adds a pair and a sample', () => {
      const ev = [M.M2.event as Ev, ...fixture.events];
      const { svc } = replay(ev, T3);
      const bad = compare(svc, snap3, fixture.events);
      expect(bad).toContain('set');
      expect(bad).toContain('totalSamples');
      expect(svc.getRankedPairs(1000).map(p => p.symbol)).toContain(M.M2.event.symbol);
    });

    it('M3 open/close success formula: a winning close written with the open formula changes successRate', () => {
      const ev = fixture.events.map(e => (e.id === M.M3.id ? { ...e, data: { ...e.data, success: false } } : e));
      const { svc } = replay(ev, T3);
      const bad = compare(svc, snap3, fixture.events);
      expect(bad).toContain(`successRate:${M.M3.symbol}`);
      const latest = (svc as any).pairTelemetry.get(M.M3.symbol).at(-1);
      expect(latest.successRate).toBeCloseTo(M.M3.successRate_if_open_formula, 12);
    });
  });

  it('T−25h control: an entry older than the 24 h window is held in the map but never ranked', () => {
    const snap3 = SNAPS[2][1];
    const T3 = ms(snap3.stamp.captured_at);
    const stale: Ev = {
      t: T3 - 25 * 3600 * 1000,
      kind: 'open',
      id: 'kd121_control',
      symbol: 'KD121CTRL/USD',
      data: { assetClass: 'crypto_spot', finalScore: 1, hybridScore: 1, regimeWeight: 1, predictiveConfidence: 1, caller: 'vts' },
    };
    const { svc } = replay([stale, ...fixture.events], T3);
    expect(svc.getRankedPairs(1000).map(p => p.symbol)).not.toContain(stale.symbol);
    expect(svc.getTopPairs(1000)).not.toContain(stale.symbol);
    expect(svc.getPairCount()).toBe(snap3.expected.pairCount + 1);
    // Positive arm: the same entry inside the window IS ranked (score 1, the top).
    const { svc: inWin } = replay([{ ...stale, t: T3 - 23 * 3600 * 1000 }, ...fixture.events], T3);
    expect(inWin.getRankedPairs(1000)[0].symbol).toBe(stale.symbol);
  });
});
