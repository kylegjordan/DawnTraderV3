// B-DB-UNREACHABLE-POSTURE PL-7 (#1260) — THE SECOND LAYER: ONE CLOSE OF A POSITION AT A TIME, IN THIS PROCESS.
//
// The first layer (b-db-unreachable-posture-pl7.test.ts) is the database writer guard: a second booking of a closed record
// finds no open row. This layer stops two closes of ONE position from RUNNING AT ONCE, and keeps every close out of a
// running hard reset. The pieces live in `server/services/execution/position-close-latch.ts`.
//   L-1  two closes of the same position run one after the other, never interleaved.
//   L-2  closes of different positions run side by side.
//   L-3  the hard reset (exclusive) waits for an in-flight close, and runs only after it finishes.
//   L-4  writer preference: a close that arrives while the reset waits starts only after the reset.
//   L-5  the reset refuses after its wait, runs nothing, and the close parked behind it then proceeds.
//   L-6  a close that throws still releases the position and the gate.
//   L-7  the two modes have separate gates: a paper reset does not hold up a live close.
//   L-8  the engine's own close and its never-filled drop go through the latch — and share it, so the two serialise.
//   L-9  source fences: the stop flow's orphan close and the hard reset are wrapped.
// POSITIVE CONTROL (mutation-proved while writing): see the commit message for each mutation and the test it failed.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  withPositionClose, withModeShared, withModeExclusive, CloseGateTimeoutError,
  _closeLatchStateForTests, _resetCloseLatchForTests,
} from '../../services/execution/position-close-latch';
import { ActiveExecutionEngine } from '../../services/active-execution-engine.js';

const noCR = (p: string) => readFileSync(resolve(__dirname, p), 'utf8').split(String.fromCharCode(13)).join('');

function deferred(): { promise: Promise<void>; resolve: () => void } {
  let resolveFn!: () => void;
  const promise = new Promise<void>((r) => { resolveFn = r; });
  return { promise, resolve: resolveFn };
}
const tick = async (n = 5) => { for (let i = 0; i < n; i++) await new Promise((r) => setImmediate(r)); };

beforeEach(() => _resetCloseLatchForTests());
afterEach(() => { vi.restoreAllMocks(); _resetCloseLatchForTests(); });

describe('PL-7 layer 2 — the close latch', () => {
  it('L-1 serialises two closes of the same position', async () => {
    const log: string[] = [];
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { log.push('a:start'); await gateA.promise; log.push('a:end'); });
    const b = withPositionClose('paper', 'p1', async () => { log.push('b:start'); log.push('b:end'); });
    await tick();
    expect(log).toEqual(['a:start']);
    gateA.resolve();
    await Promise.all([a, b]);
    expect(log).toEqual(['a:start', 'a:end', 'b:start', 'b:end']);
    expect(_closeLatchStateForTests('paper')).toEqual({ shared: 0, exclusive: false, exclusiveWaiting: 0, positionsLatched: 0 });
  });

  it('L-2 runs closes of different positions side by side', async () => {
    const log: string[] = [];
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { log.push('a:start'); await gateA.promise; log.push('a:end'); });
    const b = withPositionClose('paper', 'p2', async () => { log.push('b:start'); log.push('b:end'); });
    await b;
    expect(log).toEqual(['a:start', 'b:start', 'b:end']);
    gateA.resolve();
    await a;
  });

  it('L-3 the reset waits for an in-flight close and runs after it', async () => {
    const log: string[] = [];
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { log.push('close:start'); await gateA.promise; log.push('close:end'); });
    await tick();
    const reset = withModeExclusive('paper', async () => { log.push('reset'); return 'done'; });
    await tick();
    expect(log).toEqual(['close:start']);
    expect(_closeLatchStateForTests('paper').exclusiveWaiting).toBe(1);
    gateA.resolve();
    await expect(reset).resolves.toBe('done');
    await a;
    expect(log).toEqual(['close:start', 'close:end', 'reset']);
  });

  it('L-4 a close arriving while the reset waits starts only after the reset', async () => {
    const log: string[] = [];
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { log.push('a:start'); await gateA.promise; log.push('a:end'); });
    await tick();
    const reset = withModeExclusive('paper', async () => { log.push('reset'); });
    await tick();
    const late = withPositionClose('paper', 'p2', async () => { log.push('late'); });
    const lateShared = withModeShared('paper', async () => { log.push('lateShared'); });
    await tick();
    expect(log).toEqual(['a:start']);
    gateA.resolve();
    await Promise.all([a, reset, late, lateShared]);
    expect(log.slice(0, 3)).toEqual(['a:start', 'a:end', 'reset']);
    expect(log.slice(3).sort()).toEqual(['late', 'lateShared']);
  });

  it('L-5 the reset refuses after its wait, runs nothing, and the parked close proceeds', async () => {
    const log: string[] = [];
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { log.push('a:start'); await gateA.promise; log.push('a:end'); });
    await tick();
    const reset = withModeExclusive('paper', async () => { log.push('reset'); }, 30);
    await tick();
    const parked = withPositionClose('paper', 'p2', async () => { log.push('parked'); });
    const err = await reset.catch((e) => e);
    expect(err).toBeInstanceOf(CloseGateTimeoutError);
    expect((err as CloseGateTimeoutError).inFlight).toBe(1);
    expect(String((err as Error).message)).toContain('[RESET_GATE_TIMEOUT:paper]');
    await parked;
    expect(log).toEqual(['a:start', 'parked']);
    expect(_closeLatchStateForTests('paper').exclusiveWaiting).toBe(0);
    gateA.resolve();
    await a;
    expect(log).not.toContain('reset');
    expect(_closeLatchStateForTests('paper')).toEqual({ shared: 0, exclusive: false, exclusiveWaiting: 0, positionsLatched: 0 });
  });

  it('L-6 a close that throws still releases the position and the gate', async () => {
    await expect(withPositionClose('paper', 'p1', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    expect(_closeLatchStateForTests('paper')).toEqual({ shared: 0, exclusive: false, exclusiveWaiting: 0, positionsLatched: 0 });
    await expect(withPositionClose('paper', 'p1', async () => 'next')).resolves.toBe('next');
    await expect(withModeExclusive('paper', async () => 'reset', 50)).resolves.toBe('reset');
  });

  it('L-7 a paper reset does not hold up a live close', async () => {
    const gateA = deferred();
    const a = withPositionClose('paper', 'p1', async () => { await gateA.promise; });
    await tick();
    const reset = withModeExclusive('paper', async () => 'reset');
    await tick();
    await expect(withPositionClose('live', 'p9', async () => 'live-closed')).resolves.toBe('live-closed');
    gateA.resolve();
    await Promise.all([a, reset]);
  });
});

describe('PL-7 layer 2 — the engine close paths go through the latch', () => {
  it('L-8 closePosition and the never-filled drop serialise on the same position', async () => {
    const proto = ActiveExecutionEngine.prototype as any;
    const log: string[] = [];
    const gateA = deferred();
    vi.spyOn(proto, '_closePositionBody').mockImplementation(async function (this: any, ...args: any[]) {
      const id = args[0]; log.push(`close:${id}:start`); await gateA.promise; log.push(`close:${id}:end`);
    });
    vi.spyOn(proto, '_dropUnfilledMakerBody').mockImplementation(async function (this: any, ...args: any[]) {
      log.push(`drop:${args[0].id}`); return true;
    });
    const fakeEngine = { mode: 'paper' };
    const close1 = proto.closePosition.call(fakeEngine, 'pos-1', 100, 'stop');
    const close2 = proto.closePosition.call(fakeEngine, 'pos-1', 100, 'stop');
    const drop = proto._dropUnfilledMaker.call(fakeEngine, { id: 'pos-1' }, 'never-filled');
    const other = proto.closePosition.call(fakeEngine, 'pos-2', 100, 'stop');
    await tick();
    expect(log).toEqual(['close:pos-1:start', 'close:pos-2:start']);
    gateA.resolve();
    await Promise.all([close1, close2, drop, other]);
    expect(log.filter((l) => l.includes('pos-1'))).toEqual([
      'close:pos-1:start', 'close:pos-1:end', 'close:pos-1:start', 'close:pos-1:end', 'drop:pos-1',
    ]);
    // The body still receives every argument and runs with the engine as `this`.
    expect(proto._closePositionBody).toHaveBeenCalledWith('pos-1', 100, 'stop');
    expect((proto._closePositionBody as any).mock.contexts[0]).toBe(fakeEngine);
  });

  it('L-8b the engine latch is keyed by its own mode', async () => {
    const proto = ActiveExecutionEngine.prototype as any;
    const gateA = deferred();
    const log: string[] = [];
    vi.spyOn(proto, '_closePositionBody').mockImplementation(async function (this: any, ...args: any[]) {
      log.push(`${this.mode}:${args[0]}`); if (this.mode === 'paper') await gateA.promise;
    });
    const paper = proto.closePosition.call({ mode: 'paper' }, 'pos-1', 1, 'stop');
    await proto.closePosition.call({ mode: 'live' }, 'pos-1', 1, 'stop');
    expect(log).toEqual(['paper:pos-1', 'live:pos-1']);
    gateA.resolve();
    await paper;
  });

  it('L-9 source fences: the orphan close and the hard reset are wrapped', () => {
    const AES = noCR('../../services/active-engine-service.ts');
    const STORAGE = noCR('../../storage.ts');
    const AEE = noCR('../../services/active-execution-engine.ts');
    expect(AES).toMatch(/withPositionClose\(mode, position\.id, \(\) => closeStaleRecordAtReferenceBody\(mode, trade, position\)\)/);
    expect(AES).toMatch(/withModeShared\(mode, \(\) => closeStaleRecordAtReferenceBody\(mode, trade, position\)\)/);
    expect(STORAGE).toMatch(/withModeExclusive\(mode, \(\) => db\.transaction\(\(tx\) => resetActiveEngineTables\(tx, mode, paperResetPermit\)\)\)/);
    expect(AEE).toMatch(/return withPositionClose\(this\.mode, args\[0\], \(\) => ActiveExecutionEngine\.prototype\._closePositionBody\.apply\(this, args\)\)/);
    // No latched body may call back into a latched entry point or take the mode gate again (Langston Step-4
    // Gate B flag 2). The latch is not re-entrant: the same position would deadlock; a nested SHARED acquisition
    // for a different position would not deadlock, but would make a concurrent hard reset wait out its 30 s and
    // refuse. All three bodies are fenced, because a future edit to the large close body is where it would slip in.
    const REENTRY = /this\.closePosition\(|this\._dropUnfilledMaker\(|withPositionClose\(|withModeShared\(|withModeExclusive\(|closeStaleRecordAtReference\(/;
    const methodBody = (src: string, decl: string) => {
      const start = src.indexOf(decl);
      expect(start).toBeGreaterThan(0);
      const rest = src.slice(start);
      return rest.slice(0, rest.indexOf('\n  }\n'));
    };
    const dropBody = methodBody(AEE, 'private async _dropUnfilledMakerBody(');
    const closeBody = methodBody(AEE, 'private async _closePositionBody(');
    expect(closeBody.length).toBeGreaterThan(10_000); // the slice reached the large body, not a stub
    expect(dropBody.length).toBeGreaterThan(1_000); // same check for the drop body (Langston Gate A r2)
    for (const body of [dropBody, closeBody]) expect(body).not.toMatch(REENTRY);
    const staleStart = AES.indexOf('async function closeStaleRecordAtReferenceBody(');
    expect(staleStart).toBeGreaterThan(0);
    const staleRest = AES.slice(staleStart);
    const staleBody = staleRest.slice(0, staleRest.indexOf('\n}\n'));
    expect(staleBody.length).toBeGreaterThan(500);
    expect(staleBody).not.toMatch(REENTRY);
  });
});
