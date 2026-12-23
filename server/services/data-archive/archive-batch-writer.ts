/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B70 Step 3.2 — Archive Batch Writer (shared helper)
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * Shared 5-second buffered writer for the 5 B70 archive tables. Mirrors the
 * B74 ohlc-batch-writer pattern but generalized: each archiver registers its
 * table + column list once at startup and pushes plain row objects via
 * `enqueueArchiveRow()`. The flush timer drains all buffers on the same cadence
 * through a 2-slot counting semaphore so archivers can't starve VTS / signal-
 * orchestrator / B73 hook DB writes.
 *
 * Design properties (per BATCH_70_SCOPE.md §A.2 + §A.5 + Langston #893+#894+#897):
 *  - Per-table named buffers (string key)
 *  - Bounded queue (default 50,000 rows total across all buffers; configurable
 *    via `b70_archive_writer_queue_max` module_constant)
 *  - Drop-OLDEST on overflow with `[B70][ARCH][OVERFLOW]` log line + counter
 *    (the dashboard panel surfaces the count)
 *  - 1,000-row chunks per insert to stay under Postgres 65,535-param bind limit
 *  - Drizzle-sql tagged inserts so JSONB columns get proper binding
 *  - Try/catch on every flush, never throw upstream. An INSERT failure logs and drops the failed chunk plus the rest of
 *    that flush (`flush_failed`). A SLOT TIMEOUT drops nothing (B-ARCHIVE-FLUSH-DRAIN-ORDER, row 120, `#1078`): the
 *    flush takes its slot BEFORE it takes any row out of the buffer, so a timeout leaves every row where it was for the
 *    next flush and counts the event in `slotTimeouts`.
 *  - One flush takes at most `MAX_ROWS_PER_ACQUISITION` rows per slot (row 120 OBJ-8); a larger backlog goes out over
 *    later ticks and stays visible to overflow in the meantime.
 *  - B-NETEV-REFUSAL-INSTRUMENT (row 152, P-4): a flush counts WRITTEN and LOST rows per chunk, so a failure after
 *    some chunks landed reports what actually landed (the loss line used to name the whole drained set as dropped).
 *    A per-table OUTCOME LISTENER (`registerArchiveOutcomeListener`) is told which rows were written and which were
 *    lost, and why (`overflow` | `flush_failed`), so a caller that must account for its captures can. A listener
 *    never throws into the writer.
 *
 * Reference: BATCH_70_SCOPE.md + BATCH_70_PRE_AUDIT.md §3 (cascade analysis)
 * ═════════════════════════════════════════════════════════════════════════════
 */

import { db } from '../../db.js';
import { sql } from 'drizzle-orm';

const BATCH_FLUSH_INTERVAL_MS = 5_000;
const POOL_SLOT_TIMEOUT_MS = 5_000;
const MAX_CONCURRENT_INSERTS = 2;
const CHUNK_SIZE = 1_000;
/**
 * B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, OBJ-8): the most rows one flush takes out of a buffer per slot acquisition.
 * A code constant like CHUNK_SIZE, not a DB setting. Sized from staging's 7-day peak 5-second enqueue per table,
 * 12-16..12-22: 1,656 rows (12-21), so the bound is 3.0x that peak; the provenance table's own 7-day peak was 589.
 * Two slots and a 5 s tick give each heavy table one acquisition per tick while only two buffers are heavy, so up to
 * 5,000 rows per 5 s per table: about 1,000 rows/s each, about 2,000 rows/s across the two. That rate assumes one
 * acquisition finishes inside one tick; this file has no measurement of how long a 5,000-row acquisition holds a
 * slot. Revisit this bound if a third buffer turns heavy, or if the "Slot waits" count climbs (row 120 Step 4 C-5).
 */
const MAX_ROWS_PER_ACQUISITION = 5 * CHUNK_SIZE;
const DEFAULT_QUEUE_MAX = 50_000;

const JSONB_COLUMN_NAMES = new Set([
  'features',
  'modulators',
  'gate_decision',
  'scan_stage_decision',
  'state_snapshot',
  'snapshot',
  'retroactive_inputs',
  'metadata',
]);

/** A row buffered for write. Plain object — column names are the keys. */
export type ArchiveRow = Record<string, unknown>;

interface TableBuffer {
  rows: ArchiveRow[];
  columns: string[];
  /**
   * B-NEW-53: columns that emit the SQL keyword `DEFAULT` (column default, e.g.
   * a sequence) when their value is `undefined` for a given row, instead of
   * NULL. Lets the same buffer hold rows that app-supply an id and rows that
   * defer to the DB DEFAULT — without ever losing a base row. `null` still
   * means NULL (explicit); only `undefined` triggers DEFAULT.
   */
  defaultOnUndefined: Set<string>;
  overflowDrops: number;
  totalFlushed: number;
  /** B-NETEV-REFUSAL-INSTRUMENT P-4: rows lost to a failed flush (the failed chunk plus the unattempted rest). */
  flushFailedRows: number;
  /** Row 120 P4: flushes that timed out waiting for a slot. Each kept all its rows, so this counts events, not loss. */
  slotTimeouts: number;
  lastFlushAt: number | null;
  lastError: string | null;
}

const buffers: Map<string, TableBuffer> = new Map();

/** B-NETEV-REFUSAL-INSTRUMENT P-4: why a buffered row never reached the table. */
export type ArchiveLossCause = 'overflow' | 'flush_failed';

/**
 * B-NETEV-REFUSAL-INSTRUMENT P-4: told the fate of every row of one table after it was enqueued. `written` receives
 * the rows of each chunk that inserted; `lost` receives the row shifted out on overflow, or the failed chunk's rows
 * plus the unattempted remainder of that flush. Rows are passed as enqueued (the listener reads its own keys from
 * them). Called synchronously on the writer's path, each call guarded: a listener that throws is logged and skipped.
 */
export interface ArchiveOutcomeListener {
  written(rows: ArchiveRow[]): void;
  lost(rows: ArchiveRow[], cause: ArchiveLossCause): void;
}

const outcomeListeners: Map<string, ArchiveOutcomeListener[]> = new Map();

/** B-NETEV-REFUSAL-INSTRUMENT P-4: subscribe to one table's written/lost rows. Several listeners per table are allowed. */
export function registerArchiveOutcomeListener(tableName: string, listener: ArchiveOutcomeListener): void {
  const list = outcomeListeners.get(tableName);
  if (list) {
    if (!list.includes(listener)) list.push(listener);
  } else {
    outcomeListeners.set(tableName, [listener]);
  }
}

function notifyWritten(tableName: string, rows: ArchiveRow[]): void {
  const list = outcomeListeners.get(tableName);
  if (!list || rows.length === 0) return;
  for (const l of list) {
    try {
      l.written(rows);
    } catch (err) {
      console.error(`[B70][ARCH] outcome listener (written) threw for table='${tableName}': ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

function notifyLost(tableName: string, rows: ArchiveRow[], cause: ArchiveLossCause): void {
  const list = outcomeListeners.get(tableName);
  if (!list || rows.length === 0) return;
  for (const l of list) {
    try {
      l.lost(rows, cause);
    } catch (err) {
      console.error(`[B70][ARCH] outcome listener (lost) threw for table='${tableName}': ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
let queueMax: number = DEFAULT_QUEUE_MAX;

let activeInserts = 0;
const waitQueue: Array<() => void> = [];

function acquireSlot(): Promise<void> {
  if (activeInserts < MAX_CONCURRENT_INSERTS) {
    activeInserts++;
    return Promise.resolve();
  }
  return new Promise<void>((resolve, reject) => {
    let resolved = false;
    const resolveOnce = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeoutId);
      activeInserts++;
      resolve();
    };
    const timeoutId = setTimeout(() => {
      const idx = waitQueue.indexOf(resolveOnce);
      if (idx >= 0) waitQueue.splice(idx, 1);
      reject(new Error('archive-batch-writer: pool slot timeout (5s)'));
    }, POOL_SLOT_TIMEOUT_MS);
    waitQueue.push(resolveOnce);
  });
}

function releaseSlot(): void {
  activeInserts--;
  const next = waitQueue.shift();
  if (next) next();
}

function totalBufferedRows(): number {
  let total = 0;
  for (const buf of buffers.values()) total += buf.rows.length;
  return total;
}

/**
 * Register a table's column list once at startup. Idempotent.
 * @param defaultOnUndefined B-NEW-53: columns that emit SQL `DEFAULT` (not NULL)
 *   when their value is `undefined` — e.g. an `id` column backed by a sequence,
 *   so rows that don't app-supply an id still insert cleanly via the DB default.
 */
export function registerArchiveTable(
  tableName: string,
  columns: string[],
  defaultOnUndefined: string[] = [],
): void {
  if (buffers.has(tableName)) return;
  buffers.set(tableName, {
    rows: [],
    columns: [...columns],
    defaultOnUndefined: new Set(defaultOnUndefined),
    overflowDrops: 0,
    totalFlushed: 0,
    flushFailedRows: 0,
    slotTimeouts: 0,
    lastFlushAt: null,
    lastError: null,
  });
}

/**
 * Enqueue a row. Non-blocking, hot-path safe (no awaits). Drops on overflow
 * with a periodic log line.
 */
export function enqueueArchiveRow(tableName: string, row: ArchiveRow): boolean {
  const buf = buffers.get(tableName);
  if (!buf) {
    console.error(`[B70][ARCH] enqueue called for unregistered table='${tableName}'`);
    return false;
  }
  if (totalBufferedRows() >= queueMax) {
    if (buf.rows.length > 0) {
      const dropped = buf.rows.shift()!;
      buf.overflowDrops++;
      notifyLost(tableName, [dropped], 'overflow');
      // B-NETEV-REFUSAL-INSTRUMENT C-7: warn on the 1st and every 100th DROP. This sat outside the drop
      // branch, so an enqueue that dropped nothing re-printed the same warning whenever the count
      // happened to rest on 1 mod 100. The ledger, not this line, is the count of record.
      if (buf.overflowDrops % 100 === 1) {
        console.warn(
          `[B70][ARCH][OVERFLOW] table='${tableName}' total drops=${buf.overflowDrops}`,
        );
      }
    }
  }
  buf.rows.push(row);
  return true;
}

/** Set the global queue cap (called from bootstrap after module_constants resolution). */
export function setQueueMax(max: number): void {
  if (max > 0) queueMax = max;
}

async function insertChunk(
  tableName: string,
  columns: string[],
  rows: ArchiveRow[],
  defaultOnUndefined: Set<string>,
): Promise<void> {
  if (rows.length === 0) return;

  const rowFragments = rows.map((row) => {
    const cellFragments = columns.map((col) => {
      const raw = row[col];
      // B-NEW-53: a default-on-undefined column (e.g. `id`) emits the SQL
      // keyword DEFAULT when the row didn't supply a value, so the DB sequence
      // fills it. Explicit `null` still means NULL.
      if (raw === undefined && defaultOnUndefined.has(col)) return sql`DEFAULT`;
      if (raw === undefined || raw === null) return sql`NULL`;
      if (JSONB_COLUMN_NAMES.has(col)) {
        const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
        return sql`${text}::jsonb`;
      }
      return sql`${raw}`;
    });
    return sql`(${sql.join(cellFragments, sql`, `)})`;
  });

  const colSql = sql.raw(columns.map((c) => `"${c}"`).join(', '));
  const tableSql = sql.raw(`"${tableName}"`);
  const stmt = sql`INSERT INTO ${tableSql} (${colSql}) VALUES ${sql.join(rowFragments, sql`, `)}`;
  await db.execute(stmt);
}

async function flushTable(tableName: string, buf: TableBuffer): Promise<void> {
  if (buf.rows.length === 0) return;
  // B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, P1, `#1078`): take the slot FIRST, and only then take rows out of the
  // buffer. This used to splice before the await, so a slot timeout had already removed every row and reported all of
  // them lost, although no statement had run. Now a timeout leaves the buffer untouched and loses nothing.
  try {
    await acquireSlot();
  } catch {
    // Row 120 Step 4 C-6 (Langston): a timeout that kept nothing is the same no-op the zero-row guard below declines to
    // record (another flush took the rows while this one waited), so it is not counted. A timeout that kept rows is
    // counted and logged, but does NOT write lastError: that field holds the last real failure, and a wait would
    // overwrite it. The amber "Slot waits" column and this warn line carry the wait.
    if (buf.rows.length === 0) return;
    buf.slotTimeouts++;
    console.warn(`[B70][ARCH] slot timeout table='${tableName}' — kept ${buf.rows.length} rows for the next flush`);
    return;
  }
  // The splice is synchronous with the slot just taken, so two overlapping flushes of one table take disjoint rows.
  // Row 120 P3 (OBJ-8): at most MAX_ROWS_PER_ACQUISITION rows from the front; the rest wait for later ticks.
  const drained = buf.rows.splice(0, Math.min(buf.rows.length, MAX_ROWS_PER_ACQUISITION));
  if (drained.length === 0) {
    // Row 120 P2: another flush took the rows while this one waited for its slot. Nothing happened, so neither
    // lastFlushAt nor lastError is touched (an empty "success" would erase a real earlier error).
    releaseSlot();
    return;
  }
  // B-NETEV-REFUSAL-INSTRUMENT P-4: count per chunk. `written` advances only when a chunk's INSERT returns, so on a
  // failure the rows already written stay counted as written and only the failed chunk plus the unattempted rest
  // of this flush are counted (and reported) as lost.
  let written = 0;
  try {
    try {
      for (let i = 0; i < drained.length; i += CHUNK_SIZE) {
        const slice = drained.slice(i, i + CHUNK_SIZE);
        await insertChunk(tableName, buf.columns, slice, buf.defaultOnUndefined);
        written += slice.length;
        buf.totalFlushed += slice.length;
        notifyWritten(tableName, slice);
      }
      buf.lastFlushAt = Date.now();
      buf.lastError = null;
    } finally {
      releaseSlot();
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const lostRows = drained.slice(written);
    buf.lastError = msg;
    buf.flushFailedRows += lostRows.length;
    console.error(
      `[B70][ARCH] flush failed table='${tableName}' (${written} of ${drained.length} rows written, ${lostRows.length} dropped): ${msg}`,
    );
    notifyLost(tableName, lostRows, 'flush_failed');
  }
}

let flushTimer: NodeJS.Timeout | null = null;

export function startArchiveBatchWriter(): void {
  if (flushTimer) return;
  flushTimer = setInterval(async () => {
    const tasks: Promise<void>[] = [];
    for (const [tableName, buf] of buffers.entries()) {
      tasks.push(flushTable(tableName, buf));
    }
    await Promise.all(tasks);
  }, BATCH_FLUSH_INTERVAL_MS);
  console.log(
    `[B70][ARCH] batch writer started (flush every ${BATCH_FLUSH_INTERVAL_MS / 1000}s, ` +
      `max ${MAX_CONCURRENT_INSERTS} concurrent inserts, queueMax=${queueMax}, max ${MAX_ROWS_PER_ACQUISITION} rows per slot)`,
  );
}

export async function stopArchiveBatchWriter(): Promise<void> {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  const tasks: Promise<void>[] = [];
  for (const [tableName, buf] of buffers.entries()) {
    tasks.push(flushTable(tableName, buf));
  }
  await Promise.all(tasks);
}

export interface ArchiveStats {
  bufferDepth: number;
  overflowDrops: number;
  totalFlushed: number;
  flushFailedRows: number;
  slotTimeouts: number;
  lastFlushAt: number | null;
  lastError: string | null;
}

export function getArchiveStats(): Record<string, ArchiveStats> {
  const out: Record<string, ArchiveStats> = {};
  for (const [name, buf] of buffers.entries()) {
    out[name] = {
      bufferDepth: buf.rows.length,
      overflowDrops: buf.overflowDrops,
      totalFlushed: buf.totalFlushed,
      flushFailedRows: buf.flushFailedRows,
      slotTimeouts: buf.slotTimeouts,
      lastFlushAt: buf.lastFlushAt,
      lastError: buf.lastError,
    };
  }
  return out;
}

/** Test-only: reset internal state. */
export function _resetForTests(): void {
  buffers.clear();
  outcomeListeners.clear();
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  activeInserts = 0;
  waitQueue.length = 0;
  queueMax = DEFAULT_QUEUE_MAX;
}
