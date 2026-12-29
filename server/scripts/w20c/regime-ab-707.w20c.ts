/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B read against the REAL engine. Runs only under
 * `vitest.w20c.config.ts` (the throwing database: a settings key the snapshot lacks fails loudly, never reaches staging).
 *
 * Runs only when `REGIME_AB_DIR` names a read directory holding:
 *   snapshot.json  the module_constants rows (`toSnapshotRows` of `SETTINGS_SNAPSHOT_SQL`), read the same morning
 *   stored.csv     `storedSql` — the 15m snapshot bars
 *   whole.csv      `wholeSql`  — the whole 1m recount per 15m bucket
 *   minutes.csv    `minutesSql` — every 1m row version of the recent part, with its visibility time
 *   moments.json   { "fromIso": ..., "toIso": ..., "stepMinutes": 15, "controlFromIso"?: ..., "controlToIso"?: ... }
 * and writes `regime-ab.json` beside them: per symbol and moment, each arm's (A, A', B) regime, DBS, ATR-14 and
 * ATR-(DBS period), the ATR-14 window's first and last bar, and the minute counts; the three label-by-label matrices; the
 * named prediction graded on A x B (headline) and A' x B; and the positive control. A control that does not PASS marks
 * the whole result as about the instrument. Method: `regime-ab-707.ts` header.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import { setImmediate } from 'node:timers/promises';
import path from 'path';

vi.mock('../../services/data-archive/pair-scan-archiver.js', async () => {
  const deps = await import('./real-deps');
  return { archivePairScan: (input: Record<string, unknown>) => { deps.capturedScans.push(input); } };
});

import { w20cBackgroundTouches, w20cDbTouchCount, w20cDescribeTouch, w20cInRow, w20cIsRegisteredEscape, w20cRowTouchCount, w20cRowTouchTotal, w20cSetPhase } from './throwing-db';
import { _seedModuleCacheForTests, clearModuleConstantsCache } from '../../services/module-constants-service';
import { parseCsv } from './dt-sql-client';
import { prepareEngine, realReplayDeps, resolveXstockDbsSettings } from './real-deps';
import { computeAtr } from '../../core/calculations/true-range-atr';
import { PREDICTION, PREDICTION_SEEN, predictionGradable, aggregate, armA, armAPrime, armB, atrWindowBounds, confusion, cutWrittenBack, gradePrediction, minutesAt, momentsOf, positiveControl, type Bar, type Row1m } from './regime-ab-707';
import { getStrategiesForRegime, isStrategyEnabledForAssetClass } from '../../config/canonical-regime-strategy-map';

const DIR = process.env.REGIME_AB_DIR;

function num(r: Record<string, string | null>, k: string, file: string): number {
  const v = Number(r[k]);
  if (r[k] === null || r[k] === undefined || !Number.isFinite(v)) throw new Error(`${file}: ${k}=${r[k]}`);
  return v;
}

function bySymbol<T>(rows: Array<Record<string, string | null>>, file: string, make: (r: Record<string, string | null>) => T): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const s = r.symbol;
    if (!s) throw new Error(`${file}: a row without a symbol`);
    const list = out.get(s) ?? [];
    list.push(make(r));
    out.set(s, list);
  }
  return out;
}

function loadBars(file: string): Map<string, Bar[]> {
  const m = bySymbol(parseCsv(fs.readFileSync(file, 'utf8')), file, (r) => ({
    timestamp: num(r, 'timestamp', file), open: num(r, 'open', file), high: num(r, 'high', file),
    low: num(r, 'low', file), close: num(r, 'close', file), volume: num(r, 'volume', file),
  }));
  for (const list of m.values()) list.sort((a, b) => a.timestamp - b.timestamp);
  return m;
}

function loadMinutes(file: string): Map<string, Row1m[]> {
  return bySymbol(parseCsv(fs.readFileSync(file, 'utf8')), file, (r) => ({
    ibMs: num(r, 'ib_ms', file), capturedMs: num(r, 'captured_ms', file), id: num(r, 'id', file),
    visibleMs: r.visible_ms === null || r.visible_ms === '' ? null : num(r, 'visible_ms', file),
    open: num(r, 'open', file), high: num(r, 'high', file), low: num(r, 'low', file), close: num(r, 'close', file), volume: num(r, 'volume', file),
  }));
}

describe.skipIf(!DIR)('#707 regime A/B — the read', () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); });
  afterAll(() => { vi.useRealTimers(); });

  it('runs both arms through the engine for every symbol and moment', async () => {
    const dir = DIR as string;
    // The read's own verdict travels with the result (Langston 1587100430804984039 item 5): an incomplete read, a read whose
    // build moved, or a failed serving guard is refused here; an ungraded read is stamped as such in the output.
    const runRec = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')) as Record<string, any>;
    if (runRec.status !== 'COMPLETE') throw new Error(`run.json status is ${runRec.status}: the engine step does not grade this read`);
    const runStatus = { status: runRec.status, graded: runRec.graded === true, servingGuard: runRec.servingGuard ?? null, span: runRec.span ?? null, phaseMinutes: runRec.moments?.phaseMinutes ?? null };
    w20cSetPhase('regime-ab-prep');
    const touchesBefore = w20cDbTouchCount();
    const rowTouchesBefore = w20cRowTouchTotal();
    const bgBefore = w20cBackgroundTouches().length;
    const snap = JSON.parse(fs.readFileSync(path.join(dir, 'snapshot.json'), 'utf8')) as Array<Record<string, any>>;
    const byModule = new Map<string, Array<Record<string, any>>>();
    for (const r of snap) { const l = byModule.get(r.moduleName) ?? []; l.push(r); byModule.set(r.moduleName, l); }
    clearModuleConstantsCache();
    for (const [m, l] of byModule) _seedModuleCacheForTests(m, l as any);
    await prepareEngine();
    const dbsSettings = await resolveXstockDbsSettings();
    const deps = realReplayDeps({ dbs: dbsSettings, phaseFile: path.join(dir, 'regime-phase.tmp.json') });

    const stored = loadBars(path.join(dir, 'stored.csv'));
    const whole = loadBars(path.join(dir, 'whole.csv'));
    const minutes = loadMinutes(path.join(dir, 'minutes.csv'));
    const spec = JSON.parse(fs.readFileSync(path.join(dir, 'moments.json'), 'utf8')) as { fromIso: string; toIso: string; stepMinutes: number; atrEndIso?: string | null; controlVoid?: string | null; controlFromIso?: string | null; controlToIso?: string | null };
    const moments = momentsOf(Date.parse(spec.fromIso), Date.parse(spec.toIso), spec.stepMinutes * 60_000);

    const symbols = [...new Set([...stored.keys(), ...whole.keys()])].sort();
    const rows: Array<Record<string, unknown>> = [];
    const refused: Array<{ symbol: string; t: string; arm: string; reason: string }> = [];
    let touched = 0;

    const runArm = (symbol: string, bars: Bar[]) => {
      if (bars.length === 0) return { ok: false as const, reason: 'no bars' };
      const dbs = deps.pairDbs(bars as any);
      if (dbs === null) return { ok: false as const, reason: 'DBS null (too few bars)' };
      const last = bars[bars.length - 1];
      const dayAgo = last.timestamp - 86_400_000;
      // Regime reads the bars, not this; the same definition is used for both arms.
      const volume24h = bars.filter((b) => b.timestamp > dayAgo).reduce((s, b) => s + b.volume, 0);
      const ctx = deps.computeContext(symbol, bars as any, last.close, volume24h, dbs);
      // Every enabled detector the regime maps, as eval-cycle runs them (`eval-cycle.ts:555-628`), one call per strategy
      // (lanes are not modelled: detect does not read the lane). A fired signal keeps its native stop, which is what the
      // archive records as resolved_stop_price (`eval-cycle.ts:719`, `signal-eval-archiver.ts:625`).
      const ind = deps.detectIndicators(ctx.indicators, dbs);
      const fired: Record<string, { entry: number; stop: number; target: number }> = {};
      const evaluated: string[] = [];
      const detectErrors: Record<string, string> = {};
      for (const def of getStrategiesForRegime('xstock_spot', ctx.regime as any)) {
        if (!isStrategyEnabledForAssetClass(def.strategyKey, 'xstock_spot')) continue;
        evaluated.push(def.strategyKey);
        const pi = deps.patternInput(bars as any, symbol, def.patternType ?? null);
        deps.resetReason();
        try {
          const sig = deps.detect(def.strategyKey, ind, bars as any, pi, symbol) as { entryPrice: number; stopPrice: number; targetPrice: number } | null;
          if (sig) fired[def.strategyKey] = { entry: sig.entryPrice, stop: sig.stopPrice, target: sig.targetPrice };
        } catch (e) { detectErrors[def.strategyKey] = e instanceof Error ? e.message : String(e); }
      }
      return {
        ok: true as const, regime: ctx.regime, dbs: dbs.score, dbsSlope: dbs.slope, evaluated, fired, detectErrors,
        atr14: computeAtr(bars, 14), atrDbs: computeAtr(bars, dbsSettings.atrPeriod), atr14Window: atrWindowBounds(bars, 14), n: bars.length,
      };
    };

    for (const symbol of symbols) {
      for (const t of moments) {
        const id = `${symbol}@${t}`;
        await w20cInRow(id, async () => {
          deps.resetRow(t);
          const a = armA(t, stored.get(symbol) ?? [], minutes.get(symbol) ?? []);
          const ra = runArm(symbol, a.bars);
          deps.resetRow(t);
          const b = armB(t, whole.get(symbol) ?? [], minutes.get(symbol) ?? []);
          const rb = runArm(symbol, b.bars);
          deps.resetRow(t);
          const ap = armAPrime(t, stored.get(symbol) ?? [], minutes.get(symbol) ?? []);
          const rap = runArm(symbol, ap.bars);
          const iso = new Date(t).toISOString();
          if (!ra.ok) refused.push({ symbol, t: iso, arm: 'A', reason: ra.reason });
          if (!rb.ok) refused.push({ symbol, t: iso, arm: 'B', reason: rb.reason });
          if (!rap.ok) refused.push({ symbol, t: iso, arm: "A'", reason: rap.reason });
          const wb = cutWrittenBack(t, stored.get(symbol) ?? [], minutes.get(symbol) ?? []);
          rows.push({ symbol, t: iso, A: ra, Aprime: rap, B: rb, countsA: a.counts, countsAprime: ap.counts, countsB: b.counts, aprimeBoundary: new Date(ap.boundaryMs).toISOString(),
            cutBucket: wb.cutBucketMs === null ? null : new Date(wb.cutBucketMs).toISOString(), newerNonEmpty: wb.newerNonEmpty, cutWrittenBack: wb.writtenBack });
        });
        if (w20cRowTouchCount(id) > 0) touched++;
      }
      // Let Vitest handle worker replies without leaving a replay row in flight.
      await setImmediate();
    }

    // The agreement table: only moments where both arms produced a regime, never pooled with the refused ones.
    const both = rows.filter((r) => (r.A as any).ok && (r.B as any).ok);
    const transitions = new Map<string, number>();
    for (const r of both) {
      const k = `${(r.A as any).regime} -> ${(r.B as any).regime}`;
      transitions.set(k, (transitions.get(k) ?? 0) + 1);
    }
    const agree = both.filter((r) => (r.A as any).regime === (r.B as any).regime).length;
    // The three matrices, each over the moments where BOTH of its arms produced a regime (never pooled with refusals).
    const pairsOf = (x: string, y: string) => rows.filter((r) => (r as any)[x].ok && (r as any)[y].ok).map((r) => ({ x: (r as any)[x].regime as string, y: (r as any)[y].regime as string }));
    const gradable = (x: string, y: string) => rows.filter((r) => predictionGradable(Date.parse(String(r.t))) && (r as any)[x].ok && (r as any)[y].ok)
      .map((r) => ({ x: (r as any)[x].regime as string, y: (r as any)[y].regime as string }));
    const pApB = pairsOf('Aprime', 'B');
    const pAB = pairsOf('A', 'B');
    const gApB = gradable('Aprime', 'B');
    const gAB = gradable('A', 'B');
    const pAAp = pairsOf('A', 'Aprime');
    const control = !spec.controlVoid && spec.controlFromIso && spec.controlToIso
      ? positiveControl(stored, whole, Date.parse(spec.controlFromIso), Date.parse(spec.controlToIso))
      : null;
    // The second recount (Langston 1587100430804984039 item 4): every arm's recent buckets come from the TypeScript path
    // (`minutesAt` + `aggregate`), not from the SQL recount, so it is checked against the SQL recount on the same window.
    // Every visible version is admitted (no time cut), so the two must agree bucket for bucket.
    let tsControl: ReturnType<typeof positiveControl> | null = null;
    if (spec.controlFromIso && spec.controlToIso) {
      const cf = Date.parse(spec.controlFromIso);
      const ct = Date.parse(spec.controlToIso);
      const ts = new Map<string, Bar[]>();
      for (const [symbol, list] of minutes) ts.set(symbol, aggregate(minutesAt(list, Number.MAX_SAFE_INTEGER, (ib) => ib >= cf && ib < ct, { nullVisible: 0, lateOrRevised: 0 })));
      tsControl = positiveControl(ts, whole, cf, ct);
    }
    // Detector decisions per pair of arms (ANALYST amendment 3, 9e3f139e4): a decision is (symbol, moment, strategy) fired.
    // `both` is the graded set; cut-only and whole-only are population change, reported, never graded.
    const decisions = (x: string, y: string) => {
      const per: Record<string, { both: number; cutOnly: number; wholeOnly: number }> = {};
      for (const r of rows) {
        const fx = (r as any)[x].ok ? (r as any)[x].fired : null;
        const fy = (r as any)[y].ok ? (r as any)[y].fired : null;
        if (!fx || !fy) continue;
        for (const s of new Set([...Object.keys(fx), ...Object.keys(fy)])) {
          const c = per[s] ?? (per[s] = { both: 0, cutOnly: 0, wholeOnly: 0 });
          if (s in fx && s in fy) c.both++; else if (s in fx) c.cutOnly++; else c.wholeOnly++;
        }
      }
      return per;
    };
    const out = {
      population: { symbols: symbols.length, moments: moments.length, pairs: rows.length, bothArms: both.length, refused: refused.length, rowsTouchingTheDatabase: touched },
      positiveControl: spec.controlVoid
        ? { verdict: 'VOID', why: spec.controlVoid }
        : control === null
        ? { verdict: 'NOT RUN', why: 'moments.json names no control window' }
        : { window: [spec.controlFromIso, spec.controlToIso], ...control,
            short: control.short.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })),
            missingWhole: control.missingWhole.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })) },
      tsRecountControl: tsControl === null ? { verdict: 'NOT RUN', why: 'moments.json names no control window' }
        : { ...tsControl, short: tsControl.short.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })),
            missingWhole: tsControl.missingWhole.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })) },
      runStatus,
      resultStanding: `${runStatus.graded ? '' : 'UNGRADED READ (no serving guard): '}${control?.verdict === 'PASS' && tsControl?.verdict === 'PASS' ? 'instrument passed both controls' : 'NOT about the cut until both controls PASS: the instrument is unproven'}`,
      prediction: {
        rule: PREDICTION,
        excludedSeen: PREDICTION_SEEN,
        headline_AByB: { of: gAB.length, ...gradePrediction(confusion(gAB)) },
        AprimeByB: { of: gApB.length, ...gradePrediction(confusion(gApB)) },
      },
      // Per symbol (Langston 1587104424470962197 item 3): at how many moments the cut bar was the 24th present element
      // (written back, so the store keeps the cut) or the 25th (dropped from the write-back; the store keeps its prior value).
      cutWrittenBack: {
        moments: rows.length, withCut: rows.filter((r) => r.cutBucket !== null).length, writtenBack: rows.filter((r) => r.cutWrittenBack === true).length,
        bySymbol: Object.fromEntries([...new Set(rows.map((r) => r.symbol))].sort().map((s) => {
          const rs = rows.filter((r) => r.symbol === s && r.cutBucket !== null);
          return [s, { withCut: rs.length, as24thWrittenBack: rs.filter((r) => r.cutWrittenBack).length, as25thNotWritten: rs.filter((r) => !r.cutWrittenBack).length }];
        })),
      },
      detectorDecisions: { AvsB: decisions('A', 'B'), AprimeVsB: decisions('Aprime', 'B') },
      matrices: { AprimeByB: confusion(pApB), AByB: confusion(pAB), AByAprime: confusion(pAAp) },
      agreement: { agree, of: both.length, share: both.length ? agree / both.length : null },
      transitions: Object.fromEntries([...transitions.entries()].sort((x, y) => y[1] - x[1])),
      dbsSettings: { atrPeriod: dbsSettings.atrPeriod },
      refused,
      rows,
    };
    // resolved_stop_price per arm per decision (ANALYST amendment 3): one line per (symbol, moment, strategy) fired in any arm.
    const stopLines = ['symbol,t,strategy,A_entry,A_stop,A_target,Aprime_entry,Aprime_stop,Aprime_target,B_entry,B_stop,B_target'];
    for (const r of rows) {
      const f = (arm: string) => ((r as any)[arm].ok ? (r as any)[arm].fired : {}) as Record<string, { entry: number; stop: number; target: number }>;
      const fa = f('A'); const fp = f('Aprime'); const fb = f('B');
      for (const s of [...new Set([...Object.keys(fa), ...Object.keys(fp), ...Object.keys(fb)])].sort()) {
        const cell = (d: { entry: number; stop: number; target: number } | undefined) => (d ? [d.entry, d.stop, d.target] : ['', '', '']);
        stopLines.push([r.symbol, r.t, s, ...cell(fa[s]), ...cell(fp[s]), ...cell(fb[s])].join(','));
      }
    }

    // The ATR export (ANALYST 84f100bee; Langston 1587064131356196885 ask 2): per symbol, at the window ending atrEndIso, ATR-14
    // on today's stored bars and on the whole recount, k = whole / stored, the window's first and last bar, and the gap
    // fraction of the newest 15 bars (1 - 15 / the number of 15m slots they span). Stored rows here are TODAY's values,
    // not the values at the time: a certified or rewritten bar reads as it is now.
    let atrCsv: string | undefined;
    if (spec.atrEndIso) {
      const end = Date.parse(spec.atrEndIso);
      const lines = ['symbol,stored_atr14,whole_atr14,k,first_bar,last_bar,newest15_span_slots,newest15_gap_fraction,last_bar_same'];
      for (const symbol of symbols) {
        const s = (stored.get(symbol) ?? []).filter((b) => b.timestamp < end).slice(-240);
        const w = (whole.get(symbol) ?? []).filter((b) => b.timestamp < end).slice(-240);
        const ws = atrWindowBounds(s, 14);
        const ww = atrWindowBounds(w, 14);
        if (!ws || !ww) { lines.push(`${symbol},,,,,,,,`); continue; }
        const a = computeAtr(s, 14);
        const b = computeAtr(w, 14);
        const span = Math.round((ws.lastMs - ws.firstMs) / 900_000) + 1;
        lines.push([symbol, a, b, a > 0 ? b / a : '', new Date(ws.firstMs).toISOString(), new Date(ws.lastMs).toISOString(), span,
          1 - 15 / span, ws.lastMs === ww.lastMs && ws.firstMs === ww.firstMs].join(','));
      }
      atrCsv = lines.join('\n') + '\n';
    }

    // Every touch outside a row must be the one registered escaping shape (as replay.w20c.ts requires).
    const runBackground = w20cBackgroundTouches().slice(bgBefore);
    const strays = runBackground.filter((x) => !w20cIsRegisteredEscape(x));
    const rowTouches = w20cRowTouchTotal() - rowTouchesBefore;
    expect(strays.map(w20cDescribeTouch)).toEqual([]);
    // A row that reached the database used a setting the snapshot lacks: the whole read is void, not partly right.
    expect(touched, 'rows with a database touch at their immediate check').toBe(0);
    // Deferred work retains its row context after the immediate check.
    expect(rowTouches, 'database touches charged to replay rows').toBe(0);
    expect(w20cDbTouchCount() - touchesBefore, 'row and background touches account for every database touch')
      .toBe(rowTouches + runBackground.length);
    expect(rows.length).toBe(symbols.length * moments.length);

    fs.writeFileSync(path.join(dir, 'regime-ab.json'), JSON.stringify(out, null, 1));
    fs.writeFileSync(path.join(dir, 'stops.csv'), stopLines.join('\n') + '\n');
    if (atrCsv !== undefined) fs.writeFileSync(path.join(dir, 'atr-k.csv'), atrCsv);
  }, 3_600_000);
});
