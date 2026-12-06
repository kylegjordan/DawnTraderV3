/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3 — the capture ledger's detections, at unit level.
 *
 * Pre-audit P-8 is the RELEASE proof and runs on the live path at Step 7: (a) a known refusal replayed record to
 * record, (b) a forced drop and a forced duplicate detected, (d) a forced incomplete interval visible. These tests pin
 * the code those proofs rest on, so a Step-7 failure points at the deployment and not at the logic:
 *   - a positive control: a refusal that was written closes its minute COMPLETE (otherwise every "incomplete" below
 *     could be a ledger that never says complete at all);
 *   - (b) drop: a flush failure or an overflow loss marks the minute incomplete and counts the row, charged to the
 *     minute the row was CAPTURED in (C-7), and a refusal with no signal id or no class stamp is counted, not written;
 *   - (b) duplicate: the outcome table's identity is UNIQUE and the resolver's insert is ON CONFLICT DO NOTHING (the
 *     database refuses the second row; the live leg proves it at Step 7);
 *   - (d) incomplete interval: an enqueued row unresolved at close, a kill-switch-off minute and the partial first
 *     minute each close incomplete; every minute gets one row per site, zero-attempt sites included.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  listeners: new Map<string, { written: (rows: unknown[]) => void; lost: (rows: unknown[], cause: string) => void }>(),
  archiveStatus: 'enqueued' as string,
  evidenceEnqueued: true,
  signalEvalEnabled: true,
  execute: null as unknown as ReturnType<typeof vi.fn>,
}));

vi.mock('../../db', () => {
  h.execute = vi.fn(() => Promise.resolve({ rows: [] }));
  return { db: { execute: h.execute }, pool: {} };
});
vi.mock('../../core/metrics/calibration-epoch', () => ({ getCalibrationEpoch: vi.fn(() => 7) }));
vi.mock('../../services/data-archive/archive-config', () => ({
  getArchiveConfig: vi.fn(() => ({ signalEvalEnabled: h.signalEvalEnabled })),
}));
vi.mock('../../services/data-archive/archive-batch-writer', () => ({
  registerArchiveOutcomeListener: vi.fn((table: string, l: never) => h.listeners.set(table, l)),
}));
vi.mock('../../services/data-archive/signal-eval-archiver', () => ({
  archiveSignalEval: vi.fn(() => h.archiveStatus),
}));
vi.mock('../../services/data-archive/switch-on-evidence-sink', () => ({
  emitEvReject: vi.fn(() => h.evidenceEnqueued),
}));

import {
  REFUSAL_SITES,
  _resetRefusalCaptureForTests,
  buildLedgerRows,
  captureArchivedRefusal,
  captureShadowEvReject,
  getRefusalCaptureStats,
  startRefusalCaptureLedger,
  tickRefusalLedger,
  type ArchivedRefusalInput,
} from '../../services/data-archive/refusal-capture';
import { archiveSignalEval } from '../../services/data-archive/signal-eval-archiver';
import { emitEvReject } from '../../services/data-archive/switch-on-evidence-sink';

const MIN = 60_000;
/** A minute boundary, so every capture below lands in a known minute. */
const M0 = Date.UTC(2026, 11, 6, 14, 0, 0);

function refusal(over: Partial<ArchivedRefusalInput> = {}): ArchivedRefusalInput {
  return {
    site: 'A1',
    signalId: 'sig-1',
    mode: 'paper_sim',
    symbol: 'BTC/USD',
    exchange: 'kraken',
    assetClass: 'crypto',
    source: 'paper' as never,
    strategy: 'momentum',
    rejectStage: 'sqe' as never,
    reason: 'net_ev_negative',
    ...over,
  };
}

/** The row the archiver would have buffered for that refusal, as the batch writer hands it to the listener. */
function archiveRow(site: string, capturedAtMs: number) {
  return { captured_at: new Date(capturedAtMs), gate_decision: { refusal_site: site, signalId: 'sig-1' } };
}

function rowFor(minuteMs: number, site: string) {
  const row = buildLedgerRows(minuteMs).find((r) => r.site === site);
  if (!row) throw new Error(`no ledger row for ${site}`);
  return row;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(M0 + 10_000);
  h.listeners.clear();
  h.archiveStatus = 'enqueued';
  h.evidenceEnqueued = true;
  h.signalEvalEnabled = true;
  h.execute.mockClear();
  vi.mocked(archiveSignalEval).mockClear();
  vi.mocked(emitEvReject).mockClear();
  _resetRefusalCaptureForTests();
});

afterEach(() => {
  _resetRefusalCaptureForTests();
  vi.useRealTimers();
});

describe('positive control — a refusal that was written closes its minute complete', () => {
  it('writes the A1 refusal and marks the minute complete, with one row per site', () => {
    expect(captureArchivedRefusal(refusal())).toBe('enqueued');
    h.listeners.get('signal_eval_archive')!.written([archiveRow('A1', M0 + 10_000)]);
    const rows = buildLedgerRows(M0);
    expect(rows.map((r) => r.site)).toEqual([...REFUSAL_SITES]);
    const a1 = rowFor(M0, 'A1');
    expect([a1.attempted, a1.enqueued, a1.written, a1.pending_at_close]).toEqual([1, 1, 1, 0]);
    expect(a1.complete).toBe(true);
    // A zero-attempt site still gets its row, and it is complete: nothing was attempted, nothing was lost.
    expect(rowFor(M0, 'B1')).toMatchObject({ attempted: 0, written: 0, complete: true });
  });

  it('records C1 through the evidence sink the same way', () => {
    expect(
      captureShadowEvReject({ signalId: 'sig-c1', mode: 'paper', symbol: 'ETH/USD', strategy: 's', assetClass: 'crypto', chosenNetEv: -0.1 }),
    ).toBe('enqueued');
    h.listeners.get('switch_on_shadow_evidence')!.written([
      { captured_at: new Date(M0 + 10_000), proof_type: 'ev_reject', signal_id: 'sig-c1' },
    ]);
    expect(rowFor(M0, 'C1')).toMatchObject({ attempted: 1, written: 1, complete: true });
  });
});

describe('(b) a forced drop is detected', () => {
  it('a flush failure marks the minute incomplete and counts the lost row', () => {
    captureArchivedRefusal(refusal());
    h.listeners.get('signal_eval_archive')!.lost([archiveRow('A1', M0 + 10_000)], 'flush_failed');
    expect(rowFor(M0, 'A1')).toMatchObject({ written: 0, lost_flush: 1, pending_at_close: 0, complete: false });
  });

  it('an overflow loss is counted separately from a flush failure', () => {
    captureArchivedRefusal(refusal());
    h.listeners.get('signal_eval_archive')!.lost([archiveRow('A1', M0 + 10_000)], 'overflow');
    expect(rowFor(M0, 'A1')).toMatchObject({ lost_overflow: 1, lost_flush: 0, complete: false });
  });

  it('charges the loss to the minute the row was captured in, not the minute the loss was reported (C-7)', () => {
    captureArchivedRefusal(refusal());
    vi.setSystemTime(M0 + MIN + 30_000);
    h.listeners.get('signal_eval_archive')!.lost([archiveRow('A1', M0 + 10_000)], 'flush_failed');
    expect(rowFor(M0, 'A1')).toMatchObject({ lost_flush: 1, complete: false });
    expect(rowFor(M0 + MIN, 'A1')).toMatchObject({ attempted: 0, lost_flush: 0, complete: true });
  });

  it('a refusal with no signal id is counted and NOT written (C-5)', () => {
    expect(captureArchivedRefusal(refusal({ signalId: '' }))).toBe('refused_no_signal_id');
    expect(archiveSignalEval).not.toHaveBeenCalled();
    expect(rowFor(M0, 'A1')).toMatchObject({ attempted: 1, refused_no_signal_id: 1, complete: false });
  });

  it('C1 with no signal id is still written, with a null id, counted and incomplete (Step-4 C-1)', () => {
    expect(
      captureShadowEvReject({ signalId: undefined, mode: 'paper', symbol: 'ETH/USD', strategy: 's', assetClass: 'crypto', chosenNetEv: -0.1 }),
    ).toBe('recorded_no_signal_id');
    expect(emitEvReject).toHaveBeenCalledTimes(1);
    expect(vi.mocked(emitEvReject).mock.calls[0][0]).toMatchObject({ signalId: null });
    h.listeners.get('switch_on_shadow_evidence')!.written([
      { captured_at: new Date(M0 + 10_000), proof_type: 'ev_reject', signal_id: null },
    ]);
    // Step-9 round-2 C-5: the landed null-id row is charged to C1 as written, so it is never left pending.
    expect(rowFor(M0, 'C1')).toMatchObject({
      attempted: 1, enqueued: 1, written: 1, pending_at_close: 0, refused_no_signal_id: 1, complete: false,
    });
  });

  it('a null-id C1 row lost to overflow is charged to C1 as lost, not left pending (round-2 C-5)', () => {
    expect(
      captureShadowEvReject({ signalId: undefined, mode: 'paper', symbol: 'ETH/USD', strategy: 's', assetClass: 'crypto', chosenNetEv: -0.1 }),
    ).toBe('recorded_no_signal_id');
    h.listeners.get('switch_on_shadow_evidence')!.lost(
      [{ captured_at: new Date(M0 + 10_000), proof_type: 'ev_reject', signal_id: null }],
      'overflow',
    );
    expect(rowFor(M0, 'C1')).toMatchObject({ attempted: 1, enqueued: 1, written: 0, lost_overflow: 1, pending_at_close: 0 });
  });

  it('an evidence row of another proof type is not charged to C1 (round-2 C-5 control)', () => {
    captureArchivedRefusal(refusal()); // any capture registers the outcome listeners
    h.listeners.get('switch_on_shadow_evidence')!.written([
      { captured_at: new Date(M0 + 10_000), proof_type: 'fill_policy', signal_id: 'sig-x' },
    ]);
    expect(rowFor(M0, 'C1')).toMatchObject({ attempted: 0, written: 0 });
  });

  it('C1 with no asset-class stamp is still refused and NOT written', () => {
    expect(
      captureShadowEvReject({ signalId: 'sig-c1', mode: 'paper', symbol: 'ETH/USD', strategy: 's', assetClass: undefined, chosenNetEv: -0.1 } as never),
    ).toBe('stamp_missing');
    expect(emitEvReject).not.toHaveBeenCalled();
    expect(rowFor(M0, 'C1')).toMatchObject({ stamp_missing: 1, complete: false });
  });

  it('a refusal with no asset-class stamp is counted and NOT written', () => {
    expect(captureArchivedRefusal(refusal({ assetClass: undefined }))).toBe('stamp_missing');
    expect(archiveSignalEval).not.toHaveBeenCalled();
    expect(rowFor(M0, 'A1')).toMatchObject({ stamp_missing: 1, complete: false });
  });

  it('ignores rows that are not refusal records', () => {
    captureArchivedRefusal(refusal());
    h.listeners.get('signal_eval_archive')!.lost([{ captured_at: new Date(M0 + 10_000), gate_decision: {} }], 'flush_failed');
    expect(rowFor(M0, 'A1')).toMatchObject({ lost_flush: 0, pending_at_close: 1 });
  });
});

describe('(b) a forced duplicate is refused by the outcome table', () => {
  const root = resolve(__dirname, '../../..');
  it('the outcome identity is UNIQUE (signal_id, site, decided_at)', () => {
    const migration = readFileSync(resolve(root, 'drizzle/migrations/2026-12-06-b-netev-refusal-outcome.sql'), 'utf8');
    expect(migration).toMatch(/CONSTRAINT refusal_outcome_identity_uniq UNIQUE \(signal_id, site, decided_at\)/);
  });
  it('the resolver inserts ON CONFLICT on that identity and does nothing', () => {
    const resolver = readFileSync(resolve(root, 'server/services/data-archive/refusal-outcome-resolver.ts'), 'utf8');
    expect(resolver).toMatch(/ON CONFLICT \(signal_id, site, decided_at\) DO NOTHING/);
  });
});

describe('(d) a forced incomplete interval is visible', () => {
  it('an enqueued row with no outcome by close is pending_at_close and incomplete', () => {
    captureArchivedRefusal(refusal());
    expect(rowFor(M0, 'A1')).toMatchObject({ enqueued: 1, written: 0, pending_at_close: 1, complete: false });
  });

  it('the archiver kill switch turning a refusal away is counted and incomplete', () => {
    h.archiveStatus = 'kill_switch_off';
    expect(captureArchivedRefusal(refusal())).toBe('kill_switch_off');
    expect(rowFor(M0, 'A1')).toMatchObject({ kill_switch_off: 1, complete: false });
  });

  it('a minute in which the kill switch was seen off closes incomplete at every site', () => {
    startRefusalCaptureLedger(M0 - MIN);
    h.signalEvalEnabled = false;
    tickRefusalLedger(M0 + 10_000);
    for (const site of REFUSAL_SITES) expect(rowFor(M0, site)).toMatchObject({ kill_switch_seen_off: true, complete: false });
  });

  it('the minute the ledger started in is partial and incomplete; the next is not', () => {
    startRefusalCaptureLedger(M0 + 30_000);
    expect(rowFor(M0, 'A1')).toMatchObject({ partial_minute: true, complete: false });
    expect(rowFor(M0 + MIN, 'A1')).toMatchObject({ partial_minute: false, complete: true });
  });
});

describe('closing: every minute gets a row per site, written once', () => {
  it('closes contiguous minutes after the grace period, four rows each, zero-attempt minutes included', async () => {
    startRefusalCaptureLedger(M0);
    // At M0+5 min with a 2-minute grace, minutes M0, M0+1 and M0+2 are due.
    tickRefusalLedger(M0 + 5 * MIN);
    await vi.waitFor(() => expect(getRefusalCaptureStats().ledgerRowsWritten).toBe(3 * REFUSAL_SITES.length));
    expect(h.execute).toHaveBeenCalledTimes(1);
    // Nothing is due again until the clock moves: no second write, so no row is written twice by this process.
    tickRefusalLedger(M0 + 5 * MIN + 10_000);
    expect(h.execute).toHaveBeenCalledTimes(1);
  });

  it('an outcome that arrives after its minute closed is counted as late, not lost silently', () => {
    startRefusalCaptureLedger(M0);
    captureArchivedRefusal(refusal());
    tickRefusalLedger(M0 + 5 * MIN);
    h.listeners.get('signal_eval_archive')!.written([archiveRow('A1', M0 + 10_000)]);
    expect(getRefusalCaptureStats().lateOutcomes).toBe(1);
  });

  it('a failed ledger write is counted', async () => {
    h.execute.mockImplementationOnce(() => Promise.reject(new Error('connection reset')));
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    startRefusalCaptureLedger(M0);
    tickRefusalLedger(M0 + 3 * MIN);
    await vi.waitFor(() => expect(getRefusalCaptureStats().ledgerWriteFailures).toBe(1));
    expect(err.mock.calls.some((c) => String(c[0]).includes('LEDGER_WRITE_FAILED'))).toBe(true);
    err.mockRestore();
  });
});
