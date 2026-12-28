/**
 * B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) P7 / OBJ-4 — the Ready to Buy "Ask · age" cell.
 *
 * (1) `rtbAskDisplay`, the one place the three display states are decided (pre-audit r0.3a §6 render rule).
 * (2) Source fences on the refresh write: the instant and its clock are hoisted beside `_rpPriced` and derived from the
 *     usable ask (`readAtMs − ageMs`, never `now − ageMs`; its carried `clock`); the priced arm is chosen by `_rpPriced?.ok`
 *     alone (Langston Step-4 F-1) and the THREE columns nest inside it, written as explicit nulls when the instant is absent;
 *     the queue insert and the queue upsert never name them (the B-ENTRY-GATE P7 contract).
 * (3) The route ships `askDisplay` and no longer peeks the price cache; the migration adds the three columns, nullable,
 *     the clock CHECKed to 'venue' | 'receipt'.
 * Mutation controls mutate an in-memory copy of the source, never the file, and assert their anchor occurs EXACTLY ONCE
 * (`once()` for a literal anchor; `toHaveLength(1)` on a line-ending-proof regex match for the arm-condition control).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rtbAskDisplay, RTB_ASK_SOURCE } from '../../core/rtb/rtb-ask-display';

const QUIET = 60_000;
const NOW = Date.parse('2026-12-27T12:00:00Z');
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const RTB_RAW = readFileSync('server/core/rtb/ready_to_buy_service.ts', 'utf-8');
const RTB = strip(RTB_RAW);
const STORAGE = strip(readFileSync('server/storage.ts', 'utf-8'));
const ROUTES = readFileSync('server/routes.ts', 'utf-8');
const MIG = readFileSync('drizzle/migrations/2026-12-27-b-display-trigger-price-rtb-ask.sql', 'utf-8');
const ROLLBACK = readFileSync('drizzle/migrations/2026-12-27-b-display-trigger-price-rtb-ask-rollback.sql', 'utf-8');
const MANIFEST = readFileSync('drizzle/migrations/MANIFEST.txt', 'utf-8');
const SCHEMA = readFileSync('shared/schema.ts', 'utf-8');
const once = (s: string) => { expect(RTB.split(s).length - 1).toBe(1); return s; };

describe('rtbAskDisplay — total over the three states', () => {
  const at = (msAgo: number) => new Date(NOW - msAgo).toISOString();

  it('passes 0, ask NULL ⇒ not yet priced (a row before its first priced pass, or from before P7)', () => {
    expect(rtbAskDisplay({ lastPricedAsk: null, lastPricedAskObservedAt: null, lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 }, NOW, QUIET))
      .toEqual({ state: 'not_yet_priced', ask: null, ageMs: null, ageClock: null, unpricedPasses: 0, venueQuiet: false, source: null, reason: 'no_priced_pass_yet' });
  });

  it('passes 0, ask set ⇒ the ask, aged from its stored instant on its stored clock; quiet only past the threshold', () => {
    expect(rtbAskDisplay({ lastPricedAsk: '101.25000000', lastPricedAskObservedAt: at(4_000), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 }, NOW, QUIET))
      .toEqual({ state: 'priced', ask: 101.25, ageMs: 4_000, ageClock: 'receipt', unpricedPasses: 0, venueQuiet: false, source: RTB_ASK_SOURCE, reason: null });
    expect(RTB_ASK_SOURCE).toBe('rtb_refresh_retirement_ask'); // the one named source (Langston P7 condition)
    expect(rtbAskDisplay({ lastPricedAsk: 101.25, lastPricedAskObservedAt: new Date(NOW - QUIET - 1), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 }, NOW, QUIET).venueQuiet).toBe(true);
    expect(rtbAskDisplay({ lastPricedAsk: 101.25, lastPricedAskObservedAt: new Date(NOW - QUIET), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 }, NOW, QUIET).venueQuiet).toBe(false);
  });

  it('passes > 0 ⇒ unpriced with the count and NO number, even when an older ask is stored', () => {
    expect(rtbAskDisplay({ lastPricedAsk: '99.5', lastPricedAskObservedAt: at(1_000), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 3 }, NOW, QUIET))
      .toEqual({ state: 'unpriced', ask: null, ageMs: null, ageClock: null, unpricedPasses: 3, venueQuiet: false, source: null, reason: 'latest_passes_unpriced' });
    expect(rtbAskDisplay({ lastPricedAsk: null, lastPricedAskObservedAt: null, lastPricedAskClock: null, consecutiveUnpricedPasses: 1 }, NOW, QUIET).state).toBe('unpriced');
  });

  it('an ask that cannot be aged is not shown (no observation instant, or not a positive finite number)', () => {
    for (const row of [
      { lastPricedAsk: '100', lastPricedAskObservedAt: null, lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 },
      { lastPricedAsk: '100', lastPricedAskObservedAt: 'not a date', lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 },
      { lastPricedAsk: '0', lastPricedAskObservedAt: at(1_000), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 },
      { lastPricedAsk: 'NaN', lastPricedAskObservedAt: at(1_000), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 },
    ]) expect(rtbAskDisplay(row, NOW, QUIET).state).toBe('not_yet_priced');
  });

  it('the clock is carried through as stored, and a row with no valid clock is not shown (Langston F-2)', () => {
    expect(rtbAskDisplay({ lastPricedAsk: 7, lastPricedAskObservedAt: at(500), lastPricedAskClock: 'venue', consecutiveUnpricedPasses: 0 }, NOW, QUIET).ageClock).toBe('venue');
    for (const c of [null, undefined, '', 'wall', 'VENUE']) {
      expect(rtbAskDisplay({ lastPricedAsk: 7, lastPricedAskObservedAt: at(500), lastPricedAskClock: c, consecutiveUnpricedPasses: 0 }, NOW, QUIET).state).toBe('not_yet_priced');
    }
  });

  it('a future observation instant ages to zero, never negative', () => {
    expect(rtbAskDisplay({ lastPricedAsk: 5, lastPricedAskObservedAt: new Date(NOW + 2_000), lastPricedAskClock: 'receipt', consecutiveUnpricedPasses: 0 }, NOW, QUIET).ageMs).toBe(0);
  });
});

describe('the refresh write (P7)', () => {
  it('the instant and its clock are hoisted beside _rpPriced and derived only from the usable ask (readAtMs − ageMs, its clock)', () => {
    expect(RTB).toMatch(/let _rpPriced: SQEInput\['priced'\];\s*let _rpObserved: \{ atMs: number; clock: 'venue' \| 'receipt' \} \| null = null;/);
    expect(RTB).toMatch(/_rpPriced = _rpUse \? \{[^\n]*\};\s*_rpObserved = _rpUse \? \{ atMs: _rpUse\.readAtMs - _rpUse\.ageMs, clock: _rpUse\.clock \} : null;/);
    expect(RTB.match(/_rpObserved =/g)).toHaveLength(1); // one assignment, nowhere else
    expect(RTB).not.toMatch(/now\s*-\s*_rpUse\.ageMs|now\.getTime\(\)\s*-\s*_rpUse\.ageMs/);
  });

  it('the stored ask is the usable retirement ask of this pass (the named source), never a cache peek or the pass clock', () => {
    expect(RTB).toMatch(/const _rpUse = usableAsk\(/);
    expect(RTB).toMatch(/_rpPriced = _rpUse \? \{[^\n]*price: _rpUse\.ask/);
    expect(RTB).not.toMatch(/peekCachedPrice/);
  });

  it('the arm is chosen by _rpPriced?.ok ALONE; the three display columns nest on _rpObserved inside it (Langston F-1)', () => {
    const m = RTB.match(/\.\.\.\(_rpPriced\?\.ok\s*\?\s*\{ lastPricedAt: now, consecutiveUnpricedPasses: 0,\s*\.\.\.\(_rpObserved !== null\s*\?\s*(\{[^}]*\})\s*:\s*(\{[^}]*\})\) \}\s*:\s*(\{[^}]*\})\)/);
    expect(m).not.toBeNull();
    expect(m![1]).toContain('lastPricedAsk: _rpPriced.price.toString()');
    expect(m![1]).toContain('lastPricedAskObservedAt: new Date(_rpObserved.atMs)');
    expect(m![1]).toContain('lastPricedAskClock: _rpObserved.clock');
    // the nested else writes the three as explicit nulls: a gap fails the display closed to 'not yet priced' (Langston r2 offer)
    expect(m![2]).toMatch(/^\{ lastPricedAsk: null, lastPricedAskObservedAt: null, lastPricedAskClock: null \}$/);
    expect(m![3]).not.toMatch(/lastPricedAsk|lastPricedAt/);
    expect(RTB.match(/lastPricedAsk:/g)).toHaveLength(2); // the value and the explicit null
    expect(RTB.match(/lastPricedAskObservedAt:/g)).toHaveLength(2);
    expect(RTB.match(/lastPricedAskClock:/g)).toHaveLength(2);
    // the display gap never reaches the trading predicate: no `_rpObserved` term in the arm's own condition
    expect(RTB).not.toMatch(/_rpPriced\?\.ok\s*&&\s*_rpObserved/);
  });

  it('MUTATION CONTROL: deriving the instant from the pass clock is caught', () => {
    const mutated = RTB.replace(once('_rpObserved = _rpUse ? { atMs: _rpUse.readAtMs - _rpUse.ageMs, clock: _rpUse.clock } : null;'), '_rpObserved = _rpUse ? { atMs: now.getTime() - _rpUse.ageMs, clock: _rpUse.clock } : null;');
    expect(mutated).not.toBe(RTB);
    expect(mutated).toMatch(/now\.getTime\(\)\s*-\s*_rpUse\.ageMs/);
  });

  it('MUTATION CONTROL: putting the display guard back into the arm condition is caught', () => {
    const anchor = RTB.match(/\.\.\.\(_rpPriced\?\.ok\r?\n/g); // EOL-proof: the working tree may be CRLF, the ref is LF
    expect(anchor).toHaveLength(1);
    const mutated = RTB.replace(anchor![0], anchor![0].replace('_rpPriced?.ok', '_rpPriced?.ok && _rpObserved !== null'));
    expect(mutated).not.toBe(RTB);
    expect(mutated).toMatch(/_rpPriced\?\.ok\s*&&\s*_rpObserved/);
  });

  it('the producer carries the clock from the source on both classes (crypto: the touch quote; xStock: receipt)', () => {
    const ASK = strip(readFileSync('server/services/rtb-retirement-ask.ts', 'utf-8'));
    expect(ASK).toMatch(/const \{ bid, ask, ageMs, basis, clockBasis \} = selection\.quote;/);
    expect(ASK).toMatch(/ceilingMs: EXIT_TRIGGER_MAX_AGE_MS, clock: clockBasis \}/);
    expect(ASK).toMatch(/basis: 'xstock_equities_tick', readAtMs: nowMs, ceilingMs: ceiling\.ceilingMs, clock: 'receipt' \}/);
  });

  it('the queue insert and the queue upsert never write either column (a re-issue keeps the stored ask)', () => {
    const i = STORAGE.indexOf('async upsertRtbSignal(');
    expect(i).toBeGreaterThan(0);
    const upsert = STORAGE.slice(i, STORAGE.indexOf('async ', i + 30));
    expect(upsert).not.toMatch(/lastPricedAsk/);
    const q = RTB.indexOf('async queueSQESignal(');
    expect(q).toBeGreaterThan(0);
    expect(RTB.slice(q, RTB.indexOf('\n  async ', q + 30))).not.toMatch(/lastPricedAsk/);
  });
});

describe('the route, the schema and the migration', () => {
  it('/trading-signals ships askDisplay from rtbAskDisplay with the shared quiet threshold, and peeks no cache', () => {
    const r = ROUTES.indexOf("apiRouter.get('/trading-signals'");
    const body = ROUTES.slice(r, ROUTES.indexOf('apiRouter.get(', r + 30));
    expect(body).toMatch(/const askDisplay = rtbAskDisplay\(signal as any, _askNowMs, VENUE_QUIET_MS\);/);
    expect(body).toMatch(/\n\s*askDisplay,\r?\n/);
    expect(body).not.toMatch(/peekCachedPrice|priceVenueQuiet|priceAgeMs/);
    expect(ROUTES).not.toMatch(/isPriceVenueQuiet|peekCachedPrice\(/);
  });

  it('schema declares the three columns nullable; the migration adds them nullable with no default, and registers', () => {
    expect(SCHEMA).toMatch(/lastPricedAsk: decimal\("last_priced_ask", \{ precision: 20, scale: 8 \}\),/);
    expect(SCHEMA).toMatch(/lastPricedAskObservedAt: timestamp\("last_priced_ask_observed_at", \{ withTimezone: true \}\),/);
    expect(MIG).toMatch(/ADD COLUMN IF NOT EXISTS last_priced_ask NUMERIC\(20, 8\);/);
    expect(MIG).toMatch(/ADD COLUMN IF NOT EXISTS last_priced_ask_observed_at TIMESTAMPTZ;/);
    expect(SCHEMA).toMatch(/lastPricedAskClock: text\("last_priced_ask_clock"\),/);
    expect(MIG).toMatch(/ADD COLUMN IF NOT EXISTS last_priced_ask_clock TEXT;/);
    expect(MIG).toMatch(/CHECK \(last_priced_ask_clock IS NULL OR last_priced_ask_clock IN \('venue', 'receipt'\)\)/);
    // the executable statements only (comment lines and the COMMENT ON text explain the design in words like "default")
    const stmts = MIG.split('\n').filter(l => !l.trim().startsWith('--')).join('\n').replace(/COMMENT ON COLUMN[\s\S]*?';\n/g, '');
    expect(stmts).toMatch(/ADD COLUMN IF NOT EXISTS last_priced_ask NUMERIC/); // positive control: the filter kept the ALTERs
    expect(stmts).not.toMatch(/DEFAULT|NOT NULL|UPDATE rtb_signals/i);
    expect(MIG).toMatch(/SET LOCAL lock_timeout = '5s';/);
    expect(ROLLBACK).toMatch(/DROP COLUMN IF EXISTS last_priced_ask_clock;[\s\S]*DROP COLUMN IF EXISTS last_priced_ask_observed_at;[\s\S]*DROP COLUMN IF EXISTS last_priced_ask;/);
    expect(ROLLBACK).toMatch(/DELETE FROM _migrations WHERE name = '2026-12-27-b-display-trigger-price-rtb-ask\.sql';/);
    expect(MANIFEST.split(/\r?\n/)).toContain('2026-12-27-b-display-trigger-price-rtb-ask.sql');
  });
});
