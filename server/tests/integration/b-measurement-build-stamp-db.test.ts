import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { ADDED_TABLES, CARRIED_TABLES } from '../../core/build-stamp-population.js';

// B-MEASUREMENT-BUILD-STAMP P-5 / P-12, on real PostgreSQL against the MIGRATED schema (CI runs db:migrate first).
//   (1) every added table has writer_boot_id uuid, nullable, no default, and so does every child partition;
//   (2) every carried table has writer_boot_id uuid;
//   (3) process_boots accepts the rows the identity modules produce and refuses the shapes they never produce.
// Writes run inside a transaction that is rolled back. Without a database this suite skips locally; an unreachable CI
// database fails.

const url = process.env.DATABASE_URL ?? '';
async function reachable(): Promise<boolean> {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await client.connect(); await client.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-MEASUREMENT-BUILD-STAMP integration: the CI database at DATABASE_URL is unreachable');
}

const SHA = 'a'.repeat(40);
const COLUMN_SQL = `
  SELECT c.relname, a.atttypid::regtype::text AS typ, a.attnotnull, a.atthasdef
    FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND a.attname = 'writer_boot_id' AND NOT a.attisdropped AND c.relname = ANY($1)`;

describe.skipIf(!DB)('B-MEASUREMENT-BUILD-STAMP on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });
  beforeAll(async () => { await client.connect(); });
  afterAll(async () => { await client.end(); });

  it('every added table has writer_boot_id uuid, nullable, no default', async () => {
    const { rows } = await client.query(COLUMN_SQL, [[...ADDED_TABLES]]);
    const byName = new Map(rows.map((r) => [r.relname, r]));
    for (const t of ADDED_TABLES) {
      expect(byName.get(t), t).toMatchObject({ typ: 'uuid', attnotnull: false, atthasdef: false });
    }
  });

  it('every child partition of an added table carries the column (positive control: at least one child exists)', async () => {
    const { rows } = await client.query(`
      SELECT p.relname AS parent, c.relname AS child,
             EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'writer_boot_id' AND NOT a.attisdropped) AS has
        FROM pg_inherits i JOIN pg_class c ON c.oid = i.inhrelid JOIN pg_class p ON p.oid = i.inhparent
       WHERE p.relname = ANY($1)`, [[...ADDED_TABLES]]);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((r) => !r.has)).toEqual([]);
  });

  it('every carried table already has writer_boot_id uuid', async () => {
    const { rows } = await client.query(COLUMN_SQL, [[...CARRIED_TABLES]]);
    expect(rows.map((r) => r.relname).sort()).toEqual([...CARRIED_TABLES].sort());
    for (const r of rows) expect(r.typ).toBe('uuid');
  });

  describe('process_boots checks', () => {
    beforeAll(async () => { await client.query('BEGIN'); });
    afterAll(async () => { await client.query('ROLLBACK'); });
    const insert = (o: Record<string, unknown>) => client.query(
      `SAVEPOINT s; INSERT INTO process_boots (boot_id, build_sha, pid, process_started_at, kind, dirty)
       VALUES ('${o.boot_id ?? randomUUID()}', ${o.build_sha === null ? 'NULL' : `'${o.build_sha ?? SHA}'`}, ${o.pid ?? 42},
               now(), '${o.kind ?? 'server'}', ${o.dirty === undefined ? 'NULL' : String(o.dirty)})`,
    ).then(() => client.query('RELEASE SAVEPOINT s').then(() => 'ok'), async (e) => { await client.query('ROLLBACK TO SAVEPOINT s'); return String(e.message); });

    it('accepts a server boot, a server boot with no build, and clean and dirty script runs', async () => {
      expect(await insert({})).toBe('ok');
      expect(await insert({ build_sha: null })).toBe('ok');
      expect(await insert({ kind: 'script:b75-retention-sweep', dirty: false })).toBe('ok');
      expect(await insert({ kind: 'script:exact-archive-evidence', dirty: true })).toBe('ok');
    });
    it.each([
      ['a short sha', { build_sha: 'abc123' }, 'process_boots_build_sha_shape'],
      ['an upper-case sha', { build_sha: 'A'.repeat(40) }, 'process_boots_build_sha_shape'],
      ['an unknown kind', { kind: 'worker', dirty: false }, 'process_boots_kind_shape'],
      ['a server row with dirty set', { dirty: false }, 'process_boots_dirty_for_scripts'],
      ['a script row without dirty', { kind: 'script:x' }, 'process_boots_dirty_for_scripts'],
      ['pid 0', { pid: 0 }, 'process_boots_pid_positive'],
    ])('refuses %s', async (_l, o, constraint) => {
      expect(await insert(o)).toContain(constraint);
    });
    it('refuses a second row for the same boot', async () => {
      const id = randomUUID();
      expect(await insert({ boot_id: id })).toBe('ok');
      expect(await insert({ boot_id: id })).toContain('process_boots_pkey');
    });

    // P-7: the reader's lookup keeps "no boot row" apart from "a boot with no build".
    it('writer_boot(uuid) returns the boot row, and tells a missing row from a boot with no build', async () => {
      const withBuild = randomUUID();
      const noBuild = randomUUID();
      expect(await insert({ boot_id: withBuild })).toBe('ok');
      expect(await insert({ boot_id: noBuild, build_sha: null })).toBe('ok');
      const read = async (id: string | null) => (await client.query(
        `SELECT (writer_boot($1::uuid)).boot_id::text AS boot_id, (writer_boot($1::uuid)).build_sha AS build_sha`, [id])).rows[0];
      expect(await read(withBuild)).toEqual({ boot_id: withBuild, build_sha: SHA });
      expect(await read(noBuild)).toEqual({ boot_id: noBuild, build_sha: null });
      expect(await read(randomUUID())).toEqual({ boot_id: null, build_sha: null });
      expect(await read(null)).toEqual({ boot_id: null, build_sha: null });
    });
  });
});
