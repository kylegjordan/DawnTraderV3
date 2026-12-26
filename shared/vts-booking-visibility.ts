/**
 * `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130) P5-P6 — the payload shape both VTS filter-diagnostics endpoints emit and the
 * Filter Diagnostics panel reads. Types only: the builder and the reason membership rule live server-side
 * (`server/core/trading/vts-booking-refusal.ts`); labels travel in the payload because the panel cannot import server code.
 */

/** The window a lane's windowed counts cover: crypto's restart-durable rolling 24 h, or xStock's in-process lifetime. */
export type VtsBookingVisibilityWindow = 'rolling_24h' | 'since_process_start';

export interface BookingRefusalSummary {
  byReason: Record<string, number>;
  total: number;
  /** The lane's post-signal rejected count the refusals are a share of. */
  denominator: number;
}

export interface VtsBookingVisibility {
  bookingRefusals: {
    window: VtsBookingVisibilityWindow;
    labels: Record<string, string>;
    windowed: BookingRefusalSummary | null;
    lastCycle: BookingRefusalSummary | null;
  };
  twinOutcomes: {
    window: VtsBookingVisibilityWindow;
    labels: Record<string, string>;
    windowed: Record<string, number> | null;
    lastCycle: Record<string, number> | null;
  };
}
