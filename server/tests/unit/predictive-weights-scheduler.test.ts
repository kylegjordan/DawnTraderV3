import { afterEach, describe, expect, it, vi } from 'vitest';
import { SchedulerRegistry } from '../../services/scheduler-registry';

const { writeTransparency } = vi.hoisted(() => ({ writeTransparency: vi.fn(async () => undefined) }));
vi.mock('../../storage', () => ({ storage: { createTransparencyLog: writeTransparency } }));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('scheduler reporting for predictive weight recalibration', () => {
  it('carries manual and timer outcomes while preserving an unrelated task result', async () => {
    vi.useFakeTimers();
    const registry = new SchedulerRegistry();
    const outcomes = [
      { ok: false, outcome: 'held', message: 'Deployment readback holds predictive weights' },
      { ok: false, outcome: 'invalid', message: 'Predictive weight candidate refused' },
      { ok: true, outcome: 'unchanged', message: 'Predictive weights are unchanged' },
      { ok: true, outcome: 'committed', message: 'Predictive weight generation published' },
    ];
    const run = vi.fn(async () => outcomes.shift()!);
    const task = {
      name: 'predictive_weight_recalibration',
      description: 'fixture',
      frequency: 'weekly',
      intervalMs: 200,
      getInitialDelay: () => 100,
      lastRun: null,
      nextRun: null,
      status: 'idle' as const,
      reportsOutcome: true,
      run,
    };
    registry.registerTask(task);
    registry.registerTask({ ...task, name: 'unrelated', run: async () => {}, reportsOutcome: false });

    await expect(registry.executeTask(task.name)).resolves.toMatchObject({ ok: false, outcome: 'held' });
    expect(registry.getTaskStatus(task.name)).toMatchObject({ status: 'error', lastOutcome: 'held' });
    await registry.startTask(task.name);
    await vi.advanceTimersByTimeAsync(100);
    expect(registry.getTaskStatus(task.name)).toMatchObject({ status: 'error', lastOutcome: 'invalid' });
    await vi.advanceTimersByTimeAsync(100);
    expect(registry.getTaskStatus(task.name)).toMatchObject({ status: 'idle', lastOutcome: 'unchanged' });
    await vi.advanceTimersByTimeAsync(200);
    expect(registry.getTaskStatus(task.name)).toMatchObject({ status: 'idle', lastOutcome: 'committed' });
    registry.stopTask(task.name);
    expect(run).toHaveBeenCalledTimes(4);
    await expect(registry.executeTask('unrelated')).resolves.toBeUndefined();
    expect(writeTransparency).toHaveBeenCalledTimes(5);
    for (const [index, success, resultSummary] of [
      [1, false, 'Deployment readback holds predictive weights'],
      [2, false, 'Predictive weight candidate refused'],
      [3, true, 'Predictive weights are unchanged'],
      [4, true, 'Predictive weight generation published'],
      [5, true, 'Task completed successfully'],
    ] as const) {
      expect(writeTransparency).toHaveBeenNthCalledWith(index, expect.objectContaining({ success, resultSummary }));
    }
  });
});
