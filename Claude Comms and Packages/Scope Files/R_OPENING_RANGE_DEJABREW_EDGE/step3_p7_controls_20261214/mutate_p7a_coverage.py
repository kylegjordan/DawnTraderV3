#!/usr/bin/env python3
"""Mutants for p7a_coverage.py's route-substitution marking: each must make test_p7a_coverage.py exit nonzero. Judged by EXIT CODE.
Exit 0 = the unmutated control passes and every mutant is killed.

    python -s -E mutate_p7a_coverage.py
"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
COPIED = ("test_p7a_coverage.py", "p7a_archive_filter.py", "p7a_hot_query.py")
MUTANTS = [
    ("C1 moved windows never marked", "            came_from = moved.get(window_key(window))", "            came_from = None"),
    ("C2 receipt from another plan accepted",
     "    if receipt.get(\"plan_sha256\") != hashlib.sha256(plan_bytes).hexdigest() or \"moved\" not in receipt:",
     "    if \"moved\" not in receipt:"),
    ("C3 receipt without a moved set accepted", " or \"moved\" not in receipt:", ":"),
    ("C4 stated new route not checked", "        if routes.get(key) != tuple(entry[\"to\"]):", "        if False:"),
    ("C5 duplicate moved entry accepted", "        if key in moved:", "        if False:"),
    ("C7 unresolved windows are not routes",
     "    routes.update({window_key(w): (\"unresolved\", w[\"disposition\"]) for w in plan[\"unresolved\"]})", "    pass"),
    ("C8 unresolved rows never marked", "substituted_from=moved.get(window_key(window)))", "substituted_from=None)"),
    ("C6 every row marked", "        \"route_substituted_from\": substituted_from,", "        \"route_substituted_from\": substituted_from or \"x\","),
]


def run(tmp):
    p = subprocess.run([sys.executable, "-s", "-E", os.path.join(tmp, "p7", "test_p7a_coverage.py")],
                       capture_output=True, text=True, timeout=600, cwd=os.path.join(tmp, "p7"))
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(os.path.join(HERE, "p7a_coverage.py"), encoding="utf-8").read().replace("\r\n", "\n")
    with tempfile.TemporaryDirectory(prefix="mut_p7a_coverage_") as tmp:
        os.makedirs(os.path.join(tmp, "p7"))
        for name in COPIED:
            shutil.copy(os.path.join(HERE, name), os.path.join(tmp, "p7"))
        target = os.path.join(tmp, "p7", "p7a_coverage.py")
        with open(target, "w", encoding="utf-8", newline="\n") as f:
            f.write(src)
        rc, out = run(tmp)
        print("control (unmutated): exit %d" % rc)
        if rc != 0:
            print(out[-800:])
            return 1
        killed = 0
        for name, a, b in MUTANTS:
            if src.count(a) != 1:
                print("REFUSED: %s anchor found %d times" % (name, src.count(a)))
                return 1
            mutated = src.replace(a, b)
            with open(target, "w", encoding="utf-8", newline="\n") as f:
                f.write(mutated)
            with open(target, encoding="utf-8") as f:
                if f.read() == src:
                    print("REFUSED: %s did not apply" % name)
                    return 1
            rc, _ = run(tmp)
            verdict = "KILLED" if rc != 0 else "SURVIVED"
            killed += rc != 0
            print("%s: exit %d %s" % (name, rc, verdict))
        print("%d/%d killed" % (killed, len(MUTANTS)))
        return 0 if killed == len(MUTANTS) else 1


if __name__ == "__main__":
    sys.exit(main())
