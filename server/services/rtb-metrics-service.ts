/**
 * Phase 8.8.3-I2: RTB Metrics Service
 * 
 * Single source of truth for RTB (Ready-To-Buy) statistics.
 * All RTB metrics (top row, breakdown table, I1 diagnostics) read from this service.
 * 
 * This service:
 * - Maintains O(1) counter increments for attempts, opens, blocks
 * - Provides blockedByReason breakdown
 * - Enforces invariant: attemptsTotal === openedTotal + blockedTotal
 * - Is purely in-memory (no DB or file writes in hot path)
 */

export type RtbBlockReason =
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
  | 'ENGINE_STOPPING'
  // B-GUARDRAIL-FAIL-CLOSED (#1081, Langston Step-2 condition): the two `TradeSafetyResultCode` members this union
  // lacked, so both were counted as OTHER. `CORRELATION_EXPOSURE` fires live (`trade-safety.ts` correlation guard);
  // `GUARDRAIL_READ_FAIL` is what a check that cannot verify its limit now returns. A test fences that EVERY
  // `TradeSafetyResultCode` member is counted under its own name (array literals are not exhaustiveness-checked).
  | 'CORRELATION_EXPOSURE'
  | 'GUARDRAIL_READ_FAIL'
  // B-BALANCE-SESSION-PAIRING: a check whose money-held figure refused (`getMoneyHeld`), counted under its own name.
  | 'MONEY_HELD_UNAVAILABLE'
  | 'OTHER';

/**
 * P19-B6.5e: OPEN-stage failure classes. Distinct from a guardrail BLOCK — most
 * fire AFTER all guardrails pass, inside the paper-engine open path (EV gate,
 * sizing, depth-sufficiency gate, fill, dup-guard, trade-insert). Two fire BEFORE
 * the guardrail check, at processSignal entry (STAMP_MISSING, SIZING_INVALID for an
 * unsized signal); those call recordAttempt themselves first so I3 still pairs
 * (B-SYMBOL-CLASS-IDENTITY). Every caller must have recorded an attempt. Before
 * B6.5e every one of these was a silent bare-`return` invisible to the I3 invariant,
 * which is why a sized crypto signal could vanish (`attempts>0 / opened=0 / blocked=0`).
 */
export const OPEN_FAIL_STAGES = [
  'DRY_RUN', // AJ19 dry-run-no-guardrails skip (pre-attempt; NOT recorded)
  'GUARDRAIL_BLOCK', // guardrail rejection — return label only; already counted via recordBlock, NOT recorded as openFailed
  'EV_REJECT', // Net-Expectancy gate (11.8B)
  'SIZING_INVALID', // quantity <= 0 / no valid portfolio value
  'SETTINGS_STALE', // B-DB-UNREACHABLE-POSTURE PL-1 (#1260): the oldest cached settings are older than active_execution.settings_max_age_ms (or that ceiling is unreadable) — no new position is opened on them (settings-staleness-gate.ts)
  'STAMP_MISSING', // B-SIZING-DEC-RESTORE 2d: a signal reached execution entry with no valid carried class stamp (refused, never re-derived). The old UNCLASSIFIABLE stage (no writer since the class stopped being re-derived) was deleted in B-SYMBOL-CLASS-IDENTITY G2a r2 — DELETED_COMPONENTS_LOG
  'DEPTH_GATE', // 24/5 book-depth-sufficiency gate (no_book/stale/thin/insufficient)
  'LIVENESS_GATE', // P19-B6.6 (#236): xStock price-discovery-liveness (flat_last/no_data/sparse/timeout)
  'CONSUMPTION_FRESHNESS', // B-ENTRY-CONSUMPTION-FRESHNESS: gate-passing snapshot expired/invalid before immediate order consumption
  'POLICY_SNAPSHOT_MISSING', // B-CLASS-LEG-FILL-MODE: promoted decision lacks the snapshotted policy/mode and is refused
  'VALIDATE_REJECTED', // P19-B8.5 (OBJ-8): Kraken validate=true returned a DEFINITIVE order-level rejection — the venue would refuse this order, so paper refuses it too (paper-only leg)
  'FILL_REJECTED', // depth-walked fill rejected / non-filled / zero qty
  'FEE_UNPRICED', // B-SYMBOL-CLASS-IDENTITY G2b r2: the fee leaf could not price the carried class (no friction model, or its rate read threw); the open is refused and counted, never booked at fee 0
  'ENTRY_GEOMETRY', // B-ENTRY-DISTANCE-GUARD (row 59): the taker fill sits at or through the signal's own stop or target (refuseTakerBooking)
  'ENTRY_WINDOW', // B-ENTRY-GATE (#1224) P1: the taker fill sits more than the worse-side window above the planned entry (KD-10)
  'LEVEL_REBASE_INVALID', // #1250 P1: the xStock taker's stop/target could not be re-based onto the price paid (non-finite or not long)
  'STOP_DISTANCE_AT_FILL', // #1250 P3 (A11): the carried stop sits closer to the price paid than MIN_STOP_DISTANCE_BPS — the plan's own floor, re-checked at the fill
  'LEVEL_GEOMETRY_NOT_SIDED', // row 8c: an active crypto signal reached the open with mid, missing, or malformed birth geometry
  'FILL_ECONOMICS', // B-ENTRY-GATE (#1224) P4: net EV at the price actually paid, for the arm that fills, is not positive (Reply A)
  'MAKER_MARKETABLE_DROPPED', // P19-B7.2c: maker limit already marketable at placement + stored taker EV not positive → dropped (non-trade)
  'DUP_POSITION', // duplicate-position guard
  'ENGINE_STOPPING', // paper run stopped before the first durable entry write
  'TRADE_INSERT_ERROR', // DB trade/position insert threw
  'INVALID_TARGET',     // B-RTB-PROMOTION-RETRY-STORM P2: a promoted signal whose take-profit is missing or not above entry is refused before processSignal (was an untyped `invalid_target` string)
  'OTHER',
] as const;

/** P2: the union is derived from OPEN_FAIL_STAGES so the init list below is total by construction. */
export type OpenFailStage = typeof OPEN_FAIL_STAGES[number];

export interface RtbStats {
  attemptsTotal: number;
  openedTotal: number;
  blockedTotal: number;
  blockedByReason: Record<RtbBlockReason, number>;
  // P19-B6.5e: post-guardrail open-stage failures — the third term that makes the
  // I3 invariant reconcile: attemptsTotal === openedTotal + blockedTotal + openFailedTotal.
  openFailedTotal: number;
  openFailedByStage: Record<OpenFailStage, number>;
  // P19-B8.5 (OBJ-8): venue-validate SKIPS — ambiguities (timeout/outage/rate-limit/
  // unparseable) that resolved OPEN per the Langston fail-mode ruling. VISIBLE by
  // design: a chronic skip rate is detectable here, never silent.
  validateSkippedTotal: number;
  validateSkippedByReason: Record<string, number>;
  sessionStart: Date;
}

/**
 * reorg-B3 (#233, OBJ-4): the per-input snapshot of what actually reached the Net-Expectancy
 * kernel at the open-gate. This is the OBJ-6 PROOF SURFACE — it makes the at-queue EV-input thread
 * OBSERVABLE: a sample with `dbsScore` non-null + `usedStrongTrendBranch=true` proves a routing-time
 * dbsScore reached `evaluateTradeExpectancy` and took the strong-trend pWin branch (the #233 fix
 * working), instead of defaulting to the 0.40 floor (the bug). `DI`/`dbsScore` are the values
 * FORWARDED to the kernel: null ⇒ the column was null ⇒ the kernel used its documented default.
 *
 * 🚨 FORWARD-INSTRUMENTATION (§9.1): this buffer only fills when the open-gate runs, which is the
 * ACTIVE-trading path. The system is in VTS/passive (active trading OFF), so this surface stays
 * EMPTY until paper-active turns on (Phase-19 turn-on). It is verified now by the reorg-B3
 * integration test (which drives a sample through), and lights up live at turn-on.
 */
export interface EvInputSample {
  symbol: string;
  strategy: string;
  assetClass?: string;
  DI: number | null;               // value forwarded to the kernel (null ⇒ kernel default DI=50)
  dbsScore: number | null;         // value forwarded to the kernel (null ⇒ kernel default 0 → floor)
  sourcePool?: string;
  usedStrongTrendBranch: boolean;  // sourcePool === 'quant-strong_trend' (kernel took the DBS branch)
  netEV: number;
  isTradeable: boolean;
  rejectionReason?: string;
  timestamp: number;
}


/** P19-B7.2 (OBJ-6): one maker/taker best-of-both decision, recorded at signal-gen. */
export interface MakerTakerDecisionSample {
  symbol: string;
  strategy: string;
  assetClass?: string;
  chosenMode: 'taker' | 'maker';
  takerNetEV: number;
  makerNetEVAdjusted: number;
  adverseSelectionPct: number;
  nonFillCostPct: number;
  hardFloorFired: boolean;
  timestamp: number;
}

class RtbMetricsService {
  private static instance: RtbMetricsService;

  private stats: RtbStats = {
    attemptsTotal: 0,
    openedTotal: 0,
    blockedTotal: 0,
    blockedByReason: {} as Record<RtbBlockReason, number>,
    openFailedTotal: 0,
    openFailedByStage: {} as Record<OpenFailStage, number>,
    validateSkippedTotal: 0,
    validateSkippedByReason: {},
    sessionStart: new Date(),
  };

  private bySymbol: Record<string, { attempts: number; opened: number; blocked: number; byReason: Record<string, number> }> = {};
  private byStrategy: Record<string, { attempts: number; opened: number; blocked: number }> = {};

  // B-OPEN-REFUSAL-DURABLE-ROW (#1083, pre-audit §6(i)): promotion audit rows the one writer
  // (`writePromotionAttemptRow`) failed to insert, keyed `${decision}|${attempted}` (attempted ∈
  // true|false|null). It lives HERE, beside openFailedTotal, because the §6(i) open-failed identity adds
  // `lost(REFUSED|true)` back to A and `lost(·|null)` to N — so it must share the counter's object and its
  // reset window (cleared in reset()), and leave the process through getSummary() (Step-4 FINDING-1).
  private promotionAuditLost: Record<string, number> = {};
  
  // Phase 8.8.3-I3: 60-second periodic invariant check
  private invariantCheckInterval: ReturnType<typeof setInterval> | null = null;
  private invariantCheckIntervalMs = 60000; // 60 seconds

  private constructor() {
    this.initializeBlockReasons();
  }

  private initializeBlockReasons(): void {
    const reasons: RtbBlockReason[] = [
      'KILL_SWITCH', 'NO_STOP_LOSS', 'INVALID_STOP_LOSS', 'POSITION_LIMIT',
      'COOLDOWN', 'MAX_POSITION', 'LPCP_LOW_PRICE', 'LPCP_MIN_NOTIONAL',
      'FX_CONVERSION_FAILED', 'PORTFOLIO_RISK', 'INSUFFICIENT_BALANCE',
      'MAX_EXPOSURE', 'MAX_TOTAL_EXPOSURE', 'ENGINE_STOPPING',
      'CORRELATION_EXPOSURE', 'GUARDRAIL_READ_FAIL', 'MONEY_HELD_UNAVAILABLE', 'OTHER'
    ];
    for (const reason of reasons) {
      this.stats.blockedByReason[reason] = 0;
    }
    // P19-B6.5e: initialize the open-stage failure breakdown
    // B-RTB-PROMOTION-RETRY-STORM P2: derived from OPEN_FAIL_STAGES, so every stage
    // (LIVENESS_GATE, VALIDATE_REJECTED, ENTRY_WINDOW, ... were missing from the old
    // hand list) starts at 0 rather than undefined.
    for (const stage of OPEN_FAIL_STAGES) {
      this.stats.openFailedByStage[stage] = 0;
    }
  }

  static getInstance(): RtbMetricsService {
    if (!RtbMetricsService.instance) {
      RtbMetricsService.instance = new RtbMetricsService();
    }
    return RtbMetricsService.instance;
  }

  /**
   * Record an RTB attempt (signal evaluation started)
   * Call this at the START of guardrail checks
   */
  recordAttempt(symbol: string, strategy: string): void {
    this.stats.attemptsTotal++;

    if (!this.bySymbol[symbol]) {
      this.bySymbol[symbol] = { attempts: 0, opened: 0, blocked: 0, byReason: {} };
    }
    this.bySymbol[symbol].attempts++;

    if (!this.byStrategy[strategy]) {
      this.byStrategy[strategy] = { attempts: 0, opened: 0, blocked: 0 };
    }
    this.byStrategy[strategy].attempts++;
  }

  /**
   * Record a successful trade open
   * Call this when trade is successfully opened
   */
  recordOpen(symbol: string, strategy: string): void {
    this.stats.openedTotal++;

    if (this.bySymbol[symbol]) {
      this.bySymbol[symbol].opened++;
    }

    if (this.byStrategy[strategy]) {
      this.byStrategy[strategy].opened++;
    }
  }

  /**
   * P19-B6.5e: Record an open-stage failure — the signal reached execution entry and
   * the open path refused it. Most callers are post-guardrail (EV gate, sizing, depth
   * gate, fill, dup-guard, trade-insert) and inherit the attempt checkGuardrailRisk
   * recorded; the two pre-guardrail refusals in processSignal (STAMP_MISSING,
   * SIZING_INVALID) record their own attempt first (B-SYMBOL-CLASS-IDENTITY). This is
   * the third term that makes the I3 invariant reconcile —
   * `attempts === opened + blocked + openFailed` — so EVERY call must be paired with
   * exactly one recordAttempt. Do NOT call for the pre-attempt DRY_RUN skip (no
   * attempt was recorded for it).
   */
  recordOpenFailed(symbol: string, strategy: string, stage: OpenFailStage, reason: string): void {
    this.stats.openFailedTotal++;
    this.stats.openFailedByStage[stage] = (this.stats.openFailedByStage[stage] || 0) + 1;

    // [8.8.3-I5]-parallel: per-symbol/strategy funnel — count an open-stage failure
    // as a "blocked" in the per-symbol/strategy rollups (which only track attempts/
    // opened/blocked) so those funnels still reconcile; the precise stage lives in
    // openFailedByStage above. The reason string carries the fine detail.
    if (this.bySymbol[symbol]) {
      this.bySymbol[symbol].blocked++;
      this.bySymbol[symbol].byReason[`OPEN_${stage}`] = (this.bySymbol[symbol].byReason[`OPEN_${stage}`] || 0) + 1;
    }
    if (this.byStrategy[strategy]) {
      this.byStrategy[strategy].blocked++;
    }

    console.log(`[8.8.3-I3][OPEN_FAILED] stage=${stage} symbol=${symbol} strategy=${strategy} reason=${reason} timestamp=${Date.now()}`);
  }

  /** B-OPEN-REFUSAL-DURABLE-ROW (#1083): count one lost promotion audit row; returns its key. */
  recordPromotionAuditLost(decision: string, attempted: boolean | null): string {
    const key = `${decision}|${attempted === null ? 'null' : String(attempted)}`;
    this.promotionAuditLost[key] = (this.promotionAuditLost[key] ?? 0) + 1;
    return key;
  }

  /** P19-B8.5 (OBJ-8): count a venue-validate SKIP (ambiguity resolved OPEN). */
  recordValidateSkipped(symbol: string, reason: string): void {
    this.stats.validateSkippedTotal++;
    const key = reason.slice(0, 60);
    this.stats.validateSkippedByReason[key] = (this.stats.validateSkippedByReason[key] || 0) + 1;
    console.warn(`[P19-B8.5][VALIDATE_SKIPPED] symbol=${symbol} reason=${reason} total=${this.stats.validateSkippedTotal}`);
  }

  /**
   * Record a blocked RTB attempt with reason
   * Call this when guardrail blocks a trade
   */
  recordBlock(symbol: string, strategy: string, reason: RtbBlockReason | string): void {
    this.stats.blockedTotal++;

    const normalizedReason = this.normalizeBlockReason(reason);
    this.stats.blockedByReason[normalizedReason] = (this.stats.blockedByReason[normalizedReason] || 0) + 1;

    if (this.bySymbol[symbol]) {
      this.bySymbol[symbol].blocked++;
      this.bySymbol[symbol].byReason[normalizedReason] = (this.bySymbol[symbol].byReason[normalizedReason] || 0) + 1;
    }

    if (this.byStrategy[strategy]) {
      this.byStrategy[strategy].blocked++;
    }
    
    // Phase 8.8.3-I5: Diagnostic logging for RTB block recording audit
    console.log(`[8.8.3-I5][RTB_BLOCK] reason=${normalizedReason} symbol=${symbol} strategy=${strategy} timestamp=${Date.now()}`);
    
    // Phase 8.8.3-I5: Store block event in circular buffer for API retrieval
    this.recordBlockEvent(symbol, strategy, normalizedReason);
  }
  
  // Phase 8.8.3-I5: Circular buffer for block events
  private blockEventBuffer: Array<{
    reason: string;
    symbol: string;
    strategy: string;
    timestamp: number;
  }> = [];
  private readonly MAX_BLOCK_EVENTS = 500;

  // reorg-B3 (#233, OBJ-4): bounded circular buffer of the EV inputs that reached the open-gate
  // kernel. The OBJ-6 proof surface (forward-instrumentation — empty until paper-active turns on).
  private evInputSamples: EvInputSample[] = [];
  private readonly MAX_EV_INPUT_SAMPLES = 500;

  /**
   * reorg-B3 (#233, OBJ-4): record the EV inputs that reached `evaluateTradeExpectancy` at the
   * open-gate. Called once per open-gate Net-Expectancy evaluation. Bounded buffer.
   */
  recordEvInputSample(sample: EvInputSample): void {
    this.evInputSamples.push(sample);
    if (this.evInputSamples.length > this.MAX_EV_INPUT_SAMPLES) {
      this.evInputSamples = this.evInputSamples.slice(-this.MAX_EV_INPUT_SAMPLES);
    }
  }

  /** reorg-B3 (#233, OBJ-4): full EV-input sample buffer for the rtb-metrics diagnostics surface. */
  getEvInputSamples(): EvInputSample[] {
    return [...this.evInputSamples];
  }


  // ── P19-B7.2 (OBJ-6): maker/taker decision telemetry + the maker-PICK-RATE monitoring line ──
  private makerTakerSamples: MakerTakerDecisionSample[] = [];
  private readonly MAX_MAKER_TAKER_SAMPLES = 500;

  /** Record one maker/taker best-of-both decision (called once per signal at gen). Bounded buffer. */
  recordMakerTakerDecision(sample: MakerTakerDecisionSample): void {
    this.makerTakerSamples.push(sample);
    if (this.makerTakerSamples.length > this.MAX_MAKER_TAKER_SAMPLES) {
      this.makerTakerSamples = this.makerTakerSamples.slice(-this.MAX_MAKER_TAKER_SAMPLES);
    }
  }

  getMakerTakerSamples(): MakerTakerDecisionSample[] {
    return [...this.makerTakerSamples];
  }

  // ── P19-B8.8: consecutive SIZING_GUARDRAIL_READ_FAIL rail (alert-only) ──
  // The sizer refuses signals instead of substituting fabricated guardrail numbers;
  // a persistently broken guardrails row would starve trading with no trades to
  // notice. 10 consecutive refusals (≈ one bad tick's worth) raises ONE system
  // alert (dedupe-keyed); any successful read resets both the counter and the
  // alert latch. The alert write is off the hot path (fires once per crossing,
  // fire-and-forget) — counters here stay O(1) in-memory.
  private sizingReadFailConsecutive = 0;
  private sizingReadFailAlerted = false;
  private readonly SIZING_READ_FAIL_ALERT_THRESHOLD = 10;

  recordSizingGuardrailReadFail(field: string, mode: string): void {
    this.sizingReadFailConsecutive++;
    if (this.sizingReadFailConsecutive >= this.SIZING_READ_FAIL_ALERT_THRESHOLD && !this.sizingReadFailAlerted) {
      this.sizingReadFailAlerted = true;
      const count = this.sizingReadFailConsecutive;
      import('./system-alerts.js')
        .then(({ addAlert }) => addAlert({
          triggers_at: new Date(),
          category: 'breakage',
          severity: 'warning',
          title: 'Sizing guardrail read failures — signals being refused',
          body: `${count} consecutive sizing refusals (SIZING_GUARDRAIL_READ_FAIL, last field=${field}, mode=${mode}). The sizer is refusing every signal because a DB-governed sizing input is missing/unparseable/non-positive — trading is starving loudly instead of running on fabricated numbers (P19-B8.8). Check the guardrails_v2 row for this mode.`,
          metadata: { source: 'rtb-metrics-service', field, mode, consecutive: count },
          dedupe_key: 'sizing-guardrail-read-fail',
        }))
        .catch((err) => console.error('[P19-B8.8][SIZING_RAIL] failed to write system alert:', err));
    }
  }

  recordSizingGuardrailReadOk(): void {
    this.sizingReadFailConsecutive = 0;
    this.sizingReadFailAlerted = false;
  }

  /** P19-B8.8: test/diagnostic visibility into the rail state. */
  getSizingReadFailRail(): { consecutive: number; alerted: boolean; threshold: number } {
    return {
      consecutive: this.sizingReadFailConsecutive,
      alerted: this.sizingReadFailAlerted,
      threshold: this.SIZING_READ_FAIL_ALERT_THRESHOLD,
    };
  }

  // ── [11.8B] EV_REJECT_SHADOW drift alarm (Kyle override 2026-07-16) ──
  // The netEV open-backstop no longer blocks; an ORGANIC signal reaching the open
  // moment with a negative stored chosen_net_ev means the refresh's SQE eviction
  // failed to remove it — genuine drift. Expected rate: ZERO. First fire raises ONE
  // dedupe-keyed alert; the counter keeps the rate visible. In-memory since process
  // start (retention = process lifetime, NOT history — the durable record is the
  // evidence sink's ev_reject rows).
  private evRejectShadowCount = 0;
  private evRejectShadowAlerted = false;

  recordEvRejectShadow(symbol: string, mode: string, netEv: number): void {
    this.evRejectShadowCount++;
    if (!this.evRejectShadowAlerted) {
      this.evRejectShadowAlerted = true;
      import('./system-alerts.js')
        .then(({ addAlert }) => addAlert({
          triggers_at: new Date(),
          category: 'breakage',
          severity: 'warning',
          title: 'NetEV drift alarm (EV_REJECT_SHADOW) fired — refresh eviction gap',
          body: `A signal reached the open moment with a NEGATIVE stored chosen_net_ev (${symbol}, mode=${mode}, netEV=${netEv.toFixed(6)}) and was NOT blocked (11.8B is shadow-only per Kyle's 2026-07-16 override). This should be impossible: the RTB refresh's SQE re-check deletes negative-EV rows. Investigate the refresh eviction path; the evidence sink's ev_reject rows carry the occurrences.`,
          metadata: { source: 'rtb-metrics-service', symbol, mode, netEv },
          dedupe_key: 'ev-reject-shadow-drift',
        }))
        .catch((err) => console.error('[11.8B][EV_REJECT_SHADOW] alert write failed:', err));
    }
  }

  getEvRejectShadow(): { count: number; alerted: boolean } {
    return { count: this.evRejectShadowCount, alerted: this.evRejectShadowAlerted };
  }

  /**
   * P19-B7.2 (OBJ-6, Langston Step-2 item 1): the maker-PICK-RATE — the early-warning monitor for a
   * too-loose adverse-selection haircut. An implausibly high maker-pick rate (before any live
   * calibration exists) means the haircut is under-set and best-of-both is silently converting
   * EV-negative maker fills into "passing" signals. All zero until paper-active trading is on; the
   * paper maker-fill outcomes remain DATA-FENCED (non-calibration — model-vs-model; real adverse
   * selection is Phase-21 live data).
   */
  getMakerPickProof(): { totalSamples: number; makerCount: number; takerCount: number; makerPickRate: number | null; hardFloorCount: number } {
    const s = this.makerTakerSamples;
    if (s.length === 0) return { totalSamples: 0, makerCount: 0, takerCount: 0, makerPickRate: null, hardFloorCount: 0 };
    const makerCount = s.filter((x) => x.chosenMode === 'maker').length;
    const hardFloorCount = s.filter((x) => x.hardFloorFired).length;
    return { totalSamples: s.length, makerCount, takerCount: s.length - makerCount, makerPickRate: makerCount / s.length, hardFloorCount };
  }


  /**
   * reorg-B3 (#233, OBJ-6): compact proof summary derived from the EV-input samples — answers
   * "did a NON-DEFAULT dbsScore reach the kernel and fire the strong-trend branch?" at a glance.
   * `strongTrendWithDbs` > 0 is the #233-working proof. All zero until paper-active turns on.
   */
  getEvInputThreadProof(): {
    totalSamples: number;
    withNonNullDbs: number;
    withNonNullDi: number;
    strongTrendBranchFired: number;
    strongTrendWithDbs: number;
  } {
    const s = this.evInputSamples;
    return {
      totalSamples: s.length,
      withNonNullDbs: s.filter(x => x.dbsScore != null).length,
      withNonNullDi: s.filter(x => x.DI != null).length,
      strongTrendBranchFired: s.filter(x => x.usedStrongTrendBranch).length,
      strongTrendWithDbs: s.filter(x => x.usedStrongTrendBranch && x.dbsScore != null).length,
    };
  }

  private recordBlockEvent(symbol: string, strategy: string, reason: string): void {
    this.blockEventBuffer.push({
      reason,
      symbol,
      strategy,
      timestamp: Date.now()
    });
    
    // Trim to max size
    if (this.blockEventBuffer.length > this.MAX_BLOCK_EVENTS) {
      this.blockEventBuffer = this.blockEventBuffer.slice(-this.MAX_BLOCK_EVENTS);
    }
  }
  
  /**
   * Phase 8.8.3-I5: Get block event log for diagnostics API
   */
  getBlockEventLog(): Array<{
    reason: string;
    symbol: string;
    strategy: string;
    timestamp: number;
  }> {
    return [...this.blockEventBuffer];
  }

  /**
   * Normalize block reason to known type
   */
  private normalizeBlockReason(reason: string): RtbBlockReason {
    const knownReasons: RtbBlockReason[] = [
      'KILL_SWITCH', 'NO_STOP_LOSS', 'INVALID_STOP_LOSS', 'POSITION_LIMIT',
      'COOLDOWN', 'MAX_POSITION', 'LPCP_LOW_PRICE', 'LPCP_MIN_NOTIONAL',
      'FX_CONVERSION_FAILED', 'PORTFOLIO_RISK', 'INSUFFICIENT_BALANCE',
      'MAX_EXPOSURE', 'MAX_TOTAL_EXPOSURE', 'ENGINE_STOPPING',
      'CORRELATION_EXPOSURE', 'GUARDRAIL_READ_FAIL', 'MONEY_HELD_UNAVAILABLE',
    ];
    
    if (knownReasons.includes(reason as RtbBlockReason)) {
      return reason as RtbBlockReason;
    }
    return 'OTHER';
  }

  /**
   * Get current RTB stats
   */
  getStats(): RtbStats {
    return { ...this.stats };
  }

  /**
   * Get stats by symbol
   */
  getBySymbol(): Record<string, { attempts: number; opened: number; blocked: number; byReason: Record<string, number> }> {
    return { ...this.bySymbol };
  }

  /**
   * Get stats by strategy
   */
  getByStrategy(): Record<string, { attempts: number; opened: number; blocked: number }> {
    return { ...this.byStrategy };
  }

  /**
   * Get summary for API response
   */
  getSummary(): {
    timestamp: string;
    sessionStart: string;
    totals: { attempts: number; opened: number; blocked: number; openFailed: number };
    byReason: Record<string, number>;
    openFailedByStage: Record<string, number>;
    byStrategy: Record<string, { attempts: number; opened: number; blocked: number }>;
    bySymbol: Record<string, { attempts: number; opened: number; blocked: number; byReason: Record<string, number> }>;
    invariantCheck: { valid: boolean; message: string };
    // reorg-B3 (#233, OBJ-4): the EV-input proof surface (empty until paper-active turns on).
    evInputThreadProof: { totalSamples: number; withNonNullDbs: number; withNonNullDi: number; strongTrendBranchFired: number; strongTrendWithDbs: number };
    recentEvInputSamples: EvInputSample[];
    // P19-B7.2 (OBJ-6): maker/taker decision watch — makerPickRate is the too-loose-haircut early warning.
    makerPickProof: { totalSamples: number; makerCount: number; takerCount: number; makerPickRate: number | null; hardFloorCount: number };
    recentMakerTakerSamples: MakerTakerDecisionSample[];
    // B-OPEN-REFUSAL-DURABLE-ROW (#1083): the §6(i) add-back term, same reset window as totals.openFailed.
    promotionAuditLost: Record<string, number>;
  } {
    // P19-B6.5e: invariant is now attemptsTotal === openedTotal + blockedTotal + openFailedTotal
    const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal } = this.stats;
    const expectedTotal = openedTotal + blockedTotal + openFailedTotal;
    const invariantValid = attemptsTotal === expectedTotal;

    if (!invariantValid) {
      console.error(`[8.8.3-I2][RTB_INVARIANT_VIOLATION] attempts=${attemptsTotal}, opened=${openedTotal}, blocked=${blockedTotal}, openFailed=${openFailedTotal}, expected=${expectedTotal}`);
    }

    const reasonSum = Object.values(this.stats.blockedByReason).reduce((a, b) => a + b, 0);
    if (reasonSum !== blockedTotal) {
      console.error(`[8.8.3-I2][RTB_BREAKDOWN_MISMATCH] blockedTotal=${blockedTotal}, reasonSum=${reasonSum}`);
    }

    return {
      timestamp: new Date().toISOString(),
      sessionStart: this.stats.sessionStart.toISOString(),
      totals: {
        attempts: attemptsTotal,
        opened: openedTotal,
        blocked: blockedTotal,
        openFailed: openFailedTotal,
      },
      byReason: { ...this.stats.blockedByReason },
      openFailedByStage: { ...this.stats.openFailedByStage },
      byStrategy: { ...this.byStrategy },
      bySymbol: { ...this.bySymbol },
      invariantCheck: {
        valid: invariantValid && reasonSum === blockedTotal,
        message: invariantValid && reasonSum === blockedTotal
          ? 'OK: attemptsTotal === openedTotal + blockedTotal + openFailedTotal && blockedTotal === sum(byReason)'
          : `MISMATCH: attempts=${attemptsTotal}, opened=${openedTotal}, blocked=${blockedTotal}, openFailed=${openFailedTotal}, reasonSum=${reasonSum}`,
      },
      // reorg-B3 (#233, OBJ-4): EV-input proof surface — the compact proof + the most recent samples
      // (bounded). Empty until paper-active turns on; the #233-working signal is strongTrendWithDbs>0.
      evInputThreadProof: this.getEvInputThreadProof(),
      recentEvInputSamples: this.evInputSamples.slice(-25),
      // P19-B7.2 (OBJ-6): the maker-pick-rate watch — an implausibly high makerPickRate before live
      // calibration = the haircut is too loose (Langston Step-2 item 1). Zero until paper-active.
      makerPickProof: this.getMakerPickProof(),
      recentMakerTakerSamples: this.makerTakerSamples.slice(-25),
      promotionAuditLost: { ...this.promotionAuditLost },
    };
  }

  /**
   * Reset all stats (called on session start)
   */
  reset(): void {
    this.stats = {
      attemptsTotal: 0,
      openedTotal: 0,
      blockedTotal: 0,
      blockedByReason: {} as Record<RtbBlockReason, number>,
      openFailedTotal: 0,
      openFailedByStage: {} as Record<OpenFailStage, number>,
      validateSkippedTotal: 0,
      validateSkippedByReason: {},
      sessionStart: new Date(),
    };
    this.initializeBlockReasons();
    this.bySymbol = {};
    this.byStrategy = {};
    this.evInputSamples = []; // reorg-B3 (#233, OBJ-4): clear the EV-input proof buffer on session reset
    this.promotionAuditLost = {}; // B-OPEN-REFUSAL-DURABLE-ROW (#1083): zeroed WITH the counter it reconciles against
    console.log(`[8.8.3-I2][RTB_METRICS_RESET] Session reset at ${this.stats.sessionStart.toISOString()}`);
  }

  /**
   * Phase 8.8.3-I3: Start 60-second periodic invariant check logging
   * Called when trading engine starts
   */
  startInvariantCheck(): void {
    if (this.invariantCheckInterval) {
      console.log('[8.8.3-I3][INVARIANT_CHECK] Already running, skipping start');
      return;
    }

    console.log('[8.8.3-I3][INVARIANT_CHECK] Starting 60-second periodic invariant check');
    
    this.invariantCheckInterval = setInterval(() => {
      this.logInvariantCheck();
    }, this.invariantCheckIntervalMs);
  }

  /**
   * Phase 8.8.3-I3: Stop periodic invariant check logging
   * Called when trading engine stops
   */
  stopInvariantCheck(): void {
    if (this.invariantCheckInterval) {
      clearInterval(this.invariantCheckInterval);
      this.invariantCheckInterval = null;
      console.log('[8.8.3-I3][INVARIANT_CHECK] Stopped periodic invariant check');
    }
  }

  /**
   * Phase 8.8.3-I3: Log invariant check status
   * Logs every 60 seconds to verify attemptsTotal === openedTotal + blockedTotal
   */
  private logInvariantCheck(): void {
    // P19-B6.5e: invariant now reconciles the post-guardrail open stage too \u2014
    // attemptsTotal === openedTotal + blockedTotal + openFailedTotal. The openFailedByStage
    // breakdown is what names WHERE a sized signal vanished (e.g. DEPTH_GATE) instead of opening.
    const { attemptsTotal, openedTotal, blockedTotal, openFailedTotal, blockedByReason, openFailedByStage } = this.stats;
    const expectedTotal = openedTotal + blockedTotal + openFailedTotal;
    const invariantValid = attemptsTotal === expectedTotal;
    const reasonSum = Object.values(blockedByReason).reduce((a, b) => a + b, 0);
    const stageSum = Object.values(openFailedByStage).reduce((a, b) => a + b, 0);
    const breakdownValid = reasonSum === blockedTotal && stageSum === openFailedTotal;

    const status = invariantValid && breakdownValid ? 'OK' : 'MISMATCH';
    const symbol = invariantValid && breakdownValid ? '\u2713' : '\u2717';

    // Compact non-zero openFailed breakdown for the log line (only when there are any).
    const stageBreakdown = openFailedTotal > 0
      ? ' [' + Object.entries(openFailedByStage).filter(([, v]) => v > 0).map(([k, v]) => `${k}:${v}`).join(',') + ']'
      : '';

    console.log(`[8.8.3-I3][INVARIANT_CHECK][${status}] ${symbol} attempts=${attemptsTotal}, opened=${openedTotal}, blocked=${blockedTotal}, openFailed=${openFailedTotal}${stageBreakdown}, reasonSum=${reasonSum}`);

    if (!invariantValid) {
      console.error(`[8.8.3-I3][INVARIANT_VIOLATION] attemptsTotal(${attemptsTotal}) !== openedTotal(${openedTotal}) + blockedTotal(${blockedTotal}) + openFailedTotal(${openFailedTotal}) = ${expectedTotal}`);
    }

    if (!breakdownValid) {
      console.error(`[8.8.3-I3][BREAKDOWN_MISMATCH] blockedTotal(${blockedTotal}) !== reasonSum(${reasonSum}) OR openFailedTotal(${openFailedTotal}) !== stageSum(${stageSum})`);
      console.error(`[8.8.3-I3][BREAKDOWN_DETAILS]`, { blockedByReason, openFailedByStage });
    }
  }
}

export const rtbMetricsService = RtbMetricsService.getInstance();
