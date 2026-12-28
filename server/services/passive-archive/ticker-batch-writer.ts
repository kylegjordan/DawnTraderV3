/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B74 — Ticker Snapshot Batch Writer (shared helper)
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * Same architecture as ohlc-batch-writer: 5s flush window + 2-slot semaphore.
 * Per-symbol throttle to b74_ticker_snapshot_min_interval_ms (default 1000ms)
 * so we don't spam ticker rows on hot pairs (Kraken WS sends multiple
 * updates per second on majors).
 *
 * Reference: BATCH_74_SCOPE.md v1.1 + Langston cc-inbox #867 Q2.
 * ═════════════════════════════════════════════════════════════════════════════
 */

import { db } from '../../db.js';
import {
  xstockSpotTickerSnap,
  xstockPerpTickerSnap,
  cryptoSpotTickerSnap,
  cryptoPerpTickerSnap,
  type InsertEquitySpotTickerSnap,
} from '../../../shared/schema.js';
import type { ArchiveAssetClass } from './ohlc-batch-writer.js';
// F-G-1 / OBJ-9: the retry policy is SHARED with the OHLC writer rather than copied — a
// second implementation of a decided rule is the defect B-EPOCH-KEYING-PARITY is held on.
// (Moved up from mid-file, Langston: an import buried beside its first use reads as a
// circular-dependency workaround. There is no cycle — ohlc imports nothing from ticker.)
import {
  isTransientWriteError, alertPermanentWriteFailure, clearPermanentAlertLatch,
  clearShedAlertLatch, intakeBound, noteRefusedAtBound, noteRefusedAtShutdown, logRefusalsSinceLastTick,
  removeWrittenRows, trackPage,
} from './ohlc-batch-writer.js';
// B-MEASUREMENT-BUILD-STAMP P-6 (KD-284): the writing process's boot, stated on every insert into a population table.
import { bootId as writerBootId } from '../../core/process-identity.js';

const BATCH_FLUSH_INTERVAL_MS = 5_000;
const POOL_SLOT_TIMEOUT_MS = 5_000;
/** Ticker rows have ~17 columns, so 3,855 rows is the most one INSERT can bind (Postgres' 65,535-parameter
 *  limit, B74.1); 1,000 leaves comfortable headroom. */
const CHUNK_SIZE = 1000;
const MAX_CONCURRENT_INSERTS = 2;
const DEFAULT_THROTTLE_MS = 1_000;

// B69: renamed from tickerTableForUniverse. Drizzle table objects retain legacy
// names (xstockSpotTickerSnap etc., post-B79.0e) and the routing key is the asset class ID.
const tickerTableForAssetClass = {
  xstock_spot: xstockSpotTickerSnap,
  xstock_perp: xstockPerpTickerSnap,
  crypto_spot: cryptoSpotTickerSnap,
  crypto_perp: cryptoPerpTickerSnap,
} as const;

const tickerBuffers: Record<ArchiveAssetClass, InsertEquitySpotTickerSnap[]> = {
  xstock_spot: [],
  xstock_perp: [],
  crypto_spot: [],
  crypto_perp: [],
};

// Throttle: track last-captured timestamp per (assetClass:symbol)
const lastCaptured: Map<string, number> = new Map();

let throttleMs = DEFAULT_THROTTLE_MS;
export function setTickerThrottle(ms: number): void {
  throttleMs = ms > 0 ? ms : DEFAULT_THROTTLE_MS;
}

// P19-B-PERPFEED OBJ-8 (#440 takeover): per-asset-class throttle override.
// #440 (2026-07-08) mandated the wildcard-scoped throttle take an explicit
// per-class value when a second asset class starts writing ticker snapshots —
// this batch's crypto_perp leg is that second class. A class with NO override
// resolves to the global value: the default path is byte-identical to the
// pre-override behavior (Langston condition on the shared-writer change).
const throttleOverrides: Partial<Record<ArchiveAssetClass, number>> = {};
export function setTickerThrottleForClass(assetClass: ArchiveAssetClass, ms: number | null): void {
  if (ms == null || ms <= 0) { delete throttleOverrides[assetClass]; return; }
  throttleOverrides[assetClass] = ms;
}

// Counting semaphore (separate from OHLC writer's so the two universes don't
// block each other beyond the global pool's natural limits)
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
      reject(new Error('ticker-batch-writer: pool slot timeout (5s)'));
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
 * Buffer a ticker snapshot. Throttled per-(assetClass:symbol) so successive
 * snapshots within the throttle window are dropped.
 */
export function bufferTickerSnap(assetClass: ArchiveAssetClass, row: InsertEquitySpotTickerSnap): boolean {
  // B-ARCHIVE-WRITER-LIFECYCLE P3: intake closes at the start of the shutdown drain, before the final flushes;
  // a row offered after that is counted per class and shown on the residue page (CC-A conditions a-c).
  if (!tickerIntakeOpen) {
    noteRefusedAtShutdown('ticker', assetClass);
    return false;
  }
  const key = `${assetClass}:${row.symbol}`;
  const now = Date.now();
  const lastTs = lastCaptured.get(key) ?? 0;
  if (now - lastTs < (throttleOverrides[assetClass] ?? throttleMs)) {
    return false; // throttled — skip
  }
  lastCaptured.set(key, now);
  // P1 (OBJ-2): the bound is enforced HERE. At the bound the newest row is refused (counted, paged once per
  // latch window, logged once per flush tick) and nothing already buffered is touched. The throttle stamp is
  // set first, so the refusal count is the rows that would have been buffered, not every raw update. No caller
  // reads the return value; a refusal returns `false`, as a throttled row does.
  if (tickerBuffers[assetClass].length >= intakeBound('ticker', assetClass)) {
    noteRefusedAtBound('ticker', assetClass);
    return false;
  }
  tickerBuffers[assetClass].push({ ...row, writerBootId }); // P-6: stamped when the row is built
  return true;
}

/** The four ticker classes' intake; closed by the shutdown drain. */
let tickerIntakeOpen = true;
/** Close ticker intake for shutdown. Called by `drainArchiveBuffersForShutdown` before the final flushes. */
export function closeTickerIntake(): void {
  tickerIntakeOpen = false;
}

/** TEST SEAM — re-open ticker intake and clear the drain deadline (production drains once and exits). */
export function _resetTickerLifecycleForTest(): void {
  tickerIntakeOpen = true;
  tickerChunkDeadlineAt = null;
}

/** Past this instant the chunk loop stops before its next chunk. Set only by the shutdown drain. */
let tickerChunkDeadlineAt: number | null = null;
export function setTickerDrainDeadline(at: number): void {
  tickerChunkDeadlineAt = at;
}

async function doFlushTickerAssetClass(assetClass: ArchiveAssetClass): Promise<void> {
  const buf = tickerBuffers[assetClass];
  logRefusalsSinceLastTick('ticker', assetClass);
  if (buf.length === 0) return;
  // B-ARCHIVE-WRITER-LIFECYCLE P2 (OBJ-1) — SNAPSHOT, WRITE EACH CHUNK, AND REMOVE IT ONLY AFTER IT COMMITS.
  // This read `batch.splice(0, batch.length)` BEFORE the write and, on a transient failure, put the WHOLE batch
  // back with `unshift`. So while a flush ran its rows were in no buffer; a failure re-queued chunks that had
  // already committed (duplicates); and with intake now bounded, a failed flush would have pushed the buffer back
  // above its bound with nothing left to trim (#1032). Now the first `n` rows stay where they are, and each chunk
  // leaves the buffer, by identity, only once its INSERT has succeeded. Rows that arrive during the flush are
  // pushed behind the snapshot, and single-flight (below) means no second flush of this class touches the front.
  const n = buf.length;
  const snapshot = buf.slice(0, n);
  const table = tickerTableForAssetClass[assetClass];
  let written = 0;
  let chunk: InsertEquitySpotTickerSnap[] = [];
  try {
    await acquireSlot();
    try {
      // Cast safe per Langston cc-inbox #870 Q1; ticker_snap tables share IDENTICAL column shapes.
      for (let i = 0; i < n; i += CHUNK_SIZE) {
        // P3 (r2 C-2): the shutdown drain's deadline is checked before each chunk; past it the remaining
        // chunks simply stay buffered and are counted as residue.
        if (tickerChunkDeadlineAt !== null && Date.now() >= tickerChunkDeadlineAt) {
          console.error(
            `[B-ARCHIVE-WRITER-LIFECYCLE][DRAIN-DEADLINE] ticker:${assetClass} stopped between chunks; `
            + `${written} of ${n} rows written, ${n - written} stay buffered.`,
          );
          return;
        }
        chunk = snapshot.slice(i, i + CHUNK_SIZE);
        await db.insert(table as any).values(chunk as any);
        removeWrittenRows(buf, chunk, `ticker:${assetClass}`);
        written += chunk.length;
      }
      console.log(`[B74][ticker-writer] ${assetClass} flushed ${n} rows`);
      // BLOCKER-11, and this leg needed it as much as the OHLC one: the fault is over, so
      // the NEXT permanent failure is genuinely new and must not be swallowed by a latch set
      // hours ago. ⚠️ Found by grepping the CLASS of `alertPermanentWriteFailure` callers
      // rather than fixing the site I was looking at — which is the whole point of
      // `fix-follows-pointer`, and this file is where that pattern's third instance lives.
      clearPermanentAlertLatch('ticker', assetClass);
      clearShedAlertLatch('ticker', assetClass);
    } finally {
      releaseSlot();
    }
  } catch (err) {
    // ⛔⛔ THIS IS `#705`'s UNRECOVERABLE LEG, AND IT IS THE ONE THAT MATTERS MOST.
    // `#705`'s own title records Langston correcting my original sizing: *"I sized the risk on
    // the OHLC writer, where it is recoverable, and the UNRECOVERABLE instance is the ticker
    // writer."* Only the FUTURES legs' OHLC bars are replayable — from the REST endpoint, and only across a
    // restart, because the poll's in-memory mark does not re-read a minute otherwise (`#1030`) — which is
    // why `#704`'s 15-hour crypto_perp outage cost nil actual data. BOTH SPOT CLASSES' OHLC BARS ARE
    // WEBSOCKET-ONLY, AND TICKER ROWS ARE POINT-IN-TIME SNAPSHOTS WITH NO RE-FETCH PATH AT ALL.
    // (Corrected by B-OHLC-FRAME-GUARD P6: this read "OHLC bars are REST-replayable", false for spot.)
    // A dropped ticker row is permanently gone.
    const detail = err instanceof Error ? err.message : String(err);
    if (!isTransientWriteError(err)) {
      // PERMANENT on chunk k (Step 2 OBJ-1 decision): drop ONLY chunk k, counted and paged with its exact size;
      // the chunks after it stay for the next tick. A row-level bad value costs its chunk, not the batch; a
      // systemic permanent fault still loses every chunk, one per tick, under one latched page.
      // ★ THE DERIVED RULE (Step 2 C-5): the writer whose loss is PERMANENT gets the finer-grained drop. The
      // bar writer drops its whole snapshot on a permanent error, because its rows are re-offered by the feed
      // and its upsert makes a rewrite harmless; a ticker snapshot has no re-fetch path, so it drops one chunk.
      // Do not "fix" the asymmetry: it tracks recoverability.
      // A slot timeout or other failure before the first chunk leaves `chunk` empty: nothing is dropped.
      removeWrittenRows(buf, chunk, `ticker:${assetClass}`);
      console.error(
        `[B74][ticker-writer] ${assetClass} PERMANENT flush failure on one chunk (${chunk.length} rows dropped, NOT `
        + `retried; ${written} rows already written, ${n - written - chunk.length} stay for the next flush):`,
        detail,
      );
      if (chunk.length > 0) trackPage(alertPermanentWriteFailure('ticker', assetClass, detail.slice(0, 300), chunk.length));
      return;
    }
    // TRANSIENT — nothing is put back, because nothing unwritten was removed: chunks before the failure are
    // already out of the buffer, the failed chunk and the rest are still in place. (The whole-batch `unshift`
    // and the shed that trimmed after it are DELETED, rule 18 — DELETED_COMPONENTS_LOG.)
    console.error(
      `[B74][ticker-writer] ${assetClass} TRANSIENT flush failure (${written} rows written, ${n - written} RETAINED `
      + `for retry, buffer=${buf.length}):`,
      detail,
    );
  }
}

/**
 * B-ARCHIVE-WRITER-LIFECYCLE P2 — ONE FLUSH PER CLASS AT A TIME, copied from the bar writer's `flushAssetClass`.
 * The 5 s timer does not wait for the previous tick, so two flushes of one class could overlap and write the same
 * rows. A call that lands mid-flush now joins the running one and is counted (`coalescedTickerFlushes`, the
 * guard's positive control). This replaces the `tickerInFlight` set, which tracked flushes without preventing
 * the overlap.
 */
const tickerInFlight: Partial<Record<ArchiveAssetClass, Promise<void>>> = {};
const coalescedTickerFlushes: Record<ArchiveAssetClass, number> = {
  xstock_spot: 0, xstock_perp: 0, crypto_spot: 0, crypto_perp: 0,
};

export function flushTickerAssetClass(assetClass: ArchiveAssetClass): Promise<void> {
  const running = tickerInFlight[assetClass];
  if (running) {
    coalescedTickerFlushes[assetClass]++;
    return running;
  }
  const p: Promise<void> = doFlushTickerAssetClass(assetClass).finally(() => {
    if (tickerInFlight[assetClass] === p) delete tickerInFlight[assetClass];
  });
  tickerInFlight[assetClass] = p;
  return p;
}

/** The per-class coalesced ticker-flush counts since process start (a copy). */
export function getTickerWriterCoalescedFlushes(): Record<ArchiveAssetClass, number> {
  return { ...coalescedTickerFlushes };
}

/**
 * Rows still held per class that were captured AT OR BEFORE `markMs` — the shutdown drain's residue count
 * (B-ARCHIVE-NETWORK-RETRY C-1, Langston's Step-4 re-gate). The mark is taken before the final flushes, so
 * this counts rows RETAINED ACROSS them (retry residue). Since B-ARCHIVE-WRITER-LIFECYCLE P3 intake closes
 * before the mark, so a row offered later is refused and counted separately (`noteRefusedAtShutdown`), not
 * buffered (`#705`). Every producer stamps `capturedAt: new Date()`; a row without a Date stamp is counted
 * (the loud side).
 */
export function getTickerResidueBefore(markMs: number): Record<ArchiveAssetClass, number> {
  const count = (rows: InsertEquitySpotTickerSnap[]) => rows.filter((r) => {
    const c = (r as { capturedAt?: unknown }).capturedAt;
    return !(c instanceof Date) || c.getTime() <= markMs;
  }).length;
  return {
    xstock_spot: count(tickerBuffers.xstock_spot),
    xstock_perp: count(tickerBuffers.xstock_perp),
    crypto_spot: count(tickerBuffers.crypto_spot),
    crypto_perp: count(tickerBuffers.crypto_perp),
  };
}

let flushTimer: NodeJS.Timeout | null = null;

const ALL_TICKER_CLASSES = Object.keys(tickerBuffers) as ArchiveAssetClass[];

export function startTickerWriter(): void {
  if (flushTimer) return;
  tickerIntakeOpen = true;
  tickerChunkDeadlineAt = null;
  flushTimer = setInterval(async () => {
    await Promise.all(ALL_TICKER_CLASSES.map(flushTickerAssetClass));
  }, BATCH_FLUSH_INTERVAL_MS);
  console.log(`[B74][ticker-writer] started (flush every ${BATCH_FLUSH_INTERVAL_MS / 1000}s, throttle=${throttleMs}ms)`);
}

export async function stopTickerWriter(): Promise<void> {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  // As `stopBatchWriter` does: a call that lands mid-flush is coalesced into that flush and would not write the
  // rows buffered after its snapshot, so wait every running flush out first, then run one final flush.
  await Promise.allSettled(Object.values(tickerInFlight));
  await Promise.all(ALL_TICKER_CLASSES.map(flushTickerAssetClass));
}
