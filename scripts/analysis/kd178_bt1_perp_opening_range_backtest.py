"""KD-178: BT1 (KD-130-BT1) rules UNCHANGED, run on the xStock perps PF_SPYXUSD / PF_QQQXUSD.
Only FEE_SIDE and the output file names differ from kd130_bt1_opening_range_backtest.py. Study record:
Claude Comms and Packages/Scope Files/R_KRAKEN_OPENING_RANGE_BACKTEST_STUDY_RECORD.md).
Input: CSV of 1-minute bars (symbol, interval_begin, open, high, low, close), UTC.
Optional second arg: quotes CSV (symbol, fill_ts, bid, ask) holding the last quote in
(fill_ts - 60 s, fill_ts] for each fill; the run writes the fills it needs to kd178_bt1_perp_fills.csv.
Usage: python kd178_bt1_perp_opening_range_backtest.py bars.csv [quotes.csv]
"""
import csv, sys, statistics as st
from collections import defaultdict
from datetime import datetime, timedelta, date

FEE_SIDE = 0.0005  # Kraken Futures taker 0.05% per side, lowest volume tier (published schedule; no perp fee in repo) — KD-178
OPEN_UTC = (14, 30)  # 09:30 New York, all dates after Nov 1 clock change
CLOSED = {date(2026, 11, 26)}

def block(d):
    if d <= date(2026, 11, 20): return "discovery"
    if d <= date(2026, 11, 27): return "holdout"
    return "forward-observed"

bars = defaultdict(dict)  # (sym, date) -> {minute_dt: (o,h,l,c)}
with open(sys.argv[1]) as f:
    for r in csv.DictReader(f):
        t = datetime.strptime(r["interval_begin"][:19], "%Y-%m-%d %H:%M:%S")
        bars[(r["symbol"], t.date())][t] = tuple(float(r[k]) for k in ("open", "high", "low", "close"))

quotes = {}
if len(sys.argv) > 2:
    with open(sys.argv[2]) as f:
        for r in csv.DictReader(f):
            t = datetime.strptime(r["fill_ts"][:19], "%Y-%m-%d %H:%M:%S")
            quotes[(r["symbol"], t)] = (float(r["bid"]), float(r["ask"]))

fills = set()
def half_spread(sym, t):
    # t = fill time (entry at a minute open, exit at a bar close); quote = last one in (t-60s, t]
    fills.add((sym, t))
    q = quotes.get((sym, t))
    if not q: return None
    b, a = q
    return (a - b) / ((a + b) / 2) / 2

def atr15(sym, d, m):
    o = datetime(d.year, d.month, d.day, *OPEN_UTC)
    trs, prev_close = [], None
    for k in range(15, 0, -1):
        start = o - timedelta(minutes=15 * k)
        mins = [start + timedelta(minutes=i) for i in range(15)]
        if not all(x in m for x in mins): return None
        h = max(m[x][1] for x in mins); l = min(m[x][2] for x in mins); c = m[mins[-1]][3]
        if prev_close is not None:
            trs.append(max(h - l, abs(h - prev_close), abs(l - prev_close)))
        prev_close = c
    return sum(trs) / len(trs)

rows = []
for (sym, d), m in sorted(bars.items()):
    if d in CLOSED: continue
    o = datetime(d.year, d.month, d.day, *OPEN_UTC)
    rng = [o + timedelta(minutes=i) for i in range(15)]
    rec = {"sym": sym, "date": d, "block": block(d), "atr": atr15(sym, d, m)}
    if not all(x in m for x in rng):
        rec["status"] = "data_gap"; rows.append(rec); continue
    hi = max(m[x][1] for x in rng); lo = min(m[x][2] for x in rng)
    rec.update(hi=hi, lo=lo)
    ev = None
    for i in range(15, 60):  # bars opened 09:45..10:29
        t = o + timedelta(minutes=i)
        if t not in m: rec["status"] = "data_gap"; break
        c = m[t][3]
        if c > hi: ev = (t, 1); break
        if c < lo: ev = (t, -1); break
    if "status" in rec: rows.append(rec); continue
    if not ev:
        rec["status"] = "no_event"; rows.append(rec); continue
    t, side = ev
    entry_t = t + timedelta(minutes=1)
    # variant A: enter next minute open, hold ten complete bars, exit 10th close
    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]
    if not all(x in m for x in a_bars):
        rec["status"] = "data_gap_after_event"; rows.append(rec); continue
    entry = m[entry_t][0]
    exit_a = m[a_bars[-1]][3]
    rec.update(status="event", side=side, signal_t=t, entry=entry)
    rec["a_gross"] = side * (exit_a - entry) / entry
    # variant B: stop opposite boundary, 1R target, expiry close of bar opened 10:59 NY
    stop = lo if side == 1 else hi
    risk = side * (entry - stop)
    if risk <= 0:
        rec["b_status"] = "no_positive_risk"
    else:
        target = entry + side * risk
        last = o + timedelta(minutes=89)
        t2, out, both = entry_t, None, False
        while t2 <= last:
            if t2 in m:
                _, h, l, c = m[t2]
                hit_s = (l <= stop) if side == 1 else (h >= stop)
                hit_t = (h >= target) if side == 1 else (l <= target)
                if hit_s and hit_t: both = True
                if hit_s: out = ("stop", stop); break
                if hit_t: out = ("target", target); break
                lastc = c
            t2 += timedelta(minutes=1)
        if not out: out = ("expiry", m[last][3] if last in m else lastc)
        rec["b_status"], px = out
        rec["b_both"] = both
        rec["b_gross"] = side * (px - entry) / entry
        rec["b_exit_t"] = t2 if out[0] != "expiry" else last
    # costs
    hs_in = half_spread(sym, entry_t)
    hs_out_a = half_spread(sym, a_bars[-1] + timedelta(minutes=1))
    rec["spread_known_a"] = hs_in is not None and hs_out_a is not None
    rec["a_net_fee"] = rec["a_gross"] - 2 * FEE_SIDE
    rec["a_net_all"] = rec["a_net_fee"] - (hs_in + hs_out_a) if rec["spread_known_a"] else None
    if "b_gross" in rec:
        rec["b_net_fee"] = rec["b_gross"] - 2 * FEE_SIDE
        hs_out_b = half_spread(sym, rec["b_exit_t"] + timedelta(minutes=1))
        rec["b_net_all"] = rec["b_net_fee"] - (hs_in + hs_out_b) if (hs_in is not None and hs_out_b is not None) else None
    rec["range_atr"] = (hi - lo) / rec["atr"] if rec["atr"] else None
    rows.append(rec)

def pct(x): return f"{x*100:+.3f}%"
def summ(rs, key):
    v = [r[key] for r in rs if r.get(key) is not None]
    if not v: return "n=0"
    w = sum(1 for x in v if x > 0)
    return f"n={len(v)} win={w}/{len(v)} mean={pct(st.mean(v))} median={pct(st.median(v))} sum={pct(sum(v))} worst={pct(min(v))}"

print("== coverage per block (product-sessions) ==")
for b in ("discovery", "holdout", "forward-observed"):
    rs = [r for r in rows if r["block"] == b]
    cnt = defaultdict(int)
    for r in rs: cnt[r["status"]] += 1
    sess = len({r["date"] for r in rs})
    print(b, f"sessions={sess} product-sessions={len(rs)}", dict(cnt))
print("ATR non-null:", sum(1 for r in rows if r["atr"]), "of", len(rows))
for b in ("discovery", "holdout", "forward-observed", "ALL"):
    ev = [r for r in rows if r["status"] == "event" and (b == "ALL" or r["block"] == b)]
    print(f"\n== {b}: events={len(ev)} long={sum(1 for r in ev if r['side']==1)} short={sum(1 for r in ev if r['side']==-1)} ==")
    for k in ("a_gross", "a_net_fee", "a_net_all", "b_gross", "b_net_fee", "b_net_all"):
        print(f"  {k:10s} {summ(ev, k)}")
    bs = defaultdict(int)
    for r in ev: bs[r.get("b_status")] += 1
    print("  B exits:", dict(bs), "same-bar both:", sum(1 for r in ev if r.get("b_both")))
print("\n== per product, ALL blocks ==")
for sym in sorted({r["sym"] for r in rows}):
    ev = [r for r in rows if r["status"] == "event" and r["sym"] == sym]
    print(f"{sym:10s} A_net_fee {summ(ev,'a_net_fee')} | B_net_fee {summ(ev,'b_net_fee')}")
print("\n== long vs short, ALL ==")
for s in (1, -1):
    ev = [r for r in rows if r["status"] == "event" and r["side"] == s]
    print("long " if s == 1 else "short", f"A {summ(ev,'a_net_fee')} | B {summ(ev,'b_net_fee')}")
print("\n== per-session mean net (A, fee-only), one number per morning ==")
by = defaultdict(list)
for r in rows:
    if r["status"] == "event": by[r["date"]].append(r["a_net_fee"])
v = [st.mean(x) for x in by.values()]
print(f"sessions with events={len(v)} positive={sum(1 for x in v if x>0)} mean={pct(st.mean(v))}")
with open("kd178_bt1_perp_trades.csv", "w", newline="") as f:
    keys = ["sym","date","block","status","side","signal_t","entry","hi","lo","atr","range_atr","a_gross","a_net_fee","a_net_all","b_status","b_both","b_gross","b_net_fee","b_net_all"]
    w = csv.DictWriter(f, fieldnames=keys, extrasaction="ignore"); w.writeheader()
    for r in rows: w.writerow(r)
with open("kd178_bt1_perp_fills.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["symbol", "fill_ts"])
    for s, t in sorted(fills): w.writerow([s, t.strftime("%Y-%m-%d %H:%M:%S")])
