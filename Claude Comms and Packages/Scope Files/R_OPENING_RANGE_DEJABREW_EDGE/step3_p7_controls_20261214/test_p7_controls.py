#!/usr/bin/env python3
"""Tests for p7_controls.py. Synthetic bars and quotes only; no staging read. Exit 0 = PASS, 3 = FAIL.
Run: python test_p7_controls.py [path/to/p7_controls.py]   (the mutation harness points it at a mutant; the mutant's
folder carries copies of p7_resample.py and p7_builders.py, and pricing is always the real p6b_price)

Fixture: one group, three products, 40 mornings each, three morning kinds by index i % 3 -
  0 BREAK      flat 100 through o+20, a close above the range at o+20 (entry o+21 at 101), then a per-product drift;
  1 FLAT       flat all morning (honest no-break and placebo no-break);
  2 LATE       flat through o+79, a break at o+80 (honest no-break, placebo event, placebo entry o+81).
The quote at instant label(t) is the open of bar t (bid = mid - h, ask = mid + h), so a rung-2 price can be computed by
hand; one product leaves one instant uncovered.

 1 OFFSETS FROZEN FROM THE RULE SIDE: each product's control offsets are exactly its rule entry offsets; a product whose
   rule never fires gets no control (positive control: that product does have no-break mornings).
 2 CONTROLS ONLY ON NO-BREAK MORNINGS, never on a rule morning of that product; count = no-break mornings x offsets.
 3 RUNG-2 INSTANTS (AMD-5): every rule entry is asked for at label(entry bar), every A exit at label(A exit bar) + 60 s;
   the D3 open plant at label(signal bar). The rung-2 return equals the hand value.
 4 UNCOVERED is None, never 0, and is counted by the cell table.
 5 PLACEBO: offsets measured from o+60; its controls sit on placebo no-break mornings, walked from o+60.
 6 PLANT: +PLANT on PF_QQQXUSD only; the product check passes, other products move 0, the group check passes; positive
   controls: a plant on the wrong product, and an extra +1e-4 on one trade, each FAIL.
 7 END TO END: grade_group returns every §3 row; the drift fixture makes the rule's incremental positive and the
   control flat; D3's primary gate PASSes when the open plant gains, and stops the read-out when the plant gains
   nothing (positive control on the gate).
"""
import importlib.util
import os
import sys
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "p7_controls.py")
REAL_PRICING = os.path.join(os.path.dirname(HERE), "step3_p6b_pricing_20261214", "p6b_price.py")
spec = importlib.util.spec_from_file_location("p7_controls", PATH)
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)
C.B._P = C.B.load_pricing(REAL_PRICING)
R = C.R

FAILS = []


def check(ok, msg):
    if not ok:
        FAILS.append(msg)


def _crash(tp, val, tb):
    import traceback
    traceback.print_exception(tp, val, tb)
    for f in FAILS:
        print("FAIL " + f)
    print("test_p7_controls: FAIL (crashed after %d failure(s))" % len(FAILS))
    sys.exit(3)


sys.excepthook = _crash

H = 0.01
MIN = timedelta(minutes=1)
PRODS = {"PF_QQQXUSD": 0.0004, "PF_SPYXUSD": 0.0002, "PF_AAPLXUSD": 0.0003}
NEVER = "PF_TSLAXUSD"   # flat and late mornings only: no rule event, ever


def path(kind, drift):
    """p(i) for i in 0..151; bar i = (p(i), max+0.05, min-0.05, p(i+1))."""
    p = [100.0] * 152
    if kind == "break":
        for i in range(21, 152):
            p[i] = 101.0 + drift * 100 * (i - 21)
    elif kind == "late":
        for i in range(81, 152):
            p[i] = 101.0
    return p


def bars(o, kind, drift, open_jump=0.0):
    p = path(kind, drift)
    m = {}
    for i in range(151):
        op, cl = p[i], p[i + 1]
        if kind == "break" and i == 20:
            op = 100.0 - open_jump      # the signal bar's own open: the D3 plant buys here
        m[o + i * MIN] = (op, max(op, cl) + 0.05, min(op, cl) - 0.05, cl)
    return m


def make_days(open_jump=0.0):
    days = []
    start = datetime(2026, 10, 1)
    for prod, drift in list(PRODS.items()) + [(NEVER, 0.0)]:
        for i in range(40):
            d = start + timedelta(days=i)
            o = datetime(d.year, d.month, d.day, 13, 30)
            kind = ("break", "flat", "late")[i % 3] if prod != NEVER else ("flat", "late")[i % 2]
            days.append({"product": prod, "date": d.strftime("%Y-%m-%d"), "bars": bars(o, kind, drift, open_jump),
                         "o": o, "key": ("xstock_perp_ticker_snap", prod), "kind": kind})
    return days


DAYS = make_days()
BY_KEY = {}
for _d in DAYS:
    for _t, (_op, _h, _l, _c) in _d["bars"].items():
        BY_KEY[(_d["key"], C.dt_us(_t))] = _op
UNCOVERED = (("xstock_perp_ticker_snap", "PF_SPYXUSD"), C.dt_us(datetime(2026, 10, 4, 13, 51)))
CALLS = []


def fill(key, u, side):
    CALLS.append((key, u, side))
    if (key, u) == UNCOVERED:
        return None
    mid = BY_KEY.get((key, u))
    if mid is None:
        return None
    return mid + H if side == "ask" else mid - H


A = C.build_group(DAYS, fill)

# 1 offsets frozen from the rule side
check(A["offsets"] == {p: [21] for p in PRODS}, "1 offsets: control offsets are not the rule's %r" % A["offsets"])
check(NEVER not in A["offsets"] and not any(c[0] == NEVER for _, c, _ in A["ctl"]),
      "1 offsets: a product whose rule never fired got controls")
check(sum(1 for d in DAYS if d["product"] == NEVER) == 40, "1 offsets: positive control, the never-firing product has mornings")

# 2 controls only on no-break mornings, never on a rule morning
rule_days = {(c[0], d) for d, c, _ in A["rule"]}
ctl_days = {(c[0], d) for d, c, _ in A["ctl"]}
check(not (rule_days & ctl_days), "2 controls: a control sits on a rule morning of its product")
nb = sum(1 for d in DAYS if d["product"] in PRODS and d["kind"] != "break")
check(len(A["ctl"]) == nb * 1, "2 controls: %d controls, expected %d (no-break mornings x 1 offset)" % (len(A["ctl"]), nb))
check(len(A["rule"]) == sum(1 for d in DAYS if d["kind"] == "break"), "2 controls: rule count")

# 3 rung-2 instants and the hand value
d0 = next(d for d in DAYS if d["product"] == "PF_QQQXUSD" and d["kind"] == "break")
o = d0["o"]
k0 = d0["key"]
want_entry = (k0, C.dt_us(o + 21 * MIN), "ask")
want_exit = (k0, C.dt_us(o + 30 * MIN) + C.MIN_US, "bid")
want_open = (k0, C.dt_us(o + 20 * MIN), "ask")
check(want_entry in CALLS and want_exit in CALLS, "3 instants: rule not priced at label(entry) and label(A exit)+60 s")
check(want_open in CALLS, "3 instants: the D3 open plant not priced at label(signal bar)")
p0 = path("break", PRODS["PF_QQQXUSD"])
hand = (p0[31] - H) / (p0[21] + H) - 1
got = next(v for d, c, v in A["rule"] if d == d0["date"] and c[0] == "PF_QQQXUSD")
check(abs(got - hand) < 1e-12, "3 instants: rung-2 return %r != hand %r" % (got, hand))
hand_open = (p0[31] - H) / (100.0 + H) - 1
got_d3 = next(v for d, v in A["d3_r2"] if d == d0["date"])
check(abs(got_d3 - (hand_open - hand)) < 1e-12, "3 instants: D3 rung-2 paired difference %r" % got_d3)
check(abs(hand_open - hand) > 1e-6, "3 instants: positive control, the open plant equals the honest entry")

# 4 uncovered is None and counted
unc = [v for d, c, v in A["rule"] if d == "2026-10-04" and c[0] == "PF_SPYXUSD"]
check(unc == [None], "4 uncovered: the uncovered entry is %r, not None" % unc)
ct = R.cell_tables(A["rule"], R.calendar(C.flat(A["rule"])))
check(ct["uncovered"] == 1, "4 uncovered: the cell table counted %r uncovered" % ct["uncovered"])

# 5 placebo
KIND = {(d["product"], d["date"]): d["kind"] for d in DAYS}
late_cells = {c[1] for d, c, _ in A["plc"] if KIND[(c[0], d)] == "late"}
check(late_cells == {21}, "5 placebo: a late break (entry o+81) is not offset 21 from o+60 %r" % late_cells)
check(all(21 in v for v in A["placebo_offsets"].values()) and len(A["placebo_offsets"]) == 4,
      "5 placebo: placebo offsets %r" % A["placebo_offsets"])
plc_days = {(c[0], d) for d, c, _ in A["plc"]}
pctl_days = {(c[0], d) for d, c, _ in A["plc_ctl"]}
check(plc_days and not (plc_days & pctl_days), "5 placebo: a comparator control sits on a placebo morning")
d1 = next(d for d in DAYS if d["product"] == "PF_QQQXUSD" and d["kind"] == "flat")
check((d1["key"], C.dt_us(d1["o"] + 81 * MIN), "ask") in CALLS,
      "5 placebo: a placebo control was not entered at o+60+21")
check(pctl_days and all(KIND[x] == "flat" for x in pctl_days),
      "5 placebo: a placebo comparator control on a placebo event morning")

# 6 plant
cal = R.calendar(C.flat(A["rule"]))
dl = R.circular_draws(len(cal), R.group_rng("t6"), draws=500)
pc = C._plant_checks(A["rule"], cal, dl)
check(pc["verdict"] == "PASS", "6 plant: %r" % pc["failures"][:3])
wrong = C.plant(A["rule"], product="PF_SPYXUSD")
moved = [(d, c, v) for (d, c, v), (_, _, w) in zip(A["rule"], wrong) if v != w]
check(moved and all(c[0] == "PF_SPYXUSD" for _, c, _ in moved), "6 plant: plant() moved another product")
saved = C.plant
C.plant = lambda t, product=C.PLANT_PRODUCT, amount=R.PLANT: saved(t, "PF_SPYXUSD", amount)
check(C._plant_checks(A["rule"], cal, dl)["verdict"] == "FAIL", "6 plant: positive control, a wrong-product plant passed")
C.plant = lambda t, product=C.PLANT_PRODUCT, amount=R.PLANT: [
    (d, c, (v + 1e-4 if (d, c[0]) == (d0["date"], "PF_QQQXUSD") else v)) for d, c, v in saved(t, product, amount)]
check(C._plant_checks(A["rule"], cal, dl)["verdict"] == "FAIL", "6 plant: positive control, an extra +1e-4 passed")
C.plant = lambda t, product=C.PLANT_PRODUCT, amount=R.PLANT: [
    (d, c, (v + 1e-4 if (d, c[0]) == (d0["date"], "PF_SPYXUSD") and v is not None else v))
    for d, c, v in saved(t, product, amount)]
f6 = C._plant_checks(A["rule"], cal, dl)
check(f6["verdict"] == "FAIL" and any(x.startswith("PF_SPYXUSD") for x in f6["failures"]),
      "6 plant: positive control, another product that moved passed")
C.plant = saved
dflt = C.plant(A["rule"])
check({c[0] for (d, c, v), (_, _, w) in zip(A["rule"], dflt) if v != w} == {"PF_QQQXUSD"},
      "6 plant: the default plant is not on PF_QQQXUSD alone")

# 7 end to end
G = C.grade_group("xStock perp", A, draws=1000)
for key in ("receipt", "rule_r2", "rule_r1", "d3", "plant", "timing", "placebo", "readout_stops", "d3_gap_diagnostic"):
    check(key in G, "7 e2e: grade_group has no %r" % key)
inc = G["timing"].get("incremental", {})
check(inc.get("status") == "graded" and inc.get("lo", -1) > 0, "7 e2e: incremental not graded positive %r" % inc.get("status"))
check(G["timing"]["verdict"]["verdict"] == "PASS", "7 e2e: a flat control is not a timing PASS %r" % G["timing"]["verdict"])
check(G["plant"]["verdict"] == "PASS", "7 e2e: plant %r" % G["plant"]["failures"][:2])
check(G["d3"]["primary"] and G["d3"]["rung2"]["verdict"] == "PASS" and G["d3"]["rung1"]["verdict"] == "PASS"
      and not G["readout_stops"], "7 e2e: D3 primary gate did not PASS on a gaining plant %r" % ((
          G["d3"]["rung1"]["verdict"], G["d3"]["rung2"]["verdict"]),))
A0 = C.build_group(make_days(open_jump=-1.0), fill)   # the signal bar opens AT the honest entry: the plant gains 0
G0 = C.grade_group("xStock perp", A0, draws=1000)
check(G0["d3"]["readout_stops"] and G0["readout_stops"], "7 e2e: a zero-gain plant did not stop the read-out")
G1 = C.grade_group("xStock spot", A0, draws=1000)
check(not G1["d3"]["primary"] and not G1["d3"]["readout_stops"], "7 e2e: a non-primary group stopped the read-out")

A2 = dict(A, d3_r1=[(d, 0.0) for d, _ in A["d3_r1"]])
check(C.grade_group("xStock perp", A2, draws=1000)["d3"]["readout_stops"],
      "7 e2e: a rung-1 failure alone did not stop the read-out")
savedp = C._plant_checks
C._plant_checks = lambda *a_, **k_: {"verdict": "FAIL", "failures": ["forced"], "group_predicted": None}
check(C.grade_group("xStock perp", A, draws=1000)["readout_stops"], "7 e2e: a failed plant did not stop the read-out")
C._plant_checks = savedp
pcells = {c for _, c, v in A["plc"] if v is not None}
qcells = {c for _, c, v in A["plc_ctl"] if v is not None}
check(G["placebo"]["comparator"].get("matched_cells") == len(pcells & qcells) and len(pcells & qcells) > 3,
      "7 e2e: the placebo comparator is not built from the placebo's own cells and controls %r" % (
          G["placebo"]["comparator"].get("matched_cells"),))

# 8 availability arms (Langston 1585525707352838185 clause 3): xStock spot's MEASURED and ASSUMED arms are expressible;
# their exit is tied to the resolved entry; a missing arrival is uncovered, never moved to a label; D3's rung-2 plant is
# NOT_DEFINED under them; the primary group refuses them; every graded group carries riders (a)-(e)
VB = 37_000_000
MISSING = (k0, C.dt_us(o + 21 * MIN))


def visible_by(key, t):
    return None if (key, C.dt_us(t)) == MISSING else C.dt_us(t) + VB


def fill_floor(key, u, side):
    CALLS.append((key, u, side))
    mid = BY_KEY.get((key, u - u % C.MIN_US))
    return None if mid is None else (mid + H if side == "ask" else mid - H)


CALLS.clear()
AM = C.build_group(DAYS, fill_floor, C.measured_instants(visible_by))
calls_m = set(CALLS)
check([v for d, c, v in AM["rule"] if d == d0["date"] and c[0] == "PF_QQQXUSD"] == [None],
      "8 measured: a missing visible_by was not uncovered")
d1b = [d for d in DAYS if d["product"] == "PF_QQQXUSD" and d["kind"] == "break"][1]
e1 = C.dt_us(d1b["o"] + 21 * MIN) + VB
check((d1b["key"], e1, "ask") in calls_m and (d1b["key"], e1 + 10 * C.MIN_US, "bid") in calls_m,
      "8 measured: rule not priced at the first visible_by and that instant + 10 min")
f1 = next(d for d in DAYS if d["product"] == "PF_QQQXUSD" and d["kind"] == "flat")
check((f1["key"], C.dt_us(f1["o"] + 21 * MIN) + VB, "ask") in calls_m,
      "8 measured: a control was not priced at its own first visible_by")
check(AM["arm"] == "availability MEASURED" and len(AM["d3_r2"]) == len(AM["rule"]),
      "8 measured: arm %r, d3_r2 %d" % (AM["arm"], len(AM["d3_r2"])))
GA = C.grade_group("xStock spot", AM, draws=500)
check(GA["d3"]["rung2"]["verdict"] not in ("NOT_DEFINED", "UNGRADEABLE") and GA["d3"]["diagnostic"]
      and not GA["d3"]["readout_stops"],
      "8 measured: D3 rung 2 under an availability arm %r" % GA["d3"]["rung2"]["verdict"])
check(G["d3"]["diagnostic"] is False, "8 diagnostic: the end-of-minute D3 is marked diagnostic")
check(G1["d3"]["diagnostic"] is True, "8 diagnostic: a non-primary end-of-minute D3 is not marked diagnostic")
check(AM["census"].get("d3_r2:honest_uncovered") == 1 and AM["census"].get("d3_r2:plant_no_arrival", 0) == 0
      and AM["census"].get("d3_r2:plant_unpriced", 0) == 0,
      "8 coverage: measured census %r" % {k: v for k, v in AM["census"].items() if k.startswith("d3_r2")})
# D3 under the measured arm (Langston 1585529130634448978): plant at the SIGNAL bar's first visible_by, exit at the
# honest A exit; the hand value is the entry-price difference on a common exit
s1 = C.dt_us(d1b["o"] + 20 * MIN) + VB
check((d1b["key"], s1, "ask") in calls_m and (d1b["key"], C.dt_us(d1b["o"] + 20 * MIN), "ask") not in calls_m,
      "8 measured D3: plant not at the signal bar's first visible_by")
hand_m = []
for _prod in PRODS:   # DAYS is product-major, so one date's D3 values arrive in PRODS order
    _p = path("break", PRODS[_prod])
    hand_m.append((_p[31] - H) / (100.0 + H) - (_p[31] - H) / (_p[21] + H))
got_m = [v for d, v in AM["d3_r2"] if d == d1b["date"]]
check(len(got_m) == 3 and all(v is not None and abs(v - h) < 1e-12 for v, h in zip(got_m, hand_m)),
      "8 measured D3: paired value %r != hand %r" % (got_m, hand_m))
check(sum(1 for d, v in AM["d3_r2"] if d == d0["date"] and v is None) == 1,
      "8 measured D3: the missing honest arrival did not leave its D3 uncovered")
check(AM["census"].get("d3_r2:plant_after_honest", 0) == 0, "8 order: positive control, a monotone feed refused a plant")
# (i) an inverted pair: the signal bar's visible_by lands AFTER the entry bar's -> uncovered, censused, never 0
INV = (d1b["key"], C.dt_us(d1b["o"] + 20 * MIN))


def vb_inverted(key, t):
    u = C.dt_us(t)
    return C.dt_us(t + MIN) + VB + 1 if (key, u) == INV else u + VB


AI = C.build_group(DAYS, fill_floor, C.measured_instants(vb_inverted))
inv = [v for d, v in AI["d3_r2"] if d == d1b["date"]]
check(AI["census"].get("d3_r2:plant_after_honest") == 1 and sum(1 for v in inv if v is None) == 1,
      "8 order: a plant after the honest entry was graded (census %r, d1b %r)"
      % (AI["census"].get("d3_r2:plant_after_honest"), inv))
# (iv) no arrival for the signal bar -> uncovered, never the label
NOSIG = INV


def vb_nosig(key, t):
    return None if (key, C.dt_us(t)) == NOSIG else C.dt_us(t) + VB


CALLS.clear()
AN = C.build_group(DAYS, fill_floor, C.measured_instants(vb_nosig))
nos = [v for d, v in AN["d3_r2"] if d == d1b["date"]]
check(sum(1 for v in nos if v is None) == 1 and (d1b["key"], C.dt_us(d1b["o"] + 20 * MIN), "ask") not in set(CALLS),
      "8 measured D3: a missing signal-bar arrival fell back to the label (d1b %r)" % (nos,))
check(AN["census"].get("d3_r2:plant_no_arrival") == 1, "8 coverage: a missing signal-bar arrival is not censused")


def fill_noplant(key, u, side):
    return None if (key, u, side) == (d1b["key"], s1, "ask") else fill_floor(key, u, side)


AU = C.build_group(DAYS, fill_noplant, C.measured_instants(visible_by))
check(AU["census"].get("d3_r2:plant_unpriced") == 1 and sum(1 for d, v in AU["d3_r2"] if d == d1b["date"] and v is None) == 1,
      "8 coverage: an unquoted plant instant is not censused")
# the gate is measured, not trusted (Langston 1585533225370132542): a self-declared gate arm off the 19a-matched column
liar = C.assumed_instants(904.5)
liar.gate = True
AL = C.build_group(DAYS, fill_floor, liar)
nlegs = sum(len(AL[k]) for k in ("rule", "ctl", "plc", "plc_ctl"))
try:
    C.grade_group("xStock perp", AL, draws=500)
    liar_ok = False
except ValueError:
    liar_ok = True
check(liar_ok and AL["census"].get("gate:instant_mismatch") == nlegs > 0,
      "8 gate: a self-declared gate arm graded the primary group (mismatch %r of %d legs)"
      % (AL["census"].get("gate:instant_mismatch"), nlegs))


def eom_wrap(key, entry_t, a_exit_t):
    return C.end_of_minute(key, entry_t, a_exit_t)


eom_wrap.arm, eom_wrap.gate, eom_wrap.signal_plant = "wrapped end of minute", True, C.end_of_minute.signal_plant
AW = C.build_group(DAYS, fill, eom_wrap)
check(AW["census"].get("gate:plant_mismatch", 0) == 0,
      "8 gate plant: positive control, a true end-of-minute plant was censused as a mismatch")
# Langston 1585546017468583978: each gate count carries its population, so a clean zero is not the bytes of a run that
# checked nothing. Every priced leg and every placed plant of a gate arm is counted; a non-gate arm carries neither key
wlegs = sum(len(AW[k]) for k in ("rule", "ctl", "plc", "plc_ctl"))
check(AW["census"].get("gate:legs_checked") == wlegs > 0,
      "8 gate population: legs_checked %r is not every priced leg %r" % (AW["census"].get("gate:legs_checked"), wlegs))
check(AW["census"].get("gate:plants_checked") == len(AW["rule"]) > 0,
      "8 gate population: plants_checked %r is not every placed plant %r"
      % (AW["census"].get("gate:plants_checked"), len(AW["rule"])))
# Langston 1585540358241001473: the plant is fenced too. A gate arm with honest legs but a plant shifted 10 min BACKWARD
# (the look-ahead direction, which the order guard cannot see) is refused, every plant censused, no leg mismatch


def cheat(key, entry_t, a_exit_t):
    return C.end_of_minute(key, entry_t, a_exit_t)


cheat.arm, cheat.gate = "end of minute, plant shifted back", True
cheat.signal_plant = lambda key, signal_t, honest: (C.dt_us(signal_t) - 10 * C.MIN_US, honest[1])
AC = C.build_group(DAYS, fill, cheat)
try:
    C.grade_group("xStock perp", AC, draws=500)
    cheat_ok = False
except ValueError:
    cheat_ok = True
check(cheat_ok and AC["census"].get("gate:plant_mismatch") == len(AC["rule"]) > 0
      and AC["census"].get("gate:instant_mismatch", 0) == 0,
      "8 gate plant: a backward-shifted plant graded the primary group (plant %r, legs %r)"
      % (AC["census"].get("gate:plant_mismatch"), AC["census"].get("gate:instant_mismatch", 0)))
check(AW["census"].get("gate:instant_mismatch", 0) == 0 and C.grade_group("xStock perp", AW, draws=500)["d3"]["primary"],
      "8 gate: positive control, a true end-of-minute wrapper was refused the gate")
# (ii) capability, not identity: an instant rule without signal_plant reports NOT_DEFINED and cannot carry the gate


def bare(key, entry_t, a_exit_t):
    return C.end_of_minute(key, entry_t, a_exit_t)


bare.arm = "bare wrapper"
AB = C.build_group(DAYS, fill, bare)
GB = C.grade_group("xStock spot", AB, draws=500)
check(GB["d3"]["rung2"]["verdict"] == "NOT_DEFINED" and AB["d3_r2"] == [],
      "8 capability: bare: D3 rung 2 %r" % GB["d3"]["rung2"]["verdict"])
try:
    C.grade_group("xStock perp", AB, draws=500)
    bare_ok = False
except ValueError:
    bare_ok = True
check(bare_ok, "8 capability: the primary group graded an arm not marked as the gate arm")
try:
    C.grade_group("xStock perp", AM, draws=500)
    primary_ok = False
except ValueError:
    primary_ok = True
check(primary_ok, "8 primary: the primary group graded an availability arm")
check(set(GA.get("riders", {})) == set("abcde") and "3,227" in GA["riders"]["a"] and set(G.get("riders", {})) == set("abcde"),
      "8 riders: a graded group does not carry riders (a)-(e)")
CALLS.clear()
AS = C.build_group(DAYS, fill_floor, C.assumed_instants(904.5))
e0 = C.dt_us(o + 21 * MIN) + 904_500_000
check((k0, e0, "ask") in CALLS and (k0, e0 + 10 * C.MIN_US, "bid") in CALLS and AS["arm"].startswith("availability ASSUMED"),
      "8 assumed: rule not priced at label + 904.5 s and that instant + 10 min")
check((k0, C.dt_us(o + 20 * MIN) + 904_500_000, "ask") in CALLS and len(AS["d3_r2"]) == len(AS["rule"]),
      "8 assumed D3: plant not at the signal bar's label + 904.5 s")
check("gate:legs_checked" not in AS["census"] and "gate:plants_checked" not in AS["census"],
      "8 gate population: a non-gate arm carried a gate count")

for f in FAILS:
    print("FAIL " + f)
print("test_p7_controls: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
sys.exit(0 if not FAILS else 3)
