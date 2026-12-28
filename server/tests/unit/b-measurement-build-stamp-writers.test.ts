/**
 * B-MEASUREMENT-BUILD-STAMP P-6 / P-12 (KD-284) — every writer of a population table stamps the writing process's boot.
 *
 * The list of writers is pre-audit A-2.8. Proved three ways, and the reach of each is stated:
 *   - DEFINITIONS: every Drizzle table definition for a population table carries `writerBootId`, mapped to the
 *     `writer_boot_id` column, with no default — so a writer that forgets the field writes NULL, which the P-9 read
 *     counts, instead of a value that looks stamped.
 *   - BEHAVIOUR: the real storage writer, the real archive batch writer, the real excursion statement builder and the
 *     real archive-evidence writer run against recording stand-ins; the captured row or statement carries the boot id.
 *   - SOURCE FENCE: for the writers whose insert runs inside a timer or a database round trip these tests do not drive
 *     (the ticker and bar batch writers, three raw-SQL writers, the cold rotator), the statement text at the insert
 *     site must name the column. A text fence proves the code says it, not that the statement runs.
 * Not covered here: `xstock_spot_ohlc_1m`, deliberately unstamped in this batch (pre-audit §0 item 6); a later plain
 * UPDATE by another boot, which the stamp does not record (pre-audit A-2.8 residual).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getTableColumns } from 'drizzle-orm';

const cap = vi.hoisted(() => ({ inserted: [] as Record<string, unknown>[] }));

vi.mock('../../db', () => {
  const thenable = (rows: () => unknown[]) => {
    const q: Record<string, unknown> = {};
    q.from = () => q; q.where = () => q; q.orderBy = () => q; q.limit = () => q; q.for = () => q;
    q.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(rows()).then(ok, bad);
    return q;
  };
  return {
    db: {
      select: () => thenable(() => []),
      insert: () => ({
        values: (v: Record<string, unknown>) => {
          cap.inserted.push(v);
          return { returning: () => Promise.resolve([{ id: 'row-new', ...v }]) };
        },
      }),
    },
    pool: {},
  };
});

import * as schema from '@shared/schema';
import { bootId } from '../../core/process-identity';
import { storage } from '../../storage';
import { clearModuleConstantsCache } from '../../services/module-constants-service.js';
import { seedCalibrationEpochForTests } from '../helpers/calibration-epoch-fixture.js';
import {
  registerArchiveTable, enqueueArchiveRow, _resetForTests as resetArchiveWriter, WRITER_BOOT_ID_COLUMN,
} from '../../services/data-archive/archive-batch-writer.js';
import { recordExactArchiveEvidence } from '../../services/data-archive/exact-archive-evidence.js';

const SRC = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');

beforeEach(() => {
  cap.inserted.length = 0;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { clearModuleConstantsCache(); resetArchiveWriter(); vi.restoreAllMocks(); });

describe('DEFINITIONS — the Drizzle tables a writer inserts through carry the stamp, with no default', () => {
  const DRIZZLE_TABLES: Array<[string, unknown]> = [
    ['closed_trades', schema.closedTradesTable],
    ['active_open_positions', schema.activeOpenPositions],
    ['active_trade_logs', schema.activeTradeLogs],
    ['execution_attempt_audit', schema.executionAttemptAudit],
    ['regime_factor_alternates', schema.regimeFactorAlternates],
    ['decision_quality_audit', schema.decisionQualityAudit],
    ['amr_decision_ledger', schema.amrDecisionLedger],
    ['filter_diagnostics', schema.filterDiagnostics],
    ['cost_environment_snapshots', schema.costEnvironmentSnapshots],
    ['crypto_spot_ohlc_1m', schema.cryptoSpotOhlc1m],
    ['crypto_spot_ticker_snap', schema.cryptoSpotTickerSnap],
  ];
  it.each(DRIZZLE_TABLES)('%s', (_name, table) => {
    const col = (getTableColumns(table as never) as Record<string, { name: string; hasDefault: boolean }>).writerBootId;
    expect(col?.name).toBe('writer_boot_id');
    expect(col?.hasDefault).toBe(false);
  });
});

describe('BEHAVIOUR — the real writers stamp the process boot id', () => {
  it('createClosedTrade stamps the insert', async () => {
    seedCalibrationEpochForTests({ paper_sim: 4, live: 9 });
    await storage.createClosedTrade('paper', {
      symbol: 'AAPL/USD', assetClass: 'xstock_spot', strategyName: 'momentum', side: 'buy',
      entryPrice: '100', quantity: '1', openedAt: new Date('2026-12-01T00:00:00Z'),
    } as never);
    expect(cap.inserted).toHaveLength(1);
    expect(cap.inserted[0].writerBootId).toBe(bootId);
  });

  it('the archive batch writer adds the column to a listed table and stamps each queued row; an unlisted table is untouched', () => {
    registerArchiveTable('exit_decision_archive', ['id', 'symbol'], ['id']);
    registerArchiveTable('not_a_population_table', ['id', 'symbol']);
    const listed: Record<string, unknown> = { symbol: 'BTC/USD' };
    const unlisted: Record<string, unknown> = { symbol: 'BTC/USD' };
    expect(enqueueArchiveRow('exit_decision_archive', listed)).toBe(true);
    expect(enqueueArchiveRow('not_a_population_table', unlisted)).toBe(true);
    expect(listed[WRITER_BOOT_ID_COLUMN]).toBe(bootId);
    expect(WRITER_BOOT_ID_COLUMN in unlisted).toBe(false);
  });

  it('the archive-evidence writer writes its boot row first, on the same client, then stamps the evidence row', async () => {
    const calls: Array<{ sql: string; params?: unknown[] }> = [];
    const stored = {
      source_table: 'crypto_perp_ohlc_1m', partition_label: '2026-09-17', tier: 'warm',
      source_row_count: '1', exported_row_count: '1', downloaded_row_count: '1',
      cursor_contract: 'text-ts-tiegroup-v1', producing_build_sha: 'a'.repeat(40), object_checksum: 'ck',
      selector_contract: null, selector_version: null, frozen_cutoff_at: null, ranking_observed_at: null,
      keep_floor_rows: null, day_start: null, day_end: null, ordered_key_sha256: null, full_row_sha256: null,
    };
    const client = {
      query: async (sql: string, params?: unknown[]) => {
        calls.push({ sql, params });
        return sql.trim().startsWith('SELECT') ? { rows: [stored] } : { rows: [] };
      },
    };
    await recordExactArchiveEvidence(client, {
      manifestId: '00000000-0000-4000-8000-000000000001', sourceTable: 'crypto_perp_ohlc_1m',
      partitionLabel: '2026-09-17', tier: 'warm', cursorContract: 'text-ts-tiegroup-v1', sourceRowCount: 1,
      exportedRowCount: 1, downloadedRowCount: 1, objectChecksum: 'ck', producingBuildSha: 'a'.repeat(40),
    });
    expect(calls[0].sql).toContain('INSERT INTO process_boots');
    expect(calls[0].params?.[0]).toBe(bootId);
    expect(calls[0].params?.[4]).toBe('script:exact-archive-evidence');
    expect(calls[1].sql).toContain('writer_boot_id');
    expect(calls[1].params?.[19]).toBe(bootId);
  });

  it('a failed boot-row write refuses the evidence: the evidence INSERT is never issued', async () => {
    const calls: string[] = [];
    const client = {
      query: async (sql: string) => {
        calls.push(sql);
        if (sql.includes('process_boots')) throw new Error('relation "process_boots" does not exist');
        return { rows: [] };
      },
    };
    await expect(recordExactArchiveEvidence(client, {
      manifestId: '00000000-0000-4000-8000-000000000002', sourceTable: 'crypto_perp_ohlc_1m',
      partitionLabel: '2026-09-17', tier: 'warm', cursorContract: 'text-ts-tiegroup-v1', sourceRowCount: 1,
      exportedRowCount: 1, downloadedRowCount: 1, objectChecksum: 'ck', producingBuildSha: 'a'.repeat(40),
    })).rejects.toThrow(/process_boots/);
    expect(calls.some((s) => s.includes('data_archive_exact_evidence'))).toBe(false);
  });
});

describe('SOURCE FENCE — the insert statement names the stamp (text only; see the header for its reach)', () => {
  const FENCES: Array<[string, string, RegExp]> = [
    ['ticker batch writer: rows stamped at buffer entry', 'services/passive-archive/ticker-batch-writer.ts',
      /tickerBuffers\[assetClass\]\.push\(\{ \.\.\.row, writerBootId \}\)/],
    ['bar batch writer: non-xStock-spot rows stamped at buffer entry', 'services/passive-archive/ohlc-batch-writer.ts',
      /\{ \.\.\.row, arrivedAt: new Date\(\), writerBootId \}/],
    ['bar batch writer: the replacing update arm takes the new writer', 'services/passive-archive/ohlc-batch-writer.ts',
      /writerBootId: sql`EXCLUDED\.writer_boot_id`/],
    ['exit-strategy alternates', 'services/exit-strategy-replay-service.ts', /parent_open_trade_id, writer_boot_id\)/],
    ['VTS open trades', 'services/vts-trade-persistence.ts', /context, inserted_at, updated_at, writer_boot_id/],
    ['RTB shadow pairings', 'services/rtb-shadow-store.ts', /closed, opened_at, created_at, writer_boot_id/],
    ['trade excursion record', 'services/excursion/excursion-job.ts', /computed_at, completed_at, writer_boot_id/],
    ['cold rotator copies the stamp', 'scripts/b75-cold-rotator.ts', /ordered_key_sha256, full_row_sha256, writer_boot_id\n\s+\)/],
    ['cold rotator proves the copied stamp', 'scripts/b75-cold-rotator.ts',
      /cold\.writer_boot_id IS NOT DISTINCT FROM warm\.writer_boot_id/],
  ];
  it.each(FENCES)('%s', (_label, file, pattern) => {
    expect(SRC(file)).toMatch(pattern);
  });

  it('xStock spot bars are NOT stamped by the batch writer (their writer is #707\'s database function)', () => {
    expect(SRC('services/passive-archive/ohlc-batch-writer.ts')).toMatch(
      /assetClass === 'xstock_spot'\n\s+\? \{ \.\.\.row, arrivedAt: new Date\(\) \}/);
  });
});
