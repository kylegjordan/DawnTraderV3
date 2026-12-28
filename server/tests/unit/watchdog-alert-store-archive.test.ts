/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3 piece 6 (design B r2 ruling C1): the watchdog store's reader joins the
 * two-file rule. A pinned match or an info key that is no longer in the live file is read from the resolved-alert
 * archive instead of throwing, sticking the queue, or silently writing a duplicate row.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  commitWatchdogAttempt, enqueueWatchdogAlert, readWatchdogHead, recordWatchdogRecovery, recoverWatchdogAttempt,
} from '../../services/watchdog-alert-store.mjs';

const KEY = 'watchdog-http';
let dir: string;
let ledger: string;
let archive: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dt-watchdog-archive-'));
  ledger = path.join(dir, 'system-alerts.jsonl');
  archive = path.join(dir, 'system-alerts.archive.jsonl');
});
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); vi.restoreAllMocks(); });

function scheduled(severity: 'critical' | 'info' = 'critical') {
  const time = new Date().toISOString();
  return {
    schema_version: 1, id: randomUUID(), created_at: time, triggers_at: time, fired_at: null,
    acknowledged_at: null, acknowledged_by: null, resolved_at: null, resolved_by_claimed: null,
    resolved_by_transport: null, resolution_evidence: null, state: 'scheduled', category: 'breakage',
    severity, title: KEY, body: `${KEY} check failed`, metadata: {}, recurrence_interval_seconds: null, dedupe_key: KEY,
  };
}
const resolved = (r: object) => ({ ...r, state: 'resolved', resolved_at: '2026-12-01T00:00:00.000Z', resolved_by_claimed: 'cc-c', resolution_evidence: '#1' });
const liveRows = () => (fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8') : '').split('\n').filter(Boolean).map((l) => JSON.parse(l));
/** What compaction does to one row: drop it from live, append it to the archive. */
function archiveRow(row: object) {
  fs.writeFileSync(ledger, liveRows().filter((r) => r.id !== (row as { id: string }).id).map((r) => JSON.stringify(r)).join('\n'));
  fs.appendFileSync(archive, `${JSON.stringify(row)}\n`);
}

async function pinnedAttempt() {
  const row = scheduled();
  await enqueueWatchdogAlert(ledger, row);
  const written = await commitWatchdogAttempt(ledger, KEY, row.id, 'test');
  expect(written.id).toBe(row.id);
  expect(await readWatchdogHead(ledger, KEY)).toMatchObject({ matchedId: row.id });
  return row;
}

describe('watchdog store reads the archive (C1)', () => {
  it('a pinned match found only in the archive retires the head instead of throwing', async () => {
    const row = await pinnedAttempt();
    archiveRow(resolved(row));
    const out = await commitWatchdogAttempt(ledger, KEY, row.id, 'test');
    expect(out).toMatchObject({ id: row.id, state: 'resolved' });
    expect(await readWatchdogHead(ledger, KEY)).toBeNull();
    expect(liveRows()).toEqual([]);                     // nothing written back
  });

  it('a pinned match with an unreadable archive refuses with "Could not determine"', async () => {
    const row = await pinnedAttempt();
    fs.writeFileSync(ledger, '');
    fs.writeFileSync(archive, 'not json\n');
    await expect(commitWatchdogAttempt(ledger, KEY, row.id, 'test')).rejects.toThrow(/Could not determine/);
    expect(await readWatchdogHead(ledger, KEY)).toMatchObject({ matchedId: row.id });   // head kept
  });

  it('an info key closed by an archived row writes no duplicate', async () => {
    fs.writeFileSync(ledger, '');                       // the live file always exists in service
    fs.writeFileSync(archive, `${JSON.stringify(resolved({ ...scheduled('info') }))}\n`);
    const info = scheduled('info');
    await enqueueWatchdogAlert(ledger, info);
    const out = await commitWatchdogAttempt(ledger, KEY, info.id, 'test');
    expect(out.id).not.toBe(info.id);
    expect(liveRows()).toEqual([]);
    expect(await readWatchdogHead(ledger, KEY)).toBeNull();
  });

  it('an info key with an unreadable archive still posts, and says why', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    fs.writeFileSync(archive, 'not json\n');
    const info = scheduled('info');
    await enqueueWatchdogAlert(ledger, info);
    const out = await commitWatchdogAttempt(ledger, KEY, info.id, 'test');
    expect(out.id).toBe(info.id);
    expect(liveRows().map((r) => r.id)).toEqual([info.id]);
    expect(warn.mock.calls.flat().join(' ')).toContain('[WATCHDOG_STORE][ARCHIVE_UNREADABLE]');
  });

  it('a new critical attempt posts even when the archive is unreadable', async () => {
    fs.writeFileSync(archive, 'not json\n');
    const row = scheduled();
    await enqueueWatchdogAlert(ledger, row);
    const out = await commitWatchdogAttempt(ledger, KEY, row.id, 'test');
    expect(out.id).toBe(row.id);
    expect(liveRows().map((r) => r.id)).toEqual([row.id]);
  });

  it('recovery of a pinned match found only in the archive retires the head', async () => {
    const row = await pinnedAttempt();
    await recordWatchdogRecovery(ledger, KEY, 'recovered', { id: row.id });
    archiveRow(resolved(row));
    const out = await recoverWatchdogAttempt(ledger, KEY, row.id, () => { throw new Error('must not rewrite'); });
    expect(out).toMatchObject({ id: row.id, state: 'resolved' });
    expect(await readWatchdogHead(ledger, KEY)).toBeNull();
  });
});
