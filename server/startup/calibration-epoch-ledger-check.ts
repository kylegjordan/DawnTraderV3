/**
 * B-EPOCH-PARITY-FENCE (row 99, #900/#901/#910) P7.4 + P7.5 — the boot linkage check and drift alert for the
 * calibration-epoch boundary ledger (`calibration_epoch_boundaries`, migration 2026-12-07-b-epoch-parity-fence-a.sql).
 *
 * WHAT IT CHECKS — the same three things the migration's own check block RAISEs on (that file, the P7.4 block), so a
 * break the migration would refuse is also visible on every boot after it:
 *   1. CELLS: the ledger's (source, asset_class) cells and the live `module_constants` calibration_epoch rows'
 *      (constant_name, asset_class) cells are the same set, both ways.
 *   2. CHAIN: per cell, ordered by to_epoch, the first row is a `creation` and every later row's from_epoch equals
 *      the prior row's to_epoch.
 *   3. END = LIVE: per live row, the cell's last to_epoch equals the live value. Stricter than the migration's
 *      `::numeric::int` cast in one place, stated: a live value that is not a whole number is reported as its own
 *      break rather than rounded (`getCalibrationEpoch` refuses such a value anyway, P5.2).
 *
 * WHY IT EXISTS AT BOOT (pre-audit F-1, P7.5): the migration-side static fence (P7.6) reads migration files and cannot
 * see a raw hand UPDATE of module_constants — 4 of the 20 historical bumps were exactly that — nor a rollback file that
 * reverts module_constants (the fence reads forward migrations only). A hand bump or a rollback that skips the ledger
 * shows up here as a live value that differs from the cell's last to_epoch. This is the detector for that class.
 *
 * SCOPE AND DUPLICATES (Step 4 R-1): the live read computes in SQL whether each calibration_epoch row sits on the
 * (exchange, strategy, regime) = ('*','*','*') scope. A row off that scope is reported as its own break and kept out of
 * the cell comparison (so it can neither stand in for, nor overwrite, the real cell); a cell key that appears twice on
 * either side is reported as a break rather than one row silently replacing the other.
 *
 * WHAT IT DOES ON A BREAK: logs, and raises ONE warning on the operational alert queue (the crew's §10.5 read). It does
 * NOT refuse boot and does NOT write the ledger. Recovery is crew work: a `writer-unrecovered` ledger row citing the
 * live row, written through a reviewed migration (pre-audit P7.4/P7.5). Channel (P7.5 "confirmed at Step 3"): the
 * operational queue only, not the website banner — the disposition is a crew action, and no user-facing page should
 * carry a governance-record gap.
 *
 * A check that cannot run is reported as such (a separate "blind" alert), never read as clean. A CONNECTION-class read
 * failure is NOT blind (Step 4 R-2): it is rethrown so the enclosing withBootRetry('settings warm-up (B72)') waits for
 * the database and re-runs the step, exactly as for every other boot read. Blind is only for a failure a retry cannot
 * fix — a missing relation, a parse failure, a permission refusal.
 *
 * ROLLED BACK ON PURPOSE (B-ROLLBACK-EPOCH-FORWARD P8, pre-audit A6 / C-4): fence-a's rollback DROPs the ledger table,
 * so after it this read fails with SQLSTATE 42P01 (undefined_table). That alone cannot tell a deliberate rollback from
 * a table lost by accident, so on 42P01 from the LEDGER read (the only relation that query names) the check asks
 * `_migrations` whether `2026-12-07-b-epoch-parity-fence-a.sql` is still recorded. Absent ⇒ the rollback ran (it deletes
 * its own forward row) OR fence-a was never applied on this database (a fresh database, a dump restored from before
 * it) — the two read identically here, so the log names both (Langston N-1): log only, outcome `ledger-rolled-back`,
 * no alert. Present, or that read fails ⇒ blind, as
 * before. The code is read from the thrown error's own `code` field: drizzle-orm 0.39.1's node-postgres session
 * passes the pg client's rejection through unwrapped (`node-postgres/session.js` NodePgPreparedQuery.execute →
 * `client.query`), and the pool instrument rethrows it as is (`db-pool-instrument.ts`). The integration suite drives a
 * real dropped table through drizzle and asserts that field (`b-rollback-epoch-forward-db.test.ts`, "the boot check
 * after fence-a's rollback").
 *
 * CLEARING EDGE (Step 4 R-3): both alerts resolve on the first boot that logs "calibration-epoch ledger reconciles to
 * live". Neither is acknowledged: an ack would hide the next occurrence behind the same dedupe key.
 */

import { sql, type SQL } from 'drizzle-orm';

export interface LedgerRow {
  source: string;
  asset_class: string;
  kind: string;
  from_epoch: number | string | null;
  to_epoch: number | string;
}

export interface LiveEpochRow {
  constant_name: string;
  asset_class: string;
  value: number | string | null;
  /** Computed in SQL: exchange, strategy and regime are all '*'. Only `true` counts as on scope. */
  in_scope: boolean;
  /** exchange/strategy/regime, for the break line of an off-scope row. */
  scope: string;
}

const cellKey = (source: string, assetClass: string) => `${source}|${assetClass}`;
const toNum = (v: number | string | null): number | null => (v === null || v === undefined ? null : Number(v));

/**
 * Pure: every break between the ledger and the live epochs, one line each. Empty = the ledger reconciles to live.
 */
export function findLedgerBreaks(ledger: readonly LedgerRow[], live: readonly LiveEpochRow[]): string[] {
  const breaks: string[] = [];

  const byCell = new Map<string, LedgerRow[]>();
  const ledgerKeys = new Map<string, number>();
  for (const row of ledger) {
    const k = cellKey(row.source, row.asset_class);
    const list = byCell.get(k);
    if (list) list.push(row);
    else byCell.set(k, [row]);
    const dupKey = `${k}|${row.to_epoch}`;
    ledgerKeys.set(dupKey, (ledgerKeys.get(dupKey) ?? 0) + 1);
  }
  // 0. Scope and duplicates (R-1). An off-scope live row is its own break and never enters the cell map; a duplicate
  //    live cell is a break and the cell is then compared on its FIRST row only, so the report is deterministic.
  const liveCells = new Map<string, LiveEpochRow>();
  const liveDupes = new Map<string, number>();
  for (const row of live) {
    const k = cellKey(row.constant_name, row.asset_class);
    if (row.in_scope !== true) {
      breaks.push(`cell ${k}: live calibration_epoch row off the (*,*,*) scope (${row.scope}), value ${String(row.value)}`);
      continue;
    }
    if (liveCells.has(k)) liveDupes.set(k, (liveDupes.get(k) ?? 1) + 1);
    else liveCells.set(k, row);
  }
  for (const k of Array.from(liveDupes.keys()).sort()) {
    breaks.push(`cell ${k}: ${liveDupes.get(k)} live calibration_epoch rows on the (*,*,*) scope, expected one`);
  }
  for (const k of Array.from(ledgerKeys.keys()).sort()) {
    const n = ledgerKeys.get(k)!;
    if (n > 1) breaks.push(`ledger ${k.replace(/\|([^|]*)$/, ' to_epoch $1')}: ${n} rows, expected one`);
  }

  // 1. Cells, both directions.
  for (const k of Array.from(byCell.keys()).sort()) {
    if (!liveCells.has(k)) breaks.push(`cell ${k}: in the ledger, no live calibration_epoch row`);
  }
  for (const k of Array.from(liveCells.keys()).sort()) {
    if (!byCell.has(k)) breaks.push(`cell ${k}: live calibration_epoch row, no ledger rows`);
  }

  // 2. Chain, per cell, ordered by to_epoch.
  for (const k of Array.from(byCell.keys()).sort()) {
    const rows = [...byCell.get(k)!].sort((a, b) => Number(a.to_epoch) - Number(b.to_epoch));
    rows.forEach((row, i) => {
      if (i === 0) {
        if (row.kind !== 'creation') {
          breaks.push(`cell ${k}: first row (to_epoch ${row.to_epoch}) is '${row.kind}', not a creation`);
        }
      } else {
        const prevTo = toNum(rows[i - 1].to_epoch);
        if (toNum(row.from_epoch) !== prevTo) {
          breaks.push(`cell ${k}: row to_epoch ${row.to_epoch} has from_epoch ${row.from_epoch}, prior to_epoch is ${prevTo}`);
        }
      }
    });
  }

  // 3. End = live.
  for (const k of Array.from(liveCells.keys()).sort()) {
    const rows = byCell.get(k);
    if (!rows) continue; // already reported under 1
    const lastTo = Math.max(...rows.map((r) => Number(r.to_epoch)));
    const liveValue = toNum(liveCells.get(k)!.value);
    if (liveValue === null || !Number.isFinite(liveValue) || !Number.isInteger(liveValue)) {
      breaks.push(`cell ${k}: live value ${String(liveCells.get(k)!.value)} is not a whole number`);
    } else if (liveValue !== lastTo) {
      breaks.push(`cell ${k}: live value ${liveValue}, ledger ends at ${lastTo}`);
    }
  }

  return breaks;
}

export interface LedgerCheckDeps {
  readLedger: () => Promise<LedgerRow[]>;
  readLive: () => Promise<LiveEpochRow[]>;
  raiseAlert: (opts: { title: string; body: string; dedupeKey: string; metadata: Record<string, unknown> }) => Promise<void>;
  /** True for a database-connection failure that withBootRetry re-runs (R-2). Default: the shared outage predicate. */
  isRetryable?: (err: unknown) => Promise<boolean> | boolean;
  /** P8: is fence-a's forward file still recorded in `_migrations`? Asked only when the ledger read fails with 42P01. */
  readFenceAApplied?: () => Promise<boolean>;
}

/** The forward migration that creates the ledger; its rollback deletes this `_migrations` row (P8). */
export const FENCE_A_MIGRATION = '2026-12-07-b-epoch-parity-fence-a.sql';

/** PURE. The SQLSTATE on a thrown pg error, read from its own `code` field (see the header), or null. */
export function sqlStateOf(err: unknown): string | null {
  if (err === null || typeof err !== 'object') return null;
  const code = (err as { code?: unknown }).code;
  return typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code) ? code : null;
}

/** The sentence both alert bodies carry (R-3): the clearing edge, and why the alert is not acknowledged. */
export const LEDGER_ALERT_CLEARING =
  'Resolve on the first boot that logs "calibration-epoch ledger reconciles to live"; do not acknowledge — an ack ' +
  'would hide the next occurrence behind the same dedupe key.';

export const LEDGER_DRIFT_DEDUPE_KEY = 'calibration-epoch-ledger-drift';
export const LEDGER_BLIND_DEDUPE_KEY = 'calibration-epoch-ledger-check-blind';

/** The executor the three reads need: drizzle's `db.execute`, or any drizzle instance over one pg client (the
 * integration suite builds one over its open transaction so the read sees a table dropped inside it). */
export interface LedgerSqlExecutor {
  execute: (query: SQL) => Promise<unknown>;
}

/** The three default reads over a given executor. The boot path binds them to the app's `db` (below). */
export function ledgerReadsFor(exec: LedgerSqlExecutor): Pick<Required<LedgerCheckDeps>, 'readLedger' | 'readLive' | 'readFenceAApplied'> {
  return {
    async readLedger() {
      const res = await exec.execute(sql`
        SELECT source, asset_class, kind, from_epoch, to_epoch
          FROM calibration_epoch_boundaries
         ORDER BY source, asset_class, to_epoch
      `);
      return ((res as any).rows ?? []) as LedgerRow[];
    },
    async readLive() {
      // R-1: the scope test is computed here, in SQL, and every row is returned so an off-scope row is COUNTED as a
      // break by findLedgerBreaks rather than dropped. The scope columns are NOT NULL in the schema; the coalesce
      // makes a NULL off scope anyway rather than trusting that.
      const res = await exec.execute(sql`
        SELECT constant_name, asset_class, value::text AS value,
               coalesce(exchange = '*' AND strategy = '*' AND regime = '*', false) AS in_scope,
               coalesce(exchange, 'NULL') || '/' || coalesce(strategy, 'NULL') || '/' || coalesce(regime, 'NULL') AS scope
          FROM module_constants
         WHERE module_name = 'calibration_epoch'
         ORDER BY constant_name, asset_class, exchange, strategy, regime
      `);
      return ((res as any).rows ?? []) as LiveEpochRow[];
    },
    async readFenceAApplied() {
      const res = await exec.execute(sql`SELECT count(*)::int AS n FROM _migrations WHERE name = ${FENCE_A_MIGRATION}`);
      const n = Number(((res as any).rows ?? [])[0]?.n);
      if (!Number.isInteger(n)) throw new Error(`_migrations count for ${FENCE_A_MIGRATION} is not a whole number`);
      return n > 0;
    },
  };
}

async function appReads() {
  const { db } = await import('../db.js');
  return ledgerReadsFor(db as unknown as LedgerSqlExecutor);
}
async function defaultReadLedger(): Promise<LedgerRow[]> { return (await appReads()).readLedger(); }
async function defaultReadLive(): Promise<LiveEpochRow[]> { return (await appReads()).readLive(); }
async function defaultReadFenceAApplied(): Promise<boolean> { return (await appReads()).readFenceAApplied(); }

async function defaultRaiseAlert(opts: { title: string; body: string; dedupeKey: string; metadata: Record<string, unknown> }): Promise<void> {
  const { addAlert } = await import('../services/system-alerts.js');
  await addAlert({
    triggers_at: new Date(),
    category: 'governance',
    severity: 'warning',
    title: opts.title,
    body: opts.body,
    metadata: { source: 'b72-warmup:calibration-epoch-ledger-check', ...opts.metadata },
    dedupe_key: opts.dedupeKey,
  });
}

async function defaultIsRetryable(err: unknown): Promise<boolean> {
  const { isDbConnectionClassError } = await import('../db-outage.js');
  return isDbConnectionClassError(err);
}

const defaultDeps: LedgerCheckDeps = {
  readLedger: defaultReadLedger,
  readLive: defaultReadLive,
  raiseAlert: defaultRaiseAlert,
  isRetryable: defaultIsRetryable,
  readFenceAApplied: defaultReadFenceAApplied,
};

export type LedgerCheckOutcome =
  | { status: 'reconciled'; cells: number }
  | { status: 'drift'; breaks: string[] }
  | { status: 'blind'; error: string }
  | { status: 'ledger-rolled-back' };

/**
 * Runs the check. Throws ONLY a connection-class read failure, so withBootRetry re-runs the warm-up (R-2); every other
 * path returns an outcome, and an alert that fails to write is logged.
 */
export async function checkCalibrationEpochLedger(deps: LedgerCheckDeps = defaultDeps): Promise<LedgerCheckOutcome> {
  const isRetryable = deps.isRetryable ?? defaultIsRetryable;
  const [ledgerRes, liveRes] = await Promise.allSettled([deps.readLedger(), deps.readLive()]);
  // R-2: a connection-class failure on either read is rethrown for withBootRetry, before any other reading of it.
  for (const r of [ledgerRes, liveRes]) {
    if (r.status === 'rejected' && (await isRetryable(r.reason))) throw r.reason;
  }

  if (ledgerRes.status === 'rejected' || liveRes.status === 'rejected') {
    const failed = ledgerRes.status === 'rejected' ? ledgerRes.reason : (liveRes as PromiseRejectedResult).reason;
    let error = failed instanceof Error ? failed.message : String(failed);

    // P8: the ledger table is missing and the live read worked — ask whether fence-a was rolled back on purpose.
    if (ledgerRes.status === 'rejected' && liveRes.status === 'fulfilled' && sqlStateOf(ledgerRes.reason) === '42P01') {
      let applied: boolean | null = null;
      try {
        applied = await (deps.readFenceAApplied ?? defaultReadFenceAApplied)();
      } catch (fenceErr) {
        if (await isRetryable(fenceErr)) throw fenceErr;
        error += `; and the _migrations read for ${FENCE_A_MIGRATION} failed: ${fenceErr instanceof Error ? fenceErr.message : String(fenceErr)}`;
      }
      if (applied === false) {
        console.log(
          `[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger check skipped: the ledger table is absent and ` +
          `${FENCE_A_MIGRATION} is not in _migrations (table absent and fence-a not recorded: rolled back, or never ` +
          `applied on this database, e.g. a dump restored from before it). Not a clean result: ` +
          `there is no ledger to compare until fence-a is re-applied.`,
        );
        return { status: 'ledger-rolled-back' };
      }
      if (applied === true) error += `; ${FENCE_A_MIGRATION} is still recorded in _migrations, so the table was not removed by its rollback`;
    }

    console.warn(`[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger check could NOT run (not a clean read): ${error}`);
    try {
      await deps.raiseAlert({
        title: 'Calibration-epoch ledger check could not run at boot',
        body:
          `The boot check that compares calibration_epoch_boundaries with the live calibration_epoch settings could not ` +
          `read one of them: ${error}. Its silence this boot is not a clean result. Boot continued. ${LEDGER_ALERT_CLEARING}`,
        dedupeKey: LEDGER_BLIND_DEDUPE_KEY,
        metadata: { error },
      });
    } catch (alertErr) {
      console.error('[B-EPOCH-PARITY-FENCE][warmup] failed to raise the ledger-check-blind alert:', alertErr instanceof Error ? alertErr.message : alertErr);
    }
    return { status: 'blind', error };
  }
  const ledger = ledgerRes.value;
  const live = liveRes.value;

  const breaks = findLedgerBreaks(ledger, live);
  if (breaks.length === 0) {
    console.log(`[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger reconciles to live: ${live.length} cells, ${ledger.length} ledger rows`);
    return { status: 'reconciled', cells: live.length };
  }

  console.warn(`[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger DRIFT (${breaks.length}); boot continues:\n  ${breaks.join('\n  ')}`);
  try {
    await deps.raiseAlert({
      title: `Calibration-epoch ledger does not reconcile to live settings (${breaks.length})`,
      body:
        `The boundary ledger and the live calibration_epoch settings disagree:\n- ${breaks.join('\n- ')}\n` +
        `Most likely cause: an epoch was changed by hand without a ledger row. Recovery: a writer-unrecovered ledger ` +
        `row citing the live row, through a reviewed migration (B-EPOCH-PARITY-FENCE pre-audit P7.4/P7.5). Boot continued. ` +
        LEDGER_ALERT_CLEARING,
      dedupeKey: LEDGER_DRIFT_DEDUPE_KEY,
      metadata: { breaks },
    });
  } catch (alertErr) {
    console.error('[B-EPOCH-PARITY-FENCE][warmup] failed to raise the ledger-drift alert:', alertErr instanceof Error ? alertErr.message : alertErr);
  }
  return { status: 'drift', breaks };
}
