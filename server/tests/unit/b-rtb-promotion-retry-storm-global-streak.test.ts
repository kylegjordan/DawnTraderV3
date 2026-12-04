/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, sprint row 9j) — gate C re-roll, C-1-a (Langston): the §8.5 RESTORE_GLOBAL streak
 * settle. Only a pass that WALKED its candidate slice ends the streaks it did not see; a pass stopped by a fault (the slot-count read,
 * the pass-level state read, an unresolved pre-claim park, a failed cooldown read) bumps — and may alert — the one cause it
 * saw and ends nothing, so a recurring blip cannot reset another cause's streak and suppress its 20-pass alert forever.
 *
 * Behaviour, not source: the real method runs against a minimal `this` (Map + alert spy).
 * POSITIVE CONTROL: against `eff31635a` (one-argument settle, unconditional delete loop) test 2 fails — the fault-stop
 * pass deletes `class_paused` and its count restarts at 1 — and test 3 never raises the alert.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('../../services/system-alerts.js', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  addAlert: vi.fn(async () => undefined),
}));

import { ActiveExecutionEngine } from '../../services/active-execution-engine.js';

type Streak = { count: number; since: string; alerted: boolean };
type Settle = (this: unknown, passCauses: ReadonlySet<string>, walked: boolean) => void;
const settle = (ActiveExecutionEngine.prototype as unknown as { settlePromotionGlobalStreaks: Settle }).settlePromotionGlobalStreaks;

const fake = () => ({ promotionGlobalStreak: new Map<string, Streak>(), raisePromotionGlobalAlert: vi.fn(async () => undefined), mode: 'paper' });

describe('C-1-a — a fault stop bumps what it saw and ends nothing; only a walked pass ends unseen streaks', () => {
  it('1. a walked pass ends every streak it did not see, and a walked pass that saw nothing ends them all', () => {
    const t = fake();
    settle.call(t, new Set(['class_paused', 'guardrail_read']), true);
    settle.call(t, new Set(['class_paused']), true);
    expect([...t.promotionGlobalStreak.keys()]).toEqual(['class_paused']);
    expect(t.promotionGlobalStreak.get('class_paused')!.count).toBe(2);
    settle.call(t, new Set(), true);
    expect(t.promotionGlobalStreak.size).toBe(0);
  });

  it('2. ★ a fault stop that saw only guardrail_read leaves class_paused intact and bumps guardrail_read', () => {
    const t = fake();
    for (let i = 0; i < 5; i++) settle.call(t, new Set(['class_paused']), true);
    const since = t.promotionGlobalStreak.get('class_paused')!.since;
    settle.call(t, new Set(['guardrail_read']), false);
    expect(t.promotionGlobalStreak.get('class_paused')).toEqual({ count: 5, since, alerted: false });
    expect(t.promotionGlobalStreak.get('guardrail_read')!.count).toBe(1);
    // an empty fault stop (nothing observed) ends nothing either
    settle.call(t, new Set(), false);
    expect(t.promotionGlobalStreak.size).toBe(2);
  });

  it('3. ★ a cause interleaved with recurring fault stops still reaches the 20-pass alert, once', () => {
    const t = fake();
    for (let i = 0; i < 20; i++) {
      settle.call(t, new Set(['class_paused']), true);
      settle.call(t, new Set(['guardrail_read']), false); // the blip on the pass in between
    }
    const calls = t.raisePromotionGlobalAlert.mock.calls.map((c: unknown[]) => c[0]);
    expect(calls).toContain('class_paused');
    // the blip itself never runs 20 in a row — each walked pass between them ends it — so it raises nothing
    expect(calls).not.toContain('guardrail_read');
    expect(calls.filter((c: unknown) => c === 'class_paused').length).toBe(1);
    expect(t.promotionGlobalStreak.get('class_paused')!.count).toBe(20);
  });

  it('4. the next walked pass that does not see the fault cause ends it — walked passes still decide', () => {
    const t = fake();
    settle.call(t, new Set(['guardrail_read']), false);
    settle.call(t, new Set(['class_paused']), true);
    expect([...t.promotionGlobalStreak.keys()]).toEqual(['class_paused']);
  });
});
