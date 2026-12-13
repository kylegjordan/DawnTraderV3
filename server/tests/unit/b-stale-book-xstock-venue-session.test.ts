// B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) P-6 — `classifyXstockVenueSession`, the recorded xStock session at an instant.
// Eastern-time anchored (DST controls below); regular-session bounds come from the caller and are never defaulted.
import { describe, it, expect } from 'vitest';
import { classifyXstockVenueSession } from '../../asset_classes/xstock_spot/market-hours.js';

const OPEN = 570; // 09:30 ET — the caller's value in production comes from resolveXstockFillSafetyConfig()
const CLOSE = 960; // 16:00 ET
const at = (iso: string) => classifyXstockVenueSession(new Date(iso), OPEN, CLOSE);

describe('classifyXstockVenueSession', () => {
  it('weekday sessions in winter (EST, UTC-5)', () => {
    expect(at('2026-12-14T13:00:00Z')).toBe('extended'); // Mon 08:00 ET
    expect(at('2026-12-14T14:30:00Z')).toBe('regular'); // Mon 09:30 ET — the open is inclusive
    expect(at('2026-12-14T15:00:00Z')).toBe('regular'); // Mon 10:00 ET
    expect(at('2026-12-14T21:00:00Z')).toBe('extended'); // Mon 16:00 ET — the close is exclusive
    expect(at('2026-12-14T21:20:00Z')).toBe('transition_pause'); // Mon 16:20 ET — the 16:15 handoff
    expect(at('2026-12-14T22:00:00Z')).toBe('extended'); // Mon 17:00 ET
    expect(at('2026-12-15T01:20:00Z')).toBe('transition_pause'); // Mon 20:20 ET — the 20:15 handoff
    expect(at('2026-12-15T04:00:00Z')).toBe('overnight'); // Mon 23:00 ET
    expect(at('2026-12-15T08:00:00Z')).toBe('overnight'); // Tue 03:00 ET
    expect(at('2026-12-15T09:00:00Z')).toBe('extended'); // Tue 04:00 ET — extended opens
  });

  it('the weekend close and the Sunday reopen', () => {
    expect(at('2026-12-12T15:00:00Z')).toBe('weekend_closed'); // Sat
    expect(at('2026-12-19T02:00:00Z')).toBe('weekend_closed'); // Fri 21:00 ET
    expect(at('2026-12-13T23:00:00Z')).toBe('weekend_closed'); // Sun 18:00 ET
    expect(at('2026-12-14T01:20:00Z')).toBe('transition_pause'); // Sun 20:20 ET — sun_reopen
    expect(at('2026-12-14T01:40:00Z')).toBe('overnight'); // Sun 20:40 ET
  });

  it('is anchored to Eastern time across daylight saving (control: the same UTC instant reads differently)', () => {
    expect(at('2026-07-14T14:00:00Z')).toBe('regular'); // Tue 10:00 EDT
    expect(at('2026-12-15T14:00:00Z')).toBe('extended'); // Tue 09:00 EST
  });

  it('returns null, never a default, when the regular-session bounds are unresolved', () => {
    const d = new Date('2026-12-14T15:00:00Z');
    expect(classifyXstockVenueSession(d, null, CLOSE)).toBeNull();
    expect(classifyXstockVenueSession(d, OPEN, undefined)).toBeNull();
    expect(classifyXstockVenueSession(d, Number.NaN, CLOSE)).toBeNull();
  });

  it('uses the caller bounds, not hard-coded ones', () => {
    expect(classifyXstockVenueSession(new Date('2026-12-14T15:00:00Z'), 630, CLOSE)).toBe('extended'); // open moved to 10:30
  });
});
