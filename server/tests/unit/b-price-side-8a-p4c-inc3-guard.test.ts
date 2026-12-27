/**
 * `B-PRICE-SIDE-BY-JOB` row `8a-P4c`, increment 3 (plan §C3) — the VTS xStock quote guard, the exit wiring, and the ONE
 * reader of the mark-staleness knobs. Every refusal arm fires on a known input (capability, `#661`); the `#1065` MDB
 * stub-bid frame is the known positive the stateless spread ceiling exists to refuse.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { guardXstockQuote } from '../../asset_classes/xstock_spot/vts-xs-guard.js';
import { XsVtsInstrument, XS_LIVE_REASONS, type XsQuoteRow } from '../../asset_classes/xstock_spot/vts-xs-instrument.js';
import { assertVtsXstockTouchKnobsAtBoot, readVtsXstockExitMaxSpread } from '../../asset_classes/xstock_spot/vts-xs-touch-config.js';
import { stepNoTriggerStreak } from '../../core/trading/vts-no-trigger-streak.js';
import { selectVtsXstockSide, selectVtsXstockEntryAsk, selectVtsXstockExitBid } from '../../asset_classes/xstock_spot/vts-xs-select.js';
import { _seedModuleCacheForTests, clearModuleConstantsCache } from '../../services/module-constants-service.js';
import { STRATEGY_DISPLAY_NAMES } from '../../config/canonical-regime-strategy-map.js';

const NOW = Date.parse('2026-09-30T14:00:00Z');
const row = (o: Partial<XsQuoteRow> = {}): XsQuoteRow => ({ last: 100, bid: 99.95, ask: 100.05, atMs: NOW - 5_000, ...o });
const LIM = { maxAgeMs: 60_000, maxSpreadFraction: 0.0107 };

describe('8a-P4c inc 3 — guardXstockQuote: every arm fires', () => {
  it('ok: a fresh, two-sided, tight quote hands back both sides', () => {
    const g = guardXstockQuote(row(), NOW, LIM);
    expect(g.reason).toBe('ok');
    expect(g.sides).toEqual({ bid: 99.95, ask: 100.05 });
    expect(g.ageMs).toBe(5_000);
  });
  it('no_row', () => expect(guardXstockQuote(null, NOW, LIM)).toMatchObject({ sides: null, reason: 'no_row' }));
  it('age_unknown: no stamp, or a stamp in the future (a fault, never a pass)', () => {
    expect(guardXstockQuote(row({ atMs: null }), NOW, LIM)).toMatchObject({ sides: null, reason: 'age_unknown' });
    expect(guardXstockQuote(row({ atMs: NOW + 1 }), NOW, LIM)).toMatchObject({ sides: null, reason: 'age_unknown' });
  });
  it('too_old: past the ceiling the caller supplies; a NaN ceiling refuses too', () => {
    expect(guardXstockQuote(row({ atMs: NOW - 60_001 }), NOW, LIM)).toMatchObject({ sides: null, reason: 'too_old' });
    expect(guardXstockQuote(row({ atMs: NOW - 60_000 }), NOW, LIM).reason).toBe('ok'); // the boundary is inclusive
    expect(guardXstockQuote(row(), NOW, { ...LIM, maxAgeMs: Number.NaN })).toMatchObject({ sides: null, reason: 'too_old' });
  });
  it('side_unusable: a missing side, a zero bid, a crossed book (the shared paper predicate)', () => {
    expect(guardXstockQuote(row({ bid: null }), NOW, LIM).reason).toBe('side_unusable');
    expect(guardXstockQuote(row({ bid: 0 }), NOW, LIM).reason).toBe('side_unusable');
    expect(guardXstockQuote(row({ bid: 100.1, ask: 100.0 }), NOW, LIM).reason).toBe('side_unusable');
  });
  it('too_wide: past the spread ceiling; an entry leg passes Infinity and is never refused on width', () => {
    const wide = row({ bid: 99, ask: 101 }); // 2% spread
    expect(guardXstockQuote(wide, NOW, LIM)).toMatchObject({ sides: null, reason: 'too_wide' });
    expect(guardXstockQuote(wide, NOW, { ...LIM, maxSpreadFraction: Number.POSITIVE_INFINITY }).reason).toBe('ok');
  });
  it('KNOWN POSITIVE — the #1065 MDB stub-bid frame (bid 335.12 vs a 400.06 mark, symmetric blowout) is refused on width', () => {
    const mdb = row({ last: 400.06, bid: 335.12, ask: 465.0, atMs: NOW - 2_000 });
    const g = guardXstockQuote(mdb, NOW, LIM);
    expect(g.reason).toBe('too_wide');
    expect(g.sides).toBeNull();
    expect(g.spread as number).toBeGreaterThan(0.3);
  });
});

const read = (f: string) => readFileSync(join(process.cwd(), f), 'utf-8').replace(/\r\n/g, '\n');
const VTS = read('server/services/vts-runner.ts');
const SEL = read('server/asset_classes/xstock_spot/vts-xs-select.ts'); // `8a-P4c` 3b: the selectors moved here, shared

describe('8a-P4c inc 3 — the exit wiring', () => {
  it('both lanes route xStock exits through ONE shared helper (vts-xs-select.ts), and it fails closed on knobs and rows', () => {
    expect((VTS.match(/selectVtsXstockExitBid\(trade\.symbol,/g) ?? []).length).toBe(2); // real + shadow
    // 8c follow-up 1 (Langston, disposition 1): the line above counts only the `trade.symbol` form, so a third exit lane
    // passing anything else as argument 1 would leave it at 2. Count EVERY call, whatever the first argument; an alias
    // cannot dodge it because the import line below is pinned exactly.
    expect((VTS.match(/\bselectVtsXstockExitBid\s*\(/g) ?? []).length).toBe(2);
    // row 2 increment B (P3): the same import now also brings the shared VTS size wrapper from the same module.
    expect(VTS).toMatch(/import \{ selectVtsXstockExitBid, selectVtsXstockEntryAsk, vtsXstockSideSize \} from '\.\.\/asset_classes\/xstock_spot\/vts-xs-select\.js';/);
    expect(VTS).not.toMatch(/function selectVtsXstockExitBid/); // one definition, in the shared module
    // 8c follow-up 1: both fail-closed returns now also carry the guard's deciding quantities (none reached on these arms).
    expect(SEL).toMatch(/return \{ price: null, arrivedAtMs: null, ceilingMs: null, reason: 'knobs_unavailable', ageMs: null, spread: null, spreadCeiling: null \};/);
    expect(SEL).toMatch(/if \(row === null\) return \{ price: null, arrivedAtMs: null, ceilingMs: msCfg\.floorMs, reason: 'no_row', ageMs: null, spread: null, spreadCeiling: maxSpread \};/);
    // … and the guarded arm passes the GUARD'S OWN age and width through, never a re-derivation.
    expect(SEL).toMatch(/ageMs: g\.ageMs, spread: g\.spread, spreadCeiling: maxSpread \};/);
    // … and nothing on the exit decision path reads them: they are telemetry only (Langston Step 4, condition 2 — the
    // P5 fence covers the instrument's state; these three ride on the selection object the decision path already holds).
    expect(VTS).not.toMatch(/\b_(xsExit|sx)\.(ageMs|spread|spreadCeiling)\b/);
    expect(SEL).toMatch(/maxSpread = side === 'bid' \? readVtsXstockExitMaxSpread\(\) : Number\.POSITIVE_INFINITY;/);
    expect(VTS).not.toMatch(/'vts_xstock_touch'/); // one reader: vts-xs-touch-config.ts
    expect(SEL).toMatch(/computeStalenessCeiling\(/);
  });
  it('both lanes kick the SHARED σ cache for their open xStock symbols', () => {
    expect(VTS).toMatch(/kickVtsXstockSigma\('vts', xstockSymbols\);/);
    expect(VTS).toMatch(/kickVtsXstockSigma\('shadow', xstockSymbols\);/);
    // Langston Step-4 nit: the width of a kick is logged when non-zero
    expect(VTS).toMatch(/\[8a-P4c\]\[VTS_XS_SIGMA\] lane=\$\{lane\} enqueued=\$\{k\.enqueued\}/);
  });
  it('the migration seeds the spread ceiling and steps both VTS epochs once', () => {
    const mig = read('drizzle/migrations/2026-09-30-b-price-side-8a-p4c-inc3.sql');
    expect(mig).toMatch(/'vts_xstock_touch', '\*', 'xstock_spot', '\*', '\*', 'exit_max_spread_fraction', '0\.0107'::jsonb/);
    expect(mig).toMatch(/AND mc\.asset_class IN \('crypto_spot', 'xstock_spot'\)/);
    expect(read('drizzle/migrations/MANIFEST.txt')).toContain('2026-09-30-b-price-side-8a-p4c-inc3.sql');
  });
});

// Langston Step-2 r2 σ condition: ONE config source for the σ-cache singletons — no call site passes its own literals.
describe('8a-P4c inc 3 — the mark-staleness knobs have ONE reader (swept)', () => {
  const walk = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (name === 'node_modules' || name === 'tests' || name === '__tests__') continue;
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(ts|tsx|mts|cts|js|mjs|cjs)$/.test(name) && !/\.(test|spec)\./.test(name)) out.push(full.replace(/\\/g, '/'));
    }
    return out;
  };
  // Langston Step-4 nit: the predicate was narrower than its claim (a `getCachedConstant('mark_staleness', …)` reader
  // passed). Broadened to the BARE LITERAL — any file naming the module is a reader or a verifier.
  const MS_LITERAL = /['"`]mark_staleness['"`]/;
  const code = (f: string) => read(f).split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n'); // comments are documentation
  it("only mark-staleness-config.ts (the reader) and b72-warmup.ts (the boot verifier) name the 'mark_staleness' module", () => {
    const files = walk('server');
    expect(files.length).toBeGreaterThan(300); // the walk reached the tree
    const readers = files.filter((f) => MS_LITERAL.test(code(f)));
    expect(readers.sort()).toEqual(['server/asset_classes/xstock_spot/mark-staleness-config.ts', 'server/startup/b72-warmup.ts']);
  });
  it('capability arm — the pattern sees a literal read by ANY reader', () => {
    expect(MS_LITERAL.test("getCachedNumberRequired('mark_staleness', 'floor_ms', k)")).toBe(true);
    expect(MS_LITERAL.test("getCachedConstant<number>('mark_staleness', 'floor_ms', k)")).toBe(true);
    expect(MS_LITERAL.test("getCachedNumberRequired('mark_stalenessX', 'floor_ms', k)")).toBe(false);
  });
});

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// Langston Step-4 (2026-09-30) BLOCKER-1 — the class, not the instance: EVERY module a sync reader names is prefetched.
// A seeded row in an unprefetched module is unreachable from a sync caller (`getCachedConstant` throws "is not warm"), and
// a fail-closed caller then reads as QUIET, not broken. `#1123`: the census that built this found two pre-existing misses
// (`feed_health`, `strategy.orb`) beside `vts_xstock_touch`. `vts_xstock_touch` and `strategy.orb` are listed;
// `feed_health` is the ONE declared exception (Langston r2 SPLIT: listing it arms another owner's alerting path).
// ⛔ r2 BLOCKER-3: the census reads SOURCE, not lines — the house style puts the module on the line AFTER `getCached…(`
// (`orb.ts` `strategy_gates`, `strong-bull-trend.ts` `strategy_dbs_routing_guards`), which a per-line scan cannot see.
// Comments are blanked first (newlines kept, so every `:line` still points at the call).
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const SYNC_READER = /\b(getCachedConstant|getCachedNumbersForModule|getCachedNumberRequired|getCachedStringRequired|getCachedModuleRowsForAssetClass)\s*(?:<[^>()]*>)?\(\s*([^,\s)]+)/g;
const LITERAL = /^(['"])([^'"]*)\1$/;

/** Blanks block and line comments, keeping every newline so offsets map to the same line. */
function stripComments(src: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, ' ');
  return src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/\/\/[^\n]*/g, blank);
}

function prefetchedModules(): Set<string> {
  const w = read('server/startup/b72-warmup.ts');
  const start = w.indexOf('const PREFETCH_MODULES = [');
  const blk = w.slice(start, w.indexOf('];', start));
  const set = new Set(Array.from(blk.matchAll(/^\s*'([a-z_0-9.]+)'/gm), (m) => m[1]));
  // The second prefetch site (census: every `prefetchModule(` call outside the service itself).
  if (/await prefetchModule\('passive_archive'\)/.test(read('server/startup/passive-archive-bootstrap.ts'))) set.add('passive_archive');
  return set;
}

/** The DECLARED exceptions — a module read sync but deliberately not prefetched, each with its reason and its PLACED home.
 *  The census asserts this list is exactly its misses (an exception that stops missing is stale and fails), and r3 BLOCKER-4:
 *  the home is checked by READING THE PLAN for the row, never by the shape of a sentence. */
// B-FEED-HEALTH-GRADE-ARM (#1123, row 3a) discharged the last one: `feed_health` is prefetched, its alerts clear on recovery.
const PREFETCH_EXCEPTIONS: Array<{ module: string; reason: string; batch: string; owner: string; planRow: string }> = [
  // Row 87a OBJ-6 (P8): the refusal-page threshold is read sync but has NO row until the batch's §D.8 read sizes it, and
  // warming a zero-row module throws at boot. Unwarmed, the read throws and the page fires on the FIRST refusal (louder,
  // never silent). Dropped in the commit that seeds the row and adds `money_held` to PREFETCH_MODULES.
  { module: 'money_held', reason: 'refusal_alert_streak is seeded from the §D.8 read; until then the read throws and the page fires on the first refusal',
    batch: 'B-BALANCE-CORRECTNESS-PROOF', owner: 'CC-C', planRow: '87a' },
];

/** The active plan's §4 rows as the plan's own tally rule defines them: a table line of exactly 7 cells whose first cell
 *  is a row id (digits plus at most one letter), read ONLY inside §4 (Langston r4 residual 1 — a 7-cell id-shaped table in
 *  another section must not silently widen the check). Returns id → { batch cell, owner cell }. */
function planRows(): Map<string, { batch: string; owner: string }> {
  const out = new Map<string, { batch: string; owner: string }>();
  const text = read('1-system-manual/SPRINT_TO_LIVE_PLAN.md');
  const start = text.search(/^## 4\. /m);
  const end = text.slice(start + 1).search(/^## 5\. /m);
  if (start < 0 || end < 0) throw new Error('SPRINT_TO_LIVE_PLAN.md: §4 or §5 heading not found — the plan changed shape');
  for (const line of text.slice(start, start + 1 + end).split('\n')) {
    if (!line.startsWith('|')) continue;
    const c = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((x) => x.trim());
    if (c.length === 7 && /^\d+[a-z0-9]*$/.test(c[0])) out.set(c[0], { batch: c[2], owner: c[3] });   // ids like 2a0b (#1139)
  }
  return out;
}

/** Non-literal first arguments, each resolved to its module by a definition this test re-reads (never trusted). */
const RESOLVED_NON_LITERALS: Array<{ file: string; expr: string; module: string | null; def: { file: string; re: RegExp } | null }> = [
  { file: 'server/asset_classes/xstock_spot/book-state-config.ts', expr: 'BOOK_STATE_MODULE', module: 'book_state',
    def: { file: 'server/asset_classes/xstock_spot/book-state.ts', re: /BOOK_STATE_MODULE\s*=\s*'book_state'/ } },
  { file: 'server/asset_classes/xstock_spot/vts-xs-touch-config.ts', expr: 'VTS_XSTOCK_TOUCH_MODULE', module: 'vts_xstock_touch',
    def: { file: 'server/asset_classes/xstock_spot/vts-xs-touch-config.ts', re: /VTS_XSTOCK_TOUCH_MODULE\s*=\s*'vts_xstock_touch'/ } },
  // row `8c` switch-on: the crypto level-build knobs.
  { file: 'server/core/trading/level-build-config.ts', expr: 'LEVEL_BASIS_MODULE', module: 'level_basis',
    def: { file: 'server/core/trading/level-build-config.ts', re: /LEVEL_BASIS_MODULE\s*=\s*'level_basis'/ } },
  { file: 'server/services/amr-context-bonus-shadow.ts', expr: 'MOD', module: 'ranking_context_bonus',
    def: { file: 'server/services/amr-context-bonus-shadow.ts', re: /const MOD\s*=\s*'ranking_context_bonus'/ } },
  { file: 'server/services/passive-archive/ohlc-frame-skip-tracker.ts', expr: 'OHLC_FRAME_SKIP_ALERT_KNOB.module', module: 'passive_archive',
    def: { file: 'server/services/passive-archive/ohlc-frame-skip-tracker.ts', re: /OHLC_FRAME_SKIP_ALERT_KNOB = \{ module: 'passive_archive'/ } },
  // `strategy.${…}` — dynamic over strategy names: sound only while EVERY strategy in the SSOT (`STRATEGY_DISPLAY_NAMES`)
  // has its module prefetched — asserted below from the SSOT itself (Langston r3 condition), so strategy 20 cannot land unwarm.
  { file: 'server/services/data-archive/decision-provenance.ts', expr: 'moduleName', module: null,
    def: { file: 'server/services/data-archive/decision-provenance.ts', re: /const moduleName = `strategy\.\$\{strategy\}`;/ } },
  { file: 'server/services/strategy-engine.ts', expr: '`strategy.${signal.strategy}`', module: null, def: null },
  // The service itself: its four sync readers' own signatures (`moduleName:`) and its internal pass-throughs.
  { file: 'server/services/module-constants-service.ts', expr: 'moduleName', module: null, def: null },
  { file: 'server/services/module-constants-service.ts', expr: 'moduleName:', module: null, def: null },
  // Row 87a OBJ-6: a declared PREFETCH_EXCEPTION until §D.8 (see above).
  { file: 'server/services/money-held-refusal-alert.ts', expr: 'MONEY_HELD_THRESHOLD_MODULE', module: 'money_held',
    def: { file: 'server/services/money-held-refusal-alert.ts', re: /MONEY_HELD_THRESHOLD_MODULE = 'money_held'/ } },
];

type Read = { at: string; module: string };
function syncReadCensus(files: Array<{ path: string; src: string }>, prefetched: Set<string>):
  { reads: Read[]; multiLine: Read[]; misses: Read[]; unresolved: string[] } {
  const reads: Read[] = [];
  const multiLine: Read[] = [];
  const misses: Read[] = [];
  const unresolved: string[] = [];
  for (const { path, src } of files) {
    const code = stripComments(src);
    const lineAt = (i: number) => code.slice(0, i).split('\n').length;
    for (const m of code.matchAll(SYNC_READER)) {
      const at = `${path}:${lineAt(m.index as number)}`;
      const arg = m[2];
      const lit = LITERAL.exec(arg);
      if (lit) {
        const r = { at, module: lit[2] };
        reads.push(r);
        if (lineAt((m.index as number) + m[0].length - arg.length) !== lineAt(m.index as number)) multiLine.push(r);
        if (!prefetched.has(lit[2])) misses.push(r);
      } else {
        const res = RESOLVED_NON_LITERALS.find((x) => x.file === path && x.expr === arg);
        if (!res) unresolved.push(`${at} ${arg}`);
        // a RESOLVED non-literal read of an unwarmed module is a miss like a literal one (row 87a: so a declared
        // exception reached only through a constant is graded, and goes stale when its module is warmed)
        else if (res.module && !prefetched.has(res.module)) misses.push({ at, module: res.module });
      }
    }
  }
  return { reads, multiLine, misses, unresolved };
}

describe('8a-P4c inc 3 — BLOCKER-1 class: every sync-read module_constants module is prefetched (swept)', () => {
  const walkAll = (dir: string, out: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (name === 'node_modules' || name === 'tests' || name === '__tests__') continue;
      if (statSync(full).isDirectory()) walkAll(full, out);
      else if (/\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/.test(name) && !/\.(test|spec)\.[cm]?[jt]sx?$/.test(name)) out.push(full.replace(/\\/g, '/'));
    }
    return out;
  };
  const files = walkAll('server').map((path) => ({ path, src: read(path) }));
  const prefetched = prefetchedModules();
  const census = syncReadCensus(files, prefetched);

  it('the census reaches the tree and the prefetch list (positive control on both instruments)', () => {
    expect(files.length).toBeGreaterThan(300);
    expect(prefetched.has('mark_staleness')).toBe(true);
    expect(prefetched.has('strategy.abcd_long')).toBe(true); // a dotted name — the parse that once read these as absent
    expect(prefetched.has('passive_archive')).toBe(true);
    // measured at 93c6ed052+: 200 literal reads over 219 call sites (the per-line scan saw fewer and missed the multi-line
    // shape); a collapse means the scan broke, not that reads vanished
    expect(census.reads.length).toBeGreaterThanOrEqual(190);
  });

  it('r2 BLOCKER-3 — REAL members of the multi-line shape are seen (the #744 rider: the failure class, on live code)', () => {
    const has = (file: string, module: string) => census.multiLine.some((r) => r.at.startsWith(`${file}:`) && r.module === module);
    expect(has('server/strategies/orb.ts', 'strategy_gates')).toBe(true);
    expect(has('server/strategies/strong-bull-trend.ts', 'strategy_dbs_routing_guards')).toBe(true);
  });

  it('the ONLY misses are the declared exceptions — each with a reason and a placed home — and none is stale', () => {
    expect(PREFETCH_EXCEPTIONS.map((e) => e.module)).toEqual(['money_held']); // row 87a, until §D.8
    const rows = planRows();
    expect(rows.size).toBeGreaterThan(200); // the plan parsed (229 rows at build)
    for (const e of PREFETCH_EXCEPTIONS) {
      expect(e.reason.length).toBeGreaterThan(20);
      const row = rows.get(e.planRow);
      expect(row, `plan row ${e.planRow} must exist in SPRINT_TO_LIVE_PLAN.md`).toBeDefined();
      expect((row as { batch: string }).batch).toContain(e.batch);
      expect(/^(CC-[A-Z]|Infra Claude)/.exec((row as { owner: string }).owner)?.[0]).toBe(e.owner); // exact session (r4 residual 3)
      expect(prefetched.has(e.module)).toBe(false);
    }
    // CAPABILITY: the plan check fails on a home that is named but not placed
    expect([...rows.values()].some((r) => r.batch.includes('B-NOT-A-PLACED-BATCH'))).toBe(false);
    expect(rows.get('3')?.batch).toContain('B-VTS-MARK-SIDE'); // a known row reads as itself
    expect([...new Set(census.misses.map((m) => m.module))].sort()).toEqual(PREFETCH_EXCEPTIONS.map((e) => e.module).sort());
    for (const m of ['vts_xstock_touch', 'strategy.orb', 'feed_health']) expect(prefetched.has(m)).toBe(true);
  });

  it('r3 condition — EVERY strategy in the SSOT has its module prefetched (the dynamic `strategy.${…}` readers are sound)', () => {
    const keys = Object.keys(STRATEGY_DISPLAY_NAMES);
    expect(keys.length).toBeGreaterThanOrEqual(19); // 19 at build
    expect(keys.filter((k) => !prefetched.has(`strategy.${k}`))).toEqual([]);
  });

  it('every NON-literal module argument is resolved, and each resolution is re-read at its definition', () => {
    expect(census.unresolved).toEqual([]);
    for (const r of RESOLVED_NON_LITERALS) {
      if (r.def) expect(read(r.def.file)).toMatch(r.def.re);
      if (r.module) expect(prefetched.has(r.module), r.module).toBe(!PREFETCH_EXCEPTIONS.some((e) => e.module === r.module));
    }
  });

  it('CAPABILITY — single-line AND both real multi-line shapes on unlisted modules go red; comments are ignored', () => {
    const fake = [{ path: 'server/fake.ts', src: [
      "const a = getCachedNumberRequired('not_prefetched_mod', 'k', KEY);",
      "const b = getCachedConstant<string>('also_missing', 'k', KEY);",
      "const c = getCachedNumbersForModule(SOME_CONST, KEY);",
      "// getCachedNumberRequired('commented_out', 'k', KEY);",
      "enabled = getCachedConstant<boolean>(",            // the orb.ts shape
      "  'unlisted_gate', 'enabled',",
      "  { exchange: '*', assetClass, strategy: S, regime: '*' },",
      ");",
      "const g = getCachedNumberRequired(",                // the strong-bull-trend.ts shape
      "  'unlisted_guard',",
      "  'dbs_min_threshold',",
      ");",
      "/* getCachedNumberRequired(",
      "  'block_commented', 'k', KEY); */",
    ].join('\n') }];
    const r = syncReadCensus(fake, prefetched);
    expect(r.misses).toEqual([
      { at: 'server/fake.ts:1', module: 'not_prefetched_mod' },
      { at: 'server/fake.ts:2', module: 'also_missing' },
      { at: 'server/fake.ts:5', module: 'unlisted_gate' },
      { at: 'server/fake.ts:9', module: 'unlisted_guard' },
    ]);
    expect(r.multiLine.map((x) => x.module)).toEqual(['unlisted_gate', 'unlisted_guard']);
    expect(r.unresolved).toEqual(['server/fake.ts:3 SOME_CONST']);
  });
});

describe('8a-P4c inc 3 — BLOCKER-1: the spread ceiling is asserted at boot, and read through ONE reader', () => {
  const touchRow = (value: unknown) => ({
    moduleName: 'vts_xstock_touch', exchange: '*', assetClass: 'xstock_spot', strategy: '*', regime: '*',
    constantName: 'exit_max_spread_fraction', value,
  }) as never;
  beforeEach(() => clearModuleConstantsCache());

  it('a seeded, warm row passes and is what the reader returns', () => {
    _seedModuleCacheForTests('vts_xstock_touch', [touchRow(0.0107)]);
    expect(assertVtsXstockTouchKnobsAtBoot()).toBe(0.0107);
    expect(readVtsXstockExitMaxSpread()).toBe(0.0107);
  });
  it('a COLD module (not prefetched) refuses to boot, naming both causes', () => {
    expect(() => assertVtsXstockTouchKnobsAtBoot()).toThrow(/has not been applied, or the module is missing from PREFETCH_MODULES/);
  });
  it('a warm module with no row refuses to boot', () => {
    _seedModuleCacheForTests('vts_xstock_touch', []);
    expect(() => assertVtsXstockTouchKnobsAtBoot()).toThrow(/unreadable/);
  });
  it.each([0, -0.01, 0.05, 0.2])('an out-of-range ceiling (%s) refuses to boot', (v) => {
    _seedModuleCacheForTests('vts_xstock_touch', [touchRow(v)]);
    expect(() => assertVtsXstockTouchKnobsAtBoot()).toThrow(/outside \(0, 0\.05\)/);
  });
  it('b72-warmup lists the module AND runs the assertion', () => {
    const w = read('server/startup/b72-warmup.ts');
    expect(w).toMatch(/^\s*'vts_xstock_touch',$/m);
    expect(w).toMatch(/const v = assertVtsXstockTouchKnobsAtBoot\(\);/);
  });
});

describe('8a-P4c inc 3 — BLOCKER-2: the instrument counts the LIVE guard by its own reason', () => {
  const T = Date.parse('2026-09-30T15:00:00Z'); // a weekday, US regular session
  const r0 = (o: Partial<XsQuoteRow> = {}): XsQuoteRow => ({ last: 100, bid: 99.95, ask: 100.05, atMs: T - 5_000, ...o });
  const run = (looks: Array<[XsQuoteRow | null, { reason: (typeof XS_LIVE_REASONS)[number]; ceilingMs: number | null } | null]>) => {
    const lines: string[] = [];
    const inst = new XsVtsInstrument('vts', (l) => lines.push(l));
    inst.beginPass(T);
    for (const [row, live] of looks) inst.recordLook('AAA/USD', row, T, 95, 105, live);
    inst.endPass();
    const pass = lines.find((l) => l.startsWith('[8a-P4c][VTS_XS_TOUCH]')) as string;
    const num = (k: string) => Number((new RegExp(`\\b${k}=(\\d+)`).exec(pass) as RegExpExecArray)[1]);
    const live = JSON.parse((/\blive=(\[[^\]]*\])/.exec(pass) as RegExpExecArray)[1]) as number[];
    return { pass, applied: num('appliedLooks'), refusedLive: num('refusedLive'), looks: num('looks'), live };
  };

  it('every reason lands in its own slot; S1 counts only AGE refusals among applied looks', () => {
    const c = 60_000;
    const r = run([
      [r0(), { reason: 'ok', ceilingMs: c }],
      [null, { reason: 'no_row', ceilingMs: 15_000 }],
      [r0({ atMs: null }), { reason: 'age_unknown', ceilingMs: c }],
      [r0({ atMs: T - 90_000 }), { reason: 'too_old', ceilingMs: c }],
      [r0({ bid: null }), { reason: 'side_unusable', ceilingMs: c }],
      [r0({ bid: 99, ask: 101 }), { reason: 'too_wide', ceilingMs: c }],
      [r0(), { reason: 'knobs_unavailable', ceilingMs: null }],
    ]);
    expect(XS_LIVE_REASONS).toEqual(['ok', 'no_row', 'age_unknown', 'too_old', 'side_unusable', 'too_wide', 'knobs_unavailable']);
    expect(r.live).toEqual([1, 1, 1, 1, 1, 1, 1]);
    expect(r.looks).toBe(7);
    expect(r.applied).toBe(6);      // knobs_unavailable applied no ceiling …
    expect(r.refusedLive).toBe(3);  // … and S1's numerator is the three AGE refusals, read from the guard
  });

  it('a total knob outage is VISIBLE — it can no longer read as "no open xStock trades" (the BLOCKER-1 shape)', () => {
    const r = run([[r0(), { reason: 'knobs_unavailable', ceilingMs: null }], [r0(), { reason: 'knobs_unavailable', ceilingMs: null }]]);
    expect(r.applied).toBe(0);
    expect(r.refusedLive).toBe(0);
    expect(r.live[XS_LIVE_REASONS.indexOf('knobs_unavailable')]).toBe(2); // the fault has its own counter
  });

  it('8c follow-up 1 — the hourly symbol line carries the deciding quantities of the looks the LIVE guard refused', () => {
    const lines: string[] = [];
    const inst = new XsVtsInstrument('vts', (l) => lines.push(l));
    inst.beginPass(T);
    // too_old ×3 (ages 70 s, 90 s, 120 s against ceilings 60 s, 45 s, 60 s); too_wide ×2 (1.46% and 3.4% against 0.0107);
    // one too_wide with NO quantities (a judgement built without them) — counted in live[], absent from the n.
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_old', ceilingMs: 60_000, ageMs: 70_000, spread: null, spreadCeiling: 0.0107 });
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_old', ceilingMs: 45_000, ageMs: 90_000, spread: null, spreadCeiling: 0.0107 });
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_old', ceilingMs: 60_000, ageMs: 120_000, spread: null, spreadCeiling: 0.0107 });
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_wide', ceilingMs: 60_000, ageMs: 5_000, spread: 0.0146, spreadCeiling: 0.0107 });
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_wide', ceilingMs: 60_000, ageMs: 5_000, spread: 0.034, spreadCeiling: 0.0107 });
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'too_wide', ceilingMs: 60_000 });
    // an accepted look carries quantities too — they must NOT enter the refused population.
    inst.recordLook('VIA/USD', r0(), T, 95, 105, { reason: 'ok', ceilingMs: 60_000, ageMs: 5_000, spread: 0.001, spreadCeiling: 0.0107 });
    inst.endPass();
    inst.beginPass(T + 3_600_000); // the hour turns: the roll-up flushes
    const sym = lines.find((l) => l.startsWith('[8a-P4c][VTS_XS_SYM]')) as string;
    expect(sym).toContain('live=[1,0,0,3,0,3,0]');
    expect(sym).toContain('tooOldAgeMs=n:3:70000/90000/120000 tooOldCeilMs=n:3:45000/60000/60000');
    expect(sym).toContain('tooWideWidth=n:2:0.01460/0.01460/0.03400 tooWideCeil=n:2:0.01070/0.01070/0.01070');
    expect(sym.endsWith('tooWideCeil=n:2:0.01070/0.01070/0.01070')).toBe(true);
  });

  it('8c follow-up 1 — an hour with no refusals says n:0, never an empty or invented value', () => {
    const lines: string[] = [];
    const inst = new XsVtsInstrument('shadow', (l) => lines.push(l));
    inst.beginPass(T);
    inst.recordLook('AAA/USD', r0(), T, 95, 105, { reason: 'ok', ceilingMs: 60_000, ageMs: 5_000, spread: 0.001, spreadCeiling: 0.0107 });
    inst.endPass();
    inst.beginPass(T + 3_600_000);
    const sym = lines.find((l) => l.startsWith('[8a-P4c][VTS_XS_SYM]')) as string;
    expect(sym).toContain('tooOldAgeMs=n:0 tooOldCeilMs=n:0 tooWideWidth=n:0 tooWideCeil=n:0');
  });

  it('a live too_wide at the 0.0107 ceiling is counted even where the frozen 0.01115 instrument band calls it narrow', () => {
    const r = run([[r0({ bid: 99.45, ask: 100.55 }), { reason: 'too_wide', ceilingMs: 60_000 }]]); // 1.1% spread
    expect(r.live[XS_LIVE_REASONS.indexOf('too_wide')]).toBe(1);
    expect(r.pass).toMatch(/\bwide=0\b/); // the pre-registered instrument band, unchanged by design
  });

  it('the Step-7 extract labels the live vector in the SAME order the instrument emits it', () => {
    const py = read('scripts/analysis/p4c-window-extract.py');
    const m = /^LIVE_REASONS = (\[[^\]]*\])/m.exec(py);
    expect(m).not.toBeNull();
    expect(JSON.parse((m as RegExpExecArray)[1].replace(/'/g, '"'))).toEqual([...XS_LIVE_REASONS]);
  });

  it('both lanes hand the guard verdict itself to the instrument (never a re-derived proxy)', () => {
    expect(VTS).toMatch(/_xsVtsInstrument\.recordLook\(trade\.symbol, _xsRow, Date\.now\(\), trade\.stopLoss \?\? null, trade\.takeProfit \?\? null, _xsExit\);/);
    expect(VTS).toMatch(/_xsShadowInstrument\.recordLook\(trade\.symbol, _sxRow, Date\.now\(\), trade\.stopLoss \?\? null, trade\.takeProfit \?\? null, _sx\);/);
    expect(SEL).toMatch(/\[8a-P4c\]\[VTS_XS_KNOBS_UNAVAILABLE\]/); // and the outage logs (from the shared selector)
  });
});

describe('8a-P4c inc 3 — FINDING-1: the streak is tracked in every session; only the PAGE is session-gated', () => {
  const MIN = 60_000;
  const TH = 10 * MIN;
  type Step = ReturnType<typeof stepNoTriggerStreak>;
  const drive = (ticks: Array<{ t: number; reason?: string; pages: boolean }>): Step[] => {
    let s: Step['next'] | undefined;
    return ticks.map(({ t, reason, pages }) => {
      const st = stepNoTriggerStreak(s ?? undefined, reason, pages, t, TH);
      s = st.next ?? undefined;
      return st;
    });
  };

  it('crypto (always paging): pages ONCE after the threshold', () => {
    const st = drive([0, 5, 10, 11, 30].map((m) => ({ t: m * MIN, reason: 'no_transactable_side', pages: true })));
    expect(st.map((x) => x.page)).toEqual([false, false, true, false, false]);
  });

  it('xStock off-hours: tracked, NEVER paged; the streak survives into the session and its full length is returned', () => {
    const st = drive([
      { t: 0, reason: 'no_transactable_side', pages: false },          // overnight
      { t: 300 * MIN, reason: 'no_transactable_side', pages: false },  // still overnight, 5 h in — no page
      { t: 301 * MIN, reason: 'no_transactable_side', pages: true },   // the open: the PAGE clock starts now
      { t: 305 * MIN, reason: 'no_transactable_side', pages: true },   // 4 min of paging time — no page
      { t: 312 * MIN, reason: 'no_transactable_side', pages: true },   // 11 min of paging time — page
      { t: 320 * MIN, reason: undefined, pages: true },                 // a decision ends it
    ]);
    expect(st.map((x) => x.page)).toEqual([false, false, false, false, true, false]);
    expect(st[1].next?.sinceMs).toBe(0);            // tracked across off-hours (the old code deleted it)
    expect(st[5].ended?.sinceMs).toBe(0);           // the whole 320-minute streak reaches the caller to be logged
    expect(st[5].ended?.alerted).toBe(true);
    expect(st[5].next).toBeNull();
  });

  it('an in-session streak crossing the close does not page off-hours, and the page clock restarts at the next open', () => {
    const st = drive([
      { t: 0, reason: 'no_usable_mark', pages: true },
      { t: 8 * MIN, reason: 'no_usable_mark', pages: true },    // 8 min in session
      { t: 9 * MIN, reason: 'no_usable_mark', pages: false },   // the close — page clock stops
      { t: 20 * MIN, reason: 'no_usable_mark', pages: false },  // off-hours past the threshold — no page
      { t: 500 * MIN, reason: 'no_usable_mark', pages: true },  // next open — clock restarts at 0
      { t: 505 * MIN, reason: 'no_usable_mark', pages: true },  // 5 min — no page
      { t: 510 * MIN, reason: 'no_usable_mark', pages: true },  // 10 min of the new run — page
    ]);
    expect(st.map((x) => x.page)).toEqual([false, false, false, false, false, false, true]);
    expect(st[3].next?.pageSinceMs).toBeNull();
    expect(st[4].next?.pageSinceMs).toBe(500 * MIN);
  });

  it('r2 FINDING-2 — a trade that paged and stays stuck pages ONCE MORE in each later session (clock and latch restart together)', () => {
    const st = drive([
      { t: 0, reason: 'no_transactable_side', pages: true },
      { t: 10 * MIN, reason: 'no_transactable_side', pages: true },   // session 1 — page
      { t: 30 * MIN, reason: 'no_transactable_side', pages: true },   // still session 1 — silent
      { t: 40 * MIN, reason: 'no_transactable_side', pages: false },  // the close
      { t: 900 * MIN, reason: 'no_transactable_side', pages: true },  // next open — a new run
      { t: 910 * MIN, reason: 'no_transactable_side', pages: true },  // 10 min into it — page again
      { t: 950 * MIN, reason: 'no_transactable_side', pages: true },  // silent for the rest of that run
    ]);
    expect(st.map((x) => x.page)).toEqual([false, true, false, false, false, true, false]);
    expect(st[6].next?.sinceMs).toBe(0); // one streak throughout — only the page clock and latch restarted
  });

  it('a decision with no streak ends nothing', () => {
    expect(stepNoTriggerStreak(undefined, undefined, true, 0, TH)).toEqual({ next: null, page: false, ended: null });
  });
});

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// `8a-P4c` 3b — the shared selectors, by BEHAVIOUR: one age rule for both legs; the exit is spread-capped, the entry is not.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
describe('8a-P4c 3b — vts-xs-select: exit BID (spread-capped) and entry ASK (no spread ceiling), one age rule', () => {
  const T = Date.parse('2026-09-30T15:00:00Z');
  const k = (constantName: string, value: number, module = 'mark_staleness') => ({
    moduleName: module, exchange: '*', assetClass: 'xstock_spot', strategy: '*', regime: '*', constantName, value,
  }) as never;
  const seed = () => {
    _seedModuleCacheForTests('mark_staleness', [
      k('budget_k', 0.5), k('null_stop_budget_pct', 1), k('floor_ms', 15_000), k('cap_ms', 300_000),
      k('sigma_refresh_after_ms', 60_000), k('sigma_window_ms', 3_600_000), k('sigma_max_age_ms', 600_000),
      k('sigma_min_observations', 30), k('sigma_classwide_percentile', 50), k('sigma_query_timeout_ms', 4_000),
    ]);
    _seedModuleCacheForTests('vts_xstock_touch', [k('exit_max_spread_fraction', 0.0107, 'vts_xstock_touch')]);
  };
  const q = (o: Partial<XsQuoteRow> = {}): XsQuoteRow => ({ last: 100, bid: 99.95, ask: 100.05, atMs: T - 5_000, ...o });
  beforeEach(() => clearModuleConstantsCache());

  it('cold knobs ⇒ knobs_unavailable on BOTH sides, no ceiling applied, no price', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(selectVtsXstockSide('bid', 'AAA/USD', q(), 95, T)).toEqual({ price: null, arrivedAtMs: null, ceilingMs: null, reason: 'knobs_unavailable', ageMs: null, spread: null, spreadCeiling: null });
    expect(selectVtsXstockSide('ask', 'AAA/USD', q(), 95, T)).toEqual({ price: null, arrivedAtMs: null, ceilingMs: null, reason: 'knobs_unavailable', ageMs: null, spread: null, spreadCeiling: null });
    errSpy.mockRestore();
  });

  it('a fresh tight quote: the exit takes the BID, the entry takes the ASK', () => {
    seed();
    expect(selectVtsXstockExitBid('AAA/USD', q(), 95, T)).toMatchObject({ bid: 99.95, reason: 'ok' });
    expect(selectVtsXstockEntryAsk('AAA/USD', q(), 95, T)).toMatchObject({ ask: 100.05, reason: 'ok' });
  });

  it('a WIDE quote (2%): the exit is refused on width, the entry still takes the ask (no spread ceiling on an entry leg)', () => {
    seed();
    const wide = q({ bid: 99, ask: 101 });
    // 8c follow-up 1: the refusal carries the guard's own width and the ceiling it was held to.
    expect(selectVtsXstockExitBid('AAA/USD', wide, 95, T)).toMatchObject({ bid: null, reason: 'too_wide', spread: 0.02, spreadCeiling: 0.0107, ageMs: 5_000 });
    expect(selectVtsXstockEntryAsk('AAA/USD', wide, 95, T)).toMatchObject({ ask: 101, reason: 'ok' });
  });

  it('a STALE quote is refused on BOTH legs by the same age rule; no row ⇒ the floor is the ceiling applied', () => {
    seed();
    const stale = q({ atMs: T - 400_000 }); // past the 300 s cap
    expect(selectVtsXstockExitBid('AAA/USD', stale, 95, T)).toMatchObject({ bid: null, reason: 'too_old', ageMs: 400_000, ceilingMs: 15_000 }); // no σ seeded ⇒ the floor is the ceiling applied
    expect(selectVtsXstockEntryAsk('AAA/USD', stale, 95, T)).toMatchObject({ ask: null, reason: 'too_old' });
    expect(selectVtsXstockEntryAsk('AAA/USD', null, 95, T)).toEqual({ ask: null, arrivedAtMs: null, ceilingMs: 15_000, reason: 'no_row' });
  });
});
