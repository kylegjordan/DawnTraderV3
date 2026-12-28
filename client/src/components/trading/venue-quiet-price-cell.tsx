/**
 * P19-B8.9 (OBJ-5) — the venue-quiet Current-price treatment, in ONE portable place.
 *
 * PURELY PRESENTATIONAL: the server decides whether a price is venue-quiet and ships it
 * (Open Trades: `priceVenueQuiet`; Ready to Buy: `askDisplay.venueQuiet`). Since
 * B-DISPLAY-TRIGGER-PRICE (row 3c) both surfaces show the price the decision compared, and
 * quiet means one thing on both: the shown price's age is over VENUE_QUIET_MS. On Ready to Buy that age runs from
 * the venue's own stamp only where the source carried one, otherwise from when DawnTrader received the quote, and the
 * caller passes `ageClock` so the hover says which (Langston row-3c Step-4 r2 item 3). This
 * component only RENDERS that state; it never re-decides quiet client-side (Langston
 * Step-4 item 2 — one notion of quiet, no per-surface drift).
 *
 * When quiet, it shows the last known value muted with an explicit "venue quiet" badge —
 * never a bare number impersonating a live mark, never a third-party number (the fetchers
 * are retired in the same batch).
 *
 * Standalone by design: NEW Claude's B8.7 Step-9 shared-table rewire imports this and
 * carries the behavior over (carry obligation on channel record, 2026-07-17), so the
 * treatment survives the deletion of the old per-tab markup as an import move.
 */
import { cn } from "@/lib/utils";

export function VenueQuietPrice({
  price,
  ageMs,
  decimals = 6,
  className,
  testId,
  ageClock,
}: {
  price: number | null | undefined;
  ageMs?: number | null;
  decimals?: number;
  className?: string;
  testId?: string;
  /** The clock `ageMs` is on, when the caller knows it (Ready to Buy). Absent ⇒ the hover is unchanged. */
  ageClock?: 'venue' | 'receipt' | null;
}) {
  const ageSec = ageMs != null ? Math.round(ageMs / 1000) : null;
  return (
    <div
      className={cn("font-mono text-sm font-medium text-amber-600 dark:text-amber-500", className)}
      title={ageClock === 'venue' || ageClock === 'receipt'
        ? `Venue quiet — no fresh price. Showing the last stored value${ageSec != null ? `, ${ageSec}s old` : ''}, aged ${ageClock === 'venue' ? "from the venue's own timestamp on the quote" : 'from when DawnTrader received the quote'}.`
        : `Venue quiet — no fresh Kraken price. Showing last known value${ageSec != null ? ` from ${ageSec}s ago` : ''}.`}
      data-testid={testId ?? "cell-current-venue-quiet"}
    >
      {price != null && !isNaN(price) ? `$${price.toFixed(decimals)}` : '—'}
      <div className="text-[10px] font-sans text-muted-foreground leading-tight">venue quiet</div>
    </div>
  );
}
