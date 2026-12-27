// B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) P9 — THE EXIT-DECISION RECORD FENCE.
//
// The Open Trades screen will show what the exit check decided on for each position (the bid, or the labelled mark) or
// why it decided nothing. That is only honest if EVERY way out of the per-position loop body leaves exactly one record
// for the tick. The scope (C-12, C-17) counts 31 exits: 15 `continue`s before the exit check, 13 after it, the per-
// position `catch`, and two fall-throughs (the taker close and the ordinary no-exit tick). The record is written by
// the `finally` on the per-position `try`, composed from two notes: a SKIP note (the tick decided nothing, and why) and
// a DECISION note (written beside `selectExitTrigger`). This file DERIVES the exits from the loop source — it does not
// list line numbers — so a new exit with no note turns it red.
//
// Population: the per-position `for` body of `checkOpenPositions` in `server/services/active-execution-engine.ts` as
// read from the working tree under test, line comments stripped; `checkExitConditions` in the same file; and the pure
// module `server/core/trading/exit-trigger-record.ts`. Each structural check carries a mutation control: the same
// check run on a source copy with the guarded thing removed, which must fail.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  composeExitTriggerRecord,
  exitTriggerRecordFreshness,
  PENDING_ENTRY_REASON,
  HELD_FOR_BOOKING_REASON,
  NO_RECORD_REASON,
  openTradeShownPrice,
  NEVER_CHECKED_REASON,
  ENGINE_UNAVAILABLE_REASON,
  type ExitTriggerRecord,
  type ExitTriggerView,
} from '../../core/trading/exit-trigger-record';

const AEE = readFileSync(resolve(__dirname, '../../services/active-execution-engine.ts'), 'utf8');
const stripLineComments = (s: string) => s.replace(/\/\/[^\n]*/g, '');
// Mutation controls below mutate an in-memory copy of the engine source, never the file, and each asserts its anchor
// occurs EXACTLY ONCE before replacing (registered as a self-asserting fence in the mutation-anchor manifest).
const once = (s: string) => { expect(AEE.split(s).length - 1).toBe(1); return s; };

/** Text from `open` (an index of `{` or `(`) to its matching close, inclusive. */
function balanced(src: string, open: number): string {
  const o = src[open];
  const c = o === '{' ? '}' : ')';
  let depth = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === o) depth++;
    else if (src[j] === c) { depth--; if (depth === 0) return src.slice(open, j + 1); }
  }
  throw new Error('unbalanced');
}

// ⚠️ Comments are stripped BEFORE the brace count: a comment holding a lone `{` or `}` would otherwise end the body early
// or late (measured: it did, and the "finally is last" check read past the loop).
function loopBody(raw: string): string {
  const src = stripLineComments(raw);
  const at = src.indexOf('for (const position of openPositions) {');
  if (at === -1) throw new Error('per-position loop not found');
  return balanced(src, src.indexOf('{', at));
}

function methodBody(raw: string, signature: string): string {
  const src = stripLineComments(raw);
  const at = src.indexOf(signature);
  if (at === -1) throw new Error(`method not found: ${signature}`);
  // The parameter list can hold `{ … }` type literals and defaults, so skip it by paren balance first.
  const params = balanced(src, src.indexOf('(', at));
  const afterParams = src.indexOf('(', at) + params.length;
  return balanced(src, src.indexOf('{', afterParams));
}

const EXIT_CALL = 'await this.checkExitConditions(';

/** Every pre-check `continue`, and whether a skip note is the statement immediately before it. */
function preCheckExits(src: string): { total: number; unnoted: string[] } {
  const body = loopBody(src);
  const pre = body.slice(0, body.indexOf(EXIT_CALL));
  const unnoted: string[] = [];
  let total = 0;
  for (const m of pre.matchAll(/\bcontinue\s*;/g)) {
    total++;
    const before = pre.slice(0, m.index!);
    const k = Math.max(before.lastIndexOf('this._recordPriceSkip('), before.lastIndexOf('this._noteExitSkip('));
    const call = k === -1 ? null : balanced(before, before.indexOf('(', k));
    const rest = call === null ? null : before.slice(before.indexOf('(', k) + call.length);
    if (rest === null || !/^\s*;\s*$/.test(rest)) unnoted.push(before.slice(-120).replace(/\s+/g, ' '));
  }
  return { total, unnoted };
}

describe('row 3c P9 — every exit from the per-position loop leaves one record', () => {
  it('the loop has 15 exits before the exit check and 13 after it (scope C-12/C-17), and no break', () => {
    const body = loopBody(AEE);
    const cut = body.indexOf(EXIT_CALL);
    expect(cut).toBeGreaterThan(0);
    expect([...body.slice(0, cut).matchAll(/\bcontinue\s*;/g)].length).toBe(15);
    expect([...body.slice(cut).matchAll(/\bcontinue\s*;/g)].length).toBe(13);
    expect(body).not.toMatch(/\bbreak\s*;/);
    // The loop's only `return`s are inside the xStock size IIFE — a bare `return` would leave the loop with no record.
    const returns = [...body.matchAll(/^.*\breturn\b.*$/gm)].map((m) => m[0]);
    expect(returns).toHaveLength(2);
    for (const r of returns) expect(r).toMatch(/size_invalid|xstockSideSize\(/);
  });

  it('each of the 15 pre-check exits has a skip note as the statement immediately before it', () => {
    const r = preCheckExits(AEE);
    expect(r.total).toBe(15);
    expect(r.unnoted).toEqual([]);
  });

  it('MUTATION CONTROL: remove the cold-mark note and the check names that exit', () => {
    const mutated = AEE.replace(once("this._noteExitSkip(position.id, 'cold_mark_wait');"), '');
    expect(mutated).not.toBe(AEE);
    expect(preCheckExits(mutated).unnoted).toHaveLength(1);
  });

  it('the skip reasons the loop names itself are exactly these (reason-set equality)', () => {
    const body = loopBody(AEE);
    const noted = [...body.matchAll(/this\._noteExitSkip\(position\.id, ([^,)]+)/g)].map((m) => m[1].trim());
    expect([...new Set(noted)].sort()).toEqual(
      ["'book_state_hollow'", "'cold_mark_wait'", "'position_check_threw'", 'HELD_FOR_BOOKING_REASON', 'PENDING_ENTRY_REASON'].sort(),
    );
    // The price-skip recorder covers the other ten pre-check rows, plus the outage arm inside `checkExitConditions`.
    expect([...body.matchAll(/this\._recordPriceSkip\(/g)].length).toBe(10);
    expect([...methodBody(AEE, 'private async checkExitConditions(').matchAll(/this\._recordPriceSkip\(/g)].length).toBe(1);
  });

  it('the price-skip recorder writes the note first, inline, so a plain-object `this` still records', () => {
    const rec = methodBody(AEE, 'private async _recordPriceSkip(');
    const first = rec.trim().replace(/^\{\s*/, '').split(';')[0];
    expect(first).toMatch(/^\(this\._exitTickSkips \?\?= new Map\(\)\)\.set\(position\.id, \{ reason, detail: detail \?\? null \}\)$/);
  });

  it('the decision note is written right after `selectExitTrigger`, before any return in the exit check', () => {
    const body = methodBody(AEE, 'private async checkExitConditions(');
    const sel = body.indexOf('selectExitTrigger(');
    const write = body.indexOf('(this._exitTickDecisions ??= new Map()).set(position.id,');
    expect(sel).toBeGreaterThan(0);
    expect(write).toBeGreaterThan(sel);
    // No `return` anywhere before the write: every path into the comparison passes it. (A throw before it — the
    // missing-ATR guard, or `selectExitTrigger` on a missing off-reason — lands in the per-position catch, which notes.)
    expect(body.slice(0, write)).not.toMatch(/\breturn\b/);
    // The outage arm (which can record `outage_no_real_price` and return) comes after the write: C-18 precedence.
    expect(body.indexOf('if (outageCtx !== null)')).toBeGreaterThan(write);
  });

  it('MUTATION CONTROL: a return placed before the decision write is caught', () => {
    const mutated = AEE.replace(once('const _trigCls = exitTriggerClass(positionAssetClass);'), 'if (!position) return null;\n      const _trigCls = exitTriggerClass(positionAssetClass);');
    expect(mutated).not.toBe(AEE);
    const body = methodBody(mutated, 'private async checkExitConditions(');
    expect(body.slice(0, body.indexOf('(this._exitTickDecisions ??= new Map()).set(position.id,'))).toMatch(/\breturn\b/);
  });

  it('the catch notes the throw, and the finally composes the record — synchronously, with nothing that can stall', () => {
    const body = loopBody(AEE);
    // By brace balance from the per-position `catch` (the LAST one in the body: an inner try's catch sits earlier).
    const catchAt = body.lastIndexOf('} catch (error) {');
    expect(catchAt).toBeGreaterThan(0);
    const catchBlock = balanced(body, body.indexOf('{', catchAt + 1));
    const afterCatch = body.slice(body.indexOf('{', catchAt + 1) + catchBlock.length);
    expect(afterCatch).toMatch(/^\s*finally \{/);
    const finallyBlock = balanced(afterCatch, afterCatch.indexOf('{'));
    // …and the finally closes the per-position try, which is the last thing in the loop body.
    expect(afterCatch.slice(afterCatch.indexOf('{') + finallyBlock.length)).toMatch(/^\s*\}\s*$/);
    const catchBody = catchBlock.slice(1, -1);
    const finallyBody = finallyBlock.slice(1, -1);
    expect(catchBody).toContain("this._noteExitSkip(position.id, 'position_check_threw'");
    expect(finallyBody.trim()).toBe('this._composeExitTriggerRecord(position.id, position.symbol, _exitRecCycleStartMs);');
    expect(finallyBody).not.toMatch(/\bawait\b|getLatestEquityTick\(/);
    // The composer is synchronous and holds its own try/catch, so it cannot throw out of the loop.
    const compose = methodBody(AEE, 'private _composeExitTriggerRecord(');
    expect(compose).not.toMatch(/\bawait\b/);
    expect(compose.trim()).toMatch(/^\{\s*try \{[\s\S]*\} catch \(err\) \{[\s\S]*\}\s*\}$/);
  });

  it('the record maps are only ever touched lazily (two runtime tests build the engine with Object.create)', () => {
    const src = stripLineComments(AEE);
    for (const f of ['_exitTriggerRecords', '_exitTickSkips', '_exitTickDecisions']) {
      expect(src).toMatch(new RegExp(`private ${f}\\?: Map<`));
      // Every use is `??=` (create) or `?.` (read) — except the prune's delete, inside a loop over that map's own keys.
      const uses = [...src.matchAll(new RegExp(`this\\.${f}(?!\\s*\\?\\?=|\\?\\.)`, 'g'))].map((m) => src.slice(m.index!, m.index! + 40));
      expect(uses.filter((u) => !u.startsWith('this._exitTriggerRecords!.delete('))).toEqual([]);
    }
  });

  it('the stamps: the guard refusal and the cycle-start publish live where F-10 says', () => {
    const cycle = methodBody(AEE, 'private async monitoringCycle(');
    const guard = cycle.indexOf('if (this.isCycleRunning) {');
    expect(cycle.indexOf('this._lastGuardRefusedAtMs = Date.now();')).toBeGreaterThan(guard);
    expect(cycle.indexOf('this._lastGuardRefusedAtMs = Date.now();')).toBeLessThan(cycle.indexOf('return;', guard));
    const fin = cycle.slice(cycle.lastIndexOf('} finally {'));
    expect(fin).toContain('this._lastFinishedCycleStartMs = _cycleStartMs;');
    expect(cycle).toContain('const _cycleStartMs = this.lastCycleAt;');
  });
});

describe('row 3c P9 — composing the record (C-18 precedence, the seven cases)', () => {
  const T = 1_800_000_000_000;
  const decided = { price: 101.5, basis: 'bid' as const, reason: 'ok', observedAtMs: T - 400, clock: 'receipt' as const };

  it('case 1/7: a decided trigger is recorded with its price, basis and observation time', () => {
    const { record, fenceMiss } = composeExitTriggerRecord(undefined, decided, T);
    expect(fenceMiss).toBe(false);
    expect(record).toEqual({ kind: 'decided', price: 101.5, basis: 'bid', reason: 'ok', detail: null, observedAtMs: T - 400, clock: 'receipt', cycleStartMs: T });
  });

  it('case 2: no transactable side ⇒ skipped on the predicate `price === null`, not on basis', () => {
    const { record } = composeExitTriggerRecord(undefined, { price: null, basis: 'none', reason: 'no_bid_side', observedAtMs: null, clock: null }, T);
    expect(record.kind).toBe('skipped');
    expect(record.price).toBeNull();
    expect(record.reason).toBe('no_bid_side');
  });

  it('case 3 + C-18: a skip note on the tick wins over a decision on the same tick (outage `:5095` then `:4505`)', () => {
    const { record } = composeExitTriggerRecord({ reason: 'outage_no_real_price', detail: 'no_trigger_price' }, decided, T);
    expect(record).toMatchObject({ kind: 'skipped', price: null, reason: 'outage_no_real_price', detail: 'no_trigger_price' });
  });

  it('case 5: an exit held for booking carries the captured price, and is not an absence', () => {
    const { record } = composeExitTriggerRecord({ reason: HELD_FOR_BOOKING_REASON, detail: null, heldPrice: 99.25 }, undefined, T);
    expect(record).toMatchObject({ kind: 'held_for_booking', price: 99.25 });
  });

  it('case 6: a pending entry shows no price', () => {
    const { record } = composeExitTriggerRecord({ reason: PENDING_ENTRY_REASON, detail: null }, undefined, T);
    expect(record).toMatchObject({ kind: 'pending_entry', price: null });
  });

  it('neither note ⇒ `no_record_this_tick` and a fence miss the engine logs', () => {
    const { record, fenceMiss } = composeExitTriggerRecord(undefined, undefined, T);
    expect(fenceMiss).toBe(true);
    expect(record).toMatchObject({ kind: 'skipped', price: null, reason: NO_RECORD_REASON });
  });
});

describe('row 3c P9 — freshness (F-10 (i)-(iv)), with no time threshold', () => {
  const T = 1_800_000_000_000;
  const rec = (cycleStartMs: number, observedAtMs: number | null = cycleStartMs - 300): ExitTriggerRecord =>
    ({ kind: 'decided', price: 1, basis: 'bid', reason: 'ok', detail: null, observedAtMs, clock: 'venue', cycleStartMs });
  const live = { running: true, lastFinishedCycleStartMs: T - 5_000, lastGuardRefusedAtMs: null };

  it('fresh: written by the running cycle or the last finished one', () => {
    expect(exitTriggerRecordFreshness(rec(T), live, T + 1_000)).toMatchObject({ stale: false, staleReason: null, recordAgeMs: 1_000, observationAgeMs: 1_300 });
    expect(exitTriggerRecordFreshness(rec(T - 5_000), live, T + 1_000).stale).toBe(false);
  });

  it('(i) older than the last finished cycle', () => {
    expect(exitTriggerRecordFreshness(rec(T - 10_000), live, T).staleReason).toBe('older_than_last_cycle');
  });

  it('(ii) a guard refusal after the record’s cycle started — an overrunning or hung cycle (i) alone never flags', () => {
    expect(exitTriggerRecordFreshness(rec(T), { ...live, lastGuardRefusedAtMs: T + 5_000 }, T + 6_000).staleReason).toBe('cycle_overran');
    expect(exitTriggerRecordFreshness(rec(T), { ...live, lastGuardRefusedAtMs: T - 1 }, T + 6_000).stale).toBe(false);
  });

  it('(iii) the engine is not running, and (iv) no cycle has finished since the process started', () => {
    expect(exitTriggerRecordFreshness(rec(T), { ...live, running: false }, T).staleReason).toBe('engine_stopped');
    expect(exitTriggerRecordFreshness(rec(T), { ...live, lastFinishedCycleStartMs: null }, T).staleReason).toBe('no_cycle_since_restart');
  });

  it('a record with no stated observation time reports no observation age (never invented)', () => {
    expect(exitTriggerRecordFreshness(rec(T, null), live, T).observationAgeMs).toBeNull();
  });
});

describe('row 3c P4 — the price an Open Trades row shows (OBJ-2/OBJ-3)', () => {
  const T = 1_800_000_000_000;
  const view = (r: Partial<ExitTriggerRecord>, fresh: Partial<ExitTriggerView> = {}): ExitTriggerView => ({
    record: { kind: 'decided', price: 50, basis: 'bid', reason: 'ok', detail: null, observedAtMs: T - 800, clock: 'venue', cycleStartMs: T - 500, ...r },
    stale: false, staleReason: null, recordAgeMs: 500, observationAgeMs: 800, ...fresh,
  });

  it('priced on the bid, or on the labelled mark with its off-reason', () => {
    expect(openTradeShownPrice({ pending: false, engineAvailable: true, view: view({}) }))
      .toMatchObject({ price: 50, basis: 'bid', state: 'priced', observationAgeMs: 800, clock: 'venue' });
    expect(openTradeShownPrice({ pending: false, engineAvailable: true, view: view({ basis: 'mark', reason: 'spread_blown_off' }) }))
      .toMatchObject({ price: 50, basis: 'mark', state: 'priced', reason: 'spread_blown_off' });
  });

  it('a pending entry is deliberately not shown — the ROW decides it, whatever the record says', () => {
    expect(openTradeShownPrice({ pending: true, engineAvailable: true, view: view({}) }))
      .toMatchObject({ price: null, basis: null, state: 'pending_entry', reason: PENDING_ENTRY_REASON });
  });

  it('never checked: no engine in this process, or no record for the position', () => {
    expect(openTradeShownPrice({ pending: false, engineAvailable: false, view: null })).toMatchObject({ price: null, state: 'never_checked', reason: ENGINE_UNAVAILABLE_REASON });
    expect(openTradeShownPrice({ pending: false, engineAvailable: true, view: null })).toMatchObject({ price: null, state: 'never_checked', reason: NEVER_CHECKED_REASON });
  });

  it('no decision: a skip reason, or a decision with no price — the predicate is the price, never the basis', () => {
    expect(openTradeShownPrice({ pending: false, engineAvailable: true, view: view({ kind: 'skipped', price: null, basis: 'none', reason: 'equity_tick_missing', observedAtMs: null }) }))
      .toMatchObject({ price: null, basis: null, state: 'no_decision', reason: 'equity_tick_missing' });
    // A record that names a basis but carries no price is still an absence.
    expect(openTradeShownPrice({ pending: false, engineAvailable: true, view: view({ kind: 'skipped', price: null, basis: 'bid', reason: 'no_bid_side' }) }))
      .toMatchObject({ price: null, basis: null, state: 'no_decision' });
  });

  it('held for booking shows the captured price with no basis claimed; staleness passes through', () => {
    const s = openTradeShownPrice({ pending: false, engineAvailable: true,
      view: view({ kind: 'held_for_booking', price: 47.5, basis: 'none', reason: HELD_FOR_BOOKING_REASON, observedAtMs: null }, { stale: true, staleReason: 'engine_stopped', observationAgeMs: null }) });
    expect(s).toMatchObject({ price: 47.5, basis: null, state: 'held_for_booking', stale: true, staleReason: 'engine_stopped', observationAgeMs: null });
  });
});

describe('row 3c P4/P6 — the open-trades route serves the record, not a midpoint or the entry price', () => {
  const ROUTES = readFileSync(resolve(__dirname, '../../routes.ts'), 'utf8');
  const start = ROUTES.indexOf("apiRouter.get('/active-engine/active-trades'");
  const handler = stripLineComments(ROUTES.slice(start, ROUTES.indexOf("apiRouter.get('/active-engine/pipeline-tail'", start)));

  it('the row price is the shown price, with no entry fallback left in the handler', () => {
    expect(start).toBeGreaterThan(0);
    expect(handler).toContain('const currentPrice = shown.price;');
    expect(handler).not.toMatch(/entry_fallback|FALLBACK_TO_ENTRY|let currentPrice = entryPrice/);
    expect(handler).toContain("getEngine('paper')");
    expect(handler).not.toContain('modeRegistry');
  });

  it('the dead distance and health fields, and the four unrendered portfolio fields, are gone from THIS handler', () => {
    for (const f of ['distanceToTP', 'distanceToSL', 'distanceToTPDollars', 'distanceToSLDollars', 'health', 'totalPositionValue', 'currentBalance', 'fallbackType', 'positionValue']) {
      expect(handler).not.toMatch(new RegExp(`\\b${f}\\b`));
    }
    expect(handler).toMatch(/portfolio: \{\s*startingBalance,\s*realizedBalance,\s*midpointUnrealized\s*\}/);
  });

  it('P6: exit slippage only on a labelled-mark row; the header midpoint excludes pending rows and counts the unpriced', () => {
    expect(handler).toContain("currentPrice !== null && shown.basis === 'mark' ? currentPrice * (SLIPPAGE_PCT / 100) * quantity : null");
    expect(handler).toContain('excludedNoPrice: openRows.length - midCounted.length');
    expect(handler).toMatch(/if \(!isPending && _pxCls\)/);
  });

  it('$ Value is the single entry basis; a row with no shown price is never "venue quiet" (its note would be swallowed)', () => {
    expect(handler).toContain('entryValue: entryBasisValue(entryPrice, quantity)');
    expect(handler).toContain('priceVenueQuiet: shown.price !== null && shown.observationAgeMs !== null && shown.observationAgeMs > VENUE_QUIET_MS');
  });
});
