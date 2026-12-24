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
    ("M3 an uncovered trade enters as 0", "        if v is None:", "        if v is None and False:",
     "3 uncovered: an uncovered trade entered"),
    ("M4 a no-control morning is scored against a control mean of 0", "        if rc > 0 and cc == 0:",
     "        if rc > 0 and cc == 0 and False:", "4 incremental: weighted mean"),
    ("M5 the floor counts the union calendar", '    firing = sum(1 for c in table["cnts"] if c > 0)',
     '    firing = len(table["cnts"])', "5 floor: 9 firing mornings were graded"),
    ("M6 the empty-draw limit is strict", "    if share >= EMPTY_LIMIT:", "    if share > EMPTY_LIMIT:",
     "6 empty: exactly 5% empty draws was graded"),
    ("M7 empty draws dropped silently, never conditional", '    res.update({"status": "graded", "conditional": empty > 0,',
     '    res.update({"status": "graded", "conditional": False,', "6 empty: 4.99% empty draws not graded-conditional"),
    ("M8 quantile rounds down instead of interpolating", "    return xs_sorted[lo] + (h - lo) * (xs_sorted[hi] - xs_sorted[lo])",
     "    return xs_sorted[lo]", "7 quantile: not type 7"),
    ("M9 timing: a bound touching H passes", "    if hi < H:", "    if hi <= H:", "8 timing: U=H not UNINFORMATIVE"),
    ("M10 placebo: a wide bound passes", "    if ahi <= 0 or ihi < H:", "    if True:",
     "8 placebo: wide bound passed"),
    ("M11 positive: the basic-bound flag is never raised", '    vb = "PASS" if g["basic_lo"] > 0 else "FAIL"',
     '    vb = "PASS"', "8 positive: basic disagreement not flagged"),
    ("M12 group plant checked against the constant shift, not per draw",
     "        if abs((a - b) - plant * cp / cg) > tol:", "        if abs((a - b) - plant) > tol:",
     "9 plant: a group draw did not move by plant*cp/C"),
    ("M13 product plant check ignores the bounds", '    for key in ("point", "lo", "hi", "basic_lo", "basic_hi"):',
     '    for key in ("point",):', "9 plant: positive control, a plant with the right total but wrong spread passed"),
    ("M14 receipt counts the split date on the wrong side", "    before = sum(1 for d in cal if d < SPLIT_DATE)",
     "    before = sum(1 for d in cal if d <= SPLIT_DATE)", "11 receipt: split counts"),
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
