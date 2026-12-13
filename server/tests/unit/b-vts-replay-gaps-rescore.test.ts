/**
 * B-VTS-REPLAY-GAPS P-3.1 / P-3.3 — the one-off re-score of old-replay VTS labels.
 *
 * Fences: dry run writes nothing; --apply writes in chunks and refuses a short chunk; a held decision puts
 * the row back to pending; the warm-archive refusal fires on an unavailable row whose trade closed in a month
 * whose hot partition is dropped, and blocks every write; a missing wait setting refuses; a refused lock runs
 * nothing and exits non-zero.
 */

import { describe, it, expect, vi } from 'vitest';

vi.mock('../../db.js', () => ({ db: {} }));
vi.mock('../../services/module-constants-service.js', () => ({
  getConstant: vi.fn(),
  GLOBAL_KEY: { exchange: '*', assetClass: '*', strategy: '*', regime: '*' },
}));

import {
  runRescorePasses,
  runReplayRescore,
  rescoreExitCode,
  isOffHotRisk,
  planWrite,
  parseRescoreArgs,
  formatRescoreReport,
  chunk,
  RESCORE_WRITE_CHUNK,
  type RescoreDeps,
  type RescoreRow,
  type RescoreWrite,
  type OffHotInterval,
} from '../../scripts/replay-rescore.js';
import {
  buildTradeIdentityIndex,
  decideReplayOutcome,
  tradeIdMs,
  type FileResult,
  type FileResultIndex,
  type HotArchiveResult,
  type IdentityTrade,
  type ReplayContext,
} from '../../services/factor-replay-core.js';
import { withReplayLock, type ReplayLockClient } from '../../services/replay-lock.js';

const NOW = Date.UTC(2026, 11, 13, 12, 0, 0);
const DAY = 86_400_000;

function trade(id: string, over: Partial<IdentityTrade> = {}): IdentityTrade {
  return {
    id, symbol: 'BTC/USD', strategy: 'breakout', assetClass: 'crypto_spot', closed: true,
    openedAtMs: NOW - 2 * DAY, closedAtMs: NOW - DAY, idMs: tradeIdMs(id), ...over,
  };
}

function fileResult(over: Partial<FileResult>): FileResult {
  return {
    kind: 'net_profit', netProfit: 0.01, conflict: false, fileRecordId: null, fileSignalId: null, exitReason: 'TP_target_hit',
    tradeMode: null, ladderRungsHit: null, regime: null, strategy: null, phase: null, phaseAgeSeconds: null,
    regimeConfidenceModulated: null, macroModifierValue: null, ...over,
  };
}

function rrow(id: number, tradeId: string | null, oldLabel: RescoreRow['old_label'] = 'admitted_breakeven', evalMs = NOW - 3 * DAY): RescoreRow {
  return {
    id, asset_class: 'crypto_spot', pair_symbol: 'BTC/USD', strategy: 'breakout',
    evaluated_at: new Date(evalMs).toISOString(), vts_trade_id: tradeId, old_label: oldLabel,
    cursor_at: new Date(evalMs).toISOString(),
  };
}

const T_WON = 'vts_BTC/USD_breakout_1765540000000';
const T_OPEN = 'vts_BTC/USD_breakout_1765540001000';
const T_GONE = 'vts_BTC/USD_breakout_1765540002000';

interface Fixture {
  rows: RescoreRow[];
  trades: IdentityTrade[];
  files?: FileResultIndex;
  hot?: Map<string, HotArchiveResult>;
  intervals?: OffHotInterval[];
  waitDays?: number | undefined;
  shortWrite?: boolean;
  breakevenKept?: Record<string, Record<string, number>>;
}

function deps(fx: Fixture): RescoreDeps & { written: RescoreWrite[][]; selects: number } {
  const state = { written: [] as RescoreWrite[][], selects: 0 };
  const sorted = [...fx.rows].sort((a, b) => a.evaluated_at.localeCompare(b.evaluated_at) || a.id - b.id);
  return Object.assign(state, {
    async selectBatch(cursor: { at: string; id: number } | null, limit: number) {
      state.selects += 1;
      const after = cursor
        ? sorted.filter((r) => r.cursor_at > cursor.at || (r.cursor_at === cursor.at && r.id > cursor.id))
        : sorted;
      return after.slice(0, limit);
    },
    async loadContext(_rows: unknown, nowMs: number, openTradeWaitDays: number) {
      const ctx: ReplayContext = {
        identity: buildTradeIdentityIndex(fx.trades), files: fx.files ?? new Map(), hot: fx.hot ?? new Map(), nowMs, openTradeWaitDays,
      };
      return { ...ctx, filesRead: 3, filesUnreadable: [] };
    },
    async loadOffHotIntervals() { return fx.intervals ?? []; },
    async readOpenTradeWaitDays() { return 'waitDays' in fx ? fx.waitDays : 10; },
    async countBreakevenKept() { return fx.breakevenKept ?? {}; },
    async writeChunk(part: RescoreWrite[]) {
      state.written.push(part);
      return fx.shortWrite ? part.length - 1 : part.length;
    },
  });
}

const OCT: OffHotInterval = { label: '2026-10', minMs: Date.UTC(2026, 9, 1), maxMs: Date.UTC(2026, 9, 31, 23, 59) };

describe('parseRescoreArgs', () => {
  it('defaults to dry run; --apply writes; unknown or conflicting flags refuse', () => {
    expect(parseRescoreArgs([])).toEqual({ apply: false });
    expect(parseRescoreArgs(['--dry-run'])).toEqual({ apply: false });
    expect(parseRescoreArgs(['--apply'])).toEqual({ apply: true });
    expect(() => parseRescoreArgs(['--aply'])).toThrow(/unknown/);
    expect(() => parseRescoreArgs(['--apply', '--dry-run'])).toThrow(/exclusive/);
  });
});

describe('dry run', () => {
  it('decides and counts every selected row, before and after, and writes nothing', async () => {
    const d = deps({
      rows: [rrow(1, T_WON), rrow(2, T_OPEN, 'unreplayable_real_rejected'), rrow(3, null, 'unreplayable_real_rejected')],
      trades: [trade(T_WON), trade(T_OPEN, { closed: false, closedAtMs: null })],
      files: new Map([[T_WON, fileResult({ netProfit: 0.02 })]]),
      breakevenKept: { file: { crypto_spot: 4, xstock_spot: 9 }, archive_hot: { xstock_spot: 2 } },
    });
    const r = await runRescorePasses({ apply: false, nowMs: NOW }, d);
    expect(d.written).toEqual([]);
    expect(r.selected).toBe(3);
    expect(r.before).toEqual({ admitted_breakeven: { crypto_spot: 1 }, unreplayable_real_rejected: { crypto_spot: 2 } });
    expect(r.after.byLabel.admitted_won).toBe(1);
    expect(r.after.byLabel.unreplayable_no_trade).toBe(1);
    expect(r.after.pending.trade_open).toBe(1);
    expect(r.plannedWrites).toBe(2);
    expect(r.plannedResets).toBe(1);
    expect(r.written).toBe(0);
    const report = formatRescoreReport(r).join('\n');
    expect(report).toMatch(/DRY RUN/);
    // Langston Step 4: the breakeven rows this re-score leaves alone are printed beside BEFORE.
    expect(report).toContain("NOT SELECTED — admitted_breakeven with source<>'db' (left as written): total=15");
    expect(report).toContain('  source=file: crypto_spot=4 xstock_spot=9');
    expect(report.indexOf('NOT SELECTED')).toBeLessThan(report.indexOf('AFTER'));
    for (const label of ['admitted_won', 'admitted_lost', 'admitted_breakeven', 'unreplayable_no_trade', 'unreplayable_never_filled', 'unreplayable_closed_unpriced', 'unreplayable_result_unavailable']) {
      expect(report).toContain(`  ${label}: total=`);
    }
  });
});

describe('apply', () => {
  it('writes each decision once, guarded on the old label, and puts held rows back to pending', async () => {
    const d = deps({
      rows: [rrow(1, T_WON), rrow(2, T_OPEN, 'unreplayable_real_rejected')],
      trades: [trade(T_WON), trade(T_OPEN, { closed: false, closedAtMs: null })],
      files: new Map([[T_WON, fileResult({ netProfit: -0.03 })]]),
    });
    const r = await runRescorePasses({ apply: true, nowMs: NOW }, d);
    const all = d.written.flat();
    expect(r.written).toBe(2);
    expect(all.map((w) => w.id)).toEqual([1, 2]);
    expect(all[0]).toMatchObject({ oldLabel: 'admitted_breakeven', outcome: { outcome: 'admitted_lost', rescored_from: 'admitted_breakeven', matched_trade_id: T_WON } });
    expect(all[1]).toEqual({ id: 2, oldLabel: 'unreplayable_real_rejected', outcome: null });
  });

  it('writes in chunks of 1,000', async () => {
    const rows = Array.from({ length: 2500 }, (_, i) => rrow(i + 1, null, 'unreplayable_real_rejected'));
    const d = deps({ rows, trades: [] });
    const r = await runRescorePasses({ apply: true, nowMs: NOW }, d);
    expect(d.written.map((c) => c.length)).toEqual([RESCORE_WRITE_CHUNK, RESCORE_WRITE_CHUNK, 500]);
    expect(r.written).toBe(2500);
  });

  // F3 (Langston Step 4): rows that share a millisecond but differ in microseconds sit on the batch boundary.
  // The cursor must carry the database's microsecond text verbatim, so no boundary row is decided twice.
  it('keyset cursor keeps microseconds: the boundary row is not re-read', async () => {
    const rows = Array.from({ length: 5003 }, (_, i) => ({
      ...rrow(i + 1, null, 'unreplayable_real_rejected', NOW - 3 * DAY),
      cursor_at: `2026-12-10 00:00:00.000${String(100 + i).padStart(4, '0')}+00`,
    }));
    const d = deps({ rows, trades: [] });
    const seen: Array<{ at: string; id: number } | null> = [];
    const inner = d.selectBatch.bind(d);
    d.selectBatch = async (cursor, limit) => { seen.push(cursor); return inner(cursor, limit); };
    const r = await runRescorePasses({ apply: false, nowMs: NOW }, d);
    expect(r.selected).toBe(5003);
    expect(seen[1]).toEqual({ at: rows[4999].cursor_at, id: 5000 });
  });

  it('stops when a chunk updates fewer rows than planned', async () => {
    const d = deps({ rows: [rrow(1, null), rrow(2, null)], trades: [], shortWrite: true });
    await expect(runRescorePasses({ apply: true, nowMs: NOW }, d)).rejects.toThrow(/updated 1 of 2/);
  });

  it('refuses when the open-trade wait setting is missing (never guessed)', async () => {
    const d = deps({ rows: [rrow(1, null)], trades: [], waitDays: undefined });
    await expect(runRescorePasses({ apply: true, nowMs: NOW }, d)).rejects.toThrow(/MISSING/);
    expect(d.written).toEqual([]);
  });
});

describe('warm-archive refusal (P-3.3)', () => {
  const closedInOct = trade(T_GONE, { openedAtMs: Date.UTC(2026, 9, 10), closedAtMs: Date.UTC(2026, 9, 12) });

  it('counts an unavailable row whose trade closed in a dropped month, and --apply writes nothing', async () => {
    const d = deps({ rows: [rrow(1, T_GONE), rrow(2, null)], trades: [closedInOct], intervals: [OCT] });
    const r = await runRescorePasses({ apply: true, nowMs: NOW }, d);
    expect(r.offHotRisk).toBe(1);
    expect(r.offHotSamples[0]).toMatchObject({ rowId: 1, tradeId: T_GONE });
    expect(r.refusedOffHot).toBe(true);
    expect(d.written).toEqual([]);
    expect(rescoreExitCode(r)).toBe(2);
    expect(formatRescoreReport(r).join('\n')).toMatch(/REFUSED/);
  });

  it('does not count the same trade when no month is dropped (control), so --apply proceeds', async () => {
    const d = deps({ rows: [rrow(1, T_GONE)], trades: [closedInOct], intervals: [] });
    const r = await runRescorePasses({ apply: true, nowMs: NOW }, d);
    expect(r.offHotRisk).toBe(0);
    expect(r.written).toBe(1);
    expect(d.written[0][0].outcome).toMatchObject({ outcome: 'unreplayable_result_unavailable' });
  });

  it('only an unavailable decision can be at risk: a file result, a never-filled file, or a hot row is not', () => {
    const ctxFor = (files: FileResultIndex, hot: Map<string, HotArchiveResult>): ReplayContext => ({
      identity: buildTradeIdentityIndex([closedInOct]), files, hot, nowMs: NOW, openTradeWaitDays: 10,
    });
    const row = rrow(1, T_GONE);
    const scored = ctxFor(new Map([[T_GONE, fileResult({})]]), new Map());
    expect(isOffHotRisk(decideReplayOutcome(row, scored), scored, [OCT])).toBe(false);
    const never = ctxFor(new Map([[T_GONE, fileResult({ kind: 'never_filled', netProfit: null })]]), new Map());
    expect(isOffHotRisk(decideReplayOutcome(row, never), never, [OCT])).toBe(false);
    const twoHot = ctxFor(new Map(), new Map([[T_GONE, { rows: 2, pnlPct: 1, exitReason: 'SL_hit' }]]));
    expect(decideReplayOutcome(row, twoHot)).toMatchObject({ kind: 'write', outcome: { outcome: 'unreplayable_result_unavailable' } });
    expect(isOffHotRisk(decideReplayOutcome(row, twoHot), twoHot, [OCT])).toBe(false);
  });

  it('treats a closed trade with no close time as at risk (cannot rule the warm archive out)', () => {
    const t = trade(T_GONE, { closedAtMs: null });
    const ctx: ReplayContext = { identity: buildTradeIdentityIndex([t]), files: new Map(), hot: new Map(), nowMs: NOW, openTradeWaitDays: 10 };
    const dec = decideReplayOutcome(rrow(1, T_GONE), ctx);
    expect(dec).toMatchObject({ kind: 'write', outcome: { outcome: 'unreplayable_result_unavailable' } });
    expect(isOffHotRisk(dec, ctx, [])).toBe(true);
  });
});

describe('lock', () => {
  function lockClient(acquired: boolean): () => Promise<ReplayLockClient> {
    return async () => ({
      query: async (text: string) =>
        (text.includes('pg_try_advisory_lock') ? { rows: [{ acquired }] } : { rows: [{ released: true }] }) as any,
      release: () => undefined,
    });
  }

  it('a refused lock runs nothing and exits non-zero', async () => {
    const d = deps({ rows: [rrow(1, null)], trades: [] });
    const r = await runReplayRescore({ apply: true, nowMs: NOW }, d, lockClient(false));
    expect(r.lockRefused).toBe(true);
    expect(d.selects).toBe(0);
    expect(d.written).toEqual([]);
    expect(rescoreExitCode(r)).toBe(1);
  });

  it('a held lock runs the passes and exits 0', async () => {
    const d = deps({ rows: [rrow(1, null)], trades: [] });
    const r = await runReplayRescore({ apply: true, nowMs: NOW }, d, lockClient(true));
    expect(r.lockRefused).toBe(false);
    expect(r.written).toBe(1);
    expect(rescoreExitCode(r)).toBe(0);
  });
});

describe('withReplayLock connection handling', () => {
  function recording(acquired: boolean, released: boolean) {
    const releases: Array<Error | undefined> = [];
    const factory = async (): Promise<ReplayLockClient> => ({
      query: async (text: string) =>
        (text.includes('pg_try_advisory_lock') ? { rows: [{ acquired }] } : { rows: [{ released }] }) as any,
      release: (err?: Error) => { releases.push(err); },
    });
    return { releases, factory };
  }

  it('returns the connection to the pool after a clean run', async () => {
    const c = recording(true, true);
    const r = await withReplayLock('t', async () => 7, c.factory);
    expect(r).toEqual({ acquired: true, value: 7 });
    expect(c.releases).toEqual([undefined]);
  });

  it('a refused lock runs nothing and returns the connection', async () => {
    const c = recording(false, true);
    let ran = false;
    const r = await withReplayLock('t', async () => { ran = true; }, c.factory);
    expect(r).toEqual({ acquired: false });
    expect(ran).toBe(false);
    expect(c.releases).toEqual([undefined]);
  });

  it('an unlock that does not return true destroys the connection and throws', async () => {
    const c = recording(true, false);
    await expect(withReplayLock('t', async () => 1, c.factory)).rejects.toThrow('advisory unlock returned false');
    expect(c.releases).toHaveLength(1);
    expect(c.releases[0]).toBeInstanceOf(Error);
  });
});

describe('helpers', () => {
  it('planWrite carries the old label; chunk splits evenly', () => {
    const w = planWrite(rrow(5, null, 'unreplayable_real_rejected'), { kind: 'pending', reason: 'ambiguous', detail: 'x', matchedTradeId: null });
    expect(w).toEqual({ id: 5, oldLabel: 'unreplayable_real_rejected', outcome: null });
    expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]]);
  });
});
