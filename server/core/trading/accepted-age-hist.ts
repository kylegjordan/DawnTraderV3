/**
 * B-EXIT-TICKER-LEG-ADAPTER-SIDES OBJ-3, P8 (pre-audit §I r2; Langston APPROVED 1586753193654751336, C-4).
 *
 * The age of each ACCEPTED ticker quote at the exit ladder's selection, bucketed, so the frozen rule
 * (options paper r2 §4.2) can read the share of accepted quotes near the ceiling. It counts only:
 * no ceiling, refusal or decision changes. Pure, so it is tested without the engine.
 *
 * ⛔ THE EDGES ARE DERIVED FROM `EXIT_TRIGGER_MAX_AGE_MS`, NEVER WRITTEN AS LITERALS (Langston C-4, the
 * same reasoning as his C1 on `flushBound`): a literal copy would let a change to the ceiling mint
 * rows whose buckets describe the old ceiling, with tsc green. The ceiling is recorded beside the
 * histogram on every snapshot for the same reason.
 *
 * ⛔ TWO WRITTEN CONVENTIONS, ONE PER MODULE, AND THIS IS THIS ONE'S:
 *   - below the top bucket, `[lower, edge)` half-open, as in `rest-rtt-telemetry.ts`;
 *   - the TOP bucket `<ceiling-50>-<ceiling>incl` INCLUDES the ceiling, because the gate refuses only
 *     `ageMs > maxAgeMs` (`server/core/calculations/level-basis.ts:231`), so a quote exactly at the
 *     ceiling is accepted and must land in a bucket below `over<ceiling>`;
 *   - `over<ceiling>` is a STRUCTURAL ZERO kept as an invariant: a count there means the gate and this
 *     recorder disagree about the ceiling, which is a finding, never a datum. The histogram starts
 *     empty, so a held invariant shows as an ABSENT key, not a 0. Its control sits in the same ladder
 *     snapshot: the ticker-rung entries of `byAcceptedSource` must sum to the histogram's total
 *     (Langston Step-4 note).
 */
import { EXIT_TRIGGER_MAX_AGE_MS } from './crypto-touch.js';

/** Distances below the ceiling for the lower edges, ms. The ceiling itself is the last edge. */
const BELOW_CEILING_MS: readonly number[] = [1_000, 500, 200, 100, 50];

/** `[c-1000, c-500, c-200, c-100, c-50, c]` for ceiling `c`. */
export function acceptedAgeEdgesMs(ceilingMs: number = EXIT_TRIGGER_MAX_AGE_MS): number[] {
  return [...BELOW_CEILING_MS.map(d => ceilingMs - d), ceilingMs];
}

/** The bucket label for one accepted quote's age. */
export function acceptedAgeBucket(ageMs: number, ceilingMs: number = EXIT_TRIGGER_MAX_AGE_MS): string {
  const e = acceptedAgeEdgesMs(ceilingMs);
  if (ageMs < e[0]) return `lt${e[0]}`;
  for (let i = 1; i < e.length - 1; i++) {
    if (ageMs < e[i]) return `${e[i - 1]}-${e[i]}`;
  }
  if (ageMs <= ceilingMs) return `${e[e.length - 2]}-${ceilingMs}incl`;
  return `over${ceilingMs}`;
}

/** The FLAT key `<basis>:<producer>:<bucket>`, mirroring `byAcceptedSource`'s `<basis>:<producer>`. */
export function acceptedAgeKey(basis: string, producer: string, ageMs: number,
  ceilingMs: number = EXIT_TRIGGER_MAX_AGE_MS): string {
  return `${basis}:${producer}:${acceptedAgeBucket(ageMs, ceilingMs)}`;
}
