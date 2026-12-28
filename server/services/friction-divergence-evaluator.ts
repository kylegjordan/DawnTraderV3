// P19-B8.2 (OBJ-3) — the friction-divergence evaluator: the ONE call site at
// the paper trade-open seam that feeds the pure estimator
// (server/core/math/friction-divergence.ts) and executes the auto re-anchor
// (Kyle decision #1: triggered, not advisory) through the anchor service.
//
// DISCIPLINE (B3b): this is telemetry + policy — an evaluation failure must
// NEVER break the open path. Every entry point catches, counts, and logs;
// nothing here throws into the caller.
//
// WHAT IS EVALUATED PER OPEN:
//   Q_paper = THIS open's real notional. Q_live = the risk-equivalent notional
//   at the LIVE Kraken balance (same risk% — notional scales linearly with
//   balance, so Q_live = Q_paper * liveBalance / paperBalance). The live figure
//   comes from the mirror helper's 60s-cached read — the trigger keys on
//   order-size divergence, never on per-fill balance jitter (scope §B-1).
//   The spread term cancels in the divergence subtraction (identical market,
//   only Q differs), so sigma (from the signal's ATR) + k + L are sufficient.
//
// MIN-NOTIONAL LEG (discrete): per open, we check whether the LPCP order floor
// binds DIFFERENTLY at the two balances (sizeable at one, blocked at the
// other) and accumulate a rolling 24h count PER ASSET CLASS; the trigger
// compares that class's count to the class's own `min_notional_delta_max`.
// In-memory telemetry (resets on restart — a trigger backstop, not a ledger).
//
// B-XSTOCK-VOLUME-CARRY stage 1 (row 19a; pre-audit amendments A4-A4.3) —
// OBSERVABILITY, NO DECISION CHANGE:
//   • every skip is counted per class and per reason, and logged once
//     (`[B8.2][divergence][SKIP]`); the `:134`-era guard reports ONE reason by a
//     fixed order (entry_price_invalid > liquidity_absent > atr_invalid) and
//     counts every condition that held in `conditionsSeen`;
//   • a MISSING ATR is no longer read as zero volatility: the open is evaluated
//     with sigma 0 (so both legs cost the same and the divergence is 0, exactly
//     as the old 0 produced), flagged `atr_missing`, kept in the split count, and
//     left out of the median/max; a present but invalid ATR still skips;
//   • the floor leg names why it did not evaluate (`floor_absent`,
//     `floor_nonpositive`, `floor_unparseable`, `floor_read_failed` — the last also
//     covers a failure to load the storage module) instead of reading as "no split";
//   • each evaluated open logs the floor it used and when it read it
//     (`[B8.2][divergence][EVAL] … floor=… floorReadAt=…`) — the per-open floor
//     receipt that retires the cohort gate for opens after this deploy;
//   • the split count the trigger reads is CLASS-LOCAL. Today only crypto opens
//     add samples (an xStock open carries no liquidity proxy and skips as
//     `liquidity_absent`), so crypto's count is unchanged by construction;
//   • `getDivergenceStats()` is per class and has a reader:
//     GET /api/diagnostics/friction-divergence.
//   Stage 2 (carrying xStock ask-side depth, with freshness gates and a
//   reseeded xStock ceiling) waits on P1 and VC-CEILING-v1 and is NOT built.

import {
  computeDivergence,
  evaluateReanchorTrigger,
} from '../core/math/friction-divergence';
import { getCachedNumberRequired } from './module-constants-service';

interface OpenSeamInput {
  mode: 'paper' | 'live';
  assetClass: string;
  /** THIS open's real notional (quantity × entry), USD. */
  paperNotionalUsd: number;
  entryPrice: number;
  /**
   * ATR at open (absolute price units) — converted to bps of entry.
   * `undefined` = the signal carried none: evaluated with sigma 0 and flagged
   * `atr_missing` (B-XSTOCK-VOLUME-CARRY D2), never read as zero volatility.
   */
  atr: number | undefined;
  /**
   * Liquidity proxy, USD: volume24h at the open seam (crypto, from the active
   * filter pool). An xStock open carries none until stage 2, so it skips as
   * `liquidity_absent`.
   */
  liquidityUsd: number;
}

interface RollingSample {
  atMs: number;
  assetClass: string;
  divergenceBps: number;
  /** false ⇒ ATR was missing; the sample counts for splits, not for median/max. */
  impactMeasured: boolean;
  minNotionalSplit: boolean;
}

/** An open that was not evaluated at all. One per skipped open. */
export type DivergenceSkipReason =
  | 'paper_anchor_missing'
  | 'paper_anchor_nonpositive'
  | 'mirror_unavailable'
  | 'live_balance_zero'
  | 'entry_price_invalid'
  | 'liquidity_absent'
  | 'atr_invalid';

/** An evaluated open with one leg degraded. Not a skip. */
export type DivergenceFlagReason =
  | 'atr_missing'
  | 'floor_absent'
  | 'floor_nonpositive'
  | 'floor_unparseable'
  | 'floor_read_failed';

/** Every condition the input guard checks; all that held are counted. */
export type DivergenceGuardCondition = 'entry_price_invalid' | 'liquidity_absent' | 'atr_invalid' | 'atr_missing';

interface ClassCounters {
  skipsByReason: Partial<Record<DivergenceSkipReason, number>>;
  conditionsSeen: Partial<Record<DivergenceGuardCondition, number>>;
  flagsByReason: Partial<Record<DivergenceFlagReason, number>>;
  evalErrors: number;
  lastError: string | null;
  lastErrorAt: string | null;
}

export interface DivergenceClassStats {
  /** Every sample in the window — the denominator of `minNotionalSplits24h`. */
  rolling24hCount: number;
  /** Samples whose ATR was present — the denominator of the median and max. */
  rolling24hImpactMeasuredCount: number;
  rolling24hMedianBps: number | null;
  rolling24hMaxBps: number | null;
  minNotionalSplits24h: number;
  skipsByReason: Partial<Record<DivergenceSkipReason, number>>;
  conditionsSeen: Partial<Record<DivergenceGuardCondition, number>>;
  flagsByReason: Partial<Record<DivergenceFlagReason, number>>;
  evalErrors: number;
  lastError: string | null;
  lastErrorAt: string | null;
}

export interface DivergenceStats {
  windowMs: number;
  /** Counters (not the rolling window) run from this instant: they reset on restart. */
  countersSince: string;
  byClass: Record<string, DivergenceClassStats>;
}

const ROLLING_WINDOW_MS = 24 * 60 * 60 * 1000;
const COUNTERS_SINCE = new Date().toISOString();

// Rolling per-open samples. Module-global; only the paper open seam calls this.
const _samples: RollingSample[] = [];
const _counters = new Map<string, ClassCounters>();

function countersFor(assetClass: string): ClassCounters {
  let c = _counters.get(assetClass);
  if (!c) {
    c = { skipsByReason: {}, conditionsSeen: {}, flagsByReason: {}, evalErrors: 0, lastError: null, lastErrorAt: null };
    _counters.set(assetClass, c);
  }
  return c;
}

function bump<K extends string>(m: Partial<Record<K, number>>, k: K): void {
  m[k] = (m[k] ?? 0) + 1;
}

function recordError(assetClass: string, message: string): void {
  const c = countersFor(assetClass);
  c.lastError = message;
  c.lastErrorAt = new Date().toISOString();
}

function skip(assetClass: string, reason: DivergenceSkipReason, detail = ''): void {
  bump(countersFor(assetClass).skipsByReason, reason);
  console.log(`[B8.2][divergence][SKIP] class=${assetClass} reason=${reason}${detail}`);
}

function pruneRolling(nowMs: number): void {
  while (_samples.length > 0 && _samples[0].atMs < nowMs - ROLLING_WINDOW_MS) {
    _samples.shift();
  }
}

/**
 * The input guard, in a FIXED order so a skip's reason never depends on which
 * check happened to run first. Returns every condition that held and the one
 * skip reason (null ⇒ evaluate). `atr_missing` is a condition, never a skip.
 */
export function classifyOpenInputs(input: Pick<OpenSeamInput, 'entryPrice' | 'liquidityUsd' | 'atr'>): {
  conditions: DivergenceGuardCondition[];
  skipReason: Extract<DivergenceSkipReason, 'entry_price_invalid' | 'liquidity_absent' | 'atr_invalid'> | null;
} {
  const conditions: DivergenceGuardCondition[] = [];
  if (!(input.entryPrice > 0)) conditions.push('entry_price_invalid');
  if (!(input.liquidityUsd > 0)) conditions.push('liquidity_absent');
  if (input.atr === undefined) conditions.push('atr_missing');
  else if (!Number.isFinite(input.atr) || input.atr < 0) conditions.push('atr_invalid');
  const order = ['entry_price_invalid', 'liquidity_absent', 'atr_invalid'] as const;
  const skipReason = order.find((r) => conditions.includes(r)) ?? null;
  return { conditions, skipReason };
}

/** Per-class observability: read by GET /api/diagnostics/friction-divergence. */
export function getDivergenceStats(): DivergenceStats {
  const now = Date.now();
  pruneRolling(now);
  const classes = new Set<string>([..._counters.keys(), ..._samples.map((s) => s.assetClass)]);
  const byClass: Record<string, DivergenceClassStats> = {};
  for (const assetClass of classes) {
    const mine = _samples.filter((s) => s.assetClass === assetClass);
    const bps = mine.filter((s) => s.impactMeasured).map((s) => s.divergenceBps).sort((a, b) => a - b);
    const c = countersFor(assetClass);
    byClass[assetClass] = {
      rolling24hCount: mine.length,
      rolling24hImpactMeasuredCount: bps.length,
      rolling24hMedianBps: bps.length ? bps[Math.floor(bps.length / 2)] : null,
      rolling24hMaxBps: bps.length ? bps[bps.length - 1] : null,
      minNotionalSplits24h: mine.filter((s) => s.minNotionalSplit).length,
      skipsByReason: { ...c.skipsByReason },
      conditionsSeen: { ...c.conditionsSeen },
      flagsByReason: { ...c.flagsByReason },
      evalErrors: c.evalErrors,
      lastError: c.lastError,
      lastErrorAt: c.lastErrorAt,
    };
  }
  return { windowMs: ROLLING_WINDOW_MS, countersSince: COUNTERS_SINCE, byClass };
}

/** Test-only: clear the module state between cases. */
export function __resetDivergenceStateForTests(): void {
  _samples.length = 0;
  _counters.clear();
}

/**
 * Evaluate friction divergence for one paper open; executes the auto re-anchor
 * when a bound is breached outside the cooldown. NEVER throws.
 */
export async function evaluateDivergenceAtOpen(input: OpenSeamInput): Promise<void> {
  const assetClass = input.assetClass;
  try {
    if (input.mode !== 'paper') return; // live has no paper-vs-live divergence by definition

    // ── knobs (warmed module; per-class rows seeded by the B8.2 migration). A
    // missing row throws: an error, not a skip (knob_missing).
    const key = { exchange: 'kraken', assetClass, strategy: '*', regime: '*' };
    const maxDivergenceBps = getCachedNumberRequired('friction_divergence', 'max_divergence_bps', key);
    const minNotionalDeltaMax = getCachedNumberRequired('friction_divergence', 'min_notional_delta_max', key);
    const minReanchorIntervalMs = getCachedNumberRequired('friction_divergence', 'min_reanchor_interval_ms', key);
    const impactK = getCachedNumberRequired('friction_divergence', 'impact_k', key);

    // ── balances: paper = persisted anchor state; live = 60s-cached Kraken mirror
    const { getAnchorState, getLastAnchorAt, reanchorToLive } = await import('./portfolio-anchor-service.js');
    const anchorState = await getAnchorState('paper');
    if (!anchorState) {
      skip(assetClass, 'paper_anchor_missing');
      return; // no paper anchor row — nothing to compare
    }
    if (!(anchorState.balance > 0)) {
      skip(assetClass, 'paper_anchor_nonpositive');
      return; // no trustworthy paper balance — the open path's own guards govern
    }

    let liveBalance: number;
    try {
      const { getKrakenMirrorBalance } = await import('./kraken-mirror-balance.js');
      liveBalance = (await getKrakenMirrorBalance()).mirrorBalanceUsd;
    } catch (mirrorErr: any) {
      // A Kraken outage never affects the open path — divergence is simply not
      // evaluable this open. Counted, logged, not thrown.
      recordError(assetClass, `mirror unavailable: ${mirrorErr?.message ?? mirrorErr}`);
      skip(assetClass, 'mirror_unavailable');
      return;
    }
    if (!(liveBalance > 0)) {
      skip(assetClass, 'live_balance_zero');
      return; // empty live account — a divergence vs $0 is not meaningful
    }

    // ── the two order sizes (same risk%, only the balance differs)
    const qPaper = input.paperNotionalUsd;
    const qLive = qPaper * (liveBalance / anchorState.balance);

    // ── input guard (fixed order; every condition that held is counted)
    const counters = countersFor(assetClass);
    const { conditions, skipReason } = classifyOpenInputs(input);
    for (const cond of conditions) bump(counters.conditionsSeen, cond);
    if (skipReason) {
      skip(assetClass, skipReason, conditions.length > 1 ? ` conditions=${conditions.join(',')}` : '');
      return;
    }
    const impactMeasured = input.atr !== undefined;
    if (!impactMeasured) bump(counters.flagsByReason, 'atr_missing');
    // sigma 0 for a missing ATR: both legs cost the same, so the divergence is 0
    // and the knob validation inside computeDivergence still runs as before.
    const sigmaBps = impactMeasured ? ((input.atr as number) / input.entryPrice) * 10_000 : 0;

    // spreadHalfBps = 0: the spread term is identical for both legs and cancels
    // in the divergence subtraction — only the sqrt-impact term differentiates.
    const result = computeDivergence({
      paperOrderNotionalUsd: qPaper,
      liveOrderNotionalUsd: qLive,
      spreadHalfBps: 0,
      sigmaBps,
      k: impactK,
      liquidityNotionalUsd: input.liquidityUsd,
    });

    // ── discrete min-notional leg: does the LPCP floor bind differently?
    let minNotionalSplit = false;
    let floorUsed: number | null = null;
    let floorReadAt: string | null = null;
    let floorFlag: DivergenceFlagReason | null = null;
    try {
      const { storage } = await import('../storage');
      const g2 = await storage.getGuardrailsV2({ mode: 'paper' });
      floorReadAt = new Date().toISOString();
      if (!g2) {
        floorFlag = 'floor_absent';
      } else {
        // The reason comes from the branch, not from the schema (the column is notNull
        // with a default, so `floor_unparseable` should never fire; if it does, it is
        // named instead of reading as a clean no-split — Langston, A4.3 note (b)).
        const floor = Number.parseFloat(String((g2 as any).lowPriceMinPositionNotional ?? ''));
        if (!Number.isFinite(floor)) {
          floorFlag = 'floor_unparseable';
        } else if (floor > 0) {
          floorUsed = floor;
          minNotionalSplit = (qPaper < floor) !== (qLive < floor);
        } else {
          floorFlag = 'floor_nonpositive';
        }
      }
    } catch (floorErr: any) {
      floorFlag = 'floor_read_failed';
      recordError(assetClass, `floor read failed: ${floorErr?.message ?? floorErr}`);
    }
    if (floorFlag) bump(counters.flagsByReason, floorFlag);

    const now = Date.now();
    pruneRolling(now);
    _samples.push({ atMs: now, assetClass, divergenceBps: result.divergenceBps, impactMeasured, minNotionalSplit });
    const splits24h = _samples.filter((s) => s.assetClass === assetClass && s.minNotionalSplit).length;

    console.log(
      `[B8.2][divergence][EVAL] class=${assetClass} divergenceBps=${result.divergenceBps.toFixed(2)} ` +
      `impactMeasured=${impactMeasured} floor=${floorUsed ?? 'none'} floorReadAt=${floorReadAt ?? 'none'} ` +
      `split=${minNotionalSplit} splits24h=${splits24h}${floorFlag ? ` floorFlag=${floorFlag}` : ''}`
    );

    const lastAnchorAt = await getLastAnchorAt('paper');
    const msSinceLastAnchor = lastAnchorAt ? now - lastAnchorAt.getTime() : Number.POSITIVE_INFINITY;

    const trigger = evaluateReanchorTrigger({
      divergenceBps: result.divergenceBps,
      minNotionalDelta: splits24h,
      maxDivergenceBps,
      minNotionalDeltaMax,
      msSinceLastAnchor,
      minReanchorIntervalMs,
    });

    if (trigger.suppressedByCooldown) {
      console.log(
        `[B8.2][divergence] breach (${trigger.breach}) suppressed by cooldown — ` +
        `${(msSinceLastAnchor / 3_600_000).toFixed(1)}h since last anchor < ${(minReanchorIntervalMs / 3_600_000).toFixed(1)}h`
      );
      return;
    }
    if (!trigger.triggered) return;

    console.log(
      `[B8.2][divergence] AUTO RE-ANCHOR (${trigger.breach}): class=${assetClass} divergence=${result.divergenceBps.toFixed(2)}bps ` +
      `(paper $${anchorState.balance.toFixed(2)} vs live $${liveBalance.toFixed(2)}), splits24h=${splits24h}`
    );
    await reanchorToLive('paper', 'auto_divergence', {
      divergenceBps: result.divergenceBps,
      minNotionalDelta: splits24h,
    });
  } catch (err: any) {
    const message = err?.message ?? String(err);
    countersFor(assetClass).evalErrors++;
    recordError(assetClass, message);
    console.error(`[B8.2][divergence] evaluation error (open path unaffected): class=${assetClass} ${message}`);
  }
}
