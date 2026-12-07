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
 * see a raw hand UPDATE of module_constants — 4 of the 20 historical bumps were exactly that. A hand bump that skips
 * the ledger shows up here as a live value past the cell's last to_epoch. This is the detector for that class.
 *
 * WHAT IT DOES ON A BREAK: logs, and raises ONE warning on the operational alert queue (the crew's §10.5 read). It does
 * NOT refuse boot and does NOT write the ledger. Recovery is crew work: a `writer-unrecovered` ledger row citing the
 * live row, written through a reviewed migration (pre-audit P7.4/P7.5). Channel (P7.5 "confirmed at Step 3"): the
 * operational queue only, not the website banner — the disposition is a crew action, and no user-facing page should
 * carry a governance-record gap.
 *
 * A check that cannot run is reported as such (a separate "blind" alert), never read as clean.
 */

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
}

const cellKey = (source: string, assetClass: string) => `${source}|${assetClass}`;
const toNum = (v: number | string | null): number | null => (v === null || v === undefined ? null : Number(v));

/**
 * Pure: every break between the ledger and the live epochs, one line each. Empty = the ledger reconciles to live.
 */
export function findLedgerBreaks(ledger: readonly LedgerRow[], live: readonly LiveEpochRow[]): string[] {
  const breaks: string[] = [];

  const byCell = new Map<string, LedgerRow[]>();
  for (const row of ledger) {
    const k = cellKey(row.source, row.asset_class);
    const list = byCell.get(k);
    if (list) list.push(row);
    else byCell.set(k, [row]);
  }
  const liveCells = new Map<string, LiveEpochRow>();
  for (const row of live) liveCells.set(cellKey(row.constant_name, row.asset_class), row);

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
}

export const LEDGER_DRIFT_DEDUPE_KEY = 'calibration-epoch-ledger-drift';
export const LEDGER_BLIND_DEDUPE_KEY = 'calibration-epoch-ledger-check-blind';

async function defaultReadLedger(): Promise<LedgerRow[]> {
  const { db } = await import('../db.js');
  const { sql } = await import('drizzle-orm');
  const res = await db.execute(sql`
    SELECT source, asset_class, kind, from_epoch, to_epoch
      FROM calibration_epoch_boundaries
     ORDER BY source, asset_class, to_epoch
  `);
  return ((res as any).rows ?? []) as LedgerRow[];
}

async function defaultReadLive(): Promise<LiveEpochRow[]> {
  const { db } = await import('../db.js');
  const { sql } = await import('drizzle-orm');
  const res = await db.execute(sql`
    SELECT constant_name, asset_class, value::text AS value
      FROM module_constants
     WHERE module_name = 'calibration_epoch'
  `);
  return ((res as any).rows ?? []) as LiveEpochRow[];
}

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

const defaultDeps: LedgerCheckDeps = {
  readLedger: defaultReadLedger,
  readLive: defaultReadLive,
  raiseAlert: defaultRaiseAlert,
};

export type LedgerCheckOutcome =
  | { status: 'reconciled'; cells: number }
  | { status: 'drift'; breaks: string[] }
  | { status: 'blind'; error: string };

/**
 * Runs the check. NEVER throws: every path returns an outcome, and an alert that fails to write is logged.
 */
export async function checkCalibrationEpochLedger(deps: LedgerCheckDeps = defaultDeps): Promise<LedgerCheckOutcome> {
  let ledger: LedgerRow[];
  let live: LiveEpochRow[];
  try {
    [ledger, live] = await Promise.all([deps.readLedger(), deps.readLive()]);
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.warn(`[B-EPOCH-PARITY-FENCE][warmup] calibration-epoch ledger check could NOT run (not a clean read): ${error}`);
    try {
      await deps.raiseAlert({
        title: 'Calibration-epoch ledger check could not run at boot',
        body:
          `The boot check that compares calibration_epoch_boundaries with the live calibration_epoch settings could not ` +
          `read one of them: ${error}. Its silence this boot is not a clean result. Boot continued.`,
        dedupeKey: LEDGER_BLIND_DEDUPE_KEY,
        metadata: { error },
      });
    } catch (alertErr) {
      console.error('[B-EPOCH-PARITY-FENCE][warmup] failed to raise the ledger-check-blind alert:', alertErr instanceof Error ? alertErr.message : alertErr);
    }
    return { status: 'blind', error };
  }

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
        `row citing the live row, through a reviewed migration (B-EPOCH-PARITY-FENCE pre-audit P7.4/P7.5). Boot continued.`,
      dedupeKey: LEDGER_DRIFT_DEDUPE_KEY,
      metadata: { breaks },
    });
  } catch (alertErr) {
    console.error('[B-EPOCH-PARITY-FENCE][warmup] failed to raise the ledger-drift alert:', alertErr instanceof Error ? alertErr.message : alertErr);
  }
  return { status: 'drift', breaks };
}
