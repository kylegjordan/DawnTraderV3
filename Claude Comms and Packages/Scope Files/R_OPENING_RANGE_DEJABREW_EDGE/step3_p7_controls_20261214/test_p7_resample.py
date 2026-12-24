#!/usr/bin/env python3
"""Tests for p7_resample.py (P7_NOTES §9.1). Synthetic fixtures only; no staging read. Exit 0 = PASS, 3 = FAIL.
Run: python test_p7_resample.py [path/to/p7_resample.py]   (the path lets the mutation harness point it at a mutant)

 1 CIRCULAR BLOCKS: with every start taken once, each morning appears in exactly 5 blocks; positive control, the same
   count under moving blocks (starts 0..n-5, no wrap) gives the edge mornings 1..4. A draw has length n.
 2 DERIVED SEEDS: two groups with the same n get different draws; one group reproduces; the seed string is "base:group".
 3 UNCOVERED NEVER ENTERS AS 0: an uncovered trade changes neither sums nor counts, and is counted.
 4 INCREMENTAL: hand-computed weighted mean of per-morning differences; a morning with no control entry is dropped
   and counted (positive control: scoring it against 0 would give a different number).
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

# 4 incremental
rule = R.arm_table([("d1", 0.010), ("d1", 0.020), ("d2", 0.005), ("d3", 0.030)], cal)
ctl = R.arm_table([("d1", 0.004), ("d1", 0.006), ("d2", 0.001), ("d3", None)], cal)
# d1: rule mean .015, ctl mean .005, w 2 -> 2*.010 ; d2: .005-.001=.004, w 1 ; d3 dropped (control has no covered entry)
exp = (2 * 0.010 + 1 * 0.004) / 3
try:
    inc = R.incremental_table(rule, ctl)
    got = sum(inc["sums"]) / sum(inc["cnts"])
except Exception as e:
    inc, got = {"dropped_no_control": None}, repr(e)
check(isinstance(got, float) and abs(got - exp) < 1e-12, "4 incremental: weighted mean %r != %r" % (got, exp))
check(inc["dropped_no_control"] == 1, "4 incremental: the no-control morning was not counted as dropped")
wrong = (2 * 0.010 + 1 * 0.004 + 1 * 0.030) / 4
check(not isinstance(got, float) or abs(got - wrong) > 1e-6, "4 incremental: positive control, dropping made no difference to the fixture")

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
check(R.check_plant_group(sb, sa, tq0, tg0, dlist) == [], "9 plant: a group draw did not move by plant*cp/C")
check(abs((ga["lo"] - gb["lo"]) - pred) > R.TOL, "9 plant: fixture too regular, group lo moved by the constant")
bad = [(d, v + R.PLANT) for d, v in qqq]
bad[0] = (bad[0][0], bad[0][1] + 0.0001)
tqb = R.arm_table(bad, cg)
check(R.check_plant_product(pb, R.grade(tqb, dlist)) != [], "9 plant: positive control, a wrong plant passed (product)")
check(R.check_plant_group(sb, R.boot_stats(R.arm_table(bad + oth, cg), dlist), tq0, tg0, dlist) != [],
      "9 plant: positive control, a wrong plant passed (group)")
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

if FAILS:
    for f in FAILS:
        print("FAIL", f)
    print("test_p7_resample: FAIL (%d failure(s))" % len(FAILS))
    sys.exit(3)
print("test_p7_resample: PASS (0 failure(s))")
