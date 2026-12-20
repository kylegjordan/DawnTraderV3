import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { crc32 as zlibCrc32 } from 'zlib'; // #507: zlib.crc32 -- present from Node 20.15 (staging runs 20.20.0); no new dependency
import { contextBridge } from '../../services/context-bridge.js';
import type { PriceProducer } from '../../services/live-pricing-adapter.js';
// B78.1: removed `import { livePricingAdapter } from './live-pricing-adapter.js'`.
// Cycle break: ws-adapter is now a leaf in the exchange layer. live-pricing-adapter
// subscribes to ws-adapter's 'priceTick' events at module-load instead of
// ws-adapter calling livePricingAdapter.updateCache(...). For the broadcast
// payload's `mode` field, ws-adapter exposes bindTradingModeGetter(getter); if no
// getter is bound it defaults to 'paper' and warns ONCE.
import { krakenPairMetadataService } from './kraken-pair-metadata-service.js';
import { 
  resolveByKrakenWsPair, 
  normalizeToInternalSymbol, 
  toKrakenWS, 
  mapKrakenPairToInternal, 
  isMappable,
  getSymbolMappingDetails
} from '../../markets/kraken-symbol-resolver.js';
import { priceTraceService } from '../../services/price-trace-service.js';
import { krakenAssetPairsService } from '../../markets/kraken-asset-pairs-service.js';
import { sideSizesOf, type SideSizes } from '../../services/price-cache.js';
import axios from 'axios';
import { translateV2ToV1, isValidV2TickerUpdate, KrakenV2TickerUpdate } from '../../services/market-data/kraken-v2-translator.js';
import { observeBookTickerPair, buildBookTickerAlertCopy, BOOK_TICKER_ALERT_ARMED, BOOK_TICKER_FIRE_CONSECUTIVE } from '../../services/market-data/book-ticker-disagreement.js'; // B-PRICE-SIDE-BY-JOB r5 P-7e
import { resolveVenueGrid } from '../../markets/venue-grid-resolver.js'; // P-7e: the published price tick
import { pairwiseStatedSides } from '../../services/market-data/stated-sides.js'; // `3n.l` increment 2, P8
import * as fs from 'fs';
import { randomUUID } from 'node:crypto';
import { snapshotObj5, type Obj5ReconnectRecorder, type Obj5Work } from './obj5-reconnect-recorder.js';
import { createObj5HostRecorder } from './obj5-reconnect-host.js';
import { asValidAssetClass, type AssetClass } from '../../../shared/asset-classes.js'; // B-SYMBOL-CLASS-IDENTITY P13
import { BookGapRings, type GapStats } from '../../services/execution/book-gap-ring.js'; // B-STALE-BOOK-DEPTH-REFUSAL P-4
import {
  beginBookFleetBoot, BOOK_FLEET_RESOLVER, BookFleetCustodyFault, saveBookFleetHolds, sealBookFleetShutdown,
  type BookFleetEvent, type BookFleetHold, type BookFleetRecheck,
} from '../../services/book-trust-fleet-store.js';

/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) P13 — the ONE asset class this feed carries. The adapter speaks Kraken's
 * crypto v2 ticker/book channels only; xStocks are priced by a different adapter. So the subscription intent below is
 * single-class BY CONSTRUCTION and stays keyed by wire symbol, and every intent call states the class it is acting for:
 * a call for any other class is REFUSED (counted, warned once per operation+class) and touches nothing. That is what
 * stops an xStock on a coin's ticker (DASH/USD: DoorDash vs Dash) from subscribing, or releasing, the coin's feed.
 */
export const KRAKEN_WS_FEED_CLASS: AssetClass = 'crypto_spot';

/** A symbol with the asset class stored on its row: what a coverage door needs to refuse another class's ticker. */
export interface ClassedSymbol { symbol: string; assetClass: unknown }

/**
 * B-SYMBOL-CLASS-IDENTITY G5b (b): a symbol this feed has ACCEPTED for its own class. The only producer is
 * splitByCarriedClass, which reads each entry's STORED class through carriesClass (refusals counted and warned). Every
 * door that audits, maps or reports per-symbol coverage of this feed takes these, never a bare string, so tsc finds a
 * caller that builds its list from ticker strings alone (an xStock on a coin's ticker would read as the coin). A plain
 * string[] does not assign to it; a cast does, which is why the hand-key fence lists every cast site.
 */
export type FeedCarriedSymbol = string & { readonly __carriedByKrakenWsFeed: true };

/**
 * Directive 8.9.0-B: Kraken WebSocket v2 Price Engine
 * 
 * Connects to Kraken's Spot WebSocket v2 feed for real-time ticker updates.
 * Replaces REST-based price fetching for open trade monitoring.
 * 
 * Features:
 * - Real-time ticker subscriptions via wss://ws.kraken.com/v2
 * - BBO (best-bid-offer) event trigger for continuous updates
 * - Snapshot on subscribe for immediate price data
 * - Dynamic symbol subscription management
 * - Automatic reconnection with exponential backoff
 * - Price cache integration with LivePricingAdapter
 * - WebSocket broadcasts to connected clients
 * - Diagnostic logging for price cadence verification
 * 
 * v2 Upgrade Benefits:
 * - Updates on any bid/offer change, not just trades
 * - Immediate snapshot data on subscription
 * - Better coverage for low-volume pairs
 */

interface KrakenTickerPayload {
  a: [string, number, string];  // Ask [price, wholeLotVolume, lotVolume]
  b: [string, number, string];  // Bid [price, wholeLotVolume, lotVolume]
  c: [string, string];          // Last trade closed [price, lotVolume]
  v: [string, string];          // Volume [today, 24h]
  p: [string, string];          // VWAP [today, 24h]
  t: [number, number];          // Trade count [today, 24h]
  l: [string, string];          // Low [today, 24h]
  h: [string, string];          // High [today, 24h]
  o: [string, string];          // Open [today, 24h]
}

interface PriceTickLog {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  timestamp: string;
  receivedAt: number;
  intervalMs: number;
}

interface SymbolStats {
  lastUpdate: number;
  updateCount: number;
  intervals: number[];
  firstUpdate: number; // Phase 8.8.3-I4: Track when first tick received
  warningLogged?: boolean; // 8.8.9: Track if Sentinel warning was logged (reset on each tick)
}

/**
 * Phase 8.8.3-I4: Per-symbol timing stats for diagnostics
 */
interface PerSymbolTimingStats {
  symbol: string;
  lastTickTime: string;
  lastTickAgeMs: number;
  ticksPerMinute: number;
  source: string;
  updateCount: number;
}

// B78.1: 'priceTick' event payload (matches livePricingAdapter.updateCache signature)
export interface PriceTickEvent {
  symbol: string;
  price: number;
  source: 'kraken_ws';
  /**
   * B-EXIT-PROVENANCE (#741) — REQUIRED, never optional. `source` is 'kraken_ws' for BOTH the
   * ticker print and the book midpoint, which is precisely how a ghost-contaminated mid reached the
   * exit monitor wearing a clean feed's badge. This says which HANDLER emitted it. Required + closed
   * means a fourth producer is a COMPILE ERROR rather than a silent absence (#546).
   */
  producer: PriceProducer;
  /**
   * ⛔⛔ B-PRICE-SIDE-BY-JOB (plan row 3n) — THE TWO TRANSACTABLE SIDES, REQUIRED, NEVER OPTIONAL.
   *
   * ★ THE DEFECT THIS CLOSES, measured 2026-09-05: the venue sends `bid`, `ask` and the mark on
   * ONE frame; `handleV2TickerUpdate` PARSES all three (`:684-685`); and this event carried only
   * the mark. So the two prices we can actually transact at were read and discarded at the event
   * boundary, and every consumer downstream — the price cache, the exit monitor, the level
   * constructors — was left with a MIDPOINT and no way back to the sides it was built from.
   *
   * ⚠️ AND THE MIDPOINT IS BUILT *FROM* THESE. `kraken-v2-translator.ts:73` computes
   * `(bid + ask) / 2` and writes it into the `c` field. ⇒ **we had both sides in hand at the
   * moment we averaged them, and then kept only the average.**
   *
   * ★ REQUIRED RATHER THAN OPTIONAL, for the reason this interface already gives for `producer`:
   * *"Required + closed means a fourth producer is a COMPILE ERROR rather than a silent absence
   * (#546)."* The same argument applies exactly — an optional side is a side that goes missing
   * quietly on the one producer nobody re-checked.
   *
   * ⛔ `null` IS PERMITTED AND IS NOT THE SAME AS ABSENT: a genuinely one-sided or empty book has
   * no bid, and saying so is honest. What is forbidden is a producer that never states it.
   */
  bid: number | null;
  ask: number | null;
  /**
   * When the SIDES were observed — NOT when the mark was.
   *
   * ⛔ THEY ARE DIFFERENT INSTANTS AND CONFLATING THEM IS THE `W-3` DEFECT: `price-cache.ts`
   * refreshes `lastUpdatedAt` on a path that does not refresh `bid`/`ask`, so that stamp dates the
   * MARK and says nothing about the sides. A level anchored on a side must be able to ask how old
   * THAT side is, not how old some other field on the same row is.
   */
  sidesCapturedAtMs: number | null;
  /**
   * ⭐⭐ THE VENUE'S OWN TIMESTAMP — B-PRICE-SIDE-BY-JOB §14, 2026-09-05. REQUIRED.
   *
   * ⛔ KYLE'S CATCH, and it is the sharpest question asked of this batch: *"a best price on the
   * ticker could have been recorded fifteen minutes ago, but we put a time stamp on it as having
   * happened just now because that's when we received it."* **He is right. Every stamp this system
   * held was our RECEIVE-or-WRITE instant.**
   *
   * ✅ AND KRAKEN SENDS ITS OWN ON BOTH CHANNELS — we simply never read it: `ticker` carries
   * `timestamp` (RFC3339, *"The ticker data timestamp"*) and `book` carries `timestamp` (*"The book
   * order update timestamp"*, per MESSAGE — individual price levels have none, which is a venue
   * fact, not a gap in our parsing).
   *
   * ★ THIS IS A KNOWN, NAMED TRAP OUTSIDE OUR CODE: `nautechsystems/nautilus_trader` issue #3926,
   * *"Kraken spot WebSocket quote ticks do not use the ticker timestamp"* — a professional
   * framework carried the identical defect. Kraken ADDED these fields and implementations kept
   * using local reception time; the stated consequence is inaccurate latency measurement and
   * event-time ORDERING.
   *
   * ⛔⛔ DELIBERATELY A SEPARATE FIELD FROM `sidesCapturedAtMs` RATHER THAN A REPLACEMENT, AND THE
   * REASON IS THAT THE GAP IS THE MEASUREMENT WE ACTUALLY WANT. Keeping both lets us compute
   * `ourClock − venueClock` for the first time — which is the only honest answer to *"how fresh is
   * our pricing really"*. Overwriting one with the other would destroy the very quantity Kyle is
   * asking about.
   * ⚠️ AND THE LIMIT, STATED: Kraken documents what each timestamp is CALLED and NOT which moment
   * it refers to — quote formation, or message emission. ⇒ this is the VENUE'S clock instead of
   * ours, which is strictly better and is still not proof of when the price came into existence.
   */
  venueObservedAtMs: number | null;
  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7i (D7; #952): the venue's TRUE LAST TRADE on this frame, kept apart from `price`, which is
   * a midpoint on a two-sided ticker and on every book update. REQUIRED, like the sides; `null` when the emitting
   * handler saw no trade print (a book update carries none).
   */
  lastTradePrice: number | null;
  /**
   * KD-19 P3 — the top-of-book sizes stated WITH `bid`/`ask` on this frame, or `null` when none was stated. REQUIRED, like
   * the sides: a producer that does not say cannot compile. Read from the venue's RAW frame, never from a translated
   * default (`kraken-v2-translator.ts` writes a missing size as `0`; Langston Step-2 BLOCKER-2).
   */
  sideSizes: SideSizes | null;
  traceId?: string;
}

/**
 * Parse a venue RFC3339 timestamp to epoch ms, or `null`.
 *
 * ⛔ RETURNS `null` ON ANYTHING UNPARSEABLE RATHER THAN FALLING BACK TO `Date.now()`. A fabricated
 * venue time is worse than an absent one: absent is refusable, fabricated is indistinguishable
 * from real and would re-create the exact defect this field exists to end.
 */
export function parseVenueTimestampMs(raw: unknown): number | null {
  if (typeof raw !== 'string' || raw.length === 0) return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * ⭐ PRESENCE COUNTER — because a field we have never seen arrive is a field we must not depend on.
 * Shadow-first, exactly as the level-basis funnel: MEASURE that the venue actually sends it before
 * any gate reads it. A zero here would mean the parse is wrong, not that the venue is silent — and
 * those are indistinguishable without the denominator.
 *
 * ⛔⛔ F5 (`8c` instrument defect, fixed 2026-09-13) — THE TWO CELLS DO NOT SHARE A POPULATION, AND
 * UNTIL NOW THE PAYLOAD DID NOT SAY SO. `ticker` is recorded on every v2 ticker frame, i.e. across
 * the WHOLE subscribed set (hundreds of symbols). `book` is recorded on every book frame, i.e.
 * across ONLY the symbols that have a book subscribed — measured 2026-09-13 as THREE distinct
 * symbols in a whole day (`#1060`). Two counters printed side by side under one key invite exactly
 * the comparison that cannot be made: a rate over hundreds of symbols against a rate over three.
 * ⇒ EACH CELL NOW CARRIES ITS OWN POPULATION — the distinct symbols behind it — so the denominator
 * travels WITH the number instead of having to be remembered by the reader.
 *
 * ★ AND IT PAYS FOR ITSELF TWICE: `book.distinctSymbols` is the first LIVE reading of how many
 * symbols actually carry an order book. That figure previously required a whole-day log grep, which
 * is why the 0.15% book-basis rate read as a property of the book rather than of our subscription
 * set. An instrument nobody can read is the defect this batch keeps finding.
 *
 * ⚠️ `framesWithNoSymbol` is counted rather than dropped: a frame whose symbol we could not read
 * must not silently shrink the denominator. An unstated omission and an absent one are different
 * things, and only one of them is safe to divide by.
 *
 * ⛔⛔ AND THE POPULATION LIMIT THAT NO PER-CELL FIGURE CAN FIX, STATED HERE SO IT TRAVELS WITH THE
 * CODE RATHER THAN LIVING IN THE CHANGE LIST: THIS COUNTER IS DEFINED IN THE WEBSOCKET ADAPTER AND
 * THEREFORE COUNTS WEBSOCKET FRAMES ONLY. A level built from a REST-sourced cache entry never
 * reaches it at all. ⇒ `ticker present 36,472 / absent 0` (measured 2026-09-13) says the venue
 * stamps every frame IT SENDS US ON THE SOCKET; it says NOTHING about the REST-priced majority.
 * ⚠️ Reading it as "we almost always have a venue stamp" is the error it is easiest to make here,
 * and it is contradicted three fields away by `sideAgeAtLevelBuild.venueStampAbsent` at
 * 12,792 of 12,810 (99.86%) on the active lane. **Both numbers are correct; they are about
 * different populations, and only one of them is about level builds.**
 */
interface VenueTsCell { present: number; absent: number; symbols: Set<string>; framesWithNoSymbol: number }
export interface VenueTsPresenceRow {
  present: number;
  absent: number;
  /** ⛔ THE POPULATION THIS CELL'S COUNTS ARE OVER. Never compare two cells without reading it. */
  distinctSymbols: number;
  framesWithNoSymbol: number;
}
const _venueTsSeen: Record<string, VenueTsCell> = {};
export function recordVenueTimestampPresence(channel: string, present: boolean, symbol?: unknown): void {
  const c = _venueTsSeen[channel] ?? (_venueTsSeen[channel] = { present: 0, absent: 0, symbols: new Set(), framesWithNoSymbol: 0 });
  if (present) c.present++; else c.absent++;
  if (typeof symbol === 'string' && symbol.length > 0) c.symbols.add(symbol); else c.framesWithNoSymbol++;
}
export function getVenueTimestampPresence(): Record<string, VenueTsPresenceRow> {
  const out: Record<string, VenueTsPresenceRow> = {};
  for (const [channel, c] of Object.entries(_venueTsSeen)) {
    out[channel] = { present: c.present, absent: c.absent, distinctSymbols: c.symbols.size, framesWithNoSymbol: c.framesWithNoSymbol };
  }
  return out;
}

/** Test-only reset. Never called from the running system. */
export function __resetVenueTimestampPresenceForTest(): void {
  for (const k of Object.keys(_venueTsSeen)) delete _venueTsSeen[k];
}

/**
 * B-BOOK-CHECKSUM-CIRCUIT-BREAKER (#1220) - per-symbol trust in the WS order book.
 * `trusted`: no checksum has disagreed, or the last disagreement was cleared by a matching snapshot.
 * `suspect`: a checksum disagreed; the book is HELD (never wiped) and refused by every reader until a snapshot is verified.
 * `untrusted`: confirmed bad; the book channel is cancelled and no further book request is sent until an operator re-check.
 */
export type BookTrustState = 'trusted' | 'suspect' | 'untrusted';

interface BookTrustRecord {
  state: BookTrustState;
  /** First mismatch of the episode; the alert key's episode stamp. Kept across a restore so a re-desync inside the window confirms the SAME episode. */
  episodeStartIso: string | null;
  lastRestoreMs: number | null;
  /** One automatic REST `AssetPairs` precision re-read per episode (pre-audit r3 BLOCKER-3). */
  precisionRereadDone: boolean;
  lastOurs: number | null;
  lastTheirs: number | null;
  reason: string | null;
  /** Set only by the operator re-check route, carrying the canonical actor that resolves the alert on a restore. */
  recheck: { by: string; requestId: string } | null;
  startupVerification?: boolean;
  startupVerificationFailures?: number;
  startupRetryAtMs?: number;
  startupSocket?: WebSocket | null;
  legacyKeys?: string[];
  fleetMemberId?: string;
}

interface BookRecoveryAttempt {
  symbol: string;
  record: BookTrustRecord;
  episode: string | null;
  socket: WebSocket;
  order: number;
  mode: 'unsub_then_sub' | 'sub_only';
  phase: 'queued' | 'frames' | 'snapshot' | 'precision' | 'cleanup';
  timer: NodeJS.Timeout | null;
  requestId: number | null;
  retiredSnapshot: { venueTimeMs: number | null } | null;
  sawUnverifiableSnapshot: boolean;
  operator: BookOperatorRequest | null;
}

interface BookRecheckResult {
  accepted: boolean;
  reason: string;
  state: BookTrustState;
  precision: { price: number; qty: number } | null;
  precisionSource: 'asset_pairs' | 'held_unchanged' | 'none';
  precisionReadError: string | null;
}

type BookRecheckAdmission = BookRecheckResult & { requestId?: string };

interface BookPairIdentity {
  key: string;
  wsName: string;
}

interface BookRecheckTarget {
  symbol: string;
  record: BookTrustRecord;
  episode: string;
  memberId: string | undefined;
  pair: BookPairIdentity;
}

interface BookOperatorRequest {
  receipt: Omit<BookFleetRecheck, 'finishedAt' | 'outcome'>;
  pair: BookPairIdentity;
  wireSymbol: string;
  memberId: string | undefined;
  finished: boolean;
  precisionSource: BookRecheckResult['precisionSource'];
  precisionReadError: string | null;
  resolve: ((result: BookRecheckAdmission) => void) | null;
}

interface BookRecoveryFrame {
  order: number;
  isCurrent: () => boolean;
  send: (reserveFrame: () => void) => void;
}

/**
 * #1220 BLOCKER-3: every pair's price/qty precision from Kraken REST `AssetPairs` (`pair_decimals` / `lot_decimals`), which
 * the v2 `instrument` channel states as `price_precision` / `qty_precision`.
 * ⛔ ONE REQUEST FOR ALL PAIRS, SHARED BY EVERY CALLER (Langston Step-4 BLOCKER-1): a correlated desync — the venue-side
 * format change this breaker exists to catch — would otherwise put one call per symbol on the wire at once (68 book-subscribed
 * symbols at Langston's first Step-4 read on staging, 71 at his second, 2026-10-20), Kraken would throttle, and a throttled read must never become a confirmed-bad book. Concurrent
 * callers join the one in-flight promise; an answer is reused for 30 s; a failure clears the in-flight slot so a retry
 * fetches again. A Kraken `error` array (e.g. a rate limit) THROWS — it is a transport failure, not an answer.
 */
const ASSET_PAIRS_SNAPSHOT_TTL_MS = 30_000;
type AssetPairPrecisionRows = Record<string, { pair_decimals?: number; lot_decimals?: number }>;
interface AssetPairPrecisionSnapshot {
  atMs: number;
  rows: AssetPairPrecisionRows;
  requestedPairs: Map<string, BookPairIdentity>;
}
let assetPairsInFlight: Promise<AssetPairPrecisionSnapshot> | null = null;
let assetPairsSnapshot: AssetPairPrecisionSnapshot | null = null;

class BookPrecisionMappingFault extends Error {}

function resolveBookPair(symbol: string): BookPairIdentity | null {
  const mapping = krakenAssetPairsService.resolveAny(symbol);
  return mapping?.isSpot && !mapping.isHalted && mapping.internalSymbol === symbol
    ? { key: mapping.krakenPairKey, wsName: mapping.krakenWsPair } : null;
}

function sameBookPair(a: BookPairIdentity, b: BookPairIdentity | null | undefined): boolean {
  return a.key === b?.key && a.wsName === b.wsName;
}

async function fetchAssetPairsPrecisionSnapshot(): Promise<AssetPairPrecisionSnapshot> {
  if (assetPairsSnapshot && Date.now() - assetPairsSnapshot.atMs < ASSET_PAIRS_SNAPSHOT_TTL_MS) return assetPairsSnapshot;
  if (!assetPairsInFlight) {
    assetPairsInFlight = (async () => {
      const requestedPairs = new Map(krakenAssetPairsService.getAllMappings()
        .filter((entry) => entry.isSpot && !entry.isHalted)
        .map((entry) => [entry.internalSymbol, { key: entry.krakenPairKey, wsName: entry.krakenWsPair }]));
      const r = await axios.get<{ error: string[]; result: AssetPairPrecisionRows }>(
        'https://api.kraken.com/0/public/AssetPairs', { timeout: 10_000 },
      );
      if (r.data.error && r.data.error.length > 0) throw new Error(`AssetPairs error: ${r.data.error.join(', ')}`);
      assetPairsSnapshot = { atMs: Date.now(), rows: r.data.result ?? {}, requestedPairs };
      return assetPairsSnapshot;
    })().finally(() => { assetPairsInFlight = null; });
  }
  return assetPairsInFlight;
}

/**
 * The breaker's precision read. Resolves `{price, qty}`, or `null` ONLY when the venue ANSWERED for this pair without a
 * usable precision. An absent row can answer only for a pair already mapped
 * when we asked. A new key may use an actual row in that same answer. A local
 * mapping refusal and a transport failure have separate dispositions.
 */
async function readAssetPairsPrecision(internalSymbol: string): Promise<{ price: number; qty: number } | null> {
  const pair = resolveBookPair(internalSymbol);
  if (!pair) throw new BookPrecisionMappingFault(`${internalSymbol} is not in our current crypto pair map`);
  let answer: AssetPairPrecisionSnapshot;
  try {
    answer = await fetchAssetPairsPrecisionSnapshot();
  } finally {
    // A replacement pair must not inherit the original attempt's transport retry.
    if (!sameBookPair(pair, resolveBookPair(internalSymbol))) {
      throw new BookPrecisionMappingFault(`${internalSymbol} mapping changed while reading AssetPairs`);
    }
  }
  if (!Object.hasOwn(answer.rows, pair.key)) {
    if (!sameBookPair(pair, answer.requestedPairs.get(internalSymbol))) {
      throw new BookPrecisionMappingFault(`${internalSymbol} current mapping has no row in the earlier AssetPairs answer`);
    }
    return null;
  }
  const row = answer.rows[pair.key];
  const price = Number(row?.pair_decimals), qty = Number(row?.lot_decimals);
  return isBoundedPrecision(price) && isBoundedPrecision(qty) ? { price, qty } : null;
}

/** Test-only: forget the shared AssetPairs answer. Never called from the running system. */
export function __resetAssetPairsPrecisionCacheForTest(): void {
  assetPairsInFlight = null;
  assetPairsSnapshot = null;
}

/** #1220 plan 6: a precision outside 0-18 cannot format a checksum input, so it is refused rather than used. */
function isBoundedPrecision(n: number): boolean {
  return Number.isInteger(n) && n >= 0 && n <= 18;
}

export class KrakenWebSocketAdapter extends EventEmitter {
  /**
   * ⛔⛔ THE TYPED EMIT — B-PRICE-SIDE-BY-JOB, 2026-09-05. **ADDED BECAUSE THE GUARANTEE
   * `PriceTickEvent` CLAIMS FOR ITSELF WAS NOT TRUE.**
   *
   * That interface says, of `producer`: *"Required + closed means a fourth producer is a COMPILE
   * ERROR rather than a silent absence (#546)."* ⛔ **IT WAS NOT.** `EventEmitter.emit` is typed
   * `emit(event: string, ...args: any[])` — **every argument is `any`, so NOTHING on a `priceTick`
   * payload was ever type-checked.** Two of the three emitters additionally wrote
   * `as PriceTickEvent`, which made the call *look* checked while suppressing even the weak
   * excess-property check an untyped literal would have received.
   *
   * ★ MEASURED THE HARD WAY: adding two REQUIRED fields to `PriceTickEvent` produced **ZERO**
   * compile errors across all three emitters. A required field that nothing requires.
   *
   * ⇒ **Routing every emit through a normal function parameter is what makes the interface's own
   * sentence true.** A missing or misspelled field is now a compile error at the emitter, which is
   * the property the comment has been asserting all along. ⛔ **NEVER call `this.emit('priceTick', …)`
   * directly again — the cast-shaped hole is exactly what this closes.**
   */
  private emitPriceTick(evt: PriceTickEvent): void {
    this.emit('priceTick', evt);
  }

  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private isConnecting: boolean = false;
  private subscribedSymbols: Set<string> = new Set();
  private pendingSubscriptions: Set<string> = new Set();
  private unrecognizedSymbols: Set<string> = new Set(); // Phase 8.8.3: Track symbols that fail normalization
  private reconnectAttempts: number = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private lastPongTime: number = Date.now();

  // B78.1: cycle-break inversion state
  private tradingModeGetter: (() => 'paper' | 'live') | null = null;
  private tradingModeWarnedOnce: boolean = false;
  private priceTickCount: number = 0;
  private priceTickWindowStart: number = Date.now();
  private priceTickRateInterval: NodeJS.Timeout | null = null;
  
  // Phase 8.8.3-I7-WS-A: Diagnostic tracking for subscription and tick flow audit
  private firstTickReceived: Set<string> = new Set(); // Track which symbols have received first tick
  private subscriptionAcks: Map<string, { acked: boolean; timestamp: number }> = new Map();
  private subscriptionRequests: Map<string, { krakenWsPair: string; internalSymbol: string; timestamp: number }> = new Map();
  private unmappedTicks: Map<string, { count: number; lastSeen: number }> = new Map(); // Track unmapped tick events for gap reporting
  
  // Phase 8.8.3-I7-WS-F: Subscription health monitoring
  private subscriptionHealthInterval: NodeJS.Timeout | null = null;
  private readonly ACK_TIMEOUT_MS = 5000; // 5 seconds without ACK
  private readonly NO_TICK_TIMEOUT_MS = 10000; // 10 seconds without tick after ACK
  
  // 8.9.4-Patch: Stateful mini-book tracking for stable mid-price computation
  private orderBooks = new Map<string, { bids: Map<number, number>; asks: Map<number, number> }>();
  // B-BOOK-TRUNCATE-HOTFIX (#507): the RAW price/qty strings per level, kept beside the numeric
  // book because Kraken computes its checksum over the STRING representations (decimal point
  // removed, leading zeros stripped) -- a float round-trip would silently change the input.
  private bookRaw = new Map<string, { bids: Map<number, [string, string]>; asks: Map<number, [string, string]> }>();
  // Subscribed depth PER SYMBOL, recorded from the subscribe ACK -- the depth Kraken GRANTED,
  // never the depth requested. The main subscribe asks 10 and is granted it. The B78.2
  // channel-switch path asks depth 1 and Kraken REJECTS it ('Subscription depth not supported'),
  // so no ack arrives and the previous granted depth stands. ⚠️ WATCH ITEM (Langston, #737): if
  // that request ever DID ack, truncating to a single level would starve the depth gate and
  // silently suppress opens for that symbol -- it fails CLOSED, so no bad fills, but it is the
  // kind of quiet suppression noticed weeks later.
  private bookDepth = new Map<string, number>();
  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7b (Langston Step-4 BLOCKER-1): what each unsubscribe ASKED FOR, keyed by the `req_id`
   * sent with it, so a rejection can be logged with the channel, symbols and depth WE named — whether or not Kraken's
   * error reply echoes them. An entry leaves on its reply; entries older than 60 s are swept when a new one is added.
   */
  private pendingUnsubscribes = new Map<number, { channel: 'ticker' | 'book'; symbols: string[]; depth: number | null; sentAtMs: number }>();
  private nextUnsubscribeReqId = 1;
  private bookChecksumMismatches = new Map<string, number>();
  private bookChecksumMatches = new Map<string, number>();
  // #507 remainder: per-symbol price/qty precision from the v2 `instrument` channel. Kraken's
  // checksum is computed over the STRING form at the instrument's own precision -- it sends
  // price/qty as JSON NUMBERS, so `String(2993)` gives '2993' where the CRC input is '299300000'.
  // Measured on the live venue before building this: 0/40 messages matched without it, 40/40 with.
  private symbolPrecision = new Map<string, { price: number; qty: number }>();
  private instrumentSnapshotAt: number | null = null;
  private bookChecksumAttempts = new Map<string, number>();
  // #546 / Langston: a counter DECLARED but never WRITTEN publishes a confident wrong answer --
  // a Step-8 reader sees 'nothing skipped for precision' for a bucket that is not implemented.
  // Kept as state for when the precision feed arms it, but NOT published until then.
  private bookChecksumSkippedNoPrecision = new Map<string, number>();
  private bookCrossedDetections = new Map<string, number>();          // bestBid >= bestAsk AFTER truncation
  private bookUpdatesApplied = new Map<string, number>();             // the DENOMINATOR every rate above needs
  private readonly bookCountersSince = Date.now();                    // so the denominator travels with the number
  // P19-B4b.1: per-symbol last book-update wall-clock (ms) — book-specific freshness
  // for the depth-walked fill warmth gate (distinct from symbolStats.lastUpdate which
  // can conflate ticker + book channels).
  private bookUpdatedAt = new Map<string, number>();
  // ⛔ B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) P-4 — RECORD-ONLY, never a gate input (pre-audit §6.2). The per-symbol ring of
  // book inter-arrival gaps, written beside the ONE `bookUpdatedAt` stamp. A gap enters it only when BOTH stamps fall in the same
  // connection epoch AND the same per-symbol book epoch; a gap straddling either is dropped and counted (`excluded`).
  //   - connection epoch: bumped in `start`, `handleOpen` (every reconnect path reaches it) and `softResubscribeAll`.
  //   - per-symbol book epoch: bumped at every boundary of one symbol's book episode — snapshot install (every new book starts
  //     there), the book subscribe, `unsubscribeFromSymbols` (Langston Step-2 r2 condition 3: a position close cancels the book
  //     mid-connection and the stamp survives it), and both trust transitions. Without it the whole unsubscribed stretch would
  //     enter the ring as one gap and inflate the expected gap — the direction that passes a dead book.
  private readonly bookGapRings = new BookGapRings('kraken-book');
  private bookConnEpoch = 0;
  private readonly bookEpoch = new Map<string, number>();
  private bumpBookEpoch(symbol: string): void {
    this.bookEpoch.set(symbol, (this.bookEpoch.get(symbol) ?? 0) + 1);
  }
  // ⛔⛔ B-BOOK-CHECKSUM-CIRCUIT-BREAKER (#1220; Kyle 2026-10-20: "when we can properly and reliably check and confirm that,
  // then we can stop the requests for that symbol straight away"). Per-symbol book TRUST, in its OWN map that NO reset path
  // clears (`stop`, `softResubscribeAll`, a reconnect): a reset that forgot a confirmed-bad book would re-subscribe it and
  // rebuild the 2026-10-13 loop. The boot gate determines trust for absent records. Read through `isBookTrusted`.
  private bookTrust = new Map<string, BookTrustRecord>();
  private bookFleetMode: 'closed' | 'verify' | 'trusted' = 'closed';
  private bookFleetBoot: Promise<void> | null = null;
  private bookFleetClosing = false;
  private bookFleetShutdownUnknown = 0;
  private bookFleetShutdownSettled = false;
  private bookFleetStartFence = 0;
  private bookFleetOwner: { ledger: string; bootId: string } | null = null;
  private bookFleetHoldVersion = 0;
  private readonly pendingBookFleetEvents: BookFleetEvent[] = [];
  private bookFleetSavedVersion = 0;
  private bookFleetHoldWriter: Promise<void> | null = null;
  private bookFleetWriteFailures = 0;
  private bookFleetWriteRetry: NodeJS.Timeout | null = null;
  private readonly bookResyncInFlight = new Map<string, BookRecoveryAttempt>();
  // Withdrawal can precede both the first mismatch and the first subscription ACK.
  private readonly withdrawnBookDemand = new Set<string>();
  private subscriptionResetGeneration = 0;
  private readonly bookSnapshotBoundaryLost = new Set<string>();
  private readonly bookRecoveryOutcomes = new Map<string, number>();
  private readonly lastBookRecheck = new Map<string, BookFleetRecheck & { episode: string | null; memberId: string | null }>();
  private bookRecoveryAdmissions = 0;
  private bookRecoveryFrameAttempts = 0;
  private bookRecoveryPeakActive = 0;
  private bookRecoveryFrames: BookRecoveryFrame[] = [];
  private bookRecoveryFrameTimer: NodeJS.Timeout | null = null;
  private drainingBookRecoveryFrames = false;
  private nextBookRecoveryFrameAt = 0;
  private nextBookRecoveryOrder = 0;
  private bookResyncsSent = new Map<string, number>();
  private bookTrustConfirmed = new Map<string, number>();
  private bookFramesIgnoredUntrusted = new Map<string, number>();
  private bookSubscribeRejected = new Map<string, number>();
  private bookUnsubRejected = new Map<string, number>();
  private bookPrecisionRefused = new Map<string, number>();
  /** Failed attempts to ASK Kraken for a pair's precision (transport, not an answer) — Langston Step-4 BLOCKER-1's instrument. */
  private bookPrecisionTransportFailures = new Map<string, number>();
  /** The judgement-6 check: pairs whose two internal-symbol spellings disagree. `null` until it has run. */
  private symbolKeyDisagreements: { checkedAtIso: string; pairs: number; disagree: number; examples: string[] } | null = null;
  /** Book subscribes in flight by `req_id`, so a rejection is attributed to the symbols WE named (plan 7). */
  private pendingBookSubscribes = new Map<number, { symbols: string[]; sentAtMs: number }>();
  /** The one REST read the breaker makes. A field so a test can drive it; production never reassigns it. */
  private precisionReader: (internalSymbol: string) => Promise<{ price: number; qty: number } | null> = readAssetPairsPrecision;
  /** Every book subscribe asks this depth, and the handler's no-ACK default is the same constant (record item: `?? 10`). */
  private readonly BOOK_SUBSCRIBE_DEPTH = 10;
  private readonly BOOK_RECOVERY_SLOTS = 2; // approved for offline verification in #1226
  private readonly BOOK_RECOVERY_FRAME_INTERVAL_MS = 500;
  private readonly BOOK_RESYNC_TIMEOUT_MS = 30_000;
  private readonly BOOK_PRECISION_WORK_TIMEOUT_MS = 40_000;
  /** ⚠️ A JUDGEMENT, not a measurement: n = 1 episode, no inter-arrival distribution exists (pre-audit r3 BLOCKER-3). */
  private readonly BOOK_REDESYNC_WINDOW_MS = 60_000;
  /** Waits before the 2nd and 3rd attempt to ASK for precision after a transport failure. Only after all three fail is the
   *  book confirmed, with a reason naming the transport (Langston Step-4 BLOCKER-1). */
  private readonly PRECISION_REREAD_RETRY_DELAYS_MS = [2_000, 8_000];
  /** Bounds the CONNECTING state, which `connect()` now refuses on (pre-audit plan 1, record item (a)). */
  private readonly HANDSHAKE_TIMEOUT_MS = 15_000;

  // Phase 8.8.3-I8C: Subscription reliability - open positions provider and audit interval
  private i8cAuditInterval: NodeJS.Timeout | null = null;
  private i8cOpenPositionsProvider: (() => Promise<string[]>) | null = null;
  private i8cIsReconnecting: boolean = false;
  private readonly I8C_AUDIT_INTERVAL_MS = 5000; // 5-second subscription health audit
  // Phase 8.8.3-I8E: Increased stale threshold for low-volume pairs (was 10s)
  // Kraken low-volume pairs tick every 10-40 seconds
  // 30s threshold differentiates low-volume from truly broken connections
  private readonly I8C_STALE_THRESHOLD_MS = 30000; // 30 seconds = truly stale (resubscribe)
  private readonly I8E_LOW_VOLUME_MIN_MS = 5000;  // 5-25s = normal low-volume behavior
  private readonly I8E_LOW_VOLUME_MAX_MS = 25000; // don't resubscribe in this window

  // B-PRICE-FEED-COVERAGE (#1222) OBJ-5: ONE subscription intent per symbol, keyed by the internal symbol, holding the
  // named reasons that want it ('open' = an open crypto position; 'rtb:<mode>' = a queued RTB row). Each owner REPLACES or
  // releases only its own reason; the intent is the union. Only stop() and clearAllSubscriptions() clear it — a reconnect
  // never does, which is the point: every restore sends intent − acked − pending, computed at send time (P5-1, P5-2).
  // B-SYMBOL-CLASS-IDENTITY P13: single-class by construction (KRAKEN_WS_FEED_CLASS) — a call for another class never reaches it.
  private subscriptionIntent: Map<string, Set<string>> = new Map();
  /** P13: intent calls refused because they named a class this feed does not carry (reader: getIntentClassRefusalCount). */
  private intentClassRefusals = 0;
  private intentClassRefusalWarned = new Set<string>();
  /** Incremented on every socket open; a restore paced across chunks aborts if the socket it started on is gone. */
  private socketGeneration = 0;
  /** When the current socket opened — a subscribe request stamped before it was sent on a dead socket. */
  private socketOpenedAt = 0;
  private restoreInProgress = false;
  /** The generation the audit's "not connected" line was last written for — one line per outage, not one per 5 s tick. */
  private restoreDeferredLoggedGeneration = -1;
  private readonly RESTORE_CHUNK_SIZE = 25;
  private readonly RESTORE_CHUNK_GAP_MS = 1000;
  /** A request sent on THIS socket less than this long ago is still in flight — not re-sent (P5-4 pacing). A refused
   *  ticker never clears its request stamp, so it ages past this and the audit retries it. */
  private readonly RESTORE_INFLIGHT_GRACE_MS = 10_000;
  
  // Phase 8.8.3-I7-WS-G: Tick Frequency Stabilization
  private tickFrequencyData: Map<string, {
    lastTickTimestamp: number;
    tickIntervals: number[];
    frozenSince: number | null;
    classification: 'normal' | 'slow' | 'very_slow' | 'frozen';
    correctionAttempts: { timestamp: number }[];
    isUnstable: boolean;
    currentChannel: 'ticker' | 'book';
    bookRevertTimer: NodeJS.Timeout | null;
    obj5BookRevertWork?: Obj5Work;
  }> = new Map();
  private tickFrequencyMonitorInterval: NodeJS.Timeout | null = null;
  private readonly SLOW_THRESHOLD_MS = 3500;
  private readonly VERY_SLOW_THRESHOLD_MS = 6000;
  private readonly FROZEN_THRESHOLD_MS = 10000;
  private readonly MAX_CORRECTION_ATTEMPTS = 3;
  private readonly CORRECTION_WINDOW_MS = 60000; // 60 seconds
  private readonly BOOK_REVERT_DELAY_MS = 120000; // 120 seconds stable before reverting
  
  // Phase 8.8.3-I7-WS-G (G3): Channel hints for low-liquidity pairs
  private readonly KRAKEN_CHANNEL_HINTS = {
    low_liquidity: ['TIA/USD', 'FORTH/USD', 'PROVEEUR', 'BAND/USD', 'SC/USD', 'RLC/EUR', 'OGN/USD'],
    prefer_book: ['TIA/USD', 'BAND/USD', 'SC/USD', 'RLC/EUR']
  };
  
  // Phase 8.8.3-I4 B4: Periodic price tick health logging
  private priceTickHealthInterval: NodeJS.Timeout | null = null;
  private openPositionSymbolsProvider: (() => ReadonlyArray<FeedCarriedSymbol> | Promise<ReadonlyArray<FeedCarriedSymbol>>) | null = null;
  
  // Phase 8.8.5: Tiered Sentinel Architecture
  private lastGlobalHeartbeat: number = 0;
  private lastMessageTime: number = 0;
  private reconnectRetries: number = 0;
  // B-FEED-HEALTH-GRADE-ARM F-3 (#1123, row 3a): completed reconnects since process start — +1 per open that follows a drop,
  // NEVER reset. `reconnectAttempts` resets to 0 on every successful open (`handleOpen`) and is incremented on one path only
  // (`scheduleReconnect`), so a reader sampling it every 5 minutes almost never saw a reconnect. This is the counter the
  // feed-integrity monitor differences per interval. Counted at the OPEN, so a drop that takes three attempts counts once.
  private reconnectsCompleted: number = 0;
  private globalHeartbeatMonitorInterval: NodeJS.Timeout | null = null;
  private healthMetricsLoggerInterval: NodeJS.Timeout | null = null;
  private startTime: number = Date.now();
  
  // Phase 8.8.5: Health metrics tracking
  private heartbeatLatencies: number[] = [];
  private restFallbacksBlocked: number = 0;
  private restFallbacksAllowed: number = 0;
  
  // Directive 9.0.A: Safe Heartbeat Monitor tracking
  private lastHeartbeat: number = Date.now();
  private missedHeartbeats: number = 0;
  private resubscribeEvents: number = 0;
  private heartbeat90Interval: NodeJS.Timeout | null = null;
  private readonly HEARTBEAT_90_CHECK_MS = 15000; // Check every 15s per directive
  private readonly HEARTBEAT_90_TIMEOUT_MS = 60000; // 60s timeout per directive
  
  // Phase 8.8.5: Configuration
  // Note: Kraken sends heartbeats ~every 1-2s but only when there are active subscriptions
  // We use lastMessageTime (any message) as the primary liveness check
  private readonly GLOBAL_HEARTBEAT_CHECK_MS = 1000; // 1 Hz check
  private readonly CONNECTION_LIVENESS_TIMEOUT_MS = 45000; // 45 seconds without ANY message = reconnect
  private readonly PING_INACTIVITY_MS = 20000; // Send ping if no message for 20s
  private readonly MAX_RECONNECT_DELAY_BACKOFF_MS = 60000; // Max 60s backoff
  
  private readonly WS_URL = 'wss://ws.kraken.com/v2'; // 8.9.4: Production v2 endpoint with book channel
  private readonly MAX_RECONNECT_ATTEMPTS = 10;
  private readonly BASE_RECONNECT_DELAY_MS = 1000;
  private readonly MAX_RECONNECT_DELAY_MS = 30000;
  private readonly HEARTBEAT_INTERVAL_MS = 30000;
  private readonly STALE_THRESHOLD_MS = 3000;
  private readonly BROADCAST_THROTTLE_MS = 1000;
  private readonly MAX_PRICE_LOGS = 100;
  
  private symbolStats: Map<string, SymbolStats> = new Map();
  private priceTickLogs: PriceTickLog[] = [];
  private lastBroadcastTime: Map<string, number> = new Map();
  
  private readonly MODULE_NAME = 'KrakenWS';

  private readonly instanceId = `ws-adapter-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  
  constructor(private readonly obj5?: Obj5ReconnectRecorder) {
    super();
    // B78.1: increase max listeners from default (10) since multiple consumers
    // may subscribe to 'priceTick' over time (live-pricing primarily; future
    // observability listeners possible). 50 is generous; we expect 1-3 in practice.
    this.setMaxListeners(50);
    console.log(`[${this.MODULE_NAME}] Kraken WebSocket Adapter initialized (instanceId: ${this.instanceId})`);

    // B78.1: priceTick rate metric. Logs total ticks emitted in the last 60s
    // window so future regressions become visible without log archaeology.
    this.priceTickRateInterval = setInterval(() => {
      const now = Date.now();
      const windowMs = now - this.priceTickWindowStart;
      const ratePerMin = windowMs > 0 ? Math.round((this.priceTickCount * 60_000) / windowMs) : 0;
      console.log(`[B78.1][WS_TICK_RATE] priceTickEventsPerMinute=${ratePerMin} (count=${this.priceTickCount} over ${Math.round(windowMs / 1000)}s)`);
      this.priceTickCount = 0;
      this.priceTickWindowStart = now;
    }, 60_000);
  }

  /**
   * B78.1: Bind a getter for the current trading mode. Called once by
   * live-pricing-adapter at module-load. Replaces the pre-B78.1 direct
   * import + livePricingAdapter.getTradingMode() call from this module
   * (which created the bidirectional cycle with live-pricing-adapter).
   */
  bindTradingModeGetter(getter: () => 'paper' | 'live'): void {
    this.tradingModeGetter = getter;
    console.log(`[B78.1][WS_ADAPTER] tradingMode getter bound by consumer.`);
  }

  /**
   * B78.1: Resolve the current trading mode for broadcast-payload labeling.
   * Default: 'paper' (CLAUDE.md §8.10 no-silent-fallbacks rule applies — we
   * warn ONCE if the getter is unbound; live trading is gated downstream
   * regardless so the default is safe).
   */
  private resolveTradingMode(): 'paper' | 'live' {
    if (this.tradingModeGetter) {
      try {
        return this.tradingModeGetter();
      } catch (err) {
        if (!this.tradingModeWarnedOnce) {
          console.warn(`[B78.1][WS_ADAPTER] tradingModeGetter threw; defaulting to 'paper'. Error:`, err);
          this.tradingModeWarnedOnce = true;
        }
        return 'paper';
      }
    }
    if (!this.tradingModeWarnedOnce) {
      console.warn(`[B78.1][WS_ADAPTER] tradingModeGetter NOT BOUND — broadcasts will be labeled 'paper'. live-pricing-adapter must call bindTradingModeGetter() at startup.`);
      this.tradingModeWarnedOnce = true;
    }
    return 'paper';
  }

  async start(): Promise<void> {
    if (this.bookFleetClosing) return;
    const fence = this.bookFleetStartFence;
    this.bookFleetBoot ??= this.loadBookFleetBoot();
    await this.bookFleetBoot;
    if (fence !== this.bookFleetStartFence) return;
    this.bookConnEpoch++; // B-STALE-BOOK-DEPTH-REFUSAL P-4: connection epoch
    // Phase 8.8.3-I7-WS-DEBUG: Verify krakenAssetPairsService initialization
    const assetPairsReady = krakenAssetPairsService.isReady();
    const assetPairsSummary = krakenAssetPairsService.getSummary();
    console.log(`[I7-WS-DEBUG] krakenAssetPairsService status:`, {
      instanceId: this.instanceId,
      isReady: assetPairsReady,
      total: assetPairsSummary.total,
      tier1: assetPairsSummary.tier1,
      tier2: assetPairsSummary.tier2
    });
    
    // Phase 8.8.3-B9.FIX-WS-START: Diagnostic log on start
    console.log('[DEBUG-B9][KrakenWS][START]', {
      startedAt: new Date().toISOString(),
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      subscribedSymbolCount: this.subscribedSymbols.size,
    });
    
    if (this.isConnected || this.isConnecting) {
      console.log(`[${this.MODULE_NAME}] Already connected or connecting`);
      return;
    }
    
    console.log(`[${this.MODULE_NAME}] Starting WebSocket connection to ${this.WS_URL}`);
    await this.connect();
  }

  private async loadBookFleetBoot(): Promise<void> {
    try {
      const { ALERTS_FILE, readAllAlerts } = await import('../../services/system-alerts.js');
      const boot = await beginBookFleetBoot(ALERTS_FILE, readAllAlerts);
      for (const hold of boot.holds) {
        this.bookTrust.set(hold.symbol, {
          state: hold.state, episodeStartIso: hold.episodeStartIso, reason: hold.reason, legacyKeys: hold.legacyKeys,
          fleetMemberId: boot.activeMemberIds.get(hold.symbol),
          lastRestoreMs: null, precisionRereadDone: false, lastOurs: null, lastTheirs: null, recheck: null,
        });
      }
      this.bookFleetOwner = { ledger: ALERTS_FILE, bootId: boot.bootId };
      this.bookFleetMode = boot.verifyUnknown ? 'verify' : 'trusted';
    } catch (error) {
      console.error('[#1226][BOOK_FLEET_CUSTODY_UNAVAILABLE] Kraken book pricing stays held:', error);
    }
  }

  private saveBookFleetHoldChange(...events: BookFleetEvent[]): void {
    if (!this.bookFleetOwner) return;
    this.pendingBookFleetEvents.push(...events);
    this.bookFleetHoldVersion++;
    this.flushBookFleetHolds();
  }

  private flushBookFleetHolds(): void {
    const owner = this.bookFleetOwner;
    if (!owner || this.bookFleetHoldWriter || this.bookFleetWriteRetry
      || this.bookFleetHoldVersion === this.bookFleetSavedVersion) return;
    const version = this.bookFleetHoldVersion;
    const holds: BookFleetHold[] = [];
    for (const [symbol, record] of this.bookTrust) {
      if (record.state === 'trusted' || !record.episodeStartIso || record.startupVerification) continue;
      holds.push({
        symbol, episodeStartIso: record.episodeStartIso, state: record.state,
        reason: record.reason, legacyKeys: record.legacyKeys ?? [],
      });
    }
    const events = this.pendingBookFleetEvents.slice();
    this.bookFleetHoldWriter = saveBookFleetHolds(owner.ledger, owner.bootId, holds, events)
      .then(() => {
        this.pendingBookFleetEvents.splice(0, events.length);
        this.bookFleetSavedVersion = version;
        this.bookFleetWriteFailures = 0;
      })
      .catch((error) => {
        if (error instanceof BookFleetCustodyFault) {
          this.bookFleetMode = 'closed';
          this.bookFleetOwner = null;
          console.error('[#1226][BOOK_FLEET_CUSTODY_UNAVAILABLE] Kraken book pricing stays held:', error);
          return;
        }
        const delay = Math.min(30, 2 ** Math.min(this.bookFleetWriteFailures++, 5)) * 1_000;
        console.error('[#1226][BOOK_FLEET_CUSTODY_WRITE_FAILED] Book hold persistence will retry:', error);
        this.bookFleetWriteRetry = setTimeout(() => {
          this.bookFleetWriteRetry = null;
          this.flushBookFleetHolds();
        }, delay);
        this.bookFleetWriteRetry.unref();
      })
      .finally(() => {
        this.bookFleetHoldWriter = null;
        this.flushBookFleetHolds();
      });
  }

  fenceBookFleetShutdown(): void {
    if (this.bookFleetClosing) return;
    this.bookFleetClosing = true;
    this.bookFleetStartFence++;

    // ACK and intent cleanup may run while the custody writer drains. Keep the
    // unverified demand from the moment we stopped admitting subscriptions.
    const demand = new Set([
      ...this.subscriptionIntent.keys(), ...this.subscribedSymbols, ...this.pendingSubscriptions,
    ].map(normalizeToInternalSymbol));
    for (const [symbol, request] of this.subscriptionRequests) {
      if (request.timestamp >= this.socketOpenedAt) demand.add(symbol);
    }
    const unmapped = new Set([...this.unrecognizedSymbols].map(normalizeToInternalSymbol));
    for (const symbol of demand) {
      if ((!this.bookTrust.has(symbol) && this.bookFleetMode !== 'trusted') || unmapped.has(symbol)) {
        this.bookFleetShutdownUnknown++;
      }
    }
  }

  async drainBookFleetShutdown(deadlineAt: number): Promise<{
    held: number; unknown: number; inFlight: number; pendingWrite: boolean;
  }> {
    if (this.bookFleetClosing) {
      for (const attempt of this.bookResyncInFlight.values()) this.recordBookRecheckFailure(attempt, 'shutdown_fenced');
    }
    while (this.bookFleetHoldWriter && Date.now() < deadlineAt) {
      const writer = this.bookFleetHoldWriter;
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, deadlineAt - Date.now());
        const done = () => {
          clearTimeout(timer);
          resolve();
        };
        void writer.then(done, done);
      });
    }
    const inventory = {
      held: [...this.bookTrust.values()].filter((record) => record.state !== 'trusted').length,
      unknown: this.bookFleetShutdownUnknown,
      inFlight: this.bookResyncInFlight.size,
      pendingWrite: this.bookFleetHoldVersion !== this.bookFleetSavedVersion,
    };
    this.bookFleetShutdownSettled = this.bookFleetClosing && Date.now() < deadlineAt
      && !inventory.held && !inventory.unknown && !inventory.inFlight && !inventory.pendingWrite
      && !this.bookRecoveryFrames.length && !this.bookSnapshotBoundaryLost.size;
    return inventory;
  }

  async finishBookFleetShutdown(deadlineAt: number): Promise<boolean> {
    const owner = this.bookFleetOwner;
    if (!owner || !this.bookFleetShutdownSettled) return false;
    try {
      return await sealBookFleetShutdown(owner.ledger, owner.bootId, deadlineAt, () =>
        this.bookFleetOwner === owner && this.bookFleetMode !== 'closed' && !this.bookFleetHoldWriter
        && !this.bookFleetWriteRetry && !this.pendingBookFleetEvents.length
        && this.bookFleetHoldVersion === this.bookFleetSavedVersion);
    } catch (error) {
      console.error('[#1226][BOOK_FLEET_SHUTDOWN_UNSEALED]', error);
      return false;
    }
  }

  stop(): void {
    this.bookFleetStartFence++;
    this.obj5?.localAction('adapter_stop');
    // Phase 8.8.3-B9.FIX-WS-START: Diagnostic log on stop
    console.log('[DEBUG-B9][KrakenWS][STOP]', {
      stoppedAt: new Date().toISOString(),
      wasConnected: this.isConnected,
      subscribedSymbolCount: this.subscribedSymbols.size,
      pendingSubscriptionCount: this.pendingSubscriptions.size,
    });
    
    console.log(`[${this.MODULE_NAME}] Stopping WebSocket adapter`);
    
    this.cleanup();
    this.retireSocketBookRecoveries();
    
    if (this.ws) {
      try {
        this.ws.close(1000, 'Normal closure');
      } catch (error) {
        console.error(`[${this.MODULE_NAME}] Error closing WebSocket:`, error);
      }
      this.ws = null;
    }
    
    this.isConnected = false;
    this.isConnecting = false;
    this.subscribedSymbols.clear();
    this.pendingSubscriptions.clear(); // Phase 8.8.3-B9.FIX-WS-START: Clear pending to avoid stale resubscriptions
    this.subscriptionIntent.clear(); // #1222 OBJ-5: a stopped adapter wants nothing; the owners re-declare on start
    this.reconnectAttempts = 0;
    
    console.log('[DEBUG-B9][KrakenWS][STOP_COMPLETE]', {
      subscribedCleared: this.subscribedSymbols.size === 0,
      pendingCleared: this.pendingSubscriptions.size === 0,
    });
  }

  private cleanup(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private async connect(): Promise<void> {
    if (this.bookFleetClosing) return;
    // ⛔⛔ B-BOOK-CHECKSUM-CIRCUIT-BREAKER plan 1 (#1220) — ONE SOCKET AT A TIME. On 2026-10-13 a socket kept delivering into
    // the shared book after `this.ws` had been reassigned away from it, and its frames kept the 90-monitor's clock fed, so
    // nothing recovered. The refusal predicate is the SOCKET ITSELF, not `isConnecting`: three writers zero that flag so
    // their own `connect()` is not refused, so it was open across every delayed reconnect (pre-audit r3 A7, r4 B3).
    // ⛔ CLOSING is deliberately NOT refused, so the graceful-close sites (`reconnectWithBackoff`, `softResubscribeAll`)
    //   still proceed. Do NOT "simplify" this to `!== WebSocket.CLOSED`.
    const prev = this.ws;
    if (prev && (prev.readyState === WebSocket.CONNECTING || prev.readyState === WebSocket.OPEN)) {
      console.log(`[#1220][CONNECT_REFUSED] a socket is already ${prev.readyState === WebSocket.OPEN ? 'OPEN' : 'CONNECTING'} — not opening a second`);
      return;
    }
    if (prev) {
      this.obj5?.replacing(prev, prev.readyState === WebSocket.CLOSED);
      // DETACH, THEN TERMINATE, in that order: `terminate()` emits `close`, and a still-attached listener would run
      // `handleClose` (cleanup + `scheduleReconnect`) against the NEW socket. The no-op `error` listener keeps a detached
      // socket's late error from becoming an unhandled 'error' event.
      prev.removeAllListeners();
      prev.on('error', () => {});
      try { prev.terminate(); } catch { /* already closed */ }
    }
    this.retireSocketBookRecoveries();

    this.isConnecting = true;
    this.cleanup();

    try {
      const sock = new WebSocket(this.WS_URL, { handshakeTimeout: this.HANDSHAKE_TIMEOUT_MS });
      this.ws = sock;
      // ⛔ THE IDENTITY GUARD IS THE FIRST STATEMENT OF EVERY HANDLER, above any state write (pre-audit r3 CONDITION-1,
      // r5 C-3): `handleMessage`'s first lines write the two liveness clocks, and an orphan feeding them is what kept the
      // 10-13 episode from recovering. A frame, pong, close or error from a socket that is no longer `this.ws` does nothing.
      sock.on('open', () => { if (this.ws !== sock) return; this.handleOpen(); });
      sock.on('message', (data: WebSocket.Data) => { if (this.ws !== sock) return; this.handleMessage(data); });
      sock.on('close', (code: number, reason: Buffer) => {
        if (this.ws !== sock) return;
        this.obj5?.closed(sock, code, () => this.obj5Snapshot());
        this.handleClose(code, reason.toString());
      });
      sock.on('error', (error: Error) => { if (this.ws !== sock) return; this.handleError(error); });
      sock.on('pong', () => { if (this.ws !== sock) return; this.handlePong(); });

    } catch (error) {
      console.error(`[${this.MODULE_NAME}] Connection error:`, error);
      this.isConnecting = false;
      this.scheduleReconnect();
    }
  }

  private handleOpen(): void {
    console.log(`[${this.MODULE_NAME}] WebSocket connected`);
    this.bookConnEpoch++; // B-STALE-BOOK-DEPTH-REFUSAL P-4: connection epoch (every reconnect path reaches here)
    
    // Phase 8.8.3-I8C: Detect reconnect scenario
    const wasReconnect = this.i8cIsReconnecting;
    this.i8cIsReconnecting = false;
    // F-3: every reconnect path sets the flag before its connect() (`scheduleReconnect`, `reconnectWithBackoff`, the 9.0
    // safe-resubscribe); only `start()` opens with it false — so this counts every reconnect and no process start.
    if (wasReconnect) this.reconnectsCompleted++;
    
    this.isConnected = true;
    this.isConnecting = false;
    // #1222 OBJ-5: a new socket — requests stamped before this moment went out on a socket that no longer exists.
    this.socketGeneration++;
    this.socketOpenedAt = Date.now();
    const socket = this.ws;
    if (socket && this.obj5) {
      this.obj5.opened(socket, this.socketGeneration, this.socketOpenedAt, () => socket.readyState === WebSocket.OPEN);
    }
    this.reconnectAttempts = 0;
    // #1220 record item (e): `reconnectWithBackoff`'s counter was never reset, so its delay sat at the cap for the life of
    // the process after the sixth episode ("attempt 2" on 2026-10-13 17:15:30 confirmed it).
    this.reconnectRetries = 0;
    this.lastPongTime = Date.now();
    
    this.startHeartbeat();
    
    // Phase 8.8.5: Start global heartbeat monitor and health logger
    this.startGlobalHeartbeatMonitor();
    this.startHealthMetricsLogger();
    
    // Directive 9.0.A: Start 9.0 safe heartbeat monitor
    this.start90HeartbeatMonitor();

    // #1220 plan 9: the `instrument` subscription covers every pair and carries no symbol list, so it goes out ONCE per
    // socket open rather than once per subscribe batch. Unknown precision fails open, so a late subscriber is not starved.
    try {
      this.ws?.send(JSON.stringify({ method: 'subscribe', params: { channel: 'instrument', snapshot: true } }));
    } catch (error) {
      console.error(`[#1220][INSTRUMENT_SUB_ERROR]`, error);
    }

    if (this.pendingSubscriptions.size > 0) {
      console.log(`[${this.MODULE_NAME}] Subscribing to ${this.pendingSubscriptions.size} pending symbols`);
      this.refreshSubscriptions(Array.from(this.pendingSubscriptions));
      // Phase 8.8.3-I7-WS-A: Do NOT clear pendingSubscriptions here - wait for ACK in handleSystemMessage()
      // Premature clearing prevents detection of pending-ACK state in diagnostics
    }
    
    // Phase 8.8.3-I8C: On reconnect, use I8C helper exclusively for all open positions
    // This avoids double-subscribe and ensures audit tagging
    if (wasReconnect) {
      console.log(`[I8C-WS-RECONNECT] reconnect_detected`);
      // Clear previous subscriptions - I8C helper will resubscribe all open positions
      this.subscribedSymbols.clear();
      // #1222 OBJ-5 (F-3): the provider covers open positions only, so an ACKed RTB-queued symbol was lost here. The
      // restore runs after it either way — the helper resolves (never rejects) on no provider or no positions.
      const work = this.obj5?.begin('reconnect');
      void this.i8cResubscribeAllOpenPositions(work).then(() => {
        this.obj5?.beforeEffect(work);
        this.obj5?.end(work);
        return this.restoreIntent('reconnect');
      });
    } else {
      if (this.subscribedSymbols.size > 0) {
        // Non-reconnect case: resubscribe to existing symbols
        console.log(`[${this.MODULE_NAME}] Resubscribing to ${this.subscribedSymbols.size} symbols`);
        const symbols = Array.from(this.subscribedSymbols);
        this.subscribedSymbols.clear();
        this.refreshSubscriptions(symbols);
      }
      // #1222 OBJ-5: whatever the intent holds that the sends above did not cover.
      void this.restoreIntent('open');
    }

    if (!this.symbolKeyDisagreements) this.checkSymbolKeyAgreement();

    // #1220 plan 2: a SUSPECT book's resync waits for an open socket — the mismatch path never wipes and never sends while
    // the socket is down. A fresh socket holds no book subscription, so this is a subscribe only.
    const suspects = [...this.bookTrust].filter(([, rec]) => rec.state === 'suspect' && !rec.startupVerification);
    suspects.sort(([, a], [, b]) => (a.episodeStartIso ?? '').localeCompare(b.episodeStartIso ?? ''));
    for (const [sym] of suspects) this.requestBookResync(sym, 'sub_only');

    contextBridge.broadcast({
      type: 'ws_price_engine',
      payload: {
        status: 'connected',
        timestamp: new Date().toISOString()
      }
    }).catch(err => console.error(`[${this.MODULE_NAME}] Broadcast error:`, err));
  }

  private handleMessage(data: WebSocket.Data): void {
    // Phase 8.8.5: Update last message time for keep-alive logic
    this.lastMessageTime = Date.now();
    
    // Directive 9.0.A: Update heartbeat on any valid message
    this.handleHeartbeatMessage();
    
    // B-DISK-FILE-TIERING OBJ-10 (#1240): the per-frame [I7-WS-RAW] log line (first 200 chars of every frame,
    // about 20% of all app log bytes) was removed. Raw frames are sampled by rawcap.cjs (#1242).
    const rawStr = data.toString();
    
    try {
      const message = JSON.parse(rawStr);
      
      // 8.9.0-B: Handle v2 Ticker Updates (Object Form)
      // v2 format: { channel: "ticker", type: "update"|"snapshot", data: [{symbol, bid, ask, ...}] }
      if (message && typeof message === 'object' && message.channel === 'ticker') {
        if (message.type === 'update' || message.type === 'snapshot') {
          this.handleV2TickerUpdate(message);
        }
        return;
      }
      
      // 8.9.4: Handle v2 Book Updates for continuous midpoint pricing
      // #507: the instrument channel carries per-pair precision. ONE snapshot of every pair, then
      // effectively silent (measured 2026-08-23: 1 snapshot / 1,432 pairs / ~566 KB, then ZERO
      // updates in 60s). Public, unauthenticated, and it rides THIS existing connection -- no new
      // socket, and REST rate limits are untouched.
      if (message && typeof message === 'object' && message.channel === 'instrument') {
        if (message.type === 'snapshot' || message.type === 'update') {
          this.handleInstrumentMessage(message);
        }
        return;
      }

      // v2 format: { channel: "book", type: "update"|"snapshot", data: [{symbol, bids, asks, ...}] }
      if (message && typeof message === 'object' && message.channel === 'book') {
        if (message.type === 'update' || message.type === 'snapshot') {
          this.handleV2BookUpdate(message);
        }
        return;
      }
      
      // 8.9.0-B: Handle v2 Subscription Responses
      // v2 format: { method: "subscribe", result: {...}, success: true/false }
      if (message && typeof message === 'object' && message.method) {
        this.handleV2SystemMessage(message);
        return;
      }
      
      // 8.9.0-B: Handle v2 Heartbeat
      if (message && typeof message === 'object' && message.channel === 'heartbeat') {
        const now = Date.now();
        if (this.lastGlobalHeartbeat > 0) {
          const latency = now - this.lastGlobalHeartbeat;
          this.heartbeatLatencies.push(latency);
          if (this.heartbeatLatencies.length > 60) {
            this.heartbeatLatencies.shift();
          }
        }
        this.lastGlobalHeartbeat = now;
        return;
      }
      
      // 8.9.0-B: Handle v2 Status messages
      if (message && typeof message === 'object' && message.channel === 'status') {
        console.log(`[8.9.0-B][WS] Status: ${message.type}`, message.data);
        return;
      }
      
      // Log unrecognized message formats for debugging
      console.log(`[8.9.0-B][WS] Unrecognized message format:`, rawStr.slice(0, 100));
      
    } catch (error) {
      // B-PRICE-FEED-TRUTH I3 (#1047): name the message that threw, so a new shape identifies itself.
      console.error(`[${this.MODULE_NAME}] Error parsing message:`, error, `raw=${rawStr.slice(0, 300)}`);
    }
  }

  private handleSystemMessage(message: any): void {
    const { event, status, errorMessage, pair, channelName } = message;
    
    switch (event) {
      case 'systemStatus':
        console.log(`[${this.MODULE_NAME}] System status: ${status}`);
        break;
        
      case 'subscriptionStatus':
        if (status === 'subscribed') {
          // Phase 8.8.4: Use mapKrakenPairToInternalSymbol for consistent symbol tracking
          const internalSymbol = this.mapKrakenPairToInternalSymbol(pair);
          if (internalSymbol) {
            if (this.withdrawnBookDemand.has(internalSymbol)) return;
            console.log(`[${this.MODULE_NAME}] Subscribed to ${channelName} for ${pair} -> ${internalSymbol}`);
            this.subscribedSymbols.add(internalSymbol);
            
            // Phase 8.8.3-I7-WS-A (A2): Clear pending state on ACK
            this.pendingSubscriptions.delete(internalSymbol);
            this.subscriptionRequests.delete(internalSymbol);
            
            // Phase 8.8.3-I7-WS-A (A2): Log subscription acknowledgment
            console.log(`[I7-WS-A][SUB_ACK] kraken_ws_pair=${pair} status=success internal_symbol=${internalSymbol}`);
            this.subscriptionAcks.set(internalSymbol, { acked: true, timestamp: Date.now() });
          } else {
            console.warn(`[${this.MODULE_NAME}] Subscribed to ${channelName} for ${pair} but could not map to internal symbol`);
            // Phase 8.8.3-I7-WS-A (A2): Log ACK with mapping failure
            console.log(`[I7-WS-A][SUB_ACK] kraken_ws_pair=${pair} status=success_unmapped internal_symbol=null`);
          }
        } else if (status === 'error') {
          // Phase 8.8.3-I7-WS-A: Try to map and clear pending state on rejection too
          const failedInternalSymbol = this.mapKrakenPairToInternalSymbol(pair);
          if (failedInternalSymbol) {
            this.pendingSubscriptions.delete(failedInternalSymbol);
            this.subscriptionRequests.delete(failedInternalSymbol);
          }
          console.error(`[${this.MODULE_NAME}] Subscription error for ${pair}: ${errorMessage}`);
          // Phase 8.8.3-I7-WS-A (A2): Log subscription rejection
          console.log(`[I7-WS-A][SUB_REJECT] kraken_ws_pair=${pair} error=${errorMessage}`);
        }
        break;
        
      case 'heartbeat':
        break;
        
      case 'pong':
        this.lastPongTime = Date.now();
        break;
        
      default:
        console.log(`[${this.MODULE_NAME}] Unknown event: ${event}`);
    }
  }

  /**
   * 8.9.0-B: Handle v2 system messages (subscription acks, errors, etc.)
   */
  private handleV2SystemMessage(message: any): void {
    const { method, result, success, error } = message;
    
    if (method === 'subscribe') {
      // B-PRICE-FEED-TRUTH I3 (#1047): the `instrument` subscription (`#507`) covers every pair and its ACK carries NO
      // `symbol`. It used to fall into the per-symbol lookup below and throw — 112 of 112 parse errors over 2026-09-24 →
      // 10-07 were this ACK, one per subscribe batch. Handled by channel; it touches no per-symbol state.
      if (success && result && (typeof result.symbol !== 'string' || result.symbol === '')) {
        if (result.channel === 'instrument') {
          console.log(`[8.9.0-B][WS] Sub OK: instrument (all pairs)`);
        } else {
          console.warn(`[1047][WS] Sub OK with no symbol: channel=${result.channel ?? '?'}`);
        }
        return;
      }
      if (success && result) {
        const symbol = result.symbol;
        const internalSymbol = this.mapKrakenPairToInternalSymbol(symbol);
        
        if (internalSymbol) {
          console.log(`[8.9.0-B][WS] Sub OK: ${symbol} -> ${internalSymbol}`);
          // #507 / Langston BLOCKER-2: record the depth Kraken GRANTED, from the ack, never the
          // depth we asked for. A rejected request (depth:1 is 'not supported') never reaches here,
          // so the previous granted depth stands and truncation stays correct for that symbol.
          const bookAck = result.channel === 'book';
          const withdrawn = this.withdrawnBookDemand.has(internalSymbol);
          const attempt = withdrawn && bookAck ? this.bookResyncInFlight.get(internalSymbol) : undefined;
          if (bookAck) this.settleBookSubscribe(message.req_id, internalSymbol);
          if (withdrawn && !(attempt?.operator && attempt.requestId === message.req_id)) return;
          if (bookAck && Number.isInteger(result.depth) && result.depth > 0) {
            this.bookDepth.set(internalSymbol, result.depth);
          }
          if (withdrawn) return;
          this.subscribedSymbols.add(internalSymbol);
          this.pendingSubscriptions.delete(internalSymbol);
          this.subscriptionRequests.delete(internalSymbol);
          this.subscriptionAcks.set(internalSymbol, { acked: true, timestamp: Date.now() });
          if (success === true && result.channel === 'ticker') this.obj5?.ticker(internalSymbol, 'ack');
        } else {
          console.warn(`[8.9.0-B][WS] Sub OK but unmapped: ${symbol}`);
        }
      } else if (!success) {
        console.error(`[8.9.0-B][WS] Sub Error: ${error}`);
        // #1220 plan 7: a rejected BOOK subscribe is attributed to the symbols that request named, via its `req_id`.
        const asked = typeof message.req_id === 'number' ? this.pendingBookSubscribes.get(message.req_id) : undefined;
        if (asked) {
          const echoed = typeof message.symbol === 'string' ? this.mapKrakenPairToInternalSymbol(message.symbol) : null;
          const blamed = echoed && asked.symbols.includes(echoed) ? [echoed] : asked.symbols;
          asked.symbols = asked.symbols.filter((x) => !blamed.includes(x));
          if (asked.symbols.length === 0) this.pendingBookSubscribes.delete(message.req_id);
          for (const sym of blamed) {
            this.bumpMap(this.bookSubscribeRejected, sym);
            const attempt = this.bookResyncInFlight.get(sym);
            if (attempt && attempt.phase === 'snapshot' && attempt.requestId === message.req_id
                && this.isCurrentBookRecovery(attempt)) {
              this.refuseBookRecovery(attempt, 'resync_subscribe_rejected');
            }
          }
          console.error(`[#1220][BOOK_SUB_REJECTED] req_id=${message.req_id} symbols=${JSON.stringify(blamed)} error=${error ?? 'none'}`);
        }
      }
    } else if (method === 'unsubscribe') {
      // B-PRICE-SIDE-BY-JOB r5 P-7b (Langston Step-4 BLOCKER-1): find the REQUEST this reply answers, so what we asked
      // for is logged whether or not Kraken echoes it.
      const reqId = typeof message.req_id === 'number' ? message.req_id : null;
      const asked = reqId !== null ? this.pendingUnsubscribes.get(reqId) : undefined;
      if (reqId !== null) this.pendingUnsubscribes.delete(reqId);
      if (success && result) {
        console.log(`[8.9.0-B][WS] Unsub OK: ${result.symbol} channel=${result.channel ?? asked?.channel ?? '?'} depth=${result.depth ?? asked?.depth ?? '-'}`);
      } else {
        // A REJECTED unsubscribe used to be discarded here with no trace, so a wrong book depth left exactly the same
        // log as a correct one. Logged loudly, with what we asked and what Kraken said, so Step 8 has an instrument.
        console.error(`[P-7b][WS_UNSUB_REJECTED] req_id=${reqId ?? '-'} channel=${asked?.channel ?? result?.channel ?? '?'} symbols=${JSON.stringify(asked?.symbols ?? message.symbol ?? result?.symbol ?? null)} depth=${asked?.depth ?? result?.depth ?? '-'} error=${error ?? 'none'}`);
        // #1220 plan 2: a rejected BOOK unsubscribe is COUNTED, never retried — a retry loop is the failure this batch removes.
        if (asked?.channel === 'book') {
          for (const k of asked.symbols) {
            const sym = this.mapKrakenPairToInternalSymbol(k);
            if (sym) this.bumpMap(this.bookUnsubRejected, sym);
          }
        }
      }
    } else if (method === 'pong') {
      this.lastPongTime = Date.now();
    } else {
      console.log(`[8.9.0-B][WS] System message: ${method}`, success ? 'success' : 'failed');
    }
  }

  /**
   * 8.9.0-B: Handle v2 ticker updates
   * v2 format: { channel: "ticker", type: "update"|"snapshot", data: [{symbol, bid, ask, last, ...}] }
   */
  private handleV2TickerUpdate(message: any): void {
    const updates = message.data || [];
    
    for (const update of updates) {
      if (!isValidV2TickerUpdate(update)) {
        console.warn(`[8.9.0-B][WS_TICK] Invalid v2 ticker update:`, update);
        continue;
      }
      
      const krakenPair = update.symbol;
      const internalSymbol = this.mapKrakenPairToInternalSymbol(krakenPair);
      
      if (!internalSymbol) {
        const existing = this.unmappedTicks.get(krakenPair) || { count: 0, lastSeen: 0 };
        this.unmappedTicks.set(krakenPair, { count: existing.count + 1, lastSeen: Date.now() });
        continue;
      }
      
      const now = Date.now();
      
      // Update Sentinel Health stats
      const stats = this.symbolStats.get(internalSymbol) || {
        lastUpdate: 0,
        updateCount: 0,
        intervals: [],
        firstUpdate: now,
        warningLogged: false
      };
      
      const intervalMs = stats.lastUpdate > 0 ? now - stats.lastUpdate : 0;
      stats.intervals.push(intervalMs);
      if (stats.intervals.length > 100) stats.intervals.shift();
      stats.lastUpdate = now;
      stats.updateCount++;
      stats.warningLogged = false;
      if (stats.firstUpdate === 0) stats.firstUpdate = now;
      this.symbolStats.set(internalSymbol, stats);
      
      // Translate v2 to v1 format and update price cache
      const safeData = translateV2ToV1(update);
      // NAMED `lastPrice` AND IT IS A MIDPOINT ON ESSENTIALLY EVERY TICK (#952). The name is left
      // alone deliberately — renaming it is a behaviour-adjacent edit this batch's OBJ-3 forbids —
      // but `safeData.markKind` now says which it is, carried from where it was decided.
      const lastPrice = parseFloat(safeData.c[0]);
      const bid = parseFloat(safeData.b[0]);
      const ask = parseFloat(safeData.a[0]);
      
      if (isNaN(lastPrice) || lastPrice <= 0) {
        console.warn(`[8.9.0-B][WS_TICK] Invalid price for ${internalSymbol}: ${lastPrice}`);
        continue;
      }
      
      // Log tick for debugging (first tick only for each symbol)
      if (!this.firstTickReceived.has(internalSymbol)) {
        this.firstTickReceived.add(internalSymbol);
        console.log(`[8.9.0-B][WS_TICK_V2] FIRST: ${internalSymbol} price=${lastPrice} bid=${bid} ask=${ask}`);
      }
      
      console.log(`[8.9.0-B][WS_TICK] ${internalSymbol} price=${lastPrice}`);
      
      // B78.1: emit priceTick event instead of direct call to livePricingAdapter.
      // live-pricing-adapter subscribes via .on('priceTick', ...) at module-load.
      // B-EXIT-BOOK-AGE-STAMP P2: the producer now states the KIND. `_mid` on essentially every
      // tick; `_last` only on a one-sided or empty book. Carried from `translateV2ToV1`, never
      // re-derived here — see `mark-kind.ts` for why re-derivation downstream is unsafe.
      // ⭐ Parse the venue stamp BEFORE the emit so the counter sees every frame, present or not.
      const _venueTs = parseVenueTimestampMs((update as any)?.timestamp);
      if (Number.isFinite(lastPrice)) {
        this.obj5?.ticker(internalSymbol, message.type === 'update' ? 'update' : 'snapshot', _venueTs);
      }
      // F5: the venue's OWN pair id, so this cell's population is the ticker-subscribed set —
      // which is hundreds of symbols, and NOT the same population as the `book` cell below.
      recordVenueTimestampPresence('ticker', _venueTs !== null, (update as any)?.symbol);
      // ⭐⭐ THE SIDES TRAVEL — AND THIS IS THE ONE THAT MATTERS. `bid` and `ask` are parsed ~50
      // lines above from the SAME frame, and the midpoint in `lastPrice` was computed FROM them
      // (`kraken-v2-translator.ts:73`). Until 2026-09-05 they were discarded here, so every
      // downstream consumer — the price cache, the exit trigger, the level constructors — received
      // the average and no route back to the two prices it was averaged from.
      // ⛔ `a`/`b` are the venue's RAW sides; only `c` is the field we overwrite. Verified at
      // `kraken-v2-translator.ts:78-80`.
      // ⛔ `3n.l` increment 2, P8 (OBJ-12): BOTH SIDES OR NEITHER. This guarded each side on its own, so a frame with one
      // non-positive side stated the other, and the cache kept the old (or, cold, mark-filled) side beside it under a fresh
      // stamp: two plausible sides, one of them not current, passing the whole level ladder. 0 such frames in 245,159
      // (2026-09-26); the rule is for the one that comes. With no sides stated the cache keeps its sides AND their stamps.
      const _statedSides = pairwiseStatedSides(bid, ask);
      this.emitPriceTick({
        symbol: internalSymbol,
        price: lastPrice,
        source: 'kraken_ws',
        producer: safeData.markKind === 'mid' ? 'kraken_ws_ticker_mid' : 'kraken_ws_ticker_last',
        bid: _statedSides?.bid ?? null,
        ask: _statedSides?.ask ?? null,
        sidesCapturedAtMs: now,
        // ⭐ THE VENUE'S OWN TIME, read from the raw frame rather than invented. `update` is the
        // unmodified venue object (`:699`), so this is Kraken's stamp, not ours.
        venueObservedAtMs: _venueTs,
        // P-7i: the frame's own `last`, carried from the translator — NOT `lastPrice`, which is the midpoint (#952).
        lastTradePrice: safeData.lastTrade,
        // KD-19 P3: the RAW frame's sizes (exact decimals on the v2 ticker), only with a stated pair; never `b[1]`, whose
        // missing size the translator has already turned into "0" (BLOCKER-2).
        sideSizes: _statedSides ? sideSizesOf(update.bid_qty, update.ask_qty, 'exact') : null,
      });
      this.priceTickCount++;

      // ── B-PRICE-SIDE-BY-JOB r5 P-7e (D3; pre-audit A-9.7): the book-versus-ticker instrument, RECORD-ONLY ──────
      // This ticker is best-bid/offer-triggered (P-7a), so Kraken emits it from its own top of book: on a healthy feed
      // it EQUALS the top of the book we maintain. Compared here, against that book, when the book last updated
      // within the probe's 250 ms window. A fire means OUR book maintenance drifted, not that the venue disagrees.
      // It is logged and counted; no alert is raised until the first real fires are read (BOOK_TICKER_ALERT_ARMED).
      {
        const _bk = this.orderBooks.get(internalSymbol);
        const _bkAt = this.bookUpdatedAt.get(internalSymbol);
        if (_bk && _bkAt !== undefined && _bk.bids.size > 0 && _bk.asks.size > 0 && bid > 0 && ask > 0) {
          const _o = observeBookTickerPair({
            symbol: internalSymbol,
            tickerBid: bid,
            tickerAsk: ask,
            bookBid: Math.max(..._bk.bids.keys()),
            bookAsk: Math.min(..._bk.asks.keys()),
            bookReceivedAtMs: _bkAt,
            tick: resolveVenueGrid(internalSymbol, 'crypto_spot').tick,
          }, now, this.isBookTrusted(internalSymbol));
          if (_o.verdict === 'fire') {
            console.warn(`[P-7e][BOOK_TICKER_DISAGREE] RECORD-ONLY ${internalSymbol}: ${BOOK_TICKER_FIRE_CONSECUTIVE} consecutive aligned pairs at least one tick apart (bid ${(_o.bidTicks ?? 0).toFixed(1)} ticks, ask ${(_o.askTicks ?? 0).toFixed(1)} ticks) — subject: our local book maintenance, not the venue`);
            if (BOOK_TICKER_ALERT_ARMED) {
              const _copy = buildBookTickerAlertCopy(internalSymbol, _o.bidTicks ?? 0, _o.askTicks ?? 0);
              void import('../../services/system-alerts.js')
                .then(({ addAlert }) => addAlert({
                  triggers_at: new Date(), category: 'breakage', severity: 'warning',
                  title: _copy.title, body: _copy.body, dedupe_key: `book-ticker-disagree-${internalSymbol}`,
                }))
                .catch((e) => console.error('[P-7e][BOOK_TICKER_DISAGREE] alert raise failed:', e instanceof Error ? e.message : e));
            }
          }
        }
      }

      // priceCache is updated by live-pricing-adapter's priceTick handler (cycle-broken)
      
      // Update tick frequency tracking
      this.updateTickFrequency(internalSymbol, intervalMs);
      
      // Log for price tick health
      const logEntry: PriceTickLog = {
        symbol: internalSymbol,
        price: lastPrice,
        bid,
        ask,
        timestamp: new Date().toISOString(),
        receivedAt: now,
        intervalMs
      };
      
      this.priceTickLogs.push(logEntry);
      if (this.priceTickLogs.length > this.MAX_PRICE_LOGS) {
        this.priceTickLogs.shift();
      }
      
      // Broadcast to connected clients (throttled)
      const lastBroadcast = this.lastBroadcastTime.get(internalSymbol) || 0;
      if (now - lastBroadcast >= this.BROADCAST_THROTTLE_MS) {
        this.lastBroadcastTime.set(internalSymbol, now);
        contextBridge.broadcast({
          type: 'price_updated',
          payload: {
            symbol: internalSymbol,
            price: lastPrice,
            bid,
            ask,
            source: 'ws_v2',
            timestamp: new Date().toISOString()
          }
        }).catch(err => console.error(`[${this.MODULE_NAME}] Broadcast error:`, err));
      }
    }
  }

  /**
   * 8.9.4-Patch: Stateful mini-book handler for stable mid-price computation
   * v2 format: { channel: "book", type: "update"|"snapshot", data: [{symbol, bids, asks, ...}] }
   * 
   * This replaces stateless "last message" logic with a stateful in-memory mini-book that:
   * - Tracks top-of-book bids/asks per symbol
   * - Properly handles delta updates (qty=0 means deletion)
   * - Ensures stable mid-price computation without "flash-crash" artifacts
   */
  /**
   * #507 remainder: absorb per-pair precision so the book checksum can be computed in Kraken's
   * own string format. Snapshot carries `data.pairs[]`; updates carry the same shape.
   */
  private handleInstrumentMessage(message: any): void {
    const pairs = message?.data?.pairs;
    if (!Array.isArray(pairs)) return;
    let learned = 0;
    for (const pr of pairs) {
      const sym = this.mapKrakenPairToInternalSymbol(pr?.symbol);
      const price = Number(pr?.price_precision);
      const qty = Number(pr?.qty_precision);
      if (!sym) continue;
      // #1220 plan 6: bounded to 0-18 on BOTH fields. An out-of-range value cannot format a checksum input, and using it
      // would mismatch every frame for that pair — the breaker would then confirm a good book bad. Refused and counted.
      if (!isBoundedPrecision(price) || !isBoundedPrecision(qty)) {
        this.bumpMap(this.bookPrecisionRefused, sym);
        continue;
      }
      this.symbolPrecision.set(sym, { price, qty });
      learned++;
    }
    this.instrumentSnapshotAt = Date.now();
    console.log(`[#507][INSTRUMENT] absorbed precision for ${learned} pairs (type=${message.type})`);
  }

  private handleV2BookUpdate(message: any): void {
    const updates = message.data || [];
    
    for (const update of updates) {
      // ⭐ B-PRICE-SIDE-BY-JOB §14 — the venue's own stamp on this book update, parsed rather
      // than invented. Counted whether present or absent, so a zero later is readable as "the
      // venue did not send one" rather than "our parse is wrong" — those are indistinguishable
      // without the denominator.
      const _bookVenueTs = parseVenueTimestampMs((update as any)?.timestamp);
      // F5: same raw venue pair id as the ticker cell, so the two `distinctSymbols` figures are
      // counted in ONE space and are genuinely comparable as populations — which is the whole
      // point, because they are expected to differ by two orders of magnitude (`#1060`).
      recordVenueTimestampPresence('book', _bookVenueTs !== null, (update as any)?.symbol);
      const krakenPair = update.symbol;
      const internalSymbol = this.mapKrakenPairToInternalSymbol(krakenPair);
      
      if (!internalSymbol) {
        // B-PRICE-FEED-TRUTH I3 (Langston C4): this branch was a bare `continue` — counted now, keyed by channel so a
        // book miss never merges with a ticker miss for the same pair.
        const key = `book:${String(krakenPair)}`;
        const existing = this.unmappedTicks.get(key) || { count: 0, lastSeen: 0 };
        this.unmappedTicks.set(key, { count: existing.count + 1, lastSeen: Date.now() });
        continue;
      }
      
      // P19-B8.5 (SWITCH-ON fix, found live 2026-07-15): the 8.9.4-Patch "sequence
      // validation" block that lived here was DELETED — Kraken v2's book `checksum`
      // is a CRC32 of the current top-10 book STATE (docs: book channel, "checksum"),
      // NOT a monotonic sequence number. Treating it as one deleted the ENTIRE
      // mini-book whenever the next CRC happened to be <= the previous (~half of all
      // updates — measured live: 32,521 book deletions in one log window; TAO/USD
      // wiped 13,839 times in 23,939 updates), and the delete never resubscribed
      // ("v2 will resend snapshot on reconnect" — no reconnect happens), so books
      // rebuilt from deltas alone and the #295 depth gate saw no_book/thin_book on
      // almost every open attempt. Latent since 8.9.4 because nothing consumed
      // getBookForFill until the depth gate went live at the B8.5 switch-on.
      // REAL book-integrity validation = compute the CRC32 per Kraken's documented
      // algorithm and resubscribe on mismatch — a named Phase-20 hardening item
      // (RUNNING_ISSUES #507), not a hot-path improvisation.

      // B-BOOK-TRUNCATE-HOTFIX (#507, 2026-08-22) -- THE PHANTOM-BID DEFECT.
      // Kraken v2 book contract (docs: Book (Level 2) + the v2 checksum guide), verbatim:
      //   'After each update, truncate your book to the subscribed depth -- you will not
      //    receive qty: 0 for levels that fall out of scope. If you are subscribed with
      //    depth: 10 and an insert ... results in you having 11 bids, you must remove the
      //    11th worst bid.'
      // This handler NEVER truncated. Every level that fell out of the top-10 was orphaned in
      // the Map forever, and a SNAPSHOT was merged into the stale Map like a delta instead of
      // replacing it. Over hours the book grew a tail of dead levels, and a dead BID from an
      // earlier, higher price sat ABOVE the current real ask -- a crossed book. MEASURED LIVE
      // 2026-08-22: ONDO/USD bid=0.40349 ask=0.36411 (+10.8%), XRP/USD +24.9%, ZEC/USD +33%,
      // a dozen pairs. The paper CLOSE fill walks the bid side, so a stop-triggered SELL filled
      // against a bid that did not exist: ONDO stop_hit exited at 0.4033 against a 0.3696 stop,
      // +8.8% above entry. The mid (bestBid+bestAsk)/2 was poisoned the same way.
      // ⛔ A MONEY FIGURE THAT USED TO SIT HERE IS WITHDRAWN AND IS NOT RESTATED. This comment
      // asserted "26 such exits lifetime = +$187.78 of phantom profit". That figure, and two
      // successors, were withdrawn as unreproducible: they came from instruments that cannot
      // distinguish an affected trade from an unaffected one, and the control that proves it
      // (maker exits, which never read the book) sat one GROUP BY away in the same table.
      // ⇒ READ THE FIGURE AT ITS SOURCE, NEVER FROM THIS COMMENT: `1-system-manual/
      // CHANGES_AND_FIXES.md` holds the current damage estimate and its bounds. A revisable
      // number pinned in a code comment becomes a confidently wrong record the moment it moves,
      // and this one had already moved twice before anyone re-read it.
      // The MECHANISM above is unaffected and is what this handler is fixing.
      // Root: the 8.9.4-Patch handler predates anything consuming the book; #507 (07-15) deleted
      // a bogus sequence check and named real validation as unbuilt. Truncation is the half of
      // the contract nobody had read.
      const isSnapshot = message.type === 'snapshot';
      const bump = (m: Map<string, number>) => m.set(internalSymbol, (m.get(internalSymbol) ?? 0) + 1);
      // ⛔ #1220 plan 2: a NON-TRUSTED book takes nothing but a snapshot — and an untrusted one only the snapshot its
      // operator re-check asked for. A delta applied to a book already known to disagree can only compound the error, so
      // it is dropped and counted; the held book stays exactly as it was, and its age keeps growing.
      const _trust = this.bookTrust.get(internalSymbol);
      const recovery = this.bookResyncInFlight.get(internalSymbol);
      if (this.bookFleetClosing || this.bookFleetMode === 'closed' || (this.bookFleetMode === 'verify' && !_trust)) {
        bump(this.bookFramesIgnoredUntrusted);
        continue;
      }
      if (_trust && _trust.state !== 'trusted' && (
        !isSnapshot || !recovery || recovery.requestId === null || !this.isCurrentBookRecovery(recovery) ||
        (recovery.phase !== 'snapshot' && recovery.phase !== 'precision')
      )) {
        bump(this.bookFramesIgnoredUntrusted);
        continue;
      }
      if (recovery?.operator && !this.hasCurrentBookRecheckMapping(internalSymbol, recovery.operator)) {
        this.bookSnapshotBoundaryLost.add(internalSymbol);
        this.refuseBookRecovery(recovery, 'resync_mapping_refused');
        bump(this.bookFramesIgnoredUntrusted);
        continue;
      }
      if (recovery?.retiredSnapshot && (
        recovery.retiredSnapshot.venueTimeMs === null || _bookVenueTs === null
        || _bookVenueTs <= recovery.retiredSnapshot.venueTimeMs
      )) {
        recovery.sawUnverifiableSnapshot = true;
        bump(this.bookFramesIgnoredUntrusted);
        continue;
      }
      if (isSnapshot || !this.orderBooks.has(internalSymbol)) {
        // A snapshot is the AUTHORITATIVE state: replace, never merge.
        this.orderBooks.set(internalSymbol, { bids: new Map(), asks: new Map() });
        this.bumpBookEpoch(internalSymbol); // B-STALE-BOOK-DEPTH-REFUSAL P-4: a new book episode starts here
        this.bookRaw.set(internalSymbol, { bids: new Map(), asks: new Map() });
      }
      const book = this.orderBooks.get(internalSymbol)!;
      const raw = this.bookRaw.get(internalSymbol)!;
      const depth = this.bookDepth.get(internalSymbol) ?? this.BOOK_SUBSCRIBE_DEPTH;

      // Apply levels. qty=0 deletes; otherwise set. Raw strings kept for the checksum.
      for (const side of ['bids', 'asks'] as const) {
        const items = update[side];
        if (!items) continue;
        for (const item of items) {
          const priceStr = String(item.price), qtyStr = String(item.qty);
          const price = parseFloat(priceStr), qty = parseFloat(qtyStr);
          if (qty === 0) { book[side].delete(price); raw[side].delete(price); }
          else { book[side].set(price, qty); raw[side].set(price, [priceStr, qtyStr]); }
        }
      }

      // TRUNCATE to the subscribed depth -- the documented, mandatory step this handler lacked.
      this.truncateBook(book, raw, depth);

      const bestBid = book.bids.size > 0 ? Math.max(...book.bids.keys()) : 0;
      const bestAsk = book.asks.size > 0 ? Math.min(...book.asks.keys()) : 0;
      bump(this.bookUpdatesApplied);
      // CROSSED-BOOK DETECTOR -- the property the #507 truncation fix exists to guarantee, counted rather than grepped for.
      // MEASURED pre-fix on the live venue by replicating the old handler: 8,358 of 26,093 book states crossed (32.03%)
      // across 6 of 8 pairs including BTC/USD. With truncation + snapshot-replace: 0 of 31,059.
      // ★ #1220 plan 5: it now runs ABOVE the checksum, so a book the checksum then refuses is still counted here — the
      // crossed rate on a suspect book is readable. Byte-identical for a matching book.
      if (book.bids.size > 0 && book.asks.size > 0 && bestBid >= bestAsk) {
        bump(this.bookCrossedDetections);
      }

      // CHECKSUM -- ARMED WHERE PRECISION IS KNOWN, and since #1220 it drives the per-symbol circuit breaker.
      // History: the first #507 version could never match (Kraken sends price/qty as JSON numbers, so `String(qty)` drops
      // the trailing zeros its CRC input carries; 0/40 live, 40/40 once formatted at the instrument's precision). The
      // precision feed landed, so verification is armed, and it FAILS OPEN on a symbol with no precision (skip, never act).
      // ⛔⛔ THE MISMATCH ARM USED TO CALL `softResubscribe`, WHICH DELETED THE BOOK AND RESUBSCRIBED BOTH CHANNELS — AND
      // THAT WAS THE 2026-10-13 LOOP: the next delta built a partial book on the empty map, mismatched, and was wiped again,
      // at frame rate, until Kraken rate-limited the connection. It now HOLDS the book and hands the symbol to the breaker
      // (`onBookChecksumMismatch`): one book-only resync, an automatic precision re-read, then trusted or untrusted.
      if (_trust && _trust.state !== 'trusted' && !pairwiseStatedSides(bestBid, bestAsk)) {
        if (recovery) recovery.sawUnverifiableSnapshot = true;
        continue;
      }

      let _verified = false;
      if (typeof update.checksum === 'number') {
        const prec = this.symbolPrecision.get(internalSymbol);
        if (!prec) {
          bump(this.bookChecksumSkippedNoPrecision);
        } else {
          bump(this.bookChecksumAttempts);
          const ours = this.computeBookChecksum(raw, prec);
          if (ours === update.checksum) {
            bump(this.bookChecksumMatches);
            _verified = true;
            if (_trust && _trust.state !== 'trusted') this.restoreBookTrust(internalSymbol, ours);
          } else {
            bump(this.bookChecksumMismatches);
            this.onBookChecksumMismatch(internalSymbol, ours, update.checksum, depth, _bookVenueTs);
            continue;
          }
        }
      }
      // A non-trusted book is restored ONLY by a verified match; an unverifiable snapshot leaves it refused.
      if (_trust && _trust.state !== 'trusted' && !_verified) {
        if (recovery) recovery.sawUnverifiableSnapshot = true;
        continue;
      }

      // P19-B4b.1: stamp book-specific freshness on every applied delta (before the
      // BBO-validity continue below, so a transiently one-sided book still records its age).
      const _stampMs = Date.now();
      this.bookUpdatedAt.set(internalSymbol, _stampMs);
      // B-STALE-BOOK-DEPTH-REFUSAL P-4: record-only; `record` never throws.
      this.bookGapRings.record(internalSymbol, _stampMs, this.bookConnEpoch, this.bookEpoch.get(internalSymbol) ?? 0);

      // ⛔ `3n.l` increment 2, P8 (OBJ-12): the same predicate as every other side producer. `<= 0` let a `NaN` level key
      // through (`Math.max` over a `NaN` key is `NaN`, and `NaN <= 0` is false), writing a `NaN` side AND a `NaN` mark.
      if (!pairwiseStatedSides(bestBid, bestAsk)) {
        continue;
      }
      
      // 8.9.4-Patch: Calculate stable midpoint from mini-book BBO
      const midpoint = (bestBid + bestAsk) / 2;
      
      const now = Date.now();
      
      // Update Sentinel Health stats
      const stats = this.symbolStats.get(internalSymbol) || {
        lastUpdate: 0,
        updateCount: 0,
        intervals: [],
        firstUpdate: now,
        warningLogged: false
      };
      
      stats.lastUpdate = now;
      stats.warningLogged = false;
      this.symbolStats.set(internalSymbol, stats);
      
      // Log first book update for each symbol
      if (!this.firstTickReceived.has(internalSymbol + '_book')) {
        this.firstTickReceived.add(internalSymbol + '_book');
        console.log(`[8.9.4-P][WS_BOOK_TICK] FIRST: ${internalSymbol} bid=${bestBid} ask=${bestAsk} mid=${midpoint.toFixed(6)}`);
      }
      
      // B78.1: emit priceTick event instead of direct call to livePricingAdapter.
      // ★ #741: THE CONTAMINATED PATH. This midpoint comes from the mini-book whose truncation
      // defect let ghost bids sit above the real ask, and it is emitted with the SAME `source`
      // as a ticker print — which is exactly why the exit monitor could not tell them apart.
      // ⭐ THE SIDES TRAVEL NOW. `bestBid`/`bestAsk` are the very values the midpoint above was
      // computed from — they were in scope and were being discarded one line later.
      this.emitPriceTick({
        symbol: internalSymbol, price: midpoint, source: 'kraken_ws', producer: 'kraken_ws_book_mid',
        bid: bestBid, ask: bestAsk, sidesCapturedAtMs: Date.now(),
        // ⭐ The book message carries its own `timestamp` ("The book order update timestamp").
        // ⛔ PER MESSAGE, NOT per price level — the venue does not stamp individual levels, so this
        // dates the UPDATE that produced this top-of-book, which is the finest grain that exists.
        venueObservedAtMs: _bookVenueTs,
        lastTradePrice: null, // P-7i: a book update carries no trade print
        // KD-19 P3: the book's own top-level sizes, exact (the same levels `bestBid`/`bestAsk` were taken from).
        sideSizes: sideSizesOf(book.bids.get(bestBid), book.asks.get(bestAsk), 'exact'),
      });
      this.priceTickCount++;
      
      // Broadcast to connected clients (throttled - using separate throttle key for book updates)
      const lastBroadcast = this.lastBroadcastTime.get(internalSymbol) || 0;
      if (now - lastBroadcast >= this.BROADCAST_THROTTLE_MS) {
        this.lastBroadcastTime.set(internalSymbol, now);
        contextBridge.broadcast({
          type: 'price_updated',
          payload: {
            symbol: internalSymbol,
            price: midpoint,
            bid: bestBid,
            ask: bestAsk,
            source: 'ws_book',
            timestamp: new Date().toISOString()
          }
        }).catch(err => console.error(`[${this.MODULE_NAME}] Broadcast error:`, err));
      }
    }
  }

  private handleTickerUpdate(message: any[]): void {
    const [channelId, rawTickerData, channelName, pair] = message;
    
    if (channelName !== 'ticker' || !rawTickerData) return;
    
    try {
      // 8.8.9: Normalize tickerData - handle both object and array forms
      // Kraken sometimes batches updates as arrays
      const tickerData = Array.isArray(rawTickerData) ? rawTickerData[0] : rawTickerData;
      if (!tickerData || typeof tickerData !== 'object') {
        console.warn(`[8.8.9][WS_TICK] Invalid tickerData format for ${pair}:`, typeof tickerData);
        return;
      }
      
      const ticker = tickerData as KrakenTickerPayload;
      
      const lastPrice = parseFloat(ticker.c[0]);
      const bid = parseFloat(ticker.b[0]);
      const ask = parseFloat(ticker.a[0]);
      
      // Phase 8.8.3-I7-WS-C (C1): Generate trace ID for this tick
      const traceId = priceTraceService.generateTraceId(pair.replace('/', ''));
      
      // Phase 8.8.3-I7-WS-C (C2 Stage 1): Log incoming WebSocket tick
      priceTraceService.recordStage(traceId, 1, 'INCOMING_WS_TICK', {
        kraken_symbol: pair,
        ws_price: lastPrice
      });
      
      // Phase 8.8.4: Use mapKrakenPairToInternalSymbol for proper symbol normalization
      // This ensures incoming ticks are keyed by the same internal symbol used in DB
      const internalSymbol = this.mapKrakenPairToInternalSymbol(pair);

      if (!internalSymbol) {
        console.warn(`[${this.MODULE_NAME}][TICKER][UNMAPPED_PAIR]`, { pair });
        // Phase 8.8.3-I7-WS-A: Track unmapped tick events for gap reporting
        const existing = this.unmappedTicks.get(pair) || { count: 0, lastSeen: 0 };
        this.unmappedTicks.set(pair, { count: existing.count + 1, lastSeen: Date.now() });
        console.log(`[I7-WS-A][UNMAPPED_TICK] kraken_ws_pair=${pair} count=${existing.count + 1}`);
        return;
      }
      
      // Phase 8.8.3-I7-WS-C (C2 Stage 2): Log internal symbol mapping
      priceTraceService.recordStage(traceId, 2, 'INTERNAL_MAP', {
        internal_symbol: internalSymbol
      });
      
      const now = Date.now();
      
      if (isNaN(lastPrice) || lastPrice <= 0) {
        console.warn(`[${this.MODULE_NAME}] Invalid price for ${internalSymbol}: ${ticker.c[0]}`);
        return;
      }
      
      // 8.8.9: Update Sentinel Health - get or create stats
      const stats = this.symbolStats.get(internalSymbol) || {
        lastUpdate: 0,
        updateCount: 0,
        intervals: [],
        firstUpdate: now, // Phase 8.8.3-I4: Track first tick time
        warningLogged: false
      };
      
      const intervalMs = stats.lastUpdate > 0 ? now - stats.lastUpdate : 0;
      stats.intervals.push(intervalMs);
      if (stats.intervals.length > 100) stats.intervals.shift();
      stats.lastUpdate = now;
      stats.updateCount++;
      stats.warningLogged = false; // 8.8.9: Reset warning flag on each tick to prevent false Sentinel resets
      // Phase 8.8.3-I4: Ensure firstUpdate is set on first tick
      if (stats.firstUpdate === 0) stats.firstUpdate = now;
      this.symbolStats.set(internalSymbol, stats);
      
      // 8.8.9: Log tick receipt for validation
      console.log(`[8.8.9][WS_TICK] ${internalSymbol} price=${lastPrice}`);
      
      const logEntry: PriceTickLog = {
        symbol: internalSymbol,
        price: lastPrice,
        bid,
        ask,
        timestamp: new Date().toISOString(),
        receivedAt: now,
        intervalMs
      };
      
      this.priceTickLogs.push(logEntry);
      if (this.priceTickLogs.length > this.MAX_PRICE_LOGS) {
        this.priceTickLogs.shift();
      }
      
      // Phase 8.8.3-I5: Diagnostic logging for tick arrival audit
      console.log(`[8.8.3-I5][TICK_ARRIVE] symbol=${internalSymbol} price=${lastPrice} timestamp=${now}`);
      
      // Phase 8.8.3-I8C: TICK-ACK CONFIRMATION - log FIRST tick only to prove subscription succeeded
      if (!this.firstTickReceived.has(internalSymbol)) {
        console.log(`[I8C-WS-TICK][ACK] symbol=${internalSymbol} price=${lastPrice} first_tick=true subscription_confirmed=true`);
      }
      
      // Phase 8.8.3-I7-WS-G (G1): Update tick frequency data
      this.updateTickFrequency(internalSymbol, intervalMs);
      
      // Phase 8.8.3-I7-WS-A (A3): Log first tick received for each pair (only once)
      if (!this.firstTickReceived.has(internalSymbol)) {
        this.firstTickReceived.add(internalSymbol);
        console.log(`[I7-WS-A][FIRST_TICK] kraken_ws_pair=${pair} internal_symbol=${internalSymbol} price=${lastPrice}`);
      }
      
      // Phase 8.8.4: live-pricing-adapter cache update + Stage-3→Stage-4 broadcast handled
      // by live-pricing-adapter's priceTick subscriber (post-B78.1 cycle break).
      // Phase 8.8.3-I7-WS-C: traceId passed in event payload for Stage 3 logging.
      // #742: producer #3 is UNREACHABLE — handleTickerUpdate has no caller and handleMessage
      // routes only v2 by `message.channel`. Stamped anyway so a later reader sees three of
      // three producers labelled, not two-of-three plus a suspected missed stamp.
      // ⛔ NULL, AND HONESTLY SO. This is the raw v1 fallback path; it does not parse the sides,
      // so it STATES that rather than omitting the field. An absent side and an unstated side are
      // different things, and only one of them is safe to build a level on.
      this.emitPriceTick({
        symbol: internalSymbol, price: lastPrice, source: 'kraken_ws', producer: 'kraken_ws_ticker_v1',
        bid: null, ask: null, sidesCapturedAtMs: null,
        // ⛔ The raw v1 fallback frame carries no venue timestamp we parse. Stated, not omitted.
        venueObservedAtMs: null, traceId,
        // P-7i: on this raw v1 path (no translator) `c[0]` IS the venue's last trade, so the print is `lastPrice` itself.
        lastTradePrice: Number.isFinite(lastPrice) && lastPrice > 0 ? lastPrice : null,
        sideSizes: null, // KD-19 P3: this unreachable v1 path states no sides, so it states no sizes
      });
      this.priceTickCount++;
      
      // B-SYMBOL-CLASS-IDENTITY Step 3 P6b: this path wrote the shared price cache DIRECTLY as well as emitting the tick above,
      // and the emitted tick already reaches the cache through the live-pricing adapter's tick subscriber, which knows the
      // instrument's asset class. Now the cache is keyed by (asset class, symbol), this raw v1 path has no class to key the
      // direct write under, and guessing one would re-create the ticker-derived class the batch removes, so the duplicate write
      // and its log line are gone. The path itself is unreachable (#742): `handleTickerUpdate` has no caller.
      
      // Phase 8.8.3-I7-WS-D: REMOVED duplicate throttledBroadcast call
      // Broadcasts are now handled inside LivePricingAdapter.updateCache() to ensure 1:1 parity
      // OLD: this.throttledBroadcast(internalSymbol, lastPrice, bid, ask, traceId);
      
    } catch (error) {
      console.error(`[${this.MODULE_NAME}] Error processing ticker update:`, error);
    }
  }

  /**
   * Phase 8.8.3-I6-FIX: Throttled broadcast with correct trading mode
   * Gets mode from LivePricingAdapter to ensure paper/live consistency
   * Phase 8.8.3-I7-WS-C: Added traceId parameter for pipeline tracing
   */
  private async throttledBroadcast(symbol: string, price: number, bid: number, ask: number, traceId?: string): Promise<void> {
    const now = Date.now();
    const lastBroadcast = this.lastBroadcastTime.get(symbol) || 0;
    
    if (now - lastBroadcast < this.BROADCAST_THROTTLE_MS) {
      return;
    }
    
    this.lastBroadcastTime.set(symbol, now);
    
    // Phase 8.8.3-I6-FIX (revised B78.1): resolve trading mode via injected getter
    // (cycle-broken; was direct livePricingAdapter.getTradingMode() call).
    const currentMode = this.resolveTradingMode();
    
    try {
      await contextBridge.broadcast({
        type: 'price_updated',
        payload: {
          mode: currentMode,
          symbol,
          price,
          bid,
          ask,
          timestamp: new Date().toISOString(),
          source: 'kraken_ws',
          traceId: traceId || null // Phase 8.8.3-I7-WS-C: Include trace ID in broadcast
        }
      });
      
      // Phase 8.8.3-I7-WS-C (C2 Stage 4): Log broadcast event
      if (traceId) {
        priceTraceService.recordStage(traceId, 4, 'BROADCAST', {
          internal_symbol: symbol,
          price
        });
      }
      
      // Phase 8.8.3-I6-FIX: Diagnostic logging with mode
      console.log(`[8.8.3-I6-FIX][KrakenWS] Broadcast: ${symbol} = $${price} [mode=${currentMode}]`);
    } catch (error) {
      console.error(`[${this.MODULE_NAME}] Broadcast error:`, error);
    }
  }

  private handleClose(code: number, reason: string): void {
    console.log(`[${this.MODULE_NAME}] WebSocket closed: code=${code}, reason=${reason}`);
    this.isConnected = false;
    this.isConnecting = false;
    this.cleanup();
    this.retireSocketBookRecoveries();
    
    if (code !== 1000) {
      this.scheduleReconnect();
    }
    
    contextBridge.broadcast({
      type: 'ws_price_engine',
      payload: {
        status: 'disconnected',
        code,
        reason,
        timestamp: new Date().toISOString()
      }
    }).catch(err => console.error(`[${this.MODULE_NAME}] Broadcast error:`, err));
  }

  private handleError(error: Error): void {
    console.error(`[${this.MODULE_NAME}] WebSocket error:`, error.message);
  }

  private handlePong(): void {
    this.lastPongTime = Date.now();
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (!this.ws || !this.isConnected) return;
      
      const now = Date.now();
      if (now - this.lastPongTime > this.HEARTBEAT_INTERVAL_MS * 2) {
        console.warn(`[${this.MODULE_NAME}] No pong received, reconnecting...`);
        this.obj5?.localAction('heartbeat_close');
        this.ws.close(4000, 'Heartbeat timeout');
        return;
      }
      
      try {
        this.ws.ping();
      } catch (error) {
        console.error(`[${this.MODULE_NAME}] Ping error:`, error);
      }
    }, this.HEARTBEAT_INTERVAL_MS);
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.MAX_RECONNECT_ATTEMPTS) {
      console.error(`[${this.MODULE_NAME}] Max reconnect attempts reached`);
      return;
    }
    
    const delay = Math.min(
      this.BASE_RECONNECT_DELAY_MS * Math.pow(2, this.reconnectAttempts),
      this.MAX_RECONNECT_DELAY_MS
    );
    
    console.log(`[${this.MODULE_NAME}] Scheduling reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1})`);
    
    // Phase 8.8.3-I8C: Mark as reconnecting so handleOpen knows to resubscribe
    this.i8cIsReconnecting = true;
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts++;
      this.connect();
    }, delay);
  }

  subscribeToSymbols(symbols: string[]): void {
    if (this.bookFleetClosing) return;
    // I7-WS-SUBSCRIBE: Diagnostic logging for subscription call tracing
    console.log("[I7-WS-SUBSCRIBE] subscribe() called with pairs:", symbols);
    
    // Phase 8.8.3-I6-FIX: Enhanced diagnostic logging for subscription audit
    console.log(`[8.8.3-I6-FIX][WS_SUB_REQUEST] internalSymbols=${JSON.stringify(symbols)}`);
    
    const krakenSymbols = symbols
      .map(s => this.normalToKrakenSymbol(s))
      .filter(s => s !== null) as string[];
    
    // Phase 8.8.3-I6-FIX: Log symbol format mapping
    console.log(`[8.8.3-I6-FIX][WS_SUB_MAPPED] krakenSymbols=${JSON.stringify(krakenSymbols)} (mapped from ${symbols.length} internal symbols)`);
    
    // 8.8.9 + Phase 8.8.3-I7-WS-A (A1): Log subscription request with resolver-normalized internal symbol
    for (let i = 0; i < symbols.length; i++) {
      const internalSymbol = symbols[i];
      const krakenWsPair = krakenSymbols[i] || 'unmapped';
      const normalizedInternal = normalizeToInternalSymbol(internalSymbol);
      // 8.8.9: Log subscription request with Kraken symbol mapping
      console.log(`[8.8.9][WS_SUB] Requesting: ${krakenWsPair} (Internal: ${normalizedInternal})`);
      console.log(`[I7-WS-A][SUB_REQ] kraken_ws_pair=${krakenWsPair} internal_symbol=${normalizedInternal}`);
      
      // Track subscription request for diagnostic endpoint
      this.subscriptionRequests.set(normalizedInternal, {
        krakenWsPair,
        internalSymbol: normalizedInternal,
        timestamp: Date.now()
      });
    }
    
    if (krakenSymbols.length === 0) {
      console.warn(`[8.8.3-I6-FIX][WS_SUB_EMPTY] No valid Kraken symbols after mapping - check symbol format`);
      return;
    }
    
    if (!this.isConnected) {
      console.log("[I7-WS-SUBSCRIBE] ERROR: ws not connected, isConnected=", this.isConnected, "ws.readyState=", this.ws?.readyState);
      for (const input of symbols) {
        const symbol = normalizeToInternalSymbol(input);
        // Record a new mapped request now. The open handler will send it on the new socket.
        if (this.withdrawnBookDemand.has(symbol) && this.normalToKrakenSymbol(symbol)) {
          this.withdrawnBookDemand.delete(symbol);
        }
        this.pendingSubscriptions.add(input);
      }
      console.log(`[8.8.3-I6-FIX][WS_SUB_QUEUED] queued=${symbols.length} (WS not connected)`);
      console.log(`[${this.MODULE_NAME}] Queued ${symbols.length} symbols for subscription (not connected)`);
      return;
    }
    
    // 8.9.4: Subscribe to BOTH ticker and book channels
    // - ticker: provides trade-based updates (fast for liquid pairs)
    // - book: provides BBO updates (continuous for illiquid pairs)
    // B-PRICE-SIDE-BY-JOB r5 P-7a (decision D3; #1017): ask for the BEST-BID/OFFER trigger. Kraken's default
    // ticker fires "on every trade", so on a quiet pair the price sat silent while the real quote moved; `bbo`
    // fires "on a change in the best-bid-offer price levels". Measured, not assumed: production v2 ACCEPTED it on
    // a live subscribe 2026-09-11 14:28Z (scripts/analysis/bbo_trigger_ack_probe.mjs). The xStock equities
    // endpoint REJECTS the field, and that socket is a different adapter — this one is crypto v2 only.
    // Step-8 condition (Langston): message rate + event-loop lag before/after at the live subscription count;
    // revert = remove this one field.
    const tickerSubscribe = {
      method: 'subscribe',
      params: {
        channel: 'ticker',
        symbol: krakenSymbols,
        snapshot: true,
        event_trigger: 'bbo'
      }
    };
    
    // ⛔ #1220 plan 3: the BOOK goes out only for TRUSTED symbols. A suspect book is re-requested by the breaker's own
    // resync and an untrusted one only by the operator re-check, so no other subscribe path can re-arm a book the breaker
    // has stopped. The ticker is untouched. (#507 plan 9: the `instrument` subscribe moved to `handleOpen`, once per socket.)
    const bookInternals = symbols.filter((s) => this.isBookTrusted(normalizeToInternalSymbol(s)));
    const withheld = symbols.length - bookInternals.length;
    if (withheld > 0) console.warn(`[#1220][BOOK_SUB_WITHHELD] ${withheld} non-trusted symbol(s) get the ticker only`);

    // I7-WS-SUBSCRIBE: Log exact payloads being sent
    console.log("[I7-WS-SEND][ticker]", JSON.stringify(tickerSubscribe));

    try {
      // 8.9.4: Send both ticker and book subscriptions
      this.ws?.send(JSON.stringify(tickerSubscribe));
      this.sendBookSubscribe(bookInternals);
      for (const input of symbols) {
        const symbol = normalizeToInternalSymbol(input);
        this.restoreBookRecoveryDemand(symbol);
        if (this.bookFleetMode === 'verify') this.requestStartupBookVerification(symbol);
      }
      console.log(`[${this.MODULE_NAME}] Subscribing to ${krakenSymbols.length} symbols (ticker+book): ${krakenSymbols.slice(0, 5).join(', ')}${krakenSymbols.length > 5 ? '...' : ''}`);
      
      // Phase 8.8.3-I6-FIX: Enhanced diagnostic log after subscription update
      console.log('[8.8.3-I6-FIX][WS_SUB_SENT]', {
        sentSymbols: krakenSymbols,
        channels: ['ticker', 'book'],
        currentSubscribed: Array.from(this.subscribedSymbols),
        pendingCount: this.pendingSubscriptions.size,
        totalAfterSend: this.subscribedSymbols.size + krakenSymbols.length,
      });
    } catch (error) {
      console.error(`[8.8.3-I6-FIX][WS_SUB_ERROR]`, error);
      console.error(`[${this.MODULE_NAME}] Subscribe error:`, error);
    }
  }

  /** Existing requests and delayed callbacks cannot supply new demand after withdrawal. */
  private refreshSubscriptions(symbols: string[]): string[] {
    const wanted = symbols.filter((symbol) => !this.withdrawnBookDemand.has(normalizeToInternalSymbol(symbol)));
    if (wanted.length > 0) this.subscribeToSymbols(wanted);
    return wanted;
  }

  unsubscribeFromSymbols(symbols: string[]): void {
    this.withdrawBookRecoveryDemand(symbols.map(normalizeToInternalSymbol));
    // Phase 8.8.3-I6-FIX: Enhanced diagnostic logging for unsubscription audit
    console.log(`[8.8.3-I6-FIX][WS_UNSUB_REQUEST] internalSymbols=${JSON.stringify(symbols)}`);
    
    const krakenSymbols = symbols
      .map(s => this.normalToKrakenSymbol(s))
      .filter(s => s !== null) as string[];
    
    if (krakenSymbols.length === 0) {
      console.warn(`[8.8.3-I6-FIX][WS_UNSUB_EMPTY] No valid Kraken symbols after mapping`);
      return;
    }
    
    if (!this.isConnected) {
      console.log(`[8.8.3-I6-FIX][WS_UNSUB_SKIP] Not connected - cleaning up local state only`);
      symbols.forEach(s => {
        this.subscribedSymbols.delete(s);
        this.pendingSubscriptions.delete(s);
        this.bumpBookEpoch(normalizeToInternalSymbol(s)); // B-STALE-BOOK-DEPTH-REFUSAL P-4
      });
      return;
    }
    
    // 8.9.0-B: v2 unsubscribe format. B-PRICE-SIDE-BY-JOB r5 P-7b: tagged with a req_id so a rejection is attributable.
    const unsubscribeMessage = {
      method: 'unsubscribe',
      params: {
        channel: 'ticker',
        symbol: krakenSymbols
      },
      req_id: this.trackUnsubscribe('ticker', krakenSymbols, null),
    };
    
    try {
      this.ws?.send(JSON.stringify(unsubscribeMessage));
      // B-PRICE-SIDE-BY-JOB r5 P-7b (pre-audit A-9.3): cancel the BOOK subscription too.
      // subscribeToSymbols subscribes ticker AND book, but this path cancelled the ticker only — so
      // clearAllSubscriptions (which routes through here) left book streams live at Kraken, and the 8.8.5
      // channel-refresh path stacked a new book subscription on top of the old one. That path and the 8.9.5
      // soft-resubscribe were both deleted by #1220; the book cancel lives here, once, for every caller.
      symbols.forEach(s => {
        this.subscribedSymbols.delete(s);
        this.pendingSubscriptions.delete(s);
        this.bumpBookEpoch(normalizeToInternalSymbol(s)); // B-STALE-BOOK-DEPTH-REFUSAL P-4 (Langston r2 condition 3)
      });
      // (Langston Step-4 finding, 2026-09-11) The book send runs AFTER the local cleanup: Kraken has already been told to
      // drop the ticker, so a throw in the book send must not leave us believing we are still subscribed. The send reads
      // only `bookDepth` and the symbol map, and the cleanup above touches neither.
      this.sendBookUnsubscribe(symbols);
      // Phase 8.8.3-I6-FIX: Enhanced diagnostic log after unsubscription
      console.log('[8.8.3-I6-FIX][WS_UNSUB_SENT]', {
        unsubscribedSymbols: krakenSymbols,
        remainingSubscribed: Array.from(this.subscribedSymbols),
        remainingCount: this.subscribedSymbols.size,
      });
      console.log(`[${this.MODULE_NAME}] Unsubscribed from ${krakenSymbols.length} symbols`);
    } catch (error) {
      console.error(`[8.8.3-I6-FIX][WS_UNSUB_ERROR]`, error);
      console.error(`[${this.MODULE_NAME}] Unsubscribe error:`, error);
    }
  }

  /**
   * B-PRICE-SIDE-BY-JOB r5 P-7b: send the `book` unsubscribe for these internal symbols. The depth sent is the
   * depth Kraken GRANTED on subscribe (`bookDepth`, recorded from the ACK per #507), defaulting to the requested
   * 10 when no ACK has been seen. Symbols are grouped by depth because one message carries one depth.
   * Caller guarantees the socket is connected.
   */
  private sendBookUnsubscribe(internalSymbols: string[]): void {
    const byDepth = new Map<number, string[]>();
    for (const internal of internalSymbols) {
      const kraken = this.normalToKrakenSymbol(internal);
      if (!kraken) continue;
      const depth = this.bookDepth.get(internal) ?? this.BOOK_SUBSCRIBE_DEPTH;
      const group = byDepth.get(depth) ?? [];
      group.push(kraken);
      byDepth.set(depth, group);
    }
    for (const [depth, symbol] of byDepth) {
      this.ws?.send(JSON.stringify({ method: 'unsubscribe', params: { channel: 'book', symbol, depth }, req_id: this.trackUnsubscribe('book', symbol, depth) }));
    }
  }

  /**
   * #1220: the ONE book subscribe. Depth is `BOOK_SUBSCRIBE_DEPTH` — the same constant the handler defaults to before an ACK
   * — and the request carries a `req_id` so a rejection is attributable (plan 7). Callers decide WHICH symbols; this
   * method does not re-check trust, because the breaker's resync and the operator re-check send for non-trusted ones.
   */
  private sendBookSubscribe(internalSymbols: string[]): number | null {
    if (this.bookFleetClosing || this.bookFleetMode === 'closed') return null;
    const pairs: string[] = [];
    const named: string[] = [];
    for (const internal of internalSymbols) {
      const kraken = this.normalToKrakenSymbol(internal);
      if (!kraken) continue;
      pairs.push(kraken);
      named.push(normalizeToInternalSymbol(internal));
    }
    const socket = this.ws;
    if (pairs.length === 0 || !socket) return null;
    const now = Date.now();
    for (const [id, p] of this.pendingBookSubscribes) {
      if (now - p.sentAtMs > 60_000) this.pendingBookSubscribes.delete(id);
    }
    const reqId = this.nextUnsubscribeReqId++; // one req_id sequence for every tracked request; ids only need to be unique
    const msg = { method: 'subscribe', params: { channel: 'book', symbol: pairs, depth: this.BOOK_SUBSCRIBE_DEPTH, snapshot: true }, req_id: reqId };
    console.log("[I7-WS-SEND][book]", JSON.stringify(msg));
    socket.send(JSON.stringify(msg));
    this.pendingBookSubscribes.set(reqId, { symbols: named, sentAtMs: now });
    for (const n of named) this.bumpBookEpoch(n); // B-STALE-BOOK-DEPTH-REFUSAL P-4: a book subscribe opens a new episode
    return reqId;
  }

  /** #1220 plan 7: a book subscribe ACK settles that symbol's share of its request. */
  private settleBookSubscribe(reqId: unknown, internalSymbol: string): void {
    if (typeof reqId !== 'number') return;
    const p = this.pendingBookSubscribes.get(reqId);
    if (!p) return;
    p.symbols = p.symbols.filter((x) => x !== internalSymbol);
    if (p.symbols.length === 0) this.pendingBookSubscribes.delete(reqId);
  }

  private bumpMap(m: Map<string, number>, k: string): void {
    m.set(k, (m.get(k) ?? 0) + 1);
  }

  /** B-PRICE-SIDE-BY-JOB r5 P-7b: register an outgoing unsubscribe and return its req_id; stale entries are swept first. */
  private trackUnsubscribe(channel: 'ticker' | 'book', symbols: string[], depth: number | null): number {
    const now = Date.now();
    for (const [id, p] of this.pendingUnsubscribes) {
      if (now - p.sentAtMs > 60_000) this.pendingUnsubscribes.delete(id);
    }
    const reqId = this.nextUnsubscribeReqId++;
    this.pendingUnsubscribes.set(reqId, { channel, symbols: [...symbols], depth, sentAtMs: now });
    return reqId;
  }

  private normalToKrakenSymbol(symbol: string): string | null {
    // I7-MAP-FIX: PRIORITY 1 - Use new resolver (static map + dynamic fallback)
    const wsPair = toKrakenWS(symbol);
    if (wsPair) {
      console.log(`[I7-MAP-FIX][MAPPED] internal=${symbol} ws=${wsPair}`);
      this.unrecognizedSymbols.delete(symbol);
      return wsPair;
    }
    
    // I7-MAP-FIX: PRIORITY 2 - Use metadata service (handles pairId like XXRPZUSD)
    const canonical = krakenPairMetadataService.getCanonicalKrakenSymbol(symbol);
    if (canonical) {
      console.log(`[I7-MAP-FIX][METADATA] internal=${symbol} ws=${canonical}`);
      this.unrecognizedSymbols.delete(symbol);
      return canonical;
    }
    
    // I7-MAP-FIX: PRIORITY 3 - Convert internal DB format to WS format as last resort
    const wsFormat = this.convertInternalToWsFormat(symbol);
    if (wsFormat) {
      console.log(`[I7-MAP-FIX][FALLBACK_CONVERT] internal=${symbol} ws=${wsFormat}`);
      this.unrecognizedSymbols.delete(symbol);
      return wsFormat;
    }
    
    // I7-MAP-FIX: Symbol is completely unmappable - log and skip
    console.warn(`[I7-MAP-FIX][SUBSCRIBE_SKIPPED] symbol=${symbol} reason="no valid mapping found"`);
    this.unrecognizedSymbols.add(symbol);
    
    return null;
  }

  /**
   * Phase 8.8.4: Convert Kraken internal symbol format to WebSocket format
   * Examples:
   *   XXRPZUSD -> XRP/USD
   *   XXRPZEUR -> XRP/EUR
   *   ADAUSD -> ADA/USD
   *   TRXUSD -> TRX/USD
   *   SUIUSD -> SUI/USD
   *   LDOUSD -> LDO/USD
   *   STXUSD -> STX/USD
   */
  private convertInternalToWsFormat(symbol: string): string | null {
    if (!symbol || symbol.includes('/')) return null;
    
    // Known quote currencies at the end of Kraken symbols
    const quoteCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'JPY', 'CHF', 'AUD', 'USDC', 'USDT'];
    
    for (const quote of quoteCurrencies) {
      if (symbol.endsWith(quote) || symbol.endsWith(`Z${quote}`)) {
        let base = symbol.endsWith(`Z${quote}`) 
          ? symbol.slice(0, -quote.length - 1)  // Remove ZXXX
          : symbol.slice(0, -quote.length);      // Remove XXX
        
        // Handle Kraken's X-prefix convention (XXRP = XRP, XXBT = XBT/BTC)
        if (base.startsWith('X') && base.length > 3) {
          base = base.slice(1);
        }
        
        // Handle Z-prefix quote currencies (ZUSD, ZEUR, etc.)
        const cleanQuote = quote;
        
        // Construct WS format
        const wsFormat = `${base}/${cleanQuote}`;
        return wsFormat;
      }
    }
    
    return null;
  }

  /**
   * I7-MAP-FIX: Map incoming Kraken WS pair to internal symbol
   * Uses the enhanced resolver as PRIMARY source of truth.
   */
  private mapKrakenPairToInternalSymbol(krakenPair: string): string | null {
    // B-PRICE-FEED-TRUTH I3 (#1047): one guard for all seven call sites (each already handles null). A non-string or
    // empty pair reached the resolver's `toUpperCase()` and threw, dropping the whole message. The first of each kind is
    // logged; every one is counted in `unmappedTicks` under `badpair:<kind>`, which `getUnmappedTicks()` already serves to
    // the gap report (Langston Step-4 C1: a counter with no reader is the silent miss this guard must not become).
    if (typeof krakenPair !== 'string' || krakenPair.trim() === '') {
      const kind = krakenPair === null ? 'null' : typeof krakenPair === 'string' ? 'empty' : typeof krakenPair;
      const key = `badpair:${kind}`;
      const existing = this.unmappedTicks.get(key) || { count: 0, lastSeen: 0 };
      this.unmappedTicks.set(key, { count: existing.count + 1, lastSeen: Date.now() });
      if (existing.count === 0) console.warn(`[1047][WS] pair lookup refused a ${kind} input (first of its kind; later ones counted as ${key})`);
      return null;
    }
    // I7-MAP-FIX: PRIORITY 1 - Use new resolver's mapKrakenPairToInternal
    const fromResolver = mapKrakenPairToInternal(krakenPair);
    if (fromResolver) {
      return fromResolver;
    }

    // I7-MAP-FIX: PRIORITY 2 - Try static map by WS pair
    const i7Mapping = resolveByKrakenWsPair(krakenPair);
    if (i7Mapping) {
      return i7Mapping.internalSymbol;
    }

    // I7-MAP-FIX: PRIORITY 3 - Try metadata service pairId (DB format like XXRPZUSD)
    const pairId = krakenPairMetadataService.getPairId(krakenPair);
    if (pairId) {
      const normalized = normalizeToInternalSymbol(pairId);
      return normalized;
    }

    // I7-MAP-FIX: PRIORITY 4 - Try metadata service altname format (like XRPUSD)
    const internalFromMetadata = krakenPairMetadataService.getInternalSymbol(krakenPair);
    if (internalFromMetadata) {
      const normalized = normalizeToInternalSymbol(internalFromMetadata);
      return normalized;
    }

    // I7-MAP-FIX: PRIORITY 5 - Legacy fallback for safety
    const legacy = this.krakenToNormalSymbol(krakenPair);
    if (legacy) {
      return legacy;
    }

    // I7-MAP-FIX: Symbol is completely unmappable - log warning
    console.warn(`[I7-MAP-FIX][UNMAPPED_TICK] kraken_ws_pair=${krakenPair} reason="no valid reverse mapping"`);
    this.unrecognizedSymbols.add(krakenPair);
    
    return null;
  }

  /**
   * Legacy method for basic Kraken pair to normal symbol conversion
   * Only used as fallback when metadata service fails
   */
  private krakenToNormalSymbol(krakenPair: string): string {
    const pair = krakenPair.replace('XBT', 'BTC');
    
    if (!pair.includes('/')) {
      if (pair.endsWith('USD')) {
        const base = pair.slice(0, -3);
        return `${base}/USD`;
      }
      if (pair.endsWith('EUR')) {
        const base = pair.slice(0, -3);
        return `${base}/EUR`;
      }
    }
    
    return pair;
  }

  isHealthy(): boolean {
    if (!this.isConnected) return false;
    
    const now = Date.now();
    const timeSinceLastPong = now - this.lastPongTime;
    
    return timeSinceLastPong < this.HEARTBEAT_INTERVAL_MS * 2;
  }

  getSubscribedSymbols(): string[] {
    return Array.from(this.subscribedSymbols);
  }

  getStaleSymbols(): string[] {
    const now = Date.now();
    const stale: string[] = [];
    
    this.symbolStats.forEach((stats, symbol) => {
      if (now - stats.lastUpdate > this.STALE_THRESHOLD_MS) {
        stale.push(symbol);
      }
    });
    
    return stale;
  }

  /**
   * Phase 8.8.3: Get symbols that failed normalization
   */
  getUnrecognizedSymbols(): string[] {
    return Array.from(this.unrecognizedSymbols);
  }

  /**
   * Phase 8.8.3: Clear unrecognized symbols (for fresh start)
   */
  clearUnrecognizedSymbols(): void {
    this.unrecognizedSymbols.clear();
  }

  getDiagnostics(): {
    wsConnected: boolean;
    subscribedSymbols: string[];
    unrecognizedSymbols: string[];
    lastUpdateBySymbol: Record<string, string>;
    averageIntervalMs: number;
    maxIntervalMs: number;
    minIntervalMs: number;
    staleSymbols: string[];
    cacheSize: number;
    cacheTTL: number;
    reconnectAttempts: number;
    lastPongAgeMs: number;
  } {
    const now = Date.now();
    const lastUpdateBySymbol: Record<string, string> = {};
    let allIntervals: number[] = [];
    
    this.symbolStats.forEach((stats, symbol) => {
      lastUpdateBySymbol[symbol] = new Date(stats.lastUpdate).toISOString();
      allIntervals = allIntervals.concat(stats.intervals.filter(i => i > 0));
    });
    
    const avgInterval = allIntervals.length > 0
      ? allIntervals.reduce((a, b) => a + b, 0) / allIntervals.length
      : 0;
    const maxInterval = allIntervals.length > 0 ? Math.max(...allIntervals) : 0;
    const minInterval = allIntervals.length > 0 ? Math.min(...allIntervals) : 0;
    
    return {
      wsConnected: this.isConnected,
      subscribedSymbols: Array.from(this.subscribedSymbols),
      unrecognizedSymbols: Array.from(this.unrecognizedSymbols),
      lastUpdateBySymbol,
      averageIntervalMs: Math.round(avgInterval),
      maxIntervalMs: maxInterval,
      minIntervalMs: minInterval,
      staleSymbols: this.getStaleSymbols(),
      cacheSize: this.symbolStats.size,
      cacheTTL: 1000,
      reconnectAttempts: this.reconnectAttempts,
      lastPongAgeMs: now - this.lastPongTime
    };
  }

  getPriceLogs(): PriceTickLog[] {
    return [...this.priceTickLogs];
  }

  /**
   * Phase 8.8.3-I4 B2: Get per-symbol timing stats for diagnostics
   */
  getPerSymbolTimingStats(): PerSymbolTimingStats[] {
    const now = Date.now();
    const stats: PerSymbolTimingStats[] = [];
    
    this.symbolStats.forEach((symbolStats, symbol) => {
      // Calculate ticks per minute from intervals
      const timeWindowMs = now - symbolStats.firstUpdate;
      const timeWindowMinutes = timeWindowMs / 60000;
      const ticksPerMinute = timeWindowMinutes > 0 ? symbolStats.updateCount / timeWindowMinutes : 0;
      
      stats.push({
        symbol,
        lastTickTime: new Date(symbolStats.lastUpdate).toISOString(),
        lastTickAgeMs: now - symbolStats.lastUpdate,
        ticksPerMinute: Math.round(ticksPerMinute * 10) / 10, // Round to 1 decimal
        source: 'kraken_ws',
        updateCount: symbolStats.updateCount
      });
    });
    
    return stats;
  }

  /**
   * Phase 8.8.3-I4 B4: Log price tick health for open positions
   * Call this with a list of open position symbols to log their tick health
   * B-SYMBOL-CLASS-IDENTITY G5b (b) fold-in (the eighth door): takes only symbols this feed ACCEPTED for its own class
   * (splitByCarriedClass), so an xStock on a coin's ticker can never be reported with the coin's tick stats.
   */
  logPriceTickHealth(openPositionSymbols: ReadonlyArray<FeedCarriedSymbol>): void {
    const now = Date.now();
    const healthEntries: Array<{
      symbol: string;
      lastTickAgeMs: number;
      ticksPerMinute: number;
      source: string;
    }> = [];
    
    for (const symbol of openPositionSymbols) {
      const stats = this.symbolStats.get(symbol);
      if (stats) {
        const timeWindowMs = now - stats.firstUpdate;
        const timeWindowMinutes = timeWindowMs / 60000;
        const ticksPerMinute = timeWindowMinutes > 0 ? stats.updateCount / timeWindowMinutes : 0;
        
        healthEntries.push({
          symbol,
          lastTickAgeMs: now - stats.lastUpdate,
          ticksPerMinute: Math.round(ticksPerMinute * 10) / 10,
          source: 'kraken_ws'
        });
      } else {
        // Symbol not in stats - no ticks received
        healthEntries.push({
          symbol,
          lastTickAgeMs: -1, // No data
          ticksPerMinute: 0,
          source: 'not_subscribed'
        });
      }
    }
    
    // Log aggregate stats
    const validEntries = healthEntries.filter(e => e.lastTickAgeMs >= 0);
    if (validEntries.length > 0) {
      const ages = validEntries.map(e => e.lastTickAgeMs);
      const minAge = Math.min(...ages);
      const maxAge = Math.max(...ages);
      const avgAge = ages.reduce((a, b) => a + b, 0) / ages.length;
      
      console.log(`[8.8.3-I4][PRICE_TICK_HEALTH] Open positions: ${openPositionSymbols.length}, ` +
        `min/avg/max lastTickAgeMs: ${minAge}/${Math.round(avgAge)}/${maxAge}`);
      
      // Log individual entries if any are stale (> 3 seconds)
      const staleEntries = validEntries.filter(e => e.lastTickAgeMs > 3000);
      if (staleEntries.length > 0) {
        console.warn(`[8.8.3-I4][PRICE_TICK_HEALTH][STALE] ${staleEntries.length} symbols with stale ticks:`, 
          staleEntries.map(e => `${e.symbol}=${e.lastTickAgeMs}ms`).join(', '));
      }
    } else if (openPositionSymbols.length > 0) {
      console.warn(`[8.8.3-I4][PRICE_TICK_HEALTH] No tick data for ${openPositionSymbols.length} open positions`);
    }
  }

  /**
   * Phase 8.8.3-I4 B4: Start periodic 60-second price tick health logging
   * @param openPositionSymbolsProvider Function that returns current open position symbols (sync or async)
   */
  startPriceTickHealthLogging(openPositionSymbolsProvider: () => ReadonlyArray<FeedCarriedSymbol> | Promise<ReadonlyArray<FeedCarriedSymbol>>): void {
    if (this.priceTickHealthInterval) {
      console.log('[8.8.3-I4][PRICE_TICK_HEALTH] Already running, skipping start');
      return;
    }
    
    this.openPositionSymbolsProvider = openPositionSymbolsProvider;
    console.log('[8.8.3-I4][PRICE_TICK_HEALTH] Starting 60-second periodic health logging');
    
    this.priceTickHealthInterval = setInterval(async () => {
      if (this.openPositionSymbolsProvider) {
        try {
          const symbols = await this.openPositionSymbolsProvider();
          if (symbols.length > 0) {
            this.logPriceTickHealth(symbols);
          } else {
            console.log('[8.8.3-I4][PRICE_TICK_HEALTH] No open positions to monitor');
          }
        } catch (error) {
          console.error('[8.8.3-I4][PRICE_TICK_HEALTH] Error getting open positions:', error);
        }
      }
    }, 60000); // 60 seconds
  }

  /**
   * Phase 8.8.3-I4 B4: Stop periodic price tick health logging
   */
  stopPriceTickHealthLogging(): void {
    if (this.priceTickHealthInterval) {
      clearInterval(this.priceTickHealthInterval);
      this.priceTickHealthInterval = null;
      this.openPositionSymbolsProvider = null;
      console.log('[8.8.3-I4][PRICE_TICK_HEALTH] Stopped periodic health logging');
    }
  }

  /**
   * Phase 8.8.3-I8E: Get WS health data for all subscribed symbols
   * Returns detailed health status per symbol for diagnostic endpoint
   */
  getI8EWsHealth(): Array<{
    symbol: string;
    subscribed: boolean;
    lastTickAt: string | null;
    ageMs: number | null;
    isLowVolume: boolean;
    isStale: boolean;
    ticksPerMinute: number;
    classification: string;
  }> {
    const now = Date.now();
    const healthData: Array<{
      symbol: string;
      subscribed: boolean;
      lastTickAt: string | null;
      ageMs: number | null;
      isLowVolume: boolean;
      isStale: boolean;
      ticksPerMinute: number;
      classification: string;
    }> = [];
    
    // Get all subscribed symbols
    for (const symbol of this.subscribedSymbols) {
      const stats = this.symbolStats.get(symbol);
      const ageMs = stats ? now - stats.lastUpdate : null;
      
      // Phase 8.8.3-I8E classification thresholds
      const isLowVolume = ageMs !== null && ageMs > this.I8E_LOW_VOLUME_MIN_MS && ageMs <= this.I8E_LOW_VOLUME_MAX_MS;
      const isStale = ageMs !== null && ageMs > this.I8C_STALE_THRESHOLD_MS;
      
      // Classification
      let classification = 'healthy';
      if (ageMs === null) {
        classification = 'no_ticks_yet';
      } else if (isStale) {
        classification = 'stale';
      } else if (isLowVolume) {
        classification = 'low_volume';
      } else if (ageMs <= 2000) {
        classification = 'healthy';
      } else {
        classification = 'warming_up';
      }
      
      // Calculate ticks per minute
      let ticksPerMinute = 0;
      if (stats) {
        const timeWindowMs = now - stats.firstUpdate;
        const timeWindowMinutes = timeWindowMs / 60000;
        ticksPerMinute = timeWindowMinutes > 0 ? Math.round((stats.updateCount / timeWindowMinutes) * 10) / 10 : 0;
      }
      
      healthData.push({
        symbol,
        subscribed: true,
        lastTickAt: stats ? new Date(stats.lastUpdate).toISOString() : null,
        ageMs,
        isLowVolume,
        isStale,
        ticksPerMinute,
        classification
      });
    }
    
    return healthData;
  }

  getStatus() {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      subscribedCount: this.subscribedSymbols.size,
      pendingCount: this.pendingSubscriptions.size,
      reconnectAttempts: this.reconnectAttempts,
      reconnectsCompleted: this.reconnectsCompleted,
      healthy: this.isHealthy()
    };
  }

  /**
   * Phase 8.8.3-I9: Get frequency info for a specific symbol
   * Returns source (WS/REST) and frequency bucket (High/Medium/Low/Very Low)
   * 
   * Buckets based on avg tick interval:
   * - High: < 3 seconds
   * - Medium: 3-10 seconds
   * - Low: 10-30 seconds
   * - Very Low: > 30 seconds or unknown
   */
  getSymbolFrequencyInfo(symbol: string): { source: 'WS' | 'REST' | 'Unknown'; frequency: 'High' | 'Medium' | 'Low' | 'Very Low'; avgIntervalMs: number } {
    const stats = this.symbolStats.get(symbol);
    const now = Date.now();
    
    // No stats available - return defaults
    if (!stats || stats.updateCount === 0) {
      return { source: 'REST', frequency: 'Very Low', avgIntervalMs: -1 };
    }
    
    const tickAgeMs = now - stats.lastUpdate;
    const timeWindowMs = now - stats.firstUpdate;
    
    // Guard: need at least 10 seconds of data and 2+ ticks to calculate meaningful interval
    if (timeWindowMs < 10000 || stats.updateCount < 2) {
      // Not enough data yet - classify based on tick age
      const source: 'WS' | 'REST' = tickAgeMs < 25000 ? 'WS' : 'REST';
      return { source, frequency: 'Very Low', avgIntervalMs: -1 };
    }
    
    // Calculate average interval between ticks
    // For N ticks over T time, avg interval = T / (N-1)
    const avgIntervalMs = timeWindowMs / (stats.updateCount - 1);
    
    // Determine source: if last tick was recent (< 25s), it's WebSocket; otherwise REST fallback
    const source: 'WS' | 'REST' = tickAgeMs < 25000 ? 'WS' : 'REST';
    
    // Frequency buckets:
    // < 3 sec avg interval = High (very active trading pair)
    // 3-10 sec = Medium
    // 10-30 sec = Low
    // > 30 sec = Very Low (REST fallback expected)
    let frequency: 'High' | 'Medium' | 'Low' | 'Very Low';
    if (avgIntervalMs < 3000) {
      frequency = 'High';
    } else if (avgIntervalMs < 10000) {
      frequency = 'Medium';
    } else if (avgIntervalMs < 30000) {
      frequency = 'Low';
    } else {
      frequency = 'Very Low';
    }
    
    return { source, frequency, avgIntervalMs: Math.round(avgIntervalMs) };
  }

  /**
   * Phase 8.8.3-B7.A: Clear all subscriptions for hard reset
   * Used during paper simulation reset to prevent stale price updates
   */
  clearAllSubscriptions(): void {
    this.obj5?.localAction('subscription_reset');
    this.subscriptionResetGeneration++;
    const prevSubscribed = this.subscribedSymbols.size;
    const prevPending = this.pendingSubscriptions.size;
    const prevStats = this.symbolStats.size;
    const prevTickLogs = this.priceTickLogs.length;
    
    console.log(`[WEBSOCKET][RESET] Starting clear - subscribed=${prevSubscribed}, pending=${prevPending}, stats=${prevStats}, tickLogs=${prevTickLogs}`);

    const resetSymbols = new Set([
      ...this.subscribedSymbols, ...this.pendingSubscriptions, ...this.subscriptionIntent.keys(),
      ...this.subscriptionRequests.keys(), ...this.bookResyncInFlight.keys(), ...this.bookTrust.keys(),
    ].map(normalizeToInternalSymbol));
    for (const request of this.pendingBookSubscribes.values()) {
      for (const symbol of request.symbols) resetSymbols.add(symbol);
    }
    this.withdrawBookRecoveryDemand([...resetSymbols]);
    
    if (this.isConnected && this.subscribedSymbols.size > 0) {
      const symbols = Array.from(this.subscribedSymbols);
      this.unsubscribeFromSymbols(symbols);
      console.log(`[WEBSOCKET][RESET] Unsubscribed from ${symbols.length} symbols`);
    }
    
    this.subscribedSymbols.clear();
    this.pendingSubscriptions.clear();
    this.subscriptionRequests.clear();
    this.subscriptionIntent.clear(); // #1222 OBJ-5: a full reset wants nothing restored
    this.symbolStats.clear();
    this.priceTickLogs = [];
    
    console.log(`[WEBSOCKET][RESET] Cleared all subscriptions - symbolStats, pending subscriptions, price tick logs`);
  }

  /**
   * Get subscription stats for verification
   */
  getSubscriptionStats(): { subscribedSymbols: number; pendingSubscriptions: number; symbolStats: number; priceTickLogs: number } {
    return {
      subscribedSymbols: this.subscribedSymbols.size,
      pendingSubscriptions: this.pendingSubscriptions.size,
      symbolStats: this.symbolStats.size,
      priceTickLogs: this.priceTickLogs.length
    };
  }

  /**
   * Phase 8.8.3-I7-WS-A: Get diagnostic subscription map for all active positions
   * Returns detailed mapping information for diagnostic endpoint
   */
  async getI7SubscriptionMap(activePositionSymbols: ReadonlyArray<FeedCarriedSymbol>): Promise<Array<{
    internal: string;
    kraken_ws: string;
    kraken_rest: string;
    subscribed: boolean;
    pending: boolean;
    first_tick_received: boolean;
    acked: boolean;
    subscription_status: 'subscribed' | 'pending' | 'never_requested';
  }>> {
    // Import resolver functions dynamically to avoid circular deps (ESM compatible)
    const { getKrakenWsPair, getKrakenRestPair } = await import('../../markets/kraken-symbol-resolver.js');
    
    return activePositionSymbols.map(internalSymbol => {
      const normalizedInternal = normalizeToInternalSymbol(internalSymbol);
      const krakenWsPair = getKrakenWsPair(normalizedInternal) || 'unknown';
      const krakenRestPair = getKrakenRestPair(normalizedInternal) || 'unknown';
      const isSubscribed = this.subscribedSymbols.has(normalizedInternal);
      const isPending = this.pendingSubscriptions.has(normalizedInternal);
      const hasRequest = this.subscriptionRequests.has(normalizedInternal);
      const hasFirstTick = this.firstTickReceived.has(normalizedInternal);
      const ackInfo = this.subscriptionAcks.get(normalizedInternal);
      
      // Determine subscription status for gap analysis
      let subscription_status: 'subscribed' | 'pending' | 'never_requested';
      if (isSubscribed) {
        subscription_status = 'subscribed';
      } else if (isPending || hasRequest) {
        subscription_status = 'pending';
      } else {
        subscription_status = 'never_requested';
      }
      
      return {
        internal: normalizedInternal,
        kraken_ws: krakenWsPair,
        kraken_rest: krakenRestPair,
        subscribed: isSubscribed,
        pending: isPending,
        first_tick_received: hasFirstTick,
        acked: ackInfo?.acked || false,
        subscription_status
      };
    });
  }

  /**
   * Phase 8.8.3-I7-WS-A: Get list of symbols that received first tick
   */
  getFirstTickReceivedSymbols(): string[] {
    return Array.from(this.firstTickReceived);
  }

  /**
   * Phase 8.8.3-I7-WS-A: Get unmapped tick events for gap reporting
   * B-PRICE-FEED-TRUTH I3 (#1047): THREE keyspaces share this map, so an entry is NOT always a distinct pair — a bare key
   * is a ticker miss for that pair, `book:<pair>` a book-update miss, `badpair:<kind>` a refused non-string/empty input.
   * Count distinct pairs by key prefix, never by entry count (Langston Step-4 R2b).
   */
  getUnmappedTicks(): Array<{ pair: string; count: number; lastSeen: string }> {
    return Array.from(this.unmappedTicks.entries()).map(([pair, data]) => ({
      pair,
      count: data.count,
      lastSeen: new Date(data.lastSeen).toISOString()
    }));
  }

  /**
   * Phase 8.8.3-I7-WS-A: Clear first tick tracking (for fresh diagnostic runs)
   */
  clearFirstTickTracking(): void {
    this.obj5?.localAction('first_tick_tracking_reset');
    this.firstTickReceived.clear();
    this.subscriptionAcks.clear();
    this.subscriptionRequests.clear();
    this.unmappedTicks.clear();
    console.log('[I7-WS-A][RESET] Cleared first tick tracking for fresh diagnostic run');
  }

  /**
   * Phase 8.8.3-I7-WS-F (F1): Audit WebSocket coverage for active symbols
   * Verifies: internal symbol → canonical map → Kraken WS pair → subscription request → subscription ACK
   */
  async auditWebSocketCoverage(activeSymbols: ReadonlyArray<FeedCarriedSymbol>): Promise<{
    symbol: string;
    coverage_status: 'subscribed' | 'pending' | 'missing' | 'unmappable';
    kraken_ws_pair: string | null;
    has_ack: boolean;
    has_ticks: boolean;
    last_tick_age_ms: number | null;
    pair_resolve_error: string | null;
  }[]> {
    const { getKrakenWsPair } = await import('../../markets/kraken-symbol-resolver.js');
    const now = Date.now();
    
    return activeSymbols.map(symbol => {
      const normalizedInternal = normalizeToInternalSymbol(symbol);
      let krakenWsPair: string | null = null;
      let pairResolveError: string | null = null;
      
      try {
        krakenWsPair = getKrakenWsPair(normalizedInternal);
        if (krakenWsPair === normalizedInternal) {
          krakenWsPair = this.normalToKrakenSymbol(normalizedInternal);
        }
      } catch (err: any) {
        pairResolveError = err.message || 'Unknown error resolving pair';
      }
      
      const isSubscribed = this.subscribedSymbols.has(normalizedInternal);
      const isPending = this.pendingSubscriptions.has(normalizedInternal);
      const hasRequest = this.subscriptionRequests.has(normalizedInternal);
      const ackInfo = this.subscriptionAcks.get(normalizedInternal);
      const hasFirstTick = this.firstTickReceived.has(normalizedInternal);
      const stats = this.symbolStats.get(normalizedInternal);
      const lastTickAgeMs = stats ? now - stats.lastUpdate : null;
      
      let coverageStatus: 'subscribed' | 'pending' | 'missing' | 'unmappable';
      if (!krakenWsPair) {
        coverageStatus = 'unmappable';
      } else if (isSubscribed) {
        coverageStatus = 'subscribed';
      } else if (isPending || hasRequest) {
        coverageStatus = 'pending';
      } else {
        coverageStatus = 'missing';
      }
      
      console.log(`[I7-WS-F][COVERAGE_AUDIT] symbol=${normalizedInternal} status=${coverageStatus} ws_pair=${krakenWsPair || 'null'}`);
      
      return {
        symbol: normalizedInternal,
        coverage_status: coverageStatus,
        kraken_ws_pair: krakenWsPair,
        has_ack: ackInfo?.acked || false,
        has_ticks: hasFirstTick,
        last_tick_age_ms: lastTickAgeMs,
        pair_resolve_error: pairResolveError
      };
    });
  }

  /**
   * Phase 8.8.3-I7-WS-F (F2): Automatically subscribe to missing symbols
   * Derives Kraken pair and subscribes dynamically for symbols with coverage gaps
   */
  async autoSubscribeMissingSymbols(positions: ReadonlyArray<ClassedSymbol>, parentWork?: Obj5Work): Promise<{
    attempted: string[];
    subscribed: string[];
    failed: string[];
    unmappable: string[];
    refused: string[];
  }> {
    // B-SYMBOL-CLASS-IDENTITY P13 follow-on (G5b FINDING-1): this door used to take bare symbols, so an xStock open
    // position on a coin's ticker (DASH/USD) came back 'missing' and was wire-subscribed as the coin. Each entry now
    // carries its stored class; only the class this feed carries reaches the audit or the wire.
    const { carried: activeSymbols, refused } = this.splitByCarriedClass('coverage', positions);
    const work = parentWork ?? this.obj5?.begin('coverage');
    let coverageAudit: Awaited<ReturnType<KrakenWebSocketAdapter['auditWebSocketCoverage']>>;
    try {
      coverageAudit = await this.auditWebSocketCoverage(activeSymbols);
      if (this.obj5 && coverageAudit.some(row => row.coverage_status === 'missing' && row.kraken_ws_pair)) {
        this.obj5.beforeEffect(work);
      }
    } finally {
      if (!parentWork) this.obj5?.end(work);
    }
    const missingSymbols = coverageAudit.filter(a => a.coverage_status === 'missing');
    const unmappableSymbols = coverageAudit.filter(a => a.coverage_status === 'unmappable');
    
    const attempted: string[] = [];
    const subscribed: string[] = [];
    const failed: string[] = [];
    const unmappable = unmappableSymbols.map(u => u.symbol);
    
    for (const audit of missingSymbols) {
      if (!audit.kraken_ws_pair) {
        failed.push(audit.symbol);
        continue;
      }
      
      attempted.push(audit.symbol);
      console.log(`[I7-WS-F][AUTO_SUBSCRIBE] symbol=${audit.symbol} kraken_ws_pair=${audit.kraken_ws_pair}`);
      
      try {
        subscribed.push(...this.refreshSubscriptions([audit.symbol]));
      } catch (err: any) {
        console.error(`[I7-WS-F][AUTO_SUBSCRIBE_FAIL] symbol=${audit.symbol} error=${err.message}`);
        failed.push(audit.symbol);
      }
    }
    
    console.log(`[I7-WS-F][AUTO_SUBSCRIBE_SUMMARY] attempted=${attempted.length} subscribed=${subscribed.length} failed=${failed.length} unmappable=${unmappable.length}`);
    
    return { attempted, subscribed, failed, unmappable, refused };
  }

  /**
   * B-SYMBOL-CLASS-IDENTITY P13 follow-on (G5b FINDING-1): split position entries into the symbols this feed carries and
   * the ones it refuses, by each entry's STORED class (never re-resolved from the ticker, which is ambiguous on a shared
   * ticker). Every refusal goes through carriesClass, so it is counted and warned like any other intent refusal. Order
   * kept, duplicates dropped. Public so a route that subscribes directly applies the same rule.
   */
  splitByCarriedClass(op: string, positions: ReadonlyArray<ClassedSymbol>): { carried: FeedCarriedSymbol[]; refused: string[] } {
    const carried: FeedCarriedSymbol[] = [];
    const refused: string[] = [];
    for (const p of positions) {
      if (this.carriesClass(op, p.assetClass, p.symbol)) {
        // the brand's ONE minting site: reached only after carriesClass accepted this entry's stored class
        if (!carried.includes(p.symbol as FeedCarriedSymbol)) carried.push(p.symbol as FeedCarriedSymbol);
      } else if (!refused.includes(p.symbol)) {
        refused.push(p.symbol);
      }
    }
    return { carried, refused };
  }

  /**
   * Phase 8.8.3-I7-WS-F (F4): Start subscription health monitoring
   * Detects ACK timeouts and no-tick situations
   */
  startSubscriptionHealthMonitoring(): void {
    if (this.subscriptionHealthInterval) {
      console.log('[I7-WS-F][HEALTH_MONITOR] Already running, skipping start');
      return;
    }
    
    console.log('[I7-WS-F][HEALTH_MONITOR] Starting subscription health monitoring');
    
    this.subscriptionHealthInterval = setInterval(() => {
      const now = Date.now();
      
      // Check for ACK timeouts (pending > 5 seconds)
      this.subscriptionRequests.forEach((request, symbol) => {
        const ackInfo = this.subscriptionAcks.get(symbol);
        if (!ackInfo || !ackInfo.acked) {
          const pendingDuration = now - request.timestamp;
          if (pendingDuration > this.ACK_TIMEOUT_MS) {
            console.warn(`[I7-WS-F][ACK_TIMEOUT] symbol=${symbol} kraken_ws_pair=${request.krakenWsPair} pending_ms=${pendingDuration}`);
          }
        }
      });
      
      // Check for no-tick situations (subscribed but no tick after 10 seconds)
      this.subscribedSymbols.forEach(symbol => {
        const ackInfo = this.subscriptionAcks.get(symbol);
        const hasFirstTick = this.firstTickReceived.has(symbol);
        
        if (ackInfo?.acked && !hasFirstTick) {
          const timeSinceAck = now - ackInfo.timestamp;
          if (timeSinceAck > this.NO_TICK_TIMEOUT_MS) {
            console.warn(`[I7-WS-F][NO_TICK] symbol=${symbol} time_since_ack_ms=${timeSinceAck}`);
          }
        }
      });
    }, 5000); // Check every 5 seconds
  }

  /**
   * Phase 8.8.3-I7-WS-F (F4): Stop subscription health monitoring
   */
  stopSubscriptionHealthMonitoring(): void {
    if (this.subscriptionHealthInterval) {
      clearInterval(this.subscriptionHealthInterval);
      this.subscriptionHealthInterval = null;
      console.log('[I7-WS-F][HEALTH_MONITOR] Stopped subscription health monitoring');
    }
  }

  /**
   * Phase 8.8.3-I7-WS-F (F5): Validate symbol map integrity
   * Detects symbols where internal symbol exists but Kraken pair mapping is missing
   */
  async validateSymbolMapIntegrity(activeSymbols: ReadonlyArray<FeedCarriedSymbol>): Promise<{
    total: number;
    valid: number;
    missing_ws_mapping: string[];
    format_mismatches: Array<{ symbol: string; expected: string; actual: string }>;
  }> {
    const { getKrakenWsPair, resolveByInternalSymbol } = await import('../../markets/kraken-symbol-resolver.js');
    
    const missingWsMapping: string[] = [];
    const formatMismatches: Array<{ symbol: string; expected: string; actual: string }> = [];
    let validCount = 0;
    
    for (const symbol of activeSymbols) {
      const normalized = normalizeToInternalSymbol(symbol);
      const mapping = resolveByInternalSymbol(normalized);
      
      if (!mapping) {
        missingWsMapping.push(normalized);
        console.log(`[I7-WS-F][MAP_VALIDATION] symbol=${normalized} status=missing_mapping`);
        continue;
      }
      
      const wsPair = getKrakenWsPair(normalized);
      if (wsPair !== mapping.krakenWsPair) {
        formatMismatches.push({
          symbol: normalized,
          expected: mapping.krakenWsPair,
          actual: wsPair
        });
        console.log(`[I7-WS-F][MAP_VALIDATION] symbol=${normalized} status=mismatch expected=${mapping.krakenWsPair} actual=${wsPair}`);
        continue;
      }
      
      validCount++;
    }
    
    console.log(`[I7-WS-F][MAP_VALIDATION_SUMMARY] total=${activeSymbols.length} valid=${validCount} missing=${missingWsMapping.length} mismatches=${formatMismatches.length}`);
    
    return {
      total: activeSymbols.length,
      valid: validCount,
      missing_ws_mapping: missingWsMapping,
      format_mismatches: formatMismatches
    };
  }

  /**
   * Phase 8.8.3-I7-WS-F (F3): Get enhanced subscription map with coverage_status
   */
  async getI7CoverageMap(activePositionSymbols: ReadonlyArray<FeedCarriedSymbol>): Promise<Array<{
    internal: string;
    kraken_ws: string;
    kraken_rest: string;
    coverage_status: 'subscribed' | 'pending' | 'missing' | 'unmappable';
    subscribed: boolean;
    pending: boolean;
    first_tick_received: boolean;
    acked: boolean;
    last_tick_age_ms: number | null;
    pair_resolve_error: string | null;
  }>> {
    const { getKrakenWsPair, getKrakenRestPair } = await import('../../markets/kraken-symbol-resolver.js');
    const now = Date.now();
    
    return activePositionSymbols.map(internalSymbol => {
      const normalizedInternal = normalizeToInternalSymbol(internalSymbol);
      let krakenWsPair: string = 'unknown';
      let krakenRestPair: string = 'unknown';
      let pairResolveError: string | null = null;
      
      try {
        krakenWsPair = getKrakenWsPair(normalizedInternal) || 'unknown';
        krakenRestPair = getKrakenRestPair(normalizedInternal) || 'unknown';
        
        if (krakenWsPair === normalizedInternal || krakenWsPair === 'unknown') {
          const fallback = this.normalToKrakenSymbol(normalizedInternal);
          if (fallback) krakenWsPair = fallback;
        }
      } catch (err: any) {
        pairResolveError = err.message || 'Unknown error';
      }
      
      const isSubscribed = this.subscribedSymbols.has(normalizedInternal);
      const isPending = this.pendingSubscriptions.has(normalizedInternal);
      const hasRequest = this.subscriptionRequests.has(normalizedInternal);
      const hasFirstTick = this.firstTickReceived.has(normalizedInternal);
      const ackInfo = this.subscriptionAcks.get(normalizedInternal);
      const stats = this.symbolStats.get(normalizedInternal);
      const lastTickAgeMs = stats ? now - stats.lastUpdate : null;
      
      // I7-MAP-FIX: Use isMappable for accurate coverage status
      const symbolIsMappable = isMappable(normalizedInternal);
      
      let coverageStatus: 'subscribed' | 'pending' | 'missing' | 'unmappable';
      if (!symbolIsMappable || krakenWsPair === 'unknown') {
        coverageStatus = 'unmappable';
      } else if (isSubscribed) {
        coverageStatus = 'subscribed';
      } else if (isPending || hasRequest) {
        coverageStatus = 'pending';
      } else {
        coverageStatus = 'missing';
      }
      
      return {
        internal: normalizedInternal,
        kraken_ws: krakenWsPair,
        kraken_rest: krakenRestPair,
        coverage_status: coverageStatus,
        subscribed: isSubscribed,
        pending: isPending,
        first_tick_received: hasFirstTick,
        acked: ackInfo?.acked || false,
        last_tick_age_ms: lastTickAgeMs,
        pair_resolve_error: pairResolveError
      };
    });
  }

  /**
   * Phase 8.8.3-I7-WS-F: Get subscription health status
   */
  getSubscriptionHealthStatus(): {
    ack_timeouts: Array<{ symbol: string; kraken_ws_pair: string; pending_ms: number }>;
    no_tick_symbols: Array<{ symbol: string; time_since_ack_ms: number }>;
  } {
    const now = Date.now();
    const ackTimeouts: Array<{ symbol: string; kraken_ws_pair: string; pending_ms: number }> = [];
    const noTickSymbols: Array<{ symbol: string; time_since_ack_ms: number }> = [];
    
    this.subscriptionRequests.forEach((request, symbol) => {
      const ackInfo = this.subscriptionAcks.get(symbol);
      if (!ackInfo || !ackInfo.acked) {
        const pendingDuration = now - request.timestamp;
        if (pendingDuration > this.ACK_TIMEOUT_MS) {
          ackTimeouts.push({
            symbol,
            kraken_ws_pair: request.krakenWsPair,
            pending_ms: pendingDuration
          });
        }
      }
    });
    
    this.subscribedSymbols.forEach(symbol => {
      const ackInfo = this.subscriptionAcks.get(symbol);
      const hasFirstTick = this.firstTickReceived.has(symbol);
      
      if (ackInfo?.acked && !hasFirstTick) {
        const timeSinceAck = now - ackInfo.timestamp;
        if (timeSinceAck > this.NO_TICK_TIMEOUT_MS) {
          noTickSymbols.push({
            symbol,
            time_since_ack_ms: timeSinceAck
          });
        }
      }
    });
    
    return { ack_timeouts: ackTimeouts, no_tick_symbols: noTickSymbols };
  }

  // ===== Phase 8.8.3-I7-WS-G: Tick Frequency Stabilization =====

  /**
   * Phase 8.8.3-I7-WS-G (G1.1): Update tick frequency data for a symbol
   */
  private updateTickFrequency(symbol: string, intervalMs: number): void {
    const now = Date.now();
    let data = this.tickFrequencyData.get(symbol);
    
    if (!data) {
      data = {
        lastTickTimestamp: now,
        tickIntervals: [],
        frozenSince: null,
        classification: 'normal',
        correctionAttempts: [],
        isUnstable: false,
        currentChannel: 'ticker',
        bookRevertTimer: null
      };
      this.tickFrequencyData.set(symbol, data);
    }
    
    data.lastTickTimestamp = now;
    data.frozenSince = null; // Reset frozen since we got a tick
    
    if (intervalMs > 0) {
      data.tickIntervals.push(intervalMs);
      // Keep last 200 intervals for bucket averaging
      if (data.tickIntervals.length > 200) {
        data.tickIntervals.shift();
      }
      
      const avgInterval = this.calculateRollingAverage(data.tickIntervals, 30000, now);
      console.log(`[I7-WS-G][TICK_INTERVAL] symbol=${symbol} interval=${intervalMs}ms avg=${Math.round(avgInterval)}ms`);
    }
    
    // Update classification
    this.classifyTickFrequency(symbol);
  }

  /**
   * Phase 8.8.3-I7-WS-G (G1.2): Calculate rolling bucket average
   * @param intervals Array of tick intervals
   * @param windowMs Time window in milliseconds
   * @param now Current timestamp
   */
  private calculateRollingAverage(intervals: number[], windowMs: number, now: number): number {
    if (intervals.length === 0) return 0;
    
    // Use up to the last N intervals based on window
    const maxIntervals = Math.min(intervals.length, Math.ceil(windowMs / 1000));
    const recentIntervals = intervals.slice(-maxIntervals);
    
    if (recentIntervals.length === 0) return 0;
    return recentIntervals.reduce((a, b) => a + b, 0) / recentIntervals.length;
  }

  /**
   * Phase 8.8.3-I7-WS-G (G1.2): Get rolling bucket averages for a symbol
   */
  private getRollingAverages(symbol: string): { avg_30s: number; avg_60s: number; avg_180s: number } {
    const data = this.tickFrequencyData.get(symbol);
    if (!data || data.tickIntervals.length === 0) {
      return { avg_30s: 0, avg_60s: 0, avg_180s: 0 };
    }
    
    const now = Date.now();
    return {
      avg_30s: this.calculateRollingAverage(data.tickIntervals, 30000, now),
      avg_60s: this.calculateRollingAverage(data.tickIntervals, 60000, now),
      avg_180s: this.calculateRollingAverage(data.tickIntervals, 180000, now)
    };
  }

  /**
   * Phase 8.8.3-I7-WS-G (G1.3): Classify tick frequency for a symbol
   */
  private classifyTickFrequency(symbol: string): void {
    const data = this.tickFrequencyData.get(symbol);
    if (!data) return;
    
    const { avg_60s } = this.getRollingAverages(symbol);
    const now = Date.now();
    const timeSinceLastTick = now - data.lastTickTimestamp;
    
    let prevClassification = data.classification;
    
    // Check for frozen first
    if (timeSinceLastTick >= this.FROZEN_THRESHOLD_MS) {
      data.classification = 'frozen';
      if (data.frozenSince === null) {
        data.frozenSince = data.lastTickTimestamp;
      }
      console.log(`[I7-WS-G][FROZEN] symbol=${symbol} lastTick=${new Date(data.lastTickTimestamp).toISOString()}`);
    } else if (avg_60s >= this.VERY_SLOW_THRESHOLD_MS) {
      data.classification = 'very_slow';
      data.frozenSince = null;
      console.log(`[I7-WS-G][SLOW_TICK] symbol=${symbol} avg=${Math.round(avg_60s)}ms classification=very_slow`);
    } else if (avg_60s >= this.SLOW_THRESHOLD_MS) {
      data.classification = 'slow';
      data.frozenSince = null;
      console.log(`[I7-WS-G][SLOW_TICK] symbol=${symbol} avg=${Math.round(avg_60s)}ms classification=slow`);
    } else {
      data.classification = 'normal';
      data.frozenSince = null;
      
      // G3.2: If classification improved to normal, schedule book channel revert
      if (prevClassification !== 'normal' && data.currentChannel === 'book') {
        this.scheduleBookChannelRevert(symbol);
      }
    }
  }

  /**
   * Phase 8.8.3-I7-WS-G (G2.1): Trigger corrective action for slow/frozen symbols
   */
  private async triggerCorrectiveAction(symbol: string, reason: 'slow' | 'frozen'): Promise<void> {
    if (this.withdrawnBookDemand.has(normalizeToInternalSymbol(symbol))) return;
    const data = this.tickFrequencyData.get(symbol);
    if (!data || data.isUnstable) return;
    
    const now = Date.now();
    
    // Clean up old attempts outside the window
    data.correctionAttempts = data.correctionAttempts.filter(
      a => now - a.timestamp < this.CORRECTION_WINDOW_MS
    );
    
    // G2.3: Check if we've exceeded max attempts
    if (data.correctionAttempts.length >= this.MAX_CORRECTION_ATTEMPTS) {
      if (!data.isUnstable) {
        data.isUnstable = true;
        console.warn(`[I7-WS-G][UNSTABLE] symbol=${symbol} attempts=${data.correctionAttempts.length}`);
      }
      return;
    }
    
    // Record this attempt
    data.correctionAttempts.push({ timestamp: now });
    
    // G3.1: Check if we should switch to book channel for low-liquidity pairs
    const internalSymbol = normalizeToInternalSymbol(symbol);
    const shouldUseBook = this.KRAKEN_CHANNEL_HINTS.prefer_book.some(
      hint => internalSymbol.includes(hint.replace('/', ''))
    );
    
    if (shouldUseBook && data.currentChannel === 'ticker') {
      await this.switchToBookChannel(symbol);
    } else {
      // G2.1/G2.2: Re-subscribe to ticker for the affected symbol only
      console.log(`[I7-WS-G][RESUBSCRIBE] pair=${symbol} reason=${reason}`);
      this.refreshSubscriptions([symbol]);
    }
  }

  /**
   * Phase 8.8.3-I7-WS-G (G3.1): Switch to book channel for better tick frequency
   */
  private async switchToBookChannel(symbol: string): Promise<void> {
    const data = this.tickFrequencyData.get(symbol);
    if (!data) return;
    
    console.log(`[I7-WS-G][CHANNEL_SWITCH] symbol=${symbol} use=book depth=1`);
    // #507 / Langston BLOCKER-2: do NOT record depth from the REQUEST. Kraken REJECTS depth:1
    // ('Subscription depth not supported'), so the depth-10 stream keeps flowing; recording 1 here
    // would crush this symbol's book to one level per side indefinitely and starve the depth gate
    // and the close walk for exactly the illiquid pairs this path targets. Depth is recorded from
    // the subscribe ACK (result.depth) in handleSubscribeAck -- the depth Kraken GRANTED.
    
    // ⛔ #1220 plan 3: the raw book subscribe below bypasses `subscribeToSymbols`, so it is gated here too.
    if (!this.isBookTrusted(normalizeToInternalSymbol(symbol))) {
      console.warn(`[#1220][CHANNEL_SWITCH_REFUSED] ${symbol} book is not trusted — no book subscribe`);
      return;
    }

    // Get Kraken pair
    const krakenPair = this.normalToKrakenSymbol(symbol);
    if (!krakenPair || !this.isConnected || !this.ws) return;
    
    // B78.2: Subscribe to book channel with depth 1.
    // Pre-B78.2 used the Kraken WS v1 format ({event, pair, subscription}) which
    // the v2 endpoint (wss://ws.kraken.com/v2) silently rejects with "Method(s)
    // not found" since 2026-04-03 (RUNNING_ISSUES #76). Converted to v2 format:
    // {method, params:{channel,symbol,depth}} matching the working ticker/book
    // subscribe path at L1100-1117.
    const subscribeMessage = {
      method: 'subscribe',
      params: {
        channel: 'book',
        symbol: [krakenPair],
        depth: 1,
      },
    };
    
    try {
      this.bumpBookEpoch(normalizeToInternalSymbol(symbol)); // B-STALE-BOOK-DEPTH-REFUSAL P-4: a book subscribe opens a new episode
      this.ws.send(JSON.stringify(subscribeMessage));
      data.currentChannel = 'book';
    } catch (error) {
      console.error(`[I7-WS-G][CHANNEL_SWITCH_ERROR] symbol=${symbol}`, error);
    }
  }

  /**
   * Phase 8.8.3-I7-WS-G (G3.2): Schedule revert to ticker channel after stable period
   */
  private scheduleBookChannelRevert(symbol: string): void {
    const data = this.tickFrequencyData.get(symbol);
    if (!data || data.currentChannel !== 'book') return;
    
    // Clear existing timer if any
    if (data.bookRevertTimer) {
      clearTimeout(data.bookRevertTimer);
      this.obj5?.end(data.obj5BookRevertWork);
    }
    
    const work = this.obj5?.begin('book_revert');
    if (work) data.obj5BookRevertWork = work;
    data.bookRevertTimer = setTimeout(() => {
      if (data.classification === 'normal') {
        console.log(`[I7-WS-G][CHANNEL_REVERT] symbol=${symbol} from=book to=ticker`);
        data.currentChannel = 'ticker';
        this.obj5?.beforeEffect(work);
        this.refreshSubscriptions([symbol]); // Resubscribe to ticker
      }
      this.obj5?.end(work);
      if (work) delete data.obj5BookRevertWork;
      data.bookRevertTimer = null;
    }, this.BOOK_REVERT_DELAY_MS);
  }

  /**
   * Phase 8.8.3-I7-WS-G (G1): Start tick frequency monitoring
   * Runs every 5 seconds to check for slow/frozen symbols and trigger corrections
   */
  startTickFrequencyMonitoring(): void {
    if (this.tickFrequencyMonitorInterval) {
      console.log('[I7-WS-G][FREQ_MONITOR] Already running, skipping start');
      return;
    }
    
    console.log('[I7-WS-G][FREQ_MONITOR] Starting tick frequency monitoring');
    
    this.tickFrequencyMonitorInterval = setInterval(() => {
      const now = Date.now();
      
      this.tickFrequencyData.forEach((data, symbol) => {
        // Re-classify based on current state
        this.classifyTickFrequency(symbol);
        
        // Trigger corrective actions for slow/frozen symbols
        if (data.classification === 'frozen' && !data.isUnstable) {
          this.triggerCorrectiveAction(symbol, 'frozen');
        } else if ((data.classification === 'slow' || data.classification === 'very_slow') && !data.isUnstable) {
          this.triggerCorrectiveAction(symbol, 'slow');
        }
      });
    }, 5000); // Check every 5 seconds
  }

  /**
   * Phase 8.8.3-I7-WS-G: Stop tick frequency monitoring
   */
  stopTickFrequencyMonitoring(): void {
    if (this.tickFrequencyMonitorInterval) {
      clearInterval(this.tickFrequencyMonitorInterval);
      this.tickFrequencyMonitorInterval = null;
      console.log('[I7-WS-G][FREQ_MONITOR] Stopped tick frequency monitoring');
    }
  }

  /**
   * Phase 8.8.3-I7-WS-G (G4.1): Get tick frequency metrics for all symbols
   */
  getTickFrequencyMetrics(): Array<{
    symbol: string;
    lastTickTimestamp: string;
    ticksSinceMs: number;
    intervalCount: number;
    minInterval: number;
    maxInterval: number;
    avg_30s: number;
    avg_60s: number;
    avg_180s: number;
    classification: 'normal' | 'slow' | 'very_slow' | 'frozen';
    isUnstable: boolean;
    correctionAttempts: number;
    currentChannel: 'ticker' | 'book';
  }> {
    const now = Date.now();
    const results: Array<any> = [];
    
    this.tickFrequencyData.forEach((data, symbol) => {
      const averages = this.getRollingAverages(symbol);
      const intervals = data.tickIntervals;
      
      results.push({
        symbol,
        lastTickTimestamp: new Date(data.lastTickTimestamp).toISOString(),
        ticksSinceMs: now - data.lastTickTimestamp,
        intervalCount: intervals.length,
        minInterval: intervals.length > 0 ? Math.min(...intervals) : 0,
        maxInterval: intervals.length > 0 ? Math.max(...intervals) : 0,
        avg_30s: Math.round(averages.avg_30s),
        avg_60s: Math.round(averages.avg_60s),
        avg_180s: Math.round(averages.avg_180s),
        classification: data.classification,
        isUnstable: data.isUnstable,
        correctionAttempts: data.correctionAttempts.length,
        currentChannel: data.currentChannel
      });
    });
    
    return results;
  }

  /**
   * Phase 8.8.3-I7-WS-G (G4.2): Reset tick frequency data
   */
  resetTickFrequencyData(): void {
    // Clear any book revert timers
    this.tickFrequencyData.forEach((data) => {
      if (data.bookRevertTimer) {
        clearTimeout(data.bookRevertTimer);
        this.obj5?.end(data.obj5BookRevertWork);
        if (data.obj5BookRevertWork) delete data.obj5BookRevertWork;
      }
    });
    
    this.tickFrequencyData.clear();
    console.log('[I7-WS-G][RESET] Cleared all tick frequency data');
  }

  /**
   * Phase 8.8.3-I7-WS-G (G4.3): Get list of unstable symbols
   */
  getUnstableSymbols(): string[] {
    const unstable: string[] = [];
    this.tickFrequencyData.forEach((data, symbol) => {
      if (data.isUnstable) {
        unstable.push(symbol);
      }
    });
    return unstable;
  }

  /**
   * Phase 8.8.3-I7-WS-G: Get channel hints configuration
   */
  getChannelHints(): { low_liquidity: string[]; prefer_book: string[] } {
    return this.KRAKEN_CHANNEL_HINTS;
  }

  // I7-ROOT-FIX (A3): Wrapper for ensuring WS coverage for open positions
  async ensureCoverageForOpenPositions(reason: string): Promise<void> {
    console.log('[I7-ROOT-FIX][WS_COVERAGE]', { reason });
    const work = this.obj5?.begin('coverage');
    try {
      // B-CLOSE-WRITER-COSTS P-7 (A-9): paper and live read their own rows and share one symbol union.
      const { storage } = await import('../../storage.js');
      const openPositions = await storage.getActiveOpenPositions('paper');
      const livePositions = await storage.getActiveOpenPositions('live');
      // B-SYMBOL-CLASS-IDENTITY P13 follow-on (G5b FINDING-1): each position keeps its stored class to the door.
      const allPositions = [...openPositions, ...livePositions].map(p => ({ symbol: p.symbol, assetClass: p.assetClass }));
      if (allPositions.length > 0) {
        const result = await this.autoSubscribeMissingSymbols(allPositions, work);
        console.log('[I7-ROOT-FIX][WS_COVERAGE_RESULT]', {
          reason,
          positions: allPositions.length,
          subscribed: result.subscribed.length,
          failed: result.failed.length,
          refused: result.refused.length,
        });
      }
    } finally {
      this.obj5?.end(work);
    }
  }

  // I7-ROOT-FIX (A3): Wrapper for ensuring tick monitoring is started
  async ensureTickMonitoringStarted(reason: string): Promise<void> {
    console.log('[I7-ROOT-FIX][WS_MONITOR_START]', { reason });
    this.startTickFrequencyMonitoring();
  }

  // ===== Phase 8.8.3-I8C: Subscription Reliability Methods =====

  /**
   * Phase 8.8.3-I8C (1): Set open positions provider for audit and reconnect
   */
  setI8COpenPositionsProvider(provider: () => Promise<string[]>): void {
    this.i8cOpenPositionsProvider = provider;
    console.log('[I8C-STARTUP][PROVIDER_SET] Open positions provider registered');
  }

  /**
   * Phase 8.8.3-I8C (1): Subscribe to all open positions at engine start
   */
  async i8cSubscribeAllOpenPositions(): Promise<{ subscribed: string[]; count: number }> {
    if (this.bookFleetClosing) return { subscribed: [], count: 0 };
    if (!this.i8cOpenPositionsProvider) {
      console.log('[I8C-STARTUP] no open positions provider set');
      return { subscribed: [], count: 0 };
    }

    const work = this.obj5?.begin('startup');
    const resetGeneration = this.subscriptionResetGeneration;
    try {
      const symbols = await this.i8cOpenPositionsProvider();
      if (this.bookFleetClosing || resetGeneration !== this.subscriptionResetGeneration) {
        return { subscribed: [], count: 0 };
      }
      
      if (symbols.length === 0) {
        console.log('[I8C-STARTUP] no open positions to subscribe');
        return { subscribed: [], count: 0 };
      }

      const normalizedSymbols = symbols.map(s => normalizeToInternalSymbol(s));
      this.obj5?.beforeEffect(work);
      console.log(`[I8C-STARTUP][ENGINE_INIT_SUBSCRIBE] subscribing_to=[${normalizedSymbols.join(', ')}]`);
      // #1222 OBJ-5: ADD, never replace — the provider slot is shared by the paper and live engines and the last to
      // start wins, so a replace would strip the other engine's positions. The provider is crypto-filtered (#559).
      for (const s of normalizedSymbols) this.addIntentReason(KRAKEN_WS_FEED_CLASS, s, 'open');
      
      const subscribed = this.refreshSubscriptions(normalizedSymbols);

      return { subscribed, count: subscribed.length };
    } catch (error) {
      console.error('[I8C-STARTUP][ERROR] Failed to subscribe to open positions:', error);
      return { subscribed: [], count: 0 };
    } finally {
      this.obj5?.end(work);
    }
  }

  /**
   * Phase 8.8.3-I8C (2): Subscribe to a single new trade immediately upon creation
   */
  i8cSubscribeNewTrade(assetClass: unknown, symbol: string, reason: string = 'new_trade', intentReason?: string): void {
    const normalizedSymbol = normalizeToInternalSymbol(symbol);
    // B-SYMBOL-CLASS-IDENTITY P13: an instrument of another class has no feed here — subscribing its ticker would
    // subscribe a DIFFERENT instrument (the coin that shares it). Refused: no wire subscribe, no intent.
    if (!this.carriesClass('subscribe', assetClass, normalizedSymbol)) return;
    console.log(`[I8C-ENGINE-SUBCALL] symbol=${normalizedSymbol} reason=${reason}`);
    if (intentReason) this.addIntentReason(assetClass, normalizedSymbol, intentReason); // #1222 OBJ-5
    this.subscribeToSymbols([normalizedSymbol]);
  }

  /**
   * Phase 8.8.3-I8C (3): Resubscribe to all open positions on WebSocket reconnect
   */
  private async i8cResubscribeAllOpenPositions(work?: Obj5Work): Promise<void> {
    if (!this.i8cOpenPositionsProvider) {
      console.log('[I8C-WS-RESUBSCRIBE][RECONNECT] no provider, skipping resubscribe');
      return;
    }

    const resetGeneration = this.subscriptionResetGeneration;
    try {
      const symbols = await this.i8cOpenPositionsProvider();
      if (this.bookFleetClosing || resetGeneration !== this.subscriptionResetGeneration) return;
      
      if (symbols.length === 0) {
        console.log('[I8C-WS-RESUBSCRIBE][RECONNECT] symbols=[]');
        return;
      }

      const normalizedSymbols = symbols.map(s => normalizeToInternalSymbol(s));
      this.obj5?.beforeEffect(work);
      console.log(`[I8C-WS-RESUBSCRIBE][RECONNECT] symbols=[${normalizedSymbols.join(', ')}]`);
      for (const s of normalizedSymbols) this.addIntentReason(KRAKEN_WS_FEED_CLASS, s, 'open'); // #1222 OBJ-5: add, never replace (shared slot)
      
      this.refreshSubscriptions(normalizedSymbols);
    } catch (error) {
      console.error('[I8C-WS-RESUBSCRIBE][ERROR] Failed to resubscribe:', error);
    }
  }

  /**
   * Phase 8.8.3-I8C (4): Start 5-second subscription health audit
   */
  startI8CSubscriptionAudit(): void {
    if (this.i8cAuditInterval) {
      console.log('[I8C-AUDIT] Already running, skipping start');
      return;
    }

    console.log('[I8C-AUDIT] Starting 5-second subscription health audit');

    this.i8cAuditInterval = setInterval(async () => {
      await this.i8cRunSubscriptionAudit();
    }, this.I8C_AUDIT_INTERVAL_MS);
  }

  /**
   * Phase 8.8.3-I8C (4): Stop subscription health audit
   */
  stopI8CSubscriptionAudit(): void {
    if (this.i8cAuditInterval) {
      clearInterval(this.i8cAuditInterval);
      this.i8cAuditInterval = null;
      console.log('[I8C-AUDIT] Stopped subscription health audit');
    }
  }

  /**
   * Phase 8.8.3-I8C (4): Run subscription health audit
   */
  private async i8cRunSubscriptionAudit(): Promise<void> {
    const work = this.obj5?.begin('audit');
    try {
      await this.i8cRunOpenPositionAudit(work);
    } finally {
      this.obj5?.beforeEffect(work);
      this.obj5?.end(work);
    }
    // #1222 OBJ-5 (P5-3): the audit IS the retry — a deferred or partly-refused restore is picked up on the next tick,
    // whether or not any position is open (the early returns below used to end the tick before any RTB symbol was seen).
    await this.restoreIntent('audit');
  }

  private async i8cRunOpenPositionAudit(work?: Obj5Work): Promise<void> {
    if (!this.i8cOpenPositionsProvider) {
      return;
    }

    const resetGeneration = this.subscriptionResetGeneration;
    try {
      const openPositions = await this.i8cOpenPositionsProvider();
      if (this.bookFleetClosing || resetGeneration !== this.subscriptionResetGeneration) return;
      
      if (openPositions.length === 0) {
        return;
      }
      this.obj5?.beforeEffect(work);

      const now = Date.now();
      let subscribedCount = 0;
      let missingCount = 0;
      let staleCount = 0;
      const fixes: string[] = [];

      let lowVolumeCount = 0;
      for (const symbol of openPositions) {
        const normalizedSymbol = normalizeToInternalSymbol(symbol);
        // #1222 OBJ-5 (Langston Step-4 item 4): every position the provider names declares 'open', healthy or not. The
        // provider is the authority on what is open (crypto_spot only, #559), so this heals the reason wherever it was lost:
        // clearAllSubscriptions empties the intent on a session reset, and a close in one mode releases 'open' for a symbol
        // the other mode may still hold. Without it the next reconnect would restore nothing for such a position.
        this.addIntentReason(KRAKEN_WS_FEED_CLASS, normalizedSymbol, 'open');
        const isSubscribed = this.subscribedSymbols.has(normalizedSymbol);
        const stats = this.symbolStats.get(normalizedSymbol);
        const lastTickAgeMs = stats ? now - stats.lastUpdate : null;
        
        // Phase 8.8.3-I8E: Only truly stale (>30s) should trigger resubscription
        // Low-volume pairs (5-25s without tick) are expected and should NOT resubscribe
        const isStale = lastTickAgeMs !== null && lastTickAgeMs > this.I8C_STALE_THRESHOLD_MS;
        const isLowVolume = lastTickAgeMs !== null && 
          lastTickAgeMs > this.I8E_LOW_VOLUME_MIN_MS && 
          lastTickAgeMs <= this.I8E_LOW_VOLUME_MAX_MS;

        if (isSubscribed && !isStale) {
          subscribedCount++;
          if (isLowVolume) {
            lowVolumeCount++; // Track low-volume but healthy subscriptions
          }
        } else if (!isSubscribed) {
          missingCount++;
          fixes.push(normalizedSymbol);
          console.log(`[I8C-AUDIT][FIX] symbol=${normalizedSymbol} reason=missing_subscription`);
        } else if (isStale) {
          staleCount++;
          fixes.push(normalizedSymbol);
          console.log(`[I8E-WS-RESUB] stale_channel_detected symbol=${normalizedSymbol} ageMs=${lastTickAgeMs} threshold=${this.I8C_STALE_THRESHOLD_MS}`);
        }
      }

      // Resubscribe to missing/stale symbols
      if (fixes.length > 0) {
        this.refreshSubscriptions(fixes);
      }

      // Phase 8.8.3-I8E: Enhanced summary with low-volume tracking
      console.log(`[I8C-AUDIT][SUMMARY] total_positions=${openPositions.length} subscribed=${subscribedCount} low_volume=${lowVolumeCount} missing=${missingCount} stale=${staleCount}`);
    } catch (error) {
      console.error('[I8C-AUDIT][ERROR] Failed to run audit:', error);
    }
  }

  // ===== B-PRICE-FEED-COVERAGE (#1222) OBJ-5: subscription intent =====

  /**
   * B-SYMBOL-CLASS-IDENTITY P13: true when `assetClass` is the class this feed carries. Otherwise the call is refused:
   * counted on every call (getIntentClassRefusalCount) and warned once per operation + class, never thrown — the
   * callers sit on open/close/cancel paths that must not fail because a feed does not carry their class.
   */
  private carriesClass(op: string, assetClass: unknown, symbol: string): boolean {
    const cls = asValidAssetClass(assetClass);
    if (cls === KRAKEN_WS_FEED_CLASS) return true;
    this.intentClassRefusals++;
    const warnKey = `${op}|${String(assetClass)}`;
    if (!this.intentClassRefusalWarned.has(warnKey)) {
      this.intentClassRefusalWarned.add(warnKey);
      console.warn(`[B-SYMBOL-CLASS-IDENTITY][WS-INTENT][REFUSED] op=${op} class=${JSON.stringify(assetClass)} symbol=${symbol} — this feed carries ${KRAKEN_WS_FEED_CLASS} only; nothing subscribed, added or released (further refusals for this op+class are counted, not logged)`);
    }
    return false;
  }

  /** Every intent call refused for naming a class this feed does not carry, since process start. */
  getIntentClassRefusalCount(): number {
    return this.intentClassRefusals;
  }

  /** Declare that `reason` wants `symbol` subscribed. Idempotent. Refused (nothing stored) for a class this feed does not carry. */
  addIntentReason(assetClass: unknown, symbol: string, reason: string): void {
    if (this.bookFleetClosing) return;
    if (!this.carriesClass('add', assetClass, symbol)) return;
    const key = normalizeToInternalSymbol(symbol);
    let reasons = this.subscriptionIntent.get(key);
    if (!reasons) {
      reasons = new Set();
      this.subscriptionIntent.set(key, reasons);
    }
    const firstReason = reasons.size === 0;
    reasons.add(reason);
    this.obj5?.acquire(key, reason);
    if (firstReason) this.restoreBookRecoveryDemand(key);
  }

  /**
   * Withdraw `reason` from `symbol`. Returns true ONLY when this call removed the last reason (the caller may unsubscribe).
   * B-SYMBOL-CLASS-IDENTITY P13: false — and nothing touched — for a class this feed does not carry, and false when the
   * symbol holds no intent at all: a release with nothing to release can never authorise an unsubscribe (it used to
   * return true here, so an xStock close on a coin's ticker could unsubscribe the coin).
   */
  releaseIntentReason(assetClass: unknown, symbol: string, reason: string): boolean {
    if (!this.carriesClass('release', assetClass, symbol)) return false;
    const key = normalizeToInternalSymbol(symbol);
    const reasons = this.subscriptionIntent.get(key);
    if (!reasons) return false;
    if (reasons.delete(reason)) this.obj5?.release(key, reason);
    if (reasons.size === 0) {
      this.subscriptionIntent.delete(key);
      this.withdrawBookRecoveryDemand([key]);
      return true;
    }
    return false;
  }

  /** The owner of `reason` states its whole current set: symbols it no longer lists lose that reason, listed ones gain it.
   *  No unsubscribe — a symbol nothing wants is simply not restored (T4). */
  replaceIntentReasonSet(assetClass: unknown, reason: string, symbols: string[]): void {
    if (this.bookFleetClosing) return;
    if (!this.carriesClass('replace', assetClass, `${symbols.length} symbols`)) return;
    const wanted = new Set(symbols.map(s => normalizeToInternalSymbol(s)));
    const withdrawn: string[] = [];
    for (const [key, reasons] of Array.from(this.subscriptionIntent.entries())) {
      if (reasons.has(reason) && !wanted.has(key)) {
        reasons.delete(reason);
        this.obj5?.release(key, reason);
        if (reasons.size === 0) {
          this.subscriptionIntent.delete(key);
          withdrawn.push(key);
        }
      }
    }
    this.withdrawBookRecoveryDemand(withdrawn);
    for (const key of Array.from(wanted)) this.addIntentReason(assetClass, key, reason);
  }

  getIntentReasons(symbol: string): string[] {
    return Array.from(this.subscriptionIntent.get(normalizeToInternalSymbol(symbol)) ?? []).sort();
  }

  getSubscriptionIntent(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const [key, reasons] of Array.from(this.subscriptionIntent.entries())) out[key] = Array.from(reasons).sort();
    return out;
  }

  /** intent − acked − in-flight-on-this-socket, computed now. "In flight" is one rule for every unACKed symbol, pending or
   *  not: a request stamped on THIS socket under the grace. A pending entry is not excluded for being pending — every pending
   *  entry carries a request stamp (subscribeToSymbols stamps before it queues, and the open flush re-stamps), so the stamp
   *  bounds it; a symbol Kraken refused after the open flush is retried like any other refused symbol, not held out for the
   *  life of the socket (Langston Step-4 item 5 — the v2 rejection branch clears neither the pending entry nor the stamp).
   *  A request stamped before this socket opened went out on a dead socket and does not count as in flight. */
  private restoreCandidates(now: number = Date.now()): string[] {
    const out: string[] = [];
    for (const [key, reasons] of Array.from(this.subscriptionIntent.entries())) {
      if (reasons.size === 0 || this.withdrawnBookDemand.has(key)) continue;
      if (this.subscribedSymbols.has(key)) continue;
      const req = this.subscriptionRequests.get(key);
      if (req && req.timestamp >= this.socketOpenedAt && now - req.timestamp < this.RESTORE_INFLIGHT_GRACE_MS) continue;
      out.push(key);
    }
    return out;
  }

  /** Send what the intent holds and the socket lacks, in paced chunks (P5-2, P5-4). Returns the number of symbols sent.
   *  One restore at a time; a chunk is re-computed when it is sent, and the run stops if the socket it began on is gone.
   *  LOGGING (Langston Step-4 item 2): every run that is not the 5 s audit writes exactly ONE line — `[OBJ-5][RESUB]` when it
   *  finished, `[OBJ-5][RESUB_ABORTED]` when the socket changed under it — including `sent=0 candidates=0`, so a healthy
   *  reconnect is visible. The audit writes a line only when it sends something (it runs every 5 s). */
  async restoreIntent(trigger: string): Promise<number> {
    const quietWhenIdle = trigger === 'audit';
    if (this.restoreInProgress) {
      this.obj5?.startRestore(trigger, 'busy');
      if (!quietWhenIdle) {
        console.log(`[OBJ-5][RESUB] sent=0 candidates=${this.restoreCandidates().length} reasons= trigger=${trigger} skipped=restore_in_progress`);
      }
      return 0;
    }
    if (!this.isConnected) {
      this.obj5?.startRestore(trigger, 'deferred');
      const wanted = this.subscriptionIntent.size;
      if (wanted > 0 && (trigger !== 'audit' || this.restoreDeferredLoggedGeneration !== this.socketGeneration)) {
        if (trigger === 'audit') this.restoreDeferredLoggedGeneration = this.socketGeneration;
        console.log(`[OBJ-5][RESUB_DEFERRED] reason=not_connected intent=${wanted} trigger=${trigger}`);
      }
      return 0;
    }
    const receipt = this.obj5?.startRestore(trigger, 'running');
    if (this.bookFleetMode === 'verify' && !this.bookFleetClosing) {
      for (const [symbol, record] of this.bookTrust) {
        if (record.startupVerification) this.requestStartupBookVerification(symbol);
      }
    }
    const candidates = this.restoreCandidates();
    let chunk = candidates.slice(0, this.RESTORE_CHUNK_SIZE);
    if (chunk.length === 0) {
      this.obj5?.finishRestore(receipt, true, 0, 0, () => this.obj5Snapshot());
      if (!quietWhenIdle) console.log(`[OBJ-5][RESUB] sent=0 candidates=0 reasons= trigger=${trigger}`);
      return 0;
    }

    this.restoreInProgress = true;
    const generation = this.socketGeneration;
    const reasonsSeen = new Set<string>();
    let sent = 0;
    let aborted = false;
    let finished = false;
    try {
      while (chunk.length > 0) {
        for (const key of chunk) {
          for (const r of Array.from(this.subscriptionIntent.get(key) ?? [])) reasonsSeen.add(r.split(':')[0]);
        }
        this.subscribeToSymbols(chunk);
        sent += chunk.length;
        if (chunk.length < this.RESTORE_CHUNK_SIZE) break;
        await new Promise(resolve => setTimeout(resolve, this.RESTORE_CHUNK_GAP_MS));
        this.obj5?.checkRestore(receipt);
        if (!this.isConnected || this.socketGeneration !== generation) {
          aborted = true;
          break;
        }
        chunk = this.restoreCandidates().slice(0, this.RESTORE_CHUNK_SIZE);
      }
      finished = true;
    } finally {
      this.restoreInProgress = false;
      this.obj5?.finishRestore(receipt, finished && !aborted, candidates.length, sent, () => this.obj5Snapshot());
    }
    const reasons = Array.from(reasonsSeen).sort().join(',');
    if (aborted) {
      console.log(`[OBJ-5][RESUB_ABORTED] reason=socket_changed sent=${sent} candidates=${candidates.length} reasons=${reasons} trigger=${trigger}`);
    } else {
      console.log(`[OBJ-5][RESUB] sent=${sent} candidates=${candidates.length} reasons=${reasons} trigger=${trigger}`);
    }
    return sent;
  }

  /**
   * Phase 8.8.3-I8C (6): Get comprehensive subscription health for diagnostic endpoint
   */
  async getI8CSubscriptionHealth(openPositions?: ReadonlyArray<FeedCarriedSymbol>): Promise<{
    ok: boolean;
    engineRunning: boolean;
    openPositions: string[];
    websocketSubscriptions: string[];
    staleSymbols: string[];
    missingSymbols: string[];
    tickAges: Record<string, number>;
    summary: { total: number; subscribed: number; stale: number; missing: number };
  }> {
    // Get open positions from provider or parameter. The provider branch is already class-filtered upstream
    // (active-execution-engine's provider keeps only this feed's class), so it stays a plain list.
    let positions: ReadonlyArray<string> = openPositions ?? [];
    if (!openPositions && this.i8cOpenPositionsProvider) {
      try {
        positions = await this.i8cOpenPositionsProvider();
      } catch (error) {
        console.error('[I8C] Failed to get open positions:', error);
      }
    }

    const now = Date.now();
    const tickAges: Record<string, number> = {};
    const staleSymbols: string[] = [];
    const missingSymbols: string[] = [];
    let subscribedCount = 0;

    for (const symbol of positions) {
      const normalizedSymbol = normalizeToInternalSymbol(symbol);
      const isSubscribed = this.subscribedSymbols.has(normalizedSymbol);
      const stats = this.symbolStats.get(normalizedSymbol);
      const lastTickAgeMs = stats ? now - stats.lastUpdate : -1;
      
      tickAges[normalizedSymbol] = lastTickAgeMs;

      if (!isSubscribed) {
        missingSymbols.push(normalizedSymbol);
      } else if (lastTickAgeMs > this.I8C_STALE_THRESHOLD_MS) {
        staleSymbols.push(normalizedSymbol);
        subscribedCount++; // Still subscribed, just stale
      } else {
        subscribedCount++;
      }
    }

    const summary = {
      total: positions.length,
      subscribed: subscribedCount,
      stale: staleSymbols.length,
      missing: missingSymbols.length
    };

    return {
      ok: missingSymbols.length === 0 && staleSymbols.length < 2,
      engineRunning: this.isConnected,
      openPositions: positions.map(s => normalizeToInternalSymbol(s)),
      websocketSubscriptions: Array.from(this.subscribedSymbols),
      staleSymbols,
      missingSymbols,
      tickAges,
      summary
    };
  }
  // ==========================================
  // Phase 8.8.5: Tiered Sentinel Architecture
  // ==========================================

  /**
   * Phase 8.8.5: Start global heartbeat monitor (1 Hz)
   * Monitors connection health and sends keep-alive pings
   */
  private startGlobalHeartbeatMonitor(): void {
    if (this.globalHeartbeatMonitorInterval) {
      clearInterval(this.globalHeartbeatMonitorInterval);
    }

    console.log('[8.8.5][HEARTBEAT] Starting global heartbeat monitor (1 Hz)');
    this.lastGlobalHeartbeat = Date.now();
    this.lastMessageTime = Date.now();

    this.globalHeartbeatMonitorInterval = setInterval(() => {
      const now = Date.now();
      const messageAgeMs = now - this.lastMessageTime;
      
      // Phase 8.8.5: Check for stale connection (no messages in 45s)
      // This is more lenient than checking heartbeat specifically because:
      // 1. Kraken only sends heartbeats when there are active subscriptions
      // 2. During idle periods, we rely on pings/pongs to keep connection alive
      if (messageAgeMs > this.CONNECTION_LIVENESS_TIMEOUT_MS) {
        console.warn(`[8.8.5][HEARTBEAT] No messages in ${messageAgeMs}ms (threshold: ${this.CONNECTION_LIVENESS_TIMEOUT_MS}ms), triggering reconnect`);
        this.reconnectWithBackoff();
        return;
      }
      
      // Send keep-alive ping if no messages received in 20s
      if (messageAgeMs > this.PING_INACTIVITY_MS) {
        this.sendKeepalivePing();
      }
    }, this.GLOBAL_HEARTBEAT_CHECK_MS);
  }

  /**
   * Phase 8.8.5: Stop global heartbeat monitor
   */
  private stopGlobalHeartbeatMonitor(): void {
    if (this.globalHeartbeatMonitorInterval) {
      clearInterval(this.globalHeartbeatMonitorInterval);
      this.globalHeartbeatMonitorInterval = null;
      console.log('[8.8.5][HEARTBEAT] Stopped global heartbeat monitor');
    }
  }

  /**
   * Phase 8.8.5: Send keep-alive ping to prevent proxy disconnection
   */
  private sendKeepalivePing(): void {
    if (!this.ws || !this.isConnected) return;
    
    try {
      // B78.2: ping uses v2 format. Pre-B78.2 sent {event:'ping'} (v1 envelope) to
      // the v2 endpoint, which Kraken rejected every 20s (PING_INACTIVITY_MS) with
      // a generic "Method(s) not found" labeled as method:"subscribe" (Kraken's
      // default rejection echo when shape is unrecognizable). Triggered the
      // 142,079 historical rejection log lines. v2 ping is {method:'ping'} per
      // https://docs.kraken.com/api/docs/websocket-v2/ping
      const pingMessage = JSON.stringify({ method: 'ping' });
      this.ws.send(pingMessage);
      console.log('[8.8.5][PING] Sent keep-alive ping (v2 format)');
    } catch (error) {
      console.error('[8.8.5][PING] Failed to send keep-alive:', error);
    }
  }

  /**
   * Phase 8.8.5: Reconnect with exponential backoff
   */
  private reconnectWithBackoff(): void {
    this.obj5?.localAction('heartbeat_backoff');
    const work = this.obj5?.begin('backoff');
    const delay = Math.min(
      this.BASE_RECONNECT_DELAY_MS * Math.pow(2, this.reconnectRetries),
      this.MAX_RECONNECT_DELAY_BACKOFF_MS
    );
    
    console.warn(`[8.8.5][RECONNECT] Reconnecting in ${delay}ms (attempt ${this.reconnectRetries + 1})`);
    
    this.stopGlobalHeartbeatMonitor();
    this.stopHealthMetricsLogger();
    
    if (this.ws) {
      try {
        this.ws.close(4001, 'Heartbeat timeout - reconnecting');
      } catch (e) {
        // Ignore close errors
      }
    }
    
    this.isConnected = false;
    // #1220 (r4 B3): `isConnecting` is no longer zeroed here. `connect()` refuses on the socket's own state, so this flag
    // never gated the reconnect it was cleared for, and clearing it opened the window a second scheduler landed in.
    this.i8cIsReconnecting = true;
    this.reconnectRetries++;
    
    setTimeout(() => {
      if (this.ws?.readyState !== WebSocket.OPEN && this.ws?.readyState !== WebSocket.CONNECTING) {
        this.obj5?.beforeEffect(work);
      }
      this.obj5?.end(work);
      this.connect();
    }, delay);
  }

  /**
   * Phase 8.8.5: Start health metrics logger (60-second interval)
   */
  private startHealthMetricsLogger(): void {
    if (this.healthMetricsLoggerInterval) {
      clearInterval(this.healthMetricsLoggerInterval);
    }

    console.log('[8.8.5][HEALTH] Starting health metrics logger (60s interval)');
    this.startTime = Date.now();

    this.healthMetricsLoggerInterval = setInterval(() => {
      this.logHealthMetrics();
    }, 60000); // Every 60 seconds
  }

  /**
   * Phase 8.8.5: Stop health metrics logger
   */
  private stopHealthMetricsLogger(): void {
    if (this.healthMetricsLoggerInterval) {
      clearInterval(this.healthMetricsLoggerInterval);
      this.healthMetricsLoggerInterval = null;
      console.log('[8.8.5][HEALTH] Stopped health metrics logger');
    }
  }

  /**
   * Phase 8.8.5: Log health metrics to file and console
   */
  private logHealthMetrics(): void {
    const uptimeMs = Date.now() - this.startTime;
    const uptimeMinutes = Math.floor(uptimeMs / 60000);
    
    const avgLatency = this.heartbeatLatencies.length > 0
      ? Math.round(this.heartbeatLatencies.reduce((a, b) => a + b, 0) / this.heartbeatLatencies.length)
      : 0;

    const healthLog = `[Health Audit]
- Uptime: ${uptimeMinutes} minutes
- Heartbeat Latency: ${avgLatency}ms
- REST Fallbacks Blocked: ${this.restFallbacksBlocked}
- REST Fallbacks Allowed: ${this.restFallbacksAllowed}
- Subscribed Symbols: ${this.subscribedSymbols.size}
- Connected: ${this.isConnected}
- Timestamp: ${new Date().toISOString()}
`;

    console.log('[8.8.5]' + healthLog);

    // Write to log file
    this.appendToHealthLog(healthLog);
  }

  /**
   * Phase 8.8.5: Append health metrics to rolling log file
   */
  private appendToHealthLog(content: string): void {
    try {
      const logDir = '/tmp/logs';
      const logFile = `${logDir}/websocket_health.log`;
      
      // Ensure directory exists
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      
      // Check if log file needs rotation (>1MB)
      if (fs.existsSync(logFile)) {
        const stats = fs.statSync(logFile);
        if (stats.size > 1024 * 1024) { // 1MB
          const rotatedFile = `${logDir}/websocket_health_${Date.now()}.log`;
          fs.renameSync(logFile, rotatedFile);
          console.log(`[8.8.5][HEALTH] Rotated log file to ${rotatedFile}`);
        }
      }
      
      fs.appendFileSync(logFile, content + '\n---\n');
    } catch (error) {
      console.error('[8.8.5][HEALTH] Failed to write health log:', error);
    }
  }

  /**
   * Phase 8.8.5: Increment REST fallback blocked counter
   */
  incrementRestFallbackBlocked(): void {
    this.restFallbacksBlocked++;
  }

  /**
   * Phase 8.8.5: Increment REST fallback allowed counter
   */
  incrementRestFallbackAllowed(): void {
    this.restFallbacksAllowed++;
  }

  /**
   * Phase 8.8.5: Get current health metrics
   */
  getHealthMetrics(): {
    uptimeMinutes: number;
    avgHeartbeatLatency: number;
    restFallbacksBlocked: number;
    restFallbacksAllowed: number;
    subscribedSymbols: number;
    isConnected: boolean;
  } {
    const uptimeMs = Date.now() - this.startTime;
    const avgLatency = this.heartbeatLatencies.length > 0
      ? Math.round(this.heartbeatLatencies.reduce((a, b) => a + b, 0) / this.heartbeatLatencies.length)
      : 0;

    return {
      uptimeMinutes: Math.floor(uptimeMs / 60000),
      avgHeartbeatLatency: avgLatency,
      restFallbacksBlocked: this.restFallbacksBlocked,
      restFallbacksAllowed: this.restFallbacksAllowed,
      subscribedSymbols: this.subscribedSymbols.size,
      isConnected: this.isConnected
    };
  }

  /**
   * Phase 8.8.5: Reset health metrics (for testing)
   */
  resetHealthMetrics(): void {
    this.heartbeatLatencies = [];
    this.restFallbacksBlocked = 0;
    this.restFallbacksAllowed = 0;
    this.startTime = Date.now();
    console.log('[8.8.5][HEALTH] Reset health metrics');
  }

  /**
   * Directive 8.9.5: Get latest bid/ask/mid from mini-book for integrity monitoring
   */
  getLatestPriceData(symbol: string): { bid: number; ask: number; mid: number; trust: BookTrustState } | null {
    const book = this.orderBooks.get(symbol);
    if (!book || book.bids.size === 0 || book.asks.size === 0) {
      return null;
    }
    
    const bestBid = Math.max(...book.bids.keys());
    const bestAsk = Math.min(...book.asks.keys());
    
    if (bestBid <= 0 || bestAsk <= 0) {
      return null;
    }
    
    return {
      bid: bestBid,
      ask: bestAsk,
      mid: (bestBid + bestAsk) / 2,
      // #1220 plan 3: a held (suspect/untrusted) book still has a top, so the reader is told which it is reading.
      trust: this.getBookTrustState(symbol),
    };
  }

  /**
   * P19-B4b.1: fill-grade order-book accessor for the depth-walked paper fill +
   * the 24/5 depth-sufficiency gate. Returns the full mini-book as sorted level
   * arrays (asks ascending / bids descending = best-first, the order `walkBook`
   * consumes) plus the book's age in ms (book-specific freshness for the warmth
   * gate). Returns `null` when no two-sided book exists yet (caller fails-closed).
   */
  getBookForFill(symbol: string): {
    asks: Array<{ price: number; qty: number }>;
    bids: Array<{ price: number; qty: number }>;
    ageMs: number;
    updatedAtMs: number;
  } | null {
    // ⛔ #1220 plan 3 — and the dependency that makes HOLDING a mismatching book safe (pre-audit r4 B4): this accessor
    // applied no trust test and no age test, so a held book would have been served. A non-trusted book is never served.
    if (!this.isBookTrusted(symbol)) return null;
    const book = this.orderBooks.get(symbol);
    const updatedAt = this.bookUpdatedAt.get(symbol);
    if (!book || updatedAt === undefined || book.asks.size === 0 || book.bids.size === 0) {
      return null;
    }
    const asks = [...book.asks.entries()]
      .filter(([p, q]) => p > 0 && q > 0)
      .sort((a, b) => a[0] - b[0])
      .map(([price, qty]) => ({ price, qty }));
    const bids = [...book.bids.entries()]
      .filter(([p, q]) => p > 0 && q > 0)
      .sort((a, b) => b[0] - a[0])
      .map(([price, qty]) => ({ price, qty }));
    if (asks.length === 0 || bids.length === 0) return null;
    return { asks, bids, ageMs: Date.now() - updatedAt, updatedAtMs: updatedAt };
  }

  /**
   * #507 / #1220: the checksum, crossed-book and circuit-breaker counters, readable on demand rather than inferred from a
   * rotated log. Cumulative since process start, with the start stamp and uptime attached SO THE DENOMINATOR TRAVELS WITH
   * THE NUMBER. Served by `GET /api/active-engine/book-integrity`.
   * ★ `matches` is the POSITIVE CONTROL for `mismatches`; `attempts` proves the branch executed at all.
   * ★ `crossedDetections` must be 0. Since #1220 it is counted ABOVE the checksum, so it includes books the checksum then
   *   refused — not comparable with readings taken before that change.
   * ★ `skippedNoPrecision` is published since #1220: precision is now populated, so the counter has a writer and a zero
   *   is readable.
   */
  getBookIntegrityCounters(includeOperatorEvidence = false): {
    since: string; uptimeMs: number;
    totals: {
      updatesApplied: number; checksumAttempts: number; matches: number; mismatches: number; crossedDetections: number;
      skippedNoPrecision: number; resyncsSent: number; confirmedUntrusted: number; framesIgnoredUntrusted: number;
      subscribeRejected: number; bookUnsubRejected: number; precisionRefused: number; precisionTransportFailures: number;
      trust: Record<BookTrustState, number>;
    };
    symbolKeyAgreement: { checkedAtIso: string; pairs: number; disagree: number; examples: string[] } | null;
    recovery: {
      slotLimit: number; queued: number; active: number; peakActive: number;
      admissions: number; frameAttempts: number; outcomes: Record<string, number>;
    };
    bySymbol: Array<{
      symbol: string; updatesApplied: number; attempts: number; matches: number; mismatches: number; crossedDetections: number;
      skippedNoPrecision: number; resyncsSent: number; confirmedUntrusted: number; framesIgnoredUntrusted: number;
      subscribeRejected: number; bookUnsubRejected: number; precisionRefused: number; precisionTransportFailures: number;
      trust: BookTrustState; trustReason: string | null; episodeStart: string | null;
      recoveryPhase: BookRecoveryAttempt['phase'] | null; recoveryNeedsNewSocket: boolean;
      lastOperatorRecheck?: BookFleetRecheck & { episode: string | null; memberId: string | null };
    }>;
    note: string;
  } {
    const syms = new Set<string>([
      ...this.bookUpdatesApplied.keys(), ...this.bookChecksumAttempts.keys(),
      ...this.bookChecksumMatches.keys(), ...this.bookChecksumMismatches.keys(),
      ...this.bookCrossedDetections.keys(), ...this.bookChecksumSkippedNoPrecision.keys(),
      ...this.bookResyncsSent.keys(), ...this.bookTrustConfirmed.keys(), ...this.bookFramesIgnoredUntrusted.keys(),
      ...this.bookSubscribeRejected.keys(), ...this.bookUnsubRejected.keys(), ...this.bookPrecisionRefused.keys(),
      ...this.bookPrecisionTransportFailures.keys(),
      ...this.bookTrust.keys(),
    ]);
    const g = (m: Map<string, number>, k: string) => m.get(k) ?? 0;
    const bySymbol = [...syms].sort().map((symbol) => ({
      symbol,
      updatesApplied: g(this.bookUpdatesApplied, symbol),
      attempts: g(this.bookChecksumAttempts, symbol),
      matches: g(this.bookChecksumMatches, symbol),
      mismatches: g(this.bookChecksumMismatches, symbol),
      crossedDetections: g(this.bookCrossedDetections, symbol),
      skippedNoPrecision: g(this.bookChecksumSkippedNoPrecision, symbol),
      resyncsSent: g(this.bookResyncsSent, symbol),
      confirmedUntrusted: g(this.bookTrustConfirmed, symbol),
      framesIgnoredUntrusted: g(this.bookFramesIgnoredUntrusted, symbol),
      subscribeRejected: g(this.bookSubscribeRejected, symbol),
      bookUnsubRejected: g(this.bookUnsubRejected, symbol),
      precisionRefused: g(this.bookPrecisionRefused, symbol),
      precisionTransportFailures: g(this.bookPrecisionTransportFailures, symbol),
      trust: this.getBookTrustState(symbol),
      trustReason: this.bookTrust.get(symbol)?.reason ?? null,
      episodeStart: this.bookTrust.get(symbol)?.episodeStartIso ?? null,
      recoveryPhase: this.bookResyncInFlight.get(symbol)?.phase ?? null,
      recoveryNeedsNewSocket: this.bookSnapshotBoundaryLost.has(symbol),
      lastOperatorRecheck: includeOperatorEvidence ? this.lastBookRecheck.get(symbol) : undefined,
    }));
    const trust: Record<BookTrustState, number> = { trusted: 0, suspect: 0, untrusted: 0 };
    for (const r of bySymbol) trust[r.trust]++;
    const sum = (f: (r: typeof bySymbol[number]) => number) => bySymbol.reduce((a, r) => a + f(r), 0);
    const queued = bySymbol.filter((row) => row.recoveryPhase === 'queued').length;
    return {
      since: new Date(this.bookCountersSince).toISOString(),
      uptimeMs: Date.now() - this.bookCountersSince,
      totals: {
        updatesApplied: sum(r => r.updatesApplied), checksumAttempts: sum(r => r.attempts),
        matches: sum(r => r.matches), mismatches: sum(r => r.mismatches),
        crossedDetections: sum(r => r.crossedDetections),
        skippedNoPrecision: sum(r => r.skippedNoPrecision), resyncsSent: sum(r => r.resyncsSent),
        confirmedUntrusted: sum(r => r.confirmedUntrusted), framesIgnoredUntrusted: sum(r => r.framesIgnoredUntrusted),
        subscribeRejected: sum(r => r.subscribeRejected), bookUnsubRejected: sum(r => r.bookUnsubRejected),
        precisionRefused: sum(r => r.precisionRefused),
        precisionTransportFailures: sum(r => r.precisionTransportFailures),
        trust,
      },
      symbolKeyAgreement: this.symbolKeyDisagreements,
      recovery: {
        slotLimit: this.BOOK_RECOVERY_SLOTS,
        queued,
        active: this.bookResyncInFlight.size - queued,
        peakActive: this.bookRecoveryPeakActive,
        admissions: this.bookRecoveryAdmissions,
        frameAttempts: this.bookRecoveryFrameAttempts,
        outcomes: Object.fromEntries(this.bookRecoveryOutcomes),
      },
      bySymbol,
      note: 'crossedDetections must be 0 (the #507 truncation property; pre-fix comparator measured 32.03% crossed). A checksum mismatch is a genuine desync now that per-symbol precision has landed, and since #1220 it drives the circuit breaker: the book is HELD and refused (suspect), one book-only resync and one REST precision re-read follow, and a confirmed symbol is untrusted - its book channel cancelled until POST /api/active-engine/book-recheck/:symbol. trust counts symbols seen by any counter; a symbol absent here is trusted. crossedDetections is counted ABOVE the checksum since #1220, so it is not comparable with readings taken before that change.',
    };
  }

  /** #507: keep only the best `depth` levels per side. Kraken never sends deletes for levels that
   *  fall out of the subscribed window, so the client MUST do this after every update. */
  private truncateBook(
    book: { bids: Map<number, number>; asks: Map<number, number> },
    raw: { bids: Map<number, [string, string]>; asks: Map<number, [string, string]> },
    depth: number,
  ): void {
    if (book.bids.size > depth) {
      const keep = new Set([...book.bids.keys()].sort((x, y) => y - x).slice(0, depth));
      for (const p of [...book.bids.keys()]) if (!keep.has(p)) { book.bids.delete(p); raw.bids.delete(p); }
    }
    if (book.asks.size > depth) {
      const keep = new Set([...book.asks.keys()].sort((x, y) => x - y).slice(0, depth));
      for (const p of [...book.asks.keys()]) if (!keep.has(p)) { book.asks.delete(p); raw.asks.delete(p); }
    }
  }

  /** #507: Kraken's documented v2 book checksum. Top-10 asks (price ascending) then top-10 bids
   *  (price descending); per level, price then qty with the decimal point removed and leading
   *  zeros stripped; concatenate; CRC32 as unsigned 32-bit. Verified against the official worked
   *  example (expected 3310070434) in the unit test. Static so the test can reach it. */
  static computeBookChecksumFromRaw(
    raw: { bids: Map<number, [string, string]>; asks: Map<number, [string, string]> },
    prec?: { price: number; qty: number },
  ): number {
    // Kraken computes the CRC over the STRING form at the instrument's own precision. The wire
    // sends JSON numbers, so the trailing zeros are already gone by the time we see them --
    // `2993` must become `2993.00000` before the decimal point is stripped, or the input differs
    // from Kraken's by exactly the zeros JSON.parse discarded. When `prec` is absent we fall back
    // to the raw string, which is what the official worked example supplies (already formatted).
    const fmtWith = (v: string, dp: number | undefined) =>
      (dp === undefined ? v : Number(v).toFixed(dp)).replace('.', '').replace(/^0+/, '');
    const fmtP = (v: string) => fmtWith(v, prec?.price);
    const fmtQ = (v: string) => fmtWith(v, prec?.qty);
    const asks = [...raw.asks.entries()].sort((x, y) => x[0] - y[0]).slice(0, 10);
    const bids = [...raw.bids.entries()].sort((x, y) => y[0] - x[0]).slice(0, 10);
    let str = '';
    for (const [, [p, q]] of asks) str += fmtP(p) + fmtQ(q);
    for (const [, [p, q]] of bids) str += fmtP(p) + fmtQ(q);
    return zlibCrc32(str) >>> 0;
  }
  private computeBookChecksum(
    raw: { bids: Map<number, [string, string]>; asks: Map<number, [string, string]> },
    prec?: { price: number; qty: number },
  ): number {
    return KrakenWebSocketAdapter.computeBookChecksumFromRaw(raw, prec);
  }

  // ==========================================
  // B-BOOK-CHECKSUM-CIRCUIT-BREAKER (#1220): the per-symbol book trust machine. Replaces `softResubscribe`, whose
  // delete-and-resubscribe on every mismatch was the 2026-10-13 loop (archived; DELETED_COMPONENTS_LOG).
  // ==========================================

  /** #1220: a book is usable only while TRUSTED. Absent = trusted — no checksum has ever disagreed. */
  isBookTrusted(symbol: string): boolean {
    return this.getBookTrustState(symbol) === 'trusted';
  }

  getBookTrustState(symbol: string): BookTrustState {
    if (this.bookFleetClosing || this.bookFleetMode === 'closed') return 'suspect';
    return this.bookTrust.get(symbol)?.state ?? (this.bookFleetMode === 'trusted' ? 'trusted' : 'suspect');
  }

  /** B-STALE-BOOK-DEPTH-REFUSAL P-4 — the symbol's expected book gap (p95 of its ring). RECORD-ONLY; never throws. */
  getBookGapStats(symbol: string): GapStats {
    return this.bookGapRings.stats(symbol);
  }

  /**
   * B-STALE-BOOK-DEPTH-REFUSAL P-4 — feed liveness as DISTINCT-SYMBOL COUNTS over two windows, read in ONE call off one `now`
   * (pre-audit §6.3; Langston r2 condition 1). Counts only books that are HELD and TRUSTED, so an untrusted symbol whose stamp
   * is old cannot read as a quiet live one. `trustedBooks` is the denominator. Record-only.
   */
  countTrustedBooksUpdatedSince(shortSinceMs: number, longSinceMs: number): { liveShort: number; liveLong: number; trustedBooks: number } {
    let liveShort = 0, liveLong = 0, trustedBooks = 0;
    for (const [sym, at] of this.bookUpdatedAt) {
      if (!this.orderBooks.has(sym) || !this.isBookTrusted(sym)) continue;
      trustedBooks++;
      if (at >= longSinceMs) liveLong++;
      if (at >= shortSinceMs) liveShort++;
    }
    return { liveShort, liveLong, trustedBooks };
  }

  /**
   * One disagreeing checksum. A TRUSTED symbol becomes suspect and gets ONE book-only resync — unless it re-desynced within
   * the window of its last restore, which confirms it. A SUSPECT symbol only reaches here on a SNAPSHOT (its deltas are
   * dropped), and a mismatching snapshot triggers the episode's one precision re-read, then confirms. An UNTRUSTED symbol
   * only reaches here on its operator re-check snapshot, and the re-check fails.
   * ⛔ Nothing here clears the book. ⛔ Nothing here sends more than one request per episode stage.
   */
  private onBookChecksumMismatch(symbol: string, ours: number, theirs: number, depth: number, venueTimeMs: number | null): void {
    const now = Date.now();
    const rec: BookTrustRecord = this.bookTrust.get(symbol) ?? {
      state: 'trusted', episodeStartIso: null, lastRestoreMs: null, precisionRereadDone: false,
      lastOurs: null, lastTheirs: null, reason: null, recheck: null,
    };
    if (rec.startupVerification) {
      const attempt = this.bookResyncInFlight.get(symbol);
      if (attempt) attempt.sawUnverifiableSnapshot = true;
      return;
    }
    rec.lastOurs = ours;
    rec.lastTheirs = theirs;
    const prec = this.symbolPrecision.get(symbol);
    const tag = `${symbol} ours=${ours} theirs=${theirs} depth=${depth} precision=${prec ? `${prec.price}/${prec.qty}` : '-'} mismatches=${this.bookChecksumMismatches.get(symbol) ?? 0}`;

    if (rec.state === 'untrusted') {
      rec.recheck = null;
      rec.reason = 'recheck_snapshot_mismatch';
      this.bookTrust.set(symbol, rec);
      this.recordBookRecheckFailure(this.bookResyncInFlight.get(symbol), rec.reason);
      console.error(`[#1220][BOOK_RECHECK_FAILED] ${tag} — the re-check snapshot still disagrees; book stays untrusted`);
      this.cancelBookChannel(symbol);
      return;
    }

    if (rec.state === 'trusted') {
      if (rec.lastRestoreMs !== null && now - rec.lastRestoreMs <= this.BOOK_REDESYNC_WINDOW_MS) {
        this.bookTrust.set(symbol, rec);
        this.confirmBookUntrusted(symbol, rec, 'second_desync_within_60s_of_restore');
        return;
      }
      rec.state = 'suspect';
      rec.episodeStartIso = new Date(now).toISOString();
      rec.precisionRereadDone = false;
      rec.reason = 'checksum_mismatch';
      this.bookTrust.set(symbol, rec);
      this.saveBookFleetHoldChange();
      console.warn(`[#1220][BOOK_SUSPECT] ${tag} — book HELD and refused to readers; one book-only resync`);
      this.requestBookResync(symbol, 'unsub_then_sub');
      return;
    }

    const attempt = this.bookResyncInFlight.get(symbol);
    if (!attempt || attempt.phase !== 'snapshot') return;
    if (!rec.precisionRereadDone) {
      rec.precisionRereadDone = true;
      this.clearBookRecoveryTimer(attempt);
      attempt.phase = 'precision';
      attempt.timer = setTimeout(() => {
        if (this.isCurrentBookRecovery(attempt) && attempt.phase === 'precision') {
          this.confirmBookUntrusted(symbol, rec, 'precision_reread_deadline');
        }
      }, this.BOOK_PRECISION_WORK_TIMEOUT_MS);
      console.warn(`[#1220][BOOK_SNAPSHOT_MISMATCH] ${tag} — re-reading the pair's precision from AssetPairs before confirming`);
      void this.rereadPrecisionAndJudge(attempt, theirs, venueTimeMs);
      return;
    }
    this.confirmBookUntrusted(symbol, rec, 'snapshot_mismatch_after_precision_reread');
  }

  /**
   * Pre-audit r3 BLOCKER-3: a mismatching SNAPSHOT proves our computation disagrees with the venue, not that the venue's book
   * is bad — the checksum input has a variable precision. So the held snapshot (deltas are dropped while suspect) is
   * re-verified at the precision Kraken REST states. Still disagreeing => confirmed. Agreeing => our precision was stale:
   * adopt the venue's and take ONE fresh snapshot, because the deltas dropped while suspect leave the held book behind.
   */
  private async rereadPrecisionAndJudge(recovery: BookRecoveryAttempt, theirs: number, venueTimeMs: number | null): Promise<void> {
    // ⛔ Langston Step-4 BLOCKER-1: "WE COULD NOT ASK" IS NOT "THE VENUE ANSWERED AND WE STILL DISAGREE". A transport failure
    // retries with backoff while the book stays held (suspect, refused by every reader); only when every attempt has failed
    // is it confirmed, and the reason names the transport. A venue ANSWER that states no usable precision is judged at the
    // only precision we have, which the snapshot already failed.
    let fresh: { price: number; qty: number } | null = null;
    let answered = false;
    const { symbol, record: rec } = recovery;
    const raw = this.bookRaw.get(symbol);
    const stillReading = () => this.isCurrentBookRecovery(recovery) && recovery.phase === 'precision';
    const attempts = this.PRECISION_REREAD_RETRY_DELAYS_MS.length + 1;
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, this.PRECISION_REREAD_RETRY_DELAYS_MS[attempt - 1]));
      if (!stillReading()) return;
      try {
        fresh = await this.precisionReader(symbol);
        answered = true;
        break;
      } catch (e) {
        if (!stillReading()) return;
        if (e instanceof BookPrecisionMappingFault) {
          this.bumpMap(this.bookPrecisionRefused, symbol);
          this.confirmBookUntrusted(symbol, rec, 'precision_reread_mapping_refused');
          return;
        }
        this.bumpMap(this.bookPrecisionTransportFailures, symbol);
        console.warn(`[#1220][PRECISION_REREAD_TRANSPORT] ${symbol} attempt ${attempt + 1}/${attempts}: ${e instanceof Error ? e.message : String(e)} — book held, not judged`);
      }
    }
    if (!stillReading()) return;
    if (!answered) {
      this.confirmBookUntrusted(symbol, rec, 'precision_reread_transport_failed');
      return;
    }
    const current = this.symbolPrecision.get(symbol);
    if (fresh && raw && (fresh.price !== current?.price || fresh.qty !== current?.qty)
        && this.computeBookChecksum(raw, fresh) === theirs) {
      console.warn(`[#1220][PRECISION_CORRECTED] ${symbol} ${current ? `${current.price}/${current.qty}` : '-'} -> ${fresh.price}/${fresh.qty} — the snapshot matches at the venue's precision; one fresh snapshot to confirm`);
      this.symbolPrecision.set(symbol, fresh);
      this.clearBookRecoveryTimer(recovery);
      recovery.retiredSnapshot = { venueTimeMs };
      this.queueBookResyncFrames(recovery, 'unsub_then_sub');
      return;
    }
    this.confirmBookUntrusted(symbol, rec, fresh ? 'snapshot_mismatch_at_reread_precision' : 'snapshot_mismatch_no_venue_precision');
  }

  private requestBookResync(symbol: string, mode: 'unsub_then_sub' | 'sub_only'): void {
    if (this.bookFleetClosing || this.bookFleetMode === 'closed' || this.withdrawnBookDemand.has(symbol)
      || this.bookResyncInFlight.has(symbol) || this.bookSnapshotBoundaryLost.has(symbol)) return;
    const socket = this.ws;
    if (!socket || !this.isCurrentBookSocket(socket)) {
      console.warn(`[#1220][BOOK_RESYNC_DEFERRED] ${symbol} socket not open — held, nothing cleared; the resync goes out at the next open`);
      return;
    }
    const record = this.bookTrust.get(symbol);
    if (!record || record.state === 'trusted') return;
    this.enqueueBookRecovery(symbol, record, socket, mode, null);
  }

  private requestStartupBookVerification(symbol: string): void {
    if (this.bookFleetClosing || this.withdrawnBookDemand.has(symbol)) return;
    let record = this.bookTrust.get(symbol);
    if (!record && this.normalToKrakenSymbol(symbol)) {
      record = {
        state: 'suspect', episodeStartIso: null, startupVerification: true,
        reason: 'startup_verification', lastRestoreMs: null, precisionRereadDone: false,
        lastOurs: null, lastTheirs: null, recheck: null,
      };
      this.bookTrust.set(symbol, record);
    }
    if (!record?.startupVerification) return;
    if (record.startupSocket !== this.ws) {
      record.startupSocket = this.ws;
      record.startupVerificationFailures = 0;
    }
    if ((record.startupVerificationFailures ?? 0) < 3 && Date.now() >= (record.startupRetryAtMs ?? 0)) {
      this.requestBookResync(symbol, 'sub_only');
    }
  }

  private enqueueBookRecovery(
    symbol: string,
    record: BookTrustRecord,
    socket: WebSocket,
    mode: BookRecoveryAttempt['mode'],
    operator: BookOperatorRequest | null,
  ): BookRecoveryAttempt {
    const attempt: BookRecoveryAttempt = {
      symbol, record, episode: record.episodeStartIso, socket, mode,
      order: 0, phase: 'queued', timer: null, requestId: null,
      retiredSnapshot: null, sawUnverifiableSnapshot: false, operator,
    };
    this.bookResyncInFlight.set(symbol, attempt);
    this.admitBookRecoveries();
    return attempt;
  }

  private isCurrentBookSocket(socket: WebSocket): boolean {
    return this.isConnected && this.ws === socket && socket.readyState === WebSocket.OPEN;
  }

  private isCurrentBookRecovery(attempt: BookRecoveryAttempt): boolean {
    return !this.bookFleetClosing && this.bookFleetMode !== 'closed' && this.isCurrentBookSocket(attempt.socket)
      && this.bookResyncInFlight.get(attempt.symbol) === attempt
      && this.bookTrust.get(attempt.symbol) === attempt.record
      && attempt.record.episodeStartIso === attempt.episode
      && (!attempt.operator || attempt.record.fleetMemberId === attempt.operator.memberId)
      && attempt.record.state !== 'trusted';
  }

  private admitBookRecoveries(): void {
    while (true) {
      let active = 0;
      let next: BookRecoveryAttempt | undefined;
      for (const attempt of this.bookResyncInFlight.values()) {
        if (attempt.phase !== 'queued') {
          active++;
          continue;
        }
        // Map order breaks ties. A known earlier hold keeps its age even after a socket change.
        if (!next || (attempt.episode !== null && (next.episode === null || attempt.episode < next.episode))) {
          next = attempt;
        }
      }
      if (!next || active >= this.BOOK_RECOVERY_SLOTS) return;
      if (!this.isCurrentBookRecovery(next)) {
        this.bookResyncInFlight.delete(next.symbol);
        if (next.operator && next.record.recheck?.requestId === next.operator.receipt.requestId) next.record.recheck = null;
        this.bumpMap(this.bookRecoveryOutcomes, 'recheck_superseded');
        this.settleBookRecheckResponse(next, false, 'recheck_superseded');
        this.recordBookRecheckFailure(next, 'recheck_superseded');
        continue;
      }
      this.bookRecoveryAdmissions++;
      this.bookRecoveryPeakActive = Math.max(this.bookRecoveryPeakActive, active + 1);
      next.order = this.nextBookRecoveryOrder++;
      if (next.operator) void this.prepareOperatorBookRecovery(next, next.operator);
      else this.queueBookResyncFrames(next, next.mode);
    }
  }

  private queueBookResyncFrames(attempt: BookRecoveryAttempt, mode: BookRecoveryAttempt['mode']): void {
    attempt.phase = 'frames';
    attempt.requestId = null;
    attempt.sawUnverifiableSnapshot = false;
    this.queueBookResyncFrame(attempt, mode === 'sub_only' ? 'subscribe' : 'unsubscribe');
  }

  private queueBookResyncFrame(attempt: BookRecoveryAttempt, method: 'unsubscribe' | 'subscribe'): void {
    const { symbol } = attempt;
    this.queueBookRecoveryFrame({
      order: attempt.order,
      isCurrent: () => this.isCurrentBookRecovery(attempt) && attempt.phase === 'frames',
      send: (reserveFrame) => {
        const mapped = attempt.operator
          ? this.hasCurrentBookRecheckMapping(symbol, attempt.operator)
          : this.normalToKrakenSymbol(symbol) !== null;
        if (!mapped) {
          this.refuseBookRecovery(attempt, 'resync_mapping_refused');
          return;
        }
        reserveFrame();
        try {
          if (method === 'unsubscribe') {
            this.sendBookUnsubscribe([symbol]);
            this.queueBookResyncFrame(attempt, 'subscribe');
            return;
          }
          attempt.requestId = this.sendBookSubscribe([symbol]);
        } catch (error) {
          console.error(`[#1226][BOOK_RECOVERY_SEND_FAILED] ${symbol} ${method}:`, error);
          this.refuseBookRecovery(attempt, 'resync_send_failed');
          return;
        }
        if (attempt.requestId === null) {
          this.refuseBookRecovery(attempt, 'resync_mapping_refused');
          return;
        }
        this.bumpMap(this.bookResyncsSent, symbol);
        attempt.phase = 'snapshot';
        attempt.timer = setTimeout(() => this.onBookResyncTimeout(attempt), this.BOOK_RESYNC_TIMEOUT_MS);
        this.settleBookRecheckResponse(attempt, true, 'book_subscribe_sent');
      },
    });
  }

  private queueBookRecoveryFrame(frame: BookRecoveryFrame): void {
    this.bookRecoveryFrames.push(frame);
    this.drainBookRecoveryFrames();
  }

  private drainBookRecoveryFrames(): void {
    if (this.drainingBookRecoveryFrames || this.bookRecoveryFrameTimer !== null) return;
    this.drainingBookRecoveryFrames = true;
    try {
      while (this.bookRecoveryFrames.length > 0) {
        this.bookRecoveryFrames = this.bookRecoveryFrames.filter((frame) => frame.isCurrent());
        if (!this.bookRecoveryFrames.length) return;
        const delay = Math.ceil(this.nextBookRecoveryFrameAt - performance.now());
        if (delay > 0) {
          this.bookRecoveryFrameTimer = setTimeout(() => {
            this.bookRecoveryFrameTimer = null;
            this.drainBookRecoveryFrames();
          }, delay);
          return;
        }
        // All queued frames are ready except for the common budget. The stable sort preserves
        // insertion order for frames of the same attempt.
        this.bookRecoveryFrames.sort((a, b) => a.order - b.order);
        this.bookRecoveryFrames.shift()!.send(() => {
          this.nextBookRecoveryFrameAt = performance.now() + this.BOOK_RECOVERY_FRAME_INTERVAL_MS;
          this.bookRecoveryFrameAttempts++;
        });
      }
    } finally {
      this.drainingBookRecoveryFrames = false;
    }
  }

  private clearBookRecoveryTimer(attempt: BookRecoveryAttempt): void {
    if (attempt.timer !== null) clearTimeout(attempt.timer);
    attempt.timer = null;
  }

  private clearBookResync(attempt: BookRecoveryAttempt, outcome: string, admitNext = true): void {
    if (this.bookResyncInFlight.get(attempt.symbol) !== attempt) return;
    this.clearBookRecoveryTimer(attempt);
    this.bookResyncInFlight.delete(attempt.symbol);
    this.bumpMap(this.bookRecoveryOutcomes, outcome);
    if (admitNext) this.admitBookRecoveries();
  }

  private withdrawBookRecoveryDemand(symbols: string[]): void {
    if (this.bookFleetClosing) return;
    let retired = false;
    for (const symbol of symbols) {
      this.withdrawnBookDemand.add(symbol);
      const attempt = this.bookResyncInFlight.get(symbol);
      if (!attempt) continue;
      if (attempt.requestId !== null || attempt.retiredSnapshot) this.bookSnapshotBoundaryLost.add(symbol);
      attempt.record.recheck = null;
      this.settleBookRecheckResponse(attempt, false, 'demand_withdrawn');
      this.recordBookRecheckFailure(attempt, 'demand_withdrawn');
      this.clearBookResync(attempt, 'demand_withdrawn', false);
      retired = true;
    }
    if (retired) this.admitBookRecoveries();
  }

  private restoreBookRecoveryDemand(symbol: string): void {
    if (!this.withdrawnBookDemand.has(symbol) || !this.normalToKrakenSymbol(symbol)) return;
    this.withdrawnBookDemand.delete(symbol);
    const record = this.bookTrust.get(symbol);
    if (record?.startupVerification) this.requestStartupBookVerification(symbol);
    else if (record?.state === 'suspect') this.requestBookResync(symbol, 'unsub_then_sub');
  }

  private retireSocketBookRecoveries(): void {
    if (this.bookRecoveryFrameTimer !== null) clearTimeout(this.bookRecoveryFrameTimer);
    this.bookRecoveryFrameTimer = null;
    this.bookRecoveryFrames = [];
    for (const attempt of this.bookResyncInFlight.values()) {
      this.clearBookRecoveryTimer(attempt);
      this.bumpMap(this.bookRecoveryOutcomes, 'socket_retired');
      this.settleBookRecheckResponse(attempt, false, 'socket_not_open');
      this.recordBookRecheckFailure(attempt, 'socket_retired');
    }
    this.bookResyncInFlight.clear();
    this.bookSnapshotBoundaryLost.clear();
    this.pendingBookSubscribes.clear();
    for (const record of this.bookTrust.values()) record.recheck = null;
  }

  private refuseBookRecovery(attempt: BookRecoveryAttempt, reason: string): void {
    attempt.record.reason = reason;
    attempt.record.recheck = null;
    if (attempt.record.startupVerification) this.deferStartupBookVerification(attempt.record);
    this.settleBookRecheckResponse(attempt, false, reason);
    this.recordBookRecheckFailure(attempt, reason);
    this.clearBookResync(attempt, reason);
  }

  private deferStartupBookVerification(record: BookTrustRecord): void {
    const failures = record.startupVerificationFailures ?? 0;
    record.startupVerificationFailures = failures + 1;
    record.startupRetryAtMs = Date.now() + Math.min(30, 2 ** Math.min(failures, 5)) * 1_000;
  }

  private settleBookRecheckResponse(attempt: BookRecoveryAttempt, accepted: boolean, reason: string): void {
    const { operator, symbol, record } = attempt;
    const resolve = operator?.resolve;
    if (!operator || !resolve) return;
    operator.resolve = null;
    resolve({
      accepted, reason, state: record.state,
      requestId: operator.receipt.requestId,
      precision: this.symbolPrecision.get(symbol) ?? null,
      precisionSource: operator.precisionSource,
      precisionReadError: operator.precisionReadError,
    });
  }

  private finishBookRecheck(attempt: BookRecoveryAttempt | undefined, outcome: string): BookFleetEvent[] {
    const operator = attempt?.operator;
    if (!attempt || !operator || operator.finished) return [];
    operator.finished = true;
    const recheck = { ...operator.receipt, finishedAt: new Date().toISOString(), outcome };
    this.lastBookRecheck.set(attempt.symbol, {
      ...recheck, episode: attempt.episode, memberId: operator.memberId ?? null,
    });
    return operator.memberId ? [{ kind: 'rechecked', id: operator.memberId, recheck }] : [];
  }

  private recordBookRecheckFailure(attempt: BookRecoveryAttempt | undefined, reason: string): void {
    const events = this.finishBookRecheck(attempt, reason);
    if (events.length) this.saveBookFleetHoldChange(...events);
  }

  private onBookResyncTimeout(attempt: BookRecoveryAttempt): void {
    if (!this.isCurrentBookRecovery(attempt) || attempt.phase !== 'snapshot') return;
    const { symbol, record: rec } = attempt;
    // A snapshot carries no request ID. A later same-socket subscribe cannot disambiguate
    // a late snapshot from this unanswered request. A new socket supplies that boundary.
    this.bookSnapshotBoundaryLost.add(symbol);
    const reason = attempt.sawUnverifiableSnapshot
      ? 'resync_snapshot_unverifiable_within_30s'
      : 'resync_no_snapshot_within_30s';
    if (rec.startupVerification) {
      rec.reason = reason;
      this.deferStartupBookVerification(rec);
      this.cancelBookChannel(symbol);
    } else if (rec.state === 'suspect') {
      this.confirmBookUntrusted(symbol, rec, reason);
    } else if (rec.state === 'untrusted' && rec.recheck) {
      rec.recheck = null;
      rec.reason = reason;
      this.recordBookRecheckFailure(attempt, reason);
      console.error(`[#1220][BOOK_RECHECK_EXPIRED] ${symbol} reason=${reason} — book stays untrusted`);
      this.cancelBookChannel(symbol);
    }
  }

  /** Cancel the BOOK channel only; the ticker is untouched. A rejected cancel is counted, never retried. */
  private cancelBookChannel(symbol: string): void {
    const socket = this.ws;
    const record = this.bookTrust.get(symbol);
    if (!socket || !record || !this.isCurrentBookSocket(socket)) return;
    const attempt = this.bookResyncInFlight.get(symbol);
    if (attempt?.phase === 'cleanup') return;
    if (attempt) {
      this.clearBookRecoveryTimer(attempt);
      attempt.phase = 'cleanup';
    }
    const episode = record.episodeStartIso;
    this.queueBookRecoveryFrame({
      order: attempt?.order ?? this.nextBookRecoveryOrder++,
      isCurrent: () => !this.bookFleetClosing && this.isCurrentBookSocket(socket) && this.bookTrust.get(symbol) === record
        && record.episodeStartIso === episode && (record.state === 'untrusted' || record.startupVerification === true)
        && (!attempt || this.isCurrentBookRecovery(attempt)),
      send: (reserveFrame) => {
        try {
          if (this.normalToKrakenSymbol(symbol)) {
            reserveFrame();
            this.sendBookUnsubscribe([symbol]);
          }
        } catch (e) {
          console.error(`[#1220][BOOK_CANCEL_ERROR] ${symbol}:`, e instanceof Error ? e.message : e);
        } finally {
          if (attempt) this.clearBookResync(attempt, record.reason ?? 'book_cleanup');
        }
      },
    });
  }

  private confirmBookUntrusted(symbol: string, rec: BookTrustRecord, reason: string): void {
    this.bumpBookEpoch(symbol); // B-STALE-BOOK-DEPTH-REFUSAL P-4: trust transition
    rec.state = 'untrusted';
    rec.reason = reason;
    rec.recheck = null;
    const confirmedAt = new Date().toISOString();
    rec.episodeStartIso ??= confirmedAt;
    this.bookTrust.set(symbol, rec);
    this.bumpMap(this.bookTrustConfirmed, symbol);
    const prec = this.symbolPrecision.get(symbol);
    console.error(`[#1220][BOOK_UNTRUSTED] ${symbol} reason=${reason} ours=${rec.lastOurs ?? '-'} theirs=${rec.lastTheirs ?? '-'} precision=${prec ? `${prec.price}/${prec.qty}` : '-'} mismatches=${this.bookChecksumMismatches.get(symbol) ?? 0} — book channel cancelled, no further book requests, ticker untouched`);
    this.cancelBookChannel(symbol);
    const metadata = {
      symbol, reason, episode_start: rec.episodeStartIso,
      ours: rec.lastOurs, theirs: rec.lastTheirs, precision: prec ?? null,
      mismatches: this.bookChecksumMismatches.get(symbol) ?? 0,
      resyncs_sent: this.bookResyncsSent.get(symbol) ?? 0,
      subscribe_rejected: this.bookSubscribeRejected.get(symbol) ?? 0,
      book_unsub_rejected: this.bookUnsubRejected.get(symbol) ?? 0,
      state: rec.state,
    };
    if (this.bookFleetOwner) {
      if (!rec.fleetMemberId) {
        rec.fleetMemberId = randomUUID();
        this.saveBookFleetHoldChange({
          kind: 'confirmed',
          confirmation: {
            id: rec.fleetMemberId, symbol, episodeStartIso: rec.episodeStartIso, confirmedAt, reason,
            ours: metadata.ours, theirs: metadata.theirs, precision: metadata.precision,
            mismatches: metadata.mismatches, resyncs: metadata.resyncs_sent,
            subscribeRejected: metadata.subscribe_rejected, unsubscribeRejected: metadata.book_unsub_rejected,
          },
        });
      } else {
        this.saveBookFleetHoldChange();
      }
      return;
    }
    void import('../../services/system-alerts.js')
      .then(({ addAlert }) => addAlert({
        triggers_at: new Date(), category: 'breakage', severity: 'warning',
        title: `Crypto order book for ${symbol} no longer matches Kraken — its book is switched off`,
        body: `The order book we keep for ${symbol} stopped matching Kraken's own checksum and did not recover (${reason}). `
          + `Its book feed is cancelled and every reader now refuses it. Prices for ${symbol} come from the ticker feed and the regular price poll until a re-check passes; for the moment between the switch-off and the next ticker update, its last book-written price is refused too. `
          + `To re-check: POST /api/active-engine/book-recheck/${encodeURIComponent(symbol)} with {"by": "<actor>"}. A matching snapshot restores the book and resolves this alert. Never ack it (#982).`,
        metadata,
        dedupe_key: `book_untrusted:${symbol}:${rec.episodeStartIso}`,
      }))
      .catch((e) => console.error('[#1220][BOOK_UNTRUSTED] alert raise failed:', e instanceof Error ? e.message : e));
  }

  /** A verified match on a non-trusted book. A restore from UNTRUSTED came from an operator re-check and resolves its alert. */
  private restoreBookTrust(symbol: string, ours: number): void {
    const rec = this.bookTrust.get(symbol);
    if (!rec) return;
    this.bumpBookEpoch(symbol); // B-STALE-BOOK-DEPTH-REFUSAL P-4: trust transition
    const wasUntrusted = rec.state === 'untrusted';
    const recheck = rec.recheck;
    const memberId = rec.fleetMemberId;
    const attempt = this.bookResyncInFlight.get(symbol);
    const recheckEvents = this.finishBookRecheck(attempt, 'snapshot_verified');
    rec.state = 'trusted';
    rec.lastRestoreMs = rec.startupVerification ? null : Date.now();
    rec.reason = null;
    rec.recheck = null;
    rec.fleetMemberId = undefined;
    if (rec.startupVerification) rec.startupVerification = false;
    else {
      if (memberId) recheckEvents.push({
        kind: 'recovered',
        id: memberId,
        recovery: { at: new Date().toISOString(), checksum: ours, by: recheck?.by ?? BOOK_FLEET_RESOLVER },
      });
      this.saveBookFleetHoldChange(...recheckEvents);
    }
    if (attempt) this.clearBookResync(attempt, 'snapshot_verified');
    console.warn(`[#1220][BOOK_TRUST_RESTORED] ${symbol} crc=${ours} from=${wasUntrusted ? 'untrusted (re-check)' : 'suspect (resync)'} episode=${rec.episodeStartIso ?? '-'}`);
    if (wasUntrusted && recheck && rec.episodeStartIso) {
      const keys = new Set(rec.legacyKeys);
      if (!memberId) keys.add(`book_untrusted:${symbol}:${rec.episodeStartIso}`);
      rec.legacyKeys = [];
      void import('../../services/system-alerts.js')
        .then(({ resolveAlertsByDedupeKey }) => Promise.all([...keys].map((key) => resolveAlertsByDedupeKey(
          key, recheck.by, `#1220 book-recheck snapshot match ${symbol} crc=${ours}`, 'engine'))))
        .catch((e) => console.error('[#1220][BOOK_TRUST_RESTORED] alert resolve failed:', e instanceof Error ? e.message : e));
    }
  }

  private hasCurrentBookRecheckMapping(symbol: string, operator: BookOperatorRequest): boolean {
    return sameBookPair(operator.pair, resolveBookPair(symbol)) && this.normalToKrakenSymbol(symbol) === operator.wireSymbol;
  }

  async requestBookFleetRecheck(accountId: string, by: string) {
    const targets: BookRecheckTarget[] = [];
    for (const [symbol, record] of this.bookTrust) {
      if (record.state !== 'untrusted' || !record.episodeStartIso || record.startupVerification
          || (!record.fleetMemberId && !record.legacyKeys?.length)) continue;
      const pair = resolveBookPair(symbol);
      if (pair) targets.push({ symbol, record, episode: record.episodeStartIso, memberId: record.fleetMemberId, pair });
    }
    targets.sort((a, b) => a.episode.localeCompare(b.episode) || a.symbol.localeCompare(b.symbol));
    return Promise.all(targets.map(async (target) => {
      const result = await this.reserveBookRecheck(target.symbol, by, accountId, target);
      const status = !result.accepted ? 'refused' : result.reason === 'book_recheck_queued' ? 'queued' : 'accepted';
      return { symbol: target.symbol, episode: target.episode, memberId: target.memberId ?? null, status, ...result };
    }));
  }

  async requestBookRecheck(symbol: string, by: string, accountId: string | null = null): Promise<BookRecheckResult> {
    const { requestId: _requestId, ...result } = await this.reserveBookRecheck(normalizeToInternalSymbol(symbol), by, accountId);
    return result;
  }

  /** Reserve before the precision await so one current member occurrence cannot have competing actors or wire attempts. */
  private reserveBookRecheck(symbol: string, by: string, accountId: string | null, target?: BookRecheckTarget): Promise<BookRecheckAdmission> {
    const rec = this.bookTrust.get(symbol);
    const precision = this.symbolPrecision.get(symbol) ?? null;
    const precisionSource = precision ? 'held_unchanged' : 'none';
    const refuse = (reason: string) => Promise.resolve<BookRecheckAdmission>({
      accepted: false, reason, state: rec?.state ?? 'trusted', precision, precisionSource, precisionReadError: null,
    });
    if (this.bookFleetClosing || this.bookFleetMode === 'closed') return refuse('fleet_custody_unavailable');
    if (!rec || rec.state !== 'untrusted') return refuse('book_not_untrusted');
    if (target && (target.record !== rec || target.episode !== rec.episodeStartIso || target.memberId !== rec.fleetMemberId
        || rec.startupVerification)) return refuse('recheck_superseded');
    const currentPair = resolveBookPair(symbol);
    if (target && !sameBookPair(target.pair, currentPair)) return refuse('resync_mapping_refused');
    if (rec.recheck || this.bookResyncInFlight.has(symbol)) return refuse('recheck_in_flight');
    const socket = this.ws;
    if (!socket || !this.isCurrentBookSocket(socket)) return refuse('socket_not_open');
    if (this.bookSnapshotBoundaryLost.has(symbol)) return refuse('recheck_requires_fresh_socket');
    const wireSymbol = this.normalToKrakenSymbol(symbol);
    if (!currentPair || !wireSymbol) return refuse('resync_mapping_refused');
    const receipt = { requestId: randomUUID(), accountId, by, requestedAt: new Date().toISOString() };
    rec.recheck = { by, requestId: receipt.requestId };
    const operator: BookOperatorRequest = {
      receipt, pair: currentPair, wireSymbol, memberId: rec.fleetMemberId, finished: false,
      precisionSource, precisionReadError: null, resolve: null,
    };
    const response = new Promise<BookRecheckAdmission>((resolve) => { operator.resolve = resolve; });
    const attempt = this.enqueueBookRecovery(symbol, rec, socket, 'sub_only', operator);
    if (attempt.phase === 'queued') this.settleBookRecheckResponse(attempt, true, 'book_recheck_queued');
    return response;
  }

  private async prepareOperatorBookRecovery(attempt: BookRecoveryAttempt, operator: BookOperatorRequest): Promise<void> {
    const { symbol } = attempt;
    attempt.phase = 'precision';
    if (!this.hasCurrentBookRecheckMapping(symbol, operator)) {
      this.refuseBookRecovery(attempt, 'resync_mapping_refused');
      return;
    }
    const stillReading = () => this.isCurrentBookRecovery(attempt) && attempt.phase === 'precision';
    attempt.timer = setTimeout(() => {
      if (stillReading()) this.refuseBookRecovery(attempt, 'recheck_precision_deadline');
    }, this.BOOK_PRECISION_WORK_TIMEOUT_MS);
    let fresh: { price: number; qty: number } | null = null;
    try {
      fresh = await this.precisionReader(symbol);
    } catch (e) {
      if (!stillReading()) return;
      operator.precisionReadError = e instanceof Error ? e.message : String(e);
      if (e instanceof BookPrecisionMappingFault) {
        this.bumpMap(this.bookPrecisionRefused, symbol);
        this.refuseBookRecovery(attempt, 'resync_mapping_refused');
        return;
      }
      this.bumpMap(this.bookPrecisionTransportFailures, symbol);
      console.error(`[#1220][RECHECK_PRECISION_FAILED] ${symbol}: ${operator.precisionReadError}`);
    }
    if (!stillReading()) return;
    if (!this.hasCurrentBookRecheckMapping(symbol, operator)) {
      this.refuseBookRecovery(attempt, 'resync_mapping_refused');
      return;
    }
    if (fresh) {
      this.symbolPrecision.set(symbol, fresh);
      operator.precisionSource = 'asset_pairs';
    }
    this.clearBookRecoveryTimer(attempt);
    this.queueBookResyncFrames(attempt, 'sub_only');
    this.settleBookRecheckResponse(attempt, true, 'book_recheck_queued');
  }

  /**
   * Langston Step-4 judgement 6: trust (like the book itself) is keyed by `mapKrakenPairToInternalSymbol` in the handler,
   * while readers and the subscribe filter key by `normalizeToInternalSymbol`. A pair where the two disagree has never had a
   * servable book, so this adds no exposure — but it was UNPROVEN, so it is now checked once per process over every mapped
   * pair, logged, and served on the book-integrity counters. A check, not a guard: it never blocks a start.
   */
  checkSymbolKeyAgreement(): void {
    const mappings = krakenAssetPairsService.getAllMappings();
    if (mappings.length === 0) return; // the map has not loaded; the next open runs it
    const examples: string[] = [];
    let disagree = 0;
    for (const e of mappings) {
      const handlerKey = this.mapKrakenPairToInternalSymbol(e.krakenWsPair);
      const readerKey = normalizeToInternalSymbol(e.internalSymbol);
      if (handlerKey !== readerKey) {
        disagree++;
        if (examples.length < 10) examples.push(`${e.krakenWsPair}: handler=${handlerKey ?? 'null'} reader=${readerKey}`);
      }
    }
    this.symbolKeyDisagreements = { checkedAtIso: new Date().toISOString(), pairs: mappings.length, disagree, examples };
    const line = `[#1220][SYMBOL_KEY_AGREEMENT] pairs=${mappings.length} disagree=${disagree}${examples.length ? ` examples=${JSON.stringify(examples)}` : ''}`;
    if (disagree > 0) console.warn(line); else console.log(line);
  }

  // ==========================================
  // Directive 9.0.A: Safe Heartbeat Monitor
  // ==========================================

  /**
   * Directive 9.0.A: Start 9.0 heartbeat monitor (15s check interval)
   * Triggers safe resubscribe if feed stalls >60s
   */
  start90HeartbeatMonitor(): void {
    if (this.heartbeat90Interval) {
      clearInterval(this.heartbeat90Interval);
    }

    console.log('[9.0][HEARTBEAT] Starting 9.0 heartbeat monitor (15s interval, 60s timeout)');
    this.lastHeartbeat = Date.now();

    this.heartbeat90Interval = setInterval(() => {
      const delta = Date.now() - this.lastHeartbeat;
      
      // Log heartbeat status
      console.log(`[9.0][HEARTBEAT] WebSocket heartbeat received at ${new Date().toISOString()}`);
      
      if (delta > this.HEARTBEAT_90_TIMEOUT_MS) {
        this.missedHeartbeats++;
        console.warn(`[9.0][HEARTBEAT] Missed heartbeat (>${this.HEARTBEAT_90_TIMEOUT_MS / 1000}s). Triggering Safe Resubscribe...`);
        console.log(`[9.0][HEALTH] Missed heartbeat detected (count: ${this.missedHeartbeats})`);
        this.softResubscribeAll();
      }
    }, this.HEARTBEAT_90_CHECK_MS);
  }

  /**
   * Directive 9.0.A: Stop 9.0 heartbeat monitor
   */
  stop90HeartbeatMonitor(): void {
    if (this.heartbeat90Interval) {
      clearInterval(this.heartbeat90Interval);
      this.heartbeat90Interval = null;
      console.log('[9.0][HEARTBEAT] Stopped 9.0 heartbeat monitor');
    }
  }

  /**
   * Directive 9.0.A: Handle heartbeat message (call on any valid message)
   */
  private handleHeartbeatMessage(): void {
    this.lastHeartbeat = Date.now();
  }

  /**
   * Directive 9.0.A: Safe Resubscribe All - clears volatile state before reconnecting
   * Critical from Directive 8.9.5: includes state clearing
   */
  async softResubscribeAll(): Promise<void> {
    this.obj5?.localAction('soft_resubscribe');
    const work = this.obj5?.begin('soft_resubscribe');
    console.warn('[9.0] Triggering Safe Resubscribe...');
    this.resubscribeEvents++;
    this.bookConnEpoch++; // B-STALE-BOOK-DEPTH-REFUSAL P-4: connection epoch

    // 1. Force Close WebSocket
    if (this.ws) {
      try {
        this.ws.close(4090, 'Safe resubscribe - heartbeat timeout');
      } catch (e) {
        // Ignore close errors
      }
    }

    // 2. CLEAR ALL VOLATILE STATE (Critical from Directive 8.9.5)
    this.orderBooks.clear();
    this.symbolStats.clear();
    this.firstTickReceived.clear();
    this.tickFrequencyData.clear();
    this.lastBroadcastTime.clear();
    this.subscriptionAcks.clear();
    
    console.log('[9.0][HEALTH] Cleared all volatile state for safe resubscribe');

    // 3. Mark as reconnecting
    // (#1220 r4 B3: `isConnecting` is no longer zeroed — `connect()` refuses on the socket's own state.)
    this.isConnected = false;
    this.i8cIsReconnecting = true;

    // 4. Reconnect after short delay (3s per directive)
    const symbolsToResubscribe = Array.from(this.subscribedSymbols);
    const resetGeneration = this.subscriptionResetGeneration;
    this.subscribedSymbols.clear();
    this.pendingSubscriptions.clear();

    setTimeout(async () => {
      console.log(`[9.0][HEALTH] Reconnecting with ${symbolsToResubscribe.length} symbols...`);
      if (this.ws?.readyState !== WebSocket.OPEN && this.ws?.readyState !== WebSocket.CONNECTING) {
        this.obj5?.beforeEffect(work);
      }
      await this.connect();
      
      // Wait for connection to establish
      await new Promise(resolve => setTimeout(resolve, 1000));
      this.obj5?.beforeEffect(work);
      this.obj5?.end(work);
      
      if (this.isConnected && this.subscriptionResetGeneration === resetGeneration && symbolsToResubscribe.length > 0) {
        const refreshed = this.refreshSubscriptions(symbolsToResubscribe);
        console.log(`[9.0][HEALTH] Resubscribed to ${refreshed.length} symbols`);
      }
      // #1222 OBJ-5 (F-3): the snapshot above is ACKed symbols only — anything pending was cleared with it and lost.
      // The intent restore sends what is wanted and still missing; not connected yet ⇒ one deferred line, and the
      // audit restores on its next tick.
      await this.restoreIntent('soft_resubscribe');
    }, 3000);
  }

  /**
   * Directive 9.0.A: Get 9.0 health metrics
   */
  get90HealthMetrics(): { missedHeartbeats: number; resubscribeEvents: number; lastHeartbeat: Date } {
    return {
      missedHeartbeats: this.missedHeartbeats,
      resubscribeEvents: this.resubscribeEvents,
      lastHeartbeat: new Date(this.lastHeartbeat)
    };
  }
  private obj5Snapshot() {
    return snapshotObj5({
      owners: this.subscriptionIntent, subscribed: this.subscribedSymbols, pending: this.pendingSubscriptions,
      acks: this.subscriptionAcks, requests: this.subscriptionRequests,
    });
  }

  obj5ArmState() {
    let hasPaperOwner = false;
    for (const reasons of this.subscriptionIntent.values()) {
      if (reasons.has('rtb:paper')) {
        hasPaperOwner = true;
        break;
      }
    }
    return {
      socket: this.isConnected && this.ws?.readyState === WebSocket.OPEN ? this.ws : null,
      generation: this.socketGeneration,
      hasPaperOwner,
    };
  }

  markObj5OperatorSubscription(): void {
    this.obj5?.localAction('operator_subscription');
  }
}

const obj5Host = createObj5HostRecorder();
export const krakenWebSocketAdapter = new KrakenWebSocketAdapter(obj5Host?.recorder);
obj5Host?.start(() => krakenWebSocketAdapter.obj5ArmState());
