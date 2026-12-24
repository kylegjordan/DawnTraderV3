#!/usr/bin/env python3
"""R-OPENING-RANGE-DEJABREW-EDGE P7b - the resampling engine the four controls are graded with.

Binding spec: P7_NOTES.md §9 as ruled in §9.1 (Langston 1585508138625401027). Pure functions, stdlib only, no I/O and
nothing runs at import: p7_controls.py builds the trades and calls these. Every number this module returns names its
population in its own key.

THE PIECES
  calendar      the sorted distinct trading mornings of one graded group: the union over every arm graded together (R4).
  draws         circular 5-morning blocks over that calendar (R1 as ruled): index mod n, so every morning lies in exactly
                5 of the n blocks. Each draw takes ceil(n/5) uniform starts and truncates to n mornings. One list of
                draws per group, from random.Random(f"{seed}:{group}") (R5 as ruled), applied to every arm of the group.
  arm table     per morning, the sum and count of FILLED trade returns. An uncovered trade never enters as 0 (R2(a));
                it is counted beside the table. A morning absent from an arm adds 0 to its sum and its count.
  statistic     per draw, mean per filled trade = (sum over drawn mornings) / (count over drawn mornings); a morning
                drawn twice counts twice. A draw with count 0 has NO statistic (an empty draw).
  grading       floor: an arm needs >= 10 of its own mornings carrying a filled trade, never the union length.
                Empty-draw share < 5%: graded, share printed, bound marked conditional if any draw was empty.
                Share >= 5%: ungradeable at that bound (R4 as ruled). Bounds: one-sided 95% percentile (5th / 95th,
                type-7), and the basic (reverse-percentile) bound beside it as an UNGRADED sensitivity (R3).

THE ESTIMANDS
  absolute      mean per filled trade of one arm.
  paired (D3)   one trade per paired opportunity, its value = look-ahead return minus honest return.
  incremental   (4a and the placebo's own comparator; Langston 1585513414078373969, §9.1) matched on the CELL
                c = (product, entry offset), never on the morning: a control entry is by definition on a no-break
                morning of its product, so it is never on the rule's own morning. Point (undrawn calendar):
                sum_c w_c * (rule mean_c - control mean_c), w_c = the rule's filled-trade share in cell c, fixed from the
                rule side before any control is priced. In draw d the weights are the DRAWN rule composition (plug-in):
                w_c(d) = rule fills of c in the draw / all rule fills in the draw, control cell means over the drawn
                mornings with multiplicity. A cell with rule fills and no covered control entry in the whole population
                is dropped from both sides and counted (weights renormalised once, before the run). A draw where some
                cell with w_c(d) > 0 has no drawn control fill has NO statistic (empty, all-or-nothing; it feeds the 5%
                rule). 4a is NOT paired: the shared index lists give a common calendar and blocks, not a pairing.
  4a absolute   the control arm weighted to the rule's composition: sum_c w_c * control mean_c (graded by
                classify_timing). The unweighted control mean is printed beside it, ungraded.
"""
import math
import random
import sys

BASE_SEED = 20261213
DRAWS = 10000
BLOCK = 5
FLOOR = 10
CONF = 0.95
EMPTY_LIMIT = 0.05
H = 0.0005            # 0.05% per filled trade at rung 2 (pre-audit Part 2 :225)
PLANT = 0.001         # +0.10% on every PF_QQQXUSD rule-A exit (P7_NOTES §2 (2))
TOL = 1e-9
SPLIT_DATE = '2026-11-01'   # the open moves from 13:30Z to 14:30Z here; the calendar spans it (receipt)


def derived_seed(group, seed=BASE_SEED):
    """R5 as ruled: one generator per group, its seed derived from the base seed and the group name."""
    return "%s:%s" % (seed, group)


def group_rng(group, seed=BASE_SEED):
    return random.Random(derived_seed(group, seed))


def quantile(xs_sorted, q):
    """Type-7 linear interpolation on an already-sorted list."""
    n = len(xs_sorted)
    if n == 0:
        raise ValueError("quantile of an empty list")
    h = (n - 1) * q
    lo = math.floor(h)
    hi = min(lo + 1, n - 1)
    return xs_sorted[lo] + (h - lo) * (xs_sorted[hi] - xs_sorted[lo])


def calendar(*arms):
    """The union of every arm's mornings, sorted. Each arm is an iterable of (date, value_or_None)."""
    return sorted({d for arm in arms for d, _ in arm})


def circular_draws(n, rng, draws=DRAWS, block=BLOCK):
    """Circular block bootstrap index lists over a calendar of n mornings (R1 as ruled)."""
    if n < 1:
        raise ValueError("calendar is empty")
    k = math.ceil(n / block)
    out = []
    for _ in range(draws):
        idx = []
        for _ in range(k):
            s = rng.randrange(n)
            idx.extend((s + j) % n for j in range(block))
        out.append(idx[:n])
    return out


def arm_table(trades, cal):
    """Per-morning (sums, counts) of FILLED returns aligned to cal, plus the covered and uncovered counts.
    A trade is (date, value); value None = uncovered (R2(a): never entered as 0)."""
    pos = {d: i for i, d in enumerate(cal)}
    sums = [0.0] * len(cal)
    cnts = [0] * len(cal)
    covered = uncovered = 0
    for d, v in trades:
        if d not in pos:
            raise ValueError("trade on %s is not on the group calendar" % d)
        if v is None:  # uncovered (R2(a))
            uncovered += 1
            continue
        sums[pos[d]] += v
        cnts[pos[d]] += 1
        covered += 1
    return {"sums": sums, "cnts": cnts, "covered": covered, "uncovered": uncovered, "n": len(cal), "cal": tuple(cal)}


def cell_tables(trades, cal):
    """4a and the placebo's comparator: per CELL, per-morning (sums, counts) of FILLED returns on cal. A trade is
    (date, cell, value_or_None); a cell is (product, entry offset). Uncovered (None) is counted, never entered as 0."""
    pos = {d: i for i, d in enumerate(cal)}
    n = len(cal)
    cells = {}
    covered = uncovered = 0
    for d, cell, v in trades:
        if d not in pos:
            raise ValueError("trade on %s is not on the group calendar" % d)
        t = cells.setdefault(cell, {"sums": [0.0] * n, "cnts": [0] * n})
        if v is None:  # uncovered: counted beside the table, never entered as 0 (R2(a))
            uncovered += 1
            continue
        t["sums"][pos[d]] += v
        t["cnts"][pos[d]] += 1
        covered += 1
    return {"cells": cells, "covered": covered, "uncovered": uncovered, "n": n, "cal": tuple(cal)}


def match_cells(rule, ctl):
    """Cells with >= 1 rule fill. Matched = also >= 1 covered control entry in the whole population; the others are
    dropped from both sides and counted. Weights over the matched cells from the rule side only, renormalised once."""
    rule_fill = {c: sum(t["cnts"]) for c, t in rule["cells"].items() if sum(t["cnts"]) > 0}
    ctl_fill = {c: sum(t["cnts"]) for c, t in ctl["cells"].items()}
    matched = sorted(c for c in rule_fill if ctl_fill.get(c, 0) > 0)
    dropped = sorted(c for c in rule_fill if c not in matched)
    tot_all = sum(rule_fill.values())
    tot = sum(rule_fill[c] for c in matched)
    km = [sum(1 for x in ctl["cells"][c]["cnts"] if x > 0) for c in matched]
    km_sorted = sorted(km)
    return {"matched": matched, "dropped": dropped,
            "weights": {c: rule_fill[c] / tot for c in matched} if tot else {},
            "dropped_rule_fill_share": (tot_all - tot) / tot_all if tot_all else 0.0,
            "ctl_mornings_per_cell": {"min": km_sorted[0], "median": quantile(km_sorted, 0.5),
                                      "max": km_sorted[-1]} if km else None}


def _nz(table):
    return [(i, k, s) for i, (k, s) in enumerate(zip(table["cnts"], table["sums"])) if k > 0]


def _mult(idx, n):
    mult = [0] * n
    for i in idx:
        mult[i] += 1
    return mult


def empty_mask(rule, ctl, m, draw_lists):
    """The 4a feasibility read, from COUNTS only (no return is read): per draw, True when it will have no statistic -
    no drawn rule fill in a matched cell, or a matched cell with drawn rule fills and no drawn control fill."""
    n = rule["n"]
    nz = [([(i, k) for i, k, _ in _nz(rule["cells"][c])], [(i, k) for i, k, _ in _nz(ctl["cells"][c])])
          for c in m["matched"]]
    out = []
    for idx in draw_lists:
        mult = _mult(idx, n)
        tot, empty = 0, False
        for rnz, cnz in nz:
            rc = sum(mult[i] * k for i, k in rnz)
            if rc == 0:
                continue
            tot += rc
            if sum(mult[i] * k for i, k in cnz) == 0:
                empty = True
                break
        out.append(empty or tot == 0)
    return out


def weighted_draws(rule, ctl, m, draw_lists):
    """Per draw (incremental, weighted control absolute), None for an empty draw (ruling 1 plug-in weights; ruling 4
    all-or-nothing). Called with the single undrawn list range(n) it gives the point estimates."""
    n = rule["n"]
    nz = [(_nz(rule["cells"][c]), _nz(ctl["cells"][c])) for c in m["matched"]]
    inc, cab = [], []
    for idx in draw_lists:
        mult = _mult(idx, n)
        tot, rsum, ctl_w, empty = 0, 0.0, 0.0, False
        for rnz, cnz in nz:
            rc = rs = 0
            for i, k, s in rnz:
                rc += mult[i] * k
                rs += mult[i] * s
            if rc == 0:
                continue
            cc, cs = 0, 0.0
            for i, k, s in cnz:
                cc += mult[i] * k
                cs += mult[i] * s
            if cc == 0:
                empty = True   # all-or-nothing (ruling 4): never renormalise over the surviving cells
                break
            tot += rc  # the weights: the RULE's drawn composition (ruling 1), never the control's
            rsum += rs
            ctl_w += rc * cs / cc
        if empty or tot == 0:
            inc.append(None)
            cab.append(None)
        else:
            inc.append((rsum - ctl_w) / tot)
            cab.append(ctl_w / tot)
    return inc, cab


def _firing(tables, cells):
    n = len(next(iter(tables.values()))["cnts"]) if tables else 0
    return sum(1 for i in range(n) if any(tables[c]["cnts"][i] > 0 for c in cells))


def _pooled_mean(tables, cells):
    s = sum(sum(tables[c]["sums"]) for c in cells)
    k = sum(sum(tables[c]["cnts"]) for c in cells)
    return s / k if k else None


def grade_4a(rule, ctl, draw_lists, conf=CONF):
    """4a, or the placebo's comparator: floor per arm on its own mornings, the feasibility read from counts, then the
    incremental bound and the weighted control absolute (graded by classify_timing). Descriptive, ungraded: the
    unweighted control mean, and the rule's absolute restricted to the matched cells beside the unrestricted one.
    Both tables must be built on ONE calendar (cell_tables records it): the draws index both with the same morning
    number, so a control on another calendar would grade silently with every morning misaligned (Langston
    1585519593299124325, point 5). Refused, never repaired."""
    if rule.get("cal") is None or rule.get("cal") != ctl.get("cal"):
        raise ValueError("4a: rule and control tables are not on one calendar (n %r vs %r)" % (rule.get("n"), ctl.get("n")))
    check_draw_domain(rule["n"], draw_lists)  # 4a: the calendar fence compares the tables; this compares the draws
    m = match_cells(rule, ctl)
    allr = sorted(c for c, t in rule["cells"].items() if sum(t["cnts"]) > 0)
    res = {"paired": False, "matched_cells": len(m["matched"]), "dropped_cells": len(m["dropped"]),
           "dropped_rule_fill_share": m["dropped_rule_fill_share"],
           "ctl_mornings_per_cell": m["ctl_mornings_per_cell"],
           "rule": {"covered": rule["covered"], "uncovered": rule["uncovered"]},
           "control": {"covered": ctl["covered"], "uncovered": ctl["uncovered"]},
           "descriptive": {"rule_abs_all_cells": _pooled_mean(rule["cells"], allr),
                           "rule_abs_matched_cells": _pooled_mean(rule["cells"], m["matched"]),
                           "control_abs_unweighted": _pooled_mean(ctl["cells"], m["matched"])}}
    rf = _firing(rule["cells"], m["matched"])
    cf = _firing(ctl["cells"], m["matched"])
    res.update({"rule_firing_mornings": rf, "control_firing_mornings": cf})
    if rf < FLOOR or cf < FLOOR:
        res.update({"status": "ungradeable", "reason": "firing mornings rule %d, control %d; floor %d" % (rf, cf, FLOOR)})
        return res
    mask = empty_mask(rule, ctl, m, draw_lists)
    pshare = sum(mask) / len(mask)
    res["feasibility"] = {"predicted_empty_draws": sum(mask), "predicted_empty_share": pshare}
    if pshare >= EMPTY_LIMIT:
        res.update({"status": "ungradeable", "reason": "feasibility: predicted empty-draw share %.4f >= %.2f" % (
            pshare, EMPTY_LIMIT)})
        return res
    (pi,), (pc,) = weighted_draws(rule, ctl, m, [list(range(rule["n"]))])
    inc, cab = weighted_draws(rule, ctl, m, draw_lists)
    res.update({"status": "graded", "incremental": bound_from_stats(inc, pi, conf),
                "control_weighted": bound_from_stats(cab, pc, conf), "_stats": (inc, cab), "_match": m})
    return res


def check_plant_4a(before, after, rule, product, draw_lists, plant=PLANT, tol=TOL):
    """The planted edge through 4a (ruling 7). The incremental's shift in draw d is plant * sum over the product's cells
    of w_c(d) (drawn rule composition); the point's is plant * sum of the product's w_c, stated before the run; lo/hi
    move inside [m, M] of the per-draw shifts. The CONTROL side moves by exactly 0, per draw and in every reported
    number. `product` = the planted product's name, the first element of a cell. Returns the failures."""
    bad = []
    m = before["_match"]
    n = rule["n"]
    pred = plant * sum(w for c, w in m["weights"].items() if c[0] == product)
    bi, bc = before["_stats"]
    ai, ac = after["_stats"]
    if abs((after["incremental"]["point"] - before["incremental"]["point"]) - pred) > tol:
        bad.append("incremental point moved %r, predicted %r" % (
            after["incremental"]["point"] - before["incremental"]["point"], pred))
    for ckey in ("point", "lo", "hi", "basic_lo", "basic_hi"):  # the control side: must not move
        if abs(after["control_weighted"][ckey] - before["control_weighted"][ckey]) > tol:
            bad.append("control %s moved %r, must not move" % (ckey, after["control_weighted"][ckey]
                                                                - before["control_weighted"][ckey]))
    nzr = [(c, _nz(rule["cells"][c])) for c in m["matched"]]
    failed, shifts = [], []
    for k, idx in enumerate(draw_lists):
        if (bi[k] is None) != (ai[k] is None) or (bc[k] is None) != (ac[k] is None):  # 4a emptiness
            failed.append("draw %d: emptiness changed" % k)
            continue
        if bi[k] is None:
            continue
        mult = _mult(idx, n)
        rc = {c: sum(mult[i] * q for i, q, _ in nz) for c, nz in nzr}
        tot = sum(rc.values())
        want = plant * sum(v for c, v in rc.items() if c[0] == product) / tot
        shifts.append(want)
        if abs((ai[k] - bi[k]) - want) > tol:
            failed.append("draw %d incremental moved %r, expected %r" % (k, ai[k] - bi[k], want))
        if abs(ac[k] - bc[k]) > tol:
            failed.append("draw %d control moved %r, must not move" % (k, ac[k] - bc[k]))
    if failed:
        bad.append("%d of %d draws failed (first 5: %s)" % (len(failed), len(draw_lists), "; ".join(failed[:5])))
    if shifts:
        lo_b, hi_b = min(shifts), max(shifts)
        for key in ("lo", "hi"):
            d = after["incremental"][key] - before["incremental"][key]
            if not (lo_b - tol <= d <= hi_b + tol):  # 4a band
                bad.append("incremental %s moved %r, outside [%r, %r]" % (key, d, lo_b, hi_b))
    bad.extend("incremental " + x for x in _basic_identity(before["incremental"], after["incremental"], tol))
    return bad


def boot_stats(table, draw_lists):
    """Per draw, mean per filled trade; None for an empty draw."""
    sums, cnts = table["sums"], table["cnts"]
    out = []
    for idx in draw_lists:
        s = c = 0
        for i in idx:
            s += sums[i]
            c += cnts[i]
        out.append(s / c if c else None)
    return out


def bound_from_stats(stats, point, conf=CONF):
    """The graded bound from per-draw statistics: empty-draw share rule (R4 as ruled), percentile bound, and the basic
    bound beside it (ungraded)."""
    empty = sum(1 for s in stats if s is None)
    share = empty / len(stats)
    res = {"draws": len(stats), "empty_draws": empty, "empty_share": share}
    if share >= EMPTY_LIMIT:
        res["status"] = "ungradeable"
        res["reason"] = "empty-draw share %.4f >= %.2f" % (share, EMPTY_LIMIT)
        return res
    vals = sorted(s for s in stats if s is not None)
    lo = quantile(vals, 1.0 - conf)
    hi = quantile(vals, conf)
    res.update({"status": "graded", "conditional": empty > 0, "point": point, "lo": lo, "hi": hi,
                "basic_lo": 2 * point - hi, "basic_hi": 2 * point - lo, "width": hi - lo})
    return res


def check_draw_domain(n, draw_lists):
    """Every draw indexes the table's own calendar: length n, indices in [0, n). A draw set built over another calendar
    length grades silently otherwise (a shorter one reads only part of the table; Langston 1585525707352838185 measured
    point 50.5 with a bound of [1.0, 1.0]). Refused, never repaired."""
    if n is None:
        raise ValueError("draw index domain: the table records no calendar length")
    for k, idx in enumerate(draw_lists):
        if len(idx) != n or (idx and (min(idx) < 0 or max(idx) >= n)):
            raise ValueError("draw index domain: draw %d has length %d over a %d-morning table" % (k, len(idx), n))


def grade(table, draw_lists, conf=CONF):
    """Floor first (mornings carrying a filled trade, R1 x R4), then the bound. The draws must index this table's
    calendar (check_draw_domain)."""
    check_draw_domain(table.get("n"), draw_lists)  # absolute and paired arms
    firing = sum(1 for c in table["cnts"] if c > 0)
    tot = sum(table["cnts"])
    base = {"firing_mornings": firing, "filled": tot}
    if firing < FLOOR:
        base.update({"status": "ungradeable", "reason": "firing mornings %d < %d" % (firing, FLOOR)})
        return base
    point = sum(table["sums"]) / tot
    base.update(bound_from_stats(boot_stats(table, draw_lists), point, conf))
    return base


def _graded(g):
    return g.get("status") == "graded"


def classify_positive(g):
    """(1)/D3 and (2): PASS when the lower bound is > 0. The basic bound is graded the same way and a disagreement on
    a PASS is flagged (R3)."""
    if not _graded(g):
        return {"verdict": "UNGRADEABLE", "flag": None}
    v = "PASS" if g["lo"] > 0 else "FAIL"
    vb = "PASS" if g["basic_lo"] > 0 else "FAIL"
    return {"verdict": v, "flag": "basic bound disagrees" if v == "PASS" and vb != v else None}


def _timing(lo, hi):
    if lo > H:
        return "DRIFT"
    if hi < H:
        return "PASS"
    return "UNINFORMATIVE"


def classify_timing(g):
    """(4a), D4 as ruled, on the control arm's own absolute rung-2 result: L > H = material clock-time drift (the rule's
    absolute result is then read as drift, only the incremental is read); U < H = drift of that size ruled out (PASS);
    a bound touching or spanning H = UNINFORMATIVE, never PASS (R3)."""
    if not _graded(g):
        return {"verdict": "UNGRADEABLE", "flag": None}
    v = _timing(g["lo"], g["hi"])
    vb = _timing(g["basic_lo"], g["basic_hi"])
    return {"verdict": v, "flag": "basic bound disagrees" if v == "PASS" and vb != v else None}


def _placebo(alo, ahi, ilo, ihi):
    """Returns (verdict, carried_by). The incremental leg is strict (ihi < H, never <= H), on purpose: it is the
    conservative side and matches _timing. Do not symmetrise it with the absolute leg's <= 0 - that loosens the gate."""
    if alo > 0 and ilo > H:
        return "FAIL", "both"
    a_out = ahi <= 0
    i_out = ihi < H
    if a_out or i_out:
        return "PASS", ("both" if a_out and i_out else "absolute" if a_out else "incremental")
    return "UNINFORMATIVE", None


def classify_placebo(abs_g, inc_g):
    """(4b): FAIL when it meets the rung-2 effect condition (absolute lower bound > 0 AND incremental lower bound > H
    against its own shifted comparator). PASS only when the bounds rule the effect out: absolute upper bound <= 0 or
    incremental upper bound < H. Anything between is UNINFORMATIVE (R3: a control that could not have failed has not
    passed). The result names the disjunct that carried a PASS (absolute / incremental / both) and carries both legs'
    numbers, so a PASS carried by the absolute leg alone is visible as such."""
    if not (_graded(abs_g) and _graded(inc_g)):
        return {"verdict": "UNGRADEABLE", "carried_by": None, "flag": None}
    v, carried = _placebo(abs_g["lo"], abs_g["hi"], inc_g["lo"], inc_g["hi"])
    vb, _ = _placebo(abs_g["basic_lo"], abs_g["basic_hi"], inc_g["basic_lo"], inc_g["basic_hi"])
    return {"verdict": v, "carried_by": carried, "flag": "basic bound disagrees" if v == "PASS" and vb != v else None,
            "legs": {"abs_lo": abs_g["lo"], "abs_hi": abs_g["hi"], "inc_lo": inc_g["lo"], "inc_hi": inc_g["hi"]}}


def predicted_group_shift(product_fills, group_fills, plant=PLANT):
    """The planted edge's predicted shift of the pooled group's point estimate, stated BEFORE the run."""
    return plant * product_fills / group_fills


def check_plant_product(before, after, plant=PLANT, tol=TOL):
    """Product level: shared draws and unchanged coverage translate the whole bootstrap distribution, so the point, both
    percentile bounds and both basic bounds each move by exactly `plant`. Returns the list of failures."""
    bad = []
    for key in ("point", "lo", "hi", "basic_lo", "basic_hi"):
        if abs((after[key] - before[key]) - plant) > tol:
            bad.append("%s moved %r, expected %r" % (key, after[key] - before[key], plant))
    if before.get("empty_draws") != after.get("empty_draws"):
        bad.append("empty-draw count changed: the plant changed coverage")
    return bad


PLANT_GROUP_BLIND = ("the group plant check is invariant to a wrong shared filled-trade count: cnts feeds both "
                     "sides, so it cannot evidence R2(a); the covered/uncovered print per arm is the check for that")


def check_plant_group(before_g, after_g, before_stats, after_stats, plant_table, group_table, draw_lists,
                      predicted, plant=PLANT, tol=TOL):
    """Group level. The point moves by `predicted` (predicted_group_shift, stated before the run). A PERCENTILE bound
    does NOT move by that constant, because the shift in draw d is plant * (planted fills in d) / (group fills in d),
    which varies by draw. So:
      - per draw: after_d = before_d + plant * cp_d / C_d for every non-empty draw, to tol, and no draw changes emptiness;
      - the graded output: with m, M the least and greatest per-draw shift, every order statistic moves by at least m and
        at most M, and a type-7 quantile is a convex combination of two of them, so lo and hi each move inside [m, M];
      - the basic bounds, by the IDENTITY of their construction (Langston 1585515865087017112, replacing a band that
        admitted the swapped reflection): d(basic_lo) = 2*d(point) - d(hi) and d(basic_hi) = 2*d(point) - d(lo),
        against the MEASURED point shift, to tol.
    Blind spot: PLANT_GROUP_BLIND. Returns the failures; a per-draw failure count is the full count, first 5 listed."""
    bad = []
    if len(before_stats) != len(after_stats) or len(after_stats) != len(draw_lists):
        return ["draw counts differ"]
    if abs((after_g["point"] - before_g["point"]) - predicted) > tol:
        bad.append("point moved %r, predicted %r" % (after_g["point"] - before_g["point"], predicted))
    failed, shifts = [], []
    for k, idx in enumerate(draw_lists):
        b, a = before_stats[k], after_stats[k]
        if (b is None) != (a is None):
            failed.append("draw %d: emptiness changed" % k)
            continue
        if b is None:
            continue
        cp = sum(plant_table["cnts"][i] for i in idx)
        cg = sum(group_table["cnts"][i] for i in idx)
        want = plant * cp / cg
        shifts.append(want)
        if abs((a - b) - want) > tol:
            failed.append("draw %d moved %r, expected %r" % (k, a - b, want))
    if failed:
        bad.append("%d of %d draws failed the per-draw shift (first 5: %s)" % (len(failed), len(draw_lists),
                                                                             "; ".join(failed[:5])))
    if shifts:
        m, M = min(shifts), max(shifts)
        for key, lo_b, hi_b in (("lo", m, M), ("hi", m, M)):
            d = after_g[key] - before_g[key]
            if not (lo_b - tol <= d <= hi_b + tol):
                bad.append("%s moved %r, outside [%r, %r]" % (key, d, lo_b, hi_b))
    bad.extend(_basic_identity(before_g, after_g, tol))
    return bad


def _basic_identity(before, after, tol=TOL):
    """basic_lo = 2*point - hi and basic_hi = 2*point - lo, so their shifts obey the same identity, exactly."""
    out = []
    dp = after["point"] - before["point"]
    for key, other in (("basic_lo", "hi"), ("basic_hi", "lo")):
        want_b = 2 * dp - (after[other] - before[other])
        d = after[key] - before[key]
        if abs(d - want_b) > tol:
            out.append("%s moved %r; 2*d(point) - d(%s) = %r" % (key, d, other, want_b))
    return out


def receipt(group, cal, seed=BASE_SEED):
    """The per-group receipt line (R1, R5 as ruled)."""
    before = sum(1 for d in cal if d < SPLIT_DATE)
    return {"group": group, "n": len(cal), "block_starts": len(cal), "block": BLOCK, "draws": DRAWS,
            "mornings_before_%s" % SPLIT_DATE: before, "mornings_from_%s" % SPLIT_DATE: len(cal) - before,
            "base_seed": seed, "derived_seed": derived_seed(group, seed),
            "python": "%d.%d.%d" % sys.version_info[:3], "plant_group_blind_to": PLANT_GROUP_BLIND}
