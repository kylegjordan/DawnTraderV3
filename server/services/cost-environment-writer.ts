/**
 * B-COST-ENV-CAPTURE (KD-142) — THE COST ENVIRONMENT, WRITTEN DOWN EVERY 5 MINUTES.
 *
 * Pre-audit: `Claude Comms and Packages/Scope Files/B_COST_ENV_CAPTURE_PRE_AUDIT.md` (§7 P3, P3b, P4, P5).
 *
 * WHY: the fee schedule lives in `module_constants`, one value per key, and an update overwrites it — so the cost
 * environment in force on a past day is otherwise unrecoverable (F-b). This writes one row per asset class every
 * 5 minutes into `cost_environment_snapshots`: fees, the spread the system was seeing, the modeled slippage, which
 * engine was running, whether the class was active in it, and the build that wrote it.
 *
 * THE HONESTY RULES (the table's CHECKs enforce them too — `drizzle/migrations/2026-12-03-b-cost-env-capture.sql`):
 *   - every number passes `Number.isFinite` or is written NULL WITH A REASON; nothing is ever defaulted to 0;
 *   - each component carries a provenance label: fees `configured`, crypto spread `cache_unmarked` (the cost cache
 *     does not mark a measured entry from a defaulted one), xStock spread `measured`, slippage `modeled_default`;
 *   - a failed READ of one class never blocks the other class's row: each class's reads are isolated and its row is
 *     built with NULLs + reasons. Both rows then go in ONE insert, so a constraint violation would lose both — which
 *     `finite()` and the pairing CHECKs make unreachable, not impossible.
 *
 * ⚠️ THE CRYPTO SPREAD IS A CENSORED QUANTITY. `setCostMetrics` clamps every spread to `MAX_COST_BOUND` (0.02) before
 * it reaches the cost cache (`server/core/cache/cost-cache.ts`), so `spread_p50_frac`/`spread_p95_frac` for
 * `crypto_spot` are percentiles over an upper-tail-truncated population. A p95 of exactly 0.02 means "at or above the
 * ceiling", never "the book was 2% wide". `cache_unmarked` does not disclose this; this note and the System Manual do.
 *
 * ⛔ NEVER WRITES WHAT IT MEASURES. It never calls `getOrSetCostMetrics` (which WRITES a default into the cost
 * cache on a miss, so this writer would manufacture the spread it then records) nor
 * `getDefaultCostComponentsForAssetClass`. It never INSERTS into the cache; like every reader of that map it does
 * cause the same lazy eviction of an already-expired entry (every accessor treats an expired entry as a miss).
 * That is structural: `buildSnapshotRows` sees only `CostEnvDeps`, which
 * has no such member, and `loadDefaultDeps` names each function it binds.
 *
 * BUILD IDENTITY: the writer refuses to start unless this PROCESS carries a valid build identity (the bundle's build
 * define, `server/core/process-identity.ts` — B-MEASUREMENT-BUILD-STAMP P-4; it read `dist/BUILD_SHA` until then, which
 * names the last build on disk, not the running code), and raises the `cost-env-capture-build-sha` alert; a good start
 * resolves that alert itself.
 */
import { bootId as writerBootId, buildSha as processBuildSha } from '../core/process-identity.js';
import type { SystemContext } from '@shared/schema';
import type { AssetClass } from '@shared/asset-classes';
import type { AssetClassFrictionModel } from '../asset_classes/types.js';
import type { CachedInstrument, CostMetrics } from '../core/cache/cost-cache.js';
import type { XstockFrictionSampleRead } from '../asset_classes/xstock_spot/friction-sample-store.js';

export const COST_ENV_INTERVAL_MS = 5 * 60_000;
export const COST_ENV_ACTOR = 'cost-env-capture';
export const COST_ENV_BUILD_SHA_DEDUPE_KEY = 'cost-env-capture-build-sha';
export const COST_ENV_CLASSES = ['crypto_spot', 'xstock_spot'] as const;
export type CostEnvClass = (typeof COST_ENV_CLASSES)[number];

/** The ONLY reads the row builder may make. Deliberately has no cache-writing member (see header). */
export interface CostEnvDeps {
  getSystemContext(mode: 'live' | 'paper'): Promise<SystemContext | undefined>;
  isAssetClassActiveInContext(context: SystemContext | undefined, assetClass: AssetClass): boolean;
  getAllCachedEntries(): CachedInstrument[];
  getCostMetrics(assetClass: AssetClass, symbol: string): CostMetrics | null;
  getXstockFrictionSample(now: number): XstockFrictionSampleRead;
  getFrictionForAssetClass(assetClass: AssetClass): AssetClassFrictionModel;
}

/** One row as the writer inserts it. Numbers stay numbers here; the insert converts them for `numeric`. */
export interface CostEnvRow {
  capturedAt: Date;
  assetClass: CostEnvClass;
  tradingMode: 'paper' | 'live' | null;
  modeReason: string | null;
  classActive: boolean | null;
  feeTakerFrac: number | null;
  feeMakerFrac: number | null;
  feeProvenance: 'configured';
  feeReason: string | null;
  spreadP50Frac: number | null;
  spreadP95Frac: number | null;
  spreadSampleCount: number | null;
  spreadProvenance: 'measured' | 'cache_unmarked';
  spreadReason: string | null;
  slippageFrac: number | null;
  slippageProvenance: 'modeled_default';
  slippageReason: string | null;
  buildSha: string;
}

const finite = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Nearest-rank percentile over an ascending array: element min(n-1, floor(p·n)). Caller guarantees n > 0. */
export function nearestRank(sortedAsc: readonly number[], p: number): number {
  return sortedAsc[Math.min(sortedAsc.length - 1, Math.floor(p * sortedAsc.length))];
}

interface ModeRead { mode: 'paper' | 'live' | null; reason: string | null; context: SystemContext | undefined }

/** Which engine is running. Exactly one active ⇒ that mode; anything else is NULL with the reason. */
export async function resolveMode(deps: CostEnvDeps): Promise<ModeRead> {
  let live: SystemContext | undefined;
  let paper: SystemContext | undefined;
  try {
    live = await deps.getSystemContext('live');
    paper = await deps.getSystemContext('paper');
  } catch {
    return { mode: null, reason: 'MODE_READ_FAILED', context: undefined };
  }
  if (live === undefined || paper === undefined) return { mode: null, reason: 'MODE_CONTEXT_MISSING', context: undefined };
  const liveOn = live.isEngineActive === true;
  const paperOn = paper.isEngineActive === true;
  if (liveOn && paperOn) return { mode: null, reason: 'BOTH_ENGINES_ACTIVE', context: undefined };
  if (liveOn) return { mode: 'live', reason: null, context: live };
  if (paperOn) return { mode: 'paper', reason: null, context: paper };
  return { mode: null, reason: 'NO_ENGINE_ACTIVE', context: undefined };
}

interface SpreadRead {
  p50: number | null; p95: number | null; count: number | null;
  provenance: 'measured' | 'cache_unmarked'; reason: string | null;
}

function readCryptoSpread(deps: CostEnvDeps): SpreadRead {
  try {
    const spreads: number[] = [];
    for (const e of deps.getAllCachedEntries()) {
      if (e.assetClass !== 'crypto_spot') continue;
      const s = finite(deps.getCostMetrics(e.assetClass, e.symbol)?.spread);
      if (s !== null && s >= 0) spreads.push(s);
    }
    if (spreads.length === 0) return { p50: null, p95: null, count: 0, provenance: 'cache_unmarked', reason: 'NO_SAMPLES' };
    spreads.sort((a, b) => a - b);
    return {
      p50: nearestRank(spreads, 0.5), p95: nearestRank(spreads, 0.95), count: spreads.length,
      provenance: 'cache_unmarked', reason: null,
    };
  } catch {
    return { p50: null, p95: null, count: null, provenance: 'cache_unmarked', reason: 'SPREAD_READ_FAILED' };
  }
}

function readXstockSpread(deps: CostEnvDeps, nowMs: number): SpreadRead {
  try {
    const read = deps.getXstockFrictionSample(nowMs);
    const st = read.status;
    if (st.kind === 'OK') {
      const p50 = finite(read.p50SpreadPct);
      const p95 = finite(read.p95SpreadPct);
      const count = finite(st.sampleCount);
      if (p50 === null || p95 === null) {
        return { p50: null, p95: null, count, provenance: 'measured', reason: 'SPREAD_NOT_FINITE' };
      }
      return { p50: p50 / 100, p95: p95 / 100, count, provenance: 'measured', reason: null };
    }
    if (st.kind === 'LOW_VOLUME_THIN') {
      return { p50: null, p95: null, count: finite(st.sampleCount), provenance: 'measured', reason: 'LOW_VOLUME_THIN' };
    }
    return { p50: null, p95: null, count: null, provenance: 'measured', reason: st.kind };
  } catch {
    return { p50: null, p95: null, count: null, provenance: 'measured', reason: 'SPREAD_READ_FAILED' };
  }
}

/**
 * Build both classes' rows for one tick. Pure apart from the reads it is handed. Never throws: every failed read
 * becomes a NULL with its reason on the row it affects.
 */
export async function buildSnapshotRows(deps: CostEnvDeps, capturedAt: Date, buildSha: string): Promise<CostEnvRow[]> {
  const mode = await resolveMode(deps);
  const rows: CostEnvRow[] = [];
  for (const cls of COST_ENV_CLASSES) {
    let classActive: boolean | null = null;
    if (mode.mode !== null) {
      try { classActive = deps.isAssetClassActiveInContext(mode.context, cls); } catch { classActive = null; }
    }
    // A class-active read that fails leaves the mode known and the class unknown — allowed by the table
    // (class_active may be NULL with a mode); never guessed.

    let feeTaker: number | null = null;
    let feeMaker: number | null = null;
    let slippage: number | null = null;
    let feeReason: string | null = null;
    let slippageReason: string | null = null;
    try {
      const f = deps.getFrictionForAssetClass(cls);
      feeTaker = finite(f.feeRateTaker);
      feeMaker = finite(f.feeRateMaker); // signed: an xStock maker fee is a rebate
      slippage = finite(f.slippageRateDefault);
      if (feeTaker === null || feeMaker === null) feeReason = 'FEE_NOT_FINITE';
      if (slippage === null) slippageReason = 'SLIPPAGE_NOT_FINITE';
    } catch {
      feeReason = 'FEE_READ_FAILED';
      slippageReason = 'FRICTION_READ_FAILED'; // slippage is the static friction-model value, not a fee read
    }

    const spread = cls === 'crypto_spot' ? readCryptoSpread(deps) : readXstockSpread(deps, capturedAt.getTime());

    rows.push({
      capturedAt,
      assetClass: cls,
      tradingMode: mode.mode,
      modeReason: mode.reason,
      classActive,
      feeTakerFrac: feeTaker,
      feeMakerFrac: feeMaker,
      feeProvenance: 'configured',
      feeReason,
      spreadP50Frac: spread.p50,
      spreadP95Frac: spread.p95,
      spreadSampleCount: spread.count,
      spreadProvenance: spread.provenance,
      spreadReason: spread.reason,
      slippageFrac: slippage,
      slippageProvenance: 'modeled_default',
      slippageReason,
      buildSha,
    });
  }
  return rows;
}

// ─── Runtime: build identity, the timer, the insert ─────────────────────────────────────────────────────────────

export const BUILD_SHA_RE = /^[0-9a-f]{40}$/;

/** The running process's build identity (one source: `process-identity.ts`), or a refusal with its reason. The
 *  parameter exists for tests; production passes nothing. */
export function resolveWriterBuild(sha: string | null = processBuildSha): { sha: string | null; source: string; detail: string } {
  const source = 'the build define in the running bundle';
  if (sha === null) return { sha: null, source, detail: 'missing or malformed' };
  if (!BUILD_SHA_RE.test(sha)) return { sha: null, source, detail: `malformed: ${JSON.stringify(sha.slice(0, 64))}` };
  return { sha, source, detail: 'ok' };
}

async function loadDefaultDeps(): Promise<CostEnvDeps> {
  const { storage } = await import('../storage.js');
  const { isAssetClassActiveInContext } = await import('./trading-state-sync.js');
  const { getAllCachedEntries, getCostMetrics } = await import('../core/cache/cost-cache.js');
  const { getXstockFrictionSample } = await import('../asset_classes/xstock_spot/friction-sample-store.js');
  const { getFrictionForAssetClass } = await import('../core/math/cost-model.js');
  return {
    getSystemContext: (m) => storage.getSystemContext(m),
    isAssetClassActiveInContext,
    getAllCachedEntries,
    getCostMetrics,
    getXstockFrictionSample,
    getFrictionForAssetClass,
  };
}

const numStr = (v: number | null): string | null => (v === null ? null : String(v));

let _timer: ReturnType<typeof setInterval> | null = null;
let _lastErrorLoggedAt = 0;

async function writeOnce(deps: CostEnvDeps, buildSha: string): Promise<void> {
  const nowMs = Date.now();
  try {
    const rows = await buildSnapshotRows(deps, new Date(nowMs), buildSha);
    const { db } = await import('../db.js');
    const { costEnvironmentSnapshots } = await import('@shared/schema');
    await db.insert(costEnvironmentSnapshots).values(rows.map((r) => ({
      ...r,
      feeTakerFrac: numStr(r.feeTakerFrac),
      feeMakerFrac: numStr(r.feeMakerFrac),
      spreadP50Frac: numStr(r.spreadP50Frac),
      spreadP95Frac: numStr(r.spreadP95Frac),
      slippageFrac: numStr(r.slippageFrac),
      writerBootId, // B-MEASUREMENT-BUILD-STAMP P-6 (KD-284)
    })));
  } catch (err) {
    // Loud, but at most once an hour: a database outage must not flood the error log every 5 minutes.
    if (nowMs - _lastErrorLoggedAt > 3_600_000) {
      _lastErrorLoggedAt = nowMs;
      console.error(`[COST_ENV_CAPTURE] snapshot write failed: ${(err as Error).message}`);
    }
  }
}

/**
 * Started ONCE at boot (`server/index.ts`). Idempotent; the timer never holds the process open. Refuses to start
 * without a valid build identity and raises the alert instead; a good start resolves it.
 */
export async function startCostEnvironmentWriter(): Promise<'started' | 'already-running' | 'refused'> {
  if (_timer !== null) return 'already-running';
  const { addAlert, resolveAlertsByDedupeKey } = await import('./system-alerts.js');
  const build = resolveWriterBuild();
  if (build.sha === null) {
    console.error(`[COST_ENV_CAPTURE] refusing to start: the build identity (${build.source}) is ${build.detail}`);
    await addAlert({
      triggers_at: new Date(),
      category: 'health_check',
      severity: 'warning',
      title: 'Cost-environment snapshots are not being written: the build identity is missing or malformed',
      body: `The cost-environment writer refused to start because this process's build identity (${build.source}) is ${build.detail}. Every snapshot row must name the full 40-character commit that wrote it, and the writer will not guess one, so no cost-environment rows are being recorded until a build bakes a valid identity in (the build script takes it from git at build time). Do NOT acknowledge this alert: it resolves itself on the next start that finds a valid build identity, and an acknowledged row would block the next one (B-COST-ENV-CAPTURE KD-142).`,
      metadata: { source: COST_ENV_ACTOR, identitySource: build.source, detail: build.detail },
      dedupe_key: COST_ENV_BUILD_SHA_DEDUPE_KEY,
    });
    return 'refused';
  }
  const deps = await loadDefaultDeps();
  _timer = setInterval(() => { void writeOnce(deps, build.sha as string); }, COST_ENV_INTERVAL_MS);
  _timer.unref?.();
  console.log(`[COST_ENV_CAPTURE] started: one row per asset class every ${COST_ENV_INTERVAL_MS / 60_000} min, build ${build.sha} (from ${build.source})`);
  const resolved = await resolveAlertsByDedupeKey(COST_ENV_BUILD_SHA_DEDUPE_KEY, COST_ENV_ACTOR, build.sha, 'engine');
  if (resolved.length > 0) console.log(`[COST_ENV_CAPTURE] resolved ${resolved.join(', ')}`);
  return 'started';
}
