// B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183; Langston Step-2 PROCEED, pre-audit §10 C-5..C-11).
// A fail-stop at the xStock buffer bound must clear by itself: intake re-opens as soon as a flush drains
// the buffer below its bound (C-14), the interruption is kept as an EPISODE record, and the fail-stop page resolves
// itself with that record as evidence after intake has stayed open for the settle window.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  write: vi.fn(),
  repair: vi.fn(async () => 0),
  handoff: vi.fn(async () => undefined),
  addAlert: vi.fn(async () => undefined),
  resolve: vi.fn(async (): Promise<string[]> => ['row-1']),
}));

vi.mock('../../db.js', () => ({ db: {} }));
vi.mock('../../services/system-alerts.js', () => ({
  addAlert: state.addAlert,
  resolveAlertsByDedupeKey: state.resolve,
}));
vi.mock('../../services/passive-archive/xstock-bar-availability.js', () => ({
  writeXstockProjectionAttempts: state.write,
  repairPendingXstockCertificates: state.repair,
  recordXstockWriterHandoff: state.handoff,
  isXstockAdmissionFailure: (error: unknown) => Boolean(
    error instanceof Error && (error as Error & { xstockAdmissionFailed?: boolean }).xstockAdmissionFailed,
  ),
}));
vi.mock('../../services/passive-archive/equity-spot-archiver.js', () => ({
  stopEquitySpotArchiver: vi.fn(),
}));
vi.mock('../../services/passive-archive/ticker-batch-writer.js', () => ({
  stopTickerWriter: vi.fn(async () => undefined),
  getTickerResidueBefore: vi.fn(() => ({})),
  closeTickerIntake: vi.fn(),
  setTickerDrainDeadline: vi.fn(),
}));

import {
  INTAKE_BOUND,
  RETRY_BUFFER_MAX,
  XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY,
  XSTOCK_INTAKE_ACTOR,
  XSTOCK_INTAKE_EPISODE_SETTLE_MS,
  XSTOCK_INTAKE_REFUSAL_LOG_EVERY_MS,
  _getXstockIntakeEpisodeForTest,
  _resetXstockIntakeStateForTest,
  bufferOhlcBar,
  drainArchiveBuffersForShutdown,
  flushAssetClass,
  getXstockAvailabilityWriterTelemetry,
  getXstockIntakeOutcomes,
  noteXstockFrameDelivered,
  noteXstockGuardReject,
  settleXstockIntakeEpisode,
  startBatchWriter,
  stopBatchWriter,
} from '../../services/passive-archive/ohlc-batch-writer.js';

const IB = new Date('2026-12-01T15:00:00Z');
const bar = (symbol: string) => ({ symbol, intervalBegin: IB }) as any;

/** Fill the xStock buffer to exactly its bound; every frame is accepted. */
function fillToBound(prefix: string): void {
  for (let i = 0; i < RETRY_BUFFER_MAX; i++) {
    expect(bufferOhlcBar('xstock_spot', bar(`${prefix}${i}/USD`))).toBe('accepted');
  }
}

let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  // Drain anything an earlier test left buffered, with a succeeding writer, then zero the intake state.
  state.write.mockReset();
  state.write.mockImplementation(async (rows: any[]) => ({
    attempts: rows.map((_: unknown, index: number) => ({
      revisionId: String(index),
      projectionApplied: true,
      payloadRepeatedFromWinner: false,
    })),
    certificates: rows.map((_: unknown, index: number) => ({ revisionId: String(index) })),
    certification: 'certified' as const,
  }));
  await flushAssetClass('xstock_spot');
  _resetXstockIntakeStateForTest();
  state.addAlert.mockClear();
  state.resolve.mockReset();
  state.resolve.mockImplementation(async () => ['row-1']);
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(async () => {
  errorSpy.mockRestore();
  vi.useRealTimers();
  await stopBatchWriter();
});

const refusalLines = () => errorSpy.mock.calls
  .filter((c: unknown[]) => String(c[0]).includes('[REFUSING]')).length;

describe('B-XSTOCK-INTAKE-SELF-RECOVERY — intake recovers without a restart', () => {
  it('refuses at the bound, re-opens when the writer drains, and resolves its page after the settle window', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('REFUSED1/USD'))).toBe('bound');
    expect(bufferOhlcBar('xstock_spot', bar('REFUSED2/USD'))).toBe('bound');
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(1));
    expect(state.addAlert.mock.calls[0][0]).toMatchObject({ dedupe_key: XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY });

    // The writer drains; nothing restarts the process or the archiver.
    await flushAssetClass('xstock_spot');
    const reopened = bufferOhlcBar('xstock_spot', bar('NEXT/USD'));
    expect(reopened).toBe('accepted');

    const ep = _getXstockIntakeEpisodeForTest();
    expect(ep).not.toBeNull();
    expect(ep!.refused).toBe(2);
    expect(ep!.first).toEqual({ symbol: 'REFUSED1/USD', intervalBegin: IB.toISOString() });
    expect(ep!.last).toEqual({ symbol: 'REFUSED2/USD', intervalBegin: IB.toISOString() });
    expect(ep!.reopenedAt).not.toBeNull();

    // Inside the settle window the episode stays open and nothing is resolved.
    expect(await settleXstockIntakeEpisode(ep!.reopenedAt! + XSTOCK_INTAKE_EPISODE_SETTLE_MS - 1)).toBe(false);
    expect(state.resolve).not.toHaveBeenCalled();

    // After it, the page resolves through the machine actor on the engine transport, with the record.
    expect(await settleXstockIntakeEpisode(ep!.reopenedAt! + XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(true);
    expect(state.resolve).toHaveBeenCalledTimes(1);
    const [key, by, evidence, transport] = state.resolve.mock.calls[0] as unknown as [string, string, string, string];
    expect(key).toBe(XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY);
    expect(by).toBe(XSTOCK_INTAKE_ACTOR);
    expect(transport).toBe('engine');
    expect(evidence).toContain('§10');
    expect(evidence).toContain('refused=2');
    expect(evidence).toContain('droppedPermanent=0');
    expect(evidence).toContain(`first=REFUSED1/USD@${IB.toISOString()}`);
    expect(evidence).toContain(`last=REFUSED2/USD@${IB.toISOString()}`);
    expect(evidence).toContain(ep!.startedAt.toISOString());
    expect(_getXstockIntakeEpisodeForTest()).toBeNull();

    // Nothing was lost or written twice: every accepted frame was written exactly once, no refused frame was.
    const written = state.write.mock.calls.flatMap((c: any[]) => c[0]).map((r: any) => r.symbol);
    expect(written.length).toBe(RETRY_BUFFER_MAX);
    expect(new Set(written).size).toBe(RETRY_BUFFER_MAX);
    expect(written.some((s: string) => s.startsWith('REFUSED'))).toBe(false);
  }, 30_000);

  it('a refusal inside the settle window continues the SAME episode and does not page again (C-5)', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(1));
    const startedAt = _getXstockIntakeEpisodeForTest()!.startedAt.toISOString();

    await flushAssetClass('xstock_spot');
    // The drain re-opened intake (C-14); the B frames are then all accepted.
    fillToBound('B');
    expect(_getXstockIntakeEpisodeForTest()!.reopenedAt).not.toBeNull();
    expect(bufferOhlcBar('xstock_spot', bar('R2/USD'))).toBe('bound');

    const ep = _getXstockIntakeEpisodeForTest()!;
    expect(ep.startedAt.toISOString()).toBe(startedAt);
    expect(ep.refused).toBe(2);
    expect(ep.reopenedAt).toBeNull();
    // Give any stray page call a chance to land before counting.
    await new Promise((r) => setTimeout(r, 10));
    expect(state.addAlert).toHaveBeenCalledTimes(1);
    // Still refusing ⇒ cannot settle, however much time passes.
    expect(await settleXstockIntakeEpisode(Date.now() + 10 * XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(false);
    expect(state.resolve).not.toHaveBeenCalled();
  }, 60_000);

  it('a refusal that arrives while the resolve is in flight keeps the episode and raises the page again', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(1));
    await flushAssetClass('xstock_spot');
    fillToBound('B');
    const reopenedAt = _getXstockIntakeEpisodeForTest()!.reopenedAt!;

    state.resolve.mockImplementationOnce(async () => {
      // The buffer is full again; a frame arrives mid-resolve and is refused.
      expect(bufferOhlcBar('xstock_spot', bar('MID/USD'))).toBe('bound');
      return ['row-1'];
    });
    expect(await settleXstockIntakeEpisode(reopenedAt + XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(false);

    const ep = _getXstockIntakeEpisodeForTest();
    expect(ep).not.toBeNull();
    expect(ep!.refused).toBe(2);
    expect(ep!.last!.symbol).toBe('MID/USD');
    // The page that was just resolved is raised again for the continuing interruption.
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(2));
  }, 60_000);

  it('C-13: re-raises the page even when the resolve found NO row to resolve (hand-resolved or never raised)', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(1));
    await flushAssetClass('xstock_spot');
    fillToBound('B');
    const reopenedAt = _getXstockIntakeEpisodeForTest()!.reopenedAt!;

    state.resolve.mockImplementationOnce(async () => {
      expect(bufferOhlcBar('xstock_spot', bar('MID/USD'))).toBe('bound');
      return []; // no non-resolved row existed on the key
    });
    expect(await settleXstockIntakeEpisode(reopenedAt + XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(false);
    expect(_getXstockIntakeEpisodeForTest()).not.toBeNull();
    // The continuing interruption is paged; under the old `resolved.length > 0` gate this stayed at 1.
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(2));
  }, 60_000);

  it('C-14: the drain alone ends the refusal — a quiet market settles on time with no further frame', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    await vi.waitFor(() => expect(state.addAlert).toHaveBeenCalledTimes(1));

    // Control arm: a flush that FAILS (transient) leaves the buffer at its bound, and intake has not re-opened.
    state.write.mockRejectedValueOnce(new Error('connection reset after COMMIT'));
    await flushAssetClass('xstock_spot');
    expect(_getXstockIntakeEpisodeForTest()!.reopenedAt).toBeNull();
    expect(await settleXstockIntakeEpisode(Date.now() + 10 * XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(false);

    // The retry succeeds and drains. No frame arrives afterwards (weekend quiet).
    const before = Date.now();
    await flushAssetClass('xstock_spot');
    const reopenedAt = _getXstockIntakeEpisodeForTest()!.reopenedAt;
    expect(reopenedAt).not.toBeNull();
    expect(reopenedAt!).toBeGreaterThanOrEqual(before);
    expect(await settleXstockIntakeEpisode(reopenedAt! + XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(true);
    expect(state.resolve).toHaveBeenCalledTimes(1);
    expect(_getXstockIntakeEpisodeForTest()).toBeNull();
  }, 30_000);

  it('a failed resolve keeps the episode and the next tick retries it', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    await flushAssetClass('xstock_spot');
    expect(bufferOhlcBar('xstock_spot', bar('NEXT/USD'))).toBe('accepted');
    const at = _getXstockIntakeEpisodeForTest()!.reopenedAt! + XSTOCK_INTAKE_EPISODE_SETTLE_MS;

    state.resolve.mockRejectedValueOnce(new Error('db unavailable'));
    expect(await settleXstockIntakeEpisode(at)).toBe(false);
    expect(_getXstockIntakeEpisodeForTest()).not.toBeNull();

    expect(await settleXstockIntakeEpisode(at)).toBe(true);
    expect(state.resolve).toHaveBeenCalledTimes(2);
    expect(_getXstockIntakeEpisodeForTest()).toBeNull();
  }, 30_000);

  it('throttles the per-frame refusal log to the first refusal plus one line per interval (C-8)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-04T10:00:00Z'));
    fillToBound('A');
    for (let i = 0; i < 500; i++) {
      expect(bufferOhlcBar('xstock_spot', bar(`R${i}/USD`))).toBe('bound');
    }
    expect(refusalLines()).toBe(1);

    vi.setSystemTime(new Date(Date.now() + XSTOCK_INTAKE_REFUSAL_LOG_EVERY_MS));
    expect(bufferOhlcBar('xstock_spot', bar('LATE/USD'))).toBe('bound');
    expect(refusalLines()).toBe(2);
    const second = errorSpy.mock.calls.filter((c: unknown[]) => String(c[0]).includes('[REFUSING]'))[1][0];
    expect(String(second)).toContain('501 frame(s) refused this episode (500 since the last line)');
  }, 30_000);

  it('a PERMANENT flush error drops and counts the accepted frames, on the outcomes and the open episode (C-6)', async () => {
    fillToBound('A');
    expect(bufferOhlcBar('xstock_spot', bar('R1/USD'))).toBe('bound');
    state.write.mockRejectedValueOnce(new Error('value too long for type character varying(16)'));
    await flushAssetClass('xstock_spot');

    expect(getXstockIntakeOutcomes().droppedPermanent).toBe(RETRY_BUFFER_MAX);
    expect(_getXstockIntakeEpisodeForTest()!.droppedPermanent).toBe(RETRY_BUFFER_MAX);
    // The drop emptied the buffer: intake re-opens on the next frame.
    expect(bufferOhlcBar('xstock_spot', bar('NEXT/USD'))).toBe('accepted');

    const at = _getXstockIntakeEpisodeForTest()!.reopenedAt! + XSTOCK_INTAKE_EPISODE_SETTLE_MS;
    expect(await settleXstockIntakeEpisode(at)).toBe(true);
    expect((state.resolve.mock.calls[0] as unknown as string[])[2]).toContain(`droppedPermanent=${RETRY_BUFFER_MAX}`);
  }, 30_000);

  it('with no episode open, settle is a no-op and resolves nothing', async () => {
    expect(bufferOhlcBar('xstock_spot', bar('ONE/USD'))).toBe('accepted');
    expect(await settleXstockIntakeEpisode(Date.now() + 10 * XSTOCK_INTAKE_EPISODE_SETTLE_MS)).toBe(false);
    expect(state.resolve).not.toHaveBeenCalled();
  });

  it('counts frames refused at shutdown and reconciles the intake tally at handoff — both arms (C-9)', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const tallies = () => logSpy.mock.calls.map((c: unknown[]) => String(c[0])).filter((l: string) => l.includes('[INTAKE-TALLY]'));
    try {
      // acceptedInputFrames is cumulative for the process (as in production); the intake counters were
      // reset by the seam. Bring `delivered` level with what this file has already accepted.
      const accepted0 = getXstockAvailabilityWriterTelemetry().acceptedInputFrames;
      for (let i = 0; i < accepted0; i++) noteXstockFrameDelivered();

      // The archiver notes each delivered frame; one is guard-rejected, two reach the writer.
      noteXstockFrameDelivered(); noteXstockGuardReject();
      noteXstockFrameDelivered(); expect(bufferOhlcBar('xstock_spot', bar('A/USD'))).toBe('accepted');
      noteXstockFrameDelivered(); expect(bufferOhlcBar('xstock_spot', bar('B/USD'))).toBe('accepted');

      await drainArchiveBuffersForShutdown({ flushDeadlineAt: Date.now() + 5_000, handoffDeadlineAt: Date.now() + 5_500 });
      expect(tallies()[0]).toContain('[INTAKE-TALLY] reconciled');

      // After the drain, intake is shut: a late frame is refused AND counted, so the identity still holds.
      noteXstockFrameDelivered();
      expect(bufferOhlcBar('xstock_spot', bar('LATE/USD'))).toBe('shutdown');
      expect(getXstockIntakeOutcomes().refusedShutdown).toBe(1);
      await drainArchiveBuffersForShutdown({ flushDeadlineAt: Date.now() + 5_000, handoffDeadlineAt: Date.now() + 5_500 });
      expect(tallies()[1]).toContain('[INTAKE-TALLY] reconciled');

      // Control: a delivered frame with no recorded outcome must read as a MISMATCH (logged, never thrown).
      noteXstockFrameDelivered();
      await drainArchiveBuffersForShutdown({ flushDeadlineAt: Date.now() + 5_000, handoffDeadlineAt: Date.now() + 5_500 });
      expect(tallies()[2]).toContain('[INTAKE-TALLY] MISMATCH');
      expect(state.handoff).toHaveBeenCalledTimes(3);
    } finally {
      logSpy.mockRestore();
      startBatchWriter(); // re-open intake for any later test; afterEach stops the timer
    }
  });

  // B-ARCHIVE-WRITER-LIFECYCLE Step 2 C-6(b): xStock intake and the xStock fail-stop compare read the SAME
  // `INTAKE_BOUND` entry, so changing the entry moves both. MUTATION: hard-code either site to RETRY_BUFFER_MAX
  // and this fails (intake would accept, or the fail-stop would not fire).
  it('C-6(b): a changed xStock bound entry moves intake AND the fail-stop together', async () => {
    fillToBound('C6B');
    const bounds = INTAKE_BOUND as Record<string, number>;
    const original = bounds['ohlc:xstock_spot'];
    try {
      bounds['ohlc:xstock_spot'] = RETRY_BUFFER_MAX - 1;
      expect(bufferOhlcBar('xstock_spot', bar('OVER/USD'))).toBe('bound');           // intake moved
      state.write.mockRejectedValueOnce(new Error('connect ECONNREFUSED 127.0.0.1:5432'));
      await flushAssetClass('xstock_spot');
      const failStop = errorSpy.mock.calls.map((c: unknown[]) => String(c[0])).find((l: string) => l.includes('[FAIL-STOP]'));
      expect(failStop).toContain(`exceeds ${RETRY_BUFFER_MAX - 1}`);                  // fail-stop moved
      expect(failStop).toContain(`preserved all ${RETRY_BUFFER_MAX} rows`);
    } finally {
      bounds['ohlc:xstock_spot'] = original;
    }
  });
});
