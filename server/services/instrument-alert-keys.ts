/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P11 — PER-INSTRUMENT ALERT DEDUPE KEYS.
 *
 * Eight alert families raise one row per open position and dedupe it on a key that named only the ticker
 * (`<family>-<mode>-<SYMBOL>`). A coin and a same-ticker xStock (`DASH/USD`: Dash the coin, DoorDash the xStock)
 * would then share ONE row: the second position's page is swallowed by the first's non-terminal row, and a resolve
 * for one clears the other's. Every such key is now composed HERE from the instrument key
 * (`server/markets/asset-symbol-key.ts`), so the class is part of the identity:
 *
 *   `<family>-<mode>-<assetClass>|<SYMBOL>`      e.g. `price-skip-paper-xstock_spot|DASH/USD`
 *
 * The aee `close-record-unresolved-${mode}-…` and aes `close-record-unresolved-paper-…` writers are ONE family and
 * share this builder (Langston's Step-2 PROCEED, condition P11).
 *
 * ⛔ THE BUILDER NEVER THROWS — a deliberate departure from `assetSymbolKey`, flagged for review. Every caller is
 * raising an ALERT, usually because something already went wrong, and an alert is the safety channel: a throw here
 * would suppress the very page that reports the fault. So an invalid class (a position with no valid asset class) or
 * an unkeyable symbol is REFUSED as an instrument key, counted every time (reader `getInstrumentAlertKeyRefusalCount`),
 * warned once per distinct input, and the alert is still raised on the LOUD fallback
 * `<family>-<mode>-unclassed|<symbol>` — a shape no parser accepts, so the venue-quiet sweep's KEY_UNMATCHED tripwire
 * names it instead of letting it pass as an ordinary row. There is no fallback CLASS: `unclassed` is not an asset class
 * and nothing reads it as one.
 *
 * Regexes built over a key escape every literal (`|` is a regex metacharacter) — Langston P11.
 */

import { type AssetClass, asValidAssetClass } from '../../shared/asset-classes.js';
import { assetSymbolKey, parseAssetSymbolKey, escapeRegExpLiteral, ASSET_SYMBOL_KEY_SEPARATOR, type ParsedAssetSymbolKey } from '../markets/asset-symbol-key.js';

export const INSTRUMENT_ALERT_FAMILIES = [
  'price-skip',
  'close-entry-cost-from-record',
  'close-entry-cost-missing',
  'close-record-unresolved',
  'book-state-hollow',
  'close-refused',
  'reconcile-left-open',
  'flatten-left-open',
] as const;
export type InstrumentAlertFamily = (typeof INSTRUMENT_ALERT_FAMILIES)[number];

/** The marker in a fallback key. Not an asset class; the parser refuses it, so the key can never pass as a classed one. */
export const UNCLASSED_MARKER = 'unclassed';

let refusalCount = 0;
const warnedInputs = new Set<string>();

/** `<family>-<mode>-` — the prefix every key of the family carries, classed or not. */
export function instrumentAlertKeyPrefix(family: InstrumentAlertFamily, mode: string): string {
  return `${family}-${mode}-`;
}

/**
 * Build the dedupe key for one instrument's alert. Never throws (see the header): an invalid class or an unkeyable
 * symbol yields the counted, loud `unclassed` fallback.
 */
export function instrumentAlertKey(family: InstrumentAlertFamily, mode: string, assetClass: unknown, symbol: string): string {
  const prefix = instrumentAlertKeyPrefix(family, mode);
  const cls: AssetClass | null = asValidAssetClass(assetClass);
  if (cls !== null) {
    try {
      return `${prefix}${assetSymbolKey(cls, symbol)}`;
    } catch {
      // fall through to the refusal below — the symbol is unkeyable
    }
  }
  refusalCount++;
  const input = `${family}|${mode}|${String(assetClass)}|${String(symbol)}`;
  if (!warnedInputs.has(input)) {
    warnedInputs.add(input);
    console.warn(
      `[B-SYMBOL-CLASS-IDENTITY][ALERT-KEY][REFUSED] family=${family} mode=${mode} class=${JSON.stringify(assetClass)} ` +
      `symbol=${JSON.stringify(symbol)} — no instrument key; the alert is raised on the unclassed fallback key`,
    );
  }
  return `${prefix}${UNCLASSED_MARKER}${ASSET_SYMBOL_KEY_SEPARATOR}${String(symbol)}`;
}

/** Every refused build since process start (one per call, not per distinct input). */
export function getInstrumentAlertKeyRefusalCount(): number {
  return refusalCount;
}

/**
 * The exact classed-key shape for a family + mode, every literal escaped. Selects `<prefix><class>|<symbol>` only;
 * `parseInstrumentAlertKey` then requires the canonical round-trip, so a hand-composed or unclassed key fails.
 */
export function instrumentAlertKeyPattern(family: InstrumentAlertFamily, mode: string): RegExp {
  return new RegExp(`^${escapeRegExpLiteral(instrumentAlertKeyPrefix(family, mode))}([a-z_]+)${escapeRegExpLiteral(ASSET_SYMBOL_KEY_SEPARATOR)}(.+)$`);
}

/** The instrument a classed key names, or null for anything else (another family, another mode, a fallback, a legacy bare key). */
export function parseInstrumentAlertKey(family: InstrumentAlertFamily, mode: string, key: string): ParsedAssetSymbolKey | null {
  if (typeof key !== 'string') return null;
  const m = instrumentAlertKeyPattern(family, mode).exec(key);
  if (!m) return null;
  try {
    return parseAssetSymbolKey(`${m[1]}${ASSET_SYMBOL_KEY_SEPARATOR}${m[2]}`);
  } catch {
    return null;
  }
}

/** Test seam: reset the refusal counter and the warn-once memory. */
export function __resetInstrumentAlertKeyStateForTests(): void {
  refusalCount = 0;
  warnedInputs.clear();
}
