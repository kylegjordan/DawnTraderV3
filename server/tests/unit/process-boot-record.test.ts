/**
 * B-MEASUREMENT-BUILD-STAMP P-6 / P-12: the process_boots writer.
 * One boot id per process (the script identity reuses the server's); the server row; a script row; the failure path
 * retries and resolves its own alert on landing (server) or stands (script); the writer never throws.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { bootId, buildSha, pid, processStartedAt } from '../../core/process-identity';
import {
  _setProcessBootDepsForTests, BUILD_UNKNOWN_ALERT_KEY, failureAlertKey, recordProcessBoot, reportServerBuildIdentity,
  scriptBootRow, serverBootRow, type ProcessBootRow,
} from '../../core/process-boot-record';
import { scriptIdentity } from '../../core/script-identity';

afterEach(() => _setProcessBootDepsForTests(null));

function harness(failures: number) {
  const inserted: ProcessBootRow[] = [];
  const alerts: { dedupe_key: string; title: string }[] = [];
  const resolved: string[] = [];
  const queue: (() => void)[] = [];
  const errors: string[] = [];
  let left = failures;
  _setProcessBootDepsForTests({
    insert: async (row) => { if (left > 0) { left--; throw new Error('database unreachable'); } inserted.push(row); },
    addAlert: async (a) => { alerts.push(a); },
    resolveAlert: async (key) => { resolved.push(key); return ['id-1']; },
    retryAfter: (fn) => { queue.push(fn); },
    log: () => {},
    error: (l) => { errors.push(l); },
    retryMs: 60_000,
  });
  const drain = async () => { while (queue.length) { queue.shift()!(); await new Promise((r) => setTimeout(r, 0)); } };
  return { inserted, alerts, resolved, queue, errors, drain };
}

describe('process_boots writer', () => {
  it('the script identity carries the one process boot id and start time (no second id per process)', () => {
    let id;
    try { id = scriptIdentity('process-boot-record-test'); } catch { return; } // no git checkout in this run: P-3's own test covers it
    expect(id.bootId).toBe(bootId);
    expect(id.processStartedAt).toBe(processStartedAt);
    expect(id.pid).toBe(pid);
  });

  it('the server row is kind server, dirty null, from process-identity', () => {
    expect(serverBootRow()).toEqual({ bootId, buildSha, pid, processStartedAt, kind: 'server', dirty: null });
  });

  it('a script row carries its kind and dirty', () => {
    const r = scriptBootRow({ bootId, buildSha: 'a'.repeat(40), dirty: true, pid, processStartedAt, kind: 'script:b75-cold-rotator' });
    expect(r).toMatchObject({ kind: 'script:b75-cold-rotator', dirty: true, buildSha: 'a'.repeat(40) });
  });

  it('writes once and raises nothing when the insert succeeds', async () => {
    const h = harness(0);
    expect(await recordProcessBoot(serverBootRow(), { retry: true })).toBe('written');
    expect(h.inserted).toHaveLength(1);
    expect(h.alerts).toHaveLength(0);
    expect(h.queue).toHaveLength(0);
  });

  it('server: a failure alerts once, retries until the row lands, then resolves its own alert', async () => {
    const h = harness(3);
    const row = serverBootRow();
    expect(await recordProcessBoot(row, { retry: true })).toBe('retrying');
    expect(h.alerts.map((a) => a.dedupe_key)).toEqual([failureAlertKey(row)]);
    await h.drain();
    expect(h.inserted).toEqual([row]);
    expect(h.alerts).toHaveLength(1); // one alert per boot, not one per retry
    expect(h.resolved).toEqual([failureAlertKey(row)]);
    expect(h.errors.filter((e) => e.includes('retry'))).toHaveLength(3); // the first failure, then retries 1 and 2 failed
  });

  it('script: one failure is final, the alert stands, nothing is scheduled', async () => {
    const h = harness(1);
    const row = scriptBootRow({ bootId, buildSha: 'b'.repeat(40), dirty: false, pid, processStartedAt, kind: 'script:x' });
    expect(await recordProcessBoot(row, { retry: false })).toBe('failed');
    expect(h.alerts).toHaveLength(1);
    expect(h.queue).toHaveLength(0);
    expect(h.resolved).toHaveLength(0);
  });

  it('a server boot with no build raises the one build-unknown alert; a boot with a build resolves it', async () => {
    const h = harness(0);
    await reportServerBuildIdentity({ ...serverBootRow(), buildSha: null });
    expect(h.alerts.map((a) => a.dedupe_key)).toEqual([BUILD_UNKNOWN_ALERT_KEY]);
    await reportServerBuildIdentity({ ...serverBootRow(), buildSha: 'c'.repeat(40) });
    expect(h.resolved).toEqual([BUILD_UNKNOWN_ALERT_KEY]);
    expect(h.alerts).toHaveLength(1);
  });

  it('never throws, even when the alert itself fails', async () => {
    _setProcessBootDepsForTests({
      insert: async () => { throw new Error('down'); },
      addAlert: async () => { throw new Error('alert file locked'); },
      retryAfter: () => {}, log: () => {}, error: () => {},
    });
    await expect(recordProcessBoot(serverBootRow(), { retry: true })).resolves.toBe('retrying');
  });
});
