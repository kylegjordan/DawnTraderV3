import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { computeNetExpectancyKernel, KERNEL_DEFAULT_DI } from '../../core/calculations/net-expectancy-kernel.js';
import { stampInput } from '../../services/input-provenance.js';

const runnerSrc = readFileSync(join(process.cwd(), 'server/services/vts-runner.ts'), 'utf8');
const runner = ts.createSourceFile('vts-runner.ts', runnerSrc, ts.ScriptTarget.Latest, true);
const handoff = runner.statements.find(
  node => ts.isFunctionDeclaration(node) && node.name?.text === 'getIdealPoolPairs',
);
const handoffJs = ts.transpileModule(handoff!.getText(runner), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText;

describe('row 99a — VTS FX5 hand-off', () => {
  it.each(['scanner', 'cold start'])('carries finite DI and DBS from %s', async branch => {
    const survivors = [30, 0, undefined, NaN, Infinity, -Infinity, 50, 40, 100, 7].map((di, index) => ({
      symbol: `PAIR${index}/USD`,
      pool: 'ideal',
      sourcePool: 'pattern',
      di,
      dbsScore: 0.1,
      dbsCategory: 'UP_MODERATE',
      dbsSlope: 0.05,
    }));
    const getActivePool = vi.fn(() => survivors);
    // Execute the actual hand-off with controlled upstream data. Importing the full runner initializes services.
    const result = await runInNewContext(`${handoffJs}\ngetIdealPoolPairs()`, {
      fx5Scanner: { getCurrentScanBatch: () => branch === 'scanner' ? survivors : survivors.slice(0, 9) },
      activeFilterPool: { getActivePool },
      isQuantPool: (pool: string) => pool.startsWith('quant'),
      normalizeToInternalSymbol: (symbol: string) => symbol,
      getSymbolMappingDetails: () => ({ mappable: true }),
      vtsConfig: { pairsPerCycle: survivors.length },
      console: { log: vi.fn(), warn: vi.fn() },
    });

    expect(result.map((pair: { di?: number }) => pair.di)).toEqual([
      30, 0, undefined, undefined, undefined, undefined, 50, 40, 100, 7,
    ]);
    expect(result[0]).toMatchObject({
      pool: branch === 'scanner' ? 'ideal' : 'rotational',
      sourcePool: branch === 'scanner' ? 'pattern' : 'quant-trend',
      dbsScore: 0.1,
      dbsCategory: 'UP_MODERATE',
      dbsSlope: 0.05,
    });
    expect(getActivePool).toHaveBeenCalledTimes(branch === 'scanner' ? 0 : 1);
  });

  it('passes the typed DI into the kernel path and uses it for the diagnostic', () => {
    expect(runnerSrc).toMatch(/generatePhase10Signal\(pair\.symbol,[^\n]+pairPropagatedDbs, pair\.di\)/);
    expect(runnerSrc).toContain('DI=${pair.di.toFixed(2)}');
  });
});

describe('row 99a — kernel and capture controls', () => {
  const input = {
    entryPrice: 100,
    stopPrice: 98,
    targetPrice: 102,
    totalFriction: 0.1,
    minPWin: 0.4,
    maxPWin: 0.6,
    diPWinFactor: 200,
  };

  it.each([[30, 0.55], [40, 0.60], [100, 0.60], [0, 0.40]])('DI %s gives pWin %s on quant-trend', (DI, expected) => {
    expect(computeNetExpectancyKernel({ ...input, sourcePool: 'quant-trend', DI }).pWin).toBeCloseTo(expected);
  });

  it('strong-trend pWin follows DBS with DI omitted or present', () => {
    const strongTrend = { ...input, sourcePool: 'quant-strong_trend', dbsScore: 0.2 };
    for (const DI of [undefined, 0, 30, 100]) {
      expect(computeNetExpectancyKernel({ ...strongTrend, DI }).pWin).toBeCloseTo(0.5);
    }
  });

  it('stamps measured DI and the missing-input default distinctly', () => {
    expect(stampInput(30, KERNEL_DEFAULT_DI)).toEqual({ used: 30, measured: 30, provenance: 'measured' });
    expect(stampInput(undefined, KERNEL_DEFAULT_DI)).toEqual({ used: 50, measured: null, provenance: 'defaulted' });
    expect(computeNetExpectancyKernel({ ...input, sourcePool: 'quant-trend' }).pWin).toBe(0.60);
  });
});
