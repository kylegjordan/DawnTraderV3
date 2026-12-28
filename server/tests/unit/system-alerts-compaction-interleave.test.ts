/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3, Langston Gate B condition C-2: compaction's changedAfterSelection branch.
 *
 * Compaction selects resolved rows outside the store lock, appends them to the archive, writes the temp index, and only
 * then takes the lock and drops the rows whose live line is still byte-identical to the line it selected. A row edited
 * in that gap must stay live, even though its selected copy is already in the archive. That leaves the same id in both
 * files, which every reader must treat as one row (live wins).
 *
 * The interleave point is the awaited writeDurably(indexTmp, …) call: the hook below rewrites the live file at that
 * moment, which is the only window in which another writer can change a selected row before the swap. Kept in its own
 * file because the module mocks it needs would apply to every test in a shared file.
 */

import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), `sa-compact-interleave-${process.pid}-`));
const TMP = path.join(DIR, 'system-alerts.jsonl');
process.env.SYSTEM_ALERTS_FILE = TMP;
const ARCHIVE = path.join(DIR, 'system-alerts.archive.jsonl');

const hooks = vi.hoisted(() => ({ beforeIndexWrite: null as null | (() => void) }));

vi.mock('../../services/watchdog-alert-store.mjs', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../services/watchdog-alert-store.mjs')>();
  return {
    ...orig,
    writeDurably: async (p: string, bytes: string) => {
      if (p.includes('archive-index.json.tmp.') && hooks.beforeIndexWrite) {
        const h = hooks.beforeIndexWrite;
        hooks.beforeIndexWrite = null;
        h();
      }
      return orig.writeDurably(p, bytes);
    },
  };
});

vi.mock('../../services/system-alert-archive.mjs', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../services/system-alert-archive.mjs')>();
  return { ...orig, lookupArchive: vi.fn(orig.lookupArchive) };
});

function clean() {
  for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { force: true, recursive: true });
}
beforeEach(clean);
afterAll(() => fs.rmSync(DIR, { force: true, recursive: true }));

const NOW = Date.parse('2026-12-28T12:00:00.000Z');
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

function resolvedRow(id: string, key: string, resolvedAgoDays: number, extra: Record<string, unknown> = {}) {
  const at = iso(NOW - resolvedAgoDays * DAY - 3_600_000);
  return {
    id, created_at: at, triggers_at: at, category: 'breakage', severity: 'warning', title: id, body: 'b',
    metadata: {}, state: 'resolved', fired_at: at, acknowledged_at: null, acknowledged_by: null,
    resolved_at: iso(NOW - resolvedAgoDays * DAY), resolved_by_claimed: 'cc-c', resolution_evidence: 'test',
    dedupe_key: key, ...extra,
  };
}

const lines = (file: string) => fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

describe('compactAlertStore — a selected row edited before the swap (Gate B C-2)', () => {
  it('stays live, keeps its resolved copy in the archive, is not moved, and reads back as exactly one row', async () => {
    const mod = await import('../../services/system-alerts.js');
    const archiveMod = await import('../../services/system-alert-archive.mjs');
    const edited = resolvedRow('edit-1', 'k-edit', 10, { resolution_evidence: 'edited after selection, a longer value' });
    fs.writeFileSync(TMP, [resolvedRow('move-1', 'k-move', 10), resolvedRow('edit-1', 'k-edit', 10)]
      .map((r) => JSON.stringify(r)).join('\n') + '\n');

    let hookRan = false;
    hooks.beforeIndexWrite = () => {
      hookRan = true;
      // Another writer rewrites edit-1 after selection and after the archive append, before the lock is taken.
      fs.writeFileSync(TMP, [resolvedRow('move-1', 'k-move', 10), edited].map((r) => JSON.stringify(r)).join('\n') + '\n');
    };

    const r = await mod.compactAlertStore({ nowMs: NOW, pinnedIds: new Set() });
    expect(hookRan).toBe(true);
    expect(r).toMatchObject({ selected: 2, moved: 1, changedAfterSelection: 1, liveRows: 1 });

    // The edited row stays live with its new content; its selected (resolved) copy is in the archive.
    expect(lines(TMP).map((l) => [l.id, l.resolution_evidence])).toEqual([['edit-1', edited.resolution_evidence]]);
    const archived = lines(ARCHIVE);
    expect(archived.map((l) => l.id)).toEqual(['move-1', 'edit-1']);
    expect(archived.every((l) => l.state === 'resolved')).toBe(true);
    expect(archived.find((l) => l.id === 'edit-1').resolution_evidence).toBe('test');

    // Readers see one row per id, and the live copy wins; the by-id archive lookup is never used for it.
    const lookup = vi.mocked(archiveMod.lookupArchive);
    lookup.mockClear();
    const all = mod.readAlertsWithArchive();
    expect(all.filter((a) => a.id === 'edit-1')).toHaveLength(1);
    expect(all.find((a) => a.id === 'edit-1')!.resolution_evidence).toBe(edited.resolution_evidence);
    expect(all.map((a) => a.id).sort()).toEqual(['edit-1', 'move-1']);
    expect(lookup).not.toHaveBeenCalled();
  });

  it('a throw after the temp index is written leaves no temp index behind (Gate B nit ii)', async () => {
    const mod = await import('../../services/system-alerts.js');
    fs.writeFileSync(TMP, JSON.stringify(resolvedRow('move-1', 'k-move', 10)) + '\n');
    const INDEX = path.join(DIR, 'system-alerts.archive-index.json');
    // Make the in-lock rename of the temp index fail: the index path is a non-empty directory.
    hooks.beforeIndexWrite = () => {
      fs.mkdirSync(INDEX);
      fs.writeFileSync(path.join(INDEX, 'blocker'), 'x');
    };
    await expect(mod.compactAlertStore({ nowMs: NOW, pinnedIds: new Set() })).rejects.toThrow();
    expect(fs.readdirSync(DIR).filter((f) => f.includes('.tmp.'))).toEqual([]);
    expect(fs.existsSync(path.join(DIR, 'system-alerts.compact.lock'))).toBe(false);
  });
});
