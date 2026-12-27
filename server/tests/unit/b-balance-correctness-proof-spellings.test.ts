import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NON_OUTCOME_CLOSE_REASONS } from '../../services/trade-close-reason';
import { buildLogCheckSql } from '../../../scripts/analysis/balance_proof/money_held_log_check.mjs';

// B-BALANCE-CORRECTNESS-PROOF OBJ-1 (pre-audit A-1 [C1]) — the proof must not re-spell the app's three money-held terms.
// SQL cannot import TypeScript, so the proof carries literals; this fence ties each literal to its single source:
//   1. the exclusion list   = NON_OUTCOME_CLOSE_REASONS (the list storage.ts notNonOutcomeReason binds);
//   2. the P&L expression   = HONEST_PNL, COALESCE(reconstructed_net_pnl, pnl) (storage.ts);
//   3. the straddler window = getStraddleEntryCostAt's predicate (storage.ts).
// Each check first proves it found what it compares (a count above zero), so an edit that moves the text away cannot
// pass by matching nothing. Neither file may hold a backslash: dt-sql refuses one, comments included.

const root = resolve(__dirname, '../../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const PROOF = read('scripts/analysis/balance_proof/balance_proof_reconstruction.sql');
const LOG_CHECK = read('scripts/analysis/balance_proof/money_held_log_check.mjs');
const STORAGE = read('server/storage.ts');

const lists = (text: string) => [...text.matchAll(/close_reason not in \(([^)]*)\)/g)].map((m) =>
  m[1].split(',').map((s) => s.trim().slice(1, -1)).sort());

describe('B-BALANCE-CORRECTNESS-PROOF — the proof spells money held the way the app does', () => {
  it('1. every exclusion list in the proof and the log query is NON_OUTCOME_CLOSE_REASONS, exactly', () => {
    const want = [...NON_OUTCOME_CLOSE_REASONS].sort();
    expect(want.length).toBeGreaterThan(0);
    const proofLists = lists(PROOF);
    const logLists = lists(LOG_CHECK);
    expect(proofLists.length).toBe(8); // the header names it once, statement 2 carries one, statement 3 six
    expect(logLists.length).toBe(1); // one shared EXCLUDE constant, used by every subquery
    for (const l of [...proofLists, ...logLists]) expect(l).toEqual(want);
    // and nothing excludes close reasons any other way
    expect(PROOF.match(/close_reason not in/g)?.length).toBe(proofLists.length);
  });

  it('2. the realized term sums HONEST_PNL, COALESCE(reconstructed_net_pnl, pnl)', () => {
    expect(STORAGE).toContain('HONEST_PNL = sql`COALESCE(${closedTradesTable.reconstructedNetPnl}, ${closedTradesTable.pnl})`');
    expect(STORAGE).toContain('realizedPnl: sql<string>`COALESCE(SUM(${DatabaseStorage.HONEST_PNL}), 0)`');
    expect(PROOF).toContain('coalesce(reconstructed_net_pnl, pnl)');
    expect(LOG_CHECK).toContain('coalesce(c.reconstructed_net_pnl, c.pnl)');
    // no other P&L column is summed as realized
    expect(PROOF).not.toMatch(/sum\(\s*(c\.)?(net_pnl|gross_pnl)/);
    expect(LOG_CHECK).not.toMatch(/sum\(\s*(c\.)?(net_pnl|gross_pnl)/);
  });

  it('3. the straddler window is getStraddleEntryCostAt\'s: opened before, closed after or still open', () => {
    expect(STORAGE).toContain('sql`${closedTradesTable.openedAt} < ${at}`');
    expect(STORAGE).toContain('sql`(${closedTradesTable.closedAt} IS NULL OR ${closedTradesTable.closedAt} > ${at})`');
    expect(STORAGE).toContain('COALESCE(SUM(${closedTradesTable.quantity} * ${closedTradesTable.entryPrice}), 0)');
    const proofWindows = PROOF.match(/c\.opened_at < ev\.t(_prev)?\s+and \(c\.closed_at is null or c\.closed_at > ev\.t(_prev)?\)/g) ?? [];
    expect(proofWindows.length).toBe(4);
    const logWindows = LOG_CHECK.match(/c\.opened_at < ev\.t\s+and \(c\.closed_at is null or c\.closed_at > ev\.t\)/g) ?? [];
    expect(logWindows.length).toBe(2);
  });

  it('4. no backslash in the proof file or in the SQL the log query generates', () => {
    const BS = String.fromCharCode(92);
    expect(PROOF.includes(BS)).toBe(false);
    const sql = buildLogCheckSql({
      moneyHeldText: '2026-11-02 01:00:00 +00:00: [B-BALANCE-SESSION-PAIRING][MONEY_HELD] mode=paper anchorVersion=2 '
        + 'reason=auto_divergence anchorAt=2026-11-02T00:00:00.000Z anchor=1200.00 straddlers=1 straddleEntryCost=200.00 '
        + 'realizedPnl=0.00 closes=0 moneyHeld=1400.00',
      alertsText: JSON.stringify({ title: 'Balance re-anchored (x)', metadata: { mode: 'paper', anchorVersion: 2, newBalance: 1200 } }),
    });
    expect(sql).toContain("timestamptz '2026-11-02 01:00:00+00:00'"); // positive control: the reading was written
    expect(sql).toContain('(2, 1200)'); // and the alert
    expect(sql.includes(BS)).toBe(false);
  });

  it('5. a log line that holds a backslash or fails validation is counted, never written into the SQL', () => {
    const BS = String.fromCharCode(92);
    const sql = buildLogCheckSql({
      moneyHeldText: [
        `2026-11-02 01:00:00 +00:00: [B-BALANCE-SESSION-PAIRING][MONEY_HELD] mode=paper anchorVersion=2 reason=x${BS}y anchorAt=2026-11-02T00:00:00.000Z anchor=1 straddlers=0 straddleEntryCost=0 realizedPnl=0 closes=0 moneyHeld=1`,
        "2026-11-02 01:00:00 +00:00: [B-BALANCE-SESSION-PAIRING][MONEY_HELD] mode=paper anchorVersion=2 reason=x' anchorAt=2026-11-02T00:00:00.000Z anchor=1 straddlers=0 straddleEntryCost=0 realizedPnl=0 closes=0 moneyHeld=1",
      ].join('\n'),
    });
    expect(sql).toContain('-- skipped 1 line(s): backslash in line');
    expect(sql).toContain('-- skipped 1 line(s): bad reason or anchorAt');
    expect(sql).toContain('0 paper MONEY_HELD line(s)');
    expect(sql.includes(BS)).toBe(false);
  });
});
