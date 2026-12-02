/**
 * P19-B6.7 — Feed-health aggregation primitives (pure, no I/O).
 *
 * After the vestigial 2nd WebSocket (#301) was removed, the four feed-health
 * consumers read the PRIMARY adapter's per-symbol health (`getI8EWsHealth()`).
 * That is per-symbol; the consumers need ONE signal each — and the correct
 * aggregate differs by consumer (Langston/CC-A Step-2 consensus):
 *
 *  - ALARM (feed-integrity-monitor)  → FEED-LEVEL aliveness = FRESHEST-symbol age.
 *      "the feed is alive if ANY subscribed symbol ticked; critical only when
 *       NONE ticked within threshold." Worst-case-per-symbol would false-CRITICAL
 *       on a single legitimately-quiet illiquid pair — the inverse of the bug
 *       B6.7 removes. So the alarm grades the freshest symbol.
 *  - GO-LIVE GATE (parity-gate)      → PROPORTION-fresh, worst-case-conservative.
 *      A readiness gate must NOT pass off one lively symbol; require most of the
 *      subscribed set fresh, err toward not-ready.
 *  - STATUS / DISPLAY (health-monitor, system-health-monitor) → freshest-symbol.
 *  - CRYPTO RECORDER (feed-integrity-monitor, B-CRYPTO-FEED-WATCHDOG #1232) → PROPORTION-fresh
 *      (`proportionFresh`) PER RECORDER CONNECTION over its SUBSCRIBED universe (never the symbols
 *      that happened to tick), against a floor, warmth-gated on the same window. A fifth consumer
 *      with a different aggregate ON PURPOSE: freshest-symbol is the reason the alarm could not see
 *      half the recorder dark for 14 days (2026-10-21 → 11-04) — one live connection kept the
 *      freshest symbol fresh. The trading classes above keep their aggregates unchanged, and the ALARM
 *      takes the worse of the two. ⚠️ The STATUS / DISPLAY consumers (health-monitor.ts,
 *      system-health-monitor.ts) do NOT: they still read the freshest symbol only and do not show the
 *      recorder's live share, so the dashboard and the alarm can read DIFFERENT numbers for the same
 *      recorder. A STATUS line showing the recorder live share is a carried follow-up, not built
 *      (corrected at B-CRYPTO-FEED-WATCHDOG Step 9 — this line previously said they read the same).
 *
 * These are pure functions over a minimal shape so they unit-test without a live
 * adapter. Asset-class partitioning + the xStock market-hours gate + warmup grace
 * live at the ALARM call site (feed-integrity-monitor), not here.
 */

/** Minimal per-symbol freshness shape (subset of the primary adapter's getI8EWsHealth() rows). */
export interface SymbolFreshness {
  symbol: string;
  /** ms since this symbol's last tick; null = it has never ticked (no data yet). */
  ageMs: number | null;
  /** B-FEED-HEALTH-GRADE-ARM F-2 (row 3a): the class, ASSERTED by the source that produced the entry (the xStock recorder
   *  feeds `xstock_spot`, the Kraken spot WS adapter `crypto_spot`). It is used as-is and the symbol is never re-resolved —
   *  a plain `AAPL/USD` name cannot tell an xStock from a crypto ticker (33 collide). Optional here because the class-
   *  agnostic aggregates (freshestSymbolAgeMs, proportionFresh, gradeFeedAliveness) do not partition by class. */
  assetClass?: string;
}

/** B-SYMBOL-CLASS-IDENTITY P10: the per-class grader's input — the class is REQUIRED. The ticker-based `classify`
 *  fallback is removed, so no entry can be graded under a class derived from its name. */
export interface ClassedSymbolFreshness extends SymbolFreshness {
  assetClass: string;
}

/**
 * FRESHEST-symbol age = the minimum ageMs across symbols that have ticked.
 * Returns null when NO symbol has ticked (the whole set is silent / no data) —
 * the "is the feed alive at all" signal. Symbols with ageMs === null (never
 * ticked) do not count as fresh and are skipped.
 */
export function freshestSymbolAgeMs(items: SymbolFreshness[]): number | null {
  let best: number | null = null;
  for (const it of items) {
    if (it.ageMs === null || it.ageMs === undefined) continue;
    if (best === null || it.ageMs < best) best = it.ageMs;
  }
  return best;
}

/**
 * Proportion (0..1) of the set that is fresh (ageMs <= thresholdMs). Symbols that
 * have never ticked (null) count as NOT fresh. An empty set returns 0 — vacuously
 * "not ready" — which is the conservative choice for a go-live gate (never PASS on
 * an empty / unknown feed).
 */
export function proportionFresh(items: SymbolFreshness[], thresholdMs: number): number {
  if (items.length === 0) return 0;
  let fresh = 0;
  for (const it of items) {
    if (it.ageMs !== null && it.ageMs !== undefined && it.ageMs <= thresholdMs) fresh++;
  }
  return fresh / items.length;
}

/**
 * GO-LIVE GATE readiness (parity-gate). P19-B6.7 (#301): the removed 2nd WS stayed
 * TCP-connected while delivering zero ticks, so "connected" alone false-PASSED the
 * go-live gate. Readiness requires BOTH: (a) connected with acceptable uptime, AND
 * (b) a CONSERVATIVE proportion of subscribed symbols actually delivering fresh ticks
 * (worst-case aggregate — not freshest-one). Pure so it unit-tests both directions.
 *
 * P19-B6.9 (#398): the uptime axis is now the ROLLING-WINDOW value supplied by
 * `feedIntegrityMonitor.getRollingWindowReadiness()` (last-1h ring, denominator = snapshots
 * present), NOT the old cumulative-lifetime-`reconnectAttempts` / fixed-120 formula that drifted
 * a healthy long-lived process below the floor. `windowedUptimePercent === null` ⇒ the ring has
 * too few recent samples (warm-up) ⇒ fail-closed (don't clear go-live on an unknown feed).
 */
export interface WsReadinessOpts {
  minWsUptimePercent: number;
  freshTickMaxMs: number;
  minSymbolsFreshPercent: number;
}
export interface WsReadiness {
  passed: boolean;
  uptimePercent: number | null; // null = warming up (too few recent samples to judge)
  freshPercent: number;
  warmingUp: boolean;
}
export function assessWsReadiness(
  input: { isConnected: boolean; windowedUptimePercent: number | null },
  health: SymbolFreshness[],
  opts: WsReadinessOpts,
): WsReadiness {
  const { isConnected, windowedUptimePercent } = input;
  const warmingUp = isConnected && windowedUptimePercent === null;
  const uptimePercent = isConnected ? windowedUptimePercent : 0;
  const uptimeReady =
    isConnected && windowedUptimePercent !== null && windowedUptimePercent >= opts.minWsUptimePercent;
  const freshPercent = proportionFresh(health, opts.freshTickMaxMs) * 100;
  const passed = uptimeReady && freshPercent >= opts.minSymbolsFreshPercent;
  return { passed, uptimePercent, freshPercent, warmingUp };
}

export interface RollingWsReadiness {
  ready: boolean;
  uptimePercent: number | null; // null = warming up (samplesPresent < minSamples)
  samplesPresent: number;
  windowReconnects: number;
}
/**
 * P19-B6.9 (#398): the ROLLING-WINDOW WS uptime, pure. `reconnectsPerInterval` = the per-interval
 * reconnect counts in the feed-integrity ring (newest-last; the caller passes the ring's
 * `reconnectsSinceLastCheck` values). Uptime = `(1 − Σreconnects / samplesPresent) × 100`, where the
 * DENOMINATOR is the number of samples PRESENT in the window — NOT intervals-since-boot — so a bad
 * window ages out as snapshots roll off (the self-healing the old cumulative parity-gate formula
 * lacked). Below `minSamples` the value is dominated by too few samples (≤2 → 50% swings), so it
 * returns `ready:false / uptimePercent:null` (fail-closed warm-up) rather than a misleading number.
 */
export function computeRollingWindowReadiness(
  reconnectsPerInterval: number[],
  minSamples: number,
): RollingWsReadiness {
  const samplesPresent = reconnectsPerInterval.length;
  const windowReconnects = reconnectsPerInterval.reduce((sum, n) => sum + Math.max(0, n), 0);
  if (samplesPresent < minSamples) {
    return { ready: false, uptimePercent: null, samplesPresent, windowReconnects };
  }
  const uptimePercent = Math.max(0, Math.min(100, (1 - windowReconnects / samplesPresent) * 100));
  return { ready: true, uptimePercent, samplesPresent, windowReconnects };
}

export type FeedAliveGrade = 'healthy' | 'warning' | 'critical';

/**
 * Grade FEED-LEVEL aliveness from the freshest-symbol age (the ALARM aggregate).
 * `freshestAgeMs === null` (no symbol has ticked at all) → the feed is silent →
 * critical-eligible. The CALLER is responsible for suppressing this where silence
 * is legitimate (xStock market closed, post-open warmup grace, dormant mode).
 *
 * Two thresholds on the SAME aggregate (warning < critical) — not a second
 * aggregate. Asset-class-specific threshold values come from DB config (§11).
 */
export function gradeFeedAliveness(
  freshestAgeMs: number | null,
  warningMs: number,
  criticalMs: number,
): FeedAliveGrade {
  if (freshestAgeMs === null) return 'critical';
  if (freshestAgeMs >= criticalMs) return 'critical';
  if (freshestAgeMs >= warningMs) return 'warning';
  return 'healthy';
}

/**
 * PER-ASSET-CLASS feed-liveness grade (the ALARM, P19-B6.7 OBJ-3). The primary
 * adapter serves BOTH crypto (24/7) and xStock (24/5) symbols whose legitimate quiet
 * periods differ, so the alarm grades each class separately and the overall alarm is
 * the worst NON-SUPPRESSED class. Suppression (no false alarm) applies when a class is
 * legitimately quiet:
 *   - xStock: market closed (per-symbol `isXstockSymbolOpen`; class suppressed only when
 *     ALL subscribed xStock symbols are closed — half-days/holidays fall out per-symbol),
 *     OR within the post-open WARMUP GRACE (the freshest age is stale-by-construction at
 *     the bell, before the first quotes land).
 *   - any class with no (considered) symbols → suppressed.
 * Crypto has no market-closed concept → always graded (its threshold absorbs weekend
 * thin-book). Pure + dependency-injected so it unit-tests without a live adapter/clock/DB.
 */
export type ClassSuppressReason = 'market_closed' | 'warmup_grace' | 'no_symbols' | 'recorder_warming' | null;
export interface PerClassThresholds { warningMs: number; criticalMs: number; }
export interface ClassLivenessResult {
  assetClass: string;
  freshestAgeMs: number | null;
  symbolCount: number;
  suppressed: boolean;
  suppressReason: ClassSuppressReason;
  grade: FeedAliveGrade;
}
export interface PerClassLivenessOpts {
  /** per-asset-class warning/critical freshest-age thresholds (from DB §11). */
  thresholds: Record<string, PerClassThresholds>;
  /** the asset-class key treated as xStock (market-hours gated). */
  xstockClassKey: string;
  /** per-symbol xStock market-open predicate (isXstockMarketOpenUTC). */
  isXstockSymbolOpen: (symbol: string) => boolean;
  /** ms of post-open warmup grace still in effect (>0 ⇒ suppress xStock critical/warning). */
  xstockWarmupRemainingMs: number;
  /** B-FEED-HEALTH-GRADE-ARM F-2 (row 3a): is the xStock SOURCE a reading yet? The recorder's per-symbol map is in memory and
   *  empty after every restart, so an empty map is not a dead feed. When this is passed the xStock class is always reported
   *  (even with no entries); `false` ⇒ suppressed `recorder_warming` — never `market_closed`, which would make a dead feed
   *  read as a closed market. Omitted ⇒ the class appears only when entries exist (the pre-F-2 behaviour). */
  xstockSourceWarm?: boolean;
}
export function gradePerClassFeedLiveness(
  health: ClassedSymbolFreshness[],
  opts: PerClassLivenessOpts,
): { classes: ClassLivenessResult[]; overall: FeedAliveGrade } {
  const byClass = new Map<string, ClassedSymbolFreshness[]>();
  for (const h of health) {
    const cls = h.assetClass;
    const arr = byClass.get(cls);
    if (arr) arr.push(h); else byClass.set(cls, [h]);
  }
  if (opts.xstockSourceWarm !== undefined && !byClass.has(opts.xstockClassKey)) byClass.set(opts.xstockClassKey, []);

  const rank: Record<FeedAliveGrade, number> = { healthy: 0, warning: 1, critical: 2 };
  const classes: ClassLivenessResult[] = [];
  let overall: FeedAliveGrade = 'healthy';

  for (const [cls, syms] of byClass) {
    let considered = syms;
    let suppressed = false;
    let suppressReason: ClassSuppressReason = null;

    if (cls === opts.xstockClassKey && opts.xstockSourceWarm === false) {
      suppressed = true;
      suppressReason = 'recorder_warming'; // the source holds no reading yet (restart) — not a closed market, not a dead feed
    } else if (cls === opts.xstockClassKey && syms.length === 0) {
      suppressed = true;
      suppressReason = 'no_symbols';
    } else if (cls === opts.xstockClassKey) {
      considered = syms.filter((sym) => opts.isXstockSymbolOpen(sym.symbol));
      if (considered.length === 0) {
        suppressed = true;
        suppressReason = 'market_closed'; // all subscribed xStock symbols closed
      } else if (opts.xstockWarmupRemainingMs > 0) {
        suppressed = true;
        suppressReason = 'warmup_grace'; // just reopened; quotes not landed yet
      }
    }
    if (!suppressed && considered.length === 0) {
      suppressed = true;
      suppressReason = 'no_symbols';
    }

    const freshestAgeMs = freshestSymbolAgeMs(considered);
    const th = opts.thresholds[cls];
    const grade: FeedAliveGrade = suppressed || !th
      ? 'healthy'
      : gradeFeedAliveness(freshestAgeMs, th.warningMs, th.criticalMs);

    classes.push({ assetClass: cls, freshestAgeMs, symbolCount: considered.length, suppressed, suppressReason, grade });
    if (!suppressed && rank[grade] > rank[overall]) overall = grade;
  }

  return { classes, overall };
}
