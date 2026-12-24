#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE P7b - the controls runner (P7_NOTES §2, §3, §9.1; pre-audit 19c-AMD-5, AMD-6).

Builds every arm of one pooled group from injected bars and an injected rung-2 fill, grades the arms with p7_resample on
ONE calendar and ONE set of draws per group, and fills the §3 table. Nothing runs at import and nothing is read here: the
staging run wires the real loaders (p6b_price's quote lookup, the P7a quotes) in a later main(); the tests drive it with
synthetic bars and quotes. Exploratory (KD-216).

Inputs
  days   every frozen discovery product-day of the group (the P7_NOTES §0 filter is the caller's), each a dict
         {product, date 'YYYY-MM-DD', bars {minute: (open, high, low, close)}, o (= p6b_price.open_utc), key}.
  fill   fill(key, instant_us, side) -> price or None. side 'ask' for an entry, 'bid' for an exit; None = uncovered
         (never entered as 0). The offset arm is bound inside the fill, so one run = one offset arm, never pooled.

Rung-2 instants (AMD-5, the 19a-matched column, all groups): entry at the open of the entry bar = label(entry bar);
A exit at the close of the A exit bar = label(A exit bar) + 60 s. The same two instants price the rule, the controls and
the placebo. D3's graded plant enters at the signal bar's OPEN = label(signal bar), same A exit; the frozen close plant
coincides with the honest entry at rung 2 (AMD-6 D3), so it is reported only as the rung-1 gap diagnostic.

The arms (all A, the graded leg)
  rule      walk19a longs; cell = (product, entry offset in minutes from o).
  control   (4a) on each no-break morning of a product, a long at the open of o+mm for every offset mm the RULE used on
            that product (frozen from the rule side in a first pass, before any control is priced; AMD-6 D4).
  placebo   (4b) walk19a one hour later; its comparator: controls on the placebo's own no-break mornings at the
            placebo's own offsets, walked from o+60 (range o+60..74, B to o+149).
  D3        paired per opportunity: signal-open plant minus honest, same A exit, rung 1 and rung 2.
  plant     (2) +PLANT on every covered A return of PLANT_PRODUCT, rung 1 and rung 2, same draws.
"""
import importlib.util
import os
from collections import Counter, defaultdict
from datetime import timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
MIN_US = 60_000_000
PLANT_PRODUCT = "PF_QQQXUSD"          # P7_NOTES §2(2), ruled D6
PRIMARY_GROUP = "xStock perp"          # AMD-6 D3: the primary look-ahead gate
PLACEBO_SHIFT = timedelta(minutes=60)


def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


R = _load("p7_resample")
B = _load("p7_builders")


def dt_us(t):
    return B.pricing().dt_us(t)


def offset_min(t, o):
    return int((t - o).total_seconds() // 60)


def price_a(fill, key, entry_t, a_exit_t, entry_instant=None):
    """Rung-2 A return, ask in at label(entry bar) (or entry_instant), bid out at label(A exit bar) + 60 s."""
    e = fill(key, dt_us(entry_t) if entry_instant is None else entry_instant, "ask")
    x = fill(key, dt_us(a_exit_t) + MIN_US, "bid")
    if e is None or x is None:
        return None
    return x / e - 1


def build_group(days, fill):
    """Every arm of one group. Two passes: the rule and the placebo first (their offsets are frozen there), then the
    controls on the no-break mornings, priced at those frozen offsets only."""
    a = {k: [] for k in ("rule", "rule_r1", "ctl", "plc", "plc_ctl", "d3_r1", "d3_r2", "gap")}
    census = Counter()
    offsets, plc_offsets = defaultdict(set), defaultdict(set)
    nobreak, plc_nobreak = [], []
    for d in days:
        p, ds, m, o, k = d["product"], d["date"], d["bars"], d["o"], d["key"]
        w = B.pricing().walk19a(m, o)
        st = w.get("status")
        census["rule:" + st] += 1
        if st == "no_event":
            nobreak.append(d)
        elif st == "event" and w["side"] != 1:
            census["rule:short_break"] += 1
        elif st == "event":
            mm = offset_min(w["entry_t"], o)
            offsets[p].add(mm)
            cell = (p, mm)
            r2 = price_a(fill, k, w["entry_t"], w["a_exit_t"])
            a["rule"].append((ds, cell, r2))
            a["rule_r1"].append((ds, cell, w["a_gross"]))
            la = B.lookahead(m, o)
            a["d3_r1"].append((ds, la["paired_open_minus_honest"]))
            a["gap"].append((ds, la["gap_close_to_next_open"]))
            r2_open = price_a(fill, k, w["entry_t"], w["a_exit_t"], entry_instant=dt_us(w["signal_t"]))
            a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2_open - r2))
        pw = B.placebo(m, o)
        pst = pw.get("status")
        census["placebo:" + pst] += 1
        if pst == "no_event":
            plc_nobreak.append(d)
        elif pst == "event" and pw["side"] == 1:
            mm = offset_min(pw["entry_t"], o + PLACEBO_SHIFT)
            plc_offsets[p].add(mm)
            a["plc"].append((ds, (p, mm), price_a(fill, k, pw["entry_t"], pw["a_exit_t"])))
        elif pst == "event":
            census["placebo:short_break"] += 1
    for arm, mornings, offs, shift in (("ctl", nobreak, offsets, timedelta(0)),
                                       ("plc_ctl", plc_nobreak, plc_offsets, PLACEBO_SHIFT)):
        for d in mornings:
            for mm in sorted(offs.get(d["product"], ())):
                c = B.control_walk(d["bars"], d["o"] + shift, mm)
                if c["status"] != "entry":
                    census["%s:%s" % (arm, c["status"])] += 1
                    continue
                a[arm].append((d["date"], (d["product"], mm), price_a(fill, d["key"], c["entry_t"], c["a_exit_t"])))
    a["census"] = census
    a["offsets"] = {p: sorted(v) for p, v in offsets.items()}
    a["placebo_offsets"] = {p: sorted(v) for p, v in plc_offsets.items()}
    return a


def plant(trades, product=PLANT_PRODUCT, amount=R.PLANT):
    """+amount on every covered A return of `product`; uncovered stays uncovered."""
    return [(d, c, v if v is None or c[0] != product else v + amount) for d, c, v in trades]


def flat(trades):
    return [(d, v) for d, _, v in trades]


def _abs_grade(trades, cal, dl):
    return R.grade(R.arm_table(flat(trades), cal), dl)


def _plant_checks(rule, cal, dl):
    """(2): product level on PLANT_PRODUCT (all five numbers +PLANT), every other product 0, and the group check."""
    out = {"failures": []}
    after = plant(rule)
    for p in sorted({c[0] for _, c, _ in rule}):
        bt = R.arm_table([(d, v) for d, c, v in rule if c[0] == p], cal)
        at = R.arm_table([(d, v) for d, c, v in after if c[0] == p], cal)
        gb, ga = R.grade(bt, dl), R.grade(at, dl)
        if not (gb.get("status") == ga.get("status") == "graded"):
            out["failures"].append("%s: not graded (%s)" % (p, gb.get("reason") or gb.get("status")))
            continue
        if p == PLANT_PRODUCT:
            out["failures"] += ["%s: %s" % (p, x) for x in R.check_plant_product(gb, ga)]
        else:
            out["failures"] += ["%s: %s moved %r" % (p, key, ga[key] - gb[key])
                                for key in ("point", "lo", "hi", "basic_lo", "basic_hi")
                                if abs(ga[key] - gb[key]) > R.TOL]
    gtb, gta = R.arm_table(flat(rule), cal), R.arm_table(flat(after), cal)
    ptab = R.arm_table([(d, v) for d, c, v in rule if c[0] == PLANT_PRODUCT], cal)
    gb, ga = R.grade(gtb, dl), R.grade(gta, dl)
    if gb.get("status") == ga.get("status") == "graded" and sum(ptab["cnts"]):
        pred = R.predicted_group_shift(sum(ptab["cnts"]), sum(gtb["cnts"]))
        out["group_predicted"] = pred
        out["failures"] += ["group: " + x for x in R.check_plant_group(
            gb, ga, R.boot_stats(gtb, dl), R.boot_stats(gta, dl), ptab, gtb, dl, pred)]
    else:
        out["group_predicted"] = None
    out["verdict"] = "PASS" if not out["failures"] and out["group_predicted"] is not None else "FAIL"
    return out


def grade_group(group, a, draws=R.DRAWS):
    """The §3 table for one group, on one calendar and one draw set shared by every arm."""
    arms = [flat(a[k]) for k in ("rule", "ctl", "plc", "plc_ctl")] + [a["d3_r1"], a["d3_r2"]]
    cal = R.calendar(*arms)
    dl = R.circular_draws(len(cal), R.group_rng(group), draws=draws)
    res = {"group": group, "receipt": R.receipt(group, cal), "census": dict(a["census"])}
    res["rule_r2"] = _abs_grade(a["rule"], cal, dl)
    res["rule_r1"] = _abs_grade(a["rule_r1"], cal, dl)
    gaps = [v for _, v in a["gap"]]
    res["d3_gap_diagnostic"] = {"n": len(gaps), "mean": sum(gaps) / len(gaps) if gaps else None}
    d3 = {}
    for rung, arm in (("rung1", a["d3_r1"]), ("rung2", a["d3_r2"])):
        g = R.grade(R.arm_table(arm, cal), dl)
        d3[rung] = dict(R.classify_positive(g) if g.get("status") == "graded" else
                        {"verdict": "UNGRADEABLE", "flag": None}, bound=g)
    d3["primary"] = group == PRIMARY_GROUP
    d3["readout_stops"] = d3["primary"] and not (d3["rung1"]["verdict"] == d3["rung2"]["verdict"] == "PASS")
    res["d3"] = d3
    res["plant"] = _plant_checks(a["rule"], cal, dl)
    t4 = R.grade_4a(R.cell_tables(a["rule"], cal), R.cell_tables(a["ctl"], cal), dl)
    t4.pop("_stats", None)
    t4.pop("_match", None)
    res["timing"] = dict(t4, verdict=R.classify_timing(t4.get("control_weighted", {"status": t4["status"]})))
    pabs = _abs_grade(a["plc"], cal, dl)
    p4 = R.grade_4a(R.cell_tables(a["plc"], cal), R.cell_tables(a["plc_ctl"], cal), dl)
    p4.pop("_stats", None)
    p4.pop("_match", None)
    res["placebo"] = {"absolute": pabs, "comparator": p4,
                      "verdict": R.classify_placebo(pabs, p4.get("incremental", {"status": p4["status"]}))}
    res["readout_stops"] = d3["readout_stops"] or res["plant"]["verdict"] != "PASS"
    return res
