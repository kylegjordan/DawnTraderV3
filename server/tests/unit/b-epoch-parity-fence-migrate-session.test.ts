/**
 * B-EPOCH-PARITY-FENCE (row 99) P6.2 condition 4 + P7.2 — the migration
 * runner's two session settings. Pure-function tests of the plan; the runner
 * (scripts/db-migrate.ts) turns each entry into one set_config call.
 */
import { describe, it, expect } from 'vitest';
import {
  planMigrateSession,
  DEPLOY_SHA_SETTING,
  MIGRATE_RUN_STARTED_SETTING,
} from '../../../scripts/db-migrate-session';

const SHA = 'f0f6aaf3b1234567890abcdef1234567890abcd0'.slice(0, 40);
const AT = '2026-12-07T10:00:00.000000Z';

describe('planMigrateSession', () => {
  it('sets both settings on a database with history and a valid build sha', () => {
    const p = planMigrateSession({ appliedCount: 500, buildShaText: `${SHA}\n`, runStartedAtIso: AT });
    expect(p.settings).toEqual([
      [DEPLOY_SHA_SETTING, SHA],
      [MIGRATE_RUN_STARTED_SETTING, AT],
    ]);
  });

  it('leaves the deploy sha unset when dist/BUILD_SHA is absent', () => {
    const p = planMigrateSession({ appliedCount: 500, buildShaText: null, runStartedAtIso: AT });
    expect(p.settings.map(([n]) => n)).toEqual([MIGRATE_RUN_STARTED_SETTING]);
    expect(p.notes.join(' ')).toMatch(/runner-unstamped/);
  });

  it('refuses a malformed build sha rather than passing it through', () => {
    for (const bad of ['', 'abc', SHA.toUpperCase(), `${SHA}0`, 'Not Found', `${SHA.slice(0, 39)}g`]) {
      const p = planMigrateSession({ appliedCount: 1, buildShaText: bad, runStartedAtIso: AT });
      expect(p.settings.find(([n]) => n === DEPLOY_SHA_SETTING)).toBeUndefined();
    }
  });

  it('leaves the run-start marker unset on a bootstrap database (no applied history)', () => {
    const p = planMigrateSession({ appliedCount: 0, buildShaText: SHA, runStartedAtIso: AT });
    expect(p.settings).toEqual([[DEPLOY_SHA_SETTING, SHA]]);
  });
});
