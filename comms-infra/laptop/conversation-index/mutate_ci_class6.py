#!/usr/bin/env python3
"""mutate_ci_class6 — every mutant must turn test_ci_class6 RED, judged by exit code, with the named failure.

    python -I mutate_ci_class6.py

Each mutant copies the index package and the sibling transcript-archive package into a temporary tree, replaces ONE
line found by its exact text (refused unless it occurs exactly once; the line number is printed and the file is
confirmed changed), runs the test there, and requires exit != 0 AND the expected failure text in its output.
Exit 0 only when every mutant was killed and the unmutated control passed.
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
TEST = "test_ci_class6.py"

MUTANTS = [
    ("M1 collector built regardless of the setting", "ci_build.py",
     '    if cfg["reviewer_histories"] == "on":   # CLASS-6 GATE', "    if True:   # CLASS-6 GATE",
     "1 negative"),
    ("M2 gate bypassed AND the collector's own refusal removed (only the recorder can catch it)", "ci_build.py",
     '    if cfg["reviewer_histories"] == "on":   # CLASS-6 GATE', "    if True:   # CLASS-6 GATE",
     "1 negative: class-6 fixture was touched",
     ("ci_class6.py", '            raise RuntimeError("REFUSED: class 6 reviewer histories are OFF (setting)")',
      "            pass")),
    ("M3 recorder records nothing", TEST,
     "                self.paths.append(os.fsdecode(os.fspath(a[0])))", "                pass",
     "2 positive: recorder recorded no fixture touch"),
    ("M4 SSH stub returns instead of raising", TEST,
     '            raise SshEntered("SSH/scp/subprocess stub entered")', "            return (0, b'', b'')",
     "3 stub: invoke returned"),
    ("M5 a real-root literal outside the allowed site", "ci_build.py",
     'COVERAGE_OFF = "class 6 reviewer histories: OFF (setting) — 0 files opened"',
     'COVERAGE_OFF = "class 6 reviewer histories: OFF (setting) — 0 files opened"  # /home/langston' + '/.claude/projects',
     "5 static"),
    ("M6 the -root exclusion removed", "ci_class6.py",
     '    "-root": "runtime probes run from root\'s home (cwd=/root, userType=external); decided r4, Langston note (ii)",',
     "", "2 positive: -root is not named as EXCLUDED"),
    ("M7 coltrane folders taken whole again (F-1)", "ci_class6.py",
     "        if COLTRANE_INCLUDE.fullmatch(name):", "        if True:", "6 pull: coltrane non-year folder"),
    ("M8 the pull's folder-name refusal removed (F-1)", "ci_class6.py",
     "            if not SAFE_FOLDER.fullmatch(f) or folder_class(who, f)[0] != \"include\":", "            if False:",
     "6 pull: unsafe or unclassified folder list"),
    ("M9 only the safe-name half of the refusal kept (an excluded folder is pulled)", "ci_class6.py",
     "            if not SAFE_FOLDER.fullmatch(f) or folder_class(who, f)[0] != \"include\":",
     "            if not SAFE_FOLDER.fullmatch(f):", "6 pull: unsafe or unclassified folder list ['-root']"),
    ("M10 headerless coltrane units indexed again (F-2)", "ci_build.py",
     "                if u[\"session_id\"] is None:", "                if False:", "2 positive: build raised"),
    ("M11 whole-name match loosened back to match-with-$ (a trailing newline passes)", "ci_class6.py",
     "        if COLTRANE_INCLUDE.fullmatch(name):", "        if COLTRANE_INCLUDE.match(name):",
     "6 pull: coltrane non-year folder '2026\\n'"),
]


def apply(tree, fname, old, new):
    p = os.path.join(tree, "conversation-index", fname)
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
    p = subprocess.run([sys.executable, "-I", TEST], cwd=os.path.join(tree, "conversation-index"),
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, p.stdout + p.stderr


def fresh():
    t = tempfile.mkdtemp(prefix="ci_mut_")
    shutil.copytree(HERE, os.path.join(t, "conversation-index"), ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copytree(TA, os.path.join(t, "transcript-archive"), ignore=shutil.ignore_patterns("__pycache__"))
    return t


def main():
    bad = 0
    t = fresh()
    try:
        rc, out = run_in(t)
        print("control (unmutated): exit %d" % rc)
        if rc != 0:
            print(out)
            return 1
    finally:
        shutil.rmtree(t, ignore_errors=True)
    for m in MUTANTS:
        name, fname, old, new, expect = m[:5]
        t = fresh()
        try:
            lines = ["%s:%d" % (fname, apply(t, fname, old, new))]
            if len(m) > 5:
                lines.append("%s:%d" % (m[5][0], apply(t, *m[5])))
            rc, out = run_in(t)
            killed = rc != 0 and expect in out
            print("%s %s at %s: exit %d" % ("KILLED " if killed else "SURVIVED", name, ", ".join(lines), rc))
            if not killed:
                bad += 1
                print(out[-1500:])
        finally:
            shutil.rmtree(t, ignore_errors=True)
    print("mutate_ci_class6: %d/%d killed" % (len(MUTANTS) - bad, len(MUTANTS)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
