import { describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import type pg from 'pg';
import { attachPoolInstrument, subscribePoolFlush, isAcquireTimeout, ACQUIRE_TIMEOUT_MESSAGE, type PoolFlushRecord } from '../../db-pool-instrument.js';
import { attachPoolGuards, subscribeCheckedOutClientErrors } from '../../db-pool-guards.js';
import {
  evaluateWaitLevel, nextIdleState, parseIdleRow, evaluateRestart, raiseIncident, startDbPoolAlerts,
  RESTART_PREFIX, RESTART_BLIND_KEY, IDLE_IN_TX_POLL_MS, IDLE_IN_TX_BOUND_S, ACTOR, type AlertDeps, type RestartInputs,
  parseUnencryptedRows, UNENCRYPTED_PREFIX, UNENCRYPTED_BLIND_KEY, type UnencryptedRead,
  classifyDbError, UNREACH_FIRE_N, UNREACH_CLEAR_M, UNREACH_PREFIX, UNREACH_BLIND_KEY, UNREACH_BLIND_STALE_MS, UNREACH_BLIND_POLL_MS,
} from '../../db-pool-alerts.js';
import { publishProbe, subscribeProbe, lastProbe, type ProbeResult } from '../../db-reachability-probe.js';
import { ALERT_ACTORS } from '../../services/system-alerts.js';

// B-DB-POOL-GUARD P4 (#1239, increment 3b r2): the OBJ-5 pages. Pure evaluators first, then the wiring through a
// stand-in pool and fake alert deps (mint once, no re-mint while open, the clear edge, the blind keys).

const MIN = 60_000;
const rec = (startMin: number, endMin: number, o: Partial<PoolFlushRecord> = {}): PoolFlushRecord => ({
  label: 'p', startWallMs: startMin * MIN, endWallMs: endMin * MIN, checkouts: 10, waitsOver1s: 0, waitsOver5s: 0,
  acquireTimeouts: 0, maxWaitMs: 0, maxWaitSite: '-', open: 1, total: 3, idle: 2, waiting: 0, ...o,
});

describe('OBJ-5(a) — the wait LEVEL, windowed by covered time', () => {
  it('fires at 3 waits over 1 s inside 5 minutes, not at 2 (the measured worst window held 2)', () => {
    const two = [rec(0, 1, { waitsOver1s: 1 }), rec(1, 2, { waitsOver1s: 1 })];
    expect(evaluateWaitLevel(two, 2 * MIN).fire).toBe(false);
    const three = [...two, rec(2, 3, { waitsOver1s: 1, maxWaitMs: 1400, maxWaitSite: 'x' })];
    const v = evaluateWaitLevel(three, 3 * MIN);
    expect(v.fire).toBe(true);
    expect(v.window).toMatchObject({ waitsOver1s: 3, maxWaitMs: 1400, maxWaitSite: 'x' });
  });
  it('fires on ONE wait over 5 s', () => {
    expect(evaluateWaitLevel([rec(0, 1, { waitsOver5s: 1, waitsOver1s: 1 })], MIN).fire).toBe(true);
  });
  it('selects records by their covered interval, not by counting lines (an irregular flush gap)', () => {
    // three waits, but the first record ENDED more than 5 min ago, so only two are in the window
    const rs = [rec(0, 1, { waitsOver1s: 1 }), rec(5.5, 6.5, { waitsOver1s: 1 }), rec(6.5, 7, { waitsOver1s: 1 })];
    expect(evaluateWaitLevel(rs, 7 * MIN).fire).toBe(false);
  });
  it('clears only after 10 minutes of COVERED time at zero', () => {
    const quiet = Array.from({ length: 10 }, (_, i) => rec(i, i + 1));
    expect(evaluateWaitLevel(quiet, 10 * MIN).clear).toBe(true);
    expect(evaluateWaitLevel(quiet.slice(1), 10 * MIN).clear).toBe(false); // only 9 minutes covered
    const noisy = quiet.map((r, i) => (i === 3 ? { ...r, waitsOver1s: 1 } : r));
    expect(evaluateWaitLevel(noisy, 10 * MIN).clear).toBe(false);
  });
});

describe('OBJ-5(b) — the idle-in-transaction sampler', () => {
  it('samples at most every 25 s: period <= kill (60 s) - bound (30 s) (Langston C1)', () => {
    expect(IDLE_IN_TX_POLL_MS).toBeLessThanOrEqual((60 - IDLE_IN_TX_BOUND_S) * 1000);
  });
  it('fires on one, clears only after two consecutive zero reads; a failed read is BLIND, never a zero', () => {
    expect(nextIdleState(0, { ok: true, n: 1, maxS: 40 })).toMatchObject({ fire: true, clear: false, zeroRun: 0 });
    const a = nextIdleState(0, { ok: true, n: 0, maxS: 0 });
    expect(a).toMatchObject({ clear: false, zeroRun: 1 });
    expect(nextIdleState(a.zeroRun, { ok: true, n: 0, maxS: 0 })).toMatchObject({ clear: true, zeroRun: 2 });
    expect(nextIdleState(1, { ok: false, error: 'x' })).toMatchObject({ blind: true, clear: false, zeroRun: 0 });
  });
  it('a malformed or empty result reads as a failure, not as zero', () => {
    expect(parseIdleRow([])).toMatchObject({ ok: false });
    expect(parseIdleRow([{ n: 'x', max_s: 1 }])).toMatchObject({ ok: false });
    expect(parseIdleRow([{ n: 0, max_s: 0 }])).toEqual({ ok: true, n: 0, maxS: 0 });
  });
});

const base = (o: Partial<RestartInputs> = {}): RestartInputs => ({
  liveRestartTime: '682', recordText: 'sha=aaa\nrestart_time=682\n',
  lock: { exists: false, pid: null, holder: null, since: null, sha: null },
  pidAlive: () => false, liveDeployProcess: false, repoHead: 'aaa', ...o,
});

describe('OBJ-5(c) — the restart comparator', () => {
  it('match, HIGHER (with the delta) and LOWER', () => {
    expect(evaluateRestart(base())).toEqual({ kind: 'match', live: 682 });
    expect(evaluateRestart(base({ liveRestartTime: '684' }))).toMatchObject({ kind: 'mismatch', direction: 'HIGHER', live: 684, record: 682 });
    expect(evaluateRestart(base({ liveRestartTime: '3' }))).toMatchObject({ kind: 'mismatch', direction: 'LOWER' });
  });
  it('the record\'s LAST restart_time is read (the record appends)', () => {
    expect(evaluateRestart(base({ recordText: 'restart_time=1\nsha=x\nrestart_time=682\n' }))).toMatchObject({ kind: 'match' });
  });
  it('a live-pid lock SUPPRESSES; a dead-pid lock does NOT (SIGKILL skips the trap)', () => {
    const lock = { exists: true, pid: 99, holder: 'cc-a', since: 't', sha: 's' };
    expect(evaluateRestart(base({ liveRestartTime: '684', lock, pidAlive: () => true })).kind).toBe('suppress');
    expect(evaluateRestart(base({ liveRestartTime: '684', lock, pidAlive: () => false })).kind).toBe('mismatch');
  });
  it('an unreadable pid SUPPRESSES only while a dt-deploy process runs, otherwise reads BLIND — no clock (Langston)', () => {
    const lock = { exists: true, pid: null, holder: 'cc-a', since: '2026-11-07T18:00:00Z', sha: 's' };
    expect(evaluateRestart(base({ lock, liveDeployProcess: true })).kind).toBe('suppress');
    const v = evaluateRestart(base({ lock, liveDeployProcess: false }));
    expect(v.kind).toBe('blind');
    expect((v as { why: string }).why).toMatch(/holder=cc-a.*since=2026-11-07T18:00:00Z/);
  });
  it('every silent input reads BLIND: a non-numeric record (`unknown`), a missing record, no live count', () => {
    expect(evaluateRestart(base({ recordText: 'restart_time=unknown\n' })).kind).toBe('blind');
    expect(evaluateRestart(base({ recordText: null })).kind).toBe('blind');
    expect(evaluateRestart(base({ liveRestartTime: undefined })).kind).toBe('blind');
  });
});

describe('the incident helper', () => {
  const deps = (open: { id: string } | null, mergeResult: unknown): AlertDeps & { minted: string[] } => {
    const minted: string[] = [];
    return {
      minted,
      addAlert: async (o) => { minted.push(o.dedupe_key); return { id: 'n' }; },
      resolveByKey: async () => [], resolveByPrefix: async () => [],
      openRow: () => open, openRowsByPrefix: () => [], merge: async () => mergeResult,
    };
  };
  it('merges into an open row', async () => {
    const d = deps({ id: 'r1' }, { ok: true });
    expect(await raiseIncident(d, 'k', 'warning', 't', 'b', 1, 'now')).toBe('merged');
    expect(d.minted).toEqual([]);
  });
  it('MINTS when the merge finds no open row (mergeAlertMetadata returns null on a resolved row — Langston cond. 1)', async () => {
    const d = deps({ id: 'r1' }, null);
    expect(await raiseIncident(d, 'k', 'warning', 't', 'b', 1, 'now')).toBe('minted');
    expect(d.minted).toEqual(['k']);
  });
});

// ── the wiring, through a stand-in pool ──────────────────────────────────────────────────────────────────────────
class FakeClient extends EventEmitter {
  constructor(private pool: FakePool) { super(); }
  release() { this.pool.emit('release', undefined, this); }
}
class FakePool extends EventEmitter {
  failNext: Error | null = null;
  totalCount = 1; idleCount = 1; waitingCount = 0;
  connect(cb?: (err: Error | undefined, client?: FakeClient) => void) {
    if (this.failNext) { const e = this.failNext; this.failNext = null; if (cb) { cb(e); return undefined; } return Promise.reject(e); }
    const client = new FakeClient(this);
    this.emit('connect', client); this.emit('acquire', client);
    if (cb) { cb(undefined, client); return undefined; }
    return Promise.resolve(client);
  }
  query() { return Promise.resolve({ rows: [] }); }
}

// `fired` models the dispatcher's promotion stamp (fired_at). Seeded rows and, by default, minted rows count as promoted,
// so the clear edges below test the evaluators; `memDeps({ promote: false })` mints UNPROMOTED rows for the deferral.
type MemRow = { id: string; open: boolean; metadata: Record<string, unknown>; fired?: boolean };
function memDeps(opt: { promote?: boolean } = {}): AlertDeps & { rows: Map<string, MemRow>; log: string[] } {
  const rows = new Map<string, MemRow>();
  const log: string[] = [];
  let n = 0;
  return {
    rows, log,
    addAlert: async (o) => {
      const cur = rows.get(o.dedupe_key);
      if (cur?.open) return { id: cur.id }; // the non-terminal dedupe
      const row = { id: `id${++n}`, open: true, metadata: o.metadata ?? {}, fired: opt.promote ?? true };
      rows.set(o.dedupe_key, row); log.push(`mint ${o.dedupe_key}`);
      return { id: row.id };
    },
    resolveByKey: async (key) => { const r = rows.get(key); if (r?.open) { r.open = false; log.push(`resolve ${key}`); return [r.id]; } return []; },
    resolveByPrefix: async (prefix, exclude) => {
      const out: string[] = [];
      for (const [k, r] of rows) if (k.startsWith(prefix) && !exclude.has(k) && r.open) { r.open = false; log.push(`resolve ${k}`); out.push(r.id); }
      return out;
    },
    openRow: (key) => { const r = rows.get(key); return r?.open ? { id: r.id, metadata: r.metadata, fired_at: r.fired === false ? null : 'promoted' } : null; },
    openRowsByPrefix: (prefix) => [...rows].filter(([k, r]) => k.startsWith(prefix) && r.open).map(([k, r]) => ({ dedupe_key: k, fired_at: r.fired === false ? null : 'promoted' })),
    merge: async (id, patch) => { for (const r of rows.values()) if (r.id === id && r.open) { r.metadata = patch(r.metadata); return r; } return null; },
  };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('the wiring', () => {
  it('subscribing to a pool that was never instrumented or guarded THROWS (Langston C5)', () => {
    expect(() => subscribePoolFlush('never-attached', () => {})).toThrow(/not instrumented/);
    expect(() => subscribeCheckedOutClientErrors('never-attached', () => {})).toThrow(/not guarded/);
  });

  it('the acquire-timeout literal is pg-pool 3.7.0\'s own text, matched exactly', () => {
    const src = fs.readFileSync(path.join(__dirname, '../../../node_modules/pg-pool/index.js'), 'utf8');
    expect(src).toContain(`new Error('${ACQUIRE_TIMEOUT_MESSAGE}')`);
    expect(isAcquireTimeout(new Error(ACQUIRE_TIMEOUT_MESSAGE))).toBe(true);
    expect(isAcquireTimeout(new Error(`${ACQUIRE_TIMEOUT_MESSAGE} (wrapped)`))).toBe(false);
  });

  it('a rejected acquire is counted, reaches the flush record, and mints ONE incident; a second merges', async () => {
    const pool = new FakePool();
    const inst = attachPoolInstrument(pool as unknown as pg.Pool, 'w1', { log: () => {}, intervalMs: 3_600_000 });
    attachPoolGuards(pool as unknown as pg.Pool, 'w1');
    inst.stop();
    const d = memDeps();
    const mon = startDbPoolAlerts({ label: 'w1', deps: d, flushIntervalMs: 3_600_000 });
    pool.failNext = new Error(ACQUIRE_TIMEOUT_MESSAGE);
    await expect((pool as unknown as pg.Pool).connect()).rejects.toThrow(ACQUIRE_TIMEOUT_MESSAGE);
    inst.flush(); await tick(); await tick();
    expect(d.log).toEqual(['mint db-pool-acquire-timeout:w1']);
    pool.failNext = new Error(ACQUIRE_TIMEOUT_MESSAGE);
    await expect((pool as unknown as pg.Pool).connect()).rejects.toThrow();
    inst.flush(); await tick(); await tick();
    expect(d.log).toEqual(['mint db-pool-acquire-timeout:w1']); // merged, not re-minted
    expect(d.rows.get('db-pool-acquire-timeout:w1')!.metadata.count).toBe(2);
    mon.stop();
  });

  it('the CALLBACK connect path (pg-pool query() at index.js:399, i.e. every drizzle query) counts an acquire timeout too (Langston C-2)', async () => {
    const pool = new FakePool();
    const inst = attachPoolInstrument(pool as unknown as pg.Pool, 'w1cb', { log: () => {}, intervalMs: 3_600_000 });
    attachPoolGuards(pool as unknown as pg.Pool, 'w1cb');
    inst.stop();
    const d = memDeps();
    const mon = startDbPoolAlerts({ label: 'w1cb', deps: d, flushIntervalMs: 3_600_000 });
    pool.failNext = new Error(ACQUIRE_TIMEOUT_MESSAGE);
    const got = await new Promise<Error | undefined>((res) => { (pool as unknown as { connect: (cb: (e?: Error) => void) => void }).connect((e) => res(e)); });
    expect(got?.message).toBe(ACQUIRE_TIMEOUT_MESSAGE); // the caller still receives the error unchanged
    pool.failNext = new Error('some other connect error');
    await new Promise<void>((res) => { (pool as unknown as { connect: (cb: (e?: Error) => void) => void }).connect(() => res()); });
    inst.flush(); await tick(); await tick();
    expect(d.log).toEqual(['mint db-pool-acquire-timeout:w1cb']);
    expect(d.rows.get('db-pool-acquire-timeout:w1cb')!.metadata.count).toBe(1); // the other error is not counted
    mon.stop();
  });

  it('the wait blind key RE-MINTS after a person resolves it while the monitor is still blind (Langston C-1)', async () => {
    vi.useFakeTimers();
    try {
      const pool = new FakePool();
      const inst = attachPoolInstrument(pool as unknown as pg.Pool, 'wb', { log: () => {}, intervalMs: 3_600_000 });
      attachPoolGuards(pool as unknown as pg.Pool, 'wb');
      inst.stop();
      const d = memDeps();
      const mon = startDbPoolAlerts({ label: 'wb', deps: d, flushIntervalMs: 1_000 });
      await vi.advanceTimersByTimeAsync(4_100); // > 3 intervals with no flush
      expect(d.log.filter((l) => l === 'mint db-pool-wait:blind')).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(2_000); // still blind, row open: no second mint (addAlert's dedupe)
      expect(d.log.filter((l) => l === 'mint db-pool-wait:blind')).toHaveLength(1);
      d.rows.get('db-pool-wait:blind')!.open = false; // a person resolves it while still blind
      await vi.advanceTimersByTimeAsync(1_000);
      expect(d.log.filter((l) => l === 'mint db-pool-wait:blind')).toHaveLength(2);
      await mon.onFlush(rec(0, 1, { label: 'wb' })); // a flush arrives: the blind row clears
      expect(d.log).toContain('resolve db-pool-wait:blind');
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  it('the wait level mints once, does not re-mint while open, and clears at the edge', async () => {
    const pool = new FakePool();
    const inst = attachPoolInstrument(pool as unknown as pg.Pool, 'w2', { log: () => {}, intervalMs: 3_600_000 });
    attachPoolGuards(pool as unknown as pg.Pool, 'w2');
    inst.stop();
    const d = memDeps();
    const mon = startDbPoolAlerts({ label: 'w2', deps: d, flushIntervalMs: 3_600_000 });
    await mon.onFlush(rec(0, 1, { label: 'w2', waitsOver5s: 1, waitsOver1s: 1 }));
    await mon.onFlush(rec(1, 2, { label: 'w2', waitsOver5s: 1, waitsOver1s: 1 }));
    expect(d.log.filter((l) => l.startsWith('mint db-pool-wait:w2'))).toHaveLength(1);
    for (let i = 2; i < 13; i++) await mon.onFlush(rec(i, i + 1, { label: 'w2' }));
    expect(d.log).toContain('resolve db-pool-wait:w2');
    mon.stop();
  });

  it('25P03 on a checked-out client mints the incident; the code=none follow-on is NOT counted (no 2:1)', async () => {
    const pool = new FakePool();
    attachPoolGuards(pool as unknown as pg.Pool, 'w3');
    attachPoolInstrument(pool as unknown as pg.Pool, 'w3', { log: () => {}, intervalMs: 3_600_000 }).stop();
    const d = memDeps();
    const mon = startDbPoolAlerts({ label: 'w3', deps: d, flushIntervalMs: 3_600_000 });
    const client = await (pool as unknown as { connect: () => Promise<FakeClient> }).connect();
    const err = (msg: string, code?: string) => Object.assign(new Error(msg), code ? { code } : {});
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    client.emit('error', err('terminating connection due to idle-in-transaction timeout', '25P03'));
    client.emit('error', err('Connection terminated unexpectedly'));
    spy.mockRestore();
    await tick(); await tick();
    expect(d.log).toEqual(['mint db-pool-idle-in-tx-ended:w3']);
    const body = d.rows.get('db-pool-idle-in-tx-ended:w3');
    expect(body!.metadata.count).toBe(1);
    mon.stop();
  });

  it('the restart family: two crash rows, then one deploy resolves BOTH, never the blind key (Langston C2)', async () => {
    const pool = new FakePool();
    attachPoolInstrument(pool as unknown as pg.Pool, 'w4', { log: () => {}, intervalMs: 3_600_000 }).stop();
    attachPoolGuards(pool as unknown as pg.Pool, 'w4');
    const d = memDeps();
    d.rows.set(`${RESTART_PREFIX}683`, { id: 'a', open: true, metadata: {} });
    d.rows.set(`${RESTART_PREFIX}684`, { id: 'b', open: true, metadata: {} });
    d.rows.set(RESTART_BLIND_KEY, { id: 'c', open: true, metadata: {} });
    let inputs = base({ liveRestartTime: '684' });
    vi.useFakeTimers();
    const mon = startDbPoolAlerts({ label: 'w4', deps: d, flushIntervalMs: 3_600_000, restartInputs: () => inputs });
    inputs = base({ liveRestartTime: '684', recordText: 'sha=aaa\nrestart_time=684\n' }); // the next dt-deploy recorded 684
    await vi.advanceTimersByTimeAsync(MIN + 10);
    vi.useRealTimers();
    expect(d.rows.get(`${RESTART_PREFIX}683`)!.open).toBe(false);
    expect(d.rows.get(`${RESTART_PREFIX}684`)!.open).toBe(false);
    expect(d.log).toContain(`resolve ${RESTART_BLIND_KEY}`); // the blind key clears on a READABLE decision, separately
    mon.stop();
  });

  it('a self-clearing level does NOT resolve until the dispatcher has promoted its row, then resolves on the next clean pass (Step-7 fold)', async () => {
    vi.useFakeTimers();
    try {
      const pool = new FakePool();
      attachPoolInstrument(pool as unknown as pg.Pool, 'wd', { log: () => {}, intervalMs: 3_600_000 }).stop();
      attachPoolGuards(pool as unknown as pg.Pool, 'wd');
      const d = memDeps({ promote: false });
      const logs: string[] = [];
      let read: { ok: true; n: number; maxS: number } = { ok: true, n: 1, maxS: 35 };
      const mon = startDbPoolAlerts({ label: 'wd', deps: d, flushIntervalMs: 3_600_000, idleRead: async () => read, log: (l) => logs.push(l) });
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.log).toEqual(['mint db-pool-idle-in-tx:wd']);
      read = { ok: true, n: 0, maxS: 0 };
      await vi.advanceTimersByTimeAsync(4 * IDLE_IN_TX_POLL_MS); // four clean reads: clear is due from the 2nd
      expect(d.rows.get('db-pool-idle-in-tx:wd')!.open).toBe(true); // ...but the row is not promoted: deferred
      expect(logs.filter((l) => l.includes('resolve deferred'))).toHaveLength(1); // said once, not every pass
      d.rows.get('db-pool-idle-in-tx:wd')!.fired = true; // the dispatcher tick promotes it
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get('db-pool-idle-in-tx:wd')!.open).toBe(false);
      expect(d.log).toEqual(['mint db-pool-idle-in-tx:wd', 'resolve db-pool-idle-in-tx:wd']);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  it('a level re-firing into its pending row MERGES (fires, last_at, the running max) and never mints a second row (Langston condition 2)', async () => {
    vi.useFakeTimers();
    try {
      const pool = new FakePool();
      attachPoolInstrument(pool as unknown as pg.Pool, 'wm', { log: () => {}, intervalMs: 3_600_000 }).stop();
      attachPoolGuards(pool as unknown as pg.Pool, 'wm');
      const d = memDeps({ promote: false });
      let read: { ok: true; n: number; maxS: number } = { ok: true, n: 1, maxS: 35 };
      const mon = startDbPoolAlerts({ label: 'wm', deps: d, flushIntervalMs: 3_600_000, idleRead: async () => read, log: () => {} });
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      read = { ok: true, n: 0, maxS: 0 };
      await vi.advanceTimersByTimeAsync(3 * IDLE_IN_TX_POLL_MS); // clear due, deferred (unpromoted)
      read = { ok: true, n: 2, maxS: 52 }; // a second, bigger leak while the first row waits
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      read = { ok: true, n: 1, maxS: 40 }; // a smaller one does not lower the worst
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      const row = d.rows.get('db-pool-idle-in-tx:wm')!;
      expect(d.log).toEqual(['mint db-pool-idle-in-tx:wm']);
      expect(row.metadata).toMatchObject({ fires: 3, n: 2, max_s: 52 });
      expect(row.metadata.first_at).toBeDefined();
      expect(row.metadata.last_at).toBeDefined();
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  it('the wait level defers its clear too, and merges a later window\'s worst into the open row', async () => {
    const pool = new FakePool();
    attachPoolInstrument(pool as unknown as pg.Pool, 'ww', { log: () => {}, intervalMs: 3_600_000 }).stop();
    attachPoolGuards(pool as unknown as pg.Pool, 'ww');
    const d = memDeps({ promote: false });
    const mon = startDbPoolAlerts({ label: 'ww', deps: d, flushIntervalMs: 3_600_000, log: () => {} });
    await mon.onFlush(rec(0, 1, { label: 'ww', waitsOver5s: 1, waitsOver1s: 1, maxWaitMs: 6_000, maxWaitSite: 'a' }));
    await mon.onFlush(rec(1, 2, { label: 'ww', waitsOver5s: 1, waitsOver1s: 1, maxWaitMs: 9_000, maxWaitSite: 'b' }));
    for (let i = 2; i < 14; i++) await mon.onFlush(rec(i, i + 1, { label: 'ww' }));
    const row = d.rows.get('db-pool-wait:ww')!;
    expect(row.open).toBe(true); // clear due (10 covered quiet minutes), deferred: unpromoted
    // fires 6: the 5 s waits ending at minutes 1-2 stay inside the 5-minute window through the flush ending at minute 6
    expect(row.metadata).toMatchObject({ fires: 6, waitsOver5s: 2, maxWaitMs: 9_000, maxWaitSite: 'b' });
    expect(row.metadata.fromWallMs).toBe(1 * MIN); // C3: the LAST fire's 5-min window (flush ending min 6), not the first mint's start (0)
    row.fired = true;
    await mon.onFlush(rec(14, 15, { label: 'ww' }));
    expect(row.open).toBe(false);
    expect(d.log.filter((l) => l.startsWith('mint'))).toHaveLength(1);
    mon.stop();
  });

  it('the restart family clear SKIPS an unpromoted row, and resolves it at the next poll once promoted (Langston C2)', async () => {
    const pool = new FakePool();
    attachPoolInstrument(pool as unknown as pg.Pool, 'w5', { log: () => {}, intervalMs: 3_600_000 }).stop();
    attachPoolGuards(pool as unknown as pg.Pool, 'w5');
    const d = memDeps();
    d.rows.set(`${RESTART_PREFIX}684`, { id: 'a', open: true, metadata: {} }); // promoted (sent)
    d.rows.set(`${RESTART_PREFIX}685`, { id: 'b', open: true, metadata: {}, fired: false }); // crash, then a quick deploy
    const inputs = base({ liveRestartTime: '686', recordText: 'sha=aaa\nrestart_time=686\n' });
    vi.useFakeTimers();
    try {
      const mon = startDbPoolAlerts({ label: 'w5', deps: d, flushIntervalMs: 3_600_000, restartInputs: () => inputs, log: () => {} });
      await vi.advanceTimersByTimeAsync(MIN + 10); // the boot read: match
      expect(d.rows.get(`${RESTART_PREFIX}684`)!.open).toBe(false);
      expect(d.rows.get(`${RESTART_PREFIX}685`)!.open).toBe(true); // not erased unsent
      d.rows.get(`${RESTART_PREFIX}685`)!.fired = true; // the dispatcher tick promotes it
      await vi.advanceTimersByTimeAsync(5 * MIN);
      expect(d.rows.get(`${RESTART_PREFIX}685`)!.open).toBe(false);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  it('the machine actor is in the one canonical table', () => {
    expect(ALERT_ACTORS.some((a) => a.value === ACTOR && a.tag === 'machine')).toBe(true);
  });
});


describe('B-DB-APP-TLS — (d) unencrypted app connections (KD-100; Langston C-2, T-J1, T-C1..T-C4)', () => {
  it('parseUnencryptedRows: zero rows is a clean read; malformed rows are blind, never a silent zero', () => {
    expect(parseUnencryptedRows([])).toEqual({ ok: true, apps: {} });
    expect(parseUnencryptedRows([{ app: 'dawntrader_main', n: 5 }, { app: '(unnamed)', n: 1 }]))
      .toEqual({ ok: true, apps: { dawntrader_main: 5, '(unnamed)': 1 } });
    expect(parseUnencryptedRows([{ app: '', n: 1 }]).ok).toBe(false);
    expect(parseUnencryptedRows([{ app: 'x', n: 0 }]).ok).toBe(false);
    expect(parseUnencryptedRows(null).ok).toBe(false);
  });

  const run = (d: ReturnType<typeof memDeps>, readRef: { v: UnencryptedRead | { ok: false; error: string } }) =>
    startDbPoolAlerts({ label: 'wd', deps: d, flushIntervalMs: 3_600_000, unencryptedRead: async () => readRef.v, log: () => {} });

  // MUTATION: drop the per-app raise and this fails.
  it('pages ONE row per application_name, keyed under the family prefix', async () => {
    vi.useFakeTimers();
    try {
      const d = memDeps();
      const ref = { v: { ok: true, apps: { dawntrader_main: 5, '(unnamed)': 1 } } as UnencryptedRead };
      const mon = run(d, ref);
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.log.sort()).toEqual([`mint ${UNENCRYPTED_PREFIX}(unnamed)`, `mint ${UNENCRYPTED_PREFIX}dawntrader_main`]);
      await vi.advanceTimersByTimeAsync(2 * IDLE_IN_TX_POLL_MS);   // still unencrypted: folds, never a second row
      expect(d.log).toHaveLength(2);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.metadata.fires).toBe(3);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  // T-J1. MUTATION: resolve on the first clean read (drop the two-read run) and this fails.
  it('clears after TWO reads without the app, and never before the dispatcher has promoted the row', async () => {
    vi.useFakeTimers();
    try {
      const d = memDeps({ promote: false });
      const ref = { v: { ok: true, apps: { dawntrader_main: 2 } } as UnencryptedRead };
      const mon = run(d, ref);
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      ref.v = { ok: true, apps: {} };
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(true);   // one clean read: not yet
      await vi.advanceTimersByTimeAsync(2 * IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(true);   // due, but unpromoted: deferred
      d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.fired = true;
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(false);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  // T-J1, the threshold on its own (a PROMOTED row, so the deferral cannot mask it). MUTATION: clear on the first
  // clean read and this fails.
  it('a promoted row survives ONE clean read and clears on the SECOND', async () => {
    vi.useFakeTimers();
    try {
      const d = memDeps();
      const ref = { v: { ok: true, apps: { dawntrader_main: 2 } } as UnencryptedRead };
      const mon = run(d, ref);
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      ref.v = { ok: true, apps: {} };
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(true);
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(false);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  // T-C1: rows left open by the PREVIOUS process (the TLS switch is a restart). MUTATION: drop the prefix seeding and
  // this fails — nothing in the new process would ever know the old rows exist.
  it('a row opened by an earlier process is seeded from the prefix and clears once the app is encrypted', async () => {
    vi.useFakeTimers();
    try {
      const d = memDeps();
      d.rows.set(`${UNENCRYPTED_PREFIX}dawntrader_pool_monitor`, { id: 'old1', open: true, metadata: {}, fired: true });
      const ref = { v: { ok: true, apps: {} } as UnencryptedRead };
      const mon = run(d, ref);
      await vi.advanceTimersByTimeAsync(2 * IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_pool_monitor`)!.open).toBe(false);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });

  // MUTATION: treat a failed read as a clean one and this fails (a blind monitor must page, never go quiet).
  it('a failed read pages the BLIND key (outside the family prefix) and clears neither family row', async () => {
    vi.useFakeTimers();
    try {
      const d = memDeps();
      const ref = { v: { ok: true, apps: { dawntrader_main: 1 } } as UnencryptedRead | { ok: false; error: string } };
      const mon = run(d, ref);
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      ref.v = { ok: false, error: 'connection refused' };
      await vi.advanceTimersByTimeAsync(3 * IDLE_IN_TX_POLL_MS);
      expect(UNENCRYPTED_BLIND_KEY.startsWith(UNENCRYPTED_PREFIX)).toBe(false);
      expect(d.rows.get(UNENCRYPTED_BLIND_KEY)!.open).toBe(true);
      expect(d.rows.get(`${UNENCRYPTED_PREFIX}dawntrader_main`)!.open).toBe(true);   // blind is not clean
      ref.v = { ok: true, apps: { dawntrader_main: 1 } };
      await vi.advanceTimersByTimeAsync(IDLE_IN_TX_POLL_MS);
      expect(d.rows.get(UNENCRYPTED_BLIND_KEY)!.open).toBe(false);
      mon.stop();
    } finally { vi.useRealTimers(); }
  });
});

// ═══ B-DB-REACHABILITY-ALERT (#1217) — (e) the database is not answering. Langston r3 PROCEED 1578369340648980562,
// conditions C-1 (additive fold), C-2 (the 25 s gate before EVERY openRow), C-3 (pre-audit cites). P-7 test list.
describe('B-DB-REACHABILITY-ALERT — (e) db-unreachable (#1217)', () => {
  const BEAT = 5_000;
  const refused = () => Object.assign(new Error('connect ECONNREFUSED 10.0.0.1:5432'), { code: 'ECONNREFUSED' });
  const acq = () => new Error(ACQUIRE_TIMEOUT_MESSAGE);
  let seq = 0;
  function harness(o: { last?: ProbeResult | null; disabled?: boolean; deps?: ReturnType<typeof memDeps>; seed?: (key: string, d: ReturnType<typeof memDeps>) => void } = {}) {
    const label = `u${++seq}`;
    const pool = new FakePool();
    attachPoolInstrument(pool as unknown as pg.Pool, label, { log: () => {}, intervalMs: 3_600_000 }).stop();
    attachPoolGuards(pool as unknown as pg.Pool, label);
    let cb: ((r: ProbeResult) => void) | null = null;
    const d = o.deps ?? memDeps();
    const key = `${UNREACH_PREFIX}${label}`;
    o.seed?.(key, d);
    const logs: string[] = [];
    const mon = startDbPoolAlerts({ label, deps: d, flushIntervalMs: 3_600_000, log: (l) => logs.push(l),
      probe: { subscribe: (fn) => { cb = fn; return () => { cb = null; }; }, last: () => o.last ?? null, disabled: () => o.disabled ?? false } });
    let at = Date.now();
    const emit = (r: ProbeResult) => cb?.(r);
    const beat = async (r: { ok: true; queryMs?: number } | { ok: false; error: unknown }, advance = BEAT) => {
      at = Math.max(at + 1, Date.now());
      emit(r.ok ? { ok: true, queryMs: r.queryMs ?? 3, at } : { ok: false, error: r.error, at });
      await vi.advanceTimersByTimeAsync(advance);
      return at;
    };
    const fails = async (n: number, err: () => unknown = refused) => { const ats: number[] = []; for (let i = 0; i < n; i++) ats.push(await beat({ ok: false, error: err() })); return ats; };
    const oks = async (n: number, advance = BEAT) => { const ats: number[] = []; for (let i = 0; i < n; i++) ats.push(await beat({ ok: true }, advance)); return ats; };
    return { label, key, d, mon, emit, beat, fails, oks, logs, subscribed: () => cb !== null };
  }
  const withFake = (fn: () => Promise<void>) => async () => { vi.useFakeTimers(); try { await fn(); } finally { vi.useRealTimers(); } };

  // MUTATION (N-1 / N+1 / '>=' in place of '===' on the fire edge): each moves or multiplies the mint and fails here.
  it('N-1 counted failures raise nothing; the Nth raises ONE critical row; N+k never mints a second', withFake(async () => {
    const h = harness();
    const ats = await h.fails(UNREACH_FIRE_N - 1);
    expect(h.d.rows.has(h.key)).toBe(false);
    ats.push(...await h.fails(1));
    const row = h.d.rows.get(h.key)!;
    expect(row.open).toBe(true);
    expect(row.metadata).toMatchObject({ source: 'db-pool-alerts', error_class: 'refused', error_code: 'ECONNREFUSED', fires: 1,
      first_fail_at: new Date(ats[0]).toISOString(), failed_beats: UNREACH_FIRE_N }); // the mint carries the run that fired it
    expect(String(row.metadata.first_error)).toContain('ECONNREFUSED');
    await h.fails(12);
    expect(h.d.log.filter((l) => l === `mint ${h.key}`)).toHaveLength(1);
    expect(UNREACH_FIRE_N).toBe(3);
    h.mon.stop();
  }));

  it('later failing beats fold ADDITIVELY, at most one merge per 25 s (F-15)', withFake(async () => {
    const d = memDeps();
    let merges = 0;
    const orig = d.merge; d.merge = async (id, p) => { merges++; return orig(id, p); };
    const h = harness({ deps: d });
    await h.fails(UNREACH_FIRE_N);
    expect(merges).toBe(0);
    await h.fails(4);                         // 5..20 s after the mint: inside the gate
    expect(merges).toBe(0);
    await h.fails(1);                         // 25 s: one fold carrying all five
    expect(merges).toBe(1);
    expect(h.d.rows.get(h.key)!.metadata.failed_beats).toBe(UNREACH_FIRE_N + 5);
    await h.fails(5);
    expect(merges).toBe(2);
    expect(h.d.rows.get(h.key)!.metadata.failed_beats).toBe(UNREACH_FIRE_N + 10);
    h.mon.stop();
  }));

  it('an ACQUIRE TIMEOUT is inconclusive: it neither counts toward N nor resets the run, and folds as inconclusive_beats', withFake(async () => {
    const h = harness();
    await h.fails(10, acq);
    expect(h.d.rows.has(h.key)).toBe(false);             // ten pool-full beats alone never page
    await h.fails(2);
    await h.fails(3, acq);
    expect(h.d.rows.has(h.key)).toBe(false);
    await h.fails(1);                                     // 2 + (3 inconclusive) + 1 = the third counted failure
    expect(h.d.rows.get(h.key)!.open).toBe(true);
    expect(h.d.rows.get(h.key)!.metadata).toMatchObject({ inconclusive_beats: 13, failed_beats: UNREACH_FIRE_N }); // the episode's pool-full beats ride the mint
    await h.fails(5, acq);                                // 25 s after the mint: one fold
    expect(h.d.rows.get(h.key)!.metadata).toMatchObject({ inconclusive_beats: 18, failed_beats: UNREACH_FIRE_N });
    h.mon.stop();
  }));

  it('a slow but GOOD beat (latency only) raises nothing and resets the run', withFake(async () => {
    const h = harness();
    await h.fails(2);
    await h.beat({ ok: true, queryMs: 9_000 });
    await h.fails(2);
    expect(h.d.rows.has(h.key)).toBe(false);
    h.mon.stop();
  }));

  // MUTATION (M-1 / M+1): moves the resolve one beat and fails here.
  it('clears after M good beats in a row, merging the closing counts and the span BEFORE the resolve', withFake(async () => {
    const h = harness();
    const ats = await h.fails(UNREACH_FIRE_N);
    await h.fails(2);
    const okAts = await h.oks(UNREACH_CLEAR_M - 1);
    expect(h.d.rows.get(h.key)!.open).toBe(true);
    okAts.push(...await h.oks(1));
    const row = h.d.rows.get(h.key)!;
    expect(row.open).toBe(false);
    expect(h.d.log.at(-1)).toBe(`resolve ${h.key}`);
    expect(row.metadata).toMatchObject({ failed_beats: UNREACH_FIRE_N + 2, first_ok_at: new Date(okAts[0]).toISOString(), span_ms: okAts[0] - ats[0] });
    expect(row.metadata.span_inherited).toBeUndefined();
    expect(UNREACH_CLEAR_M).toBe(6);
    h.mon.stop();
  }));

  it('a failure inside the good run restarts the count toward M', withFake(async () => {
    const h = harness();
    await h.fails(UNREACH_FIRE_N);
    await h.oks(UNREACH_CLEAR_M - 1);
    await h.fails(1);
    await h.oks(UNREACH_CLEAR_M - 1);
    expect(h.d.rows.get(h.key)!.open).toBe(true);
    await h.oks(1);
    expect(h.d.rows.get(h.key)!.open).toBe(false);
    h.mon.stop();
  }));

  it('an UNPROMOTED row defers its clear, then resolves once promoted, carrying the span latched at the first good beat', withFake(async () => {
    const h = harness({ deps: memDeps({ promote: false }) });
    const ats = await h.fails(UNREACH_FIRE_N);
    const okAts = await h.oks(UNREACH_CLEAR_M + 4);
    expect(h.d.rows.get(h.key)!.open).toBe(true);        // deferred: never resolved before promotion
    h.d.rows.get(h.key)!.fired = true;                     // the dispatcher promotes it
    await h.oks(6);
    const row = h.d.rows.get(h.key)!;
    expect(row.open).toBe(false);
    expect(row.metadata).toMatchObject({ first_ok_at: new Date(okAts[0]).toISOString(), span_ms: okAts[0] - ats[0] });
    h.mon.stop();
  }));

  // C-2: the 25 s gate sits in front of EVERY openRow — here the deferred-clear retry, counted at the openRow call.
  it('the deferred-clear retry reads the row at most once per 25 s (C-2, counted at openRow)', withFake(async () => {
    const d = memDeps({ promote: false });
    let reads = 0;
    const h = harness({ deps: d, seed: (key) => { const orig = d.openRow; d.openRow = (k) => { if (k === key) reads++; return orig(k); }; } });
    await h.fails(UNREACH_FIRE_N);
    await h.oks(UNREACH_CLEAR_M - 1);
    const before = reads;
    await h.oks(30);                                       // 150 s of good beats against an unpromoted row
    expect(reads - before).toBeLessThanOrEqual(Math.ceil(150_000 / IDLE_IN_TX_POLL_MS) + 1);
    expect(reads - before).toBeGreaterThanOrEqual(5);
    h.mon.stop();
  }));

  it('a beat that STARTED before the newest one is discarded: it never resets a run, and folds as discarded_beats', withFake(async () => {
    const h = harness();
    const ats = await h.fails(2);
    h.emit({ ok: true, queryMs: 2, at: ats[0] - 1 });     // an older good beat finishing late
    await vi.advanceTimersByTimeAsync(BEAT);
    await h.fails(1);
    expect(h.d.rows.get(h.key)!.open).toBe(true);          // the stale OK did not reset the run
    expect(h.d.rows.get(h.key)!.metadata.discarded_beats).toBe(1); // and it rode the mint as discarded
    await vi.advanceTimersByTimeAsync(25_000);
    h.emit({ ok: false, error: refused(), at: ats[0] });   // a stale failure: discarded, folded
    await vi.advanceTimersByTimeAsync(BEAT);
    expect(h.d.rows.get(h.key)!.metadata.discarded_beats).toBe(2);
    h.mon.stop();
  }));

  // C-1: an inherited row's counters are folded onto ADDITIVELY; first_fail_at/first_error are preserved; no span is
  // claimed for a row this process did not mint.
  it('an INHERITED row: 400 + 3 = 403, first_fail_at and first_error kept, span_inherited at the clear (C-1)', withFake(async () => {
    const h = harness({ seed: (key, d) => { d.rows.set(key, { id: 'pre', open: true, fired: true,
      metadata: { failed_beats: 400, inconclusive_beats: 7, fires: 1, first_fail_at: '2026-12-01T00:00:00.000Z', first_error: 'old error' } }); } });
    await h.fails(UNREACH_FIRE_N);
    await h.oks(UNREACH_CLEAR_M);
    const row = h.d.rows.get(h.key)!;
    expect(row.open).toBe(false);
    expect(h.d.log.filter((l) => l.startsWith('mint'))).toEqual([]);
    expect(row.metadata).toMatchObject({ failed_beats: 403, inconclusive_beats: 7, fires: 2,
      first_fail_at: '2026-12-01T00:00:00.000Z', first_error: 'old error', span_inherited: true });
    expect(row.metadata.span_ms).toBeUndefined();
    h.mon.stop();
  }));

  it('a row a person resolves while the database is still down is re-raised at the next fold', withFake(async () => {
    const h = harness();
    await h.fails(UNREACH_FIRE_N);
    h.d.rows.get(h.key)!.open = false;
    await h.fails(5);
    expect(h.d.log.filter((l) => l === `mint ${h.key}`)).toHaveLength(2);
    expect(h.d.rows.get(h.key)!.open).toBe(true);
    h.mon.stop();
  }));

  it('a merge that THROWS keeps its deltas for the next fold (nothing is lost)', withFake(async () => {
    const d = memDeps();
    let boom = false;
    const orig = d.merge; d.merge = async (id, p) => { if (boom) throw new Error('db down'); return orig(id, p); };
    const h = harness({ deps: d });
    await h.fails(UNREACH_FIRE_N);
    boom = true;
    await h.fails(5);                                      // the fold at 25 s throws
    boom = false;
    await h.fails(5);                                      // the next fold carries both batches
    expect(h.d.rows.get(h.key)!.metadata.failed_beats).toBe(UNREACH_FIRE_N + 10);
    h.mon.stop();
  }));

  // F-16: without the single-flight chain, the beat that arrives while the mint is in flight finds the key known but
  // the row absent, treats it as resolved and mints a SECOND time.
  it('results are handled ONE AT A TIME, in arrival order (F-16 single flight)', withFake(async () => {
    const d = memDeps();
    let calls = 0, inFlight = 0, maxInFlight = 0;
    const orig = d.addAlert;
    d.addAlert = async (o) => { calls++; inFlight++; maxInFlight = Math.max(maxInFlight, inFlight); await new Promise((r) => setTimeout(r, 30_000)); try { return await orig(o); } finally { inFlight--; } };
    const h = harness({ deps: d });
    const t = Date.now();
    for (let i = 1; i <= UNREACH_FIRE_N; i++) h.emit({ ok: false, error: refused(), at: t + i });
    await vi.advanceTimersByTimeAsync(26_000);             // the mint is still in flight
    h.emit({ ok: false, error: refused(), at: t + 10 });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(calls).toBe(1);
    expect(maxInFlight).toBe(1);
    h.mon.stop();
  }));

  it('BLIND: never reported → a warning row; it clears on the first beat result', withFake(async () => {
    const h = harness();
    await vi.advanceTimersByTimeAsync(UNREACH_BLIND_STALE_MS + UNREACH_BLIND_POLL_MS + 1);
    const row = h.d.rows.get(UNREACH_BLIND_KEY)!;
    expect(row.open).toBe(true);
    expect(h.d.log).toContain(`mint ${UNREACH_BLIND_KEY}`);
    await h.oks(1);
    expect(h.d.rows.get(UNREACH_BLIND_KEY)!.open).toBe(false);
    h.mon.stop();
  }));

  it('BLIND: stale (> 2 min since the last result) → a warning row, re-minted if a person resolves it while still stale', withFake(async () => {
    const h = harness();
    await h.oks(1);
    await vi.advanceTimersByTimeAsync(UNREACH_BLIND_STALE_MS + UNREACH_BLIND_POLL_MS);
    expect(h.d.rows.get(UNREACH_BLIND_KEY)!.open).toBe(true);
    h.d.rows.get(UNREACH_BLIND_KEY)!.open = false;
    await vi.advanceTimersByTimeAsync(UNREACH_BLIND_POLL_MS);
    expect(h.d.log.filter((l) => l === `mint ${UNREACH_BLIND_KEY}`)).toHaveLength(2);
    h.mon.stop();
  }));

  it('BLIND: a seeded last result counts as reported (no "never" row while it is fresh)', withFake(async () => {
    const h = harness({ last: { ok: true, queryMs: 2, at: Date.now() } });
    await vi.advanceTimersByTimeAsync(UNREACH_BLIND_STALE_MS - UNREACH_BLIND_POLL_MS);
    expect(h.d.rows.has(UNREACH_BLIND_KEY)).toBe(false);
    h.mon.stop();
  }));

  // MUTATION (J-5 reverted to a one-shot mint): the row a person resolved never comes back and the second-mint count fails.
  it('BLIND: switched off (ENGINE_HEALTH_MONITOR_ENABLED=false) → a warning row at start, never the stale text, re-minted if resolved while still off', withFake(async () => {
    const d = memDeps();
    let adds: Array<{ dedupe_key: string; body: string }> = [];
    const orig = d.addAlert; d.addAlert = async (o) => { adds.push({ dedupe_key: o.dedupe_key, body: o.body }); return orig(o); };
    const h = harness({ deps: d, disabled: true });
    await vi.advanceTimersByTimeAsync(10 * MIN);
    adds = adds.filter((a) => a.dedupe_key === UNREACH_BLIND_KEY);
    expect(adds.length).toBeGreaterThan(1);                // polled, not one-shot
    expect(adds.every((a) => a.body.includes('ENGINE_HEALTH_MONITOR_ENABLED=false'))).toBe(true);
    expect(h.d.log.filter((l) => l === `mint ${UNREACH_BLIND_KEY}`)).toHaveLength(1); // the dedupe holds ONE open row
    h.d.rows.get(UNREACH_BLIND_KEY)!.open = false;          // a person resolves it while the monitor is still off
    await vi.advanceTimersByTimeAsync(UNREACH_BLIND_POLL_MS);
    expect(h.d.log.filter((l) => l === `mint ${UNREACH_BLIND_KEY}`)).toHaveLength(2);
    h.mon.stop();
  }));

  // MUTATION (N-1 reverted: the stamp moved back inside the serialised chain): the stalled handler leaves lastResultAt
  // old, the stale poll mints a blind row blaming the health monitor, and the has(false) assertion fails.
  it('BLIND: a stalled handler does not raise a blind row while beats keep arriving (N-1 stamp on arrival)', withFake(async () => {
    const d = memDeps();
    const orig = d.addAlert;
    d.addAlert = async (o) => { if (o.dedupe_key !== UNREACH_BLIND_KEY) await new Promise((r) => setTimeout(r, 10 * MIN)); return orig(o); };
    const h = harness({ deps: d });
    await h.fails(UNREACH_FIRE_N);                         // the mint now stalls the chain for 10 minutes
    for (let i = 0; i < 40; i++) await h.beat({ ok: false, error: refused() });  // 200 s of beats queue behind it
    expect(h.d.rows.has(UNREACH_BLIND_KEY)).toBe(false);
    h.mon.stop();
  }));

  it('stop() unsubscribes from the probe', withFake(async () => {
    const h = harness();
    expect(h.subscribed()).toBe(true);
    h.mon.stop();
    expect(h.subscribed()).toBe(false);
  }));

  it('the probe module: a throwing subscriber cannot stop delivery to the others, and lastProbe holds the latest', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const got: ProbeResult[] = [];
    const u1 = subscribeProbe(() => { throw new Error('bad subscriber'); });
    const u2 = subscribeProbe((r) => got.push(r));
    const r1: ProbeResult = { ok: true, queryMs: 1, at: 1 };
    const r2: ProbeResult = { ok: false, error: new Error('x'), at: 2 };
    publishProbe(r1); publishProbe(r2);
    expect(got).toEqual([r1, r2]);
    expect(lastProbe()).toBe(r2);
    expect(err).toHaveBeenCalledTimes(1);                  // logged once per subscriber, not per publish
    u1(); u2(); err.mockRestore();
  });

  it('classifyDbError: the class table, the .cause chain, and the cycle guard', () => {
    const e = (msg: string, code?: string, cause?: unknown) => Object.assign(new Error(msg), code ? { code } : {}, cause ? { cause } : {});
    const table: Array<[unknown, string]> = [
      [e(ACQUIRE_TIMEOUT_MESSAGE), 'acquire_timeout'],
      [e('connect ECONNREFUSED 1.2.3.4:5432', 'ECONNREFUSED'), 'refused'],
      [e('password authentication failed for user "x"', '28P01'), 'authentication'],
      [e('no pg_hba.conf entry', '28000'), 'authentication'],
      [e('Hostname/IP does not match', 'ERR_TLS_CERT_ALTNAME_INVALID'), 'tls'],
      [e('self-signed certificate in certificate chain', 'SELF_SIGNED_CERT_IN_CHAIN'), 'tls'],
      [e('The server does not support SSL connections'), 'tls'],
      [e('Connection terminated due to connection timeout'), 'connect_timeout'],
      [e('connect ETIMEDOUT', 'ETIMEDOUT'), 'connect_timeout'],
      [e('Query read timeout'), 'query_timeout'],
      [e('canceling statement due to statement timeout', '57014'), 'query_timeout'],
      [e('Connection terminated unexpectedly'), 'terminated'],
      [e('something else'), 'other'],
      ['a bare string', 'other'],
      [e('Failed query: select 1', undefined, e('connect ECONNREFUSED', 'ECONNREFUSED')), 'refused'],
    ];
    for (const [err, cls] of table) expect([String((err as Error)?.message ?? err), classifyDbError(err).cls]).toEqual([String((err as Error)?.message ?? err), cls]);
    const loop = e('outer'); (loop as unknown as { cause: unknown }).cause = loop;
    expect(classifyDbError(loop).cls).toBe('other');
    const wrapped = classifyDbError(e('Failed query', undefined, e('connect ECONNREFUSED', 'ECONNREFUSED')));
    expect(wrapped).toMatchObject({ code: 'ECONNREFUSED', text: 'Failed query ← connect ECONNREFUSED' });
  });

  it('production wiring: the health monitor publishes every beat, and the alerts module subscribes with the off-switch read', () => {
    const hm = fs.readFileSync(path.join(__dirname, '../../services/health-monitor.ts'), 'utf8');
    expect(hm).toContain("publishProbe({ ok: true, queryMs: queryTime, at: beatStartedAt })");
    expect(hm).toContain("publishProbe({ ok: false, error, at: beatStartedAt })");
    const al = fs.readFileSync(path.join(__dirname, '../../db-pool-alerts.ts'), 'utf8');
    expect(al).toContain("probe: { subscribe: subscribeProbe, last: lastProbe, disabled: () => process.env.ENGINE_HEALTH_MONITOR_ENABLED === 'false' }");
  });
});
