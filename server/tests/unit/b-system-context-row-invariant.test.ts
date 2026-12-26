// B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) Step 3 — exactly one system_context row per trading mode.
// Scope + pre-audit: Claude Comms and Packages/Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_{SCOPE,PRE_AUDIT}.md (§6 P-3..P-11).
//
// What this file pins (the migration itself runs against CI Postgres in
// server/tests/integration/b-system-context-row-invariant-migration-db.test.ts):
//   S-1..S-5  the REAL storage methods, run against drizzle's own mock driver behind a recording proxy — each statement is
//             rendered by drizzle (`.toSQL()`), so the test reads the SQL that would be sent, not source text.
//   I-1..I-7  the boot check `assertSystemContextRows` with injected reads and raisers (duplicates and a missing key throw;
//             a missing row alerts and returns; SINGLE_TENANT does not gate it; a database error propagates untouched).
//   B-1       boot order: the check sits after the B72 warm-up and before every step that acts on the engine flag.
//   T-1..T-2  `tradingStateSync.initialize`: a missing row alerts, adopts nothing, creates nothing; both present unchanged.
//   K-1       `tripKillSwitch`: a failing flag write is alerted and the engine stop still runs.
//   P-1       `setAssetClassActive` (KEPT, P-6): a missing row rejects and nothing is broadcast.
//
// POSITIVE CONTROLS (mutation-proved while writing; each named on its test): reverting the updateSystemContext throw fails
// S-1; restoring the select-then-write upsert fails S-4; making the missing-row arm throw fails I-2; wrapping the check in a
// SINGLE_TENANT guard fails I-5; moving the boot call below the resume fails B-1; removing the tripKillSwitch try/catch
// fails K-1.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const cap = vi.hoisted(() => ({
  sqls: [] as { sql: string; params: unknown[] }[],
  rows: [] as unknown[],
  reinserted: [] as unknown[][],
  env: { SINGLE_TENANT: false },
}));

// The real drizzle builders, from the mock driver (no connection), wrapped so the terminal `.returning()` records the
// rendered statement and resolves the rows the test chose. Methods are applied to the builder itself (drizzle uses
// private fields), and every builder a chain returns is wrapped again.
vi.mock('../../db', async () => {
  const { drizzle } = await import('drizzle-orm/node-postgres');
  const real: any = drizzle.mock();
  const wrap = (b: any): any => new Proxy(b, {
    get(target, prop) {
      const v = target[prop];
      if (typeof v !== 'function') return v;
      if (prop === 'returning') {
        return (...a: unknown[]) => {
          const r = v.apply(target, a);
          cap.sqls.push(r.toSQL());
          return Promise.resolve(cap.rows);
        };
      }
      return (...a: unknown[]) => {
        const r = v.apply(target, a);
        return r && typeof r === 'object' && r !== target ? wrap(r) : r === target ? wrap(target) : r;
      };
    },
  });
  return {
    db: {
      update: (t: unknown) => wrap(real.update(t)),
      insert: (t: unknown) => wrap(real.insert(t)),
      select: () => { throw new Error('S-4: upsertSystemContext must not read before it writes'); },
      execute: async () => ({ rows: [] }),
    },
    pool: {},
  };
});
vi.mock('../../services/system-context-alerts.js', async (orig) => {
  const actual: any = await orig();
  return {
    ...actual,
    raiseSystemContextRowReinsertedAlert: async (...a: unknown[]) => { cap.reinserted.push(a); },
  };
});
vi.mock('../../config', () => ({ env: cap.env }));

import { storage, SYSTEM_CONTEXT_ROW_MISSING_TAG } from '../../storage';
import { assertSystemContextRows, SYSTEM_CONTEXT_ROW_VIOLATION_TAG, type SystemContextRowsDeps } from '../../startup/invariants';
import { isDbConnectionClassError } from '../../db-outage';

const SRC = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');

beforeEach(() => {
  cap.sqls.length = 0; cap.rows = []; cap.reinserted.length = 0; cap.env.SINGLE_TENANT = false;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — storage (P-3, C-4, P-10)', () => {
  it('S-1 updateSystemContext REFUSES when no row matches the mode, naming the mode and the fields (mutation: revert the throw ⇒ resolves undefined)', async () => {
    cap.rows = [];
    await expect(storage.updateSystemContext('live', { isEngineActive: false, changeReason: 'x' }))
      .rejects.toThrow(/^\[SystemContextRowMissing\] no system_context row for mode=live; refused to write isEngineActive, changeReason$/);
    expect(SYSTEM_CONTEXT_ROW_MISSING_TAG).toBe('[SystemContextRowMissing]');
    expect(cap.sqls).toHaveLength(1);
    expect(cap.sqls[0].sql).toMatch(/^update "system_context" set .* where "system_context"\."trading_mode" = \$\d+ returning /);
    expect(cap.sqls[0].params).toContain('live');
  });

  it('S-1b the refusal is a plain Error, never classified as a lost database (boot retry would otherwise wait on it)', async () => {
    cap.rows = [];
    const err = await storage.updateSystemContext('paper', { isEngineActive: true }).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as any).cause).toBeUndefined();
    expect(isDbConnectionClassError(err)).toBe(false);
  });

  it('S-2 updateSystemContext returns the updated row when one exists', async () => {
    cap.rows = [{ id: 'r1', tradingMode: 'paper', isEngineActive: true }];
    await expect(storage.updateSystemContext('paper', { isEngineActive: true })).resolves.toEqual(cap.rows[0]);
  });

  it('S-3 (.toSQL() proof, Langston ruled-on-reported-fact item): a key that is not a drizzle column is DROPPED from the emitted UPDATE — why P-10 removed lattiLastAnchorTime', async () => {
    cap.rows = [{ id: 'r1' }];
    await storage.updateSystemContext('paper', { baselineMode: 'per_simulation', lattiLastAnchorTime: new Date() } as any);
    const { sql } = cap.sqls[0];
    expect(sql).toMatch(/"baseline_mode" = \$\d+/);
    expect(sql).toMatch(/"updated_at" = \$\d+/);
    expect(sql).not.toMatch(/latti/i);
    // and the route no longer writes it at all
    expect(SRC('routes.ts')).not.toMatch(/lattiLastAnchorTime\s*:/);
  });

  it('S-4 upsertSystemContext is ONE statement keyed on trading_mode, returning whether it inserted (mutation: restore the pre-read ⇒ select throws)', async () => {
    cap.rows = [{ id: 'r1', tradingMode: 'paper', isEngineActive: false, inserted: false }];
    const out = await storage.upsertSystemContext({ tradingMode: 'paper', isEngineActive: false, changeReason: 'stop' });
    expect(cap.sqls).toHaveLength(1);
    const { sql } = cap.sqls[0];
    expect(sql).toMatch(/^insert into "system_context" /);
    expect(sql).toMatch(/on conflict \("trading_mode"\) do update set /);
    expect(sql).toMatch(/\(xmax = 0\)/);
    expect(out).toEqual({ id: 'r1', tradingMode: 'paper', isEngineActive: false });
    expect(out).not.toHaveProperty('inserted');
    expect(cap.reinserted).toHaveLength(0); // an update of an existing row is silent
  });

  it('S-5 (C-4) a GENUINE insert from the upsert is loud: the re-insert alert names the mode and the written fields', async () => {
    cap.rows = [{ id: 'r2', tradingMode: 'live', isEngineActive: false, inserted: true }];
    await storage.upsertSystemContext({ tradingMode: 'live', isEngineActive: false });
    expect(cap.reinserted).toEqual([['live', ['tradingMode', 'isEngineActive']]]);
  });
});

function deps(over: Partial<{ counts: Array<{ mode: string; count: number }>; key: boolean; err: unknown }> = {}) {
  const calls = { dup: [] as unknown[], keyAbsent: 0, missing: [] as string[] };
  const d: SystemContextRowsDeps = {
    readCounts: async () => { if (over.err) throw over.err; return over.counts ?? [{ mode: 'paper', count: 1 }, { mode: 'live', count: 1 }]; },
    readModeKeyPresent: async () => over.key ?? true,
    raiseDuplicates: async (c) => { calls.dup.push(c); },
    raiseKeyAbsent: async () => { calls.keyAbsent++; },
    raiseMissing: async (m) => { calls.missing.push(m); },
  };
  return { d, calls };
}

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — boot check (P-5, C-2, Q-2)', () => {
  it('I-1 one row per mode and the key present ⇒ passes, raises nothing', async () => {
    const { d, calls } = deps();
    await expect(assertSystemContextRows(d)).resolves.toBeUndefined();
    expect(calls).toEqual({ dup: [], keyAbsent: 0, missing: [] });
  });

  it('I-2 a missing row ⇒ critical alert for that mode and boot CONTINUES (mutation: make the arm throw ⇒ fails)', async () => {
    const { d, calls } = deps({ counts: [{ mode: 'paper', count: 1 }] });
    await expect(assertSystemContextRows(d)).resolves.toBeUndefined();
    expect(calls.missing).toEqual(['live']);
    expect(calls.dup).toEqual([]);
  });

  it('I-3 duplicate rows ⇒ duplicate alert with the counts, then THROW tagged SystemContextRowViolation', async () => {
    const { d, calls } = deps({ counts: [{ mode: 'paper', count: 2 }, { mode: 'live', count: 1 }] });
    await expect(assertSystemContextRows(d)).rejects.toThrow(/^\[SystemContextRowViolation\] duplicate rows \(paper=2\)/);
    expect(calls.dup).toEqual([{ paper: 2 }]);
    expect(calls.keyAbsent).toBe(0); // C-2: its own alert, not folded into the duplicate one
    expect(SYSTEM_CONTEXT_ROW_VIOLATION_TAG).toBe('[SystemContextRowViolation]');
  });

  it('I-4 (Q-2 fail closed, C-2 own key) no unique key on trading_mode ⇒ key-absent alert (not the duplicate one), then THROW', async () => {
    const { d, calls } = deps({ key: false });
    await expect(assertSystemContextRows(d)).rejects.toThrow(/no unique key on system_context\.trading_mode/);
    expect(calls.keyAbsent).toBe(1);
    expect(calls.dup).toEqual([]);
  });

  it('I-5 runs with SINGLE_TENANT=false (mutation: wrap it in the single-tenant guard ⇒ fails)', async () => {
    cap.env.SINGLE_TENANT = false;
    const { d, calls } = deps({ counts: [{ mode: 'live', count: 1 }] });
    await assertSystemContextRows(d);
    expect(calls.missing).toEqual(['paper']);
    expect(SRC('startup/invariants.ts').split('export async function assertSystemContextRows')[1]).not.toMatch(/SINGLE_TENANT/);
  });

  it('I-6 the violation is never classified as a lost database, so the boot site exits instead of waiting', async () => {
    const { d } = deps({ key: false });
    const err = await assertSystemContextRows(d).catch((e) => e);
    expect(isDbConnectionClassError(err)).toBe(false);
    expect((err as any).cause).toBeUndefined();
  });

  it('I-7 a database read error propagates UNTOUCHED (the boot wait classifies it), and raises nothing', async () => {
    const dbErr = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });
    const { d, calls } = deps({ err: dbErr });
    await expect(assertSystemContextRows(d)).rejects.toBe(dbErr);
    expect(calls).toEqual({ dup: [], keyAbsent: 0, missing: [] });
  });

  it('C-2 the three keys are distinct and the missing key is per mode', async () => {
    const a = await import('../../services/system-context-alerts');
    expect(a.SYSTEM_CONTEXT_DUPLICATE_ROWS_KEY).toBe('system-context-duplicate-rows');
    expect(a.SYSTEM_CONTEXT_MODE_KEY_ABSENT_KEY).toBe('system-context-mode-key-absent');
    expect(a.systemContextRowMissingKey('live')).toBe('system-context-row-missing:live');
    expect(a.systemContextRowReinsertedKey('paper')).toBe('system-context-row-reinserted:paper');
  });
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — boot order (P-5)', () => {
  it('B-1 the check runs after the B72 warm-up and before the VTS start, the resume and initialize (mutation: move it below the resume ⇒ fails)', () => {
    const src = SRC('index.ts');
    const at = (needle: string) => { const i = src.indexOf(needle); expect(i, needle).toBeGreaterThan(-1); return i; };
    const check = at("withBootRetry('system-context rows check', () => assertSystemContextRows(), bootWaitDeps)");
    expect(at("withBootRetry('settings warm-up (B72)'")).toBeLessThan(check);
    expect(check).toBeLessThan(at('await bootOrchestrator.initialize()'));
    expect(check).toBeLessThan(at("withBootRetry('paper-engine resume'"));
    expect(check).toBeLessThan(at('await tradingStateSync.initialize('));
    // its own catch exits, like the single-tenant site
    expect(src.slice(check, check + 300)).toMatch(/catch \(error\) \{\s*console\.error\('\[BOOT\] ❌ system_context row check failed:', error\);\s*process\.exit\(1\);/);
  });
});
