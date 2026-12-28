/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3 piece 2 (design B r2 §1-§2, rulings C2/C3): the alert store reads the archive.
 *
 * The store is pointed at a temp file via SYSTEM_ALERTS_FILE. Archive rows are written by hand in the archive's own
 * line format (one resolved row per newline-terminated line), so these tests do not depend on the compactor.
 */

import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), `sa-archive-store-${process.pid}-`));
const TMP = path.join(DIR, 'system-alerts.jsonl');
process.env.SYSTEM_ALERTS_FILE = TMP;
const ARCHIVE = path.join(DIR, 'system-alerts.archive.jsonl');
const INDEX = path.join(DIR, 'system-alerts.archive-index.json');

function clean() {
  for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { force: true, recursive: true });
}
beforeEach(clean);
afterAll(() => fs.rmSync(DIR, { force: true, recursive: true }));

async function load() {
  const mod = await import('../../services/system-alerts.js');
  mod.__resetArchiveUnreadableDebounce__();
  return mod;
}

function resolvedRow(id: string, key: string, extra: Record<string, unknown> = {}) {
  return {
    id, created_at: '2026-12-01T00:00:00.000Z', triggers_at: '2026-12-01T00:00:00.000Z', category: 'breakage',
    severity: 'warning', title: `archived ${id}`, body: 'b', metadata: {}, state: 'resolved',
    fired_at: '2026-12-01T00:00:00.000Z', acknowledged_at: '2026-12-01T01:00:00.000Z', acknowledged_by: 'cc-c',
    resolved_at: '2026-12-01T01:00:00.000Z', resolved_by: 'cc-c', resolution_evidence: 'test', dedupe_key: key,
    ...extra,
  };
}

function writeArchive(rows: object[]) {
  fs.writeFileSync(ARCHIVE, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
}

const base = {
  triggers_at: new Date().toISOString(),
  category: 'breakage' as const,
  severity: 'warning' as const,
  title: 'test',
  body: 'test body',
};

describe('getAlertDedupeState joins the archive', () => {
  it('a key resolved only in the archive reads resolved; a key in neither reads absent', async () => {
    const { getAlertDedupeState } = await load();
    writeArchive([resolvedRow('a1', 'k-archived')]);
    expect(getAlertDedupeState('k-archived')).toBe('resolved');
    expect(getAlertDedupeState('k-nowhere')).toBe('absent');
  });

  it('a live nonterminal row wins over an archived resolved row of the same key', async () => {
    const { addAlert, getAlertDedupeState } = await load();
    writeArchive([resolvedRow('a1', 'k1')]);
    await addAlert({ ...base, dedupe_key: 'k1' });
    expect(getAlertDedupeState('k1')).toBe('nonterminal');
  });

  it('an unreadable archive reads indeterminate and raises the alert-archive-unreadable page once', async () => {
    const { getAlertDedupeState, readAllAlerts, ARCHIVE_UNREADABLE_KEY } = await load();
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(getAlertDedupeState('k1')).toBe('indeterminate');
    expect(getAlertDedupeState('k2')).toBe('indeterminate');
    await new Promise((r) => setTimeout(r, 300));
    const pages = readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY);
    expect(pages).toHaveLength(1);
    expect(pages[0]).toMatchObject({ severity: 'critical', category: 'breakage', state: 'scheduled' });
    expect(warn.mock.calls.some((c) => String(c[0]).includes('[ALERT_ARCHIVE][UNREADABLE]'))).toBe(true);
    warn.mockRestore();
  });

  it('flushArchiveUnreadablePage resolves only after the page is written (Langston Gate A C-3: no sleep needed before exit)', async () => {
    const { getAlertDedupeState, readAllAlerts, flushArchiveUnreadablePage, ARCHIVE_UNREADABLE_KEY } = await load();
    await flushArchiveUnreadablePage(); // nothing scheduled yet: resolves at once
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(getAlertDedupeState('k1')).toBe('indeterminate');
    // Synchronously after the refusal the page is only scheduled — this is the window a hard exit used to drop.
    expect(readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY)).toHaveLength(0);
    await flushArchiveUnreadablePage();
    expect(readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY)).toHaveLength(1);
    warn.mockRestore();
  });

  it('the B75 sweep fatal exit writes a page noted earlier in the run before it exits (Langston Gate A fold nit)', async () => {
    const { getAlertDedupeState, readAllAlerts, ARCHIVE_UNREADABLE_KEY } = await load();
    const { runRetentionSweepProcess } = await import('../../scripts/b75-retention-sweep.js');
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let pagesAtExit = -1;
    await runRetentionSweepProcess({
      runCli: async () => {
        expect(getAlertDedupeState('k1')).toBe('indeterminate'); // notes the archive, schedules the page
        throw new Error('crash later in the sweep');
      },
      raiseAlert: (async () => undefined) as never,
      exit: () => { pagesAtExit = readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY).length; },
    });
    expect(pagesAtExit).toBe(1);
    vi.restoreAllMocks();
  });

  it('an index left without its archive is indeterminate, not absent (a missing archive must not read as "never")', async () => {
    const { getAlertDedupeState } = await load();
    fs.writeFileSync(INDEX, '{}');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(getAlertDedupeState('k1')).toBe('indeterminate');
    vi.restoreAllMocks();
    await new Promise((r) => setTimeout(r, 300));
  });
});

describe('addAlert one_shot suppression reaches the archive', () => {
  it('an archived resolved one_shot row suppresses re-creation and returns the archived row', async () => {
    const { addAlert, readAllAlerts } = await load();
    writeArchive([resolvedRow('arch-1', 'once-k')]);
    const got = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    expect(got.id).toBe('arch-1');
    expect(got.state).toBe('resolved');
    expect(readAllAlerts()).toHaveLength(0);
  });

  it('its twin: the same call with no archived row writes a new live row', async () => {
    const { addAlert, readAllAlerts } = await load();
    writeArchive([resolvedRow('arch-1', 'other-k')]);
    const got = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    expect(got.id).not.toBe('arch-1');
    expect(readAllAlerts().map((a) => a.id)).toEqual([got.id]);
  });

  it('a non-one_shot key is NOT suppressed by an archived resolved row (resolved re-arms)', async () => {
    const { addAlert, readAllAlerts } = await load();
    writeArchive([resolvedRow('arch-1', 'rearm-k')]);
    const got = await addAlert({ ...base, dedupe_key: 'rearm-k' });
    expect(got.id).not.toBe('arch-1');
    expect(readAllAlerts()).toHaveLength(1);
  });

  it('an unreadable archive refuses the one_shot write: throws AlertArchiveUnreadable, writes no row', async () => {
    const { addAlert, readAllAlerts, AlertArchiveUnreadable, ARCHIVE_UNREADABLE_KEY } = await load();
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await expect(addAlert({ ...base, dedupe_key: 'once-k', one_shot: true })).rejects.toBeInstanceOf(AlertArchiveUnreadable);
    expect(readAllAlerts().filter((a) => a.dedupe_key === 'once-k')).toHaveLength(0);
    await new Promise((r) => setTimeout(r, 300));
    expect(readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY)).toHaveLength(1);
    vi.restoreAllMocks();
  });

  // Design B r2 §10 pre-deploy item 2 (P-2 through the NEW INDEX): the cases above write the archive by hand with no
  // index, so they reach it by a full scan. Here a real compaction moves the row and builds the index, and the
  // suppression must be answered from that index — an index hit, no scan.
  it('through the index a compaction built: an archived one_shot row suppresses from an index hit, no scan', async () => {
    const { addAlert, readAllAlerts, compactAlertStore } = await load();
    const { __archiveCounters__ } = await import('../../services/system-alert-archive.mjs');
    fs.writeFileSync(TMP, JSON.stringify(resolvedRow('arch-1', 'once-k')) + '\n');
    const c = await compactAlertStore({ pinnedIds: new Set() });
    expect(c.moved).toBe(1);
    expect(fs.existsSync(INDEX)).toBe(true);
    const before = { ...__archiveCounters__ };
    const got = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    expect(got.id).toBe('arch-1');
    expect(readAllAlerts()).toHaveLength(0);
    expect(__archiveCounters__.indexHits).toBeGreaterThan(before.indexHits);
    expect(__archiveCounters__.fullScans).toBe(before.fullScans);
    expect(__archiveCounters__.tailScans).toBe(before.tailScans);
  });

  it('its twin on the same index: a key the index does not hold is a measured absence and writes a new row', async () => {
    const { addAlert, readAllAlerts, compactAlertStore } = await load();
    const { __archiveCounters__ } = await import('../../services/system-alert-archive.mjs');
    fs.writeFileSync(TMP, JSON.stringify(resolvedRow('arch-1', 'other-k')) + '\n');
    await compactAlertStore({ pinnedIds: new Set() });
    const before = { ...__archiveCounters__ };
    const got = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    expect(got.id).not.toBe('arch-1');
    expect(readAllAlerts().map((a) => a.id)).toEqual([got.id]);
    expect(__archiveCounters__.indexHits).toBeGreaterThan(before.indexHits);
    expect(__archiveCounters__.fullScans).toBe(before.fullScans);
    expect(__archiveCounters__.tailScans).toBe(before.tailScans);
  });

  it('a live resolved one_shot row still suppresses without reading the archive (an unreadable archive does not matter)', async () => {
    const { addAlert, resolveAlert, readAllAlerts } = await load();
    const first = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    await resolveAlert(first.id, 'cc-c', '#1234', 'cli');
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    const again = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });
    expect(again.id).toBe(first.id);
    expect(readAllAlerts()).toHaveLength(1);
  });
});

describe('findArchivedAlert and readAlertsWithArchive', () => {
  it('findArchivedAlert: found, absent, indeterminate', async () => {
    const { findArchivedAlert } = await load();
    writeArchive([resolvedRow('arch-1', 'k')]);
    const hit = findArchivedAlert('arch-1');
    expect(hit.kind).toBe('found');
    expect(hit.kind === 'found' && hit.row.resolved_at).toBe('2026-12-01T01:00:00.000Z');
    expect(findArchivedAlert('nope').kind).toBe('absent');
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(findArchivedAlert('arch-1').kind).toBe('indeterminate');
    vi.restoreAllMocks();
    await new Promise((r) => setTimeout(r, 300));
  });

  it('readAlertsWithArchive: archive rows then live rows; a live row of the same id wins', async () => {
    const { addAlert, readAlertsWithArchive } = await load();
    const live = await addAlert({ ...base, dedupe_key: 'live-k' });
    writeArchive([resolvedRow('arch-1', 'k1'), resolvedRow(live.id, 'live-k'), resolvedRow('arch-2', 'k2')]);
    const all = readAlertsWithArchive();
    expect(all.map((a) => a.id)).toEqual(['arch-1', 'arch-2', live.id]);
    expect(all.find((a) => a.id === live.id)!.state).toBe('scheduled');
  });

  it('readAlertsWithArchive throws on an unreadable archive rather than returning the live file alone', async () => {
    const { addAlert, readAlertsWithArchive, AlertArchiveUnreadable } = await load();
    await addAlert({ ...base });
    fs.writeFileSync(ARCHIVE, '{not json}\n');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => readAlertsWithArchive()).toThrow(AlertArchiveUnreadable);
    vi.restoreAllMocks();
    await new Promise((r) => setTimeout(r, 300));
  });
});
