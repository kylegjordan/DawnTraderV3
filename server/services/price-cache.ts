/**
 * 🔒 LOCKED MODULE — HANDLE WITH CARE
 * Directive: 8.8.4-A4.R10R-4 (Core System Hardening)
 * Owner: Dawn Trader Core
 * Summary: This module is production-locked. Changes go through the eleven-step workflow, and the Step-4
 *          change list names this header (`#1076`, Langston ruling (b) 2026-09-26).
 * 
 * Previous: A4.R10R-1 — Unified, Rate-Governed Price Cache
 * 
 * This service consolidates all price retrieval logic for:
 * - Open trades (2s refresh)
 * - Ready-to-Buy signals (15s refresh)
 * - FX5 snapshots (30s refresh)
 * 
 * Responsibilities:
 *  - Manage three priority buckets with distinct refresh intervals.
 *  - Maintain Kraken API load below 10 weighted requests/second.
 *  - Provide universal subscription/unsubscription API.
 *  - Deliver cached prices to all consuming modules.
 * 
 * A4.R10R-1: Uses canonical normalizeToInternalSymbol from kraken-symbol-resolver.
 * B-PRICE-FEED-TRUTH I2 (`#1146`, `#1173`): the REST sites ask and file by the VENUE'S OWN pair list
 * (`krakenAssetPairsService`), not by the resolver — see `planRestRequest` / `fileRestResponse`.
 */

import { KrakenService } from '../exchanges/kraken/kraken.js';
import { type AssetClass } from '../../shared/asset-classes.js';
import { assetSymbolKey, parseAssetSymbolKey, AssetSymbolKeyRefusal } from '../markets/asset-symbol-key.js';
import { buildWriteKeyLedger, formatWriteKeyLedger, WriteKeyAccumulator, type RestWriteKeys, type WriteKeyLedger } from './market-data/rest-write-keys.js';
import { krakenAssetPairsService } from '../markets/kraken-asset-pairs-service.js';
import { pairwiseStatedSides } from './market-data/stated-sides.js';
import { krakenPriceSourceDiagnostics } from './market-data/kraken-price-source-diagnostics.js';
import { restRttSend, restRttOk, restRttFailed, restRttNeverSent, type RestRttTicket } from './market-data/rest-rtt-telemetry.js';

export type PriceSourceTag = 'kraken_ws' | 'kraken_rest';

/**
 * Directive 11.0E.2: Added 'vtsSimulation' bucket for cache sandboxing
 * VTS simulations use isolated cache to prevent pollution of live data
 */
export type CacheBucketType = 'openTrade' | 'readyToBuy' | 'fx5Snapshot' | 'vtsSimulation';

interface CacheBucket {
  type: CacheBucketType;
  symbols: Set<string>;
  refreshIntervalMs: number;
  lastRefresh: number;
}

export interface CachedPrice {
  symbol: string;
  price: number;
  ask: number;
  bid: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  lastSource: PriceSourceTag;
  /**
   * ⛔ WHEN THE **MARK** WAS LAST WRITTEN — NOT THE SIDES. Read `sidesCapturedAtMs` for those.
   * ⚠️ MEASURED 2026-09-05 (`B-PRICE-SIDE-BY-JOB` W-3): this stamp is refreshed on every
   * WebSocket tick by a path that does not touch `bid`/`ask`, so it dates a field we do not
   * build levels from and says nothing about the two we do. Anything anchoring on a SIDE
   * must read the side's own stamp.
   */
  lastUpdatedAt: number;
  /**
   * ⭐ WHEN `bid`/`ask` WERE OBSERVED. `null` when no writer has ever supplied them for this
   * symbol — which is honest, and is what a level constructor must refuse on rather than
   * guess. ⛔ NEVER advanced by a writer that did not actually observe a side.
   */
  sidesCapturedAtMs: number | null;
  /**
   * ⭐ THE VENUE'S OWN STAMP for the observation that produced these sides, `null` when the
   * producing path did not carry one.
   * ⛔⛔ KEPT AS A SEPARATE FIELD FROM `sidesCapturedAtMs`, NEVER AS A DIFFERENCE (Langston's
   * condition 2, 2026-09-06): *"A delta can't be re-derived when one side turns out to be the
   * wrong object."* Storing `ourClock − venueClock` would discard the only thing that lets a
   * later reader discover WHICH clock was wrong — and this batch has already had two numbers
   * turn out to be about the wrong population.
   */
  venueObservedAtMs: number | null;
  /**
   * ⭐⭐ WHEN THE VENUE LAST *PUSHED* ABOUT THIS SYMBOL — advanced ONLY by `updateFromWebSocket`.
   *
   * ⛔⛔ ADDED 2026-09-06 BECAUSE THE LIVENESS TERM I SHIPPED THIS MORNING WAS INERT AND I FOUND
   * IT BY READING THE LIVE NUMBERS, NOT THE CODE. The feed-liveness count was built on
   * `lastUpdatedAt`, which THREE REST WRITERS ALSO ADVANCE. Measured on staging minutes after
   * deploy: 161 of 170 cache entries were `kraken_rest`-sourced. ⇒ a REST poller running on its
   * own schedule would have kept the "feed is alive" count high **while the WebSocket was dead** —
   * so the term could never detect the one failure it exists to catch.
   * ★ Same shape as the defect this whole batch is about: a field that is right for one job
   * (`lastUpdatedAt` genuinely dates the last cache write) used for another it cannot serve.
   */
  lastWsMessageAtMs: number | null;
  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7k (Langston Step-4 chunk 3 (2); `PRICING_DATA_ARCHITECTURE.md` §3.2 F1): WHICH QUANTITY
   * `price` holds — `'mid'`, a midpoint of the two sides, or `'last'`, the venue's last trade. This cache has three
   * writers that do not agree (the REST poller stores `c[0]`; `updateFromRest` a REST midpoint; `updateFromWebSocket`
   * the adapter's mark), and until P-7k the row did not say which, so signal generation read a mixture in an unknown
   * ratio. Decided WHERE THE PRICE IS BUILT and passed in, never re-derived from this row (`mark-kind.ts`: a cold row's
   * `bid === ask === price` would answer `'mid'` for a last trade). `null` = the writer could not state it.
   * ⛔ RECORD-ONLY: no decision reads it. It exists so the mixture is measured while it still feeds levels (before P-8c).
   */
  markKind: CacheMarkKind | null;
  /**
   * P-7k: the venue's TRUE LAST TRADE and our receipt time for it, under P-7i's names and P-7i's carry rule. The pair
   * moves together: a write carrying no print keeps the row's pair with its original stamp. ⛔ Unbounded in age by
   * design: no writer drops a print for being old; a reader applies its own ceiling to `lastTradeReceivedAtMs` (#546).
   */
  lastTradePrice: number | null;
  lastTradeReceivedAtMs: number | null;
  /**
   * `B-REST-SIDES-TO-CACHE` (`3n.l`) OBJ-10: WHICH WRITER last set `bid`/`ask`, so the writer mix `#1056` owes can be
   * read off the cache instead of inferred by elimination (alert `5bfb2af5`). Moves ONLY with the sides it names, exactly
   * like `sidesCapturedAtMs`: a writer that did not observe a side carries the previous value forward. `null` = no writer
   * has ever stated sides for this key (the cold `bid === ask === price` row).
   * ⚠️ NO LONGER RECORD-ONLY (#1220): it reaches `selectTouchPrice` as the ticker leg's `producer`, and the ticker rung
   * REFUSES `ws_book` sides on a symbol whose book the checksum circuit breaker has refused. Those sides came from the
   * last frame that PASSED the checksum, so they are stale-good rather than bad; they are refused because the book has
   * stopped stating sides and they only grow older (Langston Step-4).
   */
  sidesWriter: SidesWriter | null;
  /**
   * ⛔⛔ KD-19 P3 (`B-PRICE-SIDE-BY-JOB`) — THE TOP-OF-BOOK SIZE, BOUND TO THE SIDES IT WAS STATED WITH. The venue sends the
   * size on the same frame or response as the sides (`b[1]` on the WS ticker, `b[2]` on the REST ticker) and every writer
   * dropped it — the sides' own defect (`4ca371a42`), one field over. It moves ONLY with a stated pair, exactly like
   * `sidesCapturedAtMs` and `sidesWriter`: a write that states sides WITHOUT a size stores `null` (an old size is never kept
   * beside new prices — the W-3 rule); a write that states no sides carries the row's sizes with its sides.
   * `null` = no size was stated with these sides. Read by the VTS exit walk (`vts-exit-booking.ts`) through the touch ladder.
   */
  sideSizes: SideSizes | null;
}

/**
 * KD-19 P3 — WHAT KIND OF SIZE a writer stated. `exact` = the venue's decimal size (the WS v2 ticker; the WS book's top
 * level). `rest_rounded_up` = the REST ticker's `lot volume`, which Kraken CEILS to a whole base unit (measured 2026-11-07:
 * XBT `1.000` against a Depth top of 0.277 at the same price) — an upper bound overstated by less than one unit, never exact.
 */
export type SizeBasis = 'exact' | 'rest_rounded_up';

/** KD-19 P3 — the top-of-book sizes stated with a pair of sides. A side's size is `null` when the writer did not state it. */
export interface SideSizes {
  bidQty: number | null;
  askQty: number | null;
  basis: SizeBasis;
}

/**
 * KD-19 P3 (Langston Step-2 BLOCKER-2) — a STATED size is finite and > 0. Anything else is "not stated" (`null`), NEVER a
 * size of zero: a 0-qty level is skipped by the walk, which then prices the whole order beyond the book at the penalty — an
 * invented dearer price on a frame that merely did not carry a size (`kraken-v2-translator.ts` defaults a missing size to 0).
 */
export function statedSize(x: unknown): number | null {
  const n = typeof x === 'number' ? x : typeof x === 'string' ? Number(x) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** KD-19 P3 — the sizes object for a writer, or `null` when it stated neither side's size. */
export function sideSizesOf(bidQty: unknown, askQty: unknown, basis: SizeBasis): SideSizes | null {
  const b = statedSize(bidQty), a = statedSize(askQty);
  return b === null && a === null ? null : { bidQty: b, askQty: a, basis };
}

/** P-7k: which quantity a cached `price` is. */
export type CacheMarkKind = 'mid' | 'last';

/**
 * `3n.l` OBJ-10: the writer that last set a row's sides. The three REST ticker sites are named apart so a phantom or a stale
 * side can be traced to its site.
 * `3n.l` increment 2, P11 (OBJ-14): the WebSocket writer is split by CHANNEL (`ws_ticker` / `ws_book`), because the book's
 * own top arriving as the "ticker" leg is a copy of the book, not a second feed (`level-basis.ts` F2; `8c` §3c ruled its
 * transport split uninterpretable while this said only `ws`). The REST adapter and the engine's REST fallback are named too.
 * ⛔ Every writer states its own tag; none is inferred in the cache.
 */
export type SidesWriter =
  | 'ws_ticker' | 'ws_book'
  | 'rest_poller' | 'rest_batch' // I2 P2c: `rest_fetch` (the deleted `getPrice` site) is gone
  | 'rest_adapter' | 'rest_engine';

/** `3n.l` increment 2, P6: sides a caller of `updateFromRest` observed, WITH the writer that observed them (Langston Step-2 C2). */
export interface StatedSides {
  bid: number;
  ask: number;
  capturedAtMs: number;
  writer: SidesWriter;
  /** KD-19 P3: the top sizes stated WITH these sides, or `null` when the writer stated none. REQUIRED — a writer must say. */
  sizes: SideSizes | null;
}

interface RestReceiptOrderingCounts {
  eligibleOverwrites: number;
  strictInversions: number;
}

type SideAssignment = 'none' | 'stated' | 'malformed';

/** The REST ticker fields the cache's own REST sites read (structural; `KrakenTicker` is not exported). */
type RestTickerFields = { a?: string[]; b?: string[]; c?: string[]; v?: string[]; h?: string[]; l?: string[] };

function restTickerSides(ticker: RestTickerFields) {
  return pairwiseStatedSides(parseFloat(ticker.b?.[0] || '0'), parseFloat(ticker.a?.[0] || '0'));
}

function skippedTickerMayStateSides(ticker: RestTickerFields | null | undefined): boolean {
  // A bad unlisted row can only affect coverage. It must never block the listed rows beside it.
  try { return ticker != null && restTickerSides(ticker) !== null; }
  catch { return true; }
}

/**
 * B-PRICE-FEED-TRUTH I2: the venue's own pair list, as the REST sites use it — its readiness, the pair to SEND for an
 * internal symbol, and the internal symbol a RESPONSE key belongs to. A field (not a direct import call) so a test can
 * stand in a fake list.
 */
type VenuePairLookup = Pick<typeof krakenAssetPairsService, 'isReady' | 'toKrakenRest' | 'resolveByKrakenKey'>;

/**
 * P-7k: P-7i's carry rule for this row, in ONE place, with one predicate deciding both halves (Langston chunk-3 C1).
 * A real print (finite, positive) is stored with this write's receipt time; anything else keeps the held pair.
 */
function carryLastTrade(
  existing: CachedPrice | undefined,
  print: number | null | undefined,
  now: number,
): Pick<CachedPrice, 'lastTradePrice' | 'lastTradeReceivedAtMs'> {
  if (print != null && Number.isFinite(print) && print > 0) {
    return { lastTradePrice: print, lastTradeReceivedAtMs: now };
  }
  const held = existing?.lastTradePrice ?? null;
  return { lastTradePrice: held, lastTradeReceivedAtMs: held !== null ? (existing?.lastTradeReceivedAtMs ?? null) : null };
}

class UnifiedPriceCache {
  /**
   * Directive 11.0E.2: Added vtsSimulation bucket (60s refresh) for cache sandboxing
   * VTS data isolation prevents simulation from affecting live trading cache
   */
  private buckets: CacheBucket[] = [
    { type: 'openTrade', symbols: new Set(), refreshIntervalMs: 2000, lastRefresh: 0 },
    { type: 'readyToBuy', symbols: new Set(), refreshIntervalMs: 15000, lastRefresh: 0 },
    { type: 'fx5Snapshot', symbols: new Set(), refreshIntervalMs: 30000, lastRefresh: 0 },
    { type: 'vtsSimulation', symbols: new Set(), refreshIntervalMs: 60000, lastRefresh: 0 }
  ];

  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7g (decision D7; #977): a bucket's members are the UNION of independent REASONS.
   * `legacyMembers` holds what the one-way `subscribe()` added (the RTB and VTS callers); `reasonOwners` holds
   * owner-managed sets (e.g. `engine:paper` → the symbols it holds). A symbol leaves a bucket only when NO reason
   * still holds it — so releasing one owner never drops a symbol another owner, or a legacy subscribe, still needs.
   */
  private legacyMembers = new Map<CacheBucketType, Set<string>>();
  private reasonOwners = new Map<CacheBucketType, Map<string, Set<string>>>();

  private cache: Map<string, CachedPrice> = new Map();
  private restReceiptOrdering = new Map<SidesWriter, RestReceiptOrderingCounts>();
  private currentWeight = 0;
  private refreshing = false;
  private krakenService: KrakenService;
  private weightResetInterval: NodeJS.Timeout | null = null;
  private refreshLoopInterval: NodeJS.Timeout | null = null;
  private healthLogInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;

  private readonly MAX_WEIGHT_PER_SECOND = 10;
  private readonly BATCH_SIZE = 100;

  /** I2: the venue's pair list (see `VenuePairLookup`). */
  private venue: VenuePairLookup = krakenAssetPairsService;
  /** I2 P5: when `initialize()` ran, whether the ready transition has been logged, and how many REST passes waited. */
  private initializedAtMs: number | null = null;
  private venueReadyLogged = false;
  private venueNotReadySkips = 0;

  constructor() {
    this.krakenService = new KrakenService();
    // B-SYMBOL-CLASS-IDENTITY P6b: the cache is keyed by (asset class, symbol). The Kraken price-source diagnostics
    // resolve a key against the venue's CRYPTO pair list, so they see the crypto rows only, under the bare symbol.
    krakenPriceSourceDiagnostics.bindCache(() => this.cryptoEntries());
    krakenAssetPairsService.bindPriceSourceMappingObserver(() => krakenPriceSourceDiagnostics.observeMappingPublication());
  }

  initialize(): void {
    if (this.isInitialized) {
      console.log('[A4.R10R-1][PriceCache] Already initialized');
      return;
    }

    this.weightResetInterval = setInterval(() => {
      this.currentWeight = 0;
    }, 1000);

    this.refreshLoopInterval = setInterval(() => {
      this.refreshBuckets().catch(err => {
        console.error('[A4.R10R-1][PriceCache] Refresh error:', err.message);
      });
    }, 1000);

    this.healthLogInterval = setInterval(() => this.logHealthLine(), 60000);

    this.initializedAtMs = Date.now();
    this.isInitialized = true;
    console.log('[A4.R10R-1][PriceCache] Initialized with 4 buckets (openTrade=2s, readyToBuy=15s, fx5Snapshot=30s, vtsSimulation=60s)');
  }

  shutdown(): void {
    if (this.weightResetInterval) {
      clearInterval(this.weightResetInterval);
      this.weightResetInterval = null;
    }
    if (this.refreshLoopInterval) {
      clearInterval(this.refreshLoopInterval);
      this.refreshLoopInterval = null;
    }
    if (this.healthLogInterval) {
      clearInterval(this.healthLogInterval);
      this.healthLogInterval = null;
    }
    this.isInitialized = false;
    console.log('[A4.R10R-1][PriceCache] Shutdown complete');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async safeFetch<T>(weight: number, fn: () => Promise<T>): Promise<T> {
    const maxRetries = 20;
    let retries = 0;

    while (this.currentWeight + weight > this.MAX_WEIGHT_PER_SECOND && retries < maxRetries) {
      await this.delay(250);
      retries++;
    }

    if (retries >= maxRetries) {
      throw new Error('[A4.R10R-1] Rate limit budget exhausted after max retries');
    }

    this.currentWeight += weight;
    return fn();
  }

  private async refreshBuckets(): Promise<void> {
    if (this.refreshing) return;
    this.refreshing = true;

    const now = Date.now();

    try {
      for (const bucket of this.buckets) {
        if (now - bucket.lastRefresh >= bucket.refreshIntervalMs && bucket.symbols.size > 0) {
          await this.refreshBucket(bucket, now);
        }
      }
    } finally {
      this.refreshing = false;
    }
  }

  private async refreshBucket(bucket: CacheBucket, now: number): Promise<void> {
    // I2 P5: nothing is sent before the venue's pair list is ready; `lastRefresh` is not advanced, so the pass retries.
    if (!this.venueReady()) return;
    // Every member is REST-eligible by construction (I2 P2/P2b): members enter only by `subscribe` (crypto callers),
    // by `getBatch`'s re-injection of an ELIGIBLE symbol, or by an owner's reason set (the engine's crypto positions).
    // ⚠️ A FENCE, not a live defect (Langston Step-4 C2b): the engine's owner set rests on `active-execution-engine.ts`'s
    // `?? 'crypto_spot'` default for a NULL `asset_class`, which disagrees with its xStock leg (that one resolves by
    // symbol), so a NULL-class xStock would enter both. Measured 2026-10-07: ZERO NULL `asset_class` in
    // `active_open_positions` and `vts_open_trades`, both classes present. The venue-list filter below is then the only guard.
    const symbols = Array.from(bucket.symbols);
    const writes: RestWriteKeys[] = []; // `3n.l` P3: every key this pass writes, for the write-key ledger
    const { sent, unlisted } = this.planRestRequest(symbols);
    const pairs = Array.from(sent.keys());
    let unresolved = 0;

    for (let i = 0; i < pairs.length; i += this.BATCH_SIZE) {
      const chunk = pairs.slice(i, i + this.BATCH_SIZE);
      // Row 65 OBJ-3 P7 (Langston C-1): the poll is counted at the SEND instant, the first line inside `fn`, and the
      // wait for a send slot is measured from here. `rtt` being set tells the catch below which of its two objects it holds:
      // `safeFetch`'s rate-budget refusal (nothing went out) or a failure after the send. Counting only; no stamp moves.
      const queuedAtMono = performance.now();
      let rtt: RestRttTicket | null = null;
      try {
        await this.safeFetch(1, async () => {
          rtt = restRttSend('rest_poller', queuedAtMono);
          const data = await this.krakenService.getTicker(chunk.join(','));
          unresolved += this.fileRestResponse(data, sent, 'rest_poller', now, writes);
          restRttOk(rtt, chunk);
          console.log(`[A4.R10R-1][PriceCache][${bucket.type}] refreshed ${chunk.length} symbols`);
        });
      } catch (err: any) {
        if (rtt) restRttFailed(rtt); else restRttNeverSent('rest_poller');
        console.warn(`[A4.R10R-1][PriceCache][${bucket.type}] Batch fetch error:`, err.message);
      }
    }

    // `3n.l` P3: requested / written / phantom / missing for this pass, and who wrote each member's sides.
    this.logWriteKeys(buildWriteKeyLedger('refreshBucket', symbols, writes, sym => this.venue.toKrakenRest(sym) ?? sym,
      { unlisted, unresolved }), `bucket=${bucket.type} sidesWriter=${this.sidesWriterCensus(symbols)}`);
    bucket.lastRefresh = now;
  }

  /**
   * I2 P5 (Langston's call, Step 2): REFUSE UNTIL READY. The cache loop starts before the venue's pair list is loaded
   * (`index.ts`), and a request built without it would fall back to the phantom path. Logs ONE line at the transition,
   * with how long the REST sites waited and how many passes they skipped. A consumer of `#933` / `B-VENUE-PAIRS-REINIT`.
   */
  private venueReady(): boolean {
    if (!this.venue.isReady()) {
      this.venueNotReadySkips++;
      return false;
    }
    if (!this.venueReadyLogged) {
      this.venueReadyLogged = true;
      const waited = this.initializedAtMs !== null ? Date.now() - this.initializedAtMs : null;
      // `skippedPasses` = refused `venueReady()` calls across BOTH REST sites (a `refreshBucket` pass and a `getBatch` call
      // each count one; Langston Step-4 R4). Logged once: a later re-init of the list (`#933`) does not re-log it.
      console.log(`[I2][PriceCache][VENUE_READY] Kraken pair list ready; REST sites open. waitedMs=${waited ?? 'n/a'} skippedPasses=${this.venueNotReadySkips}`);
    }
    return true;
  }

  /**
   * I2 P3 (`#1173`): the request for these symbols — the venue's own REST pair for each. A symbol the list does not name
   * (an xStock, a halted pair, a pair listed after boot) is NOT SENT: Kraken voids a whole `Ticker` request on one
   * unknown pair (`EQuery:Unknown asset pair`), so one such member used to cost every other member its price.
   */
  private planRestRequest(symbols: readonly string[]): { sent: Map<string, string>; unlisted: string[] } {
    const sent = new Map<string, string>(); // the venue REST pair (upper-case) → the symbol that asked for it
    const unlisted: string[] = [];
    for (const s of symbols) {
      const rest = this.venue.toKrakenRest(s);
      if (rest) sent.set(rest.toUpperCase(), s);
      else unlisted.push(s);
    }
    return { sent, unlisted };
  }

  /**
   * I2 P4 (`#1146`): file one REST `Ticker` response by the venue's own key. A key the list does not name is NOT filed and
   * is counted — never a fall-back to the resolver's quote-suffix parse, which is what minted `XXBTZ/CAD`-style phantoms.
   * The row goes under the venue's internal symbol, and also under the requesting spelling if that differs. ⚠️ That
   * difference is reachable by CASE VARIANCE ALONE (Langston Step-4 C2a): `sent` is filled only by `planRestRequest` →
   * `toKrakenRest` → an `autoMap` keyed by `internalSymbol.toUpperCase()`, so no alias spelling can reach it. Kept for
   * the case path and its own-push-time rule (`b-rest-sides-to-cache-inc2` test 10).
   * Returns the number of unresolved keys.
   */
  private fileRestResponse(
    data: Record<string, RestTickerFields>,
    sent: ReadonlyMap<string, string>,
    writer: SidesWriter,
    now: number,
    writes: RestWriteKeys[],
    onRow?: (key: string, row: CachedPrice) => void,
  ): number {
    let unresolved = 0;
    for (const [pair, ticker] of Object.entries(data)) {
      const entry = this.venue.resolveByKrakenKey(pair);
      if (!entry) {
        unresolved++;
        if (skippedTickerMayStateSides(ticker)) {
          krakenPriceSourceDiagnostics.startIfReady();
          krakenPriceSourceDiagnostics.recordDroppedAssignment(pair);
        }
        continue;
      }
      const internal = entry.internalSymbol;
      const requested = sent.get(entry.krakenRestPair.toUpperCase());
      const keys = requested && requested !== internal ? [internal, requested] : [internal];
      const sides = restTickerSides(ticker);
      if (sides) {
        krakenPriceSourceDiagnostics.startIfReady();
        krakenPriceSourceDiagnostics.checkRestResponseIdentity(pair, entry);
      }
      // B-SYMBOL-CLASS-IDENTITY P6b: a REST ticker answer is a Kraken SPOT pair, so it is filed under `crypto_spot`, and
      // the requesting spelling is written only when it names a different instrument key. A spelling that normalises to
      // the venue's own symbol (the case-variance path) is the same instrument and is written once. The write-key ledger
      // keeps the spellings, so `requested` / `written` / `missing` read exactly as before.
      //
      // B-SYMBOL-CLASS-IDENTITY G3a r2 (Langston `1577653798019534931`, corrections 1 and 2): a spelling the instrument
      // key REFUSES is that ONE spelling not filed, logged with its reason, and left out of `writtenKeys` so the ledger
      // shows it `missing`. Both callers of this method sit inside a catch (the per-chunk one and the outer one), so an
      // unguarded refusal here discarded the chunk's filing — and at the outer catch every later chunk too — and surfaced
      // only as a venue fetch failure. Any other error still throws.
      const filed = new Set<string>();
      const written: string[] = [];
      for (const spelling of keys) {
        let key: string;
        try {
          key = assetSymbolKey('crypto_spot', spelling);
        } catch (err) {
          if (!(err instanceof AssetSymbolKeyRefusal)) throw err;
          console.warn(`[PriceCache][fileRestResponse][KEY_REFUSED] writer=${writer} pair=${pair} symbol=${JSON.stringify(spelling)} — not filed: ${err.message}`);
          continue;
        }
        written.push(spelling);
        if (filed.has(key)) continue;
        filed.add(key);
        // `3n.l` increment 2 (P8, P9 ii): one row builder for the REST ticker sites, built PER KEY WRITTEN.
        const row = this.restTickerRow(key, internal, ticker, writer, now, sides);
        this.storeRow(key, row, sides ? 'stated' : 'none', internal);
        onRow?.(key, row);
      }
      writes.push({ responseKey: pair, writtenKeys: written });
    }
    return unresolved;
  }

  /**
   * `3n.l` increment 2 — THE ROW THE REST TICKER SITES WRITE (`refreshBucket`, `getBatch`; `getPrice` deleted in I2), built
   * once, and built PER KEY WRITTEN.
   * ⛔ P8 (OBJ-12): the REST sides are stated only as a pair that passes `pairwiseStatedSides`. Otherwise this write states
   *    NO sides and the key's previous sides, their stamps and their writer are carried, the rule `updateFromWebSocket`
   *    applies to a tick without sides. Before this a missing REST side was parsed as `0` and stored under a fresh stamp.
   * ⛔ P9 (ii): `lastWsMessageAtMs` and the last-trade carry come from THIS key's previous row. The dual-key write used to
   *    store ONE object under both keys, copying the normalised key's liveness onto the requested key with no push.
   * `symbol` stays the normalised key on both rows, as before.
   */
  private restTickerRow(
    key: string,
    normalizedSymbol: string,
    ticker: RestTickerFields,
    writer: SidesWriter,
    now: number,
    sides = restTickerSides(ticker),
  ): CachedPrice {
    const existing = this.cache.get(key);
    const price = parseFloat(ticker.c?.[0] || '0');
    return {
      symbol: normalizedSymbol,
      price,
      ask: sides ? sides.ask : (existing?.ask ?? price),
      bid: sides ? sides.bid : (existing?.bid ?? price),
      volume24h: parseFloat(ticker.v?.[1] || '0'),
      high24h: parseFloat(ticker.h?.[1] || '0'),
      low24h: parseFloat(ticker.l?.[1] || '0'),
      lastSource: 'kraken_rest',
      // ⭐ A REST read that genuinely observed both sides dates them now. ⛔ The REST ticker carries no venue stamp we
      // parse, so a stated side has `venueObservedAtMs: null`: absent is refusable, invented would look real.
      sidesCapturedAtMs: sides ? Date.now() : (existing?.sidesCapturedAtMs ?? null),
      venueObservedAtMs: sides ? null : (existing?.venueObservedAtMs ?? null),
      sidesWriter: sides ? writer : (existing?.sidesWriter ?? null),
      // KD-19 P3: REST `b[2]`/`a[2]` (lot volume, CEILED to a whole base unit by Kraken) — moves only with the stated pair.
      sideSizes: sides ? sideSizesOf(ticker.b?.[2], ticker.a?.[2], 'rest_rounded_up') : (existing?.sideSizes ?? null),
      // ⛔ REST path — NOT a push. Carries forward, never advances.
      lastWsMessageAtMs: existing?.lastWsMessageAtMs ?? null,
      // P-7k (F1): these sites store the raw REST `c[0]` as `price`, the venue's LAST TRADE, and the same number is this
      // write's print.
      markKind: 'last',
      ...carryLastTrade(existing, price, now),
      lastUpdatedAt: now,
    };
  }

  subscribe(symbol: string, bucketType: CacheBucketType): void {
    const bucket = this.buckets.find(b => b.type === bucketType);
    if (!bucket) {
      console.warn(`[A4.R10R-1][PriceCache] Invalid bucket type: ${bucketType}`);
      return;
    }
    this.legacyOf(bucketType).add(symbol);
    bucket.symbols.add(symbol);
    console.log(`[A4.R10R-1][PriceCache] Subscribed ${symbol} to ${bucketType} (total: ${bucket.symbols.size})`);
  }

  unsubscribe(symbol: string): void {
    // P-7g: releases the LEGACY reason in every bucket. A symbol an owner still holds stays subscribed.
    for (const bucket of this.buckets) {
      this.legacyOf(bucket.type).delete(symbol);
      this.recomputeMembers(bucket.type);
    }
  }

  unsubscribeFrom(symbol: string, bucketType: CacheBucketType): void {
    this.legacyOf(bucketType).delete(symbol);
    this.recomputeMembers(bucketType);
  }

  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7g: REPLACE one owner's reason for a bucket with exactly these symbols, then
   * recompute the bucket as the union of every reason. Called on every tick by the owner with its current
   * truth (e.g. the engine with the symbols it holds), so creates, closes by ANY path, and restarts are all
   * reconciled without a per-call-site subscribe/unsubscribe pair to forget.
   */
  setReasonMembers(bucketType: CacheBucketType, owner: string, symbols: Iterable<string>): void {
    if (!this.buckets.some(b => b.type === bucketType)) {
      console.warn(`[P-7g][PriceCache] Invalid bucket type: ${bucketType}`);
      return;
    }
    let owners = this.reasonOwners.get(bucketType);
    if (!owners) { owners = new Map(); this.reasonOwners.set(bucketType, owners); }
    owners.set(owner, new Set(symbols));
    this.recomputeMembers(bucketType);
  }

  /** The bucket's current members (a copy). */
  getBucketMembers(bucketType: CacheBucketType): string[] {
    const bucket = this.buckets.find(b => b.type === bucketType);
    return bucket ? Array.from(bucket.symbols) : [];
  }

  private legacyOf(bucketType: CacheBucketType): Set<string> {
    let s = this.legacyMembers.get(bucketType);
    if (!s) { s = new Set(); this.legacyMembers.set(bucketType, s); }
    return s;
  }

  /** Mutates the bucket's Set IN PLACE (a holder of the reference keeps seeing the live membership). */
  private recomputeMembers(bucketType: CacheBucketType): void {
    const bucket = this.buckets.find(b => b.type === bucketType);
    if (!bucket) return;
    const next = new Set<string>(this.legacyOf(bucketType));
    for (const set of this.reasonOwners.get(bucketType)?.values() ?? []) {
      for (const s of set) next.add(s);
    }
    bucket.symbols.clear();
    for (const s of next) bucket.symbols.add(s);
  }

  /**
   * B-SYMBOL-CLASS-IDENTITY P6b: a row is an INSTRUMENT's, so the caller names the class it holds (its own persisted
   * class, never one resolved from the ticker). `DASH/USD` under `crypto_spot` and under `xstock_spot` are two rows.
   */
  getCachedPrice(symbol: string, assetClass: AssetClass): CachedPrice | null {
    return this.cache.get(assetSymbolKey(assetClass, symbol)) || null;
  }

  /** P6b: the crypto rows under their bare symbol, for the Kraken price-source diagnostics (crypto pair list only). */
  private *cryptoEntries(): Iterable<readonly [string, CachedPrice]> {
    for (const [key, row] of this.cache) {
      const parsed = parseAssetSymbolKey(key);
      if (parsed.assetClass === 'crypto_spot') yield [parsed.symbol, row];
    }
  }

  /**
   * ⭐ FEED LIVENESS AS A COUNT OF DISTINCT SYMBOLS, NOT AS A RECENCY GAUGE (Langston, 2026-09-06).
   *
   * ⛔ THE FORM MATTERS AND THE OBVIOUS FORM IS WRONG. A feed-wide "last message age" stays green
   * on ONE chatty name, so it cannot see a feed that has gone silent except for a handful of
   * symbols. This batch measured exactly that failure in its own data: THREE stablecoins carried
   * the busiest decile of a 460-symbol pool. Counting DISTINCT SYMBOLS heard from is the only
   * form of the control that works.
   *
   * ⛔ Returns a RAW COUNT and never a "healthy" boolean — the caller records the number and the
   * window beside it, and the threshold is set later from the observed distribution.
   */
  countSymbolsWithMessageSince(sinceMs: number): number {
    const seen = new Set<string>();
    for (const [key, p] of this.cache) if (p.lastUpdatedAt >= sinceMs) seen.add(key);
    return seen.size;
  }

  /*
   * `3n.l` increment 2, P9 (iii): the two liveness counters count INSTRUMENTS, not spellings. B-SYMBOL-CLASS-IDENTITY P6b:
   * the cache key IS the instrument key now (class + normalised symbol, `asset-symbol-key.ts`), so two spellings of one
   * instrument share a key and the keys are counted directly. The memoised `instrumentOf` normaliser that did this per
   * key is deleted. ⚠️ Population change, declared: an xStock and a crypto pair with one ticker are TWO instruments and
   * now count twice; before they shared a key and counted once.
   */

  /**
   * ⭐⭐ THE ONE THAT CAN ACTUALLY SEE A DEAD SOCKET — counts symbols the venue PUSHED to us.
   * ⛔ Both counters are recorded, never just this one: the DIFFERENCE between them is the
   * measurement that says whether the REST poller is masking a WebSocket outage. A single
   * "is the feed healthy" number would have thrown that away.
   */
  countSymbolsWithWsMessageSince(sinceMs: number): number {
    const seen = new Set<string>();
    for (const [key, p] of this.cache) {
      if (p.lastWsMessageAtMs !== null && p.lastWsMessageAtMs >= sinceMs) seen.add(key);
    }
    return seen.size;
  }

  getAllCachedPrices(): CachedPrice[] {
    return Array.from(this.cache.values());
  }

  /**
   * A4.R10R-1: Check if a symbol exists in the cache
   */
  has(symbol: string, assetClass: AssetClass): boolean {
    return this.cache.has(assetSymbolKey(assetClass, symbol));
  }

  /**
   * A4.R10R-1: Batch retrieval for FX5 integration
   * Returns cached prices for a list of symbols, fetching missing ones if needed
   *
   * B-PRICE-FEED-TRUTH I2 P2b (`#1173`): only the caller's own persisted asset class decides what may be fetched from
   * Kraken's spot REST, never the symbol (16 USD tickers are both an xStock and a crypto pair,
   * `XSTOCK_SPOT_KRAKEN_COLLISIONS`). A stale INELIGIBLE item is neither fetched nor added to the bucket, and is counted
   * `ineligible=` on the ledger.
   * ⛔ B-SYMBOL-CLASS-IDENTITY P6b: each item now CARRIES its class, and that class is the one source of truth for both the
   * read and the eligibility: an item is REST-eligible exactly when it is `crypto_spot` (Kraken's spot REST answers spot
   * pairs only). The separate `restEligible` set is deleted, so the read key and the fetch decision cannot disagree. The
   * result is keyed by the instrument key (`assetSymbolKey`); read it back with the same function.
   */
  async getBatch(
    bucketType: CacheBucketType,
    items: ReadonlyArray<{ symbol: string; assetClass: AssetClass }>,
  ): Promise<Map<string, CachedPrice>> {
    const result = new Map<string, CachedPrice>();
    const bucket = this.buckets.find(b => b.type === bucketType);
    const refreshInterval = bucket?.refreshIntervalMs ?? 30000;
    const now = Date.now();
    const missingSymbols: string[] = [];
    let ineligible = 0;

    for (const { symbol, assetClass } of items) {
      // ⛔ G3a r1 (Langston 1577648738460110991): a refused key is one INELIGIBLE item, logged with its reason — never a throw
      // that rejects the whole batch for every other member.
      let key: string;
      try {
        key = assetSymbolKey(assetClass, symbol);
      } catch (err) {
        if (!(err instanceof AssetSymbolKeyRefusal)) throw err;
        console.warn(`[PriceCache][getBatch][KEY_REFUSED] bucket=${bucketType} symbol=${JSON.stringify(symbol)} class=${String(assetClass)} — ineligible: ${err.message}`);
        ineligible++;
        continue;
      }
      const cached = this.cache.get(key);
      const isFresh = cached && (now - cached.lastUpdatedAt) < refreshInterval;
      
      if (isFresh) {
        result.set(key, cached);
      } else if (assetClass === 'crypto_spot') {
        missingSymbols.push(symbol);
        if (bucket && !bucket.symbols.has(symbol)) {
          bucket.symbols.add(symbol);
        }
      } else {
        ineligible++;
      }
    }

    if (missingSymbols.length > 0 || ineligible > 0) {
      const writes: RestWriteKeys[] = []; // `3n.l` P3
      let unlisted: string[] = [];
      let unresolved = 0;
      let notReady = 0;
      try {
        // I2 P5: before the venue's pair list is ready nothing is sent; the eligible symbols show as missing AND as
        // `notReady` (Step-4 C1), so the wait is never read as "Kraken answered nothing".
        if (missingSymbols.length > 0 && !this.venueReady()) {
          notReady = missingSymbols.length;
        } else if (missingSymbols.length > 0) {
          const plan = this.planRestRequest(missingSymbols);
          unlisted = plan.unlisted;
          const pairs = Array.from(plan.sent.keys());
          for (let i = 0; i < pairs.length; i += this.BATCH_SIZE) {
            const chunk = pairs.slice(i, i + this.BATCH_SIZE);
            await this.safeFetch(1, async () => {
              const data = await this.krakenService.getTicker(chunk.join(','));
              unresolved += this.fileRestResponse(data, plan.sent, 'rest_batch', now, writes, (key, row) => result.set(key, row));
            });
          }
          console.log(`[A4.R10R-1][PriceCache][getBatch] Fetched ${missingSymbols.length} missing symbols for ${bucketType}`);
        }
      } catch (err: any) {
        console.warn(`[A4.R10R-1][PriceCache][getBatch] Error fetching batch:`, err.message);
      } finally {
        // `3n.l` P3, Step-4 condition C1: a throwing chunk no longer discards the call's ledger, and the symbols it did
        // not write show as MISSING, including those of the chunks after it that were never attempted.
        // I2 (Step-2 C1): `requested` is the ELIGIBLE set, so the identity stays exact; `ineligible` is counted beside it.
        this.writeKeyAcc.getBatch.add(buildWriteKeyLedger('getBatch', missingSymbols, writes, sym => this.venue.toKrakenRest(sym) ?? sym,
          { unlisted, ineligible, unresolved, notReady }));
      }
    }

    return result;
  }

  /**
   * The periodic HEALTH line (every 60 s). P-7k: extracted from the interval so its mixture fields are testable; the
   * text up to `cacheSize` is unchanged.
   * `rowKind` is a SNAPSHOT of the cache's keys by kind (alias keys included, as in `cacheSize`), across both asset
   * classes and every lane. `levelReadKind` counts, SINCE THE PREVIOUS LINE (reset here, so each line is one interval),
   * the kind of the cached price at entry to each crypto quant-lane symbol evaluation that had a usable price.
   * ⛔ r2 (Langston chunk-4 C2, C3): `levelReadKind` is an UPPER BOUND on level-setting reads, not the set of them: most
   * evaluations return before a level is built, and the survivors skew to hot WS-fed names, so the true level-setting
   * mixture is likely MORE midpoint-heavy than this count. The two fields cover different populations (all rows against
   * one lane's reads), so they are never read as numerator and denominator.
   */
  private logHealthLine(): void {
    const open = this.buckets[0].symbols.size;
    const rtb = this.buckets[1].symbols.size;
    const fx5 = this.buckets[2].symbols.size;
    const vts = this.buckets[3].symbols.size;
    const kinds = this.getMarkKindCensus();
    this.levelReadKinds = { mid: 0, last: 0, unknown: 0 };
    const r = kinds.rows;
    const l = kinds.levelReads;
    console.log(`[A4.R10R-1][PriceCache][HEALTH] open=${open} rtb=${rtb} fx5=${fx5} vts=${vts} weight=${this.currentWeight}/${this.MAX_WEIGHT_PER_SECOND} cacheSize=${this.cache.size} rowKind=mid:${r.mid},last:${r.last},unknown:${r.unknown} levelReadKind=mid:${l.mid},last:${l.last},unknown:${l.unknown}`);
    // `3n.l` P3: the on-demand site prints its own interval on its own line (Step-2 condition c).
    const line = this.writeKeyAcc.getBatch.flushLine();
    if (line) console.log(line);
  }

  /** `3n.l` P3: the on-demand REST site's ledger, summed between health lines (`getPrice` deleted in I2). */
  private writeKeyAcc = { getBatch: new WriteKeyAccumulator('getBatch') };

  private logWriteKeys(ledger: WriteKeyLedger, extra: string): void {
    console.log(formatWriteKeyLedger(ledger, extra));
  }

  /** `3n.l` OBJ-10: who last wrote the sides of each given symbol's row (`none` = no row, or a row with no stated sides). */
  private sidesWriterCensus(symbols: Iterable<string>): string {
    // ⛔ Step-2 C1 (Langston): keyed to the union so a new writer that is not listed here fails the build. As
    // `Record<string, number>` a widened union compiled and `counts[newWriter]++` printed `NaN`.
    const counts: Record<SidesWriter | 'none', number> = {
      ws_ticker: 0, ws_book: 0, rest_poller: 0, rest_batch: 0, rest_adapter: 0, rest_engine: 0, none: 0,
    };
    // P6b: bucket members are crypto by construction (see `refreshBucket`), so each is read under `crypto_spot`.
    // G3a r2 (Langston): a symbol the key refuses is counted `refused`, never thrown out of the diagnostic line. This is
    // for uniformity only — the population is subscribe-fed bucket members, which the universe load already screens.
    let refused = 0;
    for (const sym of symbols) {
      let key: string;
      try {
        key = assetSymbolKey('crypto_spot', sym);
      } catch (err) {
        if (!(err instanceof AssetSymbolKeyRefusal)) throw err;
        refused++;
        continue;
      }
      counts[this.cache.get(key)?.sidesWriter ?? 'none']++;
    }
    const line = Object.entries(counts).map(([k, v]) => `${k}:${v}`).join(',');
    return refused > 0 ? `${line},refused:${refused}` : line;
  }

  /** P-7k: kinds of the cached prices the crypto quant lane read at evaluation entry, since the last HEALTH line (an upper bound on level-setting reads). */
  private levelReadKinds = { mid: 0, last: 0, unknown: 0 };

  /**
   * P-7k (record-only): called by the crypto quant lane with the row it read at evaluation entry, after its invalid-price
   * guard (r2, Langston chunk-4 C1). A missing row is not counted either: no price was read.
   * ⚠️ WHAT IT DOES NOT COVER (r2, C3, and the chunk-4 hold): the VTS level lane reads the same rows, so its mixture shows
   * in `rowKind` only. Two further level-setting lanes appear in NEITHER field: the crypto PATTERN lane sets entry, stop
   * and target from a BAR CLOSE (`signal-orchestrator.ts:2224` into `patternToTradeSignal` at `:2286`, levels at
   * `:2293-2295`) and reads no cache row; and the xSTOCK ACTIVE lane (`asset_classes/xstock_spot/eval-cycle.ts`, levels
   * at `:722-726`, `:814-818`, `:1193-1197`) neither reads this cache nor counts. A `mid | last | unknown` count cannot
   * express `venue_close`, which `price-basis.ts` names and OBJ-8 owns.
   */
  noteLevelRead(row: CachedPrice | null | undefined): void {
    if (!row) return;
    if (row.markKind === 'mid') this.levelReadKinds.mid++;
    else if (row.markKind === 'last') this.levelReadKinds.last++;
    else this.levelReadKinds.unknown++;
  }

  /** P-7k: the mixture, as a snapshot of rows by kind and the level reads since the last HEALTH line. */
  getMarkKindCensus(): {
    rows: { mid: number; last: number; unknown: number };
    levelReads: { mid: number; last: number; unknown: number };
  } {
    const rows = { mid: 0, last: 0, unknown: 0 };
    for (const row of this.cache.values()) {
      if (row.markKind === 'mid') rows.mid++;
      else if (row.markKind === 'last') rows.last++;
      else rows.unknown++;
    }
    return { rows, levelReads: { ...this.levelReadKinds } };
  }

  getHealthMetrics(): {
    openTrade: number;
    readyToBuy: number;
    fx5Snapshot: number;
    currentWeight: number;
    maxWeight: number;
    cacheSize: number;
  } {
    return {
      openTrade: this.buckets[0].symbols.size,
      readyToBuy: this.buckets[1].symbols.size,
      fx5Snapshot: this.buckets[2].symbols.size,
      currentWeight: this.currentWeight,
      maxWeight: this.MAX_WEIGHT_PER_SECOND,
      cacheSize: this.cache.size,
    };
  }

  /**
   * ⛔⛔ B-PRICE-SIDE-BY-JOB — `bid`, `ask` AND THEIR CAPTURE INSTANT ARE NOW PARAMETERS.
   *
   * ★ THE DEFECT THIS CLOSES: this method took `(symbol, price)` only. The venue sends all three
   * on ONE frame and the adapter parses all three — but there was NO PARAMETER to carry the
   * sides, so they were dropped at the call while `lastUpdatedAt` was refreshed on every tick.
   * ⇒ the store's timestamp was TRUE of the mark and FALSE of the sides, and every level built
   * from a side inherited that.
   *
   * ⛔ A STATED `null` MEANS "this writer did not observe a side" AND IS NOT COERCED. The legacy
   * `?? price` substitution survives ONLY for the cold case where nothing has ever been stored —
   * which is where the fabricated `bid === ask === price` book came from, now confined to it.
   *
   * ⛔⛔ `3n.l` increment 2, Step-4 C1 + C2 (Langston): SIDES ARE STATED ONLY AS A PAIR, AND ONLY WITH A NAMED WRITER.
   * This writer keyed every arm on `bid !== null || ask !== null`, so `bid = 100, ask = null` stored a new bid beside the
   * carried ask under a REFRESHED stamp and writer: the defect `pairwiseStatedSides` closes at every producer, left open
   * at the door of the writer itself. And sides stated with a `null` writer were stored under `sidesWriter: null`, which
   * the census reads as "no stated sides" and the F2 split as "unknown": both false for a row that has sides.
   * ⇒ a pair that fails `pairwiseStatedSides`, or arrives with no writer, is treated as NO sides: the row keeps its sides,
   * stamps and writer. Byte-inert today (no producer sends a one-sided pair or sides without a writer; Langston checked
   * all three `emitPriceTick` sites and the engine's equities write). The same rule `updateFromRest` gets from its one
   * `StatedSides` object.
   */
  updateFromWebSocket(
    symbol: string,
    /** B-SYMBOL-CLASS-IDENTITY P6b: the class of the instrument this frame is for, from the caller. REQUIRED. */
    assetClass: AssetClass,
    price: number,
    bid: number | null = null,
    ask: number | null = null,
    sidesCapturedAtMs: number | null = null,
    venueObservedAtMs: number | null = null,
    /** P-7k: which quantity `price` is, stated by the caller that built it. REQUIRED: a new caller must say. */
    markKind: CacheMarkKind | null,
    /** P-7k: this write's last trade, or `null`; a `null` keeps the row's pair (P-7i's carry rule). */
    lastTradePrice: number | null,
    /**
     * `3n.l` increment 2, P11: WHICH CHANNEL stated these sides, from the caller (`ws_ticker` / `ws_book`), never inferred
     * here. REQUIRED. `null` only from a caller that states no sides: sides passed with a `null` (or, from a test file
     * outside tsc, omitted) writer are NOT stored (Step-4 C2).
     */
    sidesWriter: SidesWriter | null,
    /**
     * KD-19 P3: the top sizes stated WITH these sides (`null` = none stated). REQUIRED, like `sidesWriter`. Stored only with
     * a stated pair; with no stated pair the row's sizes are carried with its sides.
     */
    sideSizes: SideSizes | null,
  ): void {
    const now = Date.now();
    const key = assetSymbolKey(assetClass, symbol);
    const existing = this.cache.get(key);
    // ⭐ A STATED PAIR wins; otherwise the row keeps what was there; and ONLY when nothing exists does the legacy
    // mark-substitution apply — so the fabricated two-sided book is confined to the cold-start case it came from.
    // Step-4 C1/C2: "stated" = a pair `pairwiseStatedSides` accepts, WITH a named writer.
    const _pair = pairwiseStatedSides(bid, ask);
    const _stated = _pair !== null && sidesWriter != null ? _pair : null;
    const _bid = _stated ? _stated.bid : (existing?.bid ?? price);
    const _ask = _stated ? _stated.ask : (existing?.ask ?? price);
    this.storeRow(key, {
      symbol,
      price,
      ask: _ask,
      bid: _bid,
      volume24h: existing?.volume24h ?? 0,
      high24h: existing?.high24h ?? price,
      low24h: existing?.low24h ?? price,
      lastSource: 'kraken_ws',
      // ⛔ ADVANCED ONLY WHEN A SIDE WAS ACTUALLY SUPPLIED. Re-stamping on a tick that did not
      // refresh the sides is the W-3 defect itself; leaving it alone is what lets a reader ask
      // "how old is this side?" and get a true answer.
      sidesCapturedAtMs: _stated ? (sidesCapturedAtMs ?? Date.now()) : (existing?.sidesCapturedAtMs ?? null),
      // ⛔ MOVES ONLY WITH THE SIDES IT DATES. A venue stamp advanced on a tick that did not
      // refresh the sides would date one observation while describing another — W-3 again,
      // one field over. When no side was supplied the previous stamp is carried, untouched.
      venueObservedAtMs: _stated ? venueObservedAtMs : (existing?.venueObservedAtMs ?? null),
      // `3n.l` OBJ-10: moves with the sides it names, never on a tick that stated none. P11: the caller names the channel.
      sidesWriter: _stated ? sidesWriter : (existing?.sidesWriter ?? null),
      // KD-19 P3: moves with the sides it was stated with; `?? null` because a test file outside tsc can omit the argument.
      sideSizes: _stated ? (sideSizes ?? null) : (existing?.sideSizes ?? null),
      // ⭐ ADVANCED HERE AND NOWHERE ELSE — this is the only writer fed by a venue PUSH. Every
      // other writer carries the previous value forward untouched, which is what makes a silent
      // socket death visible instead of masked by the REST poller.
      lastWsMessageAtMs: now,
      // P-7k: `?? null` because a caller outside tsc (a test file) can omit the argument.
      markKind: markKind ?? null,
      ...carryLastTrade(existing, lastTradePrice, now),
      lastUpdatedAt: now,
    }, _stated ? 'stated' : 'none');
  }

  /**
   * `B-REST-SIDES-TO-CACHE` (`3n.l`) increment 2 — THE REST ADAPTER'S WRITER NOW TAKES THE SIDES IT READ (OBJ-1, OBJ-3).
   * Until now it took the MARK only: the adapter parsed the REST ask and bid, logged them and stored only the midpoint,
   * so a symbol served by this path kept whatever sides some other writer last left (or, cold, `bid === ask === price`).
   *
   * THE RULES ARE `updateFromWebSocket`'s: a STATED pair wins; with no sides stated the row's previous sides are kept;
   * the mark substitution applies only when neither exists. `sidesCapturedAtMs` and `sidesWriter` move ONLY with stated
   * sides. `venueObservedAtMs` is SET TO `null` when sides are stated (REST carries no venue stamp we parse; carrying the
   * old one would date an observation it no longer describes) and carried untouched when none are.
   *
   * ⛔⛔ THE PAIRWISE-OR-NOTHING CONTRACT (scope r4 condition 3): `sides` is ONE object, so this writer cannot be handed one
   * side. The producers that call it apply `pairwiseStatedSides` (`market-data/stated-sides.ts`) before they build it:
   * the adapter's REST read (`live-pricing-adapter.ts`) today, and the engine's REST fallback through `updateCache` the day
   * it states sides. A new caller must do the same; the object shape is what stops it from stating half a book.
   *
   * `lastSource: 'kraken_rest'` and `lastWsMessageAtMs` carried (a REST write is not a push), as before.
   * `sides` is REQUIRED; `?? null` because a test file outside tsc can omit it. The adapter's raw response key
   * qualifies only the diagnostic attribution of newly stated sides.
   */
  updateFromRest(
    symbol: string,
    /** B-SYMBOL-CLASS-IDENTITY P6b: the class of the instrument this read is for, from the caller. REQUIRED. */
    assetClass: AssetClass,
    price: number,
    markKind: CacheMarkKind | null,
    lastTradePrice: number | null,
    sides: StatedSides | null,
    restResponseKey?: string,
  ): void {
    const now = Date.now();
    const key = assetSymbolKey(assetClass, symbol);
    const existing = this.cache.get(key);
    const stated = sides ?? null;
    const assignment: SideAssignment = !stated ? 'none' :
      pairwiseStatedSides(stated.bid, stated.ask) ? 'stated' : 'malformed';
    this.storeRow(key, {
      symbol,
      price,
      ask: stated ? stated.ask : (existing?.ask ?? price),
      bid: stated ? stated.bid : (existing?.bid ?? price),
      volume24h: existing?.volume24h ?? 0,
      high24h: existing?.high24h ?? price,
      low24h: existing?.low24h ?? price,
      lastSource: 'kraken_rest',
      sidesCapturedAtMs: stated ? stated.capturedAtMs : (existing?.sidesCapturedAtMs ?? null),
      venueObservedAtMs: stated ? null : (existing?.venueObservedAtMs ?? null),
      sidesWriter: stated ? stated.writer : (existing?.sidesWriter ?? null),
      // KD-19 P3: moves with the stated sides (`?? null`: a test file outside tsc can omit `sizes`).
      sideSizes: stated ? (stated.sizes ?? null) : (existing?.sideSizes ?? null),
      lastWsMessageAtMs: existing?.lastWsMessageAtMs ?? null,
      // P-7k: the caller decides the kind from the REST sides it read (`markKindOf`), and passes REST `c[0]` as the print.
      markKind: markKind ?? null,
      ...carryLastTrade(existing, lastTradePrice, now),
      lastUpdatedAt: now,
    }, assignment, undefined, restResponseKey);
  }

  private storeRow(
    key: string,
    row: CachedPrice,
    assignment: SideAssignment,
    canonicalHint?: string,
    restResponseKey?: string,
  ): void {
    const incumbent = assignment === 'stated' && row.lastSource === 'kraken_rest' ? this.cache.get(key) : undefined;
    // P6b: `key` is an instrument key. The Kraken price-source diagnostics see crypto writes only, under the bare symbol;
    // an xStock write is outside their population (they resolve against the venue's crypto pair list, where a shared
    // ticker such as `DASH/USD` would be attributed to the coin). Declared population change.
    const parsed = parseAssetSymbolKey(key);
    const diagnosed = parsed.assetClass === 'crypto_spot';
    if (assignment !== 'none' && diagnosed) krakenPriceSourceDiagnostics.startIfReady();
    this.cache.set(key, row);
    if (assignment === 'none') return;
    if (diagnosed) krakenPriceSourceDiagnostics.recordAssignment(parsed.symbol, row, assignment === 'stated', canonicalHint, restResponseKey);
    if (assignment === 'malformed') return;

    // #1146 compares two local receipt stamps on the actual key. A carried pair has no new receipt.
    const previousStamp = incumbent?.sidesCapturedAtMs;
    const currentStamp = row.sidesCapturedAtMs;
    if (!row.sidesWriter?.startsWith('rest_') ||
        (incumbent?.sidesWriter !== 'ws_ticker' && incumbent?.sidesWriter !== 'ws_book') ||
        previousStamp == null || currentStamp == null ||
        !Number.isFinite(previousStamp) || !Number.isFinite(currentStamp)) return;

    let counts = this.restReceiptOrdering.get(row.sidesWriter);
    if (!counts) {
      counts = { eligibleOverwrites: 0, strictInversions: 0 };
      this.restReceiptOrdering.set(row.sidesWriter, counts);
    }
    counts.eligibleOverwrites++;
    if (currentStamp < previousStamp) counts.strictInversions++;
  }

  getRestReceiptOrdering(): Partial<Record<SidesWriter, RestReceiptOrderingCounts>> {
    return Object.fromEntries(
      Array.from(this.restReceiptOrdering, ([writer, counts]) => [writer, { ...counts }]),
    );
  }

  /** P6b: as `getCachedPrice` — the caller names the instrument's class. */
  get(symbol: string, assetClass: AssetClass): CachedPrice | null {
    return this.cache.get(assetSymbolKey(assetClass, symbol)) ?? null;
  }

  snapshot(): CachedPrice[] {
    return Array.from(this.cache.values());
  }

  clear(): void {
    this.cache.clear();
  }
}

export const priceCache = new UnifiedPriceCache();
