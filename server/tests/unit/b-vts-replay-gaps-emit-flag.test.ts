/**
 * B-VTS-REPLAY-GAPS P-5.2 — the factor ablation emitter's on/off setting.
 *
 * Langston Step-2 answer 2 (round 1, ruling 1580777633116065914): a MISSING
 * `ablation_framework.b67_0_ablation_emit_enabled` row is not read as "on" in
 * silence, and not read as "off" either. Emit continues and ONE alert is raised
 * per process. `false` still disables emit; `true` emits with no alert.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({
  getConstant: vi.fn(),
  addAlert: vi.fn(),
  values: vi.fn(),
}));

vi.mock('../../db.js', () => ({
  db: { insert: () => ({ values: h.values }) },
}));
vi.mock('../../services/module-constants-service.js', () => ({
  getConstant: h.getConstant,
  GLOBAL_KEY: {},
}));
vi.mock('../../services/system-alerts.js', () => ({
  addAlert: h.addAlert,
}));

import {
  emitAblationRecord,
  __resetEmitFlagMissingLatchForTests,
  type FactorAlternate,
  type RegimeDecision,
} from '../../services/factor-ablation-emitter.js';

const real: RegimeDecision = { regimeLabel: 'TREND_FRIENDLY_STABLE', confidence: 0.6, admissionPossible: true };
const alts: FactorAlternate[] = [
  { factorName: 'b68_3_pair_correlation', factorState: 'alternate_disabled', alternateDecision: { ...real, confidence: 0.55 } },
];

/** emitAblationRecord is fire-and-forget; let its async body run to completion. */
async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r));
}

function emitOnce(id: string): void {
  emitAblationRecord({ kind: 'vts_trade', vtsTradeId: id }, 'BTC/USD', real, alts, 'crypto_spot', 'sma_trend_ride');
}

beforeEach(() => {
  h.getConstant.mockReset();
  h.addAlert.mockReset().mockResolvedValue({});
  h.values.mockReset().mockResolvedValue(undefined);
  __resetEmitFlagMissingLatchForTests();
});

describe('B-VTS-REPLAY-GAPS P-5.2 — emit flag', () => {
  it('row MISSING: emits every time and raises exactly one alert per process', async () => {
    h.getConstant.mockResolvedValue(undefined);
    emitOnce('t1');
    emitOnce('t2');
    emitOnce('t3');
    await flush();
    expect(h.values).toHaveBeenCalledTimes(3);
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    const opts = h.addAlert.mock.calls[0][0];
    expect(opts.dedupe_key).toBe('ablation-emit-flag-missing');
    expect(opts.category).toBe('breakage');
  });

  it('row false: no emit and no alert', async () => {
    h.getConstant.mockResolvedValue(false);
    emitOnce('t1');
    await flush();
    expect(h.values).not.toHaveBeenCalled();
    expect(h.addAlert).not.toHaveBeenCalled();
  });

  it('row true: emits with no alert', async () => {
    h.getConstant.mockResolvedValue(true);
    emitOnce('t1');
    await flush();
    expect(h.values).toHaveBeenCalledTimes(1);
    expect(h.addAlert).not.toHaveBeenCalled();
  });

  it('an alert failure never blocks the emit', async () => {
    h.getConstant.mockResolvedValue(undefined);
    h.addAlert.mockRejectedValue(new Error('alert store down'));
    emitOnce('t1');
    await flush();
    expect(h.values).toHaveBeenCalledTimes(1);
  });
});
