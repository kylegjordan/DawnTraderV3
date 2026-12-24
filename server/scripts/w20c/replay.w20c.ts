/**
 * T-W20C-SCALAR-LEG (row 107) — the replay against the REAL engine. Runs only under `vitest.w20c.config.ts`.
 *
 * Always runs (no extract needed): the engine wiring refuses when the settings snapshot is absent, so a run can never
 * replay against settings it did not load.
 *
 * Runs only when `W20C_EXTRACT_DIR` names an extract directory (written by the extract step, which needs a PM slot):
 *   snapshot.json  the module_constants rows in force for the window (array of rows, the `module_constants` shape)
 *   sample.csv     the `sampleSql` output
 *   bars.csv       the `barsSql` output (symbol, timestamp ms, open, high, low, close, volume, then the revision columns,
 *                  which the replay does not read yet)
 * and writes `results.json` beside them: every row outcome, per mode, the per-cell funnel and the perturbation control.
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
import { assembleBars, funnel, parseSampleRow, perturbationMoved, replayRow, SCALAR_TO_INDICATOR, type AssemblyDrop, type ReplayMode, type RowOutcome, type ScalarName } from './replay';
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

function loadBars(csv: string): Map<string, ReplayBar[]> {
  const out = new Map<string, ReplayBar[]>();
  for (const r of parseCsv(csv)) {
    const n = (k: string): number => { const v = Number(r[k]); if (!Number.isFinite(v)) throw new Error(`bars.csv: ${k}=${r[k]}`); return v; };
    const list = out.get(r.symbol as string) ?? [];
    list.push({ timestamp: n('timestamp'), open: n('open'), high: n('high'), low: n('low'), close: n('close'), volume: n('volume') });
    out.set(r.symbol as string, list);
  }
  for (const list of out.values()) list.sort((a, b) => a.timestamp - b.timestamp);
  return out;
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
    const barsBySymbol = loadBars(fs.readFileSync(path.join(dir, 'bars.csv'), 'utf8'));

    const drops = new Map<string, AssemblyDrop[]>();
    const assembled: Array<{ row: ReturnType<typeof parseSampleRow>; a: Extract<ReturnType<typeof assembleBars>, { ok: true }> }> = [];
    for (const row of rows) {
      const a = assembleBars(row, barsBySymbol.get(row.symbol) ?? []);
      if (a.ok) assembled.push({ row, a });
      else drops.set(row.lane, [...(drops.get(row.lane) ?? []), a.drop]);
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
      lane, mode, funnel: funnel(drops.get(lane) ?? [], (mode === 'fed' ? fed : recomputed).filter((o) => o.lane === lane)),
    })));
    fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify({ rows: rows.length, cells, perturbations, recomputed, fed }, null, 2));
    expect(recomputed.length + [...drops.values()].flat().length).toBe(rows.length);
  }, 6 * 60 * 60_000);
});
