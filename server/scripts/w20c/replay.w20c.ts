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

import { W20C_DB_TOUCHED, w20cBackgroundTouches, w20cDbTouchCount, w20cDescribeTouch, w20cInRow, w20cIsRegisteredEscape, w20cRowTouchCount, w20cRowTouchTotal, w20cSetPhase } from './throwing-db';
import { _seedModuleCacheForTests, clearModuleConstantsCache } from '../../services/module-constants-service';
import { parseCsv } from './dt-sql-client';
import { assembleBars, comparatorControl, comparatorPairs, explainMismatch, funnel, gradedOutcomes, parseSampleRow, perturbationMoved, replayRow, SCALAR_TO_INDICATOR, type AssemblyDrop, type MismatchCause, type ReplayMode, type RowOutcome, type ScalarName } from './replay';
import { prepareEngine, realReplayDeps, resolveXstockDbsSettings } from './real-deps';
import type { ReplayBar } from './hash-leg';

describe('W20C replay — engine wiring refuses without a snapshot', () => {
  beforeAll(() => { w20cSetPhase('wiring-tests'); }); // deliberately unseeded: every touch here is expected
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
  it('a swallowed touch inside a row is charged to that row, including from a timer the row created', async () => {
    const { db } = await import('../../db.js');
    await w20cInRow('t-row-a', async () => {
      try { (db as any).select(); } catch { /* swallowed */ }
      await new Promise<void>((r) => setTimeout(() => { try { (db as any).select(); } catch { /* swallowed */ } r(); }, 0));
    });
    expect(w20cRowTouchCount('t-row-a')).toBe(2);
  });
  it('a touch from a timer created outside any row is background, not charged to the row running when it fires', async () => {
    const { db } = await import('../../db.js');
    const bgBefore = w20cBackgroundTouches().length;
    let fire!: () => void;
    const fired = new Promise<void>((r) => { fire = r; });
    setTimeout(() => { try { (db as any).select(); } catch { /* swallowed */ } fire(); }, 5); // created OUTSIDE a row
    await w20cInRow('t-row-b', async () => { await fired; }); // the row is running when the timer fires
    expect(w20cRowTouchCount('t-row-b')).toBe(0);
    expect(w20cBackgroundTouches().length).toBe(bgBefore + 1);
    expect(w20cBackgroundTouches().at(-1)?.site).toMatch(/replay\.w20c\.ts/);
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
    // Every touch outside a row must be the one registered escaping shape (`w20cIsRegisteredEscape`). Prep is where P2
    // lives: a settings read the snapshot lacks would land here, outside any row.
    w20cSetPhase('extract-prep');
    const prepBackground = w20cBackgroundTouches().length;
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

    const prepUnregistered = w20cBackgroundTouches().slice(prepBackground).filter((t) => !w20cIsRegisteredEscape(t));
    expect(prepUnregistered.map(w20cDescribeTouch), 'a database touch during extract prep: a setting the snapshot lacks would be defaulted').toEqual([]);

    // From here: every background touch is the registered shape, and no touch is charged to a row after the row's own check.
    w20cSetPhase('extract-run');
    const startTouches = w20cDbTouchCount();
    const startRowTotal = w20cRowTouchTotal();
    const startBackground = w20cBackgroundTouches().length;
    const run = async (mode: ReplayMode): Promise<RowOutcome[]> => {
      const out: RowOutcome[] = [];
      for (const { row, a } of assembled) { // strictly serial (P4)
        // Charged by causal context (`w20cInRow`), not by wall-clock window: a background timer's touch mid-row is not this row's.
        const scope = `${mode.kind}:${mode.kind === 'fed' && mode.perturb ? `${mode.perturb.scalar}x${mode.perturb.factor}` : '-'}:${row.archiveId}`;
        out.push(await w20cInRow(scope, () => replayRow(row, a, deps, mode)));
        if (w20cRowTouchCount(scope) !== 0) throw new Error(`row ${row.archiveId} (${mode.kind}) touched the database: a setting the snapshot lacks was defaulted`);
      }
      return out;
    };
    const recomputed = await run({ kind: 'recomputed' });
    const fed = await run({ kind: 'fed' });
    const perturbations: Record<string, { compared: number; moved: number }> = {};
    const comparator: Record<string, ReturnType<typeof comparatorControl>> = {};
    const pairs: Record<string, ReturnType<typeof comparatorPairs>> = {};
    for (const scalar of Object.keys(SCALAR_TO_INDICATOR) as ScalarName[]) {
      const perturbed = await run({ kind: 'fed', perturb: { scalar, factor: 1.5 } });
      perturbations[scalar] = perturbationMoved(fed, perturbed);
      comparator[scalar] = comparatorControl(fed, perturbed);
      pairs[scalar] = comparatorPairs(fed, perturbed);
    }
    // The zero-perturbation arm (Langston, row 107 Step 9 on 90a75ce8d): the base run against itself must move nothing,
    // and its disagree count must equal the graded rows that disagree with live (the fed cells' k), or the comparator is
    // not comparing against live. It is a second, unperturbed fed run, so it also checks the replay is repeatable.
    const zeroRun = await run({ kind: 'fed' });
    const zeroPerturbation = comparatorControl(fed, zeroRun);

    const lanes = [...new Set(rows.map((r) => r.lane))].sort();
    const cells = lanes.flatMap((lane) => (['recomputed', 'fed'] as const).map((mode) => ({
      lane, mode, funnel: funnel(drops.get(lane) ?? [], (mode === 'fed' ? fed : recomputed).filter((o) => o.lane === lane), mismatchCauses),
    })));
    // Background touches (no row in context) depend on wall-clock speed, so they live OUTSIDE results.json — the
    // determinism control compares results.json byte for byte. Their sites are reported, never dropped.
    const sites = new Map<string, number>();
    for (const t of w20cBackgroundTouches()) {
      const k = `${t.phase} | ${w20cDescribeTouch(t)}`;
      sites.set(k, (sites.get(k) ?? 0) + 1);
    }
    fs.writeFileSync(path.join(dir, 'background-touches.json'), JSON.stringify(Object.fromEntries([...sites].sort()), null, 2));
    const runBackground = w20cBackgroundTouches().slice(startBackground);
    const unregistered = runBackground.filter((t) => !w20cIsRegisteredEscape(t));
    expect(unregistered.map(w20cDescribeTouch), 'a background touch during the run that is not the registered trading-state-sync interval').toEqual([]);
    // Load-bearing: a promise a row left floating keeps the row's context, so a late touch is charged here.
    expect(w20cRowTouchTotal() - startRowTotal, 'touches charged to rows during the run').toBe(0);
    // A fence on edits to touched(), not a measurement: true by construction while it charges exactly one bucket.
    expect(w20cDbTouchCount() - startTouches, 'every touch during the run is a row touch or a background touch').toBe((w20cRowTouchTotal() - startRowTotal) + runBackground.length);
    expect(recomputed.length + [...drops.values()].flat().length).toBe(rows.length);
    // Written only after every gate passes, so a failed gate never leaves a complete-looking artifact to byte-compare.
    fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify({ rows: rows.length, cells, perturbations, recomputed, fed }, null, 2));
    // The comparator's positive control (`comparatorControl`), in its own file so results.json keeps its shape. Its graded
    // count must be the fed cells' n summed, or the control did not run on the rows the grade counted.
    const fedN = cells.filter((c) => c.mode === 'fed').reduce((s, c) => s + c.funnel.n, 0);
    expect(gradedOutcomes(fed).length, 'comparator control graded set = the fed cells\' n').toBe(fedN);
    // The PUBLISHED figure, per perturbation, not only the recomputed one (Langston F-2).
    for (const [scalar, c] of Object.entries(comparator)) expect(c.graded, `comparator-control.json graded (${scalar}) = the fed cells' n`).toBe(fedN);
    const fedK = cells.filter((c) => c.mode === 'fed').reduce((s, c) => s + c.funnel.k, 0);
    expect(zeroPerturbation.graded, 'zero-perturbation graded = the fed cells\' n').toBe(fedN);
    expect(zeroPerturbation.moved, 'zero-perturbation moved').toBe(0);
    expect(zeroPerturbation.disagree, 'zero-perturbation disagree = the fed cells\' k').toBe(fedK);
    fs.writeFileSync(path.join(dir, 'comparator-control.json'), JSON.stringify({ perScalar: comparator, zeroPerturbation, pairs }, null, 2));
  }, 6 * 60 * 60_000);
});
