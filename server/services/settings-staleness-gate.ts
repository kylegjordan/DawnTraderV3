/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-1 (#1260, objective 1) — NO NEW POSITION ON SETTINGS OLDER THAN THE CEILING.
 *
 * The opening path reads its settings from the in-memory module-constants cache. The background refresher re-reads
 * that cache every 60 s; when a re-read fails the cache keeps serving the last good values and their refresh time
 * stops moving. Before this gate, an open could go through on settings hours old without anything saying so.
 *
 * Now: before a promotion pass claims a signal, and again at the open itself, the oldest cached settings module's age
 * (`getOldestSettingsAgeMs`) is compared with `active_execution.settings_max_age_ms` (seeded 360 000 ms = the TEC's
 * 5-minute refresh plus 1 minute of grace). Older ⇒ the open is refused with `SETTINGS_STALE`, which the RTB queue
 * treats as engine-wide (RESTORE_GLOBAL: the signal is handed back, not charged).
 *
 * The ceiling row has NO code default (CLAUDE.md rule 15): a missing or non-numeric row refuses the open too.
 *
 * ⚠️ WORDING (Langston Step-2 condition C3): this gate is keyed on settings AGE, so it cannot tell a database outage
 * from a stalled refresher of our own. Every message it produces says "settings older than the ceiling" and never
 * asserts that the database is down.
 *
 * Position MANAGEMENT (exits) is NOT gated here — a held position keeps being watched. Only new opens are refused.
 */
import { getCachedNumberRequired, getOldestSettingsAgeMs, GLOBAL_KEY } from './module-constants-service.js';

export const SETTINGS_MAX_AGE_MODULE = 'active_execution';
export const SETTINGS_MAX_AGE_CONSTANT = 'settings_max_age_ms';

/**
 * PURE. The refusal text for one reading, or `null` when the settings are fresh enough to open on.
 * `ageMs` null = nothing is cached yet; `maxAgeMs` null = the ceiling could not be read (`ceilingError` says why).
 */
export function settingsStaleRefusal(ageMs: number | null, maxAgeMs: number | null, ceilingError?: string): string | null {
  if (maxAgeMs === null || !Number.isFinite(maxAgeMs) || maxAgeMs <= 0) {
    return `no new position opened: the settings-age ceiling ${SETTINGS_MAX_AGE_MODULE}.${SETTINGS_MAX_AGE_CONSTANT} could not be read`
      + `${ceilingError ? ` (${ceilingError})` : maxAgeMs !== null ? ` (value ${String(maxAgeMs)} is not a positive number)` : ''}`
      + ' — with no ceiling there is no way to tell whether the settings are current, so the open is refused';
  }
  if (ageMs === null) {
    return 'no new position opened: no settings are cached yet, so their age is unknown';
  }
  if (ageMs > maxAgeMs) {
    return `no new position opened: settings older than the ceiling — the oldest cached settings were last refreshed `
      + `${Math.round(ageMs / 1000)} s ago, ceiling ${Math.round(maxAgeMs / 1000)} s (the refresher has not succeeded since)`;
  }
  return null;
}

/** Read the ceiling and the age now; return the refusal text, or `null` to let the open proceed. */
export function readSettingsStaleRefusal(now: number = Date.now()): string | null {
  let maxAgeMs: number | null = null;
  let ceilingError: string | undefined;
  try {
    // Literal module name on purpose: the prefetch sweep guard (b-price-side-8a-p4c-inc3-guard.test.ts) checks every
    // literal sync read against the boot prefetch list; 'active_execution' is on it. The PL-1 suite fails if this
    // literal and SETTINGS_MAX_AGE_MODULE ever diverge (it seeds the ceiling under the constant).
    maxAgeMs = getCachedNumberRequired('active_execution', SETTINGS_MAX_AGE_CONSTANT, GLOBAL_KEY);
  } catch (err) {
    ceilingError = err instanceof Error ? err.message : String(err);
  }
  return settingsStaleRefusal(getOldestSettingsAgeMs(now), maxAgeMs, ceilingError);
}

/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-1 fold (Langston Step-4 Gate A, SEND BACK): A LONG PROMOTION PAUSE PAGES.
 *
 * The engine's promotion loop returns BEFORE the RTB promotion pass while settings are older than the ceiling, so the
 * pass never runs and its RESTORE_GLOBAL streak alert (`PROMOTION_GLOBAL_ALERT_PASSES`) can never fire for this cause.
 * Before this fold a pause could therefore last indefinitely with one log line and no alert. Two feeders keep it
 * paused while the database is healthy, which is why it needs its own page: a per-module refresh wedged on its own,
 * and the ceiling row absent (code deployed before its migration, or the rollback run in the wrong order).
 *
 * The tracker raises ONE warning once the pause has held for `PROMOTION_PAUSE_ALERT_MS`, and resolves it on the first
 * tick back within the ceiling. The alert queue is a file (`system-alerts.ts`), so it works during a database outage.
 *
 * The hold is a fixed duration, NOT a multiple read from the ceiling: one feeder is the ceiling itself being
 * unreadable, and an alert that needs the ceiling to arm would stay silent in exactly that case. 15 min is 2.5× the
 * seeded 6-min ceiling, so a pause of one missed refresh never pages; settings are then at least 21 min old.
 *
 * The dedupe key is per mode, not per episode, so a row left open by a process that restarted mid-pause is resolved
 * by the next process: a new tracker starts believing a row may be open and clears it on its first in-ceiling tick.
 *
 * ⛔ DEFERRED CLEAR (Langston Step-4 Gate A r2, SEND BACK). `addAlert` writes a SCHEDULED row (`fired_at` null); only
 * the out-of-process dispatcher (a separate 15-min timer) promotes it and pushes it to a person. The row is visible at
 * once (the alerts tab and the per-turn check list a scheduled row whose `triggers_at` has passed — `listSurfaceable`
 * in `system-alerts.ts`); it is the PUSH that waits for promotion. A resolve before then would close a row whose push
 * never went out, so a pause just past the hold that cleared on the next tick would page no one. `fired_at` is
 * PROMOTION, not delivery (same wording as `db-pool-alerts.ts`). The clear therefore waits until the open row carries `fired_at`: until then it is retried on every
 * in-ceiling tick and logged once. Same rule as the reachability page's deferred clear (`db-pool-alerts.ts`, the
 * self-clearing keys). A DEFERRED clear is retried; a FAILED one (the read or the resolve throws) is logged and not
 * retried, leaving the row for a person under the queue's own re-surface.
 *
 * ⚠️ LIMITS, stated:
 *   (a) The tracker is fed only by the promotion loop, which runs only while the engine is running AND the TCL is
 *       active. A pause therefore does not accumulate across an engine stop, a restart or a TCL-inactive stretch, and a
 *       row an earlier process raised is not cleared until the TCL is active again in this one.
 *   (b) The held time is per process: a restart mid-pause starts the 15-min clock again, so a pause interrupted by
 *       restarts can run longer than the hold before it pages.
 *   (c) The alert body's reason is the one current at the tick that raised it — a snapshot, not kept up to date.
 */
export const PROMOTION_PAUSE_ALERT_MS = 15 * 60_000;
export const PROMOTION_PAUSE_ALERT_ACTOR = 'active-promotion-loop';
export const PROMOTION_PAUSE_ALERT_EVIDENCE = '#1260';

export function promotionPauseAlertKey(mode: string): string {
  return `promotion-paused-settings-stale:${mode}`;
}

export interface PromotionPauseAlertDeps {
  raise(opts: { mode: string; key: string; sinceIso: string; heldMs: number; reason: string }): Promise<void>;
  resolve(key: string): Promise<void>;
  /** The open (non-resolved) row for `key`, or null. Its `fired_at` says whether a person has been told yet. */
  openRow(key: string): Promise<{ fired_at: string | null } | null>;
  now(): number;
  log(message: string): void;
}

export class PromotionPauseAlertTracker {
  private pausedSinceMs: number | null = null;
  private raised = false;
  // true at construction: a row an earlier process raised is cleared on this process's first in-ceiling tick.
  private rowMayBeOpen = true;
  // the in-flight raise, so a resolve on the very next tick waits for the row to exist rather than racing it
  private pendingRaise: Promise<void> = Promise.resolve();
  // a clear attempt is in flight; ticks during it do not start a second one
  private clearing = false;
  // the "deferred until promoted" line is logged once per wait, not once per tick
  private deferLogged = false;

  constructor(private readonly mode: string, private readonly deps: PromotionPauseAlertDeps) {}

  /** One loop tick paused on stale settings. Returns true on the tick the pause began (for the caller's one log line). */
  onStale(reason: string): boolean {
    const now = this.deps.now();
    const began = this.pausedSinceMs === null;
    if (began) this.pausedSinceMs = now;
    const heldMs = now - (this.pausedSinceMs as number);
    if (!this.raised && heldMs >= PROMOTION_PAUSE_ALERT_MS) {
      this.raised = true;
      this.rowMayBeOpen = true;
      this.deferLogged = false;
      const key = promotionPauseAlertKey(this.mode);
      const sinceIso = new Date(this.pausedSinceMs as number).toISOString();
      this.pendingRaise = this.deps.raise({ mode: this.mode, key, sinceIso, heldMs, reason }).catch((err) => {
        this.deps.log(`[B-DB-UNREACHABLE-POSTURE][PROMOTION_PAUSE_ALERT:${this.mode}] alert raise failed (the pause and its log stand): ${err instanceof Error ? err.message : String(err)}`);
      });
    }
    return began;
  }

  /** One loop tick within the ceiling. Returns true on the tick the pause ended (for the caller's one log line). */
  onFresh(): boolean {
    const ended = this.pausedSinceMs !== null;
    this.pausedSinceMs = null;
    this.raised = false;
    if (this.rowMayBeOpen && !this.clearing) void this.tryClear();
    return ended;
  }

  /** Resolve the open row once the dispatcher has promoted it (its push went out); defer (and retry next tick) while it is still scheduled. */
  private async tryClear(): Promise<void> {
    this.clearing = true;
    const tag = `[B-DB-UNREACHABLE-POSTURE][PROMOTION_PAUSE_ALERT:${this.mode}]`;
    const key = promotionPauseAlertKey(this.mode);
    try {
      await this.pendingRaise;
      // a new pause raised while this attempt was waiting owns the row now
      if (this.raised) return;
      const row = await this.deps.openRow(key);
      if (row !== null && !row.fired_at) {
        if (!this.deferLogged) {
          this.deferLogged = true;
          this.deps.log(`${tag} settings are back within the ceiling; the alert's resolve is deferred until the dispatcher promotes the row (retried every tick)`);
        }
        return; // rowMayBeOpen stays true: the next in-ceiling tick retries
      }
      this.rowMayBeOpen = false;
      this.deferLogged = false;
      if (row !== null) await this.deps.resolve(key);
    } catch (err) {
      this.rowMayBeOpen = false;
      this.deferLogged = false;
      this.deps.log(`${tag} alert resolve failed (the row stays open for a person; not retried): ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.clearing = false;
    }
  }
}
