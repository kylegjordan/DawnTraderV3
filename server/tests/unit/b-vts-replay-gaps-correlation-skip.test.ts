/**
 * B-VTS-REPLAY-GAPS P-4 (#1266) — every pair-correlation skip is counted.
 *
 * (1) The recorder: the upsert it writes (UTC day key, payload), the once-per-point alert, the once-per-process
 *     sink-failure alert, and that it never throws into the caller.
 * (2) The three call sites: each census point calls the recorder with its own (site, reason); the interval skip no
 *     longer throws into the catch that holds real compute failures; the factor's path into the confidence chain is
 *     unchanged (the B-XSTOCK-CORRELATION-COLLECT literals stand).
 * (3) The (site, reason) pairs the code writes are EXACTLY the pairs the table's CHECK admits — two lists, compared.
 * (4) The migration, rollback, MANIFEST and B75 registration.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';

const h = vi.hoisted(() => ({
  execute: vi.fn(),
  addAlert: vi.fn(),
}));

vi.mock('../../db.js', () => ({ db: { execute: h.execute } }));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: h.addAlert }));

import {
  recordCorrelationSkip,
  utcDayStart,
  __resetCorrelationSkipLatchesForTests,
  type CorrelationSkip,
} from '../../services/correlation-skip-recorder.js';

const repo = (...p: string[]) => fs.readFileSync(path.resolve(...p), 'utf8');
const dialect = new PgDialect();
const flush = () => new Promise((r) => setTimeout(r, 0));

const SKIP: CorrelationSkip = {
  site: 'xstock_eval_cycle', symbol: 'AAPLx/USD', assetClass: 'xstock_spot', reason: 'interval_unsupported', intervalMinutes: 5,
};

beforeEach(() => {
  h.execute.mockReset();
  h.execute.mockResolvedValue({ rows: [] });
  h.addAlert.mockReset();
  h.addAlert.mockResolvedValue({});
  __resetCorrelationSkipLatchesForTests();
});

describe('correlation-skip recorder', () => {
  it('utcDayStart is the UTC midnight of the instant, whatever the host zone', () => {
    expect(utcDayStart(new Date('2026-12-13T23:59:59.999Z')).toISOString()).toBe('2026-12-13T00:00:00.000Z');
    expect(utcDayStart(new Date('2026-12-14T00:00:00.000Z')).toISOString()).toBe('2026-12-14T00:00:00.000Z');
  });

  it('writes one upsert keyed on (day, site, class, symbol, reason) that increments the count', async () => {
    const now = new Date('2026-12-13T10:15:00.000Z');
    recordCorrelationSkip(SKIP, now);
    await flush();
    expect(h.execute).toHaveBeenCalledTimes(1);
    const q = dialect.sqlToQuery(h.execute.mock.calls[0][0]);
    expect(q.sql).toMatch(/INSERT INTO correlation_skip_daily/);
    expect(q.sql).toMatch(/ON CONFLICT \(day_start, site, asset_class, symbol, reason\) DO UPDATE/);
    expect(q.sql).toMatch(/count = correlation_skip_daily\.count \+ 1/);
    expect(q.params).toEqual([
      '2026-12-13T00:00:00.000Z', 'xstock_eval_cycle', 'xstock_spot', 'AAPLx/USD', 'interval_unsupported',
      5, now.toISOString(), now.toISOString(),
    ]);
  });

  it('a null interval is written as null, not defaulted', async () => {
    recordCorrelationSkip({ ...SKIP, reason: 'config_null', intervalMinutes: null }, new Date('2026-12-13T10:00:00Z'));
    await flush();
    expect(dialect.sqlToQuery(h.execute.mock.calls[0][0]).params[5]).toBeNull();
  });

  it('alerts ONCE per (site, reason) per process, never per symbol, and writes every skip', async () => {
    recordCorrelationSkip(SKIP);
    recordCorrelationSkip({ ...SKIP, symbol: 'MSFTx/USD' });
    recordCorrelationSkip({ ...SKIP, reason: 'config_null', intervalMinutes: null });
    await flush();
    expect(h.execute).toHaveBeenCalledTimes(3);
    expect(h.addAlert).toHaveBeenCalledTimes(2);
    const keys = h.addAlert.mock.calls.map((c) => c[0].dedupe_key);
    expect(keys).toEqual([
      'correlation-skip-first:xstock_eval_cycle:interval_unsupported',
      'correlation-skip-first:xstock_eval_cycle:config_null',
    ]);
    expect(h.addAlert.mock.calls[0][0]).toMatchObject({ category: 'breakage', severity: 'info' });
  });

  it('a failed write raises ONE warning alert per process and never throws into the caller', async () => {
    h.execute.mockRejectedValue(new Error('relation "correlation_skip_daily" does not exist'));
    expect(() => recordCorrelationSkip(SKIP)).not.toThrow();
    expect(() => recordCorrelationSkip({ ...SKIP, symbol: 'MSFTx/USD' })).not.toThrow();
    await flush();
    await flush();
    const sink = h.addAlert.mock.calls.filter((c) => c[0].dedupe_key === 'correlation-skip-sink-failed');
    expect(sink).toHaveLength(1);
    expect(sink[0][0].severity).toBe('warning');
  });

  it('a db call that throws synchronously, or an alert that rejects, still never reaches the caller', async () => {
    h.execute.mockImplementation(() => { throw new Error('pool gone'); });
    h.addAlert.mockRejectedValue(new Error('alert file locked'));
    expect(() => recordCorrelationSkip(SKIP)).not.toThrow();
    await flush();
    await flush();
  });

  it('returns before the write settles (fire-and-forget)', () => {
    let settled = false;
    h.execute.mockImplementation(() => new Promise((r) => setTimeout(() => { settled = true; r({ rows: [] }); }, 20)));
    const ret = recordCorrelationSkip(SKIP);
    expect(ret).toBeUndefined();
    expect(settled).toBe(false);
  });
});

// ── the call sites ─────────────────────────────────────────────────────────────────────────────────────────────────
const SITES = [
  {
    file: 'server/services/vts-runner.ts', site: 'vts_runner',
    reasons: ['config_null', 'interval_unsupported', 'series_short'],
    factorLiteral: 'if (_pairCorrelationConfig.applyFactor) _modulatedConfChain *= result.factor;',
  },
  {
    file: 'server/services/signal-orchestrator.ts', site: 'signal_orchestrator',
    reasons: ['config_null', 'interval_unsupported', 'series_short', 'symbol_ctx_null'],
    factorLiteral: 'if (pairCorrelationConfig.applyFactor) modulatedConfChain *= result.factor;',
  },
  {
    file: 'server/asset_classes/xstock_spot/eval-cycle.ts', site: 'xstock_eval_cycle',
    reasons: ['compute_disabled', 'config_null', 'interval_unsupported'],
    factorLiteral: null,
  },
] as const;

/** Every recordCorrelationSkip call's (site, reason) pair in a source file. */
function callPairs(src: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const re = /recordCorrelationSkip\(\{([\s\S]*?)\}\)/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    const site = /site: '(\w+)'/.exec(m[1])?.[1];
    const reason = /reason: '(\w+)'/.exec(m[1])?.[1];
    if (site && reason) out.push([site, reason]);
  }
  return out;
}

describe('the three call sites', () => {
  for (const s of SITES) {
    describe(s.file, () => {
      const src = repo(s.file);
      it('imports the recorder', () => {
        expect(src).toMatch(/import \{ recordCorrelationSkip \} from '[./]+(services\/)?correlation-skip-recorder\.js';/);
      });
      it(`calls it once per census point, with site '${s.site}' and exactly the expected reasons`, () => {
        const pairs = callPairs(src);
        expect(pairs.every(([site]) => site === s.site)).toBe(true);
        expect(pairs.map(([, r]) => r).sort()).toEqual([...s.reasons].sort());
      });
      it('the interval skip no longer throws into the compute-failure catch', () => {
        expect(src).not.toContain('throw new Error(inputs.skip)');
        // control: the pattern would have matched the shape this batch removed
        expect("if ('skip' in inputs) throw new Error(inputs.skip);").toContain('throw new Error(inputs.skip)');
      });
      it('the interval skip carries the interval the resolver read', () => {
        expect(src).toMatch(/reason: 'interval_unsupported',\s*intervalMinutes: inputs\.intervalMinutes/);
      });
      if (s.factorLiteral) {
        it('the factor path into the confidence chain is unchanged (one multiply, the same literal)', () => {
          expect(src).toContain(s.factorLiteral);
          expect(src.split(s.factorLiteral).length - 1).toBe(1);
          expect(src).toContain('resolveCorrelationInputs(');
        });
      }
    });
  }

  it('the xStock eval cycle still records only (factor_applied=false) and keeps its error path an error', () => {
    const src = repo('server/asset_classes/xstock_spot/eval-cycle.ts');
    expect(src).toMatch(/applied: false, intervalMinutes: inputs\.intervalMinutes/);
    expect(src).toContain('[B-XSTOCK-CORRELATION-COLLECT][ERROR]');
  });

  it('the vts-runner no longer logs config-null twice per cycle', () => {
    const src = repo('server/services/vts-runner.ts');
    expect(src).not.toContain('pair correlation config null at ablation hook');
  });
});

// ── the code's pairs against the table's CHECK ───────────────────────────────────────────────────────────────────────
const MIGRATION = 'drizzle/migrations/2026-12-13-b-vts-replay-gaps-correlation-skip.sql';
const ROLLBACK = 'drizzle/migrations/2026-12-13-b-vts-replay-gaps-correlation-skip-rollback.sql';

function checkPairs(sql: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const re = /\(site = '(\w+)'\s+AND reason IN \(([^)]*)\)\)/g;
  for (let m = re.exec(sql); m; m = re.exec(sql)) {
    for (const r of m[2].matchAll(/'(\w+)'/g)) out.push([m[1], r[1]]);
  }
  return out;
}

describe('the (site, reason) pairs agree between the code and the table', () => {
  it('every pair the code writes is admitted by the CHECK, and the CHECK admits nothing the code never writes', () => {
    const fromCode = SITES.flatMap((s) => callPairs(repo(s.file))).map((p) => p.join(':')).sort();
    const fromCheck = checkPairs(repo(MIGRATION)).map((p) => p.join(':')).sort();
    expect(fromCheck).toHaveLength(10);
    expect(fromCode).toEqual(fromCheck);
  });
  it('the recorder type union covers exactly the reasons the CHECK names', () => {
    const src = repo('server/services/correlation-skip-recorder.ts');
    const union = /export type CorrelationSkipReason =([\s\S]*?);/.exec(src)?.[1] ?? '';
    const typeReasons = [...union.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort();
    const checkReasons = [...new Set(checkPairs(repo(MIGRATION)).map(([, r]) => r))].sort();
    expect(typeReasons).toEqual(checkReasons);
  });
});

describe('migration, rollback, MANIFEST and the B75 registration', () => {
  it('the migration creates the table with the identity the recorder upserts on', () => {
    const sql = repo(MIGRATION);
    expect(sql).toMatch(/CREATE TABLE correlation_skip_daily/);
    expect(sql).toMatch(/CONSTRAINT correlation_skip_daily_uniq UNIQUE \(day_start, site, asset_class, symbol, reason\)/);
    expect(sql).toMatch(/CONSTRAINT correlation_skip_day_chk/);
    expect(sql).toMatch(/SET LOCAL lock_timeout/);
  });
  it('the migration seeds the constant the B75 registration reads, as a jsonb number', () => {
    const sql = repo(MIGRATION);
    expect(sql).toMatch(/'correlation_skip_daily\.hot_retention_days', '90'::jsonb/);
    expect(sql).toMatch(/ON CONFLICT \(module_name, exchange, asset_class, strategy, regime, constant_name\) DO NOTHING/);
  });
  it('the rollback drops the table, the seed and its _migrations row', () => {
    const sql = repo(ROLLBACK);
    expect(sql).toMatch(/DROP TABLE[^;]*correlation_skip_daily/);
    expect(sql).toMatch(/correlation_skip_daily\.hot_retention_days/);
    expect(sql).toMatch(/DELETE FROM _migrations WHERE name = '2026-12-13-b-vts-replay-gaps-correlation-skip\.sql'/);
  });
  it('the forward migration is in the MANIFEST; the rollback is not', () => {
    const lines = repo('drizzle/migrations/MANIFEST.txt').split(/\r?\n/).map((l) => l.trim());
    expect(lines).toContain('2026-12-13-b-vts-replay-gaps-correlation-skip.sql');
    expect(lines).not.toContain('2026-12-13-b-vts-replay-gaps-correlation-skip-rollback.sql');
  });
  it('B75 registers the table archive-then-remove, keyed on day_start and the seeded constant', () => {
    const line = repo('server/scripts/b75-retention-sweep.ts').split('\n').find((l) => l.includes("table: 'correlation_skip_daily'"));
    expect(line).toBeDefined();
    expect(line).toMatch(/timestampColumn: 'day_start'/);
    expect(line).toMatch(/retentionConstantName: 'correlation_skip_daily\.hot_retention_days'/);
    expect(line).toMatch(/archive: true/);
  });
});
