#!/usr/bin/env python3
"""Tests for ci-tally-check.py (B-CI-SPLIT-SLOW-TESTS P-3). Every case is judged by exit code.

Run: python3 scripts/crew-tooling/test-ci-tally-check.py     (exit 0 = every case passed)

Most cases use a temporary manifest, so they do not move when a harness gains mutants. Two
cases read the real manifest by id (24 and 27, the two runners this batch moves) to prove the
check finds them there.
"""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
CHECK = os.path.join(HERE, "ci-tally-check.py")
REAL = os.path.join(HERE, "mutation-anchor-manifest.json")
PASS = FAIL = 0


def run(args, stdin, workers="8"):
    env = dict(os.environ)
    env.pop("MUTANT_WORKERS", None)
    if workers is not None:
        env["MUTANT_WORKERS"] = workers
    p = subprocess.run([sys.executable, CHECK] + args, input=stdin.encode(), env=env,
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return p.returncode, p.stdout.decode(), p.stderr.decode()


def check(label, got, want, detail=""):
    global PASS, FAIL
    if got == want:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s :: got %r, want %r %s" % (label, got, want, detail))


tmp = tempfile.mkdtemp(prefix="tally-")
good = os.path.join(tmp, "good.json")
twice = os.path.join(tmp, "twice.json")
zero = os.path.join(tmp, "zero.json")
with open(good, "w") as f:
    json.dump({"harnesses": [{"harness": "a/m.py", "declared": 96}, {"harness": "b/m.py", "declared": 175}]}, f)
with open(twice, "w") as f:
    json.dump({"harnesses": [{"harness": "a/m.py", "declared": 96}, {"harness": "a/m.py", "declared": 96}]}, f)
with open(zero, "w") as f:
    json.dump({"harnesses": [{"harness": "a/m.py", "declared": 0}]}, f)
M = ["mutants", "a/m.py", "--manifest", good]
LOG = "KILLED  x\nKILLED  y\n"

print("== mutation runners")
check("exact tally, 8 workers", run(M, LOG + "96 of 96 killed (8 workers)\n")[0], 0)
check("second harness reads its own N", run(["mutants", "b/m.py", "--manifest", good], "175 of 175 killed (8 workers)\n")[0], 0)
check("one survivor", run(M, LOG + "95 of 96 killed (8 workers)\n")[0], 1)
check("N not the declared count", run(M, "87 of 87 killed (8 workers)\n")[0], 1)
check("workers differ from MUTANT_WORKERS", run(M, "96 of 96 killed (4 workers)\n")[0], 1)
check("tally not the last line", run(M, "96 of 96 killed (8 workers)\nTraceback (most recent call last):\n")[0], 1)
check("trailing blank lines are allowed", run(M, "96 of 96 killed (8 workers)\n\n  \n")[0], 0)
check("CRLF line ending is allowed", run(M, "96 of 96 killed (8 workers)\r\n")[0], 0)
check("a prefix on the tally line fails", run(M, "x 96 of 96 killed (8 workers)\n")[0], 1)
check("no output at all fails", run(M, "")[0], 1)
check("only blank output fails", run(M, "\n\n")[0], 1)

print("== refusals (exit 2)")
check("MUTANT_WORKERS unset", run(M, "96 of 96 killed (8 workers)\n", workers=None)[0], 2)
check("MUTANT_WORKERS = 1", run(M, "96 of 96 killed (1 workers)\n", workers="1")[0], 2)
check("MUTANT_WORKERS = 0", run(M, "96 of 96 killed (0 workers)\n", workers="0")[0], 2)
check("MUTANT_WORKERS empty", run(M, "96 of 96 killed (8 workers)\n", workers="")[0], 2)
check("MUTANT_WORKERS not a number", run(M, "96 of 96 killed (8 workers)\n", workers="eight")[0], 2)
check("harness not in the manifest", run(["mutants", "c/m.py", "--manifest", good], "1 of 1 killed (8 workers)\n")[0], 2)
check("harness declared twice", run(["mutants", "a/m.py", "--manifest", twice], "96 of 96 killed (8 workers)\n")[0], 2)
check("declared count of zero", run(["mutants", "a/m.py", "--manifest", zero], "0 of 0 killed (8 workers)\n")[0], 2)
check("manifest file missing", run(["mutants", "a/m.py", "--manifest", os.path.join(tmp, "none.json")], "x\n")[0], 2)
check("no mode", run([], "x\n")[0], 2)
check("unknown mode", run(["other"], "x\n")[0], 2)
check("mutants without a harness", run(["mutants"], "x\n")[0], 2)
check("suite with an extra argument", run(["suite", "x"], "1 passed, 0 failed\n")[0], 2)

print("== plain suites")
check("N passed, 0 failed", run(["suite"], "  ok\n\n12 passed, 0 failed\n")[0], 0)
check("zero passed fails", run(["suite"], "0 passed, 0 failed\n")[0], 1)
check("a failure fails", run(["suite"], "12 passed, 1 failed\n")[0], 1)
check("suite with no output fails", run(["suite"], "")[0], 1)
check("suite tally not last", run(["suite"], "12 passed, 0 failed\nboom\n")[0], 1)
check("suite ignores MUTANT_WORKERS", run(["suite"], "3 passed, 0 failed\n", workers=None)[0], 0)

print("== the log is the runner's own log")
body = "line one\n\n  line three\n96 of 96 killed (8 workers)\n"
rc, out, err = run(M, body)
check("stdout equals the input byte for byte", out, body)
check("the verdict goes to stderr", err.startswith("TALLY OK"), True)
rc, out, err = run(M, body, workers=None)
check("a refusal still copies the input through", out, body)
check("a refusal names itself on stderr", err.startswith("TALLY REFUSED"), True)

print("== the real manifest (ids 24 and 27, the two runners this batch moves)")
with open(REAL, encoding="utf-8") as f:
    rows = {h.get("id"): h for h in json.load(f)["harnesses"]}
for hid in (24, 27):
    h = rows.get(hid)
    if h is None:
        check("id %d present in the real manifest" % hid, False, True)
        continue
    n = h["declared"]
    check("id %d accepts %d of %d" % (hid, n, n), run(["mutants", h["harness"]], "%d of %d killed (8 workers)\n" % (n, n))[0], 0)
    check("id %d rejects %d of %d" % (hid, n - 1, n), run(["mutants", h["harness"]], "%d of %d killed (8 workers)\n" % (n - 1, n))[0], 1)

print("\n%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
