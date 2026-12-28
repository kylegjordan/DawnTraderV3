/**
 * B-XSTOCK-SCAN-STALLS engine-freeze repair, design B (r2, ruled at 82d924a85) — P-2: the parse cache (B1) and the
 * cached lines with frozen rows (B2).
 *
 * The seeded file is sized to the live store, not to a toy: staging held 6,728 rows in 12,785,202 bytes on
 * 2026-12-28 (about 1,900 bytes a row), so the fixture is 6,728 rows padded to that size. A fixture a hundred times
 * smaller would pass while the real file still froze the event loop.
 *
 * What it proves, each with the arm that would fail if the claim were false:
 *  1. N mixed writes parse the file ONCE (cache off: one parse per write).
 *  2. Only changed or new rows are stringified; every untouched row is written from its cached line.
 *  3. Each write's recorded byte count equals the file's real size after that write.
 *  4. The file after N writes equals, parsed row by row, the seed with exactly the returned changes applied, in order
 *     (the old store's behaviour, as an oracle) — parsed-row equivalence, not byte equality.
 *  5. A returned row is frozen, nested metadata included: writing to it throws.
 * It also reports the longest event-loop gap seen by a 10 ms timer during the writes (reported, not asserted).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as crypto from 'node:crypto';

const tmpFile = path.join(os.tmpdir(), `p2-alerts-${process.pid}-${Math.random().toString(36).slice(2)}.jsonl`);
process.env.SYSTEM_ALERTS_FILE = tmpFile;
const timingFile = `${tmpFile.replace(/\.jsonl$/, '')}.timing.jsonl`;

const load = () => import('../../services/system-alerts.js');

const SEED_ROWS = 6_728;
const ROW_BYTES = 1_900;
const N = 250;

type Row = Record<string, unknown> & { id: string; state: string; metadata: Record<string, unknown> };

function seedRow(i: number): Row {
  const states = ['scheduled', 'active', 'acknowledged', 'resolved'];
  const state = states[i % states.length];
  const past = new Date(Date.UTC(2026, 10, 1) + i * 60_000).toISOString();
  const row: Row = {
    schema_version: 1,
    id: crypto.randomUUID(),
    created_at: past,
    // Scheduled rows trigger in the future so fireDue promotes only the rows this test adds.
    triggers_at: state === 'scheduled' ? '2099-01-01T00:00:00.000Z' : past,
    fired_at: state === 'scheduled' ? null : past,
    acknowledged_at: state === 'acknowledged' || state === 'resolved' ? past : null,
    acknowledged_by: state === 'acknowledged' || state === 'resolved' ? 'cc-c' : null,
    resolved_at: state === 'resolved' ? past : null,
    resolved_by_claimed: state === 'resolved' ? 'cc-c' : null,
    resolved_by_transport: state === 'resolved' ? 'cli' : null,
    resolution_evidence: state === 'resolved' ? '#994' : null,
    state,
    category: 'reminder',
    severity: i % 3 === 0 ? 'warning' : 'info',
    title: `seed row ${i}`,
    body: '',
    metadata: { seq: i, nested: { tag: `t${i % 7}` } },
    recurrence_interval_seconds: null,
    dedupe_key: i % 5 === 0 ? `seed-key-${i}` : null,
  };
  const pad = ROW_BYTES - JSON.stringify(row).length;
  row.body = 'x'.repeat(Math.max(0, pad));
  return row;
}

function parseFile(): Row[] {
  return fs.readFileSync(tmpFile, 'utf-8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l) as Row);
}

function lastTiming(): { wrote: boolean; bytes: number; rows: number; op: string; outcome: string; role: string } {
  const lines = fs.readFileSync(timingFile, 'utf-8').trim().split('\n');
  return JSON.parse(lines[lines.length - 1]);
}

let seed: Row[] = [];

beforeAll(() => {
  seed = Array.from({ length: SEED_ROWS }, (_, i) => seedRow(i));
  fs.writeFileSync(tmpFile, seed.map((r) => JSON.stringify(r)).join('\n') + '\n');
});

afterAll(() => {
  for (const f of [tmpFile, `${tmpFile}.lock`, timingFile]) {
    try { fs.unlinkSync(f); } catch { /* ignore */ }
  }
});

describe('design B P-2 — parse cache and cached lines on a live-sized store', () => {
  it('fixture is live-sized', () => {
    const size = fs.statSync(tmpFile).size;
    expect(parseFile()).toHaveLength(SEED_ROWS);
    expect(size).toBeGreaterThan(12_000_000);
  });

  it('N mixed writes: one parse, stringify only on changed rows, bytes = live size, oracle-equivalent', async () => {
    const m = await load();
    const c = m.__alertStoreCounters__;
    c.parses = 0; c.stringifies = 0; c.disableCache = false;

    // The oracle: the seed, with each returned change applied by id, in order.
    const oracle: Row[] = seed.map((r) => JSON.parse(JSON.stringify(r)));
    const at = new Map(oracle.map((r, i) => [r.id, i]));
    const apply = (row: Row) => {
      const i = at.get(row.id);
      if (i === undefined) { at.set(row.id, oracle.length); oracle.push(row); } else { oracle[i] = row; }
    };
    const plain = (v: unknown) => JSON.parse(JSON.stringify(v)) as Row;

    const activeIds = seed.filter((r) => r.state === 'active').map((r) => r.id);
    const ackedIds = seed.filter((r) => r.state === 'acknowledged').map((r) => r.id);
    let expectedStringifies = 0;
    let maxGap = 0;
    let firstWriteGap = 0;
    const started = performance.now();
    let last = performance.now();
    const timer = setInterval(() => { const now = performance.now(); maxGap = Math.max(maxGap, now - last); last = now; }, 10);

    try {
      for (let k = 0; k < N; k++) {
        const kind = k % 5;
        if (kind === 0) {
          const row = await m.addAlert({ triggers_at: new Date(Date.now() - 1000), category: 'reminder', severity: 'info', title: `p2 add ${k}`, body: 'b', metadata: { k } });
          apply(plain(row)); expectedStringifies += 1;
        } else if (kind === 1) {
          // Dedupe hit on a live seeded key: returns the existing row, writes nothing.
          const before = fs.statSync(tmpFile, { bigint: true }).ino;
          const row = await m.addAlert({ triggers_at: new Date(), category: 'reminder', severity: 'info', title: 'dup', body: 'b', dedupe_key: 'seed-key-5' });
          expect(row.title).toBe('seed row 5');
          expect(fs.statSync(tmpFile, { bigint: true }).ino).toBe(before);
          expect(lastTiming().wrote).toBe(false);
          continue;
        } else if (kind === 2) {
          const row = await m.ackAlert(activeIds[k], 'cc-c');
          expect(row).not.toBeNull();
          apply(plain(row)); expectedStringifies += 1;
        } else if (kind === 3) {
          const row = await m.mergeAlertMetadata(ackedIds[k], (cur) => ({ n: ((cur.n as number) ?? 0) + 1 }));
          expect(row).not.toBeNull();
          apply(plain(row)); expectedStringifies += 1;
        } else {
          const promoted = await m.fireDue();
          for (const r of promoted) apply(plain(r));
          expectedStringifies += promoted.length;
          if (promoted.length === 0) continue;
        }
        if (k === 0) { firstWriteGap = maxGap; maxGap = 0; }
        const t = lastTiming();
        expect(t.wrote).toBe(true);
        expect(t.bytes).toBe(fs.statSync(tmpFile).size);
        expect(t.rows).toBe(oracle.length);
      }
    } finally {
      clearInterval(timer);
    }

    expect(c.parses).toBe(1);
    expect(c.stringifies).toBe(expectedStringifies);
    expect(parseFile()).toEqual(oracle);
    // The cached view agrees with a fresh parse of the file.
    expect(plain(m.readAllAlerts())).toEqual(oracle);
    expect(c.parses).toBe(1);
    // The first write carries the one parse; the steady-state gap is the full-file rewrite, which B3 (archive and
    // compaction) shrinks by shrinking the live file.
    console.info(`[P-2] ${N} mixed writes on ${SEED_ROWS} rows in ${(performance.now() - started).toFixed(0)} ms: parses=${c.parses} stringifies=${c.stringifies} longest event-loop gap: first write ${firstWriteGap.toFixed(1)} ms, after it ${maxGap.toFixed(1)} ms`);
  }, 120_000);

  it('mutation arm: cache off ⇒ one parse per read', async () => {
    const m = await load();
    const c = m.__alertStoreCounters__;
    c.parses = 0; c.disableCache = true;
    try {
      const t0 = performance.now();
      for (let k = 0; k < 5; k++) await m.addAlert({ triggers_at: new Date(), category: 'reminder', severity: 'info', title: `off ${k}`, body: 'b' });
      expect(c.parses).toBe(5);
      console.info(`[P-2] cache off: 5 writes in ${(performance.now() - t0).toFixed(0)} ms (one parse each)`);
    } finally {
      c.disableCache = false;
    }
  }, 60_000);

  it('mutation arm: a foreign rename invalidates the cache', async () => {
    const m = await load();
    const c = m.__alertStoreCounters__;
    m.readAllAlerts();
    c.parses = 0;
    const tmp = `${tmpFile}.foreign`;
    fs.writeFileSync(tmp, fs.readFileSync(tmpFile));
    fs.renameSync(tmp, tmpFile);
    m.readAllAlerts();
    expect(c.parses).toBe(1);
    m.readAllAlerts();
    expect(c.parses).toBe(1);
  });

  it('returned rows are frozen, nested metadata included', async () => {
    const m = await load();
    const row = m.readAllAlerts()[0] as unknown as Row;
    expect(() => { row.state = 'resolved'; }).toThrow(TypeError);
    expect(() => { (row.metadata.nested as Record<string, unknown>).tag = 'x'; }).toThrow(TypeError);
  });

  // KD-285 (b'): a write lost to a lock timeout is a counted 'refused' line, not a silence. A lock held by a live
  // owner (an unparseable body with a fresh mtime is not reclaimable) makes the 5 s wait expire.
  it('a refused acquisition writes a refused timing line and the throw still reaches the caller', async () => {
    const m = await load();
    const lockPath = `${path.resolve(tmpFile)}.lock`;
    const before = fs.readFileSync(timingFile, 'utf-8').trim().split('\n').length;
    fs.writeFileSync(lockPath, 'held-by-a-live-owner');
    try {
      await expect(m.addAlert({
        triggers_at: new Date(), category: 'reminder', severity: 'info', title: 'refusal arm', body: 'b',
      })).rejects.toThrow(/failed to acquire lock/);
    } finally {
      fs.unlinkSync(lockPath);
    }
    const lines = fs.readFileSync(timingFile, 'utf-8').trim().split('\n');
    expect(lines.length).toBe(before + 1);
    const t = lastTiming();
    expect(t.outcome).toBe('refused');
    expect(t.wrote).toBe(false);
    expect(t.role.length).toBeGreaterThan(0);
    await m.addAlert({ triggers_at: new Date(), category: 'reminder', severity: 'info', title: 'after refusal', body: 'b' });
    expect(lastTiming().outcome).toBe('held');
  }, 30_000);
});
