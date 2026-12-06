/**
 * ══════════════════════════════════════════════════════════════════════════════
 * P19-B4b.1 — OrderPlacer execution port: PAPER ADAPTER (depth-walked fill)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `PaperOrderPlacer` is the paper-mode implementation of the `OrderPlacer` port
 * (see ./types.ts). It encapsulates ONLY the fill — now an HONEST depth-walk over
 * the real order book (P19-B4b.1, replacing the flat 0.05% slippage of B3a). The
 * VWAP from walking the book IS the fill price; fees stay per-class (B-4.5).
 * Everything else (position write, P/L, learning capture, exit archive) stays in
 * `ActiveExecutionEngine` as mode-generic bookkeeping that consumes the `FillResult`.
 *
 * FILL MODEL:
 *  - OPEN (buy): walk the ask side for `quantity`. The VWAP is the fill price; if
 *    the book is thinner than the order (book moved between gate and fill) → a
 *    `partial` (the engine sizes down to fillQty). No book → `rejected` (the 24/5
 *    depth gate upstream should have blocked it; defense-in-depth).
 *  - CLOSE (sell): walk the bid side, then ALWAYS full-fill (R2 — a market exit
 *    always gets out; never a phantom stuck position). Any remainder beyond the
 *    captured book is priced with the DB-resolved `beyondDepthPenaltyBps`
 *    (Langston Q-A — NOT a magic constant). Cold book → exit at requestedPrice
 *    worsened by the penalty, loudly.
 *
 * DETERMINISM (Langston C-Q5): the fill seam is RNG-free end-to-end — the depth
 * walk is pure (depth-walk.ts) and there is no Math.random / jitter anywhere here.
 * Same book + same order → same fill, so paper Net Expectancy stays analyzable.
 *
 * DECOUPLED: the per-class fee fn is injected; the book + penalty arrive on the
 * request (the engine fetched them via the depth-source after its gate), so this
 * module does not import the engine — keeping the live-swap seam clean.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import type {
  OrderPlacer,
  OpenOrderRequest,
  CloseOrderRequest,
  FillResult,
  FilledResult,
} from './types.js';
import type { AssetClass } from '../../../shared/asset-classes.js';
import { openFill, closeFillFull } from './depth-walk.js';
import { referenceFillPrice, closeFillCosts } from '../../core/math/trade-pnl.js';

/**
 * Returns the per-class fee percentage (e.g. 0.26 for 0.26%) for a symbol.
 * P19-B6.5d (OBJ-4) + B-SYMBOL-CLASS-IDENTITY P4: the carried asset-class stamp is REQUIRED,
 * so the fill fee is priced by the order's actual class and never re-derived from the symbol.
 */
export type FeePercentResolver = (symbol: string, assetClass: AssetClass) => number;

export class PaperOrderPlacer implements OrderPlacer {
  /**
   * @param feePercentFor Per-asset-class fee resolver (B-4.5), e.g.
   *                      `(s, ac) => this.feePercentFor(s, ac)` from the engine (the class is required, P4).
   */
  constructor(private readonly feePercentFor: FeePercentResolver) {}

  /**
   * Paper open fill: depth-walk the ask side. Effective price = VWAP over filled
   * levels; fee on filled notional; slippage measured vs the intended (signal)
   * price over the filled qty. `partial` when the book can't fully fill.
   */
  async openOrder(req: OpenOrderRequest): Promise<FillResult> {
    const asks = req.bookAsks;
    if (!asks || asks.length === 0) {
      return { status: 'rejected', reason: 'no_ask_book_for_open', code: 'DEPTH_UNAVAILABLE' };
    }
    const walked = openFill(req.quantity, asks);
    if (walked.filledQty <= 0) {
      return { status: 'rejected', reason: 'ask_book_unfillable', code: 'DEPTH_UNFILLABLE' };
    }
    const fillPrice = walked.avgFillPrice;
    const fillQty = walked.filledQty;
    const notional = fillPrice * fillQty;
    const feeQuote = notional * (this.feePercentFor(req.symbol, req.assetClass) / 100); // P19-B6.5d (OBJ-4): use the carried stamp
    // Slippage vs intended price over the FILLED qty. Positive when the book ask is
    // worse (higher) than the signal price; negative if the book moved favorably.
    const slippageQuote = (fillPrice - req.intendedPrice) * fillQty;
    if (walked.exhausted) {
      return {
        status: 'partial',
        fillPrice,
        fillQty,
        requestedQty: req.quantity,
        feeQuote,
        slippageQuote,
        remainingQty: req.quantity - fillQty,
      };
    }
    return { status: 'filled', fillPrice, fillQty, feeQuote, slippageQuote };
  }

  /**
   * Paper close fill: depth-walk the bid side and full-fill (R2); a beyond-book remainder is priced
   * with the DB-resolved penalty.
   * ⛔ B-FEED-MISMATCH-FIX P1/P2 — A COLD BOOK NO LONGER BOOKS `requestedPrice`. `requestedPrice` is
   * whatever the caller had (a mark on the exit monitor, and until this batch an ENTRY price on a
   * no-price flatten), so the old arm booked a price nobody bid. Now:
   *   - cold + `coldBookReferencePrice` → that OBSERVED price worsened by the penalty. Two callers pass one: a
   *     stopped-engine flatten, and (B-DB-UNREACHABLE-POSTURE PL-2, Langston Step-4 Gate C flag 1) the recovery booking
   *     of an exit HELD during a database outage, whose reference is the price captured at the hit. The engine stamps
   *     the flatten `synthetic_reference` and keeps it out of learning capture;
   *   - cold otherwise → `rejected` (`cold_book`) ⇒ the C3 rule leaves the position OPEN and the next exit
   *     cycle retries (bounded by the engine's `cold_refusal_cap`);
   *   - config missing → `rejected` (`no_depth_config`), never a zero-slippage exit — ⚠️ THIS INCLUDES A FLATTEN: with
   *     `fill_depth_gate` unseeded even a flatten carrying a good reference is refused (latent — both classes are seeded).
   *     The engine alerts on a refused flatten's FIRST refusal (Step-4 BLOCKER-2), so it is loud, not silent.
   * Still side-effect-free: no await, no write, nothing mutated. The engine's divergence gate RELIES on
   * that to discard a computed fill (B-FEED-MISMATCH-FIX r5) — a LIVE placer is not, see SIM OrderPlacer.
   */
  async closeOrder(req: CloseOrderRequest): Promise<FillResult> {
    const bids = req.bookBids;
    const penaltyBps = req.beyondDepthPenaltyBps;
    let fillPrice: number;
    let closeSplit: NonNullable<FilledResult['closeSplit']>;
    // ⛔ KD-19 P1 (Langston Step-2 C-1): a close of no quantity would walk nothing and book a price of 0 (a −100 % close,
    // `depth-walk.ts` `walkBook`). REFUSED through the ordinary non-filled path so the engine counts and bounds it
    // (`_countCloseRefusal`) like every other refusal — a throw here would skip the counter, the cap and the alert.
    if (!(Number.isFinite(req.quantity) && req.quantity > 0)) {
      console.error(
        `[PaperOrderPlacer][CLOSE_INVALID_QTY] ${req.symbol} pos=${req.positionId} quantity=${req.quantity} — close REJECTED, position stays open`,
      );
      return { status: 'rejected', reason: `invalid close quantity ${req.quantity}`, code: 'invalid_close_qty' };
    }
    if (typeof penaltyBps !== 'number') {
      console.error(
        `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} pos=${req.positionId} — fill_depth_gate config unavailable; close REJECTED, position stays open (seed fill_depth_gate)`,
      );
      return { status: 'rejected', reason: 'fill_depth_gate config unavailable', code: 'no_depth_config' };
    }
    if (bids && bids.length > 0) {
      const walked = closeFillFull(req.quantity, bids, penaltyBps);
      fillPrice = walked.avgFillPrice;
      closeSplit = { branch: 'walk', walkedQty: walked.walkedQty, extrapolatedQty: walked.extrapolatedQty };
    } else if (typeof req.coldBookReferencePrice === 'number' && req.coldBookReferencePrice > 0) {
      fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps); // B-CLOSE-WRITER-COSTS P-11: the shared form
      closeSplit = { branch: 'cold_reference', walkedQty: 0, extrapolatedQty: req.quantity };
      console.warn(
        `[PaperOrderPlacer][CLOSE_COLD_BOOK_REFERENCE] ${req.symbol} pos=${req.positionId} — no live bids; close booked at observed reference ${req.coldBookReferencePrice}*(1-${penaltyBps}bps)`,
      );
    } else {
      console.warn(
        `[PaperOrderPlacer][CLOSE_COLD_BOOK] ${req.symbol} pos=${req.positionId} — no live bids and no observed reference; close REJECTED, position stays open`,
      );
      return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };
    }
    // B-CLOSE-WRITER-COSTS P-11: fee and slippage through the ONE close-cost function the engine-stop cleanup also uses.
    // Fee on the notional at the carried class's taker rate (P19-B6.5d OBJ-4); slippage vs the requested price, positive
    // when the fill is worse/lower for a sell.
    const { exitFee: feeQuote, exitSlippage: slippageQuote } = closeFillCosts({
      fillPrice, quantity: req.quantity, requestedPrice: req.requestedPrice,
      feePercent: this.feePercentFor(req.symbol, req.assetClass),
    });
    return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };
  }
}
