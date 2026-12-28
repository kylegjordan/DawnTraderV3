/**
 * B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) — the alerts the system_context row invariant raises.
 *
 * `system_context` holds exactly one row per trading mode (paper, live): the engine on/off flag, the per-class gate
 * (`active_asset_classes`) and the mode-change record live there, and every reader takes "the" row for a mode. The
 * kill-switch state does NOT live there — `setKillSwitchState` writes `guardrails_v2` (Langston Step-4 FINDING-1). The database enforces
 * the uniqueness (constraint `system_context_trading_mode_key`); the boot check in `server/startup/invariants.ts`
 * verifies it; `trading-state-sync.initialize` re-checks presence. These helpers are the one home for the three
 * alert keys so the boot check and `initialize` dedupe against each other instead of minting two rows for one fault.
 *
 * All three go to the file-based alert queue (no database needed — the database is the thing being checked).
 * Raising never throws: a failed raise is logged, and the caller's own decision (refuse or continue) stands.
 */

export type SystemContextMode = 'paper' | 'live';

/** Duplicate rows for a mode: a split-brain (a reader picks one arbitrarily). Boot refuses. */
export const SYSTEM_CONTEXT_DUPLICATE_ROWS_KEY = 'system-context-duplicate-rows';
/** No unique key on trading_mode: the guarantee is gone and `ON CONFLICT (trading_mode)` would error. Boot refuses.
 *  A separate key and title from duplicates (Langston Step-2 C-2) so triage reads the right fault. */
export const SYSTEM_CONTEXT_MODE_KEY_ABSENT_KEY = 'system-context-mode-key-absent';
/** A mode's row is missing: that mode's engine-flag writes (start, stop, and the kill-switch trip's engine-off step) now
 *  throw. Alert, never refuse boot. */
export const systemContextRowMissingKey = (mode: SystemContextMode): string => `system-context-row-missing:${mode}`;

async function raise(dedupeKey: string, title: string, body: string, metadata: Record<string, unknown>): Promise<void> {
  try {
    const { addAlert } = await import('./system-alerts.js');
    await addAlert({ triggers_at: new Date(), category: 'breakage', severity: 'critical', title, body, metadata, dedupe_key: dedupeKey });
  } catch (err) {
    console.error(`[B-SYSTEM-CONTEXT-ROW-INVARIANT] could not raise alert ${dedupeKey}:`, err);
  }
}

export function raiseSystemContextDuplicateRowsAlert(counts: Record<string, number>, source: string): Promise<void> {
  const list = Object.entries(counts).map(([m, n]) => `${m}=${n}`).join(', ');
  return raise(
    SYSTEM_CONTEXT_DUPLICATE_ROWS_KEY,
    'More than one engine on/off record for a trading mode — the app refused to start',
    `system_context has more than one row for a mode (${list}). Every reader takes "the" row for its mode, so with two rows ` +
      'each reader can see a different engine flag or per-class gate. The app refuses to start rather than guess which row is ' +
      'authoritative. A human must decide which row to keep, remove the other, then restart and resolve this alert.',
    { counts, source },
  );
}

export function raiseSystemContextModeKeyAbsentAlert(source: string): Promise<void> {
  return raise(
    SYSTEM_CONTEXT_MODE_KEY_ABSENT_KEY,
    'Engine on/off records have no one-per-mode rule in the database — the app refused to start',
    'system_context has no unique key on trading_mode (expected constraint system_context_trading_mode_key, added by ' +
      'migration 2026-12-26-b-system-context-row-invariant.sql). Without it a second row for a mode can be inserted at any ' +
      'time, and the mode-change and emergency-stop write (ON CONFLICT (trading_mode)) fails. The app refuses to start. ' +
      'Re-apply the migration (or, if it was rolled back on purpose, deploy the code from before this batch first), then restart and resolve.',
    { source },
  );
}

export function raiseSystemContextRowMissingAlert(mode: SystemContextMode, source: string): Promise<void> {
  return raise(
    systemContextRowMissingKey(mode),
    `Engine on/off record for ${mode} mode is missing`,
    `system_context has no row for ${mode} mode. ${mode === 'paper' ? 'Paper' : 'Live'}-mode trading stays refused (no row means ` +
      'no engine flag), and every write of that mode\'s engine on/off flag — engine start, engine stop, and the engine-off step ' +
      'of a kill-switch trip — now fails loudly instead of being lost (the kill-switch state itself is stored elsewhere and is ' +
      'unaffected). ' +
      'The app keeps running for everything else. Nothing re-creates the row automatically: find why it is gone, restore it ' +
      `(engine off), then resolve this alert. Raised by: ${source}.`,
    { mode, source },
  );
}

/** A mode's row was missing and `upsertSystemContext` (mode change / emergency stop) inserted it fresh. With the unique
 *  key in place a row can only go missing by a manual delete, so a silent re-creation would be the invariant breaking
 *  unseen (Langston Step-2 C-4). */
export const systemContextRowReinsertedKey = (mode: SystemContextMode): string => `system-context-row-reinserted:${mode}`;

export function raiseSystemContextRowReinsertedAlert(mode: SystemContextMode, writtenFields: string[]): Promise<void> {
  return raise(
    systemContextRowReinsertedKey(mode),
    `Engine on/off record for ${mode} mode was missing and has been re-created`,
    `The system_context row for ${mode} mode did not exist when a mode change or emergency stop wrote it, so it was inserted ` +
      `fresh: every column other than the ones it wrote (${writtenFields.join(', ')}) took its default. With the unique key in place a row ` +
      'can only go missing by a manual delete. Check the re-created row now: its per-class gate (active_asset_classes) comes ' +
      'back EMPTY, which means every asset class is OFF for this mode even if its engine flag reads on. Set the per-class ' +
      'gate and the engine flag to what they should be, find who removed the row, then resolve.',
    { mode, writtenFields },
  );
}
