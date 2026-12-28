/**
 * B-RTB-REFRESH-INCARNATION (sprint row 99b, `#1275`, KD-258).
 *
 * The RTB refresh reads the queue, works for a while, then writes back or deletes what it read. The upsert re-issues a row in
 * place (same `id`, same `signalId`, a new `queued_at`, `#1190`), so a write matched on the id alone landed on a copy the pass
 * never read: the new plan was overwritten with the old one's snapshot, or deleted outright. Promotion had the same gap
 * between the rank and the claim. Every write is now scoped to ONE incarnation — `(id, queued_at)` — and a write that matches
 * nothing is re-read once to say why (re-issued / removed elsewhere / re-read failed), counted per class outside the funnel's
 * balance identity.
 *
 * The storage fakes derive every result from the store on (id, mode, queuedAt) — Langston Step-2 C-3 — so a test that
 * re-issues a row mid-pass exercises the real decision, not an echo of the input.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../db.js', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => [] }) }),
    insert: () => ({ values: () => ({ onConflictDoUpdate: async () => undefined }) }),
    update: () => ({ set: () => ({ where: async () => undefined }) }),
    execute: async () => ({ rows: [] }),
  },
}));

const store: {
  rows: any[]; deletes: string[][]; updates: any[]; deleteGate: Promise<void> | null; rereadThrows: boolean; rereads: string[][];
} = { rows: [], deletes: [], updates: [], deleteGate: null, rereadThrows: false, rereads: [] };

vi.mock('../../storage.js', () => ({
  storage: {
    hasActivePair: async () => false,
    // Copies, as a database read returns: a re-issue in the store must not reach into the object the pass already holds.
    getRtbSignals: async (f: any) => store.rows.filter((r) => (!f?.status || r.status === f.status) && (!f?.mode || r.mode === f.mode)).map((r) => ({ ...r })),
    getRtbSignalById: async (id: string) => { const r = store.rows.find((x) => x.id === id); return r ? { ...r } : null; },
    getSystemContext: async () => ({ isEngineActive: true, activeAssetClasses: { crypto_spot: true, xstock_spot: true } }),
    upsertRtbSignal: async (d: any) => ({ id: 'x', ...d }),
    deleteRtbSignals: async () => 0,
    deleteRtbSignalsByIncarnation: async (mode: string, pairs: Array<{ id: string; queuedAt: Date }>) => {
      if (store.deleteGate) await store.deleteGate;
      const hit = (r: any) => r.mode === mode && pairs.some((p) => p.id === r.id && new Date(r.queuedAt).getTime() === p.queuedAt.getTime());
      const removed = store.rows.filter(hit).map((r) => r.id);
      store.rows = store.rows.filter((r) => !hit(r));
      if (removed.length) store.deletes.push(removed);
      return removed;
    },
    getRtbSignalIncarnations: async (mode: string, ids: string[]) => {
      store.rereads.push([...ids]);
      if (store.rereadThrows) throw new Error('re-read failed (test)');
      return store.rows.filter((r) => r.mode === mode && ids.includes(r.id)).map((r) => ({ id: r.id, queuedAt: new Date(r.queuedAt) }));
    },
    updateRtbSignalsBatch: async (mode: string, u: Array<{ id: string; queuedAt: Date; updates: any }>) => {
      const out = { updated: 0, unmatched: [] as string[], failed: 0 };
      for (const x of u) {
        const r = store.rows.find((y) => y.id === x.id && y.mode === mode && new Date(y.queuedAt).getTime() === x.queuedAt.getTime());
        if (r) { Object.assign(r, x.updates); store.updates.push(x); out.updated++; } else out.unmatched.push(x.id);
      }
      return out;
    },
  },
}));
vi.mock('../../services/context-bridge', () => ({ contextBridge: { broadcast: async () => undefined } }));
vi.mock('../../services/module-constants-service.js', async (orig) => ({ ...(await orig<any>()), getCachedConstant: () => undefined }));
vi.mock('../../services/data-archive/signal-eval-archiver.js', () => ({ archiveSignalEval: () => undefined }));

import { readyToBuyService, PROMOTE_REFUSAL_KIND } from '../../core/rtb/ready_to_buy_service.js';
import { signalQualityEvaluator } from '../../core/filters/signal_quality_evaluator';
import { getActiveFunnelStats, resetActiveFunnelStats } from '../../core/observability/active-funnel-tracker';
import type { RetirementAsk } from '../../core/rtb/rtb-price-retirement.js';
import { performanceMonitor } from '../../core/diagnostics/performance_monitor';

const ROOT = process.cwd();
const src = (p: string) => readFileSync(join(ROOT, p), 'utf-8').replace(/\r\n/g, '\n');
const T0 = new Date('2026-12-23T10:00:00.000Z');
const LATER = new Date('2026-12-23T10:00:05.123Z'); // the re-issue: same id and signalId, a new queued_at (ms precision)
const ok = (ask: number): RetirementAsk => ({ ok: true, ask, bid: ask * 0.999, ageMs: 500, basis: 'test', readAtMs: Date.now(), ceilingMs: 2_000 });

function row(id: string, symbol: string, cls: string, entry: number, stop: number, target: number) {
  return {
    id, mode: 'paper', signalId: `sig-${id}`, symbol, strategy: 'pivot_shift', entryPrice: String(entry), stopPrice: String(stop),
    targetPrice: String(target), confidence: '0.8', assetClass: cls, status: 'reconfirmed', queuedAt: new Date(T0), metadata: { assetClass: cls },
  };
}
const keyOf = (r: any) => `paper:${r.symbol}:${r.strategy}`;
const svc = readyToBuyService as any;
const rtb = () => getActiveFunnelStats('paper', 'crypto_spot').rtbRefresh;
const reissue = (id: string) => { const r = store.rows.find((x) => x.id === id); r.queuedAt = new Date(LATER); r.status = 'active'; };
const refresh = (rows: any[], asks: Array<[any, RetirementAsk]>) =>
  readyToBuyService.refreshAndRank('paper' as any, new Set(rows.map(keyOf)), new Map(asks.map(([r, a]) => [keyOf(r), a])));

beforeEach(() => {
  store.rows = []; store.deletes = []; store.updates = []; store.deleteGate = null; store.rereadThrows = false; store.rereads = [];
  svc.signalRefreshStates.clear(); svc.claimedRows.clear(); svc.pendingDeletes.clear(); svc.memoryParks.clear();
  resetActiveFunnelStats();
  vi.restoreAllMocks();
  vi.spyOn(svc, 'acquireRefreshedInputs').mockResolvedValue({
    decayPenalty: 0, refreshedFinalScore: 0.6, refreshedRegimeWeight: 0.6, currentVol: 0.02, refreshedMT: null,
    netExpectedEdge: 0.01, currentSpread: 0.001, geometryRefreshed: false,
  });
  vi.spyOn(signalQualityEvaluator, 'evaluate').mockResolvedValue({ passed: true, failures: [], reason: undefined } as any);
});

/** Hold the pass at its bulk delete, run `during`, then let it finish. */
async function atTheDelete(run: () => Promise<void>, during: () => void) {
  let release!: () => void;
  store.deleteGate = new Promise<void>((r) => { release = r; });
  const p = run();
  await new Promise((r) => setTimeout(r, 20));
  during();
  release();
  await p;
}

describe('P1 — the write-back matches the incarnation the pass read', () => {
  it('a row re-issued mid-pass is NOT overwritten: the new copy keeps its own status; counted reissuedMidPassUpdate', async () => {
    const btc = row('u1', 'BTC/USD', 'crypto_spot', 100, 95, 110);
    store.rows = [btc];
    svc.acquireRefreshedInputs.mockImplementationOnce(async () => {
      reissue('u1'); // the upsert lands while the pass is working on this row
      return { decayPenalty: 0, refreshedFinalScore: 0.6, refreshedRegimeWeight: 0.6, currentVol: 0.02, refreshedMT: null, netExpectedEdge: 0.01, currentSpread: 0.001, geometryRefreshed: false };
    });
    await refresh([btc], [[btc, ok(101)]]);
    expect(store.updates).toEqual([]);                                   // the old snapshot was not written
    expect(store.rows[0].status).toBe('active');                         // the new copy is as the upsert left it
    expect(store.rows[0].queuedAt.getTime()).toBe(LATER.getTime());
    expect(store.rereads).toEqual([['u1']]);                             // one re-read, for the one unmatched row
    expect(rtb()).toMatchObject({ reissuedMidPassUpdate: 1, removedMidPass: 0, reissueReadFailed: 0 });
    expect(readyToBuyService.isSignalRefreshing('paper' as any, 'sig-u1')).toBe(false);
  });
  it('the ordinary case is untouched: the read incarnation is written, nothing is re-read, nothing counted', async () => {
    const btc = row('u2', 'BTC/USD', 'crypto_spot', 100, 95, 110);
    store.rows = [btc];
    await refresh([btc], [[btc, ok(101)]]);
    expect(store.updates.map((u) => [u.id, u.queuedAt.getTime()])).toEqual([['u2', T0.getTime()]]);
    expect(store.rereads).toEqual([]);
    expect(rtb()).toMatchObject({ reissuedMidPassUpdate: 0, reissuedMidPassDelete: 0, removedMidPass: 0, reissueReadFailed: 0 });
  });
});

describe('P2/P3 — the bulk delete removes only the read incarnation; the state entry follows the proof (C-2)', () => {
  const dot = () => row('d1', 'DOT/USD', 'crypto_spot', 1.0208, 0.9878, 1.0758); // ask 1.2768 is past its target ⇒ retired

  it('re-issued before the delete: the new copy SURVIVES, its entry is KEPT (latch off, breach reset, rrFloor and shadow kept)', async () => {
    const d = dot(); store.rows = [d];
    await atTheDelete(() => refresh([d], [[d, ok(1.2768)]]), () => {
      const st = svc.signalRefreshStates.get('paper:sig-d1');
      st.rrFloor = { value: 2, unresolved: false }; st.lastShadowAtMs = 123; st.shadowFlipsSinceRow = 4;
      st.priceBreach = { reason: 'ask_at_or_through_target', passes: 1 };
      reissue('d1');
    });
    expect(store.rows.map((r) => r.id)).toEqual(['d1']);
    expect(store.deletes).toEqual([]);
    const st = svc.signalRefreshStates.get('paper:sig-d1');
    expect(st).toBeDefined();
    expect(st).toMatchObject({ isRefreshing: false, priceBreach: null, rrFloor: { value: 2, unresolved: false }, lastShadowAtMs: 123, shadowFlipsSinceRow: 4 });
    expect(rtb()).toMatchObject({ reissuedMidPassDelete: 1, removedMidPass: 0, reissueReadFailed: 0 });
  });
  it('removed elsewhere before the delete: nothing to remove, the entry is wiped, counted removedMidPass', async () => {
    const d = dot(); store.rows = [d];
    await atTheDelete(() => refresh([d], [[d, ok(1.2768)]]), () => { store.rows = []; });
    expect(svc.signalRefreshStates.has('paper:sig-d1')).toBe(false);
    expect(rtb()).toMatchObject({ reissuedMidPassDelete: 0, removedMidPass: 1, reissueReadFailed: 0 });
  });
  it('the re-read throws: no re-issue is claimed, the entry is wiped as before, counted reissueReadFailed', async () => {
    const d = dot(); store.rows = [d];
    await atTheDelete(() => refresh([d], [[d, ok(1.2768)]]), () => { reissue('d1'); store.rereadThrows = true; });
    expect(store.rows.map((r) => r.id)).toEqual(['d1']);                  // still not deleted: the delete itself matched nothing
    expect(svc.signalRefreshStates.has('paper:sig-d1')).toBe(false);
    expect(rtb()).toMatchObject({ reissuedMidPassDelete: 0, removedMidPass: 0, reissueReadFailed: 1 });
  });
  it('the delete THROWS: every attempted entry is wiped (an empty keep set), no attempted id stays latched', async () => {
    const d = dot(); store.rows = [d];
    const failed = Promise.reject(new Error('delete failed (test)')); failed.catch(() => undefined);
    store.deleteGate = failed;
    await refresh([d], [[d, ok(1.2768)]]);
    expect(svc.signalRefreshStates.has('paper:sig-d1')).toBe(false);
    expect(readyToBuyService.isSignalRefreshing('paper' as any, 'sig-d1')).toBe(false);
    expect(store.rereads).toEqual([]);
  });
  it('a MIXED batch: one re-issued, one not ⇒ one deleted and reported as one; the re-issued entry stays, the other goes', async () => {
    const d = dot();
    const e = row('d2', 'ONDO/USD', 'crypto_spot', 0.46, 0.43144, 0.49186); // ask 0.51639 past target ⇒ retired
    store.rows = [d, e];
    const removedSpy = vi.spyOn(performanceMonitor, 'recordQueueRemove');
    await atTheDelete(() => refresh([d, e], [[d, ok(1.2768)], [e, ok(0.51639)]]), () => reissue('d1'));
    expect(store.deletes).toEqual([['d2']]);
    expect(removedSpy).toHaveBeenCalledWith(1);                          // a partial delete reports as partial
    expect(store.rows.map((r) => r.id)).toEqual(['d1']);
    expect(svc.signalRefreshStates.get('paper:sig-d1')).toMatchObject({ isRefreshing: false, priceBreach: null });
    expect(svc.signalRefreshStates.has('paper:sig-d2')).toBe(false);
    expect(store.rereads).toEqual([['d1']]);
    expect(rtb()).toMatchObject({ reissuedMidPassDelete: 1, removedMidPass: 0 });
  });
  it('the ordinary retirement is untouched: deleted, entry gone, nothing re-read', async () => {
    const d = dot(); store.rows = [d];
    await refresh([d], [[d, ok(1.2768)]]);
    expect(store.deletes).toEqual([['d1']]);
    expect(svc.signalRefreshStates.has('paper:sig-d1')).toBe(false);
    expect(store.rereads).toEqual([]);
  });
});

describe('C-6 third bucket — present at the SAME incarnation (Langston Step 4 C-3)', () => {
  // Unreachable through the store fakes (their writers match on the same predicate), so the classifier is called directly.
  it('a row still at its read queued_at that the writer reported unmatched: readFailed, reissueReadFailed 1, no re-issue claimed', async () => {
    const r = row('s1', 'DOT/USD', 'crypto_spot', 1.0208, 0.9878, 1.0758); store.rows = [r];
    const out = await svc._classifyUnmatched('paper', 'update', [{ ...r }]);
    expect(out).toEqual({ reissued: [], removed: [], readFailed: ['s1'] });
    expect(rtb()).toMatchObject({ reissuedMidPassUpdate: 0, removedMidPass: 0, reissueReadFailed: 1 });
  });
});

describe('P4 — a re-issue between passes restarts the xStock breach count (A-5)', () => {
  it('breach on pass 1, re-issued, refused again on pass 2 ⇒ HELD (count 1 on the new levels), retired only on pass 3', async () => {
    const skhy = row('x1', 'SKHY/USD', 'xstock_spot', 170.36, 169.14, 172.8);
    store.rows = [skhy];
    const go = () => refresh([skhy], [[skhy, ok(167.95)]]);
    await go();
    expect(svc.signalRefreshStates.get('paper:sig-x1').priceBreach).toMatchObject({ passes: 1 });
    reissue('x1');
    await go();
    expect(store.deletes).toEqual([]);                                   // without P4 the stale count retired it here
    expect(svc.signalRefreshStates.get('paper:sig-x1').priceBreach).toMatchObject({ passes: 1 });
    await go();
    expect(store.deletes).toEqual([['x1']]);
  });
  it('no re-issue ⇒ unchanged: retired on the second consecutive refusal', async () => {
    const skhy = row('x2', 'SKHY/USD', 'xstock_spot', 170.36, 169.14, 172.8);
    store.rows = [skhy];
    await refresh([skhy], [[skhy, ok(167.95)]]);
    await refresh([skhy], [[skhy, ok(167.95)]]);
    expect(store.deletes).toEqual([['x2']]);
  });
});

describe('P6 — promotion opens only the copy that was ranked', () => {
  it("a re-issue between rank and claim ⇒ 'reissued' (defer): not opened, the hold released, the row untouched", async () => {
    store.rows = [row('p1', 'BTC/USD', 'crypto_spot', 100, 95, 110)];
    reissue('p1');
    expect(await readyToBuyService.promoteSignal('p1', new Date(T0))).toBe('reissued');
    expect(readyToBuyService.isRowClaimed('p1')).toBe(false);
    expect(store.rows.map((r) => r.id)).toEqual(['p1']);
    expect(PROMOTE_REFUSAL_KIND.reissued).toBe('defer');
  });
  it('the next rank sees the new copy and opens it', async () => {
    store.rows = [row('p3', 'BTC/USD', 'crypto_spot', 100, 95, 110)];
    reissue('p3');
    expect(await readyToBuyService.promoteSignal('p3', new Date(T0))).toBe('reissued');
    expect(await readyToBuyService.promoteSignal('p3', new Date(LATER))).toBe('claimed');
    expect(await readyToBuyService.finalizePromotion('p3', 'RESTORE_GLOBAL')).toBe('released');
  });
  it("one millisecond apart is a different incarnation", async () => {
    store.rows = [row('p4', 'BTC/USD', 'crypto_spot', 100, 95, 110)];
    expect(await readyToBuyService.promoteSignal('p4', new Date(T0.getTime() - 1))).toBe('reissued');
  });
  it("the ranked copy ⇒ 'claimed' as before (millisecond-exact compare)", async () => {
    store.rows = [row('p2', 'BTC/USD', 'crypto_spot', 100, 95, 110)];
    expect(await readyToBuyService.promoteSignal('p2', new Date(T0.getTime()))).toBe('claimed');
    expect(await readyToBuyService.finalizePromotion('p2', 'RESTORE_GLOBAL')).toBe('released');
  });
});

describe('fences — the writers and the engine at the source', () => {
  const S = src('server/storage.ts');
  const body = (name: string) => { const i = S.indexOf(`async ${name}(`); return S.slice(i, S.indexOf('\n  async ', i + 10)); };
  it('the write-back and the bulk delete both match id AND mode AND queued_at; the id-only delete is gone', () => {
    expect(body('updateRtbSignalsBatch')).toMatch(/and\(eq\(rtbSignals\.id, id\), eq\(rtbSignals\.mode, mode\), eq\(rtbSignals\.queuedAt, queuedAt\)\)/);
    expect(body('updateRtbSignalsBatch')).toMatch(/\.returning\(/);
    expect(body('deleteRtbSignalsByIncarnation')).toMatch(/eq\(rtbSignals\.id, p\.id\), eq\(rtbSignals\.queuedAt, p\.queuedAt\)/);
    expect(body('deleteRtbSignalsByIncarnation')).toMatch(/eq\(rtbSignals\.mode, mode\)/);
    expect(S).not.toMatch(/async deleteRtbSignalsByIds\(/);
  });
  it('the engine hands over the ranked incarnation and counts the claim arm', () => {
    const E = src('server/services/active-execution-engine.ts');
    expect(E).toMatch(/promoteSignal\(signal\.id, new Date\(signal\.queuedAt\)\)/);
    expect(E).toMatch(/if \(_claim === 'reissued'\) \{[\s\S]{0,400}recordActiveRtbRefresh\(this\.mode, _fRe, \{ reissuedAtClaim: 1 \}\)/);
  });
});
