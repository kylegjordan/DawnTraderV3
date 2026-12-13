/**
 * B-PRICE-FEED-COVERAGE (#1222) increment 0 — the xStock entry age reads the in-memory tick, not the DB snapshot.
 *
 * The archiver writes a `xstock_spot_ticker_snap` row for EVERY frame, including the venue's subscribe REPLAY of a book,
 * stamped at receipt — so `NOW() − captured_at` reads a replayed, hours-old book as ≈ 0 ms. Two readers are fixed here:
 *  - the dispatch freshness gate (`judgeDispatchTick`, `active-dispatch.ts`), a queue-admission gate;
 *  - the ENTRY depth snapshot (`applyXstockEntryTickAge`, `depth-source.ts`), which both capital-gating age checks read.
 * Langston's bound condition: test `observed === true` AND the age, or refuse.
 */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../db.js', () => ({ db: { execute: async () => ({ rows: [] }) } }));

import { judgeDispatchTick } from '../../asset_classes/xstock_spot/active-dispatch.js';
import { applyXstockEntryTickAge, type DepthSnapshot } from '../../services/execution/depth-source.js';

const NOW = 1_800_000_000_000;
const tick = (ageMs: number, observed = true) => ({ price: 100, tsMs: NOW - ageMs, kind: 'mid' as const, observed });

describe('judgeDispatchTick — the dispatch gate (b) predicate', () => {
  it('no tick ⇒ absent (age null)', () => {
    expect(judgeDispatchTick(null, NOW, 15_000)).toEqual({ arm: 'absent', ageMs: null });
  });
  it('a tick that exists only by a venue replay (observed=false) ⇒ cold, even when its receipt age reads ~0', () => {
    expect(judgeDispatchTick(tick(5, false), NOW, 15_000)).toEqual({ arm: 'cold', ageMs: 5 });
  });
  it('an observed tick older than the limit ⇒ stale', () => {
    expect(judgeDispatchTick(tick(30_000), NOW, 15_000)).toEqual({ arm: 'stale', ageMs: 30_000 });
  });
  it('an observed tick exactly at the limit ⇒ ok (the limit is inclusive, as `ageMs > max` was)', () => {
    expect(judgeDispatchTick(tick(15_000), NOW, 15_000)).toEqual({ arm: 'ok', ageMs: 15_000 });
  });
  it('a negative age (clock went backwards) ⇒ stale, never admitted', () => {
    expect(judgeDispatchTick(tick(-50), NOW, 15_000).arm).toBe('stale');
  });
  it('an observed, fresh tick ⇒ ok', () => {
    expect(judgeDispatchTick(tick(1_000), NOW, 15_000)).toEqual({ arm: 'ok', ageMs: 1_000 });
  });
});

const snap = (ageMs: number, over: Partial<DepthSnapshot> = {}): DepthSnapshot => ({
  asks: [{ price: 100.1, qty: 10 }], bids: [{ price: 99.9, qty: 10 }],
  ageMs, ageReadStartedMonoMs: 0, ageReadValid: true, source: 'xstock_ticker_snap',
  verdict: { bid: 'ok', ask: 'ok', crossed: false }, ...over,
});

describe('applyXstockEntryTickAge — the ENTRY depth snapshot carries one honest age', () => {
  it('no tick ⇒ refused cold_tick (its own reason, never stale_book)', () => {
    expect(applyXstockEntryTickAge(snap(0), null, NOW)).toEqual({ ok: false, reason: 'cold_tick absent', kind: 'cold_tick:absent' });
  });
  it('THE DEFECT CASE: a replay row reads 0 ms, the tick is unobserved ⇒ refused cold_tick', () => {
    expect(applyXstockEntryTickAge(snap(0), tick(3, false), NOW)).toEqual({ ok: false, reason: 'cold_tick observed=false', kind: 'cold_tick:observed_false' });
  });
  it('a replay row reads 0 ms on a book last CHANGED 15.68 h ago ⇒ the carried age becomes the tick age', () => {
    const old = 15.68 * 3_600_000;
    const r = applyXstockEntryTickAge(snap(0), tick(old), NOW);
    expect(r).toMatchObject({ ok: true });
    expect((r as any).snapshot.ageMs).toBe(old);
  });
  it('a DB row older than the tick ⇒ the snapshot is returned unchanged (never looser than today)', () => {
    const s = snap(9_000);
    const r = applyXstockEntryTickAge(s, tick(2_000), NOW);
    // B-STALE-BOOK-DEPTH-REFUSAL P-5: the ok result now also carries both raw ages (records-only). Still the SAME snapshot
    // object, unchanged — the assertion is strictly stronger than before, not looser.
    expect(r).toEqual({ ok: true, snapshot: s, rowAgeMs: 9_000, tickAgeMs: 2_000 });
    expect((r as any).snapshot).toBe(s);
  });
  it('ageReadValid is untouched — an unreadable DB age still fails closed at the consumption check', () => {
    const r = applyXstockEntryTickAge(snap(0, { ageReadValid: false }), tick(500), NOW);
    expect((r as any).snapshot.ageReadValid).toBe(false);
  });
  it('a tick with an invalid age ⇒ refused', () => {
    expect(applyXstockEntryTickAge(snap(0), tick(-1), NOW)).toEqual({ ok: false, reason: 'cold_tick tick_age_invalid', kind: 'cold_tick:tick_age_invalid' });
  });
});

describe('the NO-CLOCK fence reaches the helper the gate now depends on (Kyle 2026-09-03: one standard at every hour)', () => {
  // Same tokens as b-xstock-feed-sanity-fence.test.ts, comment-stripped the same way, minus `Date.now` — which is allowed
  // EXACTLY ONCE, as the default for the age arithmetic's clock (`nowMs: number = Date.now()`), never as a cutoff or hour.
  const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
  const ds = code(readFileSync(join(__dirname, '../../services/execution/depth-source.ts'), 'utf8'));
  const start = ds.indexOf('export function applyXstockEntryTickAge(');
  const helper = ds.slice(start, ds.indexOf('\n}', start) + 2);
  const NON_NOW_CLOCK = /market-?hours|isMarketOpen|isXstockMarketOpen|liquidFillWindow|get(UTC)?Hours|getUTC(Date|Day)|toLocale|timeZone|\bRTH\b|\bsession\b|premarket|after_?hours|overnight/i;
  it('CONTROL: the helper body was located', () => { expect(helper.length).toBeGreaterThan(200); expect(start).toBeGreaterThan(0); });
  it('no hour, calendar or session term in the helper', () => { expect(helper).not.toMatch(NON_NOW_CLOCK); });
  it('CONTROL: the copied token list FIRES on every clock shape it must catch, and holds its word boundaries (Langston C-7)', () => {
    // The fence's own fixtures (b-xstock-feed-sanity-fence.test.ts), minus the `Date.now()` one this list deliberately omits.
    for (const fixture of [
      'const h = new Date().getUTCHours();',
      "import { isXstockMarketOpenUTC } from '../asset_classes/xstock_spot/market-hours.js';",
      "if (isMarketOpen(symbol)) return { pass: true };",
      "const et = d.toLocaleTimeString('en-US', { timeZone: 'America/New_York' });",
      'if (session === "overnight") widen();',
      'const et = nowET(); // RTH only',
    ]) expect(NON_NOW_CLOCK.test(fixture), fixture).toBe(true);
    for (const benign of ['const worth = 1;', 'if (north) go();', 'further();', 'const sessionId = x;'])
      expect(NON_NOW_CLOCK.test(benign), benign).toBe(false);
  });
  it('Date.now appears once, only as the clock default', () => {
    expect(helper.split('Date.now').length - 1).toBe(1);
    expect(helper).toMatch(/nowMs: number = Date\.now\(\)/);
  });
});

describe('the engine seam — wired once, xStock only, before warmth, with no counter inside the gate', () => {
  const src = readFileSync(join(__dirname, '../../services/active-execution-engine.ts'), 'utf8');
  const a = src.indexOf('private async _evaluateOpenDepthGate(');
  const end = src.indexOf("return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };", a);
  const body = src.slice(a, end);
  it('CONTROL: the gate body was located — it STARTED and ENDED where meant (a -1 end would slice to end of file)', () => {
    expect(a).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(a);
    expect(body.length).toBeGreaterThan(500);
  });
  it('applies the tick age for xstock_spot only, before the first assessWarmth', () => {
    const apply = body.indexOf('applyXstockEntryTickAge(snapshot, getLatestEquityTick(symbol))');
    expect(apply).toBeGreaterThan(0);
    expect(body.lastIndexOf("if (assetClass === 'xstock_spot' && snapshot)", apply)).toBeGreaterThan(0);
    expect(apply).toBeLessThan(body.indexOf("assessWarmth(snapshot, 'asks'"));
  });
  it('the gate itself never calls recordDepthGateBlock (the open-path caller is the only writer)', () => {
    expect(body).not.toMatch(/recordDepthGateBlock\(/);
  });
  it('the REFUSAL arm returns a non-passing gate on the helper\'s reason (a dead `if (!ok) {}` must fail here — M5)', () => {
    expect(body).toMatch(/if \(!_tickAge\.ok\) return \{ pass: false, reason: _tickAge\.reason, kind: _tickAge\.kind, snapshot: null, warmthMaxAgeMs: null \};/);
  });
  it('exactly one call site of applyXstockEntryTickAge in the engine', () => {
    expect(src.split('applyXstockEntryTickAge(').length - 1).toBe(1);
  });
});

describe('Step-7 exact dispatch boundary — authenticated, read-only production getter', () => {
  const routes = readFileSync(join(__dirname, '../../routes.ts'), 'utf8');
  const a = routes.indexOf("apiRouter.get('/active-engine/diagnostics/xstock-dispatch'");
  const end = routes.indexOf("\n  });", a);
  const body = routes.slice(a, end);
  it('CONTROL: the route body was located', () => {
    expect(a).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(a);
    expect(body.length).toBeGreaterThan(300);
  });
  it('is authenticated and reads the exact existing getter', () => {
    expect(body).toMatch(/xstock-dispatch', authenticateToken/);
    expect(body).toMatch(/getXstockActiveDispatchStats/);
    expect(body).toMatch(/stats: getXstockActiveDispatchStats\(\)/);
  });
  it('carries the process controls required for same-process boundary deltas', () => {
    expect(body).toMatch(/res\.set\('Cache-Control', 'no-store, max-age=0'\)/);
    expect(body).toMatch(/processPid: process\.pid/);
    expect(body).toMatch(/processUptimeSeconds: process\.uptime\(\)/);
    expect(body).toMatch(/observedAt: new Date\(\)\.toISOString\(\)/);
  });
});

describe('Step-7 depth-gate DENOMINATOR (Langston 2026-11-13, #661 leg 3) — evaluations counted beside blocks', () => {
  it('records one evaluation per call, per class, and the test reset clears it with the blocks', async () => {
    const ds = await import('../../services/execution/depth-source.js');
    ds._testResetDepthGateBlocks();
    expect(ds.getDepthGateEvaluationStats()).toEqual({});
    ds.recordDepthGateEvaluation('xstock_spot');
    ds.recordDepthGateEvaluation('xstock_spot');
    ds.recordDepthGateEvaluation('crypto_spot');
    const ev = ds.getDepthGateEvaluationStats();
    expect(ev.xstock_spot.count).toBe(2);
    expect(ev.crypto_spot.count).toBe(1);
    ds.recordDepthGateBlock('xstock_spot', 'cold_tick absent');
    expect(ds.getDepthGateBlockStats()['xstock_spot:cold_tick'].count).toBe(1);
    ds._testResetDepthGateBlocks();
    expect(ds.getDepthGateEvaluationStats()).toEqual({});
    expect(ds.getDepthGateBlockStats()).toEqual({});
  });
  const eng = readFileSync(join(__dirname, '../../services/active-execution-engine.ts'), 'utf8');
  it('the open path counts the evaluation EXACTLY ONCE, on the line immediately before it asks the gate', () => {
    expect(eng.split('recordDepthGateEvaluation(').length - 1).toBe(1);
    const call = eng.indexOf('recordDepthGateEvaluation(_openClass);');
    const gate = eng.indexOf('const _gate = await this._evaluateOpenDepthGate(signal.symbol, _openClass,');
    expect(call).toBeGreaterThan(0);
    expect(gate).toBeGreaterThan(call);
    expect(eng.slice(call, gate).split('\n').length).toBe(2); // adjacent lines: nothing can return between them
  });
  const routes = readFileSync(join(__dirname, '../../routes.ts'), 'utf8');
  const a = routes.indexOf("apiRouter.get('/active-engine/diagnostics/depth-gate'");
  const end = routes.indexOf('\n  });', a);
  const body = routes.slice(a, end);
  it('CONTROL: the depth-gate route body was located', () => {
    expect(a).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(a);
    expect(body.length).toBeGreaterThan(300);
  });
  it('is authenticated, reads both getters, and carries the same-process controls', () => {
    expect(body).toMatch(/depth-gate', authenticateToken/);
    expect(body).toMatch(/evaluations: getDepthGateEvaluationStats\(\)/);
    expect(body).toMatch(/blocks: getDepthGateBlockStats\(\)/);
    expect(body).toMatch(/res\.set\('Cache-Control', 'no-store, max-age=0'\)/);
    expect(body).toMatch(/processPid: process\.pid/);
    expect(body).toMatch(/processUptimeSeconds: process\.uptime\(\)/);
  });
});

describe('no control characters in increment 0\'s own files (the heredoc-backspace corruption class)', () => {
  // Same detector as b-xstock-feed-sanity-fence.test.ts's F-CTRL, which covers THAT batch's files only (Langston r3 note).
  const CONTROL = /[\x00-\x08\x0B\x0C\x0E-\x1F]/;
  const files = [
    join(__dirname, '../../services/execution/depth-source.ts'),
    join(__dirname, '../../asset_classes/xstock_spot/active-dispatch.ts'),
    join(__dirname, 'b-price-feed-coverage-inc0.test.ts'),
  ];
  it('CONTROL: the detector fires on an injected backspace and passes tab/CR/LF', () => {
    expect(CONTROL.test('abc\x08def')).toBe(true);
    expect(CONTROL.test('abc\tdef\r\nghi')).toBe(false);
  });
  for (const f of files) it(`clean: ${f.split(/[\\/]/).pop()}`, () => { expect(CONTROL.test(readFileSync(f, 'utf8'))).toBe(false); });
});
