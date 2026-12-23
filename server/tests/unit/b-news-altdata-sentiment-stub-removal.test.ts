// B-NEWS-ALTDATA-LAYER objective 6 (sprint row 124c), increment 1: the constant 0.5 sentiment stub is removed from
// FeatureEnrichmentService, and the formula audit's use of the same service keeps working. The formula audit reaches
// calculateRSI / calculateSMASlope / calculateVolumeDelta through `as any` (formula-audit.ts), so tsc cannot see those
// calls: renaming or removing one compiles and breaks the audit at run time. This file is the fence for them.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FeatureEnrichmentService } from '../../services/feature-enrichment';

const SOURCE = readFileSync(join(__dirname, '../../services/feature-enrichment.ts'), 'utf8');
const AUDIT = readFileSync(join(__dirname, '../../services/formula-audit.ts'), 'utf8');
const PRICES = Array.from({ length: 30 }, (_, i) => 100 + Math.sin(i / 3) * 4 + i * 0.2);
const VOLUMES = Array.from({ length: 30 }, (_, i) => 1000 + (i % 7) * 50);

describe('the sentiment stub is gone (A1, A4)', () => {
  it('the service source carries no sentiment token', () => {
    expect(
      /sentiment/i.test(SOURCE),
      'This fence was written when the constant 0.5 sentiment stub was cut (B-NEWS-ALTDATA-LAYER objective 6). '
        + 'If a REAL sentiment input is now being added here, that is a design change: update this test with it, '
        + 'and note that the batch\'s news capture was designed not to route through this service.',
    ).toBe(false);
  });

  it('the insufficient-data default returns exactly the seven remaining keys, by name', () => {
    const svc = new FeatureEnrichmentService() as any;
    const d = svc.getDefaultFeatures('BTC');
    expect(Object.keys(d).sort()).toEqual(
      ['momentumIndex', 'rsi', 'sectorCorrelation', 'smaSlope', 'symbol', 'timestamp', 'volumeDelta'],
    );
  });
});

describe('the formula audit\'s as-any dependency survives (A3)', () => {
  const svc = new FeatureEnrichmentService() as any;
  const calls: Array<[string, () => unknown]> = [
    ['calculateRSI', () => svc.calculateRSI(PRICES, 14)],
    ['calculateSMASlope', () => svc.calculateSMASlope(PRICES, 20)],
    ['calculateVolumeDelta', () => svc.calculateVolumeDelta(VOLUMES)],
  ];
  for (const [name, call] of calls) {
    it(`${name} exists, is called by the formula audit, and returns a finite number`, () => {
      expect(typeof svc[name]).toBe('function');
      expect(AUDIT).toContain(`(featureService as any).${name}(`);
      const v = call();
      expect(typeof v).toBe('number');
      expect(Number.isFinite(v as number)).toBe(true);
    });
  }

  it('the formula audit\'s three line fields point at the three method declarations', () => {
    const lines = SOURCE.split('\n');
    for (const [name, method] of [['RSI', 'calculateRSI'], ['SMA Slope', 'calculateSMASlope'], ['Volume Delta', 'calculateVolumeDelta']]) {
      const m = AUDIT.match(new RegExp(`name: '${name}',\\s*file: 'server/services/feature-enrichment.ts',\\s*line: (\\d+),`));
      expect(m, name).not.toBeNull();
      expect(lines[Number(m![1]) - 1], name).toContain(`private ${method}(`);
    }
  });
});
