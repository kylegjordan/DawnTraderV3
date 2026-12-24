#!/usr/bin/env python3
"""Tests for p7_main.py. Synthetic only: a stand-in pricing module (FAKE below) and fixture files in a temp folder; no
staging read. Exit 0 = PASS, 3 = FAIL.
Run: python -I test_p7_main.py [path/to/p7_main.py]   (the mutation harness points it at a mutant whose folder carries
copies of p7_controls.py, p7_builders.py and p7_resample.py; walk19a and open_utc are always the real p6b_price's)

The stand-in exposes what p7_main reads from the real module after main(): rr, need_bars, bars (a defaultdict, as in
p6b), skipped, dupes, conflicts, foreign_exchange, resid, a.bars, MISMATCH, lookup; its walk19a and lookup REFUSE unless
its own main() ran in that instance, so a second instance anywhere in p7_main fails the run.
Fixture: group xStock perp, four products x 40 mornings (Oct 1..Nov 9, opens at open_utc: 14:30Z from Nov 1): QQQ / SPY / AAPL break every third
morning; TSLA never breaks (a control-only product). Rows the §0 filter must drop: one dated 2026-12-03, one with basis
unverified-legacy. Rows outside everything: an unlisted symbol, a crypto spot day, two foreign-exchange rows.

 1 HAPPY PATH: exit 0; the receipt prints the blob beside the trades sha, MemAvailable, calls 1, an empty import set;
   the bar control reproduces the module's outside-989 count (> 0: positive control) and keys; the population is 160
   days / 42 longs (the 12-03 and legacy rows dropped); fill statuses are censused.
 2 PARSE REFUSALS (exit 2, nothing written): MEASURED; ASSUMED off xStock spot; -10 s off xStock perp; an existing
   out-dir; p6b's --out-dir passed through.
 3 p6b EXITS: 3 is re-raised as 3 with no receipt; 0 with a MISMATCH, 0 with the wrong trades sha, main returning
   without exiting, and a wrong blob each refuse (4).
 4 BAR CONTROL: one of the 989 keys' bars changed in the module, one dropped from it, the outside-989 count off by one,
   the foreign-exchange census or the 989 duplicate count off by one, and a differing duplicate minute on a control-only (widened) key each refuse (4); an IDENTICAL duplicate there
   passes and is counted (positive control).
 5 RESIDUALS: a control-only product with no residual row refuses (4), and is not reported as a gate failure; a product
   over 1.0 bps ownfit is named before the walk, its covered legs are censused as covered AND counted as suppressed
   (fill:covered equal to the ungated run's: the gate never runs ahead of the lookup); the -10 s arm reads the class
   residual instead.
 6 POPULATION: need_bars one short of the frozen longs refuses (4).
 7 IMPORT SET: a pricing module that imports socket refuses (5).
 8 FILL UNIT: offsets per snap and arm (XPERP[sym] / XPERP_CLASS / OFFSET), ask for an entry and bid for an exit,
   uncovered is None, a bad side raises.
"""
import csv
import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "p7_main.py")
REAL = os.path.join(os.path.dirname(HERE), "step3_p6b_pricing_20261214", "p6b_price.py")
FAILS = []


def check(ok, msg):
    if not ok:
        FAILS.append(msg)


def _crash(tp, val, tb):
    import traceback
    traceback.print_exception(tp, val, tb)
    for f in FAILS:
        print("FAIL " + f)
    print("test_p7_main: FAIL (crashed after %d failure(s))" % len(FAILS))
    sys.exit(3)


sys.excepthook = _crash

FAKE = r'''
import argparse, csv, importlib.util, json, os, sys
from collections import defaultdict, Counter
from datetime import datetime, timedelta
_spec = importlib.util.spec_from_file_location("p6b_real", os.environ["FAKE_REAL_P6B"])
_R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_R)
EXCHANGE, GROUP, SNAP, OFFSET, XPERP, XPERP_CLASS = _R.EXCHANGE, _R.GROUP, _R.SNAP, _R.OFFSET, _R.XPERP, _R.XPERP_CLASS
RESID_GATE_BPS, LAG_P50, LAG_BOUND, open_utc, dt_us = _R.RESID_GATE_BPS, _R.LAG_P50, _R.LAG_BOUND, _R.open_utc, _R.dt_us
MISMATCH = []
RAN = False
MID = {}
HOLES = set()

def walk19a(m, o):
    if not RAN:
        raise RuntimeError("walk19a on an instance whose main() never ran")
    return _R.walk19a(m, o)

def lookup(k, d, off):
    if not RAN:
        raise RuntimeError("lookup on an instance whose main() never ran")
    mid = MID.get((k, d))
    if mid is None or (k, d) in HOLES:
        return {"status": "uncovered"}, None, None
    return {"status": "covered"}, mid - 0.01, mid + 0.01

def main(argv):
    global RAN, a, rr, need_bars, bars, skipped, dupes, conflicts, foreign_exchange, resid
    ap = argparse.ArgumentParser()
    for x in ("rerun2", "resid", "scenario", "out-dir", "holes"):
        ap.add_argument("--" + x, required=True)
    ap.add_argument("--bars", nargs="+", required=True)
    a = ap.parse_args(argv)
    sc = a.scenario
    if sc == "socket":
        import socket
    if sc == "exit3":
        sys.exit(3)
    rr = {}
    with open(a.rerun2, newline="") as f:
        for r in csv.DictReader(f):
            rr[(r["tbl"], r["sym"], r["date"])] = r
    need_bars = {(r["tbl"], r["sym"], datetime.strptime(r["date"], "%Y-%m-%d").date())
                 for r in rr.values() if r["status"] == "event" and r["side"] == "1"
                 and r["date"] <= "2026-12-02" and r["basis"] != "unverified-legacy"}
    if sc == "pop_short":
        need_bars.discard(sorted(k for k in need_bars if k[0] == "xstock_perp_ohlc_1m")[0])
    bars = defaultdict(dict)
    foreign_exchange, conflicts, dupes, skipped = Counter(), 0, 0, 0
    for path in a.bars:
        with open(path) as f:
            for r in csv.DictReader(f):
                if r["exchange"] != EXCHANGE[r["tbl"]]:
                    foreign_exchange[(r["tbl"], r["exchange"], r["symbol"])] += 1; continue
                t = datetime.strptime(r["interval_begin"].replace("T", " ")[:19], "%Y-%m-%d %H:%M:%S")
                if (r["tbl"], r["symbol"], t.date()) not in need_bars:
                    skipped += 1; continue
                v = tuple(float(r[k]) for k in ("open", "high", "low", "close"))
                m = bars[(r["tbl"], r["symbol"], t.date())]
                if t in m:
                    dupes += 1
                    if m[t] != v: conflicts += 1
                    continue
                m[t] = v
    first = sorted(need_bars)[0]
    if sc == "perturb989":
        t0 = sorted(bars[first])[0]
        o_, h_, l_, c_ = bars[first][t0]
        bars[first][t0] = (o_, h_ + 1.0, l_, c_)
    if sc == "drop989":
        del bars[first]
    if sc == "skipped_off":
        skipped += 1
    if sc == "foreign_off":
        foreign_exchange[("x", "y", "z")] += 1
    if sc == "dupes_off":
        dupes += 1
    with open(a.resid) as f:
        resid = {tuple(k.split("|")): tuple(v) for k, v in json.load(f).items()}
    with open(a.holes) as f:
        for k0, k1, u in json.load(f):
            HOLES.add(((k0, k1), u))
    for path in a.bars:   # the stand-in quote surface: label(t) -> open of bar t, label(t) + 60 s -> its close
        with open(path) as f:
            for r in csv.DictReader(f):
                if r["exchange"] != EXCHANGE[r["tbl"]]:
                    continue
                t = datetime.strptime(r["interval_begin"][:19], "%Y-%m-%d %H:%M:%S")
                k = (SNAP[r["tbl"]], r["symbol"])
                MID.setdefault((k, dt_us(t)), float(r["open"]))
                MID.setdefault((k, dt_us(t) + 60000000), float(r["close"]))
    os.makedirs(a.out_dir)
    with open(os.path.join(a.out_dir, "p6b_trades.csv"), "wb") as f:
        f.write(b"bad\n" if sc == "badsha" else b"ok\n")
    RAN = True
    if sc == "mismatch":
        MISMATCH.append("a fake EXPECT")
    if sc == "return":
        return None
    sys.exit(0)
'''

spec = importlib.util.spec_from_file_location("p6b_real", REAL)
PR = importlib.util.module_from_spec(spec)
spec.loader.exec_module(PR)
MIN = timedelta(minutes=1)
PRODS = {"PF_QQQXUSD": 0.0004, "PF_SPYXUSD": 0.0002, "PF_AAPLXUSD": 0.0003, "PF_TSLAXUSD": None}
TBL, EXCH, GRP, SNAP = "xstock_perp_ohlc_1m", "kraken-futures", "xStock perp", "xstock_perp_ticker_snap"


def path(kind, drift):
    p = [100.0] * 152
    if kind == "break":
        for i in range(21, 152):
            p[i] = 101.0 + drift * 100 * (i - 21)
    elif kind == "late":
        for i in range(81, 152):
            p[i] = 101.0
    return p


def morning(o, kind, drift):
    p = path(kind, drift or 0.0)
    return {o + i * MIN: (p[i], max(p[i], p[i + 1]) + 0.05, min(p[i], p[i + 1]) - 0.05, p[i + 1]) for i in range(151)}


def build(tmp, extra_bar_rows=(), resid_over=None, holes=()):
    rows, bar_rows = [], []
    start = datetime(2026, 10, 1)

    def add(tbl, exch, sym, d, m, basis="source-count-matched", group=GRP):
        o = PR.open_utc(d.date())
        w = PR.walk19a(m, o)
        rows.append({"tbl": tbl, "sym": sym, "date": d.strftime("%Y-%m-%d"), "status": w["status"],
                     "side": str(w.get("side", "")), "signal_t": str(w.get("signal_t", "")), "group": group,
                     "basis": basis})
        for t, (op, h, lo, c) in sorted(m.items()):
            bar_rows.append({"tbl": tbl, "exchange": exch, "symbol": sym, "interval_begin": t.strftime("%Y-%m-%d %H:%M:%S"),
                             "open": repr(op), "high": repr(h), "low": repr(lo), "close": repr(c)})
    for prod, drift in PRODS.items():
        for i in range(40):
            d = start + timedelta(days=i)
            o = PR.open_utc(d.date())   # 14:30Z from Nov 1 (DST end), as the walk reads it
            kind = ("break", "flat", "late")[i % 3] if drift is not None else ("flat", "late")[i % 2]
            add(TBL, EXCH, prod, d, morning(o, kind, drift))
    d = datetime(2026, 12, 3)
    add(TBL, EXCH, "PF_QQQXUSD", d, morning(datetime(2026, 12, 3, 14, 30), "break", 0.0004))
    d = datetime(2026, 11, 20)
    add(TBL, EXCH, "PF_SPYXUSD", d, morning(datetime(2026, 11, 20, 14, 30), "break", 0.0002), basis="unverified-legacy")
    d = datetime(2026, 11, 21)
    add("crypto_spot_ohlc_1m", "kraken", "XBTUSD", d, morning(datetime(2026, 11, 21, 14, 30), "break", 0.0001),
        group="crypto spot")
    for t in range(3):   # an unlisted symbol: outside the 989 and outside every frozen day
        bar_rows.append({"tbl": TBL, "exchange": EXCH, "symbol": "PF_ZZZXUSD",
                         "interval_begin": "2026-10-02 13:3%d:00" % t, "open": "1", "high": "1", "low": "1", "close": "1"})
    for sym in ("PF_QQQXUSD", "PF_SPYXUSD"):
        bar_rows.append({"tbl": TBL, "exchange": "kraken", "symbol": sym, "interval_begin": "2026-10-01 13:30:00",
                         "open": "9", "high": "9", "low": "9", "close": "9"})
    bar_rows += list(extra_bar_rows)
    rr = os.path.join(tmp, "rerun2.csv")
    with open(rr, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    b1, b2 = os.path.join(tmp, "bars1.csv"), os.path.join(tmp, "bars2.csv")
    half = len(bar_rows) // 2
    for p, part in ((b1, bar_rows[:half]), (b2, bar_rows[half:])):
        with open(p, "w", newline="") as f:
            w = csv.DictWriter(f, fieldnames=list(bar_rows[0]), lineterminator="\n")
            w.writeheader()
            w.writerows(part)
    res = {"%s|%s" % (SNAP, p): [0.9, 0.5] for p in PRODS}
    res["crypto_spot_ticker_snap|XBTUSD"] = [0.2, 0.2]
    for k, v in (resid_over or {}).items():
        if v is None:
            res.pop(k)
        else:
            res[k] = v
    rp = os.path.join(tmp, "resid.json")
    with open(rp, "w") as f:
        json.dump(res, f)
    hp = os.path.join(tmp, "holes.json")
    with open(hp, "w") as f:
        json.dump([list(h) for h in holes], f)
    fake = os.path.join(tmp, "fake_p6b.py")
    with open(fake, "w", newline="\n") as f:
        f.write(FAKE)
    return {"rerun2": rr, "bars": [b1, b2], "resid": rp, "holes": hp, "fake": fake, "rows": rows}


def blob(p):
    data = open(p, "rb").read()
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


OK_SHA = hashlib.sha256(b"ok\n").hexdigest()


def run(fx, tmp, scenario="ok", group=GRP, instant="end_of_minute", offset="primary", out=None, expect_blob=None,
        extra_own=(), extra_p6b=()):
    out = out or os.path.join(tmp, "out_%s_%d" % (scenario, len(os.listdir(tmp))))
    cmd = [sys.executable, "-I", "-B", PATH, "--group", group, "--instant", instant, "--offset", offset,
           "--pricing", fx["fake"], "--out-dir", out, "--topic-sha", "0" * 40,
           "--expect-blob", expect_blob or blob(fx["fake"]), "--expect-trades-sha", OK_SHA] + list(extra_own) + [
        "--", "--rerun2", fx["rerun2"], "--resid", fx["resid"], "--holes", fx["holes"], "--scenario", scenario,
        "--bars"] + fx["bars"] + list(extra_p6b)
    env = dict(os.environ, FAKE_REAL_P6B=REAL, PYTHONDONTWRITEBYTECODE="1")
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=900, env=env)
    rec = None
    rp = os.path.join(out, "p7_receipt.json")
    if os.path.exists(rp):
        with open(rp, encoding="utf-8") as f:
            rec = json.load(f)
    return p.returncode, p.stdout + p.stderr, rec, out


def main():
    tmp = tempfile.mkdtemp(prefix="t_p7main_")
    try:
        fx = build(tmp)
        st = Counter((r["status"], r["side"]) for r in fx["rows"] if r["sym"] != "XBTUSD")
        check(st[("event", "1")] == 44, "0 fixture: 42 frozen + the 12-03 and legacy breaks are longs, got %r" % st)

        # 1 happy path
        rc, out, rec, od = run(fx, tmp)
        check(rc == 0 and "P7 MAIN OK" in out, "1 happy: exit %d | %s" % (rc, out[-800:]))
        check(rec is not None, "1 happy: no receipt")
        if rec:
            bc = rec["bar_control"]
            check(bc["outside_989"] == bc["module_skipped"] and bc["outside_989"] > 0,
                  "1 bar control outside-989: %r" % bc)
            check(bc["keys_989"] == 43 and bc["keys_989_differing"] == 0 and bc["keys_kept"] == 161, "1 bar control keys (all 989 incl. the crypto long; kept = 160 days + it): %r" % bc)
            check(rec["population"]["days"] == 160 and rec["population"]["longs"] == 42,
                  "1 population (12-03 and legacy dropped): %r" % rec["population"])
            check(rec["calls"] == 1 and rec["import_set"]["found"] == [], "1 calls/import set: %r" % rec["import_set"])
            check(rec["fill_census"].get("fill:covered", 0) > 0 and rec["resid_suppressed_legs"] == 0,
                  "1 fill census: %r" % rec["fill_census"])
            check(rec["pricing"]["blob"] == blob(fx["fake"]) and rec["p6b"]["trades_sha256"] == OK_SHA,
                  "1 identity: %r %r" % (rec["pricing"], rec["p6b"]))
            check("rule_r2" in rec["grade"] and rec["arm"]["resid_kind"] == "ownfit", "1 grade/arm: %r" % rec["arm"])
            base_cov = rec["fill_census"].get("fill:covered", 0)
        else:
            base_cov = None
        check("MemAvailable at start" in out and "blob %s" % blob(fx["fake"]) in out and OK_SHA in out,
              "1 printed: MemAvailable, the blob beside the trades sha")

        # 2 parse refusals
        rc, out, rec, od = run(fx, tmp, instant="measured")
        check(rc == 2 and "MEASURED is deferred" in out and not os.path.exists(od), "2 measured: %d %s" % (rc, out[-300:]))
        rc, out, rec, od = run(fx, tmp, instant="assumed_p50")
        check(rc == 2 and "xStock spot only" in out and not os.path.exists(od), "2 assumed on perp: %d" % rc)
        rc, out, rec, od = run(fx, tmp, group="crypto spot", offset="sens_m10")
        check(rc == 2 and "xStock perp only" in out, "2 sens_m10 off perp: %d" % rc)
        ex = os.path.join(tmp, "exists")
        os.makedirs(ex)
        rc, out, rec, od = run(fx, tmp, out=ex)
        check(rc == 2 and "already exists" in out, "2 existing out-dir: %d" % rc)
        rc, out, rec, od = run(fx, tmp, extra_p6b=("--out-dir", os.path.join(tmp, "x")))
        check(rc == 2 and "set by this runner" in out, "2 p6b out-dir passed through: %d" % rc)

        # 3 p6b exits
        rc, out, rec, od = run(fx, tmp, scenario="exit3")
        check(rc == 3 and rec is None and "re-raised" in out, "3 exit 3 re-raised: %d %s" % (rc, out[-300:]))
        for sc, txt in (("mismatch", "EXPECT mismatches"), ("badsha", "p6b_trades.csv sha256"),
                        ("return", "returned without exiting")):
            rc, out, rec, od = run(fx, tmp, scenario=sc)
            check(rc == 4 and txt in out and rec is None, "3 %s: %d %s" % (sc, rc, out[-300:]))
        rc, out, rec, od = run(fx, tmp, expect_blob="f" * 40)
        check(rc == 4 and "is not the expected" in out and rec is None, "3 wrong blob: %d" % rc)

        # 4 bar control
        for sc, txt in (("perturb989", "carry different bars"), ("drop989", "989 key sets differ"),
                        ("skipped_off", "rows outside the 989"), ("foreign_off", "foreign-exchange census"),
                        ("dupes_off", "989 duplicates/conflicts")):
            rc, out, rec, od = run(fx, tmp, scenario=sc)
            check(rc == 4 and txt in out, "4 %s: %d %s" % (sc, rc, out[-300:]))
        tsla = {"tbl": TBL, "exchange": EXCH, "symbol": "PF_TSLAXUSD", "interval_begin": "2026-10-01 13:35:00",
                "open": "100.0", "high": "100.05", "low": "99.95", "close": "100.0"}
        sub = os.path.join(tmp, "dup_diff")
        os.makedirs(sub)
        fd = build(sub, extra_bar_rows=[dict(tsla, close="100.5")])
        rc, out, rec, od = run(fd, sub)
        check(rc == 4 and "differing duplicate" in out, "4 differing duplicate on a widened key: %d %s" % (rc, out[-300:]))
        sub = os.path.join(tmp, "dup_same")
        os.makedirs(sub)
        fs = build(sub, extra_bar_rows=[tsla])
        rc, out, rec, od = run(fs, sub)
        check(rc == 0 and rec and rec["bar_control"]["dupes_wide"] == 1,
              "4 identical duplicate on a widened key passes and is counted: %d %s" % (rc, out[-300:]))

        # 5 residuals
        sub = os.path.join(tmp, "noresid")
        os.makedirs(sub)
        fn = build(sub, resid_over={"%s|PF_TSLAXUSD" % SNAP: None})
        rc, out, rec, od = run(fn, sub)
        check(rc == 4 and "no residual row" in out and "PF_TSLAXUSD" in out and "resid_gate" not in out,
              "5 missing residual refuses: %d %s" % (rc, out[-300:]))
        sub = os.path.join(tmp, "gate")
        os.makedirs(sub)
        o4 = datetime(2026, 10, 4, 13, 30)    # SPY's second break morning: its entry leg is uncovered
        hole = (SNAP, "PF_SPYXUSD", PR.dt_us(o4 + 21 * MIN))
        fg = build(sub, resid_over={"%s|PF_SPYXUSD" % SNAP: [0.9, 1.5]}, holes=[hole])
        rc, out, rec, od = run(fg, sub)
        check(rc == 0 and rec is not None, "5 gate run: %d %s" % (rc, out[-400:]))
        if rec:
            check(rec["resid_exclusions"] == [[SNAP, "PF_SPYXUSD", 1.5, "ownfit"]],
                  "5 exclusion named with value and kind: %r" % rec["resid_exclusions"])
            check(rec["resid_suppressed_legs"] > 0, "5 suppressed legs counted")
            check(rec["fill_census"].get("fill:uncovered", 0) >= 1, "5 the hole is censused as uncovered")
            check("exclusions (ownfit, > 1.0 bps), named before the walk: [('%s', 'PF_SPYXUSD', 1.5)]" % SNAP in out,
                  "5 exclusions printed before the walk")
        sub = os.path.join(tmp, "gate_nohole")
        os.makedirs(sub)
        fg2 = build(sub, resid_over={"%s|PF_SPYXUSD" % SNAP: [0.9, 1.5]})
        rc, out, rec, od = run(fg2, sub)
        if rec and base_cov is not None:
            check(rec["fill_census"].get("fill:covered") == base_cov,
                  "5 the gate never runs ahead of the lookup: covered %r vs ungated %r"
                  % (rec["fill_census"].get("fill:covered"), base_cov))
        else:
            check(False, "5 gate (no hole) run: %d %s" % (rc, out[-300:]))
        rc, out, rec, od = run(fg2, sub, offset="sens_m10")
        check(rc == 0 and rec and rec["resid_exclusions"] == [] and rec["arm"]["resid_kind"] == "class",
              "5 the -10 s arm reads the class residual: %d %s" % (rc, (rec or {}).get("resid_exclusions")))

        # 6 population
        rc, out, rec, od = run(fx, tmp, scenario="pop_short")
        check(rc == 4 and "population" in out, "6 population: %d %s" % (rc, out[-300:]))

        # 7 import set
        rc, out, rec, od = run(fx, tmp, scenario="socket")
        check(rc == 5 and "import set" in out and rec is None, "7 import set: %d %s" % (rc, out[-300:]))

        # 8 fill unit
        spec2 = importlib.util.spec_from_file_location("p7_main_ut", PATH)
        M = importlib.util.module_from_spec(spec2)
        spec2.loader.exec_module(M)

        class Stub:
            XPERP, XPERP_CLASS, OFFSET = PR.XPERP, PR.XPERP_CLASS, PR.OFFSET
            seen = []

            def lookup(self, k, d, off):
                self.seen.append((k, off))
                if d == 0:
                    return {"status": "outside_extraction"}, None, None
                return {"status": "covered"}, 99.0, 101.0
        s = Stub()
        cen = Counter()
        f = M.make_fill(s, "primary", cen, {})
        check(f((SNAP, "PF_QQQXUSD"), 5, "ask") == 101.0 and f((SNAP, "PF_QQQXUSD"), 5, "bid") == 99.0,
              "8 ask in, bid out")
        check(f(("crypto_spot_ticker_snap", "XBTUSD"), 0, "ask") is None and cen["fill:outside_extraction"] == 1,
              "8 uncovered is None and censused")
        fm = M.make_fill(s, "sens_m10", cen, {})
        fm((SNAP, "PF_QQQXUSD"), 5, "ask")
        fm(("xstock_spot_ticker_snap", "AAPLx"), 5, "ask")
        check(s.seen == [((SNAP, "PF_QQQXUSD"), PR.XPERP["PF_QQQXUSD"])] * 2 + [
            (("crypto_spot_ticker_snap", "XBTUSD"), PR.OFFSET["crypto_spot_ticker_snap"]),
            ((SNAP, "PF_QQQXUSD"), PR.XPERP_CLASS), (("xstock_spot_ticker_snap", "AAPLx"), 900)],
              "8 offsets per snap and arm: %r" % s.seen)
        try:
            f((SNAP, "PF_QQQXUSD"), 5, "mid")
            check(False, "8 a bad side must raise")
        except ValueError:
            pass
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    for x in FAILS:
        print("FAIL " + x)
    print("test_p7_main: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
    return 0 if not FAILS else 3


if __name__ == "__main__":
    sys.exit(main())
