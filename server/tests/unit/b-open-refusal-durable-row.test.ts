/**
 * B-OPEN-REFUSAL-DURABLE-ROW (#1083) P10 — every committed promotion leaves ONE durable execution_attempt_audit row.
 *
 * Pre-audit `Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_PRE_AUDIT.md` §5 (the return table), §6 (the reconciliation identity),
 * §8 binding 1 (the rates keep their meaning), §9 (feed readings + the decisive token), §11 (POST_OPEN_THROW).
 * What this file proves, by leg:
 *   1. buildPromotionAttemptRow — the decision map and every column the choke point fills (pure function).
 *   2. depthKindTakesFeedReadings — the attach set (binding 3) and its exclusions (binding 2).
 *   3. readXstockFeedReadings — an absent input writes NULL, never `now − 0` (#546); feedReadEnabled only on hollow.
 *   4. assessBookState's `decisive` — the DECIDING token, not reasons[0], when feed telemetry precedes it.
 *   5. getExecutionAttemptMetrics — REFUSED is counted beside, never inside, totalAttempts (binding 1), so the
 *      opened/blocked rates routes.ts derives are unchanged by the new rows.
 *   6. getEngineByMode / getOrchestratorByMode('live') resolve to null while only paper is registered (P12).
 *   7. Source fences — one writer, the :7263 arms, finalize-throw ⇒ NULL, MANIFEST, enum.
 * NOT COVERED, stated: the real-Postgres insert (the enum ADD VALUE and the 13 columns) — that is proven at deploy by
 * db:migrate and the Step-7 read; the choke point itself runs only inside a live promotion pass (fenced at source here).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildPromotionAttemptRow,
  depthKindTakesFeedReadings,
  readXstockFeedReadings,
  writePromotionAttemptRow,
  type OpenOutcome,
} from '../../services/active-execution-engine.js';
import { rtbMetricsService } from '../../services/rtb-metrics-service.js';
import { assessBookState, type BookStateConfig } from '../../asset_classes/xstock_spot/book-state.js';
import { storage } from '../../storage.js';
import { db } from '../../db.js';
import {
  getEngineByMode,
  getOrchestratorByMode,
  setGlobalActiveEngineManager,
  clearGlobalActiveEngineManager,
} from '../../services/active-engine-service.js';

const root = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');

const SIGNAL = { id: 42, signalId: 'sig-abc', symbol: 'AAPLx/USD', strategy: 'sma_trend_ride', metadata: { assetClass: 'xstock_spot' } };

afterEach(() => { vi.restoreAllMocks(); });

describe('1. buildPromotionAttemptRow — the decision map and the row', () => {
  it('opened → OPENED with the trade id, no fail stage, the attempt flag carried', () => {
    const o: OpenOutcome = { opened: true, tradeId: 't-1', attempted: true, audit: { positionSize: '10' } as any };
    const r = buildPromotionAttemptRow('paper', SIGNAL, o, 'CONSUMED' as any, 'true', undefined);
    expect(r.decision).toBe('OPENED');
    expect(r.tradeId).toBe('t-1');
    expect(r.openFailStage).toBeNull();
    expect(r.attempted).toBe(true);
    expect(r.positionSize).toBe('10');
    expect(r.errorText).toBeNull();
    expect(r.rtbRowId).toBe('42');
    expect(r.signalId).toBe('sig-abc');
    expect(r.assetClass).toBe('xstock_spot');
    expect(r.finalizeResult).toBe('true');
    expect(r.mode).toBe('paper');
  });

  it('GUARDRAIL_BLOCK → BLOCKED, block_reason kept exactly as the guardrail set it', () => {
    const o: OpenOutcome = { opened: false, stage: 'GUARDRAIL_BLOCK' as any, reason: 'cash', code: 'MAX_TOTAL_EXPOSURE' as any,
      attempted: true, audit: { blockReason: 'MAX_TOTAL_EXPOSURE' as any, blockDetail: 'over cap' } };
    const r = buildPromotionAttemptRow('paper', SIGNAL, o, 'RESTORE_CHEAP' as any, 'true', undefined);
    expect(r.decision).toBe('BLOCKED');
    expect(r.blockReason).toBe('MAX_TOTAL_EXPOSURE');
    expect(r.blockDetail).toBe('over cap');
    expect(r.openFailStage).toBe('GUARDRAIL_BLOCK');
  });

  it('any other stage → REFUSED: block_reason NULL, the human reason in block_detail, the typed kind in stage_kind', () => {
    const o: OpenOutcome = { opened: false, stage: 'DEPTH_GATE' as any, reason: 'hollow book: absent bid 0.00',
      attempted: false, stageKind: 'hollow_book:absent_bid', audit: { blockReason: 'SHOULD_BE_CLEARED' as any } };
    const r = buildPromotionAttemptRow('live', SIGNAL, o, 'RESTORE_CHEAP' as any, 'false', undefined);
    expect(r.decision).toBe('REFUSED');
    expect(r.blockReason).toBeNull();
    expect(r.blockDetail).toBe('hollow book: absent bid 0.00');
    expect(r.stageKind).toBe('hollow_book:absent_bid');
    expect(r.openFailStage).toBe('DEPTH_GATE');
    expect(r.attempted).toBe(false);
    expect(r.mode).toBe('live');
  });

  it('absent stageKind / attempted write NULL, never a default', () => {
    const o: OpenOutcome = { opened: false, stage: 'OTHER' as any, reason: 'x' };
    const r = buildPromotionAttemptRow('paper', SIGNAL, o, 'RESTORE_CHEAP' as any, null, undefined);
    expect(r.stageKind).toBeNull();
    expect(r.attempted).toBeNull();
    expect(r.finalizeResult).toBeNull();
  });

  it('no outcome (the open threw) → REFUSED, OPEN_THREW, stage_kind and attempted NULL, error_text from the Error', () => {
    const r = buildPromotionAttemptRow('paper', SIGNAL, null, 'RESTORE_CHEAP' as any, 'true', new Error('boom'));
    expect(r.decision).toBe('REFUSED');
    expect(r.openFailStage).toBe('OPEN_THREW');
    expect(r.stageKind).toBeNull();
    expect(r.attempted).toBeNull();
    expect(r.errorText).toBe('boom');
  });

  it('a non-Error throw is stringified', () => {
    const r = buildPromotionAttemptRow('paper', SIGNAL, null, 'RESTORE_CHEAP' as any, null, 'plain');
    expect(r.errorText).toBe('plain');
  });

  it('a throw AFTER an outcome (the classifier) writes from the real outcome with the RESTORE_CHEAP it was charged', () => {
    const o: OpenOutcome = { opened: true, tradeId: 't-2', attempted: true };
    const r = buildPromotionAttemptRow('paper', SIGNAL, o, 'RESTORE_CHEAP' as any, 'true', new Error('classifier threw'));
    expect(r.decision).toBe('OPENED');
    expect(r.tradeId).toBe('t-2');
    expect(r.promotionVerdict).toBe('RESTORE_CHEAP');
    expect(r.errorText).toBe('classifier threw');
  });

  it('POST_OPEN_THROW: postOpenError lands in error_text on an OPENED row (§11)', () => {
    const o: OpenOutcome = { opened: true, tradeId: 't-3', attempted: true, postOpenError: 'after-open failure' };
    const r = buildPromotionAttemptRow('paper', SIGNAL, o, 'CONSUMED' as any, 'true', undefined);
    expect(r.decision).toBe('OPENED');
    expect(r.errorText).toBe('after-open failure');
  });

  it('an absent or empty attempt id writes signal_id NULL and warns; an absent rtb id writes NULL', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const r1 = buildPromotionAttemptRow('paper', { ...SIGNAL, signalId: undefined, id: undefined }, null, 'RESTORE_CHEAP' as any, null, undefined);
    const r2 = buildPromotionAttemptRow('paper', { ...SIGNAL, signalId: '' }, null, 'RESTORE_CHEAP' as any, null, undefined);
    expect(r1.signalId).toBeNull();
    expect(r1.rtbRowId).toBeNull();
    expect(r2.signalId).toBeNull();
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('AUDIT_SIGNAL_ID_ABSENT')).length).toBe(2);
  });

  it('an unknown asset-class stamp writes NULL, never a guessed class', () => {
    const r = buildPromotionAttemptRow('paper', { ...SIGNAL, metadata: { assetClass: 'not_a_class' } }, null, 'RESTORE_CHEAP' as any, null, undefined);
    expect(r.assetClass).toBeNull();
  });
});

describe('2. depthKindTakesFeedReadings — the attach set', () => {
  it.each(['stale_book', 'no_book', 'hollow_book:absent_bid', 'hollow_book:absent_ask', 'hollow_book:spread_blown'])('%s takes the readings', (k) => {
    expect(depthKindTakesFeedReadings(k as any)).toBe(true);
  });
  it.each(['hollow_book:bid_collapsed', 'hollow_book:ask_spiked', 'hollow_book:mark_deviation', 'hollow_book:feed_burst', 'insufficient_depth', 'depth_verdict'])('%s does not', (k) => {
    expect(depthKindTakesFeedReadings(k as any)).toBe(false);
  });
});

describe('3. readXstockFeedReadings — absent inputs write NULL', () => {
  it('a symbol with no tick and a cold cohort writes NULL ages, cohortWarm=false, cohortT NULL; no feedReadEnabled key off hollow', () => {
    const r = readXstockFeedReadings('ZZZNONE/USD', false, 1_000_000);
    expect(r.frameAgeMs).toBeNull();
    expect(r.updateAgeMs).toBeNull();
    expect(r.cohortWarm).toBe(false);
    expect(r.cohortT).toBeNull();
    expect('feedReadEnabled' in r).toBe(false);
  });
  it('on a hollow book the feedReadEnabled key is present (a value, or NULL with a warn when the config is unread)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const r = readXstockFeedReadings('ZZZNONE/USD', true, 1_000_000);
    expect('feedReadEnabled' in r).toBe(true);
    if (r.feedReadEnabled === null) {
      expect(warn.mock.calls.some((c) => String(c[0]).includes('FEED_READ_ENABLED_UNREAD'))).toBe(true);
    } else {
      expect(typeof r.feedReadEnabled).toBe('boolean');
    }
  });
});

describe('4. assessBookState — decisive is the deciding token, not reasons[0]', () => {
  const CFG: BookStateConfig = {
    enabled: true, kRel: 100, floorPct: 1.0, otherSideHoldPct: 0.5, lastHoldPct: 0.5, trailingSpreadWindowSnaps: 20,
    feedReadEnabled: true, feedStubFractionF: 0.10, feedStubWindowMs: 90_000, feedCohortFloor: 50, hollowSkipCap: 60,
    ownMarkDeviationDPct: 0.1, riAbsSpreadCeilingPct: 1.0, spreadBlownEnabled: false,
  };
  it("['feed_quiet','mark_deviation'] ⇒ decisive mark_deviation (the stage_kind reads hollow_book:mark_deviation)", () => {
    const r = assessBookState({ bid: 100, ask: 101, last: null, priorTwoSidedMid: 100.1, priorBid: 100, priorAsk: 100.2,
      priorLast: null, trailingMedianSpreadFrac: 0.002, feedStubFraction: 0.01, feedCohortN: 400 }, CFG);
    expect(r.reasons).toEqual(['feed_quiet', 'mark_deviation']);
    expect(r.state).toBe('hollow');
    expect(r.decisive).toBe('mark_deviation');
  });
  it('a non-hollow verdict carries decisive NULL', () => {
    const r = assessBookState({ bid: 100, ask: 100.2, last: null, priorTwoSidedMid: null, priorBid: null, priorAsk: null,
      priorLast: null, trailingMedianSpreadFrac: null }, CFG);
    expect(r.state).toBe('unknown');
    expect(r.decisive).toBeNull();
  });
  it('the engine builds stage_kind from decisive, never from reasons', () => {
    const src = read('server/services/active-execution-engine.ts');
    expect(src).toContain('kind: `hollow_book:${bs.result.decisive}`');
    expect(src).not.toMatch(/hollow_book:\$\{[^}]*reasons\[/);
  });
});

describe('5. getExecutionAttemptMetrics — REFUSED counted beside, never inside, totalAttempts (binding 1)', () => {
  it('seeded OPENED/BLOCKED/REFUSED rows: totals and both rates equal the pre-batch OPENED+BLOCKED values', async () => {
    const now = new Date();
    const rows = [
      ...Array.from({ length: 3 }, () => ({ decision: 'OPENED', blockReason: null, createdAt: now })),
      ...Array.from({ length: 1 }, () => ({ decision: 'BLOCKED', blockReason: 'MAX_TOTAL_EXPOSURE', createdAt: now })),
      ...Array.from({ length: 6 }, () => ({ decision: 'REFUSED', blockReason: null, createdAt: now })),
    ];
    vi.spyOn(db, 'select').mockReturnValue({ from: () => ({ where: async () => rows }) } as any);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const m = await storage.getExecutionAttemptMetrics('paper', new Date(now.getTime() - 60_000));
    expect(m.opened).toBe(3);
    expect(m.blocked).toBe(1);
    expect(m.refused).toBe(6);
    expect(m.totalAttempts).toBe(4);
    expect(m.last24hAttempts).toBe(4);
    expect(m.last24hRefused).toBe(6);
    expect(m.opened / m.totalAttempts).toBe(0.75);
    expect(m.blocked / m.totalAttempts).toBe(0.25);
    expect(m.blockedByReason).toEqual({ MAX_TOTAL_EXPOSURE: 1 });
  });
});

describe('6. per-mode lookups resolve to null for an unregistered mode (P12)', () => {
  it("getEngineByMode('live') / getOrchestratorByMode('live') are null while only paper is registered", () => {
    const stub = { getEngine: () => ({ tag: 'paper-engine' }), getOrchestrator: () => ({ tag: 'paper-orch' }) } as any;
    setGlobalActiveEngineManager(stub, 'paper');
    try {
      expect(getEngineByMode('live')).toBeNull();
      expect(getOrchestratorByMode('live')).toBeNull();
      expect(getEngineByMode('paper')).toEqual({ tag: 'paper-engine' });
      expect(getOrchestratorByMode('paper')).toEqual({ tag: 'paper-orch' });
    } finally {
      clearGlobalActiveEngineManager('paper');
    }
  });
});

describe('7. source fences', () => {
  const engine = read('server/services/active-execution-engine.ts');

  it('exactly ONE writer of execution_attempt_audit in the engine, and the retired helper is gone', () => {
    expect(engine.match(/createExecutionAttemptAudit\(/g)?.length).toBe(1);
    expect(engine).not.toMatch(/\blogExecutionAttempt\s*\(/);
    expect(engine).not.toMatch(/\bauditSignalId\b/);
  });

  it('the choke point writes after finalize, and finalize_result is set only inside the finalize try (a throw ⇒ NULL)', () => {
    const i = engine.indexOf('const _fin = await readyToBuyService.finalizePromotion(signal.id, verdict);');
    const j = engine.indexOf('finalizeResult = String(_fin);');
    const k = engine.indexOf('} catch (finErr) {', i);
    const w = engine.indexOf('await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew);');
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    expect(k).toBeGreaterThan(j);
    expect(w).toBeGreaterThan(k);
    expect(engine).toMatch(/let finalizeResult: string \| null = null;/);
  });

  it('the promoted_signal_exception arm reports attempted NULL only after processSignal was entered', () => {
    expect(engine).toContain('attempted: enteredProcessSignal ? null : false');
    expect(engine).toContain("stage: 'INVALID_TARGET', reason: 'invalid_target', attempted: false");
  });

  it('the choke point writes through the one non-throwing writer', () => {
    expect(engine).toContain('await writePromotionAttemptRow(this.mode, signal, outcome, verdict, finalizeResult, openThrew);');
    expect(engine).toContain('AUDIT_ROW_LOST');
  });

  it('MANIFEST registers both forward migrations and neither rollback', () => {
    const manifest = new Set(read('drizzle/migrations/MANIFEST.txt').split('\n').map((l) => l.trim()));
    expect(manifest.has('2026-12-07-b-open-refusal-enum.sql')).toBe(true);
    expect(manifest.has('2026-12-07-b-open-refusal-durable-row.sql')).toBe(true);
    expect(manifest.has('2026-12-07-b-open-refusal-enum-rollback.sql')).toBe(false);
    expect(manifest.has('2026-12-07-b-open-refusal-durable-row-rollback.sql')).toBe(false);
    const list = read('drizzle/migrations/MANIFEST.txt').split('\n').map((l) => l.trim());
    expect(list.indexOf('2026-12-07-b-open-refusal-enum.sql')).toBeLessThan(list.indexOf('2026-12-07-b-open-refusal-durable-row.sql'));
  });

  it('the declared enum and the enum migration both carry REFUSED', () => {
    expect(read('shared/schema.ts')).toMatch(/pgEnum\("execution_decision",\s*\["OPENED",\s*"BLOCKED",\s*"REFUSED"\]\)/);
    expect(read('drizzle/migrations/2026-12-07-b-open-refusal-enum.sql')).toMatch(/ALTER TYPE execution_decision ADD VALUE IF NOT EXISTS 'REFUSED'/);
  });
});

describe('8. writePromotionAttemptRow — a failed write never reaches the promotion loop, and is counted where it can be read', () => {
  // Step-4 FINDING-1 + the behavioural case for the non-throwing property (a mutation moving the await outside the
  // try would reject here). The count must leave the process through getSummary(), which the diagnostics route
  // returns verbatim, and reset with the counter it reconciles against.
  const refused: OpenOutcome = { opened: false, stage: 'FILL_REJECTED' as any, reason: 'r', attempted: true } as any;

  it('an insert that rejects resolves, and is counted under (REFUSED|true) in getSummary()', async () => {
    rtbMetricsService.reset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(storage, 'createExecutionAttemptAudit').mockRejectedValue(new Error('db down'));
    await expect(writePromotionAttemptRow('paper', SIGNAL, refused, 'CONSUMED' as any, 'true', undefined)).resolves.toBeUndefined();
    expect(rtbMetricsService.getSummary().promotionAuditLost).toEqual({ 'REFUSED|true': 1 });
    expect(err.mock.calls.some((c) => String(c[0]).includes('AUDIT_ROW_LOST:paper'))).toBe(true);
  });

  it('a throw-before-outcome row that fails is counted under (REFUSED|null)', async () => {
    rtbMetricsService.reset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(storage, 'createExecutionAttemptAudit').mockRejectedValue(new Error('db down'));
    await writePromotionAttemptRow('paper', SIGNAL, null, 'CONSUMED' as any, null, new Error('open threw'));
    expect(rtbMetricsService.getSummary().promotionAuditLost).toEqual({ 'REFUSED|null': 1 });
  });

  it('a successful insert counts nothing, and reset() zeroes the lost count with the open-failed counter', async () => {
    rtbMetricsService.reset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const ok = vi.spyOn(storage, 'createExecutionAttemptAudit').mockResolvedValue({} as any);
    await writePromotionAttemptRow('paper', SIGNAL, refused, 'CONSUMED' as any, 'true', undefined);
    expect(ok).toHaveBeenCalledTimes(1);
    expect(rtbMetricsService.getSummary().promotionAuditLost).toEqual({});
    rtbMetricsService.recordPromotionAuditLost('REFUSED', true);
    rtbMetricsService.reset();
    expect(rtbMetricsService.getSummary().promotionAuditLost).toEqual({});
  });
});
