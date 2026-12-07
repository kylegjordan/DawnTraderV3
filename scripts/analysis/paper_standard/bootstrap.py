#!/usr/bin/env python3
"""B-PAPER-STANDARD-REGISTRATION (row 8) P10 - the per-trade statistics of the paper standard: S1, S2, S3, S4.

Input: the CSV written by trades_export.sql (one row per closed organic paper trade, never_filled rows included).
Run:   python bootstrap.py trades.csv --balance 824.11 [--class crypto_spot] [--seed 20261207] [--resamples 10000]
stdlib only (statistics.NormalDist for the normal CDF and its inverse; jackknife for the BCa acceleration).

The bars below are proposal r12 sections S1-S4 (PAPER_STANDARD_PROPOSAL.md). Every number printed names its population.
never_filled rows are DROPPED from every gated statistic and COUNTED beside it (S6 shows them; they carry no fill).

S1  sample:   crypto_spot >= 150 filled closes and >= 21 days; xstock_spot >= 100 and >= 30 days.
              "days" = the registered window length if --window-days is given, else the span first->last close (stated).
S2  edge:     total realized net > 0, AND a one-sided lower bound on the mean of net_pct (100 x net / trade size):
                option A - 80 % bound > -0.27 ;  option B - 90 % bound > 0   (both printed; Kyle picks, proposal r12 §4).
              Bound = BCa bootstrap; the percentile and studentized bounds are printed beside it. If the three disagree
              by more than 0.27 (percentage points of trade size) the verdict is INCONCLUSIVE, whatever the BCa says.
S3  fragility: the bound with the k=1 largest WINNER removed must clear the same bar. Removal ranks by net_pct (the
              statistic being bounded) - a judgement call named for review. Published, not gated: k = 0,1,2,3,5; the
              top-5 winners' share of net dollars; the bound with the largest LOSS removed (a FAIL that flips to PASS
              stays a FAIL); and the investigation trigger, largest loss > 10x the mean loss (in dollars AND in %).
S4  drawdown: peak-to-trough of cumulative realized net, ordered by closed_at, <= 8 % of --balance.
              The kill-switch half of S4 is a store read (guardrails_v2.kill_switch_tripped_at), not computed here.
LIMITATION: realized only - open inventory is not marked.
"""
import argparse
import csv
import math
import random
import statistics
import sys
from datetime import datetime

ND = statistics.NormalDist()
S1_BARS = {"crypto_spot": (150, 21), "xstock_spot": (100, 30)}
OPTIONS = {"A": (0.80, -0.27), "B": (0.90, 0.0)}
DISAGREE_PP = 0.27
S4_LIMIT = 0.08
LOSS_TRIGGER = 10.0


def ts(s):
    s = s.strip()
    if s.endswith("+00"):
        s = s[:-3] + "+00:00"
    return datetime.fromisoformat(s)


def quantile(sorted_xs, q):
    """Linear-interpolation quantile of an already-sorted list (type 7)."""
    n = len(sorted_xs)
    if n == 1:
        return sorted_xs[0]
    h = (n - 1) * q
    lo = math.floor(h)
    hi = min(lo + 1, n - 1)
    return sorted_xs[lo] + (h - lo) * (sorted_xs[hi] - sorted_xs[lo])


def boot_means(xs, resamples, rng):
    n = len(xs)
    means, ses = [], []
    for _ in range(resamples):
        s = [xs[rng.randrange(n)] for _ in range(n)]
        m = sum(s) / n
        means.append(m)
        v = sum((x - m) ** 2 for x in s) / (n - 1)
        ses.append(math.sqrt(v / n))
    return means, ses


def lower_bounds(xs, confs, resamples, seed):
    """One-sided lower bounds on the mean at each confidence in `confs`: BCa, percentile, studentized.
    One resample set serves every confidence and all three methods. The values are SORTED first, so the draws
    depend on the multiset only, never on row order - the k=0 row of S3 reproduces the S2 bound exactly."""
    xs = sorted(xs)
    n = len(xs)
    rng = random.Random(seed)
    m = sum(xs) / n
    se = statistics.stdev(xs) / math.sqrt(n)
    means, ses = boot_means(xs, resamples, rng)
    sm = sorted(means)
    # BCa: bias from the share of resample means below the estimate; acceleration from the jackknife.
    below = sum(1 for b in means if b < m) + 0.5 * sum(1 for b in means if b == m)
    p0 = min(max(below / resamples, 1.0 / (resamples + 1)), resamples / (resamples + 1))
    z0 = ND.inv_cdf(p0)
    tot = sum(xs)
    jack = [(tot - x) / (n - 1) for x in xs]
    jm = sum(jack) / n
    num = sum((jm - j) ** 3 for j in jack)
    den = 6.0 * (sum((jm - j) ** 2 for j in jack) ** 1.5)
    a = num / den if den > 0 else 0.0
    # Studentized: t* = (mean* - mean) / se*; lower bound = mean - t*_(conf) x se.
    ts_ = sorted((b - m) / s for b, s in zip(means, ses) if s > 0)
    res = {}
    for conf in confs:
        alpha = 1.0 - conf
        za = ND.inv_cdf(alpha)
        adj = ND.cdf(z0 + (z0 + za) / (1.0 - a * (z0 + za)))
        res[conf] = {"mean": m, "bca": quantile(sm, adj), "percentile": quantile(sm, alpha),
                     "studentized": m - quantile(ts_, conf) * se, "z0": z0, "a": a, "adj_q": adj}
    return res


CONFS = [c for c, _ in OPTIONS.values()]


def option_cells(xs, args):
    lbs = lower_bounds(xs, CONFS, args.resamples, args.seed)
    cells = []
    for opt, (conf, bar) in OPTIONS.items():
        v, _ = s2_verdict(lbs[conf], bar)
        cells.append("%s BCa %.6f %s" % (opt, lbs[conf]["bca"], v))
    return " | ".join(cells)


def s2_verdict(lb, bar):
    spread = max(lb["bca"], lb["percentile"], lb["studentized"]) - min(lb["bca"], lb["percentile"], lb["studentized"])
    if spread > DISAGREE_PP:
        return "INCONCLUSIVE (bounds disagree by %.4f > %.2f)" % (spread, DISAGREE_PP), spread
    return ("PASS" if lb["bca"] > bar else "FAIL"), spread


def drawdown(rows):
    cum = peak = 0.0
    worst = 0.0
    for r in rows:
        cum += r["net"]
        peak = max(peak, cum)
        worst = max(worst, peak - cum)
    return worst, cum


def run(rows, label, args, out):
    filled = [r for r in rows if r["net_pct"] is not None]
    nf = len(rows) - len(filled)
    p = lambda *a: print(*a, file=out)
    p("=" * 100)
    p("SCOPE: %s   population: %d closed organic paper rows = %d filled + %d never_filled (dropped from every gated stat)"
      % (label, len(rows), len(filled), nf))
    if not filled:
        p("  no filled rows - nothing to grade")
        return
    first, last = filled[0]["closed_at"], filled[-1]["closed_at"]
    span_days = (last - first).total_seconds() / 86400.0
    days = args.window_days if args.window_days is not None else span_days
    p("  closes %s -> %s ; span %.2f days ; days used for S1 = %.2f (%s)"
      % (first.isoformat(), last.isoformat(), span_days, days,
         "registered window" if args.window_days is not None else "close span - pass --window-days for the registered window"))
    # S1
    if label in S1_BARS:
        bn, bd = S1_BARS[label]
        ok = len(filled) >= bn and days >= bd
        p("S1  filled %d (bar >= %d) ; days %.2f (bar >= %d) -> %s" % (len(filled), bn, days, bd, "MET" if ok else "NOT MET"))
    else:
        p("S1  no per-class bar for scope '%s' (S1 is per class)" % label)
    xs = [r["net_pct"] for r in filled]
    net = sum(r["net"] for r in filled)
    p("S2  total realized net $%.6f -> %s ; mean net_pct %.6f ; n %d ; resamples %d ; seed %d"
      % (net, "> 0" if net > 0 else "<= 0 (FAIL on the total-net leg)", sum(xs) / len(xs), len(xs), args.resamples, args.seed))
    if len(xs) < 3:
        p("  fewer than 3 filled rows - no bound")
        return
    lbs = lower_bounds(xs, CONFS, args.resamples, args.seed)
    for opt, (conf, bar) in OPTIONS.items():
        lb = lbs[conf]
        v, spread = s2_verdict(lb, bar)
        if net <= 0 and v == "PASS":
            v = "FAIL (total net <= 0)"
        p("  option %s  %.0f%% lower bound: BCa %.6f | percentile %.6f | studentized %.6f  (z0 %.4f, a %.5f, BCa quantile %.4f)"
          " ; bar > %.2f ; spread %.4f -> %s"
          % (opt, conf * 100, lb["bca"], lb["percentile"], lb["studentized"], lb["z0"], lb["a"], lb["adj_q"], bar, spread, v))
    # S3
    by_pct = sorted(filled, key=lambda r: r["net_pct"], reverse=True)
    p("S3  removal of the k largest winners, ranked by net_pct (judgement call: by %, the bounded statistic)")
    for k in (0, 1, 2, 3, 5):
        if len(by_pct) - k < 3:
            p("  k=%d  too few rows left" % k)
            continue
        p("  k=%d  %s%s" % (k, option_cells([r["net_pct"] for r in by_pct[k:]], args), "   <- GATED (k=1)" if k == 1 else ""))
    winners = sorted((r for r in filled if r["net"] > 0), key=lambda r: r["net"], reverse=True)
    top5 = sum(r["net"] for r in winners[:5])
    p("  top-5 winners (by $) sum $%.6f ; share of net %s" % (top5, ("%.2f%%" % (100 * top5 / net)) if net > 0 else "undefined (net <= 0)"))
    worst_pct = min(filled, key=lambda r: r["net_pct"])
    kept = [r["net_pct"] for r in filled if r is not worst_pct]
    p("  largest LOSS (by %%) removed, published only (a FAIL that flips to PASS stays a FAIL): %s" % option_cells(kept, args))
    losses = [r for r in filled if r["net"] < 0]
    if losses:
        ld = [-r["net"] for r in losses]
        lp = [-r["net_pct"] for r in losses]
        rd, rp = max(ld) / (sum(ld) / len(ld)), max(lp) / (sum(lp) / len(lp))
        p("  largest loss / mean loss: dollars %.2fx ; percent %.2fx ; trigger > %.0fx -> %s"
          % (rd, rp, LOSS_TRIGGER, "INVESTIGATE" if max(rd, rp) > LOSS_TRIGGER else "no trigger"))
    # S4
    dd, cum = drawdown(filled)
    if args.balance:
        p("S4  peak-to-trough of cumulative realized net $%.6f = %.4f%% of balance $%.2f (bar <= %.0f%%) -> %s ; final cum $%.6f"
          % (dd, 100 * dd / args.balance, args.balance, 100 * S4_LIMIT, "PASS" if dd <= S4_LIMIT * args.balance else "FAIL", cum))
        p("    kill-switch half: read guardrails_v2.kill_switch_tripped_at (null or before the window start = no trip)")
    else:
        p("S4  peak-to-trough $%.6f ; no --balance given, no %% verdict" % dd)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csv")
    ap.add_argument("--balance", type=float, help="S4 denominator: the window's starting capital (control: anchor balance 824.11)")
    ap.add_argument("--class", dest="cls", help="grade one asset class only; default grades each class and the book")
    ap.add_argument("--window-days", type=float, help="registered window length in days, for S1")
    ap.add_argument("--resamples", type=int, default=10000)
    ap.add_argument("--seed", type=int, default=20261207)
    args = ap.parse_args()
    rows = []
    with open(args.csv, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.append({"id": r["id"], "cls": r["asset_class"], "symbol": r["symbol"],
                         "closed_at": ts(r["closed_at"]), "net": float(r["net_pnl"]),
                         "net_pct": float(r["net_pct"]) if r["net_pct"] not in ("", None) else None})
    rows.sort(key=lambda r: (r["closed_at"], r["id"]))
    out = sys.stdout
    print("paper-standard bootstrap - input %s - %d rows - seed %d - resamples %d" % (args.csv, len(rows), args.seed, args.resamples))
    classes = [args.cls] if args.cls else sorted({r["cls"] for r in rows})
    for c in classes:
        run([r for r in rows if r["cls"] == c], c, args, out)
    if not args.cls:
        run(rows, "BOOK (all classes; S1 is per class)", args, out)


if __name__ == "__main__":
    main()
