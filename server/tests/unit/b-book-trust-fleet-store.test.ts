import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { beginBookFleetBoot, saveBookFleetHolds, type BookFleetHold } from '../../services/book-trust-fleet-store.js';

const EPISODE = '2026-12-18T21:44:00.000Z';
const independent = JSON.stringify({ id: randomUUID(), state: 'scheduled' }) + '\n';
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
