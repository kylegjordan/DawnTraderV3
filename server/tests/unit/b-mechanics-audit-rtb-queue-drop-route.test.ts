/**
 * B-MECHANICS-AUDIT P-1 — the RTB queue-drop counter is READ at runtime, on the diagnostics route,
 * and still WRITTEN by the orchestrator's queue catch.
 *
 * P19-B3b (2026-06-13) added `recordQueueFailure` / `getQueueFailureStats()` so a dropped SQE-qualified
 * signal is caught "by a number, not by reading orchestrator logs" (Langston Q3, `PHASE_19_PLAN.md`:
 * "observable counter ... not just a louder log"). Its comment said the count was "exposed on
 * health/diagnostics", but nothing outside a unit test ever called the getter, so at runtime the count
 * was visible only in the `[RTB_QUEUE_DROP][CRITICAL]` log line.
 * Langston r2 ruled the exposure a RESTORE of that design, and ruled this fence part of the restore:
 * the B3b test covers the getter, and nothing covered a caller, which is how the caller went missing.
 * Langston Step 4 added the other caller: the B3b test calls `recordQueueFailure` directly, so deleting
 * the orchestrator's call would leave every test green and turn the count into a zero that reads as health.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const ROUTES_SRC = readFileSync(resolve(__dirname, '../../routes.ts'), 'utf8');
const ORCH_SRC = readFileSync(resolve(__dirname, '../../services/signal-orchestrator.ts'), 'utf8');

function routeBlock(marker: string): string {
  const at = ROUTES_SRC.indexOf(marker);
  expect(at, `route not found: ${marker}`).toBeGreaterThan(-1);
  const next = ROUTES_SRC.indexOf('apiRouter.', at + marker.length);
  return ROUTES_SRC.slice(at, next === -1 ? undefined : next);
}

describe('[B-MECHANICS-AUDIT P-1] RTB queue-drop count on /diagnostics/rtb-queue/stats', () => {
  const route = routeBlock("apiRouter.get('/diagnostics/rtb-queue/stats'");

  it('reads the count from the B3b getter', () => {
    expect(route).toMatch(/readyToBuyService\.getQueueFailureStats\(\)/);
  });

  it('carries its process-wide, all-modes scope in the payload, not only in a comment', () => {
    expect(route).toMatch(/scope: 'process_since_start_all_modes'/);
    expect(route).toMatch(/count: queueFailures\.count/);
    expect(route).toMatch(/at: new Date\(queueFailures\.last\.at\)\.toISOString\(\)/);
  });

  it('returns it in the success response, alongside the per-mode queue stats', () => {
    const body = route.slice(route.indexOf('res.json({'), route.indexOf('} catch'));
    expect(body).toMatch(/\bstats,/);
    expect(body).toMatch(/\bqueueDrops,/);
  });

  it('the getter it reads still returns the count and the last failure', () => {
    const svc = readFileSync(resolve(__dirname, '../../core/rtb/ready_to_buy_service.ts'), 'utf8');
    expect(svc).toMatch(/getQueueFailureStats\(\): \{ count: number; last:/);
  });
});

describe('[B-MECHANICS-AUDIT P-1] the write side: the orchestrator queue catch still records the drop', () => {
  it('queueSQESignal rejection is routed to recordQueueFailure', () => {
    const at = ORCH_SRC.indexOf('readyToBuyService.queueSQESignal(sqeSignalInput).catch(');
    expect(at, 'the orchestrator queue call is missing').toBeGreaterThan(-1);
    const handler = ORCH_SRC.slice(at, ORCH_SRC.indexOf('});', at));
    expect(handler).toMatch(/readyToBuyService\.recordQueueFailure\(rawSignal\.symbol, strategyId, err\)/);
  });
});
