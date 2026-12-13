/**
 * B-OUTCOME-CORPUS-CAPTURE P3 (OBJ-3, row 103): record whether each at-open input a trade record
 * carries was MEASURED, filled with a stand-in (DEFAULTED), or is MISSING.
 *
 * Why: several open records write a stand-in (DI 50, VolNoise 0.3, ATR 0) into the same field a
 * measured value would occupy, so a later study cannot tell a real 50 from "nothing was measured".
 * The stand-in VALUES are unchanged by this batch — the trailing engine and the TEC read them — and
 * this helper only adds the label beside them. Record-only: no decision reads a provenance flag.
 *
 * Nullish-tested on purpose: a measured 0 is a measurement, not an absence.
 */

export type InputProvenance = 'measured' | 'defaulted' | 'missing';

export interface StampedInput<T> {
  /** The value the consumer actually used: the measurement, else the stand-in, else null. */
  used: T | null;
  /** The measurement alone; null when nothing was measured. */
  measured: T | null;
  provenance: InputProvenance;
}

/**
 * @param value   the measured value, if any (null/undefined = not measured)
 * @param standIn the stand-in the consumer falls back to; omit when the record carries nothing
 *                (then an unmeasured input is `missing`, not `defaulted`)
 */
export function stampInput<T>(value: T | null | undefined, standIn?: T): StampedInput<T> {
  if (value !== null && value !== undefined) {
    return { used: value, measured: value, provenance: 'measured' };
  }
  if (standIn !== undefined) {
    return { used: standIn, measured: null, provenance: 'defaulted' };
  }
  return { used: null, measured: null, provenance: 'missing' };
}

/**
 * Read a stored at-open input back with its stand-in: a present, finite value is used as-is — a stored
 * 0 included — and anything absent or unparseable falls back to the stand-in. Replaces truthiness reads
 * (`v ? parseFloat(v) : standIn`) that turned a measured 0 into the stand-in (B-OUTCOME-CORPUS-CAPTURE
 * P3; A10 measured zero rows where that difference moves a value today).
 */
export function readMeasuredOr(value: unknown, standIn: number): number {
  if (value === null || value === undefined) return standIn;
  const n = typeof value === 'number' ? value : typeof value === 'string' ? parseFloat(value) : NaN;
  return Number.isFinite(n) ? n : standIn;
}

/**
 * Paper metadata key → exit-archive snapshot key (B-OUTCOME-CORPUS-CAPTURE P4b). The snapshot uses the SAME
 * names the VTS archive carries (P4a), so one study reads one key set across both sources; the archive row's
 * `source` column still says which engine wrote it. Paper has no separate kernel-input DI: its `di_at_open` is
 * the at-queue DI (`diAtQueue ?? metadata.DI ?? 50`), so it maps to `diAtOpen` and no `kernelDi*` key is made up.
 */
const PAPER_AT_OPEN_KEYS: ReadonlyArray<readonly [string, string]> = [
  ['di_at_open', 'diAtOpen'],
  ['di_provenance', 'diAtOpenProvenance'],
  ['vol_noise_at_open', 'volNoiseAtOpen'],
  ['vol_noise_provenance', 'volNoiseProvenance'],
  ['atr_provenance', 'atrProvenance'],
];

/**
 * The paper position's at-open inputs and their provenance, for the exit-archive snapshot. A key the position
 * metadata does not carry (a position opened before P3, or a null value) is OMITTED, never invented — an absent
 * key reads as "not recorded", which is the truth for that row. Pure; never throws.
 */
export function paperAtOpenSnapshot(metadata: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (metadata === null || typeof metadata !== 'object') return out;
  const m = metadata as Record<string, unknown>;
  for (const [from, to] of PAPER_AT_OPEN_KEYS) {
    const v = m[from];
    if (v !== null && v !== undefined) out[to] = v;
  }
  return out;
}

/**
 * The paper position's at-open inputs under their METADATA names, for the closed-trade merge (P4d) — the
 * closed record keeps the open record's own key names. Same omit-don't-invent rule.
 */
export function paperAtOpenMetadata(metadata: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (metadata === null || typeof metadata !== 'object') return out;
  const m = metadata as Record<string, unknown>;
  for (const key of ['atr_at_open', ...PAPER_AT_OPEN_KEYS.map(([from]) => from)]) {
    const v = m[key];
    if (v !== null && v !== undefined) out[key] = v;
  }
  return out;
}
