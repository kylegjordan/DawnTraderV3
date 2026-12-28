/**
 * B-MEASUREMENT-BUILD-STAMP P-8 / P-8a / P-12 — counters per boot, and the shutdown flush.
 *
 * The store is driven directly with a temporary folder and a small record type (counts plus a min, like guard-eval),
 * so every case controls the exact files on disk and the clock. The funnel tracker's own normaliser is exercised
 * through its module (a segment file carrying an orphan key, a short record and the legacy passthrough key), and the
 * shutdown wiring is fenced on `server/index.ts` itself.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { BootSegmentStore, FROZEN_AFTER_MS } from '../../core/observability/boot-segment-store';
import { registerShutdownFlush, flushCounterCheckpoints, _registeredFlushNamesForTest } from '../../core/observability/shutdown-flush-registry';

interface Rec { n: number; lo: number }
const SCHEMA = 'test-key/v1';
const blank = (): Rec => ({ n: 0, lo: Infinity });
const add = (into: Rec, from: Rec) => { into.n += from.n; into.lo = Math.min(into.lo, from.lo); };
const normalise = (k: string, raw: unknown): Rec | null => {
  if (k.startsWith('orphan')) return null;
  const r = { ...blank(), ...(raw as Partial<Rec>) };
  r.lo = Number.isFinite(r.lo) ? r.lo : Infinity;
  return r;
};

let root: string;
let dir: string;
let legacy: string;
const T0 = Date.parse('2026-12-28T10:00:00Z');

// The stores below take the SERVER role explicitly (isWriter), except where a test is about a non-server process.
function store(bootId: string, buildSha: string | null, now: number, logs: string[] = [], isWriter = true) {
  return new BootSegmentStore<Rec>({
    name: 'test', keySchema: SCHEMA, legacyPath: legacy, dir, normalise, add, blank,
    bootId, buildSha, now: () => now, log: (m) => { logs.push(m); }, isWriter: () => isWriter,
  });
}
function writeSeg(bootId: string, body: Record<string, unknown>) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${bootId}.json`), JSON.stringify(body));
}
const SHA_X = 'a'.repeat(40);
const SHA_Y = 'b'.repeat(40);

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'bms-seg-'));
  dir = path.join(root, 'segments');
  legacy = path.join(root, 'legacy-checkpoint.json');
});
afterEach(() => { fs.rmSync(root, { recursive: true, force: true }); vi.restoreAllMocks(); });

describe('P-8 — one segment file per boot', () => {
  it('two boots: the second folds the first, counts add, and startedAt is the FIRST boot\'s start', () => {
    const a = store('boot-a', SHA_X, T0);
    a.liveRecord('k').n += 3;
    a.writeLive();
    const b = store('boot-b', SHA_Y, T0 + 3_600_000);
    b.fold(true);
    expect(b.view('k')?.n).toBe(3);
    b.liveRecord('k').n += 2;
    expect(b.view('k')?.n).toBe(5);
    expect(b.startedAt()).toBe(new Date(T0).toISOString());
    b.writeLive();
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
    // boot-a's segment was saved an hour before boot-b loaded, so boot-b's load merged it into its build's file
    expect(files).toEqual(['boot-b.json', `build-${SHA_X}.json`]);
    const own = JSON.parse(fs.readFileSync(path.join(dir, 'boot-b.json'), 'utf-8'));
    expect(own).toMatchObject({ keySchema: SCHEMA, buildSha: SHA_Y, bootId: 'boot-b', counts: { k: { n: 2 } } });
    expect(own.segmentStartedAt).toBe(new Date(T0 + 3_600_000).toISOString());
  });

  it('each process writes ONLY its own segment: the first boot\'s file is untouched by the second', () => {
    const a = store('boot-a', SHA_X, T0);
    a.liveRecord('k').n += 1;
    a.writeLive();
    const before = fs.readFileSync(path.join(dir, 'boot-a.json'), 'utf-8');
    const b = store('boot-b', SHA_X, T0 + 30_000);
    b.fold(true); // a is fresh (savedAt 30 s ago), so it is not merged
    b.liveRecord('k').n += 9;
    b.writeLive();
    expect(fs.readFileSync(path.join(dir, 'boot-a.json'), 'utf-8')).toBe(before);
  });

  it('the pre-P-8 file of the same schema is folded and NEVER written', () => {
    fs.writeFileSync(legacy, JSON.stringify({ keySchema: SCHEMA, startedAt: '2026-11-01T00:00:00.000Z', stats: { k: { n: 40, lo: 2 } } }));
    const before = fs.readFileSync(legacy, 'utf-8');
    const s = store('boot-a', SHA_X, T0);
    s.fold(true);
    s.liveRecord('k').n += 1;
    s.writeLive();
    s.tick();
    expect(s.view('k')).toEqual({ n: 41, lo: 2 });
    expect(s.startedAt()).toBe('2026-11-01T00:00:00.000Z');
    expect(fs.readFileSync(legacy, 'utf-8')).toBe(before);
  });

  it('Infinity survives the round trip as a sentinel (JSON writes null; the normaliser restores it)', () => {
    const a = store('boot-a', SHA_X, T0);
    a.liveRecord('k').n += 1; // lo stays Infinity
    a.writeLive();
    const b = store('boot-b', SHA_X, T0 + 30_000);
    b.fold(false);
    expect(b.view('k')).toEqual({ n: 1, lo: Infinity });
  });
});

describe('P-8 fold (A-3.5, C-1) — same schema folds; a different schema is quarantined, never summed', () => {
  it('a different-schema segment is moved aside, kept, contributes no counts, and its OLDER start does not move startedAt', () => {
    writeSeg('boot-a', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-a', segmentStartedAt: '2026-12-20T00:00:00.000Z', savedAt: new Date(T0).toISOString(), counts: { k: { n: 5 } } });
    writeSeg('boot-old', { keySchema: 'other/v0', buildSha: SHA_X, bootId: 'boot-old', segmentStartedAt: '2026-01-01T00:00:00.000Z', savedAt: new Date(T0).toISOString(), counts: { k: { n: 1000 } } });
    const logs: string[] = [];
    const s = store('boot-b', SHA_X, T0 + 1000, logs);
    s.fold(false);
    expect(s.view('k')?.n).toBe(5);
    expect(s.startedAt()).toBe('2026-12-20T00:00:00.000Z');
    expect(fs.existsSync(path.join(dir, 'boot-old.json'))).toBe(false);
    const q = fs.readdirSync(path.join(dir, 'quarantine'));
    expect(q).toHaveLength(1);
    expect(q[0].startsWith('boot-old.json.')).toBe(true);
    expect(JSON.parse(fs.readFileSync(path.join(dir, 'quarantine', q[0]), 'utf-8')).counts.k.n).toBe(1000);
    expect(logs.some((m) => m.includes('QUARANTINED') && m.includes('keySchema mismatch'))).toBe(true);
  });

  it('an unreadable segment is quarantined; an unversioned LEGACY file is skipped in place, never moved (C-3)', () => {
    fs.writeFileSync(legacy, JSON.stringify({ stats: { k: { n: 7 } } })); // no keySchema: the reorg-B2.1 shape
    const legacyBefore = fs.readFileSync(legacy, 'utf-8');
    writeSeg('boot-bad', { keySchema: SCHEMA } as Record<string, unknown>);
    fs.writeFileSync(path.join(dir, 'boot-torn.json'), '{"keySchema":"test-key/v1","cou');
    const logs: string[] = [];
    const s = store('boot-b', SHA_X, T0, logs);
    s.fold(false);
    s.fold(false); // a re-fold mints no copy of the legacy file either
    expect(s.view('k')).toBeUndefined();
    expect(fs.readFileSync(legacy, 'utf-8')).toBe(legacyBefore);
    expect(fs.readdirSync(path.join(dir, 'quarantine')).map((f) => f.split('.json.')[0]).sort()).toEqual(['boot-torn']);
    expect(logs.some((m) => m.includes('unreadable'))).toBe(true);
    expect(logs.filter((m) => m.includes('legacy checkpoint') && m.includes('left in place'))).toHaveLength(2);
  });

  it('every folded row goes through the normaliser: an orphan key is discarded from a segment, not only from the old file', () => {
    writeSeg('boot-a', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-a', segmentStartedAt: new Date(T0).toISOString(), savedAt: new Date(T0).toISOString(), counts: { k: { n: 2 }, orphan_x: { n: 99 } } });
    const s = store('boot-b', SHA_X, T0);
    s.fold(false);
    expect(s.keys()).toEqual(['k']);
    expect(s.view('k')).toEqual({ n: 2, lo: Infinity });
  });
});

describe('P-8 merge (C-2) — one row per (buildSha, bootId), never summed across boots', () => {
  it('frozen segments merge into one file per build, one row per boot; the cumulative is unchanged and the folder shrinks', () => {
    const old = new Date(T0 - FROZEN_AFTER_MS - 1000).toISOString();
    writeSeg('boot-1', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-1', segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: old, counts: { k: { n: 1 } } });
    writeSeg('boot-2', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-2', segmentStartedAt: '2026-12-27T06:00:00.000Z', savedAt: old, counts: { k: { n: 2 } } });
    writeSeg('boot-3', { keySchema: SCHEMA, buildSha: null, bootId: 'boot-3', segmentStartedAt: '2026-12-27T08:00:00.000Z', savedAt: old, counts: { k: { n: 4 } } });
    writeSeg('boot-4', { keySchema: SCHEMA, buildSha: SHA_Y, bootId: 'boot-4', segmentStartedAt: '2026-12-28T09:59:00.000Z', savedAt: new Date(T0 - 10_000).toISOString(), counts: { k: { n: 8 } } });
    const s = store('boot-5', SHA_Y, T0);
    s.fold(true);
    expect(s.view('k')?.n).toBe(15);
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
    expect(files).toEqual(['boot-4.json', `build-${SHA_X}.json`, 'build-unknown.json']); // boot-4 is still fresh
    const mx = JSON.parse(fs.readFileSync(path.join(dir, `build-${SHA_X}.json`), 'utf-8'));
    expect(mx.keySchema).toBe(SCHEMA);
    expect(mx.buildSha).toBe(SHA_X);
    expect(mx.segments.map((r: { bootId: string }) => r.bootId).sort()).toEqual(['boot-1', 'boot-2']);
    expect(mx.segments.find((r: { bootId: string }) => r.bootId === 'boot-2').counts.k.n).toBe(2); // per boot, not summed
    expect(JSON.parse(fs.readFileSync(path.join(dir, 'build-unknown.json'), 'utf-8')).buildSha).toBeNull();
    // a later boot reads the merged files and gets the same cumulative and the same start
    const t = store('boot-6', SHA_Y, T0 + 1000);
    t.fold(true);
    expect(t.view('k')?.n).toBe(15);
    expect(t.startedAt()).toBe('2026-12-27T00:00:00.000Z');
  });

  it('a second merge into an existing build file keeps every earlier row and adds the new one', () => {
    const old = new Date(T0 - FROZEN_AFTER_MS - 1000).toISOString();
    writeSeg('boot-1', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-1', segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: old, counts: { k: { n: 1 } } });
    store('boot-2', SHA_X, T0).fold(true);
    writeSeg('boot-2', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-2', segmentStartedAt: '2026-12-28T00:00:00.000Z', savedAt: old, counts: { k: { n: 2 } } });
    const s = store('boot-3', SHA_X, T0 + 1000);
    s.fold(true);
    const mx = JSON.parse(fs.readFileSync(path.join(dir, `build-${SHA_X}.json`), 'utf-8'));
    expect(mx.segments.map((r: { bootId: string }) => r.bootId).sort()).toEqual(['boot-1', 'boot-2']);
    expect(s.view('k')?.n).toBe(3);
  });

  it('a boot present in BOTH a merged file and a segment (a crash between rename and unlink) is folded once', () => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `build-${SHA_X}.json`), JSON.stringify({ keySchema: SCHEMA, buildSha: SHA_X, segments: [{ bootId: 'boot-1', segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: '2026-12-27T01:00:00.000Z', counts: { k: { n: 5 } } }] }));
    writeSeg('boot-1', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-1', segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: '2026-12-27T01:00:00.000Z', counts: { k: { n: 5 } } });
    const s = store('boot-2', SHA_X, T0);
    s.fold(true);
    expect(s.view('k')?.n).toBe(5);
  });
});

describe('P-8 late flush — an old boot\'s file updated after the new boot read it', () => {
  it('the timer re-folds when a frozen input changes, and the new count appears; an unchanged folder is not re-read', () => {
    const a = store('boot-a', SHA_X, T0);
    a.liveRecord('k').n += 1;
    a.writeLive();
    const b = store('boot-b', SHA_Y, T0 + 5000);
    b.fold(true);
    expect(b.view('k')?.n).toBe(1);
    const read = vi.spyOn(fs, 'readFileSync');
    b.tick(); // nothing changed: no file is read
    expect(read).not.toHaveBeenCalled();
    a.liveRecord('k').n += 6; // the old process's final flush, after b folded
    a.writeLive();
    const p = path.join(dir, 'boot-a.json');
    const t = new Date(Date.now() + 5000);
    fs.utimesSync(p, t, t); // a coarse-mtime filesystem cannot hide the change from the comparison
    b.tick();
    expect(b.view('k')?.n).toBe(7);
  });

  it('a late write to the pre-P-8 file by an overlapping OLD-code process is picked up the same way', () => {
    fs.writeFileSync(legacy, JSON.stringify({ keySchema: SCHEMA, startedAt: '2026-11-01T00:00:00.000Z', stats: { k: { n: 10 } } }));
    const s = store('boot-b', SHA_Y, T0);
    s.fold(true);
    fs.writeFileSync(legacy, JSON.stringify({ keySchema: SCHEMA, startedAt: '2026-11-01T00:00:00.000Z', stats: { k: { n: 12 } } }));
    const t = new Date(Date.now() + 5000);
    fs.utimesSync(legacy, t, t);
    s.tick();
    expect(s.view('k')?.n).toBe(12);
  });
});

describe('P-8 — a request never reads disk', () => {
  it('view, keys and startedAt touch no file', () => {
    const a = store('boot-a', SHA_X, T0);
    a.liveRecord('k').n += 1;
    a.writeLive();
    const b = store('boot-b', SHA_X, T0 + 1000);
    b.fold(true);
    b.liveRecord('j').n += 1;
    const spies = [vi.spyOn(fs, 'readFileSync'), vi.spyOn(fs, 'readdirSync'), vi.spyOn(fs, 'statSync'), vi.spyOn(fs, 'existsSync')];
    for (let i = 0; i < 5; i++) { b.view('k'); b.view('j'); b.keys(); b.startedAt(); }
    for (const sp of spies) expect(sp).not.toHaveBeenCalled();
  });
});

describe('P-8a — the shutdown flush', () => {
  it('a flush that throws is logged and does not stop the others or throw out of the call', () => {
    const ran: string[] = [];
    registerShutdownFlush('t-throws', () => { ran.push('throws'); throw new Error('disk full'); });
    registerShutdownFlush('t-ok', () => { ran.push('ok'); });
    const logs: string[] = [];
    let failed: string[] = [];
    expect(() => { failed = flushCounterCheckpoints((m) => { logs.push(m); }); }).not.toThrow();
    expect(ran).toEqual(expect.arrayContaining(['throws', 'ok']));
    expect(failed).toContain('t-throws');
    expect(failed).not.toContain('t-ok');
    expect(logs.some((m) => m.includes('t-throws') && m.includes('FAILED'))).toBe(true);
  });

  it('a count recorded up to the flush is saved: the store\'s flush writes it synchronously', () => {
    const s = store('boot-a', SHA_X, T0);
    registerShutdownFlush('t-store', () => s.writeLive());
    s.liveRecord('k').n += 1;
    s.liveRecord('k').n += 1; // recorded after any earlier async shutdown step: nothing awaits between this and exit
    flushCounterCheckpoints(() => {});
    expect(JSON.parse(fs.readFileSync(path.join(dir, 'boot-a.json'), 'utf-8')).counts.k.n).toBe(2);
  });

  it('server/index.ts calls the flush immediately before BOTH shutdown exits, after the ring flush, with nothing awaited between', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'server', 'index.ts'), 'utf-8').replace(/\r\n/g, '\n');
    expect(src).toMatch(/^import \{ flushCounterCheckpoints \} from "\.\/core\/observability\/shutdown-flush-registry";$/m);
    const clean = src.indexOf("logStepTimes('clean');");
    const ring = src.indexOf("endStep('ringFlush');");
    expect(ring).toBeGreaterThan(0);
    expect(clean).toBeGreaterThan(ring);
    const after = (i: number) => src.slice(i).split('\n').slice(1, 3).map((l) => l.trim());
    const [c1, c2] = after(clean);
    expect(c1.startsWith('flushCounterCheckpoints();')).toBe(true);
    expect(c2).toBe('process.exit(0);');
    const failed = src.indexOf("console.error('[A4.R10R-4][SHUTDOWN] lifecycle trace import failed:', traceError);");
    const tail = src.slice(failed).split('\n').slice(1, 4).map((l) => l.trim());
    expect(tail[0]).toBe('}');
    expect(tail[1].startsWith('flushCounterCheckpoints();')).toBe(true);
    expect(tail[2]).toBe('process.exit(1);');
  });

  it('both trackers register their flush when they load', async () => {
    await import('../../core/observability/active-funnel-tracker');
    await import('../../strategies/guard-eval-tracker');
    expect(_registeredFlushNamesForTest()).toEqual(expect.arrayContaining(['active-funnel-tracker', 'guard-eval-tracker']));
  });
});

describe('P-8 through the funnel tracker — its own normaliser runs on every segment (A-3.5)', () => {
  it('a segment with an orphan key, a short record and the legacy passthrough key folds as the old reload did', async () => {
    const t = await import('../../core/observability/active-funnel-tracker');
    t.resetActiveFunnelStats();
    fs.mkdirSync(t._segmentDirForTest, { recursive: true });
    fs.writeFileSync(path.join(t._segmentDirForTest, 'boot-earlier.json'), JSON.stringify({
      keySchema: t.ACTIVE_FUNNEL_KEY_SCHEMA, buildSha: SHA_X, bootId: 'boot-earlier',
      segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: new Date().toISOString(),
      counts: {
        'paper::crypto_spot': { signalsGenerated: 4, preSqeRejects: { grid_unresolved_passthrough: 3, low_rr: 1 } },
        'bogus::crypto_spot': { signalsGenerated: 1000 },
      },
    }));
    t.reloadCheckpointFromDisk();
    const s = t.getActiveFunnelStats('paper', 'crypto_spot') as { signalsGenerated: number; preSqeRejects: Record<string, number>; gridPassthroughs: Record<string, number>; rtbRefresh: { cyclesRun: number } };
    expect(s.signalsGenerated).toBe(4);
    expect(s.preSqeRejects).toEqual({ low_rr: 1 });
    expect(s.gridPassthroughs).toEqual({ unresolved_grid: 3 });
    expect(s.rtbRefresh.cyclesRun).toBe(0); // blank-merged
    expect(t.getActiveFunnelStartedAt()).toBe('2026-12-27T00:00:00.000Z');
    t.recordActiveSignalsGenerated('paper', 'crypto_spot', 2);
    expect((t.getActiveFunnelStats('paper', 'crypto_spot') as { signalsGenerated: number }).signalsGenerated).toBe(6);
    t.resetActiveFunnelStats();
  });
});

describe('P-8 — the getters the routes call read memory only (P-12 route test, at the tracker level)', () => {
  it('the funnel and guard-eval getters touch no file once the trackers have loaded', async () => {
    const f = await import('../../core/observability/active-funnel-tracker');
    const g = await import('../../strategies/guard-eval-tracker');
    f.resetActiveFunnelStats();
    f.recordActiveSignalsGenerated('paper', 'crypto_spot', 1);
    const spies = [vi.spyOn(fs, 'readFileSync'), vi.spyOn(fs, 'readdirSync'), vi.spyOn(fs, 'statSync'), vi.spyOn(fs, 'existsSync')];
    for (let i = 0; i < 3; i++) {
      f.getActiveFunnelStats('paper', 'crypto_spot');
      f.getActiveFunnelStats('live', 'xstock_spot');
      f.getActiveFunnelStartedAt();
      g.getGuardEvalStats();
      g.getGuardEvalStatsByClass('crypto_spot');
      g.getGuardEvalStatsPerClass();
      g.getGuardEvalStartedAt();
    }
    for (const sp of spies) expect(sp).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    f.resetActiveFunnelStats();
  });
});

describe('P-8b — only the server writes, merges or quarantines (Langston gate B C-1, C-2)', () => {
  it('a non-server process folds the server\'s counts but writes no segment, merges nothing and moves no file', () => {
    const old = new Date(T0 - 10 * 60_000).toISOString();
    writeSeg('boot-a', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-a', segmentStartedAt: old, savedAt: old, counts: { k: { n: 5 } } });
    writeSeg('boot-bad', { keySchema: 'other/v9', counts: { k: { n: 1000 } } });
    const before = fs.readdirSync(dir).sort();
    const logs: string[] = [];
    const s = store('boot-script', null, T0, logs, false);
    s.fold(true);                    // load-time fold WITH merge requested
    s.liveRecord('k').n += 3;
    s.writeLive();
    s.tick();
    expect(s.view('k')).toEqual({ n: 8, lo: Infinity }); // it SEES the server's 5 plus its own 3 in memory ...
    expect(fs.readdirSync(dir).sort()).toEqual(before);  // ... and the folder is exactly as the server left it
    expect(logs.filter((m) => m.includes('not the server process'))).toHaveLength(1);
    expect(logs.some((m) => m.includes('boot-bad.json') && m.includes('only the server quarantines'))).toBe(true);
  });

  it('the same inputs in the server process merge, quarantine and write (the control)', () => {
    const old = new Date(T0 - 10 * 60_000).toISOString();
    writeSeg('boot-a', { keySchema: SCHEMA, buildSha: SHA_X, bootId: 'boot-a', segmentStartedAt: old, savedAt: old, counts: { k: { n: 5 } } });
    writeSeg('boot-bad', { keySchema: 'other/v9', counts: { k: { n: 1000 } } });
    const s = store('boot-server', SHA_X, T0, [], true);
    s.fold(true);
    s.liveRecord('k').n += 3;
    s.writeLive();
    expect(fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()).toEqual(['boot-server.json', `build-${SHA_X}.json`]);
    expect(fs.readdirSync(path.join(dir, 'quarantine'))).toHaveLength(1);
  });

  it('the default role is the process marker: unmarked folds read-only, marked writes', async () => {
    const role = await import('../../core/process-role');
    const g = globalThis as Record<symbol, unknown>;
    const key = Symbol.for(role.SERVER_PROCESS_FLAG_KEY);
    const was = g[key];
    try {
      delete g[key];
      const unmarked = new BootSegmentStore<Rec>({ name: 't', keySchema: SCHEMA, legacyPath: legacy, dir, normalise, add, blank, bootId: 'u', buildSha: null, log: () => {} });
      unmarked.liveRecord('k').n = 1;
      unmarked.writeLive();
      expect(fs.existsSync(path.join(dir, 'u.json'))).toBe(false);
      role.markServerProcess();
      expect(role.isServerProcess()).toBe(true);
      unmarked.writeLive();             // the role is read at call time
      expect(fs.existsSync(path.join(dir, 'u.json'))).toBe(true);
    } finally {
      if (was === undefined) delete g[key]; else g[key] = was;
    }
  });

  it('resetForTest refuses outside vitest (C-2) and deletes nothing', () => {
    writeSeg('boot-a', { keySchema: SCHEMA, counts: {} });
    const s = store('boot-b', SHA_X, T0);
    const env = { NODE_ENV: process.env.NODE_ENV, VITEST: process.env.VITEST };
    try {
      process.env.NODE_ENV = 'production';
      delete process.env.VITEST;
      expect(() => s.resetForTest()).toThrow(/test-only and refuses outside vitest/);
      expect(fs.existsSync(path.join(dir, 'boot-a.json'))).toBe(true);
    } finally {
      process.env.NODE_ENV = env.NODE_ENV;
      if (env.VITEST === undefined) delete process.env.VITEST; else process.env.VITEST = env.VITEST;
    }
    s.resetForTest();                   // inside vitest it runs
    expect(fs.existsSync(dir)).toBe(false);
  });

  it('server/index.ts imports the marker right after the TLS gate, before any other module (source fence)', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../../index.ts'), 'utf8');
    const imports = [...src.matchAll(/^import\s.*?from\s+["'](.+?)["'];|^import\s+["'](.+?)["'];/gm)].map((m) => m[1] ?? m[2]);
    expect(imports.slice(0, 2)).toEqual(['./db-tls-boot-gate.js', './server-process-marker.js']);
  });
});

describe('guard-eval normaliser — a folded bucket with a junk key is discarded, not seeded as a zero strategy (gate B nit)', () => {
  it('keeps <strategy>::<registered class> with an object body; discards every other shape', async () => {
    const g = await import('../../strategies/guard-eval-tracker');
    const n = g._normaliseGuardEvalBucketForTest;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(n('momentum::crypto_spot', { evals: 3, rrMin: null })).toMatchObject({ evals: 3, rrMin: Infinity });
    expect(n('momentum::xstock_spot', {})).toMatchObject({ evals: 0 });
    for (const [k, raw] of [['momentum', { evals: 1 }], ['momentum::bogus_class', { evals: 1 }], ['::crypto_spot', { evals: 1 }],
      ['momentum::constructor', { evals: 1 }], ['momentum::crypto_spot', 5], ['momentum::crypto_spot', null], ['momentum::crypto_spot', []]] as [string, unknown][]) {
      expect(n(k, raw), `${k} ${JSON.stringify(raw)}`).toBeNull();
    }
  });
});

describe('active funnel normaliser — an array body is not spread into a bucket (gate B fold check)', () => {
  it('a known key with an array body folds as a blank bucket, with no index keys', async () => {
    const t = await import('../../core/observability/active-funnel-tracker');
    t.resetActiveFunnelStats();
    fs.mkdirSync(t._segmentDirForTest, { recursive: true });
    fs.writeFileSync(path.join(t._segmentDirForTest, 'boot-array.json'), JSON.stringify({
      keySchema: t.ACTIVE_FUNNEL_KEY_SCHEMA, buildSha: SHA_X, bootId: 'boot-array',
      segmentStartedAt: '2026-12-27T00:00:00.000Z', savedAt: new Date().toISOString(),
      counts: { 'paper::crypto_spot': [7, 8] },
    }));
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    t.reloadCheckpointFromDisk();
    expect(err.mock.calls.some(c => String(c[0]).includes('non-record body (array)'))).toBe(true);
    const s = t.getActiveFunnelStats('paper', 'crypto_spot') as Record<string, unknown>;
    expect('0' in s || '1' in s).toBe(false);
    expect(s.signalsGenerated).toBe(0);
    t.resetActiveFunnelStats();
  });
});
