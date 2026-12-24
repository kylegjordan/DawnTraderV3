/**
 * T-W20C-SCALAR-LEG (row 107) — the replay against the REAL engine. Runs only under `vitest.w20c.config.ts`.
 *
 * Always runs (no extract needed): the engine wiring refuses when the settings snapshot is absent, so a run can never
 * replay against settings it did not load.
 *
 * Runs only when `W20C_EXTRACT_DIR` names an extract directory (written by the extract step, which needs a PM slot):
 *   snapshot.json  the module_constants rows in force for the window (array of rows, the `module_constants` shape)
 *   sample.csv     the `sampleSql` output
 *   bars.csv       the `barsSql` output (symbol, timestamp ms, open, high, low, close, volume, then the revision columns;
 *                  read_observed_ms is used ONLY to explain a hash-mismatch — `explainMismatch`, gate 2 item 5)
 * and writes `results.json` beside them: every row outcome, per mode, the per-cell funnel (hash-match graded; mismatch
 * and absent beside it, never blended; the mismatch arm split by cause) and the perturbation control.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';

vi.mock('../../services/data-archive/pair-scan-archiver.js', async () => {
  const deps = await import('./real-deps');
  return { archivePairScan: (input: Record<string, unknown>) => { deps.capturedScans.push(input); } };
});

import { W20C_DB_TOUCHED, w20cDbTouchCount } from './throwing-db';
import { _seedModuleCacheForTests, clearModuleConstantsCache } from '../../services/module-constants-service';
import { parseCsv } from './dt-sql-client';
import { assembleBars, explainMismatch, funnel, parseSampleRow, perturbationMoved, replayRow, SCALAR_TO_INDICATOR, type AssemblyDrop, type MismatchCause, type ReplayMode, type RowOutcome, type ScalarName } from './replay';
import { prepareEngine, realReplayDeps, resolveXstockDbsSettings } from './real-deps';
import type { ReplayBar } from './hash-leg';

describe('W20C replay — engine wiring refuses without a snapshot', () => {
  it('the MCE first refresh cannot complete against an empty settings cache', async () => {
    clearModuleConstantsCache();
    await expect(prepareEngine()).rejects.toThrow(/first refresh did not complete/);
  });
  it('a touch the caller swallows is still counted (the per-row gate below relies on it)', async () => {
    const before = w20cDbTouchCount();
    const { db } = await import('../../db.js');
    try { (db as any).select(); } catch { /* swallowed, as the system-config read does */ }
    expect(w20cDbTouchCount()).toBe(before + 1);
  });
  it('the DBS settings read reaches the throwing database when unseeded', async () => {
    clearModuleConstantsCache();
    await expect(resolveXstockDbsSettings()).rejects.toThrow(W20C_DB_TOUCHED);
  });
});

const DIR = process.env.W20C_EXTRACT_DIR;

function seedSnapshot(rows: Array<Record<string, any>>): void {
  const byModule = new Map<string, Array<Record<string, any>>>();
  for (const r of rows) {
    if (typeof r.moduleName !== 'string') throw new Error('snapshot row without moduleName');
    const list = byModule.get(r.moduleName) ?? [];
    list.push(r);
    byModule.set(r.moduleName, list);
  }
  clearModuleConstantsCache();
  for (const [m, list] of byModule) _seedModuleCacheForTests(m, list as any);
}

/** The bars per symbol, and per symbol the first-seen time of each bucket's current revision (null = legacy/unknown). */
function loadBars(csv: string): { bars: Map<string, ReplayBar[]>; readObserved: Map<string, Map<number, number | null>> } {
  const bars = new Map<string, ReplayBar[]>();
  const readObserved = new Map<string, Map<number, number | null>>();
  for (const r of parseCsv(csv)) {
    const n = (k: string): number => { const v = Number(r[k]); if (!Number.isFinite(v)) throw new Error(`bars.csv: ${k}=${r[k]}`); return v; };
    const symbol = r.symbol as string;
    const list = bars.get(symbol) ?? [];
    const timestamp = n('timestamp');
    list.push({ timestamp, open: n('open'), high: n('high'), low: n('low'), close: n('close'), volume: n('volume') });
    bars.set(symbol, list);
    const seen = readObserved.get(symbol) ?? new Map<number, number | null>();
    seen.set(timestamp, r.read_observed_ms === null || r.read_observed_ms === undefined ? null : n('read_observed_ms'));
    readObserved.set(symbol, seen);
  }
  for (const list of bars.values()) list.sort((a, b) => a.timestamp - b.timestamp);
  return { bars, readObserved };
}

describe.skipIf(!DIR)('W20C replay — the extract', () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); });
  afterAll(() => { vi.useRealTimers(); });

  it('replays every sampled row in both modes and with each scalar perturbed', async () => {
    const dir = DIR as string;
    seedSnapshot(JSON.parse(fs.readFileSync(path.join(dir, 'snapshot.json'), 'utf8')));
    await prepareEngine();
    const deps = realReplayDeps({ dbs: await resolveXstockDbsSettings(), phaseFile: path.join(dir, 'regime-phase.tmp.json') });
    const rows = parseCsv(fs.readFileSync(path.join(dir, 'sample.csv'), 'utf8')).map(parseSampleRow);
    const { bars: barsBySymbol, readObserved } = loadBars(fs.readFileSync(path.join(dir, 'bars.csv'), 'utf8'));

    const drops = new Map<string, AssemblyDrop[]>();
    const assembled: Array<{ row: ReturnType<typeof parseSampleRow>; a: Extract<ReturnType<typeof assembleBars>, { ok: true }> }> = [];
    for (const row of rows) {
      const a = assembleBars(row, barsBySymbol.get(row.symbol) ?? []);
      if (a.ok) assembled.push({ row, a });
      else drops.set(row.lane, [...(drops.get(row.lane) ?? []), a.drop]);
    }
    // The hash arm is fixed at assembly (the same in every mode), so the mismatch causes are computed once.
    const mismatchCauses = new Map<string, MismatchCause>();
    for (const { row, a } of assembled) {
      if (a.hash !== 'hash-mismatch') continue;
      const seen = readObserved.get(row.symbol);
      mismatchCauses.set(row.archiveId, explainMismatch(a.settled, (ts) => seen?.get(ts), row.capturedAtMs));
    }

    const run = async (mode: ReplayMode): Promise<RowOutcome[]> => {
      const out: RowOutcome[] = [];
      for (const { row, a } of assembled) { // strictly serial (P4)
        const touches = w20cDbTouchCount();
        out.push(await replayRow(row, a, deps, mode));
        if (w20cDbTouchCount() !== touches) throw new Error(`row ${row.archiveId} (${mode.kind}) touched the database: a setting the snapshot lacks was defaulted`);
      }
      return out;
    };
    const recomputed = await run({ kind: 'recomputed' });
    const fed = await run({ kind: 'fed' });
    const perturbations: Record<string, { compared: number; moved: number }> = {};
    for (const scalar of Object.keys(SCALAR_TO_INDICATOR) as ScalarName[]) {
      perturbations[scalar] = perturbationMoved(fed, await run({ kind: 'fed', perturb: { scalar, factor: 1.5 } }));
    }

    const lanes = [...new Set(rows.map((r) => r.lane))].sort();
    const cells = lanes.flatMap((lane) => (['recomputed', 'fed'] as const).map((mode) => ({
      lane, mode, funnel: funnel(drops.get(lane) ?? [], (mode === 'fed' ? fed : recomputed).filter((o) => o.lane === lane), mismatchCauses),
    })));
    fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify({ rows: rows.length, cells, perturbations, recomputed, fed }, null, 2));
    expect(recomputed.length + [...drops.values()].flat().length).toBe(rows.length);
  }, 6 * 60 * 60_000);
});
