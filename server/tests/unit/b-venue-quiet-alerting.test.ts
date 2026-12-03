/**
 * B-VENUE-QUIET-ALERTING (#526 + #994 + #638; SPRINT_TO_LIVE_PLAN row 3a1) — the quiet-market delivery rule, its
 * pre-registered replay, a CONSTRUCTED stall (no historical stall exists — Langston r2 C3), the engine's escalation paths,
 * and the clearing sweep.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const m = vi.hoisted(() => ({
  addAlert: vi.fn(),
  mergeAlertMetadata: vi.fn(),
  T: 200,
  threshold: 40 as number | Error,
}));
vi.mock('../../services/system-alerts.js', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  addAlert: (...a: any[]) => m.addAlert(...a),
  mergeAlertMetadata: (...a: any[]) => m.mergeAlertMetadata(...a),
}));
vi.mock('../../services/module-constants-service.js', async (importOriginal) => {
  const orig = await importOriginal<Record<string, any>>();
  return {
    ...orig,
    getCachedNumberRequired: (module: string, name: string, scope: any) => {
      if (module === 'exit_integrity' && name === 'max_consecutive_price_skips') {
        if (m.threshold instanceof Error) throw m.threshold;
        return m.threshold;
      }
      if (module === 'venue_quiet') {
        return ({ quiet_ticking_min: 346, thin_ticking_min: 50, escalate_after_ms: 1_800_000, resolve_stuck_after_ms: 3_600_000 } as any)[name];
      }
      return orig.getCachedNumberRequired(module, name, scope);
    },
  };
});
vi.mock('../../services/passive-archive/equity-spot-archiver.js', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  countEquitySymbolsUpdatedSince: () => m.T,
}));

import { ActiveExecutionEngine } from '../../services/active-execution-engine.js';
import {
  VenueQuietState, classVerdict, isQuietMarketReason, isBookStateHoldReason, reasonFamilyOf, joinsStandingRecord,
  familyJoinsStandingRecord, familiesOf, memberFamilies, clearEvidence,
  matchPriceSkipKey, standingKey, stuckKey, configKey,
  sweepVenueQuiet, THRESHOLD_SEED_REF,
} from '../../services/venue-quiet-alerting.js';
import { isValidResolutionEvidence } from '../../services/system-alerts.js';

const CFG = { quietTickingMin: 346, thinTickingMin: 50, escalateAfterMs: 1_800_000, resolveStuckAfterMs: 3_600_000 };
// r4: the verdict reads the venue calendar, so every rule test names its instant (Wednesday 11:00 ET = regular session).
const WEEKDAY = Date.parse('2026-10-07T15:00:00Z');
const AFTER_HOURS = Date.parse('2026-10-07T22:00:00Z');   // Wednesday 18:00 ET
const SATURDAY = Date.parse('2026-10-10T15:00:00Z');      // inside the weekend close

describe('the rule', () => {
  it('quiet-market family is exactly the stale-mark and missing-tick reasons', () => {
    for (const r of ['equity_tick_missing', 'equity_tick_stale_self', 'equity_tick_stale_classwide', 'equity_tick_stale_floor_bound_near_stop']) expect(isQuietMarketReason(r)).toBe(true);
    for (const r of ['book_state_unvalidated', 'book_state_yield_refused', 'equity_age_knob_missing', 'rest_failed', 'rest_no_data']) expect(isQuietMarketReason(r)).toBe(false);
  });
  it('CONSTRUCTED STALL (no historical stall exists): T=0 and T=49 are thin ⇒ page; 50..345 quiet; 346+ not quiet ⇒ page', () => {
    expect(classVerdict(0, CFG, WEEKDAY)).toBe('thin');
    expect(classVerdict(49, CFG, WEEKDAY)).toBe('thin');
    expect(classVerdict(50, CFG, WEEKDAY)).toBe('quiet');
    expect(classVerdict(345, CFG, WEEKDAY)).toBe('quiet');
    expect(classVerdict(346, CFG, WEEKDAY)).toBe('not_quiet');
  });
  it('r4: the weekend close reads CLOSED for every T; the boundaries are the venue calendar (Fri 20:00 to Sun 20:00 ET)', () => {
    for (const t of [0, 49, 200, 468]) expect(classVerdict(t, CFG, SATURDAY)).toBe('closed');
    expect(classVerdict(468, CFG, Date.parse('2026-10-10T00:01:00Z'))).toBe('closed');     // Fri 20:01 ET
    expect(classVerdict(468, CFG, Date.parse('2026-10-09T23:59:00Z'))).toBe('not_quiet');  // Fri 19:59 ET
    expect(classVerdict(468, CFG, Date.parse('2026-10-12T00:01:00Z'))).toBe('not_quiet');  // Sun 20:01 ET
  });
  it('r4: the book-state hold family is exactly the two guard refusals; the families are disjoint', () => {
    expect(isBookStateHoldReason('book_state_unvalidated')).toBe(true);
    expect(isBookStateHoldReason('book_state_yield_refused')).toBe(true);
    for (const r of ['book_state_knob_missing', 'equity_tick_missing', 'rest_failed']) expect(isBookStateHoldReason(r)).toBe(false);
    expect(reasonFamilyOf('equity_tick_stale_classwide')).toBe('quiet_market');
    expect(reasonFamilyOf('book_state_unvalidated')).toBe('book_state');
    expect(reasonFamilyOf('book_state_knob_missing')).toBe('other');
  });
  it('r4/r5: which single family joins the record - never on an unreadable config, never the other family', () => {
    expect(familyJoinsStandingRecord('quiet_market', 'quiet', WEEKDAY)).toBe(true);
    expect(familyJoinsStandingRecord('quiet_market', 'closed', SATURDAY)).toBe(true);
    expect(familyJoinsStandingRecord('quiet_market', 'not_quiet', WEEKDAY)).toBe(false);
    expect(familyJoinsStandingRecord('quiet_market', 'thin', WEEKDAY)).toBe(false);
    expect(familyJoinsStandingRecord('book_state', 'not_quiet', WEEKDAY)).toBe(false);
    expect(familyJoinsStandingRecord('book_state', 'not_quiet', AFTER_HOURS)).toBe(true);
    expect(familyJoinsStandingRecord('book_state', 'quiet', AFTER_HOURS)).toBe(true);
    expect(familyJoinsStandingRecord('book_state', 'closed', SATURDAY)).toBe(true);
    expect(familyJoinsStandingRecord('other', 'quiet', AFTER_HOURS)).toBe(false);
    expect(familyJoinsStandingRecord('other', 'closed', SATURDAY)).toBe(false);
    expect(familyJoinsStandingRecord('quiet_market', null, WEEKDAY)).toBe(false);
  });
  it('r5 BLOCKER-2: THIN pages for EVERY family - a book-state hold after hours on a near-silent feed is our feed impaired', () => {
    expect(familyJoinsStandingRecord('book_state', 'thin', AFTER_HOURS)).toBe(false);
    expect(familyJoinsStandingRecord('quiet_market', 'thin', AFTER_HOURS)).toBe(false);
  });
  it('r5 the minority veto: the streak joins only if EVERY family in it would; an empty set never joins', () => {
    expect(joinsStandingRecord(['quiet_market', 'book_state'], 'quiet', WEEKDAY)).toBe(false);    // book-state in liquid hours vetoes
    expect(joinsStandingRecord(['quiet_market', 'book_state'], 'quiet', AFTER_HOURS)).toBe(true);
    // r7 (FAIL-3): off-session the quiet arm no longer reads the cohort, so it no longer vetoes there; in session it still does.
    expect(joinsStandingRecord(['book_state', 'quiet_market'], 'not_quiet', AFTER_HOURS)).toBe(true);
    expect(joinsStandingRecord(['book_state', 'quiet_market'], 'not_quiet', WEEKDAY)).toBe(false);   // in session: both page
    expect(joinsStandingRecord(['quiet_market', 'other'], 'closed', SATURDAY)).toBe(false);
    expect(joinsStandingRecord([], 'quiet', AFTER_HOURS)).toBe(false);
    expect([...familiesOf({ equity_tick_stale_classwide: 30, book_state_unvalidated: 10, rest_failed: 0 })].sort()).toEqual(['book_state', 'quiet_market']);
  });
});

// The 46 price-skip rows minted 2026-10-06 after 19:30Z, with the trailing-60 s T at each row's created_at (measured on
// staging 2026-10-07; re-derived by Langston). One row is NOT quiet-family: HUT/USD 20:17:34Z is a book-state refusal.
// A book-state row MUST carry its own instant: that family's rule reads the US session at that instant. ⚠️ CORRECTED r7: the
// earlier note here said ~9 rows fall in the 19:30-20:00Z regular window — the store says otherwise: the first of the 46 is
// NWL at 20:17:17.895Z, so every row is AFTER HOURS (re-read 2026-10-13). The type makes the instant mandatory.
type ReplayRow = [string, number, 'quiet'] | [string, number, 'book_state', string];
const REPLAY: ReplayRow[] = [
  ['NWL', 401, 'quiet'], ['HUT', 389, 'book_state', '2026-10-06T20:17:34Z'], ['NVT', 245, 'quiet'], ['CAG', 236, 'quiet'], ['ARKK', 195, 'quiet'],
  ['INVH', 248, 'quiet'], ['ALB', 184, 'quiet'], ['PDD', 279, 'quiet'], ['HUM', 197, 'quiet'], ['NET', 183, 'quiet'],
  ['ARKK', 180, 'quiet'], ['PDD', 172, 'quiet'], ['CAG', 172, 'quiet'], ['ALB', 183, 'quiet'], ['HUM', 218, 'quiet'],
  ['NWL', 169, 'quiet'], ['INVH', 157, 'quiet'], ['PDD', 146, 'quiet'], ['CAG', 159, 'quiet'], ['HUM', 148, 'quiet'],
  ['PDD', 151, 'quiet'], ['ARKK', 150, 'quiet'], ['ALB', 150, 'quiet'], ['CAG', 151, 'quiet'], ['HUM', 166, 'quiet'],
  ['PDD', 141, 'quiet'], ['NWL', 158, 'quiet'], ['ARKK', 148, 'quiet'], ['PDD', 144, 'quiet'], ['ALB', 138, 'quiet'],
  ['CAG', 138, 'quiet'], ['ARKK', 137, 'quiet'], ['NET', 140, 'quiet'], ['ARKK', 141, 'quiet'], ['ALB', 134, 'quiet'],
  ['PDD', 138, 'quiet'], ['HUM', 139, 'quiet'], ['OKTA', 147, 'quiet'], ['NWL', 141, 'quiet'], ['INVH', 136, 'quiet'],
  ['CAG', 136, 'quiet'], ['PDD', 137, 'quiet'], ['ALB', 133, 'quiet'], ['NET', 127, 'quiet'], ['HUM', 147, 'quiet'],
  ['OKTA', 125, 'quiet'],
];
// Every replay row is from 2026-10-06 at or after 20:17:17Z — after hours. The replay calls the PRODUCTION predicate for both
// families (r5, Langston r4 record item b). r7: the quiet family now reads the session too, so its rows are judged at the
// first row's own instant (NWL 20:17:17.895Z, 16:17 ET); `inSession` re-judges them at a regular-session instant, which is
// what the cohort test still decides. A book-state row is judged at its OWN instant (r5 record item 2).
const QUIET_ROWS_AT = Date.parse('2026-10-06T20:17:17.895Z');
const atOf = (r: ReplayRow, inSession = false) => (r[2] === 'book_state' ? Date.parse(r[3]) : inSession ? WEEKDAY : QUIET_ROWS_AT);
const pages = (rows: ReplayRow[], rule: (t: number) => string, inSession = false) =>
  rows.filter((r) => !joinsStandingRecord([r[2] === 'quiet' ? 'quiet_market' : 'book_state'], rule(r[1]) as any, atOf(r, inSession)));
describe('PRE-REGISTERED replay (pre-audit A3, corrected by Langston C1 before any code)', () => {
  it('46 rows; quiet-family pages: 1 of the first-hour 14, 1 of 45; HUT (a book-state hold after hours) no longer pages (r4, Kyle 2026-10-09)', () => {
    expect(REPLAY).toHaveLength(46);
    const verdict = (t: number) => classVerdict(t, CFG, WEEKDAY);
    const quietFam = REPLAY.filter((r) => r[2] === 'quiet');
    expect(quietFam).toHaveLength(45);
    // r7 (FAIL-3): NWL's T=401 page at 20:17:17Z was the same wind-down edge as INVH 2026-10-12 20:16:54Z (T=410) — the
    // pre-audit predicted it as the one row that would still page. Off-session it now joins; nothing in the replay pages.
    expect(pages(quietFam, verdict)).toEqual([]);
    expect(pages(REPLAY, verdict)).toEqual([]);
    // In session the cohort test is unchanged: judged at a regular-session instant, NWL (T=401) is still the one that pages.
    expect(pages(quietFam, verdict, true).map((r) => r[0])).toEqual(['NWL']);
    expect(pages(quietFam.slice(0, 14), verdict, true).map((r) => r[0])).toEqual(['NWL']);
  });
  it('MUTATION: with the QUIET test inverted, the replay pages 44 of 46 (every quiet-family row but NWL; HUT joins after hours either way)', () => {
    const inverted = (t: number) => (classVerdict(t, CFG, WEEKDAY) === 'quiet' ? 'not_quiet' : 'quiet');
    // r7: judged IN SESSION, where the cohort test still decides (off-session the quiet family joins on any verdict but thin).
    expect(pages(REPLAY, inverted, true)).toHaveLength(44);
    expect(pages(REPLAY, inverted, true).some((r) => r[0] === 'NWL' && r[1] === 401)).toBe(false); // the T=401 NWL row is the one it drops
    expect(pages(REPLAY, inverted)).toEqual([]); // off-session the inverted cohort test cannot page a quiet-only streak
  });
});

// ── the engine's escalation paths ────────────────────────────────────────────────────────────────────────────────
type Rec = (this: unknown, p: { id: string; symbol: string; assetClass?: unknown }, reason: string, detail?: string) => Promise<void>;
const record = (ActiveExecutionEngine.prototype as unknown as { _recordPriceSkip: Rec })._recordPriceSkip;
const join = (ActiveExecutionEngine.prototype as any)._joinVenueQuietStanding;
function engine(constructedAgoMs = 10 * 60_000) {
  return {
    _priceSkipStreak: new Map(), _priceSkipReasons: new Map(), _priceSkipEscalated: new Set(),
    _venueQuiet: new VenueQuietState(), _engineConstructedAt: Date.now() - constructedAgoMs, mode: 'paper',
    _joinVenueQuietStanding: join,
  };
}
const XS = { id: 'pos-xs', symbol: 'CAG/USD', assetClass: 'xstock_spot' };
const keys = () => m.addAlert.mock.calls.map((c) => (c[0] as any).dedupe_key);
beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(WEEKDAY);
  m.T = 200; m.threshold = 40;
  m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: o.metadata ?? {} }));
  m.mergeAlertMetadata.mockResolvedValue({});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('engine — escalation', () => {
  it('quiet-family on a QUIET class ⇒ no page, the position joins the standing record (metadata carries family, T, verdict)', async () => {
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual([standingKey('paper')]);
    const merged = m.mergeAlertMetadata.mock.calls[0][1] as any;
    expect(merged.members['pos-xs']).toMatchObject({ symbol: 'CAG/USD', reasonFamily: 'quiet_market', T: 200, classVerdict: 'quiet' });
  });
  it('Step-7 (Langston (c)): a re-join keeps the FIRST join\'s verdict, T and families; the top-level fields carry the latest', async () => {
    const stored: Record<string, any> = { members: {} };
    m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: stored }));
    m.mergeAlertMetadata.mockImplementation(async (_id: string, patch: any) => { Object.assign(stored, patch); return {}; });
    const e = engine() as any;
    await e._joinVenueQuietStanding({ id: 'pos-cf', symbol: 'CF/USD' },
      { classVerdict: 'not_quiet', T: 451, reasonFamilies: ['quiet_market'] });
    vi.setSystemTime(WEEKDAY + 600_000);
    await e._joinVenueQuietStanding({ id: 'pos-cf', symbol: 'CF/USD' },
      { classVerdict: 'quiet', T: 238, reasonFamilies: ['quiet_market'] });
    const mem = stored.members['pos-cf'];
    expect(mem.firstJoin).toEqual({ classVerdict: 'not_quiet', T: 451, reasonFamilies: ['quiet_market'], atMs: WEEKDAY });
    expect(mem).toMatchObject({ classVerdict: 'quiet', T: 238, joins: 2, lastJoinedAtMs: WEEKDAY + 600_000 });
    // a member re-listed after leaving the record (no prior entry) starts a fresh first join
    delete stored.members['pos-cf'];
    await e._joinVenueQuietStanding({ id: 'pos-cf', symbol: 'CF/USD' }, { classVerdict: 'quiet', T: 200, reasonFamilies: ['quiet_market'] });
    expect(stored.members['pos-cf'].firstJoin).toMatchObject({ classVerdict: 'quiet', T: 200, atMs: WEEKDAY + 600_000 });
    expect(stored.members['pos-cf'].firstJoin.reconstructed).toBeUndefined();   // a genuine first join carries no mark
    expect(mem.firstJoin.reconstructed).toBeUndefined();
  });
  it('r2 (Langston): a member listed before firstJoin existed gets a record marked reconstructed — it is a later join\'s', async () => {
    const stored: Record<string, any> = { members: { 'pos-old': { symbol: 'INVH/USD', listedAtMs: WEEKDAY - 3_600_000, joins: 3,
      classVerdict: 'quiet', T: 230, reasonFamilies: ['quiet_market'] } } };
    m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: stored }));
    m.mergeAlertMetadata.mockImplementation(async (_id: string, patch: any) => { Object.assign(stored, patch); return {}; });
    const e = engine() as any;
    await e._joinVenueQuietStanding({ id: 'pos-old', symbol: 'INVH/USD' }, { classVerdict: 'not_quiet', T: 440, reasonFamilies: ['quiet_market'] });
    const mem = stored.members['pos-old'];
    expect(mem.firstJoin).toEqual({ classVerdict: 'not_quiet', T: 440, reasonFamilies: ['quiet_market'], atMs: WEEKDAY, reconstructed: true });
    expect(mem.listedAtMs).toBe(WEEKDAY - 3_600_000);                           // the carried listing time is untouched
  });
  it('r6c (Langston FINDING-A/B): a re-join keeps the EARLIEST listing time and the row counts every suppressed page', async () => {
    const stored: Record<string, any> = { members: {} };
    m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: stored }));
    m.mergeAlertMetadata.mockImplementation(async (_id: string, patch: any) => { Object.assign(stored, patch); return {}; });
    const e = engine() as any;
    await e._joinVenueQuietStanding({ id: 'pos-xs', symbol: 'CAG/USD' }, { reasonFamily: 'quiet_market' });
    const first = stored.members['pos-xs'].listedAtMs;
    vi.setSystemTime(WEEKDAY + 600_000);
    await e._joinVenueQuietStanding({ id: 'pos-xs', symbol: 'CAG/USD' }, { reasonFamily: 'quiet_market' });
    expect(stored.members['pos-xs'].listedAtMs).toBe(first);            // the unpriced clock is not reset
    expect(stored.members['pos-xs'].lastJoinedAtMs).toBe(WEEKDAY + 600_000);
    expect(stored.members['pos-xs'].joins).toBe(2);
    expect(stored.suppressedPages).toBe(2);
    await e._joinVenueQuietStanding({ id: 'pos-b', symbol: 'GLW/USD' }, { reasonFamily: 'book_state' });
    expect(stored.suppressedPages).toBe(3);
    expect(stored.members['pos-b'].joins).toBe(1);
  });
  it('quiet-family on a NOT-quiet class ⇒ the per-symbol page, with the family in metadata', async () => {
    m.T = 400;
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata).toMatchObject({ reasonFamily: 'quiet_market', T: 400, classVerdict: 'not_quiet', positionId: 'pos-xs' });
  });
  it('THIN cohort ⇒ page (default-to-page)', async () => {
    m.T = 10;
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'equity_tick_missing');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata.classVerdict).toBe('thin');
  });
  it('a book-state hold INSIDE the regular session pages (an implausible book in liquid hours - Kyle 2026-10-09)', async () => {
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'book_state_unvalidated');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata.reasonFamily).toBe('book_state');
  });
  it('r4: a book-state hold AFTER HOURS joins the standing record, no page (an expected overnight hold)', async () => {
    vi.setSystemTime(AFTER_HOURS);
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'book_state_yield_refused');
    expect(keys()).toEqual([standingKey('paper')]);
    expect((m.mergeAlertMetadata.mock.calls[0][1] as any).members['pos-xs']).toMatchObject({ reasonFamily: 'book_state' });
  });
  it('r5 the minority veto in the engine: a quiet-dominant streak carrying book-state refusals PAGES in the regular session', async () => {
    const e = engine();
    for (let i = 0; i < 30; i++) await record.call(e, XS, 'equity_tick_stale_classwide');
    for (let i = 0; i < 10; i++) await record.call(e, XS, 'book_state_unvalidated');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata).toMatchObject({ reasonFamily: 'quiet_market', reasonFamilies: ['quiet_market', 'book_state'] });
  });
  it('r5 the same mixed streak AFTER HOURS joins the record (each family would join on its own)', async () => {
    vi.setSystemTime(AFTER_HOURS);
    const e = engine();
    for (let i = 0; i < 30; i++) await record.call(e, XS, 'equity_tick_stale_classwide');
    for (let i = 0; i < 10; i++) await record.call(e, XS, 'book_state_unvalidated');
    expect(keys()).toEqual([standingKey('paper')]);
  });
  it('r5 BLOCKER-2 in the engine: a book-state hold after hours on a THIN feed pages', async () => {
    vi.setSystemTime(AFTER_HOURS);
    m.T = 10;
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'book_state_unvalidated');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata).toMatchObject({ reasonFamily: 'book_state', classVerdict: 'thin' });
  });
  it('r4: our own MISSING book-state config still pages after hours (not a thin book - our configuration)', async () => {
    vi.setSystemTime(AFTER_HOURS);
    const e = engine();
    for (let i = 0; i < 40; i++) await record.call(e, XS, 'book_state_knob_missing');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
  });
  it('r4: on the weekend close a quiet-family streak joins the record whatever T reads - 468 (the restart replay) or 0', async () => {
    vi.setSystemTime(SATURDAY);
    for (const t of [468, 0]) {
      vi.clearAllMocks();
      m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: o.metadata ?? {} }));
      m.mergeAlertMetadata.mockResolvedValue({});
      m.T = t;
      const e = engine();
      for (let i = 0; i < 40; i++) await record.call(e, XS, 'equity_tick_stale_no_sigma');
      expect(keys()).toEqual([standingKey('paper')]);
      expect((m.mergeAlertMetadata.mock.calls[0][1] as any).members['pos-xs']).toMatchObject({ classVerdict: 'closed', T: t });
    }
  });
  it('FINDING-1: the threshold moves mid-streak to a value already passed ⇒ the streak still escalates, once', async () => {
    m.T = 400;
    const e = engine();
    for (let i = 0; i < 35; i++) await record.call(e, XS, 'equity_tick_stale_classwide');
    expect(m.addAlert).not.toHaveBeenCalled();
    m.threshold = 30;
    await record.call(e, XS, 'equity_tick_stale_classwide');
    await record.call(e, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
  });
  it('UNSEEDED knob ⇒ a per-class config alert and immediate escalation', async () => {
    m.T = 400;
    m.threshold = new Error("required row missing for exit_integrity.max_consecutive_price_skips. Seed via Drizzle migration");
    const e = engine();
    await record.call(e, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual([configKey('paper', 'xstock_spot'), 'price-skip-paper-xstock_spot|CAG/USD']);
  });
  it('NOT-WARM knob inside the boot grace ⇒ skip without escalating; past the grace ⇒ page', async () => {
    m.T = 400;
    m.threshold = new Error("module 'exit_integrity' is not warm");
    const fresh = engine(1_000);
    for (let i = 0; i < 50; i++) await record.call(fresh, XS, 'equity_tick_stale_classwide');
    expect(m.addAlert).not.toHaveBeenCalled();
    const old = engine(10 * 60_000);
    await record.call(old, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
  });
  // r7 (Langston BLOCKER-1): no frame has reached the archiver in this file, so the count is COLD — the restart state.
  it('r7 BLOCKER-1: a COLD count after a restart holds xStock escalation inside the boot grace; past it, T=0 reads thin and pages', async () => {
    m.T = 0;
    const fresh = engine(56_000);   // the 10-10 restarts re-crossed at ~56 s
    for (let i = 0; i < 50; i++) await record.call(fresh, XS, 'equity_tick_stale_classwide');
    expect(m.addAlert).not.toHaveBeenCalled();
    expect(fresh._priceSkipEscalated.size).toBe(0);
    const old = engine(120_000);    // NOT_WARM_GRACE_MS reached: a feed that never delivered an update frame announces itself
    for (let i = 0; i < 40; i++) await record.call(old, XS, 'equity_tick_stale_classwide');
    expect(keys()).toEqual(['price-skip-paper-xstock_spot|CAG/USD']);
    expect(m.addAlert.mock.calls[0][0].metadata.classVerdict).toBe('thin');
  });
  it('r7: the cold equities count never holds a crypto streak', async () => {
    const fresh = engine(56_000);
    for (let i = 0; i < 40; i++) await record.call(fresh, { id: 'pos-c', symbol: 'BTC/USD', assetClass: 'crypto_spot' }, 'rest_failed');
    expect(keys()).toEqual(['price-skip-paper-crypto_spot|BTC/USD']);
  });
});

// ── the clearing sweep ───────────────────────────────────────────────────────────────────────────────────────────
const now = Date.parse('2026-10-07T14:00:00Z');
const row = (key: string, createdMs: number, metadata: Record<string, unknown> = {}) =>
  ({ id: 'id-' + key, dedupe_key: key, state: 'active', created_at: new Date(createdMs).toISOString(), metadata });
function deps(rows: any[], resolveImpl?: (k: string) => Promise<string[]>) {
  return {
    listAlerts: () => rows,
    resolveByKey: vi.fn(async (k: string) => (resolveImpl ? resolveImpl(k) : ['res-' + k])),
    addAlert: vi.fn(async (o: any) => ({ id: 'new-' + o.dedupe_key })),
    clearLatch: vi.fn(),
  };
}
describe('sweep — resolve on a RE-MEASURED condition (classed price-skip rows)', () => {
  it('a price-skip row resolves once THIS engine priced the position after the row was minted, citing that position', async () => {
    const st = new VenueQuietState();
    const d = deps([row('price-skip-paper-xstock_spot|CAG/USD', now - 60_000, { positionId: 'pos-xs' })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-xs', symbol: 'CAG/USD', assetClass: 'xstock_spot' }], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).not.toHaveBeenCalled(); // not yet priced
    st.notePriced('pos-xs', now - 1_000);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-xs', symbol: 'CAG/USD', assetClass: 'xstock_spot' }], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-xstock_spot|CAG/USD', 'active-exit-monitor', 'PRICED-AFTER-MINT position=pos-xs', 'engine');
  });
  it('RESTART between mint and resume: a fresh engine state that prices the position resolves the row', async () => {
    const fresh = new VenueQuietState(); // the pre-restart streak is gone; nothing remembered
    fresh.notePriced('pos-xs', now);
    const d = deps([row('price-skip-paper-xstock_spot|CAG/USD', now - 3_600_000, { positionId: 'pos-xs' })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + 1, openPositions: [{ id: 'pos-xs', symbol: 'CAG/USD', assetClass: 'xstock_spot' }], state: fresh, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledTimes(1);
  });
  it('a closed position resolves its row citing the position it was minted for', async () => {
    const d = deps([row('price-skip-paper-xstock_spot|PDD/USD', now - 60_000, { positionId: 'pos-pdd' })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-xstock_spot|PDD/USD', 'active-exit-monitor', 'POSITION-CLOSED position=pos-pdd', 'engine');
  });
  it('a throwing resolve is counted and retried, never thrown; stuck past the bound ⇒ one stuck row; it clears when nothing fails', async () => {
    const st = new VenueQuietState();
    let fail = true;
    const d = deps([row('price-skip-paper-xstock_spot|NET/USD', now - 60_000, { positionId: 'p' })], async (k) => { if (fail) throw new Error('lock'); return ['ok-' + k]; });
    const r1 = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(r1.failed).toBe(1);
    const r2 = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.resolveStuckAfterMs, openPositions: [], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(r2.failed).toBe(1);
    expect(d.addAlert).toHaveBeenCalledWith(expect.objectContaining({ dedupe_key: stuckKey('paper') }));
    fail = false;
    const d2 = deps([row('price-skip-paper-xstock_spot|NET/USD', now - 60_000, { positionId: 'p' }), row(stuckKey('paper'), now)]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.resolveStuckAfterMs + 1, openPositions: [], state: st, cfg: CFG, verdict: 'quiet', deps: d2 });
    expect(d2.resolveByKey).toHaveBeenCalledWith(stuckKey('paper'), 'active-exit-monitor', expect.any(String), 'engine');
  });
  it('the config row clears once the threshold reads, citing its seed', async () => {
    const st = new VenueQuietState();
    st.thresholdReadOk.add('xstock_spot');
    const d = deps([row(configKey('paper', 'xstock_spot'), now - 60_000)]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(configKey('paper', 'xstock_spot'), 'active-exit-monitor', THRESHOLD_SEED_REF, 'engine');
  });
  it('P12 follow-up: a bare pre-cutover key is no longer selected — COUNTED and LOGGED by KEY_UNMATCHED, never resolved', async () => {
    expect(matchPriceSkipKey('paper', 'price-skip-paper-CAG/USD')).toBeNull();
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = deps([row('price-skip-paper-CAG/USD', now - 60_000, { positionId: 'pos-xs' })]);
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r.unmatched).toEqual(['price-skip-paper-CAG/USD']);
    expect(err.mock.calls.some((c) => String(c[0]).includes('[VENUE_QUIET][KEY_UNMATCHED] key=price-skip-paper-CAG/USD'))).toBe(true);
    expect(d.resolveByKey).not.toHaveBeenCalled();
  });
  it('BLOCKER-1: every recognised quote is selected on the classed shape (EUR/GBP/CAD/CHF/AUD/USDT/USDC, not only USD)', async () => {
    for (const k of ['price-skip-paper-crypto_spot|ETH/EUR', 'price-skip-paper-crypto_spot|GBP/USD', 'price-skip-paper-crypto_spot|ADA/CAD',
      'price-skip-paper-crypto_spot|DOT/CHF', 'price-skip-paper-crypto_spot|XRP/AUD', 'price-skip-paper-crypto_spot|SOL/USDT',
      'price-skip-paper-crypto_spot|BTC/USDC', 'price-skip-paper-xstock_spot|BRK.B/USD']) expect(matchPriceSkipKey('paper', k)).not.toBeNull();
    const d = deps([row('price-skip-paper-crypto_spot|ETH/EUR', now - 60_000, { positionId: 'pos-eur' })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-crypto_spot|ETH/EUR', 'active-exit-monitor', 'POSITION-CLOSED position=pos-eur', 'engine');
  });
  it('BLOCKER-1: a price-skip key the selector rejects is COUNTED and LOGGED, never silently left to freeze its symbol', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = deps([row('price-skip-paper-NOSLASH', now - 60_000)]);
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r.unmatched).toEqual(['price-skip-paper-NOSLASH']);
    expect(err.mock.calls.some((c) => String(c[0]).includes('[VENUE_QUIET][KEY_UNMATCHED] key=price-skip-paper-NOSLASH'))).toBe(true);
    expect(d.resolveByKey).not.toHaveBeenCalled();
  });
  it('r4: CLOSED neither resolves the standing record nor starts the duration clock - a weekend is not a not-quiet window', async () => {
    const st = new VenueQuietState();
    st.notePriced('pos-a', now - 1);
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 3_600_000 } };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'closed', deps: d });
    expect(d.resolveByKey).not.toHaveBeenCalled();
    expect(st.notQuietSince).toBeNull();
    const st2 = new VenueQuietState();
    const d2 = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    for (const dt of [0, CFG.escalateAfterMs, 2 * CFG.escalateAfterMs]) {
      await sweepVenueQuiet({ mode: 'paper', nowMs: now + dt, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st2, cfg: CFG, verdict: 'closed', deps: d2 });
    }
    expect(d2.addAlert).not.toHaveBeenCalled();
  });
  it('r6 (Langston 2026-10-11): the sweep names what HOLDS the standing record open, each member with its own family', async () => {
    const st = new VenueQuietState();
    const members = {
      'pos-a': { symbol: 'ORCL/USD', listedAtMs: now - 3_600_000, reasonFamily: 'book_state' },
      'pos-b': { symbol: 'CRCL/USD', listedAtMs: now - 3_600_000, reasonFamily: 'quiet_market' },
    };
    const open = [{ id: 'pos-a', symbol: 'ORCL/USD' }, { id: 'pos-b', symbol: 'CRCL/USD' }];
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    const r1 = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r1.held).toEqual([{ symbol: 'ORCL/USD', reasonFamilies: ['book_state'] }, { symbol: 'CRCL/USD', reasonFamilies: ['quiet_market'] }]);
    expect(d.resolveByKey).not.toHaveBeenCalledWith(standingKey('paper'), expect.anything(), expect.anything(), expect.anything());
    st.notePriced('pos-b', now);
    const r2 = await sweepVenueQuiet({ mode: 'paper', nowMs: now + 1, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r2.held).toEqual([{ symbol: 'ORCL/USD', reasonFamilies: ['book_state'] }]); // the book-state member is what blocks it
    st.notePriced('pos-a', now + 2);
    const r3 = await sweepVenueQuiet({ mode: 'paper', nowMs: now + 3, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r3.held).toEqual([]);
    expect(d.resolveByKey).toHaveBeenCalledWith(standingKey('paper'), 'active-exit-monitor', 'pos-a', 'engine');
  });
  // r6b — the live shape (Langston r6 BLOCKER-1): 11 of 16 members on 2026-10-10 had a quiet-market DOMINANT reason and
  // book_state among their families. Before r6b `held` and the page read only the dominant family.
  const MIXED = { symbol: 'ORCL/USD', listedAtMs: now - 3_600_000, reasonFamily: 'quiet_market', reasonFamilies: ['quiet_market', 'book_state'] };
  it('r6b BLOCKER-1: a MIXED member is held with its whole family set, and its duration page is worded as a book-state refusal', async () => {
    const st = new VenueQuietState();
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members: { 'pos-m': MIXED } })]);
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD' }];
    const r1 = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r1.held).toEqual([{ symbol: 'ORCL/USD', reasonFamilies: ['quiet_market', 'book_state'] }]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|ORCL/USD')![0] as any;
    expect(call.body).toMatch(/Our own book-state check has refused ORCL\/USD's order book/);
    expect(call.body).toMatch(/its mark has also been too old to use/);
    expect(call.metadata.reasonFamilies).toEqual(['quiet_market', 'book_state']);
  });
  it('r6b BLOCKER-2: a held page on the key is resolved as SUPERSEDED first, then the duration page mints and is flagged', async () => {
    const st = new VenueQuietState();
    // P12 follow-up: the held row is classed now, so the r7 session hand-back reaches it; mint it in session (09:40 ET)
    // so this test exercises the duration-page supersede alone. (The bare key it used before carried no class and never met r7.)
    const stale = row('price-skip-paper-xstock_spot|ORCL/USD', now - 1_200_000, { positionId: 'pos-m', classVerdict: 'thin' });
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members: { 'pos-m': MIXED } }), stale]);
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD', assetClass: 'xstock_spot' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-xstock_spot|ORCL/USD', 'active-exit-monitor', 'SUPERSEDED-BY-DURATION-PAGE position=pos-m', 'engine');
    const resolveOrder = d.resolveByKey.mock.invocationCallOrder.at(-1)!;
    const mintOrder = d.addAlert.mock.invocationCallOrder.at(-1)!;
    expect(resolveOrder).toBeLessThan(mintOrder);
    expect(r.escalated).toEqual(['ORCL/USD']);
    expect(st.durationEscalated.has('ORCL/USD')).toBe(true);
  });
  it('r6b BLOCKER-2 off-session (P12 follow-up, Langston Step-4): a held classed row is superseded and the page mints with r7 never consulted', async () => {
    // Weeknight 18:00 ET, verdict thin, both sweeps off-session: r7 hands back only when the clock crosses INTO regular,
    // so the held classed row (minted 17:40 ET) must reach the duration page's supersede, not the session hand-back.
    const st = new VenueQuietState();
    const member = { ...MIXED, listedAtMs: AFTER_HOURS - 3_600_000 };
    const stale = row('price-skip-paper-xstock_spot|ORCL/USD', AFTER_HOURS - 1_200_000, { positionId: 'pos-m', classVerdict: 'thin' });
    const d = deps([row(standingKey('paper'), AFTER_HOURS - 3_600_000, { members: { 'pos-m': member } }), stale]);
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD', assetClass: 'xstock_spot' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: AFTER_HOURS, openPositions: open, state: st, cfg: CFG, verdict: 'thin', deps: d });
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: AFTER_HOURS + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'thin', deps: d });
    expect(d.clearLatch).not.toHaveBeenCalled();
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-xstock_spot|ORCL/USD', 'active-exit-monitor', 'SUPERSEDED-BY-DURATION-PAGE position=pos-m', 'engine');
    const minted = d.addAlert.mock.calls.filter((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|ORCL/USD');
    expect(minted).toHaveLength(1);
    expect(d.resolveByKey.mock.invocationCallOrder.at(-1)!).toBeLessThan(d.addAlert.mock.invocationCallOrder.at(-1)!);
    expect(r.escalated).toEqual(['ORCL/USD']);
  });
  it('r6b BLOCKER-2: a dedupe hit (the held row handed back, nothing written) is NOT counted or flagged, and the next sweep retries', async () => {
    const st = new VenueQuietState();
    const stale = row('price-skip-paper-xstock_spot|ORCL/USD', now - 1_200_000, { positionId: 'pos-m' }); // in session: r7 does not fire first
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members: { 'pos-m': MIXED } }), stale], async () => []);
    d.addAlert.mockImplementation(async () => ({ id: stale.id })); // what system-alerts returns on a non-terminal same-key row
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD', assetClass: 'xstock_spot' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r.escalated).toEqual([]);
    expect(st.durationEscalated.has('ORCL/USD')).toBe(false);
    d.addAlert.mockImplementation(async (o: any) => ({ id: 'new-' + o.dedupe_key }));
    const r2 = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs + 60_000, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r2.escalated).toEqual(['ORCL/USD']);
  });
  it('r6b: a failed supersede-resolve does not mint and does not flag', async () => {
    const st = new VenueQuietState();
    const stale = row('price-skip-paper-xstock_spot|ORCL/USD', now - 1_200_000, { positionId: 'pos-m' }); // in session: r7 does not fire first
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members: { 'pos-m': MIXED } }), stale],
      async (k) => { if (k === 'price-skip-paper-xstock_spot|ORCL/USD') throw new Error('locked'); return ['res-' + k]; });
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD', assetClass: 'xstock_spot' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.addAlert.mock.calls.some((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|ORCL/USD')).toBe(false);
    expect(r.escalated).toEqual([]);
    expect(st.durationEscalated.has('ORCL/USD')).toBe(false);
  });
  it('r6b: memberFamilies falls back to the dominant family for a member listed before r5', () => {
    expect(memberFamilies({ reasonFamily: 'book_state' })).toEqual(['book_state']);
    expect(memberFamilies({ reasonFamily: 'quiet_market', reasonFamilies: ['quiet_market', 'book_state'] })).toEqual(['quiet_market', 'book_state']);
    expect(memberFamilies({})).toEqual([]);
  });
  it('r6b condition: the three clears carry three DIFFERENT evidence tokens, each passing the store evidence gate with a real uuid', () => {
    const id = '6f66ff86-c85b-47da-b210-f30de392b312';
    const toks = [clearEvidence.positionClosed(id), clearEvidence.pricedAfterMint(id), clearEvidence.supersededByDurationPage(id)];
    expect(new Set(toks).size).toBe(3);
    for (const t of toks) { expect(t).toContain(id); expect(isValidResolutionEvidence(t)).toBe(true); }
    expect(toks[2]).toMatch(/^SUPERSEDED-BY-DURATION-PAGE /); // a superseded row must never read as "priced"
  });
  it('r6c: a member priced, re-staled and RE-JOINED is held again; its clock runs from its last price, not the re-join', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-q': { symbol: 'PLTR/USD', listedAtMs: now - 3_600_000, lastJoinedAtMs: now - 60_000, reasonFamilies: ['quiet_market'] } };
    st.notePriced('pos-q', now - 120_000); // priced after the first listing, before the re-join
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-q', symbol: 'PLTR/USD' }], state: st, cfg: CFG, verdict: 'not_quiet',
      deps: deps([row(standingKey('paper'), now - 3_600_000, { members })]) });
    expect(r.held).toEqual([{ symbol: 'PLTR/USD', reasonFamilies: ['quiet_market'] }]);
  });
  it('r6c condition: after a restart the duration page counts from the last price carried on the row, not the earliest listing', async () => {
    const st = new VenueQuietState(); // a fresh process: no in-memory lastPricedAt
    const members = { 'pos-q': { symbol: 'PLTR/USD', listedAtMs: now - 7_200_000, lastJoinedAtMs: now - 3_600_000, lastPricedAtMs: now - 3_600_000, reasonFamilies: ['quiet_market'] } };
    const d = deps([row(standingKey('paper'), now - 7_200_000, { members })]);
    const open = [{ id: 'pos-q', symbol: 'PLTR/USD' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|PLTR/USD')![0] as any;
    expect(call.body).toMatch(/for at least 90 min/);   // from the carried last price (60 min before now) + 30 min — not 150 from the listing
  });
  it('r6c condition: the join carries the last price this process saw, and keeps a previous one when it saw none', async () => {
    const stored: Record<string, any> = { members: {} };
    m.addAlert.mockImplementation(async (o: any) => ({ id: 'row-' + o.dedupe_key, metadata: stored }));
    m.mergeAlertMetadata.mockImplementation(async (_id: string, patch: any) => { Object.assign(stored, patch); return {}; });
    const e = engine() as any;
    e._venueQuiet.notePriced('pos-xs', WEEKDAY - 5_000);
    await e._joinVenueQuietStanding({ id: 'pos-xs', symbol: 'CAG/USD' }, { reasonFamily: 'quiet_market' });
    expect(stored.members['pos-xs'].lastPricedAtMs).toBe(WEEKDAY - 5_000);
    const fresh = engine() as any; // a restart: nothing priced in this process
    await fresh._joinVenueQuietStanding({ id: 'pos-xs', symbol: 'CAG/USD' }, { reasonFamily: 'quiet_market' });
    expect(stored.members['pos-xs'].lastPricedAtMs).toBe(WEEKDAY - 5_000);
  });
  it('r6: a sweep with no standing record reports nothing held', async () => {
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'quiet', deps: deps([]) });
    expect(r.held).toEqual([]);
  });
  it('r5 BLOCKER-1: the duration page stamps the MEMBER\'s own family and words a book-state member as a refusal, not a missing mark', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-b': { symbol: 'GLW/USD', listedAtMs: now - 3_600_000, reasonFamily: 'book_state' } };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-b', symbol: 'GLW/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: [{ id: 'pos-b', symbol: 'GLW/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|GLW/USD')![0] as any;
    expect(call.metadata.reasonFamily).toBe('book_state');
    expect(call.body).toMatch(/Our own book-state check has refused GLW\/USD's order book/);
    expect(call.body).not.toMatch(/no usable mark/);
  });
  it('BLOCKER-2: THIN never resolves the standing record — a dying feed is not the venue resuming — even with every member priced', async () => {
    const st = new VenueQuietState();
    st.notePriced('pos-a', now - 1);
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 600_000 } };
    const d = deps([row(standingKey('paper'), now - 600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'thin', deps: d });
    expect(d.resolveByKey).not.toHaveBeenCalled();
  });
  it('BLOCKER-2: duration escalation under THIN fires, with near-silent-feed wording, never "the cohort is ticking"', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 3_600_000 } };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'thin', deps: d });
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'thin', deps: d });
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|CAG/USD')![0] as any;
    expect(call.metadata.classVerdict).toBe('thin');
    expect(call.body).toMatch(/fewer than 50 xStock symbols were updating/);
    expect(call.body).not.toMatch(/cohort was updating/);
  });
  it("r2 condition: the duration page states the SYMBOL's own unpriced time, not the class window, and dates the cohort reading", async () => {
    const st = new VenueQuietState();
    // listed ONE minute into a window that has run 90 minutes by the time the page fires
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now + 60_000 } };
    const d = deps([row(standingKey('paper'), now + 60_000, { members })]);
    const run = (t: number) => sweepVenueQuiet({ mode: 'paper', nowMs: t, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    await run(now);
    await run(now + 90 * 60_000);
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|CAG/USD')![0] as any;
    expect(call.body).toMatch(/for at least 89 min\./);
    expect(call.body).not.toMatch(/90 min/);
    expect(call.body).toContain(`At ${new Date(now + 90 * 60_000).toISOString().slice(11, 16)}Z`);
  });
  it("r2 condition: a last price seen in this process (before the listing) is the symbol's clock, not the listing time", async () => {
    const st = new VenueQuietState();
    st.notePriced('pos-a', now - 10 * 60_000);
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 5 * 60_000 } };
    const d = deps([row(standingKey('paper'), now - 5 * 60_000, { members })]);
    const run = (t: number) => sweepVenueQuiet({ mode: 'paper', nowMs: t, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    await run(now);
    await run(now + CFG.escalateAfterMs);
    const call = d.addAlert.mock.calls.find((c) => (c[0] as any).dedupe_key === 'price-skip-paper-xstock_spot|CAG/USD')![0] as any;
    expect(call.body).toMatch(/for at least 40 min\./); // 10 min before `now` + the 30-minute window
  });
  it('record item 3: a duration escalation is counted once per window, not re-pushed every minute', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 3_600_000 } };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    const run = (t: number) => sweepVenueQuiet({ mode: 'paper', nowMs: t, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    await run(now);
    const r1 = await run(now + CFG.escalateAfterMs);
    const r2 = await run(now + CFG.escalateAfterMs + 60_000);
    expect(r1.escalated).toEqual(['CAG/USD']);
    expect(r2.escalated).toEqual([]);
  });
  it('the standing record resolves when the class is not quiet and every member has been priced or closed', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 600_000 }, 'pos-b': { symbol: 'NET/USD', listedAtMs: now - 600_000 } };
    const d = deps([row(standingKey('paper'), now - 600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).not.toHaveBeenCalled(); // pos-a still unpriced
    st.notePriced('pos-a', now - 1);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(standingKey('paper'), 'active-exit-monitor', 'pos-a', 'engine');
  });
  it('DURATION: a member still unpriced escalate_after_ms after the class stopped being quiet pages on its own key', async () => {
    const st = new VenueQuietState();
    const members = { 'pos-a': { symbol: 'CAG/USD', listedAtMs: now - 3_600_000 } };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.addAlert).not.toHaveBeenCalled(); // the market only just resumed
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: [{ id: 'pos-a', symbol: 'CAG/USD' }], state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.addAlert).toHaveBeenCalledWith(expect.objectContaining({ dedupe_key: 'price-skip-paper-xstock_spot|CAG/USD', category: 'breakage' }));
  });
});

// ── B-SYMBOL-CLASS-IDENTITY P11/P12 — per-instrument price-skip keys ─────────────────────────────────────────────
describe('B-SYMBOL-CLASS-IDENTITY P11/P12 — the price-skip row is keyed by instrument; the bare key is no longer read', () => {
  it('matchPriceSkipKey reads the classed shape for both classes', () => {
    expect(matchPriceSkipKey('paper', 'price-skip-paper-xstock_spot|CAG/USD')).toEqual({ assetClass: 'xstock_spot', symbol: 'CAG/USD' });
    expect(matchPriceSkipKey('paper', 'price-skip-paper-crypto_spot|BTC/USD')).toEqual({ assetClass: 'crypto_spot', symbol: 'BTC/USD' });
  });
  it('matchPriceSkipKey selects nothing else: sibling keys, the other mode, the unclassed fallback, another family, a bogus class', () => {
    for (const k of [stuckKey('paper'), standingKey('paper'), configKey('paper', 'xstock_spot'),
      'price-skip-live-xstock_spot|CAG/USD', 'price-skip-paper-unclassed|CAG/USD', 'close-refused-paper-crypto_spot|BTC/USD',
      'price-skip-paper-bogus_class|CAG/USD', 'price-skip-paper-NOSLASH', 'price-skip-paper-CAG/USD']) {
      expect(matchPriceSkipKey('paper', k)).toBeNull();
    }
  });
  it('class isolation: a coin row is never cleared by a same-ticker xStock position being priced — it clears on ITS instrument', async () => {
    const st = new VenueQuietState();
    const xsKey = 'price-skip-paper-xstock_spot|DASH/USD';
    const cKey = 'price-skip-paper-crypto_spot|DASH/USD';
    const open = [{ id: 'pos-c', symbol: 'DASH/USD', assetClass: 'crypto_spot' }, { id: 'pos-x', symbol: 'DASH/USD', assetClass: 'xstock_spot' }];
    const d = deps([row(xsKey, now - 60_000, { positionId: 'pos-x' }), row(cKey, now - 60_000, { positionId: 'pos-c' })]);
    st.notePriced('pos-x', now - 1_000); // only the xStock was priced after the mint
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(xsKey, 'active-exit-monitor', 'PRICED-AFTER-MINT position=pos-x', 'engine');
    expect(d.resolveByKey.mock.calls.some((c) => c[0] === cKey)).toBe(false);
    st.notePriced('pos-c', now + 1_000);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now + 2_000, openPositions: open, state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(cKey, 'active-exit-monitor', 'PRICED-AFTER-MINT position=pos-c', 'engine');
  });
  it('class isolation: a coin row whose coin position closed resolves POSITION-CLOSED although a same-ticker xStock is still open', async () => {
    const cKey = 'price-skip-paper-crypto_spot|DASH/USD';
    const d = deps([row(cKey, now - 60_000, { positionId: 'pos-c' })]);
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-x', symbol: 'DASH/USD', assetClass: 'xstock_spot' }], state: new VenueQuietState(), cfg: CFG, verdict: 'quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(cKey, 'active-exit-monitor', 'POSITION-CLOSED position=pos-c', 'engine');
  });
  it('P12 follow-up: beside a classed row on one position, a bare row is left to the tripwire while the classed row resolves', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const st = new VenueQuietState();
    const d = deps([row('price-skip-paper-CAG/USD', now - 120_000, { positionId: 'pos-xs' }), row('price-skip-paper-xstock_spot|CAG/USD', now - 60_000, { positionId: 'pos-xs' })]);
    st.notePriced('pos-xs', now - 1_000);
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [{ id: 'pos-xs', symbol: 'CAG/USD', assetClass: 'xstock_spot' }], state: st, cfg: CFG, verdict: 'quiet', deps: d });
    expect(r.unmatched).toEqual(['price-skip-paper-CAG/USD']);
    expect(d.resolveByKey.mock.calls.some((c) => c[0] === 'price-skip-paper-CAG/USD')).toBe(false);
    expect(d.resolveByKey).toHaveBeenCalledWith('price-skip-paper-xstock_spot|CAG/USD', 'active-exit-monitor', 'PRICED-AFTER-MINT position=pos-xs', 'engine');
  });
  it('the unclassed fallback key is not selected: it is COUNTED and LOGGED by the KEY_UNMATCHED tripwire, never resolved', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = deps([row('price-skip-paper-unclassed|CAG/USD', now - 60_000)]);
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: [], state: new VenueQuietState(), cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(r.unmatched).toEqual(['price-skip-paper-unclassed|CAG/USD']);
    expect(err.mock.calls.some((c) => String(c[0]).includes('[VENUE_QUIET][KEY_UNMATCHED] key=price-skip-paper-unclassed|CAG/USD'))).toBe(true);
    expect(d.resolveByKey).not.toHaveBeenCalled();
  });
  it('P12 duration page: a held classed row is superseded before the classed page mints and is flagged', async () => {
    const st = new VenueQuietState();
    // Minted in session (09:40 ET), so the r7 session hand-back does not fire first.
    const classed = row('price-skip-paper-xstock_spot|ORCL/USD', now - 1_200_000, { positionId: 'pos-m' });
    const member = { symbol: 'ORCL/USD', listedAtMs: now - 3_600_000, reasonFamily: 'quiet_market', reasonFamilies: ['quiet_market', 'book_state'] };
    const d = deps([row(standingKey('paper'), now - 3_600_000, { members: { 'pos-m': member } }), classed]);
    const open = [{ id: 'pos-m', symbol: 'ORCL/USD', assetClass: 'xstock_spot' }];
    await sweepVenueQuiet({ mode: 'paper', nowMs: now, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).not.toHaveBeenCalled();
    const r = await sweepVenueQuiet({ mode: 'paper', nowMs: now + CFG.escalateAfterMs, openPositions: open, state: st, cfg: CFG, verdict: 'not_quiet', deps: d });
    expect(d.resolveByKey).toHaveBeenCalledWith(classed.dedupe_key, 'active-exit-monitor', 'SUPERSEDED-BY-DURATION-PAGE position=pos-m', 'engine');
    const minted = d.addAlert.mock.calls.filter((c) => String((c[0] as any).dedupe_key).startsWith('price-skip-paper-'));
    expect(minted.map((c) => (c[0] as any).dedupe_key)).toEqual(['price-skip-paper-xstock_spot|ORCL/USD']);
    expect(d.resolveByKey.mock.invocationCallOrder.at(-1)!).toBeLessThan(d.addAlert.mock.invocationCallOrder.at(-1)!);
    expect(r.escalated).toEqual(['ORCL/USD']);
  });
});
