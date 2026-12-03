// B-SYMBOL-CLASS-IDENTITY (sprint row 19, #1024) — Langston's G1 ruling, items B-1, B-2, B-3 and §13: four readers
// whose correctness rested on the old one-per-ticker key's strength, each moved onto the open-position key
// (symbol, asset_class, mode) that unique_symbol_class_mode enforces.
//   R-1 (B-1)  the engine's duplicate guard before it creates a trade matches symbol, class AND mode — not the ticker;
//   R-2 (B-2)  closePaperXstockTrade's "is a position still open?" check treats a same-symbol row as ambiguity only
//              when it is an xStock (a position carrying this trade's id stays ambiguity whatever its class).
//              RE-CUT NOTE: this deploy tree is built on the serving sha, which does not carry closePaperXstockTrade
//              (it arrives with another batch). Here R-2 holds the reader to the key IF it exists, and the positive
//              control states its absence; the shared branch keeps the full fence;
//   R-3 (B-3)  the TEC's mode sync writes the position whose state changed, found by the TEC state's own key (the
//              open-position row id), never by the ticker — so a coin's mode never lands on a same-ticker xStock and a
//              VTS trade's mode never lands on a paper or live position;
//   R-4 (§13)  the RTB post-stop re-entry cooldown reads stops on the same class and mode as the signal.
// Source fences with mutation controls. drop() asserts its target occurs EXACTLY ONCE before removing it, so a
// control can never pass by deleting a different occurrence than the one the fence reads.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

/** From `start` to the next occurrence of `end` after it (or '' when `start` is absent). */
function between(src: string, start: string, end: string): string {
  const s = src.indexOf(start);
  if (s < 0) return '';
  const e = src.indexOf(end, s + start.length);
  return src.slice(s, e < 0 ? undefined : e);
}

const count = (src: string, s: string) => src.split(s).length - 1;

export function readerFindings(engine: string, storage: string, tec: string, rtb: string): string[] {
  const out: string[] = [];

  // R-1: the guard block runs from the getActiveOpenPositions read to its early return (Langston G1 r2 nit b: the
  // region used to end at the DUP_GUARD_BLOCK log, so a ticker-only matcher added below that line was outside it).
  const guard = between(engine, 'const existingPositions = await storage.getActiveOpenPositions(this.mode);', "stage: 'DUP_POSITION', reason:");
  if (!guard.includes('p.symbol === signal.symbol && p.assetClass === _openClass && p.mode === this.mode')) out.push('R-1 key');
  if (!guard.includes('existingPositions.find(isSameOpenKey)')) out.push('R-1 find');
  if (!guard.includes('existingPositions.filter(isSameOpenKey)')) out.push('R-1 count');
  if (/existingPositions\.(find|filter)\(p => p\.symbol === signal\.symbol\)/.test(guard)) out.push('R-1 ticker match');

  // R-2: closePaperXstockTrade, to the next method — absent on the re-cut tree; checked whenever it is present.
  const close = between(storage, '  async closePaperXstockTrade(', '\n  async ');
  if (close !== '' && !close.includes("OR (${activeOpenPositions.symbol} = ${trade.symbol} AND ${activeOpenPositions.assetClass} = 'xstock_spot'))")) out.push('R-2 class');
  if (close !== '' && !close.includes("${activeOpenPositions.metadata} ->> 'tradeId' = ${trade.id}")) out.push('R-2 trade id');

  // R-3: syncTradeModeToStorage, to the next top-level function, and its one caller.
  const sync = between(tec, 'async function syncTradeModeToStorage(', '\n}\n');
  if (!sync.startsWith('async function syncTradeModeToStorage(tradeId: string, symbol: string, tradeMode: TradeMode)')) out.push('R-3 signature');
  if (!sync.includes('paperPositions.find((p: any) => p.id === tradeId)')) out.push('R-3 paper');
  if (!sync.includes('livePositions.find((p: any) => p.id === tradeId)')) out.push('R-3 live');
  if (/\.find\(\(p: any\) => p\.symbol === symbol\)/.test(sync)) out.push('R-3 ticker match');
  const callers = tec.match(/syncTradeModeToStorage\([^)]*\)\.catch/g) ?? [];
  if (callers.length !== 1 || callers[0] !== 'syncTradeModeToStorage(update.tradeId, update.symbol, state.tradeMode).catch') out.push('R-3 caller');
  // Langston G1 r2 nit a: the .catch pattern cannot see a second call written without one; the declaration plus one
  // caller is exactly two occurrences.
  if (count(tec, 'syncTradeModeToStorage(') !== 2) out.push('R-3 call count');

  // R-4: the cooldown query, from its SELECT to its ORDER BY.
  const cooldown = between(rtb, 'SELECT closed_at FROM closed_trades', 'ORDER BY closed_at DESC LIMIT 1');
  if (!cooldown.includes('AND asset_class = ${resolvedAssetClass}')) out.push('R-4 class');
  if (!cooldown.includes('AND mode = ${input.mode}')) out.push('R-4 mode');
  return out;
}

const ENGINE = read('server/services/active-execution-engine.ts');
const STORAGE = read('server/storage.ts');
const TEC = read('server/services/trailing-exit-controller.ts');
const RTB = read('server/core/rtb/ready_to_buy_service.ts');

describe('B-SYMBOL-CLASS-IDENTITY G1 — the readers match the open-position key', () => {
  it('the instruments are found (positive control for the extractors)', () => {
    const guardRegion = between(ENGINE, 'const existingPositions = await storage.getActiveOpenPositions(this.mode);', "stage: 'DUP_POSITION', reason:");
    expect(guardRegion).toContain('[I7-PM-FOCUS][DUP_GUARD_BLOCK]');
    expect(guardRegion).toContain('archiveSignalEval(');
    // Re-cut tree: the reader is not present (see the header note); its key is fenced below by an injected copy.
    expect(count(STORAGE, '  async closePaperXstockTrade(')).toBe(0);
    expect(between(TEC, 'async function syncTradeModeToStorage(', '\n}\n')).toContain('getActiveOpenPositions');
    expect(between(RTB, 'SELECT closed_at FROM closed_trades', 'ORDER BY closed_at DESC LIMIT 1')).toContain("close_reason = 'stop_hit'");
  });

  it('R-1..R-4 hold at the source', () => {
    expect(readerFindings(ENGINE, STORAGE, TEC, RTB)).toEqual([]);
  });

  it('mutation controls: each reverted reader is caught', () => {
    const swap = (src: string, from: string, to: string) => {
      expect(count(src, from)).toBe(1);
      return src.replace(from, to);
    };
    // R-1: the ticker-only guard this batch replaced.
    expect(readerFindings(swap(ENGINE, ' && p.assetClass === _openClass && p.mode === this.mode', ''), STORAGE, TEC, RTB)).toEqual(['R-1 key']);
    const tickerGuard = swap(ENGINE, 'existingPositions.find(isSameOpenKey)', 'existingPositions.find(p => p.symbol === signal.symbol)');
    expect(readerFindings(tickerGuard, STORAGE, TEC, RTB)).toEqual(['R-1 find', 'R-1 ticker match']);
    // A ticker-only matcher added BELOW the DUP_GUARD_BLOCK log, still inside the block, is caught (nit b).
    const lateAnchor = "rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION'";
    const lateTickerMatch = swap(ENGINE, lateAnchor, 'existingPositions.filter(p => p.symbol === signal.symbol);\n      ' + lateAnchor);
    expect(readerFindings(lateTickerMatch, STORAGE, TEC, RTB)).toEqual(['R-1 ticker match']);
    // R-2: a closePaperXstockTrade arriving with the any-class same-symbol check (and without the trade-id arm) is caught.
    const injected = STORAGE + '\n  async closePaperXstockTrade(trade: any) {\n    .from(activeOpenPositions)\n    OR (${activeOpenPositions.symbol} = ${trade.symbol}))\n  }\n  async _end() {}\n';
    expect(readerFindings(ENGINE, injected, TEC, RTB)).toEqual(['R-2 class', 'R-2 trade id']);
    // R-3: the ticker match, on each side, and the old caller.
    const paperByTicker = swap(TEC, 'paperPositions.find((p: any) => p.id === tradeId)', 'paperPositions.find((p: any) => p.symbol === symbol)');
    expect(readerFindings(ENGINE, STORAGE, paperByTicker, RTB)).toEqual(['R-3 paper', 'R-3 ticker match']);
    const liveByTicker = swap(TEC, 'livePositions.find((p: any) => p.id === tradeId)', 'livePositions.find((p: any) => p.symbol === symbol)');
    expect(readerFindings(ENGINE, STORAGE, liveByTicker, RTB)).toEqual(['R-3 live', 'R-3 ticker match']);
    const oldCaller = swap(TEC, 'syncTradeModeToStorage(update.tradeId, update.symbol, state.tradeMode)', 'syncTradeModeToStorage(update.symbol, update.symbol, state.tradeMode)');
    expect(readerFindings(ENGINE, STORAGE, oldCaller, RTB)).toEqual(['R-3 caller']);
    // A second call written as `await …` with no .catch is invisible to the caller pattern and caught by the count (nit a).
    const decl = 'async function syncTradeModeToStorage(';
    const uncaughtSecondCall = swap(TEC, decl, 'async function _x() { await syncTradeModeToStorage(update.tradeId, update.symbol, state.tradeMode); }\n' + decl);
    expect(readerFindings(ENGINE, STORAGE, uncaughtSecondCall, RTB)).toEqual(['R-3 call count']);
    // R-4: each filter of the cooldown.
    expect(readerFindings(ENGINE, STORAGE, TEC, swap(RTB, 'AND asset_class = ${resolvedAssetClass}', ''))).toEqual(['R-4 class']);
    expect(readerFindings(ENGINE, STORAGE, TEC, swap(RTB, 'AND mode = ${input.mode}', ''))).toEqual(['R-4 mode']);
  });
});
