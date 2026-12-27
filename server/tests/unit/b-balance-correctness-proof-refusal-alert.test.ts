/**
 * B-BALANCE-CORRECTNESS-PROOF OBJ-6 (P8) — the consecutive money-held refusal page.
 * Scope verify line: fires on the Nth consecutive refusal, not below it; clears on recovery; and the producer path
 * reaches the counter before any audit or RTB carrier exists. N comes from module_constants (no coded default).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  createMoneyHeldRefusalMonitor, moneyHeldAlertKey, MONEY_HELD_ALERT_ACTOR,
  type MoneyHeldAlertDeps,
} from '../../services/money-held-refusal-alert';
import { ALERT_ACTORS, isValidResolutionEvidence } from '../../services/system-alerts';

// The producer control imports the real money-held reader; its storage and db are inert stubs (live mode refuses first).
vi.mock('../../storage', () => ({ storage: {} }));
vi.mock('../../db.js', () => ({ db: {} }));

function harness(threshold: number | (() => number)) {
  let clock = Date.parse('2026-12-27T04:00:00Z');
  const added: Array<Parameters<MoneyHeldAlertDeps['addAlert']>[0]> = [];
  const resolves: Array<{ key: string; by: string; evidence: string; transport: string }> = [];
  const open = new Set<string>();
  const deps: MoneyHeldAlertDeps = {
    readThreshold: typeof threshold === 'function' ? threshold : () => threshold,
    addAlert: vi.fn(async (opts) => { added.push(opts); open.add(opts.dedupe_key); return { id: `id-${added.length}` }; }),
    resolveByKey: vi.fn(async (key, by, evidence, transport) => {
      resolves.push({ key, by, evidence, transport });
      const had = open.has(key); open.delete(key); return had ? ['id-x'] : [];
    }),
    now: () => clock,
  };
  return { m: createMoneyHeldRefusalMonitor(deps), deps, added, resolves, open, tick: (ms: number) => { clock += ms; } };
}

describe('P8 — the consecutive-refusal page', () => {
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'warn').mockImplementation(() => {}); });

  it('does not page at N-1 and pages exactly once at N', async () => {
    const h = harness(3);
    await h.m.onRefusal('paper', 'r1'); h.tick(60_000);
    await h.m.onRefusal('paper', 'r2');
    expect(h.added).toHaveLength(0);
    h.tick(60_000);
    await h.m.onRefusal('paper', 'r3');
    expect(h.added).toHaveLength(1);
    const a = h.added[0];
    expect(a.dedupe_key).toBe('money-held-unavailable-paper');
    expect(a.category).toBe('breakage');
    expect(a.metadata).toMatchObject({
      mode: 'paper', consecutiveRefusals: 3, threshold: 3, firstReason: 'r1', latestReason: 'r3',
      streakStartedAt: '2026-12-27T04:00:00.000Z', suggested_owner: 'CC-C',
    });
    await h.m.onRefusal('paper', 'r4');
    await h.m.onRefusal('paper', 'r5');
    expect(h.added).toHaveLength(1); // one page per streak
  });

  it('a success inside the streak resets it: N-1, success, N-1 never pages', async () => {
    const h = harness(3);
    await h.m.onRefusal('paper', 'a'); await h.m.onRefusal('paper', 'b');
    await h.m.onSuccess('paper');
    await h.m.onRefusal('paper', 'c'); await h.m.onRefusal('paper', 'd');
    expect(h.added).toHaveLength(0);
    expect(h.m.peek('paper').count).toBe(2);
    expect(h.m.peek('paper').startedAt).toBe(Date.parse('2026-12-27T04:00:00Z'));
  });

  it('clears on recovery: the next success resolves the key as the machine actor, transport engine', async () => {
    const h = harness(2);
    await h.m.onRefusal('paper', 'x'); await h.m.onRefusal('paper', 'y');
    expect(h.open.has('money-held-unavailable-paper')).toBe(true);
    await h.m.onSuccess('paper');
    expect(h.open.size).toBe(0);
    const r = h.resolves.at(-1)!;
    expect(r).toMatchObject({ key: 'money-held-unavailable-paper', by: 'money-held-monitor', transport: 'engine' });
    expect(isValidResolutionEvidence(r.evidence)).toBe(true);
    // a later success with nothing open does not touch the queue again
    const n = h.resolves.length;
    await h.m.onSuccess('paper');
    expect(h.resolves).toHaveLength(n);
    // a new streak pages again after the clear
    await h.m.onRefusal('paper', 'z1'); await h.m.onRefusal('paper', 'z2');
    expect(h.added).toHaveLength(2);
  });

  it('the first success after process start checks the queue once, so a page raised before a restart is cleared', async () => {
    const h = harness(5);
    h.open.add('money-held-unavailable-paper'); // left open by the previous process
    await h.m.onSuccess('paper');
    expect(h.open.size).toBe(0);
    await h.m.onSuccess('paper');
    expect(h.resolves).toHaveLength(1);
  });

  it('an unreadable or invalid threshold pages on the FIRST refusal and says why — never silent', async () => {
    for (const t of [() => { throw new Error('module_constants: required row missing'); }, () => 0, () => 2.5]) {
      const h = harness(t);
      await h.m.onRefusal('paper', 'first');
      expect(h.added).toHaveLength(1);
      expect(h.added[0].metadata.threshold).toBe('unreadable');
      expect(String(h.added[0].metadata.thresholdProblem)).not.toBe('null');
      expect(h.added[0].body).toMatch(/could not be read/);
    }
  });

  it('live mode is not counted (Gate C C-2): a definitional refusal never pages and never clears', async () => {
    const h = harness(1);
    for (let i = 0; i < 5; i++) await h.m.onRefusal('live', `l${i}`);
    await h.m.onSuccess('live');
    expect(h.added).toHaveLength(0);
    expect(h.resolves).toHaveLength(0);
    expect(h.m.peek('live').count).toBe(0);
    await h.m.onRefusal('paper', 'p'); // positive control: the same harness pages paper at once
    expect(h.added.map((a) => a.dedupe_key)).toEqual([moneyHeldAlertKey('paper')]);
  });

  it('the page tells the reader to resolve, never acknowledge (Gate C C-1, ALERT_HANDLING_PROTOCOL)', async () => {
    const h = harness(1);
    await h.m.onRefusal('paper', 'r');
    expect(h.added[0].body).toMatch(/Do NOT acknowledge it/);
  });

  it('concurrent refusals at the threshold write one page', async () => {
    const h = harness(2);
    await h.m.onRefusal('paper', 'a');
    await Promise.all([h.m.onRefusal('paper', 'b'), h.m.onRefusal('paper', 'c'), h.m.onRefusal('paper', 'd')]);
    expect(h.added).toHaveLength(1);
  });

  it('a failed page write is retried on the next refusal; a failed resolve is retried on the next success', async () => {
    const h = harness(1);
    (h.deps.addAlert as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('disk full'));
    await h.m.onRefusal('paper', 'a');
    expect(h.added).toHaveLength(0);
    await h.m.onRefusal('paper', 'b');
    expect(h.added).toHaveLength(1);
    (h.deps.resolveByKey as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('lock'));
    await h.m.onSuccess('paper');
    expect(h.open.size).toBe(1);
    await h.m.onSuccess('paper');
    expect(h.open.size).toBe(0);
  });

  it('the resolving actor is a canonical machine actor (resolveAlert refuses any other)', () => {
    const row = ALERT_ACTORS.find((a) => a.value === MONEY_HELD_ALERT_ACTOR);
    expect(row?.tag).toBe('machine');
  });
});

describe('P8 — the production singleton (Gate C C-3)', () => {
  it('two concurrent first calls share ONE monitor, so neither increment is lost', async () => {
    vi.resetModules();
    vi.doMock('../../services/module-constants-service.js', () => ({ getCachedNumberRequired: () => 99, GLOBAL_KEY: 'g' }));
    vi.doMock('../../services/system-alerts.js', () => ({ addAlert: vi.fn(async () => ({ id: 'x' })), resolveAlertsByDedupeKey: vi.fn(async () => []) }));
    const { moneyHeldRefusalMonitor } = await import('../../services/money-held-refusal-alert');
    await Promise.all([moneyHeldRefusalMonitor.onRefusal('paper', 'a'), moneyHeldRefusalMonitor.onRefusal('paper', 'b')]);
    expect(moneyHeldRefusalMonitor.peek('paper').count).toBe(2);
    vi.doUnmock('../../services/module-constants-service.js');
    vi.doUnmock('../../services/system-alerts.js');
  });
});

describe('P8 — the producer path reaches the counter before any carrier (positive control)', () => {
  it('getMoneyHeld routes every refusal and every success through the monitor, inside the reader itself', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../../services/guardrail-settings.ts'), 'utf8');
    const body = src.slice(src.indexOf('export async function getMoneyHeld('), src.indexOf('async function computeMoneyHeld('));
    expect(body).toMatch(/moneyHeld = await computeMoneyHeld\(mode\);/);
    expect(body).toMatch(/catch \(error\) \{\s*await moneyHeldRefusalMonitor\.onRefusal\(mode,[^)]*\)\);\s*throw error;/);
    expect(body).toMatch(/await moneyHeldRefusalMonitor\.onSuccess\(mode\);\s*return moneyHeld;/);
    // the only exported reader is the wrapper: computeMoneyHeld is module-private
    expect(src).not.toMatch(/export async function computeMoneyHeld/);
  });

  it('a real producer refusal (live mode, no DB touched) increments the production monitor before the caller sees it', async () => {
    vi.resetModules();
    const onRefusal = vi.fn(async () => {});
    const onSuccess = vi.fn(async () => {});
    vi.doMock('../../services/money-held-refusal-alert.js', () => ({ moneyHeldRefusalMonitor: { onRefusal, onSuccess, peek: () => ({}) } }));
    const { getMoneyHeld, MoneyHeldUnavailable } = await import('../../services/guardrail-settings');
    await expect(getMoneyHeld('live')).rejects.toBeInstanceOf(MoneyHeldUnavailable);
    expect(onRefusal).toHaveBeenCalledTimes(1);
    expect(onRefusal.mock.calls[0][0]).toBe('live');
    expect(String(onRefusal.mock.calls[0][1])).toMatch(/live money held is the exchange balance/);
    expect(onSuccess).not.toHaveBeenCalled();
    vi.doUnmock('../../services/money-held-refusal-alert.js');
  });
});
