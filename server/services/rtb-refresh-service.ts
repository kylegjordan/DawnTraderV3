/**
 * 🔒 LOCKED MODULE — HANDLE WITH CARE
 * Directive: 8.8.4-A4.R10R-4 (Core System Hardening)
 * Owner: Dawn Trader Core
 * Summary: This module is production-locked. Changes go through the eleven-step workflow, and the Step-4
 *          change list names this header (`#1076`, Langston ruling (b) 2026-09-26).
 * 
 * Previous: Directive A4.R10R-3 — Central Clock Synchronized RTB Refresh Service
 * 
 * Architecture:
 * - Micro-cycle: 15 seconds (one bucket refresh)
 * - Macro-cycle: 120 seconds (full coverage of all 8 buckets)
 * - All pricing sourced exclusively from unified price-cache.ts
 * - No direct Kraken API calls permitted
 * 
 * Features:
 * - T4: Adaptive Concurrency Tuner (ACT) - dynamic pool sizing
 * - T5: Dynamic Pool Broadcast & Load Balancing - lag protection
 * - R3: RTB Bucket Optimization - 85% cycle duration reduction
 */

import { priceCache } from './price-cache';
import { recordSideAgeAttempt } from '../core/calculations/level-basis.js';
/** Trailing window for the feed-liveness symbol count. Recorded beside every count. */
const FEED_LIVENESS_WINDOW_MS = 60_000;
import { readyToBuyService } from '../core/rtb/ready_to_buy_service';
import { readRetirementAsk } from './rtb-retirement-ask.js'; // B-RTB-REFRESH-LIVE-PRICE (row 59e)
import type { RetirementAsk } from '../core/rtb/rtb-price-retirement.js';
import { centralClock, type ClockTick } from './central-clock.js';
import type { TradingMode } from './guardrail-policy';
// P19-B8.4b: active-path funnel — cyclesRun ticks on the REFRESH path (Langston anchor-a), so the
// Paper/Live Filter Diagnostics tab flips dormant→active only when a refresh micro-cycle actually runs.
import { recordActiveRtbRefresh, type FunnelAssetClass } from '../core/observability/active-funnel-tracker.js';
import { observeEntryGateRefresh } from '../core/observability/entry-gate-evidence.js';
import {
  ACT_CONFIG,
  getAdaptivePoolSize,
  setAdaptivePoolSize
} from './adaptive-pool-config';
import { poolBus } from './pool-broadcast';
import { dataAggregator } from './data-aggregator.js';
import { computeStrategyWeights } from '../utils/strategyWeights.js';
import { computeExposureBias, getBiasSummaryForLog } from '../utils/strategyBias.js';
// B79.0n.RTB (2026-05-27): per-class nested buckets per Langston C-1 Option A.
// LOCKED-module override authorized by B79.0n umbrella v4 row #11.
// Authorized: per-class bucket allocation + per-class pool sizing + per-class
// ACT calibration + schema-extension reads. NOT authorized (would need
// separate directive): algorithmic redesign of bucket assignment, cadence
// threshold changes, ACT scaler logic rewrites.
// Per Langston C-2: shared global ACT pool UNCHANGED — per-class isolation
// comes from the bucket structure, not from splitting the ACT scaler.
import { asValidAssetClass, type AssetClass } from '../../shared/asset-classes.js';
import { assetSymbolKey, AssetSymbolKeyRefusal } from '../markets/asset-symbol-key.js';

// B79.0n.RTB: active asset classes that get their own bucket set. Reserved-
// future classes (equity_spot/equity_futures/commodity_futures/fx_spot)
// don't bucket here; the factory at asset-class-instances.ts throws
// [CLASS_NOT_WIRED] for them.
const RTB_ACTIVE_CLASSES: readonly AssetClass[] = ['crypto_spot', 'crypto_perp', 'xstock_spot', 'xstock_perp'];

// Re-export for server/index.ts compatibility
export { getAdaptivePoolSize } from './adaptive-pool-config';

// Cycle metrics for adaptive tuning
interface CycleMetrics {
  duration: number;
  cpuLoad: number;
  timestamp: number;
}

const recentCycles: CycleMetrics[] = [];
const MAX_CYCLE_HISTORY = 5;

// T5: Smoothed CPU averaging (5-sample rolling)
const cpuSamples: number[] = [];
const MAX_CPU_SAMPLES = 5;

// T5: Event loop lag tracking
let lastExpectedTick = 0;

/**
 * T5: Record CPU sample and return smoothed average
 */
function recordCpuSample(cpu: number): number {
  cpuSamples.push(cpu);
  if (cpuSamples.length > MAX_CPU_SAMPLES) {
    cpuSamples.shift();
  }
  return cpuSamples.reduce((a, b) => a + b, 0) / cpuSamples.length;
}

/**
 * Calculate CPU load based on process.cpuUsage() and cycle duration
 */
function calculateCpuLoad(startCpuUsage: NodeJS.CpuUsage, cycleDurationMs: number): number {
  const endCpuUsage = process.cpuUsage(startCpuUsage);
  const totalCpuMicros = endCpuUsage.user + endCpuUsage.system;
  const cycleDurationMicros = cycleDurationMs * 1000;
  const cpuPercent = (totalCpuMicros / cycleDurationMicros) * 100;
  return Math.min(100, Math.max(0, cpuPercent));
}

/**
 * T5: Broadcast pool size change to dependent services
 */
function broadcastPoolUpdate(newPoolSize: number): void {
  poolBus.emit('POOL_UPDATE', newPoolSize);
  console.log(`[8.8.4-A4.R10R-3.T5][ACT][BROADCAST] pool=${newPoolSize}`);
}

/**
 * Adaptive Concurrency Tuner: Adjust pool size based on performance metrics
 * 
 * T5 Thresholds:
 * - Scale UP: avgCpu < 55% AND avgDuration < 5000ms
 * - Scale DOWN: avgCpu > 60% OR avgDuration > 8000ms
 */
function adaptPoolSize(avgDuration: number, avgCpu: number, eventLoopLag: number): void {
  const prevPoolSize = getAdaptivePoolSize();
  let newPoolSize = prevPoolSize;
  let reason = '';
  
  // T5: Event-loop lag protection - force reduction if lag > 2ms
  if (eventLoopLag > 2) {
    newPoolSize = Math.max(ACT_CONFIG.MIN_POOL, prevPoolSize - 1);
    if (newPoolSize !== prevPoolSize) {
      setAdaptivePoolSize(newPoolSize);
      broadcastPoolUpdate(newPoolSize);
      console.log(`[8.8.4-A4.R10R-3.T5][ACT][POOL_ADJUST] DECREASED poolSize=${newPoolSize} (was ${prevPoolSize}) reason=lag_protection lag=${eventLoopLag.toFixed(2)}ms`);
    }
    return;
  }
  
  // T5: Scale UP - Fast cycles with low CPU
  if (avgDuration < 5000 && avgCpu < 55 && prevPoolSize < ACT_CONFIG.MAX_POOL) {
    newPoolSize = prevPoolSize + ACT_CONFIG.SCALE_STEP;
    reason = 'fast_cycle_low_cpu';
  }
  // T5: Scale DOWN - Slow cycles or high CPU
  else if (avgDuration > 8000 || avgCpu > 60) {
    newPoolSize = Math.max(ACT_CONFIG.MIN_POOL, prevPoolSize - ACT_CONFIG.SCALE_STEP);
    reason = avgCpu > 60 ? 'high_cpu' : 'slow_cycle';
  }
  
  if (newPoolSize !== prevPoolSize) {
    setAdaptivePoolSize(newPoolSize);
    broadcastPoolUpdate(newPoolSize);
    const action = newPoolSize > prevPoolSize ? 'INCREASED' : 'DECREASED';
    console.log(`[8.8.4-A4.R10R-3.T5][ACT][POOL_ADJUST] ${action} poolSize=${newPoolSize} (was ${prevPoolSize}) duration=${avgDuration.toFixed(0)}ms avgCpu=${avgCpu.toFixed(1)}% reason=${reason}`);
  }
}

/**
 * Record cycle metrics and trigger adaptive tuning
 * 
 * T4/T5 Requirement: Only adapt pool size after collecting exactly 5 cycles
 * to ensure smooth adaptation using a full rolling average.
 */
function recordCycleMetrics(duration: number, cpuLoad: number, eventLoopLag: number): void {
  // T5: Use smoothed CPU average
  const avgCpu = recordCpuSample(cpuLoad);
  
  recentCycles.push({ duration, cpuLoad, timestamp: Date.now() });
  
  // Keep only recent history
  while (recentCycles.length > MAX_CYCLE_HISTORY) {
    recentCycles.shift();
  }
  
  // Log T5 load metrics every cycle
  console.log(`[8.8.4-A4.R10R-3.T5][RTBRefresh][LOAD] duration=${duration}ms avgCpu=${avgCpu.toFixed(1)}% lag=${eventLoopLag.toFixed(2)}ms pool=${getAdaptivePoolSize()}`);
  
  // T4/T5: Only adapt after collecting 5 full cycles (rolling average requirement)
  if (recentCycles.length === MAX_CYCLE_HISTORY) {
    const avgDuration = recentCycles.reduce((sum, c) => sum + c.duration, 0) / recentCycles.length;
    
    adaptPoolSize(avgDuration, avgCpu, eventLoopLag);
  }
}

class RTBRefreshService {
  private isRunning = false;
  private isRefreshing = false;
  
  private readonly MICRO_CYCLE_INTERVAL = 15;
  private readonly MACRO_CYCLE_INTERVAL = 120;
  private readonly TOTAL_BUCKETS = this.MACRO_CYCLE_INTERVAL / this.MICRO_CYCLE_INTERVAL;
  
  // B79.0n.RTB (2026-05-27): nested per-class buckets per Langston C-1
  // Option A. Each active asset class gets its own 8-bucket set; each class
  // runs an independent 120s macro-cycle. Prevents the cross-class
  // starvation scenario (crypto FX5 peak + xstock session-open warmup)
  // where Option B global+tagging would let ACT scale down under shared CPU
  // pressure and starve the lower-load class.
  private signalBuckets: Map<AssetClass, Map<number, Set<string>>> = new Map();
  private lastBucketAssignment: Map<string, { assetClass: AssetClass; bucketIndex: number }> = new Map();

  constructor() {
    // B79.0n.RTB: init 8 buckets PER ACTIVE ASSET CLASS (4 × 8 = 32 buckets
    // total). Each class has independent bucket cycle.
    for (const cls of RTB_ACTIVE_CLASSES) {
      const perClassBuckets = new Map<number, Set<string>>();
      for (let i = 0; i < this.TOTAL_BUCKETS; i++) {
        perClassBuckets.set(i, new Set());
      }
      this.signalBuckets.set(cls, perClassBuckets);
    }
  }

  /**
   * A4.R10R-3.FIX: Made start() idempotent to handle server restarts.
   * Module caching can preserve isRunning=true across restarts, which previously
   * prevented re-subscription to Central Clock ticks. Now we always re-subscribe
   * to ensure reliable tick processing after hot reloads.
   */
  start(): void {
    const wasRunning = this.isRunning;
    this.isRunning = true;

    console.log(`[A4.R10R-3][RTBRefresh] Starting service... (wasRunning=${wasRunning})`);

    centralClock.subscribe('RTBRefreshService', (tick: ClockTick) => {
      this.onTick(tick);
    });

    console.log('[A4.R10R-3][RTBRefresh][SYNCED] Service synchronized with Central Clock (micro=15s, macro=120s, buckets=8)');
    console.log(`[A4.R10R-3][RTBRefresh][INIT] Central Clock running: ${centralClock.getIsRunning()}, tickNumber: ${centralClock.getTickNumber()}`);
  }

  private onTick({ tickNumber, timestamp }: ClockTick): void {
    if (tickNumber % this.MICRO_CYCLE_INTERVAL !== 0) return;

    observeEntryGateRefresh(tickNumber, timestamp, this.isRefreshing);
    if (this.isRefreshing) {
      console.log('[A4.R10R-3][RTBRefresh] Skipping - refresh in progress');
      return;
    }

    const bucketIndex = Math.floor((tickNumber / this.MICRO_CYCLE_INTERVAL) % this.TOTAL_BUCKETS);
    
    this.refreshBucket(bucketIndex, tickNumber).catch(err => {
      console.error(`[A4.R10R-3][RTBRefresh] Bucket ${bucketIndex} error:`, err?.message || err);
    });
  }

  private async refreshBucket(bucketIndex: number, tickNumber?: number): Promise<void> {
    this.isRefreshing = true;
    const start = Date.now();
    const startCpuUsage = process.cpuUsage();
    
    // T5: Calculate event loop lag from expected tick timing
    const expectedTickMs = tickNumber !== undefined ? tickNumber * 1000 : start;
    const eventLoopLag = lastExpectedTick > 0 ? Math.max(0, start - lastExpectedTick - (this.MICRO_CYCLE_INTERVAL * 1000)) : 0;
    lastExpectedTick = start;

    try {
      await this.assignSignalsToBuckets();

      // B79.0n.RTB (2026-05-27): iterate per-class buckets at the same
      // bucketIndex. Each class's bucket-N refreshes independently as
      // part of its own 120s macro-cycle. Shared global ACT pool (C-2)
      // responds to the aggregate cycle metrics across all 4 classes.
      let totalBucketSize = 0;
      const perClassSizes: Record<string, number> = {};
      for (const cls of RTB_ACTIVE_CLASSES) {
        const perClassBuckets = this.signalBuckets.get(cls);
        const bucket = perClassBuckets?.get(bucketIndex) || new Set<string>();
        perClassSizes[cls] = bucket.size;
        totalBucketSize += bucket.size;
      }

      console.log(`[A4.R10R-3][RTBRefresh][CYCLE_START] bucket=${bucketIndex} size=${totalBucketSize} (${Object.entries(perClassSizes).map(([c,n]) => `${c}=${n}`).join(' ')}) poolSize=${getAdaptivePoolSize()}`);

      for (const mode of ['paper', 'live'] as TradingMode[]) {
        await this.refreshModeSignals(mode, bucketIndex);
      }
      // Preserve legacy local var name `bucketSize` for downstream log lines.
      const bucketSize = totalBucketSize;

      const duration = Date.now() - start;
      const cpuLoad = calculateCpuLoad(startCpuUsage, duration);
      
      // T4/T5 Metrics logging
      console.log(`[8.8.4-A4.R10R-3.T4][RTBRefresh][METRICS] duration=${duration}ms cpu=${cpuLoad.toFixed(1)}% poolSize=${getAdaptivePoolSize()}`);
      console.log(`[A4.R10R-3][RTBRefresh][CYCLE_COMPLETE] bucket=${bucketIndex} size=${bucketSize} duration=${duration}ms`);
      
      // L9: Log strategy weights for traceability
      computeStrategyWeights().then(weightsBundle => {
        if (weightsBundle.totalStrategies > 0) {
          const weightEntries = Object.entries(weightsBundle.weights)
            .map(([s, w]) => `${s}=${(w * 100).toFixed(1)}%`)
            .join(' ');
          console.log(`[L9][RTB_REFRESH][WEIGHTS] ${weightEntries}`);
        }
      }).catch(() => {});
      
      // L10: Log exposure bias distribution
      computeExposureBias().then(biasBundle => {
        const numStrategies = Object.keys(biasBundle.strategies).length;
        if (numStrategies > 0) {
          const biasEntries = Object.entries(biasBundle.strategies)
            .map(([s, b]) => `${s}=${b.multiplier.toFixed(2)}x(${b.allocPercent.toFixed(1)}%)`)
            .join(' ');
          console.log(`[L10][RTB_REFRESH][EXPOSURE_DIST] ${biasEntries} TotalAlloc=${biasBundle.totalAllocPercent.toFixed(1)}%`);
        }
      }).catch(() => {});
      
      // Directive 8.8.4-L1: Capture RTB refresh data for learning aggregation
      dataAggregator.capture('RTB_REFRESH', {
        bucket: bucketIndex,
        signalsProcessed: bucketSize,
        duration,
        cpuLoad,
        eventLoopLag,
        poolSize: getAdaptivePoolSize()
      }).catch(() => {});
      
      // Trigger adaptive concurrency tuning with T5 lag tracking
      recordCycleMetrics(duration, cpuLoad, eventLoopLag);
    } finally {
      this.isRefreshing = false;
    }
  }

  private async assignSignalsToBuckets(): Promise<void> {
    // B79.0n.RTB (2026-05-27): per-class bucket assignment per Langston C-1
    // Option A. Each signal is routed to its asset_class's nested bucket set.
    // Asset class is read from the signal row (B79.0n.STORAGE populated this
    // for new signals + Phase 2 backfill populated it for legacy). Fallback
    // to resolveAssetClass(symbol, 'kraken') for any null asset_class rows
    // pre-Phase-3 (Phase 3 CHECK constraint enforces NOT NULL post-backfill).
    const currentSignalIds = new Set<string>();

    for (const mode of ['paper', 'live'] as TradingMode[]) {
      const signals = await readyToBuyService.getQueuedSignals(mode);
      if (!signals) continue;
      await this.syncRtbSubscriptionIntent(mode, signals);

      for (const signal of signals) {
        const signalKey = `${mode}:${signal.symbol}:${signal.strategy}`;
        currentSignalIds.add(signalKey);

        if (!this.lastBucketAssignment.has(signalKey)) {
          // P19-B6.5d (OBJ-5) + B-SYMBOL-CLASS-IDENTITY (row 19, #1024): the row's first-class stamp only.
          // A signal with no valid stamp on this active RTB bucket path is DROPPED (fail-closed) — never
          // re-derived from the ticker and never masked as crypto_spot (rule #10 no-silent-fallback). Same for
          // a correctly-classed but non-RTB-active signal: it DROPS rather than being relabeled crypto_spot
          // (which would misroute an xStock/perp ticker into the crypto pipe with crypto friction).
          const assetClass = asValidAssetClass(signal.assetClass);
          if (!assetClass) {
            console.warn(`[P19-B6.5d][RTB][BUCKET_ASSIGN][STAMP_MISSING] signalKey=${signalKey} symbol=${signal.symbol} has no valid asset-class stamp — SKIPPING (not re-derived, no crypto_spot default)`);
            continue;
          }
          if (!RTB_ACTIVE_CLASSES.includes(assetClass as AssetClass)) {
            console.warn(`[P19-B6.5d][RTB][BUCKET_ASSIGN] signalKey=${signalKey} class=${assetClass} not RTB-active — SKIPPING (no crypto_spot relabel)`);
            continue;
          }

          const hash = this.hashString(signalKey);
          const bucketIndex = hash % this.TOTAL_BUCKETS;
          this.lastBucketAssignment.set(signalKey, { assetClass: assetClass as AssetClass, bucketIndex });
          this.signalBuckets.get(assetClass as AssetClass)?.get(bucketIndex)?.add(signalKey);
        }
      }
    }

    for (const [signalKey, assignment] of this.lastBucketAssignment.entries()) {
      if (!currentSignalIds.has(signalKey)) {
        this.signalBuckets.get(assignment.assetClass)?.get(assignment.bucketIndex)?.delete(signalKey);
        this.lastBucketAssignment.delete(signalKey);
      }
    }
  }

  /** #1222 OBJ-5: the queue is the whole truth for the 'rtb:<mode>' intent — a row that left the queue stops being restored
   *  on reconnect (no unsubscribe). Crypto only: an xStock has no Kraken feed. Never throws into the refresh. */
  private async syncRtbSubscriptionIntent(mode: TradingMode, signals: Array<{ symbol: string; assetClass?: unknown }>): Promise<void> {
    try {
      const crypto = signals
        .filter(s => asValidAssetClass(s.assetClass) === 'crypto_spot') // stamp only (B-SYMBOL-CLASS-IDENTITY)
        .map(s => s.symbol);
      const { krakenWebSocketAdapter } = await import('../exchanges/kraken/kraken-websocket-adapter.js');
      krakenWebSocketAdapter.replaceIntentReasonSet('crypto_spot', `rtb:${mode}`, crypto); // P13: the set is crypto-filtered above
    } catch (err) {
      console.warn(`[OBJ-5][RTB_INTENT_SYNC_FAILED] mode=${mode}:`, err instanceof Error ? err.message : err);
    }
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Directive 8.8.4-A4.R10R-3.R3: Bucket-optimized signal refresh
   * Only processes signals assigned to the current bucket instead of all signals
   */
  private async refreshModeSignals(mode: TradingMode, bucketIndex: number): Promise<void> {
    const refreshStart = Date.now();
    const signals = await readyToBuyService.getQueuedSignals(mode);

    if (!signals || signals.length === 0) {
      console.log(`[A4.R10R-3.R3][RTBRefresh][SKIP] bucket=${bucketIndex} mode=${mode} (no signals)`);
      return;
    }

    // B79.0n.RTB (2026-05-27): aggregate per-class buckets at the same index.
    // Per-class nested structure: signalBuckets.get(class).get(bucketIndex).
    // Refresh-mode iterates all active classes' buckets at this index.
    const bucketKeysAtIndex = new Set<string>();
    // P19-B8.4b: track which funnel classes (crypto_spot|xstock_spot) had signals in this bucket, so the
    // cyclesRun tick after refreshAndRank is per-class (anchor-a). Perp classes are not funnel-graded.
    const _funnelClassesPresent = new Set<FunnelAssetClass>();
    for (const cls of RTB_ACTIVE_CLASSES) {
      const perClassBuckets = this.signalBuckets.get(cls);
      const bucket = perClassBuckets?.get(bucketIndex);
      if (bucket && bucket.size > 0) {
        for (const k of bucket) bucketKeysAtIndex.add(k);
        if (cls === 'crypto_spot' || cls === 'xstock_spot') _funnelClassesPresent.add(cls);
      }
    }
    const bucketSignals = signals.filter(s => {
      const signalKey = `${mode}:${s.symbol}:${s.strategy}`;
      return bucketKeysAtIndex.has(signalKey);
    });

    if (bucketSignals.length === 0) {
      console.log(`[A4.R10R-3.R3][RTBRefresh][SKIP] bucket=${bucketIndex} mode=${mode} (empty bucket)`);
      return;
    }

    // R3: Log bucket activity
    console.log(`[A4.R10R-3.R3][RTBRefresh][BUCKET] bucket=${bucketIndex} size=${bucketSignals.length}`);

    // B-SYMBOL-CLASS-IDENTITY Step 3 P6b: the price cache is keyed by (asset class, symbol), so every member is read under
    // the class its signal was FILED under: the row's persisted `asset_class` (DB-enforced:
    // `rtb_signals_asset_class_not_null_chk`), never re-derived from the ticker (16 USD tickers are both an xStock and a
    // crypto pair). This replaces the crypto-key set this block used to build from the per-class buckets: the class now
    // travels with each item, and the cache decides REST eligibility from it (B-PRICE-FEED-TRUTH I2 P2, `#1173`: only
    // crypto members may be fetched from Kraken spot REST, since one xStock in that request voided it for every member).
    // A member whose stored class is not a known class has no key, so it is NOT read, and is recorded as `unknown` below.
    // ⛔ G3a r1 (Langston 1577648738460110991): the key is built ONCE per member, and a member whose symbol the key refuses
    // (empty, or carrying the separator) is treated exactly like an unknown class — no key, not read, recorded `unknown`,
    // its reason logged per member. Unguarded, one such row threw out of `refreshBucket` and blinded the WHOLE bucket every
    // cycle. The universe load (`assertSymbolsRoundTrip`) refuses such a symbol first; this guard is the per-member half.
    const members = (bucketSignals as Array<{ symbol: string; assetClass?: string | null }>).map((s) => {
      const assetClass = asValidAssetClass(s.assetClass);
      let priceKey: string | null = null;
      if (assetClass !== null) {
        try {
          priceKey = assetSymbolKey(assetClass, s.symbol);
        } catch (err) {
          if (!(err instanceof AssetSymbolKeyRefusal)) throw err;
          console.warn(`[RTBRefresh][KEY_REFUSED] mode=${mode} bucket=${bucketIndex} symbol=${JSON.stringify(s.symbol)} class=${assetClass} — not read: ${err.message}`);
        }
      }
      return { symbol: s.symbol, assetClass: priceKey !== null ? assetClass : null, priceKey };
    });
    const priceItems = new Map<string, { symbol: string; assetClass: AssetClass }>();
    for (const m of members) {
      if (m.priceKey !== null && m.assetClass !== null) priceItems.set(m.priceKey, { symbol: m.symbol, assetClass: m.assetClass });
    }
    for (const item of priceItems.values()) {
      if (item.assetClass === 'crypto_spot') priceCache.subscribe(item.symbol, 'readyToBuy');
    }

    const prices = await priceCache.getBatch('readyToBuy', [...priceItems.values()]);

    // ⭐⭐ SIDE-AGE PROBE — `rtb_refresh` STAGE. SHADOW, NOTHING GATES ON IT.
    // ⛔ WIRED BECAUSE KYLE ASKED FOR IT EXPLICITLY: *"we also need to make sure that our RTB
    // refresh cycle incorporates the right order book numbers as well."* The stage was already
    // declared in `LevelBasisStage` and recorded NOTHING, which renders as an ABSENT row rather
    // than a zero — honest, but invisible, and invisible is how a gate ships inert.
    // ⚠️ THIS IS THE RE-RANKING READ, and it is a DIFFERENT population from signal birth: these
    // are symbols already in the queue, re-priced on a bucket cadence. Keyed by its own stage so
    // it can never pool with the birth read — the two answer different questions.
    const _rtbNow = Date.now();
    const _rtbFeedAny = priceCache.countSymbolsWithMessageSince(_rtbNow - FEED_LIVENESS_WINDOW_MS);
    const _rtbFeedWs = priceCache.countSymbolsWithWsMessageSince(_rtbNow - FEED_LIVENESS_WINDOW_MS);

    const validPrices = new Map<string, number>();
    for (const { symbol, assetClass, priceKey } of members) {
      const cached = priceKey !== null ? prices.get(priceKey) : undefined;

      // ⛔ RECORDED BEFORE THE `price > 0` GATE BELOW, DELIBERATELY. A symbol dropped by that
      // gate is exactly the case worth measuring; recording only the survivors would make the
      // instrument agree with the filter by construction.
      const _rtbClass = assetClass ?? 'unknown';
      recordSideAgeAttempt(
        { lane: 'active', assetClass: _rtbClass },
        {
          stage: 'rtb_refresh',
          symbol,
          nowMs: _rtbNow,
          cacheEntryPresent: !!cached,
          sidesCapturedAtMs: cached?.sidesCapturedAtMs ?? null,
          venueObservedAtMs: cached?.venueObservedAtMs ?? null,
          symbolLastMessageAtMs: cached?.lastUpdatedAt ?? null,
          feedDistinctSymbolsInWindow: _rtbFeedAny,
          feedDistinctWsSymbolsInWindow: _rtbFeedWs,
          feedWindowMs: FEED_LIVENESS_WINDOW_MS,
        },
      );

      if (priceKey !== null && cached && cached.price > 0) {
        validPrices.set(priceKey, cached.price);
      }
    }

    // ⭐ `B-RTB-REFRESH-LIVE-PRICE` (row 59e, Kyle's directive 3; Langston Step-2 C2): THE ASK IS READ HERE AND HANDED IN — the
    // directive's own shape (`refreshAndRank(signals, prices)`, A4-R10R-2), dropped when this service was built (`7a029f390`).
    // One read per bucket signal, dispatched on the row's persisted `asset_class` (C5), through the exit's own contract (C1);
    // a refusal is a reason, never a fallback. Keyed exactly as the bucket keys are.
    // Each read takes its OWN clock (Langston Step-4 CONDITION 1(a)): a shared timestamp captured before the serial loop
    // understated a later signal's age by the loop's own elapsed time (the xStock leg makes a DB read per signal).
    const asks = new Map<string, RetirementAsk>();
    for (const s of bucketSignals as Array<{ symbol: string; strategy: string; assetClass?: string | null; stopPrice: string | number }>) {
      asks.set(`${mode}:${s.symbol}:${s.strategy}`, await readRetirementAsk(
        { symbol: s.symbol, assetClass: s.assetClass ?? null, stopPrice: Number(s.stopPrice) },
      ));
    }

    // ⛔ THE SWITCH (C2): the refresh — and so the price check — runs whenever the bucket HAS SIGNALS. It used to run only when
    // the MARK cache priced at least one of them (`validPrices.size > 0`), a liveness proxy for inputs that never used the price.
    // ⚠️ SERIES BREAK, named (Langston C9): `refreshedAttempted` (a funnel denominator, inside `refreshAndRank`) now counts
    // the ~7 % of bucket passes the mark cache did not price — filter at this deploy.
    const rankStart = Date.now();
    // R3: Pass bucket signal keys to refreshAndRank for optimized processing.
    // B79.0n.RTB (2026-05-27): pass aggregated per-class bucket keys at
    // this index (computed above as `bucketKeysAtIndex` Set<string>).
    await readyToBuyService.refreshAndRank(mode, bucketKeysAtIndex, asks);

    // P19-B8.4b (Langston anchor-a): tick cyclesRun on the REFRESH path — hasActiveFunnelActivity keys on
    // it, so the Paper/Live tab flips dormant→active only once a refresh micro-cycle actually runs. One tick
    // per funnel class present in this bucket. Dormant until paper-active (B8.5). The per-signal refresh
    // outcomes (reconfirmed / rejectedInRefresh + SQE-refresh) are recorded inside refreshAndRank.
    // ⛔ `B-RTB-REFRESH-LIVE-PRICE` C9: KEPT under its ORIGINAL condition (the bucket had a cache price), so the Paper/Live
    // tab's dormant→active flip is exactly as before the switch change above.
    if (validPrices.size > 0) {
      for (const cls of _funnelClassesPresent) recordActiveRtbRefresh(mode, cls, { cyclesRun: 1 });
    }

    const rankDuration = Date.now() - rankStart;
    const _askOk = [...asks.values()].filter((a) => a.ok).length;
    console.log(`[A4.R10R-3][RTBRefresh] mode=${mode} bucket=${bucketIndex} signals=${bucketSignals.length} priced=${validPrices.size} askAdmissible=${_askOk} rankDuration=${rankDuration}ms totalDuration=${Date.now() - refreshStart}ms`);
  }

  stop(): void {
    if (!this.isRunning) return;
    
    centralClock.unsubscribe('RTBRefreshService');
    this.isRunning = false;
    console.log('[A4.R10R-3][RTBRefresh] Service stopped');
  }

  isActive(): boolean {
    return this.isRunning;
  }

  getBucketStats(): { bucketIndex: number; size: number; perClass: Record<string, number> }[] {
    // B79.0n.RTB (2026-05-27, Chunk M test-surfaced fix): per-class nested
    // bucket structure means sizes must be summed across all asset-class
    // bucket sets at the same bucketIndex. Original code called
    // signalBuckets.get(i) with i as a number, but signalBuckets is now keyed
    // by AssetClass (string) — the lookup always returned undefined and size
    // always read as 0. Bug surfaced by Chunk M T7 LOCKED-module test.
    const stats: { bucketIndex: number; size: number; perClass: Record<string, number> }[] = [];
    for (let i = 0; i < this.TOTAL_BUCKETS; i++) {
      let totalSize = 0;
      const perClass: Record<string, number> = {};
      for (const cls of RTB_ACTIVE_CLASSES) {
        const perClassBuckets = this.signalBuckets.get(cls);
        const bucketSize = perClassBuckets?.get(i)?.size || 0;
        perClass[cls] = bucketSize;
        totalSize += bucketSize;
      }
      stats.push({ bucketIndex: i, size: totalSize, perClass });
    }
    return stats;
  }
}

export const rtbRefreshService = new RTBRefreshService();
