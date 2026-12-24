#!/usr/bin/env python3
"""Tests for p7_resample.py (P7_NOTES §9.1). Synthetic fixtures only; no staging read. Exit 0 = PASS, 3 = FAIL.
Run: python test_p7_resample.py [path/to/p7_resample.py]   (the path lets the mutation harness point it at a mutant)

 1 CIRCULAR BLOCKS: with every start taken once, each morning appears in exactly 5 blocks; positive control, the same
   count under moving blocks (starts 0..n-5, no wrap) gives the edge mornings 1..4. A draw has length n.
 2 DERIVED SEEDS: two groups with the same n get different draws; one group reproduces; the seed string is "base:group".
 3 UNCOVERED NEVER ENTERS AS 0: an uncovered trade changes neither sums nor counts, and is counted.
 4 4a INCREMENTAL, matched on the cell (product, offset): a disjoint-arms fixture (one product, 15 break vs 20
   no-break mornings) is graded with the hand point; a cross-product fixture gives sum_c w_c (rule - control) and not
   the pooled difference; plug-in weights in a hand draw (not the frozen weights); an unmatched cell is dropped,
   counted and the weights renormalised, with the restricted and unrestricted rule absolutes printed; the feasibility
   read is from counts only, matches weighted_draws' empty draws, and declares a thin cell ungradeable before the run;
   the floor binds the control arm on its own mornings; the plant moves the incremental by plant*w_A(d) per draw and
   the control by exactly 0 (positive controls: a moved control, the wrong product, a moved control point or draw).
 5 FLOOR PER ARM: an arm filling on 9 mornings of a 40-morning union calendar is ungradeable; 10 is graded.
 6 EMPTY-DRAW RULE: 4.99% empty draws -> graded + conditional; exactly 5% -> ungradeable.
 7 QUANTILE: type-7 on a hand list.
 8 CLASSIFIERS: positive (lo > 0), timing (DRIFT / PASS / UNINFORMATIVE at H), placebo (FAIL / PASS / UNINFORMATIVE),
   and the basic-bound disagreement flag on a PASS.
 9 PLANTED EDGE: product level, every bound moves by exactly +0.001; group level, the point moves by the predicted
   shift and every draw moves by plant*cp/C; positive controls: +0.0001 extra on one trade fails both checks, and a
   plant with the right total but the wrong spread (+e on one trade, -e on another morning) fails the bound check.
10 END TO END: grade() on a synthetic arm with a known positive mean gives lo > 0; on a zero-mean arm it does not.
11 RECEIPT: n, block starts = n, the split-date counts, base and derived seed, interpreter version.
"""
import importlib.util
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "p7_resample.py")
spec = importlib.util.spec_from_file_location("p7_resample", PATH)
R = importlib.util.module_from_spec(spec)
spec.loader.exec_module(R)

FAILS = []


def check(ok, msg):
    if not ok:
        FAILS.append(msg)


def _crash(tp, val, tb):
    """A crash still prints every failure already found, then exits 3 (FAIL), never a bare traceback."""
    import traceback
    for f in FAILS:
        print("FAIL", f)
    traceback.print_exception(tp, val, tb)
    print("test_p7_resample: FAIL (crashed after %d failure(s))" % len(FAILS))
    sys.stdout.flush()
    os._exit(3)


sys.excepthook = _crash


class Seq:
    """A stand-in generator whose randrange returns a fixed sequence."""
    def __init__(self, seq):
        self.seq = list(seq)

    def randrange(self, n):
        return self.seq.pop(0)


def days(n, start=1):
    return ["2026-10-%02d" % (start + i) if start + i <= 31 else "2026-11-%02d" % (start + i - 31) for i in range(n)]


# 1 circular blocks
n = 12
starts = list(range(n))
dl = R.circular_draws(n, Seq(starts * 1), draws=1, block=5)
check(len(dl[0]) == n, "1 circular: a draw is not n mornings long")
cnt = [0] * n
k = -(-n // 5)
allidx = R.circular_draws(n, Seq(sum(([s] + [0] * (k - 1) for s in starts), [])), draws=n, block=5)
for s in starts:
    for j in range(5):
        cnt[(s + j) % n] += 1
check(all(c == 5 for c in cnt), "1 circular: arithmetic of the reference count is wrong")
seen = [0] * n
for s, idx in zip(starts, allidx):
    for i in idx[:5]:
        seen[i] += 1
check(seen == [5] * n, "1 circular: a morning is not in exactly 5 blocks %r" % seen)
mov = [0] * n
for s in range(n - 4):
    for j in range(5):
        mov[s + j] += 1
check(mov[:4] == [1, 2, 3, 4] and mov[-4:] == [4, 3, 2, 1], "1 circular: positive control, moving blocks not uneven")

# 2 derived seeds
a = R.circular_draws(20, R.group_rng("xstock_perp"), draws=50)
b = R.circular_draws(20, R.group_rng("crypto_spot"), draws=50)
a2 = R.circular_draws(20, R.group_rng("xstock_perp"), draws=50)
check(a != b, "2 seeds: two groups with the same n share an index stream")
check(a == a2, "2 seeds: one group does not reproduce")
check(R.derived_seed("xstock_perp") == "20261213:xstock_perp", "2 seeds: derived seed string is not base:group")

# 3 uncovered
cal = ["d1", "d2", "d3"]
try:
    t = R.arm_table([("d1", 0.01), ("d1", None), ("d2", 0.02)], cal)
except Exception as e:
    t = {"sums": None, "cnts": None, "covered": None, "uncovered": None, "error": repr(e)}
check(t["sums"] == [0.01, 0.02, 0.0] and t["cnts"] == [1, 1, 0],
      "3 uncovered: an uncovered trade entered the table %s" % t.get("error", ""))
check(t["covered"] == 2 and t["uncovered"] == 1, "3 uncovered: covered/uncovered counts wrong")
try:
    R.arm_table([("d9", 0.0)], cal)
    check(False, "3 uncovered: an off-calendar trade was accepted")
except ValueError:
    pass

# 4 incremental, 4a (Langston 1585513414078373969): matched on the cell (product, offset), never on the morning
def guard(label, fn):
    try:
        return fn()
    except Exception as e:  # a crash in one case is a failure of that case, not of the whole run
        check(False, "%s: crashed %r" % (label, e))
        return None


C35 = days(35)
D35 = R.circular_draws(35, R.group_rng("4a"), draws=2000)
# 4.0 cell tables: an uncovered entry changes no sum or count, and is counted
ct0 = guard("4 cells: an uncovered entry entered the cell table", lambda: R.cell_tables(
    [(C35[0], ("P", 20), 0.01), (C35[0], ("P", 20), None), (C35[1], ("Q", 5), None)], C35)) or {}
check(ct0.get("covered") == 1 and ct0.get("uncovered") == 2
      and guard("4 cells: an uncovered entry entered the cell table",
                lambda: ct0["cells"][("P", 20)]["cnts"][0] == 1 and ct0["cells"][("P", 20)]["sums"][0] == 0.01
                and sum(ct0["cells"][("Q", 5)]["cnts"]) == 0),
      "4 cells: an uncovered entry entered the cell table")
# 4.1 disjoint arms, one product: 15 break mornings, 20 no-break mornings (a control is never on a rule morning)
r1 = R.cell_tables([(C35[i], ("P", 20), 0.004 + 0.004 * (i % 2)) for i in range(15)], C35)   # mean .0058667
c1 = R.cell_tables([(C35[i], ("P", 20), 0.001 + 0.002 * (i % 2)) for i in range(15, 35)], C35)  # mean .002
g1 = guard("4 disjoint", lambda: R.grade_4a(r1, c1, D35)) or {}
rm1 = (8 * 0.004 + 7 * 0.008) / 15
check(g1.get("status") == "graded" and g1.get("incremental", {}).get("status") == "graded",
      "4 disjoint: graded %r" % (g1.get("reason") or g1.get("incremental", {}).get("reason")))
check(abs(g1.get("incremental", {}).get("point", 9) - (rm1 - 0.002)) < 1e-12, "4 disjoint: incremental point")
check(abs(g1.get("control_weighted", {}).get("point", 9) - 0.002) < 1e-12, "4 disjoint: weighted control point")
check(g1.get("paired") is False, "4 disjoint: 4a must be marked not paired")

# 4.2 cross-product: A breaks on days 0-11, B on 12-15; each product's controls on its own no-break mornings
C40 = days(40)
D40 = R.circular_draws(40, R.group_rng("4a-x"), draws=2000)
rx = [(C40[i], ("A", 20), 0.010) for i in range(12)] + [(C40[i], ("B", 30), 0.002) for i in range(12, 16)]
cx = [(C40[i], ("A", 20), 0.004) for i in range(12, 40)] + \
     [(C40[i], ("B", 30), 0.0) for i in list(range(12)) + list(range(16, 40))]
r2, c2 = R.cell_tables(rx, C40), R.cell_tables(cx, C40)
g2 = guard("4 cross-product", lambda: R.grade_4a(r2, c2, D40)) or {}
# w_A = 12/16, w_B = 4/16: incremental = .75 * (.010 - .004) + .25 * (.002 - 0) = .005; weighted control = .75 * .004
check(abs(g2.get("incremental", {}).get("point", 9) - 0.005) < 1e-12,
      "4 cross-product: point %r != 0.005" % g2.get("incremental", {}).get("point"))
check(abs(g2.get("control_weighted", {}).get("point", 9) - 0.003) < 1e-12, "4 cross-product: weighted control point")
check(abs(g2.get("descriptive", {}).get("control_abs_unweighted", 9) - 0.004 * 28 / 64) < 1e-12,
      "4 cross-product: unweighted control descriptive")
check(abs(0.008 - 0.004 * 28 / 64 - 0.005) > 1e-4, "4 cross-product: positive control, pooling the cells gives the same")

# 4.3 plug-in weights in a draw, by hand: draw [0, 1, 12, 20, 20] -> A rule 2 fills, B rule 1; A ctl days 12, 20, 20
# (mean .004), B ctl days 0, 1, 20, 20 (mean 0); w_A(d) = 2/3, w_B(d) = 1/3
m2 = R.match_cells(r2, c2)
wd = guard("4 plug-in", lambda: R.weighted_draws(r2, c2, m2, [[0, 1, 12, 20, 20], [0, 1, 2], [20, 21]])) or ([], [])
exp_i = 2 / 3 * 0.006 + 1 / 3 * 0.002
check(len(wd[0]) == 3 and wd[0][0] is not None and abs(wd[0][0] - exp_i) < 1e-12,
      "4 plug-in: drawn-composition incremental %r != %r" % (wd[0][:1], exp_i))
check(len(wd[1]) == 3 and wd[1][0] is not None and abs(wd[1][0] - 2 / 3 * 0.004) < 1e-12, "4 plug-in: drawn control")
check(abs(exp_i - 0.005) > 1e-4, "4 plug-in: positive control, frozen weights give the same number")
check(wd[0][1:] == [None, None], "4 plug-in: a draw with an unmatched drawn rule cell, or no rule fill, was not empty")

# 4.4 an unmatched cell is dropped from both sides, counted, and the weights renormalised once
r3 = R.cell_tables(rx + [(C40[5], ("C", 40), 0.05)], C40)
# the control holds an UNCOVERED entry in C (a cell with no covered control is still unmatched) and a covered entry in
# a cell the rule never fires, D (not in the unweighted control mean); Langston 1585519593299124325 points 3 and 4
c3 = R.cell_tables(cx + [(C40[20], ("C", 40), None), (C40[21], ("D", 50), 0.9)], C40)
g3 = guard("4 unmatched", lambda: R.grade_4a(r3, c3, D40)) or {}
check(g3.get("dropped_cells") == 1 and abs(g3.get("dropped_rule_fill_share", 9) - 1 / 17) < 1e-12,
      "4 unmatched: an unmatched cell was not dropped and counted %r" % g3.get("dropped_cells"))
check(abs(g3.get("incremental", {}).get("point", 9) - 0.005) < 1e-12, "4 unmatched: the renormalised point moved")
dsc = g3.get("descriptive", {})
check(abs(dsc.get("rule_abs_matched_cells", 9) - 0.008) < 1e-12 and
      abs(dsc.get("rule_abs_all_cells", 9) - (0.128 + 0.05) / 17) < 1e-12,
      "4 unmatched: the restricted and unrestricted rule absolutes are not both printed")
check(abs(dsc.get("control_abs_unweighted", 9) - 0.004 * 28 / 64) < 1e-12,
      "4 unmatched: the unweighted control mean reached a cell outside the matched set %r" % dsc.get("control_abs_unweighted"))

# 4.5 feasibility from counts: a cell whose rule fills once and whose control sits on one morning empties ~1 draw in 4
rf = [(C40[i], ("X", 20), 0.003) for i in range(12)] + [(C40[30], ("Y", 25), 0.003)]
cf = [(C40[i], ("X", 20), 0.001) for i in range(12, 32)] + [(C40[35], ("Y", 25), 0.001)]
r5, c5 = R.cell_tables(rf, C40), R.cell_tables(cf, C40)
g5 = guard("4 feasibility", lambda: R.grade_4a(r5, c5, D40)) or {}
check(g5.get("status") == "ungradeable" and str(g5.get("reason", "")).startswith("feasibility"),
      "4 feasibility: a thin cell was not declared ungradeable before the run %r" % g5.get("reason"))
m5 = R.match_cells(r5, c5)
mask = guard("4 feasibility", lambda: R.empty_mask(r5, c5, m5, D40)) or []
wd5 = guard("4 feasibility", lambda: R.weighted_draws(r5, c5, m5, D40)) or ([], [])
check(mask and [x is None for x in wd5[0]] == mask,
      "4 feasibility: weighted_draws' empty draws differ from the feasibility mask")
junk = {"cells": {c: {"sums": [7.0] * 40, "cnts": t_["cnts"]} for c, t_ in r5["cells"].items()}, "n": 40}
junkc = {"cells": {c: {"sums": [-3.0] * 40, "cnts": t_["cnts"]} for c, t_ in c5["cells"].items()}, "n": 40}
check(R.empty_mask(junk, junkc, m5, D40) == mask, "4 feasibility: the mask read a return, not only counts")

# 4.6 floor per arm, on the arm's own mornings: a control on 9 mornings is ungradeable
c6 = R.cell_tables([(C40[i], ("A", 20), 0.004) for i in range(12, 39, 3)], C40)   # 9 mornings, spread out
r6 = R.cell_tables([(C40[i], ("A", 20), 0.010) for i in range(12)], C40)
g6 = guard("4 floor", lambda: R.grade_4a(r6, c6, D40)) or {}
check(g6.get("status") == "ungradeable" and g6.get("control_firing_mornings") == 9
      and str(g6.get("reason", "")).startswith("firing mornings"), "4 floor: a control on 9 mornings was graded %r"
      % g6.get("reason"))
c6b = R.cell_tables([(C40[i], ("A", 20), 0.004) for i in range(12, 39, 3)] + [(C40[39], ("A", 20), 0.004)], C40)
g6b = guard("4 floor", lambda: R.grade_4a(r6, c6b, D40)) or {}
check(g6b.get("status") == "graded", "4 floor: positive control, a control on 10 mornings was not graded %r"
      % g6b.get("reason"))

# 4.6b the floor counts the MATCHED cells only: a rule arm on 9 matched mornings plus 3 mornings in a dropped cell is
# below the floor (Langston 1585519593299124325 point 2)
r6c = R.cell_tables([(C40[i], ("A", 20), 0.010) for i in range(9)] + [(C40[i], ("Z", 9), 0.02) for i in range(9, 12)],
                    C40)
c6c = R.cell_tables([(C40[i], ("A", 20), 0.004) for i in range(12, 40)], C40)
g6c = guard("4 floor matched", lambda: R.grade_4a(r6c, c6c, D40)) or {}
check(g6c.get("status") == "ungradeable" and g6c.get("rule_firing_mornings") == 9
      and str(g6c.get("reason", "")).startswith("firing mornings"),
      "4 floor matched: the floor counted a dropped cell's mornings %r %r" % (g6c.get("rule_firing_mornings"),
                                                                            g6c.get("reason")))

# 4.6c the published receipt fields (§9.1 bullets 5 and 6) carry their values, not zeros (point 4)
check(g2.get("ctl_mornings_per_cell") == {"min": 28, "median": 32.0, "max": 36},
      "4 receipt: control mornings per cell %r" % g2.get("ctl_mornings_per_cell"))
mk2 = R.empty_mask(r2, c2, m2, D40)
check(g2.get("feasibility", {}).get("predicted_empty_draws") == sum(mk2) and sum(mk2) > 0
      and abs(g2.get("feasibility", {}).get("predicted_empty_share", 9) - sum(mk2) / len(mk2)) < 1e-15,
      "4 receipt: feasibility counts %r, mask %d" % (g2.get("feasibility"), sum(mk2)))
check(g5.get("feasibility", {}).get("predicted_empty_draws") == sum(mask) and sum(mask) > 0,
      "4 receipt: the refused arm's feasibility count %r" % g5.get("feasibility"))

# 4.6d one calendar: a control table on another calendar is REFUSED, whether its length differs or only its dates
# (point 5: _nz yields only in-range mornings, so it graded silently with the numbers moved)
def refused(label, ctl_tab):
    try:
        R.grade_4a(r2, ctl_tab, D40)
    except ValueError as e:
        return "calendar" in str(e)
    except Exception as e:
        check(False, "%s: crashed %r" % (label, e))
        return True
    return False


C28 = C40[12:]
check(refused("4 calendar", R.cell_tables([x for x in cx if x[0] in C28], C28)),
      "4 calendar: a control on a 28-morning calendar was graded against a 40-morning rule")
CS = C40[1:] + [days(41)[40]]
check(refused("4 calendar", R.cell_tables([(CS[C40.index(d)], c, v) for d, c, v in cx], CS)),
      "4 calendar: a control on a same-length shifted calendar was graded")
check(not refused("4 calendar", c2), "4 calendar: positive control, the matching calendar was refused")

# 4.6e the draw index domain: draws built over another calendar length are refused by both graders (Langston
# 1585525707352838185: 40-morning table, draws over 20 -> point 50.5 graded with a bound of [1.0, 1.0])
T40 = R.arm_table([(d, 1.0) for d in C40[:20]] + [(d, 100.0) for d in C40[20:]], C40)
D20 = R.circular_draws(20, R.group_rng("domain"), draws=200)


def dom_refused(label, fn):
    try:
        fn()
    except ValueError as e:
        return "draw index domain" in str(e)
    except Exception as e:
        check(False, "%s: crashed %r" % (label, e))
        return True
    return False


check(dom_refused("4 domain", lambda: R.grade(T40, D20)),
      "4 domain: grade accepted draws over 20 mornings on a 40-morning table")
check(dom_refused("4 domain", lambda: R.grade_4a(r2, c2, D20)),
      "4 domain: grade_4a accepted draws over 20 mornings on a 40-morning pair")
check(not dom_refused("4 domain", lambda: R.grade(T40, D40[:200])) and R.grade(T40, D40[:200]).get("status") == "graded",
      "4 domain: positive control, matching draws were refused or not graded")

# 4.7 the planted edge through 4a: +0.001 on product A's rule fills moves the incremental by plant * w_A(d) per draw,
# the point by plant * w_A, and the control side by exactly 0
r7 = R.cell_tables([(d, c, v + (R.PLANT if c[0] == "A" else 0.0)) for d, c, v in rx], C40)
g7 = guard("4 plant", lambda: R.grade_4a(r7, c2, D40)) or {}
p4 = guard("4 plant", lambda: R.check_plant_4a(g2, g7, r2, "A", D40))
check(p4 == [], "4 plant: the A-rule plant failed check_plant_4a %r" % (p4 or [None])[:2])
check(abs((g7["incremental"]["point"] - g2["incremental"]["point"]) - 0.00075) < 1e-12,
      "4 plant: point did not move by plant * w_A = 0.00075")
c7 = R.cell_tables([(d, c, v + (R.PLANT if c[0] == "A" else 0.0)) for d, c, v in cx], C40)
g7c = guard("4 plant", lambda: R.grade_4a(r7, c7, D40)) or {}
check(any("control" in x for x in R.check_plant_4a(g2, g7c, r2, "A", D40)),
      "4 plant: positive control, a plant that also moved the control passed")
check(R.check_plant_4a(g2, g7, r2, "B", D40) != [], "4 plant: positive control, the wrong product passed")
fake = dict(g7, incremental=dict(g7["incremental"], basic_lo=g7["incremental"]["basic_lo"] + 1e-6))
check(any(x.startswith("incremental basic_lo") for x in R.check_plant_4a(g2, fake, r2, "A", D40)),
      "4 plant: an incremental basic_lo off its identity passed")
fake = dict(g7, control_weighted=dict(g7["control_weighted"], point=g7["control_weighted"]["point"] + 0.01))
check(any(x.startswith("control point") for x in R.check_plant_4a(g2, fake, r2, "A", D40)),
      "4 plant: a moved control point passed")
k0 = next(k for k, s in enumerate(g7["_stats"][1]) if s is not None)
cab = list(g7["_stats"][1])
cab[k0] += 1e-6
fake = dict(g7, _stats=(g7["_stats"][0], cab))
check(any("control moved" in x for x in R.check_plant_4a(g2, fake, r2, "A", D40)),
      "4 plant: a control draw that moved passed")
# the two legs copied from check_plant_group carry their own fences here (Langston point 1, M17/M21 there)
fake = dict(g7, incremental=dict(g7["incremental"], lo=g7["incremental"]["lo"] + 0.01))
check(any(x.startswith("incremental lo moved") for x in R.check_plant_4a(g2, fake, r2, "A", D40)),
      "4 plant: an incremental lo outside the per-draw band passed")
inc_e = list(g2["_stats"][0])
inc_e[k0] = None
fake_b = dict(g2, _stats=(inc_e, g2["_stats"][1]))
check(any("emptiness changed" in x for x in R.check_plant_4a(fake_b, g7, r2, "A", D40)),
      "4 plant: a draw empty before and not after was skipped silently")

# 5 floor per arm
cal40 = days(40)
arm9 = [(d, 0.001) for d in cal40[:9]]
other = [(d, 0.0) for d in cal40]
c = R.calendar(arm9, other)
dlist = R.circular_draws(len(c), random.Random(1), draws=200)
g9 = R.grade(R.arm_table(arm9, c), dlist)
check(g9["status"] == "ungradeable" and g9["firing_mornings"] == 9, "5 floor: 9 firing mornings were graded on the union")
arm10 = [(d, 0.001) for d in cal40[:10]]
g10 = R.grade(R.arm_table(arm10, c), dlist)
check(g10["firing_mornings"] == 10 and g10.get("reason", "").find("firing") < 0, "5 floor: 10 firing mornings refused")

# 6 empty-draw rule
st = [0.01] * 9501 + [None] * 499
bg = R.bound_from_stats(st, 0.01)
check(bg["status"] == "graded" and bg["conditional"], "6 empty: 4.99% empty draws not graded-conditional")
st = [0.01] * 9500 + [None] * 500
bu = R.bound_from_stats(st, 0.01)
check(bu["status"] == "ungradeable", "6 empty: exactly 5% empty draws was graded")
bc = R.bound_from_stats([0.01] * 100, 0.01)
check(bc["status"] == "graded" and not bc["conditional"], "6 empty: no empty draws marked conditional")
# 6b the basic bound's derivation, on ASYMMETRIC stats (constant stats make lo == hi == point, under which the two
# reflections are identical; Langston 1585515865087017112)
sk = [0.001 * (i / 10.0) ** 2 for i in range(100)]
ba = R.bound_from_stats(sk, 0.002)
check(abs(ba["hi"] - ba["lo"]) > 1e-9, "6b basic: positive control, the fixture's lo and hi coincide")
check(abs(ba["basic_lo"] - (2 * 0.002 - ba["hi"])) < 1e-15 and abs(ba["basic_hi"] - (2 * 0.002 - ba["lo"])) < 1e-15,
      "6b basic: basic_lo != 2*point - hi or basic_hi != 2*point - lo")

# 7 quantile
xs = [1.0, 2.0, 3.0, 4.0, 5.0]
check(abs(R.quantile(xs, 0.05) - 1.2) < 1e-12 and abs(R.quantile(xs, 0.95) - 4.8) < 1e-12, "7 quantile: not type 7")

# 8 classifiers
G = lambda lo, hi, blo=None, bhi=None: {"status": "graded", "lo": lo, "hi": hi,
                                        "basic_lo": lo if blo is None else blo, "basic_hi": hi if bhi is None else bhi}
check(R.classify_positive(G(0.0001, 0.01))["verdict"] == "PASS", "8 positive: lo>0 not PASS")
check(R.classify_positive(G(0.0, 0.01))["verdict"] == "FAIL", "8 positive: lo=0 passed")
check(R.classify_positive(G(0.001, 0.01, -0.001))["flag"], "8 positive: basic disagreement not flagged")
check(R.classify_timing(G(0.0006, 0.002))["verdict"] == "DRIFT", "8 timing: L>H not DRIFT")
check(R.classify_timing(G(-0.002, 0.0004))["verdict"] == "PASS", "8 timing: U<H not PASS")
check(R.classify_timing(G(-0.002, 0.0005))["verdict"] == "UNINFORMATIVE", "8 timing: U=H not UNINFORMATIVE")
check(R.classify_timing(G(0.0005, 0.002))["verdict"] == "UNINFORMATIVE", "8 timing: L=H not UNINFORMATIVE")
check(R.classify_placebo(G(0.0001, 0.01), G(0.0006, 0.01))["verdict"] == "FAIL", "8 placebo: effect not FAIL")
check(R.classify_placebo(G(-0.01, 0.01), G(-0.01, 0.0004))["verdict"] == "PASS", "8 placebo: U<H not PASS")
check(R.classify_placebo(G(-0.01, 0.0), G(-0.01, 0.01))["verdict"] == "PASS", "8 placebo: abs U<=0 not PASS")
check(R.classify_placebo(G(-0.01, 0.01), G(-0.01, 0.01))["verdict"] == "UNINFORMATIVE", "8 placebo: wide bound passed")
check(R.classify_timing({"status": "ungradeable"})["verdict"] == "UNGRADEABLE", "8: ungradeable arm classified")
# one conjunct of the effect condition true, the other open: never FAIL (an `or` would make it FAIL)
check(R.classify_placebo(G(0.0001, 0.01), G(-0.01, 0.01))["verdict"] == "UNINFORMATIVE",
      "8 placebo: absolute leg alone above 0 was not UNINFORMATIVE")
check(R.classify_placebo(G(-0.01, 0.01), G(0.0006, 0.01))["verdict"] == "UNINFORMATIVE",
      "8 placebo: incremental leg alone above H was not UNINFORMATIVE")
# the incremental leg's boundary: hi exactly H rules nothing out (the M9 mirror)
check(R.classify_placebo(G(-0.01, 0.01), G(-0.01, R.H))["verdict"] == "UNINFORMATIVE",
      "8 placebo: incremental U=H not UNINFORMATIVE")
# the carrying disjunct is named, and both legs' numbers travel with the verdict
pa_ = R.classify_placebo(G(-0.01, 0.0), G(-0.01, 0.01))
pi_ = R.classify_placebo(G(-0.01, 0.01), G(-0.01, 0.0004))
pb_ = R.classify_placebo(G(-0.01, -0.001), G(-0.01, 0.0004))
check(pa_["carried_by"] == "absolute", "8 placebo: an absolute-carried PASS not named %r" % pa_.get("carried_by"))
check(pi_["carried_by"] == "incremental", "8 placebo: an incremental-carried PASS not named %r" % pi_.get("carried_by"))
check(pb_["carried_by"] == "both", "8 placebo: a PASS carried by both legs not named %r" % pb_.get("carried_by"))
check(pa_.get("legs") == {"abs_lo": -0.01, "abs_hi": 0.0, "inc_lo": -0.01, "inc_hi": 0.01},
      "8 placebo: both legs' numbers not carried %r" % pa_.get("legs"))

# 9 planted edge
rng = random.Random(7)
cal30 = days(30)
qqq = [(d, rng.gauss(0.0, 0.002)) for d in cal30 for _ in range(rng.randint(0, 2))]
oth = [(d, rng.gauss(0.0, 0.002)) for d in cal30 for _ in range(rng.randint(1, 3))]
cg = R.calendar(qqq, oth)
dlist = R.circular_draws(len(cg), R.group_rng("xstock_perp"), draws=500)
tq0 = R.arm_table(qqq, cg)
tq1 = R.arm_table([(d, v + R.PLANT) for d, v in qqq], cg)
pb, pa = R.grade(tq0, dlist), R.grade(tq1, dlist)
check(pb["status"] == "graded", "9 plant: product fixture not gradeable")
check(R.check_plant_product(pb, pa) == [], "9 plant: product bounds did not all move by +0.001")
tg0 = R.arm_table(qqq + oth, cg)
tg1 = R.arm_table([(d, v + R.PLANT) for d, v in qqq] + oth, cg)
sb, sa = R.boot_stats(tg0, dlist), R.boot_stats(tg1, dlist)
pred = R.predicted_group_shift(tq0["covered"], tg0["covered"])
gb, ga = R.grade(tg0, dlist), R.grade(tg1, dlist)
check(abs((ga["point"] - gb["point"]) - pred) < R.TOL, "9 plant: group point did not move by the predicted shift")
gplant = R.check_plant_group(gb, ga, sb, sa, tq0, tg0, dlist, pred)
check(gplant == [], "9 plant: a group draw did not move by plant*cp/C %r" % gplant[:2])
check(abs((ga["lo"] - gb["lo"]) - pred) > R.TOL, "9 plant: fixture too regular, group lo moved by the constant")
bad = [(d, v + R.PLANT) for d, v in qqq]
bad[0] = (bad[0][0], bad[0][1] + 0.0001)
tqb = R.arm_table(bad, cg)
check(R.check_plant_product(pb, R.grade(tqb, dlist)) != [], "9 plant: positive control, a wrong plant passed (product)")
tgb = R.arm_table(bad + oth, cg)
sbad = R.boot_stats(tgb, dlist)
gbad = R.check_plant_group(gb, R.grade(tgb, dlist), sb, sbad, tq0, tg0, dlist, pred)
check(gbad != [], "9 plant: positive control, a wrong plant passed (group)")
# the per-draw failure count is the full count, not a cap: compare with an independent count
day0 = bad[0][0]
nfail = sum(1 for idx in dlist if any(cg[i] == day0 for i in idx))
msg = [m for m in gbad if "draws failed the per-draw shift" in m]
check(nfail > 6 and msg and msg[0].startswith("%d of %d" % (nfail, len(dlist))),
      "9 plant: the failing-draw count %r is not the independent count %d" % (msg[:1], nfail))
# the graded output: lo/hi must move inside [m, M] of the per-draw shifts. A fake 'after' whose draws all move right but
# whose lo is off fails only this check.
ga_off = dict(ga, lo=ga["lo"] + 0.01)
check(any(m.startswith("lo moved") for m in R.check_plant_group(gb, ga_off, sb, sa, tq0, tg0, dlist, pred)),
      "9 plant: a group lo outside [m, M] passed")
ga_boff = dict(ga, basic_lo=ga["basic_lo"] + 0.01)
check(any(m.startswith("basic_lo moved") for m in R.check_plant_group(gb, ga_boff, sb, sa, tq0, tg0, dlist, pred)),
      "9 plant: a group basic_lo outside its bound passed")
# the identity catches the swapped reflection, which a band does not: basic built off the wrong percentile on both
# sides (Langston's measured survivor)
sw = lambda g: dict(g, basic_lo=2 * g["point"] - g["lo"], basic_hi=2 * g["point"] - g["hi"])
check(abs((ga["hi"] - gb["hi"]) - (ga["lo"] - gb["lo"])) > 1e-9, "9 plant: positive control, d(lo) == d(hi)")
check(any(m.startswith("basic_") for m in R.check_plant_group(sw(gb), sw(ga), sb, sa, tq0, tg0, dlist, pred)),
      "9 plant: a swapped basic reflection passed the group check")
ga_bhoff = dict(ga, basic_hi=ga["basic_hi"] + 0.01)
check(any(m.startswith("basic_hi moved") for m in R.check_plant_group(gb, ga_bhoff, sb, sa, tq0, tg0, dlist, pred)),
      "9 plant: a group basic_hi off its identity passed")
ga_poff = dict(ga, point=ga["point"] + 0.01)
check(any(m.startswith("point moved") for m in R.check_plant_group(gb, ga_poff, sb, sa, tq0, tg0, dlist, pred)),
      "9 plant: a group point off the prediction passed")
# emptiness: a draw empty before and not after is a failure, not a silent skip
sb_e, sa_e = list(sb), list(sa)
sb_e[0] = None
check(any("emptiness changed" in m for m in R.check_plant_group(gb, ga, sb_e, sa_e, tq0, tg0, dlist, pred)),
      "9 plant: a draw whose emptiness changed passed")
# product level: the basic bounds are checked too (a fake 'after' moving point/lo/hi right and basic_lo wrong)
pa_off = dict(pa, basic_lo=pa["basic_lo"] + 0.0005)
check(any(m.startswith("basic_lo") for m in R.check_plant_product(pb, pa_off)), "9 plant: product basic_lo not checked")
pa_off = dict(pa, basic_hi=pa["basic_hi"] + 0.0005)
check(any(m.startswith("basic_hi") for m in R.check_plant_product(pb, pa_off)), "9 plant: product basic_hi not checked")

# 9b thin arm: real draws that come out empty. Fills on 3 of 40 mornings, so a block misses them all with probability
# 25/40 and an 8-block draw with probability (25/40)^8 ~ 2.3%: under the 5% line, so the bound is graded-conditional.
cal40 = days(40)
thin_days = [cal40[i] for i in (0, 13, 26)]
thin = [(d, 0.001) for d in thin_days]
tt = R.arm_table(thin, cal40)
dl40 = R.circular_draws(40, R.group_rng("thin"), draws=2000)
st = R.boot_stats(tt, dl40)
indep_empty = [k for k, idx in enumerate(dl40) if sum(tt["cnts"][i] for i in idx) == 0]
check(len(indep_empty) > 0, "9b thin: positive control, no draw came out empty")
check([k for k, s in enumerate(st) if s is None] == indep_empty,
      "9b thin: boot_stats' empty draws differ from the independent count")
bt = R.bound_from_stats(st, 0.001)
check(bt["empty_draws"] == len(indep_empty), "9b thin: bound's empty-draw count %r != %d" % (bt.get("empty_draws"),
                                                                                           len(indep_empty)))
check(bt.get("status") == "graded" and bt.get("conditional") is True,
      "9b thin: %d empty of 2000 was not graded-conditional %r" % (len(indep_empty), bt.get("status")))
# a plant whose total is right (the point moves by exactly +0.001) but whose spread is wrong: +e on the first trade,
# -e on a trade of a different morning. Only a bound check can see it.
sk = [(d, v + R.PLANT) for d, v in qqq]
j = next(i for i, (d, _) in enumerate(sk) if d != sk[0][0])
sk[0] = (sk[0][0], sk[0][1] + 0.003)
sk[j] = (sk[j][0], sk[j][1] - 0.003)
gs = R.grade(R.arm_table(sk, cg), dlist)
check(abs((gs["point"] - pb["point"]) - R.PLANT) < R.TOL, "9 plant: the skewed fixture's point did not move by +0.001")
check(R.check_plant_product(pb, gs) != [], "9 plant: positive control, a plant with the right total but wrong spread passed")

# 10 end to end
rng = random.Random(11)
c60 = days(60)
pos = [(d, 0.004 + rng.gauss(0.0, 0.002)) for d in c60 for _ in range(2)]
zer = [(d, rng.gauss(0.0, 0.002)) for d in c60 for _ in range(2)]
dl60 = R.circular_draws(60, R.group_rng("crypto_spot"), draws=1000)
gp = R.grade(R.arm_table(pos, c60), dl60)
gz = R.grade(R.arm_table(zer, c60), dl60)
check(gp["status"] == "graded" and gp["lo"] > 0, "10 e2e: a known positive mean did not give lo > 0")
check(gz["lo"] <= 0 < gz["hi"], "10 e2e: a zero-mean arm gave a bound excluding 0")

# 11 receipt
rc = R.receipt("xstock_perp", ["2026-10-30", "2026-10-31", "2026-11-01", "2026-11-02"])
check(rc["n"] == 4 and rc["block_starts"] == 4, "11 receipt: n / block starts")
check(rc["mornings_before_2026-11-01"] == 2 and rc["mornings_from_2026-11-01"] == 2, "11 receipt: split counts")
check(rc["derived_seed"] == "20261213:xstock_perp" and rc["python"].count(".") == 2, "11 receipt: seed / python")
check("R2(a)" in rc.get("plant_group_blind_to", ""), "11 receipt: the group plant check's blind spot is not named")

if FAILS:
    for f in FAILS:
        print("FAIL", f)
    print("test_p7_resample: FAIL (%d failure(s))" % len(FAILS))
    sys.exit(3)
print("test_p7_resample: PASS (0 failure(s))")
