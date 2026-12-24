/**
 * B-TRADE-RECORD-JOINABILITY (row 114, #1190) — OBJ-2 P5(b)-(d): the scan pass id that joins a pair's
 * pre_filter rows to the pool entry it produced and to the orchestrator's sqe/admitted rows, and the
 * VTS crypto admitted row's trade key.
 *
 *   P5(b) one REAL family-IMF pass (`runFamilyImf`, lifted unchanged from scanMode): a pair below the strong-DBS
 *         line (C-10) that fails family A and passes family B reaches family B, and the pass id on the family-A
 *         reject row equals the pool entry's id equals what the orchestrator reads (`getFX5DataForSymbol`).
 *   P5(c) the pool keeps the ADMITTING pass: the REB 2.2 skip (re-seen inside the TTL) keeps the old id, a re-add
 *         after expiry takes the new id; the pattern pool behaves the same.
 *   P5(d) the VTS crypto admitted row carries signalId = the persisted trade id (static: a runtime harness for
 *         generatePhase10Signal needs the whole VTS open path).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';

const enqueueSpy = vi.fn((..._a: any[]) => true);
vi.mock('../../services/data-archive/archive-batch-writer.js', () => ({
  enqueueArchiveRow: (...a: any[]) => enqueueSpy(...a),
  registerArchiveTable: vi.fn(),
}));
vi.mock('../../services/data-archive/archive-config.js', () => ({
  getArchiveConfig: () => ({ signalEvalEnabled: true, signalEvalPreFilterEnabled: true }),
  provenanceCaptureEnabled: () => false,
}));

import { runFamilyImf } from '../../services/fx5-scanner';
import { activeFilterPool } from '../../services/active-filter-pool';

const pair = (symbol: string, over: Record<string, unknown> = {}) => ({
  symbol, currentPrice: 10, volume24h: 1_000_000, dailyRange: 2, LQ: 0.5, VolNoise: 1, DI: 60, dbsScore: 0.2, ...over,
});
const reject = (label: string, symbol: string) => enqueueSpy.mock.calls
  .map((c) => c[1] as any)
  .filter((r) => r?.reject_stage === 'pre_filter' && r.gate_decision?.label === label && r.symbol === symbol);

beforeEach(() => { enqueueSpy.mockClear(); });
afterEach(() => { vi.useRealTimers(); });

describe('P5(b) — one family-IMF pass, one pass id from the reject row to the orchestrator', () => {
  it('a sub-0.35-DBS pair failing family A and passing family B reaches family B, carrying the same pass id throughout', () => {
    const p = pair('JOINB/USD');
    expect(p.dbsScore).toBeLessThan(0.35); // C-10: below the strong-DBS line (fx5-scanner B63_STRONG_DBS_THRESHOLD), so both families evaluate it
    const { familyPoolSurvivors, familyImfDiagnostics, familyQualifiedUnion } = runFamilyImf({
      classifiedSurvivors: [p],
      familyFilterPaths: ['reversal', 'momentum'],
      familyImfThresholds: {
        reversal: { LQ_MIN: 0.9, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 }, // fails on LQ
        momentum: { LQ_MIN: 0.1, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 }, // passes
      },
      isEngineActive: true,
      mode: 'paper',
      scanPassId: 'pass-B1',
    });
    // It reached the SECOND family — the first family's reject did not end its evaluation.
    expect(familyImfDiagnostics.reversal).toMatchObject({ failedLQ: 1, passed: 0, total: 1 });
    expect(familyImfDiagnostics.momentum).toMatchObject({ passed: 1, total: 1 });
    expect(familyPoolSurvivors.momentum.map((s) => s.symbol)).toEqual(['JOINB/USD']);
    expect(familyQualifiedUnion.map((s) => s.symbol)).toEqual(['JOINB/USD']);

    const rows = reject('family_imf_lq', 'JOINB/USD');
    expect(rows).toHaveLength(1);
    expect(rows[0].strategy).toBe('reversal');
    expect(rows[0].gate_decision.scanPassId).toBe('pass-B1');

    activeFilterPool.addSurvivors('paper', familyQualifiedUnion, false, 'pass-B1');
    expect(activeFilterPool.getFX5DataForSymbol('crypto_spot', 'JOINB/USD', 'paper')?.scanPassId).toBe('pass-B1');
  });

  it('control for C-10: a pair AT the strong-DBS line is routed away from the ordinary families and never evaluated by them', () => {
    const { familyImfDiagnostics, familyQualifiedUnion } = runFamilyImf({
      classifiedSurvivors: [pair('JOINS/USD', { dbsScore: 0.35 })],
      familyFilterPaths: ['reversal', 'momentum'],
      familyImfThresholds: { reversal: { LQ_MIN: 0.9, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 }, momentum: { LQ_MIN: 0.1, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 } },
      isEngineActive: true,
      mode: 'paper',
      scanPassId: 'pass-S',
    });
    expect(familyImfDiagnostics.reversal).toMatchObject({ excludedByRouting: 1, total: 0 });
    expect(familyImfDiagnostics.momentum).toMatchObject({ excludedByRouting: 1, total: 0 });
    expect(familyQualifiedUnion).toHaveLength(0);
    expect(reject('family_imf_lq', 'JOINS/USD')).toHaveLength(0);
  });

  it('an inactive engine writes no reject row, and the pass still admits', () => {
    const { familyQualifiedUnion } = runFamilyImf({
      classifiedSurvivors: [pair('JOINQ/USD')],
      familyFilterPaths: ['reversal', 'momentum'],
      familyImfThresholds: { reversal: { LQ_MIN: 0.9, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 }, momentum: { LQ_MIN: 0.1, VN_MAX: 2, DI_MIN: 0, DI_MAX: 100 } },
      isEngineActive: false,
      mode: 'paper',
      scanPassId: 'pass-Q',
    });
    expect(reject('family_imf_lq', 'JOINQ/USD')).toHaveLength(0);
    expect(familyQualifiedUnion).toHaveLength(1);
  });
});

describe('P5(c) — the pool keeps the ADMITTING pass', () => {
  it('quant pool: re-seen inside the TTL keeps the old id (REB 2.2 skip); re-added after expiry takes the new id', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-24T00:00:00Z'));
    activeFilterPool.addSurvivors('paper', [pair('JOINC/USD')], false, 'pass-C1');
    vi.setSystemTime(new Date('2026-12-24T00:01:00Z'));
    const skip = activeFilterPool.addSurvivors('paper', [pair('JOINC/USD')], false, 'pass-C2');
    expect(skip.skipped).toBe(1);
    expect(activeFilterPool.getFX5DataForSymbol('crypto_spot', 'JOINC/USD', 'paper')?.scanPassId).toBe('pass-C1');
    vi.setSystemTime(new Date('2026-12-24T00:06:00Z')); // past the 5-minute TTL from 00:00
    const readd = activeFilterPool.addSurvivors('paper', [pair('JOINC/USD')], false, 'pass-C3');
    expect(readd.added).toBe(1);
    expect(activeFilterPool.getFX5DataForSymbol('crypto_spot', 'JOINC/USD', 'paper')?.scanPassId).toBe('pass-C3');
  });

  it('pattern pool: the same — skip keeps the old id, expiry re-add takes the new one', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-24T01:00:00Z'));
    activeFilterPool.addPatternPoolSurvivors('paper', [pair('JOINP/USD')], 'pass-P1');
    const id = () => activeFilterPool.getPatternPool('paper').find((e) => e.symbol === 'JOINP/USD')?.scanPassId;
    expect(id()).toBe('pass-P1');
    vi.setSystemTime(new Date('2026-12-24T01:02:00Z'));
    expect(activeFilterPool.addPatternPoolSurvivors('paper', [pair('JOINP/USD')], 'pass-P2').skipped).toBe(1);
    expect(id()).toBe('pass-P1');
    vi.setSystemTime(new Date('2026-12-24T01:06:00Z'));
    expect(activeFilterPool.addPatternPoolSurvivors('paper', [pair('JOINP/USD')], 'pass-P3').added).toBe(1);
    expect(id()).toBe('pass-P3');
  });

  it('a gateway-hydrated entry (no pass) reads null, never a fabricated id', () => {
    activeFilterPool.addSurvivors('paper', [pair('JOINN/USD')], true, null);
    expect(activeFilterPool.getFX5DataForSymbol('crypto_spot', 'JOINN/USD', 'paper')?.scanPassId).toBeNull();
  });
});

describe('P5(d) — the VTS crypto admitted row carries the persisted trade id (static)', () => {
  const src = fs.readFileSync(path.join(__dirname, '../../services/vts-runner.ts'), 'utf8').replace(/\r\n/g, '\n');
  it('the admitted gateDecision in generatePhase10Signal keys on tradeId', () => {
    const fn = src.slice(src.indexOf('async function generatePhase10Signal('));
    expect(fn.length).toBeLessThan(src.length);
    const admitted = fn.indexOf("gate: 'admitted',");
    expect(admitted).toBeGreaterThan(0);
    const block = fn.slice(admitted, fn.indexOf('},', admitted));
    expect(block).toMatch(/signalId: tradeId,/);
  });
});
