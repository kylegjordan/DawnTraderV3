/**
 * B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — THE ONE CRYPTO BAR CONVERTER.
 *
 * The Kraken OHLC cache (`ohlc-cache.ts`) holds `KrakenCacheBar`s: prices as strings, and the bar's time under the
 * venue's own name `time`, in epoch SECONDS (Kraken OHLC index [0], `kraken.ts:319`). Every reader that turns those
 * bars into `OHLCData` used to carry its own conversion, and five of the eight read a field the cache bar does not
 * have (`c.timestamp`), producing `NaN`, the wall clock, or seconds labelled as milliseconds (pre-audit §4.1, F-1/F-5/
 * F-6). That is how `abcd_long` never found its shape on crypto, and how a pair first seen by the quant loop could get
 * a regime-phase age of zero.
 *
 * This module is the single place the unit changes: `toOHLCSeries` reads `time` (seconds) and writes
 * `OHLCData.timestamp` (MILLISECONDS). It refuses the whole series if any bar's time is unreadable — it never drops
 * a bar and never stamps one (pre-audit §5.3) — counts the refusal by (site, interval), and pages once per site per
 * process through the §10.5 queue. The counts are read by `GET /api/diagnostics/bar-time-contract`.
 */
import type { OHLCData } from '../types/market-regime.types.js';
import type { PriceData } from '../../shared/schema.js';
import type { KrakenCacheBar } from './ohlc-cache.js';

/** Every site that converts cache bars. A refusal is counted and paged under its site, so the name says WHERE. */
export type BarConversionSite =
  | 'orchestrator_quant_loop'
  | 'orchestrator_pattern_loop'
  | 'orchestrator_higher_tf'
  | 'vts_pair_fetch'
  | 'vts_higher_tf'
  | 'vts_btc_reference'
  | 'pair_correlation'
  | 'fx5_scanner'
  | 'market_scanner';

export interface BarConversionContext {
  site: BarConversionSite;
  symbol: string;
  /** bar interval in minutes, as passed to the cache */
  interval: number;
}

export type OHLCSeriesResult =
  | { ok: true; series: OHLCData[] }
  | { ok: false; unreadable: number; total: number };

/** A bar's time is readable when it is a positive whole number of epoch seconds. */
function isReadableBarTimeSec(time: unknown): time is number {
  return typeof time === 'number' && Number.isFinite(time) && time > 0 && Number.isInteger(time);
}

interface RefusalCount {
  refusals: number;
  unreadableBarTimeSec: number;
  lastSymbol: string;
  lastAt: string;
}
const _refusals = new Map<string, RefusalCount>();
const _paged = new Set<BarConversionSite>();

/**
 * Convert cache bars (time in epoch SECONDS) to `OHLCData` (timestamp in epoch MILLISECONDS).
 * Refuses the whole series when any bar's time is unreadable; the caller takes its "no bars" arm.
 * Prices are parsed as numbers; `vwap` is `undefined` when absent or zero (as the VTS converter did).
 */
export function toOHLCSeries(bars: ReadonlyArray<KrakenCacheBar>, ctx: BarConversionContext): OHLCSeriesResult {
  let unreadable = 0;
  for (const b of bars) {
    if (!isReadableBarTimeSec(b.time)) unreadable++;
  }
  if (unreadable > 0) {
    recordRefusal(ctx, unreadable, bars.length);
    return { ok: false, unreadable, total: bars.length };
  }
  const series: OHLCData[] = bars.map((b) => ({
    open: parseFloat(b.open),
    high: parseFloat(b.high),
    low: parseFloat(b.low),
    close: parseFloat(b.close),
    vwap: parseFloat(b.vwap || '0') || undefined,
    volume: parseFloat(b.volume || '0'),
    timestamp: b.time * 1000,
  }));
  return { ok: true, series };
}

/**
 * THE ONE DOCUMENTED CAST from the converted series to the detects' input type.
 * The strategy detects are typed on the price-data database row (`PriceData`) and are not moved in this batch. Their
 * numeric reads `parseFloat` every field (a number passes through unchanged), and ABCD's time comparisons go through
 * `new Date(x.timestamp)`, which reads a millisecond number correctly. Two call sites — the signal orchestrator's quant
 * loop and the VTS — so the cast has one home and one reason (pre-audit §5.4).
 */
export function ohlcSeriesAsDetectBars(series: readonly OHLCData[]): PriceData[] {
  return series as unknown as PriceData[];
}

function recordRefusal(ctx: BarConversionContext, unreadable: number, total: number): void {
  const key = `${ctx.site}|${ctx.interval}`;
  const prev = _refusals.get(key);
  _refusals.set(key, {
    refusals: (prev?.refusals ?? 0) + 1,
    unreadableBarTimeSec: (prev?.unreadableBarTimeSec ?? 0) + unreadable,
    lastSymbol: ctx.symbol,
    lastAt: new Date().toISOString(),
  });
  // One log line and one page per site per process (Langston Step-4 C-2): the trigger is a venue contract change, which
  // is persistent and would otherwise repeat for every pool symbol on every cycle at every site. The counter and the
  // route are the instrument; this line only says the first refusal happened and where to read the rest.
  if (!_paged.has(ctx.site)) {
    _paged.add(ctx.site);
    console.error(
      `[B-ORCH-BAR-TIME][bar-time-contract] REFUSED series site=${ctx.site} symbol=${ctx.symbol} ` +
        `interval=${ctx.interval} unreadable=${unreadable}/${total} — first refusal at this site; further refusals ` +
        `are counted, not logged: GET /api/diagnostics/bar-time-contract`,
    );
    void raiseBarTimeContractAlert(ctx, unreadable, total).catch((err) =>
      console.error('[B-ORCH-BAR-TIME][bar-time-contract] alert FAILED to dispatch:', err),
    );
  }
}

// One shared import of the alert module: pages for two sites in the same tick then resolve one module, not two
// concurrent imports (under vitest, a second concurrent dynamic import of a mocked module can reach the real one).
let _alertsModule: Promise<typeof import('./system-alerts.js')> | null = null;

async function raiseBarTimeContractAlert(ctx: BarConversionContext, unreadable: number, total: number): Promise<void> {
  _alertsModule ??= import('./system-alerts.js').catch((err) => {
    _alertsModule = null; // a failed import is not cached: the next site's page retries it
    throw err;
  });
  const { addAlert } = await _alertsModule;
  await addAlert({
    triggers_at: new Date(),
    category: 'breakage',
    severity: 'critical',
    title: `Crypto bar time unreadable at ${ctx.site} — series refused`,
    body:
      `The Kraken OHLC cache returned ${unreadable} of ${total} bars for ${ctx.symbol} (interval ${ctx.interval} min) ` +
      `whose time is not a positive whole number of epoch seconds. The converter refused the whole series, so that ` +
      `reader took its "no bars" path for the pair. This means the venue bar contract changed. Counts per site: ` +
      `GET /api/diagnostics/bar-time-contract. One page per site per process.`,
    dedupe_key: `bar-time-contract:${ctx.site}`,
    metadata: { site: ctx.site, symbol: ctx.symbol, interval: ctx.interval, unreadable, total },
  });
}

/** The reader: process-local refusal counts, keyed `site|interval`. Step 7 expects every count zero. */
export function getBarTimeContractCounts(): Record<string, RefusalCount> {
  return Object.fromEntries(_refusals);
}

/** test-only: clear the counts and the page throttle between fixtures. */
export function __resetBarTimeContractForTest(): void {
  _refusals.clear();
  _paged.clear();
}
