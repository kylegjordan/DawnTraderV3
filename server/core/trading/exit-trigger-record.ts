/**
 * B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) P1/P2 — THE EXIT-DECISION RECORD THE OPEN TRADES SCREEN READS.
 *
 * The paper exit check decides on a transactable price (`exit-trigger.ts`: crypto the bid; xStock the bid when the
 * book guard and `spread_blown` are on, else the labelled mark). The Open Trades screen showed the live midpoint, so
 * a position could read safely above its stop while the exit check, on the bid, was at or through it. This module
 * holds what the engine records per position per cycle — the price it decided on, or the reason it decided nothing —
 * and the rule for when such a record is stale. Pure: no I/O, no clock reads (the caller passes `nowMs`).
 *
 * One record per position per cycle, written by the per-position `finally` in `checkOpenPositions` (pre-audit §4,
 * mechanism (a)). The `finally` composes it from two per-tick notes:
 *   - a SKIP note — the tick decided nothing (a price skip, a cold-mark wait, a hollow book, a pending entry, a held
 *     outage hit, a throw). Written by `_recordPriceSkip` and by the sites that do not call it.
 *   - a DECISION note — `selectExitTrigger`'s output, written beside it in `checkExitConditions`.
 * Precedence (scope C-18): a skip note on the tick wins; a decision is recorded only when no skip was noted. A tick
 * with neither is `no_record_this_tick` — a fence failure, logged loudly by the engine, never silent.
 */

/** Which clock stamped `observedAtMs`: the venue's own observation time, or our receipt of the frame. */
export type ObservationClock = 'venue' | 'receipt';

/** When a candidate trigger price was observed. `clock` is null where the source does not state which clock it is. */
export interface ExitObservation {
  atMs: number;
  clock: ObservationClock | null;
}

/** The decision note, written beside `selectExitTrigger`. `price === null` ⇒ no decision this tick. */
export interface ExitDecisionNote {
  price: number | null;
  basis: 'bid' | 'mark' | 'none';
  /** `selectExitTrigger`'s reason: 'ok', the off-reason that left an xStock on the mark, or the bid's refusal. */
  reason: string;
  /** When the price was observed; null when the source states no time (the price is then not re-served, §18.0.2). */
  observedAtMs: number | null;
  clock: ObservationClock | null;
}

/** The skip note: the tick decided nothing, and why. */
export interface ExitSkipNote {
  reason: string;
  detail: string | null;
  /**
   * Case 5 only: an exit already decided and held for booking after a database outage. The row shows the decision
   * pending booking, not an absence.
   */
  heldPrice?: number | null;
}

export type ExitTriggerRecordKind = 'decided' | 'skipped' | 'held_for_booking' | 'pending_entry';

export interface ExitTriggerRecord {
  kind: ExitTriggerRecordKind;
  price: number | null;
  basis: 'bid' | 'mark' | 'none';
  reason: string;
  detail: string | null;
  observedAtMs: number | null;
  clock: ObservationClock | null;
  /** START stamp of the cycle that wrote this record (captured when that cycle began, never read live at write). */
  cycleStartMs: number;
}

/** The skip reasons that are not absences: the row has a state of its own (pre-audit F-5, scope cases 5 and 6). */
export const PENDING_ENTRY_REASON = 'pending_entry';
export const HELD_FOR_BOOKING_REASON = 'exit_held_for_booking';
/** A tick that reached the `finally` with no note at all — the fence asserts this never happens. */
export const NO_RECORD_REASON = 'no_record_this_tick';

/**
 * Compose the cycle's record from the tick's notes (C-18 precedence). `fenceMiss` is true only when neither note was
 * written — the caller logs it loudly.
 */
export function composeExitTriggerRecord(
  skip: ExitSkipNote | undefined,
  decision: ExitDecisionNote | undefined,
  cycleStartMs: number,
): { record: ExitTriggerRecord; fenceMiss: boolean } {
  if (skip) {
    if (skip.reason === PENDING_ENTRY_REASON) {
      return {
        record: { kind: 'pending_entry', price: null, basis: 'none', reason: skip.reason, detail: skip.detail, observedAtMs: null, clock: null, cycleStartMs },
        fenceMiss: false,
      };
    }
    if (skip.reason === HELD_FOR_BOOKING_REASON) {
      return {
        record: { kind: 'held_for_booking', price: skip.heldPrice ?? null, basis: 'none', reason: skip.reason, detail: skip.detail, observedAtMs: null, clock: null, cycleStartMs },
        fenceMiss: false,
      };
    }
    return {
      record: { kind: 'skipped', price: null, basis: 'none', reason: skip.reason, detail: skip.detail, observedAtMs: null, clock: null, cycleStartMs },
      fenceMiss: false,
    };
  }
  if (decision) {
    return {
      record: decision.price === null
        ? { kind: 'skipped', price: null, basis: decision.basis, reason: decision.reason, detail: null, observedAtMs: null, clock: null, cycleStartMs }
        : { kind: 'decided', price: decision.price, basis: decision.basis, reason: decision.reason, detail: null, observedAtMs: decision.observedAtMs, clock: decision.clock, cycleStartMs },
      fenceMiss: false,
    };
  }
  return {
    record: { kind: 'skipped', price: null, basis: 'none', reason: NO_RECORD_REASON, detail: null, observedAtMs: null, clock: null, cycleStartMs },
    fenceMiss: true,
  };
}

/** The engine's two cycle stamps (pre-audit F-10), plus whether it is running. */
export interface EngineCycleStamps {
  running: boolean;
  /** START stamp of the last cycle to reach its `finally`; null until one has since the process started. */
  lastFinishedCycleStartMs: number | null;
  /** Wall time of the last tick refused by the re-entrancy guard; null if none. */
  lastGuardRefusedAtMs: number | null;
}

export type StaleReason = 'engine_stopped' | 'no_cycle_since_restart' | 'older_than_last_cycle' | 'cycle_overran';

/**
 * Stale needs no time threshold (F-10): every listed position passes the `finally` once per cycle, so a record from
 * an older cycle means that cycle did not reach it. Stale when (iii) the engine is not running, (iv) no cycle has
 * reached its `finally` since the process started, (i) the record's cycle started before the last finished cycle
 * did, or (ii) a tick was refused by the guard after the record's cycle started (a cycle running past its next tick,
 * including one hung on an await, which (i) alone never flags). The age is reported in every case.
 */
export function exitTriggerRecordFreshness(
  record: ExitTriggerRecord,
  stamps: EngineCycleStamps,
  nowMs: number,
): { stale: boolean; staleReason: StaleReason | null; recordAgeMs: number; observationAgeMs: number | null } {
  const recordAgeMs = Math.max(0, nowMs - record.cycleStartMs);
  const observationAgeMs = record.observedAtMs === null ? null : Math.max(0, nowMs - record.observedAtMs);
  let staleReason: StaleReason | null = null;
  if (!stamps.running) staleReason = 'engine_stopped';
  else if (stamps.lastFinishedCycleStartMs === null) staleReason = 'no_cycle_since_restart';
  else if (record.cycleStartMs < stamps.lastFinishedCycleStartMs) staleReason = 'older_than_last_cycle';
  else if (stamps.lastGuardRefusedAtMs !== null && stamps.lastGuardRefusedAtMs > record.cycleStartMs) staleReason = 'cycle_overran';
  return { stale: staleReason !== null, staleReason, recordAgeMs, observationAgeMs };
}
