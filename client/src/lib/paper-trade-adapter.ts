/**
 * P19-B8.7 Step-9 — the paper→VTS-shape trade adapter (PURE, no React, no I/O).
 *
 * The paper open/closed tabs mount the SAME shared table components the VTS
 * tabs use (Langston shared-component ruling B, 2026-07-17). Those components
 * consume the VTS OpenTrade/ClosedTrade shapes; the paper API rows carry the
 * same facts under different names/encodings. This module is the single seam:
 * one function per table, mapping a paper row to the VTS shape — matching the
 * VTS serializer's EXACT wire formats (vts-runner.ts buildOpenTradeRow):
 *   distanceToTarget  '+X.XX%' (signed) | 'N/A' when no target
 *   distanceToStop    'X.XX%' (unsigned) | 'N/A' when no stop
 *   gross/net %       '+X.XX%' (signed)
 *   dollarValue 2dp · quantity 6dp · costs 4dp · entryTime/exitTime ISO
 *
 * Honesty rules (B8.7 no-fabrication):
 *  - metadata-sourced fields absent → undefined/'—' (cells render em-dash),
 *    NEVER a fabricated number (the deleted mlConfidence ?? ngc×0.9 lesson).
 *  - #515-family global/pair context (globalRegime, frictions, DBS) is NOT
 *    captured on paper rows today → explicit null, rendered '—'.
 *
 * Relative type-only imports on purpose: vitest has no '@' alias, and a
 * type-only import of the .tsx is erased at runtime, keeping this module
 * loadable in the node test environment.
 */
import type { OpenTrade, ClosedTrade } from "../components/vts/vts-shared";

// ---------------------------------------------------------------------------
// Input row shapes (what the paper routes actually serialize)
// ---------------------------------------------------------------------------

/** One enriched position row from GET /api/active-engine/active-trades. */
export interface PaperActiveTradeRow {
  id: string;
  symbol: string;
  strategy: string;
  assetClass?: string | null;
  patternType?: string | null;
  side?: string;
  quantity: number;
  entryPrice: number;
  // B-DISPLAY-TRIGGER-PRICE P4/P5: the price the paper exit check compared to the stop and target, or null with
  // `shownPrice.reason` — never a midpoint and never the entry price. Every figure derived from it is null with it.
  currentPrice: number | null;
  shownPrice?: {
    price: number | null;
    basis: 'bid' | 'mark' | null;
    state: 'priced' | 'held_for_booking' | 'pending_entry' | 'no_decision' | 'never_checked';
    reason: string | null;
    detail: string | null;
    stale: boolean;
    staleReason: string | null;
    recordAgeMs: number | null;
    observationAgeMs: number | null;
  };
  grossPnl: number | null;
  grossPnlPercent: number | null;
  netPnl: number | null;
  netPnlPercent: number | null;
  entryFee?: number;
  entrySlippage?: number;
  estExitFee?: number | null;
  estExitSlippage?: number | null;
  estTotalCost: number | null;
  takeProfit: number;
  stopLoss: number;
  holdingDurationMs: number;
  openedAt: string;
  metadata?: Record<string, unknown> | null;
  volume24h?: number;
  /** Actual entry fill × quantity — the route's single entry basis (`entryBasisValue`), shown as `$ Value`. */
  entryValue: number;
  tradeMode?: string;
  chosenEntryMode?: string | null;
  entryFeeRate?: number | null;
  state?: string;
  // paper-only affordances the shared components take as OPTIONAL props
  slotNumber?: number;
  maxSlots?: number;
  confidence?: number;
  frequency?: string;
  sourceLabel?: string | null;
  // The venue-quiet verdict + the age of the shown price's OBSERVATION (B8.9 carry; since B-DISPLAY-TRIGGER-PRICE P4
  // both describe the exit-decision price, null age when it states no observation time).
  priceVenueQuiet?: boolean;
  priceAgeMs?: number | null;
}

/** One raw closed_trades row from GET /api/active-engine/trades?paginated=true.
 *  Drizzle serializes decimal columns as STRINGS — every numeric passes
 *  through num()/pct() below. */
export interface PaperClosedTradeRow {
  id: string;
  symbol: string;
  assetClass?: string | null;
  strategyName: string;
  side?: string;
  quantity: string | number;
  entryPrice: string | number;
  exitPrice?: string | number | null;
  stopLoss?: string | number | null;
  takeProfit?: string | number | null;
  grossPnl?: string | number | null;
  netPnl?: string | number | null;
  netPnlPercent?: string | number | null;
  totalCost?: string | number | null;
  entryFee?: string | number | null;
  exitFee?: string | number | null;
  entrySlippage?: string | number | null;
  exitSlippage?: string | number | null;
  exitFeeMode?: string | null;
  exitRestOutcome?: string | null;
  openedAt: string | Date;
  closedAt?: string | Date | null;
  closeReason?: string | null;
  signalType?: string | null;
  patternType?: string | null;
  sourcePool?: string | null;
  tradeMode?: string | null;
  chosenEntryMode?: string | null;
  entryFeeRate?: string | number | null;
  pairIdHash?: number | null;
  regimeConfidenceRaw?: number | null;
  macroModifierValue?: number | null;
  phase?: string | null;
  phaseAgeSeconds?: number | null;
  strategyPhaseWeight?: number | null;
  regimeConfidenceModulated?: number | null;
  metadata?: Record<string, unknown> | null;
}

/** OpenTrade plus the loose TEC fields the shared open table reads off the
 *  row (the VTS serializer emits them outside the declared interface), plus
 *  the cost 5-col breakdown (present on paper rows; the shared Costs cell
 *  renders the split when these exist, the single total + em-dashes when not). */
export type AdaptedOpenTrade = OpenTrade & {
  tradeMode?: string;
  breakEvenLatched?: boolean;
  targetLatched?: boolean;
  engineStopPrice?: number | null;
  costEntryFee?: number | null;
  costEntrySlippage?: number | null;
  costExitFee?: number | null;
  costExitSlippage?: number | null;
  // Paper-only affordances carried through for the appended columns (the shared
  // table sorts internally, so extras must ride the row — index math would lie).
  id?: string;
  slotNumber?: number;
  maxSlots?: number;
  sourceLabel?: string;
  // Admission lane marker (exploration-lane display, 2026-07-27). 'exploration'
  // when the trade was admitted via the exploration lane (learning-data budget),
  // else null. Display-only; removable when exploration mode ends.
  admissionBasis?: string | null;
};

/** ClosedTrade plus the realized cost 5-col breakdown (closed_trades columns
 *  entry_fee / entry_slippage / exit_fee / exit_slippage). */
export type AdaptedClosedTrade = ClosedTrade & {
  costEntryFee?: number | null;
  costEntrySlippage?: number | null;
  costExitFee?: number | null;
  costExitSlippage?: number | null;
  // P19-B8.6 maker target-exit cohort stamps for the maker-exit columns.
  exitFeeMode?: string | null;
  exitRestOutcome?: string | null;
  // Admission lane marker (exploration-lane display, 2026-07-27) — see AdaptedOpenTrade.
  admissionBasis?: string | null;
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Decimal-string/number → finite number, else null. Never coerces to 0. */
function num(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

/** Signed percent string matching the VTS wire format: '+2.35%' / '-0.80%'. */
function signedPct(v: number | null): string {
  if (v === null) return "—";
  return (v >= 0 ? "+" : "") + v.toFixed(2) + "%";
}

/** metadata scalar → number when it genuinely is one, else undefined. */
function metaNum(meta: Record<string, unknown> | null | undefined, key: string): number | undefined {
  const v = meta?.[key];
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function metaStr(meta: Record<string, unknown> | null | undefined, key: string): string | undefined {
  const v = meta?.[key];
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

// ---------------------------------------------------------------------------
// Open trades
// ---------------------------------------------------------------------------

/**
 * B-DISPLAY-TRIGGER-PRICE P5 (scope OBJ-3; Langston 2026-12-27): the plain note on the Current cell. With no shown
 * price it says WHY (it replaces the word "Stale"); with one it says what the price is when that is not the plain bid
 * (the labelled mark, a held price) and whether the record is stale. A plain bid on a fresh record gets no note.
 * The machine reason is kept in brackets so a reader can match it to the engine's log.
 */
export function shownPriceNote(s: PaperActiveTradeRow["shownPrice"]): string | undefined {
  if (!s) return undefined;
  const why = s.reason ? ` (${s.reason})` : "";
  let note: string | undefined;
  switch (s.state) {
    case "pending_entry": note = "pending entry, not filled yet"; break;
    case "never_checked": note = s.reason === "paper_engine_unavailable" ? "paper engine not running" : "not checked yet since restart"; break;
    case "no_decision": note = `no exit price${why}`; break;
    case "held_for_booking": note = `held for booking after an outage${why}`; break;
    case "priced": note = s.basis === "mark" ? `mark, bid not armed${why}` : undefined; break;
  }
  if (s.stale) note = note ? `${note} · stale: ${s.staleReason ?? "unknown"}` : `stale: ${s.staleReason ?? "unknown"}`;
  return note;
}

export function adaptPaperOpenTrade(row: PaperActiveTradeRow): AdaptedOpenTrade {
  const meta = row.metadata ?? null;
  // B-DISPLAY-TRIGGER-PRICE P5 (Q-4 (i), rule 18): the price-relative distance strings — computed here from the
  // current price, falling back to the ENTRY price — are deleted. No client renders `distanceToTarget` /
  // `distanceToStop` (census at the ref: the shared OpenTrade type declares them, the VTS serializer writes them, the
  // shared table's "Dist. T/S" cell computes from entry and reads neither). The required type fields get the honest
  // "N/A" the VTS serializer already uses for an unavailable distance.
  const currentPrice = typeof row.currentPrice === "number" && Number.isFinite(row.currentPrice) && row.currentPrice > 0 ? row.currentPrice : null;

  return {
    symbol: row.symbol,
    assetClass: row.assetClass ?? undefined,
    // Metadata-sourced context; absent → '—' (string fields) / undefined (numbers).
    regime: metaStr(meta, "regime") ?? "—",
    strategy: row.strategy,
    signalType: metaStr(meta, "signalType") ?? "—",
    patternType: row.patternType ?? metaStr(meta, "patternType") ?? null,
    pool: (metaStr(meta, "pool") ?? "—").toUpperCase(),
    sourcePool: metaStr(meta, "sourcePool"),
    // B-DISPLAY-TRIGGER-PRICE F-4 census correction (Langston 2026-12-27, basis (b)): the shared column means FIXED
    // ENTRY EXPOSURE (OpenTrade's own contract, Directive 11.6H; the closed adapter already shows quantity × entry).
    // Paper used to send quantity × the live price, a fourteenth price-fed figure. Read the server's entry basis —
    // never recomputed here, so there is one implementation of it.
    dollarValue: parseFloat(row.entryValue.toFixed(2)),
    quantity: parseFloat(row.quantity.toFixed(6)),
    entryPrice: row.entryPrice,
    exitPrice: null,
    target: row.takeProfit,
    stopLoss: row.stopLoss,
    currentPrice,
    currentPriceNote: shownPriceNote(row.shownPrice),
    distanceToTarget: "N/A",
    distanceToStop: "N/A",
    grossProfitValue: parseFloat((num(row.grossPnl) ?? 0).toFixed(2)),
    grossProfitPercent: signedPct(num(row.grossPnlPercent)),
    costs: parseFloat((num(row.estTotalCost) ?? 0).toFixed(4)),
    netProfitValue: parseFloat((num(row.netPnl) ?? 0).toFixed(2)),
    netProfitPercent: signedPct(num(row.netPnlPercent)),
    // P19-B8.10 (OBJ-5): the ranking cell reads the promote-frozen B7.1 R-multiple
    // (rankAtPromote, engine-stamped at the moment this trade won its slot) — shown
    // under the distinct "Promote R" header. The legacy metadata.rankingScore was the
    // retired finalScore leaking through a queue-enrich fallback (removed server-side).
    rankingScore: metaNum(meta, "rankAtPromote"),
    // finalScore/hybridScore OMITTED on purpose (retired metric, piece 2.7 / #525).
    // P19-B8.10 (OBJ-4): Edge = the HONEST net expected edge (post-friction) — the
    // refresh-stamped netExpectedEdge, falling back to the at-admit chosen net EV.
    // Deliberately NOT the VTS finalScore-based formula (retired-metric fence).
    expectedEdge: metaNum(meta, "netExpectedEdge") ?? metaNum(meta, "netEvAtAdmit"),
    regimeWeight: metaNum(meta, "regimeWeight"),
    // B-OPEN-TRADES-DISPLAY (item 5, 2026-07-25): the at-entry regime classifier detail
    // the engine now stamps into the open-position metadata (parity with the closed
    // adapter, which reads the same values off closed_trades columns). Absent → null
    // (honest; never fabricated), so the shared OpenTradesTable renders the three-part
    // regime cell (label + confidence + EARLY/PRIME/LATE phase) only when data is present.
    regimeConfidenceRaw: metaNum(meta, "regimeConfidenceRaw") ?? null,
    macroModifierValue: metaNum(meta, "macroModifierValue") ?? null,
    phase: (metaStr(meta, "phase") as OpenTrade["phase"]) ?? null,
    phaseAgeSeconds: metaNum(meta, "phaseAgeSeconds") ?? null,
    strategyPhaseWeight: metaNum(meta, "strategyPhaseWeight") ?? null,
    regimeConfidenceModulated: metaNum(meta, "regimeConfidenceModulated") ?? null,
    entryTime: row.openedAt,
    durationOpenMinutes: Math.floor((num(row.holdingDurationMs) ?? 0) / 60000),
    // P19-B8.10 (OBJ-4): global/pair context is now genesis-captured into the
    // metadata (same shared helpers as the VTS capture); rows opened before the
    // capture landed stay honestly absent (no backfill).
    globalRegime: metaStr(meta, "globalRegime") ?? null,
    pairFriction: metaNum(meta, "pairFriction") ?? null,
    globalFriction: metaNum(meta, "globalFriction") ?? null,
    pairDirectionalBias: metaStr(meta, "pairDirectionalBias") ?? null,
    globalDirectionalBias: metaStr(meta, "globalDirectionalBias") ?? null,
    pairDirectionalBiasScore: metaNum(meta, "pairDirectionalBiasScore") ?? null,
    globalDirectionalBiasScore: metaNum(meta, "globalDirectionalBiasScore") ?? null,
    // Entry-liquidity: paper rows carry 24h volume only (crypto convention);
    // 0/absent → null → '—'.
    entryLiquidityValue: (num(row.volume24h) ?? 0) > 0 ? (num(row.volume24h) as number) : null,
    entryLiquidityKind: (num(row.volume24h) ?? 0) > 0 ? "volume_qty" : null,
    chosenEntryMode: row.chosenEntryMode ?? null,
    entryFeeRate: num(row.entryFeeRate),
    state: row.state ?? "open",
    // TEC state: paper serializes tradeMode only; latch flags aren't on the row —
    // left undefined (cell renders the mode without latch badges), never guessed.
    tradeMode: row.tradeMode ?? "TARGET",
    // Cost 5-col breakdown (entry fee/slip + ESTIMATED exit fee/slip on open rows).
    costEntryFee: num(row.entryFee),
    costEntrySlippage: num(row.entrySlippage),
    costExitFee: num(row.estExitFee),
    costExitSlippage: num(row.estExitSlippage),
    // The server's venue-quiet verdict → the shared Current cell renders the
    // quiet treatment (B8.9 carry; server-decided, age-aware, one notion).
    priceVenueQuiet: row.priceVenueQuiet === true,
    priceAgeMs: num(row.priceAgeMs),
    // Paper-only affordances for the appended Slot/Source/Actions columns.
    id: row.id,
    slotNumber: row.slotNumber,
    maxSlots: row.maxSlots,
    sourceLabel: row.sourceLabel ?? undefined,
    // Admission lane marker (exploration-lane display column).
    admissionBasis: metaStr(meta, "admissionBasis") ?? null,
  };
}

// ---------------------------------------------------------------------------
// Closed trades
// ---------------------------------------------------------------------------

export function adaptPaperClosedTrade(row: PaperClosedTradeRow): AdaptedClosedTrade {
  const meta = row.metadata ?? null;
  const quantity = num(row.quantity) ?? 0;
  const entryPrice = num(row.entryPrice) ?? 0;
  const notional = quantity * entryPrice;
  const grossPnl = num(row.grossPnl);
  const openedAt = new Date(row.openedAt);
  const closedAt = row.closedAt ? new Date(row.closedAt) : null;

  return {
    symbol: row.symbol,
    assetClass: row.assetClass ?? undefined,
    regime: metaStr(meta, "regime") ?? "—",
    strategy: row.strategyName,
    signalType: row.signalType ?? "—",
    patternType: row.patternType ?? null,
    pool: (metaStr(meta, "pool") ?? "—").toUpperCase(),
    sourcePool: row.sourcePool ?? undefined,
    dollarValue: parseFloat(notional.toFixed(2)),
    quantity: parseFloat(quantity.toFixed(6)),
    entryPrice,
    exitPrice: num(row.exitPrice) ?? 0,
    target: num(row.takeProfit) ?? 0,
    stopLoss: num(row.stopLoss) ?? 0,
    // closeReason uppercased lands on the shared badge/label maps directly
    // ('target_hit' → TAKE PROFIT, 'trailing_stop_hit' → TRAIL STOP, …).
    resultType: (row.closeReason ?? "UNKNOWN").toUpperCase(),
    // Genuinely-null P/L → NaN (the cells isFinite-guard to an em-dash), never a
    // fabricated $0.00 next to a '—%' (Langston Step-4 note 2 — symmetry).
    grossProfitValue: grossPnl !== null ? parseFloat(grossPnl.toFixed(2)) : NaN,
    grossProfitPercent:
      grossPnl !== null && notional > 0 ? signedPct((grossPnl / notional) * 100) : "—",
    costs: parseFloat((num(row.totalCost) ?? 0).toFixed(4)),
    netProfitValue: num(row.netPnl) !== null ? parseFloat((num(row.netPnl) as number).toFixed(2)) : NaN,
    netProfitPercent: signedPct(num(row.netPnlPercent)),
    // P19-B8.10 (OBJ-5): promote-frozen R-multiple (see the open adapter note).
    rankingScore: metaNum(meta, "rankAtPromote"),
    // finalScore/hybridScore OMITTED (retired metric).
    // P19-B8.10 (OBJ-4): honest net expected edge (see the open adapter note).
    expectedEdge: metaNum(meta, "netExpectedEdge") ?? metaNum(meta, "netEvAtAdmit"),
    regimeWeight: metaNum(meta, "regimeWeight"),
    entryTime: openedAt.toISOString(),
    exitTime: closedAt ? closedAt.toISOString() : "",
    durationMinutes: closedAt ? Math.max(0, Math.floor((closedAt.getTime() - openedAt.getTime()) / 60000)) : 0,
    // P19-B8.10 (OBJ-4): genesis-captured context (metadata survives onto the
    // closed row verbatim); pre-capture rows stay honestly absent.
    globalRegime: metaStr(meta, "globalRegime") ?? null,
    pairFriction: metaNum(meta, "pairFriction") ?? null,
    globalFriction: metaNum(meta, "globalFriction") ?? null,
    pairDirectionalBias: metaStr(meta, "pairDirectionalBias") ?? null,
    globalDirectionalBias: metaStr(meta, "globalDirectionalBias") ?? null,
    pairDirectionalBiasScore: metaNum(meta, "pairDirectionalBiasScore") ?? null,
    globalDirectionalBiasScore: metaNum(meta, "globalDirectionalBiasScore") ?? null,
    pairIdHash: row.pairIdHash ?? null,
    regimeConfidenceRaw: row.regimeConfidenceRaw ?? null,
    macroModifierValue: row.macroModifierValue ?? null,
    phase: (row.phase as ClosedTrade["phase"]) ?? null,
    phaseAgeSeconds: row.phaseAgeSeconds ?? null,
    strategyPhaseWeight: row.strategyPhaseWeight ?? null,
    regimeConfidenceModulated: row.regimeConfidenceModulated ?? null,
    entryLiquidityValue: metaNum(meta, "entryLiquidityValue") ?? null,
    entryLiquidityKind:
      (metaStr(meta, "entryLiquidityKind") as ClosedTrade["entryLiquidityKind"]) ?? null,
    chosenEntryMode: row.chosenEntryMode ?? null,
    entryFeeRate: num(row.entryFeeRate),
    // never_filled dropped-pending rows are visible but excluded from stats,
    // same convention as VTS (B7.2c).
    countsInAggregates: (row.closeReason ?? "") !== "never_filled",
    // Realized cost 5-col breakdown + B8.6 maker target-exit cohort stamps.
    costEntryFee: num(row.entryFee),
    costEntrySlippage: num(row.entrySlippage),
    costExitFee: num(row.exitFee),
    costExitSlippage: num(row.exitSlippage),
    exitFeeMode: row.exitFeeMode ?? null,
    exitRestOutcome: row.exitRestOutcome ?? null,
    // Admission lane marker (exploration-lane display column).
    admissionBasis: metaStr(meta, "admissionBasis") ?? null,
  };
}
