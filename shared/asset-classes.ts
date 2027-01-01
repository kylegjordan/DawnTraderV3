/**
 * ══════════════════════════════════════════════════════════════════════════════
 * B69 — Asset Class as First-Class Schema Dimension
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Single source of truth for the asset-class taxonomy that flows through
 * scan → signal → trade → exit → archive uniformly. Replaces hardcoded
 * 'crypto_spot' literals scattered through the codebase. Adding a new asset
 * class going forward is a one-page runbook (`B69_NEW_ASSET_CLASS_RUNBOOK.md`),
 * not a cross-cutting code change.
 *
 * Per Kyle directive 2026-05-03 + Langston-approved scope cc-inbox #890 +
 * pre-audit cc-inbox #891.
 *
 * Three orthogonal dimensions encoded in the IDs:
 *   - Underlying:    crypto / equity / commodity / fx
 *   - Wrapper:       native / tokenized (Backed Finance / xWrapped)
 *   - Instrument:    spot / perpetual swap / dated futures
 *
 * The xstock_* prefix preserves the equity_spot / equity_futures names for
 * whenever real (non-tokenized) equities arrive — no naming collision later.
 *
 * 4 currently-active classes (scanned or trading) + 4 reserved-future entries
 * (registered now so the IDs are immutable; rows materialize when each class
 * goes live).
 *
 * Lives in `shared/` so server + client both import from one place.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 */

/** Const-as-enum pattern: object literal preserves the union-of-string-literals
 *  type, enabling typed lookups + exhaustiveness checks at the call site. */
export const ASSET_CLASSES = {
  // ─── Currently scanned / traded ─────────────────────────────────────────
  CRYPTO_SPOT:       'crypto_spot',
  CRYPTO_PERP:       'crypto_perp',
  XSTOCK_SPOT:       'xstock_spot',        // tokenized equity on Kraken spot
  XSTOCK_PERP:       'xstock_perp',        // tokenized equity perp on Kraken Futures
  // ─── Reserved for future (registered now, no rows yet) ──────────────────
  EQUITY_SPOT:       'equity_spot',        // real equities on a real exchange
  EQUITY_FUTURES:    'equity_futures',     // real dated equity-index futures
  COMMODITY_FUTURES: 'commodity_futures',  // real commodity futures
  FX_SPOT:           'fx_spot',            // foreign exchange spot
} as const;

export type AssetClass = typeof ASSET_CLASSES[keyof typeof ASSET_CLASSES];

/** Per-class metadata. Future fields (frictionTier, defaultFeeModel,
 *  defaultSlippageModel, sessionHours) documented but not wired in B69. */
export interface AssetClassMeta {
  id: AssetClass;
  displayName: string;
  defaultExchange: string;
  /** True if this class is scanned or trading today; false for reserved-future. */
  active: boolean;
  /** Archive table name from B74 pipeline; null when no archiver yet. */
  archiveOhlcTable: string | null;
  archiveTickerTable: string | null;
  /** UI badge color (Tailwind class fragment). Optional cosmetic hint. */
  badgeColor?: string;
  /** One-liner describing what this class is. */
  description: string;
}

export const ASSET_CLASS_REGISTRY: Record<AssetClass, AssetClassMeta> = {
  crypto_spot: {
    id: 'crypto_spot',
    displayName: 'Crypto Spot',
    defaultExchange: 'kraken',
    active: true,
    archiveOhlcTable: 'crypto_spot_ohlc_1m',
    archiveTickerTable: 'crypto_spot_ticker_snap',
    badgeColor: 'bg-orange-100 text-orange-800',
    description: 'Native cryptocurrency on a spot venue (BTC/USD, ETH/USD, etc.)',
  },
  crypto_perp: {
    id: 'crypto_perp',
    displayName: 'Crypto Perp',
    defaultExchange: 'kraken-futures',
    active: true,
    archiveOhlcTable: 'crypto_perp_ohlc_1m',     // P19-B-PERPFEED OBJ-2 (capture-only leg)
    archiveTickerTable: 'crypto_perp_ticker_snap',
    badgeColor: 'bg-amber-100 text-amber-800',
    description: 'Native cryptocurrency perpetual swap contract',
  },
  xstock_spot: {
    id: 'xstock_spot',
    displayName: 'xStock Spot',
    defaultExchange: 'kraken-equities',
    active: true,
    archiveOhlcTable: 'xstock_spot_ohlc_1m',     // B79.0e renamed from equity_spot_*
    archiveTickerTable: 'xstock_spot_ticker_snap',
    badgeColor: 'bg-blue-100 text-blue-800',
    description: 'Tokenized equity (Backed Finance xStock) on Kraken spot (ws-equities.kraken.com)',
  },
  xstock_perp: {
    id: 'xstock_perp',
    displayName: 'xStock Perp',
    defaultExchange: 'kraken-futures',
    active: true,
    archiveOhlcTable: 'xstock_perp_ohlc_1m',     // B79.0e renamed from equity_perp_*
    archiveTickerTable: 'xstock_perp_ticker_snap',
    badgeColor: 'bg-indigo-100 text-indigo-800',
    description: 'Tokenized equity perpetual swap (PF_*XUSD on Kraken Futures)',
  },
  equity_spot: {
    id: 'equity_spot',
    displayName: 'Equity Spot',
    defaultExchange: 'unknown',
    active: false,
    archiveOhlcTable: null,
    archiveTickerTable: null,
    badgeColor: 'bg-emerald-100 text-emerald-800',
    description: 'Real (non-tokenized) equities on a real exchange (future)',
  },
  equity_futures: {
    id: 'equity_futures',
    displayName: 'Equity Futures',
    defaultExchange: 'unknown',
    active: false,
    archiveOhlcTable: null,
    archiveTickerTable: null,
    badgeColor: 'bg-teal-100 text-teal-800',
    description: 'Real dated equity-index futures (future)',
  },
  commodity_futures: {
    id: 'commodity_futures',
    displayName: 'Commodity Futures',
    defaultExchange: 'unknown',
    active: false,
    archiveOhlcTable: null,
    archiveTickerTable: null,
    badgeColor: 'bg-yellow-100 text-yellow-800',
    description: 'Real commodity futures contracts (future)',
  },
  fx_spot: {
    id: 'fx_spot',
    displayName: 'FX Spot',
    defaultExchange: 'unknown',
    active: false,
    archiveOhlcTable: null,
    archiveTickerTable: null,
    badgeColor: 'bg-slate-100 text-slate-800',
    description: 'Foreign exchange spot pairs (future)',
  },
};

/** Returns only asset classes that are currently scanned or trading.
 *  Used by UI filter dropdowns + dashboard rendering to hide reserved-future
 *  entries until they actually have data. */
export function getActiveAssetClasses(): AssetClass[] {
  return Object.values(ASSET_CLASSES).filter(
    (id) => ASSET_CLASS_REGISTRY[id].active,
  );
}

/** True iff `value` is a registered asset-class ID.
 *  B-SYMBOL-CLASS-IDENTITY: own-property test. The previous `value in
 *  ASSET_CLASS_REGISTRY` also accepted inherited names ('constructor',
 *  'toString', '__proto__'), which the instrument key must refuse. */
export function isValidAssetClass(value: string): value is AssetClass {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ASSET_CLASS_REGISTRY, value);
}

/**
 * P19-B4a (C4 / Langston condition C1) — return a stamped asset-class value ONLY
 * if it is a VALID registered class, else `null`. Used at prefer-stamp sites to
 * trust the upstream stamp (`signal.assetClass` / `metadata.assetClass` /
 * `position.assetClass`) without trusting a garbage/legacy/typo'd value from a
 * loose jsonb blob — a present-but-invalid stamp is treated as MISSING (caller
 * falls through to `safeResolveAssetClass`, then skips). "Trust a *valid* stamp,"
 * not "trust the stamp."
 */
export function asValidAssetClass(value: unknown): AssetClass | null {
  return typeof value === 'string' && isValidAssetClass(value) ? value : null;
}

// ─── Symbol-pattern matchers ────────────────────────────────────────────────
//
// Per Langston cc-inbox #890 O.1 + #891 D.5: tighter regex anchors so xstock
// patterns can't false-positive on crypto edge cases. Patterns operate on
// EITHER raw Kraken symbol form OR canonical (BASE/QUOTE) form — caller
// decides which to pass in. Best practice: pass RAW symbol at INSERT sites
// (where it's still raw from the data source) so the PF_*XUSD marker is
// preserved for xstock_perp detection. Once stored on a row, downstream
// consumers read assetClass from the row, never re-resolve.

/**
 * P19-B6.5d — SSOT floor for ticker base length. Widened from an implicit 2 to
 * 1 so single-letter bases classify (the live `A/EUR@kraken` classify
 * fall-through: A = Vaulta, a real Kraken-spot crypto). Mirrors
 * `CRYPTO_SPOT_BASE_MAX_LEN`: ONE constant feeds every resolver regex so the
 * floor cannot drift between this classifier and `symbol-normalize.ts`. The MAX
 * tripwire still alarms on implausibly-long garbage; 1 is simply the smallest
 * legal base. Collision precedence is UNAFFECTED — XSTOCK_SPOT_DISPLAY and
 * XSTOCK_SPOT_KRAKEN_COLLISIONS are consulted BEFORE the widened crypto
 * canonical in `resolveAssetClass`, so a single-letter crypto match can never
 * shadow an xStock collision ticker.
 */
export const TICKER_BASE_MIN_LEN = 1;

/**
 * P19-B6.5f (reorg-B1) — SSOT quote-currency LENGTH bound (mirrors the base-length
 * SSOT pattern). ONE constant feeds `CRYPTO_SPOT_CANONICAL`, `XSTOCK_SPOT_DISPLAY`, and
 * the `symbol-normalize.ts` matchers so the quote-length cap cannot drift between asset
 * classes or files. MAX = the longest CONFIRMED live Kraken quote leg, enumerated from
 * `/0/public/AssetPairs` 2026-06-19 (1,552 pairs → longest = 5: EUROP / PYUSD / RLUSD).
 * Widened from an implicit 4 — that 4-char cap silently dropped the 5-char stablecoin
 * quotes (the 6 B6.5e `classify-fallthrough-active` alerts). Re-check when the discovered
 * quote set grows (the loud `classify-unknown-quote` alert flags drift between audits).
 */
export const QUOTE_LEN_MIN = 3;
export const QUOTE_LEN_MAX = 5;

/** xStock perp on Kraken Futures: `PF_<TICKER>XUSD` raw form.
 *  Tighter anchor: ticker is TICKER_BASE_MIN_LEN-6 capital letters; quote USD/EUR/GBP.
 *  ⚠️ P19-B-PERPFEED §3: this SHAPE test is NOT a classification authority — 14
 *  live crypto perp bases ending in X (PF_TRXUSD, PF_AVAXUSD, PF_DYDXUSD, …)
 *  match it and would be silently truncated/misclassified. It survives ONLY as
 *  the boot-window fallback below, before the membership registries load. */
const XSTOCK_PERP_RAW = new RegExp(
  `^PF_[A-Z]{${TICKER_BASE_MIN_LEN},6}X(USD|EUR|GBP)$`,
);

// ── P19-B-PERPFEED OBJ-4: Kraken Futures MEMBERSHIP registries ──────────────
// Positive membership on BOTH sides + UNCLASSIFIED-refuse (no default-else) —
// the class of a venue symbol is a FIELD-DRIVEN fact from the instruments
// payload (base/category/lastTradingTime), never a symbol-shape inference
// (PF_SPXUSD is a memecoin; 20 dated FF_/FI_ futures share the PF_ price shape).
// Same registered-set pattern as XSTOCK_SPOT_SYMBOLS: populated by the server
// at leg start / universe recompute; empty pre-registration (boot window).
//
// Step-4 BLOCKER-C redesign (Langston 2026-08-17): readiness is PER-SIDE and
// EXPLICIT — a side is "complete" only when its registration came from the
// full classified live payload (the recompute), never merely from being
// non-empty. The static equity JSON registers 10 of 16 live names (#687), so
// it must NOT arm the refuse path. The resolver throws UNCLASSIFIED only when
// BOTH sides are complete; otherwise membership-first-then-shape-fallback —
// which means a shipped-but-gated-OFF deploy behaves exactly as pre-batch
// (fail-closed batches must not ARM latent throws that switch-on disarms).
//
// Step-4 FINDING-D: the crypto side carries the payload's own `base`/`quote`
// per symbol (a Map, not a bare Set) so the canonical form is field-driven —
// PF_XBTUSD maps via base "BTC", never a string slice (slice(3,-3) gave XBT,
// the one venue symbol where slicing and the payload disagree — the highest-OI
// perp on the venue).
export const XSTOCK_PERP_VENUE_SYMBOLS: Set<string> = new Set();
export const CRYPTO_PERP_VENUE_SYMBOLS: Set<string> = new Set();
/** venue symbol → { base, quote } from the instruments payload (crypto side). */
export const CRYPTO_PERP_VENUE_INFO: Map<string, { base: string; quote: string }> = new Map();

let xstockPerpRegistryComplete = false;
let cryptoPerpRegistryComplete = false;
export function isXstockPerpRegistryComplete(): boolean { return xstockPerpRegistryComplete; }
export function isCryptoPerpRegistryComplete(): boolean { return cryptoPerpRegistryComplete; }

export function registerXstockPerpVenueSymbols(symbols: readonly string[], opts?: { complete?: boolean }): void {
  for (const s of symbols) XSTOCK_PERP_VENUE_SYMBOLS.add(s);
  if (opts?.complete) xstockPerpRegistryComplete = true;
}
export interface CryptoPerpVenueEntry { symbol: string; base: string; quote: string }
export function registerCryptoPerpVenueSymbols(entries: readonly CryptoPerpVenueEntry[], opts?: { complete?: boolean }): void {
  for (const e of entries) {
    CRYPTO_PERP_VENUE_SYMBOLS.add(e.symbol);
    CRYPTO_PERP_VENUE_INFO.set(e.symbol, { base: e.base, quote: e.quote });
  }
  if (opts?.complete) cryptoPerpRegistryComplete = true;
}
/** Test-only: reset registries + readiness (vitest per-file isolation makes
 *  cross-file leakage invisible — see the Step-4 note cross-referencing
 *  b74-symbol-canonicalizer-perp.test.ts vs the perpfeed tests). */
export function __resetPerpRegistriesForTest(): void {
  XSTOCK_PERP_VENUE_SYMBOLS.clear();
  CRYPTO_PERP_VENUE_SYMBOLS.clear();
  CRYPTO_PERP_VENUE_INFO.clear();
  xstockPerpRegistryComplete = false;
  cryptoPerpRegistryComplete = false;
}

/** xStock spot display form (Kraken Pro): `<TICKER>x/<QUOTE>`. This form
 *  appears in Kraken Pro UI only — the WS feed at ws-equities.kraken.com uses
 *  plain `<TICKER>/<QUOTE>` (e.g., AAPL/USD, not AAPLx/USD). Therefore xstock
 *  spot detection CANNOT rely on the symbol alone — it requires the exchange
 *  context. This pattern is kept for documentation + optional explicit tagging. */
const XSTOCK_SPOT_DISPLAY = new RegExp(
  // P19-B6.5f (reorg-B1, Langston Q4 / D2): quote bound widened {3,4}→QUOTE_LEN in
  // LOCKSTEP with CRYPTO_SPOT_CANONICAL — one constant, no class-to-class drift, so the
  // same 5-char-quote gap can never open on the xStock side if an xStock ever quotes in
  // a 5-char stablecoin. Today xStock spot is /USD-only, so this is pre-emptive.
  `^[A-Z]{${TICKER_BASE_MIN_LEN},5}x\\/[A-Z]{${QUOTE_LEN_MIN},${QUOTE_LEN_MAX}}$`,
);

/**
 * B-NEW-30 (2026-05-13): xstock_spot universe — SSOT registry pattern.
 * B-PHASE-A2 (2026-05-17): `sector` + optional `adr`/`cryptoAdjacent` flags added.
 *
 * Single source of truth for the xstock_spot universe. Each entry carries:
 *   - `name`             — human-readable display name (REQUIRED)
 *   - `sector`           — GICS sector tag OR INDEX_PROXY / BROAD_ETF / INTL_ETF (REQUIRED, B-PHASE-A2)
 *   - `adr`              — optional flag for ADR-listed names (Phase E factor work)
 *   - `cryptoAdjacent`   — optional flag for BTC-proxy / exchange / miner names (Phase E factor work)
 *
 * The sector tag is consumed by `xstockDirectionalBiasStore` for partition
 * filtering at aggregation time (GICS-only entries count toward global floor;
 * INDEX_PROXY/BROAD_ETF/INTL_ETF stored for own-use but excluded from
 * weighted-median aggregation). See B_PHASE_A1_DBS_design_ask_rev2.md §3 for
 * the locked design.
 *
 * Previously the universe (`XSTOCK_SPOT_SYMBOLS`) and the display names
 * (`XSTOCK_NAMES` in `shared/asset-names.ts`) were two parallel structures
 * that could drift. B-NEW-29 (2026-05-13) patched the gap by data-filling
 * XSTOCK_NAMES; B-NEW-30 fixed the structural issue by consolidating to
 * this registry. `XSTOCK_SPOT_SYMBOLS` is now DERIVED from this map —
 * adding a new xStock requires editing exactly one
 * entry here, and the type system makes `name` + `sector` non-optional so
 * forgetting either becomes a compile error (not a runtime blank cell).
 *
 * The WS feed and the canonical pair-universe form (used by the scanner) is
 * `<TICKER>/<QUOTE>` without an x-suffix — indistinguishable by regex from
 * crypto_spot canonical (`BASE/QUOTE`). Membership check via the derived
 * `XSTOCK_SPOT_SYMBOLS` Set is O(1). Resolution dispatches to XSTOCK_SPOT
 * before the crypto_spot regex paths in `resolveAssetClass` for
 * `exchange='kraken'`.
 */

/**
 * B-PHASE-A2 — Sector taxonomy for xStock spot universe.
 *
 * 11 GICS sectors (SPDR-aligned) + 3 special buckets:
 *   - `XLK`-`XLC`: standard GICS sectors (Technology, Energy, Healthcare, Financials,
 *     Industrials, Consumer Staples, Consumer Discretionary, Utilities, Materials,
 *     Real Estate, Communication Services).
 *   - `INDEX_PROXY`: SPY, QQQ. Included in per-pair DBS compute (own eval-cycle reads
 *     own score), EXCLUDED from global aggregation (would degenerate weighted-median
 *     to "SPY's own DBS"). Also EXCLUDED from sector-coverage floor counting.
 *   - `BROAD_ETF`: ARKK, ARKG, XBI, GLD, TOTL, IEMG, etc. Thematic/broad ETFs that
 *     don't fit a single GICS sector. SPY-fallback target for sector-correlation
 *     factor work in Phase E.
 *   - `INTL_ETF`: country/region ETFs (EWA-EWZ). No domestic-sector benchmark; SPY
 *     fallback for Phase E factor work.
 *
 * Reference: B_PHASE_A1_DBS_design_ask_rev2.md §3.2.
 */
export type XstockSector =
  | 'XLK'           // Technology
  | 'XLE'           // Energy
  | 'XLV'           // Healthcare
  | 'XLF'           // Financials
  | 'XLI'           // Industrials
  | 'XLP'           // Consumer Staples
  | 'XLY'           // Consumer Discretionary
  | 'XLU'           // Utilities
  | 'XLB'           // Materials
  | 'XLRE'          // Real Estate
  | 'XLC'           // Communication Services
  | 'INDEX_PROXY'   // SPY / QQQ — excluded from global aggregation
  | 'BROAD_ETF'    // ARKK, ARKG, XBI, GLD, TOTL, IEMG — SPY-fallback target
  | 'INTL_ETF'     // EWA-EWZ — country/region ETFs
  | 'UNCATEGORIZED'; // B79.0n.UNIVERSE-DISCOVERY: symbols where Finnhub metadata is unavailable. Excluded from B-PHASE-A2 sector-coverage floor counting until manual curation lands.

/**
 * B79.0n.UNIVERSE-DISCOVERY 2026-05-21: runtime allow-list of valid sector
 * values. Mirrors the XstockSector union as a Set for O(1) membership checks
 * at DB-load time when coercing raw `sector` strings from `xstock_spot_universe`.
 * Also referenced by the DB CHECK constraint (must stay in sync — see
 * 2026-05-21-b79-0n-universe-discovery.sql).
 */
export const _XSTOCK_SECTOR_VALUES_FOR_CHECK: ReadonlySet<string> = new Set<string>([
  'XLK', 'XLV', 'XLF', 'XLC', 'XLY', 'XLP', 'XLE', 'XLI',
  'XLRE', 'XLU', 'XLB',
  'BROAD_ETF', 'INDEX_PROXY', 'INTL_ETF',
  'UNCATEGORIZED',
]);

export interface XstockSpotEntry {
  /**
   * Human-readable display name (e.g., 'Apple', 'nVent Electric').
   * B-NAMES.1 (#298): NULLABLE. The discoverer stores `null` — NOT the bare
   * ticker — when no real name is available (Finnhub missed it AND it is not in
   * CURATED_XSTOCK_NAMES below). `getXstockName` already returns null and the UI
   * hides the redundant middle line, so a missing name shows nothing rather than
   * echoing the ticker (the root-cause fix for the xStock half of #298).
   */
  name: string | null;
  /**
   * GICS sector tag OR special bucket (INDEX_PROXY / BROAD_ETF / INTL_ETF). **REQUIRED.**
   *
   * Sub-task B (B-PHASE-A2) flipped this to required after the 265-entry mapping was filled in
   * and Langston spot-checked the reference doc. TypeScript compile-fails any future entry
   * missing sector — that's the structural safeguard against drift.
   *
   * Sector taxonomy + GICS reclassification rationale documented in
   * `Claude Comms and Packages/Langston Design Asks/xstock_sector_mappings_reference.md`.
   */
  sector: XstockSector;
  /** Optional: ADR-listed name (non-US underlying). Phase E factor work consumes. */
  adr?: boolean;
  /** Optional: BTC-proxy / exchange / miner / crypto-treasury name. Phase E factor work consumes. */
  cryptoAdjacent?: boolean;
}

// B79.0n.UNIVERSE-DISCOVERY 2026-05-21: the 260-row Map literal that
// previously occupied lines 286-552 was replaced with a dynamically-
// populated Map. The seed for the new shape lives in the DB table
// `xstock_spot_universe` (seeded by 2026-05-21-b79-0n-universe-discovery.sql
// from this exact registry shape at the cutover commit). The runtime
// population path runs at server boot in server/index.ts via
// xstockUniverseService.initializeFromDB() (5-layer fallback chain).
//
// Callers consume XSTOCK_SPOT_REGISTRY + XSTOCK_SPOT_SYMBOLS unchanged
// — interface preserved. Iterators + .get/.has lookups + .size reads
// at any post-boot time return the dynamically-loaded contents.
//
// Manual edits to add/remove xStock symbols are NO LONGER the right
// pattern. Add/remove via the DB tables xstock_spot_universe (auto-
// discovered) + xstock_spot_universe_overrides (manual curation flags).

const _xstockRegistryInternal = new Map<string, XstockSpotEntry>();
const _xstockSymbolsInternal = new Set<string>();

export const XSTOCK_SPOT_REGISTRY: ReadonlyMap<string, XstockSpotEntry> = _xstockRegistryInternal;
export const XSTOCK_SPOT_SYMBOLS: ReadonlySet<string> = _xstockSymbolsInternal;

/**
 * B79.0n.UNIVERSE-DISCOVERY 2026-05-21: bulk-replace the in-memory universe.
 * Called by xstockUniverseService at boot (DB / file-cache / bootstrap fallback)
 * and after every successful discovery refresh. NOT a public API — the leading
 * underscore is a deliberate signal that only the universe-service should call this.
 */
export function _replaceXstockUniverse(entries: ReadonlyMap<string, XstockSpotEntry>): void {
  _xstockRegistryInternal.clear();
  _xstockSymbolsInternal.clear();
  for (const [symbol, entry] of entries) {
    _xstockRegistryInternal.set(symbol, entry);
    _xstockSymbolsInternal.add(symbol);
  }
}

// B79.0n.UNIVERSE-DISCOVERY 2026-05-21: duplicate XSTOCK_SPOT_SYMBOLS export
// REMOVED here. The canonical declaration now lives above (line ~306) as a
// ReadonlySet view of the mutable internal _xstockSymbolsInternal set,
// kept in sync with XSTOCK_SPOT_REGISTRY by _replaceXstockUniverse.

/**
 * B-NAMES.1 (#298, 2026-06-15) — curated display names for the bounded set of
 * xStocks whose name the Finnhub company-profile endpoint MISSES (almost all
 * are ETFs — Finnhub's profile API covers operating companies, not funds — plus
 * a couple of foreign/ADR equities). Keyed by canonical pair. This is the
 * vetted static map Langston endorsed (Step-1 Q2) over a flaky third-party
 * stock-name API: the xStock universe is bounded (dozens of Backed-tokenized
 * instruments), so a hand-vetted map is more robust than an open-ended lookup.
 *
 * Applied in the discovery fallback chain AFTER a manual override and AFTER a
 * live Finnhub name, but BEFORE falling to null — so Finnhub still wins for the
 * equities it covers, this fills the fund gap, and anything still unknown shows
 * a hidden line (never a ticker-echo). Names are the underlying fund/company's
 * official name. Extend this map (don't echo the ticker) when discovery surfaces
 * a new name-less symbol.
 */
export const CURATED_XSTOCK_NAMES: Readonly<Record<string, string>> = {
  'ARKG/USD': 'ARK Genomic Revolution ETF',
  'ARKK/USD': 'ARK Innovation ETF',
  'COPX/USD': 'Global X Copper Miners ETF',
  'EWA/USD': 'iShares MSCI Australia ETF',
  'EWC/USD': 'iShares MSCI Canada ETF',
  'EWG/USD': 'iShares MSCI Germany ETF',
  'EWI/USD': 'iShares MSCI Italy ETF',
  'EWL/USD': 'iShares MSCI Switzerland ETF',
  'EWN/USD': 'iShares MSCI Netherlands ETF',
  'EWP/USD': 'iShares MSCI Spain ETF',
  'EWQ/USD': 'iShares MSCI France ETF',
  'EWS/USD': 'iShares MSCI Singapore ETF',
  'EWU/USD': 'iShares MSCI United Kingdom ETF',
  'EWZ/USD': 'iShares MSCI Brazil ETF',
  'GLD/USD': 'SPDR Gold Shares',
  'IEMG/USD': 'iShares Core MSCI Emerging Markets ETF',
  'IWM/USD': 'iShares Russell 2000 ETF',
  'MOO/USD': 'VanEck Agribusiness ETF',
  'PALL/USD': 'abrdn Physical Palladium Shares ETF',
  'PARA/USD': 'Paramount Global',
  'PPLT/USD': 'abrdn Physical Platinum Shares ETF',
  'QQQ/USD': 'Invesco QQQ Trust',
  'SAP/USD': 'SAP SE',
  'SCHF/USD': 'Schwab International Equity ETF',
  'SLV/USD': 'iShares Silver Trust',
  'SPY/USD': 'SPDR S&P 500 ETF Trust',
  'TBLL/USD': 'Invesco Short Term Treasury ETF',
  'TOTL/USD': 'SPDR DoubleLine Total Return Tactical ETF',
  'TQQQ/USD': 'ProShares UltraPro QQQ',
  'VT/USD': 'Vanguard Total World Stock ETF',
  'VTI/USD': 'Vanguard Total Stock Market ETF',
  'XBI/USD': 'SPDR S&P Biotech ETF',
  'XLE/USD': 'Energy Select Sector SPDR Fund',
};

/** Look up the human-readable display name for an xstock pair. Returns null if unknown. */
export function getXstockName(pair: string): string | null {
  return XSTOCK_SPOT_REGISTRY.get(pair)?.name ?? null;
}

/**
 * B79.0f — Ticker COLLISIONS between xStocks (XSTOCK_SPOT_SYMBOLS) and
 * Kraken's crypto-spot universe (`/0/public/AssetPairs` wsname BASE/USD).
 *
 * Provenance: enumerated 2026-05-10 via live Kraken `/0/public/AssetPairs`
 * intersection with XSTOCK_SPOT_SYMBOLS bases. 9 USD-quote tickers exist
 * BOTH as xStock equities (e.g. Sun Communities SUI on Kraken xStocks at
 * `SUIxUSD` raw form) AND as Kraken-spot cryptos (e.g. Sui Network at
 * `SUIUSD` raw form). Both canonicalize to `BASE/USD` and become
 * indistinguishable post-canonicalization.
 *
 * Resolver semantics for collision tickers (Langston Q1 lock 2026-05-10):
 * when the regular `kraken` exchange path receives a collision ticker
 * WITHOUT the `x` suffix that disambiguates xStock display form, prefer
 * crypto_spot. xStock data ingestion always uses `exchange='kraken-equities'`
 * per B74 archiver — so an xStock symbol losing its `x` suffix in transit
 * is by-construction crypto. WARN log fires on this path so future drift
 * in the invariant is detectable.
 *
 * STANDING RULE: re-audit this set quarterly via `/0/public/AssetPairs`.
 * Kraken adds tokens regularly; new collisions can emerge.
 * ⛔ `3n.q3` P9 (`#1075`, `#1145`) — RE-AUDITED 2026-10-01, AND THE MISS WAS REAL: the cited trigger
 * (`MULTI_ASSET_VTS_EXPANSION_PLAN.md §10c.X`) never existed, the set went 145 days unaudited, and 8 tickers
 * (A, ADI, CAT, ES, IR, STRK, STX, WELL — all on Kraken as BASE/USD AND BASE/EUR, AssetPairs 2026-10-01) were
 * missing. A missing ticker resolves `xstock_spot` on `kraken`, so the VTS crypto lane stamped the STX and STRK
 * TOKENS as xStocks and judged them against the equity's price: 79 instant fake target hits since 2026-09-01.
 * ⛔ AND A RE-AUDIT RUNS IN BOTH DIRECTIONS (Langston, Step 4): `BDX/USD` was REMOVED — Kraken no longer lists a BDX
 * crypto pair (only BDXN), while BDX/USD (Becton Dickinson) is a live xStock, so the stale entry forced a real xStock to
 * `crypto_spot` on `kraken` — the harm this set exists to prevent. An intersection that only tests for additions is half
 * an audit. The re-audit has a real trigger: a scheduled system alert (`collision-set-reaudit`), re-armed at each audit.
 * 2027-01-01 P9 re-audit: GEN/USD was online in Kraken's currency AssetPairs and present in the
 * active xStock registry. The reviewed repair adds only GEN/USD, bringing the guard to 17 USD and 16 EUR pairs.
 */
export const XSTOCK_SPOT_KRAKEN_COLLISIONS: ReadonlySet<string> = new Set([
  'CVX/USD',  // xStock: Chevron          | Crypto: Convex Finance
  'DASH/USD', // xStock: DoorDash         | Crypto: Dash
  'EDU/USD',  // xStock: New Oriental     | Crypto: Open Campus
  'MET/USD',  // xStock: MetLife          | Crypto: MET
  'OPEN/USD', // xStock: OpenLending      | Crypto: OPEN
  'PEP/USD',  // xStock: PepsiCo          | Crypto: Pepe-related
  'SUI/USD',  // xStock: Sun Communities  | Crypto: Sui Network
  'T/USD',    // xStock: AT&T             | Crypto: T
  // `3n.q3` P9 / `#1145` — the 2026-10-01 re-audit (Kraken AssetPairs wsname BASE/USD ∩ the live xStock universe):
  'A/USD',    // xStock: Agilent
  'ADI/USD',  // xStock: Analog Devices
  'CAT/USD',  // xStock: Caterpillar
  'ES/USD',   // xStock: Eversource
  'IR/USD',   // xStock: Ingersoll Rand
  'STRK/USD', // xStock: Strategy (STRK)  | Crypto: STRK — 16 crypto VTS closes mis-stamped xstock_spot since 09-01
  'STX/USD',  // xStock: Seagate          | Crypto: STX  — 63 crypto VTS closes mis-stamped xstock_spot since 09-01
  'WELL/USD', // xStock: Welltower
  'GEN/USD',
  // EUR-quote regression-locks: XSTOCK_SPOT_SYMBOLS is /USD-only today, but
  // these 8 tickers ALSO exist as Kraken crypto /EUR pairs. If a future
  // commit extends XSTOCK_SPOT_SYMBOLS to /EUR, the same collision arises.
  // Pre-emptive entries here so the resolver gates correctly without
  // requiring a coordinated double-edit.
  'CVX/EUR',
  'DASH/EUR',
  'EDU/EUR',
  'MET/EUR',
  'OPEN/EUR',
  'PEP/EUR',
  'SUI/EUR',
  'T/EUR',
  // `3n.q3` P9: the 2026-10-01 additions — all eight are also Kraken crypto /EUR pairs (AssetPairs 2026-10-01).
  'A/EUR',
  'ADI/EUR',
  'CAT/EUR',
  'ES/EUR',
  'IR/EUR',
  'STRK/EUR',
  'STX/EUR',
  'WELL/EUR',
]);

/*
 * B79.0c introduced `XSTOCK_SPOT_24_7_SYMBOLS` as a 10-name set derived from
 * `XSTOCK_SPOT_REGISTRY` via an `is24_7` flag. B-NEW-36 sub-batch (c)
 * (2026-05-20) RETIRED that designation:
 *
 *   - Empirical reality (Q9 verified at sub-batch (c) Step 2 pre-audit): all
 *     10 of the designated names (AAPL/CRCL/GLD/GOOGL/HOOD/MSTR/NVDA/QQQ/SPY/
 *     TSLA) showed ZERO bucket activity in the Sat 00:00 UTC → Mon 00:00 UTC
 *     weekend window in `xstock_spot_ohlc_60m_snapshot`. Kraken's WS-equities
 *     feed does not carry weekend price activity for ANY xStock including these
 *     ten — contradicting Kraken's 2025-12-03 Phase 1 marketing blog post.
 *   - Behavioral consequence: all xStocks share IDENTICAL trading hours: open
 *     Sun 8PM ET → Fri 8PM ET (120 hours), closed Fri 8PM ET → Sun 8PM ET
 *     (48 hours). The 24/5 / 24/7 distinction was empirically meaningless.
 *   - Code consequence: the `is24_7` field is removed from the registry
 *     interface; `XSTOCK_SPOT_24_7_SYMBOLS` is removed entirely;
 *     `isXstockMarketOpenUTC(symbol, now)` returns the same value regardless
 *     of `symbol` (the parameter stays in the signature for backward compat).
 *
 * Cross-references: B_NEW_36_SCOPE.md §0.5 + §2.5; B_NEW_36_PRE_AUDIT.md §3.3
 * + §3.4 + §5.1; RUNNING_ISSUES #120 (5-symbol gap traced separately).
 */

/**
 * P19-B3a (#139) — SSOT base-length cap for the crypto-spot canonical form.
 *
 * Langston C1: a SINGLE exported constant imported by BOTH the regex below AND
 * `server/utils/symbol-normalize.ts` — NOT two regex literals kept in sync by a
 * comment (two synced literals IS the drift risk, just relocated).
 *
 * The ceiling is a FINITE TRIPWIRE, not a universe-fit. Live Kraken spot bases are
 * <=6 chars (longest in the verified map = RENDER); 15 gives generous headroom for
 * plausible future long-ticker tokens while still ALARMING on implausibly-long
 * (garbage / misclassified) forms — exactly where a bad or mis-routed symbol would
 * hide, since the alarm fires on throw/null, not on confident-but-wrong. A future
 * legitimate token approaching this cap prompts a DELIBERATE bump, never a silent
 * re-trip. Widened from 10 — an 11+-char base was the one demonstrable gap between
 * the permissive ingress normalizer and this classifier.
 */
export const CRYPTO_SPOT_BASE_MAX_LEN = 15;

/**
 * P19-B6.5f (reorg-B1) — SSOT recognition quote-currency SET (the quote-LIST sites).
 * COMPLETE curated set, enumerated from live `/0/public/AssetPairs` 2026-06-19 (23 distinct
 * canonical quote legs). This is the cold-start + fallback set; the server injects the
 * live-discovered set via `setDiscoveredQuotes()` at boot AND on every kraken-asset-pairs
 * refresh (self-healing). `shared/` must NOT import `server/` (client imports `shared/`),
 * so the server PUSHES the set in via a SLOT — mirrors `setClassifyFallthroughHook` below.
 * Recognition uses the discovered set if registered, else this curated set; BOTH are
 * complete, so there is never a narrow path (Kyle §11 no-silent-narrow; Langston cond #2).
 *
 * Canonical quote forms (XBT→BTC already normalized) to match BOTH the canonical pair form
 * recognition operates on AND the normalized `dynamicQuotes` the server injects.
 *
 * RECOGNITION ≠ TRADE-ELIGIBILITY: recognizing a quote means the pair is classified (not
 * silently dropped); WHETHER it trades is the downstream `allowedTradingPairs` / b74
 * USD-USDT-USDC universe filter, UNCHANGED by this batch. Re-verify quarterly (the loud
 * `classify-unknown-quote` alert catches drift between audits).
 */
export const KNOWN_QUOTE_CURRENCIES: ReadonlySet<string> = new Set<string>([
  'USD', 'EUR', 'USDT', 'USDC', 'BTC', 'GBP', 'ETH', 'AUD', 'CAD', 'JPY', 'CHF',
  'EURC', 'USD1', 'SOL', 'DAI', 'EUROP', 'FIDD', 'PYUSD', 'AUSD', 'USDD', 'RLUSD', 'USDQ', 'USDR',
]);

/** Server-injected live-discovered quote set (SLOT). Null until the server registers it
 *  from `kraken-asset-pairs-service.dynamicQuotes`; recognition then prefers it, else falls
 *  back to the complete curated `KNOWN_QUOTE_CURRENCIES`. */
let _discoveredQuotes: ReadonlySet<string> | null = null;

/** Register the live-discovered quote set. Called by the server at boot AND at the tail of
 *  EVERY kraken-asset-pairs `refresh()` (Langston Step-3 condition — a once-at-boot call
 *  would hold a stale snapshot when `refresh()` reassigns the set, silently killing
 *  self-healing). Pass null/empty to clear (tests). Rebuilds the raw-form regexes so the
 *  compact-form recognizers stay in sync with the active set. */
export function setDiscoveredQuotes(quotes: ReadonlySet<string> | null): void {
  _discoveredQuotes = quotes && quotes.size > 0 ? quotes : null;
  _rebuildQuoteRegexes();
}

/** The active recognition quote set: live-discovered if registered, else the complete
 *  curated SSOT. ALWAYS complete — never narrow. */
export function getRecognitionQuotes(): ReadonlySet<string> {
  return _discoveredQuotes ?? KNOWN_QUOTE_CURRENCIES;
}

/** Quote alternation for the raw-form regexes — sorted LONGEST-FIRST so a longer quote
 *  wins before a shorter suffix of itself (EUROP before EUR), built from the active set. */
function _quoteAlternation(): string {
  return Array.from(getRecognitionQuotes())
    .filter((q) => /^[A-Z0-9]+$/i.test(q))
    .sort((a, b) => b.length - a.length)
    .join('|');
}

/** Crypto spot canonical form: `<BASE>/<QUOTE>`, all uppercase. Built FROM the SSOT base +
 *  quote length caps so this and `symbol-normalize.ts` cannot drift apart. */
export const CRYPTO_SPOT_CANONICAL = new RegExp(
  `^[A-Z0-9]{${TICKER_BASE_MIN_LEN},${CRYPTO_SPOT_BASE_MAX_LEN}}\\/[A-Z0-9]{${QUOTE_LEN_MIN},${QUOTE_LEN_MAX}}$`,
);

/** Crypto spot Kraken raw forms — `let` (not const) because they are REBUILT from the
 *  active recognition quote set whenever `setDiscoveredQuotes()` fires (self-healing). The
 *  initial value uses the curated SSOT (complete at module load). Base bounds unchanged —
 *  this batch is QUOTE-side only (B6.5d owns the base side). */
let CRYPTO_SPOT_KRAKEN_RAW_1 = new RegExp(`^X[A-Z0-9]+Z(${_quoteAlternation()})$`);
let CRYPTO_SPOT_KRAKEN_RAW_2 = new RegExp(`^[A-Z]{3,5}(${_quoteAlternation()})$`);
function _rebuildQuoteRegexes(): void {
  CRYPTO_SPOT_KRAKEN_RAW_1 = new RegExp(`^X[A-Z0-9]+Z(${_quoteAlternation()})$`);
  CRYPTO_SPOT_KRAKEN_RAW_2 = new RegExp(`^[A-Z]{3,5}(${_quoteAlternation()})$`);
}

/**
 * Resolve the asset class for a (symbol, exchange) pair.
 *
 * Best practice: call at INSERT sites with the RAW symbol from the data
 * source. The raw form preserves disambiguating markers (PF_ prefix for
 * xstock_perp, lowercase x suffix for xstock_spot) that the canonicalizer
 * may strip. Once stored on a row, downstream consumers should read
 * `assetClass` from the row, not re-resolve.
 *
 * THROWS on unknown symbol pattern (Langston B.2 + Kyle §11 no-silent-defaults
 * preference). Use `safeResolveAssetClass` for caller-protected variant that
 * returns null on failure so PM2 stays up on a single bad symbol.
 *
 * @param symbol - Symbol in raw Kraken or canonical BASE/QUOTE form.
 * @param exchange - 'kraken' (spot) or 'kraken-futures' (perp).
 * @returns Resolved AssetClass.
 * @throws if no pattern matches.
 */
export function resolveAssetClass(symbol: string, exchange: string): AssetClass {
  if (!symbol) {
    throw new Error(`[B69][resolver] empty symbol; exchange=${exchange}`);
  }

  // Branch on exchange first — spot vs futures is the strongest signal.
  if (exchange === 'kraken-futures') {
    // P19-B-PERPFEED OBJ-4: MEMBERSHIP-DRIVEN, both sides positive. The old
    // shape test (XSTOCK_PERP_RAW → xstock_perp, ELSE → crypto_perp) had two
    // defects: 14 live crypto bases ending in X matched the equity shape (a
    // crypto perp archived as a tokenized equity — the silent-wrong-answer
    // class), and the default-else stamped DATED futures (FF_/FI_), inverse
    // perps (PI_) and FX perps as crypto_perp. This function's contract is
    // throws-on-unknown, no silent defaults — membership makes that real.
    // Membership first — a positive answer from either side is authoritative.
    if (XSTOCK_PERP_VENUE_SYMBOLS.has(symbol)) return ASSET_CLASSES.XSTOCK_PERP;
    if (CRYPTO_PERP_VENUE_SYMBOLS.has(symbol)) return ASSET_CLASSES.CRYPTO_PERP;
    // Step-4 BLOCKER-C: the refuse path arms ONLY when BOTH sides are COMPLETE
    // (registered from the full classified live payload). An OR-on-nonempty
    // guard armed the throw on a gated-OFF deploy: the equity leg registered
    // its 10 static names, the crypto leg never started, and every crypto perp
    // (plus the 6 live equity names missing from the static JSON — #687) would
    // have thrown — latent, armed by deploy, disarmed only by switch-on. Backwards.
    if (isXstockPerpRegistryComplete() && isCryptoPerpRegistryComplete()) {
      // Both sides complete and this symbol is in neither → UNCLASSIFIED.
      // Refuse loudly rather than wear a plausible answer's clothes (#546).
      throw new Error(
        `[perpfeed][resolver][UNCLASSIFIED] ${symbol} on kraken-futures is in neither COMPLETE perp membership registry ` +
        `(xstock=${XSTOCK_PERP_VENUE_SYMBOLS.size}, crypto=${CRYPTO_PERP_VENUE_SYMBOLS.size} registered) — ` +
        `dated/inverse/FX contracts and unknown listings are refused by design`,
      );
    }
    // FALLBACK (either side incomplete — boot window, or a gated-OFF crypto
    // leg): pre-P19-B-PERPFEED behavior verbatim, so a deploy without
    // switch-on is behaviorally identical to pre-batch for this resolver.
    if (XSTOCK_PERP_RAW.test(symbol)) return ASSET_CLASSES.XSTOCK_PERP;
    return ASSET_CLASSES.CRYPTO_PERP;
  }

  // xStock spot: determined entirely by exchange context. Symbols on
  // ws-equities.kraken.com use plain BASE/QUOTE format (AAPL/USD) —
  // indistinguishable from crypto by symbol alone.
  if (exchange === 'kraken-equities') {
    return ASSET_CLASSES.XSTOCK_SPOT;
  }

  if (exchange === 'kraken') {
    // Check for explicit xstock_spot display form (AAPLx/USD) — strongest
    // signal: caller passed the Kraken Pro display format with x-suffix
    // intact. This branch is ALWAYS xstock_spot regardless of collision set.
    if (XSTOCK_SPOT_DISPLAY.test(symbol)) return ASSET_CLASSES.XSTOCK_SPOT;

    // B79.0f — collision gate. The 16 USD-quote (+ 16 EUR) tickers
    // in XSTOCK_SPOT_KRAKEN_COLLISIONS exist BOTH as xStock equities AND as
    // Kraken-spot cryptos with identical canonical form. When such a ticker
    // arrives via the regular `kraken` exchange WITHOUT the disambiguating
    // `x` suffix (which would have hit XSTOCK_SPOT_DISPLAY above), prefer
    // crypto_spot. Reasoning: xStock ingestion uses `exchange='kraken-equities'`
    // per B74 archiver invariant. A collision ticker on `kraken` without `x`
    // suffix is by-construction crypto — the alternative would mean an
    // xStock symbol lost its disambiguating marker in transit, which is
    // itself a bug worth surfacing. Emit WARN log so any future drift in
    // the B74 invariant is detectable, then return crypto_spot.
    if (XSTOCK_SPOT_KRAKEN_COLLISIONS.has(symbol)) {
      console.warn(
        `[B79.0f][COLLISION_RESOLVE] symbol=${symbol} on exchange=kraken without x-suffix → resolving as crypto_spot. ` +
        `If you expected xstock_spot, the caller should pass exchange='kraken-equities' or the display form (e.g. SUIx/USD). ` +
        `Drift watch — see XSTOCK_SPOT_KRAKEN_COLLISIONS provenance comment.`,
      );
      return ASSET_CLASSES.CRYPTO_SPOT;
    }

    // B79: non-collision xstock_spot allow-list lookup. The canonical
    // pair-universe form for xStocks is `<TICKER>/<QUOTE>` (no x-suffix),
    // which would otherwise match CRYPTO_SPOT_KRAKEN_RAW_2 below. For
    // tickers OUTSIDE the collision set, membership-set lookup is the
    // conservative path — the ticker has no crypto counterpart on Kraken
    // so no ambiguity exists.
    if (XSTOCK_SPOT_SYMBOLS.has(symbol)) return ASSET_CLASSES.XSTOCK_SPOT;
    // crypto_spot: canonical BASE/QUOTE (uppercase).
    if (CRYPTO_SPOT_CANONICAL.test(symbol)) return ASSET_CLASSES.CRYPTO_SPOT;
    // crypto_spot: Kraken raw forms (XXBTZUSD or SOLUSD).
    if (CRYPTO_SPOT_KRAKEN_RAW_1.test(symbol)) return ASSET_CLASSES.CRYPTO_SPOT;
    if (CRYPTO_SPOT_KRAKEN_RAW_2.test(symbol)) return ASSET_CLASSES.CRYPTO_SPOT;
    throw new Error(
      `[B69][resolver] kraken spot symbol=${symbol} did not match any registered pattern`,
    );
  }

  throw new Error(
    `[B69][resolver] unknown exchange=${exchange} for symbol=${symbol}; ` +
    `register exchange + pattern in shared/asset-classes.ts`,
  );
}

/**
 * P19-B3a (#139) — CENTRALIZED classify-fall-through alarm.
 *
 * `_classifyFallthroughCount` is the loud, central counter every safe-call-site
 * inherits WITHOUT a per-site edit (Langston: alarm at the resolver, not at 21
 * sites). A non-zero value means a pair reached classification in a form NEITHER
 * the widened canonical regex NOR the Kraken raw forms recognized — i.e. the
 * residual "raw-unchanged" path the regex widen does not cover. Investigate the
 * named symbol immediately; this must NEVER read as a silent skip (Kyle directive).
 */
let _classifyFallthroughCount = 0;
export function getClassifyFallthroughCount(): number {
  return _classifyFallthroughCount;
}

/**
 * Optional escalation hook. Lives here as a SLOT so server-side code can register
 * active-vs-passive escalation (e.g. a system-alert when active trading is ON)
 * WITHOUT `shared/` importing `server/` (a layering violation). Registered at
 * server boot when the active execution path is wired (P19-B4 — see the homed
 * active-path-throwing-resolve item). Null = passive: WARN + counter only
 * (Langston A3: telemetry-only on the VTS/passive path is acceptable).
 */
/** P19-B6.5f (reorg-B1, OBJ-4): optional metadata the resolver passes to the hook when it
 *  can name WHY classification failed. `unknownQuote` set = a slash-form pair whose quote
 *  leg is not in the recognition set → the server raises the dedicated `classify-unknown-quote`
 *  alert; absent = the generic `classify-fallthrough-active`. Backward-compatible (optional). */
export type ClassifyFallthroughMeta = { unknownQuote?: string };
let _classifyFallthroughHook:
  | ((symbol: string, exchange: string, meta?: ClassifyFallthroughMeta) => void)
  | null = null;
export function setClassifyFallthroughHook(
  hook: ((symbol: string, exchange: string, meta?: ClassifyFallthroughMeta) => void) | null,
): void {
  _classifyFallthroughHook = hook;
}

/**
 * Caller-protected variant of `resolveAssetClass`. Per Langston cc-inbox #890
 * B.2: a single bad symbol must not crash PM2. This helper logs a loud WARN +
 * bumps the central fall-through counter + fires the optional escalation hook,
 * then returns null; caller decides whether null = skip pair / null = use default /
 * null = fail batch.
 *
 * @returns AssetClass on success; null on unknown pattern (logged + counted + hooked).
 */
export function safeResolveAssetClass(
  symbol: string,
  exchange: string,
): AssetClass | null {
  try {
    return resolveAssetClass(symbol, exchange);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    _classifyFallthroughCount++;
    // P19-B3a (#139): LOUD, centralized alarm — NEVER a silent skip (Kyle directive).
    // Passive path = WARN + counter; active path registers a hook (P19-B4) to escalate
    // to a system-alert. The widen closes the base-length gap; this catches the residual.
    // eslint-disable-next-line no-console
    console.warn(`[B69][CLASSIFY_FALLTHROUGH] unclassifiable pair=${symbol}@${exchange} (count=${_classifyFallthroughCount}): ${msg}`);
    // P19-B6.5f (reorg-B1, OBJ-4): if the failure is a slash-form pair whose QUOTE leg is
    // not in the recognition set, NAME it so the next gap is a one-line diagnosis. The server
    // hook raises the dedicated storm-safe `classify-unknown-quote` alert (dedup on exchange,
    // per Langston Q1); the quote + full pair ride in the alert body, not the dedup key.
    let meta: ClassifyFallthroughMeta | undefined;
    const slashIdx = symbol.indexOf('/');
    if (slashIdx >= 0) {
      const q = symbol.slice(slashIdx + 1).toUpperCase();
      if (q && !getRecognitionQuotes().has(q)) meta = { unknownQuote: q };
    }
    try { _classifyFallthroughHook?.(symbol, exchange, meta); } catch { /* hook must never break the resolver */ }
    return null;
  }
}
