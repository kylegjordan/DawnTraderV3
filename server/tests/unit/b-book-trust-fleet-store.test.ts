import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { beginBookFleetBoot, saveBookFleetHolds, type BookFleetEvent, type BookFleetHold } from '../../services/book-trust-fleet-store.js';
import type { SystemAlert } from '../../services/system-alerts.js';

const faults = vi.hoisted(() => ({ afterReplace: null as string | null, flush: null as string | null }));
vi.mock('../../services/watchdog-alert-store.mjs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/watchdog-alert-store.mjs')>();
  return {
    ...actual,
    async writeDurably(path: string, bytes: Buffer | string) {
      await actual.writeDurably(path, bytes);
      if (path === faults.afterReplace) throw new Error('test failure after replace');
    },
  };
});
vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs/promises')>();
  return {
    ...actual,
    async open(...args: Parameters<typeof actual.open>) {
      const handle = await actual.open(...args);
      if (args[0] === faults.flush && args[1] === 'r+') {
        handle.sync = async () => { throw new Error('test durability sync failure'); };
      }
      return handle;
    },
  };
});

const EPISODE = '2026-12-18T21:44:00.000Z';
const independent = JSON.stringify({
  schema_version: 1,
  id: randomUUID(),
  state: 'scheduled',
  category: 'breakage',
  severity: 'warning',
  created_at: EPISODE,
  triggers_at: EPISODE,
  fired_at: null,
  acknowledged_at: null,
  acknowledged_by: null,
  resolved_at: null,
  resolved_by_claimed: null,
  resolved_by_transport: null,
  resolution_evidence: null,
  recurrence_interval_seconds: null,
  dedupe_key: 'independent-test-warning',
  title: 'Independent warning control',
  body: 'Preserve this row through fleet projection.',
  metadata: {},
} satisfies SystemAlert) + '\n';
let root: string;
let ledger: string;
let custody: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'dt-book-fleet-test-'));
  ledger = join(root, 'system-alerts.jsonl');
  custody = `${ledger}.book-trust-fleet.json`;
  await writeFile(ledger, independent);
});

afterEach(async () => {
  faults.afterReplace = null;
  faults.flush = null;
  for (const file of await readdir(root)) await unlink(join(root, file));
  await rmdir(root);
});

const readNoLegacy = () => [];
const hold: BookFleetHold = {
  symbol: 'SOL/USD', state: 'suspect', episodeStartIso: EPISODE, reason: 'checksum_mismatch', legacyKeys: [],
};

describe('Book Trust Fleet Guard boot custody', () => {
  it('writes and reads a dirty marker, survives a restart and rejects a retired boot writer', async () => {
    const first = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(first).toMatchObject({ verifyUnknown: true, holds: [] });
    expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({ bootId: first.bootId, clean: false, revision: 1 });
    await saveBookFleetHolds(ledger, first.bootId, [hold]);
    await saveBookFleetHolds(ledger, first.bootId, [hold]);
    expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({ revision: 2, holds: [hold] });

    const next = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(next).toMatchObject({ verifyUnknown: true, holds: [hold] });
    expect(next.bootId).not.toBe(first.bootId);
    await expect(saveBookFleetHolds(ledger, first.bootId, [])).rejects.toThrow('no longer owns the boot');
    expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({ bootId: next.bootId, clean: false, revision: 3, holds: [hold] });
    expect(await readFile(ledger, 'utf8')).toBe(independent);
  });

  it('refuses missing, corrupt and mismatched custody after activation', async () => {
    const initial = await beginBookFleetBoot(ledger, readNoLegacy);
    const saved = await readFile(custody, 'utf8');
    await unlink(custody);
    await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow('custody or activation record is missing');
    await expect(readFile(custody)).rejects.toMatchObject({ code: 'ENOENT' });
    await writeFile(custody, '{');
    await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow();
    expect(await readFile(custody, 'utf8')).toBe('{');
    await writeFile(custody, JSON.stringify({ ...JSON.parse(saved), activationId: randomUUID() }));
    await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow('activation identity differs');
    await writeFile(custody, saved);
    const next = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(next.bootId).not.toBe(initial.bootId);
    expect(await readFile(ledger, 'utf8')).toBe(independent);
  });

  it('restores every exact unresolved legacy ID and excludes a resolved and an independent row', async () => {
    const older = '2026-12-18T21:40:00.000Z';
    const keys = [EPISODE, older].map((episode) => `book_untrusted:SOL/USD:${episode}`);
    const alerts = [
      { dedupe_key: keys[0], state: 'active', metadata: { symbol: 'SOL/USD', episode_start: EPISODE } },
      { dedupe_key: keys[1], state: 'acknowledged', metadata: { symbol: 'SOL/USD', episode_start: older } },
      { dedupe_key: `book_untrusted:ETH/USD:${EPISODE}`, state: 'resolved', metadata: { symbol: 'ETH/USD', episode_start: EPISODE } },
      { dedupe_key: 'unrelated-alert', state: 'active', metadata: {} },
    ] as const;
    const boot = await beginBookFleetBoot(ledger, () => [...alerts]);
    expect(boot.holds).toEqual([{
      ...hold, state: 'untrusted', reason: 'legacy_book_hold', legacyKeys: keys,
    }]);
    expect(await readFile(ledger, 'utf8')).toBe(independent);
  });

  it('holds a new book even if a crash happened before the first hold write', async () => {
    const initialization = await beginBookFleetBoot(ledger, readNoLegacy);
    const next = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(next.bootId).not.toBe(initialization.bootId);
    expect(next).toMatchObject({ verifyUnknown: true, holds: [] });
  });
});

function confirm(symbol: string, confirmedAt = EPISODE): Extract<BookFleetEvent, { kind: 'confirmed' }> {
  return {
    kind: 'confirmed',
    confirmation: {
      id: randomUUID(), symbol, episodeStartIso: confirmedAt, confirmedAt,
      reason: 'snapshot_mismatch', ours: 123, theirs: 456, precision: { price: 2, qty: 6 },
      mismatches: 2, resyncs: 1, subscribeRejected: 0, unsubscribeRejected: 0,
    },
  };
}

describe('Book Trust Fleet Guard alert projection', () => {
  const neighbor = Buffer.concat([Buffer.from(independent), Buffer.from([0xff, 10])]);
  const projected = async () => {
    const bytes = await readFile(ledger);
    expect(bytes.subarray(0, neighbor.length)).toEqual(neighbor);
    return JSON.parse(bytes.subarray(neighbor.length).toString('utf8'));
  };

  it('repairs a missing projection after custody committed, and replays the same ID on the next boot', async () => {
    const first = await beginBookFleetBoot(ledger, readNoLegacy);
    const event = confirm(hold.symbol);
    await unlink(ledger);
    await mkdir(ledger);
    try {
      await expect(saveBookFleetHolds(ledger, first.bootId, [hold], [event])).rejects.toMatchObject({ code: 'EISDIR' });
    } finally {
      await rmdir(ledger);
    }
    const saved = JSON.parse(await readFile(custody, 'utf8'));
    expect(saved).toMatchObject({
      fleet: { revision: 1, members: [{ confirmation: event.confirmation, recovery: null }] },
    });

    await writeFile(ledger, neighbor);
    const next = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(next.holds).toEqual([hold]);
    const row = await projected();
    expect(row).toMatchObject({
      id: saved.fleet.alertId, state: 'scheduled', metadata: { fleet_revision: 1, fleet_members: saved.fleet.members },
    });
    await saveBookFleetHolds(ledger, next.bootId, [hold], [event]);
    await beginBookFleetBoot(ledger, readNoLegacy);
    expect(await projected()).toEqual(row);
  });

  it('repairs a stale row in place with all occurrences and refuses ahead or conflicting history', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const first = confirm('SOL/USD');
    const second = confirm('ETH/USD');
    const repeated = confirm('SOL/USD', '2026-12-18T21:46:00.000Z');
    const recovery = { at: '2026-12-18T21:45:00.000Z', checksum: 456, by: 'codex-b' };
    await writeFile(ledger, neighbor);
    await saveBookFleetHolds(ledger, bootId, [hold], [first]);
    const initial = await projected();
    await saveBookFleetHolds(ledger, bootId, [hold], [
      second, { kind: 'recovered', id: first.confirmation.id, recovery }, repeated,
    ]);

    const stale = {
      ...initial, state: 'active', fired_at: recovery.at, metadata: { ...initial.metadata, operator_note: 'retain' },
    };
    const replaceProjection = (row: typeof stale) => writeFile(ledger, Buffer.concat([
      neighbor, Buffer.from(JSON.stringify(row) + '\n'),
    ]));
    await replaceProjection(stale);
    await beginBookFleetBoot(ledger, readNoLegacy);
    const repaired = await projected();
    expect(repaired).toMatchObject({
      id: initial.id, state: 'active', fired_at: recovery.at,
      metadata: {
        fleet_revision: 4, operator_note: 'retain', fleet_members: [
          { confirmation: first.confirmation, recovery }, { confirmation: second.confirmation, recovery: null },
          { confirmation: repeated.confirmation, recovery: null },
        ],
      },
    });
    const before = await readFile(custody);
    for (const metadata of [
      { ...repaired.metadata, fleet_revision: 5 },
      { ...repaired.metadata, fleet_members: repaired.metadata.fleet_members.slice(1) },
    ]) {
      await replaceProjection({ ...repaired, metadata });
      await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow(/ledger (revision|member history) differs/);
      expect(await readFile(custody)).toEqual(before);
      expect((await projected()).metadata).toEqual(metadata);
    }
    const partial = Buffer.concat([neighbor, Buffer.from(`{"id":"${initial.id}",\n`)]);
    await writeFile(ledger, partial);
    await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow('unreadable bytes for this fleet');
    expect(await readFile(ledger)).toEqual(partial);
    expect(await readFile(custody)).toEqual(before);
  });

  it('serializes competing member writes into one fleet row and preserves both confirmations', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const events = [confirm('SOL/USD'), confirm('ETH/USD')];
    const holds = events.map(({ confirmation }) => ({ ...hold, symbol: confirmation.symbol }));
    await writeFile(ledger, neighbor);
    await Promise.all(events.map((event) => saveBookFleetHolds(ledger, bootId, holds, [event])));
    const row = await projected();
    expect(row.metadata).toMatchObject({
      fleet_revision: 2,
      fleet_members: expect.arrayContaining(events.map(({ confirmation }) => ({ confirmation, recovery: null }))),
    });
    const current = JSON.parse(await readFile(custody, 'utf8'));
    expect(current.fleet.alertId).toBe(row.id);
  });

  it('requires a durability sync before accepting visible bytes from an interrupted replacement', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const event = confirm(hold.symbol);
    await writeFile(ledger, neighbor);
    faults.afterReplace = ledger;
    await expect(saveBookFleetHolds(ledger, bootId, [hold], [event])).rejects.toThrow('test failure after replace');
    const rowAfterReplace = await projected();
    expect(rowAfterReplace.metadata.fleet_revision).toBe(1);

    faults.afterReplace = null;
    faults.flush = ledger;
    await expect(saveBookFleetHolds(ledger, bootId, [hold], [event])).rejects.toThrow('test durability sync failure');
    faults.flush = null;
    await saveBookFleetHolds(ledger, bootId, [hold], [event]);
    expect(await projected()).toEqual(rowAfterReplace);
  });
});
