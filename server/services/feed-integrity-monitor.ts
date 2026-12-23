// P19-B6.7 (#301): the vestigial 2nd-WS subsystem (market-data-coordinator/market-data-ws)
// was removed. The alarm now grades the PRIMARY adapter's real per-symbol tick-age, per
// asset class, with the xStock class market-hours-gated + a post-open warmup grace.
import { krakenWebSocketAdapter } from '../exchanges/kraken/kraken-websocket-adapter.js';
import {
  gradePerClassFeedLiveness,
  computeRollingWindowReadiness,
  proportionFresh,
  type ClassedSymbolFreshness,
  type PerClassThresholds,
  type FeedAliveGrade,
  type RollingWsReadiness,
} from './market-data/feed-health-aggregate.js';
import { isXstockMarketOpenUTC, isInXstockWeekendClose } from '../asset_classes/xstock_spot/market-hours.js';
import { getEquityTickerUpdateAges, isEquityTickingCountWarm } from './passive-archive/equity-spot-archiver.js';
import { getCryptoRecorderSymbolAges, getCryptoRecorderShardIds, isCryptoRecorderWarm } from './passive-archive/crypto-spot-archiver.js';
import { getCachedNumberRequired, getCachedModuleRowsForAssetClass } from './module-constants-service.js';
import fs from 'fs';

/**
 * Feed health status categories
 */
export type FeedHealthStatus = 'healthy' | 'warning' | 'critical';

/**
 * Configuration thresholds (env-configurable)
 */
interface FeedHealthThresholds {
  // The STATUS cutoffs (completed reconnects) are NOT here: since B-WS-RECONNECT-BACKOFF-RESET (#1209) they are the governed
  // `feed_health` rows `warning_reconnects` / `critical_reconnects`, read per report by `readReconnectPair()` — no
  // environment default. Counted over the ring window once it is ready and over the latest single interval while it
  // warms; the same pair on both bases (B-FEED-HEALTH-GRADE-ARM Step 9 r4).

  // Letter-grade thresholds. Ring ready => the ring's uptime % (8.33 % per reconnect at 12 samples); warming => the interval's
  // reconnect count. Freshness enters through the per-class LIVENESS grade, on each class's own DB thresholds (an xStock
  // quote 15 s old is healthy; a crypto one is not) — a fixed seconds rung would grade xStock off crypto's clock.
  // Latency is NOT graded: it is the smoothed inter-heartbeat interval, Kraken's push cadence (~1 s by construction).
  gradeA: { uptimePercent: number; reconnects: number };
  gradeB: { uptimePercent: number; reconnects: number };
  gradeC: { uptimePercent: number; reconnects: number };
  gradeD: { uptimePercent: number; reconnects: number };
  // Grade F = anything worse than D
  
  // Alert cooldown (seconds)
  alertCooldownSec: number;
}

/**
 * Feed health metrics
 */
export interface FeedHealthMetrics {
  feedType: 'websocket' | 'rest_fallback';
  /** Smoothed inter-heartbeat interval (Kraken's push cadence) — telemetry only, graded by nothing. */
  latencyMs: number;
  stalenessSec: number;
  /** The ring's connection uptime; null while it warms (fewer than MIN_READINESS_SAMPLES snapshots) — never a number then. */
  uptimePercent: number | null;
  /** What `reconnectCount` counts over: the ring window (ready) or the latest interval (warming). */
  reconnectBasis: 'ring' | 'interval';
  /** The ring's actual newest - oldest snapshot span in ms (null with < 2 snapshots) — a stalled scheduler widens it. */
  ringSpanMs: number | null;
  ringSamples: number;
  pairCount: number;
  errorRate: number;
  reconnectCount: number;
  tickAgeSec: number;
  /** The per-class liveness grade (worst non-suppressed class, each on its own thresholds) — the freshness term. */
  livenessGrade: FeedAliveGrade;
  /** The connection term (#1209). ⚠️ When `graded` is false its `status` is a FOLD-NEUTRAL SENTINEL, never a verdict. */
  reconnect: ReconnectReading;
  status: FeedHealthStatus;
  lastUpdateISO: string;
}

/**
 * Feed health report with grading
 */
export interface FeedHealthReport {
  timestamp: string;
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  metrics: FeedHealthMetrics;
  issues: string[];
  summary: string[];
}

/**
 * Rolling health metrics tracker
 */
interface HealthSnapshot {
  timestamp: number;
  latencyMs: number;
  wasHealthy: boolean;
  wasConnected: boolean;
  errorOccurred: boolean;
  reconnectsSinceLastCheck: number;
  /** #1209: false for a snapshot that only SET the counter baseline (the first after a start) — its 0 is not an observed 0. */
  measured: boolean;
  /** #1209: whether the reconnect term was graded when this snapshot was recorded. `wasHealthy` folds an ungraded term
   *  as healthy, so a true `wasHealthy` beside a false here is "liveness healthy, reconnects unknown". */
  reconnectGraded: boolean;
  tickAgeSec: number;
}

/**
 * B-WS-RECONNECT-BACKOFF-RESET (#1209, pre-audit A2-A4/A6): the connection term — completed reconnects against the governed
 * pair. NOT GRADED when the pair is unusable (`config_cold` the module is not warm, `config_missing` an exact row is
 * absent, `config_invalid` a value is not a safe integer or 1 <= warning < critical fails), when no measured interval
 * exists yet (`baseline_only`), or while trading is inactive (`dormant`). ⚠️ An ungraded reading carries `status:
 * 'healthy'` as a FOLD-NEUTRAL SENTINEL so it cannot move the combined status, and it is NEVER recovery evidence: the
 * job's healthy-cycle clear requires `graded` (pre-audit A4, A6).
 */
export type ReconnectNotGradedReason = 'config_cold' | 'config_missing' | 'config_invalid' | 'baseline_only' | 'dormant';
export interface ReconnectReading {
  graded: boolean;
  notGradedReason: ReconnectNotGradedReason | null;
  /** What made the pair unusable (config reasons only), for the issue line and the crew alert. */
  detail: string | null;
  /** The pair in force; null when it is unusable. */
  warningReconnects: number | null;
  criticalReconnects: number | null;
  status: FeedHealthStatus;
}
/** The config reasons — a settings problem a person must fix, as opposed to `baseline_only`, which clears itself. */
export const RECONNECT_CONFIG_REASONS: ReadonlySet<ReconnectNotGradedReason> = new Set(['config_cold', 'config_missing', 'config_invalid']);
/**
 * #1209 Step 4 (Langston 6(b)): the baseline-only issue line, exported so the job can leave it OUT of the feed alert's
 * message without copying the string. The message is the alert row's identity ((mode, alertType, message)), and this line
 * is transient by construction, so in the message it only minted an extra row per mode on every restart. It stays in
 * `report.issues` and the summary.
 */
export const RECONNECT_BASELINE_ONLY_ISSUE =
  'Info: reconnects NOT GRADED (baseline_only: the first snapshot after a start only sets the counter baseline; the healthy clear waits for one measured interval)';

const RECONNECT_PAIR_NAMES = { warning: 'warning_reconnects', critical: 'critical_reconnects' } as const;
type ReconnectPairResult =
  | { ok: true; warning: number; critical: number }
  | { ok: false; reason: 'config_cold' | 'config_missing' | 'config_invalid'; detail: string };

/**
 * #1209 plan item 1: the reconnect pair from ONE synchronous read of the crypto_spot class rowset, exact key only
 * (exchange, strategy and regime all the literal '*'). No wildcard-class row, no other context and no environment value
 * is ever used: a pair that is not both present, both safe integers and 1 <= warning < critical is unusable. A failed warm
 * refresh keeps serving the last successful rowset (module-constants-service stale-serve policy); a successful refresh
 * replaces it, including when it proves the pair unusable.
 */
export function readReconnectPair(): ReconnectPairResult {
  let rows: ReturnType<typeof getCachedModuleRowsForAssetClass>;
  try {
    rows = getCachedModuleRowsForAssetClass('feed_health', 'crypto_spot');
  } catch (err) {
    return { ok: false, reason: 'config_cold', detail: err instanceof Error ? err.message : String(err) };
  }
  const exact = (name: string) =>
    rows.filter((r) => r.constantName === name && r.exchange === '*' && r.strategy === '*' && r.regime === '*');
  const w = exact(RECONNECT_PAIR_NAMES.warning);
  const c = exact(RECONNECT_PAIR_NAMES.critical);
  const absent = [w.length === 0 ? RECONNECT_PAIR_NAMES.warning : null, c.length === 0 ? RECONNECT_PAIR_NAMES.critical : null].filter(Boolean);
  if (absent.length > 0) return { ok: false, reason: 'config_missing', detail: `no crypto_spot row for ${absent.join(' and ')}` };
  // At most one row each: the six-part unique key (shared/schema.ts) makes the exact key unique.
  const wv = w[0].value as unknown;
  const cv = c[0].value as unknown;
  const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v);
  if (!isCount(wv) || !isCount(cv) || !(1 <= wv && wv < cv)) {
    return { ok: false, reason: 'config_invalid', detail: `warning ${JSON.stringify(wv)}, critical ${JSON.stringify(cv)} (need safe integers, 1 <= warning < critical)` };
  }
  return { ok: true, warning: wv, critical: cv };
}

/**
 * Alert tracking for deduplication
 */
interface AlertState {
  lastAlertTime: number;
  lastStatus: FeedHealthStatus;
  lastGrade: string;
}

/**
 * B-FEED-HEALTH-GRADE-ARM (#1123): one class's liveness as the last cycle graded it — the per-cycle log line's source and
 * the read-only accessor row 3a1 (B-VENUE-QUIET-ALERTING) reads. `thresholdPresent=false` means NOT GRADED (no DB
 * threshold for the class), which the grader reports as `healthy`; the two must never print alike (Langston C3, #546).
 */
export interface ClassLivenessReading {
  assetClass: string;
  freshestAgeMs: number | null;
  grade: FeedAliveGrade;
  suppressed: boolean;
  suppressReason: string | null;
  thresholdPresent: boolean;
  symbolCount: number;
}
/**
 * B-CRYPTO-FEED-WATCHDOG (#1232, P6): the crypto RECORDER (passive archive) graded as its own source, per connection, by the
 * SHARE of its subscribed symbols that received a ticker update within the window. The trading feed's freshest-symbol grade
 * could not see it: on 2026-10-21 → 11-04 half the recorder was dark for 14 days while every class graded healthy.
 * `graded=false` (warming / no config / no recorder) is NOT a healthy reading and must never print like one (#546).
 */
export interface RecorderLivenessReading {
  graded: boolean;
  /** Why not graded: 'warming' (the first window after a process start — C2), 'config_missing', 'no_recorder'. */
  notGradedReason: string | null;
  windowMs: number | null;
  floor: number | null;
  /** Per connection. `graded=false` with reason 'grace' = more newly-added symbols still inside their grace than gradable
   *  ones (B-UNIVERSE-REFRESH-ACTS §2.3); such a shard is never critical that tick. `liveShare` is over the GRADABLE symbols
   *  only and `symbolCount` counts them; `gracedCount` is the excluded remainder. */
  shards: {
    shardId: number;
    liveShare: number;
    symbolCount: number;
    gracedCount: number;
    graded: boolean;
    notGradedReason: 'grace' | null;
    grade: FeedAliveGrade;
  }[];
  /** The fold input. ⚠️ On a NOT-GRADED reading this is `'healthy'` as a FOLD-NEUTRAL SENTINEL (it must not move the
   *  overall status), NOT a verdict — read `graded` first; the issues list prints NOT GRADED (Langston Step-4 item 3, #546). */
  grade: FeedAliveGrade;
}
export interface LivenessReading {
  atMs: number;
  /** true when NO class had thresholds (config not warm or not seeded) — the cycle graded nothing */
  configMissing: boolean;
  classes: ClassLivenessReading[];
  /** B-CRYPTO-FEED-WATCHDOG: the crypto recorder's per-connection live-share grade. */
  recorder?: RecorderLivenessReading;
}

/**
 * Feed Integrity Monitor Service
 * Tracks health metrics for Kraken WebSocket + REST fallback feeds with:
 * - Completed-reconnect tracking from the WebSocket layer, over a rolling ring of snapshots
 * - Configurable thresholds
 * - Alert deduplication with cooldown
 * - Accurate grading based on all metrics
 */
class FeedIntegrityMonitorService {
  // P19-B6.7 (#301): warmup-grace state for the xStock-class alarm — when the per-symbol
  // market-open gate last transitioned closed→open (suppress xStock critical for
  // warmup_grace_ms after, so the stale-at-close age doesn't false-fire at the bell).
  private xstockWasOpen = false;
  private xstockOpenedAtMs: number | null = null;
  // F-3 (row 3a): the adapter's `reconnectsCompleted` is the monotonic count of completed reconnects (+1 per open after a
  // drop, never reset); the monitor differences it per snapshot. (Its `reconnectAttempts` resets on every open and is raised
  // on one reconnect path only — it is not a cumulative count.) null until the first snapshot sets the baseline.
  private lastReconnectsCompleted: number | null = null;
  private configWarnLogged = false;
  private healthHistory: HealthSnapshot[] = [];
  private readonly MAX_HISTORY = 12; // 12 snapshots = 1 hour at 5-min intervals
  // P19-B6.9 (#398): minimum recent snapshots before the rolling-window WS uptime gates go-live
  // readiness. Below this the windowed % is dominated by too few samples (≤2 → 50% swings), so
  // getRollingWindowReadiness() reports warming-up/not-ready (fail-closed) instead of a misleading
  // number. 6 = 30 min (half the 1h ring) — a go-live decision should rest on ≥30 min of recent intervals.
  private readonly MIN_READINESS_SAMPLES = 6;
  private lastCheckTime: number = 0;
  private alertState: AlertState = {
    lastAlertTime: 0,
    lastStatus: 'healthy',
    lastGrade: 'A',
  };
  private lastLiveness: LivenessReading | null = null;
  
  // Configurable thresholds
  private thresholds: FeedHealthThresholds;

  constructor() {
    this.thresholds = this.loadThresholds();
  }

  /**
   * Load thresholds from environment or use defaults
   */
  private loadThresholds(): FeedHealthThresholds {
    return {
      // Letter grade (all conditions must be met): uptime rungs while the ring is ready, reconnect rungs while it warms.
      gradeA: {
        uptimePercent: parseFloat(process.env.FEED_GRADE_A_UPTIME || '99'),
        reconnects: parseInt(process.env.FEED_GRADE_A_RECONNECTS || '0'),
      },
      gradeB: {
        uptimePercent: parseFloat(process.env.FEED_GRADE_B_UPTIME || '95'),
        reconnects: parseInt(process.env.FEED_GRADE_B_RECONNECTS || '2'),
      },
      gradeC: {
        uptimePercent: parseFloat(process.env.FEED_GRADE_C_UPTIME || '90'),
        reconnects: parseInt(process.env.FEED_GRADE_C_RECONNECTS || '5'),
      },
      gradeD: {
        uptimePercent: parseFloat(process.env.FEED_GRADE_D_UPTIME || '80'),
        reconnects: parseInt(process.env.FEED_GRADE_D_RECONNECTS || '10'),
      },
      
      // Alert cooldown. ⚠️ B-FEED-HEALTH-GRADE-ARM (Langston Step-1 C2): the 300 s default EQUALS the `*/5` cron period, and
      // `lastAlertTime` is stamped at the END of a check while `shouldSendAlert` runs at the START of the next — so an
      // unchanged non-healthy state is suppressed only by the width of one check's own duration, not by a design margin.
      // Unchanged here (changing it changes behaviour beyond the batch); `FEED_ALERT_COOLDOWN_SEC` is unset on staging.
      alertCooldownSec: parseInt(process.env.FEED_ALERT_COOLDOWN_SEC || '300'), // 5 minutes
    };
  }

  /**
   * Get current feed health metrics with interval reconnect tracking
   */
  public getHealthMetrics(): FeedHealthMetrics {
    const now = Date.now();
    const wsStatus = krakenWebSocketAdapter.getStatus();

    // F-1/F-3 (row 3a): ONE connection term at any instant — the ring's completed reconnects once it is ready, the latest
    // interval's while it warms (so the 30 min after every start is never blind), graded against the same governed pair (#1209).
    const conn = this.connectionReading();

    // P19-B6.7 (#301): per-asset-class FEED-LEVEL liveness (freshest-symbol age; xStock
    // market-hours-gated + warmup grace). This owns the "is data flowing" dimension.
    const { grade: livenessGrade, worstAgeSec } = this.computeLiveness(now);

    // Smoothed inter-heartbeat interval — telemetry, graded by nothing.
    const latencyMs = this.calculateAverageLatency();

    // Calculate error rate from history
    const errorRate = this.calculateErrorRate();

    // #1209: the connection term, evaluated ONCE for this report from one pair and this reading. Ungraded => fold-neutral.
    const reconnect = this.evaluateReconnect(conn);

    // Final status = the worse of the per-class LIVENESS grade (owns staleness) and the connection term.
    const healthStatus = this.worseStatus(livenessGrade, reconnect.status);

    return {
      feedType: 'websocket', // only the primary WS feed exists (no REST fallback post-#301)
      latencyMs: Math.round(latencyMs),
      stalenessSec: worstAgeSec,
      uptimePercent: conn.uptimePercent === null ? null : parseFloat(conn.uptimePercent.toFixed(2)),
      reconnectBasis: conn.basis,
      ringSpanMs: conn.ringSpanMs,
      ringSamples: conn.samples,
      pairCount: wsStatus.subscribedCount,
      errorRate: parseFloat(errorRate.toFixed(4)),
      reconnectCount: conn.count,
      tickAgeSec: worstAgeSec,
      livenessGrade,
      reconnect,
      status: healthStatus,
      lastUpdateISO: new Date().toISOString(),
    };
  }

  /**
   * P19-B6.9 (#398): WS-readiness uptime over the ROLLING 1h window — for the Phase-21 go-live
   * parity gate. Replaces the old cumulative-since-boot formula in `assessWsReadiness` that
   * derived uptime from the adapter's LIFETIME `reconnectAttempts` over a fixed denominator, which
   * made a healthy long-lived process drift below the 99% floor and spuriously fail the gate.
   *
   * Denominator = snapshots PRESENT in the ring (`healthHistory.length`, capped at MAX_HISTORY=12),
   * NOT intervals-since-boot — so a bad hour ages out as snapshots roll off (the self-healing
   * property the cumulative metric lacked). `windowReconnects` = Σ per-interval reconnects in the ring.
   *
   * Below `MIN_READINESS_SAMPLES` the windowed % is dominated by too few samples (≤2 → 50% swings),
   * so we return `ready:false, uptimePercent:null` (fail-closed warm-up) rather than a misleading
   * number — a go-live readiness decision must rest on ≥30 min of recent feed-health intervals.
   */
  public getRollingWindowReadiness(): RollingWsReadiness {
    // Delegate to the pure helper (unit-tested in feed-health-aggregate); the monitor just maps
    // its ring → the per-interval reconnect counts. Denominator = samples present in the ring.
    return computeRollingWindowReadiness(
      this.healthHistory.map((snap) => snap.reconnectsSinceLastCheck),
      this.MIN_READINESS_SAMPLES,
    );
  }

  /** F-1/F-3 (row 3a): the connection term's count, its basis, the ring's uptime and its real span. */
  private connectionReading(): { count: number; basis: 'ring' | 'interval'; uptimePercent: number | null; ringSpanMs: number | null; samples: number } {
    const r = this.getRollingWindowReadiness();
    const h = this.healthHistory;
    const ringSpanMs = h.length >= 2 ? h[h.length - 1].timestamp - h[0].timestamp : null;
    if (r.ready) return { count: r.windowReconnects, basis: 'ring', uptimePercent: r.uptimePercent, ringSpanMs, samples: r.samplesPresent };
    const latest = h.length > 0 ? h[h.length - 1].reconnectsSinceLastCheck : 0;
    return { count: latest, basis: 'interval', uptimePercent: null, ringSpanMs, samples: r.samplesPresent };
  }

  /**
   * P19-B6.7 (#301): read the PRIMARY adapter and grade FEED-LEVEL liveness per asset class.
   * Defensive: a missing/unwarmed DB threshold logs once and skips the liveness grade
   * (returns healthy) — the alarm must never crash nor false-fire a critical off a config gap.
   */
  private computeLiveness(now: number): { grade: FeedAliveGrade; worstAgeSec: number } {
    // Crypto from the primary WebSocket adapter; xStock from the equities recorder (F-2, row 3a) — the adapter carries no
    // xStock symbols since the xStock feed moved to its own recorder. Recorder entries carry their class ASSERTED: re-resolving
    // a plain `AAPL/USD` would send the 33 collision tickers to crypto.
    const xstockWarm = isEquityTickingCountWarm(now);
    const health: ClassedSymbolFreshness[] = [
      // B-SYMBOL-CLASS-IDENTITY P10: the Kraken spot WS adapter carries crypto pairs only, so its rows are stamped
      // crypto_spot at the source; the grader no longer re-derives a class from the ticker.
      ...krakenWebSocketAdapter.getI8EWsHealth().map((h) => ({ symbol: h.symbol, ageMs: h.ageMs, assetClass: 'crypto_spot' })),
      ...(xstockWarm ? getEquityTickerUpdateAges(now).map((h) => ({ symbol: h.symbol, ageMs: h.ageMs, assetClass: 'xstock_spot' })) : []),
    ];

    // xStock open-state transition -> (re)start the warmup grace on the closed->open edge. One clock for every xStock symbol
    // (`isXstockMarketOpenUTC` ignores its symbol), so this reads the clock, never the symbol list — an empty list after a
    // restart must not read as a closed market.
    const anyXstockOpen = !isInXstockWeekendClose(new Date(now));
    if (anyXstockOpen && !this.xstockWasOpen) this.xstockOpenedAtMs = now;
    this.xstockWasOpen = anyXstockOpen;

    const warmupGraceMs = this.tryGetConfig('xstock_spot', 'warmup_grace_ms');
    const xstockWarmupRemainingMs =
      this.xstockOpenedAtMs !== null && warmupGraceMs !== null
        ? Math.max(0, warmupGraceMs - (now - this.xstockOpenedAtMs))
        : 0;

    const thresholds: Record<string, PerClassThresholds> = {};
    for (const cls of ['crypto_spot', 'xstock_spot']) {
      const warningMs = this.tryGetConfig(cls, 'warning_age_ms');
      const criticalMs = this.tryGetConfig(cls, 'critical_age_ms');
      if (warningMs !== null && criticalMs !== null) thresholds[cls] = { warningMs, criticalMs };
    }
    // B-CRYPTO-FEED-WATCHDOG (P6): graded independently of the trading classes' thresholds.
    const recorder = this.computeRecorderLiveness(now);

    if (Object.keys(thresholds).length === 0) {
      this.lastLiveness = { atMs: now, configMissing: true, classes: [], recorder };
      return { grade: recorder.grade, worstAgeSec: 0 }; // trading classes not graded; the recorder grade still stands
    }

    const result = gradePerClassFeedLiveness(health, {
      thresholds,
      xstockClassKey: 'xstock_spot',
      isXstockSymbolOpen: (sym) => isXstockMarketOpenUTC(sym, new Date(now)),
      xstockWarmupRemainingMs,
      xstockSourceWarm: xstockWarm,
    });

    let worstAgeMs = 0;
    for (const c of result.classes) {
      if (c.suppressed) continue;
      // P19-B6.7 (Langston Step-4 ②): a null-driven critical (no symbol EVER ticked) has no
      // finite age — surface the class critical threshold as a sentinel so stalenessSec does
      // not misleadingly read 0s on a genuinely dead feed.
      const ageMs = c.freshestAgeMs ?? (c.grade === 'critical' ? (thresholds[c.assetClass]?.criticalMs ?? 0) : 0);
      if (ageMs > worstAgeMs) worstAgeMs = ageMs;
    }
    this.lastLiveness = {
      atMs: now,
      configMissing: false,
      classes: result.classes.map((c) => ({
        assetClass: c.assetClass,
        freshestAgeMs: c.freshestAgeMs,
        grade: c.grade,
        suppressed: c.suppressed,
        suppressReason: c.suppressReason,
        thresholdPresent: thresholds[c.assetClass] !== undefined,
        symbolCount: c.symbolCount,
      })),
      recorder,
    };
    const rank: Record<FeedAliveGrade, number> = { healthy: 0, warning: 1, critical: 2 };
    const grade = rank[recorder.grade] > rank[result.overall] ? recorder.grade : result.overall;
    return { grade, worstAgeSec: Math.round(worstAgeMs / 1000) };
  }

  /**
   * B-CRYPTO-FEED-WATCHDOG (#1232, P6; Langston Step-2 C1/C2). Per recorder connection: the share of its SUBSCRIBED symbols
   * (C1 — the denominator is the universe, never the symbols that happened to tick) with a ticker update inside the window,
   * against the floor. ONE window (`feed_health.recorder_live_window_ms`) for both the share and the warmth gate (C2), so the
   * reading is blind for the first window after every process start — reported as NOT GRADED ('warming'), never as healthy.
   * Measured basis (pre-audit A5): 2 h share healthy 0.80-0.99 (Sunday 0.785+), half-dead ≤ 0.44; floor 0.60.
   *
   * B-UNIVERSE-REFRESH-ACTS (#1018, pre-audit §2.3): a symbol the daily universe refresh ADDED to a running connection is out
   * of that connection's denominator until its first ticker update or one window after Kraken confirmed it — whichever first
   * (the recorder decides per symbol: `gradable`). A connection whose graced symbols OUTNUMBER its gradable ones is not graded
   * that tick (n = 0 included): too few settled symbols to say anything, and never a critical. No new constant — the grace
   * is the same window.
   */
  private computeRecorderLiveness(now: number): RecorderLivenessReading {
    const ids = getCryptoRecorderShardIds();
    if (ids.length === 0) {
      // No recorder running (capture disabled, or not started): nothing to grade — and no config read either.
      return { graded: false, notGradedReason: 'no_recorder', windowMs: null, floor: null, shards: [], grade: 'healthy' };
    }
    const windowMs = this.tryGetConfig('crypto_spot', 'recorder_live_window_ms');
    const floor = this.tryGetConfig('crypto_spot', 'recorder_live_share_floor');
    const base = { windowMs, floor, shards: [] as RecorderLivenessReading['shards'] };
    if (windowMs === null || floor === null) return { ...base, graded: false, notGradedReason: 'config_missing', grade: 'healthy' };
    if (!isCryptoRecorderWarm(now, windowMs)) return { ...base, graded: false, notGradedReason: 'warming', grade: 'healthy' };
    let grade: FeedAliveGrade = 'healthy';
    for (const id of ids) {
      const items = getCryptoRecorderSymbolAges(now, id, windowMs);
      const gradable = items.filter((i) => i.gradable);
      const gracedCount = items.length - gradable.length;
      const liveShare = proportionFresh(gradable, windowMs);
      if (gradable.length === 0 || gracedCount > gradable.length) {
        base.shards.push({ shardId: id, liveShare, symbolCount: gradable.length, gracedCount, graded: false, notGradedReason: 'grace', grade: 'healthy' });
        continue;
      }
      const g: FeedAliveGrade = liveShare < floor ? 'critical' : 'healthy';
      if (g === 'critical') grade = 'critical';
      base.shards.push({ shardId: id, liveShare, symbolCount: gradable.length, gracedCount, graded: true, notGradedReason: null, grade: g });
    }
    return { ...base, graded: true, notGradedReason: null, grade };
  }

  /** B-FEED-HEALTH-GRADE-ARM: the last cycle's per-class liveness (read-only; null before the first graded cycle). */
  public getLastLiveness(): LivenessReading | null {
    return this.lastLiveness;
  }

  /** Read a per-asset-class feed_health knob (DB §11), null if unavailable (never throws). */
  private tryGetConfig(assetClass: string, name: string): number | null {
    try {
      return getCachedNumberRequired('feed_health', name, {
        exchange: '*', assetClass, strategy: '*', regime: '*',
      });
    } catch {
      if (!this.configWarnLogged) {
        this.configWarnLogged = true;
        console.warn(`[FeedIntegrity] feed_health config not warmed yet (${name}/${assetClass}); skipping liveness grade this cycle`);
      }
      return null;
    }
  }

  /** Return the more severe of two feed-health statuses. */
  private worseStatus(a: FeedHealthStatus, b: FeedHealthStatus): FeedHealthStatus {
    const rank: Record<FeedHealthStatus, number> = { healthy: 0, warning: 1, critical: 2 };
    return rank[a] >= rank[b] ? a : b;
  }

  /**
   * The connection term (row 3a Step 9 r4; #1209): COMPLETED RECONNECTS against the governed pair, on either basis — the
   * ring window once ready (~an hour; its real span is published) or the latest interval while warming. WARNING >= warning
   * · CRITICAL >= critical. Staleness is the liveness grade's; latency grades nothing.
   * NOT GRADED when the pair is unusable, or when no MEASURED interval exists: on the interval basis the latest snapshot
   * must have been counted against a prior baseline (`measured`) — the first snapshot after a start reads 0 by construction
   * (`recordSnapshot`), the same value as an observed 0, so the count alone cannot tell them apart (Langston Step 2). A
   * ready ring holds at least MIN_READINESS_SAMPLES snapshots, so it always holds measured intervals.
   */
  private evaluateReconnect(conn: { count: number; basis: 'ring' | 'interval' }): ReconnectReading {
    const pair = readReconnectPair();
    if (!pair.ok) {
      return { graded: false, notGradedReason: pair.reason, detail: pair.detail, warningReconnects: null, criticalReconnects: null, status: 'healthy' };
    }
    const latest = this.healthHistory[this.healthHistory.length - 1];
    const measured = conn.basis === 'ring' || (latest !== undefined && latest.measured);
    if (!measured) {
      return { graded: false, notGradedReason: 'baseline_only', detail: null, warningReconnects: pair.warning, criticalReconnects: pair.critical, status: 'healthy' };
    }
    const status: FeedHealthStatus = conn.count >= pair.critical ? 'critical' : conn.count >= pair.warning ? 'warning' : 'healthy';
    return { graded: true, notGradedReason: null, detail: null, warningReconnects: pair.warning, criticalReconnects: pair.critical, status };
  }

  /**
   * Calculate average latency from recent history
   */
  private calculateAverageLatency(): number {
    if (this.healthHistory.length === 0) {
      // P19-B6.7 (#301): smoothed inter-heartbeat latency proxy (see recordSnapshot note —
      // not a true RTT; Kraken v2 heartbeats are server-pushed).
      return krakenWebSocketAdapter.getHealthMetrics().avgHeartbeatLatency;
    }

    const sum = this.healthHistory.reduce((acc, snap) => acc + snap.latencyMs, 0);
    return sum / this.healthHistory.length;
  }

  /**
   * Calculate error rate from history
   * Returns ratio of failed updates to total attempts
   */
  private calculateErrorRate(): number {
    if (this.healthHistory.length === 0) {
      return 0;
    }
    
    const errorCount = this.healthHistory.filter(snap => snap.errorOccurred).length;
    return errorCount / this.healthHistory.length;
  }

  /**
   * Record a health snapshot with interval-based reconnect tracking
   */
  public recordSnapshot(): void {
    const now = Date.now();
    const wsStatus = krakenWebSocketAdapter.getStatus();

    // F-3 (row 3a): completed reconnects since the last snapshot, from the adapter's monotonic counter. The first snapshot
    // sets the baseline (it counts nothing it did not see).
    const completed = wsStatus.reconnectsCompleted;
    const measured = this.lastReconnectsCompleted !== null;
    const intervalReconnects = measured ? Math.max(0, completed - this.lastReconnectsCompleted!) : 0;
    this.lastReconnectsCompleted = completed;

    // Per-class FEED-LEVEL liveness owns staleness; latency is a SMOOTHED PROXY (Langston Step-4): true ping->pong RTT is not
    // available from Kraken v2's server-pushed heartbeats, so this is the adapter's averaged inter-heartbeat interval — kept
    // as telemetry for the report, graded by nothing.
    const { grade: livenessGrade, worstAgeSec } = this.computeLiveness(now);
    const latencyMs = krakenWebSocketAdapter.getHealthMetrics().avgHeartbeatLatency;

    // Record snapshot with interval reconnects
    const snapshot: HealthSnapshot = {
      timestamp: now,
      latencyMs,
      wasHealthy: false, // set below, once this snapshot is in the ring the connection term reads
      wasConnected: wsStatus.isConnected,
      errorOccurred: !wsStatus.isConnected,
      reconnectsSinceLastCheck: intervalReconnects,
      measured,
      reconnectGraded: false, // set below, with wasHealthy
      tickAgeSec: worstAgeSec,
    };

    this.healthHistory.push(snapshot);

    // Keep only last MAX_HISTORY snapshots
    if (this.healthHistory.length > this.MAX_HISTORY) {
      this.healthHistory.shift();
    }
    // #1209: the same rule as the report's status, for this newly recorded history item.
    const reconnect = this.evaluateReconnect(this.connectionReading());
    snapshot.wasHealthy = this.worseStatus(livenessGrade, reconnect.status) === 'healthy';
    snapshot.reconnectGraded = reconnect.graded;
    
    this.lastCheckTime = now;
  }

  /**
   * The letter grade (row 3a): connection + liveness. Connection: ring ready => its uptime % (one completed reconnect in a
   * 12-sample ring = 91.67 % => C; at 6 samples 83.33 % => D); warming => the interval's reconnect count. Liveness, per class on
   * its own thresholds: a class at warning caps the grade at C, a class at critical is F. Latency is not graded — it is
   * Kraken's heartbeat cadence (~1001 ms by construction), which made B and A unreachable.
   */
  private calculateGrade(metrics: FeedHealthMetrics): 'A' | 'B' | 'C' | 'D' | 'F' {
    const { uptimePercent, reconnectCount, livenessGrade } = metrics;
    if (livenessGrade === 'critical') return 'F'; // a class past its critical age: the feed is not delivering
    const passes = (g: { uptimePercent: number; reconnects: number }) =>
      uptimePercent !== null ? uptimePercent >= g.uptimePercent : reconnectCount <= g.reconnects;
    // A class past its WARNING age caps the grade at C.
    if (livenessGrade === 'healthy' && passes(this.thresholds.gradeA)) return 'A';
    if (livenessGrade === 'healthy' && passes(this.thresholds.gradeB)) return 'B';
    if (passes(this.thresholds.gradeC)) return 'C';
    if (passes(this.thresholds.gradeD)) return 'D';
    return 'F';
  }

  /**
   * Generate a comprehensive health report
   */
  public generateReport(): FeedHealthReport {
    const metrics = this.getHealthMetrics();
    const issues: string[] = [];
    const summary: string[] = [];
    
    // Calculate grade based on all metrics
    const grade = this.calculateGrade(metrics);
    
    // Identify issues. The reconnect line names its basis — ">= 3 reconnects" alone cannot say per-hour from per-interval.
    const basisText = metrics.reconnectBasis === 'ring'
      ? `in the last ${metrics.ringSpanMs === null ? '?' : Math.round(metrics.ringSpanMs / 60000)} min (${metrics.ringSamples} snapshots)`
      : `in the latest interval (ring warming, ${metrics.ringSamples}/${this.MIN_READINESS_SAMPLES} snapshots)`;
    // #1209: the line comes from the SAME reading as the status (metrics.reconnect), so text and severity cannot disagree.
    // NOT GRADED is never silence (#546): a settings problem is a Warning a person must fix (Langston Ask A — the same
    // standing as the class-freshness NOT GRADED line below); a baseline-only start is Info and clears itself.
    const rc = metrics.reconnect;
    if (!rc.graded) {
      if (rc.notGradedReason === 'baseline_only') {
        issues.push(RECONNECT_BASELINE_ONLY_ISSUE);
      } else if (rc.notGradedReason !== null && RECONNECT_CONFIG_REASONS.has(rc.notGradedReason)) {
        issues.push(`Warning: reconnects NOT GRADED (${rc.notGradedReason}: ${rc.detail}); feed alert episodes are held, not cleared, until the feed_health reconnect thresholds are fixed`);
      }
    } else if (rc.status === 'critical') {
      issues.push(`Critical: ${metrics.reconnectCount} reconnects ${basisText} (threshold: ${rc.criticalReconnects})`);
    } else if (rc.status === 'warning') {
      issues.push(`Warning: ${metrics.reconnectCount} reconnects ${basisText} (threshold: ${rc.warningReconnects})`);
    }

    // Freshness, per class on its own thresholds (the liveness grade) — never a fixed seconds bar across classes.
    for (const c of this.lastLiveness?.classes ?? []) {
      // A class present and not suppressed but with no DB threshold is NOT GRADED — the grader returns `healthy` for it, and it
      // must never read like a graded healthy here either (Langston Step-4 condition 1; #546, C3).
      if (!c.suppressed && !c.thresholdPresent) {
        issues.push(`Warning: ${c.assetClass} freshness NOT GRADED (no feed_health threshold for the class)`);
        continue;
      }
      if (c.suppressed || c.grade === 'healthy') continue;
      const age = c.freshestAgeMs === null ? 'no tick yet' : `${Math.round(c.freshestAgeMs / 1000)}s old`;
      issues.push(`${c.grade === 'critical' ? 'Critical' : 'Warning'}: ${c.assetClass} freshest tick ${age}`);
    }

    // B-CRYPTO-FEED-WATCHDOG (P6): the crypto recorder's per-connection live share — and a NOT GRADED line, never silence.
    const rec = this.lastLiveness?.recorder;
    if (rec && !rec.graded && rec.notGradedReason !== 'no_recorder') {
      issues.push(`Info: crypto recorder live share NOT GRADED (${rec.notGradedReason})`);
    }
    for (const sh of rec?.graded ? rec.shards : []) {
      if (!sh.graded) {
        issues.push(`Info: crypto recorder shard${sh.shardId} NOT GRADED (grace: ${sh.gracedCount} newly added vs ${sh.symbolCount} gradable)`);
        continue;
      }
      if (sh.grade === 'healthy') continue;
      issues.push(`Critical: crypto recorder shard${sh.shardId} live share ${(sh.liveShare * 100).toFixed(1)}% of ${sh.symbolCount} symbols (floor ${((rec!.floor ?? 0) * 100).toFixed(0)}%)`);
    }

    // Check for fallback
    if (metrics.feedType === 'rest_fallback') {
      issues.push('REST fallback engaged (WebSocket unavailable)');
    }
    
    // Generate summary
    summary.push(`Overall Grade: ${grade}`);
    summary.push(`Feed Type: ${metrics.feedType.toUpperCase()}`);
    summary.push(`Heartbeat interval: ${metrics.latencyMs}ms (Kraken's push cadence, not our latency)`);
    summary.push(metrics.uptimePercent === null
      ? `Connection uptime: warming up (${metrics.ringSamples}/${this.MIN_READINESS_SAMPLES} snapshots)`
      : `Connection uptime: ${metrics.uptimePercent.toFixed(2)}% (last ${metrics.ringSpanMs === null ? '?' : Math.round(metrics.ringSpanMs / 60000)} min)`);
    summary.push(`Reconnects: ${metrics.reconnectCount} (${metrics.reconnectBasis === 'ring' ? 'ring window' : 'latest interval'})${rc.graded ? '' : ` NOT GRADED (${rc.notGradedReason})`}`);
    summary.push(`Tick Age: ${metrics.tickAgeSec}s`);
    summary.push(`Active Pairs: ${metrics.pairCount}`);
    summary.push(`Error Rate: ${(metrics.errorRate * 100).toFixed(2)}%`);
    summary.push(`Status: ${metrics.status.toUpperCase()}`);
    
    if (issues.length > 0) {
      summary.push('');
      summary.push('Issues:');
      issues.forEach(issue => summary.push(`  - ${issue}`));
    } else {
      summary.push('');
      summary.push('✅ All systems healthy');
    }
    
    return {
      timestamp: metrics.lastUpdateISO,
      overallGrade: grade,
      metrics,
      issues,
      summary,
    };
  }

  /**
   * Get recent health history (for sparkline graphs)
   */
  public getHealthHistory(): HealthSnapshot[] {
    return [...this.healthHistory];
  }

  /**
   * Check if alert should be sent (with deduplication and cooldown)
   * Returns true if alert should be sent, false if suppressed
   */
  public shouldSendAlert(status: FeedHealthStatus, grade: string): boolean {
    const now = Date.now();
    const cooldownMs = this.thresholds.alertCooldownSec * 1000;
    
    // If status improved to healthy, always allow alert (to clear previous alerts)
    if (status === 'healthy' && this.alertState.lastStatus !== 'healthy') {
      return true;
    }
    
    // If status or grade changed, send alert
    if (status !== this.alertState.lastStatus || grade !== this.alertState.lastGrade) {
      return true;
    }
    
    // If within cooldown period, suppress duplicate alert
    if (now - this.alertState.lastAlertTime < cooldownMs) {
      return false;
    }
    
    // Outside cooldown, allow alert
    return true;
  }

  /**
   * Update alert state after sending alert
   */
  public updateAlertState(status: FeedHealthStatus, grade: string): void {
    this.alertState = {
      lastAlertTime: Date.now(),
      lastStatus: status,
      lastGrade: grade,
    };
  }

  /**
   * B-FEED-HEALTH-GRADE-ARM (#1123, Langston Step-1 C1): the status the alert state last recorded. The job reads it on a
   * healthy cycle to log what was recorded and to record `healthy` once per recovery. The dashboard clear itself runs on
   * EVERY healthy cycle, not on the transition (Step 9 r3 BLOCKER-2; corrected here by B-ALERT-INSERT-CONTRACT #1255).
   * (`shouldSendAlert` alone cannot say this: with the 300 s cooldown equal to the 5-minute cron it returns true on nearly
   * every healthy cycle.)
   */
  public getLastStatus(): FeedHealthStatus {
    return this.alertState.lastStatus;
  }

  /**
   * Reset the ring, the alert state and the last liveness reading. Production caller: the feed-health cleanup route
   * (`routes.ts`, POST cleanup) as well as tests. `lastReconnectsCompleted` is deliberately NOT cleared: re-baselining it
   * would silently discard reconnects that happened before the reset.
   */
  public reset(): void {
    this.healthHistory = [];
    this.lastCheckTime = 0;
    this.alertState = {
      lastAlertTime: 0,
      lastStatus: 'healthy',
      lastGrade: 'A',
    };
    this.lastLiveness = null;
  }

  /**
   * Save report to file
   */
  public saveReport(report: FeedHealthReport, filename: string): void {
    try {
      const reportJson = JSON.stringify(report, null, 2);
      fs.writeFileSync(filename, reportJson);
      console.log(`[FeedIntegrity] Report saved to ${filename}`);
    } catch (error: any) {
      console.error('[FeedIntegrity] Failed to save report:', error.message);
      throw error;
    }
  }
}

// Singleton instance
let monitorInstance: FeedIntegrityMonitorService | null = null;

export function getFeedIntegrityMonitor(): FeedIntegrityMonitorService {
  if (!monitorInstance) {
    monitorInstance = new FeedIntegrityMonitorService();
  }
  return monitorInstance;
}

export { FeedIntegrityMonitorService };
