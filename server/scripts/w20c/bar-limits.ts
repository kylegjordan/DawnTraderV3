/**
 * T-W20C-SCALAR-LEG (row 107) — the bar limits the replay's assembly and the extract's warm-up both use. One home, so the
 * extract can never read fewer prior bars than the replay asks for.
 */

/** The engine's bar cap and the pre-audit's bar floor (retired harness `MAX_BARS_15M`, `H:266`; pre-audit P8 funnel). */
export const MAX_BARS = 240;
export const MIN_BARS = 30;

/** The bucket width of the stored xStock bar snapshot (`xstock_spot_ohlc_15m_snapshot`). */
export const XSTOCK_BAR_INTERVAL_MS = 15 * 60_000;
