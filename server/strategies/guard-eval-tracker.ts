/**
 * reorg-B2.1 OBJ-4 — Guard-eval suppression tracker (instrumentation PRECURSOR for #372 + #371).
 *
 * In-memory PER-STRATEGY counters for every `applyGlobalGuards` evaluation — pass AND fail — so we can
 * measure (a) how much each strategy is suppressed by the per-class `minRR` (#372, the calibration
 * precursor — "at 2.5 we discard X% of what strong_bull_trend generates") and (b) the reachability
 * ATR-source divergence rate (#371). COUNTERS, NOT per-eval log lines: emitting a log on every guard
 * call would flood the hot path (Langston Step-4 note) — instrumentation must not cost Net Expectancy.
 * Both pass and fail are counted so the suppression/divergence rates have an intact denominator.
 *
 * SERIALIZATION: safe because the active + VTS evaluation pipelines are strictly serial (like
 * `null-reason-tracker.ts`). If guard evaluation ever becomes concurrent, make this eval-local.
 */

import path from 'path';
import { BootSegmentStore } from '../core/observability/boot-segment-store.js';
import { registerShutdownFlush } from '../core/observability/shutdown-flush-registry.js';
import type { GuardDropReason } from './strategy-helpers.js'; // the guard owns the reason taxonomy (type-only, no runtime coupling)
import { isValidAssetClass, type AssetClass } from '@shared/asset-classes'; // reorg-B2.2 OBJ-B: per-class composite key; the validator guards a folded key (B-MEASUREMENT-BUILD-STAMP, Langston gate B nit)

export interface GuardEvalRecord {
  evals: number;        // total guard evaluations (the denominator for rrSuppressionRate)
  passes: number;
  atrDrops: number;     // dropped by invalid ATR (effectiveATR null) — short-circuits BEFORE the RR check
  stopDrops: number;    // dropped by stop-distance — short-circuits BEFORE the RR check
  rrDrops: number;      // dropped by RR < per-class minRR  (the #372 suppression signal)
  reachDrops: number;   // dropped by reachability > per-class reachAtrMax (reached the RR check first)
  rrEvals: number;      // evals that REACHED the RR check (pass + rr_below_min + unreachable) — meanRR denominator
  rrSum: number;        // Σ rr over rrEvals → mean RR (excludes atr/stop short-circuits so it isn't skewed)
  rrSumSq: number;      // reorg-B2.3 OBJ-6: Σ rr² → reconstructable σ for Phase-25 25-20 (dispersion-aware floors).
                        //   Evicted with rrSum by the same reset (parity by construction — no per-field
                        //   eviction) + initialised together in `_blank()`.
  rrSumSqEvals: number; // reorg-B2.3 OBJ-6 (Langston Step-4): the n that ACTUALLY contributed to rrSumSq. New
                        //   field → restores to 0 on a pre-batch checkpoint, while rrSum/rrEvals carry the legacy
                        //   backlog. So rrSumSqEvals < rrEvals == the restore SEAM (rrSumSq is a strict SUBSET of
                        //   rrEvals until the next full clear). 25-20 MUST compute σ as
                        //   rrSumSq/rrSumSqEvals − (rrSum/rrSumSqEvals)² ONLY over a window where
                        //   rrSumSqEvals === rrEvals (else the samples are misaligned → garbage/negative variance).
                        //   See RUNNING_ISSUES (reorg-B2.3 CF-2) — Phase-25 25-20 is the named gate.
  rrMin: number;
  rrMax: number;
  // ★ #371 (P19-B-FEEVIABILITY r5, 2026-08-17, owner Analyst due 08-23) — the two-sided ATR-magnitude
  // capture that makes the guard-vs-normalizer reachability divergence MEASURABLE (condition (1) of
  // #373, both sides). NEW fields ⇒ a pre-#371 checkpoint restores them to 0 while evals carries the
  // legacy backlog — the SAME restore seam rrSumSqEvals documents. ⇒ EVERY divergence rate MUST be
  // derived over its own paired n (atrPairedN / normPairedN), NEVER over evals (Langston pre-registered
  // Step-4 condition — "ship the paired counter, not just the sums").
  atrPairedN: number;   // n paired to guardAtrSum/attSum — the ONLY valid divergence denominator (guard side)
  guardAtrSum: number;  // Σ effectiveATR (the CLAMPED per-strategy ATR the guard gates on)
  guardAtrSumSq: number;
  attSum: number;       // Σ atrsToTarget as the GUARD computed it (target distance / effectiveATR)
  attSumSq: number;
  // #696 tail counters (P19-B-PERPFEED close-out sweep, Langston-homed): EMPIRICAL att tail mass at
  // fixed telemetry bins — the moments alone force a normal approximation whose right-skew bias the
  // #696 apportionment had to carry as a ±3-point range. Bins are FIXED measurement bins, not behavior:
  // >4 = the live reach_atr_max, >5 = the 2.0R-counterfactual threshold (4.0/0.8), >6 = skew probe.
  // Same restore seam as the #371 fields: paired to atrPairedN's window, zero on older checkpoints.
  attGt4: number;
  attGt5: number;
  attGt6: number;
  normPairedN: number;  // n paired to normAtrSum — the normalizer-side denominator
  normAtrSum: number;   // Σ mceContext.atr (the RAW ATR the normalizer's reachability gate reads)
  normAtrSumSq: number;
}

// reorg-B2.2 OBJ-B: keyed by the COMPOSITE `${strategy}::${assetClass}` (was strategy-only in reorg-B2.1).
// The per-class split is what lets the two VTS Filter-Diagnostics tabs (crypto / xStock) each show ONLY
// their class's reward-vs-risk / reachability drops (Kyle's no-hidden-gates, per class). The strategy-level
// #372 aggregate is preserved by SUMMING across classes on read (getGuardEvalStats) — never lost.
// B-MEASUREMENT-BUILD-STAMP P-8: the map is now this boot's LIVE counts inside the per-boot store (below); readers
// see the store's base (every frozen segment, folded) plus live.

function _blank(): GuardEvalRecord {
  return { evals: 0, passes: 0, atrDrops: 0, stopDrops: 0, rrDrops: 0, reachDrops: 0, rrEvals: 0, rrSum: 0, rrSumSq: 0, rrSumSqEvals: 0, rrMin: Infinity, rrMax: -Infinity, atrPairedN: 0, guardAtrSum: 0, guardAtrSumSq: 0, attSum: 0, attSumSq: 0, attGt4: 0, attGt5: 0, attGt6: 0, normPairedN: 0, normAtrSum: 0, normAtrSumSq: 0 };
}

// Composite-key helpers. `::` separates strategy from assetClass; strategy keys are simple snake_case and
// asset-class values are crypto_spot / xstock_spot, so a lastIndexOf split is unambiguous and future-safe.
function _key(strategy: string, assetClass: string): string { return `${strategy}::${assetClass}`; }
function _parseKey(key: string): { strategy: string; assetClass: string } {
  const i = key.lastIndexOf('::');
  return i < 0 ? { strategy: key, assetClass: 'unknown' } : { strategy: key.slice(0, i), assetClass: key.slice(i + 2) };
}

/** A read-snapshot record: the raw counters plus the two derived ratios. */
type DerivedRecord = GuardEvalRecord & { meanRR: number; rrSuppressionRate: number; guardAtrMean: number | null; attMean: number | null; normAtrMean: number | null };

/** Derive the two ratios from RAW fields — the ONE place the #372 numbers are computed, so any caller
 *  (aggregate, per-class, per-(strategy,assetClass)) is byte-consistent. meanRR over rrEvals (RR-reached
 *  only — unskewed); rrSuppressionRate over TOTAL evals (Langston: "how much does minRR suppress total
 *  output", denominator = all generated signals). NEVER average pre-derived ratios (FLAG-2). */
function _derive(r: GuardEvalRecord): DerivedRecord {
  return { ...r, meanRR: r.rrEvals > 0 ? r.rrSum / r.rrEvals : 0, rrSuppressionRate: r.evals > 0 ? r.rrDrops / r.evals : 0, guardAtrMean: r.atrPairedN > 0 ? r.guardAtrSum / r.atrPairedN : null, attMean: r.atrPairedN > 0 ? r.attSum / r.atrPairedN : null, normAtrMean: r.normPairedN > 0 ? r.normAtrSum / r.normPairedN : null };
}

/** Sum the RAW counters of `from` into `into` (min/max via Math.min/max). Used to fold per-class buckets
 *  back to the strategy-level #372 aggregate WITHOUT ever touching a derived ratio (FLAG-2). */
function _accumulate(into: GuardEvalRecord, from: GuardEvalRecord): void {
  into.evals += from.evals; into.passes += from.passes; into.atrDrops += from.atrDrops;
  into.stopDrops += from.stopDrops; into.rrDrops += from.rrDrops; into.reachDrops += from.reachDrops;
  into.rrEvals += from.rrEvals; into.rrSum += from.rrSum; into.rrSumSq += from.rrSumSq; into.rrSumSqEvals += from.rrSumSqEvals;
  into.rrMin = Math.min(into.rrMin, from.rrMin); into.rrMax = Math.max(into.rrMax, from.rrMax);
  into.atrPairedN += from.atrPairedN; into.guardAtrSum += from.guardAtrSum; into.guardAtrSumSq += from.guardAtrSumSq;
  into.attSum += from.attSum; into.attSumSq += from.attSumSq;
  into.attGt4 += from.attGt4 ?? 0; into.attGt5 += from.attGt5 ?? 0; into.attGt6 += from.attGt6 ?? 0;
  into.normPairedN += from.normPairedN; into.normAtrSum += from.normAtrSum; into.normAtrSumSq += from.normAtrSumSq;
}

// ── reorg-B2.2 OBJ-A: PERSISTENCE ──────────────────────────────────────────────────────────────────
// The tracker must SURVIVE restarts (Kyle 2026-06-21: a restart should PAUSE+RESUME the suppression
// window, not reset it) and be crash/OOM/reboot-proof (Langston's robustness flag). Checkpoint to JSON in the
// gitignored logs/ dir — that path survives a git-pull deploy, a process restart, AND a host reboot — every
// ~60s, plus reload-on-module-load, so the ≥48h window continues and the start stamp is the ORIGINAL window
// start (the #373 wipe-detection stamp — a restart no longer looks like a fresh window).
// B-MEASUREMENT-BUILD-STAMP P-8 (pre-audit A-3.4): ONE SEGMENT FILE PER BOOT instead of one shared file, so an
// overlapping old process can no longer overwrite the new one's view, and each boot's counts name its build.
// The mechanism, including the atomic tmp+rename write (FINDING-1) and the loud log on an unreadable file
// (FINDING-2), is `boot-segment-store.ts`. The pre-P-8 file is still folded (frozen input), never written.
const _LEGACY_CKPT_PATH = path.join(process.cwd(), 'logs', 'guard-eval-checkpoint.json');
const _SEGMENT_DIR = path.join(process.cwd(), 'logs', 'guard-eval-segments');

// reorg-B2.2 OBJ-B (FLAG-1): the checkpoint carries the KEY SCHEMA it was written under. When the key
// format changes (here: strategy-only → `strategy::assetClass`), an old checkpoint's buckets have the WRONG
// cardinality — loading them would create orphan/phantom buckets that silently corrupt the #372 aggregate
// (the exact failure #373 guards). So a mismatched file — INCLUDING an unversioned legacy checkpoint
// (reorg-B2.1/OBJ-A wrote no keySchema field; "no field" is a mismatch) — is never loaded, and does not seed
// the start stamp either: a stale-cardinality checkpoint can't seed an honest window start. Under P-8 it is
// QUARANTINED (moved aside, logged loudly, kept on disk) rather than overwritten. Bump on any future key change.
const _KEY_SCHEMA = 'strategy::assetClass/v1';

// A folded bucket whose key is not `<strategy>::<registered asset class>`, or whose body is not an object, is DISCARDED
// and logged (B-MEASUREMENT-BUILD-STAMP, Langston Step 4 gate B nit): kept, it would seed an all-zero bucket that
// getGuardEvalStatsByClass renders as a strategy with rrSuppressionRate 0 — the FLAG-3 phantom this tracker forbids.
// The active funnel's normaliser already discards an unknown key (active-funnel-tracker.ts _isKnownKey).
function _normalise(k: string, raw: unknown): GuardEvalRecord | null {
  const i = k.lastIndexOf('::');
  if (i <= 0 || !isValidAssetClass(k.slice(i + 2)) || !raw || typeof raw !== 'object' || Array.isArray(raw)) {
    console.error(`[guard-eval-tracker] checkpoint bucket "${k}" is not <strategy>::<registered asset class> with a record body — DISCARDING that bucket.`);
    return null;
  }
  const r: GuardEvalRecord = { ..._blank(), ...((raw && typeof raw === 'object' ? raw : {}) as Partial<GuardEvalRecord>) };
  // Infinity does NOT survive JSON (serializes to null) — restore the min/max sentinels.
  r.rrMin = Number.isFinite(r.rrMin) ? r.rrMin : Infinity;
  r.rrMax = Number.isFinite(r.rrMax) ? r.rrMax : -Infinity;
  return r;
}

const _store = new BootSegmentStore<GuardEvalRecord>({
  name: 'guard-eval-tracker',
  keySchema: _KEY_SCHEMA,
  legacyPath: _LEGACY_CKPT_PATH,
  dir: _SEGMENT_DIR,
  normalise: _normalise,
  add: (into, from) => _accumulate(into, from),
  blank: _blank,
});
_store.fold(true); // once at module load, with the merge of old segments into per-build files

// Periodic checkpoint off the hot path; unref so it never keeps the process alive (or hangs tests).
const _ckptTimer = setInterval(() => _store.tick(), 60_000);
if (typeof _ckptTimer.unref === 'function') _ckptTimer.unref();
// P-8a: the clean shutdown writes this boot's segment immediately before process.exit (index.ts).
registerShutdownFlush('guard-eval-tracker', () => _store.writeLive());

/** Every (key, record) of the cumulative view: frozen base plus this boot's live counts. */
function _entries(): [string, GuardEvalRecord][] {
  return _store.keys().map((k) => [k, _store.view(k)!]);
}

/** The timestamp recording first started for the CURRENT counters (restored across restarts via the
 *  checkpoint). The #373 wipe-detection stamp: if this is recent but the window should be old, a wipe
 *  happened. */
export function getGuardEvalStartedAt(): string | null { return _store.startedAt(); }

/** Record one guard evaluation for a strategy. `rr` is the computed reward-to-risk (for the suppression
 *  distribution); `pass` + `dropReason` capture the verdict. Cheap O(1), no I/O. */
export function recordGuardEval(strategy: string, rr: number, pass: boolean, dropReason: GuardDropReason, assetClass: AssetClass, effectiveATR?: number | null, atrsToTarget?: number | null): void {
  const key = _key(strategy, assetClass); // reorg-B2.2 OBJ-B: per-class composite bucket
  const r = _store.liveRecord(key); // stamps this boot's segment start on first use (window start = earliest)
  r.evals++;
  // RR distribution is meaningful ONLY for evals that REACHED the RR check — the atr-null + stop-distance
  // guards short-circuit BEFORE it (their `rr` never gates anything), so including their rr would skew
  // meanRR up/down (Langston Step-4 #3). pass / rr_below_min / unreachable all computed-and-used the rr.
  const reachedRR = pass || dropReason === 'rr_below_min' || dropReason === 'unreachable';
  if (reachedRR && Number.isFinite(rr)) {
    r.rrEvals++;
    r.rrSum += rr;
    r.rrSumSq += rr * rr;   // reorg-B2.3 OBJ-6
    r.rrSumSqEvals += 1;    // the n paired to rrSumSq (lets 25-20 detect the restore seam: < rrEvals ⇒ misaligned)
    if (rr < r.rrMin) r.rrMin = rr;
    if (rr > r.rrMax) r.rrMax = rr;
  }
  // ★ #371 guard-side magnitudes (pass AND fail — before the early return)
  if (effectiveATR != null && atrsToTarget != null && Number.isFinite(effectiveATR) && effectiveATR > 0 && Number.isFinite(atrsToTarget)) {
    r.atrPairedN++;
    r.guardAtrSum += effectiveATR; r.guardAtrSumSq += effectiveATR * effectiveATR;
    r.attSum += atrsToTarget;      r.attSumSq += atrsToTarget * atrsToTarget;
    if (atrsToTarget > 4) r.attGt4++;
    if (atrsToTarget > 5) r.attGt5++;
    if (atrsToTarget > 6) r.attGt6++;
  }
  if (pass) { r.passes++; return; }
  if (dropReason === 'invalid_atr') r.atrDrops++;
  else if (dropReason === 'stop_distance') r.stopDrops++;
  else if (dropReason === 'rr_below_min') r.rrDrops++;
  else if (dropReason === 'unreachable') r.reachDrops++;
}

// ★ #371: the guard-side magnitude capture rides INSIDE recordGuardEval via the optional trailing
// params (18 call sites thread the values already computed and previously dropped at this boundary —
// pre-audit A.3). Recorded for pass AND fail alike so the divergence read has an intact population.
// NOTE: mutation happens in recordGuardEval before the early `return` on pass — see the block above the
// pass-branch. (Implemented as a separate statement injected before the pass check.)

/** ★ #371 normalizer-side capture: the RAW mceContext-style ATR the normalizer's reachability gate reads
 *  (`normalizeAndGateTarget`'s `atr` param). Called at the normalizer call sites with the SAME
 *  strategy/class key so the two distributions land in the SAME bucket and the divergence is a
 *  per-(strategy,class) within-bucket comparison. Paired n discipline identical to the guard side. */
export function recordNormalizerAtr(strategy: string, assetClass: AssetClass, atr: number): void {
  if (!Number.isFinite(atr) || atr <= 0) return; // invalid_atr is the guard's taxonomy; here it is simply not a sample
  // P-8: a normalizer sample now also stamps this boot's segment start if it is the boot's first count (before, only
  // a guard eval stamped the window start); the earliest start across the folded set is unchanged by it.
  const r = _store.liveRecord(_key(strategy, assetClass));
  r.normPairedN++;
  r.normAtrSum += atr;
  r.normAtrSumSq += atr * atr;
}

/** Snapshot the STRATEGY-LEVEL aggregate (the #372 calibration surface) — SUMS the per-class buckets back
 *  to one record per strategy and re-derives the ratios from the summed raw fields (FLAG-2). With the
 *  reorg-B2.2 re-key this is byte-identical to the pre-re-key per-strategy read (one class → sum is a no-op;
 *  two classes → the honest combined suppression). The shape is unchanged, so the existing #372 consumer is
 *  untouched. */
export function getGuardEvalStats(): Record<string, DerivedRecord> {
  const agg = new Map<string, GuardEvalRecord>();
  for (const [k, r] of _entries()) {
    const { strategy } = _parseKey(k);
    let a = agg.get(strategy);
    if (!a) { a = _blank(); agg.set(strategy, a); }
    _accumulate(a, r);
  }
  const out: Record<string, DerivedRecord> = {};
  for (const [strategy, a] of agg.entries()) out[strategy] = _derive(a);
  return out;
}

/** reorg-B2.2 OBJ-B: the per-strategy stats for ONE asset class (feeds that class's VTS Filter-Diagnostics
 *  tab — the crypto tab passes `crypto_spot`, the xStock tab `xstock_spot`). Returns ONLY strategies that
 *  recorded ≥1 guard eval on this class (an absent strategy = "no evaluations", rendered distinctly — never
 *  a misleading 0% — FLAG-3). */
export function getGuardEvalStatsByClass(assetClass: string): Record<string, DerivedRecord> {
  const out: Record<string, DerivedRecord> = {};
  for (const [k, r] of _entries()) {
    const p = _parseKey(k);
    if (p.assetClass !== assetClass) continue;
    out[p.strategy] = _derive(r);
  }
  return out;
}

/** reorg-B2.2 OBJ-B: the full per-(assetClass → strategy) breakdown — the additive `statsByClass` field on
 *  the raw `/api/diagnostics/guard-eval-stats` endpoint (schema bumped v2→v3, backward-compatible; the
 *  strategy-level `stats` aggregate above is unchanged). */
export function getGuardEvalStatsPerClass(): Record<string, Record<string, DerivedRecord>> {
  const out: Record<string, Record<string, DerivedRecord>> = {};
  for (const [k, r] of _entries()) {
    const { strategy, assetClass } = _parseKey(k);
    (out[assetClass] ??= {})[strategy] = _derive(r);
  }
  return out;
}

/** Test-only: wipe all counters, the segment folder and the legacy checkpoint. NOT called on any production path. */
/** Test-only: the folded-bucket normaliser (a junk key is discarded). NOT called on any production path. */
export const _normaliseGuardEvalBucketForTest = _normalise;

export function resetGuardEvalStats(): void {
  _store.resetForTest();
}
