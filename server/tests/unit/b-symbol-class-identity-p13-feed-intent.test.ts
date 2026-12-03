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
 *
 * G5b FINDING-1 follow-on — the coverage doors (autoSubscribeMissingSymbols, ensureCoverageForOpenPositions and three
 * diagnostic routes) took bare symbols, so an xStock open position on a coin's ticker was audited 'missing' and
 * wire-subscribed as the coin (and read as healthy off the coin's feed). Each door now carries the stored class:
 *   F1 an xStock position never reaches the coverage audit or the wire, and comes back in `refused`
 *      (mutation: splitByCarriedClass puts every entry in `carried`);
 *   F2 POSITIVE CONTROL — a crypto position on the same ticker is audited and subscribed (mutation: the split refuses all);
 *   F3 a missing / unknown class is refused, never read as crypto; duplicates collapse; order kept;
 *   F4 ensureCoverageForOpenPositions passes each stored row's class through (mutation: the map drops assetClass);
 *   F5 op census — every split site named by its op (nine in routes.ts incl. the per-position linkage join, two at
 *      startup in index.ts), no bare symbol set left, and linkage joins a position only on its OWN class. The doors
 *      themselves are typed (FeedCarriedSymbol) and checked by the compiler in the feed-carried-brand test; this
 *      fence only makes a site added or renamed visible.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('../../services/context-bridge.js', () => ({ contextBridge: { broadcast: vi.fn(async () => {}) } }));
const storageRows: { paper: any[]; live: any[] } = { paper: [], live: [] };
vi.mock('../../storage.js', () => ({
  storage: { getActiveOpenPositions: vi.fn(async (mode: 'paper' | 'live') => storageRows[mode]) },
}));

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
    // RE-CUT: the serving sha has the never-filled drop and the close path; the two maker-cancel branches arrive
    // with another batch (the shared branch keeps toBe(4)).
    expect(args.length).toBe(2);
    expect(args.length).toBe(read('services/active-execution-engine.ts').split('releaseIntentReason(').length - 1);
    expect(new Set(args)).toEqual(new Set(['position.assetClass']));
  });

  it('every orphan-sweep release passes orphan.assetClass', () => {
    const args = releaseFirstArgs(read('services/active-engine-service.ts'));
    // RE-CUT: one orphan-sweep release on the serving sha; the pending-orphan arm arrives with another batch.
    expect(args.length).toBe(1);
    expect(args.length).toBe(read('services/active-engine-service.ts').split('releaseIntentReason(').length - 1);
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

describe('B-SYMBOL-CLASS-IDENTITY P13 follow-on (G5b FINDING-1) — the coverage doors are class-safe', () => {
  /** Every symbol it is handed comes back 'missing' with a pair: the case that sends a subscribe. */
  function coverageAdapter() {
    const { adapter, wire } = makeAdapter();
    const audited: string[][] = [];
    adapter.auditWebSocketCoverage = vi.fn(async (syms: string[]) => {
      audited.push([...syms]);
      return syms.map((s) => ({ symbol: s, coverage_status: 'missing', kraken_ws_pair: s }));
    });
    return { adapter, wire, audited };
  }

  it('F1. an xStock position on a coin\'s ticker is never audited, never sent to the wire, and comes back refused', async () => {
    const { adapter, wire, audited } = coverageAdapter();
    const r = await adapter.autoSubscribeMissingSymbols([{ symbol: T, assetClass: 'xstock_spot' }]);
    expect(audited).toEqual([[]]);
    expect(wire).toEqual([]);
    expect(r.refused).toEqual([T]);
    expect(r.subscribed).toEqual([]);
    expect(adapter.getIntentClassRefusalCount()).toBe(1);
    expect(refusals()).toHaveLength(1);
  });

  it('F2. POSITIVE CONTROL: a crypto position on the same ticker is audited and subscribed; mixed input keeps only crypto', async () => {
    const { adapter, wire, audited } = coverageAdapter();
    const r = await adapter.autoSubscribeMissingSymbols([
      { symbol: T, assetClass: 'xstock_spot' },
      { symbol: 'BTC/USD', assetClass: 'crypto_spot' },
      { symbol: T, assetClass: 'crypto_spot' },
    ]);
    expect(audited).toEqual([['BTC/USD', T]]);
    expect(wire).toEqual([['BTC/USD'], [T]]);
    expect(r.subscribed).toEqual(['BTC/USD', T]);
    expect(r.refused).toEqual([T]); // the xStock row on the shared ticker is reported; the coin row still subscribes
  });

  it('F3. a missing or unknown class is refused, never read as crypto; duplicates collapse; order is kept', () => {
    const { adapter } = makeAdapter();
    const out = adapter.splitByCarriedClass('coverage', [
      { symbol: 'ETH/USD', assetClass: 'crypto_spot' },
      { symbol: 'A/USD', assetClass: undefined },
      { symbol: 'B/USD', assetClass: null },
      { symbol: 'C/USD', assetClass: 'stocks' },
      { symbol: 'BTC/USD', assetClass: 'crypto_spot' },
      { symbol: 'ETH/USD', assetClass: 'crypto_spot' },
      { symbol: 'A/USD', assetClass: undefined },
    ]);
    expect(out.carried).toEqual(['ETH/USD', 'BTC/USD']);
    expect(out.refused).toEqual(['A/USD', 'B/USD', 'C/USD']);
    expect(adapter.getIntentClassRefusalCount()).toBe(4); // every refusal is counted, the repeat included
  });

  it('F4. ensureCoverageForOpenPositions passes each stored row\'s class through (paper and live)', async () => {
    const { adapter, wire } = coverageAdapter();
    storageRows.paper = [{ symbol: T, assetClass: 'xstock_spot' }, { symbol: 'SOL/USD', assetClass: 'crypto_spot' }];
    storageRows.live = [{ symbol: 'ADA/USD', assetClass: 'crypto_spot' }];
    try {
      await adapter.ensureCoverageForOpenPositions('test');
    } finally {
      storageRows.paper = [];
      storageRows.live = [];
    }
    expect(wire).toEqual([['SOL/USD'], ['ADA/USD']]);
    expect(adapter.getIntentClassRefusalCount()).toBe(1);
  });

  describe('F5. op census: every per-position list this feed audits, maps or reads is built by the class-carrying door', () => {
    // G5b (b) re-dispatch: the DOORS are now typed (FeedCarriedSymbol, checked by the compiler in
    // b-symbol-class-identity-feed-carried-brand.test.ts), so a bare ticker list no longer compiles at any of them. This
    // fence does a different job: it names every split site by its op label, so a site added, removed or renamed
    // changes this list and a reviewer sees it. It does NOT prove the doors are safe; the compiler test does.
    const routes = readFileSync(resolve(__dirname, '../../routes.ts'), 'utf8');
    const index = readFileSync(resolve(__dirname, '../../index.ts'), 'utf8');
    const callArgs = (src: string, fn: string) =>
      [...src.matchAll(new RegExp(`krakenWebSocketAdapter\\.${fn}\\(\\s*([^)]*?)\\)`, 'g'))].map((m) => m[1].trim());
    const splitOps = (src: string) =>
      [...src.matchAll(/krakenWebSocketAdapter\.splitByCarriedClass\('([a-z_]+)',/g)].map((m) => m[1]);
    const bareSet = /const (activeSymbols|allSymbols|allActiveSymbols) = \[\.\.\.new Set\(\[/;

    it('the auto-subscribe route hands over rows carrying assetClass', () => {
      expect(callArgs(routes, 'autoSubscribeMissingSymbols')).toEqual(['activePositions']);
      expect(routes).toContain('const activePositions = [...paperPositions, ...liveTrades].map(t => ({ symbol: t.symbol, assetClass: t.assetClass }));');
    });

    it('routes.ts: nine split sites, one per op, and no bare symbol set left', () => {
      expect(splitOps(routes).sort()).toEqual([
        'coverage_audit', 'coverage_map', 'force_audit', 'health_read', 'linkage',
        'mapping_status', 'pairs_audit', 'subscription_map', 'validate_map',
      ]);
      expect(callArgs(routes, 'subscribeToSymbols')).toEqual(['allSymbols']);
      expect(callArgs(routes, 'getI8CSubscriptionHealth')).toEqual(['allSymbols', 'allSymbols']);
      expect(callArgs(routes, 'getI7SubscriptionMap')).toEqual(['positionSymbols']);
      expect(callArgs(routes, 'getI7CoverageMap')).toEqual(['activeSymbols']);
      expect(callArgs(routes, 'auditWebSocketCoverage')).toEqual(['activeSymbols']);
      expect(callArgs(routes, 'validateSymbolMapIntegrity')).toEqual(['activeSymbols']);
      expect(routes).not.toContain('const positionSymbols = openPositions.map(p => p.symbol);');
      expect(routes).not.toMatch(bareSet);
    });

    it('index.ts: the two startup checks split by stored class, and the (t: any) symbol set is gone', () => {
      expect(splitOps(index).sort()).toEqual(['startup_pairs_audit', 'startup_unmappable']);
      expect(index).not.toMatch(bareSet);
      expect(index).not.toContain('...paperPositions.map((t: any) => t.symbol)');
    });

    it('linkage: a position joins the subscribed set only when its OWN class is the one this feed carries', () => {
      expect(routes).toContain('const isSubscribed = onThisFeed && wsSubscribed.includes(pos.symbol);');
      expect(routes).toContain("linkageStatus: !onThisFeed ? 'NOT_ON_THIS_FEED' : isSubscribed ? 'LINKED' : 'ORPHANED'");
      expect(routes).not.toContain('const isSubscribed = wsSubscribed.includes(pos.symbol);');
    });

    it('NEGATIVE CONTROL: the fence readers see a bare symbol list and an unlisted op (they are not vacuous)', () => {
      const planted = "const allSymbols = [...new Set([a]); krakenWebSocketAdapter.autoSubscribeMissingSymbols(activeSymbols); krakenWebSocketAdapter.splitByCarriedClass('planted_op', x)";
      expect(callArgs(planted, 'autoSubscribeMissingSymbols')).toEqual(['activeSymbols']);
      expect(planted).toMatch(bareSet);
      expect(splitOps(planted)).toEqual(['planted_op']);
    });
  });
});
