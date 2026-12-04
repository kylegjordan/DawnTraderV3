/**
 * B-XSTOCK-ATR-RECORD (KD-165, sprint row 196a) — the ONE place an ATR is turned into a trade record.
 *
 * Two writers, two moments:
 *   - at OPEN, `atrAtOpenStamp` decides whether `atr_at_open` is written into the position metadata
 *     (P2: only a positive finite number; never the old literal 0);
 *   - at EXIT, `buildAtrAtExitRecord` turns the MCE's last computed context for the symbol
 *     (`MarketContextEngine.getLastContextAtr`, P3) into the archive column `atr_at_exit` plus four
 *     `state_snapshot` jsonb keys (P4 engine, P5 runner).
 *
 * ★ THE INVARIANT (Langston C-2, the condition the 30-minute bound was approved on):
 *   `atrAtExitAsOf` is non-null WHENEVER `atr_at_exit` is non-null. Both are built here from the ONE
 *   getter result, so no caller can set the value without its as-of. Fenced by test T6, which also
 *   runs a mutant of this helper that drops the as-of and must fail.
 *
 * ★ C-3: a stale reading writes `atr_at_exit` NULL but keeps the value as `atrAtExitStaleValue`, so
 *   the 30-minute bound can later be tightened or widened with no data gap. Recommended consumer
 *   filter: `now − atrAtExitAsOf ≤ 5 min` (pre-audit §7.3 — xStock ATR drift at 30 min is p90 20.9 %).
 *
 * ⚠️ Only `atr_at_exit` is a COLUMN on `exit_decision_archive`. `atrAtOpen`, `atrAtExitSource`,
 *   `atrAtExitAsOf` and `atrAtExitStaleValue` are keys inside the `state_snapshot` jsonb.
 */

/** The bound for a reading to count as the ATR at exit (pre-audit §7.3; approved on C-2). */
export const ATR_AT_EXIT_MAX_AGE_MS = 30 * 60 * 1000;

/** The three sources, defined once; the objective-4 SQL reads the same three literals. */
export type AtrAtExitSource = 'mce_context' | 'mce_context_stale' | 'mce_no_context';

export interface AtrAtExitRecord {
  /** Goes to the archive COLUMN `atr_at_exit`; null is written as SQL NULL, never 0. */
  atrAtExit: number | null;
  /** Spread into the archive's `state_snapshot`. */
  snapshot: {
    atrAtOpen: number | null;
    atrAtExitSource: AtrAtExitSource;
    atrAtExitAsOf: number | null;
    atrAtExitStaleValue: number | null;
  };
}

function positiveFinite(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * P2: the open-metadata stamp. Returns `{ atr_at_open }` only for a positive finite ATR, otherwise an
 * empty object, so the key is ABSENT rather than a stored 0 that reads as a measured zero.
 */
export function atrAtOpenStamp(atr: unknown): { atr_at_open?: number } {
  const v = positiveFinite(atr);
  return v === null ? {} : { atr_at_open: v };
}

/**
 * P4/P5: build the exit record from ONE getter result.
 *
 * @param lookup    `getLastContextAtr(symbol, assetClass)` — null when the MCE holds no context.
 * @param atrAtOpen the ATR recorded at open, if any (anything not a positive finite number → null).
 * @param nowMs     the exit instant.
 */
export function buildAtrAtExitRecord(
  lookup: { atr: number; asOf: number } | null,
  atrAtOpen: unknown,
  nowMs: number,
): AtrAtExitRecord {
  const open = positiveFinite(atrAtOpen);
  const atr = lookup ? positiveFinite(lookup.atr) : null;
  const asOf = lookup && Number.isFinite(lookup.asOf) ? lookup.asOf : null;
  if (atr === null || asOf === null) {
    return {
      atrAtExit: null,
      snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_no_context', atrAtExitAsOf: asOf, atrAtExitStaleValue: null },
    };
  }
  if (nowMs - asOf <= ATR_AT_EXIT_MAX_AGE_MS) {
    return {
      atrAtExit: atr,
      snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_context', atrAtExitAsOf: asOf, atrAtExitStaleValue: null },
    };
  }
  return {
    atrAtExit: null,
    snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_context_stale', atrAtExitAsOf: asOf, atrAtExitStaleValue: atr },
  };
}
