/**
 * B-DB-UNREACHABLE-POSTURE PL-2 / PL-4 / PL-6 (#1260, objectives 2, 4 and 6).
 *
 *   §13.6  the new skip reason `outage_no_real_price` stays in the `other` family (it pages; it never joins the standing
 *          record as a quiet market or a book-state hold).
 *   C3     its alert copy names what is known (the refresh failed, no real price) and never says the database is down.
 *   PL-2   source fences: the position read falls back to the last good list ONLY on an outage-class error, a hit is held,
 *          and the recovery booking is graded on the captured book (`outage_capture_unwarm` when it was not warm).
 *   PL-4   the outage copy: path per mode, content, parse refusals, and a write/read round trip in a temp directory.
 *   PL-6   source fences on every wrapped loop/handler and the boot order, plus the unhandled-rejection backstop handler.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, mkdtempSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import {
  buildPriceSkipAlertCopy,
  outageCaptureDepthSnapshot,
  outagePositionsFilePath,
  buildOutagePositionsFile,
  parseOutagePositionsFile,
  OUTAGE_POSITIONS_FILE_VERSION,
  type OutageHit,
} from '../../services/active-execution-engine.js';
import { reasonFamilyOf, isQuietMarketReason, isBookStateHoldReason, familyJoinsStandingRecord, joinsStandingRecord, familiesOf } from '../../services/venue-quiet-alerting.js';
import {
  createUnhandledRejectionHandler,
  describeRejection,
  UNHANDLED_REJECTION_DEDUPE_KEY,
  UNHANDLED_REJECTION_ALERT_MIN_INTERVAL_MS,
  type BackstopAlert,
} from '../../unhandled-rejection-backstop.js';

const ROOT = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8').split(String.fromCharCode(13)).join('');
const AEE = read('server/services/active-execution-engine.ts');
const INDEX = read('server/index.ts');

/** The body of the first `{ ... }` block that starts at or after `from`. */
function blockAfter(src: string, anchor: string): string {
  const at = src.indexOf(anchor);
  expect(at, `anchor not found: ${anchor}`).toBeGreaterThanOrEqual(0);
  const open = src.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) return src.slice(open, i + 1); }
  }
  throw new Error(`unbalanced block after ${anchor}`);
}

function hit(over: Partial<OutageHit> = {}): OutageHit {
  return {
    positionId: 'pos-1', tradeId: 'pos-1', symbol: 'BTC/USD', assetClass: 'crypto', mode: 'paper', side: 'long',
    quantity: 0.01, exitCondition: 'stop_hit', level: 100, levelSource: 'position_row', capturedAtMs: 1_000,
    price: 99.5, mark: 99.6, priceSource: 'crypto_ws_book', producer: 'kraken_ws_ticker_mid', observedAtMs: 950,
    snapshot: { bids: [{ price: 99.5, qty: 1 }], asks: [{ price: 99.7, qty: 1 }], ageMs: 120 },
    discontinuity: false, entryPrice: 105, stopPrice: 100, targetPrice: 120,
    ...over,
  };
}

// ── §13.6 + C3 ──────────────────────────────────────────────────────────────────────────────────────────────────────
describe('§13.6 — outage_no_real_price stays in the paging family', () => {
  it('is neither a quiet-market reason nor a book-state hold', () => {
    expect(isQuietMarketReason('outage_no_real_price')).toBe(false);
    expect(isBookStateHoldReason('outage_no_real_price')).toBe(false);
    expect(reasonFamilyOf('outage_no_real_price')).toBe('other');
  });
  it('never joins the standing record on a closed venue, and vetoes a mixed streak (positive control: quiet-market alone joins)', () => {
    const now = Date.UTC(2026, 11, 5, 23, 0, 0);
    expect(familyJoinsStandingRecord('quiet_market', 'closed', now)).toBe(true);
    expect(familyJoinsStandingRecord(reasonFamilyOf('outage_no_real_price'), 'closed', now)).toBe(false);
    expect(joinsStandingRecord(familiesOf({ equity_tick_missing: 5 }), 'closed', now)).toBe(true);
    expect(joinsStandingRecord(familiesOf({ equity_tick_missing: 5, outage_no_real_price: 1 }), 'closed', now)).toBe(false);
  });
});

describe('C3 — the alert copy for outage_no_real_price', () => {
  const c = buildPriceSkipAlertCopy({ symbol: 'BTC/USD', mode: 'paper', streak: 40, reason: 'outage_no_real_price' });
  it('takes its own arm and names the failed refresh and the missing real price', () => {
    expect(c.dominantReason).toBe('outage_no_real_price');
    expect(c.isStaleReject).toBe(false);
    expect(c.isSelfThrottled).toBe(false);
    expect(c.title).toContain('fallback check had no real price for BTC/USD');
    expect(c.body).toContain('could not be refreshed');
    expect(c.body).toContain('No stop or target is ever decided without a real price');
  });
  it('never asserts that the database is down', () => {
    expect(`${c.title} ${c.body}`.toLowerCase()).not.toMatch(/database/);
  });
});

// ── PL-2 source fences ──────────────────────────────────────────────────────────────────────────────────────────────
describe('PL-2 — the position read falls back only on an outage', () => {
  const body = blockAfter(AEE, 'try {\n      openPositions = await storage.getActiveOpenPositions(this.mode);');
  const tail = AEE.slice(AEE.indexOf('openPositions = await storage.getActiveOpenPositions(this.mode);'));
  // The fallback decision lives in `_outageFallbackPositions` (kept out of checkOpenPositions so the P-7g reconcile
  // stays inside that test's 4000-character window); the catch hands the error to it and returns on null.
  const helper = blockAfter(AEE, 'private _outageFallbackPositions(readErr: unknown)');
  it('a non-outage error still throws', () => {
    const catchBlock = blockAfter(tail, '} catch (readErr)');
    expect(catchBlock).toContain('const fallback = this._outageFallbackPositions(readErr);');
    expect(helper).toContain('if (!isDbConnectionClassError(readErr)) throw readErr;');
  });
  it('with no earlier good list it says "not checked" and returns', () => {
    const catchBlock = blockAfter(tail, '} catch (readErr)');
    expect(catchBlock).toContain('if (fallback === null) return;');
    expect(catchBlock).toContain('openPositions = fallback;');
    expect(helper).toContain('this.lastGoodPositions === null');
    expect(helper).toContain('open positions not checked this cycle');
    expect(helper.toLowerCase()).not.toContain('database down');
    expect(helper).toContain('return this.lastGoodPositions;');
  });
  it('the recovery booking carries the captured price provenance, not the recovery-time one', () => {
    const book = blockAfter(AEE, 'private async _bookOutageHits(');
    expect(book).toContain('outageCapture: hit,');
    for (const line of ['decisionPrice: hit.price,', 'producer: hit.producer,', 'source: hit.priceSource,', 'observedAtMs: hit.observedAtMs,']) {
      expect(book).toContain(line);
    }
  });
  it('the read itself is unchanged inside the try', () => {
    expect(body).toContain('openPositions = await storage.getActiveOpenPositions(this.mode);');
  });
  it('a hit with no real price records outage_no_real_price as a price skip', () => {
    expect(AEE).toContain("await this._recordPriceSkip(position, 'outage_no_real_price', od.noDecisionReason);");
  });
  it('the recovery booking grades the captured book and stamps outage_capture_unwarm when it was not warm', () => {
    const arm = blockAfter(AEE, 'if (options?.outageCapture) {');
    expect(arm).toContain("_fillArm = 'walk';");
    expect(arm).toContain("_fillArm = 'outage_capture_unwarm';");
    expect(arm).toContain('_learnExcluded = true;');
  });
  it('the schema comment lists the new fill arm', () => {
    expect(read('shared/schema.ts')).toContain('outage_capture_unwarm');
  });
});

describe('PL-2 — outageCaptureDepthSnapshot', () => {
  it('returns the captured book, aged as at the hit', () => {
    const s = outageCaptureDepthSnapshot(hit(), 5_000);
    expect(s).not.toBeNull();
    expect(s!.bids).toEqual([{ price: 99.5, qty: 1 }]);
    expect(s!.asks).toEqual([{ price: 99.7, qty: 1 }]);
    expect(s!.ageMs).toBe(120);
    expect(s!.ageReadStartedMonoMs).toBe(5_000);
    expect(s!.ageReadValid).toBe(true);
    expect(s!.source).toBe('crypto_ws_book');
  });
  it('returns null with no captured book (every xStock hit) or an empty bid side', () => {
    expect(outageCaptureDepthSnapshot(hit({ snapshot: null, assetClass: 'xstock' }), 5_000)).toBeNull();
    expect(outageCaptureDepthSnapshot(hit({ snapshot: { bids: [], asks: [{ price: 1, qty: 1 }], ageMs: 0 } }), 5_000)).toBeNull();
  });
  it('marks an invalid age as not valid rather than guessing', () => {
    const s = outageCaptureDepthSnapshot(hit({ snapshot: { bids: [{ price: 1, qty: 1 }], asks: [], ageMs: -1 } }), 0);
    expect(s!.ageReadValid).toBe(false);
  });
  it('copies the levels rather than sharing them', () => {
    const h = hit();
    const s = outageCaptureDepthSnapshot(h, 0)!;
    s.bids[0].price = 1;
    expect(h.snapshot!.bids[0].price).toBe(99.5);
  });
});

// ── PL-4 the outage copy ────────────────────────────────────────────────────────────────────────────────────────────
describe('PL-4 — outagePositionsFilePath', () => {
  it('defaults under the home cache, one file per mode', () => {
    expect(outagePositionsFilePath('paper', {}, '/h')).toBe(join('/h', '.dawntrader-cache', 'open-positions-outage-paper.json'));
    expect(outagePositionsFilePath('live', {}, '/h')).toBe(join('/h', '.dawntrader-cache', 'open-positions-outage-live.json'));
  });
  it('honours DT_OUTAGE_POSITIONS_PATH with or without .json', () => {
    expect(outagePositionsFilePath('paper', { DT_OUTAGE_POSITIONS_PATH: '/x/copy.json' }, '/h')).toBe('/x/copy-paper.json');
    expect(outagePositionsFilePath('live', { DT_OUTAGE_POSITIONS_PATH: '/x/copy' }, '/h')).toBe('/x/copy-live.json');
  });
  it('ignores a blank override', () => {
    expect(outagePositionsFilePath('paper', { DT_OUTAGE_POSITIONS_PATH: '   ' }, '/h')).toBe(join('/h', '.dawntrader-cache', 'open-positions-outage-paper.json'));
  });
});

describe('PL-4 — buildOutagePositionsFile', () => {
  it('excludes pending maker entries and keeps sizes as number-or-null, never 0', () => {
    const f = buildOutagePositionsFile('paper', [
      { id: 'a', symbol: 'BTC/USD', assetClass: 'crypto', side: 'long', quantity: '0.5', entryPrice: 10, stopLoss: null, takeProfit: undefined, state: 'open' },
      { id: 'b', symbol: 'ETH/USD', state: 'pending', quantity: 1 },
      { id: 'c', symbol: 'AAPLx', quantity: 'abc' },
    ], [hit()], 500, 900);
    expect(f.version).toBe(OUTAGE_POSITIONS_FILE_VERSION);
    expect(f.mode).toBe('paper');
    expect(f.writtenAtMs).toBe(900);
    expect(f.outageSinceMs).toBe(500);
    expect(f.positions.map((p) => p.id)).toEqual(['a', 'c']);
    expect(f.positions[0]).toEqual({ id: 'a', symbol: 'BTC/USD', assetClass: 'crypto', side: 'long', quantity: 0.5, entryPrice: 10, stopLoss: null, takeProfit: null });
    expect(f.positions[1].quantity).toBeNull();
    expect(f.positions[1].assetClass).toBeNull();
    expect(f.hits).toHaveLength(1);
  });
  it('accepts a null position list', () => {
    expect(buildOutagePositionsFile('live', null, [], null, 1).positions).toEqual([]);
  });
});

describe('PL-4 — parseOutagePositionsFile', () => {
  const good = () => JSON.stringify(buildOutagePositionsFile('paper', [], [hit()], 42, 99));
  it('round-trips a copy this engine wrote', () => {
    const r = parseOutagePositionsFile(good(), 'paper');
    expect('refused' in r).toBe(false);
    if ('hits' in r) { expect(r.hits).toEqual([hit()]); expect(r.outageSinceMs).toBe(42); }
  });
  it('refuses another mode, another version, bad JSON and a missing hits list', () => {
    expect(parseOutagePositionsFile(good(), 'live')).toMatchObject({ refused: expect.stringContaining('paper engine') });
    expect(parseOutagePositionsFile(JSON.stringify({ ...JSON.parse(good()), version: 99 }), 'paper')).toMatchObject({ refused: expect.stringContaining('version 99') });
    expect(parseOutagePositionsFile('{not json', 'paper')).toMatchObject({ refused: expect.stringContaining('not JSON') });
    expect(parseOutagePositionsFile('null', 'paper')).toMatchObject({ refused: 'not an object' });
    expect(parseOutagePositionsFile(JSON.stringify({ version: 1, mode: 'paper' }), 'paper')).toMatchObject({ refused: 'no hits list' });
  });
  it('refuses a hit missing a required field rather than guessing a price', () => {
    for (const bad of [
      { price: 0 }, { price: Number.NaN }, { exitCondition: 'max_hold' }, { positionId: '' }, { mode: 'live' },
      { producer: '' as OutageHit['producer'] }, { observedAtMs: undefined as unknown as null },
    ] as Partial<OutageHit>[]) {
      const text = JSON.stringify(buildOutagePositionsFile('paper', [], [hit(bad)], null, 1));
      expect(parseOutagePositionsFile(text, 'paper')).toMatchObject({ refused: expect.stringContaining('missing a required field') });
    }
  });
  it('accepts a trailing-stop hit and an absent outage start', () => {
    const text = JSON.stringify(buildOutagePositionsFile('paper', [], [hit({ exitCondition: 'trailing_stop_hit' })], null, 1));
    const r = parseOutagePositionsFile(text, 'paper');
    expect('hits' in r && r.outageSinceMs === null && r.hits[0].exitCondition === 'trailing_stop_hit').toBe(true);
  });
});

describe('PL-4 — a written copy reads back from disk (temp directory)', () => {
  let dir = '';
  afterEach(() => { if (dir) rmSync(dir, { recursive: true, force: true }); dir = ''; });
  it('write, read, remove', () => {
    dir = mkdtempSync(join(tmpdir(), 'dt-outage-'));
    const path = outagePositionsFilePath('paper', { DT_OUTAGE_POSITIONS_PATH: join(dir, 'copy.json') });
    writeFileSync(path, JSON.stringify(buildOutagePositionsFile('paper', [{ id: 'a', symbol: 'BTC/USD' }], [hit()], 7, 8)));
    const r = parseOutagePositionsFile(readFileSync(path, 'utf8'), 'paper');
    expect('hits' in r && r.hits.length === 1).toBe(true);
    rmSync(path);
    expect(existsSync(path)).toBe(false);
  });
});

describe('PL-4 — source fences on the copy lifecycle', () => {
  it('the boot recovery runs before the monitoring interval starts', () => {
    const recover = AEE.indexOf('await this._recoverOutagePositionsFileAtBoot();');
    const interval = AEE.indexOf('this.monitoringInterval = setInterval(');
    expect(recover).toBeGreaterThan(0);
    expect(interval).toBeGreaterThan(recover);
  });
  it('the copy is written whole through a temp file and a rename', () => {
    const w = blockAfter(AEE, 'private _writeOutagePositionsFile(): void');
    expect(w).toContain('writeFileSync(`${path}.tmp`');
    expect(w).toContain('renameSync(`${path}.tmp`, path);');
    // removed once no hit is held and no outage is in progress
    expect(w).toContain('if (this.outageHits.size === 0 && !this.outageCycle) {');
    expect(w).toContain('rmSync(path, { force: true });');
  });
});

// ── PL-6 source fences ──────────────────────────────────────────────────────────────────────────────────────────────
describe('PL-6 — every loop and event handler catches its own failure', () => {
  const cases: Array<[string, string]> = [
    ['this.tclActivatedHandler = async (event: TCLActivatedEvent) =>', '[EVENT:TCL_ACTIVATED:'],
    ['this.tradeClosedHandler = async', '[EVENT:TRADE_CLOSED:'],
    ['this.continuousPromotionInterval = setInterval(async () =>', 'promotion tick failed, skipped'],
    ['this.monitoringInterval = setInterval(async () =>', 'monitoring tick failed'],
  ];
  for (const [anchor, logTag] of cases) {
    it(`${anchor.split('=')[0].trim()} opens with try and logs on catch`, () => {
      const body = blockAfter(AEE, anchor);
      expect(body.replace(/^\{\s*/, '').replace(/^(\/\/[^\n]*\n\s*)+/, '').startsWith('try {')).toBe(true);
      expect(body).toContain(logTag);
    });
  }
  it('the monitoring-cycle error log write is itself guarded', () => {
    expect(AEE).toContain('Monitoring cycle error log write failed');
  });
});

describe('PL-6 — server boot', () => {
  it('installs the backstop before the boot function runs', () => {
    const install = INDEX.indexOf('installUnhandledRejectionBackstop();');
    const boot = INDEX.indexOf('(async () => {');
    expect(INDEX).toContain('import { installUnhandledRejectionBackstop, handleBootFailure } from "./unhandled-rejection-backstop";');
    expect(install).toBeGreaterThan(0);
    expect(boot).toBeGreaterThan(install);
  });
  it('the boot function ends in the boot-failure catch (Gate D flag 1): a throw logs, alerts and exits for PM2', () => {
    expect(INDEX.trimEnd().endsWith('})().catch(handleBootFailure);')).toBe(true);
  });
  it('the lazy-load step is wrapped so the steps after it still run', () => {
    const lazy = INDEX.indexOf("await import('./startup/lazy-loader')");
    const tryAt = INDEX.lastIndexOf('try {', lazy);
    expect(tryAt).toBeGreaterThan(INDEX.lastIndexOf('setTimeout(async () => {', lazy));
    expect(INDEX.slice(lazy)).toMatch(/catch \(lazyError\)/);
  });
  it('the memory-lifecycle import has a catch', () => {
    expect(INDEX).toContain("console.error('[Server] Failed to load Memory Lifecycle:', error);");
  });
});

// ── PL-6 the backstop handler ───────────────────────────────────────────────────────────────────────────────────────
describe('PL-6 — the unhandled-rejection backstop', () => {
  function rig() {
    let now = 1_000_000;
    const alerts: BackstopAlert[] = [];
    const logs: string[] = [];
    let failAlert = false;
    const h = createUnhandledRejectionHandler({
      addAlert: async (a) => { if (failAlert) throw new Error('queue locked'); alerts.push(a); },
      log: (l) => logs.push(l),
      now: () => now,
    });
    return { h, alerts, logs, advance: (ms: number) => { now += ms; }, fail: (v: boolean) => { failAlert = v; } };
  }

  it('counts, logs on the CRIT channel and raises one critical alert', async () => {
    const r = rig();
    await r.h.handle(new Error('boom'));
    expect(r.h.state.count).toBe(1);
    expect(r.logs[0]).toMatch(/^\[CRIT\]\[UNHANDLED\] unhandled promise rejection #1 \(process kept running\): /);
    expect(r.alerts).toHaveLength(1);
    expect(r.alerts[0]).toMatchObject({ severity: 'critical', dedupe_key: UNHANDLED_REJECTION_DEDUPE_KEY, metadata: { source: 'unhandled-rejection-backstop', count: 1 } });
    expect(r.alerts[0].body).toContain('boom');
  });

  it('throttles alerts to one per interval while still counting and logging', async () => {
    const r = rig();
    await r.h.handle('a');
    r.advance(UNHANDLED_REJECTION_ALERT_MIN_INTERVAL_MS - 1);
    await r.h.handle('b');
    expect(r.h.state.count).toBe(2);
    expect(r.logs).toHaveLength(2);
    expect(r.alerts).toHaveLength(1);
    r.advance(1);
    await r.h.handle('c');
    expect(r.alerts).toHaveLength(2);
    expect(r.alerts[1].metadata.count).toBe(3);
    expect(r.alerts[1].metadata.first_at).toBe(new Date(1_000_000).toISOString());
  });

  it('a failed alert write is logged and never thrown', async () => {
    const r = rig();
    r.fail(true);
    await expect(r.h.handle('x')).resolves.toBeUndefined();
    expect(r.logs.some((l) => l.includes('could not be written') && l.includes('queue locked'))).toBe(true);
  });

  it('describeRejection bounds the text and handles odd reasons', () => {
    expect(describeRejection('x'.repeat(5000))).toHaveLength(2000 + '… (truncated)'.length);
    expect(describeRejection({ a: 1 })).toBe('{"a":1}');
    expect(describeRejection(undefined)).toBe('undefined');
    const circular: any = {}; circular.self = circular;
    expect(describeRejection(circular)).toBe('[object Object]');
    expect(describeRejection(new Error('e'))).toContain('Error: e');
  });

  it('install is registered once per process (module guard)', () => {
    const src = read('server/unhandled-rejection-backstop.ts');
    expect(src).toContain('if (installed) return installed;');
    expect(src).toContain("process.on('unhandledRejection'");
    expect(src).not.toContain("process.on('uncaughtException'");
  });
});
