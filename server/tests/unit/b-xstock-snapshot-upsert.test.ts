import { describe, expect, it } from 'vitest';
import {
  buildCertifiedSnapshotUpsertSql,
  buildLegacySnapshotUpsertSql,
} from '../../services/xstock-snapshot-upsert.js';

// B-XSTOCK-BAR-AVAILABILITY Step 9 (#707): the statement shape. Behaviour against the snapshot revision-link guard
// is proven on real PostgreSQL in server/tests/integration/b-xstock-snapshot-upsert-collision-db.test.ts.

const T15 = 'xstock_spot_ohlc_15m_snapshot';
const T60 = 'xstock_spot_ohlc_60m_snapshot';

describe('B-XSTOCK-BAR-AVAILABILITY snapshot upsert builders', () => {
  it('refuses any table other than the two snapshot tables, and an empty VALUES list', () => {
    expect(() => buildLegacySnapshotUpsertSql('xstock_spot_ohlc_1m', "('A')", { writesSourceBarCount: false }))
      .toThrow(/unknown table/);
    expect(() => buildCertifiedSnapshotUpsertSql('paper_trades', "('A')")).toThrow(/unknown table/);
    expect(() => buildLegacySnapshotUpsertSql(T15, '  ', { writesSourceBarCount: true })).toThrow(/empty VALUES/);
    expect(() => buildCertifiedSnapshotUpsertSql(T60, '')).toThrow(/empty VALUES/);
  });

  it('the legacy statement never updates a certified row and never names a certificate column', () => {
    for (const table of [T15, T60]) {
      for (const writesSourceBarCount of [false, true]) {
        const text = buildLegacySnapshotUpsertSql(table, '($1)', { writesSourceBarCount });
        expect(text.startsWith(`INSERT INTO ${table} AS cur`)).toBe(true);
        expect(text.trimEnd().endsWith('WHERE cur.aggregate_revision_id IS NULL')).toBe(true);
        for (const column of [
          'aggregate_hash', 'source_revision_set_hash', 'source_max_visible_by', 'source_max_visible_seq',
          'read_observed_at', 'read_observed_seq', 'certificate_primary_identity',
          'availability_contract_version', 'eligibility_state',
        ]) {
          expect(text).not.toContain(column);
        }
      }
    }
  });

  it('only the prewarm form overwrites source_bar_count on conflict', () => {
    const live = buildLegacySnapshotUpsertSql(T15, '($1)', { writesSourceBarCount: false });
    const prewarm = buildLegacySnapshotUpsertSql(T15, '($1)', { writesSourceBarCount: true });
    expect(live).not.toContain('source_bar_count = EXCLUDED.source_bar_count');
    expect(prewarm).toContain('source_bar_count = EXCLUDED.source_bar_count');
    expect(live.replace(/\s+/g, ' ')).toContain(
      'volume = EXCLUDED.volume, captured_at = NOW() WHERE cur.aggregate_revision_id IS NULL',
    );
  });

  it('the certified statement keeps the original read observation only under the same revision', () => {
    const text = buildCertifiedSnapshotUpsertSql(T60, '($1)');
    expect(text.startsWith(`INSERT INTO ${T60} AS cur (`)).toBe(true);
    for (const column of ['read_observed_at', 'read_observed_seq', 'certificate_primary_identity']) {
      expect(text.replace(/\s+/g, ' ')).toContain(
        `${column} = CASE WHEN cur.aggregate_revision_id = EXCLUDED.aggregate_revision_id `
        + `THEN cur.${column} ELSE EXCLUDED.${column} END`,
      );
    }
    expect(text).not.toContain('WHERE cur.aggregate_revision_id IS NULL');
  });
});
