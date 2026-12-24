/**
 * T-W20C-SCALAR-LEG (row 107) — the extract driver on a scripted dt-sql transport. No staging, no database.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { DtSqlClient, csvBlocks, csvRecords, parseCsv, type DtSqlTransport } from '../../scripts/w20c/dt-sql-client';
import {
  BAR_WARMUP_MS, PARTITIONED_TABLES, RESTART_GAP_MIN_MS, SAMPLE_MAX_ROWS, barCeiling, checkSampleAgainstPrediction, isoSeconds,
  checkSampleSlices, orderSampleRecords, parsePartitionBound, parseSliceCounts, partitionGap, predictDraw, readSlicedCall, revisionCoverage,
  runExtract, snapUpToBar, sumSliceCounts, sumSliceCoverage, toSnapshotRows,
  type ExtractIo, type ExtractOptions,
} from '../../scripts/w20c/extract';
import { DT_SQL_LIMITS } from '../../scripts/w20c/dt-sql-client';
import { COUNT_HEADER, COVERAGE_HEADER, SAMPLE_HEADER, daySlices, sampleSql, sliceTimeoutSeconds, type Slice } from '../../scripts/w20c/extract-sql';
import { MAX_BARS, XSTOCK_BAR_INTERVAL_MS } from '../../scripts/w20c/bar-limits';

const OK_STATUS = { code: 0, stdout: 'OK — not locked\n', stderr: '' };
const DAY = 86_400_000;
const NOW = Date.parse('2026-12-23T12:00:00Z');
const RESET = '2026-12-07 08:39:17 +0000';
const REFLOG = `bf656884c HEAD@{${RESET}}: reset: moving to bf656884c0000000000000000000000000000000\n1111111 HEAD@{2026-12-01 10:00:00 +0000}: reset: moving to 1111111000000000000000000000000000000000\n`;

function csv(header: string[], rows: Array<Array<string | number>>): string {
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n') + '\n';
}
const horizon = (days = 30) => csv(['constant_name', 'value'], ['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive', 'xstock_spot_ohlc_15m_snapshot'].map((t) => [`${t}.hot_retention_days`, days]));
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
/** Row 107 r3: a sliced call's output — the statement-timeout block, then one block per slice (the PostgreSQL client prints each). */
function sliced(header: readonly string[], slices: Slice[], perSlice: (s: Slice, i: number) => Array<Array<string | number>>): string {
  const head = csv(['statement_timeout'], [[`${sliceTimeoutSeconds(slices.length)}s`]]);
  return head + slices.map((s, i) => csv([...header], perSlice(s, i))).join('');
}
/** Each cell's rows spread over the slices in time order: slice i holds floor(n / k), the first n % k slices one more. */
function spread(n: number, k: number): number[] {
  return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
}
function counts(cells: Array<[string, string, number]>, win: [string, string] = WIN): string {
  const slices = daySlices(...win);
  return sliced(COUNT_HEADER, slices, (s, i) => {
    const rows: Array<Array<string | number>> = cells.map(([arm, lane, n]) => [s.fromIso, arm, lane, spread(n, slices.length)[i]]).filter((r) => r[3] !== 0);
    return [...rows, [s.fromIso, '*', '*', rows.reduce((a, r) => a + (r[3] as number), 0)]];
  });
}
function sampleFor(cells: Array<[string, string, number]>, target: number, drop = 0, win: [string, string] = WIN): string {
  const slices = daySlices(...win);
  const blocks: Array<Array<Array<string | number>>> = slices.map(() => []);
  let id = 1;
  for (const [arm, lane, n] of cells) {
    // Both clauses of sampleSql's keep predicate (Langston gate 2 BLOCKER-1): the modulo AND the rank cap, over whole-window ranks.
    const stride = Math.max(1, Math.trunc(n / target));
    const per = spread(n, slices.length);
    let rk = 0;
    per.forEach((sn, i) => {
      for (let j = 0; j < sn; j++) {
        rk++;
        if ((rk - 1) % stride === 0 && rk <= stride * target) {
          const row: Array<string | number> = SAMPLE_HEADER.map(() => '');
          const put = (k: string, v: string | number) => { row[SAMPLE_HEADER.indexOf(k as typeof SAMPLE_HEADER[number])] = v; };
          put('slice_from', slices[i].fromIso); put('slice_n', sn); put('arm', arm); put('lane', lane); put('cell_n', n); put('rk', rk);
          put('archive_id', id++); put('symbol', rk % 2 ? 'AAPLx' : 'MSFTx');
          blocks[i].push(row);
        }
      }
    });
  }
  // The dropped rows come off the LAST slice that has any, so the count disagreement is the whole-window one.
  let left = drop;
  for (let i = blocks.length - 1; i >= 0 && left > 0; i--) while (left > 0 && blocks[i].length > 0) { blocks[i].pop(); left--; }
  return sliced(SAMPLE_HEADER, slices, (_s, i) => blocks[i]);
}
function coverageFor(win: [string, string] = WIN): string {
  const slices = daySlices(...win);
  return sliced(COVERAGE_HEADER, slices, (s, i) => (i === 0 ? [[s.fromIso, 'fired', 'vts', 120, 110], [s.fromIso, '*', '*', 120, 110]] : [[s.fromIso, '*', '*', 0, 0]]));
}
const BARS = csv(['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume'], [['AAPLx', 1, 1, 1, 1, 1, 1], ['MSFTx', 1, 1, 1, 1, 1, 1]]);
const SETTINGS = csv(['module_name', 'exchange', 'asset_class', 'strategy', 'regime', 'constant_name', 'value', 'updated_at', 'updated_by'],
  [['strategy.vwap_pullback', '*', 'xstock_spot', '*', '*', 'min_rr', '"1.5"', '2026-12-01 00:00:00+00', 'kyle']]);

function scripted(results: string[], codes: Record<number, number> = {}) {
  const sent: Array<string | null> = [];
  let i = 0;
  const t: DtSqlTransport = {
    async run(args, stdin) {
      if (args[0] === '--status') return OK_STATUS;
      const at = i++;
      sent.push(stdin);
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

const CELLS: Array<[string, string, number]> = [['fired', 'vts', 120], ['no_fire', 'vts', 50]];
const OPTS: ExtractOptions = {
  spec: { fromIso: '2026-12-10T00:00:00Z', toIso: '2026-12-20T00:00:00Z', assetClass: 'xstock_spot', strategies: ['vwap_pullback'], perCellTarget: 40 },
  restartGapMs: 900_000,
};
function io(t: DtSqlTransport, over: Partial<ExtractIo> = {}): ExtractIo {
  return {
    client: new DtSqlClient(t), readReflog: async () => REFLOG, gitHead: () => ({ sha: 'abc123', dirty: false }),
    nowMs: () => NOW, outDir: path.join(dir, 'out'), ...over,
  };
}
const happy = (drop = 0, after = horizon(), parts = PARTS, win: [string, string] = WIN) => [horizon(), parts, counts(CELLS, win), sampleFor(CELLS, 40, drop, win), BARS, coverageFor(win), SETTINGS, after];
const out = (name: string) => path.join(dir, 'out', name);

describe('the draw prediction matches the sample SQL\'s keep predicate — both clauses', () => {
  // The oracle is sampleSql's predicate read off the SQL TEXT, not a paraphrase of the predictor: the test fails if the
  // SQL's strideWhere stops carrying either clause, and fails against a predictor that models the modulo clause alone
  // (gate-2 mutation: the old predictor disagreed on 251 of these 404 pairs).
  const sampleText = sampleSql({ fromIso: WIN[0], toIso: WIN[1], assetClass: 'xstock_spot', strategies: ['vwap_pullback'], perCellTarget: 40 },
    daySlices(...WIN), [{ sliceFromIso: WIN[0], arm: 'fired', lane: 'vts', n: 3 }]);
  it('the SQL keeps exactly the two clauses this oracle simulates', () => {
    expect(sampleText).toContain('(rk - 1) % GREATEST(1, cell_n / 40) = 0');
    expect(sampleText).toContain('rk <= GREATEST(1, cell_n / 40) * 40');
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
  it('eight calls in order inside a budget of nine; writes every file with its sha256; bounds the window to one build', async () => {
    const { t, sent } = scripted(happy());
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.manifest.calls).toBe(8);
    expect(DT_SQL_LIMITS.maxQueryCalls).toBe(9);
    // Both fixture cells sit at or above the target of 40 (120 and 50), so each draws exactly 40 and NEITHER cell's row
    // count can catch a move; the manifest says so rather than reading the equality as a passed control (gate 2).
    expect(r.manifest.predictedTotal).toBe(80);
    // The fixture bars carry no revision columns, so none of them can explain a mismatch.
    expect(r.manifest.revisionCoverage).toMatchObject({ barRows: 2, readObservedNonNull: 0, share: 0 });
    expect(r.manifest.drawControl).toMatchObject({ countLegDiscriminatingCells: 0, cells: 2 });
    expect((r.manifest.drawControl as { note: string }).note).toMatch(/per-row cell_n equality/);
    expect((r.manifest.callLog as string[]).filter((l) => l.includes(' attempt=')).map((l) => l.split(' ')[0]))
      .toEqual(['horizon-before', 'partition-coverage', 'cell-count', 'sample', 'bars', 'coverage', 'settings-snapshot', 'horizon-after']);
    for (const f of ['sample.csv', 'bars.csv', 'snapshot.json', 'counts.csv', 'coverage.csv', 'partitions.csv', 'manifest.json', 'prediction.json']) expect(fs.existsSync(out(f))).toBe(true);
    const sha = r.manifest.sha256 as Record<string, string>;
    const { createHash } = await import('crypto');
    expect(sha['sample.csv']).toBe(createHash('sha256').update(fs.readFileSync(out('sample.csv'), 'utf8')).digest('hex'));
    expect((r.manifest.build as { sha: string }).sha).toBe('bf656884c0000000000000000000000000000000');
    expect((r.manifest.window as { fromIso: string }).fromIso).toBe('2026-12-10T00:00:00Z');
    expect(sent[1]).toContain('pg_inherits');
    expect(sent[2]).toContain("'2026-12-10T00:00:00Z'::timestamptz");
    expect(sent[4]).toContain(`'${isoSeconds(Date.parse('2026-12-10T00:00:00Z') - BAR_WARMUP_MS, 'down')}'::timestamptz`);
    expect(sent[4]).toContain("'AAPLx', 'MSFTx'");
    expect(r.manifest.barCeiling).toMatchObject({ symbols: 2, windowDays: 10, warmupDays: 3, barsPerDay: 96, rows: 2 * 13 * 96, statedBound: null, observed: 2 });
    expect(r.manifest.restartGap).toMatchObject({ ms: 900_000, minimumMs: RESTART_GAP_MIN_MS });
    expect(BAR_WARMUP_MS).toBe(MAX_BARS * XSTOCK_BAR_INTERVAL_MS);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(false);
  });

  it('the settings rows land in the cache\'s shape with the value parsed from jsonb text', async () => {
    const rows = toSnapshotRows([{ module_name: 'm', exchange: '*', asset_class: 'xstock_spot', strategy: '*', regime: '*', constant_name: 'k', value: '{"a":1}', updated_at: 'x', updated_by: null }]);
    expect(rows[0]).toMatchObject({ moduleName: 'm', assetClass: 'xstock_spot', constantName: 'k', value: { a: 1 }, updatedBy: null });
    expect(() => toSnapshotRows([{ module_name: 'm', exchange: '*', asset_class: '*', strategy: '*', regime: '*', constant_name: 'k', value: 'not json', updated_at: null, updated_by: null }])).toThrow(/not JSON/);
    expect(() => toSnapshotRows([{ module_name: null, exchange: '*', asset_class: '*', strategy: '*', regime: '*', constant_name: 'k', value: '1', updated_at: null, updated_by: null }])).toThrow(/module_name is null/);
  });

  it('a window that a deploy crosses keeps only the build serving its end (from that deploy + the restart gap); one with no deploy before it refuses before any dt-sql call', async () => {
    const later = `cafe123 HEAD@{2026-12-15 06:00:00 +0000}: reset: moving to cafe123000000000000000000000000000000000\n${REFLOG}`;
    const a = scripted(happy(0, horizon(), PARTS, ['2026-12-15T06:15:00Z', WIN[1]]));
    const r = await runExtract(OPTS, io(a.t, { readReflog: async () => later }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.window).toMatchObject({ fromIso: '2026-12-15T06:15:00Z', toIso: '2026-12-20T00:00:00Z', afterGapIso: '2026-12-15T06:15:00.000Z' });
    if (r.ok) expect((r.manifest.build as { sha: string }).sha).toBe('cafe123000000000000000000000000000000000');

    const b = scripted(happy());
    fs.rmSync(path.join(dir, 'out'), { recursive: true });
    const client = new DtSqlClient(b.t);
    const r2 = await runExtract(OPTS, io(b.t, { client, readReflog: async () => '' }));
    expect(r2.ok).toBe(false);
    expect(client.callsUsed).toBe(0);
  });

  it('refuses with no data files when the population moves between the count and the sample', async () => {
    const { t } = scripted(happy(1));
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/population moved.*predicted \d+ rows/);
    expect(fs.existsSync(out('prediction.json'))).toBe(true);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(true);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  it('refuses with no data files when the hot horizon changes during the run', async () => {
    const { t } = scripted(happy(0, horizon(29)));
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/hot horizon changed/);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
    expect(fs.existsSync(out('manifest.json'))).toBe(false);
  });

  it('refuses before the count when the window plus its bar warm-up is older than the horizon', async () => {
    const { t } = scripted(happy());
    const client = new DtSqlClient(t);
    const r = await runExtract(OPTS, io(t, { client, nowMs: () => Date.parse('2026-12-10T00:00:00Z') + 30 * DAY - BAR_WARMUP_MS + 60_000 }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/older than the hot horizon/);
    expect(client.callsUsed).toBe(1);
  });

  it('refuses after the count when the predicted draw is over the sample bound, keeping the prediction', async () => {
    const big: Array<[string, string, number]> = [['fired', 'vts', SAMPLE_MAX_ROWS + 1]];
    const { t } = scripted([horizon(), PARTS, counts(big)]);
    const r = await runExtract({ ...OPTS, spec: { ...OPTS.spec, perCellTarget: SAMPLE_MAX_ROWS + 1 } }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/over the 5000-row sample bound/);
    expect(JSON.parse(fs.readFileSync(out('prediction.json'), 'utf8')).predictedTotal).toBe(SAMPLE_MAX_ROWS + 1);
  });

  it('refuses when the bar read is over a tighter stated bound, printing the ceiling and the observed count', async () => {
    const { t } = scripted(happy());
    const r = await runExtract({ ...OPTS, maxBarRows: 1 }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/returned 2 rows, over the bound of 1 \(computed ceiling 2496 = 2 symbols × \(10 \+ 3 days\) × 96; stated bound 1\)/);
  });

  it('refuses when the bar read is over the computed ceiling with no stated bound', async () => {
    const many = csv(['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume'], Array.from({ length: 2 * 13 * 96 + 1 }, (_, i) => ['AAPLx', i, 1, 1, 1, 1, 1]));
    const h = happy();
    h[4] = many;
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/returned 2497 rows, over the bound of 2496 \(computed ceiling 2496/);
  });

  it('a stated bar bound above the computed ceiling refuses before the bar read: it may tighten, never loosen', async () => {
    const { t } = scripted(happy());
    const client = new DtSqlClient(t);
    const r = await runExtract({ ...OPTS, maxBarRows: 2 * 13 * 96 + 1 }, io(t, { client }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/stated bar bound 2497 is above the computed ceiling 2496/);
    expect(client.callsUsed).toBe(4);
  });

  it('a restart gap shorter than one 15-minute bar refuses before any call', async () => {
    const { t } = scripted(happy());
    const client = new DtSqlClient(t);
    const r = await runExtract({ ...OPTS, restartGapMs: RESTART_GAP_MIN_MS - 1 }, io(t, { client }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/at least one 15-minute bar \(900000\)/);
    expect(client.callsUsed).toBe(0);
  });

  it('a window start off the bar grid moves forward to the next boundary (a 06:00Z deploy gives 06:15:00Z)', async () => {
    const off = `cafe123 HEAD@{2026-12-15 06:03:41 +0000}: reset: moving to cafe123000000000000000000000000000000000\n${REFLOG}`;
    const { t } = scripted(happy(0, horizon(), PARTS, ['2026-12-15T06:30:00Z', WIN[1]]));
    const r = await runExtract(OPTS, io(t, { readReflog: async () => off }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.window).toMatchObject({ fromIso: '2026-12-15T06:30:00Z', afterGapIso: '2026-12-15T06:18:41.000Z' });
    expect(snapUpToBar(Date.parse('2026-12-15T06:15:00Z'))).toBe(Date.parse('2026-12-15T06:15:00Z'));
    expect(snapUpToBar(Date.parse('2026-12-15T06:15:00.001Z'))).toBe(Date.parse('2026-12-15T06:30:00Z'));
  });

  it('a partition gap inside the window plus its warm-up refuses before the count; an empty covered partition would pass', async () => {
    const { t } = scripted(happy(0, horizon(), partitions('2026-12-05', '2026-12-21', ['pair_scan_archive:2026-12-12'])));
    const client = new DtSqlClient(t);
    const r = await runExtract(OPTS, io(t, { client }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/pair_scan_archive: no partition covers 2026-12-12T00:00:00.000Z/);
    expect(client.callsUsed).toBe(2);
    const g = partitionGap([], PARTITIONED_TABLES, 0, 1);
    expect(g).toMatch(/signal_eval_archive: no partition covers.*0 range partitions read/);
  });

  it('a second BUSY spends the ninth call: the run ends with a named budget refusal, no data files, exit-1 shape', async () => {
    const results = happy();
    let i = 0;
    let busy = 0;
    const t: DtSqlTransport = {
      async run(args) {
        if (args[0] === '--status') return OK_STATUS;
        const at = i++;
        if ((at === 3 || at === 5) && busy < 2) { busy++; i--; return { code: 5, stdout: '', stderr: 'dt-sql: BUSY — another read holds the lock' }; }
        return { code: 0, stdout: results[at], stderr: '' };
      },
      async sleep() { /* none */ },
    };
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/CALL BUDGET SPENT — no extract; rerun whole into a new directory/);
    expect(fs.existsSync(out('REFUSED.txt'))).toBe(true);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
    expect(fs.existsSync(out('manifest.json'))).toBe(false);
  });

  it('never writes into a non-empty directory, and never reads a window that ends after the run started', async () => {
    fs.mkdirSync(path.join(dir, 'out'));
    fs.writeFileSync(out('keep.txt'), 'x');
    const a = scripted(happy());
    const r = await runExtract(OPTS, io(a.t));
    expect(r.ok).toBe(false);
    expect(fs.readdirSync(path.join(dir, 'out'))).toEqual(['keep.txt']);

    fs.rmSync(path.join(dir, 'out'), { recursive: true });
    const b = scripted(happy());
    const client = new DtSqlClient(b.t);
    const r2 = await runExtract(OPTS, io(b.t, { client, nowMs: () => Date.parse('2026-12-19T00:00:00Z') }));
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.message).toMatch(/not yet fixed/);
    expect(client.callsUsed).toBe(0);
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

describe('Step 9 r3 — reading a sliced call back', () => {
  const S2 = daySlices('2026-12-10T00:00:00Z', '2026-12-12T00:00:00Z');
  const t2 = sliceTimeoutSeconds(2);

  // MUTATION: stop skipping the blank record and the blank-line form fails.
  it('blocks split on the expected headers whether the PostgreSQL client prints a header, nothing, or a blank line for an empty result', () => {
    const withHeader = `statement_timeout\n${t2}s\nslice_from,arm,lane,dedup_n\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n`;
    const noHeader = `statement_timeout\n${t2}s\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n`;
    const blankLines = `statement_timeout\n${t2}s\n\nslice_from,arm,lane,dedup_n\n2026-12-10T00:00:00Z,*,*,0\n\nslice_from,arm,lane,dedup_n\n2026-12-11T00:00:00Z,*,*,0\n`;
    expect(csvBlocks(withHeader, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 0, 1]);
    expect(csvBlocks(noHeader, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 1]);
    expect(csvBlocks(blankLines, [['statement_timeout'], COUNT_HEADER]).map((b) => b.rows.length)).toEqual([1, 1, 1]);
    expect(() => csvBlocks('x,y\n1,2\n', [COUNT_HEADER])).toThrow(/before any expected header/);
    // The raw text survives a quoted field that holds a comma, a quote and a newline.
    expect(csvRecords('a,"b,""c""\nd"\n').map((r) => r.raw)).toEqual(['a,"b,""c""\nd"']);
    // parseCsv is unchanged in behaviour: header row, NULL for an unquoted empty field, a quoted empty is ''.
    expect(parseCsv('a,b\n,""\n')).toEqual([{ a: null, b: '' }]);
  });

  it('a call that did not set its limit, or set another, refuses', () => {
    expect(() => readSlicedCall('cell-count', 'slice_from,arm,lane,dedup_n\n2026-12-10T00:00:00Z,*,*,0\n', COUNT_HEADER, t2)).toThrow(/did not start with its statement-timeout row/);
    expect(t2).toBe(60);
    expect(() => readSlicedCall('cell-count', 'statement_timeout\n21s\n', COUNT_HEADER, t2)).toThrow(/read back as \["21s"\], expected 60s/);
    expect(() => readSlicedCall('cell-count', `statement_timeout\n${t2}s\nstatement_timeout\n${t2}s\n`, COUNT_HEADER, t2)).toThrow(/second statement-timeout block/);
    expect(() => readSlicedCall('cell-count', `statement_timeout\n${t2 + 1}s\n`, COUNT_HEADER, t2)).toThrow(/expected/);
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

  it('a sample row whose slice size differs from the count, or that sits in a cell the count gave no rows that day, is a disagreement', () => {
    const cells = [{ sliceFromIso: S2[0].fromIso, arm: 'fired', lane: 'vts', n: 5 }];
    expect(checkSampleSlices([{ slice_from: S2[0].fromIso, slice_n: '5', arm: 'fired', lane: 'vts', archive_id: '1' }], S2, cells)).toBeNull();
    expect(checkSampleSlices([{ slice_from: S2[0].fromIso, slice_n: '6', arm: 'fired', lane: 'vts', archive_id: '1' }], S2, cells)).toMatch(/carries slice_n 6; the count reported 5/);
    expect(checkSampleSlices([{ slice_from: S2[1].fromIso, slice_n: '1', arm: 'fired', lane: 'vts', archive_id: '2' }], S2, cells)).toMatch(/where the count reported no rows/);
    expect(checkSampleSlices([{ slice_from: '2026-12-25T00:00:00Z', slice_n: '1', arm: 'fired', lane: 'vts', archive_id: '3' }], S2, cells)).toMatch(/not a slice/);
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

  it('end to end: a slice-size disagreement refuses the run with no sample file written', async () => {
    const h = happy();
    const bad = h[3].split('\n');
    const at = bad.findIndex((l) => l.startsWith('2026-12-10T00:00:00Z,12,fired,vts'));
    expect(at).toBeGreaterThan(0);
    bad[at] = `2026-12-10T00:00:00Z,13,${bad[at].slice('2026-12-10T00:00:00Z,12,'.length)}`;
    h[3] = bad.join('\n');
    const { t } = scripted(h);
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/population moved.*carries slice_n 13; the count reported 12 for fired\/vts on 2026-12-10T00:00:00Z/);
    expect(fs.existsSync(out('sample.csv'))).toBe(false);
  });

  it('end to end: the files written are single-header, the sample in whole-window order, the manifest carrying the slices', async () => {
    const { t } = scripted(happy());
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const sampleRows = parseCsv(fs.readFileSync(out('sample.csv'), 'utf8'));
    expect(sampleRows).toHaveLength(80);
    expect(sampleRows.map((x) => `${x.arm}/${x.lane}`)).toEqual([...Array(40).fill('fired/vts'), ...Array(40).fill('no_fire/vts')]);
    const firedRk = sampleRows.filter((x) => x.arm === 'fired').map((x) => Number(x.rk));
    expect(firedRk).toEqual([...firedRk].sort((a, b) => a - b));
    expect(fs.readFileSync(out('counts.csv'), 'utf8').match(/^slice_from,arm,lane,dedup_n$/gm)).toHaveLength(1);
    expect(r.manifest.counts).toEqual([{ arm: 'fired', lane: 'vts', n: 120 }, { arm: 'no_fire', lane: 'vts', n: 50 }]);
    expect(r.manifest.coverage).toEqual([{ arm: 'fired', lane: 'vts', base_n: 120, covered_n: 110 }]);
    expect(r.manifest.slices).toMatchObject({ count: 10, statementTimeoutSeconds: 24 });
  });
});

describe('the bar ceiling and the partition bound', () => {
  it('ceiling = symbols × (ceil(window days) + ceil(warm-up days)) × 96', () => {
    expect(barCeiling(3, '2026-12-10T00:00:00Z', '2026-12-11T06:00:00Z')).toEqual({ symbols: 3, windowDays: 2, warmupDays: 3, barsPerDay: 96, rows: 3 * 5 * 96 });
    expect(Math.ceil(BAR_WARMUP_MS / DAY)).toBe(3);
  });
  it('reads a printed range bound with its offset; DEFAULT is reported; a bound with no offset, or reversed, refuses', () => {
    expect(parsePartitionBound("FOR VALUES FROM ('2026-12-04 00:00:00+00') TO ('2026-12-05 00:00:00+00')"))
      .toEqual({ fromMs: Date.parse('2026-12-04T00:00:00Z'), toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound("FOR VALUES FROM ('2026-12-04 02:00:00+02') TO ('2026-12-05 02:00:00+02')"))
      .toEqual({ fromMs: Date.parse('2026-12-04T00:00:00Z'), toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound('DEFAULT')).toBe('default');
    // Postgres prints the open ends as bare keywords; they parse as unbounded, not as a refusal (gate 2 call-out).
    expect(parsePartitionBound('FOR VALUES FROM (MINVALUE) TO (\'2026-12-05 00:00:00+00\')'))
      .toEqual({ fromMs: Number.NEGATIVE_INFINITY, toMs: Date.parse('2026-12-05T00:00:00Z') });
    expect(parsePartitionBound('FOR VALUES FROM (\'2026-12-04 00:00:00+00\') TO (MAXVALUE)'))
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
