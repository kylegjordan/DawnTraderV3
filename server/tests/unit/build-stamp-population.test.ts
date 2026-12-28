/**
 * B-MEASUREMENT-BUILD-STAMP P-12 (pre-audit §AUDIT AIDS blind-spot 1, "two value lists agreeing"): the migration and the
 * population constant are one list. Reads the migration as shipped; a table added to one and not the other fails here.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ADDED_TABLES, BOOT_RECORD_TABLES, BUILD_STAMP_MIGRATION, CARRIED_TABLES, STAMPED_TABLES,
} from '../../core/build-stamp-population';

const dir = 'drizzle/migrations/';
const fwd = readFileSync(dir + BUILD_STAMP_MIGRATION, 'utf8');
const rb = readFileSync(dir + BUILD_STAMP_MIGRATION.replace(/\.sql$/, '-rollback.sql'), 'utf8');
const code = (s: string) => s.replace(/--.*$/gm, '');
const arrayIn = (name: string) => [...(code(fwd).match(new RegExp(`${name} text\\[\\] := ARRAY\\[([\\s\\S]*?)\\];`))?.[1] ?? '')
  .matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]);

describe('build-stamp population: one list', () => {
  it('the migration adds the column to exactly ADDED_TABLES, in order', () => {
    const altered = [...code(fwd).matchAll(/ALTER TABLE (\w+) ADD COLUMN IF NOT EXISTS writer_boot_id uuid;/g)].map((m) => m[1]);
    expect(altered).toEqual([...ADDED_TABLES]);
  });
  it('the post-condition checks exactly ADDED_TABLES and CARRIED_TABLES', () => {
    expect(arrayIn('added_tables')).toEqual([...ADDED_TABLES]);
    expect(arrayIn('carried_tables')).toEqual([...CARRIED_TABLES]);
  });
  it('each added table is its own transaction with a lock timeout', () => {
    for (const t of ADDED_TABLES) {
      expect(code(fwd)).toMatch(new RegExp(`BEGIN;\\nSET LOCAL lock_timeout = '5s';\\nALTER TABLE ${t} ADD COLUMN`));
    }
  });
  it('the column has no default and is not NOT NULL in the forward file', () => {
    expect(code(fwd)).not.toMatch(/writer_boot_id uuid (NOT NULL|DEFAULT)/i);
  });
  it('the rollback drops exactly ADDED_TABLES, never a carried table, and clears its ledger row', () => {
    const dropped = [...code(rb).matchAll(/ALTER TABLE (\w+) DROP COLUMN IF EXISTS writer_boot_id;/g)].map((m) => m[1]);
    expect(dropped).toEqual([...ADDED_TABLES].reverse());
    for (const t of CARRIED_TABLES) expect(code(rb)).not.toMatch(new RegExp(`\\b${t}\\b`));
    expect(code(rb)).toContain(`DELETE FROM _migrations WHERE name = '${BUILD_STAMP_MIGRATION}'`);
  });
  it('the forward file is in the MANIFEST and the rollback is not', () => {
    const manifest = readFileSync(dir + 'MANIFEST.txt', 'utf8').split(/\r?\n/).map((l) => l.trim());
    expect(manifest).toContain(BUILD_STAMP_MIGRATION);
    expect(manifest.some((l) => l.includes('build-stamp-rollback'))).toBe(false);
  });
  it('the three roles do not overlap, and STAMPED_TABLES is added plus carried', () => {
    const all = [...ADDED_TABLES, ...CARRIED_TABLES, ...BOOT_RECORD_TABLES];
    expect(new Set(all).size).toBe(all.length);
    expect(STAMPED_TABLES).toEqual([...ADDED_TABLES, ...CARRIED_TABLES]);
  });
});
