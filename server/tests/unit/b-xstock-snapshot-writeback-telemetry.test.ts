import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// B-XSTOCK-BAR-AVAILABILITY Step 9 (#707, Langston Step-4 finding): the live write-back counts the rows it wrote
// and the certified rows its statement skipped, instead of the rows it attempted.

const { execute, aggregateLegacy } = vi.hoisted(() => ({
  execute: vi.fn(),
  aggregateLegacy: vi.fn(),
}));

vi.mock('../../db.js', () => ({ db: { execute } }));
vi.mock('../../asset_classes/xstock_spot/ohlc-aggregator.js', () => ({
  aggregateXstockOHLC: aggregateLegacy,
}));
vi.mock('../../asset_classes/xstock_spot/availability-aggregator.js', () => ({
  aggregateAvailableXstockOHLC: vi.fn(),
  assertEligibleXstockAggregate: vi.fn(),
}));
vi.mock('../../services/passive-archive/xstock-bar-availability.js', () => ({
  XSTOCK_BAR_AVAILABILITY_CONTRACT: 'xstock-bar-availability/v1',
}));

import { xstockOhlcCache } from '../../services/xstock-ohlc-cache.js';

const HOUR = 3_600_000;
const base = Date.UTC(2026, 11, 22, 15);
const liveBars = [0, 1, 2].map((i) => ({
  timestamp: base + i * HOUR, open: 10, high: 11, low: 9, close: 10.5, volume: 100,
}));

let logSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  xstockOhlcCache._resetForTests();
  execute.mockReset();
  aggregateLegacy.mockReset();
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
});

afterEach(() => {
  logSpy.mockRestore();
});

async function runWriteBack(writeBackResult: unknown): Promise<string> {
  execute
    .mockResolvedValueOnce({ rows: [] }) // snapshot read
    .mockResolvedValueOnce(writeBackResult); // the write-back statement
  aggregateLegacy.mockResolvedValueOnce(new Map([['T707/USD', liveBars]]));
  await xstockOhlcCache.getOHLCDataBatch(['T707/USD'], 60);
  await vi.waitFor(() => {
    expect(logSpy.mock.calls.some((c) => String(c[0]).includes('[SNAPSHOT_WRITEBACK]'))).toBe(true);
  });
  expect(execute).toHaveBeenCalledTimes(2);
  return String(logSpy.mock.calls.find((c) => String(c[0]).includes('[SNAPSHOT_WRITEBACK]'))![0]);
}

describe('B-XSTOCK-BAR-AVAILABILITY live write-back telemetry', () => {
  it('counts written and skipped rows from the statement row count', async () => {
    const line = await runWriteBack({ rowCount: 1, rows: [] });
    expect(line).toContain('rows_attempted=3 rows_written=1 rows_skipped_certified=2');
    const stats = xstockOhlcCache.getStats();
    expect(stats.snapshotWriteBackCount).toBe(1);
    expect(stats.snapshotWriteBackSkipped).toBe(2);
    expect(stats.snapshotWriteBackUnknown).toBe(0);
  });

  it('control: with nothing skipped, written equals attempted and the skip counter stays at zero', async () => {
    const line = await runWriteBack({ rowCount: 3, rows: [] });
    expect(line).toContain('rows_attempted=3 rows_written=3 rows_skipped_certified=0');
    const stats = xstockOhlcCache.getStats();
    expect(stats.snapshotWriteBackCount).toBe(3);
    expect(stats.snapshotWriteBackSkipped).toBe(0);
    expect(stats.snapshotWriteBackUnknown).toBe(0);
  });

  it.each([
    ['missing', { rows: [] }],
    ['null', { rowCount: null, rows: [] }],
    ['larger than attempted', { rowCount: 4, rows: [] }],
  ])('a %s row count is logged as unknown, counts no rows, and counts one unknown statement', async (_label, result) => {
    const line = await runWriteBack(result);
    expect(line).toContain('rows_attempted=3 rows_written=unknown rows_skipped_certified=unknown');
    const stats = xstockOhlcCache.getStats();
    expect(stats.snapshotWriteBackCount).toBe(0);
    expect(stats.snapshotWriteBackSkipped).toBe(0);
    // The skip zero above is byte-identical to the clean control; this field is what tells them apart.
    expect(stats.snapshotWriteBackUnknown).toBe(1);
  });
});
