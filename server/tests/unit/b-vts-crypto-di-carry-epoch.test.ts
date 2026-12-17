import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const migrations = join(process.cwd(), 'drizzle/migrations');
const forwardName = '2026-12-14-b-vts-crypto-di-carry-epoch.sql';
const rollbackName = '2026-12-14-b-vts-crypto-di-carry-epoch-rollback.sql';
const forward = readFileSync(join(migrations, forwardName), 'utf8');
const rollback = readFileSync(join(migrations, rollbackName), 'utf8');
const manifest = readFileSync(join(migrations, 'MANIFEST.txt'), 'utf8').split(/\r?\n/);

describe('row 99a — crypto VTS epoch migration', () => {
  it.each([forward, rollback])('bumps only the exact crypto VTS cell inside a transaction', sql => {
    expect(sql).toMatch(/BEGIN;[\s\S]*COMMIT;/);
    expect(sql).toMatch(/UPDATE module_constants\s+SET value = to_jsonb\(value::text::numeric \+ 1\)[^\n]+\s+WHERE module_name = 'calibration_epoch' AND exchange = '\*' AND strategy = '\*' AND regime = '\*'\s+AND asset_class = 'crypto_spot' AND constant_name = 'vts'/);
    expect(sql).toContain('IF updated_rows <> 1 OR updated_epoch IS DISTINCT FROM live_epoch + 1 THEN');
  });

  it('requires both epoch 8 controls and records a class-local 8 to 9 boundary', () => {
    expect(forward).toContain("IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN");
    expect(forward).toContain('IF live_epoch IS DISTINCT FROM 8 OR ledger_epoch IS DISTINCT FROM 8 THEN');
    expect(forward).toContain("('vts', 'crypto_spot', 8, 9, NULL, 'bump', 'class-local'");
    expect(forward).toContain("NULLIF(current_setting('dawntrader.deploy_sha', true), '')");
    expect(forward).toContain("CASE WHEN build_sha IS NULL THEN 'runner-unstamped' ELSE 'runner' END");
  });

  it('records an operator-run 9 to 10 boundary only when the forward boundary owns epoch 9', () => {
    expect(rollback).toContain('IF live_epoch IS DISTINCT FROM 9 OR latest.to_epoch IS DISTINCT FROM 9');
    expect(rollback).toContain(`latest.migration_file IS DISTINCT FROM '${forwardName}'`);
    expect(rollback).toContain("('vts', 'crypto_spot', 9, 10, NULL, 'bump', latest.kd207_verdict");
    expect(rollback).toContain("NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run'");
    expect(rollback).toContain(`DELETE FROM _migrations WHERE name = '${forwardName}';`);
  });

  it('registers the forward migration once after the ledger migrations', () => {
    expect(manifest.filter(name => name === forwardName)).toHaveLength(1);
    expect(manifest).not.toContain(rollbackName);
    const index = manifest.indexOf(forwardName);
    for (const earlier of [
      '2026-12-07-b-epoch-parity-fence-a.sql',
      '2026-12-13-b-epoch-ledger-basis-check.sql',
      '2026-12-14-b-outcome-corpus-capture-ledger.sql',
    ]) {
      expect(manifest).toContain(earlier);
      expect(manifest.indexOf(earlier)).toBeLessThan(index);
    }
  });
});
