import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { sql, type SQL } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  checkCalibrationEpochLedger,
  ledgerReadsFor,
  sqlStateOf,
  type LedgerSqlExecutor,
} from '../../startup/calibration-epoch-ledger-check.js';

// B-ROLLBACK-EPOCH-FORWARD (#1045) commit 2 — the nine epoch-moving rollbacks, EXECUTED against a real Postgres.
//
// Why this exists (Langston, Step 4 PROCEED 1581647890181259429): the fence test proves each rollback's TEXT has the
// guard, the +1 and the ledger INSERT. It cannot prove the write half works. Each file refuses unless the ledger shows
// the forward file's own step as the latest on every cell it moves, and on a migrated database later batches' steps
// sit on top, so nothing short of a synthesized ledger + epoch state exercises the write half. This is that.
//
// ★ THE SQL IS THE SHIPPED FILES' BYTES. Each file is read from disk and ONE mechanical change is applied: its single
//   top-level `BEGIN;` and `COMMIT;` lines are removed (each asserted to appear exactly once), so the test can run the
//   body inside its own transaction and ROLL BACK every case. Nothing in the body is changed.
// ★ THE STARTING STATE IS THE MIGRATED CI DATABASE (ci.yml runs `npm run db:migrate` before vitest): the ledger,
//   module_constants and _migrations are whatever the MANIFEST built, including fence-a's back-fill and the
//   operator-run basis migration. Each positive case then removes, INSIDE its transaction, the ledger rows above the
//   forward file's own step on the cells it moves and sets those epochs back to that step — the state the file would
//   meet if it were run right after its own forward migration.
// ★ WHERE IT RUNS: CI. Locally, with no reachable database, the suite SKIPS; in CI an unreachable database FAILS the run.

const MIG = path.join(__dirname, '../../../drizzle/migrations');
type Cell = [source: string, assetClass: string];
interface Case {
  rollback: string;
  forward: string;
  cells: Cell[];
  /** the fee-contract file moves epochs only when it changes the fee pair, and does not refuse a re-run */
  feeContract?: boolean;
}

const CASES: Case[] = [
  { rollback: '2026-09-03-b-xstock-feed-sanity-rollback.sql', forward: '2026-09-03-b-xstock-feed-sanity.sql',
    cells: [['paper_sim', 'xstock_spot']] },
  { rollback: '2026-09-11-b-xstock-fee-contract-rollback.sql', forward: '2026-09-11-b-xstock-fee-contract.sql',
    cells: [['live', 'xstock_spot'], ['paper_sim', 'xstock_spot'], ['vts', 'xstock_spot']], feeContract: true },
  { rollback: '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql', forward: '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql',
    cells: [['paper_sim', 'crypto_spot'], ['vts', 'crypto_spot']] },
  { rollback: '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch-rollback.sql', forward: '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql',
    cells: [['paper_sim', 'xstock_spot'], ['vts', 'xstock_spot']] },
  { rollback: '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch-rollback.sql', forward: '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql',
    cells: [['paper_sim', 'xstock_spot']] },
  { rollback: '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql', forward: '2026-09-30-b-price-side-8a-p4c-inc3.sql',
    cells: [['vts', 'crypto_spot'], ['vts', 'xstock_spot']] },
  { rollback: '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch-rollback.sql', forward: '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql',
    cells: [['paper_sim', 'xstock_spot']] },
  { rollback: '2026-11-07-b-price-side-kd19-vts-epoch-rollback.sql', forward: '2026-11-07-b-price-side-kd19-vts-epoch.sql',
    cells: [['vts', 'crypto_spot'], ['vts', 'xstock_spot']] },
  { rollback: '2026-11-08-b-price-side-1250-xstock-epoch-rollback.sql', forward: '2026-11-08-b-price-side-1250-xstock-epoch.sql',
    cells: [['paper_sim', 'xstock_spot'], ['vts', 'xstock_spot']] },
];

const BEGIN_LINE = /^BEGIN;[ \t]*\r?$/gm;
const COMMIT_LINE = /^COMMIT;[ \t]*\r?$/gm;
function body(file: string): string {
  const sql = fs.readFileSync(path.join(MIG, file), 'utf8');
  expect(sql.match(BEGIN_LINE)?.length ?? 0, `${file}: one top-level BEGIN;`).toBe(1);
  expect(sql.match(COMMIT_LINE)?.length ?? 0, `${file}: one top-level COMMIT;`).toBe(1);
  return sql.replace(BEGIN_LINE, '').replace(COMMIT_LINE, '');
}

const url = process.env.DATABASE_URL ?? '';
// This suite DELETEs ledger rows, rewrites live calibration_epoch values, empties cost_model and INSERTs _migrations
// rows (all inside BEGIN ... ROLLBACK). vitest.config.ts injects the local test URL into every run; this check is the
// guard for a direct, non-vitest invocation, and the same pattern the sibling writing suites use
// (b-killswitch-window.test.ts, b-alert-insert-contract-db.test.ts). An unset URL refuses too.
const isTestDb = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1|postgres)(:\d+)?\/test(\?|$)/.test(url);
if (!isTestDb) {
  console.warn('[B-ROLLBACK-EPOCH-FORWARD] REFUSING TO RUN: DATABASE_URL is not a local test database; this suite rewrites epochs and the ledger. Skipped.');
}
async function reachable(): Promise<boolean> {
  const c = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await c.connect(); await c.end(); return true; } catch { return false; }
}
const DB = isTestDb && await reachable();
if (process.env.CI && !DB) {
  throw new Error(`B-ROLLBACK-EPOCH-FORWARD integration: the CI database at DATABASE_URL is ${isTestDb ? 'unreachable' : 'not the local test database'}`);
}

describe.skipIf(!DB)('B-ROLLBACK-EPOCH-FORWARD — the nine epoch-moving rollbacks against a synthesized ledger', () => {
  const client = new pg.Client({ connectionString: url });
  let connected = false;

  beforeEach(async () => {
    if (!connected) { await client.connect(); connected = true; }
    await client.query('ROLLBACK').catch(() => {});
  });
  afterAll(async () => {
    if (!connected) return;
    await client.query('ROLLBACK').catch(() => {});
    await client.end();
  });

  const epoch = async ([source, ac]: Cell): Promise<number> => {
    const r = await client.query(
      `SELECT (value)::text::numeric AS v FROM module_constants
        WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
          AND constant_name = $1 AND asset_class = $2`, [source, ac]);
    expect(r.rows.length, `one calibration_epoch row for ${source}/${ac}`).toBe(1);
    return Number(r.rows[0].v);
  };
  const allEpochs = async (): Promise<Map<string, number>> => {
    const r = await client.query(
      `SELECT constant_name, asset_class, (value)::text::numeric AS v FROM module_constants
        WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'`);
    return new Map(r.rows.map((x: { constant_name: string; asset_class: string; v: string }) =>
      [`${x.constant_name}/${x.asset_class}`, Number(x.v)]));
  };
  const forwardRow = async (c: Case, [source, ac]: Cell) => {
    const r = await client.query(
      `SELECT to_epoch, kd207_verdict FROM calibration_epoch_boundaries
        WHERE source = $1 AND asset_class = $2 AND migration_file = $3 ORDER BY to_epoch DESC LIMIT 1`,
      [source, ac, c.forward]);
    expect(r.rows.length, `${c.forward} has its own ledger row on ${source}/${ac} (the back-fill wrote it)`).toBe(1);
    return { to: Number(r.rows[0].to_epoch), verdict: r.rows[0].kd207_verdict as string };
  };
  const migrationRows = async (name: string): Promise<number> =>
    Number((await client.query('SELECT count(*)::int AS n FROM _migrations WHERE name = $1', [name])).rows[0].n);

  const row99aForward = '2026-12-14-b-vts-crypto-di-carry-epoch.sql';
  async function restoreBeforeRow99a(): Promise<void> {
    const applied = await client.query(
      `DELETE FROM calibration_epoch_boundaries
        WHERE source = 'vts' AND asset_class = 'crypto_spot' AND migration_file = $1
        RETURNING from_epoch, to_epoch`, [row99aForward]);
    expect(applied.rows).toEqual([{ from_epoch: 6, to_epoch: 7 }]);
    const registration = await client.query('DELETE FROM _migrations WHERE name = $1', [row99aForward]);
    expect(registration.rowCount).toBe(1);
    const restored = await client.query(
      `UPDATE module_constants SET value = to_jsonb(6)
        WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
          AND constant_name = 'vts' AND asset_class = 'crypto_spot'`);
    expect(restored.rowCount).toBe(1);
  }

  describe('row 99a lineage and atomic registration', () => {
    const cryptoVts: Cell = ['vts', 'crypto_spot'];
    const forward = row99aForward;
    const rollback = '2026-12-14-b-vts-crypto-di-carry-epoch-rollback.sql';

    async function beforeForward(from: 6 | 8): Promise<void> {
      await restoreBeforeRow99a();
      if (from === 8) {
        // The staging lineage comes from a wildcard parent two epochs ahead of bootstrap.
        // Preserve the five migrated crypto VTS events and offset only their epoch numbers.
        await client.query(`
          CREATE TEMP TABLE row99a_staging_history ON COMMIT DROP AS
            SELECT * FROM calibration_epoch_boundaries
             WHERE source = 'vts' AND asset_class = 'crypto_spot';
          DELETE FROM calibration_epoch_boundaries WHERE source = 'vts' AND asset_class = 'crypto_spot';
          INSERT INTO calibration_epoch_boundaries
            (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
             deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
          SELECT source, asset_class, from_epoch + 2, to_epoch + 2, parent_epoch + 2, kind, kd207_verdict,
                 migration_file, batch_id, deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation
            FROM row99a_staging_history;
        `);
      }
      const previous = await client.query(
        `SELECT max(to_epoch) AS latest, count(*)::int AS rows FROM calibration_epoch_boundaries
          WHERE source = 'vts' AND asset_class = 'crypto_spot'`);
      expect(previous.rows).toEqual([{ latest: from, rows: 5 }]);
      await client.query(
        `UPDATE module_constants SET value = to_jsonb($1::numeric)
          WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
            AND constant_name = 'vts' AND asset_class = 'crypto_spot'`, [from]);
    }

    it.each([6, 8] as const)('advances lineage %i, registers before the runner does, and rolls forward on rollback', async from => {
      await client.query('BEGIN');
      try {
        await beforeForward(from);
        const before = await allEpochs();
        await client.query(body(forward));
        expect(await forwardRow({ rollback, forward, cells: [cryptoVts] }, cryptoVts))
          .toEqual({ to: from + 1, verdict: 'class-local' });
        expect(await migrationRows(forward)).toBe(1);
        expect(await allEpochs()).toEqual(before.set('vts/crypto_spot', from + 1));

        await client.query('SAVEPOINT before_owner_check');
        await client.query(
          "UPDATE calibration_epoch_boundaries SET batch_id = 'another-batch' WHERE migration_file = $1", [forward]);
        await expect(client.query(body(rollback))).rejects.toThrow(/requires the row 99a boundary/);
        await client.query('ROLLBACK TO SAVEPOINT before_owner_check');

        await client.query(body(rollback));
        expect(await allEpochs()).toEqual(before.set('vts/crypto_spot', from + 2));
        expect(await migrationRows(forward)).toBe(0);
        await expect(client.query(body(forward))).rejects.toThrow(/requires the bootstrap or staging crypto VTS lineage/);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('rejects a gapped chain with the same ordered names and latest epoch', async () => {
      await client.query('BEGIN');
      try {
        await beforeForward(8);
        await client.query(`
          UPDATE calibration_epoch_boundaries SET to_epoch = 3, from_epoch = 2, parent_epoch = NULL, kind = 'bump'
           WHERE source = 'vts' AND asset_class = 'crypto_spot' AND to_epoch = 4;
          UPDATE calibration_epoch_boundaries SET to_epoch = 4, from_epoch = NULL, parent_epoch = 3, kind = 'creation'
           WHERE source = 'vts' AND asset_class = 'crypto_spot' AND to_epoch = 5;
          UPDATE calibration_epoch_boundaries SET to_epoch = 5, from_epoch = 4
           WHERE source = 'vts' AND asset_class = 'crypto_spot' AND to_epoch = 6;
          UPDATE calibration_epoch_boundaries SET to_epoch = 6, from_epoch = 5
           WHERE source = 'vts' AND asset_class = 'crypto_spot' AND to_epoch = 7;
        `);
        await expect(client.query(body(forward))).rejects.toThrow(/requires the bootstrap or staging crypto VTS lineage/);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('leaves the live epoch and boundary intact if registration fails', async () => {
      await client.query('BEGIN');
      try {
        await beforeForward(6);
        await client.query('INSERT INTO _migrations (name) VALUES ($1)', [forward]);
        await client.query('SAVEPOINT duplicate_registration');
        await expect(client.query(body(forward))).rejects.toMatchObject({ code: '23505' });
        await client.query('ROLLBACK TO SAVEPOINT duplicate_registration');
        expect(await epoch(cryptoVts)).toBe(6);
        expect((await client.query(
          'SELECT to_epoch FROM calibration_epoch_boundaries WHERE migration_file = $1', [forward])).rowCount).toBe(0);
        expect(await migrationRows(forward)).toBe(1);
      } finally {
        await client.query('ROLLBACK');
      }
    });
  });

  /** The state the rollback would meet right after its own forward migration: inside the open transaction. */
  async function synthesize(c: Case): Promise<Map<string, { to: number; verdict: string }>> {
    const fwd = new Map<string, { to: number; verdict: string }>();
    for (const cell of c.cells) {
      const f = await forwardRow(c, cell);
      fwd.set(cell.join('/'), f);
      await client.query(
        `DELETE FROM calibration_epoch_boundaries WHERE source = $1 AND asset_class = $2 AND to_epoch > $3`,
        [cell[0], cell[1], f.to]);
      await client.query(
        `UPDATE module_constants SET value = to_jsonb($3::numeric)
          WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
            AND constant_name = $1 AND asset_class = $2`, [cell[0], cell[1], f.to]);
    }
    if ((await migrationRows(c.forward)) === 0) {
      await client.query('INSERT INTO _migrations (name) VALUES ($1)', [c.forward]);
    }
    if (c.feeContract) {
      // The forward file emptied cost_model and set this pair; the rollback re-inserts exactly five rows and checks five.
      await client.query(`DELETE FROM module_constants WHERE module_name = 'cost_model'`);
      await client.query(
        `UPDATE module_constants SET value = CASE constant_name WHEN 'spot_taker_fee' THEN '0.0010'::jsonb ELSE '-0.0002'::jsonb END
          WHERE module_name = 'fee_model' AND exchange = '*' AND asset_class = 'xstock_spot' AND strategy = '*' AND regime = '*'
            AND constant_name IN ('spot_taker_fee', 'spot_maker_fee')`);
    }
    return fwd;
  }

  for (const c of CASES) {
    describe(c.rollback, () => {
      it('WRITE HALF: steps every cell it owns by +1, records one operator-run bump per cell, removes the forward _migrations row, moves nothing else', async () => {
        const sql = body(c.rollback);
        await client.query('BEGIN');
        try {
          const fwd = await synthesize(c);
          const before = await allEpochs();
          await client.query(sql);
          const after = await allEpochs();
          const owned = new Set(c.cells.map((x) => x.join('/')));
          for (const [k, v] of before) {
            expect(after.get(k), `epoch ${k}`).toBe(owned.has(k) ? v + 1 : v);
          }
          for (const cell of c.cells) {
            const f = fwd.get(cell.join('/'))!;
            const r = await client.query(
              `SELECT from_epoch, to_epoch, kind, kd207_verdict, deployed_at_basis, deploy_sha, deployed_at
                 FROM calibration_epoch_boundaries
                WHERE source = $1 AND asset_class = $2 AND migration_file = $3`, [cell[0], cell[1], c.rollback]);
            expect(r.rows.length, `one ledger row of ${c.rollback} on ${cell.join('/')}`).toBe(1);
            const row = r.rows[0];
            expect(Number(row.from_epoch)).toBe(f.to);
            expect(Number(row.to_epoch)).toBe(f.to + 1);
            expect(row.kind).toBe('bump');
            expect(row.kd207_verdict).toBe(f.verdict);
            expect(row.deployed_at_basis).toBe('operator-run');
            expect(row.deploy_sha).toBeNull(); // an operator-run citation carries no deploy sha (pre-audit C-3)
            expect(row.deployed_at).not.toBeNull();
          }
          expect(await migrationRows(c.forward)).toBe(0);
        } finally {
          await client.query('ROLLBACK');
        }
      });

      if (c.feeContract) {
        it('a SECOND run changes no fee, so it moves no epoch and writes no ledger row', async () => {
          const sql = body(c.rollback);
          await client.query('BEGIN');
          try {
            await synthesize(c);
            await client.query(sql);
            const mid = await allEpochs();
            await client.query(sql);
            expect(await allEpochs()).toEqual(mid);
            const r = await client.query(
              'SELECT count(*)::int AS n FROM calibration_epoch_boundaries WHERE migration_file = $1', [c.rollback]);
            expect(r.rows[0].n).toBe(c.cells.length);
          } finally {
            await client.query('ROLLBACK');
          }
        });
      } else {
        it('a SECOND run REFUSES (the forward migration is no longer recorded)', async () => {
          const sql = body(c.rollback);
          await client.query('BEGIN');
          try {
            await synthesize(c);
            await client.query(sql);
            await expect(client.query(sql)).rejects.toThrow(/refusing/);
          } finally {
            await client.query('ROLLBACK');
          }
        });
      }

      it('REFUSES when a later batch owns the latest step on one of its cells', async () => {
        const sql = body(c.rollback);
        const [source, ac] = c.cells[c.cells.length - 1];
        await client.query('BEGIN');
        try {
          const fwd = await synthesize(c);
          const f = fwd.get(`${source}/${ac}`)!;
          await client.query(
            `INSERT INTO calibration_epoch_boundaries
               (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
                deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
             VALUES ($1, $2, $3, $3 + 1, NULL, 'bump', $4, '2099-01-01-test-later-batch.sql', 'TEST-LATER',
                     NULL, now(), tstzrange(now(), now(), '[]'), 'runner-unstamped', 'synthesized later step (test)')`,
            [source, ac, f.to, f.verdict]);
          await client.query(
            `UPDATE module_constants SET value = to_jsonb($3::numeric)
              WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
                AND constant_name = $1 AND asset_class = $2`, [source, ac, f.to + 1]);
          await expect(client.query(sql)).rejects.toThrow(/2099-01-01-test-later-batch\.sql/);
        } finally {
          await client.query('ROLLBACK');
        }
      });

      it('REFUSES when the ledger does not accept the operator-run basis', async () => {
        const sql = body(c.rollback);
        await client.query('BEGIN');
        try {
          await synthesize(c);
          await client.query('ALTER TABLE calibration_epoch_boundaries DROP CONSTRAINT calibration_epoch_boundaries_basis_check');
          await client.query(
            `ALTER TABLE calibration_epoch_boundaries ADD CONSTRAINT calibration_epoch_boundaries_basis_check CHECK
               (deployed_at_basis IN ('runner', 'runner-unstamped', '_migrations.applied_at', 'provenance-unknown-pre-ledger'))`);
          await expect(client.query(sql)).rejects.toThrow(/operator-run basis/);
        } finally {
          await client.query('ROLLBACK');
        }
      });

      it('REFUSES when the epoch ledger is absent', async () => {
        const sql = body(c.rollback);
        await client.query('BEGIN');
        try {
          await synthesize(c);
          await client.query('ALTER TABLE calibration_epoch_boundaries RENAME TO calibration_epoch_boundaries_hidden');
          await expect(client.query(sql)).rejects.toThrow(/calibration_epoch_boundaries is absent/);
        } finally {
          await client.query('ROLLBACK');
        }
      });
    });
  }

  // P9 (pre-audit A7): fence-a's rollback drops the ledger table. It must refuse while the table holds a row only a
  // hand-run rollback wrote, and while the basis-check migration that widened the table's CHECK is still applied.
  describe('2026-12-07-b-epoch-parity-fence-a-rollback.sql — the ledger-drop guard', () => {
    const FENCE_A_RB = '2026-12-07-b-epoch-parity-fence-a-rollback.sql';
    const BASIS = '2026-12-13-b-epoch-ledger-basis-check.sql';
    const operatorRunRows = async (): Promise<number> => Number((await client.query(
      `SELECT count(*)::int AS n FROM calibration_epoch_boundaries WHERE deployed_at_basis = 'operator-run'`)).rows[0].n);
    const tableExists = async (): Promise<boolean> =>
      (await client.query(`SELECT to_regclass('public.calibration_epoch_boundaries') IS NOT NULL AS e`)).rows[0].e;

    it('REFUSES while an operator-run ledger row exists, and drops nothing', async () => {
      const sql = body(FENCE_A_RB);
      const c = CASES[0];
      await client.query('BEGIN');
      try {
        await restoreBeforeRow99a();
        await synthesize(c);
        await client.query(body(c.rollback)); // writes one operator-run row through the shipped rollback itself
        expect(await operatorRunRows()).toBeGreaterThan(0);
        await client.query('SAVEPOINT guard');
        await expect(client.query(sql)).rejects.toThrow(/operator-run ledger row\(s\) exist/);
        await client.query('ROLLBACK TO SAVEPOINT guard');
        expect(await tableExists()).toBe(true);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    // C-1 (Langston, Step 4 r1): 'runner' and 'runner-unstamped' rows are the record of a LATER epoch-moving migration,
    // which fence-a's frozen back-fill never re-derives — the guard refuses on them exactly as on 'operator-run'.
    for (const basis of ['runner', 'runner-unstamped'] as const) {
      it(`REFUSES while a '${basis}' ledger row exists (a re-apply cannot re-derive it), and drops nothing`, async () => {
        const sql = body(FENCE_A_RB);
        await client.query('BEGIN');
        try {
          await restoreBeforeRow99a();
          const cell = (await client.query(
            `SELECT DISTINCT ON (source, asset_class) source, asset_class, kd207_verdict, to_epoch AS top
               FROM calibration_epoch_boundaries ORDER BY source, asset_class, to_epoch DESC LIMIT 1`)).rows[0];
          expect(cell, 'the migrated CI database holds at least one ledger cell').toBeTruthy();
          expect(Number((await client.query(`SELECT count(*)::int AS n FROM calibration_epoch_boundaries
             WHERE deployed_at_basis IN ('runner', 'runner-unstamped', 'operator-run')`)).rows[0].n),
            'the migrated CI database holds no row of a protected basis before the insert').toBe(0);
          await client.query(
            `INSERT INTO calibration_epoch_boundaries
               (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
                deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
             VALUES ($1, $2, $3, $3 + 1, NULL, 'bump', $4, '2099-01-01-test-later-batch.sql', 'TEST-LATER',
                     $5, now(), tstzrange(now(), now(), '[]'), $6, 'synthesized later runner step (test)')`,
            [cell.source, cell.asset_class, cell.top, cell.kd207_verdict,
             basis === 'runner' ? 'a'.repeat(40) : null, basis]);
          expect(await operatorRunRows(), 'no operator-run row: this case isolates the runner basis').toBe(0);
          await client.query('SAVEPOINT guard');
          await expect(client.query(sql)).rejects.toThrow(/runner, runner-unstamped or operator-run ledger row\(s\) exist/);
          await client.query('ROLLBACK TO SAVEPOINT guard');
          expect(await tableExists()).toBe(true);
        } finally {
          await client.query('ROLLBACK');
        }
      });
    }

    // Langston r2 (folded): the guard protects every admitted basis the frozen back-fill does not write. Bind the two
    // lists so a sixth basis added to the CHECK fails here instead of being dropped silently by the rollback.
    it('protects exactly the admitted bases minus the two fence-a\'s back-fill writes', async () => {
      const def: string = (await client.query(
        `SELECT pg_get_constraintdef(oid) AS d FROM pg_constraint WHERE conname = 'calibration_epoch_boundaries_basis_check'`)).rows[0].d;
      const admitted = [...def.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
      expect(admitted, 'the migrated CI database admits the operator-run basis').toContain('operator-run');
      // Langston F-2: bind ALL matches, not the first, so a second guard added later cannot pass this vacuously.
      const guards = [...body(FENCE_A_RB).matchAll(/WHERE deployed_at_basis IN \(([^)]*)\)/g)];
      expect(guards.length, 'the fence-a rollback carries exactly one basis guard').toBe(1);
      const protectedSet = [...guards[0][1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
      const backfilled = ['_migrations.applied_at', 'provenance-unknown-pre-ledger'];
      expect(protectedSet).toEqual(admitted.filter((b) => !backfilled.includes(b)));
    });

    it('REFUSES while the basis-check migration is still applied (its rollback runs first)', async () => {
      const sql = body(FENCE_A_RB);
      await client.query('BEGIN');
      try {
        await restoreBeforeRow99a();
        expect(await operatorRunRows(), 'the migrated CI database holds no operator-run row').toBe(0);
        expect(await migrationRows(BASIS), `${BASIS} is applied on the migrated CI database`).toBe(1);
        await expect(client.query(sql)).rejects.toThrow(/basis-check\.sql is still applied/);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    // C-2 (Langston, Step 4 r1): this file drops the column A2 wrote; with A2 still recorded a re-apply would skip A2
    // and leave the shadow rows on 'vts', so the guard refuses until A2's own rollback has run.
    it('REFUSES while the A2 shadow-source migration is still applied (its rollback runs first)', async () => {
      const sql = body(FENCE_A_RB);
      const A2 = '2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql';
      await client.query('BEGIN');
      try {
        await restoreBeforeRow99a();
        await client.query(body('2026-12-13-b-epoch-ledger-basis-check-rollback.sql'));
        expect(await migrationRows(BASIS)).toBe(0);
        expect(await migrationRows(A2), `${A2} is applied on the migrated CI database`).toBe(1);
        await client.query('SAVEPOINT guard');
        await expect(client.query(sql)).rejects.toThrow(/fence-a2-shadow-source\.sql is still applied/);
        await client.query('ROLLBACK TO SAVEPOINT guard');
        expect(await tableExists()).toBe(true);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('POSITIVE CONTROL: with no runner, runner-unstamped or operator-run row and the A2 and basis-check rollbacks done, it runs and drops the ledger', async () => {
      await client.query('BEGIN');
      try {
        await restoreBeforeRow99a();
        // the documented order: deploy A2's rollback runs before fence-a's (its header), basis-check's before fence-a's (P9)
        await client.query(body('2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql'));
        await client.query(body('2026-12-13-b-epoch-ledger-basis-check-rollback.sql'));
        expect(await migrationRows(BASIS)).toBe(0);
        await client.query(body(FENCE_A_RB));
        expect(await tableExists()).toBe(false);
        expect(await migrationRows('2026-12-07-b-epoch-parity-fence-a.sql')).toBe(0);
      } finally {
        await client.query('ROLLBACK');
      }
    });
  });
  // P8 (pre-audit A6 / C-4): after fence-a's rollback the boot check's ledger read fails. The check reads the SQLSTATE
  // from the thrown error's own `code` field; this drives a REAL dropped table through drizzle's node-postgres
  // execute (the code path the app's `db` uses) and asserts that field, then runs the check end to end over the
  // same reads (ledgerReadsFor — the shipped query text) inside the transaction.
  describe('the boot check after fence-a\'s rollback (P8)', () => {
    const FENCE_A = '2026-12-07-b-epoch-parity-fence-a.sql';
    const rollBackFenceA = async () => {
      await restoreBeforeRow99a();
      await client.query(body('2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql'));
      await client.query(body('2026-12-13-b-epoch-ledger-basis-check-rollback.sql'));
      await client.query(body('2026-12-07-b-epoch-parity-fence-a-rollback.sql'));
    };
    /** drizzle over the open transaction's client; each statement in its own savepoint and run one at a time, so a
     *  failed read does not abort the transaction for the next (the app's pool runs each read on its own connection). */
    const txExecutor = (): LedgerSqlExecutor => {
      const d = drizzle({ client });
      let chain: Promise<unknown> = Promise.resolve();
      return {
        execute: (q: SQL) => {
          const run = chain.then(async () => {
            await client.query('SAVEPOINT p8_read');
            try {
              const r = await d.execute(q);
              await client.query('RELEASE SAVEPOINT p8_read');
              return r;
            } catch (e) {
              await client.query('ROLLBACK TO SAVEPOINT p8_read');
              throw e;
            }
          });
          chain = run.catch(() => {});
          return run;
        },
      };
    };

    it('the real error: drizzle execute on the dropped ledger rejects with code 42P01 on the thrown object', async () => {
      await client.query('BEGIN');
      try {
        await rollBackFenceA();
        let caught: unknown;
        await client.query('SAVEPOINT p8_shape');
        try {
          await drizzle({ client }).execute(sql`SELECT source FROM calibration_epoch_boundaries`);
        } catch (e) {
          caught = e;
        }
        await client.query('ROLLBACK TO SAVEPOINT p8_shape');
        expect(caught, 'the read must fail once the table is dropped').toBeInstanceOf(Error);
        expect((caught as { code?: unknown }).code).toBe('42P01');
        expect(sqlStateOf(caught)).toBe('42P01');
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('after the documented rollback order: ledger-rolled-back, no alert', async () => {
      await client.query('BEGIN');
      try {
        await rollBackFenceA();
        expect(await migrationRows(FENCE_A)).toBe(0);
        const raiseAlert = vi.fn(async () => {});
        const out = await checkCalibrationEpochLedger({ ...ledgerReadsFor(txExecutor()), raiseAlert });
        expect(out).toEqual({ status: 'ledger-rolled-back' });
        expect(raiseAlert).not.toHaveBeenCalled();
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('NEGATIVE CONTROL: the table dropped by hand while fence-a is still recorded stays blind', async () => {
      await client.query('BEGIN');
      try {
        expect(await migrationRows(FENCE_A)).toBe(1);
        await client.query('DROP TABLE calibration_epoch_boundaries CASCADE');
        const raiseAlert = vi.fn(async () => {});
        const out = await checkCalibrationEpochLedger({ ...ledgerReadsFor(txExecutor()), raiseAlert });
        expect(out.status).toBe('blind');
        expect(raiseAlert).toHaveBeenCalledTimes(1);
        expect((raiseAlert.mock.calls[0] as any)[0].body).toContain(`${FENCE_A} is still recorded in _migrations`);
      } finally {
        await client.query('ROLLBACK');
      }
    });

    it('POSITIVE CONTROL: the same reads on the intact migrated database reconcile', async () => {
      await client.query('BEGIN');
      try {
        const raiseAlert = vi.fn(async () => {});
        const out = await checkCalibrationEpochLedger({ ...ledgerReadsFor(txExecutor()), raiseAlert });
        expect(out.status).toBe('reconciled');
        expect(raiseAlert).not.toHaveBeenCalled();
      } finally {
        await client.query('ROLLBACK');
      }
    });
  });
});
