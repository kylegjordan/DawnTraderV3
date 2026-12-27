/**
 * T-W20C-SCALAR-LEG (row 107) — the extract driver on a scripted dt-sql transport. No staging, no database.
 * Step 9 r4: one slice per call, each call reading back its own statement limit, each raw result durable before the
 * next call, a fit bar per call, the budget checked before the first call, and pause / continue across slots.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createHash } from 'crypto';
import { DtSqlClient, csvBlocks, csvRecords, parseCsv, type DtSqlTransport } from '../../scripts/w20c/dt-sql-client';
import {
  BAR_WARMUP_MS, HORIZON_TABLES, PARTITIONED_TABLES, PASS_FIT_BAR_MS, RESTART_GAP_MIN_MS, RETRY_ALLOWANCE_DEFAULT, SAMPLE_MAX_ROWS, SAMPLE_ROW_LIMIT, STOP_BY_HEADROOM_MS,
  PRE_WINDOW_BARS, barCeiling, checkSampleAgainstPrediction, checkSampleSlices, fitBarMs, isoSeconds, orderSampleRecords, parseOrphans, parsePartitionBound, preWindowSummary,
  judgePool, parseSliceCounts, partitionGap, predictDraw, readCall, readPoolRows, revisionCoverage, runExtract, snapUpToBar, sumSliceCounts, sumSliceCoverage,
  toSnapshotRows, type ExtractIo, type ExtractOptions,
} from '../../scripts/w20c/extract';
import { CALL_STATEMENT_BUDGET_S, COUNT_HEADER, COVERAGE_HEADER, DT_SQL_CALL_TIMEOUT_S, MAX_MARKERS_PER_SLICE, ORPHAN_HEADER, SAMPLE_HEADER, sampleSql, slicesOf, type Slice } from '../../scripts/w20c/extract-sql';
import { MAX_BARS, XSTOCK_BAR_INTERVAL_MS } from '../../scripts/w20c/bar-limits';

const OK_STATUS = { code: 0, stdout: 'OK — not locked\n', stderr: '' };
const DAY = 86_400_000;
const NOW = Date.parse('2026-12-23T12:00:00Z');
const RESET = '2026-12-07 08:39:17 +0000';
const REFLOG = `bf656884c HEAD@{${RESET}}: reset: moving to bf656884c0000000000000000000000000000000\n1111111 HEAD@{2026-12-01 10:00:00 +0000}: reset: moving to 1111111000000000000000000000000000000000\n`;

function csv(header: readonly string[], rows: Array<Array<string | number>>): string {
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n') + '\n';
}
/** The read-back as PostgreSQL prints it (measured 2026-12-24: 120 s reads `2min`). */
const pgText = (s: number) => (s % 60 === 0 ? `${s / 60}min` : `${s}s`);
const head = (s: number) => csv(['statement_timeout'], [[pgText(s)]]);
/** The lifecycle read: four hot horizons plus the stored-bar table's keep floor (null leaves the floor row out). */
const horizon = (days = 30, floor: number | string | null = 240) => csv(['constant_name', 'value'], [
  ...['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive', 'xstock_spot_ohlc_15m_snapshot'].map((t) => [`${t}.hot_retention_days`, days]),
  ...(floor === null ? [] : [['xstock_spot_ohlc_15m_snapshot.keep_floor_rows', floor]]),
]);
/** Daily partitions from..to (UTC days), in the catalog's printed shape, plus a DEFAULT partition that must not count. */
function partitions(fromDay: string, toDay: string, skip: string[] = []): string {
  const rows: Array<Array<string>> = [];
  for (const t of PARTITIONED_TABLES) {
    rows.push([t, `${t}_default`, 'DEFAULT']);
    for (let d = Date.parse(`${fromDay}T00:00:00Z`); d < Date.parse(`${toDay}T00:00:00Z`); d += DAY) {
      const a = new Date(d).toISOString().slice(0, 10);
      if (skip.includes(`${t}:${a}`)) continue;
      const b = new Date(d + DAY).toISOString().slice(0, 10);
      rows.push([t, `${t}_${a.replace(/-/g, '_')}`, `"FOR VALUES FROM ('${a} 00:00:00+00') TO ('${b} 00:00:00+00')"`]);
    }
  }
  return csv(['parent', 'child', 'bound'], rows);
}
const PARTS = partitions('2026-12-05', '2026-12-21');
const WIN: [string, string] = ['2026-12-10T00:00:00Z', '2026-12-20T00:00:00Z'];
type Cells = Array<[string, string, number]>;
const CELLS: Cells = [['fired', 'vts', 120], ['no_fire', 'vts', 50]];

/** Each cell's rows spread over the slices in time order: slice i holds floor(n / k), the first n % k slices one more. */
function spread(n: number, k: number): number[] {
  return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
}
/** One count call per slice: its limit row, then the cells and the '*' total. */
function countCalls(cells: Cells, win: [string, string] = WIN): string[] {
  const slices = slicesOf(...win, 24);
  return slices.map((s, i) => {
    const rows: Array<Array<string | number>> = cells.map(([arm, lane, n]) => [s.fromIso, arm, lane, spread(n, slices.length)[i]]).filter((r) => r[3] !== 0);
    return head(120) + csv(COUNT_HEADER, [...rows, [s.fromIso, '*', '*', rows.reduce((a, r) => a + (r[3] as number), 0)]]);
  });
}
type SampleSlice = Array<Array<string | number>>;
const COL = (k: string) => SAMPLE_HEADER.indexOf(k as typeof SAMPLE_HEADER[number]);
/** One sample call per slice: the rows the SQL's keep predicate keeps (both clauses, whole-window ranks), then one marker per cell present. */
function sampleSlices(cells: Cells, target: number, win: [string, string] = WIN): SampleSlice[] {
  const slices = slicesOf(...win, 24);
  const blocks: SampleSlice[] = slices.map(() => []);
  const markers: SampleSlice[] = slices.map(() => []);
  let id = 1;
  const blank = () => SAMPLE_HEADER.map(() => '' as string | number);
  const put = (row: Array<string | number>, k: string, v: string | number) => { row[COL(k)] = v; };
  for (const [arm, lane, n] of cells) {
    const stride = Math.max(1, Math.trunc(n / target));
    const per = spread(n, slices.length);
    let rk = 0;
    per.forEach((sn, i) => {
      if (sn > 0) {
        const m = blank();
        put(m, 'row_kind', 'cell'); put(m, 'slice_from', slices[i].fromIso); put(m, 'slice_n', sn); put(m, 'arm', arm); put(m, 'lane', lane); put(m, 'cell_n', n);
        markers[i].push(m);
      }
      for (let j = 0; j < sn; j++) {
        rk++;
        if ((rk - 1) % stride === 0 && rk <= stride * target) {
          const row = blank();
          put(row, 'row_kind', 'row'); put(row, 'slice_from', slices[i].fromIso); put(row, 'slice_n', sn); put(row, 'arm', arm); put(row, 'lane', lane);
          put(row, 'cell_n', n); put(row, 'rk', rk); put(row, 'archive_id', id++); put(row, 'symbol', rk % 2 ? 'AAPLx' : 'MSFTx');
          blocks[i].push(row);
        }
      }
    });
  }
  return blocks.map((b, i) => [...b, ...markers[i]]);
}
const sampleText = (rows: SampleSlice) => head(120) + (rows.length ? csv(SAMPLE_HEADER, rows) : '');
/** One coverage call per slice: the limit row, coverage with its total, then the orphan anti-count row. */
function coverageCalls(win: [string, string] = WIN, orphan: (i: number) => [number, number, number] = () => [10, 10, 0]): string[] {
  return slicesOf(...win, 24).map((s, i) => head(75)
    + csv(COVERAGE_HEADER, i === 0 ? [[s.fromIso, 'fired', 'vts', 120, 110], [s.fromIso, '*', '*', 120, 110]] : [[s.fromIso, '*', '*', 0, 0]])
    + csv(ORPHAN_HEADER, [[s.fromIso, ...orphan(i)]]));
}
const BAR_HEAD = ['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume'];
/** One AAPLx bar a bar period before the window start (pre-window), one MSFTx bar at the window start. */
const BARS = csv(BAR_HEAD, [['AAPLx', Date.parse('2026-12-10T00:00:00Z') - 900_000, 1, 1, 1, 1, 1], ['MSFTx', Date.parse('2026-12-10T00:00:00Z'), 1, 1, 1, 1, 1]]);
const SETTINGS = csv(['module_name', 'exchange', 'asset_class', 'strategy', 'regime', 'constant_name', 'value', 'updated_at', 'updated_by'],
  [['strategy.vwap_pullback', '*', 'xstock_spot', '*', '*', 'min_rr', '"1.5"', '2026-12-01 00:00:00+00', 'kyle']]);

/** The call order of a fresh ten-slice run: 0 horizon, 1 partitions, 2-11 count, 12-21 sample, 22 bars, 23-32 coverage, 33 settings, 34 horizon. */
const IX = { count: 2, sample: 12, bars: 22, coverage: 23, settings: 33, after: 34 };
interface HappyOver { after?: string; parts?: string; win?: [string, string]; cells?: Cells; target?: number; mutateSample?: (s: SampleSlice[]) => void }
function happy(o: HappyOver = {}): string[] {
  const win = o.win ?? WIN;
  const cells = o.cells ?? CELLS;
  const ss = sampleSlices(cells, o.target ?? 40, win);
  o.mutateSample?.(ss);
  return [horizon(), o.parts ?? PARTS, ...countCalls(cells, win), ...ss.map(sampleText), BARS, ...coverageCalls(win), SETTINGS, o.after ?? horizon()];
}

function scripted(results: string[], codes: Record<number, number> = {}, onQuery?: () => void) {
  const sent: Array<string | null> = [];
  let i = 0;
  const t: DtSqlTransport = {
    async run(args, stdin) {
      if (args[0] === '--status') return OK_STATUS;
      const at = i++;
      sent.push(stdin);
      onQuery?.();
      if (codes[at] !== undefined) return { code: codes[at], stdout: '', stderr: 'boom' };
      if (at >= results.length) throw new Error(`unscripted call ${at}`);
      return { code: 0, stdout: results[at], stderr: '' };
    },
    async sleep() { /* no sleep in tests */ },
  };
  return { t, sent };
}

let dir: string;
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'w20c-extract-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

const OPTS: ExtractOptions = {
  spec: { fromIso: '2026-12-10T00:00:00Z', toIso: '2026-12-20T00:00:00Z', assetClass: 'xstock_spot', strategies: ['vwap_pullback'], perCellTarget: 40 },
  restartGapMs: 900_000, sliceHours: 24, gapMs: 0,
};
const LIMITS = { maxQueryCalls: 37, busyRetries: 5, busyWaitMs: 1 };
function io(t: DtSqlTransport, over: Partial<ExtractIo> = {}, outName = 'out'): ExtractIo {
  return {
    client: new DtSqlClient(t, LIMITS), readReflog: async () => REFLOG, gitHead: () => ({ sha: 'abc123', dirty: false }),
    nowMs: () => NOW, sleep: async () => { /* none */ }, poolCheck: async () => null, outDir: path.join(dir, outName), ...over,
  };
}
const out = (name: string, outName = 'out') => path.join(dir, outName, name);
const labels = (c: DtSqlClient) => c.attempts.map((a) => a.label.split(' ')[0]);
const fresh = () => fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });

describe('the draw prediction matches the sample SQL\'s keep predicate — both clauses', () => {
  // The oracle is sampleSql's predicate read off the SQL TEXT, not a paraphrase of the predictor: the test fails if the
  // SQL's strideWhere stops carrying either clause, and fails against a predictor that models the modulo clause alone
  // (gate-2 mutation: the old predictor disagreed on 251 of these 404 pairs).
  const text = sampleSql({ fromIso: WIN[0], toIso: WIN[1], assetClass: 'xstock_spot', strategies: ['vwap_pullback'], perCellTarget: 40 },
    slicesOf(...WIN, 24), [{ sliceFromIso: WIN[0], arm: 'fired', lane: 'vts', n: 3 }], 0, SAMPLE_ROW_LIMIT);
  it('the SQL keeps exactly the two clauses this oracle simulates', () => {
    expect(text).toContain('(rk - 1) % GREATEST(1, cell_n / 40) = 0');
    expect(text).toContain('rk <= GREATEST(1, cell_n / 40) * 40');
  });
  it('the prediction is the count of ranks the SQL keeps, and that count is min(n, target), for every n and target tried', () => {
    let pairs = 0;
    for (const target of [1, 7, 40, 400]) {
      for (let n = 0; n <= 1300; n += 13) {
        const stride = Math.max(1, Math.trunc(n / target)); // Postgres integer division truncates
        let kept = 0;
        for (let rk = 1; rk <= n; rk++) if ((rk - 1) % stride === 0 && rk <= stride * target) kept++;
        const p = predictDraw([{ arm: 'a', lane: 'l', n }], target)[0];
        expect(p.predicted).toBe(kept);
        expect(kept).toBe(Math.min(n, target));
        expect(p.countLegDiscriminates).toBe(n < target);
        pairs++;
      }
    }
    expect(pairs).toBe(404);
  });
  it('the first cell the modulo-only predictor got wrong: n = 41, target 40 draws 40', () => {
    expect(predictDraw([{ arm: 'a', lane: 'l', n: 41 }], 40)[0].predicted).toBe(40);
    expect(predictDraw([{ arm: 'a', lane: 'l', n: 79 }], 40)[0].predicted).toBe(40);
  });
  it('revision coverage counts the bar rows that carry a first-seen time; an empty read has no share', () => {
    const rows = [{ read_observed_ms: '1' }, { read_observed_ms: null }, { read_observed_ms: '3' }, {}];
    expect(revisionCoverage(rows)).toMatchObject({ barRows: 4, readObservedNonNull: 2, share: 0.5 });
    expect(revisionCoverage([]).share).toBeNull();
  });
  it('the neutered stride keeps every row; a non-positive target refuses', () => {
    expect(predictDraw([{ arm: 'a', lane: 'l', n: 999 }], 40, true)[0].predicted).toBe(999);
    expect(() => predictDraw([], 0)).toThrow(/positive whole number/);
  });
  it('a sample row in an unreported cell, or with a different cell_n, is a disagreement', () => {
    const p = predictDraw([{ arm: 'fired', lane: 'vts', n: 2 }], 40);
    expect(checkSampleAgainstPrediction([{ arm: 'fired', lane: 'paper', cell_n: '2', archive_id: '1' }], p)).toMatch(/did not report/);
    expect(checkSampleAgainstPrediction([{ arm: 'fired', lane: 'vts', cell_n: '3', archive_id: '1' }], p)).toMatch(/carries cell_n 3/);
  });
});

describe('the extract run', () => {
  it('5 + 3 × slices calls in order, each its own slice; every file written with its sha256; the window bounded to one build', async () => {
    const { t, sent } = scripted(happy());
    const x = io(t);
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(x.client.callsUsed).toBe(35);
    expect(labels(x.client)).toEqual(['horizon-before', 'partition-coverage', ...Array(10).fill('cell-count'), ...Array(10).fill('sample'), 'bars',
      ...Array(10).fill('coverage'), 'settings-snapshot', 'horizon-after']);
    expect(r.manifest.callBudget).toEqual({ maxCalls: 37, retryAllowance: RETRY_ALLOWANCE_DEFAULT, plannedCalls: 35 });
    expect((r.manifest.calls as { completed: unknown[] }).completed).toHaveLength(35);
    expect((r.manifest.calls as { timing: string }).timing).toMatch(/client stopwatch.*not a server execution time/);
    // Both fixture cells sit at or above the target of 40 (120 and 50), so each draws exactly 40 and NEITHER cell's row
    // count can catch a move; the manifest says so rather than reading the equality as a passed control (gate 2).
    expect(r.manifest.predictedTotal).toBe(80);
    expect(r.manifest.revisionCoverage).toMatchObject({ barRows: 2, readObservedNonNull: 0, share: 0 });
    expect(r.manifest.drawControl).toMatchObject({ countLegDiscriminatingCells: 0, cells: 2 });
    expect((r.manifest.drawControl as { note: string }).note).toMatch(/per-slice markers/);
    for (const f of ['sample.csv', 'bars.csv', 'snapshot.json', 'counts.csv', 'coverage.csv', 'orphans.csv', 'partitions.csv', 'manifest.json', 'prediction.json', 'run.json',
      'calls/horizon-before.csv', 'calls/count-2026-12-10T000000Z.csv', 'calls/sample-2026-12-19T000000Z.csv', 'calls/coverage-2026-12-15T000000Z.csv', 'calls/horizon-after.csv']) {
      expect(fs.existsSync(out(f)), f).toBe(true);
    }
    const sha = r.manifest.sha256 as Record<string, string>;
    expect(sha['sample.csv']).toBe(createHash('sha256').update(fs.readFileSync(out('sample.csv'), 'utf8')).digest('hex'));
    expect((r.manifest.build as { sha: string }).sha).toBe('bf656884c0000000000000000000000000000000');
    expect((r.manifest.window as { fromIso: string }).fromIso).toBe('2026-12-10T00:00:00Z');
    expect(sent[1]).toContain('pg_inherits');
    // Each heavy call is one slice: the count for Dec 10 names Dec 10 to Dec 11 and no other day.
    expect(sent[IX.count]).toContain("p.captured_at < '2026-12-11T00:00:00Z'::timestamptz");
    expect(sent[IX.count]).not.toContain("'2026-12-12T00:00:00Z'");
    expect(sent[IX.coverage + 9]).toContain("b.captured_at >= '2026-12-19T00:00:00Z'::timestamptz");
    // The bar read is bounded by COUNT: the newest PRE_WINDOW_BARS per symbol before the window start, then the window.
    expect(sent[IX.bars]).toContain("t.bucket_ts < '2026-12-10T00:00:00Z'::timestamptz");
    expect(sent[IX.bars]).toContain(`LIMIT ${PRE_WINDOW_BARS}`);
    expect(sent[IX.bars]).toContain("bucket_ts >= '2026-12-10T00:00:00Z'::timestamptz");
    expect(sent[IX.bars]).not.toContain(`'${isoSeconds(Date.parse('2026-12-10T00:00:00Z') - BAR_WARMUP_MS, 'down')}'`);
    expect(sent[IX.bars]).toContain("'AAPLx', 'MSFTx'");
    expect(sent[IX.bars]).toContain("(VALUES ('AAPLx'), ('MSFTx'))");
    expect(r.manifest.barCeiling).toMatchObject({ symbols: 2, windowDays: 10, preWindowBars: 240, barsPerDay: 96, rows: 2 * (240 + 10 * 96), statedBound: null, observed: 2 });
    expect(r.manifest.preWindow).toMatchObject({ preWindowBars: 240, earliestIso: '2026-12-09T23:45:00.000Z', spanMs: 900_000, full: 0 });
    expect((r.manifest.preWindow as { short: unknown[] }).short).toEqual([
      { symbol: 'AAPLx', stored: 1, earliestIso: '2026-12-09T23:45:00.000Z' }, { symbol: 'MSFTx', stored: 0, earliestIso: null }]);
    expect(r.manifest.window).toMatchObject({ barsFromIso: '2026-12-09T23:45:00.000Z', preWindowBars: 240, earlyCheckWarmupMs: BAR_WARMUP_MS });
    expect(r.manifest.restartGap).toMatchObject({ ms: 900_000, minimumMs: RESTART_GAP_MIN_MS });
    expect(r.manifest.orphans).toMatchObject({ keyN: 100, matchedN: 100, orphanN: 0 });
    expect((r.manifest.orphans as { control: string }).control).toMatch(/^NO positive control/);
    expect(r.manifest.slices).toMatchObject({ hours: 24, count: 10, statementLimitsSeconds: { count: 120, sample: 120, coverage: 75 }, fitBarMs: { count: 80_000, sample: 80_000, coverage: 50_000 } });
    expect(BAR_WARMUP_MS).toBe(MAX_BARS * XSTOCK_BAR_INTERVAL_MS);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(false);
    expect(JSON.parse(fs.readFileSync(out('run.json'), 'utf8')).invocations).toMatchObject([{ n: 1, endedAs: 'finished' }]);
  });

  it('the files written are single-header, the sample markers stripped and the rows in whole-window order', async () => {
    const { t } = scripted(happy());
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const sampleRows = parseCsv(fs.readFileSync(out('sample.csv'), 'utf8'));
    expect(sampleRows).toHaveLength(80);
    expect(sampleRows.every((x) => x.row_kind === 'row')).toBe(true);
    expect(sampleRows.map((x) => `${x.arm}/${x.lane}`)).toEqual([...Array(40).fill('fired/vts'), ...Array(40).fill('no_fire/vts')]);
    const firedRk = sampleRows.filter((x) => x.arm === 'fired').map((x) => Number(x.rk));
    expect(firedRk).toEqual([...firedRk].sort((a, b) => a - b));
    expect(fs.readFileSync(out('counts.csv'), 'utf8').match(/^slice_from,arm,lane,dedup_n$/gm)).toHaveLength(1);
    expect(fs.readFileSync(out('orphans.csv'), 'utf8').match(/^slice_from,key_n,matched_n,latest_orphan_n$/gm)).toHaveLength(1);
    expect(r.manifest.counts).toEqual([{ arm: 'fired', lane: 'vts', n: 120 }, { arm: 'no_fire', lane: 'vts', n: 50 }]);
    expect(r.manifest.coverage).toEqual([{ arm: 'fired', lane: 'vts', base_n: 120, covered_n: 110 }]);
  });

  it('the gap between calls is slept between calls, never before the first', async () => {
    const { t } = scripted(happy());
    const waits: number[] = [];
    const r = await runExtract({ ...OPTS, gapMs: 60_000 }, io(t, { sleep: async (ms) => { waits.push(ms); } }));
    expect(r.ok).toBe(true);
    expect(waits).toEqual(Array(34).fill(60_000));
  });

  it('the settings rows land in the cache\'s shape with the value parsed from jsonb text', () => {
    const rows = toSnapshotRows([{ module_name: 'm', exchange: '*', asset_class: 'xstock_spot', strategy: '*', regime: '*', constant_name: 'k', value: '{"a":1}', updated_at: 'x', updated_by: null }]);
    expect(rows[0]).toMatchObject({ moduleName: 'm', assetClass: 'xstock_spot', constantName: 'k', value: { a: 1 }, updatedBy: null });
    expect(() => toSnapshotRows([{ module_name: 'm', exchange: '*', asset_class: '*', strategy: '*', regime: '*', constant_name: 'k', value: 'not json', updated_at: null, updated_by: null }])).toThrow(/not JSON/);
    expect(() => toSnapshotRows([{ module_name: null, exchange: '*', asset_class: '*', strategy: '*', regime: '*', constant_name: 'k', value: '1', updated_at: null, updated_by: null }])).toThrow(/module_name is null/);
  });

  it('a window that a deploy crosses keeps only the build serving its end; one with no deploy before it refuses before any dt-sql call', async () => {
    const later = `cafe123 HEAD@{2026-12-15 06:00:00 +0000}: reset: moving to cafe123000000000000000000000000000000000\n${REFLOG}`;
    const a = scripted(happy({ win: ['2026-12-15T06:15:00Z', WIN[1]] }));
    const r = await runExtract(OPTS, io(a.t, { readReflog: async () => later }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.manifest.window).toMatchObject({ fromIso: '2026-12-15T06:15:00Z', toIso: '2026-12-20T00:00:00Z', afterGapIso: '2026-12-15T06:15:00.000Z' });
      expect((r.manifest.build as { sha: string }).sha).toBe('cafe123000000000000000000000000000000000');
      expect((r.manifest.slices as { list: Slice[] }).list[0]).toEqual({ fromIso: '2026-12-15T06:15:00Z', toIso: '2026-12-16T00:00:00Z' });
    }
    fresh();
    const b = scripted(happy());
    const x = io(b.t, { readReflog: async () => '' });
    const r2 = await runExtract(OPTS, x);
    expect(r2.ok).toBe(false);
    expect(x.client.callsUsed).toBe(0);
  });

  it('refuses with no data files when the kept rows move between the count and the sample', async () => {
    const { t } = scripted(happy({ mutateSample: (ss) => { const first = ss[9][0]; ss[9] = ss[9].filter((r) => r !== first); } }));
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/population moved.*predicted 40 rows from a count of 120, the sample returned 39/);
    expect(fs.existsSync(out('prediction.json'))).toBe(true);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(true);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  it('refuses with no data files when the hot horizon changes during the run', async () => {
    const { t } = scripted(happy({ after: horizon(29) }));
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/hot horizon changed/);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
    expect(fs.existsSync(out('manifest.json'))).toBe(false);
  });

  it('refuses before the count when the window plus its bar warm-up is older than the horizon; the horizon read is already on disk', async () => {
    const { t } = scripted(happy());
    const x = io(t, { nowMs: () => Date.parse('2026-12-10T00:00:00Z') + 30 * DAY - BAR_WARMUP_MS + 60_000 });
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/older than the hot horizon/);
    expect(x.client.callsUsed).toBe(1);
    expect(fs.existsSync(out('calls/horizon-before.csv'))).toBe(true);
  });

  it('refuses after the count when the predicted draw is over the sample bound, keeping the prediction', async () => {
    const big: Cells = [['fired', 'vts', SAMPLE_MAX_ROWS + 1]];
    const { t } = scripted([horizon(), PARTS, ...countCalls(big)]);
    const r = await runExtract({ ...OPTS, spec: { ...OPTS.spec, perCellTarget: SAMPLE_MAX_ROWS + 1 } }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/over the 5000-row sample bound/);
    expect(JSON.parse(fs.readFileSync(out('prediction.json'), 'utf8')).predictedTotal).toBe(SAMPLE_MAX_ROWS + 1);
  });

  it('refuses when the bar read is over a tighter stated bound, printing the ceiling and the observed count', async () => {
    const { t } = scripted(happy());
    const r = await runExtract({ ...OPTS, maxBarRows: 1 }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/returned 2 rows, over the bound of 1 \(computed ceiling 2400 = 2 symbols × \(240 \+ 10 days × 96\); stated bound 1\)/);
  });

  it('refuses when the bar read is over the computed ceiling with no stated bound', async () => {
    const many = csv(BAR_HEAD, Array.from({ length: 2 * (240 + 10 * 96) + 1 }, (_, i) => ['AAPLx', i, 1, 1, 1, 1, 1]));
    const h = happy();
    h[IX.bars] = many;
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/returned 2401 rows, over the bound of 2400 \(computed ceiling 2400/);
  });

  // Langston C-1 (1586705606067101778): the keep floor holds the newest 240 per symbol whatever their age, so a bar past
  // the day horizon is a deliberately retained bar. MUTATION: restore the refusal on spanMs and this run refuses.
  it('a pre-window bar past the stored-bar table\'s day horizon is RECORDED, not refused: it is held by the keep floor', async () => {
    const h = happy();
    // 30-day horizon from NOW (Dec 23 12:00Z) starts Nov 23 12:00Z; a pre-window bar on Nov 20 is past it.
    h[IX.bars] = csv(BAR_HEAD, [['AAPLx', Date.parse('2026-11-20T00:00:00Z'), 1, 1, 1, 1, 1], ['MSFTx', Date.parse('2026-12-10T00:00:00Z'), 1, 1, 1, 1, 1]]);
    const r = await runExtract(OPTS, io(scripted(h).t));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const pre = r.manifest.preWindow as { spanMs: number; pastHorizonStart: { horizonStartIso: string; symbols: number }; oldest: Array<{ symbol: string }> };
    expect(pre.pastHorizonStart).toEqual({ horizonStartIso: '2026-11-23T12:00:00.000Z', symbols: 1 });
    expect(pre.oldest[0].symbol).toBe('AAPLx');
    expect(pre.spanMs).toBe(Date.parse('2026-12-10T00:00:00Z') - Date.parse('2026-11-20T00:00:00Z'));
    expect(r.manifest.keepFloor).toMatchObject({ key: 'xstock_spot_ohlc_15m_snapshot.keep_floor_rows', rows: 240, preWindowBars: PRE_WINDOW_BARS });
  });

  // MUTATION: drop the floor check and each of these runs on to the data reads.
  it.each([
    ['absent', null, /no valid data_lifecycle xstock_spot_ohlc_15m_snapshot.keep_floor_rows/],
    // CSV-quoted so the stored value is the JSON STRING "240", which the value column's JSON.parse yields as a string.
    ['a string', '"""240"""', /no valid data_lifecycle xstock_spot_ohlc_15m_snapshot.keep_floor_rows/],
    ['not whole', 240.5, /no valid data_lifecycle/],
    ['under the pre-window count', 239, /keeps only 239 bars per symbol beyond its day horizon/],
  ])('a keep floor that is %s refuses before any data read', async (_what, floor, msg) => {
    const x = io(scripted([horizon(30, floor as number | string | null)]).t);
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(msg);
    expect(x.client.callsUsed).toBe(1);
    expect(fs.existsSync(out('manifest.json'))).toBe(false);
  });

  it('a keep floor above the pre-window count passes', async () => {
    const h = happy();
    h[0] = horizon(30, 300);
    const r = await runExtract(OPTS, io(scripted(h).t, {}));
    expect(r.ok).toBe(false);
    // The last reading still carries 240, so the run reaches the end and refuses there on the changed floor: the first
    // check passed (MUTATION: refuse above the count and this stops at call 1).
    if (!r.ok) expect(r.message).toMatch(/keep floor changed during the run \(first reading 300, last 240\)/);
  });

  // Langston C-2: the old end-guard test passed on the horizon-changed check, never on the bar guard; the bar guard is
  // deleted with C-1, and this end check differs from the start ONLY in the floor, so only the floor check can fire.
  it('a keep floor that changes between the first and the last reading refuses at the end, with the bar diagnosis', async () => {
    const x = io(scripted(happy({ after: horizon(30, 250) })).t);
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/^REFUSED: the stored-bar table's keep floor changed during the run \(first reading 240, last 250\)/);
    expect(x.client.callsUsed).toBe(35);
    expect(fs.existsSync(out('manifest.json'))).toBe(false);
    const refused = fs.readFileSync(out('REFUSED.txt'), 'utf8');
    expect(refused).toMatch(/diagnosis: \{/);
    expect(refused).toMatch(/"oldest": \[/);
  });

  it('a stated bar bound above the computed ceiling refuses before the bar read: it may tighten, never loosen', async () => {
    const { t } = scripted(happy());
    const x = io(t);
    const r = await runExtract({ ...OPTS, maxBarRows: 2 * (240 + 10 * 96) + 1 }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/stated bar bound 2401 is above the computed ceiling 2400/);
    expect(x.client.callsUsed).toBe(22);
  });

  it('a restart gap shorter than one 15-minute bar refuses before any call', async () => {
    const { t } = scripted(happy());
    const x = io(t);
    const r = await runExtract({ ...OPTS, restartGapMs: RESTART_GAP_MIN_MS - 1 }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/at least one 15-minute bar \(900000\)/);
    expect(x.client.callsUsed).toBe(0);
  });

  it('a window start off the bar grid moves forward to the next boundary (a 06:03:41Z deploy gives 06:30:00Z)', async () => {
    const off = `cafe123 HEAD@{2026-12-15 06:03:41 +0000}: reset: moving to cafe123000000000000000000000000000000000\n${REFLOG}`;
    const { t } = scripted(happy({ win: ['2026-12-15T06:30:00Z', WIN[1]] }));
    const r = await runExtract(OPTS, io(t, { readReflog: async () => off }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.window).toMatchObject({ fromIso: '2026-12-15T06:30:00Z', afterGapIso: '2026-12-15T06:18:41.000Z' });
    expect(snapUpToBar(Date.parse('2026-12-15T06:15:00Z'))).toBe(Date.parse('2026-12-15T06:15:00Z'));
    expect(snapUpToBar(Date.parse('2026-12-15T06:15:00.001Z'))).toBe(Date.parse('2026-12-15T06:30:00Z'));
  });

  it('a partition gap inside the window plus its warm-up refuses before the count; an empty covered partition would pass', async () => {
    const { t } = scripted(happy({ parts: partitions('2026-12-05', '2026-12-21', ['pair_scan_archive:2026-12-12']) }));
    const x = io(t);
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/pair_scan_archive: no partition covers 2026-12-12T00:00:00.000Z/);
    expect(x.client.callsUsed).toBe(2);
    expect(partitionGap([], PARTITIONED_TABLES, 0, 1)).toMatch(/signal_eval_archive: no partition covers.*0 range partitions read/);
  });

  it('never writes into a non-empty directory, and never reads a window that ends after the run started', async () => {
    fs.mkdirSync(path.join(dir, 'out'));
    fs.writeFileSync(out('keep.txt'), 'x');
    const a = scripted(happy());
    const r = await runExtract(OPTS, io(a.t));
    expect(r.ok).toBe(false);
    expect(fs.readdirSync(path.join(dir, 'out'))).toEqual(['keep.txt']);
    fresh();
    const b = scripted(happy());
    const x = io(b.t, { nowMs: () => Date.parse('2026-12-19T00:00:00Z') });
    const r2 = await runExtract(OPTS, x);
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.message).toMatch(/not yet fixed/);
    expect(x.client.callsUsed).toBe(0);
  });

  it('an ssh transport failure says the call state is unknown and to check the lock, never to unlock', async () => {
    const { t } = scripted(happy(), { 2: 255 });
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    const text = fs.readFileSync(out('REFUSED.txt'), 'utf8');
    expect(text).toMatch(/exit 255/);
    expect(text).toMatch(/dt-sql --status/);
    expect(text).toMatch(/Never unlock/);
  });
});

describe('Step 9 r4 — the budget, the fit bar and the pool check', () => {
  // MUTATION: drop the retry allowance from the pre-flight sum and the first case starts a run it cannot finish.
  it('the budget must cover every planned call plus the retry allowance before the first call', async () => {
    for (const [max, allowance, ok] of [[36, 2, false], [37, 2, true], [35, 0, true], [34, 0, false]] as const) {
      fresh();
      const { t } = scripted(happy());
      const x = io(t, { client: new DtSqlClient(t, { ...LIMITS, maxQueryCalls: max }) });
      const r = await runExtract({ ...OPTS, retryAllowance: allowance }, x);
      expect(r.ok, `${max}/${allowance}`).toBe(ok);
      if (!ok) {
        if (!r.ok) expect(r.message).toMatch(new RegExp(`needs 35 dt-sql calls plus a retry allowance of ${allowance}, over the stated budget of ${max}`));
        expect(x.client.callsUsed).toBe(0);
      }
    }
    // The registered window, Dec 12 to Dec 23, is eleven slices: 5 + 3 × 11 = 38 calls, 40 with the default allowance.
    expect(5 + 3 * slicesOf('2026-12-12T00:00:00Z', '2026-12-23T00:00:00Z', 24).length + RETRY_ALLOWANCE_DEFAULT).toBe(40);
  });

  it('two BUSY retries fit the allowance; a third spends the budget and the run ends with a named refusal and no data files', async () => {
    const run = async (busyCount: number) => {
      fresh();
      const results = happy();
      let i = 0;
      let busy = 0;
      const t: DtSqlTransport = {
        async run(args) {
          if (args[0] === '--status') return OK_STATUS;
          const at = i++;
          if ((at === 3 || at === 15 || at === 25) && busy < busyCount) { busy++; i--; return { code: 5, stdout: '', stderr: 'dt-sql: BUSY — another read holds the lock' }; }
          return { code: 0, stdout: results[at], stderr: '' };
        },
        async sleep() { /* none */ },
      };
      return runExtract(OPTS, io(t));
    };
    expect((await run(2)).ok).toBe(true);
    const r = await run(3);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/CALL BUDGET SPENT — no extract; rerun whole into a new directory/);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(true);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  // MUTATION: hold the coverage call to the 120 s statement bar (80 s) and the 55 s case passes.
  it('the fit bar is two thirds of each call\'s own statement limit; a heavy call over it ends the run with its raw output kept', async () => {
    expect(fitBarMs(120)).toBe(80_000);
    expect(fitBarMs(75)).toBe(50_000);
    expect(PASS_FIT_BAR_MS).toEqual({ count: 80_000, sample: 80_000, coverage: 50_000 });
    const timed = async (slow: (sql: string) => number) => {
      fresh();
      let clock = NOW;
      const { t } = scripted(happy());
      const tt: DtSqlTransport = { run: async (a, i) => { const r = await t.run(a, i); if (a[0] === '--csv') clock += slow(i ?? ''); return r; }, sleep: t.sleep };
      const x = io(tt, { client: new DtSqlClient(tt, LIMITS, () => clock) });
      return { r: await runExtract(OPTS, x), x };
    };
    const heavy = (sql: string) => sql.includes('dedup AS') || sql.includes('AS key_n');
    // Light calls (horizon, partitions, bars, settings) are not held to it: 90 s each passes.
    const light = await timed((sql) => (heavy(sql) ? 1_000 : 90_000));
    expect(light.r.ok).toBe(true);
    const a = await timed((sql) => (sql.includes("'2026-12-13T00:00:00Z'::text AS slice_from, count(*) AS key_n") ? 55_000 : 1_000));
    expect(a.r.ok).toBe(false);
    if (!a.r.ok) expect(a.r.message).toMatch(/coverage 2026-12-13T00:00:00Z took 55000 ms .* over its 50000 ms fit bar/);
    expect(fs.existsSync(out('calls/coverage-2026-12-13T000000Z.csv'))).toBe(true);
    expect(fs.existsSync(out('calls/coverage-2026-12-14T000000Z.csv'))).toBe(false);
    const b = await timed((sql) => (sql.includes('dedup AS') && !sql.includes('ranked AS') && sql.includes("p.captured_at >= '2026-12-11T00:00:00Z'") ? 81_000 : 1_000));
    expect(b.r.ok).toBe(false);
    if (!b.r.ok) expect(b.r.message).toMatch(/cell-count 2026-12-11T00:00:00Z took 81000 ms .* over its 80000 ms fit bar/);
    expect(b.x.client.callsUsed).toBe(4);
  });

  // MUTATION: make a pool stop a refusal again (r4) and the completed calls are lost: --continue refuses a REFUSED run.
  it('a pool stop PAUSES the run, keeping every completed call, and a continuation finishes it', async () => {
    const results = happy();
    const seen: boolean[] = [];
    const x = io(scripted(results).t, { poolCheck: async (_s, first) => { seen.push(first); return seen.length === 4 ? 'db-pool-wait:main: a wait over 5 s' : null; } });
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.paused).toBe(true); expect(r.message).toMatch(/PAUSED ON THE POOL CONDITION before count:2026-12-11T00:00:00Z: database-pool condition on staging, before cell-count 2026-12-11T00:00:00Z: db-pool-wait:main.*report the stop to PM and Infra/); }
    expect(x.client.callsUsed).toBe(3);
    expect(seen).toEqual([true, false, false, false]);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(false);
    expect(JSON.parse(fs.readFileSync(out('PAUSED.json'), 'utf8'))).toMatchObject({ nextKey: 'count:2026-12-11T00:00:00Z', reason: 'pool', completed: 3 });
    expect(JSON.parse(fs.readFileSync(out('run.json'), 'utf8')).invocations).toMatchObject([{ n: 1, endedAs: 'paused-pool' }]);
    // the continuation's first call is held while a pool alert is active — no dt-sql call spent, still paused
    const held = io(scripted([]).t, { poolCheck: async (_s, first) => (first ? 'a pool alert is active, so the run does not start: db-pool-wait:main (active)' : null) });
    const h = await runExtract({ ...OPTS, continueRun: true }, held);
    expect(h.ok).toBe(false);
    if (!h.ok) { expect(h.paused).toBe(true); expect(h.message).toMatch(/before slot-horizon: a pool alert is active/); }
    expect(held.client.callsUsed).toBe(0);
    // MUTATION: drop the slot-read re-key and PAUSED.json names 'slot-horizon-2', not where the work resumes.
    expect(JSON.parse(fs.readFileSync(out('PAUSED.json'), 'utf8'))).toMatchObject({ nextKey: 'count:2026-12-11T00:00:00Z', reason: 'pool', completed: 3 });
    // clear: the continuation re-reads the horizon and finishes
    const c = io(scripted([horizon(), ...results.slice(3)]).t);
    const done = await runExtract({ ...OPTS, continueRun: true }, c);
    expect(done.ok).toBe(true);
    if (done.ok) expect((done.manifest.invocations as Array<{ endedAs: string }>).map((i) => i.endedAs)).toEqual(['paused-pool', 'paused-pool', 'finished']);
  });

  it('a pool alert active at a fresh run\'s start refuses with no call spent (nothing recorded to keep)', async () => {
    const x = io(scripted(happy()).t, { poolCheck: async () => 'a pool alert is active, so the run does not start: db-pool-wait:main (active)' });
    const r = await runExtract(OPTS, x);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.paused).not.toBe(true); expect(r.message).toMatch(/REFUSED: database-pool condition on staging, before horizon-before: a pool alert is active.*nothing was read/); }
    expect(x.client.callsUsed).toBe(0);
  });

  it('the pool rows are read for the GOOD shape only', () => {
    const row = { id: 'a', key: 'db-pool-wait:main', state: 'resolved', started: 'x', last: 'y', waitsOver1s: 3, waitsOver5s: 0, maxWaitMs: 1030, maxWaitSite: 'sql:with:t' };
    const ok = readPoolRows(`POOL-FAMILY 12\nROW ${JSON.stringify(row)}\nEND\n`);
    expect(ok).toEqual({ family: 12, rows: [row] });
    expect(readPoolRows('POOL-FAMILY 12\nEND\n')).toEqual({ family: 12, rows: [] });
    expect(readPoolRows('POOL-FAMILY 0\nEND\n')).toMatch(/cannot be shown able to see one/);
    expect(readPoolRows('')).toMatch(/no family count/);
    expect(readPoolRows('POOL-FAMILY 3\nROW {}\n')).toMatch(/no END line/);
    expect(readPoolRows('POOL-FAMILY 3\nextra\nEND\n')).toMatch(/unexpected line/);
    expect(readPoolRows('POOL-FAMILY 3\nROW {bad\nEND\n')).toMatch(/unreadable row/);
    expect(readPoolRows('POOL-FAMILY 3\nROW {"key":"k"}\nEND\n')).toMatch(/no id or key/);
  });

  // MUTATION: stop on any burst since the start (the old rule) and the short-burst case stops; drop the growth rule and the
  // growing case runs on; drop the first-call rule and an active alert no longer holds the start.
  it('PM\'s pool rule: an active alert holds the start; during the run only a long wait, an acquire timeout, or a burst of ours or growing stops it', () => {
    const SINCE = Date.parse('2026-12-24T10:30:00Z');
    const w = (o: Record<string, unknown>) => ({ id: 'w1', key: 'db-pool-wait:dawntrader_main', state: 'active', started: '2026-12-24T10:40:00Z', last: '2026-12-24T10:45:00Z',
      waitsOver1s: 7, waitsOver5s: 0, maxWaitMs: 1030, maxWaitSite: 'sql:with:xstock_spot_ticker_snap', ...o });
    expect(judgePool([w({ started: '2026-12-24T10:00:00Z', last: '2026-12-24T10:20:00Z' })], SINCE, true, new Map())).toMatch(/a pool alert is active, so the run does not start: db-pool-wait:dawntrader_main \(active\)/);
    expect(judgePool([w({ state: 'resolved', started: '2026-12-24T10:00:00Z', last: '2026-12-24T10:20:00Z' })], SINCE, true, new Map())).toBeNull();
    // the short burst the monitor raises every ~20 minutes: one second, nothing over 5 s, not ours, not growing ⇒ runs on
    const h = new Map<string, number[]>();
    expect(judgePool([w({})], SINCE, false, h)).toBeNull();
    expect(judgePool([w({ waitsOver1s: 5 })], SINCE, false, h)).toBeNull();
    expect(judgePool([w({ waitsOver1s: 9 })], SINCE, false, h)).toBeNull();
    // growing at each of the last two checks ⇒ stop
    const g = new Map<string, number[]>();
    judgePool([w({ waitsOver1s: 3 })], SINCE, false, g);
    judgePool([w({ waitsOver1s: 8 })], SINCE, false, g);
    expect(judgePool([w({ waitsOver1s: 20 })], SINCE, false, g)).toMatch(/grows call by call \(waits over 1 s 3 → 8 → 20\)/);
    // a burst that began BEFORE the run is not judged on growth or site
    const pre = new Map<string, number[]>();
    for (const n of [1, 2, 3]) expect(judgePool([w({ started: '2026-12-24T10:00:00Z', waitsOver1s: n })], SINCE, false, pre)).toBeNull();
    expect(judgePool([w({ maxWaitMs: 5200 })], SINCE, false, new Map())).toMatch(/a wait over 5 s \(longest 5200 ms/);
    expect(judgePool([w({ waitsOver5s: 1, maxWaitMs: 4900 })], SINCE, false, new Map())).toMatch(/a wait over 5 s/);
    expect(judgePool([w({ maxWaitSite: 'sql:select:signal_eval_archive' })], SINCE, false, new Map())).toMatch(/names sql:select:signal_eval_archive/);
    // Every table the window reads is ours — MUTATION: the r5 hand list (three of four) misses pair_scan_archive.
    for (const t of HORIZON_TABLES) expect(judgePool([w({ maxWaitSite: `sql:select:${t}` })], SINCE, false, new Map())).toMatch(new RegExp(`names sql:select:${t}`));
    expect(judgePool([w({ maxWaitSite: 'sql:with:xstock_spot_ticker_snap' })], SINCE, false, new Map())).toBeNull();
    expect(judgePool([w({ key: 'db-pool-acquire:dawntrader_main' })], SINCE, false, new Map())).toMatch(/^db-pool-acquire:dawntrader_main at/);
    expect(judgePool([w({ key: 'db-unreachable:main' })], SINCE, false, new Map())).toMatch(/^db-unreachable:main at/);
    expect(judgePool([w({ waitsOver5s: null, maxWaitMs: null })], SINCE, false, new Map())).toMatch(/no readable wait size/);
    // MUTATION: drop the undateable clause and a row with a good start and a bad last is silently skipped (fail-open).
    expect(judgePool([w({ last: 'not a time' })], SINCE, false, new Map())).toMatch(/carries an undateable time/);
    expect(judgePool([w({ started: null })], SINCE, false, new Map())).toMatch(/carries an undateable time/);
    // a resolved row whose last activity is before the run is ignored mid-run
    expect(judgePool([w({ state: 'resolved', started: '2026-12-24T10:00:00Z', last: '2026-12-24T10:20:00Z', maxWaitMs: 9000 })], SINCE, false, new Map())).toBeNull();
  });

  it('a sample call that reaches its LIMIT refuses: the result may be cut', async () => {
    const h = happy();
    const filler = Array.from({ length: SAMPLE_ROW_LIMIT }, () => SAMPLE_HEADER.map(() => ''));
    h[IX.sample] = head(120) + csv(SAMPLE_HEADER, filler);
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(new RegExp(`returned ${SAMPLE_ROW_LIMIT} rows, the statement's LIMIT`));
    expect(SAMPLE_ROW_LIMIT).toBe(SAMPLE_MAX_ROWS + 2 * MAX_MARKERS_PER_SLICE + 1);
  });
});

describe('Step 9 r4 — reading a call back', () => {
  const S2 = slicesOf('2026-12-10T00:00:00Z', '2026-12-12T00:00:00Z', 24);

  // MUTATION: stop skipping the blank record and the blank-line form fails.
  it('blocks split on the expected headers whether the PostgreSQL client prints a header, nothing, or a blank line for an empty result', () => {
    const withHeader = 'statement_timeout\n2min\nslice_from,arm,lane,dedup_n\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n';
    const noHeader = 'statement_timeout\n2min\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n';
    const blankLines = 'statement_timeout\n2min\n\nslice_from,arm,lane,dedup_n\n2026-12-10T00:00:00Z,*,*,0\n\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n';
    expect(csvBlocks(withHeader, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 0, 1]);
    expect(csvBlocks(noHeader, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 1]);
    expect(csvBlocks(blankLines, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 1, 1]);
    expect(() => csvBlocks('x,y\n1,2\n', [COUNT_HEADER])).toThrow(/before any expected header/);
    expect(csvRecords('a,"b,""c""\nd"\n').map((r) => r.raw)).toEqual(['a,"b,""c""\nd"']);
    expect(parseCsv('a,b\n,""\n')).toEqual([{ a: null, b: '' }]);
  });

  // MUTATION: compare the read-back as the string `${t}s` and the first (real, measured) form refuses.
  it('each call reads back its own limit as a duration; no limit, another limit, or an extra block refuses', () => {
    const body = 'slice_from,arm,lane,dedup_n\n2026-12-10T00:00:00Z,*,*,0\n';
    expect(readCall('c', `statement_timeout\n2min\n${body}`, [COUNT_HEADER], 120)[0].rows).toHaveLength(1);
    expect(readCall('c', `statement_timeout\n120s\n${body}`, [COUNT_HEADER], 120)[0].rows).toHaveLength(1);
    expect(() => readCall('c', body, [COUNT_HEADER], 120)).toThrow(/did not start with its statement-timeout row/);
    expect(() => readCall('c', `statement_timeout\n1min\n${body}`, [COUNT_HEADER], 120)).toThrow(/read back as "1min", expected 120s/);
    expect(() => readCall('c', `statement_timeout\n2min\nstatement_timeout\n2min\n${body}`, [COUNT_HEADER], 120)).toThrow(/printed no slice_from,arm,lane,dedup_n block|should not have printed/);
    expect(() => readCall('c', `statement_timeout\n2min\n${body}${body}`, [COUNT_HEADER], 120)).toThrow(/should not have printed/);
    expect(() => readCall('c', 'statement_timeout\n2min\n', [COUNT_HEADER], 120)).toThrow(/printed no slice_from,arm,lane,dedup_n block/);
    expect(readCall('c', 'statement_timeout\n2min\n', [COUNT_HEADER], 120, new Set([0]))[0].rows).toEqual([]);
    const cov = 'statement_timeout\n75s\nslice_from,arm,lane,base_n,covered_n\n2026-12-10T00:00:00Z,*,*,0,0\nslice_from,key_n,matched_n,latest_orphan_n\n2026-12-10T00:00:00Z,4,4,0\n';
    expect(readCall('v', cov, [COVERAGE_HEADER, ORPHAN_HEADER], 75).map((b) => b.rows.length)).toEqual([1, 1]);
    const swapped = 'statement_timeout\n75s\nslice_from,key_n,matched_n,latest_orphan_n\n2026-12-10T00:00:00Z,4,4,0\nslice_from,arm,lane,base_n,covered_n\n2026-12-10T00:00:00Z,*,*,0,0\n';
    expect(() => readCall('v', swapped, [COVERAGE_HEADER, ORPHAN_HEADER], 75)).toThrow();
  });

  it('end to end: a read-back that is not the limit the call set refuses the run', async () => {
    const h = happy();
    h[IX.count + 3] = h[IX.count + 3].replace('statement_timeout\n2min\n', 'statement_timeout\n1min\n');
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/cell-count 2026-12-13T00:00:00Z: the statement timeout read back as "1min", expected 120s/);
  });

  // MUTATION: drop the total-row check and the first two refusals pass silently.
  it('the count refuses a slice whose cells do not sum to its total, a slice with no total, and a stranger slice', () => {
    const rows = (r: Array<[string, string, string, string]>) => r.map(([slice_from, arm, lane, dedup_n]) => ({ slice_from, arm, lane, dedup_n }));
    const good = rows([[S2[0].fromIso, 'fired', 'vts', '5'], [S2[0].fromIso, '*', '*', '5'], [S2[1].fromIso, 'fired', 'vts', '2'], [S2[1].fromIso, '*', '*', '2']]);
    expect(sumSliceCounts(parseSliceCounts(good, S2))).toEqual([{ arm: 'fired', lane: 'vts', n: 7 }]);
    expect(() => parseSliceCounts(rows([[S2[0].fromIso, 'fired', 'vts', '5'], [S2[0].fromIso, '*', '*', '4'], [S2[1].fromIso, '*', '*', '0']]), S2)).toThrow(/sum to 5, its total is 4/);
    expect(() => parseSliceCounts(rows([[S2[0].fromIso, '*', '*', '0']]), S2)).toThrow(/2026-12-11T00:00:00Z returned no total row/);
    expect(() => parseSliceCounts(rows([['2026-12-25T00:00:00Z', '*', '*', '0']]), S2)).toThrow(/not a slice/);
    const cov = (r: Array<[string, string, string, string, string]>) => r.map(([slice_from, arm, lane, base_n, covered_n]) => ({ slice_from, arm, lane, base_n, covered_n }));
    expect(sumSliceCoverage(cov([[S2[0].fromIso, 'fired', 'vts', '10', '9'], [S2[0].fromIso, '*', '*', '10', '9'], [S2[1].fromIso, 'fired', 'vts', '1', '1'], [S2[1].fromIso, '*', '*', '1', '1']]), S2))
      .toEqual([{ arm: 'fired', lane: 'vts', base_n: 11, covered_n: 10 }]);
    expect(() => sumSliceCoverage(cov([[S2[0].fromIso, 'fired', 'vts', '10', '9'], [S2[0].fromIso, '*', '*', '10', '8'], [S2[1].fromIso, '*', '*', '0', '0']]), S2)).toThrow(/its total is 10\/8/);
  });

  // MUTATION: treat markers as rows in checkSampleSlices and every case below but the first changes.
  it('the markers check every counted (slice × cell), including one whose stride kept nothing that day', () => {
    const cells = [{ sliceFromIso: S2[0].fromIso, arm: 'fired', lane: 'vts', n: 5 }, { sliceFromIso: S2[1].fromIso, arm: 'fired', lane: 'vts', n: 2 }];
    const mk = (s: string, sn: string, cn = '7') => ({ row_kind: 'cell', slice_from: s, slice_n: sn, arm: 'fired', lane: 'vts', cell_n: cn, archive_id: null });
    const row = (s: string, sn: string, id: string) => ({ row_kind: 'row', slice_from: s, slice_n: sn, arm: 'fired', lane: 'vts', cell_n: '7', archive_id: id });
    // Slice 2 kept no row: only its marker vouches for it.
    const good = [row(S2[0].fromIso, '5', '1'), mk(S2[0].fromIso, '5'), mk(S2[1].fromIso, '2')];
    expect(checkSampleSlices(good, S2, cells)).toBeNull();
    expect(checkSampleSlices([row(S2[0].fromIso, '5', '1'), mk(S2[0].fromIso, '5')], S2, cells)).toMatch(/2 rows for fired\/vts on 2026-12-11T00:00:00Z; the sample found the cell absent/);
    expect(checkSampleSlices([...good, mk(S2[1].fromIso, '2')], S2, cells)).toMatch(/two markers for fired\/vts on 2026-12-11/);
    expect(checkSampleSlices([...good, { ...mk(S2[1].fromIso, '1'), lane: 'paper' }], S2, cells)).toMatch(/found cell fired\/paper on 2026-12-11T00:00:00Z \(1 rows\), where the count reported none/);
    expect(checkSampleSlices([row(S2[0].fromIso, '5', '1'), mk(S2[0].fromIso, '5'), mk(S2[1].fromIso, '3')], S2, cells)).toMatch(/marker for fired\/vts on 2026-12-11T00:00:00Z carries slice_n 3; the count reported 2/);
    expect(checkSampleSlices([row(S2[0].fromIso, '5', '1'), mk(S2[0].fromIso, '5'), mk(S2[1].fromIso, '2', '8')], S2, cells)).toMatch(/carries cell_n 8; the count reported 7/);
    expect(checkSampleSlices([row(S2[0].fromIso, '6', '1'), mk(S2[0].fromIso, '5'), mk(S2[1].fromIso, '2')], S2, cells)).toMatch(/sample row 1 carries slice_n 6; the count reported 5/);
    expect(checkSampleSlices([{ ...row(S2[0].fromIso, '5', '1'), row_kind: 'other' }, mk(S2[0].fromIso, '5'), mk(S2[1].fromIso, '2')], S2, cells)).toMatch(/row_kind "other"/);
    expect(checkSampleSlices([{ ...row(S2[0].fromIso, '5', '1'), slice_from: '2026-12-25T00:00:00Z' }], S2, cells)).toMatch(/not a slice/);
  });

  it('end to end: a vacuous slice whose marker is missing refuses the run (no_fire keeps nothing after its 40th row)', async () => {
    // The fixture really is vacuous there: the Dec 19 slice holds no kept no_fire row, only its marker.
    expect(sampleSlices(CELLS, 40)[9].filter((r) => r[COL('row_kind')] === 'row' && r[COL('arm')] === 'no_fire')).toHaveLength(0);
    const h = happy({ mutateSample: (ss) => { ss[9] = ss[9].filter((r) => !(r[COL('row_kind')] === 'cell' && r[COL('arm')] === 'no_fire')); } });
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/population moved.*5 rows for no_fire\/vts on 2026-12-19T00:00:00Z; the sample found the cell absent/);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  it('end to end: a slice with no rows at all prints no sample block and passes; a slice with rows that prints none refuses', async () => {
    const thin: Cells = [['fired', 'vts', 3], ['no_fire', 'vts', 3]];
    const { t } = scripted(happy({ cells: thin }));
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    fresh();
    const h = happy({ cells: thin });
    h[IX.sample] = head(120);
    const b = scripted(h);
    const r2 = await runExtract(OPTS, io(b.t));
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.message).toMatch(/sample 2026-12-10T00:00:00Z: statement 2 printed no row_kind/);
  });

  // MUTATION: drop the matched + orphan = total check and the first refusal passes.
  it('the orphan count carries its control in the same statement: matched + orphan = total, and a join that matches nothing refuses', () => {
    const r = (s: string, k: string, m: string, o: string) => ({ slice_from: s, key_n: k, matched_n: m, latest_orphan_n: o });
    expect(parseOrphans([r(S2[0].fromIso, '10', '9', '1'), r(S2[1].fromIso, '0', '0', '0')], S2)).toMatchObject({ keyN: 10, matchedN: 9, orphanN: 1 });
    expect(() => parseOrphans([r(S2[0].fromIso, '10', '9', '0'), r(S2[1].fromIso, '0', '0', '0')], S2)).toThrow(/matched 9 \+ orphan 0 ≠ total 10/);
    expect(() => parseOrphans([r(S2[0].fromIso, '10', '0', '10'), r(S2[1].fromIso, '0', '0', '0')], S2)).toThrow(/matched none of its 10 keys/);
    expect(() => parseOrphans([r(S2[0].fromIso, '1', '1', '0')], S2)).toThrow(/2026-12-11T00:00:00Z returned no row/);
    expect(() => parseOrphans([r(S2[0].fromIso, '1', '1', '0'), r(S2[0].fromIso, '1', '1', '0')], S2)).toThrow(/two rows/);
  });

  it('end to end: an orphan is reported in the manifest, never assumed zero', async () => {
    const h = happy();
    coverageCalls(WIN, (i) => (i === 4 ? [10, 7, 3] : [10, 10, 0])).forEach((c, i) => { h[IX.coverage + i] = c; });
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.orphans).toMatchObject({ keyN: 100, matchedN: 97, orphanN: 3 });
  });

  it('end to end: a slice-size disagreement refuses the run with no sample file written', async () => {
    const h = happy({ mutateSample: (ss) => { const row = ss[0].find((x) => x[COL('row_kind')] === 'row' && x[COL('arm')] === 'fired')!; row[COL('slice_n')] = 13; } });
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/population moved.*carries slice_n 13; the count reported 12 for fired\/vts on 2026-12-10T00:00:00Z/);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  // MUTATION: return the records in call order and the first expectation fails.
  it('the sample file is back in the single-statement order: stable by (arm, lane), slices in time order within a cell', () => {
    const recs = [
      { fields: [], raw: 'd1-fired-vts-a' }, { fields: [], raw: 'd1-no_fire-vts-a' },
      { fields: [], raw: 'd2-fired-vts-b' }, { fields: [], raw: 'd2-no_fire-vts-b' },
    ];
    const rows = [{ arm: 'fired', lane: 'vts' }, { arm: 'no_fire', lane: 'vts' }, { arm: 'fired', lane: 'vts' }, { arm: 'no_fire', lane: 'vts' }];
    expect(orderSampleRecords(['h'], recs, rows)).toBe('h\nd1-fired-vts-a\nd2-fired-vts-b\nd1-no_fire-vts-a\nd2-no_fire-vts-b\n');
  });
});

describe('Step 9 r4 — pausing at a slot end and continuing in the next (Langston condition 1)', () => {
  /** A run that pauses when the clock (10 s per call) leaves less than the headroom before stop-by: after six calls. */
  async function pausedRun() {
    let clock = NOW;
    const results = happy();
    const { t } = scripted(results, {}, () => { clock += 10_000; });
    const x = io(t, { nowMs: () => clock });
    const r = await runExtract({ ...OPTS, stopByMs: NOW + STOP_BY_HEADROOM_MS + 55_000 }, x);
    return { r, x, results };
  }

  it('the run pauses before a call that might not finish by stop-by, with every completed call on disk', async () => {
    const { r, x } = await pausedRun();
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.paused).toBe(true); expect(r.message).toMatch(/PAUSED before count:2026-12-14T00:00:00Z/); }
    expect(x.client.callsUsed).toBe(6);
    expect(JSON.parse(fs.readFileSync(out('PAUSED.json'), 'utf8'))).toMatchObject({ nextKey: 'count:2026-12-14T00:00:00Z', completed: 6 });
    expect(fs.existsSync(out('calls/count-2026-12-13T000000Z.csv'))).toBe(true);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(false);
    expect(JSON.parse(fs.readFileSync(out('run.json'), 'utf8')).invocations).toMatchObject([{ n: 1, endedAs: 'paused' }]);
  });

  it('a continuation re-reads the horizon, finishes the remaining calls, and produces the same sample as one uninterrupted run', async () => {
    const { results } = await pausedRun();
    const c = scripted([horizon(), ...results.slice(6)]);
    const x = io(c.t);
    const r = await runExtract({ ...OPTS, continueRun: true }, x);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(x.client.callsUsed).toBe(30);
    expect(labels(x.client)[0]).toBe('slot-horizon');
    expect((r.manifest.invocations as Array<{ endedAs: string }>).map((i) => i.endedAs)).toEqual(['paused', 'finished']);
    expect((r.manifest.calls as { completed: unknown[] }).completed).toHaveLength(35);
    expect(fs.existsSync(out('calls/paused-1.json'))).toBe(true);
    expect(fs.existsSync(out('calls/slot-horizon-2.csv'))).toBe(true);
    const whole = scripted(happy());
    const w = await runExtract(OPTS, io(whole.t, {}, 'whole'));
    expect(w.ok).toBe(true);
    expect(fs.readFileSync(out('sample.csv'), 'utf8')).toBe(fs.readFileSync(out('sample.csv', 'whole'), 'utf8'));
  });

  it('a continuation whose stamps differ refuses, naming what moved', async () => {
    await pausedRun();
    const x = io(scripted([]).t);
    const r = await runExtract({ ...OPTS, continueRun: true, spec: { ...OPTS.spec, perCellTarget: 41 } }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/does not match the paused run on perCellTarget/);
    expect(x.client.callsUsed).toBe(0);
  });

  // MUTATION: delete the commit check and both runs continue (and finish) on code the paused run never ran.
  it('a continuation on a different commit, or on a dirty tree, refuses before any call (Langston Step 4 on 1c3e07a0e)', async () => {
    await pausedRun();
    const moved = io(scripted([]).t, { gitHead: () => ({ sha: 'def456', dirty: false }) });
    const a = await runExtract({ ...OPTS, continueRun: true }, moved);
    expect(a.ok).toBe(false);
    if (!a.ok) expect(a.message).toMatch(/^REFUSED: this continuation runs on commit def456, but the paused run started on abc123/);
    expect(moved.client.callsUsed).toBe(0);
    fresh(); await pausedRun(); // a refusal leaves REFUSED.txt, which itself blocks a later continuation
    const dirty = io(scripted([]).t, { gitHead: () => ({ sha: 'abc123', dirty: true }) });
    const b = await runExtract({ ...OPTS, continueRun: true }, dirty);
    expect(b.ok).toBe(false);
    if (!b.ok) expect(b.message).toMatch(/^REFUSED: this continuation runs on a working tree with uncommitted changes/);
    expect(dirty.client.callsUsed).toBe(0);
    // A paused run whose FIRST invocation was dirty (written by an older build) refuses a clean continuation at the same sha.
    fresh(); await pausedRun();
    const runPath = path.join(dir, 'out', 'run.json');
    const st = JSON.parse(fs.readFileSync(runPath, 'utf8')); st.invocations[0].gitDirty = true; fs.writeFileSync(runPath, JSON.stringify(st));
    const clean = io(scripted([]).t);
    const c = await runExtract({ ...OPTS, continueRun: true }, clean);
    expect(c.ok).toBe(false);
    if (!c.ok) expect(c.message).toMatch(/^REFUSED: the paused run started on a working tree with uncommitted changes \(HEAD abc123\)/);
    expect(clean.client.callsUsed).toBe(0);
  });

  // MUTATION: delete the fresh-run dirty refusal and the run proceeds to its first transport call.
  it('a fresh run on a dirty tree refuses before any call (Langston row 107 Step 9 on 90a75ce8d)', async () => {
    fresh();
    const dirty = io(scripted([]).t, { gitHead: () => ({ sha: 'abc123', dirty: true }) });
    const r = await runExtract(OPTS, dirty);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/^REFUSED: this run would start on a working tree with uncommitted changes \(HEAD abc123\)/);
    expect(dirty.client.callsUsed).toBe(0);
  });

  // MUTATION: leave the bar bound out of the stamps and a continuation silently re-states it.
  it('a continuation with a different bar bound refuses (Langston r4 minor: the bound is stamped)', async () => {
    await pausedRun();
    const x = io(scripted([]).t);
    const r = await runExtract({ ...OPTS, continueRun: true, maxBarRows: 2000 }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/does not match the paused run on maxBarRows/);
    expect(x.client.callsUsed).toBe(0);
  });

  it('a continuation across a deploy inside the window refuses: the build boundary moved', async () => {
    await pausedRun();
    const later = `beef456 HEAD@{2026-12-15 06:00:00 +0000}: reset: moving to beef456000000000000000000000000000000000\n${REFLOG}`;
    const x = io(scripted([]).t, { readReflog: async () => later });
    const r = await runExtract({ ...OPTS, continueRun: true }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/does not match the paused run on buildSha, window/);
    expect(x.client.callsUsed).toBe(0);
  });

  // MUTATION: skip the floor comparison at the slot start and this continuation finishes on a floor that moved.
  it('a continuation whose slot-start keep floor differs from the first reading refuses', async () => {
    const { results } = await pausedRun();
    const x = io(scripted([horizon(30, 250), ...results.slice(6)]).t);
    const r = await runExtract({ ...OPTS, continueRun: true }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/at the start of invocation 2: REFUSED: the stored-bar table's keep floor changed \(first reading 240, now 250\)/);
    expect(x.client.callsUsed).toBe(1);
  });

  // MUTATION: skip the slot horizon read and this continuation finishes on a horizon that moved.
  it('a continuation whose slot-start horizon differs from the first reading refuses', async () => {
    const { results } = await pausedRun();
    const x = io(scripted([horizon(29), ...results.slice(6)]).t);
    const r = await runExtract({ ...OPTS, continueRun: true }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/at the start of invocation 2: .*hot horizon changed/);
    expect(x.client.callsUsed).toBe(1);
  });

  it('a continuation refuses a changed completed file, then a refused run, then a directory with no run', async () => {
    await pausedRun();
    fs.appendFileSync(out('calls/count-2026-12-11T000000Z.csv'), 'x');
    const a = await runExtract({ ...OPTS, continueRun: true }, io(scripted([]).t));
    expect(a.ok).toBe(false);
    if (!a.ok) expect(a.message).toMatch(/count-2026-12-11T000000Z.csv, recorded as completed, is missing or changed on disk/);
    const b = await runExtract({ ...OPTS, continueRun: true }, io(scripted([]).t));
    expect(b.ok).toBe(false);
    if (!b.ok) expect(b.message).toMatch(/a refused run is rerun whole into a new directory/);
    const c = await runExtract({ ...OPTS, continueRun: true }, io(scripted([]).t, {}, 'never'));
    expect(c.ok).toBe(false);
    if (!c.ok) expect(c.message).toMatch(/holds no run.json/);
  });

  // MUTATION: judge stop-by before the gap sleep (r4) and a fourth call starts 60 s later than the check allowed.
  it('stop-by is judged after the gap sleep, so the sleep cannot carry a call past the slot end', async () => {
    let clock = NOW;
    const x = io(scripted(happy()).t, { nowMs: () => clock, sleep: async (ms: number) => { clock += ms; } });
    const r = await runExtract({ ...OPTS, gapMs: 60_000, stopByMs: NOW + STOP_BY_HEADROOM_MS + 150_000 }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.paused).toBe(true); expect(r.message).toMatch(/PAUSED before count:2026-12-11T00:00:00Z/); }
    expect(x.client.callsUsed).toBe(3);
  });

  it('the slot headroom covers dt-sql\'s whole call wall, not one statement', () => {
    expect(STOP_BY_HEADROOM_MS).toBe(DT_SQL_CALL_TIMEOUT_S * 1000 + 15_000);
    expect(STOP_BY_HEADROOM_MS).toBeGreaterThan(CALL_STATEMENT_BUDGET_S * 1000 + 60_000);
  });

  it('a stop-by that leaves no room before the first two reads refuses rather than pausing', async () => {
    const x = io(scripted(happy()).t);
    const r = await runExtract({ ...OPTS, stopByMs: NOW + STOP_BY_HEADROOM_MS - 1 }, x);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.paused).not.toBe(true); expect(r.message).toMatch(/a run pauses only after its first two reads are recorded/); }
    expect(x.client.callsUsed).toBe(0);
  });
});

describe('the bar ceiling and the partition bound', () => {
  it('ceiling = symbols × (pre-window bars + ceil(window days) × 96)', () => {
    expect(barCeiling(3, '2026-12-10T00:00:00Z', '2026-12-11T06:00:00Z')).toEqual({ symbols: 3, windowDays: 2, preWindowBars: 240, barsPerDay: 96, rows: 3 * (240 + 2 * 96) });
    expect(barCeiling(3, '2026-12-10T00:00:00Z', '2026-12-11T06:00:00Z', 10).rows).toBe(3 * (10 + 2 * 96));
    expect(PRE_WINDOW_BARS).toBe(MAX_BARS);
  });
  it('preWindowSummary counts only bars before the window start, per symbol, and names the short symbols', () => {
    const from = '2026-12-10T00:00:00Z';
    const at = (iso: string) => Date.parse(iso);
    const rows = [
      { symbol: 'A', timestamp: at('2026-12-09T23:45:00Z') }, { symbol: 'A', timestamp: at('2026-12-05T14:30:00Z') },
      { symbol: 'B', timestamp: at('2026-12-09T20:00:00Z') }, { symbol: 'B', timestamp: at('2026-12-08T20:00:00Z') },
      { symbol: 'B', timestamp: at(from) }, { symbol: 'A', timestamp: at('2026-12-11T00:00:00Z') },
    ];
    const s = preWindowSummary(rows, ['A', 'B', 'C'], from, 2);
    expect(s).toEqual({ preWindowBars: 2, earliestIso: '2026-12-05T14:30:00.000Z', spanMs: at(from) - at('2026-12-05T14:30:00Z'), full: 2,
      short: [{ symbol: 'C', stored: 0, earliestIso: null }],
      oldest: [{ symbol: 'A', stored: 2, earliestIso: '2026-12-05T14:30:00.000Z' }, { symbol: 'B', stored: 2, earliestIso: '2026-12-08T20:00:00.000Z' }],
      pastHorizonStart: null });
    expect(preWindowSummary([], ['A'], from, 2)).toEqual({ preWindowBars: 2, earliestIso: null, spanMs: 0, full: 0, short: [{ symbol: 'A', stored: 0, earliestIso: null }], oldest: [], pastHorizonStart: null });
    // The furthest-reaching symbols are named whether full or short (Langston minor 1); a horizon start counts those past it.
    const h = preWindowSummary(rows, ['A', 'B', 'C'], from, 2, at('2026-12-07T00:00:00Z'));
    expect(h.pastHorizonStart).toEqual({ horizonStartIso: '2026-12-07T00:00:00.000Z', symbols: 1 });
    const many = Array.from({ length: 7 }, (_, i) => ({ symbol: `S${i}`, timestamp: at('2026-12-09T00:00:00Z') - i * 900_000 }));
    expect(preWindowSummary(many, many.map((m) => m.symbol), from, 1).oldest.map((o) => o.symbol)).toEqual(['S6', 'S5', 'S4', 'S3', 'S2']);
  });
  it('preWindowSummary refuses a symbol over its limit, a bar for an unsampled symbol, and an unreadable timestamp', () => {
    const from = '2026-12-10T00:00:00Z';
    const t = Date.parse('2026-12-09T00:00:00Z');
    expect(() => preWindowSummary([{ symbol: 'A', timestamp: t }, { symbol: 'A', timestamp: t - 900_000 }], ['A'], from, 1)).toThrow(/over the per-symbol limit 1/);
    expect(() => preWindowSummary([{ symbol: 'Z', timestamp: t }], ['A'], from, 1)).toThrow(/not a sampled symbol/);
    expect(() => preWindowSummary([{ symbol: 'A', timestamp: 'x' }], ['A'], from, 1)).toThrow(/unreadable timestamp/);
  });
  it('reads a printed range bound with its offset; DEFAULT is reported; a bound with no offset, or reversed, refuses', () => {
    expect(parsePartitionBound("FOR VALUES FROM ('2026-12-04 00:00:00+00') TO ('2026-12-05 00:00:00+00')"))
      .toEqual({ fromMs: Date.parse('2026-12-04T00:00:00Z'), toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound("FOR VALUES FROM ('2026-12-04 02:00:00+02') TO ('2026-12-05 02:00:00+02')"))
      .toEqual({ fromMs: Date.parse('2026-12-04T00:00:00Z'), toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound('DEFAULT')).toBe('default');
    // Postgres prints the open ends as bare keywords; they parse as unbounded, not as a refusal (gate 2 call-out).
    expect(parsePartitionBound("FOR VALUES FROM (MINVALUE) TO ('2026-12-05 00:00:00+00')"))
      .toEqual({ fromMs: Number.NEGATIVE_INFINITY, toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound("FOR VALUES FROM ('2026-12-04 00:00:00+00') TO (MAXVALUE)"))
      .toEqual({ fromMs: Date.parse('2026-12-04T00:00:00Z'), toMs: Number.POSITIVE_INFINITY });
    expect(partitionGap([{ parent: 'signal_eval_archive', child: 'p_all', bound: 'FOR VALUES FROM (MINVALUE) TO (MAXVALUE)' }],
      ['signal_eval_archive'], Date.parse('2026-12-01T00:00:00Z'), Date.parse('2026-12-02T00:00:00Z'))).toBeNull();
    expect(() => parsePartitionBound("FOR VALUES FROM ('2026-12-04 00:00:00') TO ('2026-12-05 00:00:00')")).toThrow(/no time zone offset/);
    expect(() => parsePartitionBound("FOR VALUES FROM ('2026-12-05 00:00:00+00') TO ('2026-12-04 00:00:00+00')")).toThrow(/empty or reversed/);
    expect(() => parsePartitionBound("FOR VALUES IN ('a')")).toThrow(/not a one-column range/);
  });
  it('a DEFAULT partition is not coverage; overlapping or monthly ranges chain', () => {
    const rows = [
      { parent: 'signal_eval_archive', child: 'd', bound: 'DEFAULT' },
      { parent: 'signal_eval_archive', child: 'm', bound: "FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00')" },
    ];
    expect(partitionGap(rows, ['signal_eval_archive'], Date.parse('2026-12-02T00:00:00Z'), Date.parse('2026-12-31T00:00:00Z'))).toBeNull();
    expect(partitionGap(rows.slice(0, 1), ['signal_eval_archive'], Date.parse('2026-12-02T00:00:00Z'), Date.parse('2026-12-03T00:00:00Z'))).toMatch(/no partition covers/);
  });
});
