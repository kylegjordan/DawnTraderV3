import { afterEach, expect, it, vi } from 'vitest';
import { writeSync } from 'node:fs';
import { flushCounterCheckpoints } from '../../core/observability/shutdown-flush-registry.js';
import {
  _resetRestRttForTests, getRestRtt, restRttOk, restRttSend, startRestRttSnapshotLogging,
} from '../../services/market-data/rest-rtt-telemetry.js';

vi.mock('node:fs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('node:fs')>()),
  writeSync: vi.fn((_fd: number, bytes: Buffer) => bytes.length),
}));

vi.mock('../../core/process-identity.js', () => ({
  bootId: '00000000-0000-4000-8000-000000000001',
  buildSha: 'a'.repeat(40),
}));

const hourMs = 60 * 60 * 1000;
const startedAtMs = Date.parse('2026-12-29T14:00:00Z');

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

it('writes cumulative receipts to stderr at the hourly boundary and before shutdown', () => {
  vi.useFakeTimers();
  vi.setSystemTime(startedAtMs);
  _resetRestRttForTests(startedAtMs);
  startRestRttSnapshotLogging();
  restRttOk(restRttSend('rest_poller'), ['XBTUSD']);

  vi.advanceTimersByTime(hourMs - 1);
  expect(writeSync).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(writeSync).toHaveBeenCalledTimes(1);
  const hourlyBoundary = getRestRtt();

  restRttOk(restRttSend('rest_adapter'), ['ETHUSD']);
  vi.advanceTimersByTime(5);
  const closingBoundary = getRestRtt();
  expect(flushCounterCheckpoints()).toEqual([]);
  vi.advanceTimersByTime(hourMs);
  expect(writeSync).toHaveBeenCalledTimes(2);

  const records = vi.mocked(writeSync).mock.calls.map(([fd, buffer]) => {
    expect(fd).toBe(2);
    const line = buffer.toString();
    expect(line).toMatch(/^\[REST-RTT\]\[SNAPSHOT\] [^\n]+\n$/);
    return JSON.parse(line.slice('[REST-RTT][SNAPSHOT] '.length));
  });
  expect(records).toMatchObject([
    { reason: 'hourly', capturedAtMs: startedAtMs + hourMs,
      writers: { rest_poller: { rSamples: 1 }, rest_adapter: { rSamples: 0 } } },
    { reason: 'shutdown', capturedAtMs: startedAtMs + hourMs + 5,
      writers: { rest_poller: { rSamples: 1 }, rest_adapter: { rSamples: 1 } } },
  ]);
  expect(records).toEqual([
    { reason: 'hourly', ...hourlyBoundary },
    { reason: 'shutdown', ...closingBoundary },
  ]);
  expect(closingBoundary).toMatchObject({
    buildSha: 'a'.repeat(40), bootId: '00000000-0000-4000-8000-000000000001',
    pid: process.pid, startedAtMs,
  });
});

it('reports a failed hourly write and still tries the final snapshot', () => {
  vi.useFakeTimers();
  vi.setSystemTime(startedAtMs);
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  const error = new Error('simulated stderr write failure');
  vi.mocked(writeSync).mockImplementationOnce(() => { throw error; });
  _resetRestRttForTests(startedAtMs);
  startRestRttSnapshotLogging();

  vi.advanceTimersByTime(hourMs);
  expect(errorLog).toHaveBeenCalledWith(expect.stringContaining('[REST-RTT][SNAPSHOT_FAILED] hourly'), error);
  expect(flushCounterCheckpoints()).toEqual([]);
  expect(writeSync).toHaveBeenCalledTimes(2);
});
