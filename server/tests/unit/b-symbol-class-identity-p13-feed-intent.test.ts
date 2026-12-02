/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P13 — OBJ-4: the crypto price feed's subscription intent is class-safe.
 *
 * The Kraken WS adapter carries crypto only (KRAKEN_WS_FEED_CLASS), and its intent is keyed by wire symbol. A coin and an
 * xStock can share a ticker (DASH/USD: Dash vs DoorDash). Before P13 two things went wrong on that shared ticker:
 *   (1) an xStock open called i8cSubscribeNewTrade(symbol) and WIRE-SUBSCRIBED the coin's feed;
 *   (2) an xStock close / maker-cancel called releaseIntentReason(symbol,'open'), and a release with NO intent returned
 *       true — the close path reads true as "nothing wants it, unsubscribe", so it could unsubscribe a coin another
 *       reason still needed, or withdraw the coin's own 'open' reason when both sides used it.
 * Now every intent call states its class; another class is REFUSED (counted every call, warned once per op+class, never
 * thrown) and touches nothing, and a release with nothing to release returns false.
 *
 * Proves, each with the mutation that breaks it named:
 *   T1 an xStock subscribe / add / release / replace on a coin's ticker leaves the coin's reason and the wire untouched
 *      (mutation: carriesClass returns true);
 *   T2 an xStock maker-cancel release leaves the crypto reason intact, and the crypto close still releases it (control);
 *   T3 a release with no intent returns false (mutation: `if (!reasons) return true`);
 *   T4 the crypto open subscribes and records 'open'; the xStock open sends nothing (mutation: drop the refusal in
 *      i8cSubscribeNewTrade);
 *   T5 the engine's and the orphan sweep's release sites pass the position's OWN class (source fence — tsc proves arity,
 *      not WHICH class).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('../../services/context-bridge.js', () => ({ contextBridge: { broadcast: vi.fn(async () => {}) } }));

import { KrakenWebSocketAdapter, KRAKEN_WS_FEED_CLASS } from '../../exchanges/kraken/kraken-websocket-adapter.js';

const T = 'DASH/USD'; // the shared ticker: Dash (crypto_spot) vs DoorDash (xstock_spot)

function makeAdapter() {
  const adapter: any = new (KrakenWebSocketAdapter as any)();
  const wire: string[][] = [];
  adapter.subscribeToSymbols = vi.fn((syms: string[]) => { wire.push([...syms]); });
  return { adapter, wire };
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const refusals = () => warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes('[B-SYMBOL-CLASS-IDENTITY][WS-INTENT][REFUSED]'));

describe('B-SYMBOL-CLASS-IDENTITY P13 — the crypto feed intent is class-safe (OBJ-4)', () => {
  it('the feed declares the one class it carries', () => {
    expect(KRAKEN_WS_FEED_CLASS).toBe('crypto_spot');
  });

  it('T1. an xStock subscribe / add / release / replace on a coin\'s ticker touches neither the coin\'s reason nor the wire', () => {
    const { adapter, wire } = makeAdapter();
    adapter.addIntentReason('crypto_spot', T, 'open');
    expect(adapter.getIntentReasons(T)).toEqual(['open']);

    adapter.i8cSubscribeNewTrade('xstock_spot', T, 'new_trade', 'open');
    adapter.addIntentReason('xstock_spot', T, 'rtb:paper');
    expect(adapter.releaseIntentReason('xstock_spot', T, 'open')).toBe(false);
    adapter.replaceIntentReasonSet('xstock_spot', 'open', []); // would strip the coin's 'open' if it ran
    expect(adapter.releaseIntentReason('xstock_spot', T, 'open')).toBe(false); // repeated: counted, not re-warned

    expect(adapter.getIntentReasons(T)).toEqual(['open']);
    expect(wire).toEqual([]);
    expect(adapter.getIntentClassRefusalCount()).toBe(5);
    expect(refusals()).toHaveLength(4); // one per op (subscribe, add, release, replace) for this class
  });

  it('T1b. an unknown or missing class is refused the same way — never thrown, never treated as crypto', () => {
    const { adapter, wire } = makeAdapter();
    adapter.addIntentReason('crypto_spot', T, 'open');
    for (const bad of [undefined, null, '', 'stocks']) {
      expect(() => adapter.releaseIntentReason(bad, T, 'open')).not.toThrow();
      expect(() => adapter.i8cSubscribeNewTrade(bad, T)).not.toThrow();
    }
    expect(adapter.getIntentReasons(T)).toEqual(['open']);
    expect(wire).toEqual([]);
    expect(adapter.getIntentClassRefusalCount()).toBe(8);
  });

  it('T2. the xStock maker-cancel leaves the crypto reason intact; the crypto close then releases it (control)', () => {
    const { adapter } = makeAdapter();
    adapter.addIntentReason('crypto_spot', T, 'open');      // Dash position open
    // DoorDash maker order never filled → the engine releases 'open' for the xStock position
    expect(adapter.releaseIntentReason('xstock_spot', T, 'open')).toBe(false);
    expect(adapter.getIntentReasons(T)).toEqual(['open']);   // Dash still wanted
    // Dash closes → its own release removes the last reason and authorises the unsubscribe
    expect(adapter.releaseIntentReason('crypto_spot', T, 'open')).toBe(true);
    expect(adapter.getIntentReasons(T)).toEqual([]);
  });

  it('T3. a release with no intent returns false — it can never authorise an unsubscribe', () => {
    const { adapter } = makeAdapter();
    expect(adapter.getIntentReasons(T)).toEqual([]);
    expect(adapter.releaseIntentReason('crypto_spot', T, 'open')).toBe(false);
    // and a release of a reason the symbol does not hold, while another holds it, is false too
    adapter.addIntentReason('crypto_spot', T, 'rtb:paper');
    expect(adapter.releaseIntentReason('crypto_spot', T, 'open')).toBe(false);
    expect(adapter.getIntentReasons(T)).toEqual(['rtb:paper']);
  });

  it('T4. the crypto open subscribes and records \'open\'; the xStock open on the same ticker sends nothing', () => {
    const { adapter, wire } = makeAdapter();
    adapter.i8cSubscribeNewTrade('xstock_spot', T, 'new_trade', 'open');
    expect(wire).toEqual([]);
    expect(adapter.getIntentReasons(T)).toEqual([]);
    adapter.i8cSubscribeNewTrade('crypto_spot', T, 'new_trade', 'open');
    expect(wire).toEqual([[T]]);
    expect(adapter.getIntentReasons(T)).toEqual(['open']);
    expect(adapter.getIntentClassRefusalCount()).toBe(1);
  });
});

describe('B-SYMBOL-CLASS-IDENTITY P13 — T5 source fence: release sites pass the position\'s own class', () => {
  const read = (p: string) => readFileSync(resolve(__dirname, '../../', p), 'utf8');
  const releaseFirstArgs = (src: string) =>
    [...src.matchAll(/krakenWebSocketAdapter\.releaseIntentReason\(\s*([^,]+),/g)].map((m) => m[1].trim());

  it('every engine release passes position.assetClass', () => {
    const args = releaseFirstArgs(read('services/active-execution-engine.ts'));
    expect(args.length).toBe(4); // two maker-cancel branches, the never-filled drop, the close path
    expect(new Set(args)).toEqual(new Set(['position.assetClass']));
  });

  it('every orphan-sweep release passes orphan.assetClass', () => {
    const args = releaseFirstArgs(read('services/active-engine-service.ts'));
    expect(args.length).toBe(2);
    expect(new Set(args)).toEqual(new Set(['orphan.assetClass']));
  });

  it('the engine open passes the trade\'s class, not a literal', () => {
    const src = read('services/active-execution-engine.ts');
    const m = [...src.matchAll(/krakenWebSocketAdapter\.i8cSubscribeNewTrade\(\s*([^,]+),/g)].map((x) => x[1].trim());
    expect(m).toEqual(['_tradeClass']);
  });

  it('NEGATIVE CONTROL: the fence reader sees a hard-coded class (it is not vacuous)', () => {
    const planted = "krakenWebSocketAdapter.releaseIntentReason('crypto_spot', position.symbol, 'open');";
    expect(releaseFirstArgs(planted)).toEqual(["'crypto_spot'"]);
  });
});
