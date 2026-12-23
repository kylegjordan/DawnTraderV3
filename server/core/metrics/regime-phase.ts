/**
 * ══════════════════════════════════════════════════════════════════════════════
 * B67.2 — Phase Dimension (EARLY / PRIME / LATE)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Sub-classifies the existing 5 canonical regimes by regime AGE.
 * Per BATCH_67_2_SCOPE.md (Langston-approved cc-inbox #844, 2026-04-28).
 *
 * Why this exists: the per-pair regime classifier has no notion of regime age.
 * A pair that just entered TFS (impulse capture phase) is treated identically
 * to a pair that's been TFS for 12+ hours (exhaustion-prone). The 04-22 hostile
 * day cohort showed strong-bull-trend trades on aged TFS regimes catastrophically
 * underperforming fresh-entry TFS — the canonical exhaustion failure mode.
 *
 * Architecture: phase is computed alongside regime (NOT inside the classifier).
 * Phase preference modulates each strategy's effective regime confidence on
 * signal admission via a per-(strategy, phase) weight from a 54-cell table
 * approved cc-inbox #843 with the range_trade tweak applied.
 *
 * Continuous-scoring invariant: phase preference is a multiplier, NOT a hard
 * gate. A signal in slightly-off phase still admits if other inputs are
 * strong.
 *
 * Per Kyle directive 2026-04-29: no shadow flag, no fallbacks. Modifier always
 * computed and always applied. Missing weight key throws hard.
 *
 * ── State ─────────────────────────────────────────────────────────────────
 *
 * Per-instrument regime age tracked by `regimePhaseStore` singleton (this module),
 * keyed by the shared instrument key assetSymbolKey(assetClass, symbol)
 * (B-SYMBOL-CLASS-IDENTITY P8) and persisted to disk (B67.2.1 follow-up, below).
 * Pattern matches directional-bias-store from B63 Item 16.
 *
 * Lifecycle:
 *   regimePhaseStore.tick(assetClass, symbol, currentRegime, now)  → returns ageMs
 *   computePhase(ageMs, earlyMaxHours, primeMaxHours)  → 'EARLY' | 'PRIME' | 'LATE'
 *   applyPhasePreference(strategy, phase, weights, baseConf)  → modulated confidence
 * ══════════════════════════════════════════════════════════════════════════════
 */

import * as fs from 'fs';
import * as path from 'path';
import type { OHLCData, RegimeConfig } from '../../types/market-regime.types';
import { calculatePairRegime } from './market-regime';
// B79.0n.MCE: the backfill walk re-runs calculatePairRegime with the pair's real
// asset class. B-SYMBOL-CLASS-IDENTITY P8: the class is now a tick() argument (one
// source for both the store key and the backfill), no longer a BackfillContext field.
import type { AssetClass } from '../../../shared/asset-classes';
// B-SYMBOL-CLASS-IDENTITY P8: the store is keyed by the ONE instrument key, so one
// ticker in two asset classes (regime is per class, System Manual B-4.7) holds two ages.
import {
  ASSET_SYMBOL_KEY_SEPARATOR,
  assetSymbolKey,
  parseAssetSymbolKey,
} from '../../markets/asset-symbol-key';

export type RegimePhase = 'EARLY' | 'PRIME' | 'LATE';

/**
 * B67.3.5 — Minimum candles required by `calculatePairRegime` to produce a
 * stable label. ADX needs period+1 = 15; momentum needs lookback ≥ 5;
 * volatility needs ≥ 2. Conservatively require 30 candles for the backfill
 * walk, matching `computeMomentum`'s lookback ceiling.
 */
const BACKFILL_MIN_CANDLES = 30;

/** Default 60-min windows × 12 = 12h (LATE-phase ceiling). */
const BACKFILL_DEFAULT_WINDOWS = 12;
const BACKFILL_DEFAULT_WINDOW_MS = 60 * 60 * 1000;

/**
 * B67.3.5 — Optional context passed into `regimePhaseStore.tick` to enable
 * historical-OHLC backfill on first observation. Caller (MCE) supplies the
 * pair's recent OHLC + current DBS + resolved RegimeConfig. If omitted,
 * `tick` falls back to legacy behavior (`enteredAt = now`).
 */
export interface BackfillContext {
  /** Recent OHLC for the pair, most-recent-last. ≥ 30 candles required. */
  ohlcData: OHLCData[];
  /** Current DBS score (used as approximation for historical windows). */
  dbsScore: number;
  /** Resolved regime config from module_constants. */
  regimeConfig: RegimeConfig;
  // B-SYMBOL-CLASS-IDENTITY P8: `assetClass` moved from here to tick()'s first
  // argument, so the key and the backfill walk cannot be handed two different classes.
  /** Optional: number of windows to walk backward (default 12). */
  windowsToWalk?: number;
  /** Optional: window size in ms (default 60min). */
  windowSizeMs?: number;
}

/**
 * Per-symbol entry tracked by the store. Reset whenever the regime changes.
 */
interface PairPhaseEntry {
  /** Last-observed regime label for this pair. */
  regime: string;
  /** Epoch ms when this regime label was first observed (ageMs anchor). */
  enteredAt: number;
  /** Epoch ms of the most recent tick (for stale-eviction if added later). */
  lastSeenAt: number;
}

// B67.2.1 follow-up 2026-04-29 (Kyle directive): persistence for survival
// across restarts. Writing through to /tmp matches the trailing-state file
// pattern (server/services/trailing-exit-controller.ts). Written
// synchronously on each tick (low cost — Map is bounded by pair count).
// Read at module load so a fresh process inherits accumulated regime ages
// from the prior process. Without this, every PM2 restart resets every
// pair's age to 0 → all pairs show EARLY for the first 2h, the dashboard
// is uninformative.
/**
 * B79.0n.CONFIDENCE-CHAIN (2026-05-25): persistent path moved out of /tmp/
 * (which gets wiped on pm2 restart) into /home/deploy/dawntrader/data/. Same
 * path-family as outcomeFeedbackStore + active-portfolio-manager state. The
 * constructor prefers the new path; falls back to legacy /tmp/ for one
 * migration cycle.
 *
 * B-SYMBOL-CLASS-IDENTITY P8 (2026-12-02): the key changed from the bare ticker
 * to assetSymbolKey(assetClass, symbol). The note that stood here said symbols
 * "don't collide cross-class"; that stopped being true when coins and xStocks
 * began sharing tickers (DASH/USD, SUI/USD). A persisted bare-ticker entry
 * carries no class, so hydrate DROPS it, counted and logged — a declared
 * one-time cold start (Langston's P8 condition) — and never assigns a class
 * guessed from the ticker (#1075). MCE re-backfills each from OHLC on its
 * first tick; until then the freshness factor reads cold-start neutral.
 */
const PERSIST_FILE_NEW = '/home/deploy/dawntrader/data/regime-phase-store.json';
const PERSIST_FILE_LEGACY = '/tmp/regime-phase-store.json';
const STALE_HARD_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24h: drop entries older than this

/** Counts from one hydrate of persisted state (B-SYMBOL-CLASS-IDENTITY P8 + G3b). */
interface HydrateCounts {
  loaded: number;
  expired: number;
  legacyDropped: number;
  malformed: number;
}
/** A validated hydrate not yet applied to the live store. */
interface StagedHydrate extends HydrateCounts {
  entries: Map<string, PairPhaseEntry>;
}

class RegimePhaseStore {
  /** Keyed by assetSymbolKey(assetClass, symbol) — B-SYMBOL-CLASS-IDENTITY P8. */
  private entries: Map<string, PairPhaseEntry> = new Map();
  private dirty: boolean = false;
  /** Where `saveToDisk` writes. Always `PERSIST_FILE_NEW` outside tests; only `_resetForTests` changes it. */
  private persistFile: string = PERSIST_FILE_NEW;

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    const now = Date.now();
    // B79.0n.CONFIDENCE-CHAIN: try NEW persistent path first.
    if (fs.existsSync(PERSIST_FILE_NEW)) {
      let data: Record<string, PairPhaseEntry>;
      try {
        const raw = fs.readFileSync(PERSIST_FILE_NEW, 'utf-8');
        data = JSON.parse(raw) as Record<string, PairPhaseEntry>;
      } catch (err) {
        // HARD-FAIL on corrupt new-path data — no silent fallback to legacy
        // (consistent with outcomeFeedbackStore disposition per Langston Step 2
        // clarification 1).
        throw new Error(
          `[B67.2][regimePhaseStore][load-corrupt] new-path JSON at ${PERSIST_FILE_NEW} ` +
          `is unparseable — cowardly refusing to silently fall back to legacy /tmp/ data. ` +
          `Manual investigation required. Inner error: ` +
          (err instanceof Error ? err.message : String(err)),
        );
      }
      // B-SYMBOL-CLASS-IDENTITY G3b call 9 (Langston): the JSON parsed, so a refusal here is
      // a KEY refusal, not unparseable JSON. Still a hard fail (the key is the identity), but
      // named as what it is. Nothing is committed to the store unless the whole file passes.
      let staged: StagedHydrate;
      try {
        staged = this.stageHydrate(data, now);
      } catch (err) {
        throw new Error(
          `[B67.2][regimePhaseStore][load-key-refused] new-path file at ${PERSIST_FILE_NEW} parsed, ` +
          `but a persisted instrument key was refused — cowardly refusing to load a partial store or ` +
          `fall back to legacy /tmp/ data. Manual investigation required. ` +
          (err instanceof Error ? err.message : String(err)),
        );
      }
      this.commitHydrate(staged);
      console.log(
        `[B67.2][regimePhaseStore] Loaded ${staged.loaded} pairs from NEW path ${PERSIST_FILE_NEW} ` +
          `(expired ${staged.expired}, malformed ${staged.malformed}, legacy dropped ${staged.legacyDropped})`,
      );
      return;
    }

    // NEW path absent — fall back to LEGACY /tmp/ once. Its entries go through the
    // same hydrate as the new path, so a pre-P8 bare-ticker entry is dropped and
    // counted here too (B-SYMBOL-CLASS-IDENTITY P8).
    if (fs.existsSync(PERSIST_FILE_LEGACY)) {
      try {
        const raw = fs.readFileSync(PERSIST_FILE_LEGACY, 'utf-8');
        const data = JSON.parse(raw) as Record<string, PairPhaseEntry>;
        // Staged, then committed only if the whole file passes: a refused key leaves the store
        // empty (cold start) rather than half-loaded and then persisted truncated to the NEW path
        // (B-SYMBOL-CLASS-IDENTITY G3b call 9, Langston).
        const staged = this.stageHydrate(data, now);
        this.commitHydrate(staged);
        console.log(
          `[B67.2][regimePhaseStore] Loaded ${staged.loaded} pairs from LEGACY path ${PERSIST_FILE_LEGACY} ` +
          `(expired ${staged.expired}, malformed ${staged.malformed}, legacy dropped ${staged.legacyDropped}); ` +
          `will persist to NEW path on next write`,
        );
        // Persist immediately to the new path so subsequent boots use it.
        this.saveToDisk();
      } catch (err) {
        console.warn(
          '[B67.2][regimePhaseStore] Failed to load LEGACY persisted state (nothing loaded, cold start):',
          err instanceof Error ? err.message : err,
        );
      }
      return;
    }

    console.log(
      `[B67.2][regimePhaseStore] Cold start — no persisted state at NEW or LEGACY path`,
    );
  }

  /**
   * B-SYMBOL-CLASS-IDENTITY P8 + G3b call 9 — validate persisted entries into a STAGED map.
   * Nothing touches the live store here; commitHydrate applies the result only after the
   * whole file has passed, so a refusal can never leave a partial store behind.
   *
   * Order per entry:
   *  1. A key without the separator is a pre-P8 bare-ticker entry: it carries no asset
   *     class, so it is DROPPED and counted (declared one-time cold start, Langston's P8
   *     condition). The class is never guessed from the ticker (#1075).
   *  2. A value without a regime or a finite enteredAt is MALFORMED: dropped and counted
   *     (it was dropped silently before G3b).
   *  3. An entry last seen more than 24h ago is EXPIRED: dropped and counted — before the
   *     key is parsed, so an entry that would be discarded anyway cannot refuse the load.
   *  4. A key WITH the separator that does not parse is not legacy, it is corruption, and
   *     THROWS: the key is the instrument's identity. On the NEW path that refuses boot
   *     as [load-key-refused]; on the LEGACY path the whole legacy load is skipped.
   */
  private stageHydrate(data: Record<string, PairPhaseEntry>, now: number): StagedHydrate {
    const staged = new Map<string, PairPhaseEntry>();
    let expired = 0;
    let legacyDropped = 0;
    let malformed = 0;
    for (const [key, entry] of Object.entries(data)) {
      if (!key.includes(ASSET_SYMBOL_KEY_SEPARATOR)) {
        legacyDropped++;
        continue;
      }
      if (!entry || !entry.regime || !Number.isFinite(entry.enteredAt)) {
        malformed++;
        continue;
      }
      if (entry.lastSeenAt && now - entry.lastSeenAt > STALE_HARD_EXPIRY_MS) {
        expired++;
        continue;
      }
      try {
        parseAssetSymbolKey(key); // throws on a malformed or non-canonical instrument key
      } catch (err) {
        throw new Error(
          `[regimePhaseStore][KEY_REFUSED] persisted key ${JSON.stringify(key)} refused ` +
            `(before refusal: ${staged.size} staged, ${legacyDropped} legacy, ${malformed} malformed, ` +
            `${expired} expired; nothing committed): ` +
            (err instanceof Error ? err.message : String(err)),
        );
      }
      staged.set(key, entry);
    }
    return { entries: staged, loaded: staged.size, expired, legacyDropped, malformed };
  }

  /** Apply a fully-validated staged hydrate to the live store, and log what was dropped. */
  private commitHydrate(staged: StagedHydrate): void {
    for (const [key, entry] of staged.entries) this.entries.set(key, entry);
    if (staged.legacyDropped > 0) {
      console.warn(
        `[regimePhaseStore][KEY_MIGRATION] dropped ${staged.legacyDropped} legacy bare-symbol entries ` +
          `— declared one-time cold start (B-SYMBOL-CLASS-IDENTITY P8); each re-backfills from OHLC on its first tick`,
      );
    }
    if (staged.malformed > 0) {
      console.warn(
        `[regimePhaseStore][MALFORMED] dropped ${staged.malformed} persisted entries with no regime or ` +
          `no finite enteredAt (B-SYMBOL-CLASS-IDENTITY G3b); each re-backfills from OHLC on its first tick`,
      );
    }
  }

  /** Test-only: stage and commit an in-memory object exactly as a load does (no disk). */
  _hydrateForTests(data: Record<string, PairPhaseEntry>, now: number): HydrateCounts {
    const staged = this.stageHydrate(data, now);
    this.commitHydrate(staged);
    const { entries: _entries, ...counts } = staged;
    return counts;
  }

  /**
   * TEST-ONLY (T-W20C-SCALAR-LEG, row 107): empty the store and send every later save to `persistFile`. The
   * detect-replay harness replays one decision at a time from captured bars; without an empty store each row
   * would inherit the regime age of the rows before it, and a save would write to the live persistence path.
   * Throws outside the vitest environment, as `_clearCacheForTests` on the market context engine does.
   */
  _resetForTests(persistFile: string): void {
    if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
      throw new Error('_resetForTests is test-only');
    }
    this.entries.clear();
    this.dirty = false;
    this.persistFile = persistFile;
  }

  private saveToDisk(): void {
    try {
      const data: Record<string, PairPhaseEntry> = {};
      for (const [key, entry] of this.entries) {
        data[key] = entry;
      }
      const dir = path.dirname(this.persistFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.persistFile, JSON.stringify(data));
      this.dirty = false;
    } catch (err) {
      console.warn(
        '[B67.2][regimePhaseStore] Failed to persist state:',
        err instanceof Error ? err.message : err,
      );
    }
  }

  /**
   * Record a per-pair tick. Returns the regime age in milliseconds.
   *
   * - First time we see a symbol: create entry with `enteredAt = now`.
   * - Same regime as last tick: keep `enteredAt`; update `lastSeenAt`.
   * - Different regime than last tick: reset `enteredAt = now` (regime
   *   transition); update both timestamps. Caller can detect transitions
   *   by comparing the returned ageMs to the prior tick's value (a near-zero
   *   ageMs after a previously larger value indicates transition).
   */
  tick(
    assetClass: AssetClass,
    symbol: string,
    currentRegime: string,
    now: number,
    backfillCtx?: BackfillContext,
  ): number {
    // B-SYMBOL-CLASS-IDENTITY P8: one key per instrument; a bad class or symbol refuses here.
    const key = assetSymbolKey(assetClass, symbol);
    const existing = this.entries.get(key);
    if (existing && existing.regime === currentRegime) {
      existing.lastSeenAt = now;
      this.dirty = true;
      // Throttle disk writes — only persist if 60s+ since last write.
      // Implementation: write every 60th tick. Cheap heuristic. Alternative
      // is a setInterval timer but that adds another lifecycle to manage.
      if (Math.random() < 0.02) this.saveToDisk(); // ~2% of ticks
      return now - existing.enteredAt;
    }
    // First observation OR regime transition.
    //
    // B67.3.5 backfill: only on FIRST observation (no existing entry). Regime
    // transitions get the standard `enteredAt = now` because the transition
    // moment IS when the pair entered the new regime. Cold pairs need backfill
    // because we missed the actual entry boundary.
    let enteredAt = now;
    if (!existing && backfillCtx) {
      enteredAt = this.backfillFromHistory(assetClass, symbol, currentRegime, backfillCtx, now);
    }
    this.entries.set(key, {
      regime: currentRegime,
      enteredAt,
      lastSeenAt: now,
    });
    this.saveToDisk();
    return now - enteredAt;
  }

  /**
   * B67.3.5 — Walk backward through historical OHLC to find when the pair
   * actually entered the current regime. Returns an epoch-ms timestamp for
   * `enteredAt`.
   *
   * Mechanism: for each backward window, slice the OHLC up to that window's
   * end-time, re-run `calculatePairRegime`, and check the regime label. The
   * most recent window where the label DIFFERS from the current regime marks
   * the boundary; `enteredAt` = that window's end-time (i.e. the start of the
   * first window where the pair was in the current regime).
   *
   * Approximations (Langston cc-inbox #850 Q2):
   * - DBS at the historical window time uses CURRENT DBS (we don't have
   *   historical DBS). The regime label is fairly robust because vol +
   *   momentum + ADX carry most of the classification signal.
   *
   * Edge cases:
   * - If no different regime found within the walk window: `enteredAt = now -
   *   (windowsToWalk × windowSizeMs)` — caps age at the walk depth, so the
   *   pair lands in LATE phase immediately. `computePhase` already handles
   *   this correctly.
   * - If insufficient candles for a stable classification: emit structured
   *   warning + return `now`. Pair starts as EARLY and accrues age normally.
   */
  private backfillFromHistory(
    assetClass: AssetClass,
    symbol: string,
    currentRegime: string,
    ctx: BackfillContext,
    now: number,
  ): number {
    const ohlc = ctx.ohlcData;
    const windows = ctx.windowsToWalk ?? BACKFILL_DEFAULT_WINDOWS;
    const windowMs = ctx.windowSizeMs ?? BACKFILL_DEFAULT_WINDOW_MS;

    if (!ohlc || ohlc.length < BACKFILL_MIN_CANDLES) {
      console.warn(
        `[regime-phase][backfill] insufficient_history pair=${symbol} ` +
          `candles=${ohlc?.length ?? 0} (min=${BACKFILL_MIN_CANDLES})`,
      );
      return now;
    }

    // OHLC is most-recent-last. The "current" window ends at the last candle's
    // timestamp; each step back is one window earlier.
    // Walk: for w = 1..windows, slice OHLC up to (now - w × windowMs) and
    // classify. The first (most recent) walk where label != currentRegime is
    // the boundary.
    for (let w = 1; w <= windows; w++) {
      const cutoffMs = now - w * windowMs;
      const slice = ohlc.filter((c) => c.timestamp <= cutoffMs);
      if (slice.length < BACKFILL_MIN_CANDLES) {
        // Not enough history at this depth — stop walking; cap age here.
        const enteredAt = now - (w - 1) * windowMs;
        console.log(
          `[regime-phase][backfill] applied pair=${symbol} regime=${currentRegime} ` +
            `age_minutes=${Math.floor(((w - 1) * windowMs) / 60000)} (history-cap)`,
        );
        return enteredAt;
      }
      const result = calculatePairRegime(
        slice,
        ctx.dbsScore,
        0,   // B68.5: identity dbsSlope — backfill is for label, not gating;
             // historical DBS slope unavailable so use 0 (Path B admit).
             // RegimeConfig.b68_5DbsSlopeMin = 0 means slope=0 admits.
        1.0, // identity macro modifier — backfill is for label, not modulation
        ctx.regimeConfig,
        assetClass, // B79.0n.MCE / B-SYMBOL-CLASS-IDENTITY P8: the tick's own class.
      );
      if (result.regime !== currentRegime) {
        // Found the boundary: pair was in a different regime at window w,
        // so it entered the current regime between window w-1 and w. Use the
        // start of window w-1 (i.e. cutoff at w-1 windows back) as enteredAt.
        const enteredAt = now - (w - 1) * windowMs;
        console.log(
          `[regime-phase][backfill] applied pair=${symbol} regime=${currentRegime} ` +
            `age_minutes=${Math.floor(((w - 1) * windowMs) / 60000)} (boundary-found)`,
        );
        return enteredAt;
      }
    }
    // Walked the full window without finding a different regime — pair has
    // been in this regime for at least `windows × windowMs`. Cap at that
    // depth; pair lands in LATE phase per existing computePhase logic.
    const enteredAt = now - windows * windowMs;
    console.log(
      `[regime-phase][backfill] applied pair=${symbol} regime=${currentRegime} ` +
        `age_minutes=${Math.floor((windows * windowMs) / 60000)} (window-cap)`,
    );
    return enteredAt;
  }

  // B-SYMBOL-CLASS-IDENTITY P8: peek(symbol) is DELETED — no caller, and its bare-ticker
  // lookup could never match an instrument-keyed entry (DELETED_COMPONENTS_LOG).

  /**
   * B68.4 (cheap-tier bundle, 2026-05-01) — Read-only age accessor.
   *
   * Returns the instrument's current regime age in milliseconds, OR undefined if
   * it is untracked. B-SYMBOL-CLASS-IDENTITY P8: looked up by (assetClass, symbol). Used by signal-orchestrator + vts-runner to
   * compute the B68.4 freshness factor without requiring a full `tick` (which
   * would mutate state).
   *
   * Caller passes `now` for testability; production passes `Date.now()`.
   */
  peekAgeMs(assetClass: AssetClass, symbol: string, now: number): number | undefined {
    const entry = this.entries.get(assetSymbolKey(assetClass, symbol));
    if (!entry) return undefined;
    return now - entry.enteredAt;
  }

  /** Returns the number of tracked symbols. Diagnostic. */
  size(): number {
    return this.entries.size;
  }

  /** Test-only: reset all state. */
  clear(): void {
    this.entries.clear();
  }
}

/** Singleton instance, exported for MCE consumption + tests. */
export const regimePhaseStore = new RegimePhaseStore();

/**
 * Compute phase from regime age and configured boundaries.
 *
 * Boundaries from `module_constants.regime_phase.b67_2_early_phase_max_hours`
 * (default 2.0) and `b67_2_prime_phase_max_hours` (default 12.0). Both
 * required — caller resolves and passes in. No fallbacks.
 */
export function computePhase(
  ageMs: number,
  earlyMaxHours: number,
  primeMaxHours: number,
): RegimePhase {
  const ageHours = ageMs / (1000 * 60 * 60);
  if (ageHours < earlyMaxHours) return 'EARLY';
  if (ageHours < primeMaxHours) return 'PRIME';
  return 'LATE';
}

/**
 * Apply phase preference weight to a base confidence value.
 *
 * Lookup key: `<strategy>_<phase>` (e.g. `vwap_pullback_PRIME`,
 * `strong_bull_trend_LATE`). Hard-fail on missing key per Kyle directive
 * 2026-04-29. The migration MUST seed all 54 cells; if a future batch adds a
 * new canonical strategy, that batch's migration must seed its 3 phase rows.
 *
 * Returned value is the strategy's effective regime confidence used at signal
 * admission. NOT FinalScore. NOT a hard gate.
 *
 * Shared utility called from both signal-orchestrator (active path) and
 * vts-runner (VTS mirror path). Inlining the same lookup + multiplication
 * logic in two files would drift; the shared function makes lockstep
 * enforcement automatic.
 */
export function applyPhasePreference(
  strategy: string,
  phase: RegimePhase,
  weights: Record<string, number>,
  baseConfidence: number,
  assetClass: AssetClass,
): number {
  const key = `${strategy}_${phase}`;
  const weight = weights[key];
  if (weight === undefined) {
    throw new Error(
      `[B67.2][missing-weight] no entry for ${key} in strategy_phase_weights blob ` +
      `for asset_class=${assetClass}. B79.0n.CONFIDENCE-CHAIN: per-class blob — ` +
      `migration must seed all (strategy × phase) cells for this asset class. ` +
      `Add to module_constants and redeploy.`,
    );
  }
  return baseConfidence * weight;
}

// ─── B76 (2026-05-06) — Phase preference ablation builder ─────────────────

import type { FactorAlternate, RegimeDecision } from '../../services/factor-ablation-emitter.js';

/**
 * Build the B67.2 phase-preference ablation alternate row.
 *
 * **B76 contract (chain-final):** caller MUST pass `realConfidenceFinal` =
 * the chain-final modulated confidence (post-clamp). Counterfactual
 * "as-if-phase-preference-absent" =
 *   alt.confidence = realConfidenceFinal × (1 / phaseWeight)
 * because phase preference is a multiplicative factor on the chain
 * (`baseConf × weight × ...other factors...`). Dividing by weight recovers
 * "what the chain-final value would have been without this multiplier".
 *
 * Edge case: weight === 0 → return realConfidenceFinal unchanged (no division).
 *
 * Replaces the inline ablation block previously duplicated in
 * `signal-orchestrator.ts:733` and `vts-runner.ts:1517`.
 */
export function buildB67_2Alternate(
  realConfidenceFinal: number,
  realRegimeLabel: string,
  phase: RegimePhase,
  phaseAgeSeconds: number,
  strategy: string,
  phaseWeight: number,
  assetClass: AssetClass,
): FactorAlternate {
  const confidenceWithoutFactor =
    phaseWeight > 0 ? realConfidenceFinal / phaseWeight : realConfidenceFinal;

  const alternate: RegimeDecision = {
    regimeLabel: realRegimeLabel,
    confidence: confidenceWithoutFactor,
    admissionPossible: true,
    metadata: {
      // B76: chain-final reference + counterfactual
      confidence_with_factor: realConfidenceFinal,
      confidence_without_factor: confidenceWithoutFactor,
      phase,
      phase_age_seconds: phaseAgeSeconds,
      strategy_phase_weight: phaseWeight,
      regime_label: realRegimeLabel,
      // B79.0n.CONFIDENCE-CHAIN: stamp asset class for dashboard / replay filterability.
      asset_class: assetClass,
    },
  };

  return {
    factorName: 'b67_2_phase_preference',
    factorState: 'alternate_disabled',
    alternateDecision: alternate,
  };
}
