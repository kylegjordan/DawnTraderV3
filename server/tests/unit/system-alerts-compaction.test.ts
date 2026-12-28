/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3 piece 3 (design B r2 §4, Langston ruling §9): alert compaction.
 *
 * The store is pointed at a temp file via SYSTEM_ALERTS_FILE. Each test writes a live file by hand, compacts, and reads
 * the live file, the archive and the index back through the same paths the store's readers use.
 */

import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), `sa-compact-${process.pid}-`));
const TMP = path.join(DIR, 'system-alerts.jsonl');
process.env.SYSTEM_ALERTS_FILE = TMP;
const ARCHIVE = path.join(DIR, 'system-alerts.archive.jsonl');
const INDEX = path.join(DIR, 'system-alerts.archive-index.json');
const LOCK = path.join(DIR, 'system-alerts.compact.lock');

function clean() {
  for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { force: true, recursive: true });
}
beforeEach(clean);
afterAll(() => fs.rmSync(DIR, { force: true, recursive: true }));

const NOW = Date.parse('2026-12-28T12:00:00.000Z');
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

function row(id: string, key: string, state: string, resolvedAgoDays: number | null, extra: Record<string, unknown> = {}) {
  const at = iso(NOW - (resolvedAgoDays ?? 1) * DAY - 3_600_000);
  return {
    id, created_at: at, triggers_at: at, category: 'breakage', severity: 'warning', title: id, body: 'b',
    metadata: {}, state, fired_at: at, acknowledged_at: null, acknowledged_by: null,
    resolved_at: state === 'resolved' && resolvedAgoDays !== null ? iso(NOW - resolvedAgoDays * DAY) : null,
    resolved_by_claimed: state === 'resolved' ? 'cc-c' : null, resolution_evidence: state === 'resolved' ? 'test' : null,
    dedupe_key: key, ...extra,
  };
}

function writeLive(rows: object[]) {
  fs.writeFileSync(TMP, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
}

const liveIds = () => fs.readFileSync(TMP, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id);
const archiveIds = () => fs.readFileSync(ARCHIVE, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id);

async function load() {
  return import('../../services/system-alerts.js');
}

describe('compactAlertStore', () => {
  it('moves only resolved rows older than the age, and readers still find them', async () => {
    const { compactAlertStore, getAlertDedupeState, findArchivedAlert, readAlertsWithArchive } = await load();
    writeLive([
      row('old-1', 'k-old', 'resolved', 10),
      row('new-1', 'k-new', 'resolved', 2),
      row('act-1', 'k-act', 'active', null),
      row('old-2', 'k-old2', 'resolved', 8),
    ]);
    const r = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(r).toMatchObject({ selected: 2, moved: 2, changedAfterSelection: 0, pinned: 0, liveRows: 2 });
    expect(liveIds()).toEqual(['new-1', 'act-1']);
    expect(archiveIds()).toEqual(['old-1', 'old-2']);
    expect(getAlertDedupeState('k-old')).toBe('resolved');      // answered from the archive
    expect(getAlertDedupeState('k-act')).toBe('nonterminal');
    expect(findArchivedAlert('old-2').kind).toBe('found');
    expect(readAlertsWithArchive().map((a) => a.id).sort()).toEqual(['act-1', 'new-1', 'old-1', 'old-2']);
    const idx = JSON.parse(fs.readFileSync(INDEX, 'utf8'));
    expect(Object.keys(idx.ids).sort()).toEqual(['old-1', 'old-2']);
    expect(idx.archive.size).toBe(String(fs.statSync(ARCHIVE).size)); // the index describes the archive as written
  });

  it('never archives an id a watchdog state file pins', async () => {
    const { compactAlertStore } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10), row('old-pinned', 'k2', 'resolved', 10)]);
    const r = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set(['old-pinned']) });
    expect(r).toMatchObject({ moved: 1, pinned: 1 });
    expect(liveIds()).toEqual(['old-pinned']);
  });

  it('reads the pins from the watchdog state files when none are passed', async () => {
    const { compactAlertStore } = await load();
    const { createHash } = await import('node:crypto');
    const key = 'watchdog-http';
    const statePath = `${path.resolve(TMP)}.watchdog-${createHash('sha256').update(key).digest('hex')}.json`;
    const pinnedRow = row('11111111-1111-4111-8111-111111111111', key, 'resolved', 10);
    fs.writeFileSync(statePath, JSON.stringify({
      version: 1, key, infoClosed: false, lastOccurrenceId: null,
      queue: [{ row: pinnedRow, recovery: null, matchedId: pinnedRow.id }],
    }));
    writeLive([pinnedRow, row('old-1', 'k1', 'resolved', 10)]);
    const r = await compactAlertStore({ nowMs: NOW });
    expect(r).toMatchObject({ moved: 1, pinned: 1 });
    expect(liveIds()).toEqual([pinnedRow.id]);
  });

  it('applies the backfill rule to an unprovenanced resolved row as it archives it', async () => {
    const { compactAlertStore } = await load();
    writeLive([row('pre-f3b', 'k1', 'resolved', null, {
      resolved_at: null, resolved_by_claimed: null, resolution_evidence: null,
      acknowledged_at: iso(NOW - 20 * DAY), acknowledged_by: 'cc-a',
    })]);
    const r = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(r.moved).toBe(1);
    const archived = JSON.parse(fs.readFileSync(ARCHIVE, 'utf8').trim());
    expect(archived).toMatchObject({
      resolved_at: iso(NOW - 20 * DAY), resolved_by_claimed: 'cc-a', resolution_evidence: 'provenance-unknown-pre-F3b',
    });
  });

  it('cuts a torn final archive segment before it appends, and a second run moves nothing', async () => {
    const { compactAlertStore } = await load();
    const prior = row('prior', 'kp', 'resolved', 30);
    fs.writeFileSync(ARCHIVE, `${JSON.stringify(prior)}\n{"id":"torn","sta`);
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    const r = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(r.tornBytesTruncated).toBe('{"id":"torn","sta'.length);
    expect(archiveIds()).toEqual(['prior', 'old-1']);
    const again = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(again).toMatchObject({ selected: 0, moved: 0 });
  });

  it('refuses while another live process holds the compaction lock, and reaps a dead holder', async () => {
    const { compactAlertStore, CompactionInFlight } = await load();
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, at: iso(NOW) }));
    await expect(compactAlertStore({ nowMs: NOW, pinnedIds: new Set() })).rejects.toBeInstanceOf(CompactionInFlight);
    expect(liveIds()).toEqual(['old-1']);
    fs.writeFileSync(LOCK, JSON.stringify({ pid: 2_147_483_646, at: iso(NOW) })); // no such process
    const r = await compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(r.moved).toBe(1);
    expect(fs.existsSync(LOCK)).toBe(false);
  });

  it('refuses on an unreadable archive and leaves the live file untouched', async () => {
    const { compactAlertStore, AlertArchiveUnreadable, flushArchiveUnreadablePage } = await load();
    fs.writeFileSync(ARCHIVE, 'not json\n');
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    const before = fs.readFileSync(TMP, 'utf8');
    await expect(compactAlertStore({ nowMs: NOW, pinnedIds: new Set() })).rejects.toBeInstanceOf(AlertArchiveUnreadable);
    // Read before the page lands: the refusal itself changes nothing (the page, nit i, is written after).
    expect(fs.readFileSync(TMP, 'utf8')).toBe(before);
    expect(fs.existsSync(LOCK)).toBe(false);
    await flushArchiveUnreadablePage(); // let the scheduled page finish before the next test cleans the directory
  });
  it('an unreadable archive found by compaction raises the durable page once flushed (Gate B nit i)', async () => {
    const { compactAlertStore, flushArchiveUnreadablePage, readAllAlerts, ARCHIVE_UNREADABLE_KEY, __resetArchiveUnreadableDebounce__ } = await load();
    __resetArchiveUnreadableDebounce__();
    fs.writeFileSync(ARCHIVE, 'not json\n');
    writeLive([row('old-1', 'k1', 'resolved', 10)]);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await expect(compactAlertStore({ nowMs: NOW, pinnedIds: new Set() })).rejects.toThrow();
    await flushArchiveUnreadablePage();
    const pages = readAllAlerts().filter((a) => a.dedupe_key === ARCHIVE_UNREADABLE_KEY);
    expect(pages).toHaveLength(1);
    expect(pages[0].severity).toBe('critical');
    warn.mockRestore();
  });
});
