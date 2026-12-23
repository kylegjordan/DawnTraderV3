/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, sprint row 9j) — the claim, the finalize, the park, and the fences.
 *
 * Design of record: `Claude Comms and Packages/Scope Files/B_RTB_PROMOTION_RETRY_STORM_PRE_AUDIT.md` §8 (authoritative over
 * §0-§7), Langston's r2 PROCEED conditions in §9, and the r3 ruling in §12. This file holds:
 *   1. C-3 — the park/claim filter hides a row from the RANKER only; getQueuedSignals still returns it (behaviour + source).
 *   2. C-4 — no upsert or insert writes the two promotion columns (source fences), so a re-issue cannot reset a park.
 *   3. C-5 — every map is total over its union (PromoteOutcome refusals, TradeSafetyResultCode, OPEN_FAIL_STAGES).
 *   4. finalizePromotion — every verdict's disposition (gate B: park where park_ms is set, delete where it is OFF; a throw
 *      keeps the verdict in memory), and the hold is released in every case — but never a hold this call does not own.
 *   5. parkUnclaimed — the pre-claim disposal (P6), same park-or-delete rule.
 *   6. A-6 I3 — the lost-race path still records DUP_POSITION.
 *   7. A-8 — clearQueue(mode) sheds that mode's in-memory state only, and names the claims it clears under (JC10).
 *   8. P11 — the claim holds the row and deletes nothing except a stale plan; expireSignal skips a held row.
 *   9. Gate B-1 / B-2 / JC6 — owed deletes (incarnation-scoped, never under a hold), memory parks, unreadable settings, and
 *      promoteSignal's own park refusal.
 * The affordable-now gate (P6's exposure hoist) is covered in `b-rtb-promotion-retry-storm-affordable-now.test.ts`.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

vi.mock('../../db.js', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => [] }) }),
    insert: () => ({ values: () => ({ onConflictDoUpdate: async () => undefined }) }),
    update: () => ({ set: () => ({ where: async () => undefined }) }),
    execute: async () => ({ rows: [] }),
  },
}));

const store: {
  rows: any[];
  deletes: string[];
  deleteThrows: boolean;
  deleteZero: boolean;
  incrementThrows: boolean;
  parkThrows: boolean;
  increments: Array<{ id: string; weight: number }>;
  attempts: Map<string, number>;
  parks: Array<{ id: string; until: Date }>;
  updates: any[];
  deleteGate: Promise<void> | null;
  rereadThrows: boolean;
} = {
  rows: [], deletes: [], deleteThrows: false, deleteZero: false, incrementThrows: false, parkThrows: false,
  increments: [], attempts: new Map(), parks: [], updates: [], deleteGate: null, rereadThrows: false,
};

vi.mock('../../storage.js', () => ({
  storage: {
    hasActivePair: async () => false,
    getRtbSignals: async (f: any) => store.rows.filter((r) => (!f?.status || r.status === f.status) && (!f?.mode || r.mode === f.mode)),
    getRtbSignalById: async (id: string) => store.rows.find((r) => r.id === id) ?? null,
    getSystemContext: async () => ({ isEngineActive: true, activeAssetClasses: { crypto_spot: true, xstock_spot: true } }),
    getActiveTrades: async () => [],
    upsertRtbSignal: async (d: any) => ({ id: 'x', ...d }),
    // B-RTB-REFRESH-INCARNATION (#1275, Langston Step-2 C-3): the refresh's writers match ONE incarnation, so these fakes
    // derive every result from the store on (id, mode, queuedAt) — never from the input length.
    deleteRtbSignalsByIncarnation: async (mode: string, pairs: Array<{ id: string; queuedAt: Date }>) => {
      if (store.deleteGate) await store.deleteGate;
      const hit = (r: any) => r.mode === mode && pairs.some((p) => p.id === r.id && new Date(r.queuedAt).getTime() === p.queuedAt.getTime());
      const removed = store.rows.filter(hit).map((r: any) => r.id);
      store.rows = store.rows.filter((r: any) => !hit(r));
      
      return removed;
    },
    getRtbSignalIncarnations: async (mode: string, ids: string[]) => {
      if (store.rereadThrows) throw new Error('re-read failed (test)');
      return store.rows.filter((r: any) => r.mode === mode && ids.includes(r.id)).map((r: any) => ({ id: r.id, queuedAt: new Date(r.queuedAt) }));
    },
    updateRtbSignalsBatch: async (mode: string, u: Array<{ id: string; queuedAt: Date; updates: any }>) => {
      const out = { updated: 0, unmatched: [] as string[], failed: 0 };
      for (const x of u) {
        const r = store.rows.find((y: any) => y.id === x.id && y.mode === mode && new Date(y.queuedAt).getTime() === x.queuedAt.getTime());
        if (r) { Object.assign(r, x.updates); store.updates.push(x); out.updated++; } else out.unmatched.push(x.id);
      }
      return out;
    },
    // Honours the gate B-1(ii) incarnation scope: with `queuedAt` given, only the row queued at that instant matches.
    deleteRtbSignals: async ({ mode, id, queuedAt }: { mode?: string; id?: string; queuedAt?: Date }) => {
      if (store.deleteThrows) throw new Error('delete failed (test)');
      if (store.deleteZero) return 0;
      const before = store.rows.length;
      store.rows = store.rows.filter((r) => !(
        (id === undefined || r.id === id) && (mode === undefined || r.mode === mode)
        && (queuedAt === undefined || new Date(r.queuedAt).getTime() === queuedAt.getTime())
      ));
      if (id) store.deletes.push(id);
      return before - store.rows.length;
    },
    incrementPromotionAttempts: async (id: string, weight: number) => {
      if (store.incrementThrows) throw new Error('increment failed (test)');
      store.increments.push({ id, weight });
      if (!store.rows.some((r) => r.id === id)) return null;
      const n = (store.attempts.get(id) ?? 0) + weight;
      store.attempts.set(id, n);
      return n;
    },
    parkRtbSignal: async (id: string, until: Date) => {
      if (store.parkThrows) throw new Error('park failed (test)');
      store.parks.push({ id, until });
      const r = store.rows.find((x) => x.id === id);
      if (!r) return 0;
      r.promotionParkedUntil = until;
      return 1;
    },
  },
}));
vi.mock('../../services/context-bridge', () => ({ contextBridge: { broadcast: async () => undefined } }));
// Controllable module constants: key `${module}.${name}.${assetClass}`. entry_gate.* stays undefined (P11/P7 off).
// An Error stored as a value makes the read THROW (gate B-2(i): an unreadable setting).
const constants = new Map<string, unknown>();
vi.mock('../../services/module-constants-service.js', async (orig) => ({
  ...(await orig<any>()),
  getCachedConstant: (module: string, name: string, scope: any) => {
    const v = constants.get(`${module}.${name}.${scope?.assetClass ?? '*'}`);
    if (v instanceof Error) throw v;
    return v;
  },
}));
vi.mock('../../services/data-archive/signal-eval-archiver.js', () => ({ archiveSignalEval: () => undefined }));

import { readyToBuyService, PROMOTE_REFUSAL_KIND } from '../../core/rtb/ready_to_buy_service.js';
import {
  classifyOpenOutcome, GUARDRAIL_CODE_VERDICT, STAGE_VERDICT, PROMOTION_WEIGHT,
  OTHER_GLOBAL_REASONS, LEVEL_REBASE_REASON_PREFIX, LEVEL_REBASE_ROW_REASONS, ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX,
  UNSIZED_AT_EXECUTION_PREFIX,
} from '../../services/promotion-outcome-class.js';
import { OPEN_FAIL_STAGES } from '../../services/rtb-metrics-service.js';
import { survivorRank, isBetterSurvivor, chooseSurvivors, type SurvivorFacts } from '../../core/rtb/rtb-dedup-survivor.js';

const ROOT = process.cwd();
const src = (p: string) => readFileSync(join(ROOT, p), 'utf-8').replace(/\r\n/g, '\n');
const RTB = 'server/core/rtb/ready_to_buy_service.ts';
const STO = 'server/storage.ts';
const AEE = 'server/services/active-execution-engine.ts';
const TS = 'server/services/trade-safety.ts';
const LRB = 'server/core/trading/level-rebase.ts';
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
/** The balanced `{…}` block starting at the first `{` at or after `from`. */
function block(s: string, from: number): string {
  const start = s.indexOf('{', from);
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}' && --depth === 0) return s.slice(start, i + 1);
  }
  throw new Error('unbalanced block');
}
/** Members of a string-literal union `export type <name> = | 'a' | 'b' …;`. */
function unionMembers(s: string, name: string): string[] {
  const at = s.indexOf(`export type ${name}`);
  expect(at, `type ${name} not found`).toBeGreaterThanOrEqual(0);
  const body = stripComments(s.slice(at, s.indexOf(';', at)));
  return Array.from(body.matchAll(/'([A-Za-z_]+)'/g)).map((m) => m[1]).sort();
}

// B-RTB-REFRESH-INCARNATION (#1275, P6): promotion is handed the incarnation the engine ranked — here, the row as stored.
const promoteRanked = (id: string) => readyToBuyService.promoteSignal(id, new Date(store.rows.find((r) => r.id === id)?.queuedAt ?? 0));
const row = (id: string, cls: 'crypto_spot' | 'xstock_spot' = 'crypto_spot', extra: Record<string, unknown> = {}) => ({
  id, mode: 'paper', signalId: `sig-${id}`, symbol: `${id.toUpperCase()}/USD`, strategy: 'sma_trend_ride', status: 'reconfirmed',
  queuedAt: new Date(), entryPrice: '100', stopPrice: '95', targetPrice: '110', confidence: '0.6', assetClass: cls,
  metadata: { assetClass: cls }, promotionParkedUntil: null, promotionAttempts: 0, ...extra,
});
const svc = readyToBuyService as any;

async function hold(id: string): Promise<void> {
  expect(await promoteRanked(id)).toBe('claimed');
  expect(readyToBuyService.isRowClaimed(id)).toBe(true);
}

beforeEach(() => {
  store.rows = []; store.deletes = []; store.deleteThrows = false; store.deleteZero = false;
  store.incrementThrows = false; store.parkThrows = false;
  store.increments = []; store.attempts = new Map(); store.parks = [];
  constants.clear();
  svc.claimedRows.clear();
  svc.pendingDeletes.clear();
  svc.memoryParks.clear();
  svc.signalRefreshStates.clear();
  vi.restoreAllMocks();
});

// ── 1. C-3 — the ranker hides parked and claimed rows; the queue read does not ──────────────────────────────────────────
describe('1. C-3 — park/claim filter lives in getRankedSignals only', () => {
  beforeEach(() => {
    vi.spyOn(svc, 'passesGeometryFloor').mockReturnValue(true);
    vi.spyOn(svc, 'computeRankKey').mockReturnValue(1);
    vi.spyOn(svc, 'captureShadowPool').mockResolvedValue(undefined);
  });

  it('a future-parked row and a claimed row are absent from the ranking but present in the queue read', async () => {
    store.rows = [
      row('free'),
      row('parked', 'crypto_spot', { promotionParkedUntil: new Date(Date.now() + 600_000) }),
      row('held'),
    ];
    await hold('held');
    const ranked = (await readyToBuyService.getRankedSignals('paper', 15)).map((r) => r.id);
    expect(ranked).toEqual(['free']);
    const queued = (await readyToBuyService.getQueuedSignals('paper')).map((r) => r.id).sort();
    expect(queued).toEqual(['free', 'held', 'parked']);
  });

  it('an expired park is rankable again', async () => {
    store.rows = [row('was', 'crypto_spot', { promotionParkedUntil: new Date(Date.now() - 1_000) })];
    expect((await readyToBuyService.getRankedSignals('paper', 15)).map((r) => r.id)).toEqual(['was']);
  });

  it('source: the park filter text is in getRankedSignals and not in getQueuedSignals', () => {
    const s = src(RTB);
    const queued = block(s, s.indexOf('async getQueuedSignals('));
    const ranked = block(s, s.indexOf('async getRankedSignals('));
    expect(queued).not.toMatch(/promotionParkedUntil|claimedRows/);
    expect(ranked).toMatch(/s\.promotionParkedUntil/);
    expect(ranked).toMatch(/this\.claimedRows\.has\(s\.id\)/);
  });
});

// ── 2. C-4 — no re-issue writes the promotion columns ───────────────────────────────────────────────────────────────────
describe('2. C-4 — the promotion columns are in neither the upsert SET nor insertData', () => {
  it('storage.upsertRtbSignal onConflictDoUpdate set: carries no promotionParkedUntil / promotionAttempts key', () => {
    const s = src(STO);
    const fn = s.indexOf('async upsertRtbSignal(');
    expect(fn).toBeGreaterThanOrEqual(0);
    const conflict = s.indexOf('onConflictDoUpdate', fn);
    const set = stripComments(block(s, s.indexOf('set:', conflict)));
    expect(set).toMatch(/chosenNetEv:/); // positive control: the block read is the real SET
    expect(set).not.toMatch(/promotionParkedUntil\s*:/);
    expect(set).not.toMatch(/promotionAttempts\s*:/);
  });

  it('the RTB insertData object carries neither key', () => {
    const s = src(RTB);
    const data = stripComments(block(s, s.indexOf('const insertData: InsertRtbSignal =')));
    expect(data).toMatch(/blockReason:/); // positive control
    expect(data).not.toMatch(/promotionParkedUntil\s*:/);
    expect(data).not.toMatch(/promotionAttempts\s*:/);
  });
});

// ── 3. C-5 — every map is total over its union ──────────────────────────────────────────────────────────────────────────
describe('3. C-5 — exhaustiveness keyed on the unions', () => {
  it('PROMOTE_REFUSAL_KIND keys = the non-claimed PromoteOutcome members', () => {
    const members = unionMembers(src(RTB), 'PromoteOutcome');
    expect(members).toContain('claimed');
    expect(Object.keys(PROMOTE_REFUSAL_KIND).sort()).toEqual(members.filter((m) => m !== 'claimed'));
  });

  it('the engine dispatches a refusal through PROMOTE_REFUSAL_KIND[_claim]', () => {
    const s = src(AEE);
    expect(s).toMatch(/_claim = await readyToBuyService\.promoteSignal\(signal\.id, new Date\(signal\.queuedAt\)\)/); // #1275 P6 re-pin
    expect(s).toMatch(/PROMOTE_REFUSAL_KIND\[_claim\]/);
  });

  it('GUARDRAIL_CODE_VERDICT keys = the TradeSafetyResultCode members', () => {
    const codes = unionMembers(src(TS), 'TradeSafetyResultCode');
    expect(codes.length).toBe(17);
    expect(Object.keys(GUARDRAIL_CODE_VERDICT).sort()).toEqual(codes);
  });

  it('STAGE_VERDICT keys = OPEN_FAIL_STAGES', () => {
    expect(Object.keys(STAGE_VERDICT).sort()).toEqual([...OPEN_FAIL_STAGES].sort());
  });

  it('classifyOpenOutcome — fixed and function-valued stages', () => {
    const f = (stage: any, reason = 'x', extra: Record<string, unknown> = {}) => classifyOpenOutcome({ opened: false, stage, reason, ...extra } as any);
    expect(classifyOpenOutcome({ opened: true, tradeId: 't' })).toBe('OPENED');
    expect(f('DRY_RUN')).toBe('RESTORE_GLOBAL');
    expect(f('EV_REJECT')).toBe('RESTORE_CHEAP');
    expect(f('STAMP_MISSING')).toBe('DISCARD');
    expect(f('FILL_REJECTED')).toBe('RESTORE_COSTLY');
    expect(f('TRADE_INSERT_ERROR')).toBe('DISCARD_PARTIAL');
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'KILL_SWITCH' })).toBe('RESTORE_GLOBAL');
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'INVALID_STOP_LOSS' })).toBe('DISCARD');
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'COOLDOWN' })).toBe('RESTORE_CHEAP');
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'LPCP_LOW_PRICE' })).toBe('DISCARD');
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'LPCP_MIN_NOTIONAL' })).toBe('DISCARD');
    // the missing-discriminator rule: no code / no arm / unknown stage ⇒ CHEAP, never parked, never uncharged
    expect(f('GUARDRAIL_BLOCK')).toBe('RESTORE_CHEAP');
    expect(f('ENTRY_GEOMETRY')).toBe('RESTORE_CHEAP');
    // SIZING_INVALID split: posture multiplier 0 at execution is class-wide (a per-(mode, class) dial); unsized on arrival is the row
    expect(f('SIZING_INVALID', 'unsized at execution (quantity=0)')).toBe('RESTORE_GLOBAL');
    expect(f('SIZING_INVALID', 'signal arrived unsized — sizing happens at signal birth')).toBe('DISCARD');
    expect(f('FILL_ECONOMICS', 'entry_gate_settings_unresolved: no row')).toBe('RESTORE_GLOBAL');
    expect(f('FILL_ECONOMICS', 'worse than cap')).toBe('RESTORE_COSTLY');
    expect(f('ENTRY_GEOMETRY', 'x', { arm: 'maker' })).toBe('DISCARD');
    expect(f('ENTRY_GEOMETRY', 'x', { arm: 'taker' })).toBe('RESTORE_COSTLY');
    expect(f('LEVEL_REBASE_INVALID', 'level_rebase_plan_not_long')).toBe('DISCARD');
    expect(f('LEVEL_REBASE_INVALID', 'level_rebase_invalid_inputs')).toBe('DISCARD');
    expect(f('LEVEL_REBASE_INVALID', 'other')).toBe('RESTORE_COSTLY');
    expect(f('OTHER', 'engine not running')).toBe('RESTORE_GLOBAL');
    expect(f('OTHER', 'kill switch tripped')).toBe('RESTORE_GLOBAL');
    expect(f('OTHER', 'AMR said no')).toBe('RESTORE_CHEAP');
    expect(f('NOT_A_STAGE')).toBe('RESTORE_CHEAP'); // smuggled past the type: charged, never dropped
    expect(f('GUARDRAIL_BLOCK', 'x', { code: 'NOT_A_CODE' })).toBe('RESTORE_CHEAP'); // gate A A-3: an unknown code is charged CHEAP
    expect(PROMOTION_WEIGHT).toEqual({ RESTORE_CHEAP: 1, RESTORE_COSTLY: 4 });
  });

  // Langston gate A CHANGES-3: the reason-string couplings are fenced against their producers' source, so a reworded
  // producer literal fails here instead of silently falling to the default verdict.
  it('OTHER_GLOBAL_REASONS — each literal is an OTHER return in the engine', () => {
    const s = src(AEE);
    expect(OTHER_GLOBAL_REASONS.size).toBe(3);
    // B-OPEN-REFUSAL-DURABLE-ROW P2: each global refusal now states it never entered processSignal (attempted: false).
    for (const r of OTHER_GLOBAL_REASONS) expect(s).toContain(`return { opened: false, stage: 'OTHER', reason: '${r}', attempted: false };`);
  });

  it('LEVEL_REBASE_ROW_REASONS — the engine prefix and the level-rebase reasons they are built from', () => {
    expect(src(AEE)).toContain("_levelRefusal = { stage: 'LEVEL_REBASE_INVALID', reason: `level_rebase_${_rb.reason}` };");
    expect(LEVEL_REBASE_REASON_PREFIX).toBe('level_rebase_');
    const produced = [...src(LRB).matchAll(/return \{ ok: false, reason: '([a-z_]+)' \}/g)].map((m) => m[1]).sort();
    expect(produced).toEqual(['invalid_inputs', 'non_finite_rebase', 'plan_not_long', 'rebased_not_long']);
    for (const r of LEVEL_REBASE_ROW_REASONS) {
      expect(r.startsWith(LEVEL_REBASE_REASON_PREFIX)).toBe(true);
      expect(produced).toContain(r.slice(LEVEL_REBASE_REASON_PREFIX.length));
    }
  });

  it('ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX — the engine FILL_ECONOMICS settings-read reason starts with it', () => {
    expect(src(AEE)).toContain(`const why = \`${ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX}: \${`);
  });

  it('UNSIZED_AT_EXECUTION_PREFIX — the engine SIZING_INVALID returns: one at execution, one on arrival', () => {
    const s = src(AEE);
    expect(s).toContain(`return { opened: false, stage: 'SIZING_INVALID', reason: \`${UNSIZED_AT_EXECUTION_PREFIX} (quantity=\${signal.quantity})\` };`);
    expect(s).toContain("return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal birth', attempted: true };");
    expect([...s.matchAll(/stage: 'SIZING_INVALID', reason:/g)].length).toBe(2);
  });
});

// ── 4. finalizePromotion ────────────────────────────────────────────────────────────────────────────────────────────────
describe('4. finalizePromotion — each verdict, and the hold always released', () => {
  const PARK = 1_800_000;
  const setOn = (cap = 20, parkMs = PARK, cls = 'crypto_spot') => {
    constants.set(`rtb_promotion.max_promotion_attempts.${cls}`, cap);
    constants.set(`rtb_promotion.park_ms.${cls}`, parkMs);
  };

  it('RESTORE_CHEAP charges 1, RESTORE_COSTLY charges 4, below the cap ⇒ charged', async () => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_CHEAP')).toBe('charged');
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('charged');
    expect(store.increments).toEqual([{ id: 'a', weight: 1 }, { id: 'a', weight: 4 }]);
    expect(store.parks).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('reaching the cap parks the row for park_ms', async () => {
    setOn(20);
    store.rows = [row('a')];
    store.attempts.set('a', 16);
    await hold('a');
    const before = Date.now();
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('parked');
    expect(store.parks).toHaveLength(1);
    expect(store.parks[0].until.getTime()).toBeGreaterThanOrEqual(before + PARK);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('cap 0 (no row) ⇒ charged, never parked', async () => {
    constants.set('rtb_promotion.park_ms.crypto_spot', PARK);
    store.rows = [row('a')];
    store.attempts.set('a', 1_000);
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('charged');
    expect(store.parks).toEqual([]);
  });

  it('the cap is read per class', async () => {
    setOn(20, PARK, 'crypto_spot');
    setOn(3, PARK, 'xstock_spot');
    store.rows = [row('x', 'xstock_spot')];
    store.attempts.set('x', 2);
    await hold('x');
    expect(await readyToBuyService.finalizePromotion('x', 'RESTORE_CHEAP')).toBe('parked');
  });

  it.each(['DISCARD', 'DISCARD_PARTIAL'] as const)('%s parks at once, deletes nothing, charges nothing', async (v) => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', v)).toBe('parked');
    expect(store.deletes).toEqual([]);
    expect(store.increments).toEqual([]);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  // Gate B-2(ii): park_ms OFF means the pre-batch behaviour — the refused row is DELETED, never left rankable uncharged.
  it.each([0, undefined])('park_ms %s (OFF) ⇒ DISCARD deletes this incarnation, parks nothing, charges nothing', async (parkMs) => {
    constants.set('rtb_promotion.max_promotion_attempts.crypto_spot', 20);
    if (parkMs !== undefined) constants.set('rtb_promotion.park_ms.crypto_spot', parkMs);
    store.rows = [row('a'), row('b')];
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'DISCARD')).toBe('deleted_park_off');
    expect(store.rows.map((r) => r.id)).toEqual(['b']);
    expect(store.parks).toEqual([]);
    expect(store.increments).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('reaching the cap with park_ms OFF ⇒ deleted_park_off (gate B-2(ii))', async () => {
    constants.set('rtb_promotion.max_promotion_attempts.crypto_spot', 20);
    store.rows = [row('a')];
    store.attempts.set('a', 16);
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('deleted_park_off');
    expect(store.rows).toEqual([]);
    expect(store.parks).toEqual([]);
  });

  it('a DISCARD whose row was re-issued during the open (park OFF) deletes nothing — the new incarnation survives', async () => {
    store.rows = [row('a')];
    await hold('a');
    store.rows = [row('a', 'crypto_spot', { queuedAt: new Date(Date.now() + 5_000) })];
    expect(await readyToBuyService.finalizePromotion('a', 'DISCARD')).toBe('missing');
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
  });

  it('RESTORE_GLOBAL ⇒ released, nothing charged or parked', async () => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_GLOBAL')).toBe('released');
    expect(store.increments).toEqual([]);
    expect(store.parks).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('a charge on a row that has gone ⇒ missing', async () => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    store.rows = [];
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_CHEAP')).toBe('missing');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('OPENED ⇒ the row is deleted', async () => {
    store.rows = [row('a')];
    await hold('a');
    expect(await readyToBuyService.finalizePromotion('a', 'OPENED')).toBe('deleted');
    expect(store.rows).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('OPENED with a zero-row delete ⇒ missing: that incarnation is already gone, nothing is owed', async () => {
    store.rows = [row('a')];
    await hold('a');
    store.deleteZero = true;
    expect(await readyToBuyService.finalizePromotion('a', 'OPENED')).toBe('missing');
    expect(svc.pendingDeletes.has('a')).toBe(false);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('OPENED with a throwing delete (park set) ⇒ delete_pending: DB-parked, owed, refused, retried until it lands', async () => {
    setOn();
    store.rows = [row('a'), row('b')];
    await hold('a');
    store.deleteThrows = true;
    expect(await readyToBuyService.finalizePromotion('a', 'OPENED')).toBe('delete_pending');
    expect(svc.pendingDeletes.get('a')).toMatchObject({ mode: 'paper', opened: true });
    expect(store.parks.map((p) => p.id)).toEqual(['a']); // persisted: a restart still cannot re-open it inside park_ms
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    // a second promotion of the opened row is refused while the delete is owed
    expect(await promoteRanked('a')).toBe('opened_pending_delete');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    // the retry throws too ⇒ kept
    await hold('b');
    expect(await readyToBuyService.finalizePromotion('b', 'RESTORE_GLOBAL')).toBe('released');
    expect(svc.pendingDeletes.has('a')).toBe(true);
    // the retry lands ⇒ settled, row gone
    store.deleteThrows = false;
    await hold('b');
    expect(await readyToBuyService.finalizePromotion('b', 'RESTORE_GLOBAL')).toBe('released');
    expect(svc.pendingDeletes.has('a')).toBe(false);
    expect(store.rows.map((r) => r.id)).toEqual(['b']);
    expect(readyToBuyService.isRowClaimed('b')).toBe(false);
  });

  it('OPENED with a throwing delete and park_ms OFF ⇒ delete_pending with no DB park, logged as in-process-only', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    store.rows = [row('a')];
    await hold('a');
    store.deleteThrows = true;
    expect(await readyToBuyService.finalizePromotion('a', 'OPENED')).toBe('delete_pending');
    expect(store.parks).toEqual([]);
    expect(svc.pendingDeletes.get('a')).toMatchObject({ opened: true });
    expect(err.mock.calls.map((c) => String(c[0])).some((m) => m.includes('[DELETE_PENDING]') && m.includes('ONLY THE IN-PROCESS ENTRY'))).toBe(true);
  });

  // Gate B-2(iii): a charge or park that THROWS keeps the verdict in memory — never a silent uncharged release.
  it('a throwing charge (park set) ⇒ parked_memory; promoteSignal and the ranker both honour it', async () => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    store.incrementThrows = true;
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_CHEAP')).toBe('parked_memory');
    expect(svc.memoryParks.get('a')).toMatchObject({ mode: 'paper' });
    expect(store.parks).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    expect(await promoteRanked('a')).toBe('parked');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it('a throwing charge with park_ms OFF ⇒ the row is disposed (deleted_park_off)', async () => {
    constants.set('rtb_promotion.max_promotion_attempts.crypto_spot', 20);
    store.rows = [row('a')];
    await hold('a');
    store.incrementThrows = true;
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('deleted_park_off');
    expect(store.rows).toEqual([]);
    expect(svc.memoryParks.has('a')).toBe(false);
  });

  it('a throwing park ⇒ parked_memory', async () => {
    setOn();
    store.rows = [row('a')];
    await hold('a');
    store.parkThrows = true;
    expect(await readyToBuyService.finalizePromotion('a', 'DISCARD')).toBe('parked_memory');
    expect(svc.memoryParks.has('a')).toBe(true);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
  });

  it('an expired memory park is pruned and the row is promotable again', async () => {
    store.rows = [row('a')];
    svc.memoryParks.set('a', { mode: 'paper', untilMs: Date.now() - 1, why: 't' });
    expect(await promoteRanked('a')).toBe('claimed');
    expect(svc.memoryParks.has('a')).toBe(false);
  });

  // Latent fix (gate B): a NULL hold belongs to an operation still reading (promoteSignal) or to expireSignal/parkUnclaimed.
  it('finalize on a null hold ⇒ released, no write, and the other operation keeps its hold', async () => {
    setOn();
    store.rows = [row('a')];
    svc.claimedRows.set('a', null);
    expect(await readyToBuyService.finalizePromotion('a', 'OPENED')).toBe('released');
    expect(await readyToBuyService.finalizePromotion('a', 'DISCARD')).toBe('released');
    expect(readyToBuyService.isRowClaimed('a')).toBe(true);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
    expect(store.parks).toEqual([]);
    expect(store.increments).toEqual([]);
  });

  it('a row that was never held ⇒ released, no write of any kind', async () => {
    setOn();
    store.rows = [row('a')];
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_COSTLY')).toBe('released');
    expect(store.increments).toEqual([]);
    expect(store.parks).toEqual([]);
    expect(store.deletes).toEqual([]);
  });

  it('a second promotion of a held row is refused as claimed_elsewhere', async () => {
    store.rows = [row('a')];
    await hold('a');
    expect(await promoteRanked('a')).toBe('claimed_elsewhere');
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_GLOBAL')).toBe('released');
  });

  it('a promotion of a row that does not exist leaves no hold behind', async () => {
    expect(await promoteRanked('ghost')).toBe('missing');
    expect(readyToBuyService.isRowClaimed('ghost')).toBe(false);
  });
});

// ── 5. parkUnclaimed ────────────────────────────────────────────────────────────────────────────────────────────────────
describe('5. parkUnclaimed — the pre-claim disposal', () => {
  it('park_ms set ⇒ parks with the class park_ms; a missing row ⇒ missing', async () => {
    constants.set('rtb_promotion.park_ms.crypto_spot', 1_800_000);
    store.rows = [row('a')];
    expect(await readyToBuyService.parkUnclaimed('a', 'paper', 'crypto_spot', 'stop refusal')).toBe('parked');
    expect(await readyToBuyService.parkUnclaimed('gone', 'paper', 'crypto_spot', 'stop refusal')).toBe('missing');
    expect(store.parks.map((p) => p.id)).toEqual(['a', 'gone']);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
  });

  it('park_ms OFF ⇒ deletes the row (pre-batch behaviour) under a hold it releases; a missing row ⇒ missing', async () => {
    store.rows = [row('x', 'xstock_spot'), row('y', 'xstock_spot')];
    expect(await readyToBuyService.parkUnclaimed('x', 'paper', 'xstock_spot', 'whole_exposure_cap')).toBe('deleted_park_off');
    expect(await readyToBuyService.parkUnclaimed('gone', 'paper', 'xstock_spot', 'whole_exposure_cap')).toBe('missing');
    expect(store.rows.map((r) => r.id)).toEqual(['y']);
    expect(store.parks).toEqual([]);
    expect(readyToBuyService.isRowClaimed('x')).toBe(false);
    expect(readyToBuyService.isRowClaimed('gone')).toBe(false);
  });

  it('park_ms OFF and the row is held ⇒ claimed_elsewhere, nothing deleted, the hold untouched', async () => {
    store.rows = [row('h')];
    await hold('h');
    expect(await readyToBuyService.parkUnclaimed('h', 'paper', 'crypto_spot', 'stop refusal')).toBe('claimed_elsewhere');
    expect(store.rows.map((r) => r.id)).toEqual(['h']);
    expect(readyToBuyService.isRowClaimed('h')).toBe(true);
  });

  it('an unreadable park_ms ⇒ unresolved, the row left as it is', async () => {
    constants.set('rtb_promotion.park_ms.crypto_spot', new Error('read failed (test)'));
    store.rows = [row('a')];
    expect(await readyToBuyService.parkUnclaimed('a', 'paper', 'crypto_spot', 'stop refusal')).toBe('unresolved');
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
    expect(store.parks).toEqual([]);
  });

  it('a throwing park ⇒ parked_memory', async () => {
    constants.set('rtb_promotion.park_ms.crypto_spot', 1_800_000);
    store.rows = [row('a')];
    store.parkThrows = true;
    expect(await readyToBuyService.parkUnclaimed('a', 'paper', 'crypto_spot', 'stop refusal')).toBe('parked_memory');
    expect(svc.memoryParks.has('a')).toBe(true);
  });

  it('park_ms OFF and the delete throws ⇒ delete_pending (opened=false); promoteSignal refuses it as parked', async () => {
    store.rows = [row('a')];
    store.deleteThrows = true;
    expect(await readyToBuyService.parkUnclaimed('a', 'paper', 'crypto_spot', 'stop refusal')).toBe('delete_pending');
    expect(svc.pendingDeletes.get('a')).toMatchObject({ mode: 'paper', opened: false });
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    expect(await promoteRanked('a')).toBe('parked');
  });
});

// ── 6. A-6 I3 — the lost-race path still records DUP_POSITION ───────────────────────────────────────────────────────────
describe('6. A-6 I3 — lost concurrent position race keeps its DUP_POSITION record', () => {
  it('source: recordOpenFailed(..., DUP_POSITION, lost concurrent position race …) and the stage it returns', () => {
    const s = src(AEE);
    expect(s).toMatch(/recordOpenFailed\(signal\.symbol, signal\.strategy, 'DUP_POSITION', `lost concurrent position race;/);
    expect(s).toMatch(/return \{ opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for/);
  });
});

// ── 7. A-8 — clearQueue sheds only its own mode's state ─────────────────────────────────────────────────────────────────
describe('7. A-8 — clearQueue(mode) drops that mode\'s refresh entries and pending deletes', () => {
  it('paper state goes; live state stays', async () => {
    store.rows = [row('p'), { ...row('l'), mode: 'live' }];
    svc.signalRefreshStates.set('paper:sig-p', { isRefreshing: false });
    svc.signalRefreshStates.set('live:sig-l', { isRefreshing: false });
    const owed = (mode: string, id: string) => ({ mode, signalId: `sig-${id}`, queuedAt: new Date(), opened: true, why: 'test' });
    svc.pendingDeletes.set('p-old', owed('paper', 'p-old'));
    svc.pendingDeletes.set('l-old', owed('live', 'l-old'));
    svc.memoryParks.set('p-mem', { mode: 'paper', untilMs: Date.now() + 60_000, why: 'test' });
    svc.memoryParks.set('l-mem', { mode: 'live', untilMs: Date.now() + 60_000, why: 'test' });
    expect(await readyToBuyService.clearQueue('paper')).toBe(1);
    expect(svc.signalRefreshStates.has('paper:sig-p')).toBe(false);
    expect(svc.signalRefreshStates.has('live:sig-l')).toBe(true);
    expect(svc.pendingDeletes.has('p-old')).toBe(false);
    expect(svc.pendingDeletes.has('l-old')).toBe(true);
    expect(svc.memoryParks.has('p-mem')).toBe(false);
    expect(svc.memoryParks.has('l-mem')).toBe(true);
    expect(store.rows.map((r) => r.id)).toEqual(['l']);
  });

  it('JC10: a clear under an in-flight promotion names the claim; the promotion keeps its hold and releases it itself', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    store.rows = [row('p'), row('q')];
    await hold('p');
    svc.claimedRows.set('n', null);
    expect(await readyToBuyService.clearQueue('paper')).toBe(2);
    const line = warn.mock.calls.map((c) => String(c[0])).find((m) => m.includes('[CLEAR_WITH_CLAIMS]'));
    expect(line).toContain('mode=paper claimed=1 ids=p nullHolds=1');
    expect(readyToBuyService.isRowClaimed('p')).toBe(true);
    expect(await readyToBuyService.finalizePromotion('p', 'RESTORE_CHEAP')).toBe('missing');
    expect(readyToBuyService.isRowClaimed('p')).toBe(false);
  });

  it('a clear with no holds logs no CLEAR_WITH_CLAIMS line', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    store.rows = [row('p')];
    await readyToBuyService.clearQueue('paper');
    expect(warn.mock.calls.some((c) => String(c[0]).includes('[CLEAR_WITH_CLAIMS]'))).toBe(false);
  });
});
// ── 8. P11 — the claim deletes nothing except a stale plan; a held row is never expired from under it ───────────────────
describe('8. P11 — the claim holds, it does not delete', () => {
  it('source: promoteSignal has exactly one row delete, and it sits in the stale-plan branch', () => {
    const s = src(RTB);
    const body = stripComments(block(s, s.indexOf('async promoteSignal(')));
    const deletes = Array.from(body.matchAll(/storage\.deleteRtbSignals(ByIds)?\(/g));
    expect(deletes).toHaveLength(1);
    const at = deletes[0].index!;
    const branch = body.lastIndexOf("_p11 === 'stale'", at);
    expect(branch, 'the only delete must follow the stale-plan test').toBeGreaterThanOrEqual(0);
    expect(body.slice(branch, at)).not.toMatch(/\}\s*else/);
  });

  it('a successful claim writes no delete', async () => {
    store.rows = [row('a')];
    await hold('a');
    expect(store.deletes).toEqual([]);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_GLOBAL')).toBe('released');
  });

  it('expireSignal on a held row deletes nothing and leaves the hold in place', async () => {
    store.rows = [row('a')];
    await hold('a');
    await readyToBuyService.expireSignal('a', 'ttl');
    expect(store.deletes).toEqual([]);
    expect(readyToBuyService.isRowClaimed('a')).toBe(true);
    expect(await readyToBuyService.finalizePromotion('a', 'RESTORE_GLOBAL')).toBe('released');
  });
});

// ── 9. Gate B-1 / B-2(i) / JC6 — owed deletes, unreadable settings, promoteSignal's own park refusal ────────────────────────
describe('9. gate B — owed deletes are incarnation-scoped and never run under a hold; settings refuse when unreadable', () => {
  beforeEach(() => {
    vi.spyOn(svc, 'passesGeometryFloor').mockReturnValue(true);
    vi.spyOn(svc, 'computeRankKey').mockReturnValue(1);
    vi.spyOn(svc, 'captureShadowPool').mockResolvedValue(undefined);
  });
  const owed = (r: any, opened = true, queuedAt: Date = r.queuedAt) =>
    svc.pendingDeletes.set(r.id, { mode: r.mode, signalId: r.signalId, queuedAt, opened, why: 'test' });

  it('B-1(a): the ranker hides an owed row and a memory-parked row, but not a re-issue of an owed row', async () => {
    const o = row('owed');
    const re = row('reissued');
    store.rows = [o, re, row('mem'), row('free')];
    owed(o);
    owed(re, true, new Date(re.queuedAt.getTime() - 5_000)); // owed for an EARLIER incarnation
    svc.memoryParks.set('mem', { mode: 'paper', untilMs: Date.now() + 60_000, why: 'test' });
    const ranked = (await readyToBuyService.getRankedSignals('paper', 15)).map((r) => r.id).sort();
    expect(ranked).toEqual(['free', 'reissued']);
  });

  it('B-1(ii): the retry deletes only the incarnation it was owed for — a re-issued row survives and the entry settles', async () => {
    const a = row('a');
    store.rows = [a, row('b')];
    owed(a, true, new Date(a.queuedAt.getTime() - 5_000));
    await hold('b');
    expect(await readyToBuyService.finalizePromotion('b', 'RESTORE_GLOBAL')).toBe('released');
    expect(store.rows.map((r) => r.id).sort()).toEqual(['a', 'b']);
    expect(svc.pendingDeletes.has('a')).toBe(false);
  });

  it('B-1(iii): the retry skips a row another operation holds, and runs once the hold is gone', async () => {
    const a = row('a');
    store.rows = [a, row('b')];
    owed(a, false);
    svc.claimedRows.set('a', null);
    await hold('b');
    expect(await readyToBuyService.finalizePromotion('b', 'RESTORE_GLOBAL')).toBe('released');
    expect(store.rows.map((r) => r.id).sort()).toEqual(['a', 'b']);
    expect(svc.pendingDeletes.has('a')).toBe(true);
    expect(readyToBuyService.isRowClaimed('a')).toBe(true); // the other operation's hold is untouched
    svc.claimedRows.delete('a');
    await hold('b');
    expect(await readyToBuyService.finalizePromotion('b', 'RESTORE_GLOBAL')).toBe('released');
    expect(store.rows.map((r) => r.id)).toEqual(['b']);
    expect(svc.pendingDeletes.has('a')).toBe(false);
  });

  it('B-1: promoteSignal refuses an owed row — opened ⇒ opened_pending_delete, not opened ⇒ parked — and leaves no hold', async () => {
    const a = row('a');
    const b = row('b');
    store.rows = [a, b];
    owed(a, true);
    owed(b, false);
    expect(await promoteRanked('a')).toBe('opened_pending_delete');
    expect(await promoteRanked('b')).toBe('parked');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    expect(readyToBuyService.isRowClaimed('b')).toBe(false);
  });

  it('B-1: an owed entry for an EARLIER incarnation does not refuse the re-issued row', async () => {
    const a = row('a');
    store.rows = [a];
    owed(a, true, new Date(a.queuedAt.getTime() - 5_000));
    expect(await promoteRanked('a')).toBe('claimed');
  });

  it('JC6: promoteSignal refuses a DB-parked row itself (not only the ranker)', async () => {
    store.rows = [row('a', 'crypto_spot', { promotionParkedUntil: new Date(Date.now() + 600_000) })];
    expect(await promoteRanked('a')).toBe('parked');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
  });

  it.each([
    ['park_ms', new Error('read failed (test)')],
    ['park_ms', -1],
    ['max_promotion_attempts', 'abc'],
    ['max_promotion_attempts', Number.POSITIVE_INFINITY],
  ])('B-2(i): rtb_promotion.%s = %s ⇒ promotion_setting_unresolved, no hold, nothing written', async (name, v) => {
    constants.set(`rtb_promotion.${name}.crypto_spot`, v);
    store.rows = [row('a')];
    expect(await promoteRanked('a')).toBe('promotion_setting_unresolved');
    expect(readyToBuyService.isRowClaimed('a')).toBe(false);
    expect(store.rows.map((r) => r.id)).toEqual(['a']);
    expect(store.parks).toEqual([]);
    expect(store.increments).toEqual([]);
  });

  it('B-2(i): PROMOTE_REFUSAL_KIND maps the new refusals', () => {
    expect(PROMOTE_REFUSAL_KIND.promotion_setting_unresolved).toBe('restore_global');
    expect(PROMOTE_REFUSAL_KIND.opened_pending_delete).toBe('nothing_to_do');
    expect(PROMOTE_REFUSAL_KIND.parked).toBe('defer');
  });
});

// ── 10. gate B point 8 — which copy of a duplicate pair survives (pure helper, so the four orderings and the tie are driven) ─
describe('10. gate B point 8 — the dedup survivor is chosen by promotion budget', () => {
  const f = (held: boolean, parked: boolean, promotionAttempts: number): SurvivorFacts => ({ held, parked, promotionAttempts });

  it('held beats a live park, even with fewer attempts', () => {
    expect(isBetterSurvivor(survivorRank(f(true, false, 0)), survivorRank(f(false, true, 19)))).toBe(true);
    expect(isBetterSurvivor(survivorRank(f(false, true, 19)), survivorRank(f(true, false, 0)))).toBe(false);
  });

  it('a live park beats more attempts', () => {
    expect(isBetterSurvivor(survivorRank(f(false, true, 1)), survivorRank(f(false, false, 19)))).toBe(true);
    expect(isBetterSurvivor(survivorRank(f(false, false, 19)), survivorRank(f(false, true, 1)))).toBe(false);
  });

  it('more attempts beats fewer', () => {
    expect(isBetterSurvivor(survivorRank(f(false, false, 5)), survivorRank(f(false, false, 4)))).toBe(true);
    expect(isBetterSurvivor(survivorRank(f(false, false, 4)), survivorRank(f(false, false, 5)))).toBe(false);
  });

  it('a full tie is not better: the first seen survives', () => {
    expect(isBetterSurvivor(survivorRank(f(false, true, 3)), survivorRank(f(false, true, 3)))).toBe(false);
    const items = [{ id: 'first', k: 'BTC:x' }, { id: 'second', k: 'BTC:x' }];
    const out = chooseSurvivors(items, (i) => i.k, () => f(false, false, 0));
    expect(out.get('BTC:x')?.id).toBe('first');
  });

  it('chooseSurvivors: the parked copy survives whichever order the pair arrives in', () => {
    const parked = { id: 'p', k: 'ETH:x', facts: f(false, true, 20) };
    const fresh = { id: 'n', k: 'ETH:x', facts: f(false, false, 0) };
    for (const order of [[parked, fresh], [fresh, parked]]) {
      expect(chooseSurvivors(order, (i) => i.k, (i) => i.facts).get('ETH:x')?.id).toBe('p');
    }
  });

  it('source: refreshAndRank takes its survivor from chooseSurvivors, and counts a dedup delete only when a row went', () => {
    const src = readFileSync(join(__dirname, '../../core/rtb/ready_to_buy_service.ts'), 'utf8');
    expect(src).toContain('const survivorByPair = chooseSurvivors(');
    expect(src).not.toContain('_survivorRank');
    const dedup = src.slice(src.indexOf('const survivorByPair = chooseSurvivors('), src.indexOf('[A3.R9.2][RTB_DEDUP] mode='));
    const guard = dedup.indexOf('if (removed === 0)');
    expect(guard).toBeGreaterThan(-1);
    expect(dedup.indexOf('removed = await storage.deleteRtbSignals(')).toBeGreaterThan(-1);
    expect(dedup.indexOf('duplicateCount++')).toBeGreaterThan(guard);
    expect(dedup.indexOf('performanceMonitor.recordQueueRemove(1)')).toBeGreaterThan(guard);
  });
});

// ── 11. gate B constraint — every rtb_signals insert states queued_at ───────────────────────────────────────────────────
// The owed and dedup deletes match an incarnation on queued_at by EQUALITY against a JS Date (millisecond). The column
// defaults to now() (microseconds), so an insert path that let it default would make every incarnation-scoped delete of
// its rows remove 0 (Langston gate B, re-filed as a constraint). This census holds the population of insert sites to the
// one known path, and that path to stating the value on both its insert and its conflict update.
describe('11. gate B constraint — no rtb_signals insert path lets queued_at default', () => {
  const ROOT = join(__dirname, '../../..');
  const INSERT_RE = /\.insert\(\s*(?:schema\.)?rtbSignals\b|insert\s+into\s+(?:public\.)?"?rtb_signals"?/gi;
  function walk(dir: string, out: string[]): void {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === 'tests' || name === 'dist' || name.startsWith('.')) continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.(ts|tsx|js|mjs|cjs)$/.test(name) && !/\.test\./.test(name)) out.push(p);
    }
  }

  it('exactly one insert site in server, shared and scripts: storage.upsertRtbSignal', () => {
    const files: string[] = [];
    for (const d of ['server', 'shared', 'scripts']) walk(join(ROOT, d), files);
    expect(files.length).toBeGreaterThan(100); // the walker reached the code, not an empty tree
    const hits: string[] = [];
    for (const p of files) {
      const n = (readFileSync(p, 'utf8').match(INSERT_RE) ?? []).length;
      for (let i = 0; i < n; i++) hits.push(relative(ROOT, p).split('\\').join('/'));
    }
    expect(hits).toEqual(['server/storage.ts']); // positive control: the census must find the known site
  });

  it('that path states queued_at on the insert (the one caller) and on the conflict update', () => {
    const storageSrc = readFileSync(join(__dirname, '../../storage.ts'), 'utf8');
    const upsert = storageSrc.slice(storageSrc.indexOf('async upsertRtbSignal('), storageSrc.indexOf('.returning()', storageSrc.indexOf('async upsertRtbSignal(')));
    expect(upsert).toContain('.insert(rtbSignals)');
    expect(upsert).toContain('queuedAt: new Date(),');
    const svcSrc = readFileSync(join(__dirname, '../../core/rtb/ready_to_buy_service.ts'), 'utf8');
    expect((svcSrc.match(/storage\.upsertRtbSignal\(/g) ?? []).length).toBe(1);
    const builder = svcSrc.slice(svcSrc.indexOf('const insertData: InsertRtbSignal = {'), svcSrc.indexOf('storage.upsertRtbSignal(insertData)'));
    expect(builder).toMatch(/\n\s+queuedAt: now,/);
  });
});

// ── 12. gate C — the slot-count halt and the pre-claim park both feed the §8.5 streak ──────────────────────────────────
describe('12. gate C — C-1 slot-count halt counts as guardrail_read; C-2 the park outcome decides the pass', () => {
  const eng = () => src('server/services/active-execution-engine.ts');
  const fn = () => { const s = eng(); const i = s.indexOf('private async checkRtbPromotion('); return s.slice(i, s.indexOf('\n  }\n', s.indexOf('this.settlePromotionGlobalStreaks(passGlobalCauses, !passFaultStop);', i))); };

  it('C-1: an unreadable or throwing slot-count read notes guardrail_read, settles the streaks and logs a summary before it returns', () => {
    const f = fn();
    expect(f.length).toBeGreaterThan(1000); // positive control: the slice reached the function body
    const i = f.indexOf('[P19-B8.7][GUARDRAIL_READ_FAIL:');
    expect(i).toBeGreaterThan(-1);
    const halt = f.slice(i, f.indexOf('return;', i));
    expect(halt).toContain("this.notePromotionGlobal(slotCauses, slotRestoredGlobal, 'guardrail_read', slotReadFail);");
    expect(halt).toContain('this.settlePromotionGlobalStreaks(slotCauses, false);'); // C-1-a: a fault stop bumps, ends nothing
    expect(halt).toContain('[PROMOTION_SUMMARY]');
    // the read itself sits inside the try, so a throw takes the same halt rather than the outer catch
    const tryBlock = f.slice(f.indexOf('let slotReadFail: string | null = null;'), i);
    expect(tryBlock).toContain('modeSettings = await buildSettingsFromGuardrails(this.mode);');
    expect(tryBlock).toContain('} catch (slotErr) {');
    // and the halt precedes the queue read, which is why it must count on its own
    expect(i).toBeLessThan(f.indexOf('readyToBuyService.getRankedSignals('));
  });

  it('C-2: an unresolved park notes promotion_setting_unresolved and stops the pass; only a real disposal counts as discarded', () => {
    const f = fn();
    const park = f.slice(f.indexOf('const _park = async (why: string)'), f.indexOf('const _stop = checkStopLossRequired('));
    expect(park).toContain("if (parked === 'unresolved') {");
    expect(park).toContain("this.notePromotionGlobal(passGlobalCauses, restoredGlobal, 'promotion_setting_unresolved',");
    expect(park).toContain("return 'stop';");
    expect(park).toContain("if (parked === 'claimed_elsewhere' || parked === 'missing') {");
    expect(park).toContain("bump(preClaimNotDisposed, 'threw');");
    // both pre-claim park sites: stop → break, disposed → discarded, anything else → neither
    const sites = f.match(/const _o = await _park\([^)]*\);\n\s+if \(_o === 'stop'\) \{ passFaultStop = true; break; \}\n\s+if \(_o === 'disposed'\) bump\(discarded, /g) ?? [];
    expect(sites.length).toBe(2);
    // C-1-a: no bare stop-break survives — every park stop marks the pass a fault stop
    expect(f).not.toMatch(/if \(_o === 'stop'\) break;/);
    // no unconditional discarded bump survives on a PRE_CLAIM_ key
    expect(f).not.toMatch(/await _park\([^)]*\);\n\s+bump\(discarded/);
  });

  it('C-1-a: only a pass that walked its candidate slice ends unseen streaks — every fault stop settles with walked=false', () => {
    const f = fn();
    // the pre-claim state-read halt and the slot halt both pass false
    expect(f).toContain('this.settlePromotionGlobalStreaks(passGlobalCauses, false);');
    expect(f).toContain('this.settlePromotionGlobalStreaks(slotCauses, false);');
    // the cooldown-read throw marks the pass before it breaks
    const cd = f.slice(f.indexOf("'guardrail_read', `cooldown read threw:"));
    expect(cd.slice(0, cd.indexOf('break;'))).toContain('passFaultStop = true;');
    // exactly three sites set the flag (two park stops + the cooldown throw); the end-of-pass settle reads it
    expect((f.match(/passFaultStop = true;/g) ?? []).length).toBe(3);
    expect(eng()).toContain('this.settlePromotionGlobalStreaks(passGlobalCauses, !passFaultStop);');
    // and the settle method runs its clear/delete only inside `if (walked)`, before the bump loop
    const e = eng();
    const m = e.slice(e.indexOf('private settlePromotionGlobalStreaks('), e.indexOf('private async raisePromotionGlobalAlert('));
    expect(m).toMatch(/if \(walked\) \{[\s\S]*this\.promotionGlobalStreak\.clear\(\);[\s\S]*this\.promotionGlobalStreak\.delete\(cause\);[\s\S]*\n    \}\n    for \(const cause of Array\.from\(passCauses\)\)/);
  });

  it('C-2: every ParkUnclaimedOutcome is handled — the three non-disposals are named, the rest are disposals', () => {
    const svc = src('server/core/rtb/ready_to_buy_service.ts');
    const union = svc.slice(svc.indexOf('export type ParkUnclaimedOutcome ='), svc.indexOf(';', svc.indexOf('export type ParkUnclaimedOutcome =')));
    const members = (union.match(/'[a-z_]+'/g) ?? []).map((m) => m.slice(1, -1)).sort();
    // a new outcome added to the union must be classified here deliberately, not fall through to "disposed"
    expect(members).toEqual(['claimed_elsewhere', 'delete_pending', 'deleted_park_off', 'missing', 'parked', 'parked_memory', 'unresolved']);
  });
});
