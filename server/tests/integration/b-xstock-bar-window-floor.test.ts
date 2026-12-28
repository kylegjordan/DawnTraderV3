/**
 * B-XSTOCK-BAR-AVAILABILITY #707 (2026-12-28) — the aggregation window starts
 * on a bucket boundary. Real PostgreSQL proof.
 *
 * The defect: the lower bound was `cutoff - lookback`, which falls mid-bucket,
 * so the oldest bucket was aggregated from only the minutes after the cutoff.
 * The serving cache wrote that partial bar back over the complete stored one
 * (`xstock-ohlc-cache.ts` mergeBars + writeBackSnapshot), and with xStock
 * minutes arriving about 15 minutes late it did so on almost every pass.
 *
 * Isolation: every query runs on one dedicated session in which TEMP tables
 * named `xstock_spot_ohlc_1m` and `xstock_bar_revision_event` shadow the real
 * ones (pg_temp is searched first for relations). Nothing is written to a
 * shared table, so this cannot collide with the projection-contract guard the
 * revision test activates, and it leaves no rows behind.
 *
 * Each case carries a positive control: the same fixture run through the OLD
 * predicate (`interval_begin > cutoff - lookback`) must return the oldest
 * bucket THINNER than the full one. Without that control a pass could mean the
 * fixture never sat across the cutoff, and the test would prove nothing.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import pg from 'pg';

const h = vi.hoisted(() => ({ client: null as null | { query: (text: string, params?: unknown[]) => Promise<any> } }));

vi.mock('../../db.js', async () => {
  const { PgDialect } = await import('drizzle-orm/pg-core');
  const dialect = new PgDialect();
  const run = async (query: any) => {
    if (!h.client) throw new Error('[#707 window-floor] test client not connected');
    const compiled = dialect.sqlToQuery(query);
    return h.client.query(compiled.sql, compiled.params as unknown[]);
  };
  return {
    db: {
      execute: run,
      transaction: async (fn: (tx: { execute: typeof run }) => Promise<unknown>) => {
        await h.client!.query('BEGIN');
        try {
          const result = await fn({ execute: run });
          await h.client!.query('COMMIT');
          return result;
        } catch (error) {
          await h.client!.query('ROLLBACK');
          throw error;
        }
      },
    },
  };
});

import { aggregateXstockOHLC } from '../../asset_classes/xstock_spot/ohlc-aggregator.js';
import { previewAvailableXstockOHLC } from '../../asset_classes/xstock_spot/availability-aggregator.js';
import { aggregateLegacySymbol } from '../../../scripts/b-new-34b-prewarm-snapshot.js';

const RAW_DB_URL = process.env.DATABASE_URL ?? '';
const isTestDb = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1|postgres)(:\d+)?\/test(\?|$)/.test(RAW_DB_URL);
const IS_CI = !!process.env.CI;
const TAG = 'B-XSTOCK-BAR-WINDOW-FLOOR';
const SYMBOL = 'BFLOORTEST/USD';
const MIN = 60_000;

let client: pg.Client | null = null;
let dbReachable = true;

interface MinuteRow { at: Date; open: number; high: number; low: number; close: number; volume: number }

/** Three minutes: the first and last minute of bucket B, and the first of B+1. */
function fixture(bucketStart: Date, bucketMinutes: number): MinuteRow[] {
  const b = bucketStart.getTime();
  return [
    { at: new Date(b), open: 10, high: 15, low: 9, close: 11, volume: 100 },
    { at: new Date(b + (bucketMinutes - 1) * MIN), open: 11, high: 12, low: 10, close: 12, volume: 7 },
    { at: new Date(b + bucketMinutes * MIN), open: 12, high: 13, low: 11, close: 13, volume: 5 },
  ];
}

async function load(rows: MinuteRow[]): Promise<void> {
  await client!.query('TRUNCATE xstock_spot_ohlc_1m');
  for (const r of rows) {
    await client!.query(
      `INSERT INTO xstock_spot_ohlc_1m (symbol, interval_begin, open, high, low, close, volume, captured_at, arrived_at)
       VALUES ($1, $2::timestamptz, $3, $4, $5, $6, $7, $2::timestamptz + interval '1 minute', $2::timestamptz + interval '1 minute')`,
      [SYMBOL, r.at.toISOString(), r.open, r.high, r.low, r.close, r.volume],
    );
  }
}

/** The OLD predicate, aggregated for bucket B only — the positive control. */
async function oldPredicateBucket(cutoffSql: string, cutoffParams: unknown[], bucketSeconds: number, bucketStart: Date) {
  const result = await client!.query(
    `SELECT COALESCE(SUM(volume), 0)::float8 AS volume, COUNT(*)::int AS n
       FROM xstock_spot_ohlc_1m
      WHERE symbol = $${cutoffParams.length + 1}
        AND interval_begin > ${cutoffSql}
        AND to_timestamp(floor(extract(epoch from interval_begin) / ${bucketSeconds}) * ${bucketSeconds}) = $${cutoffParams.length + 2}::timestamptz`,
    [...cutoffParams, SYMBOL, bucketStart.toISOString()],
  );
  return result.rows[0] as { volume: number; n: number };
}

/** Database clock, and a wait so `floor(now - lookback)` cannot cross a boundary mid-test. */
async function stableDbNow(lookbackMs: number, bucketSeconds: number): Promise<Date> {
  for (;;) {
    const { rows } = await client!.query('SELECT NOW() AS now');
    const now = new Date(rows[0].now);
    const cutoff = now.getTime() - lookbackMs;
    const intoBucket = cutoff % (bucketSeconds * 1000);
    if (bucketSeconds * 1000 - intoBucket > 10_000 && intoBucket > 1_000) return now;
    await new Promise((resolve) => setTimeout(resolve, 11_000));
  }
}

function floorTo(ms: number, bucketSeconds: number): Date {
  return new Date(Math.floor(ms / (bucketSeconds * 1000)) * bucketSeconds * 1000);
}

beforeAll(async () => {
  if (!isTestDb) {
    if (IS_CI) throw new Error(`[${TAG}] CI must run against the isolated test database`);
    dbReachable = false;
    return;
  }
  client = new pg.Client({ connectionString: RAW_DB_URL, application_name: 'b-xstock-bar-window-floor' });
  try {
    await client.connect();
  } catch (error) {
    if (IS_CI) throw new Error(`[${TAG}] PostgreSQL unreachable in CI: ${error instanceof Error ? error.message : error}`);
    dbReachable = false;
    client = null;
    return;
  }
  await client.query(`
    CREATE TEMP TABLE xstock_spot_ohlc_1m (
      id bigserial PRIMARY KEY,
      symbol text NOT NULL,
      interval_begin timestamptz NOT NULL,
      open numeric NOT NULL, high numeric NOT NULL, low numeric NOT NULL,
      close numeric NOT NULL, volume numeric NOT NULL,
      captured_at timestamptz NOT NULL,
      arrived_at timestamptz,
      winning_revision_id uuid,
      projection_generation bigint
    )`);
  await client.query(`
    CREATE TEMP TABLE xstock_bar_revision_event (
      revision_id uuid, arrived_at timestamptz,
      open numeric, high numeric, low numeric, close numeric, volume numeric,
      projection_generation bigint, visible_by timestamptz, visible_seq bigint,
      certificate_primary_identity text, certificate_clock_healthy boolean,
      contract_version text, projection_applied boolean
    )`);
  h.client = client;
});

afterAll(async () => {
  h.client = null;
  if (client) await client.end();
});

describe(TAG, () => {
  it('runs only against the isolated test database', () => {
    if (IS_CI) expect(isTestDb).toBe(true);
  });

  it.for([
    { interval: 15 as const, lookbackHours: 1, bucketSeconds: 900 },
    { interval: 60 as const, lookbackHours: 2, bucketSeconds: 3600 },
  ])('serving aggregator, $interval m: the oldest bucket is aggregated whole', async ({ interval, lookbackHours, bucketSeconds }, ctx) => {
    if (!dbReachable) ctx.skip();
    const lookbackMs = lookbackHours * 3600_000;
    const now = await stableDbNow(lookbackMs, bucketSeconds);
    const bucketStart = floorTo(now.getTime() - lookbackMs, bucketSeconds);
    await load(fixture(bucketStart, interval));

    const control = await oldPredicateBucket(`NOW() - ($1::int * INTERVAL '1 hour')`, [lookbackHours], bucketSeconds, bucketStart);
    expect(control.volume).toBeLessThan(107); // the fixture sits across the old cutoff

    const bars = (await aggregateXstockOHLC([SYMBOL], interval, lookbackHours)).get(SYMBOL) ?? [];
    expect(bars[0]?.timestamp).toBe(bucketStart.getTime());
    expect(bars[0]?.volume).toBe(107);
    expect(bars[0]?.open).toBe(10);
    expect(bars[0]?.high).toBe(15);
    expect(bars[0]?.low).toBe(9);
    expect(bars[0]?.close).toBe(12);
  });

  it.for([
    { interval: 15 as const, bucketSeconds: 900 },
    { interval: 60 as const, bucketSeconds: 3600 },
  ])('exact-path aggregator, $interval m: a cutoff off the boundary still yields the whole oldest bucket', async ({ interval, bucketSeconds }, ctx) => {
    if (!dbReachable) ctx.skip();
    const bucketStart = new Date('2026-12-01T10:00:00.000Z');
    const lookbackHours = 1;
    // cutoff - lookback lands mid-bucket B, a fixed instant: no clock dependence.
    const cutoff = new Date(bucketStart.getTime() + lookbackHours * 3600_000 + Math.floor(interval / 2) * MIN + 30_000);
    await load(fixture(bucketStart, interval));

    const control = await oldPredicateBucket(
      `$1::timestamptz - ($2::double precision * INTERVAL '1 hour')`,
      [cutoff.toISOString(), lookbackHours],
      bucketSeconds,
      bucketStart,
    );
    expect(control.volume).toBeLessThan(107);

    const bars = (await previewAvailableXstockOHLC([SYMBOL], interval, lookbackHours, cutoff)).get(SYMBOL) ?? [];
    expect(bars[0]?.timestamp).toBe(bucketStart.getTime());
    expect(bars[0]?.volume).toBe(107);
    expect(bars[0]?.open).toBe(10);
    expect(bars[0]?.sourceBarCount).toBe(2);
  });

  it('weekend prewarm query, 15 m: a symbol with fewer than maxBars buckets keeps its oldest bucket whole', async (ctx) => {
    if (!dbReachable) ctx.skip();
    const lookbackDays = 1;
    const lookbackMs = lookbackDays * 86_400_000;
    const now = await stableDbNow(lookbackMs, 900);
    const bucketStart = floorTo(now.getTime() - lookbackMs, 900);
    await load(fixture(bucketStart, 15));

    const control = await oldPredicateBucket(`NOW() - ($1::int * INTERVAL '1 day')`, [lookbackDays], 900, bucketStart);
    expect(control.volume).toBeLessThan(107);

    const bars = await aggregateLegacySymbol(client as unknown as pg.Pool, SYMBOL, lookbackDays, 900, 240);
    expect(new Date(bars[0]?.bucket_ts as Date).getTime()).toBe(bucketStart.getTime());
    expect(Number(bars[0]?.bar_volume)).toBe(107);
    expect(Number(bars[0]?.source_bar_count)).toBe(2);
  });
});
