/**
 * KD-121 B-VTS-RESTART-REPLAY-PROOF — the VTS telemetry map is a pure function of its durable writes.
 *
 * Claim under test: replaying, through the REAL `recordPairTelemetry`, every durable VTS telemetry write
 * of one process window (restart 719, which RAN dffd30c0e; the code was read at 26ebb3596 and the
 * fixture header's build_delta records the difference, outside this surface) rebuilds what that process
 * served on `/api/pairs/ranked?limit=1000` at three captured moments — set, order, 4-dp score, regime,
 * source, and (for open-latest pairs) regimeScore — plus the per-class pair counts the same process
 * reported in `globalRegimeByClass`, and the unwindowed counts it reported on `/api/telemetry/summary`.
 *
 * PAPER MODE ONLY. "A pure function of its durable writes since boot" holds because nothing restores
 * the map at boot in paper mode (shouldPersist() is false unless MODE=live or FORCE_PERSIST). The
 * live-mode case is not proved here; it is carried by #1024 follow-up 2.
 *
 * Fixtures (committed, stamped): server/tests/fixtures/kd121/
 *   events.json          — built from scripts/analysis/kd121_replay_extract.py (crypto opens + all filled
 *                          closes in [boot, snap3]); every event carries caller 'vts'.
 *   snapshots/snapN.json — the live route reads, plus `expected` values from a Python reimplementation
 *                          of the :219 prune (same author as the reading of that line; Langston
 *                          re-derived it independently at Step 4). snap3 also carries `summary`,
 *                          the live /api/telemetry/summary read.
 *
 * B-SYMBOL-CLASS-IDENTITY follow-up 2 (#1024): the store is keyed by INSTRUMENT (assetClass|ticker),
 * so the fixtures were REBUILT by the builder (no hand edits; header.rebuilt_for) — `expected.perSymbol`
 * is instrument-keyed, every snapshot pair carries its `assetClass` (from the event list: one class per
 * ticker), and successRate is gone with the field, taking M3 (its only proof) with it. The raw captures
 * and the restart-719 stamp are unchanged.
 *
 * Mutations (pre-audit B2): `compare()` returns NO mismatch on the base replay, and EXACTLY the
 * pre-registered set for each of M1, M2 and M4 (`expect_bad` in the fixture). Families each proves:
 *   M1 set, sampleCount:<key>, pairCount.<class> (a relabelled class is a different instrument) ·
 *   M2 set, totalSamples, pairCount, pairCount.crypto_spot · M4 order, score:<key>.
 * NOT proved by any mutation: regime:, source:, regimeScore:, lastUpdated-band:.
 * lastUpdated-replay: is vacuous by construction (the replay pins the clock to each durable time).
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
type SnapPair = { rank: number; symbol: string; assetClass: string; score: number; regime: string; regimeScore?: number; source: string; lastUpdated: string };
type Snap = {
  stamp: { captured_at: string; ref: string; code_read_ref: string; restart: number };
  summary?: { timestamp: string; totalSamples: number; pairCount: number };
  pairs: SnapPair[];
  globalRegimeByClass: Record<string, { pairCount: number }>;
  expected: {
    totalSamples: number;
    pairCount: number;
    /** Keyed by INSTRUMENT, `${assetClass}|${ticker}` — the store's own key. */
    perSymbol: Record<string, { sampleCount: number; latestKind: 'open' | 'close' }>;
  };
};

const FIX = join(__dirname, '../fixtures/kd121');
const load = <T>(rel: string): T => JSON.parse(readFileSync(join(FIX, rel), 'utf8')) as T;
const fixture = load<{ header: Record<string, unknown>; events: Ev[]; mutations: any }>('events.json');
const SNAPS: Array<[string, Snap]> = ['snap1', 'snap2', 'snap3'].map(n => [n, load<Snap>(`snapshots/${n}.json`)]);
const ms = (iso: string) => Date.parse(iso);
const CLASSES = ['crypto_spot', 'xstock_spot'] as const;
/** The store's key: one instrument = one class + one ticker. */
const ikey = (assetClass: unknown, symbol: string) => `${assetClass}|${symbol}`;

/** Feed events in order through the real writer, clock pinned to each event's durable time. */
function replay(events: Ev[], until: number): { svc: TelemetryAggregatorService; written: number } {
  const svc = new TelemetryAggregatorService('crypto_spot');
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

  // Set and order compare INSTRUMENTS (class + ticker), the store's identity — not bare tickers.
  const a = ranked.map(p => ikey(p.assetClass, p.symbol));
  const b = live.map(p => ikey(p.assetClass, p.symbol));
  if (a.length !== b.length || new Set(a).size !== new Set([...a, ...b]).size) bad.push('set');
  else if (a.some((s, i) => s !== b[i])) bad.push('order');

  const byKey = new Map(ranked.map(p => [ikey(p.assetClass, p.symbol), p] as const));
  const latestEv = new Map<string, Ev>();
  for (const e of events) if (e.t <= ms(snap.stamp.captured_at)) latestEv.set(ikey(e.data.assetClass, e.symbol), e);

  for (const p of live) {
    const k = ikey(p.assetClass, p.symbol);
    const r = byKey.get(k) as (typeof ranked)[number] & { regimeScore?: number } | undefined;
    if (!r) continue; // already counted under 'set'
    if (r.score !== p.score) bad.push(`score:${k}`);
    if (r.regime !== p.regime) bad.push(`regime:${k}`);
    if (r.source !== p.source) bad.push(`source:${k}`);
    const ev = latestEv.get(k);
    // A close carries no regimeScore (absent from the ledger) — asserted for open-latest pairs only.
    if (ev?.kind === 'open' && r.regimeScore !== p.regimeScore) bad.push(`regimeScore:${k}`);
    // Vacuous by construction (the replay pins the clock to the durable time); kept as a harness self-check.
    // The live stamp trails the durable time by the write path's latency — the band below is a
    // gross-mis-mapping check only (open lag 94-102 ms n=4; close lag 247-1,435 ms n=137 at snap3).
    if (ev && ms(r.lastUpdated) !== ev.t) bad.push(`lastUpdated-replay:${k}`);
    const lag = ev ? ms(p.lastUpdated) - ev.t : NaN;
    const band = ev?.kind === 'open' ? 500 : 2000;
    if (!(lag >= 0 && lag <= band)) bad.push(`lastUpdated-band:${k}`);
  }

  for (const cls of CLASSES) {
    const got = svc.getDominantRegimeForClass(cls)?.pairCount ?? 0;
    if (got !== snap.globalRegimeByClass[cls]?.pairCount) bad.push(`pairCount.${cls}`);
  }

  // Private-map reads for the fields no route exposes; reference = the Python replay in the fixture
  // (`expected`). The live process's own counts are anchored separately by the summary test.
  const map: Map<string, Array<{ sampleCount: number }>> = (svc as any).pairTelemetry;
  let total = 0;
  for (const entries of map.values()) total += entries.length;
  if (total !== snap.expected.totalSamples) bad.push('totalSamples');
  if (svc.getPairCount() !== snap.expected.pairCount) bad.push('pairCount');
  for (const [key, exp] of Object.entries(snap.expected.perSymbol)) {
    const latest = map.get(key)?.at(-1);
    if (!latest || latest.sampleCount !== exp.sampleCount) bad.push(`sampleCount:${key}`);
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
    expect(fixture.header.ref).toBe('dffd30c0e');
    expect(fixture.header.code_read_ref).toBe('26ebb3596');
    expect(fixture.header.restart).toBe(719);
    expect(fixture.events.every(e => (e.data as any).caller === 'vts')).toBe(true);
    // Rebuilt by the builder for the instrument-keyed store (C-4) — never hand-edited.
    expect(String(fixture.header.rebuilt_for)).toContain('B-SYMBOL-CLASS-IDENTITY follow-up 2');
    expect(fixture.events.every(e => CLASSES.includes((e.data as any).assetClass))).toBe(true);
    for (const [, s] of SNAPS) {
      // Every expected key is an instrument key, and every pair names its class.
      expect(Object.keys(s.expected.perSymbol).every(k => /^(crypto_spot|xstock_spot)\|/.test(k))).toBe(true);
      expect(s.pairs.every(p => (CLASSES as readonly string[]).includes(p.assetClass))).toBe(true);
      expect(s.stamp.ref).toBe('dffd30c0e');
      expect(s.stamp.code_read_ref).toBe('26ebb3596');
      expect(s.stamp.restart).toBe(719);
    }
  });

  for (const [name, snap] of SNAPS) {
    it(`${name}: the replay matches the live route exactly on every asserted field`, () => {
      const T = ms(snap.stamp.captured_at);
      const { svc } = replay(fixture.events, T);
      expect(compare(svc, snap, fixture.events)).toEqual([]);
    });

    it(`${name}: getTopPairs is the scan class's ranked set minus the 0.5 and near-zero bands`, () => {
      const T = ms(snap.stamp.captured_at);
      const { svc } = replay(fixture.events, T);
      const ranked = svc.getRankedPairs(1000);
      // Follow-up 2: getTopPairs reads ONLY the instance's scan class. The capture holds both
      // classes, so the filter below is doing work — guard that it is, or the assertion is vacuous.
      expect(ranked.some(p => p.assetClass !== svc.getScanClass())).toBe(true);
      const expected = ranked
        .filter(p => p.assetClass === svc.getScanClass())
        .map(p => [p.symbol, svc.getCompositeScore(p.assetClass, p.symbol)] as const)
        .filter(([, s]) => Math.abs(s - 0.5) >= 0.001 && s > 0.001)
        .map(([sym]) => sym);
      expect(expected.length).toBeGreaterThan(0);
      expect(svc.getTopPairs(1000)).toEqual(expected);
    });
  }

  describe('mutations — each must break exactly its designated field', () => {
    const snap3 = SNAPS[2][1];
    const T3 = ms(snap3.stamp.captured_at);
    const M = fixture.mutations;

    it('M1 asset class: one crypto pair relabelled xStock moves the per-class counts', () => {
      let hits = 0;
      const ev = fixture.events.map(e => {
        if (e.symbol !== M.M1.symbol) return e;
        hits++;
        return { ...e, data: { ...e.data, assetClass: M.M1.to } };
      });
      expect(hits).toBeGreaterThan(0);
      expect(hits).toBe(M.M1.events_relabelled);
      const { svc } = replay(ev, T3);
      expect(compare(svc, snap3, fixture.events).sort()).toEqual([...M.M1.expect_bad].sort());
      for (const cls of CLASSES) {
        expect(svc.getDominantRegimeForClass(cls)?.pairCount).toBe(M.M1.expect_at_snap3[cls]);
      }
    });

    it('M2 window boundary: a pre-boot close the live map lost adds a pair and a sample', () => {
      const ev = [M.M2.event as Ev, ...fixture.events];
      const { svc } = replay(ev, T3);
      expect(compare(svc, snap3, fixture.events).sort()).toEqual([...M.M2.expect_bad].sort());
      expect(svc.getRankedPairs(1000).map(p => p.symbol)).toContain(M.M2.event.symbol);
    });

    // M3 (the open/close success formula) is RETIRED with successRate (B-SYMBOL-CLASS-IDENTITY
    // follow-up 2): the field it proved no longer exists, so there is nothing left for it to break.
    it('M3 is retired with successRate — the fixture no longer registers it', () => {
      expect(M.M3).toBeUndefined();
    });

    it("M4 ranking: one mid-ranked pair's hybridScore +0.01 (composite +0.003) moves its score and the order", () => {
      expect(M.M4.gap_to_rank_above).toBeGreaterThan(0);
      expect(M.M4.gap_to_rank_above).toBeLessThan(0.003);
      let hits = 0;
      const ev = fixture.events.map(e => {
        if (e.id !== M.M4.id) return e;
        hits++;
        return { ...e, data: { ...e.data, hybridScore: (e.data.hybridScore as number) + M.M4.delta } };
      });
      expect(hits).toBe(1);
      const { svc } = replay(ev, T3);
      expect(compare(svc, snap3, fixture.events).sort()).toEqual([...M.M4.expect_bad].sort());
    });
  });

  it("summary anchor: the replay at the summary read equals the live process's own unwindowed counts", () => {
    const snap3 = SNAPS[2][1];
    const s = snap3.summary!;
    expect(s).toBeDefined();
    const { svc } = replay(fixture.events, ms(s.timestamp));
    let total = 0;
    for (const entries of ((svc as any).pairTelemetry as Map<string, unknown[]>).values()) total += entries.length;
    expect(total).toBe(s.totalSamples);
    expect(svc.getPairCount()).toBe(s.pairCount);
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
