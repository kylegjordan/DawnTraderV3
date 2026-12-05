/**
 * B-DB-UNREACHABLE-POSTURE PL-5 (#1260) — the boot waits for the database instead of crashing.
 * Pure tests: the probe, clock, sleep and alert are injected; nothing here touches a database or the alert file.
 */
import { describe, it, expect } from 'vitest';
import {
  bootWaitDelayMs, waitForDatabase, withBootRetry,
  BOOT_WAIT_ALERT_AFTER_MS, BOOT_WAIT_MAX_MS, type BootWaitDeps,
} from '../../startup/db-boot-wait';

const err = (o: { code?: string; message?: string; cause?: unknown; errors?: unknown[] }) => Object.assign(new Error(o.message ?? 'x'), o);

function fakeDeps(probeResults: Array<unknown | 'ok'>) {
  let t = 0;
  const sleeps: number[] = [];
  const raised: Array<{ title: string; body: string; metadata: Record<string, unknown> }> = [];
  let clears = 0;
  let probes = 0;
  const logs: string[] = [];
  const deps: BootWaitDeps = {
    probe: async () => {
      const r = probeResults[Math.min(probes, probeResults.length - 1)];
      probes++;
      if (r !== 'ok') throw r;
    },
    sleep: async (ms) => { sleeps.push(ms); t += ms; },
    now: () => t,
    raise: async (o) => { raised.push(o); },
    clear: async () => { clears++; },
    log: (l) => { logs.push(l); },
  };
  return { deps, sleeps, raised, logs, get clears() { return clears; }, get probes() { return probes; } };
}

describe('bootWaitDelayMs', () => {
  it('doubles from 2 s and holds at the 30 s ceiling', () => {
    expect([0, 1, 2, 3, 4, 5, 20].map(bootWaitDelayMs)).toEqual([2000, 4000, 8000, 16000, 30000, 30000, 30000]);
    expect(Math.max(...Array.from({ length: 50 }, (_, i) => bootWaitDelayMs(i)))).toBe(BOOT_WAIT_MAX_MS);
  });
});

describe('waitForDatabase', () => {
  it('database up at once: one probe, no sleep, no alert, clears any stale row a previous process left', async () => {
    const f = fakeDeps(['ok']);
    await waitForDatabase('universe', f.deps);
    expect(f.probes).toBe(1);
    expect(f.sleeps).toEqual([]);
    expect(f.raised).toEqual([]);
    expect(f.clears).toBe(1);
  });

  it('a short outage (< alert threshold) waits with backoff and pages nobody', async () => {
    const down = err({ code: 'ECONNREFUSED' });
    const f = fakeDeps([down, down, down, 'ok']); // sleeps 2+4+8 = 14 s
    await waitForDatabase('universe', f.deps);
    expect(f.probes).toBe(4);
    expect(f.sleeps).toEqual([2000, 4000, 8000]);
    expect(f.raised).toEqual([]);
    expect(f.clears).toBe(1);
  });

  it('a long outage raises exactly ONE alert once the wait passes the threshold, then clears it on recovery', async () => {
    const down = err({ message: 'Connection terminated due to connection timeout' });
    const f = fakeDeps([...Array(12).fill(down), 'ok']);
    await waitForDatabase('universe', f.deps);
    expect(f.raised).toHaveLength(1);
    expect(f.raised[0].metadata).toMatchObject({ source: 'db-boot-wait', step: 'universe', cls: 'connect_timeout' });
    expect(f.raised[0].body).toContain('waiting rather than crashing');
    // the alert went out on the first failed probe at or after the threshold, not before
    expect(f.sleeps.slice(0, -1).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(BOOT_WAIT_ALERT_AFTER_MS);
    expect(f.clears).toBe(1);
  });

  it('a wrong password is rethrown at once — no wait, no alert, no retry', async () => {
    const bad = err({ code: '28P01', message: 'password authentication failed' });
    const f = fakeDeps([bad, 'ok']);
    await expect(waitForDatabase('universe', f.deps)).rejects.toBe(bad);
    expect(f.probes).toBe(1);
    expect(f.sleeps).toEqual([]);
    expect(f.raised).toEqual([]);
    expect(f.clears).toBe(0);
  });
});

describe('withBootRetry', () => {
  it('returns the step result on the first try without probing', async () => {
    const f = fakeDeps(['ok']);
    await expect(withBootRetry('b72', async () => 42, f.deps)).resolves.toBe(42);
    expect(f.probes).toBe(0);
  });

  it('a connection-class failure pauses, waits for the database, and re-runs the step', async () => {
    const f = fakeDeps(['ok']);
    let calls = 0;
    const result = await withBootRetry('resume', async () => {
      calls++;
      if (calls < 3) throw err({ code: 'ECONNRESET' });
      return 'resumed';
    }, f.deps);
    expect(result).toBe('resumed');
    expect(calls).toBe(3);
    expect(f.sleeps).toEqual([2000, 4000]); // backoff paces the re-runs even though the probe answers
    expect(f.probes).toBe(2);
  });

  it('any other failure is rethrown unchanged — the step keeps its existing handling', async () => {
    const f = fakeDeps(['ok']);
    const violation = new Error('[SingleTenantViolation] Found user_id column in 1 operational table(s).');
    let calls = 0;
    await expect(withBootRetry('single-tenant', async () => { calls++; throw violation; }, f.deps)).rejects.toBe(violation);
    expect(calls).toBe(1);
    expect(f.sleeps).toEqual([]);
    expect(f.probes).toBe(0);
  });

  it('an authentication failure after an outage stops the retry loop (the probe rethrows it)', async () => {
    const bad = err({ code: '28P01' });
    const f = fakeDeps([bad]);
    await expect(withBootRetry('cron', async () => { throw err({ code: 'ECONNREFUSED' }); }, f.deps)).rejects.toBe(bad);
  });
});
