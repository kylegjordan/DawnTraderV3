/**
 * B-NULL-REASON-LOCAL (#1178) — the provenance read on the shared null-reason slot.
 *
 * The slot is ONE module global; the crypto VTS resets it, awaits `generatePhase10Signal`, then reads it.
 * These tests prove the instrument that counts how often that read returns a reason the evaluation did not
 * write: positive controls (a foreign writer during the await is seen), negative controls (own writes only,
 * silent declines), the same-string case (provenance crossed, value still right), the exposed flag, the
 * three original functions unchanged, the counter roll-up, and the wiring in vts-runner.ts.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  setNullReason, getNullReason, resetNullReason, runWithNullReasonContext, markNullReasonAwaitReached,
  readNullReasonWithProvenance, countNullReasonRead, emptyNullReasonProvenanceCounters,
  addNullReasonProvenanceCounters, type NullReasonProvenanceRead,
  shouldLogMisattributedRead, MISATTRIBUTED_WARN_LINES_PER_CYCLE,
} from '../../utils/null-reason-tracker.js';

/** A writer running OUTSIDE any evaluation context, released on demand. It is created before the
 *  context is entered, so its continuation keeps the outside context (that is what makes it foreign). */
function foreignWriter(write: () => void): { release: () => void; done: Promise<void> } {
  let release!: () => void;
  const gate = new Promise<void>((r) => { release = r; });
  const done = (async () => { await gate; write(); })();
  return { release, done };
}

/** One evaluation shaped like the VTS read: reset, optional own write, an await, optional own write after. */
async function evaluate(opts: {
  ownBefore?: string;
  ownAfter?: string;
  duringAwait?: { release: () => void; done: Promise<void> };
  markAwait?: boolean;
}): Promise<NullReasonProvenanceRead> {
  return runWithNullReasonContext(async () => {
    resetNullReason();
    if (opts.ownBefore !== undefined) setNullReason(opts.ownBefore);
    if (opts.markAwait !== false) markNullReasonAwaitReached();
    if (opts.duringAwait) { opts.duringAwait.release(); await opts.duringAwait.done; } else { await Promise.resolve(); }
    if (opts.ownAfter !== undefined) setNullReason(opts.ownAfter);
    return readNullReasonWithProvenance();
  });
}

describe('B-NULL-REASON-LOCAL — provenance read', () => {
  it('(i) POSITIVE CONTROL: a no-reset foreign writer during the await is crossed and misattributed', async () => {
    const foreign = foreignWriter(() => setNullReason('foreign_reason'));
    const read = await evaluate({ ownBefore: 'own_reason', duringAwait: foreign });
    expect(read.reason).toBe('foreign_reason');
    expect(read.ownReason).toBe('own_reason');
    expect(read.crossed).toBe(true);
    expect(read.misattributed).toBe(true);
    expect(read.exposed).toBe(true);
    expect(read.inContext).toBe(true);
  });

  it('(ii) a resetting foreign writer during the await is crossed', async () => {
    const foreign = foreignWriter(() => resetNullReason());
    const read = await evaluate({ ownBefore: 'own_reason', duringAwait: foreign });
    expect(read.reason).toBe('unknown');
    expect(read.crossed).toBe(true);
    expect(read.misattributed).toBe(true);
  });

  it('(iii) NEGATIVE CONTROL: own writes only are neither crossed nor misattributed', async () => {
    const read = await evaluate({ ownBefore: 'first_own', ownAfter: 'second_own' });
    expect(read.reason).toBe('second_own');
    expect(read.crossed).toBe(false);
    expect(read.misattributed).toBe(false);
  });

  it("(iv) the evaluation's own write AFTER a foreign write wins: not crossed", async () => {
    const foreign = foreignWriter(() => setNullReason('foreign_reason'));
    const read = await evaluate({ ownBefore: 'own_reason', duringAwait: foreign, ownAfter: 'late_own' });
    expect(read.reason).toBe('late_own');
    expect(read.crossed).toBe(false);
    expect(read.misattributed).toBe(false);
  });

  it('(vi) a silent decline (reset inside the context, no write) reads unknown and is NOT crossed', async () => {
    resetNullReason(); // a stale outside value must not matter
    setNullReason('stale_outside');
    const read = await evaluate({});
    expect(read.reason).toBe('unknown');
    expect(read.crossed).toBe(false);
    expect(read.misattributed).toBe(false);
  });

  it('(viii) a foreign writer of the SAME string is crossed but not misattributed', async () => {
    const foreign = foreignWriter(() => setNullReason('same_reason'));
    const read = await evaluate({ ownBefore: 'same_reason', duringAwait: foreign });
    expect(read.reason).toBe('same_reason');
    expect(read.crossed).toBe(true);
    expect(read.misattributed).toBe(false);
  });

  it('(ix) exposed is true only when the await mark was set', async () => {
    expect((await evaluate({ ownBefore: 'r', markAwait: false })).exposed).toBe(false);
    expect((await evaluate({ ownBefore: 'r' })).exposed).toBe(true);
  });

  it('a second concurrent evaluation is a foreign writer to the first', async () => {
    let releaseA!: () => void;
    const gateA = new Promise<void>((r) => { releaseA = r; });
    const a = runWithNullReasonContext(async () => {
      resetNullReason();
      setNullReason('a_reason');
      await gateA;
      return readNullReasonWithProvenance();
    });
    const b = runWithNullReasonContext(async () => {
      resetNullReason();
      setNullReason('b_reason');
      releaseA();
      return readNullReasonWithProvenance();
    });
    const [ra, rb] = await Promise.all([a, b]);
    expect(rb.crossed).toBe(false);
    expect(ra.reason).toBe('b_reason');
    expect(ra.crossed).toBe(true);
    expect(ra.misattributed).toBe(true);
  });

  it('outside any context the read reports no comparison', () => {
    setNullReason('outside');
    const read = readNullReasonWithProvenance();
    expect(read).toEqual({ reason: 'outside', crossed: false, misattributed: false, exposed: false, inContext: false, ownReason: 'outside' });
    markNullReasonAwaitReached(); // no-op outside a context, must not throw
  });

  it('(v) the three original functions behave exactly as before', () => {
    resetNullReason();
    expect(getNullReason()).toBe('unknown');
    setNullReason('x');
    expect(getNullReason()).toBe('x');
    resetNullReason();
    expect(getNullReason()).toBe('unknown');
  });

  it("runWithNullReasonContext returns the callback's value", async () => {
    expect(runWithNullReasonContext(() => 7)).toBe(7);
    await expect(runWithNullReasonContext(async () => 'v')).resolves.toBe('v');
  });
});

describe('B-NULL-REASON-LOCAL — counters', () => {
  const read = (crossed: boolean, misattributed: boolean, exposed: boolean): NullReasonProvenanceRead =>
    ({ reason: 'r', ownReason: 'r', crossed, misattributed, exposed, inContext: true });

  it('countNullReasonRead splits crossed and misattributed by exposure', () => {
    const c = emptyNullReasonProvenanceCounters();
    countNullReasonRead(c, read(false, false, false));
    countNullReasonRead(c, read(true, false, true));
    countNullReasonRead(c, read(true, true, true));
    countNullReasonRead(c, read(true, true, false));
    expect(c).toEqual({ reads: 4, readsExposed: 2, crossedExposed: 2, crossedUnexposed: 1, misattributedExposed: 1, misattributedUnexposed: 1 });
  });

  it('(vii) the roll-up sums snapshots and treats a missing record or field as 0', () => {
    const total = emptyNullReasonProvenanceCounters();
    addNullReasonProvenanceCounters(total, { reads: 3, readsExposed: 1, crossedExposed: 1, crossedUnexposed: 0, misattributedExposed: 1, misattributedUnexposed: 0 });
    addNullReasonProvenanceCounters(total, undefined);
    addNullReasonProvenanceCounters(total, { reads: 2 });
    expect(total).toEqual({ reads: 5, readsExposed: 1, crossedExposed: 1, crossedUnexposed: 0, misattributedExposed: 1, misattributedUnexposed: 0 });
  });

  it('the roll-up sums every counter the empty record names (key-driven, C-3)', () => {
    const keys = Object.keys(emptyNullReasonProvenanceCounters());
    const source = Object.fromEntries(keys.map((k, i) => [k, i + 1])) as any;
    const total = emptyNullReasonProvenanceCounters();
    addNullReasonProvenanceCounters(total, source);
    addNullReasonProvenanceCounters(total, source);
    for (const [i, k] of keys.entries()) expect((total as any)[k]).toBe(2 * (i + 1));
  });

  it('logs only the first few misattributed reads of a cycle (C-1)', () => {
    const c = emptyNullReasonProvenanceCounters();
    const logged: boolean[] = [];
    for (let i = 0; i < MISATTRIBUTED_WARN_LINES_PER_CYCLE + 5; i++) {
      countNullReasonRead(c, read(true, true, i % 2 === 0));
      logged.push(shouldLogMisattributedRead(c));
    }
    expect(logged.filter(Boolean).length).toBe(MISATTRIBUTED_WARN_LINES_PER_CYCLE);
    expect(logged.slice(0, MISATTRIBUTED_WARN_LINES_PER_CYCLE).every(Boolean)).toBe(true);
    expect(c.misattributedExposed + c.misattributedUnexposed).toBe(MISATTRIBUTED_WARN_LINES_PER_CYCLE + 5);
  });
});

describe('B-NULL-REASON-LOCAL — wiring in vts-runner.ts', () => {
  const src = readFileSync(resolve(__dirname, '../../services/vts-runner.ts'), 'utf8').replace(/\r\n/g, '\n');

  it('resets, calls and reads inside one context, and uses the read for the reason', () => {
    const start = src.indexOf('await runWithNullReasonContext(async () => {');
    expect(start).toBeGreaterThan(-1);
    const block = src.slice(start, src.indexOf('});', start));
    expect(block).toContain('resetNullReason();');
    expect(block).toMatch(/await generatePhase10Signal\(pair\.symbol,/);
    expect(block).toContain('readNullReasonWithProvenance()');
    expect(src).toContain('const detailReason = nullReasonRead.reason;');
    expect(src).toContain('countNullReasonRead(nullReasonCounters, nullReasonRead);');
    expect(src).toContain('nullReasonRead.misattributed && shouldLogMisattributedRead(nullReasonCounters)');
    // the capped line is the only warn that names the tag
    expect((src.match(/console\.warn\(`\[B-NULL-REASON-LOCAL\]\[MISATTRIBUTED\]/g) ?? []).length).toBe(1);
    // comments may name it; code may not (the read comes from the provenance read now)
    expect(src.replace(/\/\/[^\n]*/g, '')).not.toMatch(/\bgetNullReason\(/);
  });

  it('marks the first await of generatePhase10Signal, and no await precedes the mark', () => {
    const fnStart = src.indexOf('async function generatePhase10Signal(');
    const mark = src.indexOf('markNullReasonAwaitReached();', fnStart);
    expect(mark).toBeGreaterThan(fnStart);
    expect(src.slice(mark, mark + 200)).toContain('await getPortfolioValue()');
    const before = src.slice(fnStart, mark).replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(before).not.toMatch(/\bawait\b/);
  });

  it('the roll-up and the per-cycle initializer carry the counters', () => {
    expect(src).toContain('addNullReasonProvenanceCounters(aggregated.nullReasonProvenance!, snap.nullReasonProvenance);');
    expect((src.match(/nullReasonProvenance: emptyNullReasonProvenanceCounters\(\)/g) ?? []).length).toBe(2);
  });
});
