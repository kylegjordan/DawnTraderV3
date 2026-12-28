/**
 * F-G-1 / OBJ-9 — BATCH WRITER RETRY FENCE
 *
 * The classifier is the load-bearing piece: it decides whether a failed batch is retried or
 * dropped, and getting it backwards turns a data gap into an OOM (#705) or an OOM into a data gap.
 *
 * ⛔⛔ THE SOURCE-TEXT HALF OF THIS FILE WAS DELETED — LANGSTON'S RULING, AND HE PROVED IT WITH THE
 * ONE THAT WAS LYING. `expect(SRC).toContain('createSystemAlert')` passed on the ONLY occurrence of
 * that string in the writer: a COMMENT reading "THE JSONL ALERT SYSTEM, NOT storage.createSystem-
 * Alert". The assertion was green on prose asserting the opposite of what it tested, and would have
 * stayed green through a full revert to the Postgres store — the exact regression it appeared to
 * guard. It sat in the same `it()` block where I had just repaired its sibling and written
 * "A CONTROL THAT CANNOT FIRE IS THE SAME DEFECT AS THE FENCE IT GUARDS." I mutated one arm and
 * not the one beside it.
 * ★ HIS PRINCIPLE, WHICH IS THE GENERAL FORM: grepping your own comments is not a fence — comments
 * are where INTENT is written, so a text fence is greenest precisely when doc and code have
 * diverged. Everything below either CALLS the code or OBSERVES it.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

// ── db mocked so a flush can be made to fail on demand ──────────────────────────────────────
const _dbState: {
  throwWith: Error | null;
  inserted: any[][];
  /** Fires INSIDE the insert, i.e. after the buffer has been drained and before the catch
   *  re-adds the rows. That window is the ONLY place `unshift` and `push` differ. */
  onFlush: null | (() => void);
} = { throwWith: null, inserted: [], onFlush: null };
vi.mock('../../db.js', () => ({
  db: {
    transaction: async (fn: (tx: { execute: () => Promise<unknown> }) => Promise<unknown>) => fn({
      execute: async () => ({ rows: [] }),
    }),
    insert: () => ({
      values: (rows: any) => ({
        onConflictDoUpdate: async () => {
          if (_dbState.onFlush) _dbState.onFlush();
          if (_dbState.throwWith) throw _dbState.throwWith;
          _dbState.inserted.push(rows);
        },
        onConflictDoNothing: async () => {
          if (_dbState.throwWith) throw _dbState.throwWith;
          _dbState.inserted.push(rows);
        },
      }),
    }),
  },
}));

const _alerts: any[] = [];
vi.mock('../../services/system-alerts.js', () => ({
  addAlert: async (opts: any) => { _alerts.push(opts); return opts; },
}));

const _tickerStops: number[] = [];
let _tickerStopRejects = false;
vi.mock('../../services/passive-archive/ticker-batch-writer.js', () => ({
  stopTickerWriter: async () => {
    _tickerStops.push(1);
    if (_tickerStopRejects) throw new Error('ticker drain blew up');
  },
  // B-ARCHIVE-NETWORK-RETRY C-1: the drain now reads the ticker residue; this mock's ticker holds nothing.
  getTickerResidueBefore: () => ({ xstock_spot: 0, xstock_perp: 0, crypto_spot: 0, crypto_perp: 0 }),
  closeTickerIntake: () => {},
  setTickerDrainDeadline: () => {},
}));

const _handoffs: unknown[] = [];
let _handoffRejects = false;
vi.mock('../../services/passive-archive/xstock-bar-availability.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/passive-archive/xstock-bar-availability.js')>();
  return {
    ...actual,
    recordXstockWriterHandoff: async (state: unknown) => {
      _handoffs.push(state);
      if (_handoffRejects) throw new Error('handoff persistence failed');
    },
  };
});

import {
  isTransientWriteError,
  clearPermanentAlertLatch,
  bufferOhlcBar,
  stopBatchWriter,
  drainArchiveBuffersForShutdown,
  RETRY_BUFFER_MAX,
  getArchiveRefusals,
  _resetArchiveLifecycleForTest,
} from '../../services/passive-archive/ohlc-batch-writer';

const roomy = () => ({ flushDeadlineAt: Date.now() + 5_000, handoffDeadlineAt: Date.now() + 5_500 });

const bar = (n: number) => ({
  symbol: `T${n}/USD`,
  intervalBegin: new Date(1_700_000_000_000 + n * 60_000),
  open: '1', high: '1', low: '1', close: '1', volume: '1',
  assetClass: 'crypto_spot', exchange: 'kraken',
}) as any;

/**
 * ⚠️ THE ALERT IS FIRE-AND-FORGET IN PRODUCTION — `void alertPermanentWriteFailure(...)`, so the
 * flush returns BEFORE the dynamic import and the alert write finish. That is deliberate: raising
 * an alert must never be able to stall or fail the flush path. It means a test cannot assert on
 * the alert immediately after awaiting the flush, and my first version did exactly that and read
 * the resulting empty array as "no alert raised" — a wrong verdict from a correct system.
 * ⇒ Poll for the CONDITION with a deadline, never a fixed sleep: deterministic when it works,
 * and only slow when it genuinely does not.
 * ★ RESIDUAL, STATED NOT FIXED: because it is not awaited, a permanent failure occurring during
 * the shutdown drain can lose its alert if the process exits first. Accepted — the alternative is
 * letting the alert path delay shutdown, and the #704 case this guards ran for 15 hours.
 */
async function waitFor(cond: () => boolean, ms = 1000): Promise<void> {
  const deadline = Date.now() + ms;
  while (!cond() && Date.now() < deadline) await new Promise((r) => setTimeout(r, 5));
}

beforeEach(() => {
  _dbState.throwWith = null;
  _dbState.onFlush = null;
  _dbState.inserted.length = 0;
  _alerts.length = 0;
  _tickerStops.length = 0;
  _tickerStopRejects = false;
  _handoffs.length = 0;
  _handoffRejects = false;
  _resetArchiveLifecycleForTest();
});
afterEach(async () => {
  _dbState.throwWith = null;
  await stopBatchWriter(); // leave no rows behind for the next test
  _dbState.inserted.length = 0;
});

describe('F-G-1 OBJ-9 — the classifier, EXERCISED rather than grepped', () => {
  // MUTATION: remove the statement-timeout guard and this fails.
  // A permanently-slow write is message-indistinguishable from a transient one under a bare
  // `timeout` match, and would be retried forever on the branch that raises NO alert.
  it('treats a PERMANENT statement timeout as permanent, not transient', () => {
    expect(isTransientWriteError(new Error('canceling statement due to statement timeout'))).toBe(false);
  });

  it('treats the real transient driver errors as transient', () => {
    for (const msg of [
      'deadlock detected',
      'ohlc-batch-writer: pool slot timeout (5s)',
      // B-DB-POOL-GUARD P3 C1: pg-pool 3.7.0's literal acquire-timeout message (index.js:205)
      'timeout exceeded when trying to connect',
      'Connection terminated unexpectedly',
      'read ECONNRESET',
      'sorry, too many clients already',
    ]) {
      expect(isTransientWriteError(new Error(msg))).toBe(true);
    }
  });

  // MUTATION: default unknown to transient and this fails — that is #705's OOM.
  it('treats the real #704 error, and anything unrecognised, as PERMANENT', () => {
    expect(isTransientWriteError(new Error(
      'there is no unique or exclusion constraint matching the ON CONFLICT specification',
    ))).toBe(false);
    expect(isTransientWriteError(new Error('column "foo" does not exist'))).toBe(false);
    expect(isTransientWriteError(new Error('something nobody has seen before'))).toBe(false);
  });

  it('handles a non-Error throw without crashing the flush path', () => {
    expect(isTransientWriteError('deadlock detected')).toBe(true);
    expect(isTransientWriteError(null)).toBe(false);
  });
});

describe('F-G-1 OBJ-9 — RETRY vs DROP, observed through the buffer instead of the source text', () => {
  // ⛔ THE INSTRUMENT: the buffer is module-private, so its contents are read through the ONLY
  // thing that can see them — what a SECOND flush attempts. Rows still buffered are re-offered;
  // dropped rows are not. That is a real observation, not a grep.

  // POSITIVE CONTROL, and it is required before either silence below counts as evidence:
  // prove the instrument can see a write AT ALL.
  it('CONTROL — a clean flush writes the rows through, and a second flush writes nothing', async () => {
    bufferOhlcBar('crypto_spot', bar(1));
    await stopBatchWriter();
    expect(_dbState.inserted.flat()).toHaveLength(1);
    _dbState.inserted.length = 0;
    await stopBatchWriter();
    expect(_dbState.inserted.flat()).toHaveLength(0); // buffer genuinely emptied
  });

  // MUTATION: delete the `return;` on the permanent branch (so rows are re-buffered) and this
  // fails — the second flush would re-offer them. That re-buffer IS #705's OOM.
  it('DROPS on a permanent failure — the rows are gone, not retried', async () => {
    _dbState.throwWith = new Error('column "foo" does not exist');
    bufferOhlcBar('crypto_spot', bar(1));
    bufferOhlcBar('crypto_spot', bar(2));
    await stopBatchWriter();

    _dbState.throwWith = null;
    _dbState.inserted.length = 0;
    await stopBatchWriter();
    expect(_dbState.inserted.flat()).toHaveLength(0);
  });

  // MUTATION: invert the classifier, or remove the rows from the buffer BEFORE the write (the pre-
  // F-G-1-reopen `splice(0, length)` without its `unshift` re-add), and this fails.
  it('RETAINS on a transient failure — the same rows are re-offered on the next flush', async () => {
    _dbState.throwWith = new Error('deadlock detected');
    bufferOhlcBar('crypto_spot', bar(1));
    bufferOhlcBar('crypto_spot', bar(2));
    await stopBatchWriter();

    _dbState.throwWith = null;
    _dbState.inserted.length = 0;
    await stopBatchWriter();
    const rows = _dbState.inserted.flat();
    expect(rows).toHaveLength(2);
    expect(rows.map((r: any) => r.symbol).sort()).toEqual(['T1/USD', 'T2/USD']);
  });

  // ⛔ F-G-1 REOPEN (2026-09-29): THE `unshift` THIS TEST WAS WRITTEN FOR IS DELETED. Rows now stay in
  // the buffer until the write succeeds (P1) and the dedupe keeps the latest ARRIVAL (P3), so the
  // property below no longer rests on position at all. It still fails if BOTH are reverted: rows
  // drained before the write, re-added at the BACK, and a last-inserted dedupe. Position-independence
  // itself is fenced in `f-g-1-reopen-writer-order.test.ts`.
  // The original rationale, kept: B-NEW-35's dedup kept the LAST row per (symbol, minute) because
  // "the last write IS the latest WS update" — a TEMPORAL invariant — so a retried row appended
  // after a fresher one would let a STALE row overwrite a fresher bar.
  //
  // ⛔⛔ MY FIRST VERSION OF THIS TEST COULD NOT FAIL, AND I ONLY KNOW THAT BECAUSE I RAN THE
  // MUTATION. It buffered the fresh row AFTER the failed flush had already returned — by which
  // point the buffer held only the retried row, so `unshift` and `push` produce the IDENTICAL
  // array and the dedup keeps the fresh row either way. The test passed under both. The two
  // operations differ in EXACTLY ONE window: when rows are ALREADY in the buffer at the moment
  // the retried ones come back — i.e. when a WS update lands DURING the in-flight flush, which is
  // the real-world case the invariant exists for. So the fresh row is now injected from inside
  // the insert itself.
  // ★ This is the same defect Langston caught in the alert assertion, in the test written to
  // replace it: a control that cannot fire is the same defect as the fence it guards.
  it('a retried row never beats a fresher bar that arrived during the failed flush', async () => {
    const stale = { ...bar(1), close: '111' };
    const fresh = { ...bar(1), close: '999' }; // same symbol + minute
    _dbState.throwWith = new Error('deadlock detected');
    // the fresh WS update arrives mid-flush, while the failing write is in flight
    _dbState.onFlush = () => { _dbState.onFlush = null; bufferOhlcBar('crypto_spot', fresh); };
    bufferOhlcBar('crypto_spot', stale);
    await stopBatchWriter();          // stale fails; buffer already holds `fresh`

    _dbState.throwWith = null;
    _dbState.inserted.length = 0;
    await stopBatchWriter();
    const rows = _dbState.inserted.flat();
    expect(rows).toHaveLength(1);               // deduped to one
    expect((rows[0] as any).close).toBe('999'); // the FRESH one survived
  });

  // MUTATION: remove the alert call and this fails. #704 produced 4,802 stderr lines and ZERO
  // alerts; the drop was correct and the SILENCE was the defect.
  // ⛔ PROVED BY SPYING THE ALERT MODULE, never by grepping its name — the grep version of this
  // test passed on a comment saying the opposite.
  it('RAISES a real alert on a permanent failure, into the JSONL store the per-turn check reads', async () => {
    _dbState.throwWith = new Error('there is no unique or exclusion constraint matching the ON CONFLICT specification');
    bufferOhlcBar('crypto_perp', bar(3));
    await stopBatchWriter();
    await waitFor(() => _alerts.length > 0);

    expect(_alerts).toHaveLength(1);
    expect(_alerts[0].category).toBe('breakage');   // an off-SSOT category would THROW in addAlert
    expect(_alerts[0].severity).toBe('critical');
    expect(String(_alerts[0].title)).toContain('crypto_perp');
    // ⛔ THE EXACT KEY, not merely a truthy one. `toBeTruthy()` passes on a per-flush unique
    // string — which would DEFEAT the cross-restart dedup this rider exists for, since the store
    // suppresses only a repeat of the SAME key. Proving "a key was passed" is not proving "the
    // same key will be passed next time". Fresh-reader finding.
    expect(_alerts[0].dedupe_key).toBe('ohlc-writer-permanent-crypto_perp');
  });

  // MUTATION: remove the latch (or set it before a successful raise) and this fails.
  // ⚠️ USES ITS OWN ASSET CLASS ON PURPOSE. The latch is a MODULE-LEVEL map and does not reset
  // between tests, so running this on `crypto_perp` — already latched by the test above — made it
  // fail for the wrong reason and would have made it PASS for the wrong reason once "expect 1"
  // became "expect 0". A test whose subject is a latch must start from an unlatched key.
  it('latches the alert — a second permanent failure on the same writer:class does not re-raise', async () => {
    _dbState.throwWith = new Error('column "bar" does not exist');
    bufferOhlcBar('xstock_perp', bar(4));
    await stopBatchWriter();
    await waitFor(() => _alerts.length > 0);
    expect(_alerts).toHaveLength(1);       // the FIRST one did raise — the control for the claim below
    bufferOhlcBar('xstock_perp', bar(5));
    await stopBatchWriter();
    // give a SECOND alert every chance to appear before concluding it did not
    await waitFor(() => _alerts.length > 1, 200);
    expect(_alerts).toHaveLength(1);
  });

  // ⛔⛔ THIS TEST USED TO ASSERT ONLY THAT `RETRY_BUFFER_MAX` WAS FINITE AND POSITIVE, WHICH
  // MEANT THE BOUND'S BEHAVIOUR WAS COVERED BY NOTHING AT ALL. A fresh reader caught it; the next
  // version drove the bound. B-ARCHIVE-WRITER-LIFECYCLE P1 moved the bound to INTAKE and inverted
  // WHICH rows go: the newest are refused, the oldest kept (the shed is deleted, rule 18).
  // MUTATION: delete the intake bound check, or raise the cap, and this fails.
  it('REFUSES at the cap instead of growing without limit, and refuses the NEWEST', async () => {
    _dbState.throwWith = new Error('deadlock detected');   // transient => every row is retained
    // Use the generic xstock_perp writer path: this fence owns retry-buffer
    // mechanics, while xstock_spot now has its own immutable revision writer
    // and dedicated contract tests.
    for (let i = 0; i < RETRY_BUFFER_MAX + 5; i++) bufferOhlcBar('xstock_perp', bar(i));
    expect(getArchiveRefusals().atBound['ohlc:xstock_perp']).toBe(5);
    await stopBatchWriter();                               // fails; nothing removed, nothing shed

    _dbState.throwWith = null;
    _dbState.inserted.length = 0;
    await stopBatchWriter();
    const rows = _dbState.inserted.flat();
    expect(rows).toHaveLength(RETRY_BUFFER_MAX);            // bounded, not 50,005
    // and the FIVE refused are the newest: T0 survives, T50000..T50004 never entered.
    const symbols = new Set(rows.map((r: any) => r.symbol));
    expect(symbols.has('T0/USD')).toBe(true);
    for (let i = 0; i < 5; i++) expect(symbols.has(`T${RETRY_BUFFER_MAX + i}/USD`)).toBe(false);
  }, 30_000);
});

describe('F-G-1 #918 — the drain that had no caller', () => {
  // MUTATION: drop stopTickerWriter from the drain and this fails.
  // ⛔ THE OLD FENCE ASKED THAT THE FUNCTION EXISTS AND IS CALLED. IT NEVER ASKED WHAT IT DRAINS —
  // which is how it passed while the drain covered only the recoverable leg. Langston's catch.
  // This version CALLS the drain and observes the ticker leg being driven.
  it('drains BOTH writers, not just the recoverable one', async () => {
    bufferOhlcBar('crypto_spot', bar(6));
    await drainArchiveBuffersForShutdown(roomy());
    expect(_tickerStops).toHaveLength(1);             // the UNRECOVERABLE leg ran
    expect(_dbState.inserted.flat()).toHaveLength(1); // and so did the OHLC leg
    expect(_handoffs).toHaveLength(1);                // and the clean boundary was persisted
  });

  // MUTATION: swap Promise.allSettled for Promise.all and this fails — one failing leg would
  // reject and skip the other's completion.
  it('one failing leg does not skip the other, and does not throw into shutdown', async () => {
    _tickerStopRejects = true;
    bufferOhlcBar('crypto_spot', bar(7));
    await expect(drainArchiveBuffersForShutdown(roomy())).resolves.toBeUndefined();
    expect(_tickerStops).toHaveLength(1);
    expect(_dbState.inserted.flat()).toHaveLength(1);
  });

  // MUTATION: swallow the handoff failure and this fails. A process that exits
  // cleanly without durable proof would make the final observation false-green.
  it('fails shutdown when the durable xStock handoff cannot be persisted', async () => {
    _handoffRejects = true;
    await expect(drainArchiveBuffersForShutdown(roomy())).rejects.toThrow(/handoff persistence failed/);
    expect(_handoffs).toHaveLength(1); // positive control: the persistence path ran
  });

  // ⚠️ THE ONE SOURCE-TEXT ASSERTION I KEPT — AND MY FIRST VERSION OF IT WAS SATISFIED BY THE
  // IMPORT LINE, NOT THE CALL. That is #918's exact shape ("the function existed, was exported,
  // documented, and had zero callers") reproduced INSIDE the test guarding #918. I hardened it
  // against the comment vector, which was Langston's stated objection, and not against the
  // identifier-without-a-call vector, which is the defect the test is about. A fresh reader ran
  // the mutation: deleting `await drainArchiveBuffersForShutdown(roomy());` left BOTH assertions green,
  // because the first occurrence in the stripped text is `const { drainArchiveBuffersForShutdown }
  // = await import(...)` and `catch` was inside the window regardless.
  // ⇒ It now requires a CALL FORM. An import — bare, named, or destructured — cannot match it.
  // ⚠️ AND IT WEAKENS MY OWN J5 ARGUMENT TO LANGSTON: I defended keeping this against his ruling
  // on the grounds that it was "the only thing that made #918 real". It was not doing that job.
  it('is actually CALLED from the live shutdown handler — a call, not an import', () => {
    const raw = readFileSync(join(process.cwd(), 'server/index.ts'), 'utf8');
    const code = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    expect(code).toMatch(/await\s+drainArchiveBuffersForShutdown\s*\(\s*\{/);
    const callAt = code.search(/await\s+drainArchiveBuffersForShutdown\s*\(/);
    const exitAt = code.indexOf('process.exit(0)', callAt);
    const catchAt = code.indexOf('catch (error)', exitAt);
    expect(callAt).toBeGreaterThan(0);
    expect(exitAt).toBeGreaterThan(callAt);
    expect(catchAt).toBeGreaterThan(exitAt);
  });
});

describe('F-G-1 / BLOCKER-11 — the latch must not outlive the fault', () => {
  // ⛔⛔ THE `dedupe_key` COMMENT PROMISED "resolving it deliberately re-arms the warning rather
  // than muting it for good." TRUE at `addAlert`, FALSE in-process: the latch was set once and
  // never cleared, so an operator who resolved got SILENCE while the permanent fault kept dropping
  // rows — on the ticker leg, unrecoverably — until a restart. A mechanism claim contradicted by
  // code two functions up, inside the change whose entire point is visibility. Langston, at the ref.
  // MUTATION: remove the clear-on-success call and this fails.
  it('re-arms after a SUCCESSFUL flush, so the next permanent failure is not swallowed', async () => {
    _dbState.throwWith = new Error('column "gone" does not exist');
    bufferOhlcBar('crypto_spot', bar(90));
    await stopBatchWriter();
    await waitFor(() => _alerts.length > 0);
    expect(_alerts).toHaveLength(1);

    // the fault clears and a flush succeeds
    _dbState.throwWith = null;
    bufferOhlcBar('crypto_spot', bar(91));
    await stopBatchWriter();

    // a NEW permanent failure must announce itself, not be muted by the old latch
    _dbState.throwWith = new Error('column "gone-again" does not exist');
    bufferOhlcBar('crypto_spot', bar(92));
    await stopBatchWriter();
    await waitFor(() => _alerts.length > 1);
    expect(_alerts).toHaveLength(2);
  });

  // CONTROL: while the fault PERSISTS, it must still be one alert, not one per flush. Without this
  // the fix above could be "delete the latch", which re-creates the flood it exists to prevent.
  it('CONTROL — a PERSISTING fault still raises only once', async () => {
    clearPermanentAlertLatch('ohlc', 'xstock_perp');
    _dbState.throwWith = new Error('column "still-gone" does not exist');
    for (let i = 0; i < 3; i++) {
      bufferOhlcBar('xstock_perp', bar(93 + i));
      await stopBatchWriter();
    }
    await waitFor(() => _alerts.length > 0);
    await waitFor(() => _alerts.length > 1, 200);
    expect(_alerts).toHaveLength(1);
  });
});
