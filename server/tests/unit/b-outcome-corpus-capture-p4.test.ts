/**
 * B-OUTCOME-CORPUS-CAPTURE (row 103, KD-215) P4 — the at-open inputs reach the outcome records, and every write of
 * them is counted per minute per site (P4e, `outcome_corpus_capture_ledger`).
 *
 * What these tests pin, so a Step-7 miss points at the deployment and not at the logic:
 *   - a POSITIVE CONTROL first: an exit record that was written closes its minute COMPLETE (otherwise every
 *     "incomplete" below could be a ledger that never says complete at all);
 *   - a forced drop is detected: overflow, flush failure, a merge that matched no row, a merge that threw, and a
 *     kill-switch refusal each mark the minute incomplete and are counted, charged to the minute of the ATTEMPT;
 *   - zero minutes, the partial first minute and an unresolved row at close;
 *   - the exit archive carries schema_version 2, the paper snapshot carries the at-open keys (and omits absent ones),
 *     and the closed-trade merge runs only after a close committed, on both close arms;
 *   - the migration, the writer's column list, MANIFEST and the retention sweep agree.
 * The real-writer overflow control (the batch writer's own drop reaching the ledger) is the second file of this pair:
 * `b-outcome-corpus-capture-p4-overflow.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  listeners: new Map<string, { written: (rows: unknown[]) => void; lost: (rows: unknown[], cause: string) => void }>(),
  enqueueResult: true,
  enqueued: [] as Array<{ table: string; row: Record<string, unknown> }>,
  exitDecisionEnabled: true,
  execute: null as unknown as ReturnType<typeof vi.fn>,
}));

vi.mock('../../db', () => {
  h.execute = vi.fn(() => Promise.resolve({ rows: [] }));
  return { db: { execute: h.execute }, pool: {} };
});
vi.mock('../../services/data-archive/archive-batch-writer', () => ({
  registerArchiveOutcomeListener: vi.fn((table: string, l: never) => h.listeners.set(table, l)),
  registerArchiveTable: vi.fn(),
  enqueueArchiveRow: vi.fn((table: string, row: Record<string, unknown>) => {
    h.enqueued.push({ table, row });
    return h.enqueueResult;
  }),
}));
vi.mock('../../services/data-archive/archive-config', () => ({
  getArchiveConfig: vi.fn(() => ({ exitDecisionEnabled: h.exitDecisionEnabled })),
}));

import {
  OUTCOME_CORPUS_SITES,
  _resetOutcomeCorpusLedgerForTests,
  buildOutcomeLedgerRows,
  getOutcomeCorpusLedgerStats,
  recordExitArchiveAttempt,
  startOutcomeCorpusLedger,
  tickOutcomeCorpusLedger,
  trackClosedTradeInputMerge,
} from '../../services/data-archive/outcome-corpus-ledger';
import { archiveExitDecision } from '../../services/data-archive/exit-decision-archiver';
import { paperAtOpenMetadata, paperAtOpenSnapshot } from '../../services/input-provenance';

const MIN = 60_000;
/** A minute boundary, so every count below lands in a known minute. */
const M0 = Date.UTC(2026, 11, 14, 14, 0, 0);
const src = (p: string) => readFileSync(join(process.cwd(), p), 'utf-8').replace(/\r\n/g, '\n');

function rowFor(minuteMs: number, site: string) {
  const row = buildOutcomeLedgerRows(minuteMs).find((r) => r.site === site);
  if (!row) throw new Error(`no ledger row for ${site}`);
  return { ...row.c, pending: row.pending, partial: row.partial, complete: row.complete };
}

/** The exit-archive row as the batch writer hands it to the outcome listener. */
function exitRow(source: string, capturedAtMs: number) {
  return { captured_at: new Date(capturedAtMs), source, trade_id: 't-1' };
}

function exitInput(over: Record<string, unknown> = {}) {
  return {
    mode: 'paper_sim',
    capturedAt: M0 + 10_000,
    tradeId: 't-1',
    symbol: 'BTC/USD',
    exchange: 'kraken',
    assetClass: 'crypto',
    source: 'active-execution-engine',
    exitReason: 'SL_hit',
    ...over,
  } as never;
}

/** Let detached promise chains (the merge's settle) run. */
const flush = () => new Promise((r) => setImmediate(r));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(M0 + 10_000);
  h.listeners.clear();
  h.enqueueResult = true;
  h.enqueued.length = 0;
  h.exitDecisionEnabled = true;
  h.execute.mockClear();
  _resetOutcomeCorpusLedgerForTests();
});

afterEach(() => {
  _resetOutcomeCorpusLedgerForTests();
  vi.useRealTimers();
});

describe('positive control — a written exit record closes its minute complete', () => {
  it('engine exit: attempted, enqueued, written → complete; one row per site, zero sites complete too', () => {
    archiveExitDecision(exitInput());
    h.listeners.get('exit_decision_archive')!.written([exitRow('active-execution-engine', M0 + 10_000)]);
    const rows = buildOutcomeLedgerRows(M0);
    expect(rows.map((r) => r.site)).toEqual([...OUTCOME_CORPUS_SITES]);
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ attempted: 1, enqueued: 1, written: 1, pending: 0, complete: true });
    expect(rowFor(M0, 'EXIT_ARCHIVE_VTS')).toMatchObject({ attempted: 0, written: 0, complete: true });
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 0, complete: true });
  });

  it('VTS exit is charged to its own site, not the engine site', () => {
    archiveExitDecision(exitInput({ source: 'vts-runner', mode: 'vts' }));
    h.listeners.get('exit_decision_archive')!.written([exitRow('vts-runner', M0 + 10_000)]);
    expect(rowFor(M0, 'EXIT_ARCHIVE_VTS')).toMatchObject({ attempted: 1, written: 1, complete: true });
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ attempted: 0 });
  });

  it('a merge that matched its row is written and complete', async () => {
    trackClosedTradeInputMerge({ di_at_open: 61 }, async () => true);
    await flush();
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 1, written: 1, lostWrite: 0, pending: 0, complete: true });
  });
});

describe('a forced drop is detected', () => {
  it('overflow loss → lost_overflow, incomplete', () => {
    archiveExitDecision(exitInput());
    h.listeners.get('exit_decision_archive')!.lost([exitRow('active-execution-engine', M0 + 10_000)], 'overflow');
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ lostOverflow: 1, lostFlush: 0, pending: 0, complete: false });
  });

  it('flush failure → lost_flush, incomplete', () => {
    archiveExitDecision(exitInput());
    h.listeners.get('exit_decision_archive')!.lost([exitRow('active-execution-engine', M0 + 10_000)], 'flush_failed');
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ lostFlush: 1, complete: false });
  });

  it('the loss is charged to the minute the row was captured in, not the minute it was reported', () => {
    archiveExitDecision(exitInput());
    vi.setSystemTime(M0 + MIN + 30_000);
    h.listeners.get('exit_decision_archive')!.lost([exitRow('active-execution-engine', M0 + 10_000)], 'flush_failed');
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ lostFlush: 1, complete: false });
    expect(rowFor(M0 + MIN, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ attempted: 0, lostFlush: 0, complete: true });
  });

  it('an unregistered-table refusal (enqueue false) is attempted but never enqueued → incomplete', () => {
    h.enqueueResult = false;
    archiveExitDecision(exitInput());
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ attempted: 1, enqueued: 0, written: 0, complete: false });
  });

  it('kill switch off → counted, nothing enqueued, incomplete', () => {
    h.exitDecisionEnabled = false;
    archiveExitDecision(exitInput());
    expect(h.enqueued).toHaveLength(0);
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ attempted: 1, killSwitchOff: 1, enqueued: 0, complete: false });
  });

  it('a merge that matched no row (false) → lost_write, incomplete', async () => {
    trackClosedTradeInputMerge({ di_at_open: 61 }, async () => false);
    await flush();
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 1, written: 0, lostWrite: 1, pending: 0, complete: false });
  });

  it('a merge that rejected → lost_write; a merge that threw synchronously → lost_write; neither throws out', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => trackClosedTradeInputMerge({ di_at_open: 61 }, () => Promise.reject(new Error('db down')))).not.toThrow();
    expect(() =>
      trackClosedTradeInputMerge({ di_at_open: 61 }, () => {
        throw new Error('sync');
      }),
    ).not.toThrow();
    await flush();
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 2, lostWrite: 2, complete: false });
    errSpy.mockRestore();
  });

  it('a merge started at :59.999 and settled in the next minute is charged to the attempt minute (one clock)', async () => {
    vi.setSystemTime(M0 + MIN - 1);
    let resolveWrite!: (ok: boolean) => void;
    trackClosedTradeInputMerge({ di_at_open: 61 }, () => new Promise<boolean>((r) => (resolveWrite = r)));
    vi.setSystemTime(M0 + MIN + 5_000);
    resolveWrite(true);
    await flush();
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 1, written: 1, complete: true });
    expect(rowFor(M0 + MIN, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 0, written: 0 });
  });
});

describe('skipped, pending, zero and partial minutes', () => {
  it('an empty patch is skipped_empty, the write is not called, and the minute is still complete', () => {
    const write = vi.fn(async () => true);
    trackClosedTradeInputMerge({}, write);
    expect(write).not.toHaveBeenCalled();
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 1, skippedEmpty: 1, pending: 0, complete: true });
  });

  it('an enqueued row with no outcome by close is pending, incomplete', () => {
    archiveExitDecision(exitInput());
    expect(rowFor(M0, 'EXIT_ARCHIVE_ENGINE')).toMatchObject({ enqueued: 1, written: 0, pending: 1, complete: false });
  });

  it('an unsettled merge at close is pending, incomplete', () => {
    trackClosedTradeInputMerge({ di_at_open: 61 }, () => new Promise<boolean>(() => undefined));
    expect(rowFor(M0, 'CLOSED_TRADE_MERGE')).toMatchObject({ attempted: 1, pending: 1, complete: false });
  });

  it('the minute the ledger started in is partial and never complete; the next quiet minute is complete', () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    expect(rowFor(M0, 'EXIT_ARCHIVE_VTS')).toMatchObject({ attempted: 0, partial: true, complete: false });
    expect(rowFor(M0 + MIN, 'EXIT_ARCHIVE_VTS')).toMatchObject({ attempted: 0, partial: false, complete: true });
  });

  it('the tick writes one row per site for every closed minute, zero minutes included, ON CONFLICT DO NOTHING', async () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    // Grace is two minutes: at M0+4m the minutes M0 and M0+1m are due, M0+2m is not.
    tickOutcomeCorpusLedger(M0 + 4 * MIN);
    await flush();
    expect(h.execute).toHaveBeenCalledTimes(1);
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ ledgerRowsWritten: 2 * OUTCOME_CORPUS_SITES.length, ledgerWriteFailures: 0 });
    // Nothing new is due on an immediate re-tick: no second write, so no minute is written twice.
    tickOutcomeCorpusLedger(M0 + 4 * MIN);
    await flush();
    expect(h.execute).toHaveBeenCalledTimes(1);
  });

  it('a row skipped on conflict is counted as a duplicate, not as written', async () => {
    // the driver reports 1 row added of the 3 sent: the other 2 already existed for that minute and site
    h.execute.mockImplementationOnce(() => Promise.resolve({ rows: [], rowCount: 1 }));
    startOutcomeCorpusLedger(M0 + 10_000);
    tickOutcomeCorpusLedger(M0 + 3 * MIN);
    await flush();
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ ledgerRowsWritten: 1, ledgerRowsDuplicate: 2, ledgerRowsLost: 0 });
  });

  it('a failed ledger write is counted and logged, never thrown', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    h.execute.mockImplementationOnce(() => Promise.reject(new Error('db down')));
    startOutcomeCorpusLedger(M0 + 10_000);
    expect(() => tickOutcomeCorpusLedger(M0 + 3 * MIN)).not.toThrow();
    await flush();
    // the tick closes M0 only (2-minute grace): 1 minute x 3 sites = 3 rows lost, so a missing row is told apart from downtime
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ ledgerRowsWritten: 0, ledgerWriteFailures: 1, ledgerRowsLost: 3 });
    errSpy.mockRestore();
  });

  it('an attempt whose capture time is not a real time is counted as unplaceable, not lost in a minute that never closes', () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    recordExitArchiveAttempt('active-execution-engine', Number.NaN, 'enqueued');
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ unplaceableOutcomes: 1, openMinutes: 0 });
  });

  it('a capture time outside the closeable window (far future, or older than 1,440 minutes) is unplaceable too', () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    recordExitArchiveAttempt('active-execution-engine', M0 + 1e12, 'enqueued');
    recordExitArchiveAttempt('active-execution-engine', M0 - 2 * 1440 * MIN, 'enqueued');
    // a control inside the window still opens its minute
    recordExitArchiveAttempt('active-execution-engine', M0 + 10_000, 'enqueued');
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ unplaceableOutcomes: 2, openMinutes: 1 });
  });

  it('a writer outcome whose row carries an unreadable capture time is counted as unplaceable, not skipped', () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    h.listeners.get('exit_decision_archive')!.written([{ captured_at: 'not a time', source: 'active-execution-engine' }]);
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ unplaceableOutcomes: 1, openMinutes: 0 });
  });

  it('a minute whose rows cannot be built is counted as lost, and the other closed minutes are still written', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const isoSpy = vi.spyOn(Date.prototype, 'toISOString').mockImplementationOnce(() => {
      throw new RangeError('bad minute');
    });
    startOutcomeCorpusLedger(M0 + 10_000);
    expect(() => tickOutcomeCorpusLedger(M0 + 4 * MIN)).not.toThrow(); // closes M0 and M0+1
    await flush();
    expect(getOutcomeCorpusLedgerStats()).toMatchObject({ ledgerRowsLost: 3, ledgerRowsWritten: 3, openMinutes: 0 });
    expect(h.execute).toHaveBeenCalledTimes(1);
    isoSpy.mockRestore();
    errSpy.mockRestore();
  });

  it('an outcome for a minute already closed is counted as late, not written into a closed row', () => {
    startOutcomeCorpusLedger(M0 + 10_000);
    tickOutcomeCorpusLedger(M0 + 3 * MIN); // closes M0
    h.listeners.get('exit_decision_archive')!.written([exitRow('active-execution-engine', M0 + 10_000)]);
    expect(getOutcomeCorpusLedgerStats().lateOutcomes).toBe(1);
  });
});

describe('the at-open inputs reach the records', () => {
  it('the exit archive row carries schema_version 2, and no caller can override it', () => {
    archiveExitDecision(exitInput({ stateSnapshot: { schema_version: 1, diAtOpen: 61 } }));
    expect(h.enqueued).toHaveLength(1);
    expect(h.enqueued[0].row.state_snapshot).toMatchObject({ schema_version: 2, diAtOpen: 61 });
  });

  it('paper snapshot: the at-open keys under the VTS names; an absent or null key is omitted, never invented', () => {
    const full = {
      di_at_open: 61, di_provenance: 'measured', vol_noise_at_open: 0.3, vol_noise_provenance: 'defaulted', atr_provenance: 'missing',
    };
    expect(paperAtOpenSnapshot(full)).toEqual({
      diAtOpen: 61, diAtOpenProvenance: 'measured', volNoiseAtOpen: 0.3, volNoiseProvenance: 'defaulted', atrProvenance: 'missing',
    });
    expect(paperAtOpenSnapshot({ di_at_open: 0, di_provenance: null })).toEqual({ diAtOpen: 0 });
    expect(paperAtOpenSnapshot(undefined)).toEqual({});
  });

  it('closed-trade merge patch: the metadata names, atr_at_open included; a pre-P3 position yields an empty patch', () => {
    expect(paperAtOpenMetadata({ atr_at_open: 12.5, di_at_open: 61, unrelated: 'x' })).toEqual({ atr_at_open: 12.5, di_at_open: 61 });
    expect(paperAtOpenMetadata({ unrelated: 'x' })).toEqual({});
  });

  it('VTS exit snapshot carries the eight at-open fields and NOT volNoiseAtOpenMeasured (source fence)', () => {
    const vts = src('server/services/vts-runner.ts');
    const s = vts.indexOf('B-OUTCOME-CORPUS-CAPTURE P4a (OBJ-4)');
    expect(s).toBeGreaterThan(-1);
    const block = vts.slice(s, vts.indexOf('\n      },', s));
    for (const k of [
      'kernelDiInputAtOpen', 'kernelDiProvenance', 'diAtOpen', 'diAtOpenProvenance', 'realDiAtOpen', 'volNoiseAtOpen',
      'volNoiseProvenance', 'atrProvenance',
    ]) {
      expect(block).toMatch(new RegExp(`\\n\\s+${k}: trade\\.${k},`));
    }
    expect(block).not.toMatch(/volNoiseAtOpenMeasured: trade/);
  });

  it('paper exit snapshot spreads paperAtOpenSnapshot(position.metadata) (source fence)', () => {
    expect(src('server/services/active-execution-engine.ts')).toMatch(/\.\.\.paperAtOpenSnapshot\(position\.metadata\),/);
  });

  it('the closed-trade merge runs on BOTH close arms, only after the close committed (source fence)', () => {
    const aee = src('server/services/active-execution-engine.ts');
    const call = 'mergeAtOpenInputsIntoClosedTrade(this.mode, position, trade.id);';
    expect(aee.split(call).length - 1).toBe(2);
    // Guarded arm: after the committed check and the persisted trade, before the learning emit.
    const g = aee.indexOf('_persistedTrade = result.trade;');
    expect(aee.indexOf('if (!result.committed) return;')).toBeLessThan(g);
    // After the refusal streak clears (b-feed-mismatch-fix FINDING-1 pins the clear on a committed close).
    expect(aee).toMatch(/_persistedTrade = result\.trade;\r?\n\s+this\._closeRefusalStreak\.delete\(positionId\);\r?\n\s+mergeAtOpenInputsIntoClosedTrade\(this\.mode, position, trade\.id\);/);
    // Unguarded arm: after the no-row early return.
    const u = aee.indexOf('if (!_persistedTrade) {');
    const uCall = aee.indexOf(call, u);
    expect(uCall).toBeGreaterThan(aee.indexOf('return;', u));
    expect(uCall).toBeLessThan(aee.indexOf('await emitCloseLearningAndArchive();', u));
    // The helper merges (never sets) through the counted tracker.
    expect(aee).toMatch(/trackClosedTradeInputMerge\(paperAtOpenMetadata\(position\?\.metadata\), \(patch\) =>\s*storage\.mergeClosedTradeMetadata\(mode, tradeId, patch\),/);
  });
});

describe('the ledger table, its writer and its registrations agree', () => {
  const migration = src('drizzle/migrations/2026-12-14-b-outcome-corpus-capture-ledger.sql');
  const ledger = src('server/services/data-archive/outcome-corpus-ledger.ts');

  it('every column the writer inserts exists in the migration', () => {
    const cols = /\(minute_start, site, attempted[^)]*\)/.exec(ledger)![0].replace(/[()\s]/g, '').split(',');
    expect(cols).toHaveLength(14);
    for (const c of cols) expect(migration).toMatch(new RegExp(`\\n\\s+${c}\\s`));
    expect(migration).toMatch(/UNIQUE \(minute_start, site\)/);
  });

  it('the migration admits exactly the three sites the code writes', () => {
    for (const s of OUTCOME_CORPUS_SITES) expect(migration).toContain(`'${s}'`);
    expect(migration).not.toMatch(/'A1'|'B1'|'C1'/);
  });

  it('MANIFEST registers the forward file, the retention sweep registers the table, bootstrap starts the ledger', () => {
    expect(src('drizzle/migrations/MANIFEST.txt').split('\n')).toContain('2026-12-14-b-outcome-corpus-capture-ledger.sql');
    expect(src('server/scripts/b75-retention-sweep.ts')).toMatch(
      /\{ table: 'outcome_corpus_capture_ledger', timestampColumn: 'minute_start', retentionConstantName: 'outcome_corpus_capture_ledger\.hot_retention_days', archive: true \}/,
    );
    expect(src('server/startup/data-archive-bootstrap.ts')).toMatch(/\n\s+startOutcomeCorpusLedger\(\);/);
  });
});
