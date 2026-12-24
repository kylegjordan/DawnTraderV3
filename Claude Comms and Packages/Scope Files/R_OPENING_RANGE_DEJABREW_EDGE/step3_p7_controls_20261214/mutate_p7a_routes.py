#!/usr/bin/env python3
"""Mutants for p7a_routes.py: each must make test_p7a_routes.py exit nonzero. Judged by EXIT CODE.
Exit 0 = the unmutated control passes and every mutant is killed.

    python -s -E mutate_p7a_routes.py
"""
import os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
COPIED = ("test_p7a_routes.py", "p7a_archive_filter.py", "p7a_discovery_keys.py", "p7a_hot_query.py",
          "p7a_metadata_20261217.txt", "p7a_metadata_20261224.txt", "p7a_rerouted_20261224.csv")
TRADES = os.path.join(os.path.dirname(HERE), "step3_p2_20261213", "rerun2_trades.csv")
MUTANTS = [
    ("M1 route counts not compared", "    if {key: counts.get(key, 0) for key in COUNT_KEYS} != expect or set(counts) - set(COUNT_KEYS):",
     "    if False:"),
    ("M2 metadata pin not checked", "    archives, leaves = metadata_rows(pinned_text(metadata, metadata_sha256))",
     "    archives, leaves = metadata_rows(metadata.decode(\"utf-8\"))"),
    ("M3 a missing count key accepted", "    if set(counts) != set(COUNT_KEYS):", "    if False:"),
    ("M4 a duplicate count key accepted", "key not in COUNT_KEYS or key in counts or", "key not in COUNT_KEYS or"),
    ("M5 a leading-zero count accepted", " or str(int(value)) != value:", ":"),
    ("M6 digest shape not checked", "    if len(text) != 64 or not set(text) <= SHA256_HEX:", "    if False:"),
    ("M7 moved set always empty", "                 for key in sorted(routes) if old[key] != routes[key]]",
     "                 for key in sorted(routes) if False]"),
    ("M8 previous plan over other windows accepted", "        if set(old) != set(routes):", "        if False:"),
    ("M9 previous plan digest not checked", "        pinned_text(old_bytes, expected_digest(args.previous_plan_sha256 or \"\"))", "        pass"),
    ("M10 window-set identity drops a window", "    return hashlib.sha256(json.dumps(sorted(routes), separators",
     "    return hashlib.sha256(json.dumps(sorted(routes)[1:], separators"),
    ("M11 partial expectation accepted by build_routes", "    if set(expect) != set(COUNT_KEYS):", "    if False:"),
]


def run(tmp):
    p = subprocess.run([sys.executable, "-s", "-E", os.path.join(tmp, "p7", "test_p7a_routes.py")],
                       capture_output=True, text=True, timeout=600, cwd=os.path.join(tmp, "p7"))
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(os.path.join(HERE, "p7a_routes.py"), encoding="utf-8").read().replace("\r\n", "\n")
    with tempfile.TemporaryDirectory(prefix="mut_p7a_routes_") as tmp:
        os.makedirs(os.path.join(tmp, "p7"))
        os.makedirs(os.path.join(tmp, "step3_p2_20261213"))
        for name in COPIED:
            shutil.copy(os.path.join(HERE, name), os.path.join(tmp, "p7"))
        shutil.copy(TRADES, os.path.join(tmp, "step3_p2_20261213"))
        target = os.path.join(tmp, "p7", "p7a_routes.py")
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
