/**
 * T-W20C-SCALAR-LEG (row 107) OBJ-1 — the hash-verify leg. Recompute the settled-window hash over the snapshot bars the
 * replay will feed and compare it with the `settled_window_hash` captured at decision time.
 *
 * The recipe is NOT copied: the hash comes from the archiver's own exported `buildBarProvenance`, which hashes
 * bars[0..n-2] (the settled set) of the array it is given. Handing it settled + forming reproduces capture's slice.
 * Every row lands in exactly one of match / mismatch / absent, and the three sum to the denominator.
 */
import { buildBarProvenance } from '../../services/data-archive/signal-eval-archiver';

export interface ReplayBar {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}

export type HashStatus = 'hash-match' | 'hash-mismatch' | 'hash-absent';

/** Recompute the capture-side hash for `settled` (the window as replayed) followed by `forming`. */
export function recomputeSettledWindowHash(settled: ReadonlyArray<ReplayBar>, forming: ReplayBar): string | undefined {
  return buildBarProvenance([...settled, forming])?.settledWindowHash;
}

/** absent = nothing was captured (or nothing to hash); otherwise match / mismatch on the exact string. */
export function classifyHash(storedHash: string | null | undefined, settled: ReadonlyArray<ReplayBar>, forming: ReplayBar | null): HashStatus {
  if (!storedHash || !forming || settled.length === 0) return 'hash-absent';
  return recomputeSettledWindowHash(settled, forming) === storedHash ? 'hash-match' : 'hash-mismatch';
}

export interface HashTally { 'hash-match': number; 'hash-mismatch': number; 'hash-absent': number; denominator: number }

export function tallyHashes(statuses: HashStatus[]): HashTally {
  const t: HashTally = { 'hash-match': 0, 'hash-mismatch': 0, 'hash-absent': 0, denominator: statuses.length };
  for (const s of statuses) t[s]++;
  if (t['hash-match'] + t['hash-mismatch'] + t['hash-absent'] !== t.denominator) throw new Error('hash tally does not sum to its denominator');
  return t;
}
