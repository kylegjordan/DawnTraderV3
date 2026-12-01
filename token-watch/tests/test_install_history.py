"""
token-watch — the installer's per-install history (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, Langston 2026-12-01): INSTALLED is
replaced on every install, so INSTALLED.history keeps one line per install. The HIST block is EXTRACTED from
deploy/install_storage.sh and run by bash against a throwaway DEST, so the test exercises the shipped lines.

Run:  python tests/test_install_history.py        (exit 0 = every check passed; needs bash)
"""

import os
import subprocess
import sys
import tempfile

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INSTALLER = os.path.join(PKG, "deploy", "install_storage.sh")
PASS = FAIL = 0
NL = chr(10)


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


src = open(INSTALLER, encoding="utf-8").read()
start = src.index('HIST="$DEST/INSTALLED.history"')
end = src.index(NL + "hist_check" + NL, start)
BLOCK = src[start:end]
CALL_CHECK = src.index(NL + "hist_check" + NL)
CALL_COPY = src.index('cp "$DEST/INSTALLED" "$stage/INSTALLED.prev"')
INSTALL_STEP = src.index("# ── 3. install")
WRITE_REC = src.index('install -o root -g root -m 0644 "$stage/INSTALLED" "$DEST/INSTALLED"')
CALL_APPEND = src.index('hist_append "$stage/INSTALLED.prev" "$stage/INSTALLED"')
check("H0 the history check and the copy of the old record run before anything is installed",
      src.index("PREV=$(") < CALL_CHECK < CALL_COPY < INSTALL_STEP, (CALL_CHECK, CALL_COPY, INSTALL_STEP))
check("H0 the history is appended right after INSTALLED is written, and nowhere else",
      WRITE_REC < CALL_APPEND and src.count("hist_append ") == 1, (WRITE_REC, CALL_APPEND))
check("H0 the history is only ever appended or seeded (no truncating write of an existing file)",
      BLOCK.count(' >> "$HIST"') == 1 and BLOCK.count(' > "$HIST"') == 1 and "[ ! -f \"$HIST\" ]" in BLOCK)

work = tempfile.mkdtemp(prefix="tw-hist-")
dest = os.path.join(work, "dest")
stage = os.path.join(work, "stage")
os.makedirs(dest)
os.makedirs(stage)
script = os.path.join(work, "block.sh")


def rec(sha, when):
    return '{"sha":"%s","installed_at":"%s","files":{}}' % (sha * 40, when) + NL


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)


def read(path):
    with open(path, encoding="utf-8", newline="") as fh:
        return fh.read()


def run(body, sha="c" * 40):
    write(script, "set -eu" + NL + 'fail() { echo "FAIL $*" >&2; exit 1; }' + NL + 'DEST="%s"' % dest.replace("\\", "/")
          + NL + 'stage="%s"' % stage.replace("\\", "/") + NL + 'SHA=%s' % sha + NL + BLOCK + NL + body + NL)
    return subprocess.run(["bash", script.replace("\\", "/")], capture_output=True, text=True)


def one_install(sha, when):
    """What one install does to the two files, using the shipped functions."""
    r = run("hist_check" + NL + 'cp "$DEST/INSTALLED" "$stage/INSTALLED.prev"')
    if r.returncode:
        return r
    write(os.path.join(stage, "INSTALLED"), rec(sha, when))
    write(os.path.join(dest, "INSTALLED"), rec(sha, when))
    return run('hist_append "$stage/INSTALLED.prev" "$stage/INSTALLED"')


hist = os.path.join(dest, "INSTALLED.history")
write(os.path.join(dest, "INSTALLED"), rec("a", "2026-12-01T19:14:46Z"))      # an install from before this change

r = one_install("b", "2026-12-01T20:17:17Z")
check("H1 first run with no history: exit 0", r.returncode == 0, (r.returncode, r.stdout, r.stderr))
check("H1 history is seeded with the record it replaced, then the new one",
      read(hist) == rec("a", "2026-12-01T19:14:46Z") + rec("b", "2026-12-01T20:17:17Z"), read(hist))

r = one_install("c", "2026-12-02T09:00:00Z")
check("H2 second run: exit 0", r.returncode == 0, r.stderr)
lines = read(hist).split(NL)
check("H2 history now holds three records, oldest first, and its last line equals INSTALLED",
      len(lines) == 4 and lines[3] == "" and lines[0].startswith('{"sha":"aaaa') and
      (lines[2] + NL) == read(os.path.join(dest, "INSTALLED")), lines)

before = read(hist)
write(os.path.join(dest, "INSTALLED"), rec("d", "2026-12-02T10:00:00Z"))     # INSTALLED changed with no history line
r = run("hist_check")
check("H3 POSITIVE CONTROL: history not ending with the live INSTALLED refuses (non-zero exit)", r.returncode != 0, r.returncode)
check("H3 and names the history file in its refusal", "INSTALLED.history does not end with" in r.stderr, r.stderr)
check("H3 a refused check leaves the history untouched", read(hist) == before)

print("%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
