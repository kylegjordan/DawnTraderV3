import { EventEmitter } from 'events';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { join as joinPath } from 'node:path';

/**
 * Global Event Bus for inter-service communication
 * Directive 8.8.4-A3.R7 origin. Every emit is synchronous: the 200 ms queue processor, which served only SlotOpened, was
 * removed with SlotOpened, RTBThresholdMet and FailsafeTrigger (B-RTB-PROMOTION-RETRY-STORM A-11, 2026-12-04; see
 * DELETED_COMPONENTS_LOG).
 * 
 * Used for event-driven architecture across services:
 * - Introspection events (bias detection, confidence drift)
 * - Mitigation events (bias corrections applied)
 * - System events (health checks, status changes)
 * - TCL events (Phase 8.8.4-C.12: event-driven TCL activation)
 * - Trade lifecycle events: TRADE_CLOSED, PROMOTION
 */

export type TradingMode = 'paper' | 'live';

export interface TCLActivatedEvent {
  mode: TradingMode;
  reason: '5min' | '100signals';
  timestamp: string;
  poolSize: number;
}

export interface TradeClosedEvent {
  mode: TradingMode;
  symbol: string;
  strategy: string;
  tradeId: string;
  pnl: number;
  timestamp: string;
  /**
   * B79.0n.EXECUTION (2026-05-27, CHUNK A): asset class of the closed trade.
   * Optional in v1 per Langston Step 2 ACK + same C-7 doctrine as
   * PromotionEvent above — additive field is safe for all 3 current listeners
   * (active-execution-engine self-handler L184-188 mode-filter only,
   * c13-validation-service L103-107 collection only, c14-validation-service
   * L123-127 collection only); none use exhaustive switch or
   * `keyof TradeClosedEvent` enumeration.
   *
   * Populated from position.assetClass at the emit site (active-execution-engine
   * L1545 — read from the canonical SSOT, not re-resolved from symbol).
   * Same-symbol-across-classes is structurally possible post-B79.0n.RTB;
   * consumers that need to disambiguate read this field; consumers that don't
   * are unaffected.
   */
  assetClass?: string;
}

export interface PromotionEvent {
  mode: TradingMode;
  symbol: string;
  strategy: string;
  signalId: string;
  tradeId: string;
  timestamp: string;
  /**
   * B79.0n.RTB (2026-05-27, R-8 mitigation): asset class of the promoted
   * signal. Optional in v1 per Langston Step 2 ACK C-7 — additive field is
   * safe for all 3 current consumers (ready_to_buy_service:369 destructure,
   * c13-validation-service collection, c14-validation-service collection);
   * none use exhaustive switch or `keyof PromotionEvent` enumeration.
   *
   * Same-symbol-across-classes is structurally possible now. Consumers that
   * need to disambiguate read this field; consumers that don't are unaffected.
   */
  assetClass?: string;
}

class EventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }

  emitIntrospectionEvent(event: {
    type: string;
    userId?: string;
    timestamp?: string;
    [key: string]: any;
  }): void {
    this.emit('introspection_event', event);
  }

  emitMitigationEvent(event: {
    type: string;
    userId?: string;
    timestamp?: string;
    [key: string]: any;
  }): void {
    this.emit('mitigation_event', event);
  }

  /**
   * Directive 8.8.4-A3.R8: Log TCL trace event to persistent file
   */
  // B-ENTRY-GATE (#1224) P9, increment B (Langston Step-4 r3 §13): this was `require('fs')` / `require('path')` into an
  // empty catch. The server is bundled as ESM (`esbuild --format=esm`), where a `require` of a node built-in throws, so the
  // trace never wrote (measured 2026-11-05: no `logs/tcl_event_trace_*.log` on staging while `logs/` was live). ESM imports
  // now, and a failed write is logged ONCE per process instead of vanishing. Never thrown into event processing.
  private tclTraceWriteFailedWarned = false;

  private logTclTrace(eventType: string, payload: any): void {
    try {
      const logDir = joinPath(process.cwd(), 'logs');
      if (!existsSync(logDir)) mkdirSync(logDir, { recursive: true });
      const timestamp = new Date().toISOString();
      const dateStr = timestamp.split('T')[0].replace(/-/g, '');
      appendFileSync(joinPath(logDir, `tcl_event_trace_${dateStr}.log`),
        JSON.stringify({ timestamp, eventType, ...payload }) + '\n');
    } catch (err) {
      if (!this.tclTraceWriteFailedWarned) {
        this.tclTraceWriteFailedWarned = true;
        console.warn(`[A3.R8][TCL_TRACE][WRITE_FAILED] tcl_event_trace not written (logged once per process):`, err instanceof Error ? err.message : err);
      }
    }
  }

  emitTCLActivated(event: TCLActivatedEvent): void {
    console.log(`[A3.R7][TCL_EVENT] type=TCL_ACTIVATED reason=${event.reason} mode=${event.mode} poolSize=${event.poolSize}`);
    this.logTclTrace('TCL_ACTIVATED', event);
    this.emit('TCL_ACTIVATED', event);
  }

  emitTradeClosed(event: TradeClosedEvent): void {
    console.log(`[A3.R7][TRADE_CLOSED] symbol=${event.symbol} strategy=${event.strategy} PnL=${event.pnl.toFixed(2)} mode=${event.mode}`);
    this.logTclTrace('TRADE_CLOSED', event);
    this.emit('TRADE_CLOSED', event);
  }

  emitPromotion(event: PromotionEvent): void {
    console.log(`[A3.R7][PROMOTION] symbol=${event.symbol} strategy=${event.strategy} tradeId=${event.tradeId} mode=${event.mode}`);
    this.logTclTrace('PROMOTION', event);
    this.emit('PROMOTION', event);
  }

  onTCLActivated(handler: (event: TCLActivatedEvent) => void): void {
    this.on('TCL_ACTIVATED', handler);
  }

  onTradeClosed(handler: (event: TradeClosedEvent) => void): void {
    this.on('TRADE_CLOSED', handler);
  }

  onPromotion(handler: (event: PromotionEvent) => void): void {
    this.on('PROMOTION', handler);
  }

  offTCLActivated(handler: (event: TCLActivatedEvent) => void): void {
    this.off('TCL_ACTIVATED', handler);
  }

  offTradeClosed(handler: (event: TradeClosedEvent) => void): void {
    this.off('TRADE_CLOSED', handler);
  }

  offPromotion(handler: (event: PromotionEvent) => void): void {
    this.off('PROMOTION', handler);
  }
}

export const eventBus = new EventBus();
