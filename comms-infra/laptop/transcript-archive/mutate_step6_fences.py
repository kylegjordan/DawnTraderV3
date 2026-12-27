#!/usr/bin/env python3
"""Mutation runner for the Step 6 runner= contract fence (test_step6_fences.py). CONTROL FIRST.

Each mutant plants, in a scratch copy of the trigger suite, a runner that the suite itself never notices: a fake on an
arm that never calls it, a site that never executes, or a runner aimed at a function with no contract. A mutant is
CAUGHT only when the fence (legs 1-3, `--runner-only`: the copy has no git for leg 4's install) exits non-zero AND the suite still passed under the profiler - so the catch is the fence's,
not the suite's. Judged by exit code and that one line, never by grepping for FAIL.
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
CI = os.path.join(HERE, os.pardir, "conversation-index")
SUITE = "test_dt_archive_trigger.py"
SUITE_OK = "ok   %s: the suite itself passed under the profiler" % SUITE
TAIL = 'print("\\n%d failed" % len(FAILS))'


def replace(a, b):
    def f(s):
        assert s.count(a) == 1, "anchor not unique: %r (%d)" % (a[:60], s.count(a))
        return s.replace(a, b)
    return f


MUTATIONS = [
    ("a run fake on a never-run arm returns a 2-tuple (C-13)", replace(
        'ran.append(1) or (0, "x", None), clock=lambda: NOW)', 'ran.append(1) or (0, "x"), clock=lambda: NOW)')),
    ("a run fake on a never-run arm carries a problem string third (C-26 rider)", replace(
        '(0, "x", None), clock=lambda: t_ok + 10 * 60)', '(0, "x", "why"), clock=lambda: t_ok + 10 * 60)')),
    ("a runner= site that never executes is unresolvable (C-13)", replace(
        'print("\\n%d failed" % len(FAILS))', "if len(FAILS) < 0:\n    night(Staging(), '.', NOW, runner=OKRUN)\n" + TAIL)),
    ("a runner= passed to a function with no contract (BLOCKER-11)", replace(
        'print("\\n%d failed" % len(FAILS))', "call(len, [], runner=OKRUN)\n" + TAIL)),
    ("a runner parameter on a function with no contract (BLOCKER-11)", replace(
        'print("\\n%d failed" % len(FAILS))', "def helper(runner=OKRUN):\n    return runner\n" + TAIL)),
    ("a runner passed POSITIONALLY to a function with no contract (BLOCKER-11, Part 3b F-1)", replace(
        'print("\\n%d failed" % len(FAILS))', "def precompact_run(runner=OKRUN):\n    return sorted(runner)\n" + TAIL)),
]


def tree():
    t = tempfile.mkdtemp(prefix="step6-fence-mut-")
    shutil.copytree(HERE, os.path.join(t, "transcript-archive"), ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copytree(CI, os.path.join(t, "conversation-index"), ignore=shutil.ignore_patterns("__pycache__", "*.json*"))
    return t


def fence(t):
    p = subprocess.run([sys.executable, "-I", os.path.join(t, "transcript-archive", "test_step6_fences.py"),
                        "--runner-only"],
                       capture_output=True, timeout=900)
    return p.returncode, p.stdout.decode("utf-8", "replace")


def main():
    t = tree()
    try:
        code, out = fence(t)
        if code != 0 or SUITE_OK not in out:
            print("CONTROL FAILED (exit %d) - the fence is red on the unmutated tree:\n%s" % (code, out[-1500:]))
            return 2
        print("control  clean (exit 0)")
        src = open(os.path.join(HERE, SUITE), encoding="utf-8").read()
        caught = 0
        for label, mutate in MUTATIONS:
            open(os.path.join(t, "transcript-archive", SUITE), "w", encoding="utf-8", newline="\n").write(mutate(src))
            code, out = fence(t)
            hit = code != 0 and SUITE_OK in out
            caught += hit
            print(("caught   " if hit else "MISSED   ") + label + ("" if hit else "  (exit %d, suite ok: %s)" % (
                code, SUITE_OK in out)))
        print("\n%d/%d caught - platform %s" % (caught, len(MUTATIONS), sys.platform))
        return 0 if caught == len(MUTATIONS) else 1
    finally:
        shutil.rmtree(t, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
