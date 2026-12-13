/**
 * One-off re-score of VTS learning records stamped by the old replay (B-VTS-REPLAY-GAPS P-3.1, #1265).
 *
 * The old nightly replay scored each VTS record against a pooled stand-in rather than the record's own trade.
 * Two of its labels are therefore untrustworthy on every row that carries them:
 *   - `admitted_breakeven` with `source = 'db'` — the old fallback that read no real result, and
 *   - `unreplayable_real_rejected` — written when no CLOSED trade matched, including every record whose trade
 *     was simply still open on the night it was read.
 * This script re-decides exactly those rows with the same identity match and precedence the nightly pass now
 * runs (`decideReplayOutcome`, services/factor-replay-core.ts), so a re-scored row and a nightly row mean the
 * same thing.
 *
 * What it writes per row:
 *   - a terminal decision → the new outcome, stamped, with `rescored_from` naming the old label;
 *   - a held decision (trade still open, or the identity match is ambiguous) → the row is put BACK to pending
 *     (`replay_outcome` and `replay_completed_at` cleared), exactly the state the nightly pass leaves such a row
 *     in, so the nightly pass scores it when its trade closes. The old label was a guess; it is not kept.
 *
 * Safety:
 *   - `--dry-run` is the default and writes nothing; `--apply` is required to write.
 *   - The whole run holds the replay lock (services/replay-lock.ts); a refused lock exits non-zero.
 *   - Writes go in transactions of 1,000 rows. Each row's update is guarded on its old label still being there,
 *     and a transaction whose updated count differs from its planned count is rolled back and the run stops.
 *   - The warm-archive refusal (P-3.3): this batch has no reader for the B75 warm archive. A record labelled
 *     `unreplayable_result_unavailable` claims the result is absent from the trade files AND both archive tiers,
 *     so such a record whose trade closed inside a month whose hot partition has been dropped (per the current
 *     `data_archive_manifest`) cannot be proven absent here. `--apply` decides every row first and REFUSES to
 *     write anything unless that count is 0. (`unreplayable_never_filled` rests on the trade file's own positive
 *     statement, not on an absence, and is not counted.)
 *
 * Run order (pre-audit P-3.3): dry-run → Langston reads the counts → `--apply` outside 02:00-04:30Z.
 *   npm run vts:replay-rescore            # dry run
 *   npm run vts:replay-rescore -- --apply # write
 */

// Run by hand on staging (`npm run vts:replay-rescore`): load the server's .env first, as the nightly replay does,
// or the database login is missing.
import 'dotenv/config';
import { db } from '../db.js';
import { sql, type SQL } from 'drizzle-orm';
import { getConstant, GLOBAL_KEY } from '../services/module-constants-service.js';
import {
  decideReplayOutcome,
  emptyReplayCounts,
  loadReplayContext,
  tallyDecision,
  VTS_REPLAY_TERMINAL_LABELS,
  type PendingVtsRow,
  type ReplayContext,
  type ReplayDecision,
  type ReplayRunCounts,
} from '../services/factor-replay-core.js';
import { withReplayLock, type ReplayLockClient } from '../services/replay-lock.js';
import { VTS_RESCORE_OLD_LABEL_PREDICATE } from '../services/data-archive/vts-replay-floor.js';

/** The two old labels this script re-decides. */
export const RESCORE_OLD_LABELS = ['admitted_breakeven', 'unreplayable_real_rejected'] as const;
export type RescoreOldLabel = typeof RESCORE_OLD_LABELS[number];

/** Rows read and decided per pass. */
export const RESCORE_READ_BATCH = 5000;
/** Rows written per transaction (pre-audit P-3.1). */
export const RESCORE_WRITE_CHUNK = 1000;
/** A trade that closed within a day of a dropped month's span is treated as inside it. */
export const OFF_HOT_MARGIN_MS = 86_400_000;

export interface RescoreRow extends PendingVtsRow {
  old_label: RescoreOldLabel;
  /** Postgres's text form of `evaluated_at`, microseconds kept: the keyset cursor (F3, Langston Step 4). */
  cursor_at: string;
}

/** One planned write: a new outcome, or `null` to put the row back to pending. */
export interface RescoreWrite {
  id: number;
  oldLabel: RescoreOldLabel;
  outcome: Record<string, unknown> | null;
}

/** A month of `exit_decision_archive` whose hot partition has been dropped. */
export interface OffHotInterval {
  label: string;
  minMs: number;
  maxMs: number;
}

export interface RescoreResult {
  apply: boolean;
  lockRefused: boolean;
  /** Set when `--apply` refused to write because the off-hot count was not 0. */
  refusedOffHot: boolean;
  selected: number;
  /** Old label → asset class → count, over the selected rows. */
  before: Record<string, Record<string, number>>;
  /**
   * `admitted_breakeven` rows whose source is NOT 'db' — real results this re-score leaves alone — source → asset
   * class → count (Langston Step 4: printed beside BEFORE so the untouched remainder is visible).
   */
  breakevenKept: Record<string, Record<string, number>>;
  after: ReplayRunCounts;
  plannedWrites: number;
  plannedResets: number;
  written: number;
  offHotRisk: number;
  offHotSamples: Array<{ rowId: number; tradeId: string | null; closedAt: string | null }>;
  intervals: OffHotInterval[];
  filesRead: number;
  filesUnreadable: string[];
}

export interface RescoreDeps {
  selectBatch(cursor: { at: string; id: number } | null, limit: number): Promise<RescoreRow[]>;
  loadContext(rows: PendingVtsRow[], nowMs: number, openTradeWaitDays: number): Promise<ReplayContext & { filesRead: number; filesUnreadable: string[] }>;
  loadOffHotIntervals(): Promise<OffHotInterval[]>;
  readOpenTradeWaitDays(): Promise<number | undefined>;
  /** Count `admitted_breakeven` VTS rows whose source is not 'db', source → asset class → count. */
  countBreakevenKept(): Promise<Record<string, Record<string, number>>>;
  /** Apply one chunk in one transaction; returns the number of rows updated. Throws to roll back. */
  writeChunk(chunk: RescoreWrite[]): Promise<number>;
}

export function parseRescoreArgs(argv: string[]): { apply: boolean } {
  const unknown = argv.filter((a) => a !== '--apply' && a !== '--dry-run');
  if (unknown.length > 0) throw new Error(`unknown argument(s): ${unknown.join(' ')} (allowed: --dry-run, --apply)`);
  if (argv.includes('--apply') && argv.includes('--dry-run')) throw new Error('--apply and --dry-run are exclusive');
  return { apply: argv.includes('--apply') };
}

/**
 * True when this decision says the result is absent everywhere, the trade has no hot-archive row, and the
 * trade's close falls where only the warm or cold archive could hold its exit — the case this batch cannot read.
 */
export function isOffHotRisk(d: ReplayDecision, ctx: ReplayContext, intervals: OffHotInterval[]): boolean {
  if (d.kind !== 'write' || d.outcome.outcome !== 'unreplayable_result_unavailable') return false;
  const tradeId = typeof d.outcome.matched_trade_id === 'string' ? d.outcome.matched_trade_id : null;
  if (tradeId && ctx.hot.has(tradeId)) return false;
  const closedAtMs = tradeId ? ctx.identity.byId.get(tradeId)?.closedAtMs ?? null : null;
  if (closedAtMs === null) return true; // cannot place the close — cannot rule the warm archive out
  return intervals.some((iv) => closedAtMs >= iv.minMs - OFF_HOT_MARGIN_MS && closedAtMs <= iv.maxMs + OFF_HOT_MARGIN_MS);
}

/** Turn one decision into the row's planned write. */
export function planWrite(row: RescoreRow, d: ReplayDecision): RescoreWrite {
  if (d.kind === 'pending') return { id: row.id, oldLabel: row.old_label, outcome: null };
  return { id: row.id, oldLabel: row.old_label, outcome: { ...d.outcome, rescored_from: row.old_label } };
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * Decide every selected row; with `apply`, write them. Pass 1 decides and counts everything (dry run stops
 * here). With `apply` and an off-hot count of 0, pass 2 re-reads and re-decides each batch and writes it, so a
 * trade that closed between the passes is scored on its current state. The caller holds the replay lock.
 */
export async function runRescorePasses(opts: { apply: boolean; nowMs: number }, deps: RescoreDeps): Promise<RescoreResult> {
  const waitDays = await deps.readOpenTradeWaitDays();
  if (waitDays === undefined) {
    throw new Error('module_constants ablation_framework.b67_0_open_trade_wait_days is MISSING — refusing to re-score (a missing wait is never guessed)');
  }
  const intervals = await deps.loadOffHotIntervals();
  const breakevenKept = await deps.countBreakevenKept();
  const res: RescoreResult = {
    apply: opts.apply, lockRefused: false, refusedOffHot: false, selected: 0, before: {}, breakevenKept, after: emptyReplayCounts(),
    plannedWrites: 0, plannedResets: 0, written: 0, offHotRisk: 0, offHotSamples: [], intervals, filesRead: 0, filesUnreadable: [],
  };

  const pass = async (write: boolean): Promise<void> => {
    let cursor: { at: string; id: number } | null = null;
    for (;;) {
      const rows = await deps.selectBatch(cursor, RESCORE_READ_BATCH);
      if (rows.length === 0) break;
      const last = rows[rows.length - 1];
      cursor = { at: last.cursor_at, id: last.id };
      const ctx = await deps.loadContext(rows, opts.nowMs, waitDays);
      const writes: RescoreWrite[] = [];
      for (const row of rows) {
        const d = decideReplayOutcome(row, ctx);
        if (!write) {
          res.selected += 1;
          const perLabel = (res.before[row.old_label] ??= {});
          perLabel[row.asset_class] = (perLabel[row.asset_class] ?? 0) + 1;
          tallyDecision(res.after, d, row.asset_class);
          res.filesRead = Math.max(res.filesRead, ctx.filesRead);
          for (const f of ctx.filesUnreadable) if (!res.filesUnreadable.includes(f)) res.filesUnreadable.push(f);
          if (d.kind === 'pending') res.plannedResets += 1; else res.plannedWrites += 1;
        }
        if (isOffHotRisk(d, ctx, intervals)) {
          if (write) throw new Error(`row ${row.id} became an off-hot risk between passes — stopping; rows already written stay written`);
          res.offHotRisk += 1;
          if (res.offHotSamples.length < 20) {
            const tid = d.kind === 'write' && typeof d.outcome.matched_trade_id === 'string' ? d.outcome.matched_trade_id : null;
            const ms = tid ? ctx.identity.byId.get(tid)?.closedAtMs ?? null : null;
            res.offHotSamples.push({ rowId: row.id, tradeId: tid, closedAt: ms === null ? null : new Date(ms).toISOString() });
          }
        }
        if (write) writes.push(planWrite(row, d));
      }
      for (const part of chunk(writes, RESCORE_WRITE_CHUNK)) {
        const n = await deps.writeChunk(part);
        if (n !== part.length) throw new Error(`write chunk updated ${n} of ${part.length} rows — rolled back, stopping`);
        res.written += n;
      }
      if (rows.length < RESCORE_READ_BATCH) break;
    }
  };

  await pass(false);
  if (!opts.apply) return res;
  if (res.offHotRisk > 0) {
    res.refusedOffHot = true;
    return res;
  }
  await pass(true);
  return res;
}

// ── Database-backed dependencies ──────────────────────────────────────────────

// One text, shared with the disk-file job's replay floor (B-OUTCOME-CORPUS-CAPTURE P2e), so the guard that keeps the
// VTS trade-log files on disk protects exactly the population this re-score selects. A constant: no input reaches it.
const OLD_LABEL_FILTER: SQL = sql.raw(VTS_RESCORE_OLD_LABEL_PREDICATE);

export const dbRescoreDeps: RescoreDeps = {
  async selectBatch(cursor, limit) {
    const after: SQL = cursor ? sql`AND (evaluated_at, id) > (${cursor.at}::timestamptz, ${cursor.id})` : sql``;
    const result: any = await db.execute(sql`
      SELECT id, asset_class, pair_symbol, strategy, evaluated_at, evaluated_at::text AS cursor_at, vts_trade_id, replay_outcome->>'outcome' AS old_label
      FROM regime_factor_alternates
      WHERE source_type = 'vts_trade' AND replay_completed_at IS NOT NULL AND ${OLD_LABEL_FILTER} ${after}
      ORDER BY evaluated_at ASC, id ASC
      LIMIT ${limit}
    `);
    const raw: any[] = result?.rows ?? result;
    return raw.map((r) => ({
      id: Number(r.id), asset_class: r.asset_class, pair_symbol: r.pair_symbol, strategy: r.strategy ?? null,
      evaluated_at: r.evaluated_at, vts_trade_id: r.vts_trade_id ?? null, old_label: r.old_label as RescoreOldLabel,
      cursor_at: String(r.cursor_at),
    }));
  },
  loadContext(rows, nowMs, openTradeWaitDays) {
    return loadReplayContext(rows, { nowMs, openTradeWaitDays });
  },
  async loadOffHotIntervals() {
    // A month counts as off the hot table when ANY manifest row for it records the hot partition as dropped
    // (a month migrated warm → cold keeps the drop stamp on its warm row only).
    const result: any = await db.execute(sql`
      SELECT partition_label, min(min_ts) AS min_ts, max(max_ts) AS max_ts
      FROM data_archive_manifest
      WHERE source_table = 'exit_decision_archive'
      GROUP BY partition_label
      HAVING bool_or(hot_partition_dropped_at IS NOT NULL)
      ORDER BY partition_label
    `);
    const raw: any[] = result?.rows ?? result;
    return raw.map((r) => ({ label: String(r.partition_label), minMs: new Date(r.min_ts).getTime(), maxMs: new Date(r.max_ts).getTime() }));
  },
  readOpenTradeWaitDays() {
    return getConstant<number>('ablation_framework', 'b67_0_open_trade_wait_days', GLOBAL_KEY);
  },
  async countBreakevenKept() {
    const result: any = await db.execute(sql`
      SELECT coalesce(replay_outcome->>'source', 'none') AS source, asset_class, count(*)::int AS n
      FROM regime_factor_alternates
      WHERE source_type = 'vts_trade' AND replay_completed_at IS NOT NULL
        AND replay_outcome->>'outcome' = 'admitted_breakeven'
        AND replay_outcome->>'source' IS DISTINCT FROM 'db'
      GROUP BY 1, 2
    `);
    const raw: any[] = result?.rows ?? result;
    const out: Record<string, Record<string, number>> = {};
    for (const r of raw) (out[String(r.source)] ??= {})[String(r.asset_class)] = Number(r.n);
    return out;
  },
  async writeChunk(part) {
    return db.transaction(async (tx) => {
      const values: SQL = sql.join(
        part.map((w) => sql`(${w.id}::bigint, ${w.oldLabel}::text, ${w.outcome === null ? null : JSON.stringify(w.outcome)}::text)`),
        sql`, `,
      );
      const upd: any = await tx.execute(sql`
        UPDATE regime_factor_alternates AS r
        SET replay_outcome = v.outcome::jsonb,
            replay_completed_at = CASE WHEN v.outcome IS NULL THEN NULL ELSE now() END
        FROM (VALUES ${values}) AS v(id, old_label, outcome)
        WHERE r.id = v.id AND r.source_type = 'vts_trade' AND r.replay_completed_at IS NOT NULL
          AND r.replay_outcome->>'outcome' = v.old_label
        RETURNING r.id
      `);
      const n = (upd?.rows ?? upd ?? []).length;
      if (n !== part.length) throw new Error(`write chunk updated ${n} of ${part.length} rows — rolling back`);
      return n;
    });
  },
};

// ── Report ────────────────────────────────────────────────────────────────────

export function formatRescoreReport(r: RescoreResult): string[] {
  const lines: string[] = [];
  const mode = r.apply ? 'APPLY' : 'DRY RUN (nothing written)';
  lines.push(`[VTS-RESCORE] mode=${mode} selected=${r.selected}`);
  lines.push('[VTS-RESCORE] BEFORE (old label by asset class):');
  for (const label of RESCORE_OLD_LABELS) {
    const per = r.before[label] ?? {};
    const total = Object.values(per).reduce((a, b) => a + b, 0);
    lines.push(`  ${label}: total=${total} ${Object.entries(per).map(([c, n]) => `${c}=${n}`).join(' ')}`.trimEnd());
  }
  const keptTotal = Object.values(r.breakevenKept).reduce((a, per) => a + Object.values(per).reduce((x, y) => x + y, 0), 0);
  lines.push(`[VTS-RESCORE] NOT SELECTED — admitted_breakeven with source<>'db' (left as written): total=${keptTotal}`);
  for (const [src, per] of Object.entries(r.breakevenKept).sort()) {
    lines.push(`  source=${src}: ${Object.entries(per).sort().map(([c, n]) => `${c}=${n}`).join(' ')}`);
  }
  lines.push('[VTS-RESCORE] AFTER (new decision by asset class):');
  const classes = Object.keys(r.after.byClass).sort();
  for (const label of VTS_REPLAY_TERMINAL_LABELS) {
    const per = classes.map((c) => `${c}=${r.after.byClass[c][label] ?? 0}`).join(' ');
    lines.push(`  ${label}: total=${r.after.byLabel[label] ?? 0} ${per}`.trimEnd());
  }
  for (const reason of ['trade_open', 'trade_open_past_bound', 'ambiguous'] as const) {
    const per = classes.map((c) => `${c}=${r.after.byClass[c][`pending:${reason}`] ?? 0}`).join(' ');
    lines.push(`  back-to-pending:${reason}: total=${r.after.pending[reason]} ${per}`.trimEnd());
  }
  lines.push(`[VTS-RESCORE] by source: ${Object.entries(r.after.bySource).map(([s, n]) => `${s}=${n}`).join(' ')}`);
  lines.push(`[VTS-RESCORE] planned: terminal writes=${r.plannedWrites} back-to-pending=${r.plannedResets} written=${r.written}`);
  lines.push(`[VTS-RESCORE] trade files read=${r.filesRead} unreadable=${r.filesUnreadable.length}${r.filesUnreadable.length ? ` (${r.filesUnreadable.join(', ')})` : ''}`);
  lines.push(`[VTS-RESCORE] months off the hot archive (manifest): ${r.intervals.map((iv) => iv.label).join(', ') || 'none'}`);
  lines.push(`[VTS-RESCORE] off-hot risk (unavailable, closed where only warm/cold could hold the exit) = ${r.offHotRisk}`);
  for (const s of r.offHotSamples) lines.push(`  row=${s.rowId} trade=${s.tradeId ?? '-'} closed_at=${s.closedAt ?? 'unknown'}`);
  if (r.refusedOffHot) lines.push('[VTS-RESCORE][REFUSED] --apply refused: off-hot risk is not 0, and this batch cannot read the warm archive. Nothing was written.');
  return lines;
}

export async function runReplayRescore(
  opts: { apply: boolean; nowMs?: number },
  deps: RescoreDeps = dbRescoreDeps,
  createLockClient?: () => Promise<ReplayLockClient>,
): Promise<RescoreResult> {
  const nowMs = opts.nowMs ?? Date.now();
  const locked = await withReplayLock('replay-rescore', () => runRescorePasses({ apply: opts.apply, nowMs }, deps), createLockClient);
  if (!locked.acquired) {
    return {
      apply: opts.apply, lockRefused: true, refusedOffHot: false, selected: 0, before: {}, breakevenKept: {}, after: emptyReplayCounts(),
      plannedWrites: 0, plannedResets: 0, written: 0, offHotRisk: 0, offHotSamples: [], intervals: [], filesRead: 0, filesUnreadable: [],
    };
  }
  return locked.value;
}

/** Exit status: 0 done, 1 lock refused or error, 2 apply refused on the off-hot count. */
export function rescoreExitCode(r: RescoreResult): number {
  if (r.lockRefused) return 1;
  if (r.refusedOffHot) return 2;
  return 0;
}

const isMain = import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`;
if (isMain) {
  (async () => {
    const { apply } = parseRescoreArgs(process.argv.slice(2));
    const r = await runReplayRescore({ apply });
    if (r.lockRefused) console.error('[VTS-RESCORE][REFUSED] another replay writer holds the lock; nothing ran');
    else for (const line of formatRescoreReport(r)) console.log(line);
    process.exit(rescoreExitCode(r));
  })().catch((err) => {
    console.error('[VTS-RESCORE] Fatal error:', err);
    process.exit(1);
  });
}
