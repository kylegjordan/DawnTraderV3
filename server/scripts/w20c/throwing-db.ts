/**
 * T-W20C-SCALAR-LEG (row 107) pre-audit P3: the stand-in for `server/db.ts` under the replay's own vitest config
 * (`vitest.w20c.config.ts`). Every export the real module has is present; touching any database handle throws with the
 * caller's stack, so a replay that reaches the database fails loudly instead of reading or writing it. The replay's
 * settings come only from the extract's snapshot (P2). Nothing in production imports this file.
 */
export const W20C_DB_TOUCHED = 'W20C: database touched';

let touchCount = 0;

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
