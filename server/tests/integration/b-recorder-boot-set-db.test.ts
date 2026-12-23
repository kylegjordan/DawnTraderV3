import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildBootRow, type CryptoRecorderBootRow } from '../../services/passive-archive/crypto-recorder-boot-record.js';

// B-RECORDER-BOOT-SET (row 118, #1072) P6 T8, on real PostgreSQL against the MIGRATED table (CI runs db:migrate first).
//   (1) the CHECKs accept every row the writer produces and refuse the shapes it never produces;
//   (2) scripts/crypto-recorder-population.sql, run as shipped (only its __T__ placeholder replaced), rebuilds the
//       population from a boot row plus refresh runs: a withdrawn add is subtracted once its reply window has passed,
//       a drop and an add apply, chain_ok compares each run's count_before, a time before any boot and a process that
//       started without a boot row both read UNKNOWN, and a later boot row (including an empty one) restarts the walk.
// Everything runs inside one transaction that is rolled back; the reconstruction fixture is dated 2099 so no other
// suite's rows fall inside its window. Without a database this suite skips locally; an unreachable CI database fails.

const url = process.env.DATABASE_URL ?? '';
async function reachable(): Promise<boolean> {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await client.connect(); await client.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-RECORDER-BOOT-SET integration: the CI database at DATABASE_URL is unreachable');
}

const BOOT_COLS = [
  'boot_id', 'booted_at', 'process_started_at', 'build_sha', 'outcome', 'not_started_reason', 'error', 'symbols',
  'symbol_count', 'symbols_sha256', 'pinned_extra', 'pins_read_ok', 'batches', 'floor_usd', 'shard_size', 'shard_count',
] as const;
type BootDb = Record<(typeof BOOT_COLS)[number], unknown>;
const toDb = (r: CryptoRecorderBootRow): BootDb => ({
  boot_id: r.bootId, booted_at: r.bootedAt, process_started_at: r.processStartedAt, build_sha: r.buildSha,
  outcome: r.outcome, not_started_reason: r.notStartedReason, error: r.error, symbols: JSON.stringify(r.symbols),
  symbol_count: r.symbolCount, symbols_sha256: r.symbolsSha256, pinned_extra: JSON.stringify(r.pinnedExtra),
  pins_read_ok: r.pinsReadOk, batches: r.batches === null ? null : JSON.stringify(r.batches), floor_usd: r.floorUsd,
  shard_size: r.shardSize, shard_count: r.shardCount,
});

const POP_SQL = readFileSync(new URL('../../../scripts/crypto-recorder-population.sql', import.meta.url), 'utf8');
const at = (iso: string) => new Date(iso);

let seq = 0;
describe.skipIf(!DB)('B-RECORDER-BOOT-SET on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });

  async function insertBoot(row: BootDb): Promise<void> {
    await client.query(
      `INSERT INTO crypto_recorder_boots (${BOOT_COLS.join(', ')}) VALUES (${BOOT_COLS.map((_, i) => `$${i + 1}`).join(', ')})`,
      BOOT_COLS.map((c) => row[c]),
    );
  }
  /** Insert under a savepoint that is ALWAYS rolled back: the CHECK verdict without leaving the row behind. */
  async function tryBoot(row: BootDb): Promise<string | null> {
    const sp = `sp_${++seq}`;
    await client.query(`SAVEPOINT ${sp}`);
    try {
      await insertBoot(row);
      return null;
    } catch (err) {
      return (err as { constraint?: string }).constraint ?? (err as Error).message;
    } finally {
      await client.query(`ROLLBACK TO SAVEPOINT ${sp}`);
    }
  }
  async function insertRun(r: {
    started: string; finished: string; countBefore: number; added?: string[]; dropped?: string[];
    rejected?: string[]; unconfirmed?: string[]; ageSeconds: number; outcome?: string;
  }): Promise<void> {
    const outcome = r.outcome ?? 'applied';
    await client.query(
      `INSERT INTO crypto_universe_refresh_runs (
         occurrence_id, trigger_source, started_at, finished_at, outcome, refusal_reason, confirmable,
         confirm_diff_share, confirm_max_diff_share, bounded_step, count_before, count_after, computed_count,
         computed_symbols, added, dropped, pinned, rejected_adds, unconfirmed_adds, untracked_overflow_adds, batches,
         volumes, floor_usd, drop_share, max_drop_share, running_set_age_hours, consecutive_refusals)
       VALUES ($1, 'cron', $2, $3, $4, $5, true, NULL, 0.5, NULL, $6, $6, $6, '[]', $7, $8, '[]', $9, $10, '[]', '[]',
               '{}', NULL, NULL, 0.5, $11, 0)`,
      [randomUUID(), at(r.started), at(r.finished), outcome, outcome === 'refused' ? 'drop_share' : null, r.countBefore,
        JSON.stringify(r.added ?? []), JSON.stringify(r.dropped ?? []), JSON.stringify(r.rejected ?? []),
        JSON.stringify(r.unconfirmed ?? []), r.ageSeconds / 3600],
    );
  }
  async function population(t: string) {
    // replaceAll: the file names __T__ in its usage comment too, and the comment comes first.
    // Under its own savepoint: a failed read rolls back to it, so it fails only its own test instead of aborting the
    // shared transaction for every reconstruction test after it (the first CI run lost six results that way).
    const sp = `sp_${++seq}`;
    await client.query(`SAVEPOINT ${sp}`);
    try {
      const { rows } = await client.query(POP_SQL.replaceAll('__T__', t));
      await client.query(`RELEASE SAVEPOINT ${sp}`);
      expect(rows).toHaveLength(1);
      return rows[0];
    } catch (err) {
      await client.query(`ROLLBACK TO SAVEPOINT ${sp}`).catch(() => {});
      throw err;
    }
  }
  const boot = (iso: string, procIso: string, input: Parameters<typeof buildBootRow>[0]): BootDb =>
    ({ ...toDb(buildBootRow(input, 'e'.repeat(40))), boot_id: randomUUID(), booted_at: at(iso), process_started_at: at(procIso) });

  beforeAll(async () => {
    await client.connect();
    await client.query('BEGIN');
  });
  afterAll(async () => {
    await client.query('ROLLBACK').catch(() => {});
    await client.end().catch(() => {});
  });

  describe('the CHECKs', () => {
    it('accept every row shape the writer produces', async () => {
      expect(await tryBoot(toDb(buildBootRow({ outcome: 'started', symbols: ['B/USD', 'A/USD'], batches: [{ ok: true }], floorUsd: 250000, shardSize: 300, shardCount: 1, pinsReadOk: true }, 'a'.repeat(40))))).toBeNull();
      expect(await tryBoot(toDb(buildBootRow({ outcome: 'started', symbols: ['A/USD'], error: 'ws construct boom' }, null)))).toBeNull();
      expect(await tryBoot(toDb(buildBootRow({ outcome: 'empty', symbols: [], floorUsd: 250000 }, null)))).toBeNull();
      expect(await tryBoot(toDb(buildBootRow({ outcome: 'not_started', notStartedReason: 'capture_disabled', symbols: [] }, null)))).toBeNull();
      expect(await tryBoot(toDb(buildBootRow({ outcome: 'not_started', notStartedReason: 'start_threw', symbols: [], error: 'x' }, null)))).toBeNull();
    });

    it('refuse the shapes the writer never produces', async () => {
      const good = toDb(buildBootRow({ outcome: 'started', symbols: ['A/USD'] }, null));
      const empty = toDb(buildBootRow({ outcome: 'empty', symbols: [] }, null));
      expect(await tryBoot({ ...good, outcome: 'running' })).toBe('crypto_recorder_boots_outcome_chk');
      expect(await tryBoot({ ...empty, outcome: 'started' })).toBe('crypto_recorder_boots_symbols_chk');
      expect(await tryBoot({ ...good, outcome: 'empty' })).toBe('crypto_recorder_boots_symbols_chk');
      expect(await tryBoot({ ...good, symbol_count: 2 })).toBe('crypto_recorder_boots_symbols_chk');
      expect(await tryBoot({ ...good, symbols: '{"A/USD":1}', symbol_count: 1 })).toBe('crypto_recorder_boots_symbols_chk');
      expect(await tryBoot({ ...empty, outcome: 'not_started' })).toBe('crypto_recorder_boots_reason_chk');
      expect(await tryBoot({ ...empty, outcome: 'not_started', not_started_reason: 'other' })).toBe('crypto_recorder_boots_reason_chk');
      expect(await tryBoot({ ...good, not_started_reason: 'start_threw' })).toBe('crypto_recorder_boots_reason_chk');
      expect(await tryBoot({ ...good, symbols_sha256: String(good.symbols_sha256).toUpperCase() })).toBe('crypto_recorder_boots_sha_chk');
    });

    it('refuse a second row for the same boot', async () => {
      const row = toDb(buildBootRow({ outcome: 'empty', symbols: [] }, null));
      const sp = `sp_${++seq}`;
      await client.query(`SAVEPOINT ${sp}`);
      try {
        await insertBoot(row);
        expect(await tryBoot({ ...row })).toBe('crypto_recorder_boots_boot_id_unique');
      } finally {
        await client.query(`ROLLBACK TO SAVEPOINT ${sp}`);
      }
    });
  });

  describe('the reconstruction (scripts/crypto-recorder-population.sql)', () => {
    it('before any boot record: UNKNOWN, no population', async () => {
      await insertBoot(boot('2099-01-01T00:00:00Z', '2098-12-31T23:59:50Z', { outcome: 'started', symbols: ['C/USD', 'A/USD', 'B/USD'] }));
      const r = await population('2098-12-31T12:00:00Z');
      expect(r.verdict).toBe('UNKNOWN');
      expect(r.reason).toMatch(/no boot record/);
      expect(r.symbols).toBeNull();
    });

    it('at the boot: the boot list; a withdrawn add is subtracted only once its reply window has passed', async () => {
      // R1 adds D; R2 reports D as rejected (written one run late), drops B and adds E.
      await insertRun({ started: '2099-01-01T01:00:00Z', finished: '2099-01-01T01:00:05Z', countBefore: 3, added: ['D/USD'], ageSeconds: 3610 });
      await insertRun({ started: '2099-01-01T02:00:00Z', finished: '2099-01-01T02:00:05Z', countBefore: 3, added: ['E/USD'], dropped: ['B/USD'], rejected: ['D/USD'], ageSeconds: 3595 });

      const atBoot = await population('2099-01-01T00:30:00Z');
      expect(atBoot).toMatchObject({ verdict: 'OK', boot_outcome: 'started', symbol_count: 3, runs_walked: '0' });
      expect(atBoot.symbols).toEqual(['A/USD', 'B/USD', 'C/USD']);
      expect(atBoot.chain_all_ok).toBeNull(); // no run walked: no chain, and the NULL is not read as a pass

      const inWindow = await population('2099-01-01T01:00:10Z');
      expect(inWindow.symbols).toEqual(['A/USD', 'B/USD', 'C/USD', 'D/USD']);
      expect(inWindow.withdrawals_pending).toBe(false);

      const afterWindow = await population('2099-01-01T01:30:00Z');
      expect(afterWindow.symbols).toEqual(['A/USD', 'B/USD', 'C/USD']);
      expect(afterWindow.chain_all_ok).toBe(true);
      expect(afterWindow.withdrawals_pending).toBe(false);
    });

    it('after the last run: drop and add applied, chain_ok on every run, the last adds make it PROVISIONAL (F1)', async () => {
      const r = await population('2099-01-01T03:00:00Z');
      expect(r.verdict).toBe('PROVISIONAL');
      expect(r.reason).toMatch(/added coins whose withdrawals no later run has reported yet/);
      expect(r.symbols).toEqual(['A/USD', 'C/USD', 'E/USD']);
      expect(r.symbol_count).toBe(3);
      expect(r.runs_walked).toBe('2');
      expect(r.chain_all_ok).toBe(true);
      expect(r.chain.map((c: any) => [c.count_before, c.rebuilt_before, c.chain_ok])).toEqual([[3, 3, true], [3, 3, true]]);
      expect(r.withdrawals_pending).toBe(true);
    });

    it('a process that started after the boot with no boot row of its own: UNKNOWN from its start, and its chain breaks', async () => {
      // A restart at 04:30:00 left no boot record; R3's age is measured from that process start (prev clean 02:00:05).
      await insertRun({ started: '2099-01-01T05:00:00Z', finished: '2099-01-01T05:00:05Z', countBefore: 2, ageSeconds: 1800 });
      const before = await population('2099-01-01T04:00:00Z');
      expect(before.verdict).toBe('OK');
      expect(before.withdrawals_pending).toBe(false); // R3 has now reported R2's adds: none withdrawn

      const after = await population('2099-01-01T06:00:00Z');
      expect(after.verdict).toBe('UNKNOWN');
      expect(after.reason).toContain('2099-01-01T04:30:00Z');
      expect(after.symbols).toBeNull();
      expect(after.chain_all_ok).toBe(false);
    });

    it('that process\'s own boot row restarts the walk from its list', async () => {
      await insertBoot(boot('2099-01-01T04:30:01Z', '2099-01-01T04:29:59Z', { outcome: 'started', symbols: ['Y/USD', 'X/USD'] }));
      const r = await population('2099-01-01T06:00:00Z');
      expect(r.verdict).toBe('OK');
      expect(r.symbols).toEqual(['X/USD', 'Y/USD']);
      expect(r.chain_all_ok).toBe(true);
    });

    it('an empty or capture-disabled boot starts from no coins; the first refresh adds them', async () => {
      await insertBoot(boot('2099-01-01T07:00:00Z', '2099-01-01T06:59:58Z', { outcome: 'not_started', notStartedReason: 'capture_disabled', symbols: [] }));
      await insertRun({ started: '2099-01-01T07:30:00Z', finished: '2099-01-01T07:30:05Z', countBefore: 0, added: ['Z/USD'], ageSeconds: 1802 });
      const atBoot = await population('2099-01-01T07:10:00Z');
      expect(atBoot).toMatchObject({ verdict: 'OK', boot_outcome: 'not_started', boot_not_started_reason: 'capture_disabled', symbol_count: 0 });
      expect(atBoot.symbols).toEqual([]);
      const r = await population('2099-01-01T08:00:00Z');
      expect(r.verdict).toBe('PROVISIONAL'); // Z's withdrawal is not reported until the next run
      expect(r.symbols).toEqual(['Z/USD']);
      expect(r.chain_all_ok).toBe(true);
    });

    it('a refused run changes nothing and still carries the chain', async () => {
      await insertRun({ started: '2099-01-01T08:30:00Z', finished: '2099-01-01T08:30:04Z', countBefore: 1, ageSeconds: 3595, outcome: 'refused' });
      const r = await population('2099-01-01T09:00:00Z');
      expect(r.verdict).toBe('OK'); // the refused run reported Z (not withdrawn) and added nothing itself
      expect(r.symbols).toEqual(['Z/USD']);
      expect(r.withdrawals_pending).toBe(false);
      expect(r.chain_all_ok).toBe(true);
    });

    it('F1: a run whose count disagrees with the rebuild turns the verdict UNKNOWN from that run on, naming it', async () => {
      // Same process (age measured from the last clean finish, 07:30:05), but it reports 5 coins where the rebuild has 1:
      // the shape an apply whose run-row insert threw leaves behind.
      await insertRun({ started: '2099-01-01T10:00:00Z', finished: '2099-01-01T10:00:05Z', countBefore: 5, ageSeconds: 8995 });
      const before = await population('2099-01-01T09:30:00Z');
      expect(before.verdict).toBe('OK');
      const r = await population('2099-01-01T10:30:00Z');
      expect(r.verdict).toBe('UNKNOWN');
      expect(r.reason).toMatch(/reported count_before 5 where the rebuild had 1/);
      expect(r.reason).toContain('2099-01-01T10:00:00Z');
      expect(r.symbols).toBeNull();
      expect(r.symbol_count).toBeNull();
      expect(r.chain_all_ok).toBe(false);
    });
  });
});
