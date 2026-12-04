/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, P9 / A-12, §12 F4) — the "about N affordable now" FORECAST beside the guardrail
 * slot count on the Open Trades card and the metrics strip.
 *
 * Plan: `Scope Files/B_RTB_PROMOTION_RETRY_STORM_PRE_AUDIT.md` (§8.2 room, §12 F4, A-12).
 *   affordableNow = floor(max(0, room) / today's ticket) + the open count
 * What these tests pin:
 *   1. the arithmetic, at the paper defaults ($3,000, 100% exposure, 5% per trade, buffer 0.97 → 20);
 *   2. §12 F4 — a PENDING maker row in active_open_positions consumes room exactly as a filled one does, because the
 *      forecast reads the same `getActivePositions(mode)` the guardrail and the pre-claim gate read;
 *   3. every unreadable input returns null ("unavailable"), never a substituted zero or the slot count;
 *   4. equivalence with the engine's pre-claim gate — both build room from `exposureCap` + `committedExposure` over
 *      `getActivePositions`, and the ticket from `bufferedTradeNotional(moneyHeld, maxTotalExposurePct, maxPositionPercent)`.
 * NOT COVERED, stated: a signal that carries its own notional is sized by that notional in the engine; the forecast
 * uses today's ticket only (it is a forecast, A-12), so the two differ for such a signal by design.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const _fx = vi.hoisted(() => ({
  paper: [] as Array<Record<string, unknown>>,
  live: [] as Array<Record<string, unknown>>,
  paperThrows: null as Error | null,
  buffer: 0.97,
}));

vi.mock('../../storage', () => ({
  storage: {
    getActiveOpenPositions: async () => {
      if (_fx.paperThrows) throw _fx.paperThrows;
      return _fx.paper;
    },
    getActiveTrades: async () => _fx.live,
    getGuardrailsV2: async () => ({}),
  },
}));
vi.mock('../../services/guardrail-settings', () => ({
  buildSettingsFromGuardrails: async () => ({}),
  getMoneyHeld: async () => 3000,
  MoneyHeldUnavailable: class MoneyHeldUnavailable extends Error {},
}));
vi.mock('../../services/aj16-rtb-diagnostic', () => ({
  aj16Diagnostic: { getCycleId: () => 'c1', logCooldownCheck: () => {}, logGuardrailBlock: () => {} },
}));
vi.mock('../../services/aj19-max-position-diagnostic', () => ({
  aj19Diagnostic: { isActive: () => false, isDryRunMode: () => false, logCheck: () => {} },
}));
vi.mock('../../services/b4-diagnostics.js', () => ({ b4Diagnostics: { logMaxPositionCheck: () => {}, logFunnelEvent: () => {} } }));
vi.mock('../../services/b5-sizing-audit.js', () => ({ b5SizingAudit: { logGuardrailCheck: () => {} } }));
vi.mock('../../services/i1-rtb-diagnostics-service.js', () => ({ i1RtbDiagnostics: { recordAttempt: () => {}, recordBlock: () => {} } }));
vi.mock('../../services/active-engine-service.js', () => ({ getGlobalActiveEngineManager: () => null }));
vi.mock('../../services/risk-concentration.js', () => ({
  isCorrelatedExposure: () => false,
  riskConcentrationAnalyzer: { updatePositionWeights: () => {} },
}));
// The ticket's buffer factor is the one DB-governed input of `bufferedTradeNotional`; it is served here so the default
// ticket path (the one the routes use) runs for real.
vi.mock('../../services/module-constants-service.js', () => ({
  getCachedNumberRequired: (module: string, name: string) => {
    if (module === 'active_sizing' && name === 'max_position_buffer_factor') return _fx.buffer;
    throw new Error(`unexpected module constant ${module}.${name}`);
  },
}));
vi.mock('../../services/fx-conversion-service.js', () => ({ fxConversionService: { requiresConversion: () => false, parseSymbol: () => ({}) } }));
vi.mock('../../services/market-data', () => ({ marketDataService: { getMarketData: async () => ({}) } }));

import { affordableNowFrom, affordableNowForecast, type ActivePosition } from '../../services/trade-safety';

const pos = (symbol: string, quantity: string, entryPrice: string): ActivePosition => ({ symbol, quantity, entryPrice });
const ticket = (m: number, e: number, p: number) => m * (e / 100) * (p / 100) * 0.97;

beforeEach(() => {
  _fx.paper = [];
  _fx.live = [];
  _fx.paperThrows = null;
  _fx.buffer = 0.97;
});

describe('affordableNowFrom — the arithmetic', () => {
  it('an empty book at the paper defaults affords 20 (ticket $145.50, room $3,000)', () => {
    expect(affordableNowFrom(3000, 100, 5, [], ticket)).toBe(20);
  });

  it('open positions add to the count and subtract their entry notional from the room', () => {
    // two $145.50 positions: room 3000 - 291 = 2709 → floor(2709 / 145.5) = 18, + 2 open = 20
    const book = [pos('BTC/USD', '1', '145.5'), pos('ETH/USD', '1', '145.5')];
    expect(affordableNowFrom(3000, 100, 5, book, ticket)).toBe(20);
  });

  it('a drawdown shrinks the forecast below the slot count (the point of showing it)', () => {
    // money held fell to $2,000 with the same two $145.50 positions: ticket 97, room 1709 → 17, + 2 = 19
    const book = [pos('BTC/USD', '1', '145.5'), pos('ETH/USD', '1', '145.5')];
    expect(affordableNowFrom(2000, 100, 5, book, ticket)).toBe(19);
  });

  it('a book already over the cap reports the open count, never a negative number', () => {
    const book = [pos('BTC/USD', '1', '2000'), pos('ETH/USD', '1', '1500')];
    expect(affordableNowFrom(3000, 100, 5, book, ticket)).toBe(2);
  });

  it('string inputs (as the settings and rows carry them) parse the same as numbers', () => {
    expect(affordableNowFrom('3000', '100', '5', [pos('SOL/USD', '2', '50')], ticket)).toBe(affordableNowFrom(3000, 100, 5, [pos('SOL/USD', '2', '50')], ticket));
  });

  it('the default ticket is bufferedTradeNotional, reading the buffer factor from the DB', () => {
    expect(affordableNowFrom(3000, 100, 5, [])).toBe(20);
    _fx.buffer = 0.5; // ticket 75 → floor(3000 / 75) = 40
    expect(affordableNowFrom(3000, 100, 5, [])).toBe(40);
  });
});

describe('affordableNowFrom — unreadable inputs are "unavailable", never zero', () => {
  it.each([
    ['money held refused (null)', null, 100, 5],
    ['money held undefined', undefined, 100, 5],
    ['money held zero', 0, 100, 5],
    ['money held not a number', 'abc', 100, 5],
    ['exposure % unreadable', 3000, 'x', 5],
    ['exposure % zero', 3000, 0, 5],
    ['max position % unreadable', 3000, 100, null],
    ['max position % negative', 3000, 100, -1],
  ])('%s → null', (_label, m, e, p) => {
    expect(affordableNowFrom(m, e, p, [], ticket)).toBeNull();
  });

  it('a position with an unreadable quantity or price → null (exposure cannot be summed)', () => {
    expect(affordableNowFrom(3000, 100, 5, [pos('BTC/USD', 'NaN', '100')], ticket)).toBeNull();
    expect(affordableNowFrom(3000, 100, 5, [pos('BTC/USD', '1', '0')], ticket)).toBeNull();
  });

  it('a ticket that throws (buffer factor missing from the DB) → null', () => {
    expect(affordableNowFrom(3000, 100, 5, [], () => { throw new Error('module constant missing'); })).toBeNull();
  });

  it('a ticket that is not positive → null', () => {
    expect(affordableNowFrom(3000, 100, 5, [], () => 0)).toBeNull();
    expect(affordableNowFrom(3000, 100, 5, [], () => Number.NaN)).toBeNull();
  });
});

describe('affordableNowForecast — reads the same positions the guardrail reads (§12 F4)', () => {
  it('a PENDING maker row consumes room exactly as a filled row does', async () => {
    const settings = { portfolioValue: 3000, maxTotalExposurePct: 100, maxPositionPercent: 5 };
    const empty = await affordableNowForecast('paper', settings);
    // a resting maker order of $1,455 (10 tickets) — not filled, but already in active_open_positions
    _fx.paper = [{ symbol: 'BTC/USD', quantity: '1', avgPrice: '1455', status: 'pending_maker' }];
    const pending = await affordableNowForecast('paper', settings);
    _fx.paper = [{ symbol: 'BTC/USD', quantity: '1', avgPrice: '1455', status: 'open' }];
    const filled = await affordableNowForecast('paper', settings);
    expect(empty).toBe(20);
    // room 1545 → floor(1545 / 145.5) = 10, + 1 open = 11
    expect(pending).toBe(11);
    expect(filled).toBe(pending);
  });

  it('live mode with no money-held value (always, today) → null', async () => {
    expect(await affordableNowForecast('live', { portfolioValue: null, maxTotalExposurePct: 100, maxPositionPercent: 5 })).toBeNull();
  });

  it('a failed position read → null, logged, not thrown', async () => {
    _fx.paperThrows = new Error('db down');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await affordableNowForecast('paper', { portfolioValue: 3000, maxTotalExposurePct: 100, maxPositionPercent: 5 })).toBeNull();
    expect(warn.mock.calls.some((c) => String(c[0]).includes('AFFORDABLE_NOW:paper'))).toBe(true);
    warn.mockRestore();
  });
});

describe('equivalence with the engine pre-claim gate (source fence)', () => {
  const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf-8').replace(/\r\n/g, '\n');
  const aee = read('server/services/active-execution-engine.ts');
  const ts = read('server/services/trade-safety.ts');
  const fn = ts.slice(ts.indexOf('export function affordableNowFrom('), ts.indexOf('export async function affordableNowForecast('));

  it('the gate builds room from exposureCap + committedExposure over getActivePositions(this.mode)', () => {
    expect(aee).toMatch(/const cap = exposureCap\(moneyHeld, \(modeSettings as \{ maxTotalExposurePct\?: unknown \}\)\.maxTotalExposurePct\);/);
    expect(aee).toMatch(/positions = await getActivePositions\(this\.mode\);\n\s*const committed = committedExposure\(positions\);/);
    expect(aee).toMatch(/room = cap\.ok && committed\.ok \? cap\.maxTotalExposureUSD - committed\.currentExposure : Number\.NaN;/);
  });

  it('the forecast builds room from the same two predicates and the same subtraction', () => {
    expect(fn).toMatch(/const cap = exposureCap\(moneyHeld, maxTotalExposurePctRaw\);/);
    expect(fn).toMatch(/const committed = committedExposure\(positions\);/);
    expect(fn).toMatch(/const room = cap\.maxTotalExposureUSD - committed\.currentExposure;/);
    expect(ts).toMatch(/const positions = await getActivePositions\(mode\);\n\s*return affordableNowFrom\(settings\.portfolioValue, settings\.maxTotalExposurePct, settings\.maxPositionPercent, positions\);/);
  });

  it('both size today\'s ticket with bufferedTradeNotional(moneyHeld, maxTotalExposurePct, maxPositionPercent)', () => {
    expect(aee).toMatch(/bufferedTradeNotional\(moneyHeld!, maxTotalExposurePct!, maxPositionPercent!\)/);
    expect(fn).toMatch(/= bufferedTradeNotional,/);
    expect(fn).toMatch(/ticketOf\(moneyHeld, cap\.maxTotalExposurePct, maxPositionPct\)/);
  });

  it('the paper position read has no status filter, so a pending maker row is counted (F4)', () => {
    const gap = ts.slice(ts.indexOf('export async function getActivePositions('), ts.indexOf('export function normalizeSymbol('));
    expect(gap).toMatch(/const paperPositions = await storage\.getActiveOpenPositions\('paper'\);\n\s*return paperPositions\.map\(/);
    expect(gap).not.toMatch(/\.filter\(/);
  });
});
