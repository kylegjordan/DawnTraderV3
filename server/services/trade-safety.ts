/**
 * Phase 8.8.3-H4: Trade Safety Service
 * 
 * All pre-trade risk checks are driven by guardrails_v2 values.
 * No hidden risk rules - everything is visible in the Guardrails tab.
 * 
 * This replaces the legacy RiskManager class with transparent,
 * guardrail-driven helper functions.
 */

import { storage } from '../storage';
import { TradingSettings, ActiveOpenPosition, Trade } from '@shared/schema';
import type { AssetClass } from '../../shared/asset-classes.js';
import { 
  buildSettingsFromGuardrails as _buildSettingsFromGuardrails, 
  getMoneyHeld,
  MoneyHeldUnavailable,
} from './guardrail-settings';
import { bufferedTradeNotional, getMaxPositionBufferFactor } from './active-position-sizing.js';
import { fxConversionService } from './fx-conversion-service.js';
import { marketDataService } from './market-data';
import { aj16Diagnostic } from './aj16-rtb-diagnostic';
import { aj19Diagnostic } from './aj19-max-position-diagnostic';
import { b4Diagnostics } from './b4-diagnostics.js';
import { b5SizingAudit } from './b5-sizing-audit.js';
import { i1RtbDiagnostics } from './i1-rtb-diagnostics-service.js';
import { rtbMetricsService } from './rtb-metrics-service.js';
import { getGlobalActiveEngineManager } from './active-engine-service.js';
import { isCorrelatedExposure, riskConcentrationAnalyzer } from './risk-concentration.js';
import { getCachedNumberRequired } from './module-constants-service.js';

// B72.1 (2026-05-05): guardrail_defaults — fallback values used when the
// guardrails_v2 settings row is missing or fields are unset. These do NOT
// override explicit settings; they only paper over a cold/empty settings
// table. Promoted to module_constants so operators can tune defaults without
// a redeploy. Pre-existing fallback path (LOW-risk).
const _GUARDRAIL_DEFAULTS_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' };
function getDefaultMaxTotalExposurePct(): number {
  // Stored as a 0–1 ratio (0.25 == 25%). Callers convert to whatever scale they need.
  return getCachedNumberRequired('guardrail_defaults', 'default_max_total_exposure_pct', _GUARDRAIL_DEFAULTS_KEY);
}

export const buildSettingsFromGuardrails = _buildSettingsFromGuardrails;

export interface TradeCandidate {
  symbol: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  strategy: string;
  atr?: number;
  // AJ10.1: Pre-computed notional from position sizing (P2 stage)
  // When provided, MAX_POSITION check trusts this value instead of recalculating
  preComputedNotional?: number;
  // Phase 8.8.4-A: SLAL lifecycle tracking ID
  signalId?: string;
  // B-SIZING-DEC-RESTORE 2b (#1093): the signal's asset class, so the symbol cooldown matches the right instrument
  // (DASH/USD is both the Dash coin and DoorDash). Absent = the cooldown matches the symbol in any class (stricter).
  assetClass?: AssetClass;
}

export type TradeSafetyResultCode = 
  | 'KILL_SWITCH'
  | 'NO_STOP_LOSS'
  | 'INVALID_STOP_LOSS'
  | 'POSITION_LIMIT'
  | 'COOLDOWN'
  | 'MAX_POSITION'
  | 'LPCP_LOW_PRICE'
  | 'LPCP_MIN_NOTIONAL'
  | 'FX_CONVERSION_FAILED'
  | 'PORTFOLIO_RISK'
  | 'INSUFFICIENT_BALANCE'
  | 'MAX_EXPOSURE'
  | 'MAX_TOTAL_EXPOSURE'
  | 'ENGINE_STOPPING' // Phase 8.8.3-I2: Block during hard stop
  | 'CORRELATION_EXPOSURE' // Directive 9.4: Covariance Guard
  | 'GUARDRAIL_READ_FAIL' // P19-B8.8: blocking check refused — guardrail input unreadable (fail-closed, no substitution)
  | 'MONEY_HELD_UNAVAILABLE'; // B-BALANCE-SESSION-PAIRING: the money-held figure refused (getMoneyHeld), so the check cannot be computed

export type TradeSafetyResult = 
  | { ok: true }
  | { ok: false; code: TradeSafetyResultCode; reason: string };

export interface ActivePosition {
  symbol: string;
  quantity: string;
  entryPrice: string;
  avgPrice?: string;
}

/**
 * Phase 8.8.3-H4: Get active positions from correct table based on trading mode
 * Live mode: reads from trades table
 * Paper mode: reads from active_open_positions table
 */
export async function getActivePositions(mode: 'live' | 'paper'): Promise<ActivePosition[]> {
  if (mode === 'paper') {
    const paperPositions = await storage.getActiveOpenPositions('paper');
    return paperPositions.map(p => ({
      symbol: p.symbol,
      quantity: p.quantity,
      entryPrice: p.avgPrice,
      avgPrice: p.avgPrice,
    }));
  } else {
    const activeTrades = await storage.getActiveTrades('live');
    return activeTrades.map(t => ({
      symbol: t.symbol,
      quantity: t.quantity,
      entryPrice: t.entryPrice,
    }));
  }
}

/**
 * Normalize symbol for comparison (handles Kraken variants)
 */
export function normalizeSymbol(symbol: string): string {
  let normalized = symbol.replace(/^[XZ]+/, '');
  normalized = normalized.replace(/\/USD|USD|ZUSD|\/ZUSD/g, '');
  if (normalized === 'BT') {
    normalized = 'BTC';
  }
  return normalized;
}

/**
 * Check 1: Kill Switch
 * Guardrail: killSwitchTripped (boolean)
 * Phase 8.8.3-H7: Added audit logging to align with SafetyGuardrails event structure
 */
export function checkKillSwitch(settings: TradingSettings, mode: 'paper' | 'live' = 'paper', symbol?: string): TradeSafetyResult {
  if ((settings as any).killSwitchTripped) {
    console.log(`[8.8.3-H7][KILL_SWITCH_BLOCKED] {mode:"${mode}", symbol:"${symbol || 'unknown'}", source:"trade-safety", reason:"kill_switch_tripped"}`);
    return {
      ok: false,
      code: 'KILL_SWITCH',
      reason: 'Trading stopped due to Kill Switch activation. Resume trading to continue.'
    };
  }
  return { ok: true };
}

/**
 * Check 2: Stop-Loss Required
 * Every trade must have a valid stop-loss below entry price
 */
export function checkStopLossRequired(trade: TradeCandidate): TradeSafetyResult {
  if (!trade.stopPrice || trade.stopPrice === 0) {
    return {
      ok: false,
      code: 'NO_STOP_LOSS',
      reason: 'Stop-loss is required for all trades'
    };
  }

  if (trade.stopPrice >= trade.entryPrice) {
    return {
      ok: false,
      code: 'INVALID_STOP_LOSS',
      reason: 'Stop-loss must be below entry price for long positions'
    };
  }

  return { ok: true };
}

/**
 * Check 3: Max 1 Position Per Asset
 * Prevents multiple simultaneous positions in the same asset
 */
async function checkMaxPositionsPerAsset(
  mode: 'live' | 'paper',
  trade: TradeCandidate
): Promise<TradeSafetyResult> {
  console.log(`[8.8.3-H4][GUARDRAIL_CHECK] max_positions_per_asset {symbol:${trade.symbol}, mode:${mode}}`);
  
  const activePositions = await getActivePositions(mode);
  const normalizedSymbol = normalizeSymbol(trade.symbol);

  if (assetPositionConflict(activePositions, trade.symbol)) {
    console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:POSITION_LIMIT, symbol:${trade.symbol}, existing:true`);
    return {
      ok: false,
      code: 'POSITION_LIMIT',
      reason: `Already have an open position in ${normalizedSymbol}. Max 1 position per asset allowed.`
    };
  }

  return { ok: true };
}

/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, pre-audit §8.2/P5) — the PREDICATE of check 3, hoisted so the RTB pre-claim gate
 * asks the same question without the orchestrator's counters. True when an open position already holds this asset.
 */
export function assetPositionConflict(positions: readonly ActivePosition[], symbol: string): boolean {
  const normalizedSymbol = normalizeSymbol(symbol);
  return positions.some(pos => normalizeSymbol(pos.symbol) === normalizedSymbol);
}

/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, P5) — the PREDICATE of check 4. `cooldownMinutes` null/undefined/0 = no cooldown;
 * `lastClosedAtMs` null = the symbol has never closed. Pure; the caller owns the reads and the diagnostics.
 */
export type CooldownVerdict =
  | { ok: true }
  | { ok: false; remainingMinutes: number; remainingSeconds: number };

export function evaluateCooldown(
  cooldownMinutes: number | null | undefined,
  lastClosedAtMs: number | null,
  nowMs: number,
): CooldownVerdict {
  if (cooldownMinutes === null || cooldownMinutes === undefined || cooldownMinutes === 0) return { ok: true };
  if (lastClosedAtMs === null) return { ok: true };
  const minutesSinceLastTrade = (nowMs - lastClosedAtMs) / (1000 * 60);
  if (minutesSinceLastTrade < cooldownMinutes) {
    return {
      ok: false,
      remainingMinutes: Math.ceil(cooldownMinutes - minutesSinceLastTrade),
      remainingSeconds: Math.ceil((cooldownMinutes - minutesSinceLastTrade) * 60),
    };
  }
  return { ok: true };
}

/**
 * Check 4: Symbol Cooldown Period
 * Guardrail: symbolCooldownMinutes (number)
 * Prevents trading the same symbol within specified cooldown period
 * 
 * [9.7] Migrated to guardrails_v2 – legacy dollar fields removed
 */
async function checkSymbolCooldown(
  mode: 'live' | 'paper',
  trade: TradeCandidate
): Promise<TradeSafetyResult> {
  console.log(`[8.8.3-H4][GUARDRAIL_CHECK] cooldown {symbol:${trade.symbol}, mode:${mode}}`);
  const cycleId = aj16Diagnostic.getCycleId();
  
  try {
    // [9.7] Use guardrails_v2 instead of legacy guardrails table
    const guardrails = await storage.getGuardrailsV2({ mode });
    if (!guardrails || guardrails.symbolCooldownMinutes === null || guardrails.symbolCooldownMinutes === undefined) {
      // [AJ16.2] Log cooldown check - no guardrail configured
      aj16Diagnostic.logCooldownCheck({
        cycleId,
        symbol: trade.symbol,
        internalCooldown: false,
        guardrailCooldown: false,
        cooldownRemaining: 0
      });
      return { ok: true };
    }

    const cooldownMinutes = guardrails.symbolCooldownMinutes;
    if (cooldownMinutes === 0) {
      // [AJ16.2] Log cooldown check - cooldown disabled
      aj16Diagnostic.logCooldownCheck({
        cycleId,
        symbol: trade.symbol,
        internalCooldown: false,
        guardrailCooldown: false,
        cooldownRemaining: 0
      });
      return { ok: true };
    }

    // P19-B6.5b (F3 / audit H16): active closes write to closed_trades, NOT the legacy `trades` table — reading
    // getTrades() made this cooldown a SILENT NO-OP (it always found zero closes → ok:true). B6.5b re-pointed PAPER
    // and left LIVE on the legacy read "until the Phase-21 live path is built". B-SIZING-DEC-RESTORE 2d (#1094): the
    // active engine writes live closes to closed_trades too (`createClosedTrade(this.mode, …)`), so BOTH modes read
    // the one exact lookup — live's legacy read found nothing, always, and would have at go-live.
    // B-SIZING-DEC-RESTORE 2b (#1093): EXACT symbol + asset class. This read used getClosedTradesPaginated's SUBSTRING
    // filter (the search box's), so C/USD matched LTC/USD and a Dash-coin close could pause DoorDash. Measured over
    // 09-16..09-29: all 77 cooldown blocks had the symbol's own close, so on that history this changes nothing; it can
    // only ever make the cooldown less strict, never more.
    if (!trade.assetClass) {
      console.warn(`[B-SIZING-DEC-RESTORE][COOLDOWN_CLASS_UNKNOWN] ${trade.symbol}: no asset class on the trade — matching the symbol in any class (stricter)`);
    }
    const closedAt = await storage.getLastClosedAtForSymbol(mode, trade.symbol, trade.assetClass ?? null);
    const lastTradeTime: number | null = closedAt ? closedAt.getTime() : null;

    if (lastTradeTime === null) {
      // [AJ16.2] Log cooldown check - no previous closed trade for this symbol
      aj16Diagnostic.logCooldownCheck({
        cycleId,
        symbol: trade.symbol,
        internalCooldown: false,
        guardrailCooldown: false,
        cooldownRemaining: 0
      });
      return { ok: true };
    }

    const cooldown = evaluateCooldown(cooldownMinutes, lastTradeTime, Date.now());

    if (!cooldown.ok) {
      const { remainingMinutes, remainingSeconds } = cooldown;
      console.warn(`[8.8.3-H4][GUARDRAIL_BLOCK] code:COOLDOWN, symbol:${trade.symbol}, remaining:${remainingMinutes}min`);
      
      // [AJ16.2] Log cooldown block
      aj16Diagnostic.logCooldownCheck({
        cycleId,
        symbol: trade.symbol,
        internalCooldown: false,
        guardrailCooldown: true,
        cooldownRemaining: remainingSeconds,
        lastTradeTime: new Date(lastTradeTime)
      });
      aj16Diagnostic.logGuardrailBlock(cycleId, trade.symbol, 'COOLDOWN', `${remainingMinutes} minutes remaining`);
      
      return {
        ok: false,
        code: 'COOLDOWN',
        reason: `Symbol ${trade.symbol} is in cooldown period. ${remainingMinutes} minute(s) remaining.`
      };
    }

    // [AJ16.2] Log cooldown check passed
    aj16Diagnostic.logCooldownCheck({
      cycleId,
      symbol: trade.symbol,
      internalCooldown: false,
      guardrailCooldown: false,
      cooldownRemaining: 0,
      lastTradeTime: new Date(lastTradeTime)
    });

    return { ok: true };
  } catch (error) {
    // ⛔ B-GUARDRAIL-FAIL-CLOSED (#1081) — A CHECK THAT THROWS COULD NOT VERIFY ITS LIMIT, SO IT REFUSES.
    // This returned `{ ok: true }` since the Replit-era consolidation (`fced92cec`, 2025-12-01): a cooldown that
    // errored was treated as satisfied. `GUARDRAIL_READ_FAIL` is the code `P19-B8.8` defined for exactly this state
    // (`:79`, "guardrail input unreadable, fail-closed"); the log line keeps the old tag so existing greps still find it.
    const _msg = error instanceof Error ? error.message : String(error);
    console.error(`[8.8.3-H4] Error checking cooldown: [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=COOLDOWN mode=${mode}] ${trade.symbol}: ${_msg} — refusing, the cooldown cannot be verified`, error);
    return {
      ok: false,
      code: 'GUARDRAIL_READ_FAIL',
      reason: 'cooldown check failed — the cooldown cannot be verified, refusing',
    };
  }
}

/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, P5/P8, scope C4) — the PREDICATE of check 5. Inputs are already validated (money
 * held > 0, max position % > 0, position value > 0). `portfolioMismatchDetected` is computed HERE, outside the AJ19
 * diagnostic gate: inside the gate it published a structural zero whenever the diagnostic was off (scope C4), and the
 * RTB pre-claim gate counts it for P7. Its meaning is unchanged: the money held differs by more than 5% from the money
 * held implied by the pre-sized notional (notional ÷ max position % × 100).
 */
export interface PositionSizeVerdict {
  wouldBlock: boolean;
  positionPercent: number;
  maxPositionValue: number;
  portfolioMismatchDetected: boolean;
}

export function positionSizeVerdict(
  moneyHeld: number,
  maxPositionPercent: number,
  positionValue: number,
  preComputedNotional?: number,
): PositionSizeVerdict {
  const maxPositionValue = (moneyHeld * maxPositionPercent) / 100;
  const positionPercent = (positionValue / moneyHeld) * 100;
  const p2Notional = preComputedNotional || undefined;
  const estimatedP2PortfolioValue = p2Notional && maxPositionPercent > 0 ? (p2Notional / maxPositionPercent) * 100 : undefined;
  const portfolioMismatchDetected = estimatedP2PortfolioValue !== undefined &&
    Math.abs(moneyHeld - estimatedP2PortfolioValue) / moneyHeld > 0.05;
  return { wouldBlock: positionPercent > maxPositionPercent, positionPercent, maxPositionValue, portfolioMismatchDetected };
}

/**
 * Check 5: Position Size Cap
 * Guardrail: maxPositionPercentPct (number)
 * Prevents oversized positions as a percentage of portfolio
 * 
 * Phase 8.8.3-J7: Removed hardcoded $50k fallback. (J7 also SKIPPED this check when portfolioValue was missing;
 * B-BALANCE-SESSION-PAIRING replaced that skip: the value is the money held, and a missing one now REFUSES below.)
 * 
 * Phase 8.8.3-AJ10.1: TRUST PRE-SIZED SIGNALS
 * When trade.preComputedNotional is provided from P2 sizing, use it directly
 * instead of recalculating. This prevents MAX_POSITION blocks on properly-sized trades
 * due to price drift between sizing and execution.
 * 
 * Phase 8.8.3-AJ19: Added diagnostic logging and dry-run mode support
 */
async function checkPositionSizeCap(
  mode: 'live' | 'paper',
  trade: TradeCandidate,
  settings: TradingSettings,
  cycleId?: string
): Promise<TradeSafetyResult> {
  // B-BALANCE-SESSION-PAIRING (#618 leg 1, pre-audit A2/P3): this check used to SKIP (`ok: true`) on a missing or
  // non-positive portfolioValue (J7, "sizing already done at P2"), so a DB fault passed the position-size cap. The value is
  // the MONEY HELD now, and it is null exactly when `getMoneyHeld` refused (it never returns a non-positive number) —
  // a BLOCKING check refuses on it instead of passing. No `|| '0'` coercion: null stays null.
  const rawPortfolioValue = settings.portfolioValue == null ? Number.NaN : parseFloat(String(settings.portfolioValue));
  if (!Number.isFinite(rawPortfolioValue) || rawPortfolioValue <= 0) {
    console.error(`[B-BALANCE-SESSION-PAIRING][GUARDRAIL_BLOCK check=MAX_POSITION mode=${mode}] money held unavailable (portfolioValue=${String(settings.portfolioValue)}) — refusing, the position-size cap cannot be computed`);
    return {
      ok: false,
      code: 'MONEY_HELD_UNAVAILABLE',
      reason: 'money held unavailable — the position-size cap cannot be computed, refusing',
    };
  }
  
  const portfolioValue = rawPortfolioValue;
  // P19-B8.8: the || '10.00' substitution is GONE — a BLOCKING safety check may
  // never pass on a swallowed NaN. Unreadable cap → refuse the trade loudly
  // (fail-closed), never verify against a fabricated limit.
  const maxPositionPercent = parseFloat(String((settings as any).maxPositionPercent));
  if (!Number.isFinite(maxPositionPercent) || maxPositionPercent <= 0) {
    console.error(`[P19-B8.8][GUARDRAIL_READ_FAIL check=POSITION_SIZE_CAP mode=${mode}] maxPositionPercent unreadable (raw=${String((settings as any).maxPositionPercent)}) — refusing trade, no fallback substitution`);
    return {
      ok: false,
      code: 'GUARDRAIL_READ_FAIL',
      reason: 'maxPositionPercent unreadable — position size cap cannot be verified',
    };
  }
  // AJ10.1: Trust pre-computed notional from P2 sizing if available
  // This is the canonical value calculated by active-position-sizing.ts
  let positionValue: number;
  let sizingSource: string;
  const preComputedNotionalMissing = trade.preComputedNotional === undefined || 
    !Number.isFinite(trade.preComputedNotional) || 
    trade.preComputedNotional <= 0;
  
  if (!preComputedNotionalMissing) {
    // Use the pre-sized value - this was already calculated with the 3% buffer in active-position-sizing.ts
    positionValue = trade.preComputedNotional!;
    sizingSource = 'pre-sized (P2)';
    console.log(`[AJ10.1][TRUST_PRESIZED] Using pre-computed notional=$${positionValue.toFixed(2)} for ${trade.symbol}`);
  } else {
    // ⛔ B-SIZING-DEC-RESTORE increment 2c (PRE_AUDIT §17 P-4): an unsized candidate is checked at the size the sizer
    // WOULD give it — the ONE fixed-notional formula (`bufferedTradeNotional`) — never re-derived as risk % ÷ stop
    // distance (the retired Portfolio Risk per Trade, which fell to a '4' literal). The callers that arrive here without
    // a notional are the legacy TradingEngine (sprint row 79) and the pre-execution validator; the active engine always
    // passes one. Pre-covariance and pre-pattern-cap, so it checks the largest size the sizer could give. An unreadable
    // exposure budget refuses, exactly like the cap above.
    const maxTotalExposurePct = parseFloat(String((settings as any).maxTotalExposurePct));
    if (!Number.isFinite(maxTotalExposurePct) || maxTotalExposurePct <= 0) {
      console.error(`[B-SIZING-DEC-RESTORE][GUARDRAIL_READ_FAIL check=POSITION_SIZE_CAP mode=${mode}] maxTotalExposurePct unreadable (raw=${String((settings as any).maxTotalExposurePct)}) — refusing trade, no fallback substitution`);
      return {
        ok: false,
        code: 'GUARDRAIL_READ_FAIL',
        reason: 'maxTotalExposurePct unreadable — an unsized candidate cannot be sized to check the cap',
      };
    }
    positionValue = bufferedTradeNotional(portfolioValue, maxTotalExposurePct, maxPositionPercent);
    sizingSource = 'fixed-notional (unsized candidate)';
    console.log(`[AJ10.1][UNSIZED_CANDIDATE] No pre-sized value for ${trade.symbol}, checked at the fixed-notional size $${positionValue.toFixed(2)}`);
  }
  
  const { wouldBlock, positionPercent, maxPositionValue, portfolioMismatchDetected } =
    positionSizeVerdict(portfolioValue, maxPositionPercent, positionValue, trade.preComputedNotional);

  console.log(`[8.8.3-H4][GUARDRAIL_CHECK] position_size_cap: ${positionPercent.toFixed(1)}% of portfolio ($${portfolioValue.toFixed(2)}), max=${maxPositionPercent}%, source=${sizingSource}`);

  // [B4] Log MAX_POSITION check for diagnostics
  b4Diagnostics.logMaxPositionCheck({
    symbol: trade.symbol,
    strategy: trade.strategy,
    entry_price: trade.entryPrice,
    portfolio_balance: portfolioValue,
    max_single_position_allowed: maxPositionValue,
    max_total_exposure_allowed: portfolioValue * getDefaultMaxTotalExposurePct(), // B72.1: from guardrail_defaults.default_max_total_exposure_pct
    current_total_exposure: 0, // Would need open positions to calculate
    calculated_quantity: trade.preComputedNotional ? trade.preComputedNotional / trade.entryPrice : 0,
    calculated_notional: positionValue,
    // B-RTB-PROMOTION-RETRY-STORM scope C6: the `* 0.97` literal is gone — the buffer is the sizer's own DB value.
    buffered_max_notional: maxPositionValue * getMaxPositionBufferFactor(),
    block_reason: wouldBlock ? 'MAX_POSITION' : 'PASS'
  });

  // AJ19: Log diagnostic entry with P2 data from trade candidate
  if (aj19Diagnostic.isActive()) {
    // Extract P2 sizing data if available from trade metadata
    const p2Notional = trade.preComputedNotional || undefined;
    // The mismatch flag is computed by `positionSizeVerdict` above, outside this gate (scope C4).
    aj19Diagnostic.logCheck({
      cycleId: cycleId || 'unknown',
      symbol: trade.symbol,
      strategy: trade.strategy,
      // P2 Sizing Data (from trade candidate's preComputedNotional)
      p2Notional: p2Notional,
      p2SizingSource: p2Notional ? 'preComputedNotional' : undefined,
      // P3 Guardrail Check Data
      p3PortfolioValue: portfolioValue,
      p3MaxPositionPct: maxPositionPercent,
      p3MaxPositionValue: maxPositionValue,
      p3PositionValue: positionValue,
      p3PositionPct: positionPercent,
      p3SizingSource: sizingSource,
      p3Result: wouldBlock ? 'BLOCK_MAX_POSITION' : 'PASS',
      p3BlockReason: wouldBlock ? `${positionPercent.toFixed(1)}% > ${maxPositionPercent}%` : undefined,
      // Diagnostic Flags
      portfolioValueMismatch: portfolioMismatchDetected,
      preComputedNotionalMissing,
      wouldPassWithoutCheck: true // This trade would pass if MAX_POSITION was disabled
    });
  }

  if (wouldBlock) {
    // AJ10.5: Diagnostic logging for MAX_POSITION blocks
    console.warn(`[AJ10.5][MAX_POSITION_BLOCK] ${new Date().toISOString()} | symbol=${trade.symbol} | strategy=${trade.strategy} | estimatedValue=$${positionValue.toFixed(2)} | allowedMax=$${maxPositionValue.toFixed(2)} | maxPct=${maxPositionPercent}% | sizingSource=${sizingSource}`);
    
    // AJ19: Dry-run mode - log but don't block
    if (aj19Diagnostic.isDryRunMode()) {
      console.log(`[AJ19][DRY_RUN] MAX_POSITION would block ${trade.symbol} but dry-run mode is enabled - ALLOWING`);
      return { ok: true };
    }
    
    return {
      ok: false,
      code: 'MAX_POSITION',
      reason: `Position size (${positionPercent.toFixed(1)}% = $${positionValue.toFixed(2)}) exceeds ${maxPositionPercent}% portfolio limit ($${maxPositionValue.toFixed(2)})`
    };
  }

  return { ok: true };
}

/**
 * Check 6: Low-Priced Coin Protection (LPCP)
 * 
 * Phase 8.8.3-AJ8: LPCP is now DORMANT.
 * - No LPCP logic runs during sizing or execution
 * - No LPCP block reasons triggered
 * - No LPCP thresholds evaluated
 * - LPCP guardrail fields remain persisted for future phases
 * 
 * Original Guardrails (preserved for future use):
 * - lpcpLowPriceThresholdUsd (number)
 * - lpcpMinStopAtrMultiple (number) 
 * - lpcpMinNotionalUsd (number)
 * 
 * This function structure is kept intact for future re-enablement.
 * @returns Always returns { ok: true } - no blocking
 */
async function checkLowPricedCoinProtection(
  mode: 'live' | 'paper',
  trade: TradeCandidate,
  settings: TradingSettings
): Promise<TradeSafetyResult> {
  // Phase 8.8.3-AJ8: LPCP is DORMANT - always pass, no blocking
  // This allows normal trading to proceed without LPCP interference
  // LPCP guardrail values remain in DB for future phases
  console.log(`[AJ8][LPCP_DORMANT] symbol=${trade.symbol}, price=${trade.entryPrice}, mode=${mode} → PASS (LPCP disabled per AJ8)`);
  return { ok: true };
  
  // ===============================================================
  // DORMANT CODE BELOW - Preserved for future re-enablement
  // Do not delete - will be re-enabled in a future phase
  // P19-B8.8 (RUNNING_ISSUES #518): this block carries the || 0.50/3.0/25.00
  // guardrail re-fallbacks — the exact silent-substitution family B8.8 retired
  // from live code. It has a DATED re-enable-or-delete home (#518, rule-18):
  // if LPCP re-enables, the fallbacks below MUST be replaced with the B8.8
  // fail-closed refusal pattern first; if it doesn't by the #518 deadline,
  // the whole block is deleted per rule 18.
  // ===============================================================
  /*
  try {
    const extSettings = settings as any;
    const threshold = extSettings.lpcpLowPriceThresholdUsd || 0.50;
    const minStopAtrMult = extSettings.lpcpMinStopAtrMultiple || 3.0;
    const minPositionNotional = extSettings.lpcpMinNotionalUsd || 25.00;
    
    const { baseCurrency, quoteCurrency } = fxConversionService.parseSymbol(trade.symbol);
    
    let entryPriceUSD = trade.entryPrice;
    let stopPriceUSD = trade.stopPrice;
    
    if (fxConversionService.requiresConversion(quoteCurrency)) {
      try {
        entryPriceUSD = await fxConversionService.convertToUSD(trade.entryPrice, quoteCurrency);
        stopPriceUSD = await fxConversionService.convertToUSD(trade.stopPrice, quoteCurrency);
      } catch (fxError) {
        return {
          ok: false,
          code: 'FX_CONVERSION_FAILED',
          reason: `FX conversion failed for ${quoteCurrency}. Unable to verify low-priced coin protection.`
        };
      }
    }
    
    if (entryPriceUSD > threshold) {
      return { ok: true };
    }
    
    let atr = trade.atr || 0;
    if (!atr) {
      try {
        const marketData = await marketDataService.getMarketData(baseCurrency) as Record<string, any>;
        const marketDataAtr = marketData?.atr;
        if (marketDataAtr && typeof marketDataAtr === 'number') {
          atr = marketDataAtr;
          if (fxConversionService.requiresConversion(quoteCurrency)) {
            atr = await fxConversionService.convertToUSD(atr, quoteCurrency);
          }
        } else {
          atr = entryPriceUSD * 0.02;
        }
      } catch {
        atr = entryPriceUSD * 0.02;
      }
    }
    
    const strategyStopUSD = Math.abs(entryPriceUSD - stopPriceUSD);
    const atrFloorStopUSD = atr * minStopAtrMult;
    
    const rawPortfolioValue = parseFloat(settings.portfolioValue?.toString() || '0');
    
    if (!Number.isFinite(rawPortfolioValue) || rawPortfolioValue <= 0) {
      return { ok: true };
    }
    
    const portfolioValue = rawPortfolioValue;
    const riskPerTradePct = parseFloat(settings.riskPerTradePct?.toString() || '4');
    const riskAmount = calculateRiskAmount(portfolioValue, riskPerTradePct);
    
    const effectiveStopUSD = Math.max(strategyStopUSD, atrFloorStopUSD);
    const positionSize = effectiveStopUSD > 0 ? riskAmount / effectiveStopUSD : 0;
    const positionNotionalUSD = positionSize * entryPriceUSD;
    
    if (positionNotionalUSD < minPositionNotional) {
      return {
        ok: false,
        code: 'LPCP_MIN_NOTIONAL',
        reason: `Low-priced protection: trade notional ($${positionNotionalUSD.toFixed(2)} USD) below minimum ($${minPositionNotional.toFixed(2)})`
      };
    }
    
    return { ok: true };
    
  } catch (error) {
    return { ok: true };
  }
  */
}

/**
 * Check 7 (Max Open Trades) is RETIRED — B-SIZING-DEC-RESTORE obj-4 (PRE_AUDIT §14 D2). It compared open
 * positions to the `max_open_positions` setting and, when that value was unreadable, silently substituted
 * the `guardrail_defaults` max-open-trades default row (5). The setting is gone; how many can be open is DERIVED
 * from the per-trade share (`deriveSlotCount`), and the cap on committed money is `checkMaxTotalExposure`
 * below (fail-closed). The two agree only at the instant the slot count is derived: over any period in
 * which the pot moves they diverge, and it is the exposure cap that binds (B-RTB-PROMOTION-RETRY-STORM
 * scope OBJ-7; until 2026-12-04 this read "binds at the same point by construction").
 */

/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, P5, pre-audit §8.2 / §12 F4) — the two PREDICATES of check 8, hoisted so the RTB
 * pre-claim gate computes the SAME shared room ("room left in the pot") the exposure check enforces, from the same
 * position reader (a pending maker row in `active_open_positions` consumes room exactly as a filled one does).
 * Pure and silent: each refusal carries the log tag and detail the caller prints, so check 8's log lines are unchanged.
 */
export type ExposureCap =
  | { ok: true; maxTotalExposurePct: number; maxTotalExposureUSD: number }
  | { ok: false; code: 'GUARDRAIL_READ_FAIL'; reason: string; tag: string; detail: string };

export function exposureCap(moneyHeld: number, maxTotalExposurePctRaw: unknown): ExposureCap {
  const maxTotalExposurePct = parseFloat(String(maxTotalExposurePctRaw));
  if (!Number.isFinite(maxTotalExposurePct) || maxTotalExposurePct <= 0) {
    return {
      ok: false,
      code: 'GUARDRAIL_READ_FAIL',
      reason: 'maxTotalExposurePct unreadable — total exposure cap cannot be verified',
      tag: 'P19-B8.8',
      detail: `maxTotalExposurePct unreadable (raw=${String(maxTotalExposurePctRaw)}) — refusing trade, no fallback substitution`,
    };
  }
  return { ok: true, maxTotalExposurePct, maxTotalExposureUSD: moneyHeld * (maxTotalExposurePct / 100) };
}

export type CommittedExposure =
  | { ok: true; currentExposure: number }
  | { ok: false; code: 'GUARDRAIL_READ_FAIL'; reason: string; tag: string; detail: string };

export function committedExposure(positions: readonly ActivePosition[]): CommittedExposure {
  let currentExposure = 0;
  for (const pos of positions) {
    const quantity = pos.quantity == null ? Number.NaN : parseFloat(String(pos.quantity));
    const priceRaw = pos.entryPrice ?? pos.avgPrice;
    const entryPrice = priceRaw == null ? Number.NaN : parseFloat(String(priceRaw));
    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(entryPrice) || entryPrice <= 0) {
      return {
        ok: false,
        code: 'GUARDRAIL_READ_FAIL',
        reason: `open position ${pos.symbol} has an unreadable quantity or price — total exposure cannot be verified`,
        tag: 'B-BALANCE-SESSION-PAIRING',
        detail: `open position ${pos.symbol} has quantity=${String(pos.quantity)} price=${String(priceRaw)} — refusing, exposure cannot be summed`,
      };
    }
    currentExposure += quantity * entryPrice;
  }
  return { ok: true, currentExposure };
}

/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, P9, A-12) — the "about N affordable now" FORECAST the Open Trades card and the
 * metrics strip show beside the guardrail slot count. Built from the SAME predicates the pre-claim gate uses
 * (`exposureCap`, `committedExposure` over `getActivePositions`, and `bufferedTradeNotional` for today's ticket), so the
 * screen cannot disagree with what the engine will try to open.
 *   affordableNow = floor(max(0, room) ÷ today's ticket) + the open count
 * It is a FORECAST, not a limit: a signal that carries its own notional, a price move or a close changes it. Any input
 * that cannot be read (money held refused → null, an unreadable guardrail or position, a ticket that is not positive)
 * returns null, which the screen renders as "unavailable" — never a substituted zero.
 */
export function affordableNowFrom(
  moneyHeldRaw: unknown,
  maxTotalExposurePctRaw: unknown,
  maxPositionPctRaw: unknown,
  positions: readonly ActivePosition[],
  ticketOf: (moneyHeld: number, maxTotalExposurePct: number, maxPositionPct: number) => number = bufferedTradeNotional,
): number | null {
  if (moneyHeldRaw == null) return null;
  const moneyHeld = parseFloat(String(moneyHeldRaw));
  const maxPositionPct = parseFloat(String(maxPositionPctRaw));
  if (!Number.isFinite(moneyHeld) || moneyHeld <= 0 || !Number.isFinite(maxPositionPct) || maxPositionPct <= 0) return null;
  const cap = exposureCap(moneyHeld, maxTotalExposurePctRaw);
  const committed = committedExposure(positions);
  if (!cap.ok || !committed.ok) return null;
  let ticket: number;
  try {
    ticket = ticketOf(moneyHeld, cap.maxTotalExposurePct, maxPositionPct);
  } catch {
    return null;
  }
  if (!Number.isFinite(ticket) || ticket <= 0) return null;
  const room = cap.maxTotalExposureUSD - committed.currentExposure;
  return Math.floor(Math.max(0, room) / ticket) + positions.length;
}

export async function affordableNowForecast(
  mode: 'live' | 'paper',
  settings: { portfolioValue?: unknown; maxTotalExposurePct?: unknown; maxPositionPercent?: unknown },
): Promise<number | null> {
  try {
    const positions = await getActivePositions(mode);
    return affordableNowFrom(settings.portfolioValue, settings.maxTotalExposurePct, settings.maxPositionPercent, positions);
  } catch (err) {
    console.warn(`[B-RTB-PROMOTION-RETRY-STORM][AFFORDABLE_NOW:${mode}] forecast unavailable — ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

/**
 * Check 8: Max Total Portfolio Exposure
 * Guardrail: maxTotalExposurePct (percentage)
 * Phase 8.8.3-B3: Ensures total exposure across all open positions doesn't exceed limit
 */
async function checkMaxTotalExposure(
  mode: 'live' | 'paper',
  trade: TradeCandidate,
  settings: TradingSettings
): Promise<TradeSafetyResult> {
  try {
    // B-BALANCE-SESSION-PAIRING (#618 leg 1, pre-audit P3): the cap is measured against the MONEY HELD (capital at cost),
    // the same basis as the numerator below (committed cash at entry). A refusal blocks with its own code; the catch at the
    // end already refuses any other throw (B-GUARDRAIL-FAIL-CLOSED), so this is the named arm, not the safety net.
    let portfolioBalance: number;
    try {
      portfolioBalance = await getMoneyHeld(mode);
    } catch (e) {
      if (!(e instanceof MoneyHeldUnavailable)) throw e;
      console.error(`[B-BALANCE-SESSION-PAIRING][GUARDRAIL_BLOCK check=MAX_TOTAL_EXPOSURE mode=${mode}] ${trade.symbol}: ${e.reason} — refusing`);
      return { ok: false, code: 'MONEY_HELD_UNAVAILABLE', reason: 'money held unavailable — total exposure cannot be verified, refusing' };
    }
    // P19-B8.8: the B72.1 guardrail_defaults fallback leg is retired — post-B8.8
    // buildSettingsFromGuardrails throws on a missing row and passes the exposure
    // cap raw, so a missing/unreadable field here is a fault. A BLOCKING exposure
    // check may never pass against a substituted cap: refuse loudly (fail-closed).
    const cap = exposureCap(portfolioBalance, (settings as any).maxTotalExposurePct);
    if (!cap.ok) {
      console.error(`[${cap.tag}][GUARDRAIL_READ_FAIL check=MAX_TOTAL_EXPOSURE mode=${mode}] ${cap.detail}`);
      return { ok: false, code: cap.code, reason: cap.reason };
    }
    const { maxTotalExposurePct, maxTotalExposureUSD } = cap;
    
    const activePositions = await getActivePositions(mode);
    
    // B-BALANCE-SESSION-PAIRING (pre-audit P4, Langston notes 2-3): the two silent defaults are gone. A position with a
    // missing or non-positive quantity or price used to count as ZERO exposure (`|| '0'`) — it now REFUSES. A trade with no
    // computed notional used to count as ONE share (`* 1`); it is now checked at the size the sizer WOULD give it, the
    // fixed-notional formula — the SAME rule the position-size cap above already applies to an unsized candidate
    // (B-SIZING-DEC-RESTORE increment 2c), so the two checks no longer disagree about one candidate's size.
    // Reachability (measured at Step 3): the paper entry path always passes `preComputedNotional`; an unsized candidate
    // arrives only from the manual `/trading/validate` route (which now passes its own estimate) and the Phase-21-gated
    // legacy TradingEngine (live only, never started in paper).
    const committed = committedExposure(activePositions);
    if (!committed.ok) {
      console.error(`[${committed.tag}][GUARDRAIL_READ_FAIL check=MAX_TOTAL_EXPOSURE mode=${mode}] ${committed.detail}`);
      return { ok: false, code: committed.code, reason: committed.reason };
    }
    const { currentExposure } = committed;

    let tradeNotional: number;
    if (trade.preComputedNotional !== undefined && Number.isFinite(trade.preComputedNotional) && trade.preComputedNotional > 0) {
      tradeNotional = trade.preComputedNotional;
    } else {
      const maxPositionPercent = parseFloat(String((settings as any).maxPositionPercent));
      if (!Number.isFinite(maxPositionPercent) || maxPositionPercent <= 0) {
        console.error(`[B-BALANCE-SESSION-PAIRING][GUARDRAIL_READ_FAIL check=MAX_TOTAL_EXPOSURE mode=${mode}] ${trade.symbol}: unsized candidate and maxPositionPercent unreadable (raw=${String((settings as any).maxPositionPercent)}) — refusing`);
        return { ok: false, code: 'GUARDRAIL_READ_FAIL', reason: 'trade notional unknown — total exposure cannot be verified' };
      }
      tradeNotional = bufferedTradeNotional(portfolioBalance, maxTotalExposurePct, maxPositionPercent);
    }
    const projectedExposure = currentExposure + tradeNotional;
    
    if (projectedExposure > maxTotalExposureUSD) {
      console.warn(`[8.8.3-B3][GUARDRAIL_BLOCK] code:MAX_TOTAL_EXPOSURE, current=$${currentExposure.toFixed(2)}, projected=$${projectedExposure.toFixed(2)}, max=$${maxTotalExposureUSD.toFixed(2)} (${maxTotalExposurePct}% of $${portfolioBalance.toFixed(2)})`);
      return {
        ok: false,
        code: 'MAX_TOTAL_EXPOSURE',
        reason: `Max Total Portfolio Exposure exceeded: $${projectedExposure.toFixed(2)} > $${maxTotalExposureUSD.toFixed(2)} (${maxTotalExposurePct}% limit)`
      };
    }
    
    return { ok: true };
  } catch (error) {
    // ⛔ B-GUARDRAIL-FAIL-CLOSED (#1081) — the same function refuses on an unreadable cap (`P19-B8.8`, above) and used
    // to PASS on a throw (`321a4fd45`, 2025-12-04). A total-exposure limit that cannot be computed is not satisfied.
    const _msg = error instanceof Error ? error.message : String(error);
    console.error(`[8.8.3-B3][MAX_TOTAL_EXPOSURE_ERROR] [B-GUARDRAIL-FAIL-CLOSED][CHECK_THREW check=MAX_TOTAL_EXPOSURE mode=${mode}] ${trade.symbol}: ${_msg} — refusing, total exposure cannot be verified`, error);
    return {
      ok: false,
      code: 'GUARDRAIL_READ_FAIL',
      reason: 'total exposure check failed — the cap cannot be verified, refusing',
    };
  }
}

/**
 * Phase 8.8.3-H4: Main pre-trade guardrail check
 * 
 * Replaces RiskManager.checkPreTradeRisk() with a transparent,
 * guardrail-driven implementation. All checks use values from
 * guardrails_v2 that are visible in the Guardrails tab.
 * 
 * Phase 8.8.3-AJ19: Added cycleId for diagnostic tracking
 * 
 * @param mode Trading mode (live/paper)
 * @param trade Trade candidate to validate
 * @param userId Optional user ID for context lookup
 * @param cycleId Optional cycle ID for AJ19 diagnostic tracking
 * @returns TradeSafetyResult with ok=true or ok=false with code and reason
 */
export async function checkGuardrailRisk(
  mode: 'live' | 'paper',
  trade: TradeCandidate,
  userId?: string,
  cycleId?: string
): Promise<TradeSafetyResult> {
  console.log(`[8.8.3-H4][GUARDRAIL_CHECK] Starting pre-trade checks for ${trade.symbol} (mode=${mode})`);
  
  // [8.8.3-I2] Record RTB attempt in central metrics service (single source of truth)
  rtbMetricsService.recordAttempt(trade.symbol, trade.strategy);
  
  // [8.8.3-I1] Also record in I1 diagnostics for detailed event history
  i1RtbDiagnostics.recordAttempt(trade.symbol, trade.strategy);
  
  // [8.8.3-I2] Check ENGINE_STOPPING first - block new trades during hard stop
  if (mode === 'paper') {
    const manager = getGlobalActiveEngineManager();
    if (manager && typeof manager.getStopInProgress === 'function' && manager.getStopInProgress()) {
      console.log(`[8.8.3-I2][ENGINE_STOPPING] Blocking trade for ${trade.symbol} - hard stop in progress`);
      const result: TradeSafetyResult = {
        ok: false,
        code: 'ENGINE_STOPPING',
        reason: 'Trade blocked: engine is stopping. No new trades allowed during hard stop.'
      };
      rtbMetricsService.recordBlock(trade.symbol, trade.strategy, 'ENGINE_STOPPING');
      i1RtbDiagnostics.recordBlock(trade.symbol, trade.strategy, 'ENGINE_STOPPING');
      return result;
    }
  }
  
  const settings = await buildSettingsFromGuardrails(mode, userId);
  
  // B5: Helper to log guardrail checks
  const logGuardrailCheck = (
    guardrailType: string, 
    result: TradeSafetyResult, 
    extra?: { maxPositionUsd?: number; totalExposureUsd?: number }
  ) => {
    b5SizingAudit.logGuardrailCheck({
      guardrailType,
      strategy: trade.strategy,
      symbol: trade.symbol,
      entryPrice: trade.entryPrice,
      incomingQuantity: trade.preComputedNotional ? trade.preComputedNotional / trade.entryPrice : null,
      incomingEstimatedValue: trade.preComputedNotional ?? null,
      computedMaxPositionUsd: extra?.maxPositionUsd ?? null,
      computedTotalExposureUsd: extra?.totalExposureUsd ?? null,
      decision: result.ok ? 'allowed' : 'blocked',
      reason: result.ok ? null : (result as any).reason,
    });
  };
  
  // [8.8.3-I2] Helper to record block in both RtbMetricsService (source of truth) and I1 diagnostics
  // [8.8.3-I5] Added diagnostic logging for guardrail fire audit
  // Phase 8.8.4-A: Added SLAL VALIDATION stage recording
  const recordBlock = (result: TradeSafetyResult): TradeSafetyResult => {
    if (!result.ok) {
      rtbMetricsService.recordBlock(trade.symbol, trade.strategy, result.code);
      i1RtbDiagnostics.recordBlock(trade.symbol, trade.strategy, result.code);
      
      // Phase 8.8.3-I5: Diagnostic logging for guardrail fire audit
      console.log(`[8.8.3-I5][GUARDRAIL_FIRE] guardrail=${result.code} symbol=${trade.symbol} strategy=${trade.strategy} reason=${(result as any).reason?.slice(0, 100)} timestamp=${Date.now()}`);
    }
    return result;
  };
  
  const killSwitchCheck = checkKillSwitch(settings, mode, trade.symbol);
  if (!killSwitchCheck.ok) {
    logGuardrailCheck('KILL_SWITCH', killSwitchCheck);
    return recordBlock(killSwitchCheck);
  }
  
  const stopLossCheck = checkStopLossRequired(trade);
  if (!stopLossCheck.ok) {
    logGuardrailCheck('STOP_LOSS', stopLossCheck);
    return recordBlock(stopLossCheck);
  }
  
  const assetCheck = await checkMaxPositionsPerAsset(mode, trade);
  if (!assetCheck.ok) {
    logGuardrailCheck('MAX_POSITIONS_PER_ASSET', assetCheck);
    return recordBlock(assetCheck);
  }
  
  const cooldownCheck = await checkSymbolCooldown(mode, trade);
  if (!cooldownCheck.ok) {
    logGuardrailCheck('SYMBOL_COOLDOWN', cooldownCheck);
    return recordBlock(cooldownCheck);
  }
  
  // AJ19: Pass cycleId for diagnostic tracking
  const positionSizeCheck = await checkPositionSizeCap(mode, trade, settings, cycleId);
  if (!positionSizeCheck.ok) {
    const maxPosNum = settings.maxPositionPercent ? parseFloat(settings.maxPositionPercent) : undefined;
    logGuardrailCheck('POSITION_SIZE_CAP', positionSizeCheck, { maxPositionUsd: maxPosNum });
    return recordBlock(positionSizeCheck);
  }
  
  const lpcpCheck = await checkLowPricedCoinProtection(mode, trade, settings);
  if (!lpcpCheck.ok) {
    logGuardrailCheck('LOW_PRICED_COIN_PROTECTION', lpcpCheck);
    return recordBlock(lpcpCheck);
  }
  
  // B-SIZING-DEC-RESTORE obj-4: the open-slots check is retired; the exposure check below is the cap.
  // Phase 8.8.3-B3: Check total portfolio exposure
  const totalExposureCheck = await checkMaxTotalExposure(mode, trade, settings);
  if (!totalExposureCheck.ok) {
    logGuardrailCheck('MAX_TOTAL_EXPOSURE', totalExposureCheck);
    return recordBlock(totalExposureCheck);
  }
  
  // Directive 9.4: Check correlation exposure (Covariance Guard)
  // Always update position weights from active positions (even if empty, to clear stale state)
  const currentPositions = await getActivePositions(mode);
  const weights: Record<string, number> = {};
  for (const pos of currentPositions) {
    const qty = parseFloat(pos.quantity) || 0;
    const price = parseFloat(pos.entryPrice) || 0;
    weights[pos.symbol] = qty * price;
  }
  riskConcentrationAnalyzer.updatePositionWeights(mode, weights); // P19-B4b D5: per-mode weights

  if (isCorrelatedExposure(mode, trade.symbol)) { // P19-B4b D5: per-mode correlation check
    const correlationResult: TradeSafetyResult = {
      ok: false,
      code: 'CORRELATION_EXPOSURE',
      reason: `${trade.symbol} exceeds correlation threshold with existing positions`
    };
    console.warn(`[9.4][RISK] Blocking ${trade.symbol}: correlation exposure exceeded`);
    logGuardrailCheck('CORRELATION_EXPOSURE', correlationResult);
    return recordBlock(correlationResult);
  }
  
  // B5: Log successful guardrail pass
  logGuardrailCheck('ALL_PASSED', { ok: true });

  console.log(`[8.8.3-H4][GUARDRAIL_PASS] All pre-trade checks passed for ${trade.symbol}`);
  return { ok: true };
}

/**
 * Calculate risk/reward ratio
 */
export function calculateRiskReward(
  entryPrice: number,
  stopPrice: number,
  targetPrice: number
): { risk: number; reward: number; ratio: number } {
  const risk = Math.abs(entryPrice - stopPrice);
  const reward = Math.abs(targetPrice - entryPrice);
  const ratio = risk > 0 ? reward / risk : 0;

  return { risk, reward, ratio };
}

// ==========================================
// Directive 9.2.D — Trailing State Persistence
// In-memory cache with JSON file backup for trailing states
// ==========================================

import { 
  exportAllStates, 
  importStates, 
  type TrailingState 
} from './trailing-exit-controller.js';
import * as fs from 'fs';
import * as path from 'path';

const TRAILING_STATE_FILE = '/tmp/trailing-states.json';

/**
 * Directive 9.2.D: Save trailing states to file for persistence
 */
export function persistTrailingStates(): void {
  try {
    const states = exportAllStates();
    fs.writeFileSync(TRAILING_STATE_FILE, JSON.stringify(states, null, 2));
    console.log(`[9.2][PERSIST] Saved ${states.length} trailing states to file`);
  } catch (error) {
    console.error(`[9.2][PERSIST] Failed to save trailing states:`, error);
  }
}

/**
 * Directive 9.2.D: Load trailing states from file on startup
 */
export function loadTrailingStates(): void {
  try {
    if (fs.existsSync(TRAILING_STATE_FILE)) {
      const data = fs.readFileSync(TRAILING_STATE_FILE, 'utf-8');
      const states: TrailingState[] = JSON.parse(data);
      importStates(states);
      console.log(`[9.2][PERSIST] Loaded ${states.length} trailing states from file`);
    } else {
      console.log(`[9.2][PERSIST] No trailing states file found, starting fresh`);
    }
  } catch (error) {
    console.error(`[9.2][PERSIST] Failed to load trailing states:`, error);
  }
}

/**
 * Directive 9.2.D: Clear persisted trailing states
 */
export function clearPersistedStates(): void {
  try {
    if (fs.existsSync(TRAILING_STATE_FILE)) {
      fs.unlinkSync(TRAILING_STATE_FILE);
      console.log(`[9.2][PERSIST] Cleared trailing states file`);
    }
  } catch (error) {
    console.error(`[9.2][PERSIST] Failed to clear trailing states:`, error);
  }
}
