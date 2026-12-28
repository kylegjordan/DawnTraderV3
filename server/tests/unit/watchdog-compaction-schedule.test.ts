/**
 * B-XSTOCK-SCAN-STALLS freeze repair B3 piece 7 (design B r2 §4): when the staging liveness watchdog starts the daily
 * alert-store compaction. Pure decision tests, plus the budget the decision exists to protect.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

const mod = await import('../../scripts/staging-liveness-watchdog.mjs');
const { compactionDecision, COMPACT_KILL_MS, COMPACT_MAX_START_ELAPSED_MS, COMPACT_MIN_GAP_MS } = mod;

const at = (hhmm: string) => Date.parse(`2026-12-29T${hhmm}:00.000Z`);
const H = 3_600_000;

describe('compactionDecision', () => {
  it('runs when due, outside the quiet windows, with room left', () => {
    expect(compactionDecision({ nowMs: at('06:00'), lastLaunchMs: null, elapsedMs: 5_000 })).toEqual({ run: true, reason: 'due' });
  });

  it.each([['02:00'], ['02:30'], ['03:14'], ['14:30'], ['18:00'], ['20:59']])('holds in the quiet window at %s', (t) => {
    expect(compactionDecision({ nowMs: at(t), lastLaunchMs: null, elapsedMs: 0 })).toMatchObject({ run: false, reason: 'quiet window' });
  });

  it.each([['01:59'], ['03:15'], ['14:29'], ['21:00']])('runs at the window edge %s', (t) => {
    expect(compactionDecision({ nowMs: at(t), lastLaunchMs: null, elapsedMs: 0 }).run).toBe(true);
  });

  it('runs at most once in 24 h', () => {
    expect(compactionDecision({ nowMs: at('06:00'), lastLaunchMs: at('06:00') - 23 * H, elapsedMs: 0 }))
      .toMatchObject({ run: false, reason: 'ran within 24 h' });
    expect(compactionDecision({ nowMs: at('06:00'), lastLaunchMs: at('06:00') - COMPACT_MIN_GAP_MS, elapsedMs: 0 }).run).toBe(true);
  });

  it('skips a tick whose checks already used the budget', () => {
    expect(compactionDecision({ nowMs: at('06:00'), lastLaunchMs: null, elapsedMs: COMPACT_MAX_START_ELAPSED_MS + 1 }))
      .toMatchObject({ run: false });
  });

  it('keeps the latest possible end under the unit timeout', () => {
    const unit = fs.readFileSync('server/scripts/systemd/dawntrader-watchdog.service', 'utf8');
    const timeoutSec = Number(/^TimeoutStartSec=(\d+)$/m.exec(unit)?.[1]);
    expect(timeoutSec).toBeGreaterThan(0);
    expect(COMPACT_MAX_START_ELAPSED_MS + COMPACT_KILL_MS).toBeLessThan(timeoutSec * 1000);
  });

  it('is called from main after the pending retries, and runs node + tsx, not npm', () => {
    const src = fs.readFileSync('server/scripts/staging-liveness-watchdog.mjs', 'utf8');
    expect(src).toMatch(/await retryPending\(\);\s*\n\s*await maybeCompact\(runStartMs\);/);
    expect(src).toMatch(/pExecFile\(process\.execPath, \[\s*\n?\s*path\.join\(APP_DIR, 'node_modules\/tsx\/dist\/cli\.mjs'\), 'scripts\/system-alerts\.ts', 'compact'/);
  });
});
