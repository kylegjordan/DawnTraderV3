/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P12 — the cutover-moment read stays pinned to its sources.
 *
 * `scripts/symbol-class-cutover-read.py` runs on staging over stdin, so it cannot import the TypeScript lists it
 * classifies by. This test is the fence that stops the copy drifting: the family list must equal
 * INSTRUMENT_ALERT_FAMILIES and the class list must equal the values of ASSET_CLASSES. A family added in TypeScript
 * and missed here would make the read report that family's in-flight rows as absent — silence that is not evidence.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { INSTRUMENT_ALERT_FAMILIES, UNCLASSED_MARKER } from '../../services/instrument-alert-keys.js';
import { ASSET_CLASSES } from '../../../shared/asset-classes.js';

const src = readFileSync(resolve(__dirname, '../../../scripts/symbol-class-cutover-read.py'), 'utf8');

function block(open: string, close: string): string[] {
  const start = src.indexOf(open);
  expect(start).toBeGreaterThan(-1);
  const end = src.indexOf(close, start + open.length);
  expect(end).toBeGreaterThan(start);
  return [...src.slice(start + open.length, end).matchAll(/'([a-z_-]+)'/g)].map((m) => m[1]);
}

describe('B-SYMBOL-CLASS-IDENTITY P12 — cutover read pinned to its sources', () => {
  it('the family list equals INSTRUMENT_ALERT_FAMILIES, in order', () => {
    expect(block('FAMILIES = [', ']')).toEqual([...INSTRUMENT_ALERT_FAMILIES]);
  });
  it('the class list equals the values of ASSET_CLASSES', () => {
    expect(block('VALID_CLASSES = {', '}').sort()).toEqual(Object.values(ASSET_CLASSES).slice().sort());
  });
  it('the fallback marker matches the builder', () => {
    expect(src).toContain(`UNCLASSED = '${UNCLASSED_MARKER}'`);
  });
  it('NEGATIVE CONTROL: the block reader would see a missing family (it is not vacuous)', () => {
    const fams = block('FAMILIES = [', ']');
    expect(fams.length).toBe(INSTRUMENT_ALERT_FAMILIES.length);
    expect(fams.slice(1)).not.toEqual([...INSTRUMENT_ALERT_FAMILIES]);
  });
});
