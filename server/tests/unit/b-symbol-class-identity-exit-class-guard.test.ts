/**
 * B-SYMBOL-CLASS-IDENTITY G3a r2 (B) — the paper exit check VALIDATES the position's asset class instead of casting it
 * (Langston `1577648738460110991` item (B), confirmed `1577653798019534931`).
 *
 * Before: `(position as any).assetClass` was refused only when FALSY, so a non-empty string naming no asset class passed
 * the check and failed later, at the instrument key, far from the row that carried it.
 * After: `asValidAssetClass` decides, and anything it rejects raises `TEC_PE_MISSING_ASSET_CLASS` at the row.
 *
 * `checkExitConditions` is private and has no behavioural driver in the suite (every test that names it is a source
 * fence or a mock of it), so this is (1) a behavioural test of the predicate the guard rests on and (2) a source fence on
 * the guard itself, extracted from the throw back to the read. Mutation: restoring the bare cast fails test 2.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { asValidAssetClass } from '../../../shared/asset-classes';

const AEE = readFileSync(join(__dirname, '..', '..', 'services', 'active-execution-engine.ts'), 'utf8')
  .split(String.fromCharCode(13)).join('');

describe('G3a r2 (B) — the exit check validates the position asset class', () => {
  it('1. the predicate admits the two classes and rejects a non-empty string that names none (the case the cast let through)', () => {
    expect(asValidAssetClass('crypto_spot')).toBe('crypto_spot');
    expect(asValidAssetClass('xstock_spot')).toBe('xstock_spot');
    expect(asValidAssetClass('not_a_class')).toBeNull();
    expect(asValidAssetClass('')).toBeNull();
    expect(asValidAssetClass(undefined)).toBeNull();
    expect(asValidAssetClass(7)).toBeNull();
  });

  it('2. the TEC_PE_MISSING_ASSET_CLASS throw is decided by asValidAssetClass on the raw row value, not by a falsy check on a cast', () => {
    const throwAt = AEE.indexOf('[TEC_PE_MISSING_ASSET_CLASS]');
    expect(throwAt).toBeGreaterThan(0);
    expect(AEE.indexOf('[TEC_PE_MISSING_ASSET_CLASS]', throwAt + 1)).toBe(-1); // one site
    const readAt = AEE.lastIndexOf('const rawPositionAssetClass', throwAt);
    expect(readAt).toBeGreaterThan(0);
    const guard = AEE.slice(readAt, throwAt);
    expect(guard).toContain('asValidAssetClass(rawPositionAssetClass)');
    expect(guard).toMatch(/if \(positionAssetClass === null\)/);
    expect(guard).not.toMatch(/\(position as any\)\.assetClass/);
    expect(guard).not.toMatch(/if \(!positionAssetClass\)/);
  });
});
