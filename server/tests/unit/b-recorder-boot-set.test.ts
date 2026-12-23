/**
 * B-RECORDER-BOOT-SET (row 118, #1072) — the boot record writer, crypto-recorder-boot-record.ts (pre-audit P2-P4, P6 T6).
 *   - the row: sorted, de-duplicated list; count; sha256 of the newline-joined list; reason only on not_started
 *   - fail-open: a rejected write, a timed-out write and a failed alert write all leave the call resolved, never thrown;
 *     each failure logs one error line with count + sha256 and raises ONE alert whose dedupe key carries this boot's id
 *   - the alert is category health_check (Langston Step-2 condition 2) and carries the full list in metadata
 *   - a write that rejects AFTER the ceiling is logged and reaches no unhandled-rejection handler (condition 1)
 *   - a new process (a fresh module load) is a new boot id, so its alert does not dedupe into the previous boot's
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import {
  CRYPTO_RECORDER_BOOT_ID,
  CRYPTO_RECORDER_PROCESS_STARTED_AT,
  _setBootRecordDepsForTests,
  bootListIdentity,
  buildBootRow,
  recordCryptoRecorderBoot,
  type CryptoRecorderBootRow,
} from '../../services/passive-archive/crypto-recorder-boot-record.js';

// T5: the REAL insert goes to crypto_recorder_boots through this mocked db, never to crypto_universe_refresh_runs.
const dbCalls = vi.hoisted(() => ({ tables: [] as unknown[], values: [] as unknown[] }));
vi.mock('../../db.js', () => ({
  db: { insert: (t: unknown) => { dbCalls.tables.push(t); return { values: async (v: unknown) => { dbCalls.values.push(v); } }; } },
}));

const SHA = 'c'.repeat(40);
let rows: CryptoRecorderBootRow[];
let alertsRaised: any[];
let logs: string[];
let errors: string[];
let resolved: Array<{ key: string; evidence: string }>;

function deps(over: Record<string, unknown> = {}) {
  _setBootRecordDepsForTests({
    insert: async (r) => { rows.push(r); },
    addAlert: async (a) => { alertsRaised.push(a); return a; },
    resolveAlert: async (key, evidence) => { resolved.push({ key, evidence }); return ['alert-1']; },
    buildSha: async () => SHA,
    log: (l) => logs.push(l),
    error: (l) => errors.push(l),
    ceilingMs: 50,
    ...over,
  });
}

beforeEach(() => {
  rows = [];
  alertsRaised = [];
  logs = [];
  errors = [];
  resolved = [];
  deps();
});
afterEach(() => {
  _setBootRecordDepsForTests(null);
  vi.useRealTimers();
});

describe('the row', () => {
  it('sorts and de-duplicates the list, counts it, and hashes the newline-joined sorted list', () => {
    const r = buildBootRow({ outcome: 'started', symbols: ['ETH/USD', 'BTC/USD', 'ETH/USD'], pinnedExtra: ['Z/USD'] }, SHA);
    expect(r.symbols).toEqual(['BTC/USD', 'ETH/USD']);
    expect(r.symbolCount).toBe(2);
    expect(r.symbolsSha256).toBe(createHash('sha256').update('BTC/USD\nETH/USD').digest('hex'));
    expect(r.pinnedExtra).toEqual(['Z/USD']);
    expect(r.bootId).toBe(CRYPTO_RECORDER_BOOT_ID);
    expect(r.processStartedAt).toBe(CRYPTO_RECORDER_PROCESS_STARTED_AT);
    expect(r.buildSha).toBe(SHA);
    expect(r.notStartedReason).toBeNull();
  });

  it('an empty list hashes the empty string; the reason is kept only for not_started', () => {
    expect(bootListIdentity([]).sha256).toBe(createHash('sha256').update('').digest('hex'));
    const a = buildBootRow({ outcome: 'not_started', notStartedReason: 'start_threw', symbols: [], error: 'x' }, null);
    expect(a.notStartedReason).toBe('start_threw');
    expect(a.error).toBe('x');
    expect(a.buildSha).toBeNull();
    const b = buildBootRow({ outcome: 'empty', notStartedReason: 'start_threw', symbols: [] }, null);
    expect(b.notStartedReason).toBeNull();
  });
});

describe('the write', () => {
  it('writes one row and logs its count and sha256; no alert', async () => {
    const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['B/USD', 'A/USD'] });
    expect(res).toBe('written');
    expect(rows).toHaveLength(1);
    expect(rows[0].symbols).toEqual(['A/USD', 'B/USD']);
    expect(alertsRaised).toHaveLength(0);
    expect(logs.some((l) => l.includes(`boot_id=${CRYPTO_RECORDER_BOOT_ID}`) && l.includes('count=2')
      && l.includes(`sha256=${rows[0].symbolsSha256}`))).toBe(true);
  });

  it('a missing build identity is stored as null, never invented', async () => {
    deps({ buildSha: async () => { throw new Error('no dist'); } });
    await recordCryptoRecorderBoot({ outcome: 'empty', symbols: [] });
    expect(rows[0].buildSha).toBeNull();
  });
});

describe('T5 — a table of its own; the refresh is untouched', () => {
  it('the real insert writes crypto_recorder_boots, never crypto_universe_refresh_runs', async () => {
    const schema = await import('../../../shared/schema.js'); // load it first: a cold schema import is seconds
    dbCalls.tables.length = 0;
    dbCalls.values.length = 0;
    const { insert: _omit, ...rest } = { insert: null, buildSha: async () => SHA, addAlert: async (a: any) => a,
      log: (l: string) => logs.push(l), error: (l: string) => errors.push(l), ceilingMs: 20_000 };
    _setBootRecordDepsForTests(rest);
    const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
    expect(res).toBe('written');
    expect(dbCalls.tables).toEqual([schema.cryptoRecorderBoots]);
    expect(dbCalls.tables[0]).not.toBe(schema.cryptoUniverseRefreshRuns);
    expect((dbCalls.values[0] as CryptoRecorderBootRow).symbols).toEqual(['A/USD']);
  }, 30_000);
});

describe('fail-open (OBJ-3)', () => {
  it('a rejected write resolves "failed", logs the list with count + sha256, and raises one per-boot alert', async () => {
    deps({ insert: async () => { throw new Error('relation does not exist'); } });
    const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['B/USD', 'A/USD'] });
    expect(res).toBe('failed');
    const { sha256 } = bootListIdentity(['A/USD', 'B/USD']);
    expect(errors.filter((l) => l.includes('boot record NOT written'))).toHaveLength(1);
    const line = errors.find((l) => l.includes('boot record NOT written'))!;
    expect(line).toContain('count=2');
    expect(line).toContain(`sha256=${sha256}`);
    expect(line).toContain('symbols=A/USD,B/USD');
    expect(alertsRaised).toHaveLength(1);
    const a = alertsRaised[0];
    expect(a.dedupe_key).toBe(`crypto-recorder-boot-record-failed:${CRYPTO_RECORDER_BOOT_ID}`);
    expect(a.category).toBe('health_check');
    expect(a.severity).toBe('warning');
    expect(a.metadata.symbols).toEqual(['A/USD', 'B/USD']);
    expect(a.metadata.symbols_sha256).toBe(sha256);
    expect(a.metadata.reason).toBe('failed');
    expect(a.body).toContain('A/USD,B/USD');
    // the body must match the population query's own residual: the PREVIOUS boot's list can read OK, not UNKNOWN
    expect(a.body).toContain("reads the PREVIOUS boot's list");
    expect(a.body).not.toContain('reads UNKNOWN');
    expect(a.body).not.toContain('resolves itself'); // a failed write has no closer
  });

  it('a write that outlasts the ceiling resolves "timeout" and the alert says unconfirmed, not failed', async () => {
    deps({ insert: () => new Promise<void>(() => {}) });
    const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
    expect(res).toBe('timeout');
    expect(alertsRaised).toHaveLength(1);
    expect(alertsRaised[0].title).toContain('unconfirmed');
    expect(alertsRaised[0].metadata.reason).toBe('timeout');
    expect(alertsRaised[0].body).toContain('may still land');
    expect(alertsRaised[0].body).toContain('this alert resolves itself');
    expect(resolved).toEqual([]); // the write never landed: nothing closes the alert
  });

  it('Langston Step-4 F2: a write that LANDS after the ceiling resolves its own timeout alert, after the raise', async () => {
    let land!: () => void;
    const order: string[] = [];
    deps({
      insert: () => new Promise<void>((res) => { land = res; }),
      addAlert: async (a: any) => { order.push('raise'); alertsRaised.push(a); return a; },
      resolveAlert: async (key: string, evidence: string) => { order.push('resolve'); resolved.push({ key, evidence }); return ['alert-1']; },
    });
    const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
    expect(res).toBe('timeout');
    expect(resolved).toEqual([]);
    land();
    await new Promise((r) => setTimeout(r, 20));
    expect(order).toEqual(['raise', 'resolve']);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].key).toBe(alertsRaised[0].dedupe_key);
    expect(resolved[0].evidence).toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/); // the boot id: a reference the evidence gate accepts
    expect(logs.some((l) => l.includes('landed after the ceiling') && l.includes('resolved=alert-1'))).toBe(true);
  });

  it('F2: a late landing whose resolve throws is logged, never thrown', async () => {
    let land!: () => void;
    deps({
      insert: () => new Promise<void>((res) => { land = res; }),
      resolveAlert: async () => { throw new Error('alerts file locked'); },
    });
    expect(await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] })).toBe('timeout');
    land();
    await new Promise((r) => setTimeout(r, 20));
    expect(errors.some((l) => l.includes('its alert was NOT resolved') && l.includes('alerts file locked'))).toBe(true);
  });

  it('F2: a FAILED write has no closer — a fast rejection never resolves anything', async () => {
    deps({ insert: async () => { throw new Error('boom'); } });
    expect(await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] })).toBe('failed');
    await new Promise((r) => setTimeout(r, 20));
    expect(resolved).toEqual([]);
  });

  it('a write that REJECTS after the ceiling is logged here and reaches no unhandled-rejection handler', async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (r: unknown) => unhandled.push(r);
    process.on('unhandledRejection', onUnhandled);
    try {
      let reject!: (e: Error) => void;
      deps({ insert: () => new Promise<void>((_res, rej) => { reject = rej; }) });
      const res = await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
      expect(res).toBe('timeout');
      reject(new Error('late boom'));
      await new Promise((r) => setTimeout(r, 20));
      expect(errors.some((l) => l.includes('rejected after the 50 ms ceiling') && l.includes('late boom'))).toBe(true);
      expect(unhandled).toEqual([]);
      expect(alertsRaised).toHaveLength(1); // no second alert for the late rejection
      expect(resolved).toEqual([]); // and a late REJECTION never resolves the alert
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('an alert write that also fails leaves the error line as the last record, and still never throws', async () => {
    deps({
      insert: async () => { throw new Error('db down'); },
      addAlert: async () => { throw new Error('alerts file unwritable'); },
    });
    await expect(recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] })).resolves.toBe('failed');
    expect(errors.some((l) => l.includes('boot record NOT written'))).toBe(true);
    expect(errors.some((l) => l.includes('failure alert NOT raised') && l.includes('alerts file unwritable'))).toBe(true);
  });

  it('a long list goes to metadata whole; the body and the log line stay bounded', async () => {
    const many = Array.from({ length: 900 }, (_, i) => `C${String(i).padStart(4, '0')}/USD`);
    deps({ insert: async () => { throw new Error('x'); } });
    await recordCryptoRecorderBoot({ outcome: 'started', symbols: many });
    expect(alertsRaised[0].metadata.symbols).toHaveLength(900);
    expect(alertsRaised[0].body).toContain('the full list is in metadata.symbols');
    const line = errors.find((l) => l.includes('boot record NOT written'))!;
    expect(line).toMatch(/…\(\+\d+ more\)/);
    expect(line.length).toBeLessThan(2_600);
  });

  it('a new process is a new boot id, so its alert is a new row (per-boot dedupe key)', async () => {
    deps({ insert: async () => { throw new Error('x'); } });
    await recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
    vi.resetModules();
    const fresh = await import('../../services/passive-archive/crypto-recorder-boot-record.js');
    const second: any[] = [];
    fresh._setBootRecordDepsForTests({
      insert: async () => { throw new Error('x'); },
      addAlert: async (a) => { second.push(a); return a; },
      buildSha: async () => null,
      log: () => {},
      error: () => {},
      ceilingMs: 50,
    });
    await fresh.recordCryptoRecorderBoot({ outcome: 'started', symbols: ['A/USD'] });
    fresh._setBootRecordDepsForTests(null);
    expect(fresh.CRYPTO_RECORDER_BOOT_ID).not.toBe(CRYPTO_RECORDER_BOOT_ID);
    expect(second[0].dedupe_key).not.toBe(alertsRaised[0].dedupe_key);
    expect(second[0].dedupe_key).toBe(`crypto-recorder-boot-record-failed:${fresh.CRYPTO_RECORDER_BOOT_ID}`);
  });
});
