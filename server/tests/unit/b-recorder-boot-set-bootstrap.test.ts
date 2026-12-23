import { afterEach, describe, expect, it, vi } from 'vitest';

// B-RECORDER-BOOT-SET (row 118, #1072) P6 T4: with crypto capture DISABLED, the REAL bootstrap still writes this boot's
// record — not_started / capture_disabled, no coins — so the population read returns "empty, capture off" for the
// process instead of carrying the previous boot's list forward. And with capture ENABLED the bootstrap writes nothing
// itself (the archiver's start writes the record — b-universe-refresh-acts-recorder.test.ts T1-T7).
// Mocks follow b-db-size-relief-bootstrap-headroom.test.ts, which runs the same bootstrap.

const h = vi.hoisted(() => ({ cryptoEnabled: false as boolean | undefined }));

vi.mock('../../db.js', () => ({
  db: { execute: vi.fn(async () => ({ rows: [{ '?column?': 1 }] })) },
}));
vi.mock('../../markets/xstock-grid-refresher.js', () => ({ startXstockGridRefresher: vi.fn() }));
vi.mock('../../services/passive-archive/ticker-batch-writer.js', () => ({ startTickerWriter: vi.fn(), setTickerThrottle: vi.fn(), setTickerThrottleForClass: vi.fn() }));
vi.mock('../../services/passive-archive/ohlc-batch-writer.js', () => ({ startBatchWriter: vi.fn(), bufferOhlcBar: vi.fn() }));
vi.mock('../../services/passive-archive/equity-spot-archiver.js', () => ({ startEquitySpotArchiver: vi.fn(async () => {}) }));
vi.mock('../../services/passive-archive/equity-perp-archiver.js', () => ({ startEquityPerpArchiver: vi.fn(async () => {}) }));
vi.mock('../../services/passive-archive/crypto-spot-archiver.js', () => ({ startCryptoSpotArchiver: vi.fn(async () => {}) }));
vi.mock('../../services/passive-archive/crypto-perp-archiver.js', () => ({ startCryptoPerpArchiver: vi.fn(async () => {}) }));
vi.mock('../../services/crypto-universe-refresh-cron.js', () => ({ registerCryptoUniverseRefreshCron: vi.fn() }));
vi.mock('../../services/module-constants-service.js', () => ({
  getConstant: vi.fn(async (_m: string, name: string) => {
    if (name === 'b74_crypto_capture_enabled') return h.cryptoEnabled;
    if (name.endsWith('_capture_enabled')) return false; // keep the other archivers out of it
    return undefined;
  }),
  prefetchModule: vi.fn(async () => {}),
}));
vi.mock('../../services/passive-archive/xstock-bar-availability.js', () => ({ XSTOCK_BAR_WRITER_BOOT_ID: 'test', recordXstockLifecycleFailure: vi.fn(), registerXstockWriterBootStart: vi.fn() }));
vi.mock('../../services/passive-archive/xstock-bar-timing.js', () => ({ startXstockTimingReporter: vi.fn() }));

afterEach(async () => {
  const { _setBootRecordDepsForTests } = await import('../../services/passive-archive/crypto-recorder-boot-record.js');
  _setBootRecordDepsForTests(null);
  vi.restoreAllMocks();
});

async function runBootstrap(cryptoEnabled: boolean) {
  h.cryptoEnabled = cryptoEnabled;
  const rows: any[] = [];
  const { _setBootRecordDepsForTests } = await import('../../services/passive-archive/crypto-recorder-boot-record.js');
  _setBootRecordDepsForTests({
    insert: async (r) => { rows.push(r); },
    addAlert: async (a) => a,
    resolveAlert: async () => [],
    buildSha: async () => null,
    log: () => {},
    error: () => {},
  });
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { passiveArchiveBootstrap } = await import('../../startup/passive-archive-bootstrap.js');
  await passiveArchiveBootstrap();
  return rows;
}

describe('B-RECORDER-BOOT-SET T4 — the bootstrap with crypto capture disabled', () => {
  it('writes one not_started / capture_disabled record with no coins, before the bootstrap settles', async () => {
    const rows = await runBootstrap(false);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      outcome: 'not_started', notStartedReason: 'capture_disabled', symbols: [], symbolCount: 0, error: null,
    });
    const { startCryptoSpotArchiver } = await import('../../services/passive-archive/crypto-spot-archiver.js');
    expect(startCryptoSpotArchiver).not.toHaveBeenCalled();
  });

  it('with capture enabled the bootstrap writes no record of its own (the archiver start does)', async () => {
    const rows = await runBootstrap(true);
    expect(rows).toHaveLength(0);
    const { startCryptoSpotArchiver } = await import('../../services/passive-archive/crypto-spot-archiver.js');
    expect(startCryptoSpotArchiver).toHaveBeenCalled();
  });
});
