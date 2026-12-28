import { env } from "../config";
import { sql } from "drizzle-orm";
import { db } from "../db";

export async function assertSingleTenantDB() {
  if (!env.SINGLE_TENANT) {
    console.log("[BOOT] Multi-tenant mode enabled (SINGLE_TENANT=false)");
    return;
  }

  console.log("[BOOT] Verifying single-tenant database invariants...");
  
  try {
    // Only check the 5 operational tables that were migrated in Phase 2C
    // AI, audit, and backup tables intentionally KEEP user_id for historical data
    const operationalTables = [
      'portfolio_state',
      'strategy_settings',
      'active_engine_sessions',
      'system_context',
      'trading_settings_legacy'
    ];
    
    const rows = await db.execute(sql`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE column_name ILIKE 'user_id'
        AND table_schema = 'public'
        AND table_name IN ('portfolio_state', 'strategy_settings', 'active_engine_sessions', 'system_context', 'trading_settings_legacy')
      ORDER BY table_name
    `);

    const violations = (rows as any).rows || [];
    
    if (violations.length > 0) {
      console.error("[BOOT] ❌ Single-tenant invariant violation detected!");
      console.error("[BOOT] user_id columns found in operational tables:");
      violations.forEach((v: any) => {
        console.error(`[BOOT]   - ${v.table_name}.${v.column_name}`);
      });
      throw new Error(
        `[SingleTenantViolation] Found user_id column in ${violations.length} operational table(s). ` +
        `This violates single-tenant architecture. Tables: ${violations.map((v: any) => v.table_name).join(", ")}`
      );
    }

    console.log("[BOOT] ✅ Single-tenant database verified");
    console.log("[BOOT] ✅ 0 user_id columns in operational tables");
    console.log("[BOOT] ✅ Mode isolation active: paper/live");
    console.log(`[BOOT] ✅ Global context ID: default`);
  } catch (error) {
    if (error instanceof Error && error.message.includes("SingleTenantViolation")) {
      throw error;
    }
    console.error("[BOOT] ⚠️  Failed to verify single-tenant invariants:", error);
    throw new Error(`[BOOT] Database verification failed: ${error}`, { cause: error }); // cause kept so the boot wait can classify it (B-DB-UNREACHABLE-POSTURE PL-5, #1260)
  }
}

/**
 * B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166, P-5) — exactly one system_context row per trading mode, checked at
 * boot ABOVE every step that acts on the engine flag (the paper-engine resume, the VTS start, `initialize`).
 *
 * Langston's ruling (1586496475351744605), the two arms deliberately different:
 *  - UNIQUENESS FAILS CLOSED: a mode with more than one row, or no unique key on trading_mode, raises a critical alert
 *    and THROWS `[SystemContextRowViolation]` — the boot site exits. Two rows are a split-brain; a missing key is the
 *    guarantee gone, and the mode-change / emergency-stop upsert (`ON CONFLICT (trading_mode)`) errors without it.
 *  - EXISTENCE ALERTS: a mode with no row raises a critical alert and RETURNS. A missing row already refuses that
 *    mode (no flag, no trading), and throwing here would also take down the dashboard, the VTS and telemetry.
 *
 * Its OWN function, deliberately NOT inside `assertSingleTenantDB` and NOT behind `SINGLE_TENANT` (that check returns
 * early when the flag is off, and is called after the resume). A database read failure propagates untouched so the
 * boot wait classifies it: connection-class ⇒ wait and retry; anything else ⇒ the exit. The violation error is a
 * plain Error with no `cause`, so it is never classified as a lost database.
 */
export interface SystemContextRowsDeps {
  /** Row count per trading_mode, for every mode present in the table. */
  readCounts(): Promise<Array<{ mode: string; count: number }>>;
  /** True when a non-partial unique index (constraint or index) covers trading_mode alone. */
  readModeKeyPresent(): Promise<boolean>;
  raiseDuplicates(counts: Record<string, number>): Promise<void>;
  raiseKeyAbsent(): Promise<void>;
  raiseMissing(mode: 'paper' | 'live'): Promise<void>;
}

export const SYSTEM_CONTEXT_ROW_VIOLATION_TAG = '[SystemContextRowViolation]';
const ROWS_CHECK_SOURCE = 'boot check (server/startup/invariants.ts assertSystemContextRows)';

export async function productionSystemContextRowsDeps(): Promise<SystemContextRowsDeps> {
  const alerts = await import('../services/system-context-alerts.js');
  return {
    readCounts: async () => {
      const res: any = await db.execute(sql`SELECT trading_mode::text AS mode, count(*)::int AS count FROM system_context GROUP BY trading_mode`);
      return ((res?.rows ?? res) as any[]).map((r) => ({ mode: String(r.mode), count: Number(r.count) }));
    },
    readModeKeyPresent: async () => {
      // Any unique, non-primary, single-column, non-partial index on trading_mode answers "can a second row exist?" —
      // deliberately looser than the migration's name pin (Langston Step-4 judgement 1). indisvalid + indisready so an
      // index left half-built by a failed concurrent build does not read as present (his optional hardening).
      const res: any = await db.execute(sql`
        SELECT EXISTS (
          SELECT 1
            FROM pg_index i
            JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = i.indkey[0]
           WHERE i.indrelid = 'public.system_context'::regclass
             AND i.indisunique AND NOT i.indisprimary
             AND i.indnatts = 1 AND i.indpred IS NULL
             AND i.indisvalid AND i.indisready
             AND a.attname = 'trading_mode'
        ) AS present`);
      const row = ((res?.rows ?? res) as any[])[0];
      return row?.present === true;
    },
    raiseDuplicates: (counts) => alerts.raiseSystemContextDuplicateRowsAlert(counts, ROWS_CHECK_SOURCE),
    raiseKeyAbsent: () => alerts.raiseSystemContextModeKeyAbsentAlert(ROWS_CHECK_SOURCE),
    raiseMissing: (mode) => alerts.raiseSystemContextRowMissingAlert(mode, ROWS_CHECK_SOURCE),
  };
}

export async function assertSystemContextRows(depsArg?: SystemContextRowsDeps): Promise<void> {
  const deps = depsArg ?? (await productionSystemContextRowsDeps());
  console.log('[BOOT] Verifying system_context rows (one per trading mode)...');
  const counts = await deps.readCounts();
  const keyPresent = await deps.readModeKeyPresent();

  const dupes: Record<string, number> = {};
  for (const { mode, count } of counts) if (count > 1) dupes[mode] = count;
  const problems: string[] = [];
  if (Object.keys(dupes).length > 0) {
    await deps.raiseDuplicates(dupes);
    problems.push(`duplicate rows (${Object.entries(dupes).map(([m, n]) => `${m}=${n}`).join(', ')})`);
  }
  if (!keyPresent) {
    await deps.raiseKeyAbsent();
    problems.push('no unique key on system_context.trading_mode');
  }
  if (problems.length > 0) {
    const msg = `${SYSTEM_CONTEXT_ROW_VIOLATION_TAG} ${problems.join('; ')} — refusing to start`;
    console.error(`[BOOT] ❌ ${msg}`);
    throw new Error(msg);
  }

  for (const mode of ['paper', 'live'] as const) {
    if (!counts.some((c) => c.mode === mode && c.count === 1)) {
      console.error(`[BOOT] ⚠️  system_context has no row for ${mode} mode — ${mode} trading stays refused; alert raised, boot continues`);
      await deps.raiseMissing(mode);
    }
  }
  console.log('[BOOT] ✅ system_context rows verified (no duplicates, unique key present)');
}
