/**
 * ════════════════════════════════════════════════════════════════════════════
 * P19-B4a (C2) — xStock ACTIVE-PATH dispatch (stamp-at-source wire-in)
 * ════════════════════════════════════════════════════════════════════════════
 *
 * The xStock scanner is a boot-time, always-on, centralClock-driven singleton, decoupled
 * from any trading engine. This is the sibling of the VTS dispatch (registerOpenVtsTrade):
 * when active trading is authoritatively ON, it also routes the xStock signal onto the
 * SHARED active pipeline by reaching the active paper orchestrator instance and calling
 * its public `dispatchExternalSignal` (which sizes → SQE → queues to RTB internally).
 *
 * Stamp-at-source: the asset class (xstock_spot) is stamped on the SizingContext HERE — at
 * the per-pipe chokepoint where the pipe (and thus the class) is known by construction —
 * never re-derived from the symbol downstream (which mislabels every ticker in `XSTOCK_SPOT_KRAKEN_COLLISIONS`).
 *
 * Langston-approved design (P19_B4a_C2_DISPATCH_DESIGN_rev1.md + C2 review):
 *  - Q3 DORMANCY BY AUTHORITY: gate on the authoritative active-trading flag
 *    (`system_context.isEngineActive`, the one B7b flips — mirrors fx5-scanner.ts:544-546),
 *    NOT on orchestrator/manager presence (they diverge → silent activation). Until B7b this
 *    is DORMANT (isEngineActive=false) — §9.1 scaffolding; skips are silent-but-COUNTED.
 *  - Q1 CONFIDENCE: predictiveConfidence is 0–1 (matches the crypto build input; build
 *    clamp01s, so a 0–100 value would silently inflate to the ceiling). Fail-loud assert ∈[0,1].
 *  - Q2 STRATEGY: validate against the 19-name canonical SSOT (STRATEGY_DISPLAY_NAMES) PRE-alias,
 *    then alias the only mismatch (range_trade → range_trading, the type-union name).
 *  - Errors never throw into the eval-cycle hot loop: caught + counted + logged [CRITICAL]
 *    (B3b observable-counter discipline — no silent drops).
 * ════════════════════════════════════════════════════════════════════════════
 */

import { getOrchestratorByMode } from '../../services/active-engine-service.js';
import { attachDecisionProvenance, type SignalEvalProvenanceInput } from '../../services/data-archive/signal-eval-archiver.js';
import { getMoneyHeld, MoneyHeldUnavailable } from '../../services/guardrail-settings.js';
import { storage } from '../../storage.js';
import { tradingStateSync, isAssetClassActiveInContext } from '../../services/trading-state-sync.js';
import { STRATEGY_DISPLAY_NAMES } from '../../config/canonical-regime-strategy-map.js';
import type { StrategySignal } from '../../services/strategy-engine.js';
import type { StrategyType } from '../../services/active-position-sizing.js';
import type { AssetClass } from '../../../shared/asset-classes.js';
import { addAlert } from '../../services/system-alerts.js';
import { getLatestEquityTick, type EquityTick } from '../../services/passive-archive/equity-spot-archiver.js';
import { resolveXstockFillSafetyConfig } from './fill-safety-config.js';
// P19-B4b.1 (#295): the RTH liquid-fill-window clock predicate is retired from the
// active path — the 24/5 book-depth-sufficiency gate at the engine open seam replaces it.

// Observable counters (Langston Q3: silent-but-counted, not silent). Surfaced via getter.
let _dormantSkips = 0;     // active trading authoritatively OFF (normal pre-B7b)
let _noOrchSkips = 0;      // engine flagged active but no orchestrator handle (should not happen)
let _dispatched = 0;       // signals routed onto the active pipeline
let _dispatchErrors = 0;   // assert/build/dispatch failures (loud-logged, never thrown into the loop)
// P19-B4a (C3) — fill-safety gate counters (all fail-CLOSED, all observable).
let _configClosedSkips = 0; // fill-safety config missing/incomplete → fail-closed block
let _staleSkips = 0;        // latest tick older than the freshness threshold (or absent)
// B-PRICE-FEED-COVERAGE increment 0 (`#1222`): the symbol's in-memory tick exists only because the venue REPLAYED the book on
// a subscribe (`observed === false`) — its receipt time is not a quote age, so it is refused on its own arm.
let _coldSkips = 0;
// P19-B6.5a — per-asset-class active gate: master engine ON but xstock_spot class gated OFF
// (fail-closed, default-OFF). The expected state until B7b explicitly activates xStock.
let _classDormantSkips = 0;

export function getXstockActiveDispatchStats() {
  return {
    dormantSkips: _dormantSkips,
    noOrchSkips: _noOrchSkips,
    dispatched: _dispatched,
    dispatchErrors: _dispatchErrors,
    configClosedSkips: _configClosedSkips,
    staleSkips: _staleSkips,
    coldSkips: _coldSkips,
    classDormantSkips: _classDormantSkips,
  };
}

/**
 * B-PRICE-FEED-COVERAGE increment 0 (`#1222`, pulled forward by Langston 2026-11-07) — the freshness gate's age source.
 *
 * ⛔ WHY NOT THE DB ANY MORE: gate (b) read `NOW() − MAX(captured_at)` off `xstock_spot_ticker_snap`. The archiver writes that
 * row for EVERY frame — including the venue's subscribe REPLAY of a book, however old — stamped at receipt
 * (`equity-spot-archiver.ts`, `bufferTickerSnap` sits outside the frame-type arms). Each replay burst (`snapshot:467`, ~12 a
 * day measured over 78 h) therefore read every symbol's age as ≈ 0 on books up to 15.7 h old: false-fresh and fail-OPEN.
 * `capturedAt` is honest — it records receipt, as an archive should; the defect was READING it as the book's age.
 * The in-memory tick (`getLatestEquityTick`) moves its age only on a venue CHANGE (`update`) and marks a replay-only mark
 * `observed: false` — the same predicate the RTB refresh already applies (`rtb-retirement-ask.ts`).
 * Langston's bound condition: test `observed === true` AND the age, or refuse — a tick born from a replay after a restart
 * reads `tsMs ≈ now`, so an age-only reader is exactly as false-fresh as the DB.
 * ⚠️ Two-sided: the DB age carried the archive's throttle + flush lag (up to ~9 s); this age does not, so on genuinely
 * ticking names the gate is up to ~9 s LOOSER while it CLOSES the replay case (pre-registered both ways, pre-audit P0-6).
 */
export type DispatchTickArm = 'ok' | 'absent' | 'cold' | 'stale';
export function judgeDispatchTick(
  tick: EquityTick | null,
  nowMs: number,
  maxAgeMs: number,
): { arm: DispatchTickArm; ageMs: number | null } {
  if (!tick) return { arm: 'absent', ageMs: null };
  const ageMs = nowMs - tick.tsMs;
  if (tick.observed !== true) return { arm: 'cold', ageMs: Number.isFinite(ageMs) ? ageMs : null };
  if (!(Number.isFinite(ageMs) && ageMs >= 0) || ageMs > maxAgeMs) return { arm: 'stale', ageMs: Number.isFinite(ageMs) ? ageMs : null };
  return { arm: 'ok', ageMs };
}

/** Increment 0: the cold arm's OWN alert key — never the symbol-less stale key, which suppresses every new mint while one
 *  non-terminal row holds it (`system-alerts.ts`, `a.state !== 'resolved'`). A cold arm fires by construction after every
 *  restart; sharing the key would silence the genuine feed-problem `stale` alarm underneath it (Langston BLOCKER-1). */
async function raiseColdTickFillAlert(symbol: string, maxAgeMs: number): Promise<void> {
  try {
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'xStock active fill blocked — price only replayed, not observed',
      body: `An active xStock dispatch was refused because the latest price for ${symbol} exists only as the venue's replay of the book on a subscribe (no venue update since this process started tracking it), so its age is unknown (limit ${maxAgeMs}ms). Expected for a minute or so after a restart or reconnect; persistent outside that means the symbol's feed is not updating.`,
      dedupe_key: 'xstock-cold-tick-fill-block',
    });
  } catch (err) {
    console.error(`[B-PRICE-FEED-COVERAGE][INC0] failed to raise cold-tick alert for ${symbol}:`, err);
  }
}

/** P19-B4a (C3) — dedup'd warning when an active fill is blocked on a stale price. */
async function raiseStaleFillAlert(symbol: string, ageMs: number | null, maxAgeMs: number): Promise<void> {
  try {
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'xStock active fill blocked — stale price',
      body: `An active xStock fill was blocked because the latest price for ${symbol} was ${ageMs === null ? 'absent' : `${Math.round(ageMs)}ms old`} (limit ${maxAgeMs}ms). Routine if transient; persistent staleness during US regular hours indicates a feed problem — see the equity-feed silent-stall watchdog.`,
      dedupe_key: 'xstock-stale-fill-block',
    });
  } catch (err) {
    console.error(`[P19-B4a][C3] failed to raise stale-fill alert for ${symbol}:`, err);
  }
}

/** Only canonical→type-union name mismatch (Langston: the single alias in the 19). */
const STRATEGY_ALIAS: Record<string, string> = { range_trade: 'range_trading' };

export interface XstockActiveDispatchInput {
  symbol: string;
  strategyKey: string;           // canonical name from getStrategiesForRegime (e.g. range_trade)
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  predictiveConfidence: number;  // 0–1 (per-signal confidence; matches crypto build input)
  signalType?: string;
  sourcePool?: string;
  atr?: number;
  high24h?: number;
  low24h?: number;
  // P19-B8.10 (OBJ-4): display-context threading — the eval-cycle's own regime +
  // pair DBS at signal genesis, stamped onto the SizingContext carriers so the
  // shared genesis-capture in buildSizedSignalForStrategy records them. Optional:
  // absent stays absent (never a default).
  regime?: string;
  pairDbsCategory?: string;
  pairDbsScore?: number;
  // #561: xStock entry-liquidity (ask-side order-book depth in USD) captured at signal
  // genesis, carried so the shared genesis-capture stamps the Open/Closed "Volume / Order
  // Book" cell. Crypto stamps its own (24h volume) off fx5Data; xStock is absent from the
  // FX5 pool, so its value must ride through here. Optional: absent stays absent.
  entryLiquidityValue?: number;
  entryLiquidityKind?: 'depth_usd';
  /** #1250 P0: how the strategy built each level (`core/trading/level-rebase.ts`). Optional: absent ⇒ anchor ⇒ no re-base. */
  levelSpec?: unknown;
  /** B-PAPER-LANE-PROVENANCE (row 106, P2): the eval cycle's `_provBase` — the bars and detect indicator scalars this
   *  signal was born from. Absent stays absent; the archive write site counts it as `no_bars`. */
  decisionProvenance?: SignalEvalProvenanceInput;
}

/**
 * Route an xStock signal onto the active paper pipeline IF active trading is authoritatively
 * ON. Fire-and-forget safe: never throws into the caller; failures are counted + loud-logged.
 */
export async function dispatchXstockActiveSignal(input: XstockActiveDispatchInput): Promise<void> {
  try {
    // ── Q3 dormancy-by-authority: the flag B7b flips (NOT manager presence). ──────────────
    const paperCtx = await storage.getSystemContext('paper');
    if (!paperCtx?.isEngineActive) {
      _dormantSkips++; // §9.1 scaffolding: wire-in dormant until B7b. Normal state pre-flip.
      return;
    }
    // P19-B6.5a — per-asset-class active gate (fail-closed, default-OFF). Even with the per-mode
    // master ON, xStock stays dormant until its class flag is explicitly flipped — the exact
    // isolation B7b's crypto-first turn-on requires. Uses the paperCtx already in hand (no extra
    // query); typed pure helper, never reads the raw JSONB here.
    const xstockActive = isAssetClassActiveInContext(paperCtx, 'xstock_spot');
    tradingStateSync.recordAssetClassGateDecision('paper', 'xstock_spot', xstockActive);
    if (!xstockActive) {
      _classDormantSkips++; // master ON but xstock_spot class gated OFF — the expected state pre-B7b.
      return;
    }
    const orch = getOrchestratorByMode('paper');
    if (!orch) {
      _noOrchSkips++; // engine flagged active but no orchestrator — surface, do not fabricate.
      console.warn(`[P19-B4a][C2] active-trading ON but no paper orchestrator handle — skip ${input.symbol}/${input.strategyKey}`);
      return;
    }

    // ════════════════════════════════════════════════════════════════════════
    // P19-B4a (C3) — HARD fill-safety gate. Three fail-CLOSED + counted checks
    // before any active fill (audit-4 R1: never fill on a dead/untradeable price).
    // Config is DB-resolved (module_constants xstock_fill_safety); missing config
    // blocks every fill until seeded.
    // ════════════════════════════════════════════════════════════════════════
    const safety = await resolveXstockFillSafetyConfig();
    if (!safety) {
      _configClosedSkips++; // fail-closed: no DB fill-safety config → do not fill (resolver logs loudly).
      return;
    }
    // (a) #295 (P19-B4b.1): the RTH liquid-fill-window CLOCK gate is RETIRED here —
    //     replaced by the direct 24/5 BOOK-DEPTH-SUFFICIENCY gate at the engine open
    //     seam (ActiveExecutionEngine._evaluateOpenDepthGate, both asset classes). The
    //     clock was a proxy for "is the book deep enough"; it was wrong in BOTH
    //     directions (blocked fillable off-hours books, passed thin RTH books). The
    //     other two C3 gates — freshness (b) + the silent-stall watchdog — STAY
    //     (both 24/5-correct; #295 keeps them).
    // (b) Freshness — the symbol's latest OBSERVED tick must be within the max-age window (increment 0: the in-memory tick,
    //     not the DB snapshot — see `judgeDispatchTick`). Every refusal writes one stderr line (the counters have no
    //     production reader; stderr is the Step-7 instrument).
    const _tickJudge = judgeDispatchTick(getLatestEquityTick(input.symbol), Date.now(), safety.activeFillMaxAgeMs);
    if (_tickJudge.arm !== 'ok') {
      console.warn(
        `[B-PRICE-FEED-COVERAGE][INC0][DISPATCH_REFUSE] arm=${_tickJudge.arm} symbol=${input.symbol} ` +
        `ageMs=${_tickJudge.ageMs === null ? 'null' : Math.round(_tickJudge.ageMs)}`,
      );
      if (_tickJudge.arm === 'cold') {
        _coldSkips++;
        await raiseColdTickFillAlert(input.symbol, safety.activeFillMaxAgeMs);
      } else {
        _staleSkips++;
        await raiseStaleFillAlert(input.symbol, _tickJudge.ageMs, safety.activeFillMaxAgeMs);
      }
      return;
    }

    // ── Q1 fail-loud confidence domain: must be 0–1 (build clamp01s; 0–100 inflates to 1.0). ──
    if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) {
      throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);
    }

    // ── Q2 strategy: validate canonical SSOT membership PRE-alias, then alias to the union name. ──
    if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) {
      throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);
    }
    const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;

    const rawSignal: StrategySignal = {
      symbol: input.symbol,
      strategy: mappedStrategy as StrategySignal['strategy'],
      entryPrice: input.entryPrice,
      stopPrice: input.stopPrice,
      targetPrice: input.targetPrice,
      confidence: input.predictiveConfidence, // 0–1, matches the crypto build input
      metadata: {
        assetClass: 'xstock_spot',
        sourcePool: input.sourcePool,
        signalType: input.signalType,
        // #561: carry the ask-side order-book depth so the shared genesis-capture in
        // buildSizedSignalForStrategy can stamp the "Volume / Order Book" cell for xStock
        // (crypto stamps its own off fx5Data; xStock is not in the FX5 pool). Absent stays absent.
        entryLiquidityValue: input.entryLiquidityValue,
        entryLiquidityKind: input.entryLiquidityKind,
        // #1250 P0: rides the metadata through the RTB row to `processSignal`, where the taker open re-bases on it.
        ...(input.levelSpec !== undefined ? { levelSpec: input.levelSpec } : {}),
        // B-ENTRY-GATE (#1224) P10 (pre-audit A-11): the birth freshness checkpoint records WHAT IT JUDGED — the tick age
        // it passed, against which ceiling, from which source — so a signal's provenance carries its own freshness.
        // Rebase onto B-PRICE-FEED-COVERAGE increment 0: the gate now judges the IN-MEMORY observed tick (`_tickJudge`),
        // not the DB snapshot age, so the record names that source; on this path the arm was 'ok', so ageMs is a number.
        birthFreshness: { ageMs: _tickJudge.ageMs, ceilingMs: safety.activeFillMaxAgeMs, source: 'equity_tick_memory' },
      },
    };
    // B-PAPER-LANE-PROVENANCE (row 106, P2): a per-signal copy of the eval cycle's record, never a shared reference.
    attachDecisionProvenance(rawSignal, input.decisionProvenance);

    // SizingContext stamped at the pipe chokepoint (stamp-at-source single source of truth).
    // Structural match to the orchestrator's SizingContext (not exported); getOrchestratorByMode
    // returns `any`, so include ALL four fields explicitly.
    // B-BALANCE-SESSION-PAIRING (#618 leg 1, pre-audit P3): xStock entries are sized against the MONEY HELD (capital at
    // cost), read HERE, above the literal, so a refusal is named and refuses this dispatch rather than landing in the
    // catch below as a CRITICAL dispatch error. The sizer never sees a refused value (pre-audit P12).
    let moneyHeld: number;
    try {
      moneyHeld = await getMoneyHeld('paper');
    } catch (e) {
      if (!(e instanceof MoneyHeldUnavailable)) throw e;
      console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.reason}`);
      return;
    }
    const sizingContext = {
      portfolioValue: moneyHeld,
      guardrails: await storage.getGuardrailsV2({ mode: 'paper' }),
      mode: 'paper' as const,
      assetClass: 'xstock_spot' as AssetClass, // 🔒 one sizingContext = one class = one pipe
      // P19-B8.10 (OBJ-4): display-context carriers from the eval-cycle's genesis
      // values (regime + pair DBS); undefined stays undefined — honest absence.
      regime: input.regime,
      pairDbsCategory: input.pairDbsCategory,
      pairDbsScore: input.pairDbsScore,
    };
    const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };

    await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext);
    _dispatched++;
  } catch (err: any) {
    // Observable, never silent (B3b discipline) — and never thrown into the eval-cycle loop.
    _dispatchErrors++;
    console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? err}`);
  }
}
