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
 * named prediction graded on A' x B (headline) and A x B; and the positive control. A control that does not PASS marks
 * the whole result as about the instrument. Method: `regime-ab-707.ts` header.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';

vi.mock('../../services/data-archive/pair-scan-archiver.js', async () => {
  const deps = await import('./real-deps');
  return { archivePairScan: (input: Record<string, unknown>) => { deps.capturedScans.push(input); } };
});

import { w20cBackgroundTouches, w20cDescribeTouch, w20cInRow, w20cIsRegisteredEscape, w20cRowTouchCount, w20cSetPhase } from './throwing-db';
import { _seedModuleCacheForTests, clearModuleConstantsCache } from '../../services/module-constants-service';
import { parseCsv } from './dt-sql-client';
import { prepareEngine, realReplayDeps, resolveXstockDbsSettings } from './real-deps';
import { computeAtr } from '../../core/calculations/true-range-atr';
import { PREDICTION, PREDICTION_SEEN, predictionGradable, armA, armAPrime, armB, atrWindowBounds, confusion, gradePrediction, momentsOf, positiveControl, type Bar, type Row1m } from './regime-ab-707';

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
    w20cSetPhase('regime-ab-prep');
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
      return {
        ok: true as const, regime: ctx.regime, dbs: dbs.score, dbsSlope: dbs.slope,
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
          rows.push({ symbol, t: iso, A: ra, Aprime: rap, B: rb, countsA: a.counts, countsAprime: ap.counts, countsB: b.counts, aprimeBoundary: new Date(ap.boundaryMs).toISOString() });
        });
        if (w20cRowTouchCount(id) > 0) touched++;
      }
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
    const out = {
      population: { symbols: symbols.length, moments: moments.length, pairs: rows.length, bothArms: both.length, refused: refused.length, rowsTouchingTheDatabase: touched },
      positiveControl: spec.controlVoid
        ? { verdict: 'VOID', why: spec.controlVoid }
        : control === null
        ? { verdict: 'NOT RUN', why: 'moments.json names no control window' }
        : { window: [spec.controlFromIso, spec.controlToIso], ...control,
            short: control.short.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })),
            missingWhole: control.missingWhole.map((d) => ({ ...d, timestamp: new Date(d.timestamp).toISOString() })) },
      resultStanding: control?.verdict === 'PASS' ? 'instrument passed its control' : 'NOT about the cut until a control PASSES: the instrument is unproven',
      prediction: {
        rule: PREDICTION,
        excludedSeen: PREDICTION_SEEN,
        headline_AprimeByB: { of: gApB.length, ...gradePrediction(confusion(gApB)) },
        AByB: { of: gAB.length, ...gradePrediction(confusion(gAB)) },
      },
      matrices: { AprimeByB: confusion(pApB), AByB: confusion(pAB), AByAprime: confusion(pAAp) },
      agreement: { agree, of: both.length, share: both.length ? agree / both.length : null },
      transitions: Object.fromEntries([...transitions.entries()].sort((x, y) => y[1] - x[1])),
      dbsSettings: { atrPeriod: dbsSettings.atrPeriod },
      refused,
      rows,
    };
    fs.writeFileSync(path.join(dir, 'regime-ab.json'), JSON.stringify(out, null, 1));

    // The ATR export (ANALYST 84f100bee; Langston 1587064131356196885 ask 2): per symbol, at the window ending atrEndIso, ATR-14
    // on today's stored bars and on the whole recount, k = whole / stored, the window's first and last bar, and the gap
    // fraction of the newest 15 bars (1 - 15 / the number of 15m slots they span). Stored rows here are TODAY's values,
    // not the values at the time: a certified or rewritten bar reads as it is now.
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
      fs.writeFileSync(path.join(dir, 'atr-k.csv'), lines.join('\n') + '\n');
    }

    // Every touch outside a row must be the one registered escaping shape (as replay.w20c.ts requires).
    const strays = w20cBackgroundTouches().slice(bgBefore).filter((x) => !w20cIsRegisteredEscape(x));
    expect(strays.map(w20cDescribeTouch)).toEqual([]);
    // A row that reached the database used a setting the snapshot lacks: the whole read is void, not partly right.
    expect(touched).toBe(0);
    expect(rows.length).toBe(symbols.length * moments.length);
  }, 3_600_000);
});
