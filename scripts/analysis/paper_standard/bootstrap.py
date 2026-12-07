#!/usr/bin/env python3
"""B-PAPER-STANDARD-REGISTRATION (row 8) P10, r2 - the per-trade statistics of the paper standard: S1, S2, S3, S4.

Input: the CSV written by trades_export.sql (one row per closed organic paper trade, never_filled rows included).
Run:   python bootstrap.py trades.csv --balance 824.11 [--s4-limit-pct P] [--class crypto_spot] [--seed 20261207]
       [--resamples 10000] [--window-days D]
stdlib only (statistics.NormalDist for the normal CDF and its inverse; jackknife for the BCa acceleration).

The bars below are proposal r15 sections S1-S4 (PAPER_STANDARD_PROPOSAL.md). Every number printed names its population.
ROW CLASSES (r2, Langston CN-5(b)): never_filled = close_reason 'never_filled' (the same test period_scorecard.py uses),
  DROPPED from every gated statistic and COUNTED beside it (S6 shows them; they carry no fill). A FILLED row with a null
  net_pct (no notional) is COUNTED LOUDLY: it stays in the total net, the drawdown and the S1 count (the scorecard books
  it too) and is the only row kept out of the % statistics, because it has no trade size to divide by.

S1  sample:   crypto_spot >= 150 filled closes and >= 21 days; xstock_spot >= 100 and >= 30 days.
              "days" = the registered window length if --window-days is given, else the span first->last close (stated).
S2  edge:     total realized net > 0, AND a one-sided lower bound on the mean of net_pct (100 x net / trade size):
                option A - 80 % bound > -0.27 ;  option B - 90 % bound > 0   (both printed; Kyle picks, proposal §4).
              Trade-level bound = BCa bootstrap over trades; the percentile and studentized bounds are printed beside it.
              If those three disagree by more than 0.27 (percentage points of trade size) the verdict is INCONCLUSIVE.
              SESSION-BLOCK BOUND (r2, Langston ruling 5 - a PRECONDITION, not an option): the same mean, resampled by
              whole sessions (session = UTC date of the close), BCa with a leave-one-session-out jackknife. Resampling
              trades treats a day's shared regime as independent draws and NARROWS the interval in the permissive
              direction, so the GATED value is the LOWER of the trade-level BCa and the session-block BCa. Fewer than
              3 sessions => no block bound => INCONCLUSIVE.
S3  fragility: with the k=1 largest WINNER removed (ranked by net_pct, the bounded statistic), the S2 rule must still
              hold: BOTH the bound (as in S2) AND the total realized net of the remaining trades > 0 (r2, CN-5(a): the
              total-net leg is carried into the gated cell, so a total net that is positive only because of one trade
              cannot pass S3). Published, not gated: k = 0,1,2,3,5; the top-5 winners' share of net dollars; the bound
              with the largest LOSS removed (a FAIL that flips to PASS stays a FAIL); and the investigation trigger,
              largest loss > 10x the mean loss, MEASURED IN % OF TRADE SIZE ONLY (r2, CN-3 and ruling 1: the bounded
              statistic's unit). The dollar ratio is printed beside it and never triggers.
S4  drawdown: peak-to-trough of cumulative realized net, ordered by closed_at, as a % of --balance (the capital read at
              the anchor). The LIMIT is Kyle's (§4.2) and is given by --s4-limit-pct; unset => the drawdown is printed in
              $ and % with NO verdict (r2, CN-4). The kill-switch half of S4 is a store read
              (guardrails_v2.kill_switch_tripped_at), not computed here.
LIMITATION: realized only - open inventory is not marked.
"""
import argparse
import csv
import math
import random
import statistics
import sys
from collections import defaultdict
from datetime import datetime

ND = statistics.NormalDist()
S1_BARS = {"crypto_spot": (150, 21), "xstock_spot": (100, 30)}
OPTIONS = {"A": (0.80, -0.27), "B": (0.90, 0.0)}
DISAGREE_PP = 0.27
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


def bca_terms(means, m, jack, resamples):
    """BCa bias z0 (share of resample statistics below the estimate) and acceleration a (jackknife skew)."""
    below = sum(1 for b in means if b < m) + 0.5 * sum(1 for b in means if b == m)
    p0 = min(max(below / resamples, 1.0 / (resamples + 1)), resamples / (resamples + 1))
    z0 = ND.inv_cdf(p0)
    jm = sum(jack) / len(jack)
    num = sum((jm - j) ** 3 for j in jack)
    den = 6.0 * (sum((jm - j) ** 2 for j in jack) ** 1.5)
    return z0, (num / den if den > 0 else 0.0)


def bca_quantile(z0, a, conf):
    za = ND.inv_cdf(1.0 - conf)
    return ND.cdf(z0 + (z0 + za) / (1.0 - a * (z0 + za)))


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
    tot = sum(xs)
    z0, a = bca_terms(means, m, [(tot - x) / (n - 1) for x in xs], resamples)
    # Studentized: t* = (mean* - mean) / se*; lower bound = mean - t*_(conf) x se.
    ts_ = sorted((b - m) / s for b, s in zip(means, ses) if s > 0)
    res = {}
    for conf in confs:
        adj = bca_quantile(z0, a, conf)
        res[conf] = {"mean": m, "bca": quantile(sm, adj), "percentile": quantile(sm, 1.0 - conf),
                     "studentized": m - quantile(ts_, conf) * se, "z0": z0, "a": a, "adj_q": adj}
    return res


def block_lower_bounds(rows, confs, resamples, seed):
    """Session-block bootstrap (r2, ruling 5): resample whole sessions (UTC date of the close) with replacement; the
    statistic is the pooled mean of net_pct over the drawn sessions' trades (sum / count). BCa, with the acceleration
    from a leave-one-session-out jackknife. Sessions are SORTED by date, so the draws depend on the record only.
    Returns None when fewer than 3 sessions exist."""
    acc = defaultdict(list)
    for r in rows:
        acc[r["closed_at"].date().isoformat()].append(r["net_pct"])
    keys = sorted(acc)
    g = len(keys)
    if g < 3:
        return None
    sums = [sum(acc[k]) for k in keys]
    cnts = [len(acc[k]) for k in keys]
    tot, cnt = sum(sums), sum(cnts)
    m = tot / cnt
    rng = random.Random(seed)
    means = []
    for _ in range(resamples):
        s = c = 0
        for _ in range(g):
            i = rng.randrange(g)
            s += sums[i]
            c += cnts[i]
        means.append(s / c)
    sm = sorted(means)
    jack = [(tot - sums[i]) / (cnt - cnts[i]) for i in range(g) if cnt - cnts[i] > 0]
    z0, a = bca_terms(means, m, jack, resamples)
    res = {}
    for conf in confs:
        adj = bca_quantile(z0, a, conf)
        res[conf] = {"mean": m, "bca": quantile(sm, adj), "percentile": quantile(sm, 1.0 - conf),
                     "sessions": g, "z0": z0, "a": a, "adj_q": adj}
    return res


CONFS = [c for c, _ in OPTIONS.values()]


def s2_verdict(lb, blb, bar):
    """The trade-level methods' spread decides INCONCLUSIVE; the gated value is min(trade BCa, session-block BCa)."""
    spread = max(lb["bca"], lb["percentile"], lb["studentized"]) - min(lb["bca"], lb["percentile"], lb["studentized"])
    if spread > DISAGREE_PP:
        return "INCONCLUSIVE (trade-level bounds disagree by %.4f > %.2f)" % (spread, DISAGREE_PP), spread, None
    if blb is None:
        return "INCONCLUSIVE (fewer than 3 sessions - no session-block bound)", spread, None
    gated = min(lb["bca"], blb["bca"])
    return ("PASS" if gated > bar else "FAIL"), spread, gated


def option_cells(rows, args, net=None):
    """One line per option for a sub-population of %-bearing rows. `net` (dollars) adds S2's total-net leg."""
    xs = [r["net_pct"] for r in rows]
    lbs = lower_bounds(xs, CONFS, args.resamples, args.seed)
    blbs = block_lower_bounds(rows, CONFS, args.resamples, args.seed)
    cells = []
    for opt, (conf, bar) in OPTIONS.items():
        v, _, gated = s2_verdict(lbs[conf], blbs[conf] if blbs else None, bar)
        if net is not None and net <= 0:
            v = "FAIL (total net <= 0; bound alone: %s)" % v
        cells.append("%s trade BCa %.6f / session BCa %s -> gated %s %s" % (
            opt, lbs[conf]["bca"], ("%.6f" % blbs[conf]["bca"]) if blbs else "n/a",
            ("%.6f" % gated) if gated is not None else "n/a", v))
    return " | ".join(cells)


def drawdown(rows):
    cum = peak = 0.0
    worst = 0.0
    for r in rows:
        cum += r["net"]
        peak = max(peak, cum)
        worst = max(worst, peak - cum)
    return worst, cum


def run(rows, label, args, out):
    nf_rows = [r for r in rows if r["close_reason"] == "never_filled"]
    filled = [r for r in rows if r["close_reason"] != "never_filled"]
    pct_rows = [r for r in filled if r["net_pct"] is not None]
    no_notional = len(filled) - len(pct_rows)
    p = lambda *a: print(*a, file=out)
    p("=" * 100)
    p("SCOPE: %s   population: %d closed organic paper rows = %d filled + %d never_filled (dropped from every gated stat)"
      % (label, len(rows), len(filled), len(nf_rows)))
    nf_net = sum(r["net"] for r in nf_rows)
    if nf_net != 0:
        p("  WARNING: never_filled rows carry net $%.6f (expected 0) - excluded from every statistic below" % nf_net)
    if no_notional:
        p("  WARNING: %d FILLED row(s) have no notional (null net_pct): kept in total net, drawdown and the S1 count;"
          " excluded from the %% statistics (S2 bound, S3)" % no_notional)
    else:
        p("  filled rows with no notional: 0")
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
    xs = [r["net_pct"] for r in pct_rows]
    net = sum(r["net"] for r in filled)
    if not xs:
        p("S2  total realized net $%.6f ; no %%-bearing rows - no bound" % net)
        return
    p("S2  total realized net $%.6f -> %s ; mean net_pct %.6f ; n %d ; resamples %d ; seed %d"
      % (net, "> 0" if net > 0 else "<= 0 (FAIL on the total-net leg)", sum(xs) / len(xs), len(xs), args.resamples, args.seed))
    if len(xs) < 3:
        p("  fewer than 3 %-bearing rows - no bound")
        return
    lbs = lower_bounds(xs, CONFS, args.resamples, args.seed)
    blbs = block_lower_bounds(pct_rows, CONFS, args.resamples, args.seed)
    for opt, (conf, bar) in OPTIONS.items():
        lb = lbs[conf]
        blb = blbs[conf] if blbs else None
        v, spread, gated = s2_verdict(lb, blb, bar)
        if net <= 0:
            v = "FAIL (total net <= 0; bound alone: %s)" % v
        p("  option %s  %.0f%% lower bound, trade-level: BCa %.6f | percentile %.6f | studentized %.6f"
          "  (z0 %.4f, a %.5f, BCa quantile %.4f) ; spread %.4f"
          % (opt, conf * 100, lb["bca"], lb["percentile"], lb["studentized"], lb["z0"], lb["a"], lb["adj_q"], spread))
        if blb:
            p("            session-block (%d UTC-date sessions): BCa %.6f | percentile %.6f  (z0 %.4f, a %.5f, BCa quantile %.4f)"
              % (blb["sessions"], blb["bca"], blb["percentile"], blb["z0"], blb["a"], blb["adj_q"]))
        else:
            p("            session-block: fewer than 3 sessions - no bound")
        p("            gated = min(trade BCa, session BCa) %s ; bar > %.2f -> %s"
          % (("%.6f" % gated) if gated is not None else "n/a", bar, v))
    # S3
    by_pct = sorted(pct_rows, key=lambda r: r["net_pct"], reverse=True)
    p("S3  removal of the k largest winners, ranked by net_pct (the bounded statistic); each cell carries the total-net leg")
    for k in (0, 1, 2, 3, 5):
        if len(by_pct) - k < 3:
            p("  k=%d  too few rows left" % k)
            continue
        net_k = net - sum(r["net"] for r in by_pct[:k])
        p("  k=%d  net without them $%.6f | %s%s" % (k, net_k, option_cells(by_pct[k:], args, net_k),
                                                  "   <- GATED (k=1)" if k == 1 else ""))
    winners = sorted((r for r in filled if r["net"] > 0), key=lambda r: r["net"], reverse=True)
    top5 = sum(r["net"] for r in winners[:5])
    p("  top-5 winners (by $) sum $%.6f ; share of net %s" % (top5, ("%.2f%%" % (100 * top5 / net)) if net > 0 else "undefined (net <= 0)"))
    worst_pct = min(pct_rows, key=lambda r: r["net_pct"])
    kept = [r for r in pct_rows if r is not worst_pct]
    p("  largest LOSS (by %%) removed, published only (a FAIL that flips to PASS stays a FAIL): %s" % option_cells(kept, args))
    losses = [r for r in pct_rows if r["net"] < 0]
    if losses:
        ld = [-r["net"] for r in losses]
        lp = [-r["net_pct"] for r in losses]
        rd, rp = max(ld) / (sum(ld) / len(ld)), max(lp) / (sum(lp) / len(lp))
        p("  largest loss / mean loss, %% of trade size %.2fx ; trigger > %.0fx -> %s ; (dollars %.2fx, published, never triggers)"
          % (rp, LOSS_TRIGGER, "INVESTIGATE" if rp > LOSS_TRIGGER else "no trigger", rd))
    # S4
    dd, cum = drawdown(filled)
    if args.balance:
        pct = 100 * dd / args.balance
        if args.s4_limit_pct is None:
            verdict = "UNGRADED (limit UNSET - Kyle sets it, §4.2)"
        else:
            verdict = "PASS" if pct <= args.s4_limit_pct else "FAIL"
        p("S4  peak-to-trough of cumulative realized net $%.6f = %.4f%% of balance $%.2f ; limit %s -> %s ; final cum $%.6f"
          % (dd, pct, args.balance, "UNSET" if args.s4_limit_pct is None else "<= %.4f%%" % args.s4_limit_pct, verdict, cum))
        p("    kill-switch half: read guardrails_v2.kill_switch_tripped_at (null or before the window start = no trip)")
    else:
        p("S4  peak-to-trough $%.6f ; no --balance given, no %% and no verdict" % dd)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csv")
    ap.add_argument("--balance", type=float, help="S4 denominator: the window's starting capital (control: anchor balance 824.11)")
    ap.add_argument("--s4-limit-pct", type=float, help="S4 limit, %% of --balance (Kyle sets it, §4.2); unset = no verdict")
    ap.add_argument("--class", dest="cls", help="grade one asset class only; default grades each class and the book")
    ap.add_argument("--window-days", type=float, help="registered window length in days, for S1")
    ap.add_argument("--resamples", type=int, default=10000)
    ap.add_argument("--seed", type=int, default=20261207)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    rows = []
    with open(args.csv, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.append({"id": r["id"], "cls": r["asset_class"], "symbol": r["symbol"],
                         "close_reason": r["close_reason"],
                         "closed_at": ts(r["closed_at"]), "net": float(r["net_pnl"]) if r["net_pnl"] else 0.0,
                         "net_pct": float(r["net_pct"]) if r["net_pct"] not in ("", None) else None})
    rows.sort(key=lambda r: (r["closed_at"], r["id"]))
    out = sys.stdout
    print("paper-standard bootstrap r2 - input %s - %d rows - seed %d - resamples %d" % (args.csv, len(rows), args.seed, args.resamples))
    classes = [args.cls] if args.cls else sorted({r["cls"] for r in rows})
    for c in classes:
        run([r for r in rows if r["cls"] == c], c, args, out)
    if not args.cls:
        run(rows, "BOOK (all classes; S1 is per class)", args, out)


if __name__ == "__main__":
    main()
