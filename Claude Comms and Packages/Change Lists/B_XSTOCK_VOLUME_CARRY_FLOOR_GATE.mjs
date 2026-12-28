// B-XSTOCK-VOLUME-CARRY (row 19a) — the D1 floor gate for the P1 readout, offline.
// Pre-audit amendments A4 (D1), A4.1, A4.2 (gate = last_updated) and A4.3 (earliest open = closed_trades.opened_at).
//
// WHAT IT DECIDES: whether a P1 cohort may be graded against ONE floor value — the paper
// guardrails row's `low_price_min_position_notional` — or whether the floor is UNKNOWN for the
// cohort. It takes the output of the held dt-sql statements and nothing else; it makes no call.
//
// THE GATE (A4.2/A4.3): admit only when the paper row's `guardrails_v2.last_updated` is EARLIER
// than `min(closed_trades.opened_at)` over the cohort. Both stamps are the application's own
// `new Date()` (`ST:1051`/`:1063`/`:1115`; `AEE:8707`), so there is no clock skew to allow for.
// ⛔ `active_open_positions.opened_at` is database-clock (`.defaultNow()`, `shared/schema.ts:2150`)
// and is INADMISSIBLE here — `earliestOpenedAtSource` must say `closed_trades.opened_at`.
// The audit chain is a DIAGNOSTIC (which field moved, to what), never the gate.
//
// Run: node "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_FLOOR_GATE.mjs"
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

/** Integer units at the column's reported scale; null when it does not parse. */
function atScale(value, scale) {
  const n = Number(value);
  if (value === null || value === undefined || value === '' || !Number.isFinite(n)) return null;
  return Math.round(n * 10 ** scale);
}

/**
 * @param {object} r
 * @param {number} r.dtSqlExit            exit code of the one dt-sql call; anything but 0 ⇒ UNKNOWN, no second call
 * @param {object|null} r.row             the paper guardrails row: { lowPriceMinPositionNotional: string, lastUpdated: string|null }
 * @param {number|null} r.numericScale    information_schema.columns.numeric_scale for the floor column
 * @param {string|null} r.earliestOpenedAt  min(closed_trades.opened_at) over the cohort members that joined, ISO
 * @param {number} r.unresolvedJoins      cohort members (from OPEN_POSITION_OK receipts) with no resolvable
 *                                         closed_trades.opened_at; any > 0 ⇒ UNKNOWN, because a min over the
 *                                         members that joined can be later than the cohort's true earliest open
 *                                         and would false-admit (Langston 1586490271426945117)
 * @param {string} r.earliestOpenedAtSource must be 'closed_trades.opened_at'
 * @param {{timestamp: string, newValue: string|null}[]} r.auditRows  floor audit rows since boot − 5 min, oldest first
 */
export function decideFloorCohort(r) {
  const diagnostic = {};
  if (r.dtSqlExit !== 0) return { gate: 'UNKNOWN', floor: null, reason: `dt_sql_exit_${r.dtSqlExit}`, diagnostic };
  if (r.earliestOpenedAtSource !== 'closed_trades.opened_at') {
    return { gate: 'UNKNOWN', floor: null, reason: 'inadmissible_open_column', diagnostic };
  }
  if (!Number.isInteger(r.unresolvedJoins) || r.unresolvedJoins < 0) {
    return { gate: 'UNKNOWN', floor: null, reason: 'join_count_unknown', diagnostic };
  }
  if (r.unresolvedJoins > 0) return { gate: 'UNKNOWN', floor: null, reason: 'cohort_join_unresolved', diagnostic };
  if (!r.row) return { gate: 'UNKNOWN', floor: null, reason: 'floor_row_absent', diagnostic };

  // Diagnostic: does the newest audited floor agree with the row, compared as numbers at the column's scale?
  const scale = Number.isInteger(r.numericScale) ? r.numericScale : null;
  const rows = r.auditRows ?? [];
  if (scale === null) diagnostic.chain = 'scale_unknown';
  else if (rows.length === 0) diagnostic.chain = 'no_audit_rows';
  else {
    const audited = atScale(rows[rows.length - 1].newValue, scale);
    const current = atScale(r.row.lowPriceMinPositionNotional, scale);
    diagnostic.chain = audited === null ? 'unparseable_audit_value' : audited === current ? 'consistent' : 'mismatch';
  }

  if (r.row.lastUpdated === null || r.row.lastUpdated === undefined) {
    return { gate: 'UNKNOWN', floor: null, reason: 'last_updated_null', diagnostic };
  }
  if (!r.earliestOpenedAt) return { gate: 'UNKNOWN', floor: null, reason: 'no_cohort_open', diagnostic };
  const updatedMs = Date.parse(r.row.lastUpdated);
  const openMs = Date.parse(r.earliestOpenedAt);
  if (!Number.isFinite(updatedMs) || !Number.isFinite(openMs)) {
    return { gate: 'UNKNOWN', floor: null, reason: 'unparseable_timestamp', diagnostic };
  }
  if (!(updatedMs < openMs)) {
    // The row was written inside the window. Say whether an audit row covers it. No audit row is NOT proof of
    // an unaudited write: a row CREATED through the audited wrapper writes zero audit rows (guardrail-audit.ts:32,
    // oldRow null returns []; insert branch ST:1061-1066). The gate is UNKNOWN either way (Langston 1586498017970880673).
    diagnostic.change = rows.some((a) => Date.parse(a.timestamp) >= openMs) ? 'audited_change' : 'no_audit_row_in_window';
    return { gate: 'UNKNOWN', floor: null, reason: 'floor_row_written_in_window', diagnostic };
  }

  const floor = Number(r.row.lowPriceMinPositionNotional);
  if (!(floor > 0)) {
    // The evaluator evaluates no split on a non-positive floor (it now flags `floor_nonpositive`).
    return { gate: 'ADMIT_NO_SPLIT', floor: null, reason: 'floor_nonpositive', diagnostic };
  }
  return { gate: 'ADMIT', floor, reason: 'row_unchanged_since_before_cohort', diagnostic };
}

function selfTest() {
  const base = {
    dtSqlExit: 0,
    row: { lowPriceMinPositionNotional: '25.00', lastUpdated: '2026-12-20T10:00:00.000Z' },
    numericScale: 2,
    earliestOpenedAt: '2026-12-27T09:05:00.000Z',
    earliestOpenedAtSource: 'closed_trades.opened_at',
    unresolvedJoins: 0,
    auditRows: [{ timestamp: '2026-12-20T10:00:00.000Z', newValue: '25' }],
  };
  const cases = [
    ['1 constant floor is admitted, chain compared as numbers', base,
      { gate: 'ADMIT', floor: 25, reason: 'row_unchanged_since_before_cohort', diagnostic: { chain: 'consistent' } }],
    ['2 row written inside the window, audited', { ...base,
      row: { ...base.row, lastUpdated: '2026-12-27T09:30:00.000Z' },
      auditRows: [...base.auditRows, { timestamp: '2026-12-27T09:30:00.000Z', newValue: '30.00' }] },
      { gate: 'UNKNOWN', floor: null, reason: 'floor_row_written_in_window', diagnostic: { chain: 'mismatch', change: 'audited_change' } }],
    ['3 current value disagrees with the chain: diagnostic only, the gate still admits', { ...base,
      auditRows: [{ timestamp: '2026-12-20T10:00:00.000Z', newValue: '20.00' }] },
      { gate: 'ADMIT', floor: 25, reason: 'row_unchanged_since_before_cohort', diagnostic: { chain: 'mismatch' } }],
    ['4 missing row', { ...base, row: null },
      { gate: 'UNKNOWN', floor: null, reason: 'floor_row_absent', diagnostic: {} }],
    ['5 non-zero dt-sql exit, no second call', { ...base, dtSqlExit: 4 },
      { gate: 'UNKNOWN', floor: null, reason: 'dt_sql_exit_4', diagnostic: {} }],
    ['6 written with no audit row in the window (an unaudited write)', { ...base,
      row: { ...base.row, lastUpdated: '2026-12-27T09:30:00.000Z' } },
      { gate: 'UNKNOWN', floor: null, reason: 'floor_row_written_in_window', diagnostic: { chain: 'consistent', change: 'no_audit_row_in_window' } }],
    ['7 NULL last_updated is UNKNOWN, never unchanged', { ...base, row: { ...base.row, lastUpdated: null } },
      { gate: 'UNKNOWN', floor: null, reason: 'last_updated_null', diagnostic: { chain: 'consistent' } }],
    ['8 the database-clock open column is refused', { ...base, earliestOpenedAtSource: 'active_open_positions.opened_at' },
      { gate: 'UNKNOWN', floor: null, reason: 'inadmissible_open_column', diagnostic: {} }],
    ['9 equal stamps are not "earlier" (strict)', { ...base, row: { ...base.row, lastUpdated: base.earliestOpenedAt } },
      { gate: 'UNKNOWN', floor: null, reason: 'floor_row_written_in_window', diagnostic: { chain: 'consistent', change: 'no_audit_row_in_window' } }],
    ['10 a non-positive floor admits with no split evaluated', { ...base,
      row: { ...base.row, lowPriceMinPositionNotional: '0.00' }, auditRows: [] },
      { gate: 'ADMIT_NO_SPLIT', floor: null, reason: 'floor_nonpositive', diagnostic: { chain: 'no_audit_rows' } }],
    ['13 the row CREATED inside the window through the audited wrapper (zero audit rows) is UNKNOWN, never unchanged', { ...base,
      row: { ...base.row, lastUpdated: '2026-12-27T09:10:00.000Z' }, auditRows: [] },
      { gate: 'UNKNOWN', floor: null, reason: 'floor_row_written_in_window', diagnostic: { chain: 'no_audit_rows', change: 'no_audit_row_in_window' } }],
    ['11 one cohort member with no resolvable open time makes the whole cohort UNKNOWN', { ...base, unresolvedJoins: 1 },
      { gate: 'UNKNOWN', floor: null, reason: 'cohort_join_unresolved', diagnostic: {} }],
    ['12 a missing join count is UNKNOWN, never read as zero', { ...base, unresolvedJoins: undefined },
      { gate: 'UNKNOWN', floor: null, reason: 'join_count_unknown', diagnostic: {} }],
  ];
  for (const [name, input, expected] of cases) {
    assert.deepEqual(decideFloorCohort(input), expected, name);
    console.log(`PASS ${name}`);
  }
  console.log(`FLOOR GATE SELF-TEST ${cases.length}/${cases.length} PASS`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) selfTest();
