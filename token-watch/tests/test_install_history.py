"""
token-watch — the installer's per-install history (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, Langston 2026-12-01): INSTALLED is
replaced on every install, so INSTALLED.history keeps one line per install. The HIST block is EXTRACTED from
deploy/install_storage.sh and run by bash against a throwaway DEST, so the test exercises the shipped lines.

Run:  python tests/test_install_history.py        (exit 0 = every check passed; needs bash)
"""

import os
import re
import shutil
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
CALL_SEED = src.index(NL + "hist_seed" + NL)
INSTALL_STEP = src.index("# ── 3. install")
WRITE_REC = src.index('swap_in "$stage/INSTALLED" "$DEST/INSTALLED"')   # P8: the record goes in by swap_in too
CALL_APPEND = src.index('hist_append "$stage/INSTALLED"' + NL)
check("H0 the history check and the seed run before anything is installed (Langston P10 note 1)",
      src.index("PREV=$(") < CALL_CHECK < CALL_SEED < INSTALL_STEP and src.count(NL + "hist_seed" + NL) == 1,
      (CALL_CHECK, CALL_SEED, INSTALL_STEP))
check("H0 the old record is no longer copied to the stage (the seed reads the live record itself)",
      "INSTALLED.prev" not in src)
check("H0 the history is appended right after INSTALLED is written, and nowhere else",
      WRITE_REC < CALL_APPEND and src.count("hist_append ") == 1, (WRITE_REC, CALL_APPEND))
check("H0 the history is only ever appended or seeded (no truncating write of an existing file)",
      BLOCK.count(' >> "$HIST"') == 1 and BLOCK.count(' > "$HIST"') == 1 and "[ ! -f \"$HIST\" ]" in BLOCK)
# Langston P10 Step 4 on 5e6175980, fold (1): the header lists every failure point between the first write and the
# record. The seed is one; `systemd-analyze verify` in step 3 is the other, and it must be the ONLY refusal there.
HEADER = src[:src.index(NL + "set -eu" + NL)]
STEP3 = src[INSTALL_STEP:src.index("# ── 4. the record")]
# Langston Step 4 on 5e5bc7e1e, optional (a): any refusal shape, not only `|| fail` (an `if ! cmd; then fail`, or an
# `|| exit 1`, is a refusal too). At 5e5bc7e1e this returns the same single line.
STEP3_FAILS = [l for l in STEP3.split(NL) if not l.lstrip().startswith("#") and ("fail" in l or "exit" in l)]
check("H0 the header names TWO exceptions, the seed and systemd-analyze verify (fold 1)",
      "TWO NAMED EXCEPTIONS" in HEADER and "ONE NAMED EXCEPTION" not in HEADER and "hist_seed writes it" in HEADER
      and "`systemd-analyze verify` runs AFTER the files" in HEADER)
check("H0 step 3 holds exactly one refusal, and it is systemd-analyze verify (the header's second exception)",
      len(STEP3_FAILS) == 1 and "systemd-analyze verify" in STEP3_FAILS[0], STEP3_FAILS)
# Langston Step 4 on 5e5bc7e1e, CHANGES-NEEDED: the verify refusal's repair is ONE sequence -- restore the files AND
# the unit files (both box-edit guards compare the live tree with PREV), then fix and re-run -- not two alternatives.
check("H0 the verify refusal names one repair: restore the files and the unit files, then fix and re-run",
      len(STEP3_FAILS) == 1 and "Restore the files AND the unit files from $PREV, then fix the unit and re-run"
      in STEP3_FAILS[0] and "or restore" not in STEP3_FAILS[0]
      and "restore the files AND the unit files from that sha" in HEADER and "two repairs" not in HEADER, STEP3_FAILS)
# Langston Step 4 on 5e5bc7e1e, optional (b): exception (1) says nothing the live tree runs changed, so nothing between
# the seed and step 3 may write it. The positive control: the same probe over step 3 finds its install lines.
_LIVE = r'"?\$\{?(DEST|UNITS)\b|/opt/token-watch|/etc/systemd'
def live_writes(text):
    out = []
    for l in text.split(NL):
        if l.lstrip().startswith("#"):
            continue
        if (re.search(r'>>?\s*(' + _LIVE + ')', l)
                or re.search(r'(^|;|&&|\|\||\bdo|\bthen)\s*(install|swap_in|cp|mv|rm|touch|ln|chmod|chown|tee|truncate|sed\s+-i)\b'
                             r'[^|;]*(' + _LIVE + ')', l)
                or re.search(r'\|\s*tee\b[^|;]*(' + _LIVE + ')', l)):
            out.append(l.strip()[:100])
    return out
WINDOW = src[CALL_SEED + len(NL + "hist_seed" + NL):INSTALL_STEP]
check("H0 nothing writes the live tree between the seed and step 3 (exception (1))", live_writes(WINDOW) == [],
      live_writes(WINDOW))
check("H0 the live-write probe is not blind: it finds step 3's install lines (dirs, files, units)",
      len(live_writes(STEP3)) == 3 and any('"$DEST/$f"' in l for l in live_writes(STEP3))
      and any('"$UNITS/$u"' in l for l in live_writes(STEP3)), live_writes(STEP3))

work = tempfile.mkdtemp(prefix="tw-hist-")
dest = os.path.join(work, "dest")
stage = os.path.join(work, "stage")
os.makedirs(dest)
os.makedirs(stage)
script = os.path.join(work, "block.sh")


def rec(sha, when, prev=None, kept=False):
    """One INSTALLED line. A record from before the history change carries previous_sha but no history_kept: the live
    box record (sha 43e3d0ed8, read by Langston 2026-12-02) names previous_sha 0650b56f1 and has no marker."""
    body = '{"sha":"%s"' % (sha * 40)
    if prev is not None:
        body += ',"previous_sha":"%s"' % (prev * 40)
    if kept:
        body += ',"history_kept":true'
    return body + ',"installed_at":"%s","files":{}}' % when + NL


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


def one_install(sha, when, prev):
    """What one install does to the two files, using the shipped functions."""
    r = run("hist_check" + NL + "hist_seed")
    if r.returncode:
        return r
    write(os.path.join(stage, "INSTALLED"), rec(sha, when, prev, True))
    write(os.path.join(dest, "INSTALLED"), rec(sha, when, prev, True))
    return run('hist_append "$stage/INSTALLED"')


hist = os.path.join(dest, "INSTALLED.history")
write(os.path.join(dest, "INSTALLED"), rec("a", "2026-12-01T19:14:46Z", "9"))  # an install from before this change

r = one_install("b", "2026-12-01T20:17:17Z", "a")
check("H1 first run with no history: exit 0", r.returncode == 0, (r.returncode, r.stdout, r.stderr))
check("H1 history is seeded with the record it replaced, then the new one",
      read(hist) == rec("a", "2026-12-01T19:14:46Z", "9") + rec("b", "2026-12-01T20:17:17Z", "a", True), read(hist))

r = one_install("c", "2026-12-02T09:00:00Z", "b")
check("H2 second run: exit 0", r.returncode == 0, r.stderr)
lines = read(hist).split(NL)
check("H2 history now holds three records, oldest first, and its last line equals INSTALLED",
      len(lines) == 4 and lines[3] == "" and lines[0].startswith('{"sha":"aaaa') and
      (lines[2] + NL) == read(os.path.join(dest, "INSTALLED")), lines)

before = read(hist)
write(os.path.join(dest, "INSTALLED"), rec("d", "2026-12-02T10:00:00Z", "c", True))   # INSTALLED changed, no history line
r = run("hist_check")
check("H3 POSITIVE CONTROL: history not ending with the live INSTALLED refuses (non-zero exit)", r.returncode != 0, r.returncode)
check("H3 and names the history file in its refusal", "INSTALLED.history does not end with" in r.stderr, r.stderr)
check("H3 a refused check leaves the history untouched", read(hist) == before)

# C-1 / C-2 / the history_kept marker (Langston, P10 review of 0aadbc9ba, 2026-12-01)
A = rec("a", "2026-12-01T19:14:46Z", "9")
B = rec("b", "2026-12-01T20:17:17Z", "a", True)
C = rec("c", "2026-12-02T09:00:00Z", "b", True)
live = os.path.join(dest, "INSTALLED")


def state(installed, history):
    write(live, installed)
    if history is None:
        if os.path.exists(hist):
            os.remove(hist)
    else:
        write(hist, history)
    return run("hist_check")


r = state(C, A + B + C)
check("H4 POSITIVE CONTROL: a whole, chained history ending with the live record passes", r.returncode == 0, r.stderr)
r = state(C[:-1], A + B + C)
check("H4 C-1: a live record with no final newline refuses", r.returncode != 0 and "not exactly one line" in r.stderr,
      (r.returncode, r.stderr))
r = state(C + C, A + B + C)
check("H4 C-1: a live record of two lines refuses", r.returncode != 0 and "not exactly one line" in r.stderr,
      (r.returncode, r.stderr))
r = state(A[:-1], None)
check("H4 C-1: it refuses before a seed too (no history file yet)", r.returncode != 0 and "not exactly one line" in r.stderr,
      (r.returncode, r.stderr))
r = state(C, A + C)
check("H5 C-2: a missing middle record refuses although the last line still matches",
      r.returncode != 0 and "a record is missing, reordered or edited" in r.stderr, (r.returncode, r.stderr))
r = state(C, A + B.replace("b" * 40, "e" * 40, 1) + C)
check("H5 C-2: an edited middle sha refuses although the last line still matches",
      r.returncode != 0 and "line 3 names previous_sha" in r.stderr, (r.returncode, r.stderr))
r = state(B, A + C + B)
check("H5 C-2: reordered records refuse", r.returncode != 0 and "a record is missing, reordered or edited" in r.stderr,
      (r.returncode, r.stderr))
r = state(C, C)
check("H5 C-3: a history cut down to the live record alone refuses (front truncation)",
      r.returncode != 0 and "line 1 carries history_kept" in r.stderr, (r.returncode, r.stderr))
r = state(C, B + C)
check("H5 C-3: a history with its seed removed refuses (front truncation)",
      r.returncode != 0 and "line 1 carries history_kept" in r.stderr, (r.returncode, r.stderr))
r = state(C, B + A + C)
check("H5 C-3: a marker record moved ahead of the seed refuses", r.returncode != 0 and "line 1 carries history_kept" in r.stderr,
      (r.returncode, r.stderr))
r = state(C, A + "not json" + NL + C)
check("H5 a history line that is not one JSON record refuses", r.returncode != 0 and "is not one JSON record" in r.stderr,
      (r.returncode, r.stderr))
r = state(C, A + B + C[:-1])
check("H5 a history with no final newline refuses", r.returncode != 0 and "does not end in a newline" in r.stderr,
      (r.returncode, r.stderr))
check("H5 fold 2: the no-final-newline refusal names the partial-byte repair",
      "remove the bytes after its last newline" in r.stderr and "add that line from the live record" in r.stderr
      and "remove the file and the next run seeds it" in r.stderr, r.stderr)
write(hist, A + B)                               # the repair, first half: the partial bytes removed
r = run("hist_check")
check("H5 fold 2: with the partial bytes removed, a history one line behind the live record still refuses",
      r.returncode != 0 and "does not end with the live" in r.stderr, (r.returncode, r.stderr))
write(hist, A + B + C)                           # second half: the line added from the live record
r = run("hist_check")
check("H5 fold 2: the named repair (remove the partial bytes, add the live line) is accepted", r.returncode == 0, r.stderr)
r = state(A, A[:30])                             # a short seed: no complete line, live record predates the history
check("H5 fold 2 POSITIVE CONTROL: a short seed with no complete line refuses", r.returncode != 0, r.stderr)
os.remove(hist)                                  # the named repair for that case
r = run("hist_check")
check("H5 fold 2: removing a history with no complete line is accepted as a seed", r.returncode == 0, r.stderr)
r = state(C, None)
check("H6 a missing history refuses when the live record says its install kept one",
      r.returncode != 0 and "removed on the box" in r.stderr, (r.returncode, r.stderr))
r = state(A, None)
check("H6 CONTROL: a missing history is a seed when the live record predates the history", r.returncode == 0, r.stderr)
check("H6 the shipped record line marks every new record history_kept",
      src.count('\\"previous_sha\\":\\"$PREV\\",\\"history_kept\\":true,') == 1)

# Langston P10 Step 4 note 1 (2026-12-02): every failure after the seed must leave a state the next run accepts, or
# one the refusal names the repair for. Drive the shipped functions through both failure points.
r = state(A, None)
r = run("hist_check" + NL + "hist_seed")
check("H7 seed with the real pre-change record shape: exit 0, history = the live record alone",
      r.returncode == 0 and read(hist) == A, (r.returncode, r.stderr, read(hist)))
r = run("hist_check")
check("H7 a run that FAILS after the seed, before INSTALLED is replaced, leaves a state the next run accepts",
      r.returncode == 0, (r.returncode, r.stderr))
write(live, B)                                   # INSTALLED replaced, then the append failed
r = run("hist_seed")
check("H7 a seed over an existing history writes nothing (live now differs, so a truncating seed would show)",
      r.returncode == 0 and read(hist) == A, read(hist))
r = run("hist_check")
check("H7 POSITIVE CONTROL: a failed append (INSTALLED replaced, line not added) refuses",
      r.returncode != 0 and "does not end with the live" in r.stderr, (r.returncode, r.stderr))
with open(hist, "a", encoding="utf-8", newline="") as fh:
    fh.write(read(live))                         # the repair the append's refusal names
r = run("hist_check")
check("H7 the repair the append refusal names (add the line from INSTALLED) is accepted", r.returncode == 0,
      (r.returncode, r.stderr))

check("H7 C-2: the append refusal names the partial-write repair (remove the partial bytes first)",
      "remove those partial bytes first" in src[src.index("hist_append() {"):src.index(NL + "hist_check" + NL)])
r = state(A, A)                                  # a seeded history: one line, equal to the live record
with open(hist, "a", encoding="utf-8", newline="") as fh:
    fh.write(B[:40])                             # a short write: INSTALLED replaced, the append stopped mid-record
write(live, B)
r = run("hist_check")
check("H7 POSITIVE CONTROL: a partial append refuses", r.returncode != 0, (r.returncode, r.stderr))
with open(hist, "a", encoding="utf-8", newline="") as fh:
    fh.write(B)                                  # the repair WITHOUT removing the partial bytes
r = run("hist_check")
check("H7 adding the line over the partial bytes still refuses (the repair must remove them first)",
      r.returncode != 0 and "is not one JSON record" in r.stderr, (r.returncode, r.stderr))
write(hist, A + B)                               # partial bytes removed, then the line added from INSTALLED
r = run("hist_check")
check("H7 the full C-2 repair (remove the partial bytes, add the line) is accepted", r.returncode == 0,
      (r.returncode, r.stderr))

shutil.rmtree(work, ignore_errors=True)
print("%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
