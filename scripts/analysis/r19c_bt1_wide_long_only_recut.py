#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE (row 19c) - long-only re-cut of the 19a BT1_WIDE trade list.

Reads the committed 19a trade list (CSV on stdin or as argv[1]) and reports, per group and
per product, the mean per-trade result of the LONG signals only (side == 1), at rung 1 (mid,
as 19a computed it). It reads only what 19a wrote; it re-derives nothing from bars.

Population: status == 'event' AND basis in the verified set ('source-count-matched',
'live-table'), the same population 19a's RESULTS.md pools (n 1,941 across both sides).
Two windows are reported: all verified rows, and rows dated on or before the last citable
date (default 2026-12-02, RESULTS.md's citable window).

Usage:
  git show "origin/migration/aws-supabase:Claude Comms and Packages/Scope Files/R_KRAKEN_OPENING_RANGE_BT1_WIDE/trades.csv" \
    | python3 scripts/analysis/r19c_bt1_wide_long_only_recut.py [--through 2026-12-02]
"""
import argparse
import csv
import io
import statistics
import sys
from collections import defaultdict

VERIFIED = {"source-count-matched", "live-table"}
FIELDS = ("a_gross", "a_net_fee", "b_gross", "b_net_fee")


def fnum(s):
    return float(s) if s not in ("", None) else None


def summarise(rows):
    out = {"n": len(rows), "mornings": len({r["date"] for r in rows})}
    for f in FIELDS:
        vals = [fnum(r[f]) for r in rows if fnum(r[f]) is not None]
        out[f + "_n"] = len(vals)
        out[f] = statistics.fmean(vals) if vals else None
        out[f + "_wins"] = sum(1 for v in vals if v > 0)
    return out


def fmt(v):
    return "-" if v is None else f"{v * 100:+.3f}%" if abs(v) < 1 else f"{v:+.3f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("path", nargs="?")
    ap.add_argument("--through", default="2026-12-02")
    a = ap.parse_args()
    text = open(a.path, encoding="utf-8").read() if a.path else sys.stdin.read()
    rows = list(csv.DictReader(io.StringIO(text)))
    pop = [r for r in rows if r["status"] == "event" and r["basis"] in VERIFIED]
    longs = [r for r in pop if r["side"] == "1"]
    print(f"input rows {len(rows)} | verified events (both sides) {len(pop)} | verified longs {len(longs)}")
    # Units check: 19a stores results as a fraction of entry (0.001 = 0.1%) - confirm on the fee column.
    fees = sorted({r["fee_side"] for r in pop})
    print(f"fee_side values present: {fees} (fraction of entry, per side)")
    for label, keep in (("ALL VERIFIED", lambda r: True), (f"THROUGH {a.through}", lambda r: r["date"] <= a.through)):
        sel = [r for r in longs if keep(r)]
        print(f"\n== LONG ONLY, {label}: n {len(sel)} ==")
        print("scope | n | mornings | A gross | A net | A net wins | B gross | B net | B net wins")
        groups = defaultdict(list)
        prods = defaultdict(list)
        for r in sel:
            groups[r["group"]].append(r)
            prods[(r["group"], r["sym"])].append(r)
        for g in sorted(groups):
            for (gg, sym) in sorted(k for k in prods if k[0] == g):
                s = summarise(prods[(gg, sym)])
                print(f"  {sym} | {s['n']} | {s['mornings']} | {fmt(s['a_gross'])} | {fmt(s['a_net_fee'])} | "
                      f"{s['a_net_fee_wins']}/{s['a_net_fee_n']} | {fmt(s['b_gross'])} | {fmt(s['b_net_fee'])} | "
                      f"{s['b_net_fee_wins']}/{s['b_net_fee_n']}")
            s = summarise(groups[g])
            print(f"{g} POOLED | {s['n']} | {s['mornings']} | {fmt(s['a_gross'])} | {fmt(s['a_net_fee'])} | "
                  f"{s['a_net_fee_wins']}/{s['a_net_fee_n']} | {fmt(s['b_gross'])} | {fmt(s['b_net_fee'])} | "
                  f"{s['b_net_fee_wins']}/{s['b_net_fee_n']}")
    # Control: both sides pooled per group, all verified - must reproduce RESULTS.md's pooled n
    # (861 / 717 / 261 / 102) and means, or this script is not reading what 19a wrote.
    print("\n== CONTROL: both sides, all verified (must match RESULTS.md pooled rows) ==")
    gg = defaultdict(list)
    for r in pop:
        gg[r["group"]].append(r)
    for g in sorted(gg):
        s = summarise(gg[g])
        print(f"{g} | n {s['n']} | A gross {fmt(s['a_gross'])} | A net {fmt(s['a_net_fee'])} | "
              f"B gross {fmt(s['b_gross'])} | B net {fmt(s['b_net_fee'])}")


if __name__ == "__main__":
    main()
