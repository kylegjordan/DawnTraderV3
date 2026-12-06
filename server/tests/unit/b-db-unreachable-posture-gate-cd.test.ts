/**
 * B-DB-UNREACHABLE-POSTURE (#1260) — Langston Step-4 Gate C and Gate D send-backs, behavioural tests.
 *
 *   Gate C BLOCKER-1   a PAPER target is never captured by the outage arm; a paper stop captured while a target rest
 *                      stands carries the CONVERT stamp and the saved target policy, and the recovery booking passes
 *                      both to `closePosition` exactly as the normal stop-during-rest path does. The copy refuses a
 *                      malformed stamp rather than writing it onto a closed trade.
 *   Gate C CHANGES-2   the recovery booking re-reads each position before AND after the close: gone before ⇒ discarded,
 *                      gone after ⇒ booked, still open ⇒ kept; an outage-class error stops the pass, any other error
 *                      keeps that hit and moves on.
 *   Gate C FINDING-3   the posture switches only on the cycle's own failed read; the fallback rethrows any error that is
 *                      not connection-class.
 *   Gate D flag 1      a boot that throws logs, raises one critical alert (bounded wait) and exits 1 in every case.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

import {
  ActiveExecutionEngine,
  outageArmCapturesHit,
  outageHitRestStamps,
  buildOutagePositionsFile,
  parseOutagePositionsFile,
  type OutageHit,
} from '../../services/active-execution-engine.js';
import { storage } from '../../storage.js';
import {
  reportBootFailureAndExit,
  BOOT_FAILURE_DEDUPE_KEY,
  BOOT_FAILURE_ALERT_TIMEOUT_MS,
  type BackstopAlert,
} from '../../unhandled-rejection-backstop.js';

const proto = ActiveExecutionEngine.prototype as any;
const refused = () => Object.assign(new Error('connect ECONNREFUSED 10.0.0.1:5432'), { code: 'ECONNREFUSED' });

function hit(over: Partial<OutageHit> = {}): OutageHit {
  return {
    positionId: 'pos-1', tradeId: 'pos-1', symbol: 'BTC/USD', assetClass: 'crypto', mode: 'paper', side: 'long',
    quantity: 0.01, exitCondition: 'stop_hit', level: 100, levelSource: 'position_row', capturedAtMs: 1_000,
    price: 99.5, mark: 99.6, priceSource: 'crypto_ws_book', producer: 'kraken_ws_ticker_mid', observedAtMs: 950,
    snapshot: { bids: [{ price: 99.5, qty: 1 }], asks: [{ price: 99.7, qty: 1 }], ageMs: 120 },
    discontinuity: false, entryPrice: 105, stopPrice: 100, targetPrice: 120,
    ...over,
  } as OutageHit;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('Gate C BLOCKER-1 — outageArmCapturesHit', () => {
  it('never captures a paper target; captures a paper stop and every live hit', () => {
    expect(outageArmCapturesHit('paper', true)).toBe(false);
    expect(outageArmCapturesHit('paper', false)).toBe(true);
    expect(outageArmCapturesHit('live', true)).toBe(true);
    expect(outageArmCapturesHit('live', false)).toBe(true);
  });
});

describe('Gate C BLOCKER-1 — outageHitRestStamps', () => {
  const placedIso = '2026-12-06T04:00:00.000Z';
  it('a paper stop with a standing rest carries the convert stamp and the saved policy', () => {
    expect(outageHitRestStamps({ exitLimitPrice: '101.5', exitRestPlacedAt: placedIso, targetExitFillPolicy: 'maker_preferred' }, 'paper', false))
      .toEqual({ exitRest: { restedAtPrice: 101.5, placedAtMs: Date.parse(placedIso), outcome: 'convert' }, targetExitFillPolicy: 'maker_preferred' });
  });
  it('no rest up ⇒ no exitRest stamp (the policy alone still travels)', () => {
    expect(outageHitRestStamps({ exitLimitPrice: null, targetExitFillPolicy: 'maker_only' }, 'paper', false)).toEqual({ targetExitFillPolicy: 'maker_only' });
    expect(outageHitRestStamps({}, 'paper', false)).toEqual({});
  });
  it('an unreadable placement time is null, never a guess', () => {
    expect(outageHitRestStamps({ exitLimitPrice: 101, exitRestPlacedAt: 'not a date' }, 'paper', false))
      .toEqual({ exitRest: { restedAtPrice: 101, placedAtMs: null, outcome: 'convert' } });
  });
  it('a live hit and a target carry nothing', () => {
    const row = { exitLimitPrice: '101.5', exitRestPlacedAt: placedIso, targetExitFillPolicy: 'maker_preferred' };
    expect(outageHitRestStamps(row, 'live', false)).toEqual({});
    expect(outageHitRestStamps(row, 'paper', true)).toEqual({});
  });
  it('a policy outside the two maker policies is dropped', () => {
    expect(outageHitRestStamps({ targetExitFillPolicy: 'taker' }, 'paper', false)).toEqual({});
  });
});

describe('Gate C BLOCKER-1 — the copy carries the stamps whole or refuses', () => {
  const file = (h: OutageHit | Record<string, unknown>) => JSON.stringify(buildOutagePositionsFile('paper', [], [h as OutageHit], 42, 99));
  const stamped = hit({ exitRest: { restedAtPrice: 101.5, placedAtMs: 500, outcome: 'convert' }, targetExitFillPolicy: 'maker_preferred' });
  it('round-trips a valid stamp', () => {
    const r = parseOutagePositionsFile(file(stamped), 'paper');
    expect(r).toMatchObject({ hits: [{ exitRest: { restedAtPrice: 101.5, placedAtMs: 500, outcome: 'convert' }, targetExitFillPolicy: 'maker_preferred' }] });
    expect(parseOutagePositionsFile(file(hit({ exitRest: { restedAtPrice: 101.5, placedAtMs: null, outcome: 'convert' } })), 'paper')).not.toHaveProperty('refused');
  });
  it('refuses a fill outcome, a non-positive rest price and a non-maker policy', () => {
    for (const bad of [
      { ...stamped, exitRest: { restedAtPrice: 101.5, placedAtMs: 500, outcome: 'fill' } },
      { ...stamped, exitRest: { restedAtPrice: 0, placedAtMs: 500, outcome: 'convert' } },
      { ...stamped, exitRest: { restedAtPrice: 101.5, placedAtMs: 'yesterday', outcome: 'convert' } },
      { ...stamped, targetExitFillPolicy: 'taker' },
    ]) {
      expect(parseOutagePositionsFile(file(bad), 'paper')).toEqual({ refused: 'hit pos-1 is missing a required field' });
    }
  });
});

describe('Gate C CHANGES-2 — _bookOutageHits', () => {
  function engine(hits: OutageHit[], closePosition = vi.fn().mockResolvedValue(undefined)) {
    return {
      mode: 'paper',
      outageHits: new Map(hits.map((h) => [h.positionId, h])),
      closePosition,
      _writeOutagePositionsFile: vi.fn(),
    };
  }
  const open = (id: string) => ({ id, state: 'open' });

  it('passes the convert stamp, the saved policy and the captured provenance to closePosition, then books', async () => {
    const h = hit({ exitRest: { restedAtPrice: 101.5, placedAtMs: 500, outcome: 'convert' }, targetExitFillPolicy: 'maker_preferred' });
    const e = engine([h]);
    vi.spyOn(storage, 'getActiveOpenPosition').mockResolvedValueOnce(open('pos-1') as any).mockResolvedValueOnce(undefined);
    const settled: Set<string> = await proto._bookOutageHits.call(e);
    expect(e.closePosition).toHaveBeenCalledTimes(1);
    const [id, price, cond, source, opts] = e.closePosition.mock.calls[0];
    expect([id, price, source]).toEqual(['pos-1', 99.5, 'crypto_ws_book']);
    expect(cond).toMatchObject({ type: 'stop_hit', price: 99.5 });
    expect(opts).toMatchObject({
      outageCapture: h,
      exitRest: { restedAtPrice: 101.5, placedAtMs: 500, outcome: 'convert' },
      targetExitFillPolicy: 'maker_preferred',
      exitProvenance: { decisionPrice: 99.5, producer: 'kraken_ws_ticker_mid', source: 'crypto_ws_book', observedAtMs: 950, bookMid: 99.6, bookAgeMs: 120 },
    });
    expect([...settled]).toEqual(['pos-1']);
    expect(e.outageHits.size).toBe(0);
    expect(e._writeOutagePositionsFile).toHaveBeenCalledTimes(1);
  });

  it('a hit with no stamps passes neither key', async () => {
    const e = engine([hit()]);
    vi.spyOn(storage, 'getActiveOpenPosition').mockResolvedValueOnce(open('pos-1') as any).mockResolvedValueOnce(undefined);
    await proto._bookOutageHits.call(e);
    const opts = e.closePosition.mock.calls[0][4];
    expect(opts).not.toHaveProperty('exitRest');
    expect(opts).not.toHaveProperty('targetExitFillPolicy');
  });

  it('discards a hit whose position closed while the list could not be read, without closing it', async () => {
    const e = engine([hit()]);
    vi.spyOn(storage, 'getActiveOpenPosition').mockResolvedValueOnce(undefined);
    const settled: Set<string> = await proto._bookOutageHits.call(e);
    expect(e.closePosition).not.toHaveBeenCalled();
    expect([...settled]).toEqual(['pos-1']);
    expect(e.outageHits.size).toBe(0);
  });

  it('keeps a hit whose close refused (still open afterwards)', async () => {
    const e = engine([hit()]);
    vi.spyOn(storage, 'getActiveOpenPosition').mockResolvedValue(open('pos-1') as any);
    const settled: Set<string> = await proto._bookOutageHits.call(e);
    expect(e.closePosition).toHaveBeenCalledTimes(1);
    expect(settled.size).toBe(0);
    expect(e.outageHits.has('pos-1')).toBe(true);
    expect(e._writeOutagePositionsFile).toHaveBeenCalledTimes(1);
  });

  it('an outage-class error stops the pass; later hits are not touched', async () => {
    const e = engine([hit({ positionId: 'a' }), hit({ positionId: 'b' })]);
    const read = vi.spyOn(storage, 'getActiveOpenPosition').mockRejectedValueOnce(refused());
    const settled: Set<string> = await proto._bookOutageHits.call(e);
    expect(read).toHaveBeenCalledTimes(1);
    expect(e.closePosition).not.toHaveBeenCalled();
    expect(settled.size).toBe(0);
    expect([...e.outageHits.keys()]).toEqual(['a', 'b']);
    expect(e._writeOutagePositionsFile).toHaveBeenCalledTimes(1);
  });

  it('any other error keeps that hit and the pass continues to the next', async () => {
    const close = vi.fn().mockRejectedValueOnce(new Error('fee unpriced')).mockResolvedValueOnce(undefined);
    const e = engine([hit({ positionId: 'a' }), hit({ positionId: 'b' })], close);
    vi.spyOn(storage, 'getActiveOpenPosition')
      .mockResolvedValueOnce(open('a') as any)          // a: before
      .mockResolvedValueOnce(open('b') as any)          // b: before
      .mockResolvedValueOnce(undefined);                // b: after ⇒ booked
    const settled: Set<string> = await proto._bookOutageHits.call(e);
    expect(close).toHaveBeenCalledTimes(2);
    expect([...settled]).toEqual(['b']);
    expect([...e.outageHits.keys()]).toEqual(['a']);
  });
});

describe('Gate C FINDING-3 — _outageFallbackPositions', () => {
  const engine = (lastGood: any[] | null) => ({ mode: 'paper', lastGoodPositions: lastGood });
  it('rethrows an error that is not connection-class', () => {
    const err = new Error('column "x" does not exist');
    expect(() => proto._outageFallbackPositions.call(engine([{ id: 'p' }]), err)).toThrow(err);
  });
  it('returns the last good list on a connection-class error', () => {
    const list = [{ id: 'p' }];
    expect(proto._outageFallbackPositions.call(engine(list), refused())).toBe(list);
  });
  it('returns null when no good list exists yet in this process', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(proto._outageFallbackPositions.call(engine(null), refused())).toBeNull();
  });
});

describe('Gate C FINDING-3 — _outageCycleTransition', () => {
  function engine(over: Record<string, unknown> = {}) {
    return {
      mode: 'paper', outageCycle: false, outageSince: null as number | null, lastGoodPositions: null as any[] | null,
      outageHits: new Map<string, OutageHit>(), outageTargetDeferred: new Set<string>(['old']),
      _writeOutagePositionsFile: vi.fn(), _bookOutageHits: vi.fn().mockResolvedValue(new Set<string>()),
      ...over,
    };
  }
  it('a good read never switches the posture, and refreshes the last good list without pending entries', async () => {
    const e = engine();
    const list = [{ id: 'a', state: 'open' }, { id: 'b', state: 'pending' }];
    const out = await proto._outageCycleTransition.call(e, list, false);
    expect(out).toBe(list);
    expect(e.outageCycle).toBe(false);
    expect(e.outageSince).toBeNull();
    expect(e.lastGoodPositions).toEqual([{ id: 'a', state: 'open' }]);
    expect(e._writeOutagePositionsFile).not.toHaveBeenCalled();
  });
  it('a failed read starts the outage once: stamps the start, clears the target log-once set, writes the copy', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = engine({ lastGoodPositions: [{ id: 'a' }] });
    await proto._outageCycleTransition.call(e, [{ id: 'a' }], true);
    expect(e.outageCycle).toBe(true);
    expect(e.outageSince).not.toBeNull();
    expect(e.outageTargetDeferred.size).toBe(0);
    expect(e.lastGoodPositions).toEqual([{ id: 'a' }]);   // not overwritten by the fallback list
    e.outageTargetDeferred.add('pos-1');
    await proto._outageCycleTransition.call(e, [{ id: 'a' }], true);
    expect(e.outageTargetDeferred.has('pos-1')).toBe(true); // a continuing outage does not re-clear it
    expect(e._writeOutagePositionsFile).toHaveBeenCalledTimes(1);
  });
  it('the first good cycle books held hits, drops the booked ids from this cycle, and ends the outage', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = engine({ outageSince: 1, outageHits: new Map([['a', hit({ positionId: 'a' })]]) });
    e._bookOutageHits = vi.fn().mockImplementation(async () => { e.outageHits.clear(); return new Set(['a']); });
    e.outageTargetDeferred.add('pos-1');
    const out = await proto._outageCycleTransition.call(e, [{ id: 'a', state: 'open' }, { id: 'b', state: 'open' }], false);
    expect(out).toEqual([{ id: 'b', state: 'open' }]);
    expect(e.outageSince).toBeNull();
    expect(e.outageTargetDeferred.size).toBe(0);
    expect(e._writeOutagePositionsFile).toHaveBeenCalledTimes(1);
  });
  it('a hit still held after the booking keeps the outage open', async () => {
    const e = engine({ outageSince: 1, outageHits: new Map([['a', hit({ positionId: 'a' })]]) });
    await proto._outageCycleTransition.call(e, [{ id: 'a', state: 'open' }], false);
    expect(e._bookOutageHits).toHaveBeenCalledTimes(1);
    expect(e.outageSince).toBe(1);
    expect(e._writeOutagePositionsFile).not.toHaveBeenCalled();
  });
});

describe('Gate D flag 1 — reportBootFailureAndExit', () => {
  function deps(addAlert: (a: BackstopAlert) => Promise<unknown>, wait: (ms: number) => Promise<void> = () => new Promise(() => {})) {
    return { addAlert: vi.fn(addAlert), log: vi.fn(), exit: vi.fn(), wait: vi.fn(wait) };
  }
  it('alert written ⇒ one critical boot-aborted alert, then exit 1', async () => {
    const d = deps(async () => undefined);
    await reportBootFailureAndExit(new Error('boom'), d);
    expect(d.addAlert).toHaveBeenCalledTimes(1);
    expect(d.addAlert.mock.calls[0][0]).toMatchObject({ severity: 'critical', dedupe_key: BOOT_FAILURE_DEDUPE_KEY });
    expect(d.log.mock.calls[0][0]).toContain('boom');
    expect(d.exit).toHaveBeenCalledWith(1);
    expect(d.exit).toHaveBeenCalledTimes(1);
  });
  it('alert write fails ⇒ logged, still exit 1', async () => {
    const d = deps(async () => { throw new Error('queue file locked'); });
    await reportBootFailureAndExit(new Error('boom'), d);
    expect(d.log.mock.calls.some((c) => String(c[0]).includes('could not be written'))).toBe(true);
    expect(d.exit).toHaveBeenCalledWith(1);
  });
  it('alert write hangs ⇒ the bounded wait ends it, still exit 1', async () => {
    const d = deps(() => new Promise(() => {}), async () => undefined);
    await reportBootFailureAndExit(new Error('boom'), d);
    expect(d.wait).toHaveBeenCalledWith(BOOT_FAILURE_ALERT_TIMEOUT_MS);
    expect(d.log.mock.calls.some((c) => String(c[0]).includes(`within ${BOOT_FAILURE_ALERT_TIMEOUT_MS} ms`))).toBe(true);
    expect(d.exit).toHaveBeenCalledWith(1);
  });
  it('addAlert throwing synchronously still exits 1', async () => {
    const d = deps(() => { throw new Error('sync'); });
    await reportBootFailureAndExit(new Error('boom'), d).catch(() => {});
    expect(d.exit).toHaveBeenCalledWith(1);
  });
});
