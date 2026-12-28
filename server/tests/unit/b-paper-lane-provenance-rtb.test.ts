/**
 * B-PAPER-LANE-PROVENANCE (row 106, #1059) — P4: the join key from a paper trade back to the birth that priced it.
 *
 * The RTB upsert conflicts on (mode, symbol, strategy): a re-issue keeps the row's FIRST `signalId` but replaces its
 * levels and `metadata` (`storage.ts` upsertRtbSignal). The promotion conversion copies `signalId` into the trade's
 * `originalSignalId`, so after a re-issue `originalSignalId` names birth 1 while the levels came from birth 2 — the
 * wrong-birth join (pre-audit C-1). P4(b) stamps `decisionSignalId` (THIS birth's id) into the RTB metadata, which
 * the conversion spreads into the trade. These tests drive the real `queueSQESignal` twice for one key, then the real
 * `executePromotedSignal` with the row a re-issue leaves.
 */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const captured: any[] = [];
vi.mock('../../core/observability/entry-gate-evidence.js', async importOriginal => ({
  ...await importOriginal<typeof import('../../core/observability/entry-gate-evidence.js')>(),
  observeEntryGateEvaluation: vi.fn(),
}));
vi.mock('../../db.js', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => [] }) }),
    insert: () => ({ values: () => ({ onConflictDoUpdate: async () => undefined }) }),
    update: () => ({ set: () => ({ where: async () => undefined }) }),
  },
}));
vi.mock('../../storage.js', () => ({
  storage: {
    hasActivePair: async () => false,
    getRtbSignals: async () => [],
    getSystemContext: async () => ({ isEngineActive: true, activeAssetClasses: { crypto_spot: true, xstock_spot: true } }),
    upsertRtbSignal: async (data: any) => {
      captured.push(data);
      return { id: 'rtb-1', ...data };
    },
  },
}));

import { readyToBuyService } from '../../core/rtb/ready_to_buy_service.js';

const ROOT = resolve(__dirname, '../../..');

function birth(signalId: string, entryPrice: number, targetPrice: number): any {
  return {
    symbol: 'BTC/USD', mode: 'paper', strategy: 'vwap_pullback', signalId,
    entryPrice, stopPrice: entryPrice * 0.97, targetPrice,
    confidence: 0.8, riskScore: 0.5, profitRate: 0.1, finalScore: 0.7,
    chosenEntryMode: 'taker', entryFillPolicy: 'maker_preferred', chosenNetEv: 0.01,
    quantity: 1, notional: entryPrice, currentPrice: entryPrice, assetClass: 'crypto_spot',
  };
}

describe('P4(b) — the RTB row names the birth that priced it, across a re-issue', () => {
  it('two births for one key: the metadata written on the second carries the second id', async () => {
    captured.length = 0;
    await readyToBuyService.queueSQESignal(birth('BTCUSD-vwap-birth1', 100, 104));
    await readyToBuyService.queueSQESignal(birth('BTCUSD-vwap-birth2', 101, 105));
    expect(captured).toHaveLength(2);
    expect(captured[0].metadata.decisionSignalId).toBe('BTCUSD-vwap-birth1');
    expect(captured[1].metadata.decisionSignalId).toBe('BTCUSD-vwap-birth2');
    // The levels the second write carries are the second birth's — the ones decisionSignalId names.
    expect(Number(captured[1].targetPrice)).toBe(105);
  });

  it('the upsert replaces metadata on conflict and keeps signalId — so originalSignalId alone would name birth 1', () => {
    const storage = readFileSync(resolve(ROOT, 'server/storage.ts'), 'utf-8');
    const at = storage.indexOf('async upsertRtbSignal(');
    const set = storage.slice(storage.indexOf('.onConflictDoUpdate({', at), storage.indexOf('.returning();', at));
    expect(set).toContain('metadata: data.metadata ?? null');
    expect(set).not.toMatch(/^\s*signalId:/m);
  });
});

describe('P4(c) — the trade opened from a re-issued row carries both ids', () => {
  it('executePromotedSignal: originalSignalId = the row id (birth 1), decisionSignalId = birth 2', async () => {
    const { ActiveExecutionEngine } = await import('../../services/active-execution-engine.js');
    const engine = Object.create(ActiveExecutionEngine.prototype) as any;
    let opened: any = null;
    engine.processSignal = async (sig: any) => {
      opened = sig;
      return { opened: true };
    };
    // The RTB row a re-issue leaves: signalId kept from birth 1, levels + metadata from birth 2.
    const row = {
      id: 'rtb-1', symbol: 'BTC/USD', strategy: 'vwap_pullback', signalId: 'BTCUSD-vwap-birth1',
      entryPrice: '101', stopPrice: '97.97', targetPrice: '105', confidence: '0.8', finalScore: '0.7',
      quantity: '1', notional: '101', chosenEntryMode: 'taker', entryFillPolicy: 'maker_preferred', chosenNetEv: '0.01',
      queuedAt: new Date(), metadata: { assetClass: 'crypto_spot', decisionSignalId: 'BTCUSD-vwap-birth2' },
    };
    await engine.executePromotedSignal(row, undefined);
    expect(opened, 'processSignal must be reached').toBeTruthy();
    expect(opened.metadata.originalSignalId).toBe('BTCUSD-vwap-birth1');
    expect(opened.metadata.decisionSignalId).toBe('BTCUSD-vwap-birth2');
    expect(opened.targetPrice).toBe(105);
  }, 60_000); // the engine module is large; its first import here takes several seconds

  it('the engine admitted row writes both ids into gateDecision', () => {
    const src = readFileSync(resolve(ROOT, 'server/services/active-execution-engine.ts'), 'utf-8');
    const at = src.indexOf("gateDecision: { gate: 'admitted', accepted: true, path: 'paper-execution-open'");
    expect(at).toBeGreaterThan(0);
    const literal = src.slice(at, src.indexOf('gateConstantsVersion:', at));
    expect(literal).toContain('signalId: (signal.metadata as any)?.originalSignalId ?? null,');
    expect(literal).toContain('decisionSignalId: (signal.metadata as any)?.decisionSignalId ?? null,');
  });
});
