"""KD-179: the frozen KD-130 BT1 Opening Range rules re-run on every named product over all
retained 1-minute history (study record:
Claude Comms and Packages/Scope Files/R_KRAKEN_OPENING_RANGE_BACKTEST_STUDY_RECORD.md).

Rules are copied unchanged from scripts/analysis/kd130_bt1_opening_range_backtest.py:
  range = the 15 one-minute bars from the New York open; signal = the first close beyond the range
  in bars open+15..open+59; A = enter next minute's open, exit the 10th held bar's close;
  B = stop at the opposite boundary, 1R target, expiry at the close of the bar opened open+89;
  ATR = fifteen 15-minute blocks before the open (reported only, never a filter).
What differs from kd130 (and only this):
  * the open is 13:30 UTC before the 2026-11-01 clock change and 14:30 UTC from it;
  * US market holidays are excluded for EVERY product, crypto included, so one calendar of
    mornings drives every product (CLOSED below);
  * each product carries its own fee (FEE_SIDE below);
  * results are grouped by product and by month; November-December also by the BT1 blocks;
  * every month is labelled with the archive's completeness basis for that table and day,
    so unverified legacy months (#1195) are reported apart, never pooled;
  * no spread line: there are no retained quotes for the older months (fee-only and gross).
Inputs: CSVs with columns tbl, exchange, symbol, interval_begin, open, high, low, close (UTC).
Optional: --basis basis.csv with columns tbl, label, basis (label = YYYY-MM or YYYY-MM-DD).
Usage: python kd179_bt1_wide_opening_range_backtest.py [--basis basis.csv] bars1.csv [bars2.csv ...]
"""
import csv, sys, statistics as st
from collections import defaultdict, Counter
from datetime import datetime, timedelta, date

FEE_SIDE = {  # per side
    "xstock_spot_ohlc_1m": 0.0010,   # module_constants fee_model.spot_taker_fee xstock_spot (#1010)
    "crypto_spot_ohlc_1m": 0.0080,   # module_constants fee_model.spot_taker_fee crypto_spot
    "xstock_perp_ohlc_1m": 0.0005,   # Kraken Futures published default taker - external, NOT RE-READ
    "crypto_perp_ohlc_1m": 0.0005,   # same
}
EXCHANGE = {"xstock_spot_ohlc_1m": "kraken-equities", "xstock_perp_ohlc_1m": "kraken-futures",
            "crypto_perp_ohlc_1m": "kraken-futures", "crypto_spot_ohlc_1m": "kraken"}
GROUP = {"xstock_spot_ohlc_1m": "xStock spot", "xstock_perp_ohlc_1m": "xStock perp",
         "crypto_spot_ohlc_1m": "crypto spot", "crypto_perp_ohlc_1m": "crypto perp"}
GROUPS = ["xStock spot", "xStock perp", "crypto spot", "crypto perp"]
CLOSED = {date(2026, 5, 25), date(2026, 6, 19), date(2026, 7, 3), date(2026, 9, 7), date(2026, 11, 26)}
DST_END = date(2026, 11, 1)
FIRST_DAY, LAST_DAY = date(2026, 4, 27), date(2026, 12, 3)

def open_utc(d):
    return datetime(d.year, d.month, d.day, 13, 30) if d < DST_END else datetime(d.year, d.month, d.day, 14, 30)

def bt1_block(d):
    if d < date(2026, 11, 2): return None
    if d <= date(2026, 11, 20): return "discovery"
    if d <= date(2026, 11, 27): return "holdout"
    return "forward-observed"

args = sys.argv[1:]
basis_map = {}
if args and args[0] == "--basis":
    with open(args[1]) as f:
        for r in csv.DictReader(f): basis_map[(r["tbl"], r["label"])] = r["basis"]
    args = args[2:]

def basis_of(tbl, d):
    for lab in (d.isoformat(), d.strftime("%Y-%m")):
        if (tbl, lab) in basis_map: return basis_map[(tbl, lab)]
    return "live-table"

bars = defaultdict(dict)  # (tbl, sym, date) -> {minute: (o,h,l,c)}
foreign_exchange, conflicts, dupes = Counter(), 0, 0
for path in args:
    with open(path) as f:
        for r in csv.DictReader(f):
            if r["exchange"] != EXCHANGE[r["tbl"]]:
                foreign_exchange[(r["tbl"], r["exchange"], r["symbol"])] += 1; continue
            t = datetime.strptime(r["interval_begin"].replace("T", " ")[:19], "%Y-%m-%d %H:%M:%S")
            v = tuple(float(r[k]) for k in ("open", "high", "low", "close"))
            m = bars[(r["tbl"], r["symbol"], t.date())]
            if t in m:
                dupes += 1
                if m[t] != v: conflicts += 1
                continue
            m[t] = v

products = sorted({(tb, s) for (tb, s, _) in bars}, key=lambda x: (GROUPS.index(GROUP[x[0]]), x[1]))
first_day = {p: min(d for (tb, s, d) in bars if (tb, s) == p) for p in products}
calendar = [FIRST_DAY + timedelta(days=i) for i in range((LAST_DAY - FIRST_DAY).days + 1)]
calendar = [d for d in calendar if d.weekday() < 5 and d not in CLOSED]

def atr15(m, o):
    trs, prev_close = [], None
    for k in range(15, 0, -1):
        start = o - timedelta(minutes=15 * k)
        mins = [start + timedelta(minutes=i) for i in range(15)]
        if not all(x in m for x in mins): return None
        h = max(m[x][1] for x in mins); l = min(m[x][2] for x in mins); c = m[mins[-1]][3]
        if prev_close is not None: trs.append(max(h - l, abs(h - prev_close), abs(l - prev_close)))
        prev_close = c
    return sum(trs) / len(trs)

rows = []
for (tbl, sym) in products:
    fee = FEE_SIDE[tbl]
    for d in calendar:
        if d < first_day[(tbl, sym)]: continue
        m = bars.get((tbl, sym, d), {})
        o = open_utc(d)
        rec = {"tbl": tbl, "group": GROUP[tbl], "sym": sym, "date": d, "month": d.strftime("%Y-%m"),
               "block": bt1_block(d), "basis": basis_of(tbl, d), "fee_side": fee,
               "win_bars": sum(1 for i in range(90) if o + timedelta(minutes=i) in m),
               "pre_bars": sum(1 for i in range(1, 226) if o - timedelta(minutes=i) in m),
               "atr": atr15(m, o)}
        rng = [o + timedelta(minutes=i) for i in range(15)]
        if not all(x in m for x in rng):
            rec["status"] = "data_gap"; rows.append(rec); continue
        hi = max(m[x][1] for x in rng); lo = min(m[x][2] for x in rng)
        rec.update(hi=hi, lo=lo)
        ev = None
        for i in range(15, 60):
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
        a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]
        if not all(x in m for x in a_bars):
            rec["status"] = "data_gap_after_event"; rows.append(rec); continue
        entry = m[entry_t][0]
        exit_a = m[a_bars[-1]][3]
        rec.update(status="event", side=side, signal_t=t, entry=entry)
        rec["a_gross"] = side * (exit_a - entry) / entry
        stop = lo if side == 1 else hi
        risk = side * (entry - stop)
        if risk <= 0:
            rec["b_status"] = "no_positive_risk"
        else:
            target = entry + side * risk
            last = o + timedelta(minutes=89)
            t2, out, both, lastc = entry_t, None, False, None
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
        rec["a_net_fee"] = rec["a_gross"] - 2 * fee
        if "b_gross" in rec: rec["b_net_fee"] = rec["b_gross"] - 2 * fee
        rec["range_atr"] = (hi - lo) / rec["atr"] if rec["atr"] else None
        rows.append(rec)

def verified(r): return r["basis"] in ("source-count-matched", "live-table")
def pct(x): return f"{x*100:+.3f}%"
def summ(rs, key):
    v = [r[key] for r in rs if r.get(key) is not None]
    if not v: return "n=0"
    w = sum(1 for x in v if x > 0)
    return f"n={len(v)} win={w}/{len(v)} mean={pct(st.mean(v))} median={pct(st.median(v))} worst={pct(min(v))}"
def ev_of(rs): return [r for r in rs if r["status"] == "event"]

print("== inputs ==")
print("files:", args)
print("rows dropped for an unexpected exchange:", dict(foreign_exchange) or 0)
print(f"duplicate minutes across inputs: {dupes} (of which differing values: {conflicts}); first copy kept")
print("calendar mornings (weekdays, holidays excluded):", len(calendar), calendar[0], "..", calendar[-1])
print("holidays excluded:", sorted(str(d) for d in CLOSED))
print("\n== products: first stored morning, fee per side ==")
for p in products: print(f"{GROUP[p[0]]:12s} {p[1]:13s} first={first_day[p]} fee/side={FEE_SIDE[p[0]]*100:.2f}%")

print("\n== completeness basis by table and month (product-sessions) ==")
cb = defaultdict(Counter)
for r in rows: cb[(r["tbl"], r["month"])][r["basis"]] += 1
for k in sorted(cb): print(k[0], k[1], dict(cb[k]))

print("\n== coverage + bar completeness per product per month ==")
print("product | month | sessions | event | no_event | data_gap | gap_after_event | window bars got/expected | pre-window bars got/expected | basis")
for p in products:
    for mo in sorted({r["month"] for r in rows if (r["tbl"], r["sym"]) == p}):
        rs = [r for r in rows if (r["tbl"], r["sym"]) == p and r["month"] == mo]
        c = Counter(r["status"] for r in rs)
        bas = "+".join(sorted({r["basis"] for r in rs}))
        print(f"{p[1]} | {mo} | {len(rs)} | {c['event']} | {c['no_event']} | {c['data_gap']} | {c['data_gap_after_event']} | "
              f"{sum(r['win_bars'] for r in rs)}/{90*len(rs)} | {sum(r['pre_bars'] for r in rs)}/{225*len(rs)} | {bas}")

def table_block(title, sel):
    print(f"\n== {title} ==")
    for g in GROUPS:
        for p in [p for p in products if GROUP[p[0]] == g]:
            ev = ev_of([r for r in sel if (r["tbl"], r["sym"]) == p])
            if not ev: continue
            print(f"{p[1]:13s} A_gross {summ(ev,'a_gross')}")
            print(f"{'':13s} A_net   {summ(ev,'a_net_fee')}")
            print(f"{'':13s} B_gross {summ(ev,'b_gross')}")
            print(f"{'':13s} B_net   {summ(ev,'b_net_fee')}")
        evg = ev_of([r for r in sel if r["group"] == g])
        if evg:
            print(f"  [{g} pooled] A_net {summ(evg,'a_net_fee')} | B_net {summ(evg,'b_net_fee')}")
            print(f"  [{g} pooled] A_gross {summ(evg,'a_gross')} | B_gross {summ(evg,'b_gross')}")

V = [r for r in rows if verified(r)]
U = [r for r in rows if not verified(r)]
table_block("ALL VERIFIED HISTORY, per product (archive source-count-matched + live table)", V)
table_block("UNVERIFIED archive days (#1195 legacy + gate-deployed-unrecorded) - reported apart, never pooled", U)

print("\n== per month, per product, verified only: A_net mean (n) | B_net mean ==")
months = sorted({r["month"] for r in rows})
print("product | " + " | ".join(months))
for p in products:
    cells = []
    for mo in months:
        ev = ev_of([r for r in V if (r["tbl"], r["sym"]) == p and r["month"] == mo])
        if not ev: cells.append("-"); continue
        a = [r["a_net_fee"] for r in ev]; b = [r["b_net_fee"] for r in ev if r.get("b_net_fee") is not None]
        cells.append(f"A {pct(st.mean(a))} ({len(a)}) B {pct(st.mean(b)) if b else 'n/a'}")
    print(p[1] + " | " + " | ".join(cells))
print("\n== per month, per group pooled, verified only ==")
for g in GROUPS:
    for mo in months:
        ev = ev_of([r for r in V if r["group"] == g and r["month"] == mo])
        if ev: print(f"{g:12s} {mo} A_gross {summ(ev,'a_gross')} | A_net {summ(ev,'a_net_fee')} | B_net {summ(ev,'b_net_fee')}")

print("\n== BT1 blocks (Nov 2 - Dec 3), verified, per product - ties out to the KD-130 / KD-178 receipts for SPY and QQQ ==")
for b in ("discovery", "holdout", "forward-observed"):
    for p in products:
        ev = ev_of([r for r in V if (r["tbl"], r["sym"]) == p and r["block"] == b])
        if ev: print(f"{b:16s} {p[1]:13s} A_gross {summ(ev,'a_gross')} | A_net {summ(ev,'a_net_fee')} | B_net {summ(ev,'b_net_fee')}")

print("\n== per morning: one morning drives every product, so the independent count is MORNINGS, not trades ==")
for g in GROUPS:
    by = defaultdict(list)
    for r in ev_of([r for r in V if r["group"] == g]): by[r["date"]].append(r["a_net_fee"])
    if not by: continue
    v = [st.mean(x) for x in by.values()]
    ntr = sum(len(x) for x in by.values())
    print(f"{g:12s} trades={ntr} mornings={len(v)} positive_mornings={sum(1 for x in v if x>0)} mean_of_morning_means={pct(st.mean(v))}")
by = defaultdict(list)
for r in ev_of(V): by[r["date"]].append(r)
print(f"all products: trades={sum(len(x) for x in by.values())} mornings with any event={len(by)} of {len(calendar)} calendar mornings")

print("\n== B exits and long/short, verified, per group ==")
for g in GROUPS:
    ev = ev_of([r for r in V if r["group"] == g])
    if not ev: continue
    bs = Counter(r.get("b_status") for r in ev)
    lo_ = [r for r in ev if r["side"] == 1]; sh = [r for r in ev if r["side"] == -1]
    print(f"{g:12s} B exits {dict(bs)} both-touched={sum(1 for r in ev if r.get('b_both'))}")
    print(f"{'':12s} long  A_net {summ(lo_,'a_net_fee')} | B_net {summ(lo_,'b_net_fee')}")
    print(f"{'':12s} short A_net {summ(sh,'a_net_fee')} | B_net {summ(sh,'b_net_fee')}")

with open("kd179_bt1_trades.csv", "w", newline="") as f:
    keys = ["group","tbl","sym","date","month","block","basis","fee_side","status","side","signal_t","entry","hi","lo",
            "atr","range_atr","win_bars","pre_bars","a_gross","a_net_fee","b_status","b_both","b_gross","b_net_fee"]
    w = csv.DictWriter(f, fieldnames=keys, extrasaction="ignore"); w.writeheader()
    for r in rows: w.writerow(r)
