/**
 * B-DB-UNREACHABLE-POSTURE PL-1 fold (#1260, Langston Step-4 Gate A SEND BACK) — a long promotion pause pages.
 *
 * The loop returns before the RTB promotion pass while settings are stale, so the pass's RESTORE_GLOBAL streak alert
 * can never fire for this cause. `PromotionPauseAlertTracker` raises one alert once the pause has held 15 min and
 * resolves it on the first tick back within the ceiling — once the dispatcher has promoted the row (Gate A r2: a still-
 * scheduled row defers the clear and it is retried every tick). Exercised here with injected raise/resolve/openRow/clock; the engine
 * wiring is proven by a source fence (the engine cannot be booted in this suite).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PromotionPauseAlertTracker, PROMOTION_PAUSE_ALERT_MS, PROMOTION_PAUSE_ALERT_ACTOR, promotionPauseAlertKey,
} from '../../services/settings-staleness-gate';
import { ALERT_ACTORS } from '../../services/system-alerts';

const ROOT = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const flush = () => new Promise((r) => setTimeout(r, 0));

function harness(mode = 'paper') {
  let now = 1_800_000_000_000;
  const raised: Array<{ key: string; sinceIso: string; heldMs: number; reason: string }> = [];
  const resolved: string[] = [];
  const logs: string[] = [];
  let raiseImpl: () => Promise<void> = async () => {};
  let resolveImpl: () => Promise<void> = async () => {};
  // default: an open row a person has already been told about (the dispatcher promoted it)
  let openRowImpl: () => Promise<{ fired_at: string | null } | null> = async () => ({ fired_at: '2027-01-01T00:00:00.000Z' });
  const tracker = new PromotionPauseAlertTracker(mode, {
    raise: async (o) => { raised.push(o); await raiseImpl(); },
    resolve: async (k) => { resolved.push(k); await resolveImpl(); },
    openRow: async () => openRowImpl(),
    now: () => now,
    log: (m) => logs.push(m),
  });
  return {
    tracker, raised, resolved, logs,
    advance: (ms: number) => { now += ms; },
    setRaise: (f: () => Promise<void>) => { raiseImpl = f; },
    setResolve: (f: () => Promise<void>) => { resolveImpl = f; },
    setOpenRow: (f: () => Promise<{ fired_at: string | null } | null>) => { openRowImpl = f; },
  };
}

describe('PromotionPauseAlertTracker', () => {
  it('the first in-ceiling tick of a process clears any row an earlier process left, once', async () => {
    const h = harness();
    expect(h.tracker.onFresh()).toBe(false);
    expect(h.tracker.onFresh()).toBe(false);
    await flush();
    expect(h.resolved).toEqual(['promotion-paused-settings-stale:paper']);
  });

  it('a pause shorter than the hold never raises; the log-once transitions are reported', async () => {
    const h = harness();
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    expect(h.tracker.onStale('stale')).toBe(true);
    h.advance(PROMOTION_PAUSE_ALERT_MS - 1);
    expect(h.tracker.onStale('stale')).toBe(false);
    expect(h.tracker.onFresh()).toBe(true);
    await flush();
    expect(h.raised).toEqual([]);
    expect(h.resolved).toEqual([]);
  });

  it('raises exactly once at the hold, keyed per mode, carrying the start time and the reason', async () => {
    const h = harness('live');
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    h.tracker.onStale('no new position opened: settings older than the ceiling');
    const start = new Date(1_800_000_000_000).toISOString();
    h.advance(PROMOTION_PAUSE_ALERT_MS);
    // the alert carries the reason current at the tick that raises it
    h.tracker.onStale('no new position opened: settings older than the ceiling (age 900000 ms)');
    h.advance(60_000);
    h.tracker.onStale('r');
    await flush();
    expect(h.raised).toHaveLength(1);
    expect(h.raised[0]).toMatchObject({ key: 'promotion-paused-settings-stale:live', sinceIso: start, heldMs: PROMOTION_PAUSE_ALERT_MS });
    expect(h.raised[0].reason).toMatch(/settings older than the ceiling/);
  });

  it('resolves on the first tick back, and a later episode raises again', async () => {
    const h = harness();
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    h.tracker.onStale('r'); h.advance(PROMOTION_PAUSE_ALERT_MS); h.tracker.onStale('r');
    expect(h.tracker.onFresh()).toBe(true);
    h.tracker.onFresh();
    await flush();
    expect(h.resolved).toEqual([promotionPauseAlertKey('paper')]);
    h.tracker.onStale('r'); h.advance(PROMOTION_PAUSE_ALERT_MS); h.tracker.onStale('r');
    await flush();
    expect(h.raised).toHaveLength(2);
  });

  it('the resolve waits for an in-flight raise, so it never races the row into existence', async () => {
    const h = harness();
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    const order: string[] = [];
    let release!: () => void;
    h.setRaise(() => new Promise<void>((r) => { release = () => { order.push('raised'); r(); }; }));
    h.setResolve(async () => { order.push('resolved'); });
    h.tracker.onStale('r'); h.advance(PROMOTION_PAUSE_ALERT_MS); h.tracker.onStale('r');
    h.tracker.onFresh();
    await flush();
    expect(order).toEqual([]);
    release();
    await flush(); await flush();
    expect(order).toEqual(['raised', 'resolved']);
  });

  it('a failed raise is logged and does not break the loop; the resolve still runs', async () => {
    const h = harness();
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    h.setRaise(async () => { throw new Error('disk full'); });
    h.tracker.onStale('r'); h.advance(PROMOTION_PAUSE_ALERT_MS); h.tracker.onStale('r');
    await flush();
    expect(h.logs.join('\n')).toMatch(/alert raise failed .*disk full/);
    h.tracker.onFresh();
    await flush(); await flush();
    expect(h.resolved).toHaveLength(1);
  });

  it('a FAILED resolve is logged and not retried; a DEFERRED one is retried (Gate A r2)', async () => {
    const h = harness();
    h.setResolve(async () => { throw new Error('locked'); });
    h.tracker.onFresh(); await flush(); await flush();
    h.tracker.onFresh(); await flush(); await flush();
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toHaveLength(1);
    expect(h.logs.join('\n')).toMatch(/alert resolve failed .*not retried.*locked/);
    // a failed READ of the row is a failure too, not a deferral
    const r = harness();
    r.setOpenRow(async () => { throw new Error('unreadable'); });
    r.tracker.onFresh(); await flush(); await flush();
    r.tracker.onFresh(); await flush(); await flush();
    expect(r.resolved).toEqual([]);
    expect(r.logs.filter((l) => /resolve failed .*unreadable/.test(l))).toHaveLength(1);
  });

  it('a row still SCHEDULED (fired_at null) defers the clear: no resolve, logged once, retried each tick until promoted', async () => {
    const h = harness();
    let firedAt: string | null = null;
    h.setOpenRow(async () => ({ fired_at: firedAt }));
    for (let i = 0; i < 4; i++) { h.tracker.onFresh(); await flush(); await flush(); }
    expect(h.resolved).toEqual([]);
    expect(h.logs.filter((l) => /resolve is deferred until the dispatcher promotes the row/.test(l))).toHaveLength(1);
    firedAt = '2027-01-01T00:15:00.000Z'; // the dispatcher promoted it and a person was told
    h.tracker.onFresh(); await flush(); await flush();
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toEqual([promotionPauseAlertKey('paper')]);
  });

  it('a pause that clears one tick past the hold is not resolved before anyone was told', async () => {
    const h = harness();
    h.tracker.onFresh(); await flush(); h.resolved.length = 0;
    let firedAt: string | null = null;
    h.setOpenRow(async () => ({ fired_at: firedAt }));
    h.tracker.onStale('r'); h.advance(PROMOTION_PAUSE_ALERT_MS); h.tracker.onStale('r');
    h.advance(30_000);
    expect(h.tracker.onFresh()).toBe(true);
    await flush(); await flush();
    expect(h.raised).toHaveLength(1);
    expect(h.resolved).toEqual([]);
    firedAt = '2027-01-01T00:15:00.000Z';
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toHaveLength(1);
  });

  it('no open row: nothing to resolve, and the tracker stops checking', async () => {
    const h = harness();
    let reads = 0;
    h.setOpenRow(async () => { reads++; return null; });
    h.tracker.onFresh(); await flush(); await flush();
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toEqual([]);
    expect(reads).toBe(1);
  });

  it('a fresh process that finds a scheduled row from an earlier one defers too', async () => {
    const h = harness();
    h.setOpenRow(async () => ({ fired_at: null }));
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toEqual([]);
    h.setOpenRow(async () => ({ fired_at: '2027-01-01T00:15:00.000Z' }));
    h.tracker.onFresh(); await flush(); await flush();
    expect(h.resolved).toHaveLength(1);
  });

  it('the hold is a fixed 15 minutes (independent of the ceiling, which may itself be unreadable)', () => {
    expect(PROMOTION_PAUSE_ALERT_MS).toBe(15 * 60_000);
  });
});

describe('engine wiring and actor', () => {
  it('the actor is a canonical machine actor', () => {
    const a = ALERT_ACTORS.find((x) => x.value === PROMOTION_PAUSE_ALERT_ACTOR);
    expect(a?.tag).toBe('machine');
  });

  it('the promotion loop drives the tracker on both branches, before any database read', () => {
    const src = read('server/services/active-execution-engine.ts');
    const loop = src.slice(src.indexOf('private startContinuousPromotionLoop(): void {'));
    const gate = loop.indexOf('const settingsStale = readSettingsStaleRefusal();');
    const firstRead = loop.indexOf('await storage.getActiveOpenPositions(this.mode)');
    expect(gate).toBeGreaterThan(0);
    expect(firstRead).toBeGreaterThan(gate);
    const between = loop.slice(gate, firstRead);
    expect(between).toMatch(/if \(settingsStale !== null\) \{\s*if \(this\.promotionPauseTracker\.onStale\(settingsStale\)\)/);
    expect(between).toMatch(/return;\s*\}\s*if \(this\.promotionPauseTracker\.onFresh\(\)\)/);
  });

  it('the tracker is built in the constructor after mode is set, and resolves with the canonical actor on the engine transport', () => {
    const src = read('server/services/active-execution-engine.ts');
    expect(src).toMatch(/this\.mode = mode;\s*this\.promotionPauseTracker = this\.createPromotionPauseTracker\(\);/);
    expect(src).toMatch(/resolveAlertsByDedupeKey\(key, PROMOTION_PAUSE_ALERT_ACTOR, PROMOTION_PAUSE_ALERT_EVIDENCE, 'engine'\)/);
    expect(src).toMatch(/dedupe_key: key,/);
  });

  it('the engine reads the open row for the deferred clear from the alert file, skipping resolved rows', () => {
    const src = read('server/services/active-execution-engine.ts');
    expect(src).toMatch(/openRow: async \(key\) => \{\s*const \{ readAllAlerts \} = await import\('\.\/system-alerts\.js'\);\s*return readAllAlerts\(\)\.find\(\(a\) => a\.dedupe_key === key && a\.state !== 'resolved'\) \?\? null;/);
  });
});
