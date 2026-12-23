/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, `#205`) — ONE record per Net-EV refusal, at every site, with
 * an accounting of what the capture itself lost.
 *
 * WHY: a refused signal leaves no outcome, so "would that refusal have paid?" can only be answered by recording the
 * refusal at the moment it is made (the decision-time fields replay cannot recover) and pricing it afterwards. Before
 * this batch three of the four refusal sites wrote nothing durable that carried the signal's id. Pre-audit:
 * `Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md` (§3-§5; Langston's Step-2 ruling §11).
 *
 * THE FOUR SITES (pre-audit §3.2):
 *   A0 — signal orchestrator, the class/leg fill-policy refusal, before the SQE   → signal_eval_archive, stage `fill_policy`
 *   A1 — signal orchestrator, the SQE refusal (the existing P19-B5a archive row)  → signal_eval_archive, stage `sqe`
 *   B1 — RTB refresh, the SQE revalidation failure                                → signal_eval_archive, stage `rtb_revalidate`
 *   C1 — active execution engine, the paper SHADOW net-EV backstop                → switch_on_shadow_evidence, proof `ev_reject`
 *
 * THE RECORD (field contract, pre-audit §4): the attempt id goes to the TOP LEVEL of `gate_decision` as `signalId`
 * (the R-4 partial index reads exactly that key), with `refusal_site`, `evaluation_id` (null and COUNTED until 124b
 * lands), the three net-EV readings, the fill policy, the reason, the calibration epoch, the source pool and the
 * admission basis. C1 carries `signal_id` and `calibration_epoch` as columns of its own table.
 *
 * REFUSE, NEVER MISLABEL (C-5): at A0, A1 and B1 a refusal with no signal id, or no asset-class stamp, is NOT
 * written — it cannot be joined or graded — and the skip is COUNTED in the ledger, so the gap is visible rather than
 * silent. C1 differs on the missing id only (Step-4 C-1): its EV_REJECT row existed before this batch, so it is still
 * written, with signal_id NULL, still counted as `refusedNoSignalId` (the minute reads incomplete), and kept out of
 * grading by the resolver's `signal_id IS NOT NULL` read. Its written/lost OUTCOME is still charged to C1 (round-2
 * C-5), so a null-id row that lands reads `written`, never `pending_at_close`: refused and pending do not double-count.
 * A missing stamp is refused at every site, C1 included.
 *
 * THE CAPTURE LEDGER (`refusal_capture_ledger`, P-5; C-6, C-7): one row per MINUTE per SITE, written for every site
 * every minute including zero-attempt minutes, so a missing row means the process was not running to write it, or its
 * insert failed or did not settle (counted). Since row 119 P8 the minutes still open at a shutdown are written by the
 * shutdown close, the last one as `partial_minute`; before that they were never written, which made this sentence false
 * for the last two or three minutes before every restart. The
 * written/lost counts come from the batch writer's outcome listener and are charged to the minute the ROW was
 * captured in (C-7: the minute that lost the row, never the minute a throttled warning happened to print). A minute
 * is closed after a grace period; anything still unresolved then is `pending_at_close` and the minute is incomplete.
 * A minute is COMPLETE only when every attempt was written: no loss, no pending, no refusal for a missing id or
 * stamp, no kill-switch-off time, and the process was up for the whole minute.
 *
 * ISOLATION: every entry point is synchronous and wrapped in try/catch. Nothing here awaits on the decision path,
 * and nothing here can throw into it. The ledger write is a fire-and-forget insert, ON CONFLICT DO NOTHING; a failed
 * ledger write is counted (`getRefusalCaptureStats`) and logged.
 */
import { sql } from 'drizzle-orm';
import { db } from '../../db.js';
import type { RunMode } from '../run-mode-controller.js';
import { getCalibrationEpoch } from '../../core/metrics/calibration-epoch.js';
import { getArchiveConfig } from './archive-config.js';
import {
  registerArchiveOutcomeListener,
  untilDeadline,
  DEADLINE_REACHED,
  type ArchiveRow,
  type ArchiveLossCause,
} from './archive-batch-writer.js';
import {
  archiveSignalEval,
  type RejectStage,
  type SignalEvalProvenanceInput,
  type SignalEvalSource,
} from './signal-eval-archiver.js';
import { emitEvReject } from './switch-on-evidence-sink.js';

export type RefusalSite = 'A0' | 'A1' | 'B1' | 'C1';
export const REFUSAL_SITES: readonly RefusalSite[] = ['A0', 'A1', 'B1', 'C1'];

const SIGNAL_EVAL_TABLE = 'signal_eval_archive';
const EVIDENCE_TABLE = 'switch_on_shadow_evidence';
const LEDGER_TABLE = 'refusal_capture_ledger';

const MINUTE_MS = 60_000;
/**
 * A minute is closed this long after it ends. The writer flushes every 5 s. Since row 120 (#1078) a slot timeout no
 * longer drops rows, so a row can stay buffered across several flushes and its outcome is NOT bounded at 10 s after
 * enqueue. A minute whose rows are still pending at close carries them as pending_at_close and stays incomplete, so
 * the grace only decides how often a busy minute closes complete; it cannot make one read complete wrongly.
 */
const CLOSE_GRACE_MS = 2 * MINUTE_MS;
/** The tick samples the kill switch for the current minute and closes the minutes that are due. */
const TICK_MS = 15_000;

/** The decision-time fields of one refusal (pre-audit §4). Every site passes the fields it holds; null when absent. */
export interface RefusalDecisionFields {
  signalId: string | null | undefined;
  /** 124b's pair x cycle x lane id. Null until 124b lands — and the null is counted, never silently absent. */
  evaluationId?: string | null;
  netEv?: number | null;
  netEvTaker?: number | null;
  netEvMaker?: number | null;
  fillPolicy?: string | null;
  reason: string;
  sourcePool?: string | null;
  admissionBasis?: string | null;
}

/** A refusal recorded in `signal_eval_archive` (sites A0, A1, B1). */
export interface ArchivedRefusalInput extends RefusalDecisionFields {
  site: Exclude<RefusalSite, 'C1'>;
  mode: RunMode;
  symbol: string;
  exchange: string;
  assetClass: string | null | undefined;
  source: SignalEvalSource;
  strategy: string;
  regimeLabel?: string;
  rejectStage: RejectStage;
  finalScore?: number;
  confidenceModulated?: number;
  features?: Record<string, unknown>;
  modulators?: Record<string, unknown>;
  /** Site-specific detail (the gate's own fields). The contract fields above are laid over it, never under it. */
  gateDetail?: Record<string, unknown>;
  /** B-PAPER-LANE-PROVENANCE (row 106, P3): the decision's provenance, passed through to the archiver unchanged. The
   *  refusal rules above do not read it; a refusal is recorded or refused exactly as before. */
  provenance?: SignalEvalProvenanceInput;
}

/** The C1 refusal, recorded in `switch_on_shadow_evidence` as an `ev_reject` proof. */
export interface ShadowEvRejectInput {
  signalId: string | null | undefined;
  mode: 'paper' | 'live';
  symbol: string;
  strategy: string;
  assetClass: string | null | undefined;
  regime?: string | null;
  sourcePool?: string | null;
  chosenNetEv: number;
  rejectReason?: string | null;
  /** P-6: the refused signal's own levels, as the promoted row carries them (numeric strings from the
   *  RTB queue, or numbers). Normalised by `finitePositiveOrNull`; anything else is recorded as null, and
   *  the outcome resolver then grades the refusal Data-blocked rather than walking a level it never had. */
  entryPrice?: unknown;
  stopPrice?: unknown;
  targetPrice?: unknown;
}

/** A price as recorded: a finite number above zero, else null. Never coerces '' or null to 0. Exported for the tests. */
export function finitePositiveOrNull(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : null;
  if (typeof v === 'string' && v.trim().length > 0) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

export type RefusalCaptureStatus =
  | 'enqueued'
  | 'refused_no_signal_id'
  /** C1 only: the pre-existing EV_REJECT row is written with signal_id NULL (Step-4 C-1); the minute still reads incomplete. */
  | 'recorded_no_signal_id'
  | 'stamp_missing'
  | 'kill_switch_off'
  | 'not_enqueued'
  | 'capture_error';

interface MinuteCounters {
  attempted: number;
  enqueued: number;
  written: number;
  lostOverflow: number;
  lostFlush: number;
  refusedNoSignalId: number;
  evaluationIdNull: number;
  killSwitchOff: number;
  stampMissing: number;
  epochUnavailable: number;
}

function emptyCounters(): MinuteCounters {
  return {
    attempted: 0, enqueued: 0, written: 0, lostOverflow: 0, lostFlush: 0,
    refusedNoSignalId: 0, evaluationIdNull: 0, killSwitchOff: 0, stampMissing: 0, epochUnavailable: 0,
  };
}

/** minuteStartMs → site → counters. */
const minutes: Map<number, Map<RefusalSite, MinuteCounters>> = new Map();
/** minuteStartMs → the kill switch was seen OFF at some tick inside the minute. */
const killSwitchSeenOff: Set<number> = new Set();

let ledgerStartedAtMs: number | null = null;
/** The next minute the ledger will close and write. Every minute from here on gets a row per site. */
let nextMinuteToClose: number | null = null;
let ledgerTimer: ReturnType<typeof setInterval> | null = null;
let listenersRegistered = false;
let ledgerWriteFailures = 0;
let ledgerRowsWritten = 0;
let lateOutcomes = 0;
/** Row 119 P8: set by the shutdown close; a minute that had not ended by then is written as `partial_minute`. */
let shutdownAtMs: number | null = null;
/** Row 119 P8: shutdown closes whose ledger insert did not settle inside its reserve. */
let shutdownCloseMissed = 0;

function minuteStart(ms: number): number {
  return Math.floor(ms / MINUTE_MS) * MINUTE_MS;
}

/** Bound on open minutes if the ledger never starts (the bootstrap failed): a day, oldest evicted first. */
const MAX_OPEN_MINUTES = 1440;

function countersFor(minuteMs: number, site: RefusalSite): MinuteCounters {
  let bySite = minutes.get(minuteMs);
  if (!bySite) {
    if (nextMinuteToClose === null && minutes.size >= MAX_OPEN_MINUTES) {
      const oldest = Math.min(...minutes.keys());
      minutes.delete(oldest);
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

/** A counter for a minute already closed would change nothing on disk; count it so the gap is still visible. */
function isClosed(minuteMs: number): boolean {
  return nextMinuteToClose !== null && minuteMs < nextMinuteToClose;
}

function isRefusalSite(v: unknown): v is RefusalSite {
  return v === 'A0' || v === 'A1' || v === 'B1' || v === 'C1';
}

function rowMinute(row: ArchiveRow): number | null {
  const v = row.captured_at;
  const ms = v instanceof Date ? v.getTime() : typeof v === 'string' || typeof v === 'number' ? new Date(v).getTime() : NaN;
  return Number.isFinite(ms) ? minuteStart(ms) : null;
}

/** Which refusal site a buffered row belongs to, or null when it is not a refusal record. */
function siteOfRow(table: string, row: ArchiveRow): RefusalSite | null {
  if (table === SIGNAL_EVAL_TABLE) {
    const gd = row.gate_decision as Record<string, unknown> | null | undefined;
    const site = gd ? gd.refusal_site : undefined;
    return isRefusalSite(site) && site !== 'C1' ? site : null;
  }
  if (table === EVIDENCE_TABLE) {
    // Step-9 round-2 C-5: keyed on proof_type ALONE. A null-id C1 row is still a C1 attempt (counted at capture), so
    // its written/lost outcome must be charged to C1 too — otherwise it reads as never landing (pending_at_close) and
    // double-counts against refusedNoSignalId. emitEvReject's only caller is captureShadowEvReject, so every
    // ev_reject row in this buffer was counted as a C1 attempt.
    return row.proof_type === 'ev_reject' ? 'C1' : null;
  }
  return null;
}

function chargeOutcome(table: string, rows: ArchiveRow[], kind: 'written' | ArchiveLossCause): void {
  for (const row of rows) {
    const site = siteOfRow(table, row);
    if (!site) continue;
    const m = rowMinute(row);
    if (m === null) continue;
    if (isClosed(m)) {
      lateOutcomes++;
      continue;
    }
    const c = countersFor(m, site);
    if (kind === 'written') c.written++;
    else if (kind === 'overflow') c.lostOverflow++;
    else c.lostFlush++;
  }
}

function ensureOutcomeListeners(): void {
  if (listenersRegistered) return;
  for (const table of [SIGNAL_EVAL_TABLE, EVIDENCE_TABLE]) {
    registerArchiveOutcomeListener(table, {
      written: (rows) => chargeOutcome(table, rows, 'written'),
      lost: (rows, cause) => chargeOutcome(table, rows, cause),
    });
  }
  listenersRegistered = true;
}

/** The epoch of the source that produced the refusal, for this class. Null (and counted) when the cache is cold. */
function epochFor(mode: RunMode, assetClass: string, c: MinuteCounters): number | null {
  try {
    return getCalibrationEpoch(mode, assetClass);
  } catch {
    c.epochUnavailable++;
    return null;
  }
}

/**
 * Record one refusal from site A0, A1 or B1. Synchronous, never throws. The archiver's own kill switch still governs;
 * a refusal it turns away is counted as kill-switch-off rather than lost silently.
 */
export function captureArchivedRefusal(input: ArchivedRefusalInput): RefusalCaptureStatus {
  try {
    ensureOutcomeListeners();
    const now = Date.now();
    const c = countersFor(minuteStart(now), input.site);
    c.attempted++;
    if (typeof input.signalId !== 'string' || input.signalId.length === 0) {
      c.refusedNoSignalId++;
      console.warn(
        `[B-NETEV-REFUSAL-INSTRUMENT][NO_SIGNAL_ID] site=${input.site} ${input.symbol} ${input.strategy} — refusal not recorded (cannot be joined)`,
      );
      return 'refused_no_signal_id';
    }
    if (typeof input.assetClass !== 'string' || input.assetClass.length === 0) {
      c.stampMissing++;
      console.warn(
        `[B-NETEV-REFUSAL-INSTRUMENT][STAMP_MISSING] site=${input.site} ${input.symbol} signalId=${input.signalId} — refusal not recorded (no asset-class stamp)`,
      );
      return 'stamp_missing';
    }
    const evaluationId = input.evaluationId ?? null;
    if (evaluationId === null) c.evaluationIdNull++;
    const status = archiveSignalEval({
      mode: input.mode,
      capturedAt: now,
      symbol: input.symbol,
      exchange: input.exchange,
      assetClass: input.assetClass,
      source: input.source,
      strategy: input.strategy,
      regimeLabel: input.regimeLabel,
      rejectStage: input.rejectStage,
      finalScore: input.finalScore,
      confidenceModulated: input.confidenceModulated,
      features: input.features,
      modulators: input.modulators,
      provenance: input.provenance,
      gateDecision: {
        ...(input.gateDetail ?? {}),
        signalId: input.signalId,
        refusal_site: input.site,
        evaluation_id: evaluationId,
        net_ev: input.netEv ?? null,
        net_ev_taker: input.netEvTaker ?? null,
        net_ev_maker: input.netEvMaker ?? null,
        fill_policy: input.fillPolicy ?? null,
        reason: input.reason,
        calibration_epoch: epochFor(input.mode, input.assetClass, c),
        source_pool: input.sourcePool ?? null,
        admission_basis: input.admissionBasis ?? null,
      },
    });
    if (status === 'enqueued') {
      c.enqueued++;
      return 'enqueued';
    }
    if (status === 'kill_switch_off') {
      c.killSwitchOff++;
      return 'kill_switch_off';
    }
    // 'pre_filter_off' cannot reach a refusal stage; 'not_enqueued' is the writer refusing the row: an unregistered
    // table, or (row 119 P7) any row offered after the shutdown drain closed the writer's intake.
    return 'not_enqueued';
  } catch (err) {
    console.error(
      `[B-NETEV-REFUSAL-INSTRUMENT][CAPTURE_ERROR] site=${input.site} ${input.symbol}: ${err instanceof Error ? err.message : String(err)}`,
    );
    return 'capture_error';
  }
}

/** Record the C1 refusal (the paper SHADOW net-EV backstop) in the evidence sink. Synchronous, never throws. */
export function captureShadowEvReject(input: ShadowEvRejectInput): RefusalCaptureStatus {
  try {
    ensureOutcomeListeners();
    const now = Date.now();
    const c = countersFor(minuteStart(now), 'C1');
    c.attempted++;
    // Step-4 C-1 (Langston 1579171070605529293): C1's EV_REJECT row existed before this batch and was written whether or
    // not the signal carried an id. Refusing it here would SUPPRESS a pre-existing durable record. So a missing id is
    // still COUNTED (the minute reads incomplete, the alarm survives) but the row is WRITTEN with signal_id NULL — which
    // also keeps it out of the outcome walk, because readShadowEvRejects filters `signal_id IS NOT NULL`.
    const hasSignalId = typeof input.signalId === 'string' && input.signalId.length > 0;
    if (!hasSignalId) {
      c.refusedNoSignalId++;
      console.warn(
        `[B-NETEV-REFUSAL-INSTRUMENT][NO_SIGNAL_ID] site=C1 ${input.symbol} ${input.strategy} — recorded with no signal id (not joinable, not graded)`,
      );
    }
    if (typeof input.assetClass !== 'string' || input.assetClass.length === 0) {
      c.stampMissing++;
      console.warn(
        `[B-NETEV-REFUSAL-INSTRUMENT][STAMP_MISSING] site=C1 ${input.symbol} signalId=${input.signalId} — refusal not recorded (no asset-class stamp)`,
      );
      return 'stamp_missing';
    }
    // 124b has no evaluation id at this site yet either: counted, as at the other three.
    c.evaluationIdNull++;
    const source: RunMode = input.mode === 'live' ? 'live' : 'paper_sim';
    const enqueued = emitEvReject(
      {
        symbol: input.symbol,
        strategy: input.strategy,
        assetClass: input.assetClass,
        regime: input.regime ?? null,
        sourcePool: input.sourcePool ?? null,
        mode: input.mode,
        signalId: hasSignalId ? (input.signalId as string) : null,
        calibrationEpoch: epochFor(source, input.assetClass, c),
        capturedAt: new Date(now),
        entryPrice: finitePositiveOrNull(input.entryPrice),
        stopPrice: finitePositiveOrNull(input.stopPrice),
        targetPrice: finitePositiveOrNull(input.targetPrice),
      },
      { chosenNetEv: input.chosenNetEv, rejectReason: input.rejectReason ?? null },
    );
    if (enqueued) {
      c.enqueued++;
      return hasSignalId ? 'enqueued' : 'recorded_no_signal_id';
    }
    return 'not_enqueued';
  } catch (err) {
    console.error(
      `[B-NETEV-REFUSAL-INSTRUMENT][CAPTURE_ERROR] site=C1 ${input.symbol}: ${err instanceof Error ? err.message : String(err)}`,
    );
    return 'capture_error';
  }
}

/** One ledger row, as written. Exported for the tests. */
export interface LedgerRow {
  minute_start: Date;
  site: RefusalSite;
  attempted: number;
  enqueued: number;
  written: number;
  lost_overflow: number;
  lost_flush: number;
  pending_at_close: number;
  refused_no_signal_id: number;
  evaluation_id_null: number;
  kill_switch_off: number;
  kill_switch_seen_off: boolean;
  stamp_missing: number;
  epoch_unavailable: number;
  partial_minute: boolean;
  complete: boolean;
}

/** Build the rows for one closed minute — one per site, zero-attempt sites included. Exported for the tests. */
export function buildLedgerRows(minuteMs: number): LedgerRow[] {
  const bySite = minutes.get(minuteMs);
  const partial =
    (ledgerStartedAtMs !== null && minuteMs < ledgerStartedAtMs) ||
    (shutdownAtMs !== null && minuteMs + MINUTE_MS > shutdownAtMs);
  const switchOff = killSwitchSeenOff.has(minuteMs);
  return REFUSAL_SITES.map((site) => {
    const c = bySite?.get(site) ?? emptyCounters();
    const pending = Math.max(0, c.enqueued - c.written - c.lostOverflow - c.lostFlush);
    const complete =
      !partial &&
      !switchOff &&
      pending === 0 &&
      c.lostOverflow === 0 &&
      c.lostFlush === 0 &&
      c.refusedNoSignalId === 0 &&
      c.stampMissing === 0 &&
      c.killSwitchOff === 0 &&
      c.written === c.attempted;
    return {
      minute_start: new Date(minuteMs),
      site,
      attempted: c.attempted,
      enqueued: c.enqueued,
      written: c.written,
      lost_overflow: c.lostOverflow,
      lost_flush: c.lostFlush,
      pending_at_close: pending,
      refused_no_signal_id: c.refusedNoSignalId,
      evaluation_id_null: c.evaluationIdNull,
      kill_switch_off: c.killSwitchOff,
      kill_switch_seen_off: switchOff,
      stamp_missing: c.stampMissing,
      epoch_unavailable: c.epochUnavailable,
      partial_minute: partial,
      complete,
    };
  });
}

async function writeLedgerRows(rows: LedgerRow[]): Promise<void> {
  const values = rows.map(
    (r) => sql`(${r.minute_start.toISOString()}::timestamptz, ${r.site}, ${r.attempted}, ${r.enqueued}, ${r.written},
      ${r.lost_overflow}, ${r.lost_flush}, ${r.pending_at_close}, ${r.refused_no_signal_id}, ${r.evaluation_id_null},
      ${r.kill_switch_off}, ${r.kill_switch_seen_off}, ${r.stamp_missing}, ${r.epoch_unavailable}, ${r.partial_minute},
      ${r.complete}, now())`,
  );
  await db.execute(sql`
    INSERT INTO ${sql.identifier(LEDGER_TABLE)}
      (minute_start, site, attempted, enqueued, written, lost_overflow, lost_flush, pending_at_close,
       refused_no_signal_id, evaluation_id_null, kill_switch_off, kill_switch_seen_off, stamp_missing,
       epoch_unavailable, partial_minute, complete, closed_at)
    VALUES ${sql.join(values, sql`, `)}
    ON CONFLICT (minute_start, site) DO NOTHING
  `);
}

/** Sample the kill switch for the current minute, then close and write every minute that is due. */
export function tickRefusalLedger(nowMs: number = Date.now()): void {
  try {
    if (nextMinuteToClose === null) return;
    if (!getArchiveConfig().signalEvalEnabled) killSwitchSeenOff.add(minuteStart(nowMs));
    const closeBefore = minuteStart(nowMs - CLOSE_GRACE_MS);
    const due: LedgerRow[] = [];
    let m: number = nextMinuteToClose;
    while (m < closeBefore) {
      due.push(...buildLedgerRows(m));
      minutes.delete(m);
      killSwitchSeenOff.delete(m);
      m += MINUTE_MS;
      nextMinuteToClose = m;
    }
    if (due.length === 0) return;
    writeLedgerRows(due)
      .then(() => {
        ledgerRowsWritten += due.length;
      })
      .catch((err) => {
        ledgerWriteFailures++;
        console.error(
          `[B-NETEV-REFUSAL-INSTRUMENT][LEDGER_WRITE_FAILED] ${due.length} ledger rows not written (those minutes will read as missing): ${err instanceof Error ? err.message : String(err)}`,
        );
      });
  } catch (err) {
    console.error(`[B-NETEV-REFUSAL-INSTRUMENT][LEDGER_TICK_ERROR] ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Start the ledger. The minute the process started in is written as `partial_minute` (attempts before start were not
 * seen). Idempotent. Called from the data-archive bootstrap after the writer is started.
 */
export function startRefusalCaptureLedger(nowMs: number = Date.now()): void {
  ensureOutcomeListeners();
  if (ledgerTimer) return;
  ledgerStartedAtMs = nowMs;
  // A refusal captured before the ledger started still gets its minute written (as partial), never dropped.
  let first = minuteStart(nowMs);
  for (const m of minutes.keys()) if (m < first) first = m;
  nextMinuteToClose = first;
  ledgerTimer = setInterval(() => tickRefusalLedger(), TICK_MS);
  if (typeof ledgerTimer.unref === 'function') ledgerTimer.unref();
}

export function stopRefusalCaptureLedger(): void {
  if (ledgerTimer) {
    clearInterval(ledgerTimer);
    ledgerTimer = null;
  }
}

/**
 * B-ARCHIVE-WRITER-LIFECYCLE row 119 P8: at shutdown, stop the tick and write every minute still open, the one the
 * process is stopping in as `partial_minute` (so no shutdown row can read complete: `partial_minute` is NOT NULL and the
 * table's complete check requires NOT partial_minute). Called after the B70 drain has reported its residue, so the lost
 * counts are in these rows. The insert is raced against `deadlineAt` and resolves on a miss, counting
 * `shutdownCloseMissed`. Never throws. Known limit: on a restart inside the same minute, this row is inserted first and
 * the new process's start-minute row for that minute is then a no-op under ON CONFLICT DO NOTHING; both read incomplete.
 */
export async function closeRefusalCaptureLedgerForShutdown(deadlineAt: number, nowMs: number = Date.now()): Promise<void> {
  try {
    stopRefusalCaptureLedger();
    if (nextMinuteToClose === null) return;
    shutdownAtMs = nowMs;
    const due: LedgerRow[] = [];
    const last = minuteStart(nowMs);
    let m: number = nextMinuteToClose;
    while (m <= last) {
      due.push(...buildLedgerRows(m));
      minutes.delete(m);
      killSwitchSeenOff.delete(m);
      m += MINUTE_MS;
      nextMinuteToClose = m;
    }
    if (due.length === 0) return;
    const write = writeLedgerRows(due).then(
      () => {
        ledgerRowsWritten += due.length;
      },
      (err) => {
        ledgerWriteFailures++;
        console.error(
          `[B-NETEV-REFUSAL-INSTRUMENT][LEDGER_WRITE_FAILED] shutdown close: ${due.length} ledger rows not written: ${err instanceof Error ? err.message : String(err)}`,
        );
      },
    );
    if ((await untilDeadline(write, deadlineAt)) === DEADLINE_REACHED) {
      shutdownCloseMissed++;
      console.error(`[B-NETEV-REFUSAL-INSTRUMENT][SHUTDOWN_CLOSE_MISSED] ${due.length} ledger rows still in flight at the deadline`);
    }
  } catch (err) {
    console.error(`[B-NETEV-REFUSAL-INSTRUMENT][SHUTDOWN_CLOSE_ERROR] ${err instanceof Error ? err.message : String(err)}`);
  }
}

export interface RefusalCaptureStats {
  ledgerRowsWritten: number;
  ledgerWriteFailures: number;
  /** Written/lost outcomes that arrived after their minute closed — counted here, not in the closed row. */
  lateOutcomes: number;
  openMinutes: number;
  /** Row 119 P8: shutdown closes whose insert did not settle inside its reserve. */
  shutdownCloseMissed: number;
}

export function getRefusalCaptureStats(): RefusalCaptureStats {
  return { ledgerRowsWritten, ledgerWriteFailures, lateOutcomes, openMinutes: minutes.size, shutdownCloseMissed };
}

/** Test-only: forget everything. The batch writer's own `_resetForTests` drops the listeners, so re-register. */
export function _resetRefusalCaptureForTests(): void {
  stopRefusalCaptureLedger();
  minutes.clear();
  killSwitchSeenOff.clear();
  ledgerStartedAtMs = null;
  nextMinuteToClose = null;
  listenersRegistered = false;
  ledgerWriteFailures = 0;
  ledgerRowsWritten = 0;
  lateOutcomes = 0;
  shutdownAtMs = null;
  shutdownCloseMissed = 0;
}
