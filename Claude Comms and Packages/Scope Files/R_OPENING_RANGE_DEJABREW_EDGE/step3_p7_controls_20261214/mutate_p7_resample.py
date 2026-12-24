#!/usr/bin/env python3
"""Mutants for p7_resample.py: each must make test_p7_resample.py FAIL, judged by exit code AND the expected failure
line. Exit 0 = every mutant killed and the unmutated control passes. Anchors are single lines (eol unspecified).

    python -I mutate_p7_resample.py"""
import os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, 'p7_resample.py')
TEST = os.path.join(HERE, 'test_p7_resample.py')
# (name, find, replace, expected failure text)
MUTANTS = [
    ("M1 moving blocks: no wrap", "            idx.extend((s + j) % n for j in range(block))",
     "            idx.extend(min(s + j, n - 1) for j in range(block))", "1 circular: a morning is not in exactly 5"),
    ("M2 one shared generator, not derived per group", "    return random.Random(derived_seed(group, seed))",
     "    return random.Random(seed)", "2 seeds: two groups with the same n share"),
    ("M3 an uncovered trade enters as 0", "        if v is None:  # uncovered (R2(a))", "        if v is None and False:",
     "3 uncovered: an uncovered trade entered"),
    ("M4 4a pairs on the morning instead of the cell (the old behaviour, Langston 1585513414078373969)",
     "            for i, k, s in cnz:",
     "            for i, k, s in [x for x in cnz if any(x[0] == j for j, _, _ in rnz)]:", "4 disjoint: graded"),
    ("M5 the floor counts the union calendar", '    firing = sum(1 for c in table["cnts"] if c > 0)',
     '    firing = len(table["cnts"])', "5 floor: 9 firing mornings were graded"),
    ("M6 the empty-draw limit is strict", "    if share >= EMPTY_LIMIT:", "    if share > EMPTY_LIMIT:",
     "6 empty: exactly 5% empty draws was graded"),
    ("M7 empty draws dropped silently, never conditional", '    res.update({"status": "graded", "conditional": empty > 0,',
     '    res.update({"status": "graded", "conditional": False,', "6 empty: 4.99% empty draws not graded-conditional"),
    ("M8 quantile rounds down instead of interpolating", "    return xs_sorted[lo] + (h - lo) * (xs_sorted[hi] - xs_sorted[lo])",
     "    return xs_sorted[lo]", "7 quantile: not type 7"),
    ("M9 timing: a bound touching H passes", "    if hi < H:", "    if hi <= H:", "8 timing: U=H not UNINFORMATIVE"),
    ("M10 placebo: a wide bound passes", "    if a_out or i_out:", "    if True:",
     "8 placebo: wide bound passed"),
    ("M11 positive: the basic-bound flag is never raised", '    vb = "PASS" if g["basic_lo"] > 0 else "FAIL"',
     '    vb = "PASS"', "8 positive: basic disagreement not flagged"),
    ("M12 group plant checked against the constant shift, not per draw",
     "        want = plant * cp / cg", "        want = plant",
     "9 plant: a group draw did not move by plant*cp/C"),
    ("M13 product plant check ignores the bounds", '    for key in ("point", "lo", "hi", "basic_lo", "basic_hi"):',
     '    for key in ("point",):', "9 plant: positive control, a plant with the right total but wrong spread passed"),
    ("M14 receipt counts the split date on the wrong side", "    before = sum(1 for d in cal if d < SPLIT_DATE)",
     "    before = sum(1 for d in cal if d <= SPLIT_DATE)", "11 receipt: split counts"),
    # Langston's eight probes at af206b081 (1585511673303801993): the five real survivors and the cap, now fenced
    ("M15 placebo FAIL needs only one conjunct", "    if alo > 0 and ilo > H:", "    if alo > 0 or ilo > H:",
     "8 placebo: absolute leg alone above 0 was not UNINFORMATIVE"),
    ("M16 placebo incremental leg passes at U = H", "    i_out = ihi < H", "    i_out = ihi <= H",
     "8 placebo: incremental U=H not UNINFORMATIVE"),
    ("M17 group plant ignores a change of emptiness", "        if (b is None) != (a is None):", "        if False:",
     "9 plant: a draw whose emptiness changed passed"),
    ("M18 an empty draw scores 0, not no statistic", "        out.append(s / c if c else None)",
     "        out.append(s / c if c else 0.0)", "9b thin: boot_stats' empty draws differ"),
    ("M19 product plant check drops the basic bounds", '    for key in ("point", "lo", "hi", "basic_lo", "basic_hi"):',
     '    for key in ("point", "lo", "hi"):', "9 plant: product basic_lo not checked"),
    ("M20 the failing-draw count is a cap",
     '        bad.append("%d of %d draws failed the per-draw shift (first 5: %s)" % (len(failed), len(draw_lists),',
     '        bad.append("%d of %d draws failed the per-draw shift (first 5: %s)" % (min(len(failed), 6), len(draw_lists),',
     "9 plant: the failing-draw count"),
    # the new checks themselves
    ("M21 group lo/hi not held to [m, M]", '        for key, lo_b, hi_b in (("lo", m, M), ("hi", m, M)):',
     '        for key, lo_b, hi_b in (("lo", -1, 1), ("hi", -1, 1)):', "9 plant: a group lo outside [m, M] passed"),
    ("M22 group basic bounds not held to their identity", "        want_b = 2 * dp - (after[other] - before[other])",
     "        want_b = after[key] - before[key]", "9 plant: a group basic_lo outside its bound passed"),
    ("M23 group point not checked", '    if abs((after_g["point"] - before_g["point"]) - predicted) > tol:',
     "    if False:", "9 plant: a group point off the prediction passed"),
    ("M24 the carrying disjunct is not named",
     '        return "PASS", ("both" if a_out and i_out else "absolute" if a_out else "incremental")',
     '        return "PASS", "both"', "8 placebo: an absolute-carried PASS not named"),
    ("M25 the receipt drops the plant check's blind spot",
     '            "python": "%d.%d.%d" % sys.version_info[:3], "plant_group_blind_to": PLANT_GROUP_BLIND}',
     '            "python": "%d.%d.%d" % sys.version_info[:3]}', "11 receipt: the group plant check's blind spot"),
    # 4a as ruled (1585513414078373969)
    ("M26 4a pools the cells into one", '        t = cells.setdefault(cell, {"sums": [0.0] * n, "cnts": [0] * n})',
     '        t = cells.setdefault("all", {"sums": [0.0] * n, "cnts": [0] * n})', "4 cross-product: point"),
    ("M27 4a keeps an unmatched cell", "    matched = sorted(c for c in rule_fill if ctl_fill.get(c, 0) > 0)",
     "    matched = sorted(rule_fill)", "4 unmatched: an unmatched cell was not dropped"),
    ("M28 4a renormalises over the surviving cells",
     "                empty = True   # all-or-nothing (ruling 4): never renormalise over the surviving cells",
     "                continue", "4 feasibility: weighted_draws' empty draws differ from the feasibility mask"),
    ("M29 4a floor ignores the control arm", "    if rf < FLOOR or cf < FLOOR:", "    if rf < FLOOR:",
     "4 floor: a control on 9 mornings was graded"),
    ("M30 4a plant predicts the product-level constant",
     '    pred = plant * sum(w for c, w in m["weights"].items() if c[0] == product)', "    pred = plant",
     "4 plant: the A-rule plant failed check_plant_4a"),
    ("M31 4a plant ignores the control's reported numbers",
     '    for ckey in ("point", "lo", "hi", "basic_lo", "basic_hi"):  # the control side: must not move',
     "    for ckey in ():", "4 plant: a moved control point passed"),
    ("M32 4a plant ignores a control draw", "        if abs(ac[k] - bc[k]) > tol:", "        if False:",
     "4 plant: a control draw that moved passed"),
    ("M33 4a feasibility ignores the control side", "            if sum(mult[i] * k for i, k in cnz) == 0:",
     "            if False:", "4 feasibility: a thin cell was not declared ungradeable"),
    ("M34 4a cell table enters an uncovered entry as 0",
     "        if v is None:  # uncovered: counted beside the table, never entered as 0 (R2(a))",
     "        if v is None and False:", "4 cells: an uncovered entry entered the cell table"),
    # Langston 1585515865087017112
    ("M35 basic bound built off the wrong percentile",
     '                "basic_lo": 2 * point - hi, "basic_hi": 2 * point - lo, "width": hi - lo})',
     '                "basic_lo": 2 * point - lo, "basic_hi": 2 * point - hi, "width": hi - lo})',
     "6b basic: basic_lo != 2*point - hi"),
    ("M36 4a weights by the control count instead of the rule count",
     "            tot += rc  # the weights: the RULE's drawn composition (ruling 1), never the control's",
     "            tot += cc",
     "4 disjoint: incremental point"),
    ("M37 4a plant skips the incremental basic identity",
     '    bad.extend("incremental " + x for x in _basic_identity(before["incremental"], after["incremental"], tol))',
     "    pass", "4 plant: an incremental basic_lo off its identity passed"),
    # Langston 1585519593299124325
    ("M38 4a accepts a control on another calendar",
     '    if rule.get("cal") is None or rule.get("cal") != ctl.get("cal"):',
     '    if False:', "4 calendar: a control on a 28-morning calendar"),
    ("M39 4a plant drops the incremental band",
     "            if not (lo_b - tol <= d <= hi_b + tol):  # 4a band",
     "            if False:", "4 plant: an incremental lo outside the per-draw band passed"),
    ("M40 4a plant skips the emptiness guard",
     "        if (bi[k] is None) != (ai[k] is None) or (bc[k] is None) != (ac[k] is None):  # 4a emptiness",
     "        if False:", "4 plant: a draw empty before and not after"),
    ("M41 4a floor counts the dropped cells",
     '    rf = _firing(rule["cells"], m["matched"])', '    rf = _firing(rule["cells"], allr)',
     "4 floor matched: the floor counted a dropped cell"),
    ("M42 4a matches a control cell with no covered entry",
     '    ctl_fill = {c: sum(t["cnts"]) for c, t in ctl["cells"].items()}',
     '    ctl_fill = {c: 1 for c in ctl["cells"]}', "4 unmatched: an unmatched cell was not dropped"),
    ("M43 4a control mornings per cell zeroed",
     '    km = [sum(1 for x in ctl["cells"][c]["cnts"] if x > 0) for c in matched]',
     '    km = [0 for c in matched]', "4 receipt: control mornings per cell"),
    ("M44 4a feasibility counts zeroed",
     '    res["feasibility"] = {"predicted_empty_draws": sum(mask), "predicted_empty_share": pshare}',
     '    res["feasibility"] = {"predicted_empty_draws": 0, "predicted_empty_share": 0.0}',
     "4 receipt: feasibility counts"),
    ("M45 4a unweighted control mean over every control cell",
     '                           "control_abs_unweighted": _pooled_mean(ctl["cells"], m["matched"])}}',
     '                           "control_abs_unweighted": _pooled_mean(ctl["cells"], list(ctl["cells"]))}}',
     "4 unmatched: the unweighted control mean reached a cell outside"),
    # Langston 1585525707352838185
    ("M46 grade accepts draws over another calendar length",
     '    check_draw_domain(table.get("n"), draw_lists)  # absolute and paired arms', "    pass",
     "4 domain: grade accepted draws over 20 mornings"),
    ("M47 grade_4a accepts draws over another calendar length",
     '    check_draw_domain(rule["n"], draw_lists)  # 4a: the calendar fence compares the tables; this compares the draws',
     "    pass", "4 domain: grade_4a accepted draws over 20 mornings"),
]


def run(path):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    p = subprocess.run([sys.executable, '-I', '-B', TEST, path], capture_output=True, text=True, timeout=600, env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(TARGET, encoding='utf-8').read()
    rc, out = run(TARGET)
    print('control (unmutated): exit %d' % rc)
    if rc != 0:
        print(out[-600:])
        return 1
    killed = 0
    with tempfile.TemporaryDirectory(prefix='mut_p7r_') as tmp:
        for name, a, b, expect in MUTANTS:
            n = src.count(a)
            if n != 1:
                print('REFUSED: %s anchor found %d times' % (name, n))
                return 1
            sub = os.path.join(tmp, 'm%02d' % len(os.listdir(tmp)))   # a fresh folder per mutant (no stale bytecode)
            os.mkdir(sub)
            path = os.path.join(sub, 'p7_resample.py')
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(src.replace(a, b))
            assert open(path, encoding='utf-8').read() != src
            rc, out = run(path)
            ok = rc != 0 and expect in out
            killed += ok
            print('%s %s: exit %d%s' % ('KILLED ' if ok else 'SURVIVED', name, rc, '' if ok else ' | ' + out[-400:]))
    print('mutate_p7_resample: %d/%d killed' % (killed, len(MUTANTS)))
    return 0 if killed == len(MUTANTS) else 1


if __name__ == '__main__':
    sys.exit(main())
