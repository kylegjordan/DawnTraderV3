/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Factor replay core — identity matching and scoring (B-VTS-REPLAY-GAPS, #1265)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Rewritten 2026-12-13 for the identity matcher. The old time-window matcher
 * (`findMatchingTrade`, `findNearestForDiagnostic`, `computeReplayOutcomeFromTrade`,
 * `buildUnmatchedReplayOutcome`) is gone; these tests cover what replaced it:
 *   - findTradeByIdentity: trade id, vsig time key, open / closed / none / ambiguous
 *   - addFileRecord: keyed on every id a file record can carry, twin skipped, conflicts flagged
 *   - decideReplayOutcome: the precedence (file → hot archive → never filled → unavailable),
 *     the open-trade wait bound, and pnl_fraction in one unit
 *   - classifyTradeOutcome: ±0.005 fraction thresholds
 *   - tallyDecision: per-label, per-source and per-class counts
 * The DB and file loaders are exercised at Step 7 and by the dry-run counts.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect } from 'vitest';
import {
  tradeIdMs,
  vsigMs,
  buildTradeIdentityIndex,
  findTradeByIdentity,
  addFileRecord,
  decideReplayOutcome,
  hotLookupCandidates,
  classifyTradeOutcome,
  emptyReplayCounts,
  tallyDecision,
  VTS_REPLAY_TERMINAL_LABELS,
  type IdentityTrade,
  type PendingVtsRow,
  type FileResultIndex,
  type HotArchiveResult,
  type ReplayContext,
} from '../../services/factor-replay-core.js';

const NOW = Date.UTC(2026, 11, 13, 12, 0, 0);
const DAY = 86_400_000;

function trade(over: Partial<IdentityTrade> & { id: string }): IdentityTrade {
  return {
    symbol: 'BTC/USD', strategy: 'breakout', assetClass: 'crypto_spot', closed: true,
    openedAtMs: NOW - 2 * DAY, closedAtMs: NOW - DAY, idMs: tradeIdMs(over.id), ...over,
  };
}

function row(over: Partial<PendingVtsRow> = {}): PendingVtsRow {
  return {
    id: 1, asset_class: 'crypto_spot', pair_symbol: 'BTC/USD', strategy: 'breakout',
    evaluated_at: new Date(NOW - DAY).toISOString(), vts_trade_id: null, ...over,
  };
}

function ctx(trades: IdentityTrade[], files: FileResultIndex = new Map(), hot = new Map<string, HotArchiveResult>(), waitDays = 10): ReplayContext {
  return { identity: buildTradeIdentityIndex(trades), files, hot, nowMs: NOW, openTradeWaitDays: waitDays };
}

const CRYPTO_ID = 'vts_BTC/USD_breakout_1765540000000';

describe('id stamps', () => {
  it('reads the trailing ms of a crypto trade id, and the ms of a vsig_p10 record id', () => {
    expect(tradeIdMs(CRYPTO_ID)).toBe(1765540000000);
    expect(tradeIdMs('vts_xstock_spot_1765540000000_ab12')).toBeNull();
    expect(vsigMs('vsig_p10_1765540000000_x')).toBe(1765540000000);
    expect(vsigMs('vsig_other_1')).toBeNull();
    expect(vsigMs(CRYPTO_ID)).toBeNull();
  });
});

describe('findTradeByIdentity', () => {
  it('no vts_trade_id → none', () => {
    const m = findTradeByIdentity(buildTradeIdentityIndex([]), row());
    expect(m.state).toBe('none');
  });

  it('a trade id that exists and is closed → closed, by id', () => {
    const m = findTradeByIdentity(buildTradeIdentityIndex([trade({ id: CRYPTO_ID })]), row({ vts_trade_id: CRYPTO_ID }));
    expect(m).toMatchObject({ state: 'closed', matchKind: 'id' });
  });

  it('a trade id that exists and is open → open', () => {
    const m = findTradeByIdentity(buildTradeIdentityIndex([trade({ id: CRYPTO_ID, closed: false, closedAtMs: null })]), row({ vts_trade_id: CRYPTO_ID }));
    expect(m.state).toBe('open');
  });

  it('a trade id with no trade → none (persist precedes emit, so this is real)', () => {
    const m = findTradeByIdentity(buildTradeIdentityIndex([]), row({ vts_trade_id: CRYPTO_ID }));
    expect(m).toMatchObject({ state: 'none', matchKind: 'id', reason: 'no_trade_with_this_id' });
  });

  it('a trade whose class or symbol disagrees with the record → ambiguous, never matched', () => {
    const idx = buildTradeIdentityIndex([trade({ id: CRYPTO_ID, assetClass: 'xstock_spot' })]);
    const m = findTradeByIdentity(idx, row({ vts_trade_id: CRYPTO_ID }));
    expect(m.state).toBe('ambiguous');
  });

  it('a vsig_p10 record matches the one trade stamped within 5 s before it', () => {
    const t = trade({ id: 'vts_BTC/USD_breakout_1765540000000' });
    const m = findTradeByIdentity(buildTradeIdentityIndex([t]), row({ vts_trade_id: 'vsig_p10_1765540003000_q' }));
    expect(m).toMatchObject({ state: 'closed', matchKind: 'time_key' });
  });

  it('a vsig_p10 record with a trade stamped AFTER it, or more than 5 s before, → none', () => {
    const idx = buildTradeIdentityIndex([trade({ id: 'vts_BTC/USD_breakout_1765540000000' })]);
    expect(findTradeByIdentity(idx, row({ vts_trade_id: 'vsig_p10_1765539999000_q' })).state).toBe('none');
    expect(findTradeByIdentity(idx, row({ vts_trade_id: 'vsig_p10_1765540006000_q' })).state).toBe('none');
  });

  it('a vsig_p10 record with two trades in its window → ambiguous with both candidates', () => {
    const idx = buildTradeIdentityIndex([
      trade({ id: 'vts_BTC/USD_breakout_1765540000000' }),
      trade({ id: 'vts_BTC/USD_breakout_1765540002000' }),
    ]);
    const m = findTradeByIdentity(idx, row({ vts_trade_id: 'vsig_p10_1765540003000_q' }));
    expect(m.state).toBe('ambiguous');
    if (m.state === 'ambiguous') expect(m.candidates).toHaveLength(2);
  });

  it('a vsig_p10 time key never crosses asset class', () => {
    const idx = buildTradeIdentityIndex([trade({ id: 'vts_BTC/USD_breakout_1765540000000', assetClass: 'xstock_spot' })]);
    expect(findTradeByIdentity(idx, row({ vts_trade_id: 'vsig_p10_1765540003000_q' })).state).toBe('none');
  });

  it('an unrecognised vsig_ form → ambiguous (held), never guessed', () => {
    const m = findTradeByIdentity(buildTradeIdentityIndex([]), row({ vts_trade_id: 'vsig_x_1' }));
    expect(m).toMatchObject({ state: 'ambiguous', reason: 'unrecognised_vsig_form' });
  });
});

describe('addFileRecord', () => {
  it('keys a record on its id, originalTradeId and signal id; skips the MT twin', () => {
    const idx: FileResultIndex = new Map();
    addFileRecord(idx, { id: 'a', originalTradeId: 'b', signal: { id: 'c' }, netProfit: 0.01 });
    addFileRecord(idx, { id: 'twin', mtTwin: true, netProfit: 0.5 });
    expect([...idx.keys()].sort()).toEqual(['a', 'b', 'c']);
    expect(idx.get('b')?.netProfit).toBe(0.01);
  });

  it('a net result outranks never-filled; two different net results flag a conflict', () => {
    const idx: FileResultIndex = new Map();
    addFileRecord(idx, { id: 'a', neverFilled: true });
    addFileRecord(idx, { id: 'a', netProfit: 0.01 });
    expect(idx.get('a')?.kind).toBe('net_profit');
    addFileRecord(idx, { id: 'a', netProfit: -0.02 });
    expect(idx.get('a')?.conflict).toBe(true);
  });
});

describe('classifyTradeOutcome (fraction thresholds)', () => {
  it('±0.005 bounds', () => {
    expect(classifyTradeOutcome(0.005)).toBe('admitted_won');
    expect(classifyTradeOutcome(0.006)).toBe('admitted_won');
    expect(classifyTradeOutcome(-0.005)).toBe('admitted_lost');
    expect(classifyTradeOutcome(0.004)).toBe('admitted_breakeven');
    expect(classifyTradeOutcome(0)).toBe('admitted_breakeven');
  });
});

describe('decideReplayOutcome', () => {
  const closed = trade({ id: CRYPTO_ID });

  it('none → writes unreplayable_no_trade with nulls, never a zero', () => {
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([]));
    expect(d.kind).toBe('write');
    if (d.kind === 'write') {
      expect(d.outcome.outcome).toBe('unreplayable_no_trade');
      expect(d.outcome.pnl_fraction).toBeNull();
    }
  });

  it('open inside the wait bound → pending trade_open; past it → pending trade_open_past_bound', () => {
    const open = trade({ id: CRYPTO_ID, closed: false, closedAtMs: null });
    const young = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID, evaluated_at: new Date(NOW - 2 * DAY).toISOString() }), ctx([open]));
    const old = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID, evaluated_at: new Date(NOW - 11 * DAY).toISOString() }), ctx([open]));
    expect(young).toMatchObject({ kind: 'pending', reason: 'trade_open' });
    expect(old).toMatchObject({ kind: 'pending', reason: 'trade_open_past_bound' });
  });

  it('ambiguous → pending ambiguous, nothing written', () => {
    const d = decideReplayOutcome(row({ vts_trade_id: 'vsig_x_1' }), ctx([]));
    expect(d).toMatchObject({ kind: 'pending', reason: 'ambiguous' });
  });

  it('closed with a file result → scored from the file, pnl_fraction = netProfit', () => {
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: CRYPTO_ID, netProfit: 0.006, exitReason: 'target_hit' });
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], files));
    expect(d.kind === 'write' && d.outcome).toMatchObject({ outcome: 'admitted_won', pnl_fraction: 0.006, pnl_raw_unit: 'fraction', source: 'file' });
  });

  it('closed, no file, one hot-archive row → percent converted to a fraction (0.4% → 0.004 breakeven)', () => {
    const hot = new Map<string, HotArchiveResult>([[CRYPTO_ID, { rows: 1, pnlPct: 0.4, exitReason: 'stop' }]]);
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], new Map(), hot));
    expect(d.kind === 'write' && d.outcome).toMatchObject({ outcome: 'admitted_breakeven', pnl_fraction: 0.004, pnl_raw: 0.4, pnl_raw_unit: 'percent', source: 'archive_hot' });
  });

  it('a file result beats the hot archive when both exist', () => {
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: CRYPTO_ID, netProfit: -0.01 });
    const hot = new Map<string, HotArchiveResult>([[CRYPTO_ID, { rows: 1, pnlPct: 2, exitReason: null }]]);
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], files, hot));
    expect(d.kind === 'write' && d.outcome.source).toBe('file');
  });

  it('conflicting files fall through to the hot archive', () => {
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: CRYPTO_ID, netProfit: 0.01 });
    addFileRecord(files, { id: CRYPTO_ID, netProfit: -0.01 });
    const hot = new Map<string, HotArchiveResult>([[CRYPTO_ID, { rows: 1, pnlPct: -0.6, exitReason: null }]]);
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], files, hot));
    expect(d.kind === 'write' && d.outcome).toMatchObject({ outcome: 'admitted_lost', source: 'archive_hot' });
  });

  it('a hot-archive row with no pnl → unreplayable_closed_unpriced', () => {
    const hot = new Map<string, HotArchiveResult>([[CRYPTO_ID, { rows: 1, pnlPct: null, exitReason: 'x' }]]);
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], new Map(), hot));
    expect(d.kind === 'write' && d.outcome.outcome).toBe('unreplayable_closed_unpriced');
  });

  it('a never-filled file record → unreplayable_never_filled', () => {
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: CRYPTO_ID, neverFilled: true });
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], files));
    expect(d.kind === 'write' && d.outcome.outcome).toBe('unreplayable_never_filled');
  });

  it('closed with nothing anywhere → unreplayable_result_unavailable with its reason', () => {
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed]));
    expect(d.kind === 'write' && d.outcome).toMatchObject({ outcome: 'unreplayable_result_unavailable', unavailable_reason: 'absent_from_files_and_hot_archive' });
    const hot = new Map<string, HotArchiveResult>([[CRYPTO_ID, { rows: 2, pnlPct: 1, exitReason: null }]]);
    const d2 = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed], new Map(), hot));
    expect(d2.kind === 'write' && d2.outcome.unavailable_reason).toBe('hot_archive_has_2_rows');
  });

  it('every written label is a terminal label; no unreplayable_real_rejected for VTS rows', () => {
    expect(VTS_REPLAY_TERMINAL_LABELS).not.toContain('unreplayable_real_rejected');
    const d = decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), ctx([closed]));
    if (d.kind === 'write') expect(VTS_REPLAY_TERMINAL_LABELS).toContain(d.outcome.outcome);
  });
});

describe('hotLookupCandidates', () => {
  it('asks the archive only for closed trades without a usable file result', () => {
    const a = 'vts_BTC/USD_breakout_1765540000000';
    const b = 'vts_BTC/USD_breakout_1765550000000';
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: a, netProfit: 0.01 });
    const ids = hotLookupCandidates(
      [row({ vts_trade_id: a }), row({ id: 2, vts_trade_id: b }), row({ id: 3, vts_trade_id: 'nope' })],
      buildTradeIdentityIndex([trade({ id: a }), trade({ id: b })]),
      files,
    );
    expect(ids).toEqual([b]);
  });
});

describe('tallyDecision', () => {
  it('counts labels, sources and per-class buckets, pending included', () => {
    const counts = emptyReplayCounts();
    const files: FileResultIndex = new Map();
    addFileRecord(files, { id: CRYPTO_ID, netProfit: 0.01 });
    const c = ctx([trade({ id: CRYPTO_ID })], files);
    tallyDecision(counts, decideReplayOutcome(row({ vts_trade_id: CRYPTO_ID }), c), 'crypto_spot');
    tallyDecision(counts, decideReplayOutcome(row({ vts_trade_id: 'vsig_x_1' }), c), 'xstock_spot');
    expect(counts.byLabel).toEqual({ admitted_won: 1 });
    expect(counts.bySource).toEqual({ file: 1 });
    expect(counts.pending.ambiguous).toBe(1);
    expect(counts.byClass).toEqual({ crypto_spot: { admitted_won: 1 }, xstock_spot: { 'pending:ambiguous': 1 } });
  });
});

// Negative control (B-NEW-33, Langston condition 3): random outcomes give a small tertile spread.
describe('negative-control verdict math', () => {
  it('synthetic noise produces near-zero spread', () => {
    const rows: Array<{ real_conf: number; outcome: string }> = [];
    let seed = 42;
    const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 1000; i++) {
      const realConf = rand();
      const r = rand();
      rows.push({ real_conf: realConf, outcome: r < 0.3 ? 'admitted_won' : r < 0.8 ? 'admitted_lost' : 'admitted_breakeven' });
    }
    const sorted = [...rows].sort((a, b) => a.real_conf - b.real_conf);
    const third = Math.floor(sorted.length / 3);
    const lowWR = sorted.slice(0, third).filter((r) => r.outcome === 'admitted_won').length / third;
    const highWR = sorted.slice(2 * third).filter((r) => r.outcome === 'admitted_won').length / (sorted.length - 2 * third);
    expect(Math.abs((highWR - lowWR) * 100)).toBeLessThan(10);
  });
});
