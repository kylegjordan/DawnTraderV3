#!/usr/bin/env python3
"""mutate_ci_gate — every mutant must turn the planted-secret gate (`ci_gate.py --selftest`) RED, judged by exit code,
with the expected failure text in its output (pre-audit A63's seven mutants, plus one for the P2b rule added in
Step 3), and three on the publish path judged by `test_ci_publish.py`. Each mutant copies both packages into a temporary tree, replaces ONE line found by its exact text (refused
unless it occurs exactly once; the line number is printed and the file is confirmed changed) and runs the gate there.
Exit 0 only when the unmutated control passed and every mutant was killed.

    python -I mutate_ci_gate.py
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
CI, TR = "conversation-index", "transcript-archive"

GATE = ("ci_gate.py", "--selftest")
PUBLISH = ("test_ci_publish.py",)

# (name, pkg, file, old line, new line, expected text[, runner]); a 7th element names the runner, else the gate self-test.
MUTANTS = [
    ("M1 redactor layer (b) disabled", TR, "dt_transcript.py",
     "        text = NAMES.sub(self._named, text)          # names FIRST (C-4): the whole named value goes, markers stay intact",
     "        pass", "value LEAKED"),
    ("M2 index-only flag rule removed", CI, "ci_redact.py", "    text = FLAG.sub(hit, text)", "    text = text",
     "P4a flag --password"),
    ("M3 a planted value written to a log line", CI, "ci_build.py", '    log.write(line + "\\n")',
     '    log.write(line + "\\n" + " ".join(p["text"] for p in passages))', "reached the shared copy/log/receipt"),
    ("M4 G2 scan skipped", CI, "ci_gate.py", "        g2 = g2_scan(out, red)",
     "        g2 = []", "G2 over the planted build reported []"),
    ("M5 G2 comparator blind (runs, never matches)", CI, "ci_gate.py",
     '        found += ["value:" + n for n in ci_redact.hmac_hits(text, redactor)]', "        found += []",
     "G2 over the planted build reported"),
    ("M6 shared copy allowed to include the restricted record", CI, "ci_index.py",
     '        if p.get("restricted") or p["source_class"] not in shared_classes:', "        if False:",
     "a restricted record reached the shared copy"),
    ("M7 canary removed", CI, "ci_gate.py", '            k.text = "%s %s %s" % (k.cb, c.form, k.ca)',
     "            k.text = c.form", "canary NOT found"),
    ("M8 P2b generic-name rule removed", CI, "ci_redact.py", '    text = GENERIC.sub(named, text or "")',
     '    text = text or ""', 'P2 generic "api_key"'),
    ("P1 publish builds without running G0", CI, "ci_gate.py", '    if not g["pass"]:', "    if False:",
     "2 G0 fails", PUBLISH),
    ("P2 publish ignores a G2 finding", CI, "ci_gate.py", "        if found:", "        if False:", "3 G2", PUBLISH),
    ("P3 publish swallows an interrupt", CI, "ci_gate.py", "        if not isinstance(e, Exception):",
     "        if False:", "5 interrupt: swallowed", PUBLISH),
    ("P4 the G0 refusal returns its old shape, without G0's shas (F-4)", CI, "ci_gate.py",
     '        return _receipt(g, "G0", False, error="; ".join(g["failures"])[:500])',
     '        return {"step": "G0", "pass": False, "error": "; ".join(g["failures"])[:500], "built": False}',
     "6 shape: the G0 refusal dropped", PUBLISH),
]


def fresh():
    t = tempfile.mkdtemp(prefix="ci_gmut_")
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


def run_in(tree, script=GATE):
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    p = subprocess.run([sys.executable, "-I"] + list(script), cwd=os.path.join(tree, CI),
                       capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    for script in (GATE, PUBLISH):
        t = fresh()
        try:
            rc, out = run_in(t, script)
            print("control (unmutated) %s: exit %d" % (script[0], rc))
            if rc != 0:
                print(out[-2000:])
                return 1
        finally:
            shutil.rmtree(t, ignore_errors=True)
    bad = 0
    every = [m if len(m) == 7 else m + (GATE,) for m in MUTANTS]
    for name, pkg, fname, old, new, expect, script in every:
        t = fresh()
        try:
            ln = apply(t, pkg, fname, old, new)
            rc, out = run_in(t, script)
            killed = rc != 0 and expect in out
            print("%s %s at %s:%d: exit %d" % ("KILLED " if killed else "SURVIVED", name, fname, ln, rc))
            if not killed:
                bad += 1
                print(out[-1500:])
        finally:
            shutil.rmtree(t, ignore_errors=True)
    print("mutate_ci_gate: %d/%d killed" % (len(every) - bad, len(every)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
