#!/usr/bin/env python3
"""mutate_ci_reconcile — every mutant must turn test_ci_reconcile RED, judged by exit code, with the expected failure
text in its output (plan item 9: a gap per class, the crew-switch leg, its sha check and 30-order cap, the sender
enumeration, the silent-day list, and a gap failing the run). Each mutant copies both packages into a temporary tree,
replaces ONE line found by its exact text (refused unless it occurs exactly once; the line number is printed and the
file is confirmed changed) and runs the test there. Exit 0 only when the unmutated control passed and every mutant
was killed.

    python -I mutate_ci_reconcile.py
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
CI, TR = "conversation-index", "transcript-archive"
R = "ci_reconcile.py"

MUTANTS = [
    ("M1 a raw Claude file with no archive state is not a gap", CI, R,
     '                _item(out, "not graded" if sid8 in after else "GAP",', '                _item(out, "not graded",',
     "claude: GAP"),
    ("M2 an uncaptured Codex header is not a gap", CI, R,
     '            _item(res, "not graded" if late or unmapped else "GAP",', '            _item(res, "not graded",',
     "codex: uncaptured PM"),
    ("M3 the crew-switch leg is skipped", CI, R,
     '    for leg, rd in (("crew-switch order", state), ("Codex post", posts)):',
     '    for leg, rd in (("Codex post", posts),):', "codex: order gap missing"),
    ("M4 an unenumerated Codex sender is accepted", CI, R, '            elif "codex" in s.lower():',
     "            elif False:", "refusal: unenumerated sender"),
    ("M5 the frozen state's sha256 is not checked", CI, R, "    if recorded_sha and sha != recorded_sha:",
     "    if False:", "refusal: wrong state sha"),
    ("M6 a full history is read as never having dropped an order", CI, R,
     "    if n < MAX_KEPT:", "    if True:", "crew-switch: cap bit not POSSIBLY"),
    ("M6b a full history whose oldest order predates the window is still flagged", CI, R,
     "    if oldest and window_start and oldest <= window_start:", "    if False:", "cap bit on the window day"),
    ("M7 silent days are not listed", CI, R, "        if d.isoformat() not in have:", "        if False:",
     "codex: silent days"),
    ("M8 a missing document is not a gap", CI, R, '            _item(res, "not graded" if empty else "GAP", path + (" (empty file, nothing to index)" if empty else ""))',
     '            _item(res, "not graded", path)', "documents:"),
    ("M9 a missing commit is not a gap", CI, R, '            _item(res, "not graded" if empty else "GAP", c + (" (empty message)" if empty else ""))',
     '            _item(res, "not graded", c)', "commits:"),
    ("M10 a gap does not fail the run", CI, R, "    return 1 if gaps else 0", "    return 0",
     "main gappy"),
    ("M12 an index built at another ref reconciles as matched (Q3)", CI, R, "    if stale:", "    if False:",
     "documents: an index built at HEAD reconciled at HEAD~1 was not refused"),
]


def fresh():
    t = tempfile.mkdtemp(prefix="ci_rmut_")
    shutil.copytree(HERE, os.path.join(t, CI), ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copytree(TA, os.path.join(t, TR), ignore=shutil.ignore_patterns("__pycache__"))
    return t


def apply(tree, pkg, fname, old, new):
    p = os.path.join(tree, pkg, fname)
    lines = open(p, encoding="utf-8").read().split("\n")
    idx = [i for i, l in enumerate(lines) if l == old]
    if len(idx) != 1:
        raise SystemExit("REFUSED: mutant line found %d times in %s" % (len(idx), fname))
    before = "\n".join(lines)
    lines[idx[0]] = new
    after = "\n".join(lines)
    if after == before:
        raise SystemExit("REFUSED: mutation did not change %s" % fname)
    open(p, "w", encoding="utf-8", newline="\n").write(after)
    return idx[0] + 1


def run_in(tree):
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    p = subprocess.run([sys.executable, "-I", "test_ci_reconcile.py"], cwd=os.path.join(tree, CI),
                       capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    t = fresh()
    try:
        rc, out = run_in(t)
        print("control (unmutated): exit %d" % rc)
        if rc != 0:
            print(out[-2000:])
            return 1
    finally:
        shutil.rmtree(t, ignore_errors=True)
    bad = 0
    for name, pkg, fname, old, new, expect in MUTANTS:
        t = fresh()
        try:
            ln = apply(t, pkg, fname, old, new)
            rc, out = run_in(t)
            killed = rc != 0 and expect in out
            print("%s %s at %s:%d: exit %d" % ("KILLED " if killed else "SURVIVED", name, fname, ln, rc))
            if not killed:
                bad += 1
                print(out[-1500:])
        finally:
            shutil.rmtree(t, ignore_errors=True)
    print("mutate_ci_reconcile: %d/%d killed" % (len(MUTANTS) - bad, len(MUTANTS)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
