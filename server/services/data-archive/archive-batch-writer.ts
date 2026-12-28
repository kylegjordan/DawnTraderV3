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
 *  - Try/catch on every flush, never throw upstream. An INSERT failure logs and drops ONLY the failed chunk
 *    (`flush_failed`); the chunks this flush had not yet taken stay in the buffer for the next flush
 *    (B-ARCHIVE-WRITER-LIFECYCLE row 119 P6 — until then the failed chunk AND the unattempted rest were dropped).
 *    A SLOT TIMEOUT drops nothing (B-ARCHIVE-FLUSH-DRAIN-ORDER, row 120, `#1078`), and since row 119 P6 neither does a
 *    failure to get a CONNECTION: each chunk takes its rows out of the buffer only after its connection is in hand, so
 *    an acquire failure leaves every row where it was and is counted in `acquireFailures`.
 *  - One flush per table at a time (row 119 P6, single-flight): `flushing` is set before the flush's first await, and a
 *    tick that finds it set skips that table. That flag, not splice ordering, is what keeps two flushes of one table
 *    from taking the same rows.
 *  - One flush takes at most `MAX_ROWS_PER_ACQUISITION` rows per slot (row 120 OBJ-8); a larger backlog goes out over
 *    later ticks and stays visible to overflow in the meantime.
 *  - B-NETEV-REFUSAL-INSTRUMENT (row 152, P-4): a flush counts WRITTEN and LOST rows per chunk. A per-table OUTCOME
 *    LISTENER (`registerArchiveOutcomeListener`) is told which rows were written and which were lost, and why
 *    (`ArchiveLossCause`), so a caller that must account for its captures can. A listener never throws into the writer.
 *  - Row 119 P7: at shutdown the writer refuses new rows, drains inside a deadline, and reports every row it could not
 *    write exactly once (`shutdown` for rows never sent, `shutdown_indeterminate` for rows in a statement still running).
 *
 * Reference: BATCH_70_SCOPE.md + BATCH_70_PRE_AUDIT.md §3 (cascade analysis)
 * ═════════════════════════════════════════════════════════════════════════════
 */

import { pool } from '../../db.js';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { PoolClient } from 'pg';
import { bootId } from '../../core/process-identity.js';
import { ADDED_TABLES } from '../../core/build-stamp-population.js';

/**
 * B-MEASUREMENT-BUILD-STAMP P-6 (KD-284): a registered table on the population list gains the `writer_boot_id` column
 * here, once, and every row queued for it is stamped at the queue call — when the row is built, in the process that
 * built it, never at the flush (#1078: the flush is where rows are drained and can be lost). A table NOT on the list is
 * left exactly as registered, so registering a table this batch did not migrate cannot produce an insert naming a
 * column it lacks. The one list is `build-stamp-population.ts`.
 */
const WRITER_STAMPED_ARCHIVE_TABLES: ReadonlySet<string> = new Set(ADDED_TABLES);
export const WRITER_BOOT_ID_COLUMN = 'writer_boot_id';

const BATCH_FLUSH_INTERVAL_MS = 5_000;
const POOL_SLOT_TIMEOUT_MS = 5_000;
const MAX_CONCURRENT_INSERTS = 2;
const CHUNK_SIZE = 1_000;
/**
 * B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, OBJ-8): the most rows one flush takes out of a buffer per slot acquisition.
 * Row 119 P6 (Langston Step-2 C-1(c)): a flush now takes one chunk at a time, so this bound is enforced by the
 * `takenThisSlot` counter in `runFlush`, which stops the chunk loop once it reaches this number.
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
  /** B-NETEV-REFUSAL-INSTRUMENT P-4, row 119 P6: rows lost to a failed INSERT (the failed chunk only). */
  flushFailedRows: number;
  /** Row 120 P4: flushes that timed out waiting for a slot. Each kept all its rows, so this counts events, not loss. */
  slotTimeouts: number;
  /** Row 119 P6: chunks that could not get a database connection. Each kept all its rows: events, not loss. */
  acquireFailures: number;
  /** Row 119 P7: rows offered after the shutdown drain closed intake, refused and never buffered. */
  refusedAtShutdown: number;
  /** Row 119 P7: rows still buffered when the drain stopped, never sent, reported with cause `shutdown`. */
  shutdownLost: number;
  /** Row 119 P7: rows in a statement still running when the drain stopped (they may land), cause `shutdown_indeterminate`. */
  shutdownIndeterminate: number;
  /** Row 119 P7: rows whose statement finished after the shutdown report; their outcome is suppressed, counted here. */
  lateAfterShutdownReport: number;
  lastFlushAt: number | null;
  lastError: string | null;
  /** Row 119 P6 single-flight: true from the moment a flush of this table starts until it ends. */
  flushing: boolean;
  /** Row 119 P7: the running flush, so the shutdown drain can wait for it. */
  inFlight: Promise<void> | null;
  /** Row 119 P7: the chunk whose statement is running now, so the drain can report it if it does not finish. */
  runningChunk: RunningChunk | null;
}

interface RunningChunk {
  rows: ArchiveRow[];
  /** Set by the shutdown report. A statement that finishes after this has its outcome suppressed. */
  reported: boolean;
}

const buffers: Map<string, TableBuffer> = new Map();

/**
 * B-NETEV-REFUSAL-INSTRUMENT P-4: why a buffered row never reached the table. Row 119 P7 adds the two shutdown causes:
 * `shutdown` = still buffered when the drain stopped, certainly never sent; `shutdown_indeterminate` = in a statement
 * that was still running, so it may have landed. A consumer that counts both as lost over-states loss by at most one
 * chunk per table and never under-states it.
 */
export type ArchiveLossCause = 'overflow' | 'flush_failed' | 'shutdown' | 'shutdown_indeterminate';

/**
 * B-NETEV-REFUSAL-INSTRUMENT P-4: told the fate of every row of one table after it was enqueued. `written` receives
 * the rows of each chunk that inserted; `lost` receives the row shifted out on overflow, the rows of the one chunk whose
 * INSERT failed (row 119 P6), or at shutdown the rows the drain could not write (row 119 P7). Each row gets at most one
 * outcome. Rows are passed as enqueued (the listener reads its own keys from them). Called synchronously on the
 * writer's path, each call guarded: a listener that throws is logged and skipped.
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

/** Row 119 P7: set when the shutdown drain starts; every enqueue is refused from then on. */
let intakeClosed = false;
/** Row 119 P7: set when the drain stops waiting; no chunk starts and no row is taken after this. */
let writerClosed = false;
/** Row 119 P7: while draining, the instant after which no new chunk may start. Null outside the drain. */
let chunkStopAt: number | null = null;

/** Returned by `untilDeadline` when the deadline won the race. */
export const DEADLINE_REACHED = Symbol('deadline-reached');

/**
 * Row 119 P7: resolve with the promise's value, or `DEADLINE_REACHED` at `at`. Never rejects on the deadline (the same
 * shape as increment A's helper in `ohlc-batch-writer.ts`). The promise keeps running when it loses; the caller owns
 * what that means.
 */
export function untilDeadline<T>(p: Promise<T>, at: number): Promise<T | typeof DEADLINE_REACHED> {
  let timer: NodeJS.Timeout | undefined;
  const deadline = new Promise<typeof DEADLINE_REACHED>((resolve) => {
    timer = setTimeout(() => resolve(DEADLINE_REACHED), Math.max(0, at - Date.now()));
  });
  return Promise.race([p, deadline]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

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
  const stampsWriter = WRITER_STAMPED_ARCHIVE_TABLES.has(tableName) && !columns.includes(WRITER_BOOT_ID_COLUMN);
  buffers.set(tableName, {
    rows: [],
    columns: stampsWriter ? [...columns, WRITER_BOOT_ID_COLUMN] : [...columns],
    defaultOnUndefined: new Set(defaultOnUndefined),
    overflowDrops: 0,
    totalFlushed: 0,
    flushFailedRows: 0,
    slotTimeouts: 0,
    acquireFailures: 0,
    refusedAtShutdown: 0,
    shutdownLost: 0,
    shutdownIndeterminate: 0,
    lateAfterShutdownReport: 0,
    lastFlushAt: null,
    lastError: null,
    flushing: false,
    inFlight: null,
    runningChunk: null,
  });
}

/**
 * Enqueue a row. Non-blocking, hot-path safe (no awaits). Drops on overflow
 * with a periodic log line. Returns false for an unregistered table and, from the moment the shutdown drain starts
 * (row 119 P7), for every row: the producers already treat `false` as not enqueued.
 */
export function enqueueArchiveRow(tableName: string, row: ArchiveRow): boolean {
  const buf = buffers.get(tableName);
  if (!buf) {
    console.error(`[B70][ARCH] enqueue called for unregistered table='${tableName}'`);
    return false;
  }
  if (intakeClosed) {
    buf.refusedAtShutdown++;
    return false;
  }
  // P-6: stamped in place (the producers pass a fresh literal, and the outcome listeners receive the same object).
  // An explicit value is kept; no producer sets one today.
  if (row[WRITER_BOOT_ID_COLUMN] === undefined && buf.columns.includes(WRITER_BOOT_ID_COLUMN)) {
    row[WRITER_BOOT_ID_COLUMN] = bootId;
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

function buildInsertStatement(
  tableName: string,
  columns: string[],
  rows: ArchiveRow[],
  defaultOnUndefined: Set<string>,
) {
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
  return sql`INSERT INTO ${tableSql} (${colSql}) VALUES ${sql.join(rowFragments, sql`, `)}`;
}

/**
 * Row 119 P6 (Langston Step-2 C-3): run one chunk's INSERT on a client this writer checked out, with the release
 * discipline pg-pool 3.7.0's own `query()` applies to the client it checks out (`index.js:404-424`): an `'error'`
 * listener with a released flag guards the statement, fails it and releases the client with that error; on completion
 * the listener is removed and the client released once, with the statement's error if it had one, so a broken client is
 * destroyed rather than returned to the pool. A synchronous throw takes the same release. Drizzle's own statement path,
 * parameters and JSONB binding are unchanged (`drizzle({ client })`).
 */
async function insertChunkOnClient(
  client: PoolClient,
  tableName: string,
  columns: string[],
  rows: ArchiveRow[],
  defaultOnUndefined: Set<string>,
): Promise<void> {
  let released = false;
  const release = (err?: Error): void => {
    if (released) return;
    released = true;
    client.release(err);
  };
  let failStatement: (err: Error) => void = () => {};
  const clientFailed = new Promise<never>((_resolve, reject) => { failStatement = reject; });
  clientFailed.catch(() => {}); // settled only on a client error; never left as an unhandled rejection
  const onError = (err: Error): void => {
    client.removeListener('error', onError);
    release(err);
    failStatement(err);
  };
  client.once('error', onError);
  try {
    const stmt = buildInsertStatement(tableName, columns, rows, defaultOnUndefined);
    await Promise.race([drizzle({ client }).execute(stmt), clientFailed]);
    client.removeListener('error', onError);
    release();
  } catch (err) {
    client.removeListener('error', onError);
    release(err instanceof Error ? err : new Error(String(err)));
    throw err;
  }
}

/** Row 119 P7: no new chunk may start once the writer is closed or the drain's chunk stop has passed. */
function mayStartChunk(): boolean {
  return !writerClosed && (chunkStopAt === null || Date.now() < chunkStopAt);
}

/**
 * Row 119 P6 single-flight. `flushing` is set here, synchronously, before the flush's first await, so a tick that
 * arrives while this flush waits for its slot finds it set and skips the table (Langston Step-2 C-4). It is cleared when
 * the flush ends, however it ends. This flag is what keeps two flushes of one table from taking the same rows (C-1(b)).
 */
function flushTable(tableName: string, buf: TableBuffer): Promise<void> {
  if (buf.flushing || buf.rows.length === 0 || writerClosed) return Promise.resolve();
  buf.flushing = true;
  const run = runFlush(tableName, buf).finally(() => {
    buf.flushing = false;
    buf.inFlight = null;
  });
  buf.inFlight = run;
  return run;
}

async function runFlush(tableName: string, buf: TableBuffer): Promise<void> {
  // B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, P1, `#1078`): take the slot FIRST, and only then take rows out of the
  // buffer, so a slot timeout leaves the buffer untouched and loses nothing.
  try {
    await acquireSlot();
  } catch {
    // Row 119 C-2: two branches that stood in this function are deleted as unreachable under single-flight. (1) Here,
    // `if (buf.rows.length === 0) return;` — a timeout on a buffer another flush of this table had emptied while this
    // one waited. (2) After the slot, `if (drained.length === 0)` — the same race seen from the flush that got the
    // slot. No other flush of this table can run now, so the only thing that can empty the buffer during the wait is
    // the shutdown report, which owns every row from then on (`writerClosed`, below). A timeout is counted and logged
    // but does NOT write lastError: that field holds the last real failure (row 120 Step 4 C-6).
    if (writerClosed) return;
    buf.slotTimeouts++;
    console.warn(`[B70][ARCH] slot timeout table='${tableName}' — kept ${buf.rows.length} rows for the next flush`);
    return;
  }
  // Row 119 P6: one connection per chunk, rows taken only once it is in hand. `takenThisSlot` enforces
  // MAX_ROWS_PER_ACQUISITION (C-1(c)).
  let takenThisSlot = 0;
  let written = 0;
  let failed = false;
  try {
    while (takenThisSlot < MAX_ROWS_PER_ACQUISITION && buf.rows.length > 0 && mayStartChunk()) {
      let client: PoolClient;
      try {
        client = await pool.connect();
      } catch (err) {
        // Caught by PHASE, not by message (Langston r2 C-5): nothing has left the buffer, so nothing is lost.
        buf.acquireFailures++;
        console.warn(
          `[B70][ARCH] connection not acquired table='${tableName}' — kept ${buf.rows.length} rows for the next flush: ` +
            `${err instanceof Error ? err.message : String(err)}`,
        );
        break;
      }
      // A connection that arrives after the drain's stop point sends nothing: it is released and no row is taken, so a
      // row still buffered at the shutdown report is certain never to have been sent.
      if (!mayStartChunk() || buf.rows.length === 0) {
        client.release();
        break;
      }
      const chunk = buf.rows.splice(0, Math.min(CHUNK_SIZE, MAX_ROWS_PER_ACQUISITION - takenThisSlot));
      takenThisSlot += chunk.length;
      const running: RunningChunk = { rows: chunk, reported: false };
      buf.runningChunk = running;
      let insertError: unknown = null;
      try {
        await insertChunkOnClient(client, tableName, buf.columns, chunk, buf.defaultOnUndefined);
      } catch (err) {
        insertError = err;
      } finally {
        buf.runningChunk = null;
      }
      if (running.reported) {
        // The shutdown report already gave these rows `shutdown_indeterminate`; no second outcome.
        buf.lateAfterShutdownReport += chunk.length;
        continue;
      }
      if (insertError !== null) {
        const msg = insertError instanceof Error ? insertError.message : String(insertError);
        buf.lastError = msg;
        buf.flushFailedRows += chunk.length;
        console.error(
          `[B70][ARCH] flush failed table='${tableName}' (${chunk.length} rows of the failed chunk dropped, ` +
            `${written} written earlier in this flush, ${buf.rows.length} still buffered): ${msg}`,
        );
        notifyLost(tableName, chunk, 'flush_failed');
        failed = true;
        break;
      }
      written += chunk.length;
      buf.totalFlushed += chunk.length;
      notifyWritten(tableName, chunk);
    }
    // Only a flush that wrote something and did not fail records success: an empty "success" would erase a real
    // earlier error (row 120 P2).
    if (written > 0 && !failed) {
      buf.lastFlushAt = Date.now();
      buf.lastError = null;
    }
  } finally {
    releaseSlot();
  }
}

let flushTimer: NodeJS.Timeout | null = null;

/** One tick: one flush per table, all tables together (each skips a table whose flush is still running). */
function flushAllTables(): Promise<void> {
  const tasks: Promise<void>[] = [];
  for (const [tableName, buf] of buffers.entries()) {
    tasks.push(flushTable(tableName, buf));
  }
  return Promise.all(tasks).then(() => undefined);
}

export function startArchiveBatchWriter(): void {
  if (flushTimer) return;
  flushTimer = setInterval(() => {
    flushAllTables().catch((err) => {
      console.error(`[B70][ARCH] flush tick error: ${err instanceof Error ? err.message : String(err)}`);
    });
  }, BATCH_FLUSH_INTERVAL_MS);
  console.log(
    `[B70][ARCH] batch writer started (flush every ${BATCH_FLUSH_INTERVAL_MS / 1000}s, ` +
      `max ${MAX_CONCURRENT_INSERTS} concurrent inserts, queueMax=${queueMax}, max ${MAX_ROWS_PER_ACQUISITION} rows per slot)`,
  );
}

/**
 * Row 119 P9 (Langston Step-2 C-2): the B70 drain's 700 ms budget row, by named reserve, measured back from the
 * deadline. New chunks start until `deadline - B70_CHUNK_STOP_RESERVE_MS`; statements already running get until
 * `deadline - (B70_LEDGER_CLOSE_RESERVE_MS + B70_PAGE_RESERVE_MS)`; the capture ledgers' close has the next
 * `B70_LEDGER_CLOSE_RESERVE_MS` (raced); the page has the last `B70_PAGE_RESERVE_MS`. The page leg is DECLARED, not
 * enforced: the alert-store write is synchronous and cannot be pre-empted, so the stderr line is written first.
 * Of the 700 ms row, new chunks may start in the first 250 ms when every earlier step spends its full row (the deadline is
 * absolute, so earlier steps that finish early give this step more); the fence test asserts 250 + 150 + 150 + 150 = 700.
 */
export const B70_LEDGER_CLOSE_RESERVE_MS = 150;
export const B70_PAGE_RESERVE_MS = 150;
/** The time a statement already running at the chunk stop has to land before the drain stops waiting. */
export const B70_STATEMENT_LANDING_MS = 150;
export const B70_CHUNK_STOP_RESERVE_MS = B70_STATEMENT_LANDING_MS + B70_LEDGER_CLOSE_RESERVE_MS + B70_PAGE_RESERVE_MS;

export interface ArchiveShutdownTableResidue {
  refused: number;
  written: number;
  /** Buffered and never sent: cause `shutdown`. */
  certain: number;
  /** In a statement still running: cause `shutdown_indeterminate`. */
  indeterminate: number;
}

export interface ArchiveShutdownResidue {
  tables: Record<string, ArchiveShutdownTableResidue>;
  refused: number;
  written: number;
  certain: number;
  indeterminate: number;
  /** True when the drain stopped waiting at its statement stop rather than finishing. */
  deadlineReached: boolean;
}

/** Drain one table: wait for its running flush, then flush until it is empty or no new chunk may start. */
async function drainTable(tableName: string, buf: TableBuffer): Promise<void> {
  if (buf.inFlight) await buf.inFlight;
  while (buf.rows.length > 0 && mayStartChunk()) {
    const before = buf.rows.length;
    await flushTable(tableName, buf);
    // No row taken (no connection, no slot, or the stop point passed): trying again now changes nothing.
    if (buf.rows.length >= before) break;
  }
}

/**
 * B-ARCHIVE-WRITER-LIFECYCLE row 119 P7 (OBJ-5): the B70 shutdown drain. Never throws. Every await is bounded by the
 * deadline: the drain itself awaits only the per-table drains raced against the statement stop, and those contain
 * every slot wait, connection wait, statement and running flush (Langston Step-2 C-1).
 *  1. close intake: every enqueue is refused, returns false and is counted per table;
 *  2. clear the timer; each table first waits for its running flush;
 *  3. flush each table (one slot and up to 5,000 rows per flush, as on the timer path) until it is empty or the chunk
 *     stop `deadlineAt - B70_CHUNK_STOP_RESERVE_MS` passes;
 *  4. stop waiting at `deadlineAt - (ledger + page reserves)` and close the writer: no chunk starts and no row is taken
 *     after this, and a connection that arrives later is released at once;
 *  5. report every remaining row exactly once: buffered rows `shutdown`, rows in a running statement
 *     `shutdown_indeterminate`; a statement that finishes later gets no second outcome (`lateAfterShutdownReport`);
 *  6. write one stderr line with the refused, written, certain and indeterminate counts per table, before the caller
 *     closes the ledgers and raises the page, so the loss is on record even if those overrun.
 * Replaces `stopArchiveBatchWriter`, which had no production caller (rule 18).
 */
export async function drainArchiveBatchWriterForShutdown(deadlineAt: number): Promise<ArchiveShutdownResidue> {
  const writtenBefore = new Map<string, number>();
  for (const [name, buf] of buffers.entries()) writtenBefore.set(name, buf.totalFlushed);
  let deadlineReached = false;
  try {
    intakeClosed = true;
    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
    chunkStopAt = deadlineAt - B70_CHUNK_STOP_RESERVE_MS;
    const statementStopAt = deadlineAt - B70_LEDGER_CLOSE_RESERVE_MS - B70_PAGE_RESERVE_MS;
    const drains = Promise.all([...buffers.entries()].map(([name, buf]) => drainTable(name, buf)));
    deadlineReached = (await untilDeadline(drains, statementStopAt)) === DEADLINE_REACHED;
  } catch (err) {
    console.error(`[B70][ARCH][SHUTDOWN] drain error (the residue below is still reported): ${err instanceof Error ? err.message : String(err)}`);
  }
  writerClosed = true;

  const residue: ArchiveShutdownResidue = { tables: {}, refused: 0, written: 0, certain: 0, indeterminate: 0, deadlineReached };
  for (const [name, buf] of buffers.entries()) {
    const certainRows = buf.rows.splice(0);
    buf.shutdownLost += certainRows.length;
    notifyLost(name, certainRows, 'shutdown');
    let indeterminate = 0;
    const running = buf.runningChunk;
    if (running && !running.reported) {
      running.reported = true;
      indeterminate = running.rows.length;
      buf.shutdownIndeterminate += indeterminate;
      notifyLost(name, running.rows, 'shutdown_indeterminate');
    }
    const t: ArchiveShutdownTableResidue = {
      refused: buf.refusedAtShutdown,
      written: buf.totalFlushed - (writtenBefore.get(name) ?? buf.totalFlushed),
      certain: certainRows.length,
      indeterminate,
    };
    residue.tables[name] = t;
    residue.refused += t.refused;
    residue.written += t.written;
    residue.certain += t.certain;
    residue.indeterminate += t.indeterminate;
  }
  const perTable = Object.entries(residue.tables)
    .map(([n, t]) => `${n}:refused=${t.refused},written=${t.written},certain=${t.certain},indeterminate=${t.indeterminate}`)
    .join(' ');
  console.error(
    `[B70][ARCH][SHUTDOWN] drain ${deadlineReached ? 'stopped at its deadline' : 'finished'}: refused=${residue.refused} ` +
      `written=${residue.written} certain_lost=${residue.certain} indeterminate=${residue.indeterminate} ${perTable}`,
  );
  return residue;
}

export interface ArchiveStats {
  bufferDepth: number;
  overflowDrops: number;
  totalFlushed: number;
  flushFailedRows: number;
  slotTimeouts: number;
  acquireFailures: number;
  refusedAtShutdown: number;
  shutdownLost: number;
  shutdownIndeterminate: number;
  lateAfterShutdownReport: number;
  /** Row 119 P6: a flush of this table is running now. */
  flushing: boolean;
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
      acquireFailures: buf.acquireFailures,
      refusedAtShutdown: buf.refusedAtShutdown,
      shutdownLost: buf.shutdownLost,
      shutdownIndeterminate: buf.shutdownIndeterminate,
      lateAfterShutdownReport: buf.lateAfterShutdownReport,
      flushing: buf.flushing,
      lastFlushAt: buf.lastFlushAt,
      lastError: buf.lastError,
    };
  }
  return out;
}

/** Test-only: run one timer tick now (the timer path's flush, as the 5 s interval runs it). */
export function _runFlushTickForTests(): Promise<void> {
  return flushAllTables();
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
  intakeClosed = false;
  writerClosed = false;
  chunkStopAt = null;
}
