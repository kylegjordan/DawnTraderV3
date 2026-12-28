/**
 * T-W20C-SCALAR-LEG (row 107) P8 — the reporting floor, RULED by Langston (`1585393449220177941`) and pre-registered in
 * the pre-audit before any row is sampled.
 *
 * (a) The quantity compared to 99 % is the one-sided 95 % Clopper-Pearson LOWER BOUND on parity, never the point
 *     estimate; below 99 % reads INCONCLUSIVE, never tuned on.
 * (b) The published k → n floor: k=0 → 300 · k=1 → 475 · k=2 → 630 · k=3 → 776 (exact minima 299/473/628/773; the
 *     published floor is ≥ exact, so the stricter binds). k ≥ 4 has no published floor: there the k=0 floor (300) is
 *     the least draw, and a cell at or past it is graded on its bound — which, with four or more divergences in
 *     fewer rows than the exact minimum, reads INCONCLUSIVE (drawn enough, and below the gate), never PASS.
 * (c) The floor binds the CELL that produces the reported figure (after input-divergent removal and the hash split).
 */

export const PARITY_GATE = 0.99;
export const ONE_SIDED_ALPHA = 0.05;
export const REPORTING_FLOOR: Readonly<Record<number, number>> = Object.freeze({ 0: 300, 1: 475, 2: 630, 3: 776 });

function logChoose(n: number, k: number): number {
  const m = Math.min(k, n - k);
  let s = 0;
  for (let i = 1; i <= m; i++) s += Math.log(n - m + i) - Math.log(i);
  return s;
}

/** P(X >= s) for X ~ Binomial(n, p), summed in log space. */
export function binomUpperTail(n: number, s: number, p: number): number {
  if (s <= 0) return 1;
  if (s > n) return 0;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  let total = 0;
  const lp = Math.log(p);
  const lq = Math.log1p(-p);
  for (let x = s; x <= n; x++) total += Math.exp(logChoose(n, x) + x * lp + (n - x) * lq);
  return Math.min(1, total);
}

/**
 * One-sided Clopper-Pearson lower bound on a proportion with `successes` of `n`: the p at which P(X >= successes) = alpha.
 * Found by bisection (the tail is increasing in p). successes = 0 gives 0.
 */
export function clopperPearsonLower(successes: number, n: number, alpha = ONE_SIDED_ALPHA): number {
  if (!Number.isInteger(successes) || !Number.isInteger(n) || n <= 0 || successes < 0 || successes > n) {
    throw new Error(`clopperPearsonLower: invalid counts ${successes}/${n}`);
  }
  if (successes === 0) return 0;
  if (successes === n) return Math.pow(alpha, 1 / n);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (binomUpperTail(n, successes, mid) < alpha) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The smallest n at which k divergences can clear the gate on the lower bound (the exact minimum, for the record). */
export function exactMinimumN(k: number, gate = PARITY_GATE, alpha = ONE_SIDED_ALPHA): number {
  for (let n = k + 1; n < 1_000_000; n++) if (clopperPearsonLower(n - k, n, alpha) >= gate) return n;
  throw new Error(`exactMinimumN: none below 1e6 for k=${k}`);
}

export type GateVerdict = 'PASS' | 'INCONCLUSIVE' | 'UNDER_FLOOR';

export interface CellResult {
  n: number;
  k: number;
  pointParity: number | null;
  lowerBound: number | null;
  floor: number;
  verdict: GateVerdict;
}

/** Grade one deciding cell: under its floor ⇒ UNDER_FLOOR (no figure offered against the gate). */
export function gradeCell(n: number, k: number): CellResult {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) throw new Error(`gradeCell: invalid n=${n} k=${k}`);
  const floor = REPORTING_FLOOR[k] ?? REPORTING_FLOOR[0];
  if (n === 0 || n < floor) {
    return { n, k, pointParity: n > 0 ? (n - k) / n : null, lowerBound: null, floor, verdict: 'UNDER_FLOOR' };
  }
  const lowerBound = clopperPearsonLower(n - k, n);
  return { n, k, pointParity: (n - k) / n, lowerBound, floor, verdict: lowerBound >= PARITY_GATE ? 'PASS' : 'INCONCLUSIVE' };
}
