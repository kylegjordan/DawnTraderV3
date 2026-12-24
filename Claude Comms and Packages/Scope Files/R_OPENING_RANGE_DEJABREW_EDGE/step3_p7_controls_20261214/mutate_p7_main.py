#!/usr/bin/env python3
"""Mutants for p7_main.py: each must make test_p7_main.py FAIL, judged by exit code AND the expected failure line.
Exit 0 = every mutant killed and the unmutated control passes. Anchors are single lines (eol unspecified). Each
mutant's folder carries copies of p7_controls.py, p7_builders.py and p7_resample.py (p7_main loads them from its own
folder); the stand-in pricing module and walk19a come from the test, as in the unmutated run.
Not a mutant, by design: dropping the 989 key-SET comparison alone. Every key-set difference is also a per-key
difference (bars.get(k) differs), so that mutant is equivalent; the key-set line stays as Langston ruled it, and M8
proves the per-key compare.

    python -I mutate_p7_main.py"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, 'p7_main.py')
TEST = os.path.join(HERE, 'test_p7_main.py')
SIBLINGS = ('p7_controls.py', 'p7_builders.py', 'p7_resample.py')
# (name, find, replace, expected failure text)
MUTANTS = [
    ("M1 MEASURED accepted", "        raise Refused(RULING_III, 2)", "        pass", "2 measured"),
    ("M2 p6b exit 3 swallowed", "    if code != 0:", "    if code not in (0, 3):", "3 exit 3 re-raised"),
    ("M3 MISMATCH not checked", "    if mod.MISMATCH:", "    if False:", "3 mismatch"),
    ("M4 trades sha not checked", "    if trades_sha != a.expect_trades_sha:", "    if False:", "3 badsha"),
    ("M5 blob not checked", "    if blob != a.expect_blob:", "    if False:", "3 wrong blob"),
    ("M6 main returning without exit read as 0",
     '        raise Refused("p6b_price.main returned without exiting: no exit code to read")', "        code = 0",
     "3 return"),
    ("M7 a second pricing instance after main", "    trades_sha = run_p6b(mod, p6b_argv, out6)",
     "    trades_sha = run_p6b(mod, p6b_argv, out6); B._P = B.load_pricing(a.pricing)", "1 happy"),
    ("M8 989 per-key bars not compared", "    differ = sum(1 for k in need if bars.get(k) != mod.bars.get(k))",
     "    differ = 0", "4 perturb989"),
    ("M9 outside-989 count not compared", '    if st["outside_989"] != mod.skipped:', "    if False:",
     "4 skipped_off"),
    ("M10 differing duplicate on a widened key kept", "    if wide_conflicts:", "    if False:",
     "4 differing duplicate"),
    ("M11 missing residual not refused", "    missing = [k for k in prods if k not in mod.resid]",
     "    missing = []", "5 missing residual"),
    ("M12 the gate runs ahead of the lookup", "        L, bid, ask = mod.lookup(key, instant_us, off_for(key))",
     '        if key in excluded:\n            census["fill:resid_gate"] += 1\n            return None\n'
     "        L, bid, ask = mod.lookup(key, instant_us, off_for(key))", "5 the gate never runs ahead"),
    ("M13 residual kind ignores the arm", '    i = 0 if kind == "class" else 1', "    i = 1",
     "5 the -10 s arm reads the class residual"),
    ("M14 population not checked", "    if longs != need_g:", "    if False:", "6 population"),
    ("M15 import set not checked", "    if found:", "    if False:", "7 import set"),
    ("M16 out-dir freshness not checked", "    if os.path.lexists(a.out_dir):", "    if False:",
     "2 existing out-dir"),
    ("M17 ASSUMED allowed off xStock spot", '    if a.instant != "end_of_minute" and a.group != SPOT_GROUP:',
     "    if False:", "2 assumed on perp"),
    ("M18 entry filled at the bid", '        return ask if side == "ask" else bid', "        return bid",
     "8 ask in, bid out"),
    ("M19 the -10 s arm keeps the own offset",
     '            return mod.XPERP[sym] if offset_arm == "primary" else mod.XPERP_CLASS',
     "            return mod.XPERP[sym]", "8 offsets per snap and arm"),
    ("M20 p6b --out-dir passed through",
     '    if any(x == "--out-dir" or x.startswith("--out-dir=") for x in p6b):', "    if False:",
     "2 p6b out-dir passed through"),
    ("M21 suppressed legs not counted",
     '            census["fill:resid_gate"] += 1          # only ever a quote-covered leg (make_row :323)',
     "            pass", "5 suppressed legs counted"),
    ("M22 the §0 date bound dropped", '                   if r["group"] == group and r["date"] <= FROZEN_LAST and r["basis"] not in EXCLUDED_BASIS),',
     '                   if r["group"] == group and r["basis"] not in EXCLUDED_BASIS),', "1 happy"),
    ("M23 foreign-exchange census not compared", "    if dict(foreign) != dict(mod.foreign_exchange):",
     "    if False:", "4 foreign_off"),
    ("M24 989 duplicate counts not compared",
     '    if (st["dupes_989"], st["conflicts_989"]) != (mod.dupes, mod.conflicts):', "    if False:",
     "4 dupes_off"),
]


def run(path):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    p = subprocess.run([sys.executable, '-I', '-B', TEST, path], capture_output=True, text=True, timeout=1800, env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(TARGET, encoding='utf-8').read()
    rc, out = run(TARGET)
    print('control (unmutated): exit %d' % rc)
    if rc != 0:
        print(out[-600:])
        return 1
    killed = 0
    with tempfile.TemporaryDirectory(prefix='mut_p7main_') as tmp:
        for name, a, b, expect in MUTANTS:
            n = src.count(a)
            if n != 1:
                print('REFUSED: %s anchor found %d times' % (name, n))
                return 1
            sub = os.path.join(tmp, 'm%02d' % len(os.listdir(tmp)))   # a fresh folder per mutant (no stale bytecode)
            os.mkdir(sub)
            for s in SIBLINGS:
                shutil.copy(os.path.join(HERE, s), os.path.join(sub, s))
            path = os.path.join(sub, 'p7_main.py')
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(src.replace(a, b))
            assert open(path, encoding='utf-8').read() != src
            rc, out = run(path)
            ok = rc != 0 and expect in out
            killed += ok
            print('%s %s: exit %d%s' % ('KILLED ' if ok else 'SURVIVED', name, rc, '' if ok else ' | ' + out[-400:]),
                  flush=True)
    print('mutate_p7_main: %d/%d killed' % (killed, len(MUTANTS)))
    return 0 if killed == len(MUTANTS) else 1


if __name__ == '__main__':
    sys.exit(main())
