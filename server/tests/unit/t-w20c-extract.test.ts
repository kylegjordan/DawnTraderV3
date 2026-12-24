/**
 * T-W20C-SCALAR-LEG (row 107) — the extract driver on a scripted dt-sql transport. No staging, no database.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { DtSqlClient, type DtSqlTransport } from '../../scripts/w20c/dt-sql-client';
import {
  BAR_WARMUP_MS, SAMPLE_MAX_ROWS, checkSampleAgainstPrediction, isoSeconds, predictDraw, runExtract, toSnapshotRows,
  type ExtractIo, type ExtractOptions,
} from '../../scripts/w20c/extract';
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
const counts = (cells: Array<[string, string, number]>) => csv(['arm', 'lane', 'dedup_n'], cells);
function sampleFor(cells: Array<[string, string, number]>, target: number, drop = 0): string {
  const rows: Array<Array<string | number>> = [];
  let id = 1;
  for (const [arm, lane, n] of cells) {
    const stride = Math.max(1, Math.floor(n / target));
    for (let rk = 1; rk <= n; rk++) if ((rk - 1) % stride === 0) rows.push([arm, lane, n, rk, id++, rk % 2 ? 'AAPLx' : 'MSFTx']);
  }
  return csv(['arm', 'lane', 'cell_n', 'rk', 'archive_id', 'symbol'], rows.slice(0, rows.length - drop));
}
const BARS = csv(['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume'], [['AAPLx', 1, 1, 1, 1, 1, 1], ['MSFTx', 1, 1, 1, 1, 1, 1]]);
const COVERAGE = csv(['arm', 'lane', 'base_n', 'covered_n'], [['fired', 'vts', 120, 110]]);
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
  restartGapMs: 600_000, maxBarRows: 10_000,
};
function io(t: DtSqlTransport, over: Partial<ExtractIo> = {}): ExtractIo {
  return {
    client: new DtSqlClient(t), readReflog: async () => REFLOG, gitHead: () => ({ sha: 'abc123', dirty: false }),
    nowMs: () => NOW, outDir: path.join(dir, 'out'), ...over,
  };
}
const happy = (drop = 0, after = horizon()) => [horizon(), counts(CELLS), sampleFor(CELLS, 40, drop), BARS, COVERAGE, SETTINGS, after];
const out = (name: string) => path.join(dir, 'out', name);

describe('the draw prediction matches the sample SQL\'s stride', () => {
  it('ceil(n / max(1, floor(n / target))) is the count of ranks the SQL keeps, for every n and target tried', () => {
    for (const target of [1, 7, 40, 400]) {
      for (let n = 0; n <= 1300; n += 13) {
        const stride = Math.max(1, Math.trunc(n / target)); // Postgres integer division truncates
        let kept = 0;
        for (let rk = 1; rk <= n; rk++) if ((rk - 1) % stride === 0) kept++;
        expect(predictDraw([{ arm: 'a', lane: 'l', n }], target)[0].predicted).toBe(kept);
      }
    }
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
  it('seven calls in order; writes every file with its sha256; bounds the window to one build', async () => {
    const { t, sent } = scripted(happy());
    const r = await runExtract(OPTS, io(t));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.manifest.calls).toBe(7);
    expect((r.manifest.callLog as string[]).filter((l) => l.includes(' attempt=')).map((l) => l.split(' ')[0]))
      .toEqual(['horizon-before', 'cell-count', 'sample', 'bars', 'coverage', 'settings-snapshot', 'horizon-after']);
    for (const f of ['sample.csv', 'bars.csv', 'snapshot.json', 'counts.csv', 'coverage.csv', 'manifest.json', 'prediction.json']) expect(fs.existsSync(out(f))).toBe(true);
    const sha = r.manifest.sha256 as Record<string, string>;
    const { createHash } = await import('crypto');
    expect(sha['sample.csv']).toBe(createHash('sha256').update(fs.readFileSync(out('sample.csv'), 'utf8')).digest('hex'));
    expect((r.manifest.build as { sha: string }).sha).toBe('bf656884c0000000000000000000000000000000');
    expect((r.manifest.window as { fromIso: string }).fromIso).toBe('2026-12-10T00:00:00Z');
    expect(sent[1]).toContain("'2026-12-10T00:00:00Z'::timestamptz");
    expect(sent[3]).toContain(`'${isoSeconds(Date.parse('2026-12-10T00:00:00Z') - BAR_WARMUP_MS, 'down')}'::timestamptz`);
    expect(sent[3]).toContain("'AAPLx', 'MSFTx'");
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
    const a = scripted(happy());
    const r = await runExtract(OPTS, io(a.t, { readReflog: async () => later }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.window).toMatchObject({ fromIso: '2026-12-15T06:10:00Z', toIso: '2026-12-20T00:00:00Z' });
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
    const { t } = scripted([horizon(), counts(big)]);
    const r = await runExtract({ ...OPTS, spec: { ...OPTS.spec, perCellTarget: SAMPLE_MAX_ROWS + 1 } }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/over the 5000-row sample bound/);
    expect(JSON.parse(fs.readFileSync(out('prediction.json'), 'utf8')).predictedTotal).toBe(SAMPLE_MAX_ROWS + 1);
  });

  it('refuses when the bar read is over the run\'s stated bound', async () => {
    const { t } = scripted(happy());
    const r = await runExtract({ ...OPTS, maxBarRows: 1 }, io(t));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/stated bound of 1/);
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
