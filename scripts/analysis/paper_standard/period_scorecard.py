#!/usr/bin/env python3
"""B-PAPER-STANDARD-REGISTRATION (row 8) P10, r2 - the r4 "consistently profitable" period scorecard.

Source of the rule: Langston Design Asks/KD-184_edge-finding-method_coltrane_r4.md lines 490-492 (r4:490, r4:492).
Input: the CSV written by trades_export.sql (closed organic paper trades, never_filled rows included).
Run:   python period_scorecard.py trades.csv --balance 824.11 --start 2026-09-14T21:46:59Z --end 2026-09-28T21:46:59Z
       [--margin-pct M] [--dd-limit-pct D] [--share-cap-pct S] [--cash-annual-pct C]
stdlib only.

PERIODS (r4:490). From --start, a period closes at the EARLIER of the next UTC calendar month-end (00:00Z on the 1st)
  or the 20th filled close since the last boundary. never_filled rows use no slot in the 20-close count; their net
  (normally 0) is still booked to the period they close in.
  TIE HANDLING (declared before the run, as r4 requires): closes are ordered by (closed_at, id); every further close
  sharing the 20th close's exact timestamp stays in the closing period, so a period can hold more than 20.
  The trailing period that has not reached a boundary by --end is OPEN and never graded.
RETURN. Period return = realized net / starting equity; starting equity = --balance + realized net of all prior periods.
  No flows exist in paper mode today; if one appears it must be adjusted before the run (r4:490), and this tool has
  no flow input - it refuses nothing, so the operator states the absence.
PERIOD DRAWDOWN (r2, Langston rider 9). Peak-to-trough of cumulative realized net inside the period, ordered by
  closed_at, / the ANCHOR capital (--balance) - the same denominator as S4 and decision-pack item 2, so item 7's limit
  means the same dollars in every period. RETURN stays on the period's own starting equity (compounding).
EMPTY PERIODS (r2, Langston CN-6). A completed period with ZERO filled closes (a flat month-end) is printed
  "EMPTY - no evidence" and is LEFT OUT of the rolling-six sequence: absence of trades is not graded as a losing
  period. The six-window's days are its calendar span (last end - first start), so the cash clause still covers any
  empty stretch inside it. PERIOD LENGTH IS NOT FIXED: a period is ~20 filled closes, so its length is 20 / the
  class's close rate (crypto ~5.0 days at 4.00 filled organic closes a day, xStock ~1.37 days at 14.64 a day, over
  the 14 days to 2026-12-07T00:00Z, proposal r15 §3 S1); the median completed period length is printed beside every rolling verdict.
ROLLING SIX. For each run of six consecutive COMPLETED, NON-EMPTY periods: >= 4 with positive net; the compounded six-period gain
  over cash above --margin-pct; no period drawdown beyond --dd-limit-pct. Kyle sets the margin, the drawdown limit and
  the profit-share cap (r4:490); an unset parameter is printed UNSET and that clause is not graded.
CONCENTRATION. For a positive six-period net: each contributor's net / the six-period net, the largest SYMBOL share
  and the largest SESSION share (session = UTC date - a judgement call: crypto trades 24/7 and xStock's session
  calendar has no holiday store yet, receipt §6). A share can exceed 100 %. A net <= 0 leaves shares UNDEFINED and
  cannot qualify; absolute contributions are shown instead.
SENSITIVITY (r4:492). The same record on a fixed-calendar view: UTC calendar months.
SCOPE. The book (all classes together), then each class on its own period clock.
LIMITATION - printed on every report: realized P&L only. Open inventory is NOT marked (r4:490 requires marked equity;
  no store this export reads holds a mark), so a period with open positions at its boundary is mis-stated by their
  unrealized P&L. The dependence-aware interval on mean period return (r4:492) is NOT computed here.
"""
import argparse
import csv
import sys
from collections import defaultdict
from datetime import datetime, timezone

PERIOD_CLOSES = 20
SIX = 6
MIN_POSITIVE = 4


def ts(s):
    s = s.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    if s.endswith("+00"):
        s = s[:-3] + "+00:00"
    d = datetime.fromisoformat(s)
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def next_month_start(d):
    return datetime(d.year + (d.month == 12), d.month % 12 + 1, 1, tzinfo=timezone.utc)


def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            r["closed"] = ts(r["closed_at"])
            r["net"] = float(r["net_pnl"]) if r["net_pnl"] else 0.0
            r["filled"] = r["close_reason"] != "never_filled"
            rows.append(r)
    rows.sort(key=lambda r: (r["closed"], r["id"]))
    return rows


def build_periods(rows, start, end):
    periods = []
    cur = {"start": start, "rows": [], "filled": 0}
    month_end = next_month_start(start)
    i = 0
    while i < len(rows):
        r = rows[i]
        if r["closed"] < start or r["closed"] >= end:
            i += 1
            continue
        if r["closed"] >= month_end:
            cur.update(end=month_end, how="month-end")
            periods.append(cur)
            cur = {"start": month_end, "rows": [], "filled": 0}
            month_end = next_month_start(month_end)
            continue
        cur["rows"].append(r)
        cur["filled"] += r["filled"]
        i += 1
        if r["filled"] and cur["filled"] == PERIOD_CLOSES:
            while i < len(rows) and rows[i]["closed"] == r["closed"]:  # tie rule: same instant stays in this period
                cur["rows"].append(rows[i])
                cur["filled"] += rows[i]["filled"]
                i += 1
            cur.update(end=r["closed"], how="20th close")
            periods.append(cur)
            cur = {"start": r["closed"], "rows": [], "filled": 0}
    while month_end <= end:  # flat month-ends still inside the record close completed (possibly empty) periods
        cur.update(end=month_end, how="month-end")
        periods.append(cur)
        cur = {"start": month_end, "rows": [], "filled": 0}
        month_end = next_month_start(month_end)
    cur.update(end=end, how="OPEN at --end")
    periods.append(cur)
    return periods


def score_periods(periods, balance):
    equity = balance
    for p in periods:
        p["equity0"] = equity
        cum = peak = dd = 0.0
        for r in p["rows"]:
            cum += r["net"]
            peak = max(peak, cum)
            dd = max(dd, peak - cum)
        p["net"] = cum
        p["ret"] = cum / equity
        p["dd"] = dd / balance
        p["nf"] = sum(1 for r in p["rows"] if not r["filled"])
        p["sessions"] = len({r["closed"].date() for r in p["rows"]})
        p["days"] = (p["end"] - p["start"]).total_seconds() / 86400.0
        p["done"] = p["how"] != "OPEN at --end"
        p["empty"] = p["done"] and p["filled"] == 0
        equity += cum
    return periods


def contributions(rows, key):
    acc = defaultdict(float)
    for r in rows:
        acc[key(r)] += r["net"]
    return sorted(acc.items(), key=lambda kv: kv[1], reverse=True)


def fmt_pct(x):
    return "UNSET" if x is None else "%.4f%%" % x


def rolling(done, args, p):
    p("ROLLING SIX (r4:490) - completed NON-EMPTY periods only; overlapping windows share evidence and are NOT"
      " independent confirmations (r4:492)")
    if done:
        lens = sorted(q["days"] for q in done)
        mid = len(lens) // 2
        med = lens[mid] if len(lens) % 2 else (lens[mid - 1] + lens[mid]) / 2
        p("  median completed period length %.2f days (n %d) -> six periods ~ %.1f days" % (med, len(lens), 6 * med))
    p("  parameters: margin over cash %s · period drawdown limit %s · profit-share cap %s · cash %s a year"
      % (fmt_pct(args.margin_pct), fmt_pct(args.dd_limit_pct), fmt_pct(args.share_cap_pct),
         fmt_pct(args.cash_annual_pct)))
    if len(done) < SIX:
        p("  PROGRESS - partial record: %d of %d completed periods. No rolling six exists; nothing is graded." % (len(done), SIX))
        return
    for k in range(len(done) - SIX + 1):
        w = done[k:k + SIX]
        pos = sum(1 for q in w if q["net"] > 0)
        comp = 1.0
        for q in w:
            comp *= 1.0 + q["ret"]
        comp = (comp - 1.0) * 100.0
        days = (w[-1]["end"] - w[0]["start"]).total_seconds() / 86400.0
        cash = None if args.cash_annual_pct is None else ((1 + args.cash_annual_pct / 100.0) ** (days / 365.0) - 1) * 100.0
        over = None if cash is None else comp - cash
        worst_dd = max(q["dd"] for q in w) * 100.0
        c1 = "PASS" if pos >= MIN_POSITIVE else "FAIL"
        c2 = "UNGRADED" if (over is None or args.margin_pct is None) else ("PASS" if over > args.margin_pct else "FAIL")
        c3 = "UNGRADED" if args.dd_limit_pct is None else ("PASS" if worst_dd <= args.dd_limit_pct else "FAIL")
        rows = [r for q in w for r in q["rows"]]
        net = sum(q["net"] for q in w)
        p("  periods %d-%d (%.2f days): positive %d/6 -> %s · compounded %.4f%% over cash %s -> %s · worst period"
          " drawdown %.4f%% -> %s" % (k + 1, k + SIX, days, pos, c1, comp,
                                      "UNSET" if over is None else "%.4f%%" % over, c2, worst_dd, c3))
        if net > 0:
            sym = contributions(rows, lambda r: r["symbol"])[0]
            ses = contributions(rows, lambda r: r["closed"].date().isoformat())[0]
            s_sh, d_sh = 100.0 * sym[1] / net, 100.0 * ses[1] / net
            c4 = "UNGRADED" if args.share_cap_pct is None else (
                "PASS" if max(s_sh, d_sh) <= args.share_cap_pct else "FAIL")
            p("    net %.6f > 0: largest symbol %s %.2f%% · largest session (UTC date) %s %.2f%% -> %s"
              % (net, sym[0], s_sh, ses[0], d_sh, c4))
        else:
            worst = contributions(rows, lambda r: r["symbol"])[-1]
            p("    net %.6f <= 0: CANNOT QUALIFY; profit shares UNDEFINED. Largest absolute symbol loss %s %.6f"
              % (net, worst[0], worst[1]))
        verdicts = [c1, c2, c3] + ([c4] if net > 0 else ["FAIL"])
        p("    window verdict: %s" % ("FAIL" if "FAIL" in verdicts else ("UNGRADED (parameters unset)" if "UNGRADED" in verdicts else "PASS")))


def attribution(rows, p):
    total = sum(r["net"] for r in rows)
    p("ATTRIBUTION (r4:490) - whole record, reconciled to this scope's net %.6f" % total)
    for name, key in (("symbol", lambda r: r["symbol"]),
                      ("session (UTC date)", lambda r: r["closed"].date().isoformat()),
                      ("decision-time regime", lambda r: r["regime"] or "<absent>"),
                      ("strategy", lambda r: r["strategy_name"] or "<absent>"),
                      ("asset class", lambda r: r["asset_class"])):
        c = contributions(rows, key)
        rec = sum(v for _, v in c)
        unknown = sum(v for k, v in c if k == "<absent>")
        top = " · ".join("%s %.4f" % kv for kv in c[:3])
        bot = " · ".join("%s %.4f" % kv for kv in c[-3:]) if len(c) > 3 else ""
        p("  %-21s %3d groups · reconciles %s (diff %.2e) · unknown %.6f" % (
            name, len(c), "YES" if abs(rec - total) < 1e-6 else "NO", rec - total, unknown))
        p("      best: %s" % top)
        if bot:
            p("      worst: %s" % bot)


def calendar_view(rows, start, end, balance, p):
    p("SENSITIVITY - fixed-calendar view, UTC months (r4:492)")
    equity = balance
    m = datetime(start.year, start.month, 1, tzinfo=timezone.utc)
    while m < end:
        nxt = next_month_start(m)
        sub = [r for r in rows if max(m, start) <= r["closed"] < min(nxt, end)]
        net = sum(r["net"] for r in sub)
        part = " (PARTIAL month: %s -> %s)" % (max(m, start).isoformat(), min(nxt, end).isoformat()) \
            if (m < start or nxt > end) else ""
        p("  %s  filled %3d · net %.6f · return %.4f%%%s" % (m.strftime("%Y-%m"), sum(r["filled"] for r in sub),
                                                             net, 100.0 * net / equity, part))
        equity += net
        m = nxt


def run(rows, label, args, start, end, out):
    p = lambda s="": print(s, file=out)
    sub = [r for r in rows if start <= r["closed"] < end]
    p("=" * 100)
    p("SCOPE %s · window [%s, %s) · rows %d (filled %d, never_filled %d) · starting equity %.2f"
      % (label, start.isoformat(), end.isoformat(), len(sub), sum(r["filled"] for r in sub),
         sum(1 for r in sub if not r["filled"]), args.balance))
    p("LIMITATION: realized only - open inventory NOT marked; dependence-aware interval NOT computed (r4:492).")
    periods = score_periods(build_periods(rows, start, end), args.balance)
    p("PERIODS - close at the earlier of UTC month-end or the 20th filled close; ties at the 20th close's instant stay;"
      " drawdown is %% of the ANCHOR capital %.2f" % args.balance)
    for n, q in enumerate(periods, 1):
        p("  P%-2d %s -> %s  %-13s %5.2f days · sessions %d · filled %3d (+%d never_filled) · net %10.6f ·"
          " return %8.4f%% · drawdown %7.4f%%%s" % (
              n, q["start"].strftime("%m-%d %H:%M:%S"), q["end"].strftime("%m-%d %H:%M:%S"), q["how"], q["days"],
              q["sessions"], q["filled"], q["nf"], q["net"], 100.0 * q["ret"], 100.0 * q["dd"],
              "   <- OPEN, not graded" if not q["done"] else ("   <- EMPTY - no evidence, not in the rolling six" if q["empty"] else "")))
    rolling([q for q in periods if q["done"] and not q["empty"]], args, p)
    attribution(sub, p)
    calendar_view(sub, start, end, args.balance, p)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("csv")
    ap.add_argument("--balance", type=float, required=True, help="starting equity (the anchor read at the window anchor)")
    ap.add_argument("--start", required=True, help="registered UTC start, ISO-8601")
    ap.add_argument("--end", required=True, help="end of the record read, ISO-8601 (exclusive)")
    ap.add_argument("--class", dest="cls", help="grade one asset class only")
    ap.add_argument("--margin-pct", type=float, help="six-period compounded gain over cash must exceed this (Kyle sets)")
    ap.add_argument("--dd-limit-pct", type=float, help="no period drawdown beyond this, %% of the ANCHOR capital --balance (Kyle sets)")
    ap.add_argument("--share-cap-pct", type=float, help="largest symbol / session profit share cap (Kyle sets)")
    ap.add_argument("--cash-annual-pct", type=float, help="cash return, %% a year (unset = clause not graded)")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    start, end = ts(args.start), ts(args.end)
    rows = load(args.csv)
    out = sys.stdout
    classes = sorted({r["asset_class"] for r in rows})
    if args.cls:
        classes = [args.cls]
    else:
        run(rows, "BOOK (all classes, one period clock)", args, start, end, out)
    for c in classes:
        run([r for r in rows if r["asset_class"] == c], c, args, start, end, out)


if __name__ == "__main__":
    main()
