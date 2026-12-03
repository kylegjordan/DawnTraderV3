import { storage } from '../storage';
import { contextBridge } from './context-bridge';
import type { ActiveExecutionEngine } from './active-execution-engine';
// B-SYMBOL-CLASS-IDENTITY P8: the three per-symbol maps are keyed by the ONE instrument key,
// so a ticker that names both a coin and an xStock holds two entries, never one shared one.
import { assetSymbolKey } from '../markets/asset-symbol-key';
import { isValidAssetClass, type AssetClass } from '../../shared/asset-classes';

/**
 * Phase 27.F.14.MICRO: Micro-Execution Service
 * 
 * Lightweight high-frequency loop that re-checks Ready-to-Buy pairs every few seconds
 * using cached WebSocket prices. Triggers execution when price delta ≥ threshold.
 * 
 * Features:
 * - Configurable interval (5-15s, default 8s)
 * - Price delta trigger (0.20-0.60%, default 0.30%)
 * - Per-symbol cooldown (15s minimum between checks)
 * - Max 5 executions per minute (safety limit)
 * - 3-second price stability window
 * - Paper mode only by default
 */

interface PriceSnapshot {
  symbol: string;
  price: number;
  timestamp: number;
}

interface SymbolCooldown {
  symbol: string;
  lastCheckTime: number;
  lastEvaluationTime: number;
}

export class MicroExecutionService {
  private mode: 'live' | 'paper';
  private isRunning: boolean = false;
  private microLoopInterval: NodeJS.Timeout | null = null;
  private paperEngine: ActiveExecutionEngine | null = null;
  
  // Configuration (loaded from guardrails)
  private intervalMs: number = 8000; // Default 8 seconds
  private priceDeltaTrigger: number = 0.30; // Default 0.30%
  
  // Price tracking — keyed by assetSymbolKey(assetClass, symbol) (B-SYMBOL-CLASS-IDENTITY P8)
  private priceSnapshots: Map<string, PriceSnapshot> = new Map();
  private lastPrices: Map<string, number> = new Map();

  // Safety tracking — keyed by assetSymbolKey(assetClass, symbol) (B-SYMBOL-CLASS-IDENTITY P8)
  private symbolCooldowns: Map<string, SymbolCooldown> = new Map();

  // B-SYMBOL-CLASS-IDENTITY P8 (Langston's condition: a counter WITH a reader). An input that
  // cannot form an instrument key is REFUSED for that one item and counted. The reader is the
  // [KEY_REFUSED] warn line: once per distinct input, and once per micro-check cycle that refused.
  private keyRefusals = 0;
  private readonly refusedInputs: Set<string> = new Set();
  private executionHistory: number[] = []; // Timestamps of recent executions
  private readonly COOLDOWN_MS = 15000; // 15 seconds per-symbol cooldown
  private readonly MAX_EXECUTIONS_PER_MINUTE = 5;
  private readonly STABILITY_WINDOW_MS = 3000; // 3 second stability window
  
  constructor(mode: 'live' | 'paper') {
    this.mode = mode;
  }
  
  /**
   * Link to the main paper execution engine
   */
  setPaperEngine(engine: ActiveExecutionEngine): void {
    this.paperEngine = engine;
  }
  
  /**
   * Start the micro-execution loop
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log(`[MicroLoop:${this.mode}] Already running`);
      return;
    }
    
    // Only run in paper mode by default
    if (this.mode === 'live') {
      console.log(`[MicroLoop:${this.mode}] Disabled in live mode (safety)`);
      return;
    }
    
    // Load configuration from guardrails
    await this.loadConfiguration();
    
    this.isRunning = true;
    console.log(`[MicroLoop] Started with interval=${this.intervalMs} ms, deltaTrigger=${this.priceDeltaTrigger} %`);
    
    // Broadcast micro-loop start
    contextBridge.broadcast({
      type: 'trading_pipeline_event' as any,
      payload: {
        mode: this.mode,
        eventType: 'micro_loop_started',
        message: `Micro-execution loop started (interval: ${this.intervalMs}ms, delta: ${this.priceDeltaTrigger}%)`,
        timestamp: new Date().toISOString()
      }
    });
    
    // Start micro-loop interval
    this.microLoopInterval = setInterval(async () => {
      await this.microCheck();
    }, this.intervalMs);
    
    // Run initial check
    await this.microCheck();
  }
  
  /**
   * Stop the micro-execution loop
   */
  async stop(): Promise<void> {
    this.isRunning = false;
    
    if (this.microLoopInterval) {
      clearInterval(this.microLoopInterval);
      this.microLoopInterval = null;
    }
    
    console.log(`[MicroLoop:${this.mode}] Stopped`);
  }
  
  /**
   * Load configuration from guardrails_v2 table
   * [9.7] Migrated to guardrails_v2 – legacy dollar fields removed
   * Note: microLoopInterval and priceDeltaTrigger are micro-execution specific
   * and use hardcoded defaults since they are not in guardrails_v2
   */
  private async loadConfiguration(): Promise<void> {
    try {
      // [9.7] Use guardrails_v2 for any mode-level configuration
      const guardrails = await storage.getGuardrailsV2({ mode: this.mode });
      
      if (guardrails) {
        // [9.7] Use hardcoded defaults for micro-execution specific settings
        // These are not stored in guardrails_v2, using sensible defaults
        this.intervalMs = 8 * 1000; // 8 seconds default
        this.priceDeltaTrigger = 0.30; // 0.30% default
        
        console.log(`[MicroLoop:${this.mode}][9.7] Config loaded: interval=${this.intervalMs}ms, delta=${this.priceDeltaTrigger}%`);
      }
    } catch (error) {
      console.error(`[MicroLoop:${this.mode}] Failed to load configuration:`, error);
      // Use defaults
    }
  }
  
  /**
   * Update price snapshot from WebSocket feed.
   * B-SYMBOL-CLASS-IDENTITY P8: stored under the instrument key. An input that cannot form a key
   * is refused (counted, warned once per input) and returns false; it never throws to the caller.
   */
  updatePrice(assetClass: AssetClass, symbol: string, price: number): boolean {
    let key: string;
    try {
      key = assetSymbolKey(assetClass, symbol);
    } catch (error) {
      this.recordKeyRefusal('updatePrice', String(assetClass), symbol, error);
      return false;
    }
    this.priceSnapshots.set(key, {
      symbol,
      price,
      timestamp: Date.now()
    });
    return true;
  }

  /** B-SYMBOL-CLASS-IDENTITY P8: count a refused input; warn the first time each input is refused. */
  private recordKeyRefusal(site: string, assetClass: string, symbol: string, error: unknown): void {
    this.keyRefusals++;
    const input = `${site}:${assetClass}:${symbol}`;
    if (!this.refusedInputs.has(input)) {
      this.refusedInputs.add(input);
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(`[MicroLoop:${this.mode}][KEY_REFUSED] ${site} refused class=${assetClass} symbol=${symbol} (total refusals ${this.keyRefusals}): ${reason}`);
    }
  }
  
  /**
   * Micro-check: scan Ready-to-Buy pairs for significant price changes
   */
  private async microCheck(): Promise<void> {
    if (!this.isRunning) {
      return;
    }
    
    try {
      // Get Ready-to-Buy pairs from watchlist
      const watchlist = await storage.getWatchlist({ mode: this.mode });
      
      if (watchlist.length === 0) {
        return;
      }
      
      const now = Date.now();
      let triggeredCount = 0;
      let cycleRefusals = 0;

      for (const pair of watchlist) {
        const symbol = pair.symbol;
        // B-SYMBOL-CLASS-IDENTITY P8: per-pair guard. A row whose class or symbol cannot form an
        // instrument key is refused and counted; the other pairs in the cycle still run.
        let key: string;
        try {
          if (!isValidAssetClass(pair.assetClass)) {
            throw new Error(`watchlist row carries unknown asset class ${JSON.stringify(pair.assetClass)}`);
          }
          key = assetSymbolKey(pair.assetClass, symbol);
        } catch (error) {
          cycleRefusals++;
          this.recordKeyRefusal('microCheck', String(pair.assetClass), symbol, error);
          continue;
        }

        // Check per-instrument cooldown (post-trigger cooldown)
        if (!this.canCheckSymbol(key, now)) {
          continue;
        }

        // Get current price snapshot
        const snapshot = this.priceSnapshots.get(key);
        if (!snapshot) {
          // No price data yet
          continue;
        }
        
        // Phase 27.F.14.MICRO.FIX: Check stability window based on last evaluation time
        // (not snapshot age - that would reject all fresh prices!)
        const lastEval = this.symbolCooldowns.get(key)?.lastEvaluationTime;
        if (lastEval && (now - lastEval < this.STABILITY_WINDOW_MS)) {
          // Skip - we evaluated this symbol too recently
          continue;
        }
        
        // Update last evaluation time (we're checking it now)
        this.updateEvaluationTime(key, symbol, now);

        // Calculate price delta
        const lastPrice = this.lastPrices.get(key);
        if (!lastPrice) {
          // First price - store and continue
          this.lastPrices.set(key, snapshot.price);
          continue;
        }
        
        const priceDelta = Math.abs((snapshot.price - lastPrice) / lastPrice * 100);
        
        // Check if delta exceeds trigger threshold
        if (priceDelta >= this.priceDeltaTrigger) {
          // Check execution rate limit
          if (!this.canExecute(now)) {
            console.log(`[MicroLoop] Rate limit reached (max ${this.MAX_EXECUTIONS_PER_MINUTE}/min)`);
            break;
          }
          
          // Trigger micro-execution
          console.log(`[MicroLoop] Trigger recheck symbol=${symbol} delta=${priceDelta.toFixed(2)} %`);
          
          // Broadcast trigger event
          contextBridge.broadcast({
            type: 'trading_pipeline_event' as any,
            payload: {
              mode: this.mode,
              eventType: 'micro_trigger',
              symbol,
              priceDelta,
              currentPrice: snapshot.price,
              previousPrice: lastPrice,
              timestamp: new Date().toISOString()
            }
          });
          
          // Update cooldown
          this.updateCooldown(key, symbol, now);

          // Update last price
          this.lastPrices.set(key, snapshot.price);
          
          // Track execution
          this.executionHistory.push(now);
          
          // Trigger execution via paper engine (if available)
          if (this.paperEngine) {
            // The paper engine will handle the full execution flow
            // We just trigger it to check this specific symbol
            await this.triggerSymbolCheck(symbol);
          }
          
          triggeredCount++;
        }
      }
      
      // Clean up old execution history (keep last minute only)
      this.cleanExecutionHistory(now);

      if (cycleRefusals > 0) {
        console.warn(`[MicroLoop:${this.mode}][KEY_REFUSED] ${cycleRefusals} watchlist pair(s) refused this cycle (total refusals ${this.keyRefusals})`);
      }

    } catch (error) {
      console.error(`[MicroLoop:${this.mode}] Micro-check error:`, error);
    }
  }
  
  /**
   * Check if symbol can be evaluated (cooldown check)
   */
  private canCheckSymbol(key: string, now: number): boolean {
    const cooldown = this.symbolCooldowns.get(key);
    
    if (!cooldown) {
      return true; // No cooldown record
    }
    
    const timeSinceLastCheck = now - cooldown.lastCheckTime;
    
    if (timeSinceLastCheck < this.COOLDOWN_MS) {
      // Still in cooldown
      return false;
    }
    
    return true;
  }
  
  /**
   * Check if we can execute (rate limit check)
   */
  private canExecute(now: number): boolean {
    // Count executions in last minute
    const oneMinuteAgo = now - 60000;
    const recentExecutions = this.executionHistory.filter(ts => ts > oneMinuteAgo);
    
    return recentExecutions.length < this.MAX_EXECUTIONS_PER_MINUTE;
  }
  
  /**
   * Update symbol cooldown (after trigger)
   */
  private updateCooldown(key: string, symbol: string, now: number): void {
    this.symbolCooldowns.set(key, {
      symbol,
      lastCheckTime: now,
      lastEvaluationTime: now
    });
  }
  
  /**
   * Update last evaluation time (when checking price delta)
   * Phase 27.F.14.MICRO.FIX: Track when we last evaluated each symbol
   */
  private updateEvaluationTime(key: string, symbol: string, now: number): void {
    const existing = this.symbolCooldowns.get(key);

    if (existing) {
      // Update existing cooldown record
      this.symbolCooldowns.set(key, {
        ...existing,
        lastEvaluationTime: now
      });
    } else {
      // Create new cooldown record
      this.symbolCooldowns.set(key, {
        symbol,
        lastCheckTime: 0, // No trigger yet
        lastEvaluationTime: now
      });
    }
  }
  
  /**
   * Clean up old execution history
   */
  private cleanExecutionHistory(now: number): void {
    const oneMinuteAgo = now - 60000;
    this.executionHistory = this.executionHistory.filter(ts => ts > oneMinuteAgo);
  }
  
  /**
   * Trigger symbol check via paper engine
   * Note: This is a placeholder - the actual integration will depend on
   * how we want to expose this in ActiveExecutionEngine
   */
  private async triggerSymbolCheck(symbol: string): Promise<void> {
    // For now, just log that we would trigger a check
    // In a full implementation, we'd call a method on paperEngine
    // like: await this.paperEngine.checkSymbol(symbol);
    
    console.log(`[MicroLoop] Would trigger execution check for ${symbol}`);
    
    // TODO: Integrate with ActiveExecutionEngine.checkSymbolForSignal()
  }
  
  /**
   * Get last cycle summary for telemetry
   */
  getStatus(): any {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    const recentExecutions = this.executionHistory.filter(ts => ts > oneMinuteAgo);
    
    return {
      isRunning: this.isRunning,
      mode: this.mode,
      intervalMs: this.intervalMs,
      priceDeltaTrigger: this.priceDeltaTrigger,
      trackedSymbols: this.priceSnapshots.size,
      keyRefusals: this.keyRefusals, // B-SYMBOL-CLASS-IDENTITY P8
      executionsLastMinute: recentExecutions.length,
      maxExecutionsPerMinute: this.MAX_EXECUTIONS_PER_MINUTE,
      cooldownMs: this.COOLDOWN_MS,
      stabilityWindowMs: this.STABILITY_WINDOW_MS
    };
  }
}
