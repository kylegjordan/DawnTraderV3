/**
 * B-OUTCOME-CORPUS-CAPTURE (row 103, KD-215) P4e — ONE row per MINUTE per SITE counting what the outcome-corpus
 * capture attempted and what it actually kept.
 *
 * WHY: P4a-P4d put the at-open inputs (DI, VolNoise, ATR and their provenance flags) on every exit record and on every
 * closed paper trade, so a later study can learn from what the trade was opened ON. Both writes are fire-and-forget:
 * the exit record goes through the archive batch writer, whose bounded queue drops its OLDEST row on overflow, and the
 * closed-trade merge is a detached database write. Without a count, a dropped row reads exactly like a trade that was
 * never closed. Pre-audit: `Claude Comms and Packages/Scope Files/B_OUTCOME_CORPUS_CAPTURE_PRE_AUDIT.md` (P4e;
 * Langston's Step-2 clearance, condition r3: a SIBLING table, not a reuse of `refusal_capture_ledger`).
 *
 * WHY A SIBLING TABLE AND NOT `refusal_capture_ledger`: that table's `refusal_ledger_site_chk` admits only the four
 * refusal sites, its `refusal_ledger_complete_chk` is written in refusal terms (missing signal id, missing stamp), and
 * its writer's `RefusalSite` union is closed. Widening all three would make one table mean two things.
 *
 * THE THREE SITES:
 *   EXIT_ARCHIVE_VTS     — the VTS exit record (`exit_decision_archive`, source `vts-runner`)
 *   EXIT_ARCHIVE_ENGINE  — the active execution engine's exit record (`exit_decision_archive`, source
 *                          `active-execution-engine`); paper mode today, and live mode reuses the same engine path
 *   CLOSED_TRADE_MERGE   — the at-open inputs merged onto the closed paper trade's metadata (P4d)
 *
 * THE COUNTS: `attempted` is counted when the call is made; `enqueued` when the archive writer accepted the row;
 * `written` / `lost_overflow` / `lost_flush` come from the writer's outcome listener and are charged to the minute the
 * ROW was captured in, so a loss is booked against the minute that lost it. The merge site has no queue: `written` is
 * a merge that matched its row, `lost_write` a merge that matched none or threw, and `skipped_empty` a closed position
 * that carried none of the at-open fields (opened before P3 deployed). `kill_switch_off` counts exit records the
 * archive's own kill switch turned away. A minute is closed after a grace period; anything still unresolved then is
 * `pending_at_close`. A minute is COMPLETE only when every attempt was written (or, at the merge site, deliberately
 * skipped), nothing was lost or pending, the kill switch never turned one away, and the process was up all minute.
 * A row is written for every site every minute, zero minutes included, so a MISSING row means one of four things:
 * the process was not running to write it (since row 119 P8 the minutes still open at a shutdown are written then, the
 * last as `partial_minute`); its rows could not be built (counted in `ledgerRowsLost`, logged as
 * LEDGER_BUILD_FAILED); its ledger insert failed (counted in `ledgerRowsLost`, logged as LEDGER_WRITE_FAILED, not
 * retried); or its insert never settled, which is counted nowhere. A row already present for that minute and site is
 * left as it was (ON CONFLICT DO NOTHING) and counted in `ledgerRowsDuplicate`, not in `ledgerRowsWritten`.
 * Counts that cannot reach a row: an outcome for a minute already written is counted in `lateOutcomes` (the written row
 * then shows it as pending, or not at all); a capture time that is not a real time, or lies outside the window of
 * minutes the ledger can still close (more than 1,440 minutes old, or more than a minute in the future), is counted in
 * `unplaceableOutcomes`. Both count EVENTS, not rows: one exit record with a bad time is counted once for its attempt
 * and again for its writer outcome. If the ledger never starts, the oldest open minute is evicted past 1,440, uncounted.
 * An exit record from any source other than the two exit sites above is not part of this corpus and is not counted.
 * Every counter lives in process memory, so a restart clears them and the log line is the durable trace.
 *
 * ISOLATION: every entry point is synchronous, wrapped in try/catch, and never throws into the exit path. The ledger
 * write is a fire-and-forget insert, ON CONFLICT DO NOTHING; a failed ledger write is counted
 * (`getOutcomeCorpusLedgerStats`) and logged.
 */
import { sql } from 'drizzle-orm';
import { db } from '../../db.js';
import {
  registerArchiveOutcomeListener,
  untilDeadline,
  DEADLINE_REACHED,
  type ArchiveRow,
  type ArchiveLossCause,
} from './archive-batch-writer.js';

export type OutcomeCorpusSite = 'EXIT_ARCHIVE_VTS' | 'EXIT_ARCHIVE_ENGINE' | 'CLOSED_TRADE_MERGE';
export const OUTCOME_CORPUS_SITES: readonly OutcomeCorpusSite[] = [
  'EXIT_ARCHIVE_VTS',
  'EXIT_ARCHIVE_ENGINE',
  'CLOSED_TRADE_MERGE',
];

const EXIT_TABLE = 'exit_decision_archive';
const LEDGER_TABLE = 'outcome_corpus_capture_ledger';

const MINUTE_MS = 60_000;
/**
 * A minute is closed this long after it ends. The writer flushes every 5 s. Since row 120 (#1078) a slot timeout no
 * longer drops rows, so a row can stay buffered across several flushes and its outcome is NOT bounded at 10 s after
 * enqueue. A minute whose rows are still pending at close carries them as pending_at_close and stays incomplete, so
 * the grace only decides how often a busy minute closes complete; it cannot make one read complete wrongly.
 */
const CLOSE_GRACE_MS = 2 * MINUTE_MS;
const TICK_MS = 15_000;
/**
 * Bound on the map's KEY COUNT if the ledger never starts (the bootstrap failed): 1,440 keys, oldest evicted first.
 * It does NOT bound the first tick's walk. That walk is contiguous from the oldest surviving key to now
 * (startOutcomeCorpusLedger seeds it, tickOutcomeCorpusLedger walks it) and writes every minute in ONE insert, at
 * 3 sites x 13 bound parameters a minute, so it fails whole past about 1,680 minutes (Postgres's 65,535-parameter
 * limit). Keys are sparse: one key three days old is a 4,320-minute walk at map size 1. openCounters refuses a stamp
 * older than this constant at RECORD time, so no key is more than a day old when written, but a key can age further
 * before start. What holds the walk today is the pre-start window: bootstrapDataArchive is retry-able (it marks
 * itself started only on success) but has exactly one caller, server/index.ts, once at boot inside a 1,500 ms timer
 * that logs a failure and never calls again, so the oldest key is seconds old. A later or retried start needs the
 * insert split first.
 */
const MAX_OPEN_MINUTES = 1440;

interface MinuteCounters {
  attempted: number;
  enqueued: number;
  written: number;
  lostOverflow: number;
  lostFlush: number;
  lostWrite: number;
  skippedEmpty: number;
  killSwitchOff: number;
}

function emptyCounters(): MinuteCounters {
  return { attempted: 0, enqueued: 0, written: 0, lostOverflow: 0, lostFlush: 0, lostWrite: 0, skippedEmpty: 0, killSwitchOff: 0 };
}

/** minuteStartMs → site → counters. */
const minutes: Map<number, Map<OutcomeCorpusSite, MinuteCounters>> = new Map();

let ledgerStartedAtMs: number | null = null;
let nextMinuteToClose: number | null = null;
let ledgerTimer: ReturnType<typeof setInterval> | null = null;
let listenersRegistered = false;
let ledgerWriteFailures = 0;
let ledgerRowsWritten = 0;
let lateOutcomes = 0;
let ledgerRowsLost = 0;
let unplaceableOutcomes = 0;
let ledgerRowsDuplicate = 0;
/** Row 119 P8: set by the shutdown close; a minute that had not ended by then is written as `partial_minute`. */
let shutdownAtMs: number | null = null;
/** Row 119 P8: shutdown closes whose ledger insert did not settle inside its reserve. */
let shutdownCloseMissed = 0;

function minuteStart(ms: number): number {
  return Math.floor(ms / MINUTE_MS) * MINUTE_MS;
}

function countersFor(minuteMs: number, site: OutcomeCorpusSite): MinuteCounters {
  let bySite = minutes.get(minuteMs);
  if (!bySite) {
    if (nextMinuteToClose === null && minutes.size >= MAX_OPEN_MINUTES) {
      minutes.delete(Math.min(...minutes.keys()));
    }
    bySite = new Map();
    minutes.set(minuteMs, bySite);
  }
  let c = bySite.get(site);
  if (!c) {
    c = emptyCounters();
    bySite.set(site, c);
  }
  return c;
}

/** A count for a minute already written would change nothing on disk; count it so the gap is still visible. */
function isClosed(minuteMs: number): boolean {
  return nextMinuteToClose !== null && minuteMs < nextMinuteToClose;
}

/** The counters for `site` in the minute containing `ms`, or null (and a late outcome counted) when it is closed. */
function openCounters(ms: number, site: OutcomeCorpusSite): MinuteCounters | null {
  const nowMs = Date.now();
  if (!Number.isFinite(ms) || ms > nowMs + MINUTE_MS || ms < nowMs - MAX_OPEN_MINUTES * MINUTE_MS) {
    // A NaN or far-future key would open a minute the tick never reaches, and a far-past key before start would make
    // the first tick walk every minute since it; either way the count would vanish or stall the tick.
    unplaceableOutcomes++;
    return null;
  }
  const m = minuteStart(ms);
  if (isClosed(m)) {
    lateOutcomes++;
    return null;
  }
  return countersFor(m, site);
}

function exitSiteOf(source: unknown): OutcomeCorpusSite | null {
  if (source === 'vts-runner') return 'EXIT_ARCHIVE_VTS';
  if (source === 'active-execution-engine') return 'EXIT_ARCHIVE_ENGINE';
  return null;
}

function rowMs(row: ArchiveRow): number | null {
  const v = row.captured_at;
  const ms = v instanceof Date ? v.getTime() : typeof v === 'string' || typeof v === 'number' ? new Date(v).getTime() : NaN;
  return Number.isFinite(ms) ? ms : null;
}

function chargeExitOutcome(rows: ArchiveRow[], kind: 'written' | ArchiveLossCause): void {
  for (const row of rows) {
    const site = exitSiteOf(row.source);
    if (!site) continue;
    const ms = rowMs(row);
    if (ms === null) {
      unplaceableOutcomes++;
      continue;
    }
    const c = openCounters(ms, site);
    if (!c) continue;
    if (kind === 'written') c.written++;
    else if (kind === 'overflow') c.lostOverflow++;
    else c.lostFlush++;
  }
}

function ensureOutcomeListeners(): void {
  if (listenersRegistered) return;
  registerArchiveOutcomeListener(EXIT_TABLE, {
    written: (rows) => chargeExitOutcome(rows, 'written'),
    lost: (rows, cause) => chargeExitOutcome(rows, cause),
  });
  listenersRegistered = true;
}

export type ExitArchiveAttemptStatus = 'enqueued' | 'not_enqueued' | 'kill_switch_off';

/**
 * Count one exit-record attempt (called by `archiveExitDecision`). `capturedAtMs` is the row's own `captured_at`, so
 * the attempt and its later written/lost outcome land in the same minute. Synchronous, never throws.
 */
export function recordExitArchiveAttempt(source: unknown, capturedAtMs: number, status: ExitArchiveAttemptStatus): void {
  try {
    ensureOutcomeListeners();
    const site = exitSiteOf(source);
    if (!site) return;
    const c = openCounters(capturedAtMs, site);
    if (!c) return;
    c.attempted++;
    if (status === 'enqueued') c.enqueued++;
    else if (status === 'kill_switch_off') c.killSwitchOff++;
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][LEDGER_COUNT_FAILED] exit attempt: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Run one closed-trade at-open merge (P4d) and count it. An empty patch is counted `skipped_empty` and `write` is not
 * called. `write` resolves true when it matched its row; false, a rejection or a synchronous throw is `lost_write`.
 * The outcome is charged to the minute of the ATTEMPT. Returns immediately; never throws, never rejects.
 */
export function trackClosedTradeInputMerge(
  patch: Record<string, unknown>,
  write: (patch: Record<string, unknown>) => Promise<boolean>,
): void {
  // ONE clock read: the attempt and its outcome must be charged to the same minute, so a merge started at :59.999 cannot
  // count its attempt in one minute and its outcome in the next.
  const attemptMs = Date.now();
  const attemptMinute = minuteStart(attemptMs);
  let counted = false;
  try {
    const c = openCounters(attemptMs, 'CLOSED_TRADE_MERGE');
    if (c) {
      c.attempted++;
      counted = true;
    }
    if (Object.keys(patch).length === 0) {
      if (c) c.skippedEmpty++;
      return;
    }
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][LEDGER_COUNT_FAILED] merge attempt: ${err instanceof Error ? err.message : String(err)}`);
    // the write still runs below; only its count is lost (counted stays false, so no orphan outcome is charged)
  }
  const settle = (ok: boolean): void => {
    if (!counted) return;
    try {
      if (isClosed(attemptMinute)) {
        lateOutcomes++;
        return;
      }
      const s = countersFor(attemptMinute, 'CLOSED_TRADE_MERGE');
      if (ok) s.written++;
      else s.lostWrite++;
    } catch {
      /* the count is best-effort; the exit path is never touched */
    }
  };
  try {
    write(patch).then(
      (ok) => settle(ok === true),
      (err) => {
        console.error(`[B-OUTCOME-CORPUS-CAPTURE][MERGE_FAILED] ${err instanceof Error ? err.message : String(err)}`);
        settle(false);
      },
    );
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][MERGE_FAILED] ${err instanceof Error ? err.message : String(err)}`);
    settle(false);
  }
}

interface LedgerRow {
  minuteStartIso: string;
  site: OutcomeCorpusSite;
  c: MinuteCounters;
  pending: number;
  partial: boolean;
  complete: boolean;
}

/** The rows for one closed minute: one per site, zero minutes included. Exported for the tests. */
export function buildOutcomeLedgerRows(minuteMs: number): LedgerRow[] {
  const bySite = minutes.get(minuteMs);
  return OUTCOME_CORPUS_SITES.map((site) => {
    const c = bySite?.get(site) ?? emptyCounters();
    const partial =
      (ledgerStartedAtMs !== null && minuteMs < ledgerStartedAtMs) ||
      (shutdownAtMs !== null && minuteMs + MINUTE_MS > shutdownAtMs);
    const pending =
      site === 'CLOSED_TRADE_MERGE'
        ? Math.max(0, c.attempted - c.skippedEmpty - c.written - c.lostWrite)
        : Math.max(0, c.enqueued - c.written - c.lostOverflow - c.lostFlush);
    const complete =
      !partial &&
      pending === 0 &&
      c.lostOverflow === 0 &&
      c.lostFlush === 0 &&
      c.lostWrite === 0 &&
      c.killSwitchOff === 0 &&
      c.written + c.skippedEmpty === c.attempted;
    return { minuteStartIso: new Date(minuteMs).toISOString(), site, c, pending, partial, complete };
  });
}

async function writeLedgerRows(rows: LedgerRow[]): Promise<number> {
  if (rows.length === 0) return 0;
  const values = rows.map(
    (r) =>
      sql`(${r.minuteStartIso}::timestamptz, ${r.site}, ${r.c.attempted}, ${r.c.enqueued}, ${r.c.written}, ${r.c.lostOverflow}, ${r.c.lostFlush}, ${r.c.lostWrite}, ${r.c.skippedEmpty}, ${r.c.killSwitchOff}, ${r.pending}, ${r.partial}, ${r.complete}, now())`,
  );
  const res = await db.execute(sql`
    INSERT INTO ${sql.identifier(LEDGER_TABLE)}
      (minute_start, site, attempted, enqueued, written, lost_overflow, lost_flush, lost_write, skipped_empty,
       kill_switch_off, pending_at_close, partial_minute, complete, closed_at)
    VALUES ${sql.join(values, sql`, `)}
    ON CONFLICT (minute_start, site) DO NOTHING
  `);
  // The driver reports how many rows the INSERT actually added; a row skipped on conflict is not a row written.
  const inserted = (res as { rowCount?: unknown } | undefined)?.rowCount;
  return typeof inserted === 'number' ? inserted : rows.length;
}

/** Close every minute that is due and write its rows. Exported for the tests; never throws. */
export function tickOutcomeCorpusLedger(nowMs: number = Date.now()): void {
  try {
    if (nextMinuteToClose === null) return;
    const closeBefore = minuteStart(nowMs - CLOSE_GRACE_MS);
    const rows: LedgerRow[] = [];
    for (let m = nextMinuteToClose; m < closeBefore; m += MINUTE_MS) {
      try {
        rows.push(...buildOutcomeLedgerRows(m));
      } catch (err) {
        // one bad minute must not take the minutes already built with it; its rows are counted as lost
        ledgerRowsLost += OUTCOME_CORPUS_SITES.length;
        console.error(
          // the minute as raw epoch ms: formatting it could throw a second time and escape this catch
          `[B-OUTCOME-CORPUS-CAPTURE][LEDGER_BUILD_FAILED] minute_ms=${m}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
      minutes.delete(m);
      nextMinuteToClose = m + MINUTE_MS;
    }
    if (rows.length === 0) return;
    writeLedgerRows(rows)
      .then((n) => {
        ledgerRowsWritten += n;
        ledgerRowsDuplicate += rows.length - n;
      })
      .catch((err) => {
        ledgerWriteFailures++;
        ledgerRowsLost += rows.length;
        console.error(
          `[B-OUTCOME-CORPUS-CAPTURE][LEDGER_WRITE_FAILED] ${rows.length} row(s): ${err instanceof Error ? err.message : String(err)}`,
        );
      });
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][LEDGER_TICK_FAILED] ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** Start the per-minute ledger (data-archive bootstrap). Idempotent. */
export function startOutcomeCorpusLedger(nowMs: number = Date.now()): void {
  ensureOutcomeListeners();
  if (ledgerTimer) return;
  ledgerStartedAtMs = nowMs;
  const first = minutes.size > 0 ? Math.min(...minutes.keys()) : minuteStart(nowMs);
  nextMinuteToClose = first;
  ledgerTimer = setInterval(() => tickOutcomeCorpusLedger(), TICK_MS);
  ledgerTimer.unref?.();
}

export function stopOutcomeCorpusLedger(): void {
  if (ledgerTimer) clearInterval(ledgerTimer);
  ledgerTimer = null;
}

/**
 * B-ARCHIVE-WRITER-LIFECYCLE row 119 P8: the twin of `closeRefusalCaptureLedgerForShutdown` — stop the tick, write
 * every minute still open (the current one `partial_minute`), and race the insert against `deadlineAt`, resolving on a
 * miss and counting `shutdownCloseMissed`. Never throws. Same known limit on a same-minute restart.
 */
export async function closeOutcomeCorpusLedgerForShutdown(deadlineAt: number, nowMs: number = Date.now()): Promise<void> {
  try {
    stopOutcomeCorpusLedger();
    if (nextMinuteToClose === null) return;
    shutdownAtMs = nowMs;
    const last = minuteStart(nowMs);
    const rows: LedgerRow[] = [];
    for (let m = nextMinuteToClose; m <= last; m += MINUTE_MS) {
      try {
        rows.push(...buildOutcomeLedgerRows(m));
      } catch (err) {
        ledgerRowsLost += OUTCOME_CORPUS_SITES.length;
        console.error(
          `[B-OUTCOME-CORPUS-CAPTURE][LEDGER_BUILD_FAILED] minute_ms=${m}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
      minutes.delete(m);
      nextMinuteToClose = m + MINUTE_MS;
    }
    if (rows.length === 0) return;
    const write = writeLedgerRows(rows).then(
      (n) => {
        ledgerRowsWritten += n;
        ledgerRowsDuplicate += rows.length - n;
      },
      (err) => {
        ledgerWriteFailures++;
        ledgerRowsLost += rows.length;
        console.error(
          `[B-OUTCOME-CORPUS-CAPTURE][LEDGER_WRITE_FAILED] shutdown close: ${rows.length} row(s): ${err instanceof Error ? err.message : String(err)}`,
        );
      },
    );
    if ((await untilDeadline(write, deadlineAt)) === DEADLINE_REACHED) {
      shutdownCloseMissed++;
      console.error(`[B-OUTCOME-CORPUS-CAPTURE][SHUTDOWN_CLOSE_MISSED] ${rows.length} ledger row(s) still in flight at the deadline`);
    }
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][SHUTDOWN_CLOSE_ERROR] ${err instanceof Error ? err.message : String(err)}`);
  }
}

export function getOutcomeCorpusLedgerStats(): {
  ledgerRowsWritten: number;
  ledgerWriteFailures: number;
  ledgerRowsLost: number;
  lateOutcomes: number;
  unplaceableOutcomes: number;
  ledgerRowsDuplicate: number;
  openMinutes: number;
  shutdownCloseMissed: number;
} {
  return {
    ledgerRowsWritten,
    ledgerWriteFailures,
    ledgerRowsLost,
    lateOutcomes,
    unplaceableOutcomes,
    ledgerRowsDuplicate,
    openMinutes: minutes.size,
    shutdownCloseMissed,
  };
}

export function _resetOutcomeCorpusLedgerForTests(): void {
  stopOutcomeCorpusLedger();
  minutes.clear();
  ledgerStartedAtMs = null;
  nextMinuteToClose = null;
  listenersRegistered = false;
  ledgerWriteFailures = 0;
  ledgerRowsWritten = 0;
  lateOutcomes = 0;
  shutdownAtMs = null;
  shutdownCloseMissed = 0;
  ledgerRowsLost = 0;
  unplaceableOutcomes = 0;
  ledgerRowsDuplicate = 0;
}
