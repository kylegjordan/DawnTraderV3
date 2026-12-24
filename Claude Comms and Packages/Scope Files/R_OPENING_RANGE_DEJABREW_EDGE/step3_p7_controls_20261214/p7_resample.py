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
  grading       floor: an arm needs >= 10 mornings carrying a filled trade (for 4a: on both arms), never the union length.
                Empty-draw share < 5%: graded, share printed, bound marked conditional if any draw was empty.
                Share >= 5%: ungradeable at that bound (R4 as ruled). Bounds: one-sided 95% percentile (5th / 95th,
                type-7), and the basic (reverse-percentile) bound beside it as an UNGRADED sensitivity (R3).

THE ESTIMANDS
  absolute      mean per filled trade of one arm.
  paired (D3)   one trade per paired opportunity, its value = look-ahead return minus honest return.
  incremental   (4a and the placebo's own comparator) the rule-trade-count-weighted mean of per-morning differences
                (rule morning mean - control morning mean). NOT the difference of pooled means. A morning where the rule
                filled and the control has no covered entry is DROPPED from numerator and denominator, and counted.
                As sums: morning i contributes rule_sum_i - rule_cnt_i * (ctl_sum_i / ctl_cnt_i) over rule_cnt_i.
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
        if v is None:
            uncovered += 1
            continue
        sums[pos[d]] += v
        cnts[pos[d]] += 1
        covered += 1
    return {"sums": sums, "cnts": cnts, "covered": covered, "uncovered": uncovered}


def incremental_table(rule, ctl):
    """4a (R2(b)): per morning rule_sum - rule_cnt * control_mean over rule_cnt; a morning where the rule filled and
    the control has no covered entry is dropped from both, and counted. Both tables must share one calendar."""
    if len(rule["sums"]) != len(ctl["sums"]):
        raise ValueError("rule and control are on different calendars")
    sums, cnts, dropped = [], [], 0
    for rs, rc, cs, cc in zip(rule["sums"], rule["cnts"], ctl["sums"], ctl["cnts"]):
        if rc > 0 and cc == 0:
            dropped += 1
            sums.append(0.0)
            cnts.append(0)
        elif rc > 0:
            sums.append(rs - rc * (cs / cc))
            cnts.append(rc)
        else:
            sums.append(0.0)
            cnts.append(0)
    return {"sums": sums, "cnts": cnts, "dropped_no_control": dropped}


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


def grade(table, draw_lists, conf=CONF):
    """Floor first (mornings carrying a filled trade, R1 x R4), then the bound."""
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
      - the basic bounds: basic_lo = 2*point - hi, so it moves inside [2*predicted - M, 2*predicted - m]; basic_hi
        likewise against lo. (Not [m, M]: that is not provable for them.)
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
        for key, lo_b, hi_b in (("lo", m, M), ("hi", m, M),
                                ("basic_lo", 2 * predicted - M, 2 * predicted - m),
                                ("basic_hi", 2 * predicted - M, 2 * predicted - m)):
            d = after_g[key] - before_g[key]
            if not (lo_b - tol <= d <= hi_b + tol):
                bad.append("%s moved %r, outside [%r, %r]" % (key, d, lo_b, hi_b))
    return bad


def receipt(group, cal, seed=BASE_SEED):
    """The per-group receipt line (R1, R5 as ruled)."""
    before = sum(1 for d in cal if d < SPLIT_DATE)
    return {"group": group, "n": len(cal), "block_starts": len(cal), "block": BLOCK, "draws": DRAWS,
            "mornings_before_%s" % SPLIT_DATE: before, "mornings_from_%s" % SPLIT_DATE: len(cal) - before,
            "base_seed": seed, "derived_seed": derived_seed(group, seed),
            "python": "%d.%d.%d" % sys.version_info[:3], "plant_group_blind_to": PLANT_GROUP_BLIND}
