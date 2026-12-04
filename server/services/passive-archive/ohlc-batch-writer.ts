/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B74 — OHLC Batch Writer (shared helper)
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * Buffers OHLC bar inserts and flushes in 5-second batches via a 2-slot
 * counting semaphore so passive archive cannot starve VTS / signal-orchestrator
 * / B73 hook DB writes.
 *
 * Per Langston cc-inbox #869 Q1: wrapper-layer semaphore (NOT Drizzle pool
 * config) — scoped, testable, no global side effects.
 *
 * Per Langston cc-inbox #869 claim challenge #3: 2-slot cap + 5s batches
 * leaves ample headroom for VTS / signal-orchestrator (which write at ~0.002/s).
 *
 * Reference: BATCH_74_SCOPE.md v1.1 + BATCH_74_PRE_AUDIT.md v1.1 §A.2 + §C.2
 * ═════════════════════════════════════════════════════════════════════════════
 */

import { sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db } from '../../db.js';
import {
  xstockSpotOhlc1m,
  xstockPerpOhlc1m,
  cryptoSpotOhlc1m,
  cryptoPerpOhlc1m,
  type InsertEquitySpotOhlc1m,
} from '../../../shared/schema.js';
import {
  isXstockAdmissionFailure,
  recordXstockWriterHandoff,
  repairPendingXstockCertificates,
  writeXstockProjectionAttempts,
} from './xstock-bar-availability.js';

const BATCH_FLUSH_INTERVAL_MS = 5_000;
const POOL_SLOT_TIMEOUT_MS = 5_000;
const MAX_CONCURRENT_INSERTS = 2;

// B69: "Universe" → "AssetClass" rename. The actively-archived asset classes
// map to their respective Drizzle table objects for routing inserts.
// P19-B-PERPFEED OBJ-2: crypto_perp joins the family (capture-only leg).
export type ArchiveAssetClass = 'xstock_spot' | 'xstock_perp' | 'crypto_spot' | 'crypto_perp';

/** @deprecated Use ArchiveAssetClass. Kept for transition period. */
export type Universe = ArchiveAssetClass;

// EXPORTED for the #704 fence (p19-perpfeed-ohlc-upsert-constraint-fence.test.ts): the fence
// derives its subject from THIS map so a newly added asset class is carried automatically.
export const tableForAssetClass = {
  xstock_spot: xstockSpotOhlc1m,
  xstock_perp: xstockPerpOhlc1m,
  crypto_spot: cryptoSpotOhlc1m,
  crypto_perp: cryptoPerpOhlc1m,
} as const satisfies Record<ArchiveAssetClass, unknown>;

/** The flush subject, DERIVED from the table map so it can never drift from it (#704 rider).
 *  A new asset class is TS-forced into the map above (and into `buffers`), so it is buffered
 *  and constraint-fenced automatically — a hardcoded flush list would leave it NEVER FLUSHED
 *  with the fence still green: the #704 defect one layer up. */
const ALL_ARCHIVE_CLASSES = Object.keys(tableForAssetClass) as ArchiveAssetClass[];

// ══ F-G-1 / OBJ-9 — #705's THREE CONSTRAINTS, WHICH THAT ISSUE ALREADY SPECIFIED ═══════════
// #705 (RUNNING_ISSUES:2744-2746) names them: separate transient from permanent, BOUND the
// buffer, and ALERT. Its own words: "the naive re-buffer against a permanent error would have
// grown the crypto_perp buffer unbounded for 15 hours — an OOM instead of a data gap… the #704
// failure produced 4,802 stderr lines and zero alerts."
//
// ⛔ WHY THE DROP IS WORTH FIXING AT ALL, since the counts are small: it is not the count, it is
// the SHAPE. `:108` empties the buffer BEFORE the try and the catch re-adds nothing, so ANY
// persistent error becomes permanent, total, per-flush loss. #704 is the proof — 368,841 bars,
// 0 rows landed, ~15 hours — and it cost nothing ONLY because that leg (`crypto_perp`, a futures leg
// polled over REST) was REST-replayable.
// #704 residual (b) states the boundary exactly: "acceptable for replayable REST bars and NOT
// for WS-only ones." The two WS legs (crypto_spot, xstock_spot) have NO re-fetch path at all.

/** Max rows held per class awaiting retry. Beyond this we shed OLDEST, say so, and raise the shed alert
 *  (B-ARCHIVE-NETWORK-RETRY). How many minutes of outage it covers per class, and what a full buffer costs
 *  in memory, are MEASURED in the System Impact Map's archived-bar writer entry — read them there; a
 *  figure written here would go stale. Shared by the ticker writer. */
export const RETRY_BUFFER_MAX = 50_000;

/**
 * TRANSIENT vs PERMANENT — the distinction #705 requires, and it is the one that decides
 * whether re-buffering helps or turns a data gap into an OOM.
 *
 * PERMANENT means the same rows will fail identically forever: a missing constraint, a missing
 * column, a bad type. #704 was exactly this, and re-buffering it would have grown the buffer for
 * 15 hours. Those rows are DROPPED and an alert is raised — the drop is the correct action; the
 * silence was the defect.
 *
 * TRANSIENT means the same rows would likely succeed on a later attempt: a deadlock, a pool-slot
 * timeout, a dropped connection. Those are retried.
 *
 * ⚠️ UNKNOWN ERRORS ARE TREATED AS PERMANENT, deliberately. The opposite default retries an
 * unrecognised permanent fault forever, which is the OOM #705 warns about. A wrongly-dropped
 * transient batch costs one flush window; a wrongly-retained permanent one costs the process.
 *
 * B-ARCHIVE-NETWORK-RETRY (#705, Kyle KD-97, Langston-ruled): THE NETWORK FAMILY IS TRANSIENT.
 * In the 2026-11-16 outage (Supabase refused staging's address for ~60 min) every writer except the
 * xStock spot bars classed `connect ECONNREFUSED …:5432` as unknown → PERMANENT and dropped up to
 * 132,466 rows. A refused / unreachable / temporarily-unresolvable database cannot be specific to the
 * rows, so retrying is the right answer, and the bound below (`RETRY_BUFFER_MAX`) plus the shed alert
 * answer the OOM the permanent default guards against.
 *   • `ECONNREFUSED`, `EHOSTUNREACH`, `ENETUNREACH`, `EAI_AGAIN` are PRE-CONNECT: nothing reached the
 *     database, so the retry is clean.
 *   • `ECONNRESET`, `ETIMEDOUT` were already transient by message; the code test carries them too.
 *     They can arrive MID-STATEMENT, after an earlier chunk committed — an exposure that already existed
 *     through their message arms, carried by `#1032` (the ticker writer re-inserts committed chunks).
 *     `ECONNREFUSED` is a CONNECT-time failure, so its dominant shape fails before any chunk commits; the
 *     mid-flush duplication belongs mostly to the pre-existing `connection terminated` / `econnreset` arms
 *     (HYPOTHESIS — the chunk-boundary rate is not measured; Langston, Step 4). A re-inserted ticker chunk
 *     lands as SILENT DUPLICATE rows, not a unique violation: the ticker tables' key is
 *     `(captured_at, symbol, id)` with `id` a bigserial (`2026-04-22-initial-schema.sql:10771`), whereas the
 *     bar tables carry `UNIQUE (symbol, interval_begin)` (`:10563`). Whether duplicates bias readers is `#1032`'s.
 *   • ⛔ `ENOTFOUND` STAYS PERMANENT (a wrong host after a config change fails forever). That is why no arm
 *     matches the `getaddrinfo` prefix: Node writes `getaddrinfo ENOTFOUND <host>` and
 *     `getaddrinfo EAI_AGAIN <host>`, so a prefix arm would flip the one code kept permanent.
 *   • ⚠️ THE CODE IS READ, NOT ONLY THE MESSAGE. A connect to a host with more than one address arrives
 *     as an `AggregateError` with `code` set and an EMPTY message (Node's default `autoSelectFamily`,
 *     which pg inherits). Latent today — the database host resolves to one address — and live the
 *     first hour it gains a second. The inner `errors[]` codes are read as well.
 */
export const TRANSIENT_NETWORK_CODES: ReadonlySet<string> = new Set([
  'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN', 'ECONNRESET', 'ETIMEDOUT',
]);

function errorCodes(err: unknown): string[] {
  if (err == null || typeof err !== 'object') return [];
  const out: string[] = [];
  const code = (err as { code?: unknown }).code;
  if (typeof code === 'string') out.push(code);
  const inner = (err as { errors?: unknown }).errors;
  if (Array.isArray(inner)) {
    for (const e of inner) {
      const c = e != null && typeof e === 'object' ? (e as { code?: unknown }).code : undefined;
      if (typeof c === 'string') out.push(c);
    }
  }
  return out;
}

export function isTransientWriteError(err: unknown): boolean {
  const m = (err instanceof Error ? err.message : String(err)).toLowerCase();
  // ⛔ NOT a bare `timeout` substring. Postgres emits "canceling statement due to statement
  // timeout" for a write that is PERMANENTLY too slow — a missing index, a bloated partition —
  // and that is message-indistinguishable from a transient one. A bare match would retry it
  // forever on the branch that raises NO ALERT, which is #704's exact signature: loud on stderr,
  // silent everywhere anyone looks. Match the transient timeouts specifically instead.
  if (m.includes('statement timeout') || m.includes('canceling statement')) return false;
  if (errorCodes(err).some((c) => TRANSIENT_NETWORK_CODES.has(c))) return true;
  return m.includes('deadlock')
    || m.includes('pool slot timeout')
    // B-DB-POOL-GUARD P3 C1 (Langston): pg-pool 3.7.0's own acquire-timeout text (index.js:205), now reachable
    // because the app pool sets connectionTimeoutMillis. 'pool slot timeout' matches only this writer's 5 s guard.
    || m.includes('timeout exceeded when trying to connect')
    || m.includes('connection terminated')
    || m.includes('connection reset')
    || m.includes('econnreset')
    || m.includes('etimedout')
    || m.includes('too many clients')
    // B-ARCHIVE-NETWORK-RETRY: the pre-connect network family, for errors that arrive as text.
    // ⛔ Never `getaddrinfo` (see the docblock): `enotfound` must stay permanent.
    || m.includes('econnrefused')
    || m.includes('ehostunreach')
    || m.includes('enetunreach')
    || m.includes('eai_again');
}

/** How long a raised alert suppresses the next one for the same writer:class. */
export const ALERT_RE_ARM_MS = 6 * 60 * 60 * 1000;

/**
 * ⛔⛔ BLOCKER-11: A LATCH THAT NEVER CLEARS DEFEATS THE RE-ARM THE `dedupe_key` COMMENT PROMISES.
 * It read *"resolving it deliberately re-arms the warning rather than muting it for good"* — TRUE
 * at `addAlert`, and FALSE in-process, because this map was set once and never cleared. An operator
 * who resolved the alert got SILENCE while the permanent fault kept dropping rows — on the ticker
 * leg, unrecoverably — until a restart. A mechanism claim contradicted by code two functions up,
 * inside the change whose entire point is visibility. Langston, at the ref.
 * ⇒ Two ways it clears, and both are needed:
 *   • a SUCCESSFUL flush for that writer:class clears it immediately (the fault is over, so the
 *     next occurrence is genuinely new); and
 *   • it expires after `ALERT_RE_ARM_MS`, so a fault that PERSISTS re-announces itself on a
 *     bounded cadence instead of once per process lifetime.
 * ⚠️ It is still a suppressor, not a guarantee: between a resolve and the next expiry the operator
 * sees nothing. Bounding the silence is the fix available here; removing it would re-create the
 * per-flush flood this exists to prevent.
 * One alert per WRITER:CLASS per window — a per-flush alert would be its own flood.
 * ⚠️ The key is `ohlc:crypto_spot`, NOT an `ArchiveAssetClass`. It was typed as one and reached by
 * an `as ArchiveAssetClass` cast, so the type asserted something false and the comment above it
 * said "per class" while the code was per writer-and-class. Langston, at the ref. Typing it as a
 * plain string map removes the cast AND makes the two writers' latches visibly independent —
 * which is the behaviour we want: OHLC failing must not silence the ticker leg.
 */
const _permanentAlerted: Record<string, number> = {};
let _xstockBufferFailStopAlerted = false;

// ══ B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183; Langston Step-2 PROCEED, pre-audit §10 C-5..C-12) ══════
// Before this batch a bound refusal set an archiver-side latch that skipped EVERY later OHLC frame
// until a process restart. The bound itself is checked per frame and is memoryless, so the latch was
// the only thing keeping intake shut after the writer recovered. Intake now re-opens on the first frame
// the writer accepts again; what the latch used to make durable — "this interruption happened" — moves
// into an EPISODE RECORD and a page that resolves itself with that record as evidence.

/** The machine actor that resolves the fail-stop page (`ALERT_ACTORS`, C-7). */
export const XSTOCK_INTAKE_ACTOR = 'xstock-intake-writer';
/** The fail-stop page's dedupe key — the same key the page has always used. */
export const XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY = 'xstock-bar-availability-buffer-fail-stop';
/** How long intake must stay open, with no further refusal, before the episode is closed and its page
 *  resolved. A refusal inside this window continues the SAME episode — no fresh page (C-5: no hysteresis
 *  on the bound itself; this window only decides when one interruption has ended). */
export const XSTOCK_INTAKE_EPISODE_SETTLE_MS = 5 * 60_000;
/** The per-frame refusal log is throttled to the first refusal plus one line per this interval (C-8). */
export const XSTOCK_INTAKE_REFUSAL_LOG_EVERY_MS = 60_000;

/** What `bufferOhlcBar` did with a frame. Only `accepted` means the frame is held for the writer. */
export type OhlcIntakeOutcome = 'accepted' | 'bound' | 'shutdown';

/**
 * xStock intake outcome counters (C-9: every term kept writer-side; the archiver reports through the two
 * note functions below, because the writer cannot import archiver state without a cycle).
 * Identity, checked and LOGGED at handoff — never thrown (the existing handoff identity throws, and a new
 * throw arm here would turn a counting slip into a refused shutdown):
 *   delivered = acceptedInputFrames + guardRejected + refusedAtBound + refusedShutdown
 * `droppedPermanent` counts accepted frames later dropped by a PERMANENT flush error; it is a disposal
 * of already-accepted frames, so it sits outside the intake identity.
 */
const xstockIntakeOutcomes = {
  delivered: 0,
  guardRejected: 0,
  refusedAtBound: 0,
  refusedShutdown: 0,
  droppedPermanent: 0,
};

export function getXstockIntakeOutcomes(): Readonly<typeof xstockIntakeOutcomes> {
  return { ...xstockIntakeOutcomes };
}

/** The archiver parsed an xStock OHLC frame and is about to judge it. */
export function noteXstockFrameDelivered(): void {
  xstockIntakeOutcomes.delivered++;
}

/** The archiver's frame guard rejected an xStock OHLC frame before it reached the writer. */
export function noteXstockGuardReject(): void {
  xstockIntakeOutcomes.guardRejected++;
}

type XstockFrameRef = { symbol: string; intervalBegin: string };

interface XstockIntakeEpisode {
  startedAt: Date;
  refused: number;
  droppedPermanent: number;
  first: XstockFrameRef | null;
  last: XstockFrameRef | null;
  /** When intake accepted a frame again after the last refusal; null while still refusing. */
  reopenedAt: number | null;
  lastLogAt: number;
  loggedRefused: number;
}

let xstockIntakeEpisode: XstockIntakeEpisode | null = null;
let xstockEpisodeSettling = false;

function frameRefOf(row: InsertEquitySpotOhlc1m): XstockFrameRef {
  const ib = (row as { intervalBegin?: unknown }).intervalBegin;
  return {
    symbol: String((row as { symbol?: unknown }).symbol ?? ''),
    intervalBegin: ib instanceof Date ? ib.toISOString() : String(ib ?? ''),
  };
}

function openOrContinueXstockEpisode(now: number): XstockIntakeEpisode {
  if (!xstockIntakeEpisode) {
    xstockIntakeEpisode = {
      startedAt: new Date(now),
      refused: 0,
      droppedPermanent: 0,
      first: null,
      last: null,
      reopenedAt: null,
      lastLogAt: 0,
      loggedRefused: 0,
    };
  } else {
    // A refusal inside the settle window is the SAME interruption (C-5): no new episode, no new page.
    xstockIntakeEpisode.reopenedAt = null;
  }
  return xstockIntakeEpisode;
}

/** Record one frame refused at the bound, and log it under the C-8 throttle. */
function recordXstockBoundRefusal(row: InsertEquitySpotOhlc1m): void {
  const now = Date.now();
  const ep = openOrContinueXstockEpisode(now);
  const ref = frameRefOf(row);
  ep.refused++;
  if (!ep.first) ep.first = ref;
  ep.last = ref;
  if (ep.lastLogAt === 0 || now - ep.lastLogAt >= XSTOCK_INTAKE_REFUSAL_LOG_EVERY_MS) {
    const since = ep.refused - ep.loggedRefused;
    console.error(
      `[B-XSTOCK-INTAKE-SELF-RECOVERY][REFUSING] xStock buffer at its ${RETRY_BUFFER_MAX}-frame bound; `
      + `${ep.refused} frame(s) refused this episode (${since} since the last line), last ${ref.symbol} `
      + `${ref.intervalBegin}. Previously accepted frames are kept; intake re-opens by itself when the writer drains.`,
    );
    ep.lastLogAt = now;
    ep.loggedRefused = ep.refused;
  }
}

/** The bound page was raised from the flush path (over-bound branch) rather than at intake. */
function noteXstockEpisodeFromFlush(): void {
  openOrContinueXstockEpisode(Date.now());
}

/** Intake is open again. If an episode is open and still refusing, it has now re-opened. */
function noteXstockIntakeReopened(): void {
  if (xstockIntakeEpisode && xstockIntakeEpisode.reopenedAt === null) {
    xstockIntakeEpisode.reopenedAt = Date.now();
  }
}

/**
 * C-14 (Langston, Step 4): the END of an interruption is witnessed by the DRAIN, not only by the next frame.
 * The bound is memoryless, so once a flush has taken the buffer below it the next frame is accepted by
 * construction. Stamping here means a recovery inside a quiet market (an xStock weekend) settles and resolves
 * its page on time, instead of holding a critical row — whose body says the writer has not recovered — until
 * the first frame of the next session. Both conditions are checked explicitly rather than inferred from the
 * call site: intake must be accepting (not shut for shutdown) and the buffer must be under the bound.
 */
function noteXstockIntakeOpenAfterDrain(): void {
  if (xstockIntakeAccepting && buffers.xstock_spot.length < RETRY_BUFFER_MAX) noteXstockIntakeReopened();
}

function xstockEpisodeEvidence(ep: XstockIntakeEpisode, endedAt: Date): string {
  const f = ep.first ? `${ep.first.symbol}@${ep.first.intervalBegin}` : 'none';
  const l = ep.last ? `${ep.last.symbol}@${ep.last.intervalBegin}` : 'none';
  return `B-XSTOCK-INTAKE-SELF-RECOVERY §10 C-7 server/services/passive-archive/ohlc-batch-writer.ts settleXstockIntakeEpisode `
    + `episode ${ep.startedAt.toISOString()}..${endedAt.toISOString()} refused=${ep.refused} `
    + `droppedPermanent=${ep.droppedPermanent} first=${f} last=${l}`;
}

/**
 * Close the episode once intake has stayed open for the settle window: resolve the fail-stop page with the
 * episode record as evidence (machine actor, transport `engine`, C-7), log the summary (C-8), and re-arm
 * the page latch. Single-flight. If the resolve throws, the episode is kept and the next tick retries —
 * the page is never silently left behind. Runs from the writer's flush timer.
 */
export async function settleXstockIntakeEpisode(now: number = Date.now()): Promise<boolean> {
  const ep = xstockIntakeEpisode;
  if (!ep || ep.reopenedAt === null || now - ep.reopenedAt < XSTOCK_INTAKE_EPISODE_SETTLE_MS) return false;
  if (xstockEpisodeSettling) return false;
  xstockEpisodeSettling = true;
  try {
    const endedAt = new Date(ep.reopenedAt);
    const evidence = xstockEpisodeEvidence(ep, endedAt);
    const { resolveAlertsByDedupeKey } = await import('../system-alerts.js');
    const resolved = await resolveAlertsByDedupeKey(
      XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY, XSTOCK_INTAKE_ACTOR, evidence, 'engine',
    );
    // A refusal that arrived while the resolve was in flight re-opened the same episode; keep it, and raise
    // the page again UNCONDITIONALLY (C-13, Langston Step 4). `resolveAlertsByDedupeKey` resolves every
    // non-resolved row on the key, so once it returns NO active page exists on it — whether it resolved one
    // row or none (none = the page was hand-resolved during the interruption, or its raise failed). Gating
    // the re-raise on `resolved.length > 0` would leave the latch armed in exactly the pageless case, and
    // the rest of the interruption would run with no page. The dedupe key admits a fresh row.
    if (xstockIntakeEpisode !== ep || ep.reopenedAt === null) {
      _xstockBufferFailStopAlerted = false;
      void alertXstockBufferFailStop();
      return false;
    }
    console.error(
      `[B-XSTOCK-INTAKE-SELF-RECOVERY][EPISODE-CLOSED] ${evidence}; resolved ${resolved.length} page row(s)`,
    );
    xstockIntakeEpisode = null;
    _xstockBufferFailStopAlerted = false;
    return true;
  } catch (error) {
    console.error(
      '[B-XSTOCK-INTAKE-SELF-RECOVERY] FAILED TO CLOSE intake episode; will retry next tick:',
      error instanceof Error ? error.message : error,
    );
    return false;
  } finally {
    xstockEpisodeSettling = false;
  }
}

/** TEST SEAM — the current episode, read-only. */
export function _getXstockIntakeEpisodeForTest(): Readonly<XstockIntakeEpisode> | null {
  return xstockIntakeEpisode ? { ...xstockIntakeEpisode } : null;
}

/** TEST SEAM — reset the intake counters and the episode. */
export function _resetXstockIntakeStateForTest(): void {
  for (const k of Object.keys(xstockIntakeOutcomes) as (keyof typeof xstockIntakeOutcomes)[]) {
    xstockIntakeOutcomes[k] = 0;
  }
  xstockIntakeEpisode = null;
  xstockEpisodeSettling = false;
  _xstockBufferFailStopAlerted = false;
}

/**
 * R5d (B-XSTOCK-BAR-AVAILABILITY, Langston-approved 2026-11-04): on the xStock lane a server
 * statement timeout in the PROJECTION phase is retained and retried under the SAME flush ID.
 * #705's rule (a statement timeout is permanent) rests on "a wrongly-dropped transient batch costs
 * one flush window". On this lane that is false: the admission stores only the population hash, so
 * the in-memory snapshot is the only copy of the payload, and the projection is the only OHLC writer
 * for xstock_spot. A drop loses the bars and leaves an orphan admission that makes the writer
 * handoff refuse. The retry is safe because `apply_xstock_bar_revision_flush` is idempotent per
 * flush ID (it returns the saved event set once a completion exists), and it is bounded: the
 * 50,000-frame fail-stop refuses intake, and the stuck-flush alert below names the flush ID.
 * Every other class, and every other error, keeps #705's rule.
 * ⛔ COUPLED TO R5 (Langston; restated at B-DB-POOL-GUARD P3 C2, 2026-11-07): since P3 the POOL itself sets a
 * server-side `statement_timeout` (25 s, `server/db.ts`), so a server cancel no longer depends on the SET LOCAL
 * alone. The binding condition is now: `XSTOCK_TX_STATEMENT_TIMEOUT_MS` (xstock-bar-availability.ts) stays BELOW
 * the pool's `statement_timeout`, so the xStock transaction's own, shorter bound is the one that fires. The
 * pool bound in turn stays below the 30 s client `query_timeout` (invariant at `POOL_CONFIG`).
 */
export function isXstockProjectionRetryable(assetClass: ArchiveAssetClass, err: unknown): boolean {
  if (assetClass !== 'xstock_spot') return false;
  const m = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return m.includes('canceling statement due to statement timeout');
}

/** Consecutive failures of ONE xStock flush ID (Langston R5d condition 1). */
export const XSTOCK_STUCK_FLUSH_ALERT_AT = 12;
let xstockFlushFailures: { flushId: string; count: number; alerted: boolean } | null = null;

function recordXstockFlushFailure(flushId: string | undefined, detail: string): void {
  if (!flushId) return;
  xstockFlushFailures = xstockFlushFailures?.flushId === flushId
    ? { ...xstockFlushFailures, count: xstockFlushFailures.count + 1 }
    : { flushId, count: 1, alerted: false };
  // `>=` with a claim flag, not `===` on the count: if the raise fails, the claim is released
  // and the next failure of the same flush ID tries again (Langston R5d r2; same rule as the
  // fail-stop latch and `_permanentAlerted` below).
  if (xstockFlushFailures.count >= XSTOCK_STUCK_FLUSH_ALERT_AT && !xstockFlushFailures.alerted) {
    xstockFlushFailures.alerted = true;
    void alertXstockStuckFlush(flushId, xstockFlushFailures.count, detail);
  }
}

function clearXstockFlushFailures(): void {
  xstockFlushFailures = null;
  // The fail-stop latch had no clear-on-success (Langston R5d condition 1): a later fail-stop in
  // the same process would have been silent. B-XSTOCK-INTAKE-SELF-RECOVERY: while an intake episode
  // is open the latch belongs to it — a flush success mid-episode is not the end of the interruption,
  // and clearing here would page a second time for the same one (C-5). The episode's close
  // (`settleXstockIntakeEpisode`) clears it instead; with no episode open the old rule stands.
  if (!xstockIntakeEpisode) _xstockBufferFailStopAlerted = false;
}

async function alertXstockStuckFlush(flushId: string, count: number, detail: string): Promise<void> {
  try {
    const { addAlert } = await import('../system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'xStock bar flush failing repeatedly under one flush ID',
      body: `xStock flush ${flushId} has failed ${count} consecutive times and is still being retried `
        + `with its snapshot retained. A slow database recovers on its own; a flush that can never `
        + `complete keeps failing and the buffer grows toward the ${RETRY_BUFFER_MAX}-frame fail-stop. `
        + `Read the error log for this flush ID. Last error: ${detail.slice(0, 300)}`,
      metadata: {
        assetClass: 'xstock_spot',
        flushId,
        consecutiveFailures: count,
        source: 'ohlc-batch-writer',
        batch: 'B-XSTOCK-BAR-AVAILABILITY',
      },
      dedupe_key: `xstock-bar-availability-flush-stuck:${flushId}`,
    });
  } catch (error) {
    // RELEASE THE CLAIM: the alert never got out, so the next failure of this flush must try again.
    if (xstockFlushFailures?.flushId === flushId) xstockFlushFailures.alerted = false;
    console.error(
      '[B-XSTOCK-BAR-AVAILABILITY] FAILED TO RAISE stuck-flush alert:',
      error instanceof Error ? error.message : error,
    );
  }
}

async function alertXstockBufferFailStop(): Promise<void> {
  if (_xstockBufferFailStopAlerted) return;
  _xstockBufferFailStopAlerted = true;
  try {
    const { addAlert } = await import('../system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'critical',
      title: 'xStock archive intake fail-stopped at retry-buffer bound',
      body: `The xStock OHLC buffer reached its ${RETRY_BUFFER_MAX}-frame hard bound while a flush was unresolved. `
        + `New OHLC frames are refused while the buffer is full; every previously accepted frame remains buffered, `
        + `and the xStock ticker lane stays live for active exits. No restart is needed: intake re-opens by itself `
        + `as soon as a flush drains the buffer below its bound, and this page resolves itself after intake `
        + `has stayed open for ${XSTOCK_INTAKE_EPISODE_SETTLE_MS / 60_000} minutes, with the episode record (refused `
        + `count, first and last refused bar, start and end) as its evidence. The refused bars are a counted gap, not a `
        + `silent one. The Step 9 venue-session continuity check fails a session whose saved revisions stop for more `
        + `than 60 seconds, and an unresolved flush long enough to fill this buffer has already stopped them for far `
        + `longer, so that session fails the check; the refused bars themselves are counted only in the episode record. `
        + `If this page stays active, `
        + `the writer has not recovered — read the error log for the flush failure.`,
      metadata: {
        assetClass: 'xstock_spot',
        bufferRows: RETRY_BUFFER_MAX,
        source: 'ohlc-batch-writer',
        batch: 'B-XSTOCK-INTAKE-SELF-RECOVERY',
        selfResolves: true,
        settleMs: XSTOCK_INTAKE_EPISODE_SETTLE_MS,
      },
      dedupe_key: XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY,
    });
  } catch (error) {
    _xstockBufferFailStopAlerted = false;
    console.error(
      '[B-XSTOCK-BAR-AVAILABILITY] FAILED TO RAISE xStock buffer fail-stop alert:',
      error instanceof Error ? error.message : error,
    );
  }
}

/** Clear the latch for one writer:class — called when a flush SUCCEEDS, so a fault that is over
 *  does not silence the next, genuinely new one. */
export function clearPermanentAlertLatch(writer: 'ohlc' | 'ticker', assetClass: ArchiveAssetClass): void {
  delete _permanentAlerted[`${writer}:${assetClass}`];
}

export async function alertPermanentWriteFailure(writer: 'ohlc' | 'ticker', assetClass: ArchiveAssetClass, detail: string, dropped: number): Promise<void> {
  const _latchKey = `${writer}:${assetClass}`;
  const _last = _permanentAlerted[_latchKey];
  if (_last != null && Date.now() - _last < ALERT_RE_ARM_MS) return;
  // ⛔ CLAIM THE LATCH SYNCHRONOUSLY, BEFORE THE FIRST `await`. This call is fire-and-forget, so
  // two flushes close together would BOTH pass the check above and BOTH raise if the latch were
  // only set after the write. Found by the CONTROL on the re-arm fence — the test asserting a
  // persisting fault raises once, which is the arm that stops "fix the latch" becoming "delete
  // the latch". ⚠️ It is released again in the catch below if the raise never got out, which is
  // the property the previous ordering existed to protect: a latch set on an alert that failed to
  // send burns the one-shot for nothing.
  _permanentAlerted[_latchKey] = Date.now();
  try {
    const lossScope = writer === 'ohlc' && assetClass === 'xstock_spot'
      ? `The atomic xStock projection did not report success; its durable admission remains as an orphan until repaired. `
      : `Up to ${dropped} rows dropped in this flush (chunks commit one at a time, so rows in chunks before the failing one may have landed). `;
    // ⛔ THE JSONL ALERT SYSTEM, NOT `storage.createSystemAlert`. My first version wrote to the
    // Postgres `system_alerts` table — a DIFFERENT system, served by a different route, which
    // the per-turn alert check does not read. `/var/log/dawntrader/system-alerts.jsonl` is the
    // one CLAUDE.md §10.5 has every session tail every turn, the one the dispatcher promotes and
    // the one the System Alerts page renders. An alert in the other store is an alert nobody
    // sees — which would have made this whole change ceremonial, since VISIBILITY is the entire
    // point: #704 produced 4,802 stderr lines and zero alerts, and ran 15 hours.
    // ⚠️ `category` must be an SSOT value — `addAlert` throws on an off-list one. 'breakage' is
    // the fit; 'critical' (my first choice) is a SEVERITY, not a category.
    const { addAlert } = await import('../system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'critical',
      title: `${writer.toUpperCase()} archive writer failing PERMANENTLY — ${assetClass}`,
      // B-OHLC-FRAME-GUARD P7 (#1028, A11): this read "every further flush for this class will fail the same
      // way until it is fixed" — refuted live (3,632 and 3,297 bars landed in the next two hours). Assert only
      // what ONE failed flush supports, and lead with the constraint an operator acts on (Langston, Step-4
      // FINDING-2): while this alert is unresolved it is NOT raised again.
      // F-G-1 reopen (Langston Step-4 condition 4): "UP TO". Both writers upsert in 1,000-row chunks that commit one
      // at a time, so a permanent failure on chunk k leaves chunks 1..k-1 LANDED. Asserting all N dropped is the
      // over-claim this batch exists to remove.
      body: `${lossScope}The error was classified permanent, so these rows were `
        + `discarded rather than retried, which lets the next flush for this class succeed if the fault was `
        + `specific to them. If the fault persists, later flushes drop their rows too, and this alert is NOT `
        + `raised again while it is unresolved: resolve it once the cause is fixed. After that, a fault that is `
        + `still there raises it again when the re-arm window passes, or sooner if a flush has succeeded in `
        + `between. This is the #704 shape: bars stop landing while stdout looks healthy, because success `
        + `logs to stdout and failure to stderr. Detail: ${detail}`,
      metadata: { assetClass, dropped, detail, source: `${writer}-batch-writer`, issue: '#705' },
      // ⛔ THE LATCH ABOVE DIES WITH THE PROCESS — so without this, every restart re-raises the
      // SAME permanent fault as a fresh alert, and a fault that survives restarts (which is what
      // "permanent" means) would produce one alert per restart forever. Langston's rider.
      // `addAlert` suppresses a duplicate only while an alert with this key is still UNRESOLVED,
      // so resolving it deliberately re-arms the warning rather than muting it for good.
      dedupe_key: `${writer}-writer-permanent-${assetClass}`,
    });
    // The claim above stands: the alert is out.
  } catch (e) {
    // ⛔ RELEASE THE CLAIM — the alert never got out, so the next failure must be allowed to try
    // again. This is the property the old "latch only after a successful raise" ordering was
    // protecting; claiming-then-releasing keeps it while also closing the two-flush race.
    delete _permanentAlerted[_latchKey];
    console.error(`[B74][batch-writer] ${assetClass} FAILED TO RAISE ALERT for permanent write failure:`,
      e instanceof Error ? e.message : e);
  }
}

// ══ B-ARCHIVE-NETWORK-RETRY OBJ-2 — A SHED AT THE CAP RAISES THE WRITER'S OWN ALERT ══════════════════
// A shed was stderr-only ("counted and logged", F-G-1). Langston (2026-11-16, #705): not loud enough —
// in the 11-16 outage the pool alerts fired inside 71 s and still did not say which class lost what, and
// `crypto_spot` (WebSocket-only) shed silently where `xstock_spot` bars fail-stop with an alert. The shed
// path is also reachable with no pool fault at all (`too many clients`, `deadlock`).
// SAME SHAPE AS `alertPermanentWriteFailure`, deliberately: a writer:class latch claimed before the raise,
// released if the raise throws, cleared by a successful flush, expiring at ALERT_RE_ARM_MS; and the
// store's dedupe (`addAlert`) suppresses a repeat while the row is unresolved.
// ⛔ POSTURE (C7): RESOLVE-ONLY, NEVER ACK, owner CC-A until a writer owner is named. While a shed row
// is unresolved the next shed on that class mints nothing, so an ack silences a class still shedding.
// The routing rule lives on `#705` and the System Impact Map's writer entry, where a triage reads it.

/** Whether a writer:class's rows can be rebuilt after a shed. Only the two futures BAR legs are re-fetched
 *  (the REST poller in `kraken-futures-archiver.ts`); every ticker class is a point-in-time snapshot and
 *  both spot bar classes are WebSocket-only. `ohlc:xstock_spot` never sheds (it fail-stops) and is absent. */
export const SHED_REFETCHABLE: Readonly<Record<string, boolean>> = {
  'ohlc:crypto_perp': true,
  'ohlc:xstock_perp': true,
  'ohlc:crypto_spot': false,
  'ticker:crypto_spot': false,
  'ticker:crypto_perp': false,
  'ticker:xstock_spot': false,
  'ticker:xstock_perp': false,
};

/** One shed alert per WRITER:CLASS per window — independent of the permanent-failure latch. */
const _shedAlerted: Record<string, number> = {};

/** Clear the shed latch for one writer:class — called when a flush SUCCEEDS. */
export function clearShedAlertLatch(writer: 'ohlc' | 'ticker', assetClass: ArchiveAssetClass): void {
  delete _shedAlerted[`${writer}:${assetClass}`];
}

export async function alertWriterShed(writer: 'ohlc' | 'ticker', assetClass: ArchiveAssetClass, shed: number, bufferLen: number): Promise<void> {
  const _latchKey = `${writer}:${assetClass}`;
  const _last = _shedAlerted[_latchKey];
  if (_last != null && Date.now() - _last < ALERT_RE_ARM_MS) return;
  _shedAlerted[_latchKey] = Date.now();
  const refetchable = SHED_REFETCHABLE[_latchKey] === true;
  try {
    const { addAlert } = await import('../system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'critical',
      title: `${writer.toUpperCase()} archive writer SHEDDING rows at its buffer cap — ${assetClass}`,
      body: `The ${writer} writer's retry buffer for ${assetClass} reached its cap of ${RETRY_BUFFER_MAX} rows while `
        + `its writes kept failing with an error classed transient, and dropped the oldest ${shed} rows `
        + `(buffer now ${bufferLen}). ${refetchable
          ? 'This class is re-fetched by the futures REST poller, so the dropped bars can be refilled.'
          : 'This class has NO re-fetch path: the dropped rows are gone for good.'} `
        + `Further sheds on this class do NOT raise this alert again while it is unresolved. RESOLVE it (never `
        + `acknowledge it) once writes succeed; a later shed raises it again after that, or after the re-arm window. `
        + `How long each buffer can ride out an outage is measured in the System Impact Map's archived-bar writer `
        + `entry (B-ARCHIVE-NETWORK-RETRY). Owner CC-A until a writer owner is named.`,
      metadata: { assetClass, writer, shed, bufferLen, cap: RETRY_BUFFER_MAX, refetchable, source: `${writer}-batch-writer`, issue: '#705' },
      dedupe_key: `${writer}-writer-shed-${assetClass}`,
    });
  } catch (e) {
    delete _shedAlerted[_latchKey];
    console.error(`[B74][${writer === 'ohlc' ? 'batch-writer' : 'ticker-writer'}] ${assetClass} FAILED TO RAISE ALERT for a buffer shed:`,
      e instanceof Error ? e.message : e);
  }
}

/**
 * B-ARCHIVE-NETWORK-RETRY C-1 — the shutdown residue page. Called (and AWAITED) by the shutdown drain after
 * both writers' final flushes settle. It counts only rows RECEIVED AT OR BEFORE `markMs` (taken just before
 * the final flushes) that are still held: rows the final flush could not write, i.e. retry residue, which is
 * lost when the process exits. ⛔ NOT every row still in a buffer (Langston's re-gate, measured): the crypto
 * and futures feeds keep running through the ~2 s drain, so rows arriving after the mark are present on EVERY
 * clean shutdown; counting them would fire this critical page on every deploy, with a false cause, and the one
 * global key would then hide the real outage residue. Those late arrivals are a separate loss (`#705`).
 * The stamps: bars `arrivedAt` (set at `bufferOhlcBar`), ticker `capturedAt` (every producer).
 * Same posture as the shed alert: RESOLVE-ONLY, NEVER ACK, owner CC-A. It never throws, so it cannot block
 * shutdown. `ohlc:xstock_spot` is also refused by the xStock handoff check; it is counted here so the page is
 * complete.
 */
export async function alertShutdownResidue(markMs: number, tickerResidue: Record<ArchiveAssetClass, number>): Promise<void> {
  const residue: Record<string, number> = {};
  for (const c of ALL_ARCHIVE_CLASSES) {
    const held = buffers[c].filter((r) => {
      const a = (r as { arrivedAt?: unknown }).arrivedAt;
      return !(a instanceof Date) || a.getTime() <= markMs;
    }).length;
    if (held > 0) residue[`ohlc:${c}`] = held;
    const t = tickerResidue[c] ?? 0;
    if (t > 0) residue[`ticker:${c}`] = t;
  }
  const total = Object.values(residue).reduce((a, n) => a + n, 0);
  if (total === 0) return;
  const lost = Object.entries(residue).map(([k, n]) => `${k} ${n}${SHED_REFETCHABLE[k] === true ? ' (re-fetchable)' : ''}`).join(', ');
  console.error(`[B74][shutdown] ${total} archive rows still RETAINED at exit and lost with the process: ${lost}`);
  try {
    const { addAlert } = await import('../system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'critical',
      title: `Archive writers exited holding ${total} unwritten rows`,
      body: `The process shut down while the archive writers' buffers still held ${total} rows received before their `
        + `final flushes began, after those flushes (and any flush already running) finished — rows the writers were `
        + `retrying and could not write. Those rows are lost: ${lost}. Only the rows marked `
        + `re-fetchable can be refilled, by the futures REST poller. RESOLVE this alert (never acknowledge it) once `
        + `the cause is understood. Routing: the System Impact Map's archived-bar writer entry (B-ARCHIVE-NETWORK-RETRY). `
        + `Owner CC-A until a writer owner is named.`,
      metadata: { residue, total, mark: new Date(markMs).toISOString(), source: 'archive-shutdown-drain', issue: '#705' },
      dedupe_key: 'archive-writer-shutdown-residue',
    });
  } catch (e) {
    console.error('[B74][shutdown] FAILED TO RAISE the residue alert:', e instanceof Error ? e.message : e);
  }
}

// Buffers keyed by asset class so each archiver has independent flush behavior.
const buffers: Record<ArchiveAssetClass, InsertEquitySpotOhlc1m[]> = {
  xstock_spot: [],
  xstock_perp: [],
  crypto_spot: [],
  crypto_perp: [],
};

interface PendingXstockFlush {
  flushId: string;
  rawCount: number;
  rows: InsertEquitySpotOhlc1m[];
  bufferSuperseded: number;
}

// Retained across transient/ambiguous failures. New arrivals remain behind the
// reserved rawCount and belong to the next logical flush.
let pendingXstockFlush: PendingXstockFlush | null = null;
let xstockIntakeAccepting = true;

const xstockAvailabilityTelemetry = {
  acceptedInputFrames: 0,
  bufferSuperseded: 0,
  projectionAttempts: 0,
  repeatedPayloadAttempts: 0,
  appliedWinners: 0,
  rejectedOlderArrivals: 0,
  certifiedAttempts: 0,
  pendingRepairAttempts: 0,
};

export function getXstockAvailabilityWriterTelemetry(): Readonly<typeof xstockAvailabilityTelemetry> {
  return { ...xstockAvailabilityTelemetry };
}

// Counting semaphore (max 2 concurrent inserts across all 3 archivers)
let activeInserts = 0;
const waitQueue: Array<() => void> = [];

async function acquireSlot(): Promise<void> {
  if (activeInserts < MAX_CONCURRENT_INSERTS) {
    activeInserts++;
    return;
  }
  return new Promise<void>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      const idx = waitQueue.indexOf(resolveOnce);
      if (idx >= 0) waitQueue.splice(idx, 1);
      reject(new Error('ohlc-batch-writer: pool slot timeout (5s)'));
    }, POOL_SLOT_TIMEOUT_MS);

    let resolved = false;
    const resolveOnce = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeoutId);
      activeInserts++;
      resolve();
    };
    waitQueue.push(resolveOnce);
  });
}

function releaseSlot(): void {
  activeInserts--;
  const next = waitQueue.shift();
  if (next) next();
}

/**
 * Buffer a single OHLC bar for the given asset class. Flushed automatically.
 *
 * ⛔ F-G-1 reopen P3 (OBJ-9 ②) — THE ARRIVAL STAMP IS SET HERE, AT THE ONE CHOKEPOINT, AND NOWHERE
 * ELSE. `arrivedAt` is when THIS process received the bar; the upsert below refuses to let an
 * earlier arrival overwrite a later one. It is stamped here and not in the three producers
 * (`crypto-spot-archiver.ts:135`, `equity-spot-archiver.ts:121`, `kraken-futures-archiver.ts:124`)
 * because every producer payload is an `as any` cast: a producer that forgot the field would compile
 * clean, land NULL, and pass the guard's `IS NULL` arm — a guard that reads as installed while
 * protecting nothing. A producer cannot omit what it does not supply. (Langston, Step 2.)
 * The spread puts the stamp LAST, so a stray `arrivedAt` on a producer row cannot override it.
 */
export function bufferOhlcBar(assetClass: ArchiveAssetClass, row: InsertEquitySpotOhlc1m): OhlcIntakeOutcome {
  if (assetClass === 'xstock_spot' && !xstockIntakeAccepting) {
    xstockIntakeOutcomes.refusedShutdown++;
    return 'shutdown';
  }
  if (assetClass === 'xstock_spot' && buffers[assetClass].length >= RETRY_BUFFER_MAX) {
    // B-XSTOCK-INTAKE-SELF-RECOVERY: the bound is checked per frame and is memoryless. The refusal is
    // counted into the open episode and logged under the C-8 throttle; no previously accepted frame is
    // discarded, and the next frame is judged afresh — nothing latches intake shut.
    xstockIntakeOutcomes.refusedAtBound++;
    recordXstockBoundRefusal(row);
    void alertXstockBufferFailStop();
    return 'bound';
  }
  buffers[assetClass].push({ ...row, arrivedAt: new Date() });
  if (assetClass === 'xstock_spot') {
    xstockAvailabilityTelemetry.acceptedInputFrames++;
    noteXstockIntakeReopened();
  }
  return 'accepted';
}

/** ms since epoch of a row's arrival stamp; `-Infinity` when absent, so an unstamped row never beats a stamped one. */
function arrivalMs(row: InsertEquitySpotOhlc1m): number {
  const a = (row as { arrivedAt?: unknown }).arrivedAt;
  if (a instanceof Date) return a.getTime();
  if (a == null) return Number.NEGATIVE_INFINITY;
  const t = new Date(String(a)).getTime();
  return Number.isFinite(t) ? t : Number.NEGATIVE_INFINITY;
}

/**
 * One row per `(symbol, interval_begin)` — the one Postgres needs, because a single
 * `ON CONFLICT DO UPDATE` statement cannot touch the same row twice (B-NEW-35, 2026-05-20).
 *
 * ⛔ F-G-1 reopen P3 (OBJ-9 ②): the survivor is the LATEST ARRIVAL, TIES BROKEN BY LAST INSERTED.
 * B-NEW-35 kept the last row in buffer order because "the last write IS the latest WS update" —
 * true only while buffer order IS arrival order, which a retried batch used to break. ② said: do
 * not rely on preserving order. The tie-break is `>=`, so equal millisecond stamps keep today's
 * last-inserted semantics exactly; a strict `>` would silently flip them to first-wins (Langston
 * condition 2). Exported for the fence.
 */
export function dedupeLatestArrival(rawRows: InsertEquitySpotOhlc1m[]): InsertEquitySpotOhlc1m[] {
  const dedupedMap = new Map<string, InsertEquitySpotOhlc1m>();
  for (const row of rawRows) {
    const ts = (row as any).intervalBegin instanceof Date
      ? (row as any).intervalBegin.toISOString()
      : String((row as any).intervalBegin);
    const key = `${row.symbol}::${ts}`;
    const prev = dedupedMap.get(key);
    if (prev === undefined || arrivalMs(row) >= arrivalMs(prev)) dedupedMap.set(key, row);
  }
  return Array.from(dedupedMap.values());
}

export function dedupeLatestArrivalWithStats(rawRows: InsertEquitySpotOhlc1m[]): {
  rows: InsertEquitySpotOhlc1m[];
  bufferSuperseded: number;
} {
  const rows = dedupeLatestArrival(rawRows);
  return { rows, bufferSuperseded: rawRows.length - rows.length };
}

/**
 * ⛔ F-G-1 reopen P2 (OBJ-9, A2) — ONE FLUSH PER CLASS AT A TIME.
 * Two schedulers call the flush: the 5 s timer and the shutdown drain. Nothing stopped a second
 * flush of a class starting while the first was still waiting on a pool slot or writing, and two
 * overlapping flushes of one class are the process-local half of `#1031`. A call that finds a flush
 * in flight now returns THAT promise instead of starting another.
 */
const inFlight: Partial<Record<ArchiveAssetClass, Promise<void>>> = {};

/**
 * ⛔ Langston condition 3 — THE GUARD'S POSITIVE CONTROL. Counts the calls that were coalesced into
 * an in-flight flush. A guard that was never installed and a guard that was never exercised are
 * equally silent (`#661` leg 3), so no absence of overlap may be claimed until this is non-zero on
 * at least one class. Published on every successful upsert line and via the getter below.
 */
const coalescedFlushes: Record<ArchiveAssetClass, number> = {
  xstock_spot: 0,
  xstock_perp: 0,
  crypto_spot: 0,
  crypto_perp: 0,
};

/** The per-class coalesced-flush counts since process start (a copy). */
export function getOhlcWriterCoalescedFlushes(): Record<ArchiveAssetClass, number> {
  return { ...coalescedFlushes };
}

/** Flush a single asset class buffer. Called by the periodic timer or on shutdown. */
export function flushAssetClass(assetClass: ArchiveAssetClass): Promise<void> {
  const running = inFlight[assetClass];
  if (running) {
    coalescedFlushes[assetClass]++;
    return running;
  }
  const p: Promise<void> = doFlushAssetClass(assetClass).finally(() => {
    if (inFlight[assetClass] === p) delete inFlight[assetClass];
  });
  inFlight[assetClass] = p;
  return p;
}

/**
 * The chunked upsert, with the arrival guard. Exported so the integration fence can drive the REAL
 * SQL with explicit arrival stamps — the cross-process case (a deploy overlaps two processes) cannot
 * be produced through `bufferOhlcBar`, which always stamps now.
 */
export async function upsertOhlcRows(
  assetClass: ArchiveAssetClass,
  rows: InsertEquitySpotOhlc1m[],
  xstockPopulation?: { acceptedInputFrames: number; bufferSuperseded: number; flushId?: string },
): Promise<void> {
  const CHUNK_SIZE = 1000;
  if (assetClass === 'xstock_spot') {
    const population = xstockPopulation ?? {
      acceptedInputFrames: rows.length,
      bufferSuperseded: 0,
    };
    if (population.acceptedInputFrames - population.bufferSuperseded !== rows.length) {
      throw new Error(
        `[B-XSTOCK-BAR-AVAILABILITY] flush population does not reconcile `
        + `(accepted=${population.acceptedInputFrames}, superseded=${population.bufferSuperseded}, `
        + `attempts=${rows.length})`,
      );
    }
    // xStock binds one JSONB parameter, so the generic multi-value statement's
    // bind limit does not apply. Preserve one logical flush as one transaction
    // and one durable telemetry row.
    const result = await writeXstockProjectionAttempts(rows, population);
    xstockAvailabilityTelemetry.projectionAttempts += result.attempts.length;
    xstockAvailabilityTelemetry.repeatedPayloadAttempts += result.attempts
      .filter((attempt) => attempt.payloadRepeatedFromWinner).length;
    xstockAvailabilityTelemetry.appliedWinners += result.attempts
      .filter((attempt) => attempt.projectionApplied).length;
    xstockAvailabilityTelemetry.rejectedOlderArrivals += result.attempts
      .filter((attempt) => !attempt.projectionApplied).length;
    if (result.certification === 'certified') {
      xstockAvailabilityTelemetry.certifiedAttempts += result.certificates.length;
    } else {
      xstockAvailabilityTelemetry.pendingRepairAttempts += result.attempts.length;
    }
    return;
  }

  const table = tableForAssetClass[assetClass];
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const slice = rows.slice(i, i + CHUNK_SIZE);
    await db.insert(table as any).values(slice as any)
      .onConflictDoUpdate({
        target: [(table as any).symbol, (table as any).intervalBegin],
        set: {
          open:       sql`EXCLUDED.open`,
          high:       sql`EXCLUDED.high`,
          low:        sql`EXCLUDED.low`,
          close:      sql`EXCLUDED.close`,
          volume:     sql`EXCLUDED.volume`,
          vwap:       sql`EXCLUDED.vwap`,
          tradeCount: sql`EXCLUDED.trade_count`,
          capturedAt: sql`NOW()`,
          arrivedAt:  sql`EXCLUDED.arrived_at`,
        },
        // ⛔ F-G-1 reopen P3 — THE DATABASE-SIDE GUARD, AND WHY IT IS LOAD-BEARING AFTER P1 + P2.
        // P1 and P2 close the PROCESS-LOCAL overlap. A DEPLOY OVERLAPS TWO PROCESSES — the old one
        // draining its buffer while the new one flushes, two in-flight maps, no shared exclusion —
        // so only a guard in the database protects a fresher bar from an older arrival written
        // second. `<=` accepts an equal stamp (same bar re-offered); NULL on the stored row accepts
        // the first stamped write (every row written before this column existed).
        setWhere: sql`${(table as any).arrivedAt} IS NULL OR ${(table as any).arrivedAt} <= EXCLUDED.arrived_at`,
      });
  }
}

async function doFlushAssetClass(assetClass: ArchiveAssetClass): Promise<void> {
  const buf = buffers[assetClass];
  if (buf.length === 0) return;
  // ⛔ F-G-1 reopen P1 (OBJ-9 ①) — SNAPSHOT, WRITE, AND ONLY THEN REMOVE.
  // This read `buf.splice(0, buf.length)` BEFORE the write, and the transient catch put the rows
  // back with `unshift`. So while a flush was in flight its rows were in NO buffer, and a failed
  // flush re-queued them AHEAD of rows that arrived during it — the order-dependence ② forbids.
  // Now the first `n` rows stay where they are until the write succeeds. Rows that arrive during
  // the flush are pushed BEHIND them, so the front `n` are exactly the rows written: P2 guarantees
  // no second flush of this class can touch the front while this one is in flight.
  const existingXstockFlush = assetClass === 'xstock_spot' ? pendingXstockFlush : null;
  const n = existingXstockFlush?.rawCount ?? buf.length;
  const freshDedupe = existingXstockFlush
    ? null
    : dedupeLatestArrivalWithStats(buf.slice(0, n));
  const rows = existingXstockFlush?.rows ?? freshDedupe!.rows;
  const bufferSuperseded = existingXstockFlush?.bufferSuperseded ?? freshDedupe!.bufferSuperseded;
  const xstockFlushId = existingXstockFlush?.flushId
    ?? (assetClass === 'xstock_spot' ? randomUUID() : undefined);
  if (assetClass === 'xstock_spot' && !existingXstockFlush) {
    pendingXstockFlush = {
      flushId: xstockFlushId!,
      rawCount: n,
      rows,
      bufferSuperseded,
    };
    xstockAvailabilityTelemetry.bufferSuperseded += bufferSuperseded;
  }
  const flushStartedAt = Date.now();
  try {
    await acquireSlot();
    try {
      // Drizzle insert; PK includes auto-generated `id` so no realistic
      // conflict on the primary key. Partition routing is automatic via
      // PARTITION BY RANGE.
      // Cast to `any` per Langston cc-inbox #870 Q1: safe because all FOUR OHLC
      // tables share identical COLUMN shapes by design.
      // WARNING (#704): 'identical shape' means COLUMNS ONLY -- it does NOT cover
      // CONSTRAINTS, and this very sentence is the premise that let crypto_perp ship
      // without the UNIQUE (symbol, interval_begin) the ON CONFLICT below targets.
      //
      // CHUNKING: Postgres has a hard limit of 65,535 parameters per query.
      // OHLC row has ~12 columns → max 5,461 rows per single INSERT before
      // bind-message overflow. Use 1,000 rows per chunk for headroom.
      // Without chunking, the equity-perp REST initial poll backfilled
      // 20,000 historical bars at once → bind overflow → entire batch
      // dropped silently (B74.1 verification 2026-04-30).
      // B-NEW-35 (2026-05-19): UPSERT instead of plain INSERT to eliminate
      // the 18-56× row-per-minute duplication that was burning Supabase
      // disk-IO budget on writes AND blowing query timeouts on every
      // downstream read path (aggregator DISTINCT ON, snapshot pre-warm,
      // scanner per-cycle batched live overlay). Each Kraken WS bar-update
      // now refreshes the in-progress minute's row instead of inserting
      // a new row per tick. Latest WS update IS the correct cumulative
      // OHLCV for that minute per Kraken WS contract — `onConflictDoUpdate`
      // replaces evolving fields (open/high/low/close/volume/vwap/trade_count
      // + captured_at touch); preserves id/asset_class/exchange (invariants).
      //
      // Requires UNIQUE constraint on (symbol, interval_begin) per partitioned
      // table — added by Phase 2 migration. Phase 1 cleanup dedupes the
      // existing rows first; Phase 3 (this code change) deploys after both.
      //
      // Reference: B_NEW_35_SCOPE.md §2 + Langston Step 1 Q4 ACK.
      // F-G-1 reopen: the chunked upsert and its arrival guard now live in `upsertOhlcRows` above.
      await upsertOhlcRows(
        assetClass,
        rows,
        assetClass === 'xstock_spot'
          ? { acceptedInputFrames: n, bufferSuperseded, flushId: xstockFlushId }
          : undefined,
      );
      const availability = assetClass === 'xstock_spot'
        ? `, availability=${JSON.stringify(getXstockAvailabilityWriterTelemetry())}`
        : '';
      console.log(`[B74][batch-writer] ${assetClass} upserted ${rows.length} rows (coalesced=${coalescedFlushes[assetClass]}${availability})`);
    } finally {
      releaseSlot();
    }
    // P1: the write succeeded — NOW the snapshot leaves the buffer. Rows pushed during the flush
    // sit behind it and stay for the next one.
    buf.splice(0, n);
    if (assetClass === 'xstock_spot') {
      pendingXstockFlush = null;
      clearXstockFlushFailures();
      noteXstockIntakeOpenAfterDrain();
    }
    // BLOCKER-11: the fault is over, so the NEXT permanent failure is genuinely new and must
    // not be swallowed by a latch set hours ago.
    clearPermanentAlertLatch('ohlc', assetClass);
    clearShedAlertLatch('ohlc', assetClass);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const admissionUnconfirmed = assetClass === 'xstock_spot' && isXstockAdmissionFailure(err);
    const projectionRetryable = !admissionUnconfirmed && isXstockProjectionRetryable(assetClass, err);
    const elapsedMs = Date.now() - flushStartedAt;
    if (!admissionUnconfirmed && !projectionRetryable && !isTransientWriteError(err)) {
      // PERMANENT — do NOT re-buffer. Retrying rows that will fail identically forever is the
      // OOM #705 warns about, and #704 is the measured case: 15 hours, 4,802 stderr lines, and
      // ZERO alerts. The drop stays; the SILENCE is what this fixes.
      // The snapshot's `n` raw rows leave the buffer here, on the permanent branch only.
      buf.splice(0, n);
      if (assetClass === 'xstock_spot') {
        pendingXstockFlush = null;
        // B-XSTOCK-INTAKE-SELF-RECOVERY C-6: a PERMANENT error DROPS AND COUNTS — the rows are not
        // retained. The count lands in the intake outcomes and, when an episode is open, in its record,
        // so the page's evidence states how many accepted frames this interruption disposed of.
        xstockIntakeOutcomes.droppedPermanent += n;
        if (xstockIntakeEpisode) xstockIntakeEpisode.droppedPermanent += n;
        // The drop drains the buffer below the cap and intake reopens. The page latch is re-armed by
        // `clearXstockFlushFailures` only when no episode is open; an open episode owns the latch until
        // it settles (C-5). The drain itself is the end of the refusal (C-14).
        clearXstockFlushFailures();
        noteXstockIntakeOpenAfterDrain();
      }
      console.error(
        `[B74][batch-writer] ${assetClass} PERMANENT flush failure after ${elapsedMs} ms (`
        + (assetClass === 'xstock_spot'
          ? `${rows.length} admitted attempts left without a successful completion`
          : `up to ${rows.length} rows dropped, NOT retried; earlier chunks may have landed`)
        + '):',
        detail,
      );
      void alertPermanentWriteFailure('ohlc', assetClass, detail.slice(0, 300), rows.length);
      return;
    }
    // TRANSIENT — the rows are STILL at the front of the buffer (P1: nothing was removed), so there
    // is nothing to put back. ⛔ The old `unshift(...rows)` is deleted: it existed only because the
    // rows had been drained before the write, and re-queuing them AHEAD of rows that arrived during
    // the flush was the order-dependence ② forbids. The next flush re-reads them, and the dedupe and
    // the upsert guard judge by ARRIVAL, not by position.
    // ⛔ THE BOUND SHEDS THE OLDEST — at the cap the retry is failing persistently, and shedding the
    // OLDEST is the honest policy. Langston's objection was that this makes the retry "silently stop
    // working": it is NOT silent, because the shed is counted and logged here. A bound that drops
    // quietly is the defect; a bound that drops loudly is the design.
    if (buf.length > RETRY_BUFFER_MAX && assetClass === 'xstock_spot') {
      // xStock intake is synchronously bounded before acceptance, so this is
      // an invariant breach. Preserve all accepted frames and keep failing
      // closed; never turn the breach into an unrecorded shed.
      console.error(
        `[B-XSTOCK-BAR-AVAILABILITY][FAIL-STOP] accepted xStock buffer exceeds `
        + `${RETRY_BUFFER_MAX}; preserved all ${buf.length} rows`,
      );
      noteXstockEpisodeFromFlush();
      void alertXstockBufferFailStop();
    } else if (buf.length > RETRY_BUFFER_MAX) {
      const excess = buf.length - RETRY_BUFFER_MAX;
      const shed = excess;
      if (shed > 0) {
        buf.splice(0, shed);
      }
      console.error(
        `[B74][batch-writer] ${assetClass} retry buffer at cap ${RETRY_BUFFER_MAX} — SHED ${shed} `
        + `oldest rows. The retry is not keeping up; this is data loss and it is being reported, not hidden.`,
      );
      void alertWriterShed('ohlc', assetClass, shed, buf.length);
    }
    if (assetClass === 'xstock_spot') recordXstockFlushFailure(xstockFlushId, detail);
    const retainedKind = admissionUnconfirmed
      ? 'ADMISSION UNCONFIRMED'
      : projectionRetryable ? 'PROJECTION TIMEOUT' : 'TRANSIENT';
    const flushIdNote = xstockFlushId ? `, flushId=${xstockFlushId}` : '';
    console.error(
      `[B74][batch-writer] ${assetClass} ${retainedKind} flush failure after ${elapsedMs} ms (`
      + `${rows.length} rows RETAINED for retry, buffer=${buf.length}${flushIdNote}):`,
      detail,
    );
  }
}

let flushTimer: NodeJS.Timeout | null = null;

/** Start the periodic flush timer. Called once at bootstrap. */
export function startBatchWriter(): void {
  if (flushTimer) return; // already started
  xstockIntakeAccepting = true;
  flushTimer = setInterval(async () => {
    await Promise.all(ALL_ARCHIVE_CLASSES.map(flushAssetClass));
    // Reuse the existing writer cadence rather than inventing a second scheduler. A failed
    // post-commit certificate never replays its arrival; this bounded pass certifies the exact
    // committed IDs later and leaves them ineligible if repair still fails.
    await repairPendingXstockCertificates();
    // B-XSTOCK-INTAKE-SELF-RECOVERY: close a settled intake episode and resolve its page, on the
    // same cadence (no second scheduler). It never throws; a failed resolve keeps the episode.
    await settleXstockIntakeEpisode();
  }, BATCH_FLUSH_INTERVAL_MS);
  console.log(`[B74][batch-writer] started (flush every ${BATCH_FLUSH_INTERVAL_MS / 1000}s, max ${MAX_CONCURRENT_INSERTS} concurrent inserts)`);
}

/** Stop the periodic flush timer. Drains pending buffers first. */
export async function stopBatchWriter(): Promise<void> {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  // ⛔ F-G-1 reopen P2 — AWAIT EVERY IN-FLIGHT FLUSH FIRST, THEN RUN ONE FINAL FLUSH. With the
  // in-flight guard, a drain call that lands mid-flush is COALESCED into that flush and returns when
  // it ends — without writing the rows buffered after its snapshot. So the drain waits the flights
  // out and then flushes what is left; otherwise a timer that happened to be mid-flush would make
  // the shutdown drain skip a class. (The drain's race with `process.exit` stays `#1034`'s.)
  await Promise.allSettled(Object.values(inFlight));
  await Promise.all(ALL_ARCHIVE_CLASSES.map(flushAssetClass)); // derived, see the timer above
  // ⛔ SAME HAZARD FOR THE REPAIR (Langston, R5 C1). Repair is single-flight, and
  // `clearInterval` does not stop a timer callback already sitting at its own repair, so the
  // first call here can JOIN that run, whose pending-certificate read predates the final flush
  // above. Its leftovers would make the writer handoff refuse (`pendingCertificates !== 0`) and
  // the process exit 1 with no handoff. The second call is always a fresh run: the in-flight
  // slot is cleared before the first promise settles.
  await repairPendingXstockCertificates();
  await repairPendingXstockCertificates();
}

/**
 * #918 — THIS FUNCTION HAD ZERO CALLERS. `stopBatchWriter` is exported and its docstring says it
 * drains pending buffers, but nothing in the tree called it: the live shutdown handler
 * (`core/boot_orchestrator.ts`) called `stopVTSRunner()` and nothing else. So up to one flush
 * interval of buffered bars was discarded on EVERY restart and EVERY deploy, silently, with no
 * error line — because nothing threw.
 * ⚠️ MEASURED IMPACT NIL AT n=4: bar-continuity across four known restarts showed every restart
 * minute INSIDE its neighbour range, two of them ABOVE the neighbour average. The WS feed
 * re-sends the still-open minute on reconnect and the upsert fills it in. So this is a real
 * mechanism with no measured loss — it ships because wiring an existing function into the
 * shutdown path is trivial, NOT because it is load-bearing. It must not become OBJ-9's headline.
 */
export async function drainArchiveBuffersForShutdown(): Promise<void> {
  // ⛔⛔ BOTH WRITERS, AND THE TICKER ONE MATTERS MORE. My first version drained OHLC only —
  // fixing the leg whose measured impact is NIL (WS re-sends the open minute on reconnect) and
  // leaving the leg where loss is PERMANENT. `#705`'s own title records Langston correcting this
  // exact mis-sizing: *"I sized the risk on the OHLC writer, where it is recoverable, and the
  // UNRECOVERABLE instance is the ticker writer."* ⛔ THAT IS THE THIRD TIME IN THIS BATCH, and
  // the third was inside the commit whose own headline was the second.
  // ⇒ ROUTING SIGNAL, recorded because it clearly does not stick as a lesson: any change touching
  // the archive writers audits the TICKER leg last and separately, as its own step.
  // Stop xStock intake before taking the final buffer snapshot. A WebSocket
  // callback already queued behind shutdown is refused rather than accepted
  // into a buffer after the handoff proof.
  xstockIntakeAccepting = false;
  const { stopEquitySpotArchiver } = await import('./equity-spot-archiver.js');
  stopEquitySpotArchiver();

  // Independent: one failing drain must not skip the other.
  const { stopTickerWriter, getTickerResidueBefore } = await import('./ticker-batch-writer.js');
  // C-1 re-gate (Langston): the crypto and futures feeds are NOT stopped here, so rows keep arriving
  // through the ~2 s of the final flushes. The residue page must count only rows held from BEFORE them.
  const residueMarkMs = Date.now();
  // Hold the event loop until the millisecond turns (≤ 1 ms): any row stamped from here on carries a time
  // strictly AFTER the mark, so `<= mark` cannot catch a late arrival that shared the mark's millisecond.
  while (Date.now() === residueMarkMs) { /* spin */ }
  const results = await Promise.allSettled([stopBatchWriter(), stopTickerWriter()]);
  for (const r of results) {
    if (r.status === 'rejected') {
      console.error('[B74][shutdown] archive drain leg FAILED:', r.reason);
    }
  }
  // B-ARCHIVE-NETWORK-RETRY C-1 (Langston, Step 4): rows RETAINED for retry die with the process. Before
  // this batch, a refused connection on the final drain took the PERMANENT branch and at least attempted
  // a page; now it is transient, so a deploy or restart INSIDE an outage would lose the retained rows with
  // only a stderr line — the #704 shape. So after both drains settle, the rows each of the eight buffers
  // has held since BEFORE `residueMarkMs` are counted and ONE residue alert is AWAITED (a `void` raise
  // races process.exit, #1034). It runs BEFORE
  // the xStock handoff below, which throws on xStock residue and would otherwise skip it.
  await alertShutdownResidue(residueMarkMs, getTickerResidueBefore(residueMarkMs));
  const handoffState = {
    ...getXstockAvailabilityWriterTelemetry(),
    remainingBufferRows: buffers.xstock_spot.length,
    pendingFlush: pendingXstockFlush !== null,
    inFlight: inFlight.xstock_spot !== undefined,
  };
  // B-XSTOCK-INTAKE-SELF-RECOVERY C-9: reconcile the intake outcomes and LOG the result — never throw.
  // It runs before the handoff proof, which can throw, so the tally is always on record.
  const outcomes = getXstockIntakeOutcomes();
  const intakeSum = handoffState.acceptedInputFrames + outcomes.guardRejected
    + outcomes.refusedAtBound + outcomes.refusedShutdown;
  console.log(
    `[B-XSTOCK-INTAKE-SELF-RECOVERY][INTAKE-TALLY] `
    + (intakeSum === outcomes.delivered ? 'reconciled ' : `MISMATCH (accounted=${intakeSum}) `)
    + JSON.stringify({ ...outcomes, acceptedInputFrames: handoffState.acceptedInputFrames,
      openEpisode: xstockIntakeEpisode !== null }),
  );
  await recordXstockWriterHandoff(handoffState);
  console.log(
    `[B-XSTOCK-BAR-AVAILABILITY][HANDOFF] clean writer handoff `
    + JSON.stringify(handoffState),
  );
}
