/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3 piece 4 (design B r2 §1, §4, §5, ruling C2): the `compact` run, its two
 * alarms, `list --include-archive`, and the archived / could-not-determine answers to a by-id write.
 *
 * The store is pointed at a temp file via SYSTEM_ALERTS_FILE. Service tests call runCompactionWithAlarms directly; the
 * CLI tests spawn scripts/system-alerts.ts the way the watchdog will.
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), `sa-alarms-${process.pid}-`));
const TMP = path.join(DIR, 'system-alerts.jsonl');
process.env.SYSTEM_ALERTS_FILE = TMP;
const ARCHIVE = path.join(DIR, 'system-alerts.archive.jsonl');
const LOCK = path.join(DIR, 'system-alerts.compact.lock');
const STATE = path.join(DIR, 'system-alerts.compaction-state.json');

function clean() {
  for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { force: true, recursive: true });
}
beforeEach(clean);
afterAll(() => fs.rmSync(DIR, { force: true, recursive: true }));

const NOW = Date.parse('2026-12-28T12:00:00.000Z');
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

function row(id: string, key: string, state: string, resolvedAgoDays: number | null) {
  const at = iso(NOW - (resolvedAgoDays ?? 1) * DAY - 3_600_000);
  return {
    id, created_at: at, triggers_at: at, category: 'breakage', severity: 'warning', title: `title ${id}`, body: 'b',
    metadata: {}, state, fired_at: at, acknowledged_at: null, acknowledged_by: null,
    resolved_at: state === 'resolved' && resolvedAgoDays !== null ? iso(NOW - resolvedAgoDays * DAY) : null,
    resolved_by_claimed: state === 'resolved' ? 'cc-c' : null, resolution_evidence: state === 'resolved' ? 'test' : null,
    dedupe_key: key,
  };
}
const writeLive = (rows: object[]) => fs.writeFileSync(TMP, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
const liveRows = () => fs.readFileSync(TMP, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const byKey = (k: string) => liveRows().filter((r) => r.dedupe_key === k);

const load = () => import('../../services/system-alerts.js');

describe('runCompactionWithAlarms', () => {
  it('records the success and raises nothing on a healthy store', async () => {
    const { runCompactionWithAlarms } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10), row('act-1', 'k2', 'active', null)]);
    const out = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(out.kind).toBe('compacted');
    if (out.kind !== 'compacted') return;
    expect(out).toMatchObject({ oversize: false, staleRaised: false });
    expect(out.result.moved).toBe(1);
    const st = JSON.parse(fs.readFileSync(STATE, 'utf8'));
    expect(st.firstAttemptAt).toBe(iso(NOW));
    expect(st.lastSuccessAt).not.toBeNull();
    expect(byKey('alert-store-oversize')).toEqual([]);
    expect(byKey('alert-store-compaction-stale')).toEqual([]);
  });

  it('raises the oversize alarm over 2,500 live rows and the next healthy run resolves it, citing the run id', async () => {
    const { runCompactionWithAlarms, ALERT_STORE_MAX_ROWS } = await load();
    const rows = Array.from({ length: ALERT_STORE_MAX_ROWS + 1 }, (_, i) => row(`a-${i}`, `k-${i}`, 'active', null));
    writeLive(rows);
    const first = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(first.kind === 'compacted' && first.oversize).toBe(true);
    const [alarm] = byKey('alert-store-oversize');
    expect(alarm).toMatchObject({ category: 'health_check', severity: 'warning' });
    expect(alarm.metadata).toMatchObject({ owner: 'cc-c', live_rows: ALERT_STORE_MAX_ROWS + 1 });

    // A repeat while still over: the dedupe key holds it to ONE row.
    await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(byKey('alert-store-oversize').filter((r) => r.state !== 'resolved')).toHaveLength(1);

    writeLive([alarm, row('act-1', 'k-x', 'active', null)]);
    const second = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(second.kind === 'compacted' && second.oversize).toBe(false);
    const [after] = byKey('alert-store-oversize');
    expect(after.state).toBe('resolved');
    expect(after.resolved_by_claimed).toBe('alert-store-compactor');
    expect(after.resolution_evidence).toContain(second.runId);
  });

  // Design B r2 §10 pre-deploy item 4: the BYTE arm on its own. Few rows, each with a large body, so the row arm
  // stays far under 2,500 and only `liveBytes > ALERT_STORE_MAX_BYTES` can raise it.
  it('raises the oversize alarm on bytes alone: 5 live rows over 4,000,000 B', async () => {
    const { runCompactionWithAlarms, ALERT_STORE_MAX_BYTES, ALERT_STORE_MAX_ROWS } = await load();
    const big = 'x'.repeat(Math.ceil(ALERT_STORE_MAX_BYTES / 5) + 1_000);
    writeLive(Array.from({ length: 5 }, (_, i) => ({ ...row(`b-${i}`, `kb-${i}`, 'active', null), body: big })));
    const out = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(out.kind === 'compacted' && out.oversize).toBe(true);
    if (out.kind !== 'compacted') return;
    expect(out.result.liveRows).toBeLessThan(ALERT_STORE_MAX_ROWS);
    expect(out.result.liveBytes).toBeGreaterThan(ALERT_STORE_MAX_BYTES);
    const [alarm] = byKey('alert-store-oversize');
    expect(alarm.metadata).toMatchObject({ owner: 'cc-c', live_rows: 5, max_bytes: ALERT_STORE_MAX_BYTES });
  });

  it('raises the stale alarm before compacting when the last success is over 48 h old, and a failed run leaves it', async () => {
    const { runCompactionWithAlarms, AlertArchiveUnreadable } = await load();
    const lastSuccessAt = iso(NOW - 3 * DAY);
    fs.writeFileSync(STATE, JSON.stringify({ firstAttemptAt: iso(NOW - 9 * DAY), lastAttemptAt: lastSuccessAt, lastSuccessAt }));
    fs.writeFileSync(ARCHIVE, 'not json\n');           // compaction will refuse
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    await expect(runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() }))
      .rejects.toBeInstanceOf(AlertArchiveUnreadable);
    const [stale] = byKey('alert-store-compaction-stale');
    expect(stale.state).not.toBe('resolved');
    expect(stale.title).toContain('72 h');
    const st = JSON.parse(fs.readFileSync(STATE, 'utf8'));
    expect(st.lastAttemptAt).toBe(iso(NOW));
    expect(st.lastSuccessAt).toBe(lastSuccessAt);       // the failure is not recorded as a success

    fs.rmSync(ARCHIVE);
    const ok = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(ok.kind).toBe('compacted');
    expect(byKey('alert-store-compaction-stale')[0].state).toBe('resolved');
  });

  it('starts the stale clock at the first attempt when no compaction has ever succeeded', async () => {
    const { runCompactionWithAlarms } = await load();
    fs.writeFileSync(STATE, JSON.stringify({ firstAttemptAt: iso(NOW - 49 * 3_600_000), lastAttemptAt: null, lastSuccessAt: null }));
    writeLive([row('act-1', 'k1', 'active', null)]);
    const out = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(out.staleRaised).toBe(true);
  });

  it('reports another holder of the lock as in-flight, not as a failure', async () => {
    const { runCompactionWithAlarms } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, at: iso(NOW) }));
    const out = await runCompactionWithAlarms('alert-store-compactor', { nowMs: NOW, pinnedIds: new Set() });
    expect(out.kind).toBe('in-flight');
    expect(liveRows().map((r) => r.id)).toEqual(['old-1']);
  });

  it('refuses a non-canonical actor before it writes anything', async () => {
    const { runCompactionWithAlarms, AlertActorError } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    await expect(runCompactionWithAlarms('cc-session-2026-12-28', { nowMs: NOW })).rejects.toBeInstanceOf(AlertActorError);
    expect(fs.existsSync(STATE)).toBe(false);
  });
});

describe('system-alerts CLI (B r2 §1, C2)', () => {
  const run = promisify(execFile);
  const cli = (...args: string[]) =>
    run(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'scripts/system-alerts.ts', ...args], {
      env: { ...process.env, SYSTEM_ALERTS_FILE: TMP }, timeout: 30_000,
    }).then((r) => ({ code: 0, ...r }), (e) => ({ code: e.code as number, stdout: e.stdout as string, stderr: e.stderr as string }));

  async function archiveOne() {
    const { compactAlertStore } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10), row('act-1', 'k2', 'active', null)]);
    await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
  }

  it('answers an ack or resolve on an archived id with "archived (resolved <date>)", exit 0', async () => {
    await archiveOne();
    const ack = await cli('ack', 'old-1', '--by', 'cc-c');
    expect(ack.code).toBe(0);
    expect(ack.stdout).toContain('is archived (resolved');
    const res = await cli('resolve', 'old-1', '--by', 'cc-c', '--evidence', '#1');
    expect(res.code).toBe(0);
    expect(res.stdout).toContain('nothing to resolve');
  }, 60_000);

  it('says "could not determine" when the id is not live and the archive is unreadable, exit 2', async () => {
    writeLive([row('act-1', 'k2', 'active', null)]);
    fs.writeFileSync(ARCHIVE, 'not json\n');
    const r = await cli('ack', 'gone-1', '--by', 'cc-c');
    expect(r.code).toBe(2);
    expect(r.stderr).toContain('Could not determine');
  }, 60_000);

  it('says "not found" only for a genuine miss, exit 1', async () => {
    writeLive([row('act-1', 'k2', 'active', null)]);
    const r = await cli('ack', 'gone-1', '--by', 'cc-c');
    expect(r.code).toBe(1);
    expect(r.stderr).toContain('not found (live file and archive)');
  }, 60_000);

  it('lists archived rows only with --include-archive', async () => {
    await archiveOne();
    const live = await cli('list', '--state', 'resolved');
    expect(live.stdout).not.toContain('old-1');
    const all = await cli('list', '--state', 'resolved', '--include-archive');
    expect(all.stdout).toContain('old-1');
  }, 60_000);

  it('runs compact and prints the outcome', async () => {
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    const r = await cli('compact', '--by', 'alert-store-compactor');
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout)).toMatchObject({ kind: 'compacted', oversize: false });
  }, 60_000);
});
