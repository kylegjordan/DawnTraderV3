/**
 * T-W20C-SCALAR-LEG (row 107) — the replay driver, on fakes. The real engine is wired only under `vitest.w20c.config.ts`
 * (`server/scripts/w20c/real-deps.ts`); this suite proves the driver's own logic: row parsing, bar assembly guards, the
 * P6 input comparison, the P7 settings era, OBJ-2 fed scalars and the perturbation control, and the funnel arithmetic.
 */
import { describe, it, expect } from 'vitest';
import {
  assembleBars, comparatorControl, comparatorPairs, compareScan, decisionsAgree, explainMismatch, feedScalars, funnel, gradedOutcomes, parseSampleRow, perturbationMoved, replayRow,
  roundToScale, settingsEra, type ArchivedScan, type MismatchCause, type ReplayDeps, type ReplayedScan, type RowOutcome, type SampleRow,
} from '../../scripts/w20c/replay';
import type { ReplayBar } from '../../scripts/w20c/hash-leg';
import { buildBarProvenance } from '../../services/data-archive/signal-eval-archiver';

const M15 = 15 * 60_000;
const T0 = Date.UTC(2026, 11, 1, 14, 0, 0);
function bars(n: number, startMs = T0): ReplayBar[] {
  return Array.from({ length: n }, (_v, i) => ({ open: 100 + i, high: 101 + i, low: 99 + i, close: 100.5 + i, volume: 10 + i, timestamp: startMs + i * M15 }));
}

function rec(over: Record<string, string | null> = {}): Record<string, string | null> {
  return {
    arm: 'no_fire', lane: 'xstock-trend', archive_id: '42', captured_at: '2026-12-01 22:05:00+00', symbol: 'AAPLx',
    strategy: 'sma_trend_ride', asset_class: 'xstock_spot', reject_stage: 'strategy_internal', reason: 'no_cross',
    regime_label: 'strong_bull_trend', source_pool: 'xstock-trend',
    forming_open: '130', forming_high: '131', forming_low: '129', forming_close: '130.5', forming_volume: '40',
    forming_bar_ts: String(T0 + 32 * M15), settled_bucket_ts: new Date(T0 + 31 * M15).toISOString(), settled_bar_count: '32',
    constants_hash: 'abc', ind_vwap: '1', ind_atr: '2', ind_sma: '3', ind_high24h: '4', ind_low24h: '5', ind_current_volume: '6',
    settled_window_hash: null, scan_captured_at: null,
    ...over,
  };
}

describe('parseSampleRow', () => {
  it('parses a full row; no scan in the window gives scan = null', () => {
    const r = parseSampleRow(rec());
    expect(r.arm).toBe('no_fire');
    expect(r.forming?.close).toBe(130.5);
    expect(r.settledBucketMs).toBe(T0 + 31 * M15);
    expect(r.scalars).toEqual({ vwap: 1, atr: 2, sma: 3, high24h: 4, low24h: 5, currentVolume: 6 });
    expect(r.scan).toBeNull();
  });
  it('parses the joined scan, JSON included', () => {
    const r = parseSampleRow(rec({
      scan_captured_at: '2026-12-01 22:04:30+00', scan_regime_label: 'strong_bull_trend', scan_regime_confidence: '0.812345',
      scan_dbs_score: '0.41', scan_dbs_category: 'BULLISH', scan_atr_pct: '1.2', scan_features: '{"vwap":1}', scan_modulators: '{"dbs_slope":0.1}',
    }));
    expect(r.scan?.features).toEqual({ vwap: 1 });
    expect(r.scan?.modulators.dbs_slope).toBe(0.1);
  });
  it('refuses an unknown arm, a non-numeric number and a forming bar with a close but no full OHLC', () => {
    expect(() => parseSampleRow(rec({ arm: 'maybe' }))).toThrow(/unknown arm/);
    expect(() => parseSampleRow(rec({ ind_atr: 'abc' }))).toThrow(/ind_atr/);
    expect(() => parseSampleRow(rec({ forming_high: null }))).toThrow(/full OHLC/);
  });
});

describe('assembleBars', () => {
  const stored = bars(40);
  it('keeps exactly the captured settled count, then the forming bar', () => {
    const r = parseSampleRow(rec());
    const a = assembleBars(r, stored);
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    expect(a.settled).toHaveLength(32);
    expect(a.settled[31].timestamp).toBe(T0 + 31 * M15);
    expect(a.bars[a.bars.length - 1]).toBe(r.forming);
    expect(a.hash).toBe('hash-absent');
  });
  it('drops each guard case for its own reason', () => {
    expect(assembleBars(parseSampleRow(rec({ settled_bucket_ts: null })), stored)).toMatchObject({ ok: false, drop: 'no_settled_ref' });
    expect(assembleBars(parseSampleRow(rec({ settled_bucket_ts: new Date(T0 + 32 * M15).toISOString() })), stored)).toMatchObject({ ok: false, drop: 'look_ahead' });
    expect(assembleBars(parseSampleRow(rec({ settled_bar_count: '35' })), stored)).toMatchObject({ ok: false, drop: 'history_unavailable' });
    const thin = parseSampleRow(rec({ settled_bar_count: '10', settled_bucket_ts: new Date(T0 + 9 * M15).toISOString(), forming_bar_ts: String(T0 + 10 * M15) }));
    expect(assembleBars(thin, stored)).toMatchObject({ ok: false, drop: 'thin' });
  });
  it('matches the stored hash when the replayed bars are the captured ones, and not otherwise', () => {
    const r0 = parseSampleRow(rec());
    const hash = buildBarProvenance([...stored.slice(0, 32), r0.forming!])!.settledWindowHash!;
    const ok = assembleBars(parseSampleRow(rec({ settled_window_hash: hash })), stored);
    expect(ok.ok && ok.hash).toBe('hash-match');
    const moved = stored.map((b, i) => (i === 5 ? { ...b, close: b.close + 1 } : b));
    const bad = assembleBars(parseSampleRow(rec({ settled_window_hash: hash })), moved);
    expect(bad.ok && bad.hash).toBe('hash-mismatch');
  });
  it('refuses stored bars that are not strictly ascending', () => {
    expect(() => assembleBars(parseSampleRow(rec()), [stored[1], stored[0], ...stored.slice(2)])).toThrow(/ascending/);
  });
});

const FEATURES = { vwap: 1, sma: 2, currentPrice: 3, volatility: 4, momentum: 5, adx: 6, high24h: 7, low24h: 8, volume24h: 9, ohlcLen: 33, phase: 'PRIME', phaseAgeSeconds: 10 };
function scanPair(): { archived: ArchivedScan; replayed: ReplayedScan } {
  return {
    archived: { capturedAtMs: T0, regimeLabel: 'strong_bull_trend', regimeConfidence: 0.812346, dbsScore: 0.412346, dbsCategory: 'BULLISH', atrPct: 1.23456789,
      features: { ...FEATURES }, modulators: { macro_modifier_value: 1, dbs_slope: 0.01 } },
    replayed: { regimeLabel: 'strong_bull_trend', regimeConfidence: 0.8123456, dbsScore: 0.4123456, dbsCategory: 'BULLISH', atrPct: 1.234567891,
      features: { ...FEATURES }, modulators: { macro_modifier_value: 1, dbs_slope: 0.01 } },
  };
}

describe('compareScan (P6)', () => {
  it('no archived scan is input-unknown', () => {
    expect(compareScan(null, scanPair().replayed).status).toBe('input-unknown');
  });
  it('agrees when numeric columns match at their stored scale', () => {
    const { archived, replayed } = scanPair();
    expect(compareScan(archived, replayed)).toEqual({ status: 'input-agree', diverged: [], reportedDiffs: [] });
  });
  it('a gating field differing is input-divergent and named', () => {
    const { archived, replayed } = scanPair();
    replayed.features.adx = 6.0000001;
    expect(compareScan(archived, replayed)).toMatchObject({ status: 'input-divergent', diverged: ['features.adx'] });
    const p2 = scanPair();
    p2.replayed.regimeLabel = 'ranging';
    expect(compareScan(p2.archived, p2.replayed).diverged).toEqual(['regime_label']);
  });
  it('a non-gating field differing is reported only and does not divergence the row', () => {
    const { archived, replayed } = scanPair();
    replayed.features.phase = 'LATE';
    replayed.modulators.macro_modifier_value = 0.9;
    replayed.regimeConfidence = 0.5;
    const c = compareScan(archived, replayed);
    expect(c.status).toBe('input-agree');
    expect(c.reportedDiffs.sort()).toEqual(['features.phase', 'modulators.macro_modifier_value', 'regime_confidence']);
  });
  it('a field missing on the archived side is a divergence, never an agreement', () => {
    const { archived, replayed } = scanPair();
    delete archived.features.momentum;
    expect(compareScan(archived, replayed).diverged).toEqual(['features.momentum']);
  });
  it('roundToScale rounds half away from zero', () => {
    expect(roundToScale(0.0000005, 6)).toBe(0.000001);
    expect(roundToScale(-0.0000005, 6)).toBe(-0.000001);
  });
});

describe('settingsEra (P7) and decisionsAgree', () => {
  it('names the three eras', () => {
    expect(settingsEra('a', 'a')).toBe('settings-same');
    expect(settingsEra('a', 'b')).toBe('settings-differ');
    expect(settingsEra(null, 'b')).toBe('settings-unknown');
    expect(settingsEra('a', null)).toBe('settings-unknown');
  });
  it('a no-fire agrees only on the same reason; an unknown archived reason never agrees', () => {
    expect(decisionsAgree({ arm: 'no_fire', reason: 'x' }, { arm: 'no_fire', reason: 'x' })).toBe(true);
    expect(decisionsAgree({ arm: 'no_fire', reason: 'x' }, { arm: 'no_fire', reason: 'y' })).toBe(false);
    expect(decisionsAgree({ arm: 'no_fire', reason: null }, { arm: 'no_fire', reason: 'unknown' })).toBe(false);
    expect(decisionsAgree({ arm: 'fired', reason: null }, { arm: 'no_fire', reason: 'x' })).toBe(false);
    expect(decisionsAgree({ arm: 'no_fire', reason: 'x' }, { arm: 'fired', reason: null })).toBe(false); // a live no-fire whose replay fired
    expect(decisionsAgree({ arm: 'fired', reason: null }, { arm: 'fired', reason: null })).toBe(true);
  });
});

describe('feedScalars (OBJ-2)', () => {
  const scalars = { vwap: 1, atr: 2, sma: 3, high24h: 4, low24h: 5, currentVolume: 6 };
  it('overwrites the six detect fields with the archived values, and volume from currentVolume', () => {
    const r = feedScalars({ vwap: 9, atr: 9, sma: 9, high24h: 9, low24h: 9, volume: 9, adx: 7 }, scalars);
    expect(r).toEqual({ ok: true, indicators: { vwap: 1, atr: 2, sma: 3, high24h: 4, low24h: 5, volume: 6, adx: 7 } });
  });
  it('a perturbation multiplies exactly one scalar', () => {
    const r = feedScalars({ adx: 7 }, scalars, { scalar: 'atr', factor: 1.5 });
    expect(r.ok && r.indicators).toMatchObject({ atr: 3, vwap: 1 });
  });
  it('refuses a row missing a scalar, and a no-op factor', () => {
    expect(feedScalars({}, { ...scalars, sma: null })).toEqual({ ok: false, missing: ['sma'] });
    expect(() => feedScalars({}, scalars, { scalar: 'atr', factor: 1 })).toThrow();
  });
});

function fakeDeps(over: Partial<ReplayDeps> & { scan?: ReplayedScan | null; fire?: boolean; reason?: string } = {}): ReplayDeps & { calls: any } {
  const calls: any = { resetAt: [], detectIndicators: null };
  const scan = over.scan === undefined ? scanPair().replayed : over.scan;
  let nullReason = 'unset';
  return {
    calls,
    resetRow: (at) => calls.resetAt.push(at),
    pairDbs: () => ({ score: 0.41, category: 'BULLISH', slope: 0.01 }),
    computeContext: () => ({ regime: 'strong_bull_trend', indicators: { vwap: 9, atr: 9, sma: 9, high24h: 9, low24h: 9, volume: 9 } }),
    takeScan: async () => scan,
    detectIndicators: (i, d) => ({ ...i, dbsScore: d.score }),
    patternTypeFor: () => null,
    patternInput: () => ({}),
    resetReason: () => { nullReason = 'unknown'; },
    readReason: () => nullReason,
    detect: (_s, ind) => { calls.detectIndicators = ind; if (over.fire) return { side: 'BUY' }; nullReason = over.reason ?? 'no_cross'; return null; },
    snapshotConstantsHash: () => 'abc',
    ...over,
  } as any;
}

function matchedRow(over: Record<string, string | null> = {}): { row: SampleRow; a: Extract<ReturnType<typeof assembleBars>, { ok: true }> } {
  const stored = bars(40);
  const base = parseSampleRow(rec(over));
  const hash = buildBarProvenance([...stored.slice(0, 32), base.forming!])!.settledWindowHash!;
  const { archived } = scanPair();
  const row = { ...parseSampleRow(rec({ settled_window_hash: hash, ...over })), scan: archived };
  const a = assembleBars(row, stored);
  if (!a.ok) throw new Error('fixture did not assemble');
  return { row, a };
}

describe('replayRow', () => {
  it('a matching no-fire agrees; the clock is set to the archived scan time', async () => {
    const { row, a } = matchedRow();
    const deps = fakeDeps();
    const o = await replayRow(row, a, deps, { kind: 'recomputed' });
    expect(o).toMatchObject({ hash: 'hash-match', era: 'settings-same', replay: { arm: 'no_fire', reason: 'no_cross' }, agree: true, notReplayed: null });
    expect(o.input.status).toBe('input-agree');
    expect(deps.calls.resetAt).toEqual([T0]);
  });
  it('a different decline reason disagrees; a fire against an archived no-fire disagrees', async () => {
    const { row, a } = matchedRow();
    expect((await replayRow(row, a, fakeDeps({ reason: 'rr_below_min' }), { kind: 'recomputed' })).agree).toBe(false);
    expect((await replayRow(row, a, fakeDeps({ fire: true }), { kind: 'recomputed' })).agree).toBe(false);
  });
  it('fed mode hands detect the archived scalars, not the recomputed ones', async () => {
    const { row, a } = matchedRow();
    const deps = fakeDeps();
    await replayRow(row, a, deps, { kind: 'fed' });
    expect(deps.calls.detectIndicators).toMatchObject({ vwap: 1, atr: 2, sma: 3, high24h: 4, low24h: 5, volume: 6, dbsScore: 0.41 });
    const recomputed = fakeDeps();
    await replayRow(row, a, recomputed, { kind: 'recomputed' });
    expect(recomputed.calls.detectIndicators.atr).toBe(9);
  });
  it('the detect volume is the archived 24h volume in both modes (passed to the context build)', async () => {
    const { row, a } = matchedRow();
    let seen = -1;
    await replayRow(row, a, fakeDeps({ computeContext: (_s, _b, _p, v) => { seen = v; return { regime: 'strong_bull_trend', indicators: {} }; } }), { kind: 'recomputed' });
    expect(seen).toBe(6);
  });
  it('names each row it cannot replay, and never counts it as agreeing', async () => {
    const { row, a } = matchedRow();
    expect(await replayRow(row, a, fakeDeps({ pairDbs: () => null }), { kind: 'recomputed' })).toMatchObject({ notReplayed: 'dbs_null', agree: null, input: { status: 'input-divergent' } });
    expect(await replayRow(row, a, fakeDeps({ patternTypeFor: () => undefined }), { kind: 'recomputed' })).toMatchObject({ notReplayed: 'strategy_not_in_regime', agree: null });
    expect(await replayRow(row, a, fakeDeps({ computeContext: () => { throw new Error('boom'); } }), { kind: 'recomputed' })).toMatchObject({ notReplayed: 'context_error', detail: 'boom' });
    expect(await replayRow(row, a, fakeDeps({ detect: () => { throw new Error('d'); } }), { kind: 'recomputed' })).toMatchObject({ notReplayed: 'detect_error' });
    const noVol = { ...row, scalars: { ...row.scalars, currentVolume: null } };
    expect(await replayRow(noVol, a, fakeDeps(), { kind: 'recomputed' })).toMatchObject({ notReplayed: 'volume_absent' });
    const missing = { ...row, scalars: { ...row.scalars, sma: null } };
    expect(await replayRow(missing, a, fakeDeps(), { kind: 'fed' })).toMatchObject({ notReplayed: 'scalars_absent' });
  });
  it('a replay that archived no scan is input-unknown', async () => {
    const { row, a } = matchedRow();
    expect((await replayRow(row, a, fakeDeps({ scan: null }), { kind: 'recomputed' })).input.status).toBe('input-unknown');
  });
});

function outcome(over: Partial<RowOutcome>): RowOutcome {
  return {
    archiveId: '1', lane: 'l', sourcePool: null, strategy: 's', mode: 'recomputed', perturbed: null, hash: 'hash-match',
    input: { status: 'input-agree', diverged: [], reportedDiffs: [] }, era: 'settings-same', live: { arm: 'fired', reason: null },
    replay: { arm: 'fired', reason: null }, notReplayed: null, detail: null, agree: true, ...over,
  };
}

describe('funnel (P8) and perturbationMoved (OBJ-2 control)', () => {
  it('removes rows in the stated order, each once, and the remainder is n', () => {
    const f = funnel(['thin', 'look_ahead'], [
      outcome({}),
      outcome({ agree: false }),
      outcome({ hash: 'hash-mismatch', input: { status: 'input-divergent', diverged: ['x'], reportedDiffs: [] } }),
      outcome({ input: { status: 'input-divergent', diverged: ['x'], reportedDiffs: [] }, era: 'settings-differ' }),
      outcome({ input: { status: 'input-unknown', diverged: [], reportedDiffs: [] } }),
      outcome({ notReplayed: 'detect_error', replay: null, agree: null }),
      outcome({ era: 'settings-unknown' }),
    ]);
    expect(f).toMatchObject({ drawn: 9, hashExcluded: { mismatch: 1, absent: 0, mismatchCause: null }, inputExcluded: { divergent: 1, unknown: 1 }, notReplayed: { detect_error: 1 }, settingsExcluded: { differ: 0, unknown: 1 }, n: 2, k: 1 });
    expect(f.assemblyDropped).toMatchObject({ thin: 1, look_ahead: 1 });
    expect(f.grade).not.toBeNull();
  });
  it('keeps hash-mismatch and hash-absent apart, and splits the mismatch arm by cause (gate 2, item 5)', () => {
    const rows = [
      outcome({ archiveId: 'm1', hash: 'hash-mismatch' }),
      outcome({ archiveId: 'm2', hash: 'hash-mismatch' }),
      outcome({ archiveId: 'a1', hash: 'hash-absent' }),
      outcome({ archiveId: 'ok' }),
    ];
    const causes = new Map<string, MismatchCause>([['m1', 'revised-after-decision'], ['m2', 'revision-unknown']]);
    const f = funnel([], rows, causes);
    expect(f.hashExcluded).toEqual({ mismatch: 2, absent: 1, mismatchCause: { 'revised-after-decision': 1, 'revision-unknown': 1, 'unexplained-by-revision': 0 } });
    expect(f.n).toBe(1);
    expect(() => funnel([], rows, new Map([['m1', 'revised-after-decision']]))).toThrow(/m2 has no mismatch cause/);
  });
  it('explainMismatch: a revision first seen after the decision explains it; a null cannot be excluded; else unexplained', () => {
    const bar = (timestamp: number) => ({ timestamp, open: 1, high: 1, low: 1, close: 1, volume: 1 });
    const settled = [bar(100), bar(200), bar(300)];
    const at = (m: Record<number, number | null>) => (ts: number) => m[ts];
    expect(explainMismatch(settled, at({ 100: 50, 200: 999, 300: null }), 500)).toBe('revised-after-decision');
    expect(explainMismatch(settled, at({ 100: 50, 200: 60, 300: null }), 500)).toBe('revision-unknown');
    expect(explainMismatch(settled, at({ 100: 50, 200: 60 }), 500)).toBe('revision-unknown'); // bucket absent from the read
    expect(explainMismatch(settled, at({ 100: 50, 200: 60, 300: 500 }), 500)).toBe('unexplained-by-revision'); // at the decision = could be seen
  });
  it('an empty cell has no grade', () => {
    expect(funnel([], []).grade).toBeNull();
  });
  it('counts rows whose decision a perturbation moved, over rows both runs replayed', () => {
    const base = [outcome({ archiveId: 'a' }), outcome({ archiveId: 'b' }), outcome({ archiveId: 'c', replay: null })];
    const pert = [outcome({ archiveId: 'a', replay: { arm: 'no_fire', reason: 'x' } }), outcome({ archiveId: 'b' }), outcome({ archiveId: 'c' })];
    expect(perturbationMoved(base, pert)).toEqual({ compared: 2, moved: 1 });
  });
  it('gradedOutcomes is exactly the rows funnel counts in n', () => {
    const rows = [
      outcome({ archiveId: 'g1' }), outcome({ archiveId: 'g2', agree: false }),
      outcome({ archiveId: 'x1', hash: 'hash-mismatch' }), outcome({ archiveId: 'x2', hash: 'hash-absent' }),
      outcome({ archiveId: 'x3', input: { status: 'input-divergent', diverged: ['x'], reportedDiffs: [] } }),
      outcome({ archiveId: 'x4', input: { status: 'input-unknown', diverged: [], reportedDiffs: [] } }),
      outcome({ archiveId: 'x5', notReplayed: 'detect_error', replay: null, agree: null }),
      outcome({ archiveId: 'x6', era: 'settings-differ' }), outcome({ archiveId: 'x7', era: 'settings-unknown' }),
    ];
    expect(gradedOutcomes(rows).map((o) => o.archiveId)).toEqual(['g1', 'g2']);
    expect(funnel([], rows).n).toBe(2);
  });
  // Langston (row 107 Step 9): k = 0 is only evidence if the comparator can return false on the same rows. MUTATIONS, RUN
  // (not predicted; Langston F-1): (1) `disagree = b.agree !== true` fails this test AND the movedButAgree test below;
  // (2) `disagree = !decisionsAgree(b.replay, p.replay)` PASSES this test unchanged (disagree 2, fired 1 / no_fire 1) and
  // is caught ONLY by the movedButAgree test. That test is the whole fence against mutation (2).
  it('comparatorControl compares the perturbed replay to LIVE on the base-graded rows, split by live arm', () => {
    const base = [
      outcome({ archiveId: 'f1' }),                                                                    // fire, graded
      outcome({ archiveId: 'f2' }),                                                                    // fire, graded
      outcome({ archiveId: 'n1', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'no_fire', reason: 'r' } }), // no_fire, graded
      outcome({ archiveId: 'n2', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'no_fire', reason: 'r' } }), // no_fire, graded
      outcome({ archiveId: 'u1', hash: 'hash-mismatch' }),                                             // not graded
    ];
    const pert = [
      outcome({ archiveId: 'f1', replay: { arm: 'no_fire', reason: 'z' } }),                           // moved, disagrees
      outcome({ archiveId: 'f2' }),                                                                    // unmoved, agrees
      outcome({ archiveId: 'n1', replay: { arm: 'no_fire', reason: 'other' } }),                       // reason moved, disagrees
      outcome({ archiveId: 'n2', replay: null, notReplayed: 'detect_error' }),                         // not replayed
      outcome({ archiveId: 'u1', replay: { arm: 'no_fire', reason: 'z' } }),                           // ignored: not graded in base
    ];
    expect(comparatorControl(base, pert)).toEqual({
      graded: 4, replayed: 3, moved: 2, disagree: 2, movedButAgree: 0,
      byArm: { fired: { n: 2, replayed: 2, moved: 1, disagree: 1 }, no_fire: { n: 2, replayed: 1, moved: 1, disagree: 1 } },
    });
  });
  it('comparatorControl counts movedButAgree: legitimate only where the base row itself disagreed with live', () => {
    // Where the base row AGREED, a moved decision must disagree, so movedButAgree > 0 there means the comparator is broken.
    // Here the base replay disagreed (a graded k row) and the perturbed replay lands ON live: moved, agrees — correctly.
    const base = [outcome({ archiveId: 'n1', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'no_fire', reason: 'q' }, agree: false })];
    const pert = [outcome({ archiveId: 'n1', replay: { arm: 'no_fire', reason: 'r' } })];
    expect(comparatorControl(base, pert)).toMatchObject({ moved: 1, disagree: 0, movedButAgree: 1 });
  });
  // Langston (row 107 Step 9 on 90a75ce8d): the base run against itself moves nothing, and its disagree count is the graded
  // rows that disagree with live (k), not 0; a comparator judging against the base replay would return disagree 0 here.
  it('comparatorControl with no perturbation: moved 0, disagree = the graded rows that disagree with live', () => {
    const base = [
      outcome({ archiveId: 'a' }),
      outcome({ archiveId: 'k1', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'no_fire', reason: 'q' }, agree: false }),
      outcome({ archiveId: 'k2', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'fired', reason: null }, agree: false }),
    ];
    expect(comparatorControl(base, base)).toMatchObject({ graded: 3, moved: 0, disagree: 2, movedButAgree: 0 });
  });
  it('comparatorPairs shows LIVE, the base replay and the perturbed replay side by side, first moved row per live arm', () => {
    const base = [
      outcome({ archiveId: 'f1' }), outcome({ archiveId: 'f2' }),
      outcome({ archiveId: 'n1', live: { arm: 'no_fire', reason: 'r' }, replay: { arm: 'no_fire', reason: 'q' }, agree: false }),
      outcome({ archiveId: 'u1', hash: 'hash-mismatch' }),
    ];
    const pert = [
      outcome({ archiveId: 'f1' }),                                                   // unmoved: not listed
      outcome({ archiveId: 'f2', replay: { arm: 'no_fire', reason: 'z' } }),
      outcome({ archiveId: 'n1', replay: { arm: 'no_fire', reason: 'r' } }),          // moved onto live: disagree false
      outcome({ archiveId: 'u1', replay: { arm: 'no_fire', reason: 'z' } }),          // not graded in base: not listed
    ];
    expect(comparatorPairs(base, pert)).toEqual({
      fired: [{ archiveId: 'f2', live: { arm: 'fired', reason: null }, baseReplay: { arm: 'fired', reason: null }, perturbedReplay: { arm: 'no_fire', reason: 'z' }, moved: true, disagree: true }],
      no_fire: [{ archiveId: 'n1', live: { arm: 'no_fire', reason: 'r' }, baseReplay: { arm: 'no_fire', reason: 'q' }, perturbedReplay: { arm: 'no_fire', reason: 'r' }, moved: true, disagree: false }],
    });
  });
  // Langston F-2: `graded` is published as the Map's size, so a repeated archive id would shrink it unnoticed.
  // MUTATION: delete the size check and this returns graded 1 instead of throwing.
  it('comparatorControl refuses repeated archive ids among the graded rows', () => {
    const base = [outcome({ archiveId: 'g1' }), outcome({ archiveId: 'g1' })];
    expect(() => comparatorControl(base, [])).toThrow(/1 repeated archive id\(s\) among the 2 graded rows/);
  });
});
