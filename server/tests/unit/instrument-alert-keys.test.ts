/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P11 — the per-instrument alert dedupe key builder.
 *
 * Proves: a coin and a same-ticker xStock get DISTINCT keys; a classed key round-trips; the builder never throws and
 * refuses an invalid class onto the loud `unclassed` fallback (counted every call, warned once per input); the fallback
 * and every foreign key fail to parse; and the selector escapes `|` — with a NEGATIVE CONTROL showing the unescaped
 * pattern would select a key of another family (Langston's Step-2 PROCEED, condition P11).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  INSTRUMENT_ALERT_FAMILIES, UNCLASSED_MARKER, instrumentAlertKey, instrumentAlertKeyPrefix, instrumentAlertKeyPattern,
  parseInstrumentAlertKey, getInstrumentAlertKeyRefusalCount, __resetInstrumentAlertKeyStateForTests,
} from '../../services/instrument-alert-keys.js';

describe('B-SYMBOL-CLASS-IDENTITY P11 — instrument alert keys', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    __resetInstrumentAlertKeyStateForTests();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  it('a coin and a same-ticker xStock get distinct keys in every family (DASH/USD: Dash vs DoorDash)', () => {
    for (const fam of INSTRUMENT_ALERT_FAMILIES) {
      const c = instrumentAlertKey(fam, 'paper', 'crypto_spot', 'DASH/USD');
      const x = instrumentAlertKey(fam, 'paper', 'xstock_spot', 'DASH/USD');
      expect(c).toBe(`${fam}-paper-crypto_spot|DASH/USD`);
      expect(x).toBe(`${fam}-paper-xstock_spot|DASH/USD`);
      expect(c).not.toBe(x);
    }
    expect(getInstrumentAlertKeyRefusalCount()).toBe(0);
    expect(warn).not.toHaveBeenCalled();
  });

  it('a classed key round-trips through the parser, per family and per mode', () => {
    for (const fam of INSTRUMENT_ALERT_FAMILIES) {
      for (const mode of ['paper', 'live']) {
        const k = instrumentAlertKey(fam, mode, 'xstock_spot', 'CAG/USD');
        expect(k.startsWith(instrumentAlertKeyPrefix(fam, mode))).toBe(true);
        expect(parseInstrumentAlertKey(fam, mode, k)).toEqual({ assetClass: 'xstock_spot', symbol: 'CAG/USD' });
      }
    }
  });

  it('an invalid class never throws: the alert is keyed on the loud unclassed fallback, counted every call, warned once per input', () => {
    for (const bad of [null, undefined, '', 'stocks', 42]) {
      expect(() => instrumentAlertKey('close-refused', 'paper', bad, 'BTC/USD')).not.toThrow();
    }
    expect(getInstrumentAlertKeyRefusalCount()).toBe(5);
    expect(warn).toHaveBeenCalledTimes(5);
    const k1 = instrumentAlertKey('close-refused', 'paper', null, 'BTC/USD');
    const k2 = instrumentAlertKey('close-refused', 'paper', null, 'BTC/USD');
    expect(k1).toBe(`close-refused-paper-${UNCLASSED_MARKER}|BTC/USD`);
    expect(k2).toBe(k1);
    expect(getInstrumentAlertKeyRefusalCount()).toBe(7); // counted on every call…
    expect(warn).toHaveBeenCalledTimes(5); // …but the repeated input is not re-warned
    expect(String(warn.mock.calls[0][0])).toContain('[B-SYMBOL-CLASS-IDENTITY][ALERT-KEY][REFUSED]');
  });

  it('an unkeyable symbol with a valid class is refused the same way, never thrown', () => {
    expect(() => instrumentAlertKey('price-skip', 'paper', 'crypto_spot', '')).not.toThrow();
    expect(instrumentAlertKey('price-skip', 'paper', 'crypto_spot', '')).toBe(`price-skip-paper-${UNCLASSED_MARKER}|`);
    expect(getInstrumentAlertKeyRefusalCount()).toBe(2);
  });

  it('the fallback key, a bogus class, a legacy bare key, another family and another mode all fail to parse', () => {
    const fallback = instrumentAlertKey('price-skip', 'paper', null, 'CAG/USD');
    expect(parseInstrumentAlertKey('price-skip', 'paper', fallback)).toBeNull();
    expect(parseInstrumentAlertKey('price-skip', 'paper', 'price-skip-paper-bogus_class|CAG/USD')).toBeNull();
    expect(parseInstrumentAlertKey('price-skip', 'paper', 'price-skip-paper-CAG/USD')).toBeNull();
    expect(parseInstrumentAlertKey('price-skip', 'paper', 'close-refused-paper-crypto_spot|BTC/USD')).toBeNull();
    expect(parseInstrumentAlertKey('price-skip', 'paper', 'price-skip-live-crypto_spot|BTC/USD')).toBeNull();
    expect(parseInstrumentAlertKey('price-skip', 'paper', 42 as unknown as string)).toBeNull();
  });

  it('NEGATIVE CONTROL: the escaped selector rejects another family\'s key that the UNESCAPED pattern would accept', () => {
    const foreign = 'close-refused-paper-crypto_spot|BTC/USD';
    // Unescaped, `|` is alternation: `^price-skip-paper-([a-z_]+)` OR `(.+)$` — the right arm matches anything.
    const unescaped = new RegExp('^price-skip-paper-([a-z_]+)|(.+)$');
    expect(unescaped.test(foreign)).toBe(true); // the instrument CAN fail…
    expect(instrumentAlertKeyPattern('price-skip', 'paper').test(foreign)).toBe(false); // …and the real selector does not
    expect(instrumentAlertKeyPattern('price-skip', 'paper').test('price-skip-paper-crypto_spot|BTC/USD')).toBe(true);
  });
});
