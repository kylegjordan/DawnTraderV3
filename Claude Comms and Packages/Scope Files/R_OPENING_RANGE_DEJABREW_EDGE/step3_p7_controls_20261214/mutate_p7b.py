#!/usr/bin/env python3
"""Mutants for the P7b import refactor: each must make the equivalence proof or the smoke test FAIL, judged by exit code
AND the expected failure line. Exit 0 = every mutant killed and the unmutated control passes.

    python -I mutate_p7b.py --old <p6b_price.py at the P6B receipt commit>

The old file is the receipt blob, read by the caller with `git show <ref>:<path> > <file>` (never from a worktree)."""
import argparse, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
NEW = os.path.join(os.path.dirname(HERE), 'step3_p6b_pricing_20261214', 'p6b_price.py')
PROOF = os.path.join(HERE, 'p7b_prove_equiv.py')
SMOKE = os.path.join(HERE, 'test_p7b_import_smoke.py')
# (name, find, replace, which, expected failure text)
MUTANTS = [
    ("M1 the __main__ guard is removed (the run happens at import)", "if __name__ == '__main__':",
     "if True:", "smoke", "FAIL 1 import exits 0"),
    ("M2 a helper changes (rule A holds 9 bars)", "    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]",
     "    a_bars = [entry_t + timedelta(minutes=i) for i in range(9)]", "proof", "FAIL 2 the 12 helpers"),
    ("M2s the same helper change is caught by the smoke test", "    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]",
     "    a_bars = [entry_t + timedelta(minutes=i) for i in range(9)]", "smoke", "FAIL 2 helpers exposed"),
    ("M3 a pipeline name is dropped from global", "    global ap, ar, ", "    global ar, ", "proof", "FAIL 4 global covers"),
    ("M4 a pipeline statement changes", "    need_bars = {(t['tbl'], t['sym'], t['d0']) for t in trades}",
     "    need_bars = {(t['tbl'], t['sym'], t['date']) for t in trades}", "proof", "FAIL 3 main runs the old pipeline"),
    ("M5 the argv edit is replaced by a fixed list", "    a = ap.parse_args(argv)", "    a = ap.parse_args([])",
     "proof", "FAIL 3 main runs the old pipeline"),
    ("M6 a statement is added after the guard", "    main()",
     "    main()\nprint('extra')", "proof", "FAIL 5 the only addition"),
    ("M7 a constant before the pipeline changes", "WIN_US = 10_000_000", "WIN_US = 11_000_000", "proof",
     "FAIL 1 the 35 statements"),
]


def run(which, old, new):
    cmd = [sys.executable, '-I', PROOF, old, new] if which == 'proof' else [sys.executable, '-I', SMOKE, '--pricing', new]
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    return p.returncode, p.stdout + p.stderr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--old', required=True)
    old = os.path.abspath(ap.parse_args().old)
    src = open(NEW, encoding='utf-8').read()
    for which in ('proof', 'smoke'):
        rc, out = run(which, old, NEW)
        print('control (unmutated) %s: exit %d' % (which, rc))
        if rc != 0:
            print(out[-600:])
            return 1
    killed = 0
    with tempfile.TemporaryDirectory(prefix='mut_p7b_') as tmp:
        for name, a, b, which, expect in MUTANTS:
            n = src.count(a)
            if n != 1:
                print('REFUSED: %s anchor found %d times' % (name, n))
                return 1
            path = os.path.join(tmp, 'p6b_price.py')
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(src.replace(a, b))
            assert open(path, encoding='utf-8').read() != src
            rc, out = run(which, old, path)
            ok = rc != 0 and expect in out
            killed += ok
            print('%s %s: exit %d%s' % ('KILLED ' if ok else 'SURVIVED', name, rc, '' if ok else ' | ' + out[-300:]))
    print('mutate_p7b: %d/%d killed' % (killed, len(MUTANTS)))
    return 0 if killed == len(MUTANTS) else 1


if __name__ == '__main__':
    sys.exit(main())
