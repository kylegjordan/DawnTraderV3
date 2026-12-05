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
