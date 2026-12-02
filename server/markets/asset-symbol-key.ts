/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024, KD-25/26) — THE INSTRUMENT KEY.
 *
 * An instrument is identified by (asset class, symbol), never by the ticker
 * alone (Kyle, 2026-09-09): `DASH/USD` is both Dash the coin (crypto_spot)
 * and DoorDash the xStock (xstock_spot), and both are tradeable. Every
 * per-instrument store, dedupe key and feed intent composes its key HERE, so
 * there is exactly one encoding and exactly one inverse. Row 20
 * (B-RTB-SIGNAL-IDENTITY) consumes this module rather than minting its own
 * (Langston, #1024).
 *
 * Shape: `${assetClass}|${normalizeToInternalSymbol(symbol)}`.
 *
 * Rules (System Manual :12657 — consumers read the persisted class and never
 * re-resolve it):
 *   - The class is an INPUT. It is never derived from the ticker: no call to
 *     resolveAssetClass / safeResolveAssetClass exists or may be added here.
 *   - An unknown, empty or non-string class REFUSES (throws). There is no
 *     fallback class.
 *   - An empty symbol, or one containing the separator, REFUSES.
 *   - The parser splits on the FIRST separator and refuses anything that does
 *     not round-trip through the builder, so a hand-composed key cannot pass.
 *
 * Why this lives in server/ and not shared/ (the pre-audit named
 * `shared/asset-symbol-key.ts` provisionally): the symbol normaliser and the
 * Kraken maps it reads live in server/markets, and shared/ is also compiled
 * into the client, which must not pull the Kraken resolver. Every consumer of
 * the key (engine, RTB, MCE, caches, VTS) is server-side.
 *
 * Load-time checks: the static Kraken map's internal symbols must round-trip
 * through the normaliser when this module loads; the xStock universe is
 * DB-loaded at boot, so `assertSymbolsRoundTrip` is called by the universe
 * service on every load path before the universe is installed.
 */

import { isValidAssetClass, type AssetClass } from '../../shared/asset-classes.js';
import { getAllInternalSymbols, normalizeToInternalSymbol } from './kraken-symbol-resolver';

export const ASSET_SYMBOL_KEY_SEPARATOR = '|';

export class AssetSymbolKeyRefusal extends Error {
  constructor(message: string) {
    super(`[ASSET_SYMBOL_KEY][REFUSED] ${message}`);
    this.name = 'AssetSymbolKeyRefusal';
  }
}

function isAssetClass(value: unknown): value is AssetClass {
  return typeof value === 'string' && isValidAssetClass(value);
}

/** Build the instrument key. Throws AssetSymbolKeyRefusal on a bad input. */
export function assetSymbolKey(assetClass: AssetClass, symbol: string): string {
  if (!isAssetClass(assetClass)) {
    throw new AssetSymbolKeyRefusal(`unknown asset class ${JSON.stringify(assetClass)} for symbol ${JSON.stringify(symbol)}`);
  }
  if (typeof symbol !== 'string' || symbol.trim() === '') {
    throw new AssetSymbolKeyRefusal(`empty symbol for class ${assetClass}`);
  }
  if (symbol.includes(ASSET_SYMBOL_KEY_SEPARATOR)) {
    throw new AssetSymbolKeyRefusal(`symbol ${JSON.stringify(symbol)} contains the key separator`);
  }
  const internal = normalizeToInternalSymbol(symbol);
  if (internal === '' || internal.includes(ASSET_SYMBOL_KEY_SEPARATOR)) {
    throw new AssetSymbolKeyRefusal(`symbol ${JSON.stringify(symbol)} normalised to an unusable form ${JSON.stringify(internal)}`);
  }
  return `${assetClass}${ASSET_SYMBOL_KEY_SEPARATOR}${internal}`;
}

export interface ParsedAssetSymbolKey {
  assetClass: AssetClass;
  symbol: string;
}

/** Inverse of assetSymbolKey. Throws on anything the builder would not produce. */
export function parseAssetSymbolKey(key: string): ParsedAssetSymbolKey {
  if (typeof key !== 'string') {
    throw new AssetSymbolKeyRefusal(`key is not a string: ${JSON.stringify(key)}`);
  }
  const at = key.indexOf(ASSET_SYMBOL_KEY_SEPARATOR);
  if (at <= 0) {
    throw new AssetSymbolKeyRefusal(`key ${JSON.stringify(key)} has no class part`);
  }
  const assetClass = key.slice(0, at);
  const symbol = key.slice(at + 1);
  if (!isAssetClass(assetClass)) {
    throw new AssetSymbolKeyRefusal(`key ${JSON.stringify(key)} carries unknown class ${JSON.stringify(assetClass)}`);
  }
  if (assetSymbolKey(assetClass, symbol) !== key) {
    throw new AssetSymbolKeyRefusal(`key ${JSON.stringify(key)} is not in canonical form`);
  }
  return { assetClass, symbol };
}

/** Escape a literal for use inside a RegExp (the separator `|` is a regex metacharacter). */
export function escapeRegExpLiteral(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Throws if any symbol is not admissible to the key builder, or is not already
 * in the normaliser's canonical form. A symbol that does not round-trip would
 * be stored under one key and looked up under another, which is the defect
 * this batch removes; an empty or separator-bearing symbol would make every
 * later assetSymbolKey call on it refuse (G3a r1, Langston 1577648738460110991:
 * the bad member dies HERE, at the one boundary that already catches the
 * refusal, rather than in every consumer cycle).
 */
export function assertSymbolsRoundTrip(symbols: Iterable<string>, label: string): void {
  const failures: string[] = [];
  for (const s of symbols) {
    if (typeof s !== 'string' || s.trim() === '') { failures.push(`${JSON.stringify(s)} is empty`); continue; }
    if (s.includes(ASSET_SYMBOL_KEY_SEPARATOR)) { failures.push(`${JSON.stringify(s)} contains the key separator`); continue; }
    const internal = normalizeToInternalSymbol(s);
    if (internal !== s) failures.push(`${s} -> ${internal}`);
  }
  if (failures.length > 0) {
    throw new AssetSymbolKeyRefusal(
      `${label}: ${failures.length} symbol(s) are not admissible instrument symbols: ${failures.slice(0, 20).join(', ')}`,
    );
  }
}

// Load-time check over the static Kraken map (the dynamic xStock universe is
// checked by the universe service at each load).
assertSymbolsRoundTrip(getAllInternalSymbols(), 'static Kraken symbol map');
