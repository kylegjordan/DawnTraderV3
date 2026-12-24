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

Rung-2 instants: an injected `instants(key, entry_t, a_exit_t) -> (entry_us, exit_us) or None` prices the rule, the
controls and the placebo alike (None = this arm has no instant for the leg: uncovered, counted, never 0).
  end_of_minute            AMD-5's 19a-matched column, ALL groups: ask at label(entry bar), bid at label(A exit bar) + 60 s.
  measured_instants(vb)    xStock spot availability MEASURED arm (PRICING_NOTES §variants, AMD-4): ask at the first
                           `visible_by` of the entry bar, bid at that instant + 10 min (the exit is tied to the resolved
                           entry, never to a label).
  assumed_instants(lag)    the ASSUMED arm: every first `visible_by` replaced by label + lag (904.5 s p50; 986 s bound,
                           one bound, no lag resampling, §10 Q3); exit = entry + 10 min.
D3's rung-2 plant (Langston 1585529130634448978): the SIGNAL bar's own instant in the arm's own clock, with the exit
held at the honest leg's A exit, so D3 stays a pure entry-price statistic, x * (1/e_plant - 1/e_honest), in every arm.
An arm declares it as a capability, `instants.signal_plant(key, signal_t, honest) -> (entry_us, exit_us) or None`;
an arm without one reports D3 rung 2 NOT_DEFINED (no identity test on a function object).
  end_of_minute       label(signal bar). For xStock spot that IS the P4 label row: the label column is never graded AS
                      TRADABLE, but D3's plant is graded, which is the point of the control.
  measured            the signal bar's first visible_by; None = uncovered, never a label fallback.
  assumed             label(signal bar) + the same lag.
  never               label(signal bar) under an availability arm: a ~964 s head start on a 10-minute hold measures the
                      lag's removal, not look-ahead (P5_NOTES:107), and would give D3 two estimands across arms.
A plant that lands AFTER the honest entry (measured visible_by is not monotone: 11 ordering violations, to -9,641.7 s,
P5_NOTES:81) is uncovered and censused (`d3_r2:plant_after_honest`), never 0: otherwise D3 reads safer than it is.
THE GATE STAYS WHERE IT IS: the read-out stop is the primary group (xStock perp) at end of minute only, and grade_group
refuses any arm not marked `gate` for that group. `gate` is a claim, so it is MEASURED (Langston 1585533225370132542,
1585540358241001473): every leg a gate-claiming arm prices is compared with end_of_minute on that leg
(`gate:instant_mismatch`), AND its D3 plant is compared with end_of_minute's plant (`gate:plant_mismatch`: a backward
plant shift is the look-ahead direction, which the order guard cannot see). Either count nonzero refuses the primary
group. Every D3 that cannot gate (any non-primary
group, or any arm off the 19a-matched column) is flagged `d3["diagnostic"]`. D3 rung-2 coverage decomposes:
`d3_r2:honest_uncovered`, `:plant_no_arrival` (under MEASURED, an availability count in its own right),
`:plant_after_honest`, `:plant_unpriced`. The frozen close plant coincides with the honest entry at rung 2
(AMD-6 D3), so it is reported only as the rung-1 gap diagnostic.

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
A_HOLD_US = 10 * MIN_US                # the A leg's 10-minute hold: entry and A exit move together
# P6 PROCEED riders (a)-(e) (1581871721328156744), restated at P7_NOTES §5; AMD-6 D3 carries them forward, so every
# graded group carries them verbatim into its receipt
RIDERS = {
    "a": "C-6's zero is bounded to 3,227 reachable walk bars, never 'availability does not change outcomes'",
    "b": "the 1.0 bps residual gate binds nothing today; its zero is not proof",
    "c": "the 7 displaced legs are a nonzero positive control, said so wherever returns are narrated",
    "d": "crypto perp: 10.154 s cadence against a 10 s window, n = 46; never pooled with xStock spot, n beside every figure",
    "e": "perp rung 3 stays PROVISIONAL until Kraken's futures fee schedule is re-read with URL and date",
}
D3_AVAIL = "this instant rule declares no signal_plant, so D3's rung-2 plant is not defined for it"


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


def end_of_minute(key, entry_t, a_exit_t):
    """AMD-5's 19a-matched instants, all groups."""
    return dt_us(entry_t), dt_us(a_exit_t) + MIN_US


def _eom_plant(key, signal_t, honest):
    return dt_us(signal_t), honest[1]  # D3 plant: label(signal bar), the honest A exit


end_of_minute.arm = "end of minute (19a-matched)"
end_of_minute.signal_plant = _eom_plant
end_of_minute.gate = True   # the only arm that may carry the primary D3 read-out gate


def measured_instants(visible_by):
    """xStock spot MEASURED availability arm. visible_by(key, bar_label_t) -> epoch us of the bar's first visible_by,
    or None (no measured arrival: the leg is uncovered, never moved to a label)."""
    def instants(key, entry_t, a_exit_t):
        e = visible_by(key, entry_t)
        if e is None:
            return None  # no measured arrival: uncovered, never a label fallback
        return e, e + A_HOLD_US  # exit tied to the resolved entry

    def signal_plant(key, signal_t, honest):
        s = visible_by(key, signal_t)
        if s is None:
            return None  # (iv) no measured arrival for the signal bar: uncovered, never a label fallback
        return s, honest[1]  # measured plant exits at the honest A exit
    instants.arm = "availability MEASURED"
    instants.signal_plant = signal_plant
    return instants


def assumed_instants(lag_s):
    """xStock spot ASSUMED availability arm: first visible_by of bar Y = label(Y) + lag_s (904.5 s p50, 986 s bound)."""
    lag_us = int(round(lag_s * 1_000_000))

    def instants(key, entry_t, a_exit_t):
        e = dt_us(entry_t) + lag_us
        return e, e + A_HOLD_US

    def signal_plant(key, signal_t, honest):
        return dt_us(signal_t) + lag_us, honest[1]  # assumed plant: the signal bar's label + the same lag
    instants.arm = "availability ASSUMED +%g s" % lag_s
    instants.signal_plant = signal_plant
    return instants


def price_a(fill, key, inst):
    """Rung-2 A return from an (entry_us, exit_us) pair: ask in, bid out. None = uncovered, never 0."""
    if inst is None:
        return None
    e = fill(key, inst[0], "ask")
    x = fill(key, inst[1], "bid")
    if e is None or x is None:
        return None  # uncovered: never 0
    return x / e - 1


def _legs(instants, census):
    """(leg, plant) as build_group calls them. An arm that claims the gate is measured, not trusted: every leg it prices
    and every D3 plant it places is compared with end_of_minute's, and mismatches are censused for grade_group to
    refuse on."""
    plant = getattr(instants, "signal_plant", None)
    if getattr(instants, "gate", False) is not True:
        return instants, plant

    def leg(key, entry_t, a_exit_t):
        got = instants(key, entry_t, a_exit_t)
        census["gate:legs_checked"] += 1  # the mismatch count's population: a zero carries its own denominator
        if got != end_of_minute(key, entry_t, a_exit_t):
            census["gate:instant_mismatch"] += 1  # a self-declared gate arm off the 19a-matched column
        return got

    def gate_plant(key, signal_t, honest):
        got = plant(key, signal_t, honest)
        census["gate:plants_checked"] += 1  # likewise for the plant fence (Langston 1585546017468583978)
        if got != _eom_plant(key, signal_t, honest):
            census["gate:plant_mismatch"] += 1  # a gate arm's D3 plant off label(signal bar)
        return got
    return leg, (None if plant is None else gate_plant)


def build_group(days, fill, instants=end_of_minute):
    """Every arm of one group. Two passes: the rule and the placebo first (their offsets are frozen there), then the
    controls on the no-break mornings, priced at those frozen offsets only."""
    a = {k: [] for k in ("rule", "rule_r1", "ctl", "plc", "plc_ctl", "d3_r1", "d3_r2", "gap")}
    census = Counter()
    plant = getattr(instants, "signal_plant", None)
    leg, plant_at = _legs(instants, census)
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
            hi = leg(k, w["entry_t"], w["a_exit_t"])
            r2 = price_a(fill, k, hi)
            a["rule"].append((ds, cell, r2))
            a["rule_r1"].append((ds, cell, w["a_gross"]))
            la = B.lookahead(m, o)
            a["d3_r1"].append((ds, la["paired_open_minus_honest"]))
            a["gap"].append((ds, la["gap_close_to_next_open"]))
            if plant is not None:
                pi = None if hi is None else plant_at(k, w["signal_t"], hi)
                if hi is not None and pi is None:
                    census["d3_r2:plant_no_arrival"] += 1  # (iv) under MEASURED this is an availability count
                if pi is not None and pi[0] > hi[0]:
                    census["d3_r2:plant_after_honest"] += 1
                    pi = None  # (i) a plant after the honest entry reads safer than it is: uncovered, censused, never 0
                r2_open = price_a(fill, k, pi)
                if pi is not None and r2_open is None:
                    census["d3_r2:plant_unpriced"] += 1  # an instant with no quote at it
                if r2 is None:
                    census["d3_r2:honest_uncovered"] += 1
                a["d3_r2"].append((ds, None if r2 is None or r2_open is None else r2_open - r2))
        pw = B.placebo(m, o)
        pst = pw.get("status")
        census["placebo:" + pst] += 1
        if pst == "no_event":
            plc_nobreak.append(d)
        elif pst == "event" and pw["side"] == 1:
            mm = offset_min(pw["entry_t"], o + PLACEBO_SHIFT)
            plc_offsets[p].add(mm)
            a["plc"].append((ds, (p, mm), price_a(fill, k, leg(k, pw["entry_t"], pw["a_exit_t"]))))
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
                a[arm].append((d["date"], (d["product"], mm),
                               price_a(fill, d["key"], leg(d["key"], c["entry_t"], c["a_exit_t"]))))
    a["census"] = census
    a["arm"] = getattr(instants, "arm", "unnamed")
    a["d3_r2_defined"] = plant is not None
    a["gate_arm"] = getattr(instants, "gate", False) is True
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
    gate_off = a["census"].get("gate:instant_mismatch", 0) + a["census"].get("gate:plant_mismatch", 0)
    if group == PRIMARY_GROUP and (not a["gate_arm"] or gate_off):
        raise ValueError("the primary D3 gate (%s) is defined at the end-of-minute instants only, not %r"
                         % (PRIMARY_GROUP, a["arm"]))
    arms = [flat(a[k]) for k in ("rule", "ctl", "plc", "plc_ctl")] + [a["d3_r1"], a["d3_r2"]]
    cal = R.calendar(*arms)
    dl = R.circular_draws(len(cal), R.group_rng(group), draws=draws)
    res = {"group": group, "arm": a["arm"], "receipt": R.receipt(group, cal), "census": dict(a["census"]),
           "riders": dict(RIDERS)}
    res["rule_r2"] = _abs_grade(a["rule"], cal, dl)
    res["rule_r1"] = _abs_grade(a["rule_r1"], cal, dl)
    gaps = [v for _, v in a["gap"]]
    res["d3_gap_diagnostic"] = {"n": len(gaps), "mean": sum(gaps) / len(gaps) if gaps else None}
    d3 = {}
    for rung, arm in (("rung1", a["d3_r1"]), ("rung2", a["d3_r2"])):
        if rung == "rung2" and not a["d3_r2_defined"]:
            d3[rung] = {"verdict": "NOT_DEFINED", "flag": None, "bound": None, "reason": D3_AVAIL}
            continue
        g = R.grade(R.arm_table(arm, cal), dl)
        d3[rung] = dict(R.classify_positive(g) if g.get("status") == "graded" else
                        {"verdict": "UNGRADEABLE", "flag": None}, bound=g)
    d3["primary"] = group == PRIMARY_GROUP
    d3["diagnostic"] = not (a["gate_arm"] and d3["primary"])  # (iii) only the primary end-of-minute D3 gates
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
