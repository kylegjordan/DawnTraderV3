/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Drift Dashboard Aggregator (B64a, 2026-04-22)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Aggregates post-close observation data for the Regime & Strategy Drift
 * Dashboard tab. Mirrors the metrics the B62 72h completion report produced
 * (regime shares, family flicker, drift contamination, component-clamp
 * saturation, DBS distribution, strategy performance by regime).
 *
 * DESIGN:
 * - Reads CLOSED trades from /home/deploy/dawntrader/logs/virtual_trades/*.json
 * - Reads MCE per-cycle telemetry from /home/deploy/dawntrader/logs/phase15b_dbs_telemetry/*.jsonl
 * - Reads live global-DBS snapshot from directionalBiasStore
 * - Produces a deterministic-within-a-call JSON payload for /api/analytics/drift-dashboard
 *
 * SCOPE:
 * - Closed trades only (live positions stay on Active Trades page)
 * - Window types: rolling_24h, rolling_7d, rolling_30d, cohort_latest (since last PM2 restart)
 * - NO persistence/caching in this MVP; aggregator reads disk each call.
 *   If CPU cost becomes a problem, add a 60s memoization layer.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import * as fs from 'fs';
import * as path from 'path';
import { directionalBiasStore } from '../core/metrics/directional-bias-store.js';
import { checkMovedTelemetryDays } from './data-archive/moved-day-check.js';
import { HOT_HORIZON_SQL, parseHorizonRows } from './data-archive/hot-horizon.js';
import {
  assembleEstimate,
  exactCountSql,
  leafInfoSql,
  parseLeafRows,
  planEstimate,
  type CountKind,
} from './data-archive/archive-count-estimate.js';

/**
 * The ONE statement-timeout text these panels treat as LOAD. Postgres's "canceling statement due to ..." is a FAMILY —
 * statement timeout · lock timeout · user request · conflict with recovery — and only the first is load here; the
 * other three are faults and must be logged (Langston, B-DB-SIZE-RELIEF Step-4 gate 2 C-2). A bare
 * substring match on the bare "canceling statement" prefix swallowed all four; only the pool config kept three unreachable
 * (no lock_timeout on diagDb, no pg_cancel_backend caller), which can change without touching this file.
 * drizzle-orm 0.39.1 passes the pg error through unwrapped, so the message is the server's own text.
 */
export const STATEMENT_TIMEOUT_CANCEL = 'canceling statement due to statement timeout';

/** Diagnostic-pool LOAD (no slot within the acquire limit, or the server's statement_timeout) — never a fault line. */
export function isDiagPoolLoad(err: unknown): boolean {
  if (isAcquireTimeout(err)) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes(STATEMENT_TIMEOUT_CANCEL);
}
import { isAcquireTimeout } from '../db-pool-instrument.js';
import type { RecorderConnectionLiveness } from './passive-archive/recorder-connection.js';
// B64a: regime names imported from the canonical SSOT to satisfy the
// regime_mapping_integrity test ("no hardcoded regime strings outside config/tests").
import { CANONICAL_REGIMES, REGIMES, type CanonicalRegimeType } from '../config/canonical-regime-strategy-map.js';

const TRADES_DIR = '/home/deploy/dawntrader/logs/virtual_trades';
const TELEMETRY_DIR = '/home/deploy/dawntrader/logs/phase15b_dbs_telemetry';

const REGIMES = CANONICAL_REGIMES;
type RegimeName = CanonicalRegimeType;

const DBS_CATEGORIES = ['UP_STRONG', 'UP_MODERATE', 'UP_WEAK', 'NEUTRAL', 'DOWN_WEAK', 'DOWN_MODERATE', 'DOWN_STRONG'] as const;
type DbsCategory = typeof DBS_CATEGORIES[number];

export type DashboardWindow = 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest';

export interface StrategyStats {
  strategy: string;
  tradeCount: number;
  winCount: number;
  winRate: number;
  avgNetPct: number;
  sumNetPct: number;
  avgNetValue: number;  // dollar average per trade
  sumNetValue: number;  // dollar total across trades
}

export interface DriftDashboardResponse {
  window: DashboardWindow;
  windowStart: string;
  windowEnd: string;
  cohortStart?: string;

  // Regime metrics (B62-report style)
  regime: {
    totalSamples: number;
    shares: Record<RegimeName, number>;
    familyFlickerPct: number | null;
    rbsDriftContaminationPct: number | null;
    componentClampSaturationPct: { slope: number; return: number; ema: number };
  };

  // Strategy performance grouped by regime-at-entry
  strategiesByRegime: Record<RegimeName, StrategyStats[]>;

  // DBS distribution (per MCE sample in window, B62-style counts)
  dbsDistribution: Record<DbsCategory, number>;

  // Global DBS context
  globalDbs: {
    current: {
      score: number | null;
      category: string | null;
      pairCount: number;
      isStale: boolean;
      snapshotAgeSeconds: number | null;
    };
    history24h: Array<{ timestamp: string; score: number; category: string; pairCount: number }>;
    transitions: Array<{ timestamp: string; from: string; to: string }>;
  };

  // Top-level tallies
  tradeCounts: {
    total: number;
    wins: number;
    losses: number;
    winRate: number;
    avgNetPct: number;
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Window resolution
// ──────────────────────────────────────────────────────────────────────────────

function getWindowBounds(window: DashboardWindow): { startMs: number; endMs: number; cohortMs?: number } {
  const now = Date.now();
  switch (window) {
    case 'rolling_24h': return { startMs: now - 24 * 3600 * 1000, endMs: now };
    case 'rolling_7d': return { startMs: now - 7 * 86400 * 1000, endMs: now };
    case 'rolling_30d': return { startMs: now - 30 * 86400 * 1000, endMs: now };
    case 'cohort_latest': {
      // Use the current process start time as the cohort boundary.
      // process.uptime() returns seconds since start.
      const uptimeMs = Math.round(process.uptime() * 1000);
      const cohortStart = now - uptimeMs;
      return { startMs: cohortStart, endMs: now, cohortMs: cohortStart };
    }
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// Trade file discovery + reading
// ──────────────────────────────────────────────────────────────────────────────

function listTradeFilesInWindow(startMs: number, endMs: number): string[] {
  if (!fs.existsSync(TRADES_DIR)) return [];
  const files = fs.readdirSync(TRADES_DIR);
  const out: string[] = [];
  for (const f of files) {
    if (!f.endsWith('.json')) continue;
    const m = f.match(/^(\d{4}-\d{2}-\d{2})\.json$/);
    if (!m) continue;
    const dateStr = m[1];
    // Parse UTC midnight; include files whose day overlaps the window.
    const dayStart = Date.parse(dateStr + 'T00:00:00Z');
    const dayEnd = dayStart + 86400 * 1000;
    if (dayEnd < startMs) continue;
    if (dayStart > endMs) continue;
    out.push(path.join(TRADES_DIR, f));
  }
  return out.sort();
}

interface ClosedTrade {
  strategy: string;
  regime: string;
  netProfit?: number;
  entryTime?: number;
  exitTime?: number;
  signal?: { entryPrice?: number; symbol?: string; };
  pairDirectionalBiasScore?: number;
  globalDirectionalBiasScore?: number;
  status?: string;
  sourcePool?: string;
  countsInAggregates?: boolean;
  mtTwin?: boolean;
  shadow?: boolean;
  resultType?: string;
}

function readClosedTrades(files: string[], startMs: number, endMs: number): ClosedTrade[] {
  const trades: ClosedTrade[] = [];
  for (const f of files) {
    try {
      const raw = fs.readFileSync(f, 'utf-8');
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) continue;
      for (const t of data) {
        if (t?.status !== 'closed') continue;
        // B-ATR-BAD-PRINT (Langston §9b measurement, 2026-10-06): honour the TYPED exclusion flag, exactly as
        // the VTS analytics route does (routes/vts.ts '/analytics'). Maker/taker TWINS and never_filled rows carry
        // countsInAggregates=false and must never enter win rate or trade counts. Measured on staging, last 30
        // daily files: 1,266 of 7,160 closed rows (17.7 %) were these, all without signal.entryPrice — so the
        // old default-to-zero entry price was counting them in as 0 % trades (removed; see the % averages).
        if (t.countsInAggregates === false || t.mtTwin === true || t.shadow === true || t.resultType === 'never_filled') continue;
        const exitTime = t.exitTime;
        if (typeof exitTime !== 'number') continue;
        if (exitTime < startMs || exitTime > endMs) continue;
        trades.push(t);
      }
    } catch { /* ignore malformed files */ }
  }
  return trades;
}

// ──────────────────────────────────────────────────────────────────────────────
// Telemetry file reading (streamed line-by-line)
// ──────────────────────────────────────────────────────────────────────────────

interface McePerCycleSample {
  ts: string;
  cycleId: number;
  symbol: string;
  dbs: { score: number; category: string; sentinelZero: boolean };
  classifier: { vol: number; adx: number; mom: number; regime: string };
  atr: number;
}

function* streamTelemetryLines(startMs: number, endMs: number): Generator<McePerCycleSample> {
  if (!fs.existsSync(TELEMETRY_DIR)) return;
  const files = fs.readdirSync(TELEMETRY_DIR)
    .filter(f => /^\d{4}-\d{2}-\d{2}\.jsonl$/.test(f))
    .sort();
  for (const f of files) {
    const fp = path.join(TELEMETRY_DIR, f);
    const dateMatch = f.match(/^(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) {
      const dayStart = Date.parse(dateMatch[1] + 'T00:00:00Z');
      if (dayStart + 86400000 < startMs) continue;
      if (dayStart > endMs) continue;
    }
    let content: string;
    try {
      content = fs.readFileSync(fp, 'utf-8');
    } catch { continue; }
    const lines = content.split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const r = JSON.parse(line);
        const ts = r?.ts ? Date.parse(r.ts) : NaN;
        if (isNaN(ts) || ts < startMs || ts > endMs) continue;
        yield r as McePerCycleSample;
      } catch { /* malformed line, skip */ }
    }
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// Aggregation
// ──────────────────────────────────────────────────────────────────────────────

function emptyRegimeShares(): Record<RegimeName, number> {
  // Build dynamically from CANONICAL_REGIMES so we never hardcode regime names here.
  const out = {} as Record<RegimeName, number>;
  for (const r of REGIMES) out[r] = 0;
  return out;
}

function emptyDbsDistribution(): Record<DbsCategory, number> {
  return { UP_STRONG: 0, UP_MODERATE: 0, UP_WEAK: 0, NEUTRAL: 0, DOWN_WEAK: 0, DOWN_MODERATE: 0, DOWN_STRONG: 0 };
}

function aggregateRegimeMetrics(startMs: number, endMs: number): {
  totalSamples: number;
  shares: Record<RegimeName, number>;
  familyFlickerPct: number | null;
  rbsDriftContaminationPct: number | null;
  componentClampSaturationPct: { slope: number; return: number; ema: number };
  dbsDistribution: Record<DbsCategory, number>;
  globalDbsHistory: Array<{ timestamp: string; score: number; category: string; pairCount: number }>;
  globalDbsTransitions: Array<{ timestamp: string; from: string; to: string }>;
} {
  const counts = emptyRegimeShares();
  const dbsDist = emptyDbsDistribution();
  let total = 0;
  let rbsDriftContaminated = 0;
  let rbsTotal = 0;

  // Per-cycle family transitions for flicker. Flicker = changes across consecutive cycles
  // (same symbol, regime differs from prior sample for that symbol).
  const lastRegimePerSymbol = new Map<string, string>();
  let transitions = 0;
  let transitionSamples = 0;

  // Component-clamp saturation — approximate: count samples with |slopeComponent|>=0.99,
  // |returnComponent|>=0.34, |emaComponent|>=0.249 (per B61 thresholds).
  // Without the individual components in the current telemetry shape, we approximate via |dbs.score| at clamps.
  // Clamp surrogate: sample with |dbs.score| >= 0.99 (i.e., saturated at ±1).
  let slopeSat = 0, returnSat = 0, emaSat = 0;

  for (const sample of streamTelemetryLines(startMs, endMs)) {
    total += 1;
    const regime = sample.classifier?.regime as RegimeName | undefined;
    if (regime && regime in counts) counts[regime] += 1;

    const dbsCat = sample.dbs?.category as DbsCategory | undefined;
    if (dbsCat && dbsCat in dbsDist) dbsDist[dbsCat] += 1;

    // RBS drift contamination: RBS samples where |DBS| >= 0.30 (directional pair mis-labeled as range).
    if (regime === REGIMES.RANGE_BOUND_STABLE) {
      rbsTotal += 1;
      if (Math.abs(sample.dbs?.score ?? 0) >= 0.30) rbsDriftContaminated += 1;
    }

    // Saturation surrogate
    if (Math.abs(sample.dbs?.score ?? 0) >= 0.99) { slopeSat += 1; returnSat += 1; emaSat += 1; }

    // Flicker — per-symbol cycle-to-cycle regime changes
    const prior = lastRegimePerSymbol.get(sample.symbol);
    if (prior && regime && prior !== regime) transitions += 1;
    if (prior) transitionSamples += 1;
    if (regime) lastRegimePerSymbol.set(sample.symbol, regime);
  }

  const shares: Record<RegimeName, number> = emptyRegimeShares();
  for (const r of REGIMES) {
    shares[r] = total > 0 ? +(counts[r] / total * 100).toFixed(2) : 0;
  }

  const familyFlickerPct = transitionSamples > 0 ? +(transitions / transitionSamples * 100).toFixed(2) : null;
  const rbsDriftContaminationPct = rbsTotal > 0 ? +(rbsDriftContaminated / rbsTotal * 100).toFixed(2) : null;
  const componentClampSaturationPct = {
    slope: total > 0 ? +(slopeSat / total * 100).toFixed(2) : 0,
    return: total > 0 ? +(returnSat / total * 100).toFixed(2) : 0,
    ema: total > 0 ? +(emaSat / total * 100).toFixed(2) : 0,
  };

  // Global DBS history + transitions come from the store's ring buffers (B64a follow-up).
  // Store persists up to 96 snapshots (24h at 15-min cadence) + last 50 category transitions.
  // We filter by the caller's window here so the aggregator's window toggle is honored even
  // when the store's history is longer than the requested window.
  const rawHistory = directionalBiasStore.getHistory();
  const rawTransitions = directionalBiasStore.getTransitions();
  const globalDbsHistory = rawHistory
    .filter(h => h.timestamp >= startMs && h.timestamp <= endMs)
    .map(h => ({ timestamp: new Date(h.timestamp).toISOString(), score: h.score, category: h.category, pairCount: h.pairCount }));
  const globalDbsTransitions = rawTransitions
    .filter(t => t.timestamp >= startMs && t.timestamp <= endMs)
    .map(t => ({ timestamp: new Date(t.timestamp).toISOString(), from: t.from, to: t.to }));

  return { totalSamples: total, shares, familyFlickerPct, rbsDriftContaminationPct, componentClampSaturationPct, dbsDistribution: dbsDist, globalDbsHistory, globalDbsTransitions };
}

function aggregateStrategyByRegime(trades: ClosedTrade[]): Record<RegimeName, StrategyStats[]> {
  const buckets: Record<string, Map<string, StrategyStats>> = {};
  // B-ATR-BAD-PRINT (Langston R1): the % average divides over rows that CARRY an entry price, never the
  // full trade count — a row without one would otherwise add 0 to the numerator and 1 to the denominator
  // and drag the average toward zero silently. Rows without one are counted and announced below.
  const pctRows = new Map<StrategyStats, number>();
  let missingEntryPrice = 0;
  for (const r of REGIMES) buckets[r] = new Map();
  for (const t of trades) {
    const regime = t.regime as RegimeName;
    if (!(regime in buckets)) continue;
    const strat = t.strategy || 'unknown';
    let s = buckets[regime].get(strat);
    if (!s) {
      s = { strategy: strat, tradeCount: 0, winCount: 0, winRate: 0, avgNetPct: 0, sumNetPct: 0, avgNetValue: 0, sumNetValue: 0 };
      buckets[regime].set(strat, s);
    }
    s.tradeCount += 1;
    const net = typeof t.netProfit === 'number' ? t.netProfit : 0;
    if (net > 0) s.winCount += 1;
    // Use gross % from entry vs exit if available; fallback to net dollar sign as win flag
    const entryPrice = t.signal?.entryPrice;
    if (typeof entryPrice === 'number' && entryPrice > 0) {
      s.sumNetPct += (net / entryPrice) * 100;
      pctRows.set(s, (pctRows.get(s) ?? 0) + 1);
    } else {
      missingEntryPrice++;
    }
    s.sumNetValue += net;
  }
  const out = {} as Record<RegimeName, StrategyStats[]>;
  for (const r of REGIMES) out[r] = [];
  for (const r of REGIMES) {
    const arr: StrategyStats[] = [];
    for (const s of buckets[r].values()) {
      s.winRate = s.tradeCount > 0 ? +(s.winCount / s.tradeCount * 100).toFixed(2) : 0;
      const n = pctRows.get(s) ?? 0;
      s.avgNetPct = n > 0 ? +(s.sumNetPct / n).toFixed(4) : 0;
      s.avgNetValue = s.tradeCount > 0 ? +(s.sumNetValue / s.tradeCount).toFixed(2) : 0;
      s.sumNetValue = +s.sumNetValue.toFixed(2);
      s.sumNetPct = +s.sumNetPct.toFixed(2);
      arr.push(s);
    }
    arr.sort((a, b) => b.tradeCount - a.tradeCount);
    out[r] = arr;
  }
  if (missingEntryPrice > 0) {
    console.warn(`[B-ATR-BAD-PRINT][DRIFT_DASHBOARD_MISSING_ENTRY_PRICE] ${missingEntryPrice} counted trade(s) carry no entry price — excluded from the % averages`);
  }
  return out;
}

// ──────────────────────────────────────────────────────────────────────────────
// Public entry point
// ──────────────────────────────────────────────────────────────────────────────

export function computeDriftDashboard(window: DashboardWindow): DriftDashboardResponse {
  const { startMs, endMs, cohortMs } = getWindowBounds(window);
  const tradeFiles = listTradeFilesInWindow(startMs, endMs);
  const trades = readClosedTrades(tradeFiles, startMs, endMs);

  const regimeMetrics = aggregateRegimeMetrics(startMs, endMs);
  // B-DISK-FILE-TIERING P6: a day moved to warm storage is ABSENT from the reader's list, not an error —
  // this asks the manifest about any expected day missing from disk and alerts (fire-and-forget, throttled).
  checkMovedTelemetryDays(TELEMETRY_DIR, window, startMs, endMs);
  const strategiesByRegime = aggregateStrategyByRegime(trades);

  // Trade tallies
  let wins = 0;
  let sumNetPct = 0;
  let pctRowCount = 0; // Langston R1: the % average's own denominator
  for (const t of trades) {
    const net = typeof t.netProfit === 'number' ? t.netProfit : 0;
    if (net > 0) wins += 1;
    const entryPrice = t.signal?.entryPrice;
    if (typeof entryPrice === 'number' && entryPrice > 0) {
      sumNetPct += (net / entryPrice) * 100;
      pctRowCount++;
    }
  }
  const total = trades.length;
  const losses = total - wins;
  const winRate = total > 0 ? +(wins / total * 100).toFixed(2) : 0;
  const avgNetPct = pctRowCount > 0 ? +(sumNetPct / pctRowCount).toFixed(4) : 0;

  // Global DBS current snapshot
  const snap = directionalBiasStore.getLatestSnapshot();
  const currentGlobal = snap ? {
    score: snap.value.score,
    category: snap.value.category,
    pairCount: snap.value.pairCount,
    isStale: snap.isStale,
    snapshotAgeSeconds: Math.max(0, Math.round((Date.now() - snap.snapshotTime) / 1000)),
  } : { score: null, category: null, pairCount: 0, isStale: false, snapshotAgeSeconds: null };

  return {
    window,
    windowStart: new Date(startMs).toISOString(),
    windowEnd: new Date(endMs).toISOString(),
    cohortStart: cohortMs ? new Date(cohortMs).toISOString() : undefined,
    regime: {
      totalSamples: regimeMetrics.totalSamples,
      shares: regimeMetrics.shares,
      familyFlickerPct: regimeMetrics.familyFlickerPct,
      rbsDriftContaminationPct: regimeMetrics.rbsDriftContaminationPct,
      componentClampSaturationPct: regimeMetrics.componentClampSaturationPct,
    },
    strategiesByRegime,
    dbsDistribution: regimeMetrics.dbsDistribution,
    globalDbs: {
      current: currentGlobal,
      history24h: regimeMetrics.globalDbsHistory, // placeholder — empty in MVP
      transitions: regimeMetrics.globalDbsTransitions, // placeholder — empty in MVP
    },
    tradeCounts: { total, wins, losses, winRate, avgNetPct },
  };
}

// ────────────────────────────────────────────────────────────────────────────
// B67.0 — Ablation comparison aggregator (extends drift-dashboard panel)
//
// Reads the regime_factor_alternates table populated by factor-ablation-emitter
// (B67.0) and the nightly replay-ablation job. Per-factor: counts pending vs
// replayed rows, computes "real WR vs alternate WR" deltas where the
// counterfactual is computable (admit/admit and admit/reject cases — see
// replay-ablation.ts header for the four-quadrant taxonomy).
//
// At B67.0 ship time (no factor producers yet), this returns zero rows for
// every metric. When B67.1+ producers begin emitting alternates, the panel
// populates automatically.
//
// Reference: BATCH_67_SCOPE.md §4.5 / §4.7
// ────────────────────────────────────────────────────────────────────────────

export interface AblationFactorStats {
  factorName: string;
  totalRows: number;
  pendingReplay: number;
  replayed: number;
  /** Replayed rows with no scored result (any 'unreplayable_*' label). */
  unreplayable: number;
  /** Where both real & alternate ADMIT and the row has a scored result — outcome unchanged. */
  bothAdmitCount: number;
  /** Where real ADMIT, alternate REJECT — counterfactual is no-trade. */
  realAdmitAltRejectCount: number;
  realAdmitAltRejectAvgPnlUsdLost: number; // sum of (-realPnl) across these rows / count
  /** Where both REJECT — both produce no trade. */
  bothRejectCount: number;
}

export interface AblationComparisonResponse {
  window: DashboardWindow;
  windowStart: string;
  windowEnd: string;
  /** Per-factor breakdown. Empty array until B67.1+ producers ship. */
  factors: AblationFactorStats[];
  /** Total alternate rows in window across all factors. */
  totalRows: number;
  /** Whether replay job has produced any outcomes yet. */
  hasReplayedRows: boolean;
}

export async function computeAblationComparison(
  window: DashboardWindow,
): Promise<AblationComparisonResponse> {
  // Lazy-import db to avoid coupling this aggregator's other (file-based)
  // paths to the Drizzle/pg dependency at module-load time.
  const { db } = await import('../db.js');
  const { regimeFactorAlternates } = await import('../../shared/schema.js');
  const { gte, sql, isNotNull, isNull } = await import('drizzle-orm');

  const now = Date.now();
  const windowMs = WINDOW_TO_MS[window];
  const windowStart = new Date(now - windowMs);
  const windowEnd = new Date(now);

  // Aggregate per factor. Using raw sql for the GROUP BY + counts because the
  // typed Drizzle helpers would fight us on the conditional aggregations.
  const rows = await db.execute(sql`
    SELECT
      factor_name AS "factorName",
      COUNT(*)::int AS "totalRows",
      SUM(CASE WHEN replay_completed_at IS NULL THEN 1 ELSE 0 END)::int AS "pendingReplay",
      SUM(CASE WHEN replay_completed_at IS NOT NULL THEN 1 ELSE 0 END)::int AS "replayed",
      -- 'unreplayable' counts every terminal row that carries no scored result:
      -- any outcome prefixed 'unreplayable_*'. B-VTS-REPLAY-GAPS (2026-12-13):
      -- the VTS labels are unreplayable_no_trade / _never_filled /
      -- _closed_unpriced / _result_unavailable (services/factor-replay-core.ts);
      -- the active-signal path writes unreplayable_active_no_signal_id_join; the
      -- retired unreplayable_real_rejected survives only on rows the one-off
      -- re-score has not yet relabelled. LIKE-prefix keeps the count whole.
      -- B67.0.1 (2026-04-30): the replay-ablation script writes outcomes via
      -- 'outcome' + notes='pre_b67_5_both_admit' (admit/admit case pre-Kelly
      -- wiring), not alternateOutcome/'admit_admit_no_delta'. Aligning the
      -- aggregator to actual emitter shape per Kyle observation that UI
      -- showed 0 counts despite replays succeeding.
      SUM(CASE WHEN replay_outcome->>'outcome' LIKE 'unreplayable_%' THEN 1 ELSE 0 END)::int AS "unreplayable",
      -- B-VTS-REPLAY-GAPS F2 (2026-12-13): every VTS row the replay now writes carries
      -- notes='pre_b67_5_both_admit' (the admission relationship), including rows with no
      -- scored result; before, an unmatched row carried its diagnostic in notes instead.
      -- The 'admitted_%' predicate keeps this column what it always counted: scored rows.
      SUM(CASE WHEN replay_outcome->>'notes' = 'pre_b67_5_both_admit'
                AND replay_outcome->>'outcome' LIKE 'admitted_%' THEN 1 ELSE 0 END)::int AS "bothAdmitCount",
      SUM(CASE WHEN replay_outcome->>'notes' = 'alternate_would_have_rejected' THEN 1 ELSE 0 END)::int AS "realAdmitAltRejectCount",
      SUM(CASE WHEN replay_outcome->>'notes' = 'reject_reject_no_delta' THEN 1 ELSE 0 END)::int AS "bothRejectCount",
      -- B-VTS-REPLAY-GAPS F2 (2026-12-13): realRejectAltAdmitCount was REMOVED. It counted
      -- 'unreplayable_real_rejected', which never meant "real rejected": it was stamped on
      -- every VTS record with no closed-trade match (#1265), no writer emits it any more, and
      -- the re-score relabels the rest. Rows with no scored result are the 'unreplayable' count.
      AVG(CASE WHEN replay_outcome->>'notes' = 'alternate_would_have_rejected'
               THEN -COALESCE((replay_outcome->>'pnlDeltaUsd')::numeric, 0)
               ELSE NULL END)::float AS "realAdmitAltRejectAvgPnlUsdLost"
    FROM regime_factor_alternates
    WHERE evaluated_at >= ${windowStart}
      -- B76 (2026-05-06): legacy frozen factor-name filter REMOVED.
      -- After the chain-final refactor, b67_1_macro_modifier (pre-split) and
      -- b67_2_phase_dimension (pre-rename) rows are pre-B76 by construction
      -- and have shift = 0 by structural bug (FIRST in chain). They no longer
      -- contaminate the post-B76 dashboard because the per-factor predictive-
      -- lift query (computeFactorCalibration) version-filters them.
      -- This summary query is replay-status counts (pending/replayed/unreplayable);
      -- legacy factor-name rows showing up here is expected forensic data.
    GROUP BY factor_name
    ORDER BY factor_name ASC
  `);

  // Drizzle .execute returns a result whose row shape varies by driver.
  // node-postgres returns { rows: [...] }; pg-pool returns array directly.
  // Normalize.
  const factorRows = (Array.isArray(rows) ? rows : (rows as { rows?: unknown[] }).rows ?? []) as Array<{
    factorName: string;
    totalRows: number;
    pendingReplay: number;
    replayed: number;
    unreplayable: number;
    bothAdmitCount: number;
    realAdmitAltRejectCount: number;
    bothRejectCount: number;
    realAdmitAltRejectAvgPnlUsdLost: number | null;
  }>;

  const factors: AblationFactorStats[] = factorRows.map((r) => ({
    factorName: r.factorName,
    totalRows: r.totalRows,
    pendingReplay: r.pendingReplay,
    replayed: r.replayed,
    unreplayable: r.unreplayable,
    bothAdmitCount: r.bothAdmitCount,
    realAdmitAltRejectCount: r.realAdmitAltRejectCount,
    realAdmitAltRejectAvgPnlUsdLost: r.realAdmitAltRejectAvgPnlUsdLost ?? 0,
    bothRejectCount: r.bothRejectCount,
  }));

  const totalRows = factors.reduce((sum, f) => sum + f.totalRows, 0);
  const hasReplayedRows = factors.some((f) => f.replayed > 0);

  return {
    window,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    factors,
    totalRows,
    hasReplayedRows,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// B67 Factor Calibration Analysis (added 2026-04-30 per Kyle)
// ═══════════════════════════════════════════════════════════════════════════
//
// The Factor Ablation Comparison panel above (computeAblationComparison) is a
// substrate view: total/replayed/pending counts + admission-flip statistics
// that only become meaningful once B67.5 wires confidence into downstream
// consumer gates. Pre-B67.5, it correctly shows "no admission flips" because
// no consumer gates on confidence value — by design.
//
// This function provides the analysis Kyle expected from day one of the 14d
// observation window: per-factor scenario comparison using the confidence
// VALUES that ARE captured (with vs without each factor), independent of any
// consumer gating. Three views per factor:
//
//   1. Confidence-shift distribution: avg / max abs |REAL - ALT| confidence
//      delta. Tells whether the factor materially moves the confidence number.
//      Factors stuck at 0 shift across all trades are decorative; factors with
//      meaningful shift are doing real work.
//
//   2. Tertile WR analysis on REAL confidence: closed VTS trades sorted by
//      their REAL confidence at entry, split into 3 equal-size buckets, win
//      rate per bucket. If high-tertile WR > low-tertile WR (with adequate n
//      and statistical separation), confidence is predictive of outcomes.
//      This is the canonical calibration check.
//
//   3. Per-factor predictive lift: spread = WR(top tertile) - WR(bottom
//      tertile). Compare REAL spread (with all factors) to ALT spread
//      (without this factor). Positive lift = factor adds predictive value.
//      Zero or negative lift = factor is decorative or actively misleading.
//
// Statistical thresholds (per Langston cc-inbox #856 calibration check):
//   - n >= 150 per bucket for tertile WR to be considered decision-grade
//   - WR spread >= 7pp for "predictive" signal
//   - p < 0.05 (Wilson confidence intervals on tertile WR comparisons)
//
// Below those thresholds, panel reports ACCUMULATING. Reaching them is the
// primary signal for whether B67.5 should ship.

export interface FactorCalibrationStats {
  factorName: string;
  nReplayed: number;
  // Confidence-shift distribution
  avgRealConfidence: number;
  avgAltConfidence: number;
  avgConfidenceShift: number;       // mean(real - alt). Sign = factor's net push direction.
  avgAbsConfidenceShift: number;    // mean(|real - alt|). Magnitude of factor's impact.
  maxAbsConfidenceShift: number;    // single-trade maximum shift in window.
  shiftIsZeroFraction: number;      // fraction of trades where real == alt (factor at clamp / no contribution)
  // Tertile WR analysis (REAL confidence-based)
  realTertileLow: TertileBucket;
  realTertileMid: TertileBucket;
  realTertileHigh: TertileBucket;
  realSpreadPP: number;             // (high.winRatePct - low.winRatePct), in percentage points
  // Tertile WR analysis (ALT confidence-based, factor disabled scenario)
  altTertileLow: TertileBucket;
  altTertileMid: TertileBucket;
  altTertileHigh: TertileBucket;
  altSpreadPP: number;
  // Per-factor predictive lift
  predictiveLiftPP: number;         // realSpreadPP - altSpreadPP. Positive = factor adds predictive value.
  // Decision-grade gate
  isDecisionGrade: boolean;         // n >= MIN_N_PER_BUCKET in all 3 buckets
  readinessNote: string;
}

export interface TertileBucket {
  n: number;
  avgConfidence: number;
  /** Mean trade result as a FRACTION of entry (0.006 = +0.6%), over the rows that carry one; null when none do.
   *  B-VTS-REPLAY-GAPS P-2.3 (#1265): the stored key was `pnl_usd` but always held a fraction. */
  avgPnlFraction: number | null;
  winRatePct: number;
}

export interface FactorCalibrationResponse {
  window: DashboardWindow;
  windowStart: string;
  windowEnd: string;
  factors: FactorCalibrationStats[];
  minNPerBucket: number;            // threshold for isDecisionGrade gate
  /** Every replayed row in the window that passes the version and confidence filters, scored or not. */
  totalReplayed: number;
  /** The denominator of every tertile: rows whose outcome is `admitted_*`, i.e. carry a real trade result
   *  (B-VTS-REPLAY-GAPS P-2.5, #1265; breakeven included). */
  scoredRows: number;
  /** Replayed rows left out because they carry no result (`unreplayable_*` and any other non-admitted label). */
  excludedNoResultRows: number;
}

const MIN_N_PER_BUCKET = 150;       // Langston calibration check threshold (cc-inbox #856)

// ═══════════════════════════════════════════════════════════════════════════
// B74 — Passive Archive Capture Monitor (added 2026-04-30 per Kyle directive)
// ═══════════════════════════════════════════════════════════════════════════
//
// Per-universe stats for the passive archive pipeline:
//   1. Configured: how many symbols are in the universe config (static for
//      equity, dynamic for crypto)
//   2. Active in window: count(DISTINCT symbol) with at least 1 row in the
//      rolling window (24h default)
//   3. OHLC rows + ticker rows in window: count of rows persisted in the
//      window. This is the "confirmed stored" metric.
//   4. Cumulative scanned (v2): in-process counters that increment on every
//      WS message received; "data observed" before DB write. Reset on PM2
//      restart. Difference between scanned and stored = drops, batches that
//      hit insert errors, rows lost during partition-routing failures, etc.
//
// Read-only DB queries + per-archiver stats getters; no admission impact.

// B70.2 (2026-05-05) — pretty bytes formatter, shared by passive + data archive panels
function formatBytes(bytes: number): string {
  if (!bytes || bytes < 0) return '0 bytes';
  if (bytes < 1024) return `${bytes} bytes`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)} ${units[i]}`;
}

export type CountUnknownReason = 'timeout' | 'error' | 'shape';

export interface PassiveArchiveUniverseStats {
  // P19-B-PERPFEED OBJ-5: aligned to the RUNTIME values (`cfg.name` at :967 —
  // the old equity_* literals were stale doc; runtime emitted xstock_* since B69).
  universe: 'xstock_spot' | 'xstock_perp' | 'crypto_spot' | 'crypto_perp';
  // Universe sizing
  configuredSymbols: number;          // from archiver in-memory config
  // count(DISTINCT symbol) in window. `null` = UNKNOWN: a window count could not be read (timed out,
  // failed, or came back in an unexpected shape). Never 0 for unknown (B-OHLC-FRAME-GUARD r6, item 46).
  activeSymbolsInWindow: number | null;
  // Stored (DB). `null` = UNKNOWN, as above.
  ohlcRowsInWindow: number | null;
  tickerRowsInWindow: number | null;
  // Scanned (in-process counters; reset on PM2 restart). *scanned* = every item the parser RECEIVES —
  // counted before the frame guard in every producer since B-OHLC-FRAME-GUARD (#1029).
  cumulativeOhlcScanned: number;
  cumulativeTickerScanned: number;
  // *skipped* = OHLC bars the frame guard rejected since the process started (#1028). Never rate-limited.
  ohlcFramesSkipped: number;
  // Connection state — SOCKET state (readyState OPEN on every connection). Not liveness: read it beside
  // `connectionLiveness`, never instead of it (B-CRYPTO-FEED-WATCHDOG objective 4).
  wsConnected: boolean;
  // B-CRYPTO-FEED-WATCHDOG objective 4: per connection, the socket state beside the DATA liveness
  // ('live' | 'silent' | 'unknown' | 'starting'). `null` = this universe is NOT graded by the data-liveness check
  // (xstock_spot is not a RecorderConnection) — absence is "not graded", never "silent".
  connectionLiveness: RecorderConnectionLiveness[] | null;
  // How many connections read 'silent' (no data frame inside the threshold; a closed socket counts, it delivers
  // nothing). `null` when not graded.
  dataSilentConnections: number | null;
  // Store fraction = stored rows in the window / scanned since PID, clamped to 1 (its complement is the
  // scanned-but-not-stored share).
  // ⚠️ Step-2 C7: on a futures leg a rejected candle is re-scanned every poll, so a mass rejection INFLATES
  // scanned and COLLAPSES this ratio — a counting artifact, not a feed collapse. Read ohlcFramesSkipped.
  ohlcStoreFraction: number | null;   // stored / scanned, null when scanned=0 OR the stored count is unknown
  tickerStoreFraction: number | null;
  // Health note. NO_OHLC_DATA / NO_TICKER_DATA = connected, and that side has received nothing since the process
  // started (the in-process scanned counter, which is never unknown) while its window count is 0 OR unknown.
  // COUNT_UNKNOWN = connected, neither side is known dead, and a window count is unknown, so OK cannot be decided.
  // Nothing unknown is ever reported as OK (B-OHLC-FRAME-GUARD r6, Langston Step 4 C1 and its follow-up).
  // DATA_SILENT = every socket is open but at least one connection has had no DATA frame inside its threshold (the
  // 2026-10-21 half-open shard0 shape); `dataSilentConnections` says how many. LIVENESS_UNKNOWN = sockets open, none
  // known silent, but a connection's threshold is unreadable, so liveness cannot be decided — never OK.
  // STARTING now also covers an open connection still inside its opening window before its first data frame.
  status: 'OK' | 'NO_OHLC_DATA' | 'NO_TICKER_DATA' | 'DISCONNECTED' | 'STARTING' | 'COUNT_UNKNOWN' | 'DATA_SILENT' | 'LIVENESS_UNKNOWN';
  // Why a window count is unknown, the worst of the two: `timeout` = load (the 4 s limit), `error` = the query
  // failed, `shape` = the reply was not one row of two counts. `null` when both counts were read.
  countUnknownReason: CountUnknownReason | null;
  // B70.2 — disk usage per universe (sum of OHLC + ticker partition sizes)
  diskBytes: number;
  diskPretty: string;
}

export interface PassiveArchiveResponse {
  window: DashboardWindow;
  windowStart: string;
  windowEnd: string;
  universes: PassiveArchiveUniverseStats[];
  pidStartedAt: string;               // when current PM2 process began (counter reset reference)
  totalDiskBytes: number;
  totalDiskPretty: string;
}

/**
 * B70 — Data Archive status aggregator (parallel to passive-archive-status)
 *
 * Returns per-table row counts within the requested window + in-process
 * batch-writer stats (buffer depth, overflow drops, total flushed, last
 * error). Powers the Drift Dashboard `DataArchiveSection` panel.
 */
export interface DataArchiveStatusResponse {
  window: DashboardWindow;
  windowStart: string;
  windowEnd: string;
  tables: Array<{
    name: string;
    rowsInWindow: number;
    totalRows: number;
    diskBytes: number;
    diskPretty: string;
    lastWriteAt: string | null;
    timedOut: boolean;
    /** B-DB-SIZE-RELIEF OBJ-2: the table's hot window in days (data_lifecycle), or null when it could not be read. */
    hotHorizonDays: number | null;
    /** True when the selected window reaches past the hot horizon (the count covers only the hot days); null = unknown. */
    windowPartial: boolean | null;
    /** B-DB-SIZE-RELIEF Step-9 (KD-80): how the two counts were obtained — exact, a planner estimate, a lower bound
     *  (a named leaf excluded), or unavailable at this window. The client labels each; never a bare number. */
    rowsInWindowKind: CountKind;
    totalRowsKind: CountKind;
    /** the excluded / lagging leaves behind a non-exact count, or null */
    countNote: string | null;
  }>;
  totalDiskBytes: number;
  totalDiskPretty: string;
  batchWriter: Record<
    string,
    {
      bufferDepth: number;
      overflowDrops: number;
      totalFlushed: number;
      lastFlushAt: number | null;
      lastError: string | null;
      /** rows reported lost because their INSERT failed (B-NETEV-REFUSAL-INSTRUMENT; declared row 120 C-4) */
      flushFailedRows: number;
      /** flushes that gave their rows back after a 5 s wait for a write slot (row 120) */
      slotTimeouts: number;
    }
  >;
  config: {
    pairScanEnabled: boolean;
    signalEvalEnabled: boolean;
    signalEvalPreFilterEnabled: boolean;
    exitDecisionEnabled: boolean;
    macroFeedEnabled: boolean;
    parquetExportEnabled: boolean;
    retentionDays: number;
    archiveWriterQueueMax: number;
  };
  currentMode: 'vts' | 'paper_sim' | 'live';
}

/**
 * B-DB-SIZE-RELIEF Step-9 (KD-80): the Data Archive tables whose exact counts cannot finish inside the diagnostic
 * pool's 25 s statement bound at any window (measured 2026-11-14: 67-69 s and 53 s). They read labelled estimates
 * (archive-count-estimate.ts); the other three keep their exact counts, which complete. A measured list, not a
 * setting: a table joins it when its exact count is measured past the bound.
 */
export const ESTIMATED_COUNT_TABLES: ReadonlySet<string> = new Set(['signal_eval_archive', 'signal_eval_provenance']);

/**
 * B-DB-SIZE-RELIEF Step-9 fold (Langston's Step-4 condition: "if the worst case is over 20 s, ship a bounded SET LOCAL
 * statement_timeout on the exact counts"). Step 7 measured a 21.7 s worst case (2026-11-15 03:16Z, the first 7-day
 * call after the deploy), so each daily-leaf exact count runs under its own bound. 6 s sits above every count measured
 * (a whole open leaf 0.16-4.6 s, a boundary leaf from the window start 0.56-3.06 s), so a normal count completes; a slow
 * one stops at 6 s and its leaf is EXCLUDED and named (a lower bound), never 0. The two asks PER TABLE add at most 12 s,
 * and the table loop is sequential, so the endpoint's ceiling is 2 tables x 2 asks x 6 s = 24 s. Since fold r2 the
 * monthly signal_eval_provenance yields ONE ask at every window (its boundary leaf's in-window slice), so today's worst
 * case is 3 asks x 6 s = 18 s; a monthly table can only ever have one boundary leaf, so the 24 s ceiling is unchanged
 * when it turns daily at the 2026-12-01 cutover, and the endpoint is re-timed after that (Langston, Step-4 record item
 * 1 and fold-r2 C-3). The 30d provenance slice measured 10.3 s, so at 30d it burns the full 6 s and falls back to the
 * named exclusion on every refetch. It does NOT bound `pair_scan_archive`'s exact count (8.56 s warm, measured the same morning), which is held only
 * by the diagnostic pool's 25 s statement bound — that is recorded in the change list as Langston's question.
 */
export const ARCHIVE_EXACT_COUNT_TIMEOUT_MS = 6000;

export async function computeDataArchiveStatus(
  window: DashboardWindow,
): Promise<DataArchiveStatusResponse> {
  // B-DB-POOL-GUARD P5 (OBJ-6): the diagnostic pool, never `dawntrader_main` (server/db.ts, `diagDb`).
  const { diagDb: db } = await import('../db.js');
  const { sql } = await import('drizzle-orm');
  const { getArchiveStats } = await import('./data-archive/archive-batch-writer.js');
  const { getArchiveConfig } = await import('./data-archive/archive-config.js');
  const { getCurrentMode } = await import('./run-mode-controller.js');

  const now = Date.now();
  const windowMs = WINDOW_TO_MS[window];
  const windowStart = new Date(now - windowMs);
  const windowEnd = new Date(now);

  const TABLES = [
    'pair_scan_archive',
    'signal_eval_archive',
    'exit_decision_archive',
    'macro_feed_archive',
    'signal_eval_provenance', // B-NEW-53 — surface provenance growth on the panel
  ];

  const tables: DataArchiveStatusResponse['tables'] = [];
  let totalDiskBytes = 0;
  // B-DB-SIZE-RELIEF OBJ-2 (pre-audit P5, Langston's Step-2 fold): each table's hot horizon, read ONCE per call. The
  // counts below read HOT partitions only, so a window wider than the horizon covers just the hot days — the row says
  // so instead of showing a 15-day count under a 30-day label. This read has its own try: on any failure (an acquire
  // timeout on the 4-slot diagnostic pool included) every horizon is null and `windowPartial` unknown, and the panel
  // still renders. A missing key is null too, never a default (no hard-coded fallback for a DB-governed setting).
  let horizons: Map<string, number | null> | null = null; // a malformed value maps to null: shown as UNKNOWN, never a default
  let horizonFault: string | null = null;
  try {
    // ONE query and ONE parser, shared with the replay script's era gate (data-archive/hot-horizon.ts, OBJ-3).
    const hr = await db.execute(sql.raw(HOT_HORIZON_SQL));
    horizons = parseHorizonRows((Array.isArray(hr) ? hr : (hr as any).rows ?? []) as Array<{ constant_name: string; value: unknown }>);
  } catch (err) {
    // Load (an acquire or statement timeout on the diagnostic pool) is not a fault and writes no line — the same split
    // as the per-table reads below (B-DB-POOL-GUARD P5); a real fault is logged once.
    const msg = err instanceof Error ? err.message : String(err);
    const isLoad = isDiagPoolLoad(err);
    if (!isLoad) horizonFault = msg; // reported on the once-per-call line after the table loop
  }
  // B-DB-POOL-GUARD P5 (Langston, fold before close): load and faults are kept apart, as in the passive panel. A
  // statement timeout or an acquire timeout on the 4-slot diagnostic pool is LOAD — the table shows QUERY TIMEOUT
  // and no line is written; a real error is collected and logged ONCE per call, never once per table (error.log is
  // the stream #1037's drop check reads).
  const archiveFaults: string[] = [];
  for (const t of TABLES) {
    let rowsInWindow = 0;
    let totalRows = 0;
    let diskBytes = 0;
    let diskPretty = '0 bytes';
    let lastWriteAt: string | null = null;
    let timedOut = false;
    let rowsInWindowKind: CountKind = 'exact';
    let totalRowsKind: CountKind = 'exact';
    let countNote: string | null = null;
    if (ESTIMATED_COUNT_TABLES.has(t)) {
      // B-DB-SIZE-RELIEF Step-9 (KD-80): an exact count of these two cannot finish inside the 25 s bound at ANY window
      // (measured 53-69 s each, 2026-11-14), so they rendered QUERY TIMEOUT. Estimates per leaf, exact counts only for
      // the open and boundary DAILY leaves (archive-count-estimate.ts). The size and last-write reads stay exact.
      try {
        const lr = await db.execute(sql.raw(leafInfoSql(t)));
        const leaves = parseLeafRows((Array.isArray(lr) ? lr : (lr as any).rows ?? []) as Array<Record<string, unknown>>);
        const plan = planEstimate(leaves, windowStart.getTime(), now);
        const exact = new Map<string, number | null>();
        for (const a of plan.asks) {
          const key = `${a.qname}|${a.sinceIso ?? ''}`;
          try {
            // bounded per count (ARCHIVE_EXACT_COUNT_TIMEOUT_MS): SET LOCAL lives and dies with this transaction, so the
            // pool's own 25 s bound is untouched for every other statement. A timeout here is load (isDiagPoolLoad).
            const er = await db.transaction(async (tx) => {
              await tx.execute(sql.raw(`SET LOCAL statement_timeout = ${ARCHIVE_EXACT_COUNT_TIMEOUT_MS}`));
              return tx.execute(sql.raw(exactCountSql(a)));
            });
            const n = ((Array.isArray(er) ? er : (er as any).rows ?? []) as Array<{ n: number | string }>)[0]?.n;
            exact.set(key, n === undefined || n === null ? null : Number(n));
          } catch (err) {
            // a failed exact count EXCLUDES its leaf (named in countNote) — never 0. A real fault is still collected.
            if (!isDiagPoolLoad(err)) archiveFaults.push(`${t}: exact count of ${a.qname}: ${err instanceof Error ? err.message : String(err)}`);
            exact.set(key, null);
          }
        }
        const est = assembleEstimate(plan, exact);
        rowsInWindow = est.rowsInWindow;
        totalRows = est.totalRows;
        rowsInWindowKind = est.rowsInWindowKind;
        totalRowsKind = est.totalRowsKind;
        countNote = est.countNote;
        const mr = await db.execute(sql.raw(`SELECT
            (SELECT max(captured_at) FROM ${t}) AS last_write_at,
            COALESCE((SELECT sum(pg_total_relation_size(p.relid))::bigint FROM pg_partition_tree('${t}'::regclass) p),
                     pg_total_relation_size('${t}'::regclass)) AS disk_bytes`));
        const m = ((Array.isArray(mr) ? mr : (mr as any).rows ?? []) as Array<{ last_write_at: string | Date | null; disk_bytes: number | string | null }>)[0];
        if (m) {
          diskBytes = m.disk_bytes != null ? Number(m.disk_bytes) : 0;
          diskPretty = formatBytes(diskBytes);
          totalDiskBytes += diskBytes;
          lastWriteAt = m.last_write_at instanceof Date ? m.last_write_at.toISOString() : (m.last_write_at as string | null);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!isDiagPoolLoad(err)) archiveFaults.push(`${t}: ${msg}`);
        timedOut = true;
        rowsInWindowKind = 'unavailable';
        totalRowsKind = 'unavailable';
      }
      const hotHorizonDaysE = horizons?.get(t) ?? null;
      const windowPartialE = hotHorizonDaysE === null ? null : windowMs > hotHorizonDaysE * 86_400_000;
      tables.push({ name: t, rowsInWindow, totalRows, diskBytes, diskPretty, lastWriteAt, timedOut, hotHorizonDays: hotHorizonDaysE, windowPartial: windowPartialE, rowsInWindowKind, totalRowsKind, countNote });
      continue;
    }
    try {
      // Counts + last-write timestamp + total-relation-size (includes all
      // monthly partitions). Partitioned-parent size walks every partition
      // via pg_partition_tree, summing pg_total_relation_size on each child.
      const stmt = `SELECT
          (SELECT count(*)::int FROM ${t} WHERE captured_at >= '${windowStart.toISOString()}') AS rows_in_window,
          (SELECT count(*)::int FROM ${t}) AS total_rows,
          (SELECT max(captured_at) FROM ${t}) AS last_write_at,
          COALESCE((
            SELECT sum(pg_total_relation_size(p.relid))::bigint
            FROM pg_partition_tree('${t}'::regclass) p
          ), pg_total_relation_size('${t}'::regclass)) AS disk_bytes`;
      const r = await db.execute(sql.raw(stmt));
      const rows = (Array.isArray(r) ? r : (r as any).rows ?? []) as Array<{
        rows_in_window: number | string | null;
        total_rows: number | string | null;
        last_write_at: string | Date | null;
        disk_bytes: number | string | null;
      }>;
      const row = rows[0];
      if (row) {
        rowsInWindow = row.rows_in_window != null ? Number(row.rows_in_window) : 0;
        totalRows = row.total_rows != null ? Number(row.total_rows) : 0;
        diskBytes = row.disk_bytes != null ? Number(row.disk_bytes) : 0;
        diskPretty = formatBytes(diskBytes);
        totalDiskBytes += diskBytes;
        lastWriteAt =
          row.last_write_at instanceof Date
            ? row.last_write_at.toISOString()
            : (row.last_write_at as string | null);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isLoad = isDiagPoolLoad(err);
      if (!isLoad) archiveFaults.push(`${t}: ${msg}`);
      // B-DB-POOL-GUARD P5 C-1 (Langston, blocking): before this, a failed read rendered as 0 rows / 0 bytes with
      // `timedOut: false` — "the archive is empty", no badge. The diagnostic pool makes failure routine (a 25 s server
      // bound and a 5 s acquire limit this function never had), so the flag is set on ANY failure: the client's
      // QUERY TIMEOUT badge is the only render arm it has, and a timeout is the expected failure here. A non-timeout
      // fault is still distinguishable where it is read: the once-per-call line after the loop names it.
      timedOut = true;
    }
    const hotHorizonDays = horizons?.get(t) ?? null;
    // STRICT `>` IS CORRECT, and the direction matters (Langston, gate 2): the hot set holds N days PLUS a part-day,
    // never less — b75-retention-sweep.ts tiers a daily child only once its whole day is past the cutoff (now - N d),
    // a monthly one only when its month starts before the cutoff's month, and the archive lane day-floors the cutoff.
    // Measured 2026-11-08: signal_eval_archive (daily) oldest child exactly 30 d at a 30 d key; the monthly four 38 d.
    // Windows are 24 h / 7 d / 30 d and horizons whole days, so a window in (N, N+1) — the only one a strict test
    // could under-badge — is unreachable. Do NOT relax this to `>=`: it would badge every 30-day table at rolling_30d.
    const windowPartial = hotHorizonDays === null ? null : windowMs > hotHorizonDays * 86_400_000;
    if (timedOut) { rowsInWindowKind = 'unavailable'; totalRowsKind = 'unavailable'; }
    tables.push({ name: t, rowsInWindow, totalRows, diskBytes, diskPretty, lastWriteAt, timedOut, hotHorizonDays, windowPartial, rowsInWindowKind, totalRowsKind, countNote });
  }
  if (archiveFaults.length > 0) {
    console.error(`[B70][archive-status] ${archiveFaults.length} of ${TABLES.length} table reads failed — shown as QUERY TIMEOUT; first: ${archiveFaults[0]}`
      + (horizonFault ? `; the hot-horizon read also failed (horizons shown as unknown): ${horizonFault}` : ''));
  } else if (horizonFault) {
    console.error(`[B70][archive-status] hot-horizon read failed — horizons shown as unknown: ${horizonFault}`);
  }

  const cfg = getArchiveConfig();
  return {
    window,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    tables,
    totalDiskBytes,
    totalDiskPretty: formatBytes(totalDiskBytes),
    batchWriter: getArchiveStats(),
    config: {
      pairScanEnabled: cfg.pairScanEnabled,
      signalEvalEnabled: cfg.signalEvalEnabled,
      signalEvalPreFilterEnabled: cfg.signalEvalPreFilterEnabled,
      exitDecisionEnabled: cfg.exitDecisionEnabled,
      macroFeedEnabled: cfg.macroFeedEnabled,
      parquetExportEnabled: cfg.parquetExportEnabled,
      retentionDays: cfg.retentionDays,
      archiveWriterQueueMax: cfg.archiveWriterQueueMax,
    },
    currentMode: getCurrentMode(),
  };
}

export async function computePassiveArchiveStatus(
  window: DashboardWindow,
): Promise<PassiveArchiveResponse> {
  // B-DB-POOL-GUARD P5 (OBJ-6): the diagnostic pool, never `dawntrader_main` (server/db.ts, `diagDb`).
  const { diagDb: db, DIAG_POOL_MAX } = await import('../db.js');
  const { sql } = await import('drizzle-orm');
  const { getEquitySpotStats } = await import('./passive-archive/equity-spot-archiver.js');
  const { getEquityPerpStats } = await import('./passive-archive/equity-perp-archiver.js');
  const { getCryptoSpotStats } = await import('./passive-archive/crypto-spot-archiver.js');
  const { getCryptoPerpStats } = await import('./passive-archive/crypto-perp-archiver.js');

  const now = Date.now();
  const windowMs = WINDOW_TO_MS[window];
  const windowStart = new Date(now - windowMs);
  const windowEnd = new Date(now);

  // Per-universe DB queries via raw SQL (the OHLC + ticker tables share
  // identical column shape; query each pair). P19-B-PERPFEED OBJ-5: the
  // crypto_perp leg renders even while gated OFF (connected=false, 0 symbols)
  // so its switch-on is UI-visible.
  const universeConfigs = [
    { name: 'xstock_spot' as const, ohlcTable: 'xstock_spot_ohlc_1m', tickerTable: 'xstock_spot_ticker_snap', stats: getEquitySpotStats() },
    { name: 'xstock_perp' as const, ohlcTable: 'xstock_perp_ohlc_1m', tickerTable: 'xstock_perp_ticker_snap', stats: getEquityPerpStats() },
    { name: 'crypto_spot' as const, ohlcTable: 'crypto_spot_ohlc_1m', tickerTable: 'crypto_spot_ticker_snap', stats: getCryptoSpotStats() },
    { name: 'crypto_perp' as const, ohlcTable: 'crypto_perp_ohlc_1m', tickerTable: 'crypto_perp_ticker_snap', stats: getCryptoPerpStats() },
  ];

  // Each window count runs under its own 4 s statement timeout, so one slow count cannot hold the endpoint.
  //
  // ⛔ B-OHLC-FRAME-GUARD r6 (item 46): until this revision the timeout was applied by sending
  // `BEGIN; SET LOCAL …; SELECT …; COMMIT;` as ONE string. node-postgres answers a multi-statement string
  // with an ARRAY of four Results (BEGIN, SET, SELECT, COMMIT), and the old parse read element [0] —
  // BEGIN's, which has no rows — so every count read 0 with `timedOut: false`, on every call, from
  // 2026-05-01 (`545094dcb`) to this fix. Measured on staging 2026-09-28 through this driver: the array
  // held `[SELECT rows:[{row_count:206012, sym_count:503}]]` at index 2 while the code returned 0.
  // The timeout is now set inside a real transaction on one pooled client, and the SELECT is the value
  // the transaction returns.
  //
  // ⛔ AN UNREADABLE COUNT IS UNKNOWN (`null`), NEVER 0. A timeout, a query error, or a result that is not
  // exactly one row of two non-negative integers all yield `null`, and everything derived from that count
  // (active symbols, store %, status) is unknown too. A zero here reads as "nothing was captured", which is
  // the one thing this panel exists to detect.
  const PASSIVE_QUERY_TIMEOUT_MS = 4000;
  // Bounded fan-out, DERIVED from the diagnostic pool's size (B-DB-POOL-GUARD P5 C-2, Langston). Since P5 this panel
  // no longer shares a pool with the archive writers (the old reason for the bound); it shares `dawntrader_diag` with
  // the data-archive panel, which holds ONE connection at a time. So the counts get every slot but that one. The
  // disk lookups (DISK_PARENT_FANOUT, below) start only after every count has finished, so the panel's own peak is
  // max(PASSIVE_COUNT_CONCURRENCY, DISK_PARENT_FANOUT), and with the data-archive panel's one it must fit the pool —
  // fenced in b-db-pool-guard-p5.test.ts. ⚠️ This bounds how many run together, NOT the endpoint's time: the pool's
  // acquire wait is 5 s and the disk lookups are untimed.
  const PASSIVE_COUNT_CONCURRENCY = DIAG_POOL_MAX - 1;
  const DISK_PARENT_FANOUT = 2; // the OHLC + ticker parents per universe, looked up together below
  // `unknown` says WHY a count is unknown (Langston rider (a)): a timeout is load, an error or a bad shape is a
  // fault. They must stay distinguishable, or the next reader repeats item 46's misread in the other direction.
  type CountOutcome = { rowCount: number | null; symCount: number | null; unknown: CountUnknownReason | null };
  const unknownCount = (unknown: CountUnknownReason): CountOutcome => ({ rowCount: null, symCount: null, unknown });
  const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
  // Faults (errors and bad shapes) are collected and logged ONCE per call, never once per count: the panel
  // refetches every 30 s, and a per-count warn from a persistent fault would flood `error.log`, the stream the
  // `#1037` drop check reads (Langston, Step 4 C2). A timeout is load and is not logged at all.
  const countFaults: string[] = [];
  async function safeCount(sqlText: string): Promise<CountOutcome> {
    try {
      const res = await db.transaction(async (tx) => {
        await tx.execute(sql.raw(`SET LOCAL statement_timeout = ${PASSIVE_QUERY_TIMEOUT_MS}`));
        return tx.execute(sql.raw(sqlText));
      });
      const rows = (res as any)?.rows;
      // Test for the GOOD shape, never for absence: exactly one row whose two fields are counts.
      if (!Array.isArray(rows) || rows.length !== 1 || !isCount(rows[0]?.row_count) || !isCount(rows[0]?.sym_count)) {
        countFaults.push('unexpected result shape');
        return unknownCount('shape');
      }
      return { rowCount: rows[0].row_count, symCount: rows[0].sym_count, unknown: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      // A cancelled SELECT is followed by drizzle's ROLLBACK on the same client; if that ROLLBACK itself fails, its
      // error surfaces here instead of the timeout, so a timeout can land as `error`. That is the safe direction
      // (a fault reported, never load hidden), so it is left as is (Langston, Step 4 judgement 2).
      if (msg.includes(STATEMENT_TIMEOUT_CANCEL)) {
        return unknownCount('timeout');
      }
      // B-DB-POOL-GUARD P5 C-5 (Langston, required): no free slot in the diagnostic pool within its 5 s acquire limit
      // is LOAD — pg-pool's bare 'timeout exceeded when trying to connect', which drizzle's transaction propagates
      // unwrapped from its connect(). Unreachable on the old 10-slot / 10 s main pool; the expected steady state on the
      // 4-slot diagnostic pool when both panels refresh together. Not a fault, so not pushed into countFaults.
      if (isAcquireTimeout(err)) {
        return unknownCount('timeout');
      }
      countFaults.push(msg);
      return unknownCount('error');
    }
  }

  // B70.2 — disk-size lookup helper. Sums all monthly partitions for a parent.
  // B-DB-POOL-GUARD P5 (Langston C-1, same class): a failed lookup is collected and logged ONCE per call, so a 0 that
  // is really an unread size is visible in error.log. It still renders 0 bytes: the field is a number and this batch
  // changes no page.
  const diskFaults: string[] = [];
  async function diskBytesForParent(parent: string): Promise<number> {
    try {
      const r = await db.execute(
        sql.raw(`SELECT COALESCE((
          SELECT sum(pg_total_relation_size(p.relid))::bigint
          FROM pg_partition_tree('${parent}'::regclass) p
        ), pg_total_relation_size('${parent}'::regclass)) AS bytes`),
      );
      const rows = (Array.isArray(r) ? r : (r as any).rows ?? []) as Array<{ bytes: number | string | null }>;
      return rows[0]?.bytes != null ? Number(rows[0].bytes) : 0;
    } catch (err) {
      // B-DB-POOL-GUARD P5 (Langston, fold before close): load is not a fault here either — an acquire timeout on the
      // 4-slot diagnostic pool, or the 25 s cancel on an untimed partition-tree sum, writes no line.
      const msg = err instanceof Error ? err.message : String(err);
      const isLoad = isDiagPoolLoad(err);
      if (!isLoad) diskFaults.push(`${parent}: ${msg}`);
      return 0;
    }
  }

  // The eight window counts, two per universe, run through PASSIVE_COUNT_CONCURRENCY workers. Results are
  // written by index, so the output order does not depend on which count finished first.
  const windowIso = windowStart.toISOString();
  const countSql = universeConfigs.flatMap((cfg) => [
    `SELECT count(*)::int AS row_count, count(DISTINCT symbol)::int AS sym_count
       FROM ${cfg.ohlcTable}
       WHERE interval_begin >= '${windowIso}'`,
    `SELECT count(*)::int AS row_count, count(DISTINCT symbol)::int AS sym_count
       FROM ${cfg.tickerTable}
       WHERE captured_at >= '${windowIso}'`,
  ]);
  const counts: CountOutcome[] = new Array(countSql.length);
  let nextCount = 0;
  await Promise.all(
    Array.from({ length: Math.min(PASSIVE_COUNT_CONCURRENCY, countSql.length) }, async () => {
      while (nextCount < countSql.length) {
        const i = nextCount++;
        counts[i] = await safeCount(countSql[i]);
      }
    }),
  );
  if (countFaults.length > 0) {
    console.warn(`[PassiveArchive] ${countFaults.length} of ${countSql.length} window counts unreadable — reported as unknown; first: ${countFaults[0]}`);
  }

  const universes: PassiveArchiveUniverseStats[] = [];
  let passiveTotalDiskBytes = 0;
  for (const [u, cfg] of universeConfigs.entries()) {
    const ohlc = counts[2 * u];
    const ticker = counts[2 * u + 1];
    const ohlcCount = ohlc.rowCount;
    const tickerCount = ticker.rowCount;

    // Active = max of OHLC + ticker symbol counts — unknown if either side is unknown.
    const activeSymbols = ohlc.symCount != null && ticker.symCount != null
      ? Math.max(ohlc.symCount, ticker.symCount)
      : null;

    // Store fractions (DB rows / in-process scanned) — unknown if the stored count is unknown.
    const ohlcStoreFraction = ohlcCount != null && cfg.stats.cumulativeOhlcRows > 0
      ? Math.min(1, ohlcCount / cfg.stats.cumulativeOhlcRows)
      : null;
    const tickerStoreFraction = tickerCount != null && cfg.stats.cumulativeTickerSnaps > 0
      ? Math.min(1, tickerCount / cfg.stats.cumulativeTickerSnaps)
      : null;

    // Status determination: see the order below. The worst reason among the two counts: a fault outranks a shape
    // surprise, which outranks load.
    const reasons = [ohlc.unknown, ticker.unknown];
    const countUnknownReason: CountUnknownReason | null =
      reasons.includes('error') ? 'error' : reasons.includes('shape') ? 'shape' : reasons.includes('timeout') ? 'timeout' : null;
    // Order (Langston, Step 4 C1): connection states; then a side KNOWN to be dead — nothing scanned since the process
    // started, with a window count of 0 or unknown (an unknown count cannot contradict the in-process zero, so it
    // must not mask the alarm, Langston's follow-up) — then COUNT_UNKNOWN; OK only when every count was read.
    // B-CRYPTO-FEED-WATCHDOG objective 4 (Langston Step-9 conditions): an OPEN socket is not a live feed. After the
    // socket-down arm, the data-liveness arms run BEFORE every count arm: DATA_SILENT (any connection silent — names
    // how many), then LIVENESS_UNKNOWN (a threshold unreadable — never OK), then STARTING (an open connection still
    // inside its opening window before its first data frame; outranks NO_OHLC/NO_TICKER, which would otherwise fire on
    // every fresh process). A universe with no `connections` (xstock_spot: not a RecorderConnection) is NOT graded by
    // these arms — absence is never read as silent.
    // Array.isArray, not a presence test (Langston Step-9 fold-in 3): an unrelated non-array `connections` key on a
    // future stats type must neither grade that universe nor throw inside the panel path.
    const rawConnections = (cfg.stats as { connections?: unknown }).connections;
    const liveness: RecorderConnectionLiveness[] | null = Array.isArray(rawConnections) ? (rawConnections as RecorderConnectionLiveness[]) : null;
    const dataSilentConnections = liveness ? liveness.filter((c) => c.dataLive === 'silent').length : null;
    let status: PassiveArchiveUniverseStats['status'] = 'OK';
    if (!cfg.stats.connected) {
      status = cfg.stats.configuredSymbols === 0 ? 'STARTING' : 'DISCONNECTED';
    } else if (dataSilentConnections != null && dataSilentConnections > 0) {
      status = 'DATA_SILENT';
    } else if (liveness?.some((c) => c.dataLive === 'unknown')) {
      status = 'LIVENESS_UNKNOWN';
    } else if (liveness?.some((c) => c.dataLive === 'starting')) {
      status = 'STARTING';
    } else if ((ohlcCount === 0 || ohlcCount == null) && cfg.stats.cumulativeOhlcRows === 0) {
      status = 'NO_OHLC_DATA';
    } else if ((tickerCount === 0 || tickerCount == null) && cfg.stats.cumulativeTickerSnaps === 0) {
      status = 'NO_TICKER_DATA';
    } else if (ohlcCount == null || tickerCount == null) {
      status = 'COUNT_UNKNOWN';
    }

    // B70.2 — disk usage = sum of OHLC + ticker partition sizes for this universe
    // DISK_PARENT_FANOUT names this pair's width for the pool-size fence (b-db-pool-guard-p5.test.ts).
    const [ohlcBytes, tickerBytes] = await Promise.all([cfg.ohlcTable, cfg.tickerTable].map((t) => diskBytesForParent(t)));
    const universeBytes = ohlcBytes + tickerBytes;
    passiveTotalDiskBytes += universeBytes;

    universes.push({
      universe: cfg.name,
      configuredSymbols: cfg.stats.configuredSymbols,
      activeSymbolsInWindow: activeSymbols,
      ohlcRowsInWindow: ohlcCount,
      tickerRowsInWindow: tickerCount,
      cumulativeOhlcScanned: cfg.stats.cumulativeOhlcRows,
      cumulativeTickerScanned: cfg.stats.cumulativeTickerSnaps,
      ohlcFramesSkipped: cfg.stats.ohlcFramesSkipped,
      wsConnected: cfg.stats.connected,
      connectionLiveness: liveness,
      dataSilentConnections,
      ohlcStoreFraction,
      tickerStoreFraction,
      status,
      countUnknownReason,
      diskBytes: universeBytes,
      diskPretty: formatBytes(universeBytes),
    });
  }
  if (diskFaults.length > 0) {
    console.warn(`[PassiveArchive] ${diskFaults.length} of ${universeConfigs.length * DISK_PARENT_FANOUT} disk-size lookups unreadable — shown as 0 bytes; first: ${diskFaults[0]}`);
  }

  // PM2 process start reference (counters reset on restart)
  const pidStartedAt = new Date(Date.now() - process.uptime() * 1000).toISOString();

  return {
    window,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    universes,
    pidStartedAt,
    totalDiskBytes: passiveTotalDiskBytes,
    totalDiskPretty: formatBytes(passiveTotalDiskBytes),
  };
}

interface RawCalibrationRow {
  factorName: string;
  realConfidence: number;
  altConfidence: number;
  /** `replay_outcome.pnl_fraction`; null when the row carries none (no default — a missing value is a state). */
  pnlFraction: number | null;
  outcome: string;
}

function bucketWinRate(rows: RawCalibrationRow[]): TertileBucket {
  if (rows.length === 0) {
    return { n: 0, avgConfidence: 0, avgPnlFraction: null, winRatePct: 0 };
  }
  const wins = rows.filter(r => r.outcome === 'admitted_won').length;
  const priced = rows.filter((r): r is RawCalibrationRow & { pnlFraction: number } => r.pnlFraction !== null);
  return {
    n: rows.length,
    avgConfidence: rows.reduce((s, r) => s + r.realConfidence, 0) / rows.length,
    avgPnlFraction: priced.length > 0 ? priced.reduce((s, r) => s + r.pnlFraction, 0) / priced.length : null,
    winRatePct: (wins / rows.length) * 100,
  };
}

/**
 * Split rows into 3 equal-size tertiles by `confidenceField`. With small N the
 * boundaries can land such that buckets have unequal counts; we use percentile
 * cutoffs (33.3%, 66.7%) on the sorted values.
 */
function splitTertiles(
  rows: RawCalibrationRow[],
  confidenceField: 'realConfidence' | 'altConfidence',
): { low: RawCalibrationRow[]; mid: RawCalibrationRow[]; high: RawCalibrationRow[] } {
  if (rows.length === 0) return { low: [], mid: [], high: [] };
  const sorted = [...rows].sort((a, b) => a[confidenceField] - b[confidenceField]);
  const n = sorted.length;
  const lowEnd = Math.floor(n / 3);
  const midEnd = Math.floor((2 * n) / 3);
  return {
    low: sorted.slice(0, lowEnd),
    mid: sorted.slice(lowEnd, midEnd),
    high: sorted.slice(midEnd),
  };
}

export async function computeFactorCalibration(
  window: DashboardWindow,
  assetClass: string = 'crypto_spot', // B79.0i.b: REQUIRED-with-default; xstock_spot path passes 'xstock_spot'. When omitted, behavior is byte-identical to pre-B79.0i.b (Langston scope contract).
): Promise<FactorCalibrationResponse> {
  const { db } = await import('../db.js');
  const { sql } = await import('drizzle-orm');

  const now = Date.now();
  const windowMs = WINDOW_TO_MS[window];
  const windowStart = new Date(now - windowMs);
  const windowEnd = new Date(now);

  const rows = await db.execute(sql`
    SELECT
      factor_name AS "factorName",
      (real_decision->>'confidence')::float AS "realConfidence",
      (alternate_decision->>'confidence')::float AS "altConfidence",
      (replay_outcome->>'pnl_fraction')::float AS "pnlFraction",
      COALESCE(replay_outcome->>'outcome', '') AS "outcome"
    FROM regime_factor_alternates
    WHERE evaluated_at >= ${windowStart}
      AND replay_completed_at IS NOT NULL
      AND asset_class = ${assetClass}
      -- B-XSTOCK-CORRELATION-COLLECT P-7: record-only rows (the factor computed but never applied) are a different
      -- population; their confidence-with equals confidence-without by construction. Pre-batch rows lack the key and
      -- are all applied, hence IS DISTINCT FROM. The replay-STATUS query in computeAblationComparison is unchanged.
      AND alternate_decision->'metadata'->>'factor_applied' IS DISTINCT FROM 'false'
      -- B76 (2026-05-06): legacy frozen-factor filter REMOVED. Per Langston
      -- review revision: for b67_1 per-input rows and b67_2 phase rows
      -- (legacy b67_2_phase_dimension and current b67_2_phase_preference) we
      -- instead version-filter to chain-final rows so pre-B76 structurally-
      -- biased rows do not contaminate post-B76 lift measurements. Other 7
      -- factors do not need the filter — predictive-lift cancels first-order bias.
      AND (
        factor_name NOT IN (
          'b67_1_btc_dominance', 'b67_1_funding_rates', 'b67_1_mcap_momentum',
          'b67_1_macro_modifier', 'b67_2_phase_preference', 'b67_2_phase_dimension'
        )
        OR real_decision->'metadata'->>'calibrationFrameworkVersion' = 'b76_chain_final'
      )
      AND real_decision->>'confidence' IS NOT NULL
      AND alternate_decision->>'confidence' IS NOT NULL
    ORDER BY factor_name, evaluated_at
  `);

  const replayedRows = (Array.isArray(rows) ? rows : (rows as { rows?: unknown[] }).rows ?? []) as RawCalibrationRow[];
  // B-VTS-REPLAY-GAPS P-2.5 (#1265): only a row with a real trade result can say whether confidence predicted the
  // outcome. `unreplayable_*` rows used to sit in the tertiles as silent non-wins; they are counted and left out.
  const dataRows = replayedRows.filter(r => r.outcome.startsWith('admitted_'));
  const excludedNoResultRows = replayedRows.length - dataRows.length;

  // Group by factor.
  const byFactor = new Map<string, RawCalibrationRow[]>();
  for (const r of dataRows) {
    if (!byFactor.has(r.factorName)) byFactor.set(r.factorName, []);
    byFactor.get(r.factorName)!.push(r);
  }

  const factors: FactorCalibrationStats[] = [];
  for (const [factorName, factorRows] of byFactor.entries()) {
    const n = factorRows.length;
    const shifts = factorRows.map(r => r.realConfidence - r.altConfidence);
    const absShifts = shifts.map(s => Math.abs(s));
    const realTertiles = splitTertiles(factorRows, 'realConfidence');
    const altTertiles = splitTertiles(factorRows, 'altConfidence');
    const realLow = bucketWinRate(realTertiles.low);
    const realMid = bucketWinRate(realTertiles.mid);
    const realHigh = bucketWinRate(realTertiles.high);
    const altLow = bucketWinRate(altTertiles.low);
    const altMid = bucketWinRate(altTertiles.mid);
    const altHigh = bucketWinRate(altTertiles.high);

    const realSpreadPP = realHigh.winRatePct - realLow.winRatePct;
    const altSpreadPP = altHigh.winRatePct - altLow.winRatePct;
    const minBucketN = Math.min(realLow.n, realMid.n, realHigh.n);
    const isDecisionGrade = minBucketN >= MIN_N_PER_BUCKET;
    const readinessNote = isDecisionGrade
      ? `Decision-grade (min bucket n=${minBucketN} ≥ ${MIN_N_PER_BUCKET})`
      : `Accumulating (min bucket n=${minBucketN}; need ${MIN_N_PER_BUCKET})`;

    factors.push({
      factorName,
      nReplayed: n,
      avgRealConfidence: factorRows.reduce((s, r) => s + r.realConfidence, 0) / n,
      avgAltConfidence: factorRows.reduce((s, r) => s + r.altConfidence, 0) / n,
      avgConfidenceShift: shifts.reduce((s, x) => s + x, 0) / n,
      avgAbsConfidenceShift: absShifts.reduce((s, x) => s + x, 0) / n,
      maxAbsConfidenceShift: Math.max(...absShifts),
      shiftIsZeroFraction: absShifts.filter(s => s < 1e-9).length / n,
      realTertileLow: realLow,
      realTertileMid: realMid,
      realTertileHigh: realHigh,
      realSpreadPP,
      altTertileLow: altLow,
      altTertileMid: altMid,
      altTertileHigh: altHigh,
      altSpreadPP,
      predictiveLiftPP: realSpreadPP - altSpreadPP,
      isDecisionGrade,
      readinessNote,
    });
  }

  factors.sort((a, b) => a.factorName.localeCompare(b.factorName));

  return {
    window,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    factors,
    minNPerBucket: MIN_N_PER_BUCKET,
    totalReplayed: replayedRows.length,
    scoredRows: dataRows.length,
    excludedNoResultRows,
  };
}

// Window-to-ms helper for ablation aggregator. Mirrors the constants in the
// drift-dashboard aggregator above. cohort_latest is treated as 24h here
// because ablation rows don't carry a "since-restart" marker; cohort_latest
// granularity adds little value over rolling_24h for this panel and can be
// added later if needed.
const WINDOW_TO_MS: Record<DashboardWindow, number> = {
  rolling_24h: 24 * 60 * 60 * 1000,
  rolling_7d: 7 * 24 * 60 * 60 * 1000,
  rolling_30d: 30 * 24 * 60 * 60 * 1000,
  cohort_latest: 24 * 60 * 60 * 1000,
};
