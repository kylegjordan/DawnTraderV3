import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  beginBookFleetBoot, claimBookFleetDelivery, finishBookFleetDelivery, readBookFleetDeliveryClaim,
  saveBookFleetHolds, sealBookFleetShutdown, type BookFleetEvent, type BookFleetHold,
} from '../../services/book-trust-fleet-store.js';
import { RESURFACE_MAX_BACKOFF_MULT, RESURFACE_TTL_MS, type SystemAlert } from '../../services/system-alerts.js';

const faults = vi.hoisted(() => ({
  beforeReplace: null as string | null, afterReplace: null as string | null, flush: null as string | null,
  beforeResolution: false,
  afterCleanWrite: null as (() => Promise<void>) | null,
}));
vi.mock('../../services/watchdog-alert-store.mjs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/watchdog-alert-store.mjs')>();
  return {
    ...actual,
    async writeDurably(path: string, bytes: Buffer | string) {
      if (path === faults.beforeReplace) throw new Error('test failure before replace');
      if (faults.beforeResolution && path.endsWith('.book-trust-fleet.json')
        && JSON.parse(bytes.toString()).fleet?.resolution) throw new Error('test failure before resolution');
      await actual.writeDurably(path, bytes);
      if (path.endsWith('.book-trust-fleet.json') && JSON.parse(bytes.toString()).clean) await faults.afterCleanWrite?.();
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
  faults.beforeReplace = null;
  faults.afterReplace = null;
  faults.flush = null;
  faults.beforeResolution = false;
  faults.afterCleanWrite = null;
  vi.unstubAllEnvs();
  for (const file of await readdir(root)) await unlink(join(root, file));
  await rmdir(root);
});

describe('Book Trust Fleet Guard Discord receipts', () => {
  const gap = (remindersSent: number) => RESURFACE_TTL_MS.active.warning
    * Math.min(2 ** remindersSent, RESURFACE_MAX_BACKOFF_MULT);

  it.each([
    [false, 'truncated'],
    [true, 'truncated'],
    [true, 'invalid UTF-8'],
  ] as const)('preserves a damaged fleet line during real dispatch (ordinary due=%s, %s)', async (ordinary, damage) => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    await saveBookFleetHolds(ledger, bootId, [hold], [confirm(hold.symbol)]);
    const saved = await readFile(custody);
    const { alertId } = JSON.parse(saved.toString()).fleet;
    const row = JSON.parse((await readFile(ledger, 'utf8')).split('\n').find((line) => line.includes(alertId))!);
    const damaged = damage === 'truncated'
      ? Buffer.concat([Buffer.from(`{"id":"${alertId}",`), Buffer.from([0xff, 13, 10])])
      : Buffer.from(JSON.stringify({ ...row, title: '\u00ff' }) + '\n', 'latin1');
    if (damage === 'invalid UTF-8') expect(JSON.parse(damaged.toString('utf8')).id).toBe(alertId);
    await writeFile(ledger, ordinary ? Buffer.concat([damaged, Buffer.from(independent)]) : damaged);
    const posts: string[] = [];
    const listener = createServer((request, response) => {
      let raw = '';
      request.setEncoding('utf8');
      request.on('data', (text: string) => { raw += text; });
      request.on('end', () => {
        posts.push(JSON.parse(raw).content);
        response.writeHead(204).end();
      });
    });
    listener.listen(0, '127.0.0.1');
    await once(listener, 'listening');
    const address = listener.address();
    if (!address || typeof address === 'string') throw new Error('Missing local test socket');
    try {
      const run = await promisify(execFile)(process.execPath, ['--import', 'tsx', 'scripts/system-alerts.ts', 'fire-due'], {
        env: { ...process.env, SYSTEM_ALERTS_FILE: ledger, ALERTS_DISCORD_WEBHOOK_URL: `http://127.0.0.1:${address.port}/alerts` },
        timeout: 12_000,
      }).then(({ stderr }) => ({ code: 0, stderr }), ({ code, stderr }) => ({ code, stderr }));
      expect(run).toMatchObject({ code: 1, stderr: expect.stringContaining('unreadable bytes for this fleet') });
      const raw = await readFile(ledger);
      expect(raw.subarray(0, damaged.length)).toEqual(damaged);
      expect(await readFile(custody)).toEqual(saved);
      expect(posts).toHaveLength(ordinary ? 1 : 0);
      if (ordinary) {
        expect(posts[0]).toContain('Independent warning control');
        expect(JSON.parse(raw.subarray(damaged.length).toString())).toMatchObject({ state: 'active' });
      }
    } finally {
      listener.closeAllConnections();
      await new Promise<void>((resolve) => { listener.close(() => resolve()); });
    }
  });

  it('retains the occurrence after a lost receipt and requires the successor claim for delivery', async () => {
    const now = Date.parse(EPISODE) + 60_000;
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    await saveBookFleetHolds(ledger, bootId, [hold], [confirm(hold.symbol)]);
    const first = (await claimBookFleetDelivery(ledger, gap, now))!;
    expect(first.alert.fired_at).toBe(new Date(now).toISOString());
    expect(await claimBookFleetDelivery(ledger, gap, now + 89_999)).toBeNull();
    faults.beforeReplace = custody;
    await expect(finishBookFleetDelivery(ledger, first.claim, true, now + 11_000)).rejects.toThrow('test failure before replace');
    faults.beforeReplace = null;

    await beginBookFleetBoot(ledger, readNoLegacy);
    const successor = (await claimBookFleetDelivery(ledger, gap, now + 90_000))!;
    expect(successor.claim.alertId).toBe(first.claim.alertId);
    expect(successor.claim.occurrence).toBe(0);
    expect(successor.claim.token).not.toBe(first.claim.token);
    expect(await readBookFleetDeliveryClaim(ledger, first.claim, now + 90_001)).toBeNull();
    expect(await finishBookFleetDelivery(ledger, first.claim, true, now + 90_001)).toBe(false);
    const deliveredAt = now + 95_000;
    expect(await finishBookFleetDelivery(ledger, successor.claim, true, deliveredAt)).toBe(true);

    const due = deliveredAt + gap(0);
    expect(await claimBookFleetDelivery(ledger, gap, due - 1)).toBeNull();
    const reminder = (await claimBookFleetDelivery(ledger, gap, due))!;
    expect(reminder.claim.occurrence).toBe(1);
    expect(reminder.alert.metadata.fleet_delivery_receipts).toEqual([{
      token: successor.claim.token, occurrence: 0, deliveredAt: new Date(deliveredAt).toISOString(),
    }]);
    expect(await finishBookFleetDelivery(ledger, reminder.claim, false, due + 1)).toBe(true);
    const retry = (await claimBookFleetDelivery(ledger, gap, due + 2))!;
    expect(retry.claim.occurrence).toBe(1);
    expect(retry.alert.metadata.resurface_count).toBe(0);
    expect(await finishBookFleetDelivery(ledger, retry.claim, true, due + 3)).toBe(true);
    expect(await claimBookFleetDelivery(ledger, gap, due + 3 + gap(1) - 1)).toBeNull();
    expect((await claimBookFleetDelivery(ledger, gap, due + 3 + gap(1)))?.claim.occurrence).toBe(2);
  });

  it('uses the ordinary CLI to rediscover custody and arbitrate overlapping dispatch to a loopback sink', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    await saveBookFleetHolds(ledger, bootId, [hold], [confirm(hold.symbol)]);
    const original = JSON.parse(await readFile(custody, 'utf8'));
    const alertId = original.fleet.alertId;
    await writeFile(ledger, independent);
    const posts: string[] = [];
    let firstResponse: ServerResponse | undefined;
    let firstFleetPost!: () => void;
    const arrived = new Promise<void>((resolve) => { firstFleetPost = resolve; });
    const listener = createServer((request, response) => {
      let raw = '';
      request.setEncoding('utf8');
      request.on('data', (text: string) => { raw += text; });
      request.on('end', () => {
        const { content } = JSON.parse(raw) as { content: string };
        posts.push(content);
        if (content.startsWith(`[Fleet ${alertId}`) && !firstResponse) {
          firstResponse = response;
          firstFleetPost();
        } else response.writeHead(204).end();
      });
    });
    listener.listen(0, '127.0.0.1');
    await once(listener, 'listening');
    const address = listener.address();
    if (!address || typeof address === 'string') throw new Error('Missing local test socket');
    const subprocess = promisify(execFile);
    const children: ReturnType<typeof run>[] = [];
    function run() {
      return subprocess(process.execPath, ['--import', 'tsx', 'scripts/system-alerts.ts', 'fire-due'], {
        env: {
          ...process.env, SYSTEM_ALERTS_FILE: ledger, ALERTS_DISCORD_WEBHOOK_URL: `http://127.0.0.1:${address.port}/alerts`,
        },
        timeout: 12_000,
      });
    }
    try {
      const firstProcess = run();
      children.push(firstProcess);
      await Promise.race([arrived, firstProcess.then(() => { throw new Error('Missing fleet post'); })]);
      const overlap = run();
      children.push(overlap);
      await overlap;
      expect(posts).toHaveLength(2);
      expect(posts[0]).toContain('Independent warning control');
      expect(posts[1]).toMatch(new RegExp(`^\\[Fleet ${alertId} · first\\]`));
      firstResponse!.writeHead(503).end();
      await firstProcess;
      const retry = run();
      children.push(retry);
      await retry;
      expect(posts).toHaveLength(3);
      expect(posts[2]).toMatch(new RegExp(`^\\[Fleet ${alertId} · first\\]`));
      const alerts = (await readFile(ledger, 'utf8')).trim().split('\n').map((line) => JSON.parse(line));
      expect(alerts).toHaveLength(2);
      expect(alerts.find((row) => row.id === alertId)).toMatchObject({
        state: 'active', metadata: { fleet_delivery_receipts: [expect.objectContaining({ occurrence: 0 })] },
      });
    } finally {
      listener.closeAllConnections();
      await new Promise<void>((resolve) => { listener.close(() => resolve()); });
      await Promise.allSettled(children);
    }
  }, 30_000);
});

const readNoLegacy = () => [];
const hold: BookFleetHold = {
  symbol: 'SOL/USD', state: 'suspect', episodeStartIso: EPISODE, reason: 'checksum_mismatch', legacyKeys: [],
};

describe('Book Trust Fleet Guard boot custody', () => {
  it.each(['beforeReplace', 'afterReplace', 'expired'] as const)('verifies unknown books after an interrupted clean commit: %s', async (fault) => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const pending = `${ledger}.book-trust-fleet.shutdown-pending`;
    const deadline = Date.now() + 1_000;
    if (fault === 'expired') {
      let release!: () => void;
      const pausedWrite = new Promise<void>((done) => { release = done; });
      faults.afterCleanWrite = () => pausedWrite;
      try {
        await expect(sealBookFleetShutdown(ledger, bootId, deadline, () => true)).resolves.toBe(false);
        expect(JSON.parse(await readFile(custody, 'utf8')).clean).toBe(true);
        expect(await readFile(pending, 'utf8')).toBe(bootId);
      } finally {
        release();
      }
    } else {
      faults[fault] = custody;
      await expect(sealBookFleetShutdown(ledger, bootId, deadline, () => true)).rejects.toThrow('test failure');
      faults[fault] = null;
    }
    expect(await readFile(pending, 'utf8')).toBe(bootId);
    expect(JSON.parse(await readFile(custody, 'utf8')).clean).toBe(fault !== 'beforeReplace');
    expect(await beginBookFleetBoot(ledger, readNoLegacy)).toMatchObject({ verifyUnknown: true });
    await expect(readFile(pending)).rejects.toMatchObject({ code: 'ENOENT' });
    expect(await readFile(ledger, 'utf8')).toBe(independent);
  });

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

  it.each(['legacy', 'fleet'] as const)('requires fresh verification when an open %s row appears after a clean shutdown', async (kind) => {
    const first = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(await sealBookFleetShutdown(ledger, first.bootId, Date.now() + 2_000, () => true)).toBe(true);
    const id = randomUUID();
    const afterSeal = {
      ...JSON.parse(independent), id, state: 'active', fired_at: EPISODE,
      dedupe_key: kind === 'legacy' ? `book_untrusted:${hold.symbol}:${EPISODE}` : `book-trust-fleet:${id}`,
      metadata: { symbol: hold.symbol, episode_start: EPISODE },
    };
    await writeFile(ledger, independent + JSON.stringify(afterSeal) + '\n');

    expect(await beginBookFleetBoot(ledger, () => [afterSeal])).toMatchObject({
      verifyUnknown: true,
      holds: kind === 'legacy' ? [expect.objectContaining({ symbol: hold.symbol, legacyKeys: [afterSeal.dedupe_key] })] : [],
    });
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

describe('Book Trust Fleet Guard resolution', () => {
  const gap = () => 60_000;
  const readRows = async (): Promise<SystemAlert[]> =>
    (await readFile(ledger, 'utf8')).trimEnd().split('\n').map((line) => JSON.parse(line));
  const recover = (event: ReturnType<typeof confirm>): BookFleetEvent => ({
    kind: 'recovered',
    id: event.confirmation.id,
    recovery: { at: EPISODE, checksum: 456, by: 'codex-b' },
  });

  async function lifecycle() {
    vi.stubEnv('SYSTEM_ALERTS_FILE', ledger);
    vi.resetModules();
    return import('../../services/system-alerts.js');
  }

  it('projects each terminal re-check once and refuses a different result for the same request', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const member = confirm('SOL/USD');
    const request: BookFleetEvent = {
      kind: 'rechecked', id: member.confirmation.id,
      recheck: {
        requestId: randomUUID(), accountId: 'authenticated-operator', by: 'codex-b',
        requestedAt: EPISODE, finishedAt: EPISODE, outcome: 'resync_no_snapshot_within_30s',
      },
    };
    await saveBookFleetHolds(ledger, bootId, [hold], [member, request]);
    const [control, projected] = await readRows();
    expect(projected.metadata.fleet_members).toEqual([
      { confirmation: member.confirmation, recovery: null, rechecks: [request.recheck] },
    ]);
    await writeFile(ledger, independent);
    await saveBookFleetHolds(ledger, bootId, [hold], [request]);
    expect(await readRows()).toEqual([control, projected]);
    await expect(saveBookFleetHolds(ledger, bootId, [hold], [{
      ...request, recheck: { ...request.recheck, outcome: 'snapshot_verified' },
    }])).rejects.toThrow('re-check evidence differs');
    expect(await readRows()).toEqual([control, projected]);
  });

  it('only seals a drained boot after its terminal revision and receipt are on the ledger', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const seal = () => sealBookFleetShutdown(ledger, bootId, Date.now() + 2_000, () => true);
    const member = confirm('SOL/USD');
    await saveBookFleetHolds(ledger, bootId, [hold], [member]);
    expect(await seal()).toBe(false);
    await saveBookFleetHolds(ledger, bootId, [], [recover(member)]);
    expect(await seal()).toBe(false);
    const { claim } = (await claimBookFleetDelivery(ledger, gap))!;
    expect(await seal()).toBe(false);
    expect(await finishBookFleetDelivery(ledger, claim, true)).toBe(true);
    const [control, terminal] = await readRows();
    expect(terminal.state).toBe('resolved');
    const legacy = { ...control, id: randomUUID(), state: 'active', dedupe_key: `book_untrusted:ETH/USD:${EPISODE}` };
    await writeFile(ledger, independent + JSON.stringify(legacy) + '\n');
    expect(await seal()).toBe(false);
    expect(await readRows()).toEqual([control, legacy, terminal]);

    await writeFile(ledger, independent);
    expect(await seal()).toBe(true);
    expect(await readRows()).toEqual([control, terminal]);
    expect(await beginBookFleetBoot(ledger, readNoLegacy)).toMatchObject({ verifyUnknown: false, holds: [] });
    expect(await seal()).toBe(false);
  });

  it('repairs a missing row, refuses closure before the first receipt and resolves an independent prefix match', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const first = confirm('SOL/USD');
    await saveBookFleetHolds(ledger, bootId, [], [first, recover(first)]);
    const [control, fleet] = await readRows();
    control.dedupe_key = 'book-independent-warning';
    await writeFile(ledger, JSON.stringify(control) + '\n');
    const api = await lifecycle();
    await expect(api.ackAlert(fleet.id, 'codex-b')).rejects.toThrow('stay open');
    const [repairedControl, repairedFleet] = await readRows();
    expect(repairedFleet.id).toBe(fleet.id);
    await writeFile(ledger, [repairedFleet, repairedControl].map((row) => JSON.stringify(row)).join('\n') + '\n');
    await expect(api.resolveAlertsByDedupeKey(fleet.dedupe_key!, 'codex-b', '#1226', 'cli')).resolves.toEqual([]);
    await expect(api.resolveAlertsByDedupePrefix('book-', 'codex-b', '#1226', 'cli')).resolves.toEqual([control.id]);
    expect(await readRows()).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: control.id, state: 'resolved' }),
      expect.objectContaining({ id: fleet.id, state: 'scheduled' }),
    ]));

    const delivery = (await claimBookFleetDelivery(ledger, gap))!;
    expect(delivery.claim.alertId).toBe(fleet.id);
    const second = confirm('ETH/USD');
    await saveBookFleetHolds(ledger, bootId, [{ ...hold, symbol: 'ETH/USD' }], [second]);
    expect(await finishBookFleetDelivery(ledger, delivery.claim, true)).toBe(true);
    await expect(api.resolveAlert(fleet.id, 'codex-b', '#1226', 'cli')).resolves.toBeNull();
    await saveBookFleetHolds(ledger, bootId, [], [recover(second)]);
    await expect(api.resolveAlert(fleet.id, 'codex-b', '#1226', 'cli')).resolves.toMatchObject({
      id: fleet.id, state: 'resolved', resolved_by_claimed: 'book-trust-fleet-guard', resolution_evidence: fleet.id,
      metadata: {
        fleet_members: [first, second].map((event) => ({ confirmation: event.confirmation, recovery: expect.any(Object) })),
        fleet_delivery_receipts: [expect.objectContaining({ occurrence: 0, token: delivery.claim.token })],
      },
    });
    expect(await claimBookFleetDelivery(ledger, gap)).toBeNull();
  });

  it('allows the exact manual route to settle a recovered receipt after a failed automatic close', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const first = confirm('SOL/USD');
    await saveBookFleetHolds(ledger, bootId, [hold], [first]);
    const { alert, claim } = (await claimBookFleetDelivery(ledger, gap))!;
    expect(await finishBookFleetDelivery(ledger, claim, true)).toBe(true);
    faults.beforeResolution = true;
    await expect(saveBookFleetHolds(ledger, bootId, [], [recover(first)])).rejects.toThrow('test failure before resolution');
    faults.beforeResolution = false;
    const api = await lifecycle();
    await expect(api.resolveAlert(alert.id, 'book-trust-fleet-guard', '#1226', 'cli')).rejects.toThrow('requires fleet custody');
    await expect(api.resolveAlert(alert.id, 'codex-b', 'bad', 'cli')).rejects.toThrow('resolution_evidence rejected');
    await expect(api.resolveAlertsByDedupeKey(alert.dedupe_key!, 'codex-b', '#1226', 'cli')).resolves.toEqual([alert.id]);
    expect((await readRows()).find(({ id }) => id === alert.id)).toMatchObject({
      state: 'resolved', resolved_by_claimed: 'codex-b', resolution_evidence: '#1226',
    });
  });

  it('keeps a recovered fleet open while a previously ambiguous reminder still lacks a receipt', async () => {
    const now = Date.now();
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const first = confirm('SOL/USD');
    await saveBookFleetHolds(ledger, bootId, [hold], [first]);
    const initial = (await claimBookFleetDelivery(ledger, gap, now))!;
    expect(await finishBookFleetDelivery(ledger, initial.claim, true, now + 1)).toBe(true);
    const reminderAt = now + 1 + gap();
    const abandoned = (await claimBookFleetDelivery(ledger, gap, reminderAt))!;
    await saveBookFleetHolds(ledger, bootId, [], [recover(first)]);
    const retryAt = abandoned.claim.expiresAtMs + 1;
    const rejected = (await claimBookFleetDelivery(ledger, gap, retryAt))!;
    expect(rejected.claim.occurrence).toBe(1);
    expect(await finishBookFleetDelivery(ledger, rejected.claim, false, retryAt + 1)).toBe(true);
    const api = await lifecycle();
    await expect(api.resolveAlert(initial.alert.id, 'codex-b', '#1226', 'cli')).resolves.toBeNull();
    const retry = (await claimBookFleetDelivery(ledger, gap, retryAt + 2))!;
    expect(retry.claim.occurrence).toBe(1);
    expect(await finishBookFleetDelivery(ledger, retry.claim, true, retryAt + 3)).toBe(true);
    expect((await readRows()).find(({ id }) => id === initial.alert.id)).toMatchObject({
      state: 'resolved', metadata: { fleet_delivery_receipts: [
        expect.objectContaining({ occurrence: 0 }), expect.objectContaining({ occurrence: 1 }),
      ] },
    });
  });

  it('repairs terminal custody before rollover and does not reopen a settled member on write retry', async () => {
    const { bootId } = await beginBookFleetBoot(ledger, readNoLegacy);
    const first = confirm('SOL/USD');
    await saveBookFleetHolds(ledger, bootId, [], [first, recover(first)]);
    const { alert, claim } = (await claimBookFleetDelivery(ledger, gap))!;
    faults.beforeReplace = ledger;
    await expect(finishBookFleetDelivery(ledger, claim, true)).rejects.toThrow('test failure before replace');
    faults.beforeReplace = null;
    await writeFile(ledger, independent);
    const next = await beginBookFleetBoot(ledger, readNoLegacy);
    expect((await readRows()).find(({ id }) => id === alert.id)).toMatchObject({
      state: 'resolved', metadata: { fleet_delivery_receipts: [expect.objectContaining({ token: claim.token })] },
    });
    const successor = confirm('SOL/USD');
    faults.beforeReplace = ledger;
    const events = [first, recover(first), successor];
    await expect(saveBookFleetHolds(ledger, next.bootId, [hold], events)).rejects.toThrow('test failure before replace');
    faults.beforeReplace = null;
    await saveBookFleetHolds(ledger, next.bootId, [hold], events);
    const rows = await readRows();
    expect(rows).toHaveLength(3);
    expect(rows.filter(({ id }) => id === alert.id)).toHaveLength(1);
    expect(rows.find(({ id, metadata }) => id !== alert.id && metadata.source === 'book-trust-fleet-guard')).toMatchObject({
      state: 'scheduled', metadata: { fleet_members: [{ confirmation: successor.confirmation, recovery: null }] },
    });
  });
});

describe('Book Trust Fleet Guard alert projection', () => {
  const neighbor = Buffer.concat([Buffer.from(independent), Buffer.from([0xff, 10])]);
  const projected = async () => {
    const bytes = await readFile(ledger);
    expect(bytes.subarray(0, neighbor.length)).toEqual(neighbor);
    return JSON.parse(bytes.subarray(neighbor.length).toString('utf8'));
  };

  it('refuses to create empty custody when a previously activated fleet still has a ledger row', async () => {
    const first = await beginBookFleetBoot(ledger, readNoLegacy);
    expect(first.holds).toEqual([]); // The ordinary warning alone permits first activation.
    await saveBookFleetHolds(ledger, first.bootId, [hold], [confirm(hold.symbol)]);
    const ledgerBefore = await readFile(ledger);
    await unlink(custody);
    const activation = `${ledger}.book-trust-fleet.active`;
    await unlink(activation);
    await expect(beginBookFleetBoot(ledger, readNoLegacy)).rejects.toThrow('ledger proves prior fleet activation');
    expect(await readFile(ledger)).toEqual(ledgerBefore);
    await expect(readFile(custody)).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(readFile(activation)).rejects.toMatchObject({ code: 'ENOENT' });
  });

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
    expect(next.holds).toEqual([{ ...hold, state: 'untrusted', reason: event.confirmation.reason }]);
    expect(next.activeMemberIds.get(hold.symbol)).toBe(event.confirmation.id);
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
