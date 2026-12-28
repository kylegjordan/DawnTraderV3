/**
 * Paper Trading Simulation Service
 * Provides idempotent function calls for starting/stopping paper trading simulation
 * Uses database as single source of truth for session state
 * Integrated with ClusterBus for event coordination
 */

import { nanoid } from 'nanoid';
import type { FlattenCloseType } from './active-execution-engine';
import type { ActivePortfolioManager } from './active-portfolio-manager.js';
import { hasPaperXstockEntryFill, storage } from '../storage.js';
import { stampPositionTradeId } from './trade-record-restore.js';
import type { ActiveEngineSession, ActiveOpenPosition, InsertActiveEngineSession } from '../../shared/schema.js';
import { tradingStateSync } from './trading-state-sync.js';
import { KrakenService } from '../exchanges/kraken/kraken.js';
import { activeOperationQueue } from '../utils/operation-queue.js';
import { PAPER_ENTRY_DRAIN_BUDGET_MS, PAPER_ENTRY_DRAIN_REASON, paperEntryPublication } from './paper-entry-publication.js';
import { reset24hWindow, resetHourlyScanHistory } from './fx5-24h-window.js';
import { b4Diagnostics } from './b4-diagnostics.js';
import { i1TradeLifecycleDiagnostics } from './i1-trade-lifecycle-diagnostics.js';
import { livePricingAdapter } from './live-pricing-adapter.js';
import { asValidAssetClass } from '../../shared/asset-classes.js';
import { resolveFillDepthGateConfig } from './execution/depth-gate-config.js';
import { withModeShared, withPositionClose } from './execution/position-close-latch.js';
import { getFrictionForAssetClass } from '../core/math/cost-model.js';
import { computeRealizedPnl, referenceFillPrice, closeFillCosts, persistedHonestNetPnl } from '../core/math/trade-pnl.js';
import { rtbMetricsService } from './rtb-metrics-service.js';
import { krakenWebSocketAdapter } from '../exchanges/kraken/kraken-websocket-adapter.js';
import { c5FinancialDiagnostics } from './c5-financial-diagnostics.js';
import { instrumentAlertKey } from './instrument-alert-keys.js';
import { assetSymbolKey } from '../markets/asset-symbol-key.js';

console.log('[41E-S][LIVE-CODE] active-engine-service.ts loaded');
console.log('[8.8.3-I3][LOADED] Trade status consistency module integrated');
console.log('[41F][QUEUE] Paper operation queue integrated');

/** B-SIZING-DEC-RESTORE increment 3: the stop's flatten, as the caller sees it (the reset script gates on it). */
export interface StopFlattenReport {
  /** false ⇒ no manager was running, so no flatten was attempted */
  ran: boolean;
  /** the flatten threw; the stop went on without it */
  threw: boolean;
  closedCount: number;
  failedCount: number;
  skippedCount: number;
  /** symbols the flatten left OPEN for want of any observed price */
  leftOpen: string[];
  /** symbols the orphan cleanup DELETED after the flatten — a position that should have closed and did not */
  orphansDeleted: string[];
  /** B-CLOSE-WRITER-COSTS P-17: symbols the orphan step KEPT because their record could not be resolved or finished */
  orphansKept: string[];
  /** the stop-time reconciler's result, as it returned it */
  reconcile: unknown;
}

export interface ActiveEngineResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
  requiresConfirmation?: boolean; // Phase 27.F.14.D-POST: Indicates balance confirmation needed
  currentBalance?: number; // Phase 27.F.14.D-POST: Current balance for confirmation prompt
  refusal?: 'paper_entry_drain_incomplete';
}

function paperEntryDrainRefusal() {
  return {
    success: false,
    message: PAPER_ENTRY_DRAIN_REASON,
    refusal: 'paper_entry_drain_incomplete' as const,
    shouldBroadcast: false,
  };
}

// B-ENGINE-HEARTBEAT-DEAD-PATHS (#1158/#521, Langston Step 2): ONE orphan-manager rule, used everywhere a
// manager is mapped with no running session row — the start path's orphan branch and the heartbeat heal.
// It STOPS before it clears: a bare `clearGlobalActiveEngineManager` (a Map.delete) left a still-running
// manager's timers and its TCL watchdog's Central Clock subscription alive with nothing able to stop them.
// (The former `clearStaleBusyFlag` here did the same without a stop and had ZERO callers — deleted, rule 18;
// see DELETED_COMPONENTS_LOG.) NOT enqueued itself: callers already inside `activeOperationQueue` (the start
// path) call it directly; the heartbeat goes through `healOrphanManagerQueued` so a heal never runs
// concurrently with a start or stop.
// LEFT INTENTIONALLY (Langston Step-4 r1 §13, disposition 5 — not a missed sweep): two bare clears remain and are
// NOT this predicate. `initializeQueues` (operation-queue.ts) clears the paper manager with no stop, but runs at boot
// before anything is mapped, so the map is empty by construction. The force-stop route (routes.ts) clears right after
// its own explicit `stopActiveEngine` — stop-then-clear by design. And the heal is PAPER-ONLY on purpose: no live
// manager is ever mapped today (every `setGlobalActiveEngineManager` site passes paper); it widens when live arms.
export async function stopAndClearOrphanManager(mode: ActiveEngineMode, source: string): Promise<boolean> {
  const manager = getGlobalActiveEngineManager(mode);
  if (!manager) return false;
  const running = await storage.getRunningEngineSession(mode);
  if (running) return false; // re-read inside the job: a heal queued behind a start finds the new row and does nothing
  console.warn(`[B-ENGINE-HEARTBEAT-DEAD-PATHS][ORPHAN_MANAGER] mode=${mode} source=${source} — manager mapped with no running session row: stopping, then clearing`);
  try {
    await manager.stop();
  } catch (stopErr: any) {
    console.error(`[B-ENGINE-HEARTBEAT-DEAD-PATHS][ORPHAN_MANAGER] stop failed (mode=${mode}, source=${source}) — clearing anyway: ${stopErr?.message ?? stopErr}`);
  }
  clearGlobalActiveEngineManager(mode);
  return true;
}

/** The heartbeat's entry: the same rule, serialized through the paper operation queue (dedupe key
 *  `system:paper:orphan-heal`, so a heal still running when the next tick fires is joined, never doubled). */
export async function healOrphanManagerQueued(): Promise<boolean> {
  return activeOperationQueue.enqueue(
    () => stopAndClearOrphanManager('paper', 'heartbeat'),
    { userId: 'system', mode: 'paper', action: 'orphan-heal' },
  );
}

/** B-ENGINE-HEARTBEAT-DEAD-PATHS (Langston item 7): the engine flag's DB write is fire-and-forget on both
 *  sides, and both now gate a decision — flag-TRUE decides whether a later start closes a leftover row, flag-FALSE
 *  decides whether the next boot resumes an operator-stopped engine. A failure raises a dedupe-keyed breakage
 *  alert; the owner RESOLVES it (never acks — an ack silences the key without discharging it, #982).
 *  MEASURE BEFORE CLAIMING (Langston Step-4 r1 BLOCKER): `setEngineActive` commits the flag FIRST and fans out after
 *  (`trading-state-sync.ts`: the awaited `updateSystemContext`, then the unguarded `contextBridge.broadcast` and
 *  `clusterBus.emit`), so its rejection does not say the flag write failed. The flag is re-read here:
 *  observed != intended -> the flag really is wrong (the original alert); observed == intended -> the flag is correct
 *  and only the fan-out failed (its own key, a warning); the re-read threw or found no row -> the conservative form,
 *  saying the flag could not be confirmed. A false critical would also hold the dedupe key against the true one.
 *  `observed` is a CURRENT-VALUE read, NOT an attribution of what the failed call did (Langston Step-4 r2 condition 2):
 *  a genuine failure followed by a legitimate opposite flip re-reads the NEW value, and every body is phrased about the
 *  flag's current value ("is not true" / "reads … as intended"), so no body gives a wrong instruction. Do not turn it
 *  into an outcome claim. Callers pass their own `mode` (condition 1) so the re-read and the key follow the write.
 *  Since B-SYSTEM-CONTEXT-ROW-INVARIANT (#1166, row 2a0j, P-7) `storage.updateSystemContext` THROWS
 *  `[SystemContextRowMissing]` when the mode has no row, so a write to a missing row reaches this alert in its
 *  conservative form ("no system_context row was found on re-read") — and the row's absence also raises its own
 *  `system-context-row-missing:<mode>` alert at boot. */
async function raiseEngineFlagWriteAlert(which: 'start' | 'stop', err: unknown, mode: ActiveEngineMode = 'paper'): Promise<void> {
  const msg = (err as any)?.message ?? String(err);
  const intended = which === 'start';
  let observed: boolean | undefined;
  let readNote = '';
  try {
    const ctx = await storage.getSystemContext(mode);
    if (ctx && typeof ctx.isEngineActive === 'boolean') observed = ctx.isEngineActive;
    else readNote = ' The flag could not be confirmed: no system_context row was found on re-read.';
  } catch (readErr: any) {
    readNote = ` The flag could not be confirmed: the re-read failed (${readErr?.message ?? readErr}).`;
  }
  const flagCorrect = observed === intended;
  console.error(`[B-ENGINE-HEARTBEAT-DEAD-PATHS][FLAG_WRITE_FAILED] ${which} mode=${mode} observed=${observed ?? 'unknown'} intended=${intended}: ${msg}`);
  try {
    const { addAlert } = await import('./system-alerts.js');
    if (flagCorrect) {
      await addAlert({
        triggers_at: new Date(),
        title: which === 'start'
          ? 'Engine start recorded, but the state fan-out failed'
          : 'Engine stop recorded, but the state fan-out failed',
        body: `The ${mode} engine flag reads ${intended} as intended (re-read after the failure); the step after the write failed (${msg}). The flag is correct; derived readers (context bridge, cluster bus) may be stale until the next flip. Nothing to set by hand — resolve once the next start or stop fans out cleanly.`,
        severity: 'warning',
        category: 'breakage',
        metadata: { which, mode, observed, intended },
        dedupe_key: `engine-${which}-state-fanout-failed-${mode}`,
      });
      return;
    }
    await addAlert({
      triggers_at: new Date(),
      title: which === 'start'
        ? 'Engine start could not record the engine as running'
        : 'Engine stop could not record the engine as stopped',
      body: (which === 'start'
        ? `The ${mode} engine started, but system_context.isEngineActive is not true (${msg}). A later start would treat this session row as a leftover and close it; a boot would not resume it. Re-run the start or set the flag by hand, then resolve.`
        : `The ${mode} engine stopped, but system_context.isEngineActive is not false (${msg}). The next boot would RESUME this operator-stopped engine and it would start trading. Set the flag to false by hand before any restart, then resolve.`) + readNote,
      severity: which === 'stop' ? 'critical' : 'warning',
      category: 'breakage',
      metadata: { which, mode, observed: observed ?? null, intended },
      dedupe_key: `engine-${which}-flag-write-failed-${mode}`,
    });
  } catch (alertErr: any) {
    console.error(`[B-ENGINE-HEARTBEAT-DEAD-PATHS][FLAG_WRITE_FAILED] alert write failed: ${alertErr?.message}`);
  }
}

/**
 * Phase 27.F.14.D-POST: Check if portfolio balance confirmation is required
 * Returns true if balance hasn't been confirmed in the last 24 hours
 */
export async function checkBalanceConfirmationRequired(mode: 'live' | 'paper' = 'paper'): Promise<{ required: boolean; currentBalance: number | null }> {
  try {
    // Get system context to check last confirmation time
    const context = await storage.getSystemContext(mode);
    const balanceLastConfirmed = context?.balanceLastConfirmed;
    
    // Phase 41F-L.E2E-FIX: Don't inject $800 fallback, return null if missing
    const portfolioState = await storage.getPortfolioState({ mode });
    const currentBalance = portfolioState ? parseFloat(portfolioState.balance) : null;
    
    // Check if confirmation is missing or stale (>24 hours old)
    if (!balanceLastConfirmed) {
      console.log(`[ActiveEngine] Portfolio balance confirmation required (mode=${mode}, never confirmed)`);
      return { required: true, currentBalance };
    }
    
    const hoursSinceConfirmation = (Date.now() - balanceLastConfirmed.getTime()) / (1000 * 60 * 60);
    if (hoursSinceConfirmation > 24) {
      console.log(`[ActiveEngine] Portfolio balance confirmation required (mode=${mode}, last confirmed ${hoursSinceConfirmation.toFixed(1)}h ago)`);
      return { required: true, currentBalance };
    }
    
    console.log(`[ActiveEngine] Balance confirmation recent (${hoursSinceConfirmation.toFixed(1)}h ago), proceeding with start`);
    return { required: false, currentBalance };
  } catch (error) {
    console.error('[ActiveEngine] Error checking balance confirmation:', error);
    // Phase 41F-L.E2E-FIX: Return null instead of $800 fallback
    return { required: true, currentBalance: null };
  }
}

// P19-B8.5 (single-writer balance, rule 18): confirmPortfolioBalance DELETED — the
// Phase-27-era balance-confirmation system was retired by B8.2 (41D removed the gate),
// this function had ZERO callers (grep-verified 2026-07-15), and it was one of the
// enumerated non-anchor writers of portfolio_state.balance. executeReanchor is the
// sole writer. See DELETED_COMPONENTS_LOG.md.

/**
 * Phase 32.D-Fix.6 Fix #3: Async watchlist population
 * Populates watchlist in background without blocking engine startup
 * Uses batch upsert with ON CONFLICT DO NOTHING to eliminate duplicate key errors
 */
async function populateWatchlistAsync(userId: string, mode: 'paper' | 'live' = 'paper'): Promise<void> {
  const startTime = Date.now();
  console.log('[32.D-Fix.6] Starting background watchlist population...');
  
  try {
    // Check watchlist and add screener-filtered pairs if empty
    const watchlist = await storage.getWatchlist({ mode });
    if (watchlist && watchlist.length > 0) {
      console.log(`[32.D-Fix.6] Watchlist contains ${watchlist.length} pairs - skipping auto-add`);
      return;
    }
    
    console.log('[32.D-Fix.6] Empty watchlist detected - querying screener for eligible pairs');
    
    // Phase 41F-L.E2E-PURGE: Get mode-level settings
    // B79.0n.STORAGE (2026-05-21 + Langston Step 4 reclassification): empty-watchlist
    // auto-populate is a runtime crypto-trading routing path (feeds
    // krakenService.getEligiblePairs + seeds active-engine watchlist). Use explicit
    // crypto_spot per (a) crypto-intentional category, NOT the canonical-baseline helper.
    const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' });
    
    if (!filters) {
      console.log('[32.D-Fix.6] No filters found - skipping watchlist population');
      return;
    }
    
    // [9.6.3] Import helper from guardrail-settings instead of deprecated risk-manager
    const { buildSettingsFromGuardrails } = await import('./guardrail-settings.js');
    const tradingSettings = await buildSettingsFromGuardrails(mode) || {} as any;
    
    // Initialize KrakenService
    const krakenService = new KrakenService();
    
    // Query eligible pairs with safe defaults for nullable fields
    const eligiblePairs = await krakenService.getEligiblePairs({
      minVolume: filters.minVolume ?? '1000000',
      minDailyRange: tradingSettings.minDailyRange ?? '0.02',
      minPrice: filters.minPrice ?? '0.01',
      maxPrice: filters.maxPrice || undefined,
      maxBidAskSpread: filters.maxBidAskSpread ?? '0.05',
      excludeStablecoins: filters.excludeStablecoins ?? true,
      allowedTradingPairs: [],
      blacklistedSymbols: tradingSettings.blacklistedSymbols || [],
      whitelistedSymbols: tradingSettings.whitelistedSymbols || [],
      minHistoryDays: tradingSettings.minDataHistoryDays ?? 30,
      rsiMin: filters.rsiMin || undefined,
      rsiMax: filters.rsiMax || undefined,
      volatilityMin: filters.volatilityMin || undefined,
      volatilityMax: filters.volatilityMax || undefined,
    });
    
    if (eligiblePairs.length === 0) {
      console.log('[32.D-Fix.6] No eligible pairs found matching current screener filters');
      return;
    }
    
    // Cap at 10 pairs maximum
    const MAX_AUTO_PAIRS = 10;
    const pairsToAdd = eligiblePairs.slice(0, MAX_AUTO_PAIRS);
    
    console.log(`[32.D-Fix.6] Found ${eligiblePairs.length} eligible pairs, adding top ${pairsToAdd.length} to watchlist`);
    
    // Batch insert with ON CONFLICT DO NOTHING to avoid duplicate key errors
    for (const pair of pairsToAdd) {
      try {
        await storage.addWatchlistPair({
          mode,
          symbol: pair.symbol,
          baseCurrency: pair.baseCurrency,
          quoteCurrency: pair.quoteCurrency,
        });
        console.log(`[32.D-Fix.6] Added ${pair.symbol} (Vol: $${(pair.volume24h/1000000).toFixed(1)}M)`);
      } catch (error) {
        // Silently skip duplicates - not an error
      }
    }
    
    const elapsed = Date.now() - startTime;
    console.log(`[32.D-Fix.6] Watchlist populated in ${elapsed}ms (background)`);
    
    // Phase 33.B: Broadcast background job completion
    const { contextBridge } = await import('./context-bridge.js');
    await contextBridge.broadcast({
      type: 'background_jobs_complete',
      payload: {
        job: 'watchlist_refresh',
        durationMs: elapsed,
        timestamp: new Date().toISOString(),
      },
      mode,
    });
    console.log(`[Phase-33.B] Broadcasted background_jobs_complete for watchlist (${elapsed}ms)`);
  } catch (error) {
    console.error('[32.D-Fix.6] Background watchlist population failed:', error);
  }
}

// P19-B4b D5 (S1 isolation): the active portfolio manager is now keyed BY MODE.
// Pre-fix this was a single global slot shared by paper + live — the WORST split-brain leak,
// because the manager owns the per-instance heat ceilings (MAX_PORTFOLIO_EXPOSURE_PERCENT /
// MAX_DRAWDOWN; the MAX_OPEN_POSITIONS leg was removed by B-SIZING-DEC-RESTORE). With one slot, whichever mode registered
// last owned those ceilings for BOTH modes. Now each mode has its own manager.
// The accessors default to 'paper' so every existing paper-only caller is behavior-identical;
// live wiring (Phase 21) passes mode='live'.
// (The vestigial globalActiveEngineOperationLock / globalActiveEngineBusyFlag globals were removed —
//  superseded by activeOperationQueue since Phase 41F. See DELETED_COMPONENTS_LOG.md.)
type ActiveEngineMode = 'live' | 'paper';
declare global {
  var globalActivePortfolioManagers: Map<ActiveEngineMode, any> | undefined;
}

function _activeEngineManagers(): Map<ActiveEngineMode, any> {
  if (!global.globalActivePortfolioManagers) {
    global.globalActivePortfolioManagers = new Map();
  }
  return global.globalActivePortfolioManagers;
}

/**
 * Phase 27.F.9 / P19-B4b D5: Synchronized per-mode Manager API.
 * Provides atomic access to the active ActiveEngine manager for a given mode (default 'paper').
 */
export function getGlobalActiveEngineManager(mode: ActiveEngineMode = 'paper'): any {
  return _activeEngineManagers().get(mode) || null;
}

export function setGlobalActiveEngineManager(manager: any, mode: ActiveEngineMode = 'paper'): void {
  _activeEngineManagers().set(mode, manager);
  console.log(`[ActiveEngineService] Manager registered globally (mode=${mode})`);
}

export function clearGlobalActiveEngineManager(mode: ActiveEngineMode = 'paper'): void {
  if (mode === 'paper') getGlobalActiveEngineManager(mode)?.getExecutionEngine?.()?.closePaperEntryAdmission?.();
  _activeEngineManagers().delete(mode);
  console.log(`[ActiveEngineService] Manager cleared from global scope (mode=${mode})`);
}

async function stopFailedPaperStart(manager: ActivePortfolioManager): Promise<void> {
  manager.getExecutionEngine?.()?.closePaperEntryAdmission?.();
  try {
    await manager.stop();
  } catch (error) {
    console.error('[ENGINE_ERROR] Failed to stop the partially started manager:', error);
  } finally {
    if (getGlobalActiveEngineManager() === manager) clearGlobalActiveEngineManager();
  }
}

/**
 * Phase 8.8.3-B7.A: Get the engine instance of THIS mode's manager (session reset, diagnostics).
 * B-OPEN-REFUSAL-DURABLE-ROW (#1083, pre-audit §12): the lookup is keyed by `mode`. It used to call the
 * manager getter with no mode (default 'paper'), so a live caller with no live manager received the PAPER
 * engine. The `global.globalPaperEngine` fallback is deleted: nothing writes that property (routes.ts holds a
 * module-local const of that name). No manager for the mode => null.
 */
export function getEngineByMode(mode: 'paper' | 'live'): any | null {
  const manager = getGlobalActiveEngineManager(mode);
  if (manager && typeof manager.getEngine === 'function') {
    return manager.getEngine();
  }
  return null;
}

/**
 * Phase 8.8.3-B7.A: Get the orchestrator of THIS mode's manager. Same #1083 §12 correction as getEngineByMode:
 * keyed by `mode`, and the never-written `global.globalPaperOrchestrator` fallback is deleted.
 */
export function getOrchestratorByMode(mode: 'paper' | 'live'): any | null {
  const manager = getGlobalActiveEngineManager(mode);
  if (manager && typeof manager.getOrchestrator === 'function') {
    return manager.getOrchestrator();
  }
  return null;
}

/**
 * Phase 8.8.3-I3: Reconcile incomplete trades on stop
 * 
 * After force-closing all open positions, this function ensures data consistency by:
 * 1. Finding all trades with closed_at = NULL (incomplete trades)
 * 2. For each incomplete trade:
 *    - If a matching open position exists → leave as open (active trade)
 *    - If NO matching open position exists → close it with close_reason='engine_stop_cleanup'
 * 
 * This eliminates "Open – Not Closed Yet" entries in Trade History after a stop.
 * 
 * @param mode Trading mode ('paper' or 'live')
 * @param sessionId Current session ID for logging
 */
/**
 * B-CLOSE-WRITER-COSTS P-11/P-17 (Kyle KD-17): close ONE open trade record whose position is gone, at an observed
 * reference price, with the no-bids close economics (penalty fill, taker fee, the record's entry fee, net P&L).
 * Shared by the stop-time reconciler and the stop flow's orphan step, so a position is never deleted before its record
 * is finished. Anything it cannot price honestly is LEFT OPEN with an alert. Returns which happened.
 */
async function closeStaleRecordAtReference(
  mode: 'paper' | 'live', trade: any, position: ActiveOpenPosition | null = null,
): Promise<'closed' | 'already_closed' | 'left_open'> {
  // B-DB-UNREACHABLE-POSTURE PL-7 (#1260): with a position in hand this is a close of THAT position, so it shares the
  // per-position latch with the engine's own close paths. With no position (the record's position is already gone)
  // there is nothing to latch on, so it takes only the mode gate shared - which keeps it out of a running hard reset;
  // the database writer guard covers a concurrent booking of the same record.
  return position
    ? withPositionClose(mode, position.id, () => closeStaleRecordAtReferenceBody(mode, trade, position))
    : withModeShared(mode, () => closeStaleRecordAtReferenceBody(mode, trade, position));
}

async function closeStaleRecordAtReferenceBody(
  mode: 'paper' | 'live', trade: any, position: ActiveOpenPosition | null,
): Promise<'closed' | 'already_closed' | 'left_open'> {
        const guarded = mode === 'paper' && trade.assetClass === 'xstock_spot';
        if (guarded && !position && !hasPaperXstockEntryFill(trade)) {
          console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][ORPHAN_FILL_UNPROVEN] ${trade.symbol} trade=${trade.id} left open`);
          return 'left_open';
        }
        // ⛔ B-FEED-MISMATCH-FIX P4 — NEVER THE ENTRY PRICE. This used to fall back to `trade.entryPrice` when no
        // quote existed and book the row with no fee, no walk and no provenance — the sixth close path the
        // Step-2 audit found. There is no position left to walk here (that is why the row is stale), so the
        // row is booked at an OBSERVED quote of any age WITH its provenance and age, stamped
        // `synthetic_reference` (and so outside every learning capture, which never reads this path). With no
        // observed price at all the row is LEFT OPEN and an alert names it — never booked at its own entry.
        let quote: Awaited<ReturnType<typeof livePricingAdapter.getPriceWithFallback>> = null;
        try {
          // B-SYMBOL-CLASS-IDENTITY P6a: the record's stamp keys the price; no valid stamp = no observed price
          // (the row is then LEFT OPEN with its alert, below — never booked against another instrument's quote).
          const _qCls = asValidAssetClass(trade.assetClass);
          quote = _qCls ? await livePricingAdapter.getPriceWithFallback(trade.symbol, _qCls, 5000) : null;
        } catch (priceErr) {
          console.error(`[B-FEED-MISMATCH-FIX][RECONCILE] price lookup threw for ${trade.symbol}:`, priceErr);
        }
        if (!quote || !quote.price || quote.source === 'no_reliable_price') {
          console.error(`[B-FEED-MISMATCH-FIX][RECONCILE_LEFT_OPEN] trade ${trade.id} ${trade.symbol}: no observed price — row LEFT OPEN, not booked at entry`);
          try {
            const { addAlert } = await import('./system-alerts.js');
            await addAlert({
              triggers_at: new Date(),
              category: 'breakage',
              severity: 'warning',
              title: `Stop-time cleanup left trade ${trade.symbol} unclosed — no observed price`,
              body: `During an engine stop, the ${mode} trade ${trade.id} in ${trade.symbol} had no open position and no `
                + `observed price of any age, so it was LEFT OPEN rather than booked at its entry price `
                + `(B-FEED-MISMATCH-FIX P4). Close it once a price exists. DISPOSITION: RESOLVE, do not ACK.`,
              dedupe_key: instrumentAlertKey('reconcile-left-open', mode, trade.assetClass, trade.symbol),
            });
          } catch (alertErr) {
            console.error(`[B-FEED-MISMATCH-FIX][RECONCILE_LEFT_OPEN] addAlert failed:`, alertErr);
          }
          return 'left_open';
        }
        const exitPrice = quote.price;

        // ⛔ B-CLOSE-WRITER-COSTS P-11 (Kyle KD-17; A-3 path 2): this row used to be booked with GROSS `pnl` only — no
        // fee, no net. It now books the same economics `closePosition` books for a no-bids close at an observed
        // reference: the per-class beyond-depth penalty on the reference, the per-class taker fee on that fill, the
        // RECORD's own entry fee, and net P&L — through the SAME functions the paper order placer uses
        // (`referenceFillPrice`, `closeFillCosts`, `computeRealizedPnl`), so the two cannot drift.
        // Anything it cannot price honestly (no valid class, no depth config, no entry fee on the record) is LEFT OPEN
        // with an alert — never booked with an invented zero.
        const _num = (v: unknown) => { const n = parseFloat(String(v ?? '')); return Number.isFinite(n) ? n : NaN; };
        const _cls = asValidAssetClass((trade as any).assetClass);
        const _cfg = _cls ? await resolveFillDepthGateConfig(_cls) : null;
        // ⛔ The ENTRY fee of an OPEN record is `fees`: the open path writes `fees: entryFee` (active-execution-engine.ts, the
        // open-time createClosedTrade) and does NOT write `entry_fee`, whose column DEFAULT is '0' — so `entryFee` reads a
        // silent zero on every open record. `fees` is overwritten with the total only AT close, and this record is open.
        const entryFee = _num((trade as any).fees);
        // P-14: the open record holds its entry SLIPPAGE in `slippage` too (the open-time insert writes `slippage:
        // totalSlippage`), so it is read from there — `entry_slippage` held only its column default on every open
        // record written before P-14. Unknown ⇒ not priced, as for the fee.
        const entrySlippage = _num((trade as any).slippage);
        const entryPrice = _num((trade as any).actualEntryPrice ?? trade.entryPrice);
        const quantity = _num(trade.quantity);
        // B-SYMBOL-CLASS-IDENTITY G2b r2 (Langston 1577639759977644245, folded into row 19): the taker fee is read HERE,
        // as one more rung of the ladder below, so a class with no fee model leaves the row OPEN with the alert rather
        // than throwing out of the cleanup. It used to be read inline at the booking call, past every rung.
        let _takerFeePercent = NaN;
        let _feeWhy = 'a non-finite taker fee';
        if (_cls) {
          try { _takerFeePercent = getFrictionForAssetClass(_cls).feeRateTaker * 100; }
          catch (feeErr) { _feeWhy = feeErr instanceof Error ? feeErr.message : String(feeErr); }
        }
        const _cantPrice = !_cls ? `no valid asset class (${String((trade as any).assetClass)})`
          : !Number.isFinite(_takerFeePercent) ? `no fee model for its class (${_feeWhy})`
          : !_cfg ? 'no fill-depth config for its class (the penalty)'
          : !Number.isFinite(entryFee) ? 'no entry fee on its record (fees)'
          : !Number.isFinite(entrySlippage) ? 'no entry slippage on its record (slippage)'
          : !(entryPrice > 0) || !(quantity > 0) ? 'no usable entry price or quantity on its record'
          : null;
        if (_cantPrice) {
          console.error(`[B-CLOSE-WRITER-COSTS][RECONCILE_LEFT_OPEN] trade ${trade.id} ${trade.symbol}: ${_cantPrice} — row LEFT OPEN, not booked`);
          try {
            const { addAlert } = await import('./system-alerts.js');
            await addAlert({
              triggers_at: new Date(),
              category: 'breakage',
              severity: 'warning',
              title: `Stop-time cleanup left trade ${trade.symbol} unclosed — its costs cannot be priced`,
              body: `During an engine stop, the ${mode} trade ${trade.id} in ${trade.symbol} had no open position, but ${_cantPrice}, `
                + `so it was LEFT OPEN rather than booked without its fees (B-CLOSE-WRITER-COSTS P-11). DISPOSITION: RESOLVE, do not ACK.`,
              dedupe_key: instrumentAlertKey('reconcile-left-open', mode, trade.assetClass, trade.symbol),
            });
          } catch (alertErr) {
            console.error(`[B-CLOSE-WRITER-COSTS][RECONCILE_LEFT_OPEN] addAlert failed:`, alertErr);
          }
          return 'left_open';
        }
        const fillPrice = referenceFillPrice(exitPrice, _cfg!.beyondDepthPenaltyBps);
        const { exitFee, exitSlippage } = closeFillCosts({
          fillPrice, quantity, requestedPrice: exitPrice, feePercent: _takerFeePercent,
        });
        const { grossPnl, totalCost, netPnl, netPnlPercent } = computeRealizedPnl({
          actualEntryPrice: entryPrice, actualExitPrice: fillPrice, quantity, entryFee, exitFee,
        });
        const pnl = netPnl;

        // Update trade with close info — now WITH provenance, so the row says what the number is and how old.
        const close = {
          closedAt: new Date(),
          exitPrice: fillPrice.toString(),
          actualExitPrice: fillPrice.toString(),
          targetExitPrice: exitPrice.toString(),
          pnl: netPnl.toString(),
          pnlPercent: netPnlPercent.toString(),
          netPnl: netPnl.toString(),
          netPnlPercent: netPnlPercent.toString(),
          grossPnl: grossPnl.toString(),
          totalCost: totalCost.toString(),
          fees: totalCost.toString(),
          totalFee: totalCost.toString(),
          exitFee: exitFee.toString(),
          exitFeeMode: 'taker',
          exitSlippage: exitSlippage.toString(),
          slippage: (entrySlippage + exitSlippage).toString(),
          // P-14: the entry values written explicitly (they read their column defaults before).
          entryFee: entryFee.toString(),
          entrySlippage: entrySlippage.toString(),
          closeReason: 'engine_stop_cleanup' as const,
          exitDecisionPrice: exitPrice.toString(),
          exitPriceProducer: quote.producer,
          exitPriceSource: quote.source,
          exitObservedAtMs: quote.observedAt,
          exitFillArm: 'synthetic_reference',
        };
        let persisted;
        if (guarded) {
          const result = await storage.closePaperXstockTrade(trade, position, close);
          if (!result.committed) return result.trade?.closedAt ? 'already_closed' : 'left_open';
          persisted = result.trade;
        } else {
          // ⛔ B-DB-UNREACHABLE-POSTURE PL-7 (#1260): the write only matches an OPEN record, so no row means another writer
          // booked it between this pass's read and its write — report it as already closed, exactly as the guarded arm does.
          persisted = await storage.updateClosedTrade(mode, trade.id, close);
          if (!persisted) {
            console.warn(`[B-DB-UNREACHABLE-POSTURE][PATH11_ALREADY_BOOKED:${mode}] ${trade.symbol} trade=${trade.id}: record closed by another writer before this pass wrote it — nothing booked`);
            return 'already_closed';
          }
        }
        // B-BALANCE-CORRECTNESS-PROOF OBJ-2 (Langston ruling on coverage): this close computes a real net, so it gets the
        // same round-trip check as the engine's own close — engine net against the row's persisted net as money held reads it.
        c5FinancialDiagnostics.logPnlReconciliation(
          mode, trade.id, trade.symbol, grossPnl, entryFee, entrySlippage, exitFee, exitSlippage, netPnl,
          persistedHonestNetPnl(persisted),
        );

        // Emit trade lifecycle event for diagnostics
        const strategy = trade.strategyName || 'unknown';
        i1TradeLifecycleDiagnostics.logClose(
          trade.id,
          trade.symbol,
          strategy,
          'engine_stop_cleanup',
          fillPrice,
          pnl,
          'cleanup'
        );
        
        console.log(`[8.8.3-I3][STOP_FLOW] Cleanup closed trade ${trade.id}: ${trade.symbol} ref=$${exitPrice.toFixed(4)} fill=$${fillPrice.toFixed(4)} exitFee=$${exitFee.toFixed(4)} net=$${netPnl.toFixed(2)}`);
        return 'closed';
}

// B-SYMBOL-CLASS-IDENTITY: the instrument key for a stop-time match, or null when the class stamp is not valid
// (or the symbol cannot be keyed). Null is never a match — each caller states its own fail-safe direction.
function instrumentKeyOrNull(assetClass: unknown, symbol: string): string | null {
  const cls = asValidAssetClass(assetClass);
  if (!cls) return null;
  try { return assetSymbolKey(cls, symbol); } catch { return null; }
}

// Exported for its unit test (B-CLOSE-WRITER-COSTS P-11); called only from the stop flow below.
export async function reconcileIncompleteTrades(
  mode: 'paper' | 'live',
  sessionId: string,
  // ⛔ B-FEED-MISMATCH-FIX P4 / FINDING-4 — the positions the flatten DELIBERATELY left open (no observed price
  // at all), CARRIED EXPLICITLY rather than inherited from whatever happens to survive the orphan delete.
  // ⛔ B-SYMBOL-CLASS-IDENTITY (G5a record item (b)): matched by INSTRUMENT — asset class + symbol — not by the
  // bare symbol. `active_open_positions` has no trade-id column (census 2026-09-19), so a trade reaches its
  // position only through the instrument; a bare ticker is shared by a coin and its same-ticker xStock, and
  // matching on it let a crypto record read as "has an open position" while only the xStock one was open.
  deliberatelyOpenPositions: ReadonlyArray<{ symbol: string; assetClass: unknown }> = [],
): Promise<{
  reconciled: number;
  stillOpen: number;
  errors: number;
}> {
  console.log(`[8.8.3-I3][STOP_FLOW] Reconciling incomplete trades for session=${sessionId}, mode=${mode}`);
  
  let reconciled = 0;
  let stillOpen = 0;
  let errors = 0;
  
  try {
    // Get all trades for this mode (including unclosed ones)
    // ⛔ B-FEED-MISMATCH-FIX P4 / FINDING-3: was `{ limit: 1000 }` ordered `desc(openedAt)`, so once the table
    // passed 1,000 rows an older incomplete trade fell out of view SILENTLY and was never reconciled (816 rows on
    // 2026-09-19). `'all'` is the typed option on this signature for exactly this class; this runs only inside
    // an engine stop, and `logUnboundedRead` records the size. Revisit only if the stop-time read is MEASURED slow.
    const allTrades = await storage.getClosedTrades(mode, { limit: 'all' });
    
    // Filter to only trades where closed_at is NULL
    const incompleteTrades = allTrades.filter(t => t.closedAt === null);
    
    if (incompleteTrades.length === 0) {
      console.log(`[8.8.3-I3][STOP_FLOW] No incomplete trades found - reconciliation complete`);
      return { reconciled: 0, stillOpen: 0, errors: 0 };
    }
    
    console.log(`[8.8.3-I3][STOP_FLOW] Found ${incompleteTrades.length} incomplete trades to check`);
    
    // Get remaining open positions (should be 0 after force-close, but check to be safe)
    const openPositions = await storage.getActiveOpenPositions(mode);
    // B-SYMBOL-CLASS-IDENTITY (G5a record item (b)): every open position — live in the table or deliberately left
    // open by the flatten — is keyed by instrument. A position whose class stamp is not valid cannot be keyed;
    // it FAILS SAFE by protecting every record on its bare ticker (left open, never closed), with a log.
    const openInstrumentKeys = new Set<string>();
    const unkeyedOpenSymbols = new Set<string>();
    for (const p of [...openPositions, ...deliberatelyOpenPositions]) {
      const key = instrumentKeyOrNull(p.assetClass, p.symbol);
      if (key) { openInstrumentKeys.add(key); continue; }
      unkeyedOpenSymbols.add(p.symbol);
      console.error(`[B-SYMBOL-CLASS-IDENTITY][STOP_FLOW] open position ${p.symbol} has no valid asset class (${String(p.assetClass)}) — every record on that ticker is left open`);
    }
    
    for (const trade of incompleteTrades) {
      try {
        // Check if a matching open position still exists — the SAME instrument, not the same ticker.
        // A record with no valid class matches nothing here and goes to the closer, which cannot price an
        // unclassed record and so leaves it open with its alert (`closeStaleRecordAtReference`, P6a).
        const tradeKey = instrumentKeyOrNull(trade.assetClass, trade.symbol);
        const hasOpenPosition = (tradeKey !== null && openInstrumentKeys.has(tradeKey)) || unkeyedOpenSymbols.has(trade.symbol);
        
        if (hasOpenPosition) {
          // Trade has a matching open position - it's legitimately open
          console.log(`[8.8.3-I3][STOP_FLOW] Trade ${trade.id} for ${trade.symbol} has matching open position - leaving as open`);
          stillOpen++;
          continue;
        }
        
        // No matching open position - this trade should be closed
        console.log(`[8.8.3-I3][STOP_FLOW] Closing stale trade ${trade.id} for ${trade.symbol} (no matching open position)`);
        
        const _outcome = await closeStaleRecordAtReference(mode, trade);
        if (_outcome === 'closed') reconciled++;
        if (_outcome === 'left_open') stillOpen++;
        
      } catch (tradeErr) {
        console.error(`[8.8.3-I3][STOP_FLOW] Error reconciling trade ${trade.id}:`, tradeErr);
        errors++;
      }
    }
    
    console.log(`[8.8.3-I3][STOP_FLOW] Reconciliation complete: reconciled=${reconciled}, stillOpen=${stillOpen}, errors=${errors}`);
    
  } catch (err) {
    console.error(`[8.8.3-I3][STOP_FLOW] Error in reconcileIncompleteTrades:`, err);
    errors++;
  }
  
  return { reconciled, stillOpen, errors };
}

/**
 * Start paper trading simulation (IDEMPOTENT)
 * - Checks database for existing running session
 * - If running session exists, returns success with existing session info
 * - If no running session, creates new session and starts portfolio manager
 * - Emits cluster bus event on new session start
 */
/**
 * B-ENGINE-STOP-DURATION-COLUMN (#1067): close a `running` session row left behind by a stop whose session
 * write failed (engine flag already false). One retry; on a second failure raise a breakage alert and THROW —
 * the start refuses rather than create a second running row.
 */
async function closeLeftoverSessionRow(rowId: string, sessionId: string): Promise<void> {
  console.warn(`[B-ENGINE-STOP-DURATION-COLUMN][LEFTOVER_ROW] session ${sessionId} reads 'running' with no manager and the engine flag false — closing it before a fresh start`);
  let lastErr: any = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await storage.updateActiveEngineSession(rowId, { status: 'stopped', stoppedAt: new Date() });
      return;
    } catch (err: any) {
      lastErr = err;
      console.error(`[B-ENGINE-STOP-DURATION-COLUMN][LEFTOVER_ROW] close attempt ${attempt} failed for ${sessionId}: ${err?.message}`);
    }
  }
  try {
    const { addAlert } = await import('./system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      title: 'Engine start refused — a leftover running session could not be closed',
      body: `Session ${sessionId} reads 'running' with no engine behind it and the engine flag off. Closing it failed twice (${lastErr?.message}); the start was refused rather than create a second running session.`,
      severity: 'warning',
      category: 'breakage',
      metadata: { sessionId },
      dedupe_key: 'engine-start-leftover-row-unclosable-paper',
    });
  } catch (alertErr: any) {
    console.error(`[B-ENGINE-STOP-DURATION-COLUMN][LEFTOVER_ROW] alert write failed: ${alertErr?.message}`);
  }
  throw new Error(`leftover running session ${sessionId} could not be closed: ${lastErr?.message}`);
}

type PaperStartOptions = {
  startingBalance?: number;
  startedBy?: string;
  metadata?: any;
  skipAutoWatchlist?: boolean;
};

type PaperStartJob = () => Promise<ActiveEngineResult & { shouldBroadcast?: boolean }>;

export async function startActiveEngine(userId: string, options?: PaperStartOptions): Promise<ActiveEngineResult> {
  return startActiveEngineWith(userId, options, (job) => activeOperationQueue.enqueue(job, {
    userId, mode: 'paper', action: 'start',
  }));
}

export async function runPaperStartRequest<T>(
  userId: string,
  request: 'new' | 'continue',
  run: (start: (options: PaperStartOptions, paperResetPermit?: symbol) => Promise<ActiveEngineResult>) => Promise<T>,
): Promise<T> {
  return activeOperationQueue.enqueue(
    () => run((options, permit) => startActiveEngineWith(userId, options, (job) => job(), permit)),
    { userId, mode: 'paper', action: request === 'new' ? 'start-new' : 'continue' },
  );
}

async function startActiveEngineWith(
  userId: string,
  options: PaperStartOptions | undefined,
  run: (job: PaperStartJob) => ReturnType<PaperStartJob>,
  paperResetPermit?: symbol,
): Promise<ActiveEngineResult> {
  const t0 = Date.now();
  console.log(`[41F][QUEUE] startActiveEngine called (userId: ${userId}, balance: ${options?.startingBalance})`);
  
  // Phase 41F: Use operation queue instead of busy flag and operation lock
  try {
    const queueResult = await run(
    async () => {
      let startingManager: ActivePortfolioManager | undefined;
      let startingSession: Pick<ActiveEngineSession, 'id' | 'sessionId'> | undefined;
      try {
        if (!paperEntryPublication.allowsStart(paperResetPermit)) return paperEntryDrainRefusal();
        console.log(`[41D-DEBUG-5] Checking DB for existing session (t+${Date.now()-t0}ms)`);
        // Phase 27.F.9 + Phase 3D: Mode-based session lookup
        const mode = 'paper';
        const existingSession = await storage.getRunningEngineSession(mode);
        console.log(`[41D-DEBUG-6] DB check complete - exists: ${!!existingSession} (t+${Date.now()-t0}ms)`);
        
        const existingManager = getGlobalActiveEngineManager();
        console.log(`[41D-DEBUG-7] Manager check complete - exists: ${!!existingManager} (t+${Date.now()-t0}ms)`);

        
        if (existingSession && existingManager) {
          // Phase 8.8.3-B9.FIX-WS-START: Check if manager is actually running
          // Previously this early-return prevented WebSocket from starting
          console.log('[DEBUG-B9][EARLY_RETURN_CHECK]', {
            existingSession: !!existingSession,
            existingManager: !!existingManager,
            managerIsRunning: existingManager?.getIsRunning?.() ?? 'unknown',
            sessionId: existingSession.sessionId,
          });
          
          // If manager exists but is not running, we need to start it
          if (!existingManager.getIsRunning || !existingManager.getIsRunning()) {
            console.log('[DEBUG-B9][MANAGER_NOT_RUNNING] Manager exists but not running - starting it now');
            startingManager = existingManager;
            startingSession = existingSession;
            await existingManager.start('api', paperResetPermit);
            
            // Phase 8.8.3-I6-FIX: Set trading mode to 'paper' for correct WebSocket broadcasts
            livePricingAdapter.setTradingMode('paper');
            console.log('[8.8.3-I6-FIX] LivePricingAdapter trading mode set to paper (manager restart)');
            
            return {
              success: true,
              message: 'Paper trading simulation started (manager was idle)',
              data: {
                sessionId: existingSession.sessionId,
                startedAt: existingSession.startedAt,
                status: existingSession.status,
                mode: existingSession.mode,
                isIdempotentReuse: true,
                wasRestarted: true,
              },
              shouldBroadcast: true,
            };
          }
          
          // Manager is truly running - return idempotent success
          console.log(`[ActiveEngineService] Paper trading already running (session: ${existingSession.sessionId})`);
          
          // Phase 8.8.3-I6-FIX: Ensure trading mode is correct (idempotent safety)
          livePricingAdapter.setTradingMode('paper');
          
          return {
            success: true,
            message: 'Paper trading simulation already running',
            data: {
              sessionId: existingSession.sessionId,
              startedAt: existingSession.startedAt,
              status: existingSession.status,
              mode: existingSession.mode,
              isIdempotentReuse: true,
            },
            shouldBroadcast: false, // Phase 41F-B: No broadcast needed for idempotent reuse
          };
        }
        
        // B-ENGINE-STOP-DURATION-COLUMN (#1067, Langston Step 2 item 4): a `running` row with no manager is only
        // a lost engine if the engine is MEANT to be running — `system_context.isEngineActive`, set true only
        // after a start succeeds (setEngineActive below, and the routes.ts start) and cleared by every stop. With the flag false the
        // row is a LEFTOVER of a stop whose session write failed: adopting it is how `paper_-i05tFriAB` lived
        // 2026-07-16 → 10-06 (every start re-adopted it, its age grew until the stop overflowed) and how a
        // stale starting_balance survived ($2,250 on that row vs $820 on the post-reset one). Close it and start
        // fresh with the CALLER's balance. A row that cannot be closed refuses the start — two running rows
        // would be worse than none.
        let leftoverClosed = false;
        if (existingSession && !existingManager) {
          const engineMeantToRun = (await storage.getSystemContext(mode))?.isEngineActive === true;
          if (!engineMeantToRun) {
            await closeLeftoverSessionRow(existingSession.id, existingSession.sessionId);
            leftoverClosed = true;
          }
        }
        if (existingSession && !existingManager && !leftoverClosed) {
          // Reconcile: DB session exists but manager was lost (e.g., server restart)
          startingSession = existingSession;
          console.log('[ActiveEngineService] Reconciling manager from database session');
          const { ActivePortfolioManager } = await import('./active-portfolio-manager.js');
          // Phase 27.F.13.O + Phase 3D: Use mode instead of userId
          const manager = new ActivePortfolioManager(mode, userId);
          setGlobalActiveEngineManager(manager);
          startingManager = manager;
          await manager.start('api', paperResetPermit);
          
          // Phase 8.8.3-I6-FIX: Set trading mode to 'paper' for correct WebSocket broadcasts
          livePricingAdapter.setTradingMode('paper');
          console.log('[8.8.3-I6-FIX] LivePricingAdapter trading mode set to paper (reconcile)');
          
          return {
            success: true,
            message: 'Paper trading simulation already running (manager reconciled)',
            data: {
              sessionId: existingSession.sessionId,
              startedAt: existingSession.startedAt,
              status: existingSession.status,
              mode: existingSession.mode,
              isIdempotentReuse: true,
              wasReconciled: true,
            },
            shouldBroadcast: true, // Phase 41F-B: Broadcast reconciliation
          };
        }
        
        if (!existingSession && existingManager) {
          // Orphaned manager exists without DB session — STOP then clear (B-ENGINE-HEARTBEAT-DEAD-PATHS; this
          // branch used to clear without stopping, leaving the old manager running unreferenced).
          await stopAndClearOrphanManager(mode, 'start');
          if (!paperEntryPublication.isQuiescent()) return paperEntryDrainRefusal();
        }

        // No existing session - create new one atomically
        const sessionId = `paper_${nanoid(10)}`;
        const startedAt = new Date();
        
        // Phase 27.F.9: Create session in database FIRST (source of truth)
        // Note: Single-tenant system - userId not stored in activeEngineSessions table
        // Require startingBalance to be provided (no fallback defaults)
        if (!options?.startingBalance) {
          throw new Error('startingBalance is required to start paper trading');
        }
        
        const sessionData: InsertActiveEngineSession = {
          sessionId,
          mode: 'paper',
          status: 'running',
          startingBalance: options.startingBalance.toString(),
          startedBy: options?.startedBy || 'manual',
          metadata: options?.metadata || null,
        };

        console.log('[ENGINE_DB_CHECKPOINT_1] Creating paper sim session in database...');
        const dbSession = await storage.createActiveEngineSession(sessionData);
        startingSession = dbSession;
        console.log(`[ENGINE_DB_CHECKPOINT_2] Session created in database: ${sessionId}`);
        
        // [B4] Reset diagnostic session for clean data capture (after DB session created)
        b4Diagnostics.resetSession();
        console.log('[B4] Diagnostic session reset for new simulation');

        // P19-B8.5 (single-writer balance): the REB 2.8.11 previous-balance cache-for-rollback
        // was DELETED with the write it protected — the engine start no longer writes
        // portfolio_state at all (executeReanchor is the sole writer), so there is nothing
        // to roll back.

        // Phase 41F-B: Move broadcast-triggering calls OUTSIDE queue job
        // State updates will be done, but broadcasts happen after queue completes (mode already declared above)
        console.log('[ENGINE_CHECKPOINT_4] Queued job - skipping broadcasts (will fire after queue completion)');
        
        // Phase 32.D-Fix.6 Fix #3: Populate watchlist asynchronously in background
        if (!options?.skipAutoWatchlist) {
          console.log('[32.D-Fix.6] Starting watchlist population in background...');
          populateWatchlistAsync(userId, mode).catch(error => {
            console.error('[32.D-Fix.6] Background watchlist population failed:', error);
          });
        } else {
          console.log('[ENGINE_CHECKPOINT_3] Auto-watchlist SKIPPED (fast startup mode)');
        }

        // Phase 27.F.9: Create and register manager atomically (both local and global)
        // Phase 27.F.13.O: Use mode-based constructor
        console.log('[ENGINE_CHECKPOINT_8] Importing ActivePortfolioManager...');
        const { ActivePortfolioManager } = await import('./active-portfolio-manager.js');
        console.log('[ENGINE_CHECKPOINT_9] Creating manager instance...');
        const manager = new ActivePortfolioManager(mode, userId);
        
        console.log('[ENGINE_CHECKPOINT_10] Registering manager globally...');
        setGlobalActiveEngineManager(manager);
        console.log('[ENGINE_CHECKPOINT_11] Manager registered, starting manager...');
        
        // Phase 41C-FIX: Start manager synchronously with proper error handling
        // Previous async approach caused UI to show ACTIVE while engine failed silently
        try {
          startingManager = manager;
          await manager.start('api', paperResetPermit);
          console.log('[ENGINE_CHECKPOINT_12] Manager started successfully');
          
          // Phase 8.8.3-I6-FIX: Set trading mode to 'paper' for correct WebSocket broadcasts
          livePricingAdapter.setTradingMode('paper');
          console.log('[8.8.3-I6-FIX] LivePricingAdapter trading mode set to paper');
          
          // Phase 8.8.3-I3: Start periodic invariant check for RTB metrics
          rtbMetricsService.startInvariantCheck();
          
          // Phase 8.8.3-I4 B4: Start periodic price tick health logging
          krakenWebSocketAdapter.startPriceTickHealthLogging(async () => {
            try {
              // B-CLOSE-WRITER-COSTS P-7 (A-9): the PAPER engine's tick health, by intent — 'paper' stays.
              const positions = await storage.getActiveOpenPositions('paper');
              // B-SYMBOL-CLASS-IDENTITY G5b (b) fold-in: only positions of the class this feed carries, by each row's
              // STORED class — an xStock on a coin's ticker would otherwise be logged with the coin's tick health.
              return krakenWebSocketAdapter.splitByCarriedClass('tick_health',
                positions.map(p => ({ symbol: p.symbol, assetClass: p.assetClass }))).carried;
            } catch {
              return [];
            }
          });
          
          // ── P19-B8.5 (SINGLE-WRITER BALANCE — Kyle structural directive 2026-07-15,
          // Langston-endorsed; supersedes both the REB 2.8.11 write AND the morning's
          // ANCHOR_GUARD override) ──────────────────────────────────────────────────────
          // portfolio_state.balance is the WORKING COPY of the anchor ledger, and it is
          // now writable by executeReanchor ONLY (one writer, period — Kyle: "make the
          // ledger use ONLY the correct numbers and feed"). The engine start therefore
          // WRITES NOTHING here: it READS the ledger and VERIFIES the session row agrees,
          // fixing the SESSION (never the state) on divergence. The $800 incident becomes
          // structurally impossible — there is no session→state write path left to abuse;
          // the guard decayed from override-machinery into this assertion. The old
          // write-failure rollback framework (stop manager / restore previousBalance /
          // fail session) is deleted with the write it existed to protect.
          // 9.8.D retained: a session without a startingBalance is still a hard fault.
          if (!sessionData.startingBalance) {
            throw new Error('[9.8.D] CRITICAL: startingBalance is missing from session data - cannot verify against the anchor ledger');
          }
          const startBalance = parseFloat(sessionData.startingBalance);
          try {
            const { getRatioStampInputs } = await import('./portfolio-anchor-service.js');
            const anchorInputs = await getRatioStampInputs(mode as 'paper' | 'live');
            if (anchorInputs && Math.abs(startBalance - anchorInputs.anchorBalance) > 0.005) {
              console.error(
                `[P19-B8.5][ANCHOR_ASSERT] session startingBalance $${startBalance} diverges from the anchor-ledger truth ` +
                `$${anchorInputs.anchorBalance} (anchorVersion=${anchorInputs.anchorVersion}, mode=${mode}, ` +
                `sessionId=${sessionData.sessionId}, startedBy=${sessionData.startedBy ?? 'unknown'}) — ` +
                `re-aligning the SESSION row to the ledger (portfolio_state is single-writer and was not touched). ` +
                `Whatever supplied $${startBalance} is the bug; trace its route from this sessionId.`
              );
              try {
                // updateActiveEngineSession keys by the row UUID (dbSession.id), not the paper_x sessionId.
                await storage.updateActiveEngineSession(dbSession.id, { startingBalance: anchorInputs.anchorBalance.toString() } as any);
              } catch (sessFixErr: any) {
                console.error('[P19-B8.5][ANCHOR_ASSERT] session-row re-align failed (ledger remains authoritative regardless):', sessFixErr?.message ?? sessFixErr);
              }
            } else if (anchorInputs) {
              console.log(`[P19-B8.5][ANCHOR_ASSERT] session $${startBalance} == ledger $${anchorInputs.anchorBalance} (anchorVersion=${anchorInputs.anchorVersion}) — coherent, nothing written`);
            }
          } catch (assertErr: any) {
            // Assertion failure must never block an engine start — loud, not fatal.
            console.error('[P19-B8.5][ANCHOR_ASSERT] assertion evaluation failed (start proceeds; ledger remains authoritative):', assertErr?.message ?? assertErr);
          }
        } catch (managerError: any) {
          console.error('[ENGINE_ERROR] Manager start failed:', managerError);
          throw new Error(`Failed to start trading engine: ${managerError.message}`);
        }
        
        // Register global session for status tracking
        if (typeof (global as any).registerSimulationSession === 'function') {
          (global as any).registerSimulationSession({
            sessionId,
            startedBy: options?.startedBy || 'manual',
            startTime: startedAt,
            isRunning: true,
            type: 'paper'
          });
          console.log('[ActiveEngineService] Global session registered');
        }
        
        // Emit cluster bus event for distributed awareness
        try {
          const { clusterBus } = await import('./cluster-bus.js');
          clusterBus.emit('active_engine_started', {
            sessionId,
            userId,
            startedAt: startedAt.toISOString(),
            startedBy: options?.startedBy || 'manual',
            mode: 'paper',
          });
        } catch (busError) {
          console.warn('[ActiveEngineService] Failed to emit cluster bus event:', busError);
          // Non-blocking error - simulation still works
        }

        // Emit start acknowledgment log (backward compatibility)
        console.log(`[TradeEngine] start_ack { runId: "${sessionId}", mode: "paper", t: "${startedAt.toISOString()}" }`);
        
        // Phase 8.8.3-C5-1: Balance Reconciliation at session start
        await c5FinancialDiagnostics.logBalanceReconciliation('paper', 'session_start');
        
        return {
          success: true,
          message: 'Paper trading simulation started successfully. Monitoring live market data and executing trades in simulation mode.',
          data: {
            sessionId: dbSession.sessionId,
            startedAt: dbSession.startedAt,
            status: dbSession.status,
            mode: dbSession.mode,
            startingBalance: dbSession.startingBalance,
          },
          shouldBroadcast: true, // Phase 41F-B: Trigger broadcasts after queue completion
        };
      } catch (error: any) {
        // Phase 41C-FIX: Complete rollback - clean up manager AND database session
        if (startingManager) await stopFailedPaperStart(startingManager);
        
        // Roll back only the session this attempt created or was trying to resume.
        try {
          if (startingSession) {
            console.log(`[ActiveEngineService] Rolling back database session: ${startingSession.sessionId}`);
            await storage.updateActiveEngineSession(startingSession.id, { status: 'failed' });
          }
        } catch (rollbackError) {
          console.error('[ActiveEngineService] Failed to rollback database session:', rollbackError);
        }
        
        console.error('[ActiveEngineService] Error during start, rollback complete:', error);
        throw error;
      }
    });
    
    // Publish the result after the start job returns (non-blocking).
    if (queueResult.shouldBroadcast) {
      console.log('[41F-B][BROADCAST] Firing engine state sync and broadcasts (async, non-blocking)');
      const mode = 'paper';
      
      // Update trading state (triggers internal broadcasts) - don't block HTTP response
      tradingStateSync.setEngineActive(userId, true, mode)
        .catch((err) => { void raiseEngineFlagWriteAlert('start', err, mode); throw err; })
        .then(() => tradingStateSync.setTradingMode(userId, 'paper', userId, 'Paper simulation started'))
        .then(() => {
          console.log('[41F-B][BROADCAST] Engine state sync completed successfully');
        })
        .catch(err => {
          console.error('[41F-B][BROADCAST] Error in state sync/broadcast:', err);
        });
    }
    
    return queueResult;
  } catch (error: any) {
    console.error('[41F][QUEUE] startActiveEngine queue error:', error);
    return {
      success: false,
      message: `Error starting paper trading simulation: ${error.message}`,
      error: error.message || 'Failed to start paper trading simulation',
    };
  }
}

/**
 * Stop paper trading simulation (IDEMPOTENT)
 * - Checks database for running session
 * - If no running session, returns success (already stopped)
 * - If running session exists, stops manager and updates database
 * - Emits cluster bus event on successful stop
 */
export async function stopActiveEngine(
  userId: string,
  // B-SIZING-DEC-RESTORE increment 3 (PRE_AUDIT §16.4 B1): how the stop's flatten labels its closes. The reset
  // passes 'reset'; every other stop is unchanged ('manual_stop').
  closeType: FlattenCloseType = 'manual_stop',
): Promise<ActiveEngineResult> {
  console.log(`[41F][QUEUE] stopActiveEngine called (userId: ${userId}, closeType: ${closeType})`);
  
  // Phase 41F: Use operation queue instead of busy flag and operation lock
  try {
    const queueResult = await activeOperationQueue.enqueue(
    async () => {
      try {
        // Phase 3D: Mode-based session lookup
        const mode = 'paper';
        const existingSession = await storage.getRunningEngineSession(mode);
        
        if (!existingSession) {
          // IDEMPOTENT: No running session, return success
          console.log('[ActiveEngineService] Paper trading already stopped or not started');
          
          // Phase 27.F.9: Clean up orphaned in-memory manager if exists
          const orphanedManager = getGlobalActiveEngineManager();
          if (orphanedManager) {
            console.log('[ActiveEngineService] Cleaning up orphaned manager');
            try {
              await orphanedManager.stop();
            } catch (cleanupError) {
              console.warn('[ActiveEngineService] Error cleaning up manager:', cleanupError);
            }
            clearGlobalActiveEngineManager();
          }
          
          if (!await paperEntryPublication.drain(PAPER_ENTRY_DRAIN_BUDGET_MS)) return paperEntryDrainRefusal();
          return {
            success: true,
            message: 'Paper trading simulation already stopped',
            data: { isIdempotentReuse: true },
            shouldBroadcast: false, // Phase 41F-B: No broadcast needed for idempotent reuse
          };
        }

        // Phase 27.F.9: Stop portfolio manager and clear both references
        const currentManager = getGlobalActiveEngineManager();
        if (!currentManager && !await paperEntryPublication.drain(PAPER_ENTRY_DRAIN_BUDGET_MS)) {
          return paperEntryDrainRefusal();
        }
        const t0 = Date.now();
        // B-SIZING-DEC-RESTORE increment 3 (fresh-reader finding): what the stop's flatten ACTUALLY did, returned to the
        // caller. The reset script refuses on anything but a clean flatten; until now every outcome here was log-only,
        // and a failed close reached the caller as a plain success after the orphan cleanup below deleted it.
        const flattenReport: StopFlattenReport = {
          ran: false, threw: false, closedCount: 0, failedCount: 0, skippedCount: 0,
          leftOpen: [], orphansDeleted: [], orphansKept: [], reconcile: null,
        };
        
        if (currentManager) {
          // Phase 8.8.3-I2: CORRECTED STOP SEQUENCE
          // 1. Set stop-in-progress flag FIRST to block new trades via ENGINE_STOPPING check
          console.log('[8.8.3-I2][STOP_FLOW][1_BEGIN] Hard stop sequence initiated');
          console.log('[8.8.3-I2][STOP_FLOW][2_SETTING_STOP_FLAG] ENGINE_STOPPING flag set');
          currentManager.markStopInProgress();
          
          try {
            // 2. Stop execution engine FIRST (stops signals and execution loop)
            // This prevents any new trades from being processed while we close positions
            // B-FEED-MISMATCH-FIX P2: positions the flatten deliberately LEFT OPEN (no observed price at all).
            // Carried explicitly into the orphan cleanup and the reconciler below — neither may delete or book them.
            const _deliberatelyOpen = new Map<string, { symbol: string; assetClass: unknown }>(); // positionId -> instrument
            console.log('[8.8.3-I2][STOP_FLOW][3_STOPPING_EXECUTION_ENGINE]');
            await currentManager.stop();
            if (!await paperEntryPublication.drain(PAPER_ENTRY_DRAIN_BUDGET_MS)) return paperEntryDrainRefusal();
            console.log('[8.8.3-I2][STOP_FLOW][4_EXECUTION_ENGINE_STOPPED]');
            
            // 3. Force-close all open positions AFTER engine is stopped
            // This ensures no race condition - engine is dead, now clean up positions
            console.log('[8.8.3-I2][STOP_FLOW][5_FORCE_CLOSE_START] Closing all open positions...');
            try {
              const closeResult = await currentManager.forceCloseAllOpenPositionsOnStop(closeType);
              for (const d of closeResult.details) {
                if (d.status === 'left_open') _deliberatelyOpen.set(d.positionId, { symbol: d.symbol, assetClass: d.assetClass });
              }
              flattenReport.ran = true;
              flattenReport.closedCount = closeResult.closedCount;
              flattenReport.failedCount = closeResult.failedCount;
              flattenReport.skippedCount = closeResult.skippedCount;
              flattenReport.leftOpen = [..._deliberatelyOpen.values()].map(v => v.symbol);
              console.log('[8.8.3-I2][STOP_FLOW][6_FORCE_CLOSE_RESULT]', {
                closedCount: closeResult.closedCount,
                failedCount: closeResult.failedCount,
                skippedCount: closeResult.skippedCount,
                details: closeResult.details.map((d: { positionId: string; symbol: string; status: string; reason?: string }) => `${d.symbol}:${d.status}${d.reason ? ':' + d.reason : ''}`),
              });
              
              // Log each position closure for verification
              for (const detail of closeResult.details) {
                console.log(`[8.8.3-I2][STOP_FLOW][POSITION_CLOSED] ${detail.symbol} (${detail.positionId}): ${detail.status}${detail.reason ? ' - ' + detail.reason : ''}`);
              }
            } catch (closeErr) {
              flattenReport.threw = true;
              console.error('[8.8.3-I2][STOP_FLOW][FORCE_CLOSE_ERROR]', closeErr);
              // Non-blocking: continue with stop even if force-close fails
            }
            
            // 4. DB verification after force-close - ensure no open positions remain
            console.log('[8.8.3-I2][STOP_FLOW][7_DB_VERIFICATION]');
            try {
              const remainingOpen = await storage.getActiveOpenPositions('paper');
              if (remainingOpen.length > 0) {
                console.error('[8.8.3-I2][STOP_FLOW][CRITICAL] OPEN POSITIONS REMAIN AFTER FORCE-CLOSE!', {
                  count: remainingOpen.length,
                  ids: remainingOpen.map(p => p.id),
                  symbols: remainingOpen.map(p => p.symbol),
                });
                
                // Attempt cleanup: mark remaining positions as closed in DB
                for (const orphan of remainingOpen) {
                  // ⛔ B-FEED-MISMATCH-FIX P2 (Langston Step-1 BLOCKER-1): a position the flatten LEFT OPEN for want of
                  // any observed price is NOT an orphan. Deleting it here is what used to hand it to the reconciler,
                  // which then booked it at its ENTRY price — the harm this batch removes, by a second route.
                  if (_deliberatelyOpen.has(orphan.id)) {
                    console.error(`[B-FEED-MISMATCH-FIX][STOP_FLOW] ${orphan.symbol} (${orphan.id}) left OPEN deliberately (no observed price) — NOT deleted; alert raised by the flatten`);
                    continue;
                  }
                  if (orphan.assetClass === 'xstock_spot') {
                    const tradeId = (orphan.metadata as { tradeId?: string } | null)?.tradeId;
                    try {
                      const exact = typeof tradeId === 'string' && tradeId
                        ? await storage.getPaperXstockTrade({ ...orphan, id: tradeId }) : undefined;
                      const removed = exact && orphan.state === 'open' && (exact.closedAt
                          ? await storage.removeClosedPaperXstockPosition(exact, orphan)
                          : (await closeStaleRecordAtReference('paper', exact, orphan)) === 'closed');
                      if (removed) {
                        krakenWebSocketAdapter.releaseIntentReason(orphan.assetClass, orphan.symbol, 'open'); // P13: refused for an xStock
                        flattenReport.orphansDeleted.push(orphan.symbol);
                      } else if (await storage.getActiveOpenPosition('paper', orphan.id)) {
                        flattenReport.orphansKept.push(orphan.symbol);
                        console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][ORPHAN_KEPT] ${orphan.symbol} pos=${orphan.id} exact filled position could not be reconciled`);
                      }
                    } catch (cleanupErr) {
                      flattenReport.orphansKept.push(orphan.symbol);
                      console.error(`[B-XSTOCK-BID-TRIGGER-RELAND][ORPHAN_KEPT] ${orphan.symbol} pos=${orphan.id}`, cleanupErr);
                    }
                    continue;
                  }
                  // ⛔ B-CLOSE-WRITER-COSTS P-17 (Langston BLOCKER-1, A-8): FINISH THE RECORD FIRST. This step used to delete the
                  // position and rely on the reconciler running later to close its record — nothing enforced that. The record is
                  // resolved by the position's `tradeId`, else by the close key (symbol, mode, class); an open one is closed at the
                  // observed reference through the shared engine-stop close. Unresolved, or not priceable ⇒ the position is KEPT.
                  {
                    const _tid = (orphan.metadata as any)?.tradeId as string | undefined;
                    let _orec: any = _tid ? await storage.getClosedTrade('paper', _tid) : undefined;
                    if (!_orec) {
                      const _ocls = asValidAssetClass((orphan as any).assetClass);
                      const _ok = _ocls ? await storage.findOpenTradeRecord('paper', orphan.symbol, _ocls) : null;
                      if (_ok?.status === 'one') {
                        _orec = _ok.record;
                        // Langston Part C NEW-1: resolved BY KEY ⇒ stamp the id back BEFORE the record is finished, so a failed
                        // delete below leaves a position the restore will refuse (409) rather than double-book.
                        // FAIL-CLOSED HERE (Langston's NEW-1 condition): this branch is already a keep-and-report exit, so a
                        // failed stamp DEFERS one orphan cleanup instead of refusing a close — the record is left OPEN and the
                        // stamp-fail-AND-delete-fail conjunction cannot arise. (The engine site stays best-effort.)
                        if (!(await stampPositionTradeId('paper', orphan, _orec.id))) {
                          console.error(`[B-CLOSE-WRITER-COSTS][STOP_FLOW] orphan ${orphan.symbol} (${orphan.id}): its record ${_orec.id} resolved by key but the tradeId stamp FAILED — record left open, position KEPT; reported in orphansKept`);
                          flattenReport.orphansKept.push(orphan.symbol);
                          continue;
                        }
                      }
                    }
                    // B-DB-UNREACHABLE-POSTURE PL-7 (#1260): 'already_closed' is finished too — another writer booked the record between
                    // the read above and the write; that is the same state as `closedAt != null` and the position is an orphan.
                    const _finishedOutcome = _orec && _orec.closedAt == null ? await closeStaleRecordAtReference('paper', _orec) : undefined;
                    const _finished = !!_orec && (_orec.closedAt != null || _finishedOutcome === 'closed' || _finishedOutcome === 'already_closed');
                    if (!_finished) {
                      console.error(`[B-CLOSE-WRITER-COSTS][STOP_FLOW] orphan ${orphan.symbol} (${orphan.id}): ${_orec ? 'its record could not be finished' : 'no trade record resolves'} — position KEPT, not deleted`);
                      if (!_orec) {
                        try {
                          const { addAlert } = await import('./system-alerts.js');
                          await addAlert({
                            triggers_at: new Date(), category: 'breakage', severity: 'critical',
                            title: `Position ${orphan.symbol} cannot close: its trade record is not resolvable`,
                            body: `During an engine stop, the paper position ${orphan.id} in ${orphan.symbol} remained after the flatten and no open `
                              + `trade record resolves for it (no tradeId, and none or several by symbol, mode and class). It is KEPT rather than `
                              + `deleted without its record (KD-17). If NONE exists, restore it from the position on staging: \`npx tsx `
                              + `server/scripts/restore-trade-record.ts ${orphan.id} --by <actor>\` (or POST /active-engine/positions/${orphan.id}/restore-record); if SEVERAL, find how the duplicate was `
                              + `written and fix it by hand. The engine then closes it. B-CLOSE-WRITER-COSTS P-17/P-12. DISPOSITION: RESOLVE, do not ACK.`,
                            dedupe_key: instrumentAlertKey('close-record-unresolved', 'paper', orphan.assetClass, orphan.symbol),
                          });
                        } catch (alertErr) {
                          console.error('[B-CLOSE-WRITER-COSTS][STOP_FLOW] addAlert failed:', alertErr);
                        }
                      }
                      flattenReport.orphansKept.push(orphan.symbol);
                      continue;
                    }
                  }
                  console.log(`[8.8.3-I2][STOP_FLOW][CLEANUP] Force-removing orphan position: ${orphan.symbol} (${orphan.id})`);
                  try {
                    await storage.deleteActiveOpenPosition('paper', orphan.id);
                    // #1222 OBJ-5 (Langston Step-4 item 3): the position is gone, so it no longer wants its feed. Release only —
                    // no unsubscribe here (as before; the stop flow does not touch subscriptions). B-SYMBOL-CLASS-IDENTITY P13:
                    // the orphan's class goes with it, so an xStock orphan on a coin's ticker cannot withdraw the coin's reason.
                    krakenWebSocketAdapter.releaseIntentReason(orphan.assetClass, orphan.symbol, 'open');
                    flattenReport.orphansDeleted.push(orphan.symbol);
                    console.log(`[8.8.3-I2][STOP_FLOW][CLEANUP_SUCCESS] Removed orphan: ${orphan.id}`);
                  } catch (cleanupErr) {
                    console.error(`[8.8.3-I2][STOP_FLOW][CLEANUP_FAILED] Could not remove orphan: ${orphan.id}`, cleanupErr);
                    // B-CLOSE-WRITER-COSTS P-17 (Langston Part C C-2): the record was FINISHED above and the delete failed, so a live
                    // position now sits on a finished record. Reported HERE, at the point of failure — the stop is not a clean
                    // flatten, and paper-reset-3000 must refuse on it (it reads orphansKept). The next start surfaces it again
                    // through the close's record check (P-2), but the stop must not report success.
                    flattenReport.orphansKept.push(orphan.symbol);
                    console.error(`[B-CLOSE-WRITER-COSTS][STOP_FLOW] orphan ${orphan.symbol} (${orphan.id}): its record was finished but the delete FAILED — position KEPT on a finished record; reported in orphansKept`);
                  }
                }
              } else {
                console.log('[8.8.3-I2][STOP_FLOW][8_DB_VERIFICATION_PASSED] All positions successfully closed');
              }
            } catch (verifyErr) {
              console.error('[8.8.3-I2][STOP_FLOW][DB_VERIFICATION_ERROR]', verifyErr);
            }
            
            // Phase 8.8.3-I3: Reconcile incomplete trades (close stale trades without open positions)
            console.log('[8.8.3-I3][STOP_FLOW][RECONCILE_START] Checking for stale trades...');
            try {
              const reconcileResult = await reconcileIncompleteTrades('paper', existingSession.sessionId, [..._deliberatelyOpen.values()]);
              flattenReport.reconcile = reconcileResult;
              console.log('[8.8.3-I3][STOP_FLOW][RECONCILE_RESULT]', reconcileResult);
            } catch (reconcileErr) {
              console.error('[8.8.3-I3][STOP_FLOW][RECONCILE_ERROR]', reconcileErr);
              // Non-blocking: continue with stop even if reconciliation fails
            }
            
            clearGlobalActiveEngineManager();
            console.log(`[8.8.3-I2][STOP_FLOW][9_COMPLETE] Manager shutdown completed in ${Date.now() - t0}ms`);
          } finally {
            // 5. Always clear the stop flag in finally block
            currentManager.clearStopInProgress();
            console.log('[8.8.3-I2][STOP_FLOW][10_STOP_FLAG_CLEARED] ENGINE_STOPPING flag cleared');
            
            // Phase 8.8.3-I3: Stop periodic invariant check for RTB metrics
            rtbMetricsService.stopInvariantCheck();
            
            // Phase 8.8.3-I4 B4: Stop periodic price tick health logging
            krakenWebSocketAdapter.stopPriceTickHealthLogging();
            
            console.log('[8.8.3-I2][STOP_FLOW][END] Hard stop sequence complete');
          }
        } else {
          console.warn('[ActiveEngineService] No active manager found, updating database only');
        }
        
        // Deregister global session
        if (typeof (global as any).deregisterSimulationSession === 'function') {
          (global as any).deregisterSimulationSession();
          console.log('[ActiveEngineService] Global session deregistered');
        }

        // Calculate final metrics
        const stoppedAt = new Date();
        const runDuration = stoppedAt.getTime() - new Date(existingSession.startedAt).getTime();

        // Update session in database (end DB session).
        // B-ENGINE-STOP-DURATION-COLUMN (#1067): (1) only `status` + `stoppedAt` — the elapsed duration is derived
        // from started_at/stopped_at, never written (it overflowed a 32-bit integer column at 24.85 days: the
        // 2026-09-20 and 2026-10-06 incidents). (2) A failure here no longer skips the teardown below (the window
        // resets, the bus emit, the reconciliation log and — outside the queue — clearing the engine flag): the
        // positions are already flattened, so leaving the flag set would make the next boot resume a dead engine.
        // The stop still FAILS LOUDLY (success:false naming the session write, plus one breakage alert).
        const t1 = Date.now();
        console.log('[41E-S][TIMING] Starting DB session update...');
        let sessionWriteError: string | null = null;
        try {
          await storage.updateActiveEngineSession(existingSession.id, {
            status: 'stopped',
            stoppedAt: stoppedAt,
          });
          console.log(`[41E-S][TIMING] DB session update completed in ${Date.now() - t1}ms`);
        } catch (writeErr: any) {
          sessionWriteError = writeErr?.message ?? String(writeErr);
          console.error(`[B-ENGINE-STOP-DURATION-COLUMN][SESSION_WRITE_FAILED] session ${existingSession.sessionId}: ${sessionWriteError} — teardown continues; the row stays 'running' (alert raised below, after the in-queue flag clear)`);
        }

        // REB 2.8.5C: Reset 24h window and hourly scan history on ACTIVE → STOPPED
        console.log('[REB 2.8.5C] Resetting FX5 24h window and hourly scan history for paper mode');
        reset24hWindow('paper');
        resetHourlyScanHistory('paper');

        console.log(`[ActiveEngineService] Stopped session: ${existingSession.sessionId}, duration: ${runDuration}ms`);
        console.log('[ActiveEngineService] Manager cleared (service + global), DB session ended');
        console.log('[41F-B] Critical teardown complete, preparing HTTP response...');

        // Emit cluster bus event for distributed awareness
        try {
          const { clusterBus } = await import('./cluster-bus.js');
          clusterBus.emit('active_engine_stopped', {
            sessionId: existingSession.sessionId,
            userId,
            stoppedAt: stoppedAt.toISOString(),
            runDurationMs: runDuration,
            mode: 'paper',
          });
        } catch (busError) {
          console.warn('[ActiveEngineService] Failed to emit cluster bus event:', busError);
          // Non-blocking error
        }

        // Emit stop acknowledgment log (backward compatibility)
        console.log(`[TradeEngine] stop_ack { mode: "paper", t: "${stoppedAt.toISOString()}" }`);
        
        // Phase 8.8.3-C5-1: Balance Reconciliation at session stop/reset
        await c5FinancialDiagnostics.logBalanceReconciliation('paper', 'stop_reset');
        
        if (sessionWriteError) {
          // Clear the engine flag INSIDE the queue job, before returning. The normal path clears it outside the
          // queue, asynchronously; here the row is still `running`, and the start-new flow (routes.ts B8.2 START)
          // calls startActiveEngine straight after this stop — it must see the flag OFF, or it would adopt the
          // leftover row instead of closing it. ONLY the DB write runs in-queue (Langston Step-4 condition 2): the
          // broadcast fan-out stays outside the queue job (Phase 41F-B) — the queue has no per-job timeout, so a
          // hung broadcast here would hold the start behind it. The outer setEngineActive still runs on
          // shouldBroadcast:true and does the fan-out. CONDITIONAL (condition 3): if THIS write also fails, an
          // immediate start reads the flag ON and adopts the leftover — so the alert states which happened.
          let flagCleared = false;
          try {
            await storage.updateSystemContext('paper', { isEngineActive: false });
            flagCleared = true;
          } catch (flagErr: any) {
            console.error(`[B-ENGINE-STOP-DURATION-COLUMN][SESSION_WRITE_FAILED] in-queue flag clear failed: ${flagErr?.message}`);
          }
          try {
            const { addAlert } = await import('./system-alerts.js');
            await addAlert({
              triggers_at: new Date(),
              title: 'Engine stop could not record the session as stopped',
              body: flagCleared
                ? `The paper engine stopped (positions flattened, engine flag cleared) but writing session ${existingSession.sessionId} as stopped failed: ${sessionWriteError}. The row still reads 'running'; the next start closes it before creating a new session.`
                : `The paper engine stopped (positions flattened) but writing session ${existingSession.sessionId} as stopped failed (${sessionWriteError}) AND clearing the engine flag failed. The row reads 'running' and the flag reads ON, so a start will ADOPT this stale session instead of closing it — close the row by hand (status 'stopped') before starting.`,
              severity: flagCleared ? 'warning' : 'critical',
              category: 'breakage',
              metadata: { sessionId: existingSession.sessionId, flagCleared },
              dedupe_key: 'engine-stop-session-write-failed-paper',
            });
          } catch (alertErr: any) {
            console.error(`[B-ENGINE-STOP-DURATION-COLUMN][SESSION_WRITE_FAILED] alert write failed: ${alertErr?.message}`);
          }
          return {
            success: false,
            message: `Paper trading stopped, but recording session ${existingSession.sessionId} as stopped failed: ${sessionWriteError}`,
            error: `session write failed: ${sessionWriteError}`,
            data: {
              sessionId: existingSession.sessionId,
              stoppedAt,
              runDurationMs: runDuration,
              flatten: flattenReport,
              sessionWriteFailed: true,
              flagCleared,
            },
            shouldBroadcast: true, // still clear the engine flag below — the engine IS stopped
          };
        }

        return {
          success: true,
          message: 'Paper trading simulation stopped successfully. Final report generated.',
          data: {
            sessionId: existingSession.sessionId,
            stoppedAt,
            runDurationMs: runDuration,
            flatten: flattenReport,
          },
          shouldBroadcast: true, // Phase 41F-B: Trigger broadcasts after queue completion
        };
      } catch (error: any) {
        console.error('[ActiveEngineService] Error during stop:', error);
        throw error;
      }
    },
    {
      userId,
      mode: 'paper',
      action: 'stop',
    }
  );
    
    // Phase 41F-B-2: Fire state sync & broadcasts OUTSIDE queue job (non-blocking)
    if (queueResult.shouldBroadcast) {
      console.log('[41F-B][BROADCAST] Firing engine stop state sync and broadcasts (async, non-blocking)');
      const mode = 'paper';
      const t2 = Date.now();
      
      // Update trading state (triggers internal broadcasts) - don't block HTTP response
      tradingStateSync.setEngineActive(userId, false, mode)
        .catch((err) => { void raiseEngineFlagWriteAlert('stop', err, mode); throw err; })
        .then(async () => {
          console.log(`[41F-B][BROADCAST] State sync completed in ${Date.now() - t2}ms`);
          
          // Verify system_context status in background
          const t3 = Date.now();
          const stoppedContext = await storage.getSystemContext(mode);
          console.log(`[41F-B][BROADCAST] Context verification completed in ${Date.now() - t3}ms`);
          
          if (stoppedContext && !stoppedContext.isEngineActive) {
            console.log('[41F-B][BROADCAST] ✅ Verified system_context.isEngineActive = false');
          } else {
            console.warn('[41F-B][BROADCAST] ⚠️ Failed to verify engine inactive state');
          }
        })
        .catch(err => {
          console.error('[41F-B][BROADCAST] Error in state sync/broadcast:', err);
        });
    }
    
    return queueResult;
  } catch (error: any) {
    console.error('[41F][QUEUE] stopActiveEngine queue error:', error);
    return {
      success: false,
      message: `Error stopping paper trading simulation: ${error.message}`,
      error: error.message || 'Failed to stop paper trading simulation',
    };
  }
}

/**
 * Get paper trading simulation status with state reconciliation
 * - Queries database for authoritative session state
 * - Reconciles with in-memory manager state
 * - Returns unified status with diagnostics
 */
export async function getActiveEngineStatus(userId: string): Promise<any> {
  try {
    // Phase 3D: Get session from database using mode (single source of truth)
    const mode = 'paper';
    const dbSession = await storage.getRunningEngineSession(mode);
    
    // Get in-memory manager state (check for both null and undefined)
    const hasManager = !!getGlobalActiveEngineManager('paper');
    
    // State reconciliation diagnostics
    const isConsistent = (dbSession !== undefined) === hasManager;
    
    if (!isConsistent) {
      console.warn('[ActiveEngineService] State desync detected:', {
        hasDbSession: !!dbSession,
        hasManager,
        sessionId: dbSession?.sessionId || null,
      });
    }

    return {
      // B-ENGINE-HEARTBEAT-DEAD-PATHS (#1158): running = an engine actually runs (the manager). A session row
      // with no manager is a leftover or a crash-to-boot gap, not a running engine; `diagnostics.hasDbSession`
      // still reports the row. Readers (row 59g1, after the orchestrator audit route was removed): the three
      // /active-engine routes (metrics, health, close-all) — each also guards on its own getGlobalActiveEngineManager
      // ('paper'), the same object hasManager reads, so this field decides none of their answers (it can only refuse
      // harder across the await between the two reads), and none of them reads sessionInfo or diagnostics. The
      // awaited getRunningEngineSession therefore decides nothing for them; removing the call is a behaviour change.
      isRunning: hasManager,
      sessionInfo: dbSession ? {
        sessionId: dbSession.sessionId,
        startTime: dbSession.startedAt,
        mode: dbSession.mode,
        status: dbSession.status,
        startedBy: dbSession.startedBy,
        startingBalance: dbSession.startingBalance,
      } : null,
      diagnostics: {
        hasDbSession: !!dbSession,
        hasManager,
        isConsistent,
        reconciliationNeeded: !isConsistent,
      },
    };
  } catch (error: any) {
    console.error('[ActiveEngineService] Error getting status:', error);
    return {
      isRunning: false,
      sessionInfo: null,
      error: error.message,
    };
  }
}

/**
 * Phase 27.F.8: Reset ActiveEngine service state
 * Clears all in-memory state to ensure clean startup
 * Call this on server boot to prevent ghost managers from persisting across restarts
 */
export function resetActiveEngineService(): void {
  console.log('[ActiveEngineService] Resetting service state...');
  
  // Clear in-memory manager (per-mode). P19-B4b D5: routed through the accessor; the vestigial
  // operation-lock clear was removed (mechanism deleted — see DELETED_COMPONENTS_LOG.md).
  const orphanedManager = getGlobalActiveEngineManager('paper');
  if (orphanedManager) {
    console.log('[ActiveEngineService] Clearing orphaned manager from previous session');
    try {
      // Attempt graceful stop if manager has stop method
      if (typeof orphanedManager.stop === 'function') {
        orphanedManager.stop().catch((err: any) => {
          console.warn('[ActiveEngineService] Error during manager cleanup:', err);
        });
      }
    } catch (error) {
      console.warn('[ActiveEngineService] Failed to stop orphaned manager:', error);
    }
    clearGlobalActiveEngineManager('paper');
  }

  console.log('[ActiveEngineService] ✅ Reset complete - clean state confirmed');
  console.log('[ActiveEngineService] Initialized - no active sessions');
  console.log('[ActiveEngineService] State: { hasManager: false, hasDbSession: false }');
}

/**
 * R9.3.HF-4.FIX: Resume active engines after server restart
 * Checks trading state and restarts engines that should be running
 * This ensures Central Clock subscribers (TCL watchdog, FX5 scanner, Stage3 emitter) are rehydrated
 */
export async function resumeActiveEngines(): Promise<void> {
  console.log('[R9.3.HF-4.FIX] Checking for engines that should be resumed...');
  // B-DB-UNREACHABLE-POSTURE PL-5 (#1260): true once the paper manager has started. Before that, a lost
  // database is rethrown so the boot's retry can wait and re-run this whole check; after it, nothing is
  // rethrown, so a re-run can never start a second paper engine.
  let paperStarted = false;
  
  try {
    // Check if paper engine should be running
    const paperContext = await storage.getSystemContext('paper');
    const isPaperActive = paperContext?.isEngineActive === true;
    
    console.log(`[R9.3.HF-4.FIX] Paper engine state: isEngineActive=${isPaperActive}`);
    
    if (isPaperActive) {
      console.log('[R9.3.HF-4.FIX] Paper engine should be running - resuming...');
      
      // Check if there's an existing session in the database
      const existingSession = await storage.getRunningEngineSession('paper');
      
      if (existingSession) {
        console.log(`[R9.3.HF-4.FIX] Found active session: ${existingSession.sessionId}`);

        // P19-B8.2 (OBJ-2, resume-hardening seam 1 of 2): the resume REFUSES —
        // loudly, with zero writes — when the session row's balance OR the
        // persisted portfolio balance is absent/NULL/unparseable. The engine
        // must never wake up believing an invented number (the deleted schema
        // defaults were exactly that vector). The app layer owns this invariant;
        // the schema NOT NULL constraint is only the backstop.
        const sessionBalance = Number.parseFloat(String(existingSession.startingBalance ?? ''));
        const { getAnchorState } = await import('./portfolio-anchor-service.js');
        const anchorState = await getAnchorState('paper');
        if (!Number.isFinite(sessionBalance) || sessionBalance <= 0 || !anchorState || !(anchorState.balance > 0)) {
          const detail =
            `session.startingBalance=${existingSession.startingBalance ?? 'ABSENT'}, ` +
            `portfolio_state=${anchorState ? `$${anchorState.balance}` : 'NO ROW'}`;
          console.error(`[B8.2][RESUME-REFUSED] Paper resume refused — no trustworthy balance (${detail}). isEngineActive reset to false; start a new session.`);
          await storage.updateSystemContext('paper', { isEngineActive: false });
          // B-STAGING-LIVENESS-WATCH (#520): a refused session row must not stay
          // 'running' — it would re-refuse (and re-alert) on every subsequent boot.
          // Mark it stopped; the alert below is the durable record of why.
          try {
            await storage.updateActiveEngineSession(existingSession.id, {
              status: 'stopped',
              stoppedAt: new Date(), // B-ENGINE-STOP-DURATION-COLUMN (#1067): no elapsed write
            });
            console.error(`[B8.2][RESUME-REFUSED] Session ${existingSession.sessionId} marked stopped (refused rows do not linger).`);
          } catch (stopErr: any) {
            console.error(`[B8.2][RESUME-REFUSED] failed to mark refused session stopped: ${stopErr?.message}`);
          }
          try {
            const { addAlert } = await import('./system-alerts.js');
            await addAlert({
              triggers_at: new Date(),
              title: 'Paper engine resume REFUSED — no trustworthy balance',
              body: `The restart found a running paper session but could not establish a real balance (${detail}). The engine did NOT start and nothing was written. Start a new session (Kraken-mirror) or investigate the session row.`,
              severity: 'warning',
              category: 'breakage',
              metadata: { sessionId: existingSession.sessionId },
              dedupe_key: 'b8-2-resume-refused-paper',
            });
          } catch (alertErr: any) {
            console.error(`[B8.2][RESUME-REFUSED] alert write failed: ${alertErr?.message}`);
          }
          return;
        }

        // Import and start the manager
        const { ActivePortfolioManager } = await import('./active-portfolio-manager.js');
        const manager = new ActivePortfolioManager('paper', existingSession.startedBy || 'system-resume');
        setGlobalActiveEngineManager(manager);
        try {
          await manager.start('internal');
        } catch (error) {
          await stopFailedPaperStart(manager);
          throw error;
        }
        paperStarted = true;
        
        // Set trading mode for live pricing
        livePricingAdapter.setTradingMode('paper');
        
        // Broadcast state change
        const { clusterBus } = await import('./cluster-bus.js');
        clusterBus.emit('trading_state_changed', {
          type: 'trading_state_changed',
          payload: {
            mode: 'paper',
            status: 'RUNNING',
            isEngineActive: true,
            isEngineActivePaper: true,
            changeReason: 'Engine resumed after server restart',
            timestamp: new Date().toISOString(),
          },
          mode: 'paper',
          timestamp: new Date().toISOString(),
        });
        
        console.log('[R9.3.HF-4.FIX] ✅ Paper engine resumed successfully');
      } else {
        // B-STAGING-LIVENESS-WATCH (#520): flag-true-but-no-running-session is the
        // silent-halt SYMPTOM. With the operation-queue sweep deleted, this state is
        // unreachable on a healthy boot — so reaching it is a regression alarm, not
        // housekeeping. Reset the flag (still correct) AND say so durably.
        console.error('[R9.3.HF-4.FIX][FLAG_NO_SESSION] isEngineActive=true but NO running session row — resetting flag to false and alerting (post-#520 this should be unreachable)');
        await storage.updateSystemContext('paper', { isEngineActive: false });
        try {
          const { addAlert } = await import('./system-alerts.js');
          await addAlert({
            triggers_at: new Date(),
            category: 'breakage',
            severity: 'warning',
            title: 'Engine expected-state flag set with no running session at boot',
            body: 'resumeActiveEngines found isEngineActive=true for paper but no running session row. The flag was reset to false and the engine was NOT started. Post-#520 (the orphan-sweep deletion) this state should be unreachable — investigate what stopped the session without clearing the flag.',
            metadata: { source: 'resumeActiveEngines', mode: 'paper' },
            dedupe_key: 'resume-flag-no-session-paper',
          });
        } catch (alertErr: any) {
          console.error(`[R9.3.HF-4.FIX][FLAG_NO_SESSION] alert write failed: ${alertErr?.message}`);
        }
      }
    } else {
      console.log('[R9.3.HF-4.FIX] Paper engine is not active - no resume needed');
    }
    
    // Check live engine too (for completeness, though usually handled separately)
    const liveContext = await storage.getSystemContext('live');
    const isLiveActive = liveContext?.isEngineActive === true;
    
    if (isLiveActive) {
      console.log('[R9.3.HF-4.FIX] Live engine marked active but not resuming (requires explicit start)');
      // Live engine requires explicit user action to start for safety
    }
    
    console.log('[R9.3.HF-4.FIX] Engine resume check complete');
  } catch (error) {
    // B-DB-UNREACHABLE-POSTURE PL-5 (#1260): a lost database BEFORE the engine started goes back to the boot,
    // which waits for the database and re-runs this check (server/index.ts, withBootRetry). Every read and
    // write above the start is safe to repeat, and a failed start has already been stopped and cleared.
    if (!paperStarted) {
      const { isDbConnectionClassError } = await import('../db-outage.js');
      if (isDbConnectionClassError(error)) throw error;
    }
    console.error('[R9.3.HF-4.FIX] ❌ Error resuming engines:', error);
    // Don't throw - allow server to continue starting
  }
}
