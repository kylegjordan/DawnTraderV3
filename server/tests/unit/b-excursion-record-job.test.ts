/**
 * B-EXCURSION-RECORD (row 104) Step 3 — the job (P3/P4/P5) and the P11 fill-time stamp.
 * Pure decisions, the SQL shapes the database contract depends on, and one whole run over a fake database.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import {
  AT_CLOSE_SLACK_MS, PAPER_AT_OPEN_MARKER_KEYS, SETTLE_DELAY_MS, completeSql, decideTrade, insertSql, isDbTimeout,
  paperAtr, paperRecordedFillMs, provenanceFor, runExcursionJob, vtsCandidatesSql, vtsNeverFilled, type JobIo,
  type TradeCandidate,
} from '../../services/excursion/excursion-job.js';
import { refusedResult } from '../../services/excursion/excursion-compute.js';

const dialect = new PgDialect();
const text = (q: SQL) => dialect.sqlToQuery(q).sql.trim();

const MIN = 60_000;
const HOUR = 60 * MIN;
const NOW = Date.parse('2026-12-23T12:17:00.000Z');

function candidate(over: Partial<TradeCandidate> = {}): TradeCandidate {
  return {
    lane: 'paper', tradeId: 't1', assetClass: 'crypto_spot', symbol: 'AAVE/USD', strategy: 's', regime: 'r',
    openedAtMs: NOW - 20 * HOUR, closedAtMs: NOW - 14 * HOUR, closeReason: 'target', side: 'buy',
    entryPrice: 100, exitPrice: 101, stopPrice: 98, entryMode: 'taker', recordedFillMs: null, makerLimit: 100,
    makerPlacedAtMs: NOW - 20 * HOUR, atrAtOpen: 1, atrSource: 'trade_row', restored: false, makerDeadlineMs: null,
    hasOutcomeRecord: true, ...over,
  };
}

describe('decideTrade — the refusals that need no bars, in a fixed order', () => {
  it.each([
    ['a restored paper record', { restored: true, exitPrice: null }, 'restored_record'],
    ['a paper never-filled close', { exitPrice: null, closeReason: 'never_filled' }, 'never_filled'],
    ['a paper close with no exit price', { exitPrice: null, closeReason: 'stop' }, 'no_exit_price'],
    ['a VTS trade with no exit record', { lane: 'vts' as const, hasOutcomeRecord: false }, 'outcome_record_absent'],
    ['a VTS maker dropped unfilled at its deadline (R1)', { lane: 'vts' as const, hasOutcomeRecord: false, entryMode: 'maker',
      makerDeadlineMs: NOW - 15 * HOUR, closedAtMs: NOW - 15 * HOUR + 3 * MIN }, 'never_filled'],
    ['a VTS maker dropped after a venue pause, 2 days past its deadline', { lane: 'vts' as const, hasOutcomeRecord: false,
      entryMode: 'maker', makerDeadlineMs: NOW - 63 * HOUR, closedAtMs: NOW - 15 * HOUR }, 'never_filled'],
    ['a VTS maker with no exit record that closed BEFORE its deadline', { lane: 'vts' as const, hasOutcomeRecord: false,
      entryMode: 'maker', makerDeadlineMs: NOW - 14 * HOUR, closedAtMs: NOW - 15 * HOUR }, 'outcome_record_absent'],
    ['a VTS maker with a recorded fill and no exit record', { lane: 'vts' as const, hasOutcomeRecord: false,
      entryMode: 'maker', recordedFillMs: NOW - 19 * HOUR, makerDeadlineMs: NOW - 19 * HOUR, closedAtMs: NOW - 15 * HOUR }, 'outcome_record_absent'],
    ['a VTS taker with no exit record', { lane: 'vts' as const, hasOutcomeRecord: false, entryMode: 'taker',
      makerDeadlineMs: NOW - 19 * HOUR }, 'outcome_record_absent'],
    ['a short', { side: 'sell' }, 'side_not_long'],
    ['a maker row with no limit', { entryMode: 'maker', makerLimit: null }, 'fill_time_unrecoverable'],
    ['a row with no entry mode', { entryMode: null }, 'fill_time_unrecoverable'],
  ])('%s refuses', (_name, over, reason) => {
    const d = decideTrade(candidate(over));
    expect(d.kind).toBe('refused');
    if (d.kind === 'refused') expect(d.reason).toBe(reason);
  });

  it('a taker fills at its open', () => {
    expect(decideTrade(candidate())).toEqual({ kind: 'compute', fillBasis: 'taker_open', fillAtMs: NOW - 20 * HOUR, needsBarFill: false });
  });
  it('a maker with a recorded fill uses it', () => {
    const d = decideTrade(candidate({ entryMode: 'maker', recordedFillMs: NOW - 19 * HOUR }));
    expect(d).toEqual({ kind: 'compute', fillBasis: 'recorded_fill', fillAtMs: NOW - 19 * HOUR, needsBarFill: false });
  });
  it('a maker without one is estimated from the bars, read from the row’s maker fields (ruling 4(b))', () => {
    const d = decideTrade(candidate({ entryMode: 'maker', recordedFillMs: null }));
    expect(d).toEqual({ kind: 'compute', fillBasis: 'bar_through_limit', fillAtMs: null, needsBarFill: true });
  });
  it('the VTS carries no side column and is treated as long (A15)', () => {
    expect(decideTrade(candidate({ lane: 'vts', side: null })).kind).toBe('compute');
  });
});

describe('paper metadata readers', () => {
  it('ATR comes only from atr_at_open (A5)', () => {
    expect(paperAtr({ atr_at_open: 2.5, atr: 9 })).toEqual({ atr: 2.5, source: 'trade_row' });
    expect(paperAtr({ atr: 9 })).toEqual({ atr: null, source: 'not_captured_pre_row103' });
    for (const k of PAPER_AT_OPEN_MARKER_KEYS.filter((k) => k !== 'atr_at_open')) {
      expect(paperAtr({ [k]: 'x' })).toEqual({ atr: null, source: 'absent' });
    }
    expect(paperAtr(null)).toEqual({ atr: null, source: 'not_captured_pre_row103' });
  });
  it('a recorded maker fill is paperMakerTerminal.outcome=fill with a finite evaluatedAtMs', () => {
    expect(paperRecordedFillMs({ paperMakerTerminal: { outcome: 'fill', evaluatedAtMs: 123 } })).toBe(123);
    expect(paperRecordedFillMs({ paperMakerTerminal: { outcome: 'expired', evaluatedAtMs: 123 } })).toBeNull();
    expect(paperRecordedFillMs({ paperMakerTerminal: { outcome: 'fill' } })).toBeNull();
    expect(paperRecordedFillMs({})).toBeNull();
  });
  it('provenance is at_close inside the settle delay plus slack, else backfill', () => {
    expect(provenanceFor(NOW - SETTLE_DELAY_MS - AT_CLOSE_SLACK_MS, NOW)).toBe('at_close');
    expect(provenanceFor(NOW - SETTLE_DELAY_MS - AT_CLOSE_SLACK_MS - 1, NOW)).toBe('backfill');
  });
});

describe('the database contract', () => {
  const migration = readFileSync(resolve('drizzle/migrations/2026-12-23-b-excursion-record.sql'), 'utf8');
  const table = migration.slice(migration.indexOf('CREATE TABLE trade_excursion_record ('));
  const columns = new Set([...table.matchAll(/^ {2}([a-z_0-9]+)\s+(text|timestamptz|double precision|integer|bigint|bigserial|boolean|jsonb|numeric)/gm)].map((m) => m[1]));
  // B-MEASUREMENT-BUILD-STAMP P-6: writer_boot_id is added to this table by the build-stamp migration, not its own.
  const stamp = readFileSync(resolve('drizzle/migrations/2026-12-28-b-measurement-build-stamp.sql'), 'utf8');
  for (const m of stamp.matchAll(/ALTER TABLE trade_excursion_record ADD COLUMN IF NOT EXISTS ([a-z_0-9]+) uuid/g)) columns.add(m[1]);

  it('every column the INSERT names exists in the migration, and the INSERT is idempotent on (lane, trade_id)', () => {
    const q = text(insertSql(candidate(), { fillAtMs: NOW - 20 * HOUR, fillBasis: 'taker_open' }, refusedResult('compute_error'),
      { nowMs: NOW, epoch: 3, provenance: 'at_close' }));
    const named = q.slice(q.indexOf('(') + 1, q.indexOf(') VALUES')).split(',').map((c) => c.trim());
    expect(named.length).toBeGreaterThan(90);
    expect(named.filter((c) => !columns.has(c))).toEqual([]);
    expect(q).toContain('ON CONFLICT (lane, trade_id) DO NOTHING');
    expect(q).toMatch(/RETURNING trade_id$/); // rows_written counts inserts, not attempts (R4)
  });
  it('the record carries no `mode` column — it duplicated `lane` and collides with the paper|live axis (R5)', () => {
    expect(columns.has('mode')).toBe(false);
    expect(columns.has('lane')).toBe(true);
  });
  it('every refusal the job can write is in the migration CHECK list', () => {
    for (const r of ['never_filled', 'outcome_record_absent', 'instrument_not_recorded']) expect(migration).toContain(`'${r}'`);
    expect(migration).not.toContain("'not_a_vts_trade'");
  });
  it('the VTS selection filters shadows and twins, and reads the deadline in UTC (Q3, R1)', () => {
    const q = text(vtsCandidatesSql('2026-11-23T00:00:00.000Z', '2026-12-23T00:17:00.000Z'));
    expect(q).toContain("coalesce(v.context->>'shadow', '') <> 'true'");
    expect(q).toContain("coalesce(v.context->>'mtTwin', '') <> 'true'");
    expect(q).toContain("(v.maker_deadline AT TIME ZONE 'UTC') AS maker_deadline");
  });
  it('the second pass updates only a pending row, and every column it sets exists', () => {
    const q = text(completeSql('paper', 't1', refusedResult('compute_error'), NOW));
    expect(q).toMatch(/WHERE lane = \$\d+ AND trade_id = \$\d+ AND status = 'pending_horizon'/);
    const set = [...q.matchAll(/([a-z_0-9]+) = /g)].map((m) => m[1]).filter((c) => !['lane', 'trade_id', 'status'].includes(c));
    expect(set.filter((c) => !columns.has(c))).toEqual([]);
    // within-life and spread fields are never touched by the second pass (P4)
    for (const c of ['mfe_price', 'mae_price', 'life_max_high', 'spread_p90_frac', 'stop_touch_disagreement', 'revision_digest']) {
      expect(set).not.toContain(c);
    }
  });
});

describe('P11 — the durable VTS fill time', () => {
  const src = readFileSync(resolve('server/services/vts-trade-persistence.ts'), 'utf8').replace(/\r\n/g, '\n');
  const body = (name: string) => {
    const start = src.indexOf(`export async function ${name}(`);
    return src.slice(start, src.indexOf('\n}\n', start) + 3);
  };
  it('markPendingMakerFilled stamps filled_at with its WHERE predicate unchanged', () => {
    const b = body('markPendingMakerFilled');
    expect(b).toContain('filled_at = NOW(),');
    expect(b).toMatch(/WHERE id = \$\{tradeId\}\s+AND state = 'pending'\s+AND closed = false/);
  });
  it('markOpenTradeClosed is untouched', () => {
    expect(body('markOpenTradeClosed').replace(/\r\n/g, '\n')).toBe(`export async function markOpenTradeClosed(tradeId: string): Promise<void> {
  await db.execute(sql\`
    UPDATE vts_open_trades
       SET closed = true,
           closed_at = NOW(),
           state = 'closed',
           updated_at = NOW()
     WHERE id = \${tradeId}
       AND closed = false
  \`);
}
`);
  });
});

describe('runExcursionJob over a fake database', () => {
  const HORIZON_ROWS = ['crypto_spot_ohlc_1m', 'xstock_spot_ohlc_1m', 'crypto_spot_ticker_snap', 'xstock_spot_ticker_snap', 'exit_decision_archive']
    .map((t) => ({ constant_name: `${t}.hot_retention_days`, value: 30 }));

  function fakeDb(opts: { horizon?: unknown[]; paper?: Record<string, unknown>[]; vts?: Record<string, unknown>[]; nowMs?: () => number;
    pending?: Record<string, unknown>[]; barsFor?: (symbol: string) => Record<string, unknown>[];
    recorded?: (symbol: string) => boolean; insertConflicts?: boolean; shadowCount?: number;
    throwOn?: { match: string; err: unknown } }) {
    const calls: string[] = [];
    const writes: string[] = [];
    const writeParams: unknown[][] = [];
    let barReads = 0;
    const opened = NOW - 20 * HOUR;
    const bars = Array.from({ length: 6 * 60 }, (_, i) => {
      const t = opened + (i + 1) * MIN;
      return { t, open: 100, high: 100.5, low: 99.5, close: 100 };
    });
    const io: JobIo = {
      execute: async (q) => {
        const s = text(q);
        calls.push(s);
        if (opts.throwOn && s.includes(opts.throwOn.match)) throw opts.throwOn.err;
        if (s.startsWith('INSERT INTO trade_excursion_record')) {
          writes.push(s);
          writeParams.push(dialect.sqlToQuery(q).params);
          return { rows: opts.insertConflicts ? [] : [{ trade_id: 'x' }] };
        }
        if (s.includes('UPDATE trade_excursion_record')) { writes.push(s); return { rows: [] }; }
        if (s.includes('FROM module_constants')) return { rows: (opts.horizon ?? HORIZON_ROWS) as Record<string, unknown>[] };
        if (s.includes('FROM closed_trades')) return { rows: opts.paper ?? [] };
        if (s.includes('count(*)::int AS n') && s.includes('FROM vts_open_trades')) return { rows: [{ n: opts.shadowCount ?? 0 }] };
        if (s.includes('FROM vts_open_trades')) return { rows: opts.vts ?? [] };
        if (s.includes("WHERE r.status = 'pending_horizon'")) return { rows: opts.pending ?? [] };
        if (s.includes('SELECT EXISTS') && s.includes('_ohlc_1m')) {
          const sym = dialect.sqlToQuery(q).params[0] as string;
          return { rows: [{ recorded: opts.recorded ? opts.recorded(sym) : true }] };
        }
        if (s.includes('_ohlc_1m')) {
          barReads += 1;
          const sym = dialect.sqlToQuery(q).params[0] as string;
          return { rows: opts.barsFor ? opts.barsFor(sym) : bars };
        }
        if (s.includes('_ticker_snap')) return { rows: [{ n: 50, p50: 0.001, p90: 0.002, bid_min: 99.4, bid_min_at: new Date(opened + 30 * MIN), crossed_at: null }] };
        throw new Error(`unexpected query: ${s.slice(0, 80)}`);
      },
      nowMs: opts.nowMs ?? (() => NOW),
      calibrationEpoch: () => 4,
      yieldToLoop: async () => {},
    };
    return { io, calls, writes, writeParams, barReads: () => barReads };
  }

  const paperRow = (id: string, over: Record<string, unknown> = {}) => ({
    trade_id: id, asset_class: 'crypto_spot', symbol: 'AAVE/USD', strategy: 's', regime: 'r',
    opened_at: new Date(NOW - 20 * HOUR), closed_at: new Date(NOW - 15 * HOUR), close_reason: 'target', side: 'buy',
    entry_price: '100', exit_price: '100.4', stop_loss: '98', chosen_entry_mode: 'taker',
    record_restored_from_position: false, metadata: { atr_at_open: 1 }, ...over,
  });

  it('refuses the whole run when a hot-horizon key is missing — no reads, no writes', async () => {
    const db = fakeDb({ horizon: HORIZON_ROWS.slice(1) });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.outcome).toBe('refused_horizon_unknown');
    expect(r.horizonMessage).toContain('crypto_spot_ohlc_1m');
    expect(db.writes).toEqual([]);
    expect(db.calls).toHaveLength(1);
  });

  const vtsNeverFilledRow = (id: string) => ({ trade_id: id, asset_class: 'crypto_spot', symbol: 'AAVE/USD', strategy: 's',
    regime: 'r', opened_at: new Date(NOW - 20 * HOUR), closed_at: new Date(NOW - 18 * HOUR - 57 * MIN), entry_price: '100',
    stop_loss: '98', chosen_entry_mode: 'maker', maker_limit_price: '100', maker_placed_at: new Date(NOW - 20 * HOUR),
    maker_deadline: new Date(NOW - 19 * HOUR), filled_at: null, atr_at_open: null, archive_exit_price: null,
    exit_reason: null, has_archive: false });

  it('writes one row per trade, reads each symbol’s bars once, and refuses a never-filled VTS maker without reading bars', async () => {
    const db = fakeDb({ paper: [paperRow('p1'), paperRow('p2')], vts: [vtsNeverFilledRow('v1')], shadowCount: 7 });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.outcome).toBe('succeeded');
    expect(db.writeParams.filter((p) => p.includes('never_filled'))).toHaveLength(1);
    expect(r.tradesRead).toBe(3);
    expect(r.rowsWritten).toBe(3);
    expect(r.rowsRefused).toBe(1);
    expect(db.writes.find((w) => w.includes('INSERT'))).toBeDefined();
    expect(r.vtsShadowTwinExcluded).toBe(7);
    expect(r.rowsPending + r.rowsCompleted).toBe(2);
    expect(db.barReads()).toBe(1);
    expect(r.symbolsRead).toBe(1);
    expect(db.writes.filter((w) => w.includes('INSERT'))).toHaveLength(3);
  });

  it('counts a conflicting insert as already present, never as written (R4)', async () => {
    const db = fakeDb({ paper: [paperRow('p1')], insertConflicts: true });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.rowsWritten).toBe(0);
    expect(r.rowsAlreadyPresent).toBe(1);
    expect(r.rowsPending + r.rowsCompleted + r.rowsRefused).toBe(0);
  });

  it('an instrument the bar recorder never records refuses instrument_not_recorded, not no_bars_in_window (R1)', async () => {
    const db = fakeDb({ paper: [paperRow('e1', { symbol: 'KAS/EUR' })], barsFor: () => [], recorded: (sym) => sym !== 'KAS/EUR' });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.rowsRefused).toBe(1);
    expect(db.writeParams).toHaveLength(1);
    expect(db.writeParams[0]).toContain('instrument_not_recorded');
    expect(db.writeParams[0]).not.toContain('no_bars_in_window');
    expect(db.calls.some((c) => c.includes('SELECT EXISTS'))).toBe(true);
  });

  it('an empty window on a recorded instrument does NOT take the not-recorded label', async () => {
    const db = fakeDb({ paper: [paperRow('u1')], barsFor: () => [], recorded: () => true });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(db.calls.some((c) => c.includes('SELECT EXISTS'))).toBe(true);
    expect(r.rowsWritten).toBe(1);
    expect(db.writeParams[0]).not.toContain('instrument_not_recorded');
  });

  it('a diagnostic-pool timeout ends the run as a flagged partial, never a thrown failure (D2)', async () => {
    const err = Object.assign(new Error('canceling statement due to statement timeout'), { code: '57014' });
    const db = fakeDb({ paper: [paperRow('p1')], throwOn: { match: 'FROM closed_trades', err } });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.outcome).toBe('partial_db_timeout');
    expect(r.dbTimeout).toBe(true);
    expect(r.dbTimeoutMessage).toContain('statement timeout');
  });

  it('any other database error still fails the run', async () => {
    const db = fakeDb({ paper: [paperRow('p1')], throwOn: { match: 'FROM closed_trades', err: new Error('relation does not exist') } });
    await expect(runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN })).rejects.toThrow('relation does not exist');
  });

  it('isDbTimeout recognises the three timeout shapes and nothing else', () => {
    expect(isDbTimeout({ code: '57014' })).toBe(true);
    expect(isDbTimeout(new Error('timeout exceeded when trying to connect'))).toBe(true);
    expect(isDbTimeout(new Error('Query read timeout'))).toBe(true);
    expect(isDbTimeout({ message: 'wrapped', cause: { code: '57014' } })).toBe(true);
    expect(isDbTimeout(new Error('syntax error at or near'))).toBe(false);
    expect(isDbTimeout(null)).toBe(false);
  });

  it('the deadline is also checked before the candidate selects and inside the refusal writes (R2)', async () => {
    // past the deadline after the horizon read: no candidate SELECT is issued
    let t = NOW;
    const db1 = fakeDb({ paper: [paperRow('p1')], nowMs: () => { const v = t; t += 10 * MIN; return v; } });
    const r1 = await runExcursionJob(db1.io, { deadlineMs: NOW + 5 * MIN });
    expect(r1.outcome).toBe('partial_deadline');
    expect(db1.calls.some((c) => c.includes('FROM closed_trades'))).toBe(false);
    // the refusal loop stops writing once the deadline passes
    let n = 0;
    const many = Array.from({ length: 5 }, (_, i) => vtsNeverFilledRow(`v${i}`));
    const db2 = fakeDb({ vts: many, nowMs: () => (n++ < 6 ? NOW : NOW + 10 * MIN) });
    const r2 = await runExcursionJob(db2.io, { deadlineMs: NOW + 5 * MIN });
    expect(r2.outcome).toBe('partial_deadline');
    expect(r2.rowsWritten).toBeLessThan(5);
  });

  it('vtsNeverFilled needs a maker, no recorded fill, and a close at or after the deadline', () => {
    const base = { lane: 'vts' as const, entryMode: 'maker', recordedFillMs: null, makerDeadlineMs: NOW, hasOutcomeRecord: false };
    expect(vtsNeverFilled(candidate({ ...base, closedAtMs: NOW }))).toBe(true);
    expect(vtsNeverFilled(candidate({ ...base, closedAtMs: NOW - 1 }))).toBe(false);
    expect(vtsNeverFilled(candidate({ ...base, closedAtMs: NOW, makerDeadlineMs: null }))).toBe(false);
    expect(vtsNeverFilled(candidate({ ...base, closedAtMs: NOW, lane: 'paper' }))).toBe(false);
  });

  it('stops starting symbol batches at the deadline and says so', async () => {
    const db = fakeDb({ paper: [paperRow('p1')] });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW });
    expect(r.outcome).toBe('partial_deadline');
    expect(r.deadlineHit).toBe(true);
    expect(db.barReads()).toBe(0);
    expect(r.rowsWritten).toBe(0);
  });

  it('selects only trades settled for the delay and opened inside the hot horizon', async () => {
    const db = fakeDb({});
    await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    const paperQ = db.calls.find((c) => c.includes('FROM closed_trades'))!;
    expect(paperQ).toMatch(/ct\.closed_at <= \$\d+::timestamptz/);
    expect(paperQ).toMatch(/ct\.opened_at >= \$\d+::timestamptz/);
    expect(paperQ).toContain("ct.mode = 'paper'");
    expect(paperQ).toContain('NOT EXISTS (SELECT 1 FROM trade_excursion_record r');
  });

  it('a pending row completes when its bars now show the stop touch, and is re-stamped for a day when they do not', async () => {
    const fill = NOW - 3 * 24 * HOUR; // inside the 168 h horizon, so only a stop touch can complete it
    const pendingRow = (id: string, symbol: string) => ({
      lane: 'paper', trade_id: id, asset_class: 'crypto_spot', symbol, fill_at: new Date(fill),
      closed_at: new Date(fill + 2 * HOUR), entry_price: '100', stop_price: '98', atr_at_open: '1', spread_refusal: null,
      snap_count: 40, spread_p90_frac: '0.002', life_max_high: '100.5', life_min_low: '99.5',
    });
    const path = (touchAt: number | null) => Array.from({ length: 2 * 24 * 60 }, (_, i) => {
      const t = fill + (i + 1) * MIN;
      return { t, open: 100, high: 100.5, low: touchAt !== null && t === touchAt ? 97.9 : 99.5, close: 100 };
    });
    const db = fakeDb({
      pending: [pendingRow('touched', 'AAA/USD'), pendingRow('quiet', 'BBB/USD')],
      barsFor: (sym) => (sym === 'AAA/USD' ? path(fill + 30 * HOUR) : path(null)),
    });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    const updates = db.writes.filter((w) => w.startsWith('UPDATE'));
    expect(updates).toHaveLength(2);
    expect(updates.filter((u) => u.includes("status = 'complete'"))).toHaveLength(1);
    expect(updates.filter((u) => !u.includes("status = 'complete'") && u.includes('passage_checked_at'))).toHaveLength(1);
    expect(r.rowsCompleted).toBe(1);
    expect(r.rowsRechecked).toBe(1);
    expect(r.rowsStuck).toBe(0);
    expect(r.lifeFiguresChanged).toBe(0);
  });

  it('a pending row whose bars are gone at the second pass is counted as stuck and left pending (R3)', async () => {
    const fill = NOW - 3 * 24 * HOUR;
    const db = fakeDb({
      pending: [{ lane: 'paper', trade_id: 's', asset_class: 'crypto_spot', symbol: 'AAA/USD', fill_at: new Date(fill),
        closed_at: new Date(fill + 2 * HOUR), entry_price: '100', stop_price: '98', atr_at_open: '1', spread_refusal: null,
        snap_count: 40, spread_p90_frac: '0.002', life_max_high: '100.5', life_min_low: '99.5' }],
      barsFor: () => [],
    });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.rowsStuck).toBe(1);
    expect(r.rowsRechecked).toBe(0);
    expect(r.rowsCompleted).toBe(0);
    const updates = db.writes.filter((w) => w.startsWith('UPDATE'));
    expect(updates).toHaveLength(1);
    expect(updates[0]).not.toContain("status = 'complete'");
  });

  it('a pending row whose life high moved since the first pass is counted and its first-pass figures kept', async () => {
    const fill = NOW - 8 * 24 * HOUR; // horizon settled: it completes on this pass
    const db = fakeDb({
      pending: [{ lane: 'paper', trade_id: 'p', asset_class: 'crypto_spot', symbol: 'AAA/USD', fill_at: new Date(fill),
        closed_at: new Date(fill + 2 * HOUR), entry_price: '100', stop_price: '98', atr_at_open: '1', spread_refusal: null,
        snap_count: 40, spread_p90_frac: '0.002', life_max_high: '100.4', life_min_low: '99.5' }],
      barsFor: () => Array.from({ length: 8 * 24 * 60 }, (_, i) => ({ t: fill + (i + 1) * MIN, open: 100, high: 100.5, low: 99.5, close: 100 })),
    });
    const r = await runExcursionJob(db.io, { deadlineMs: NOW + 5 * MIN });
    expect(r.rowsCompleted).toBe(1);
    expect(r.lifeFiguresChanged).toBe(1);
    expect(db.writes[0]).not.toContain('life_max_high');
  });
});

describe('P5 — a refused run fails its occurrence, never a quiet success', () => {
  const cron = readFileSync(resolve('server/services/excursion/excursion-cron.ts'), 'utf8').replace(/\r\n/g, '\n');
  it('throws on refused_horizon_unknown, so the occurrence runner records failed and raises its decision alert', () => {
    const branch = cron.slice(cron.indexOf("if (result.outcome === 'refused_horizon_unknown')"));
    expect(branch.length).toBeGreaterThan(0);
    expect(branch.slice(0, branch.indexOf('}') + 1)).toMatch(/throw new Error\(/);
  });
  it('reads on the diagnostic pool, never the main pool', () => {
    expect(cron).toMatch(/const \[\{ diagDb \}/);
    expect(cron).not.toMatch(/\bdb\.execute\(/);
  });
});
