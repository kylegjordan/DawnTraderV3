/**
 * T-W20C-SCALAR-LEG (row 107) pre-audit P3: the stand-in for `server/db.ts` under the replay's own vitest config
 * (`vitest.w20c.config.ts`). Every export the real module has is present; touching any database handle throws with the
 * caller's stack, so a replay that reaches the database fails loudly instead of reading or writing it. The replay's
 * settings come only from the extract's snapshot (P2). Nothing in production imports this file.
 */
import { AsyncLocalStorage } from 'node:async_hooks';

export const W20C_DB_TOUCHED = 'W20C: database touched';

let touchCount = 0;

/**
 * WHICH replay row caused a touch, by causal context rather than by wall-clock window. A row runs inside
 * `w20cInRow`; AsyncLocalStorage carries its id into every promise and timer callback the row creates. A timer created
 * OUTSIDE any row (a service's constructor interval started at import — e.g. the trading-state-sync reconciliation
 * guard, every 30 s of real time) carries no row id, so its touch is a BACKGROUND touch: counted and kept, never charged
 * to whichever row happened to be running. Before this, a 30 s real-time tick landing mid-row refused that row, so the
 * refused row depended on wall-clock speed (run 2b replay: row 389648899 on one run, 393287560 on the next).
 */
const rowScope = new AsyncLocalStorage<string>();
const rowTouches = new Map<string, number>();
let rowTouchTotal = 0;
let phase = 'unset';

/** One touch made with no row in context. `stack` keeps the caller frames (outside this file) so a site can be traced. */
export interface W20cBackgroundTouch { what: string; site: string; phase: string; stack: string[] }
const backgroundTouches: W20cBackgroundTouch[] = [];

/** Labels the suite's current phase (wiring tests, extract prep, extract run) on every background touch from here on. */
export function w20cSetPhase(name: string): void {
  phase = name;
}

/** Touches charged to any row, summed: with the background count it must account for every touch (the conservation check). */
export function w20cRowTouchTotal(): number {
  return rowTouchTotal;
}

/** Runs one replay row with its id attached to every async continuation it creates. */
export function w20cInRow<T>(rowId: string, fn: () => Promise<T>): Promise<T> {
  return rowScope.run(rowId, fn);
}

/** Touches charged to one row (including any it caught and swallowed). */
export function w20cRowTouchCount(rowId: string): number {
  return rowTouches.get(rowId) ?? 0;
}

/** Touches made with no row in context, each with the first caller frame outside this file. */
export function w20cBackgroundTouches(): ReadonlyArray<W20cBackgroundTouch> {
  return backgroundTouches;
}

/**
 * How many times any handle was touched. A caller may catch the throw and carry on with a default (the system-config
 * read does), so the throw alone cannot stop a replay: the run compares this count around every row and refuses if it moved.
 */
export function w20cDbTouchCount(): number {
  return touchCount;
}

function touched(what: string): never {
  touchCount++;
  const err = new Error(`${W20C_DB_TOUCHED} (${what})`);
  const row = rowScope.getStore();
  if (row !== undefined) {
    rowTouches.set(row, (rowTouches.get(row) ?? 0) + 1);
    rowTouchTotal++;
  } else {
    const stack = (err.stack ?? '').split('\n').slice(1).map((l) => l.trim()).filter((l) => !l.includes('throwing-db'));
    backgroundTouches.push({ what, site: stack[0] ?? '(no stack)', phase, stack: stack.slice(0, 12) });
  }
  throw new Error(`${err.message} at ${err.stack ?? '(no stack)'}`);
}

/** A handle whose every string-keyed property read, call or construction throws. Symbol keys (inspection) stay inert. */
function throwingHandle(name: string): any {
  const target = function () {} as any;
  return new Proxy(target, {
    get(_t, prop) {
      if (typeof prop === 'symbol') return undefined;
      return touched(`${name}.${prop}`);
    },
    apply() { return touched(`${name}()`); },
    construct() { return touched(`new ${name}()`); },
    set(_t, prop) { return touched(`${name}.${String(prop)} =`); },
  });
}

export const pool = throwingHandle('pool');
export const db = throwingHandle('db');
export const diagPool = throwingHandle('diagPool');
export const diagDb = throwingHandle('diagDb');
export const DIAG_POOL_MAX = 4;
export function getPoolIdleClientErrorCount(): number { return touched('getPoolIdleClientErrorCount()'); }
export function getPoolCheckedOutClientErrorCount(): number { return touched('getPoolCheckedOutClientErrorCount()'); }
