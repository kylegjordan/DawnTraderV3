#!/usr/bin/env python3
"""Tests for dt_archive_run (B-TRANSCRIPT-ARCHIVE P7, the run every trigger calls). The REAL producer runs for every
"machine" on this laptop (host None, a stdin pipe) against planted secret files, so the key handoff and the layer (c)
redaction are exercised end to end; no server is touched. `python3 -I test_dt_archive_run.py` - exit 0 = all pass."""
import json
import os
import shutil
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dt_archive_run as ar  # noqa: E402
import dt_runlock as rl  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except (AttributeError, ValueError):
    pass
FAILS = []


def ok(name, cond, detail=None):
    print(("ok   " if cond else "FAIL ") + name + ("" if cond or detail is None else "   [%r]" % (detail,)))
    if not cond:
        FAILS.append(name)


SECRET = "Sh" + "4peless9Val7ue2Kq8"
SID = "0fe1c46a-a390-40b1-92b3-b160c6024f60"


def tree():
    base = tempfile.mkdtemp(prefix="dt-run-")
    proj, root, shared = (os.path.join(base, x) for x in ("projects", "archive", "shared"))
    os.makedirs(os.path.join(proj, "C--DawnTraderV3-new"))
    os.makedirs(root)
    os.makedirs(shared)
    open(os.path.join(proj, "C--DawnTraderV3-new", SID + ".jsonl"), "w", newline="\n").write(
        json.dumps({"type": "user", "uuid": "u1", "timestamp": "2026-11-06T10:00:00Z",
                    "message": {"content": "the value is " + SECRET + " ok"}}) + "\n")
    env = os.path.join(base, "app.env")
    open(env, "w").write("FRED_API_KEY=%s\n" % SECRET)
    machines = {"one": (None, ["--env", env, "--names", "FRED_API_KEY"]),
                "two": (None, ["--file", "SOME_KEY=" + os.path.join(base, "k")])}
    open(os.path.join(base, "k"), "w").write("Zz" + "9Yy8Xx7Ww6Vv5Uu4\n")
    return base, proj, root, shared, machines


EMPTY_CODEX = tempfile.mkdtemp(prefix="dt-run-codex-empty-")
# EVERY path in this suite that reaches run() without naming a codex_root (main(), a direct ar.run) would read the real
# ~/.codex/sessions and copy it, unredacted, into a temporary tree: measured once, 2.7 GB in 4 min. So the module
# default is pointed at an empty folder BEFORE any test runs, and section 6 asserts it stayed there.
ar.CODEX_ROOT = EMPTY_CODEX


def run_(*a, **kw):
    """ar.run, with an escape turned into a FAILED result: run() promises never to raise for an expected failure,
    and a fresh tree (no .state yet) is every first run - an escape there must fail a check, not crash the suite."""
    root = a[1] if len(a) > 1 else kw["root"]
    kw.setdefault("codex_root", EMPTY_CODEX)   # C-27: never the real Codex store; a test that names a root keeps it
    took = rl.take_lock(root)          # run()'s stated precondition (C-40(a)); a test that wants it unheld calls ar.run
    try:
        return ar.run(*a, **kw)
    except Exception as e:  # noqa: BLE001
        return "escaped", "%s: %s" % (type(e).__name__, e), None
    finally:
        if took:
            rl.drop_lock(root)


SEEN = []


def spy(host, args, copy):
    SEEN.append((host, list(args), copy))
    return ar.run_machine(host, args, copy)


print("1. a clean run")
base, proj, root, shared, machines = tree()
code, line, _cap = run_(proj, root, shared, machines=machines, runner=spy)
ok("exit 0 and the OK line", code == 0 and line.startswith("ARCHIVE RUN OK") and "layer (c) 2 values" in line, line)
day = os.path.join(root, "CC-B", "2026-11-06_0fe1c46a.md")
t = open(day, encoding="utf-8").read() if os.path.exists(day) else ""
ok("the shapeless secret is redacted by the fingerprints the run fetched (layer c, end to end)",
   SECRET not in t and "[REDACTED value:FRED_API_KEY]" in t and "values: ON, 2 value(s) loaded" in t, t[:400])
ok("the index was built", os.path.exists(os.path.join(root, "INDEX.md")) and os.path.exists(os.path.join(shared, "TRANSCRIPT_INDEX.md")))
keyhex = [c.split(b'RUN_KEY_HEX = "')[1][:64] for _h, _a, c in SEEN]
k1 = keyhex[0] if keyhex else None    # no machine reached (the run escaped first): every key check FAILS, never crashes
ok("every machine got the SAME key, in the streamed copy", k1 is not None and len(set(keyhex)) == 1 and len(k1) == 64)
ok("the key is never on any command line", k1 is not None and all(k1.decode() not in " ".join(a) for _h, a, _c in SEEN))
ok("the key is written nowhere under the archive or the shared folder", k1 is not None and
   all(k1 not in open(os.path.join(dp, f), "rb").read() for d in (root, shared) for dp, _x, fs in os.walk(d) for f in fs))
SEEN.clear()
code2, _l, _cap = run_(proj, root, shared, machines=machines, runner=spy)
k2 = SEEN[0][2].split(b'RUN_KEY_HEX = "')[1][:64] if SEEN else None
ok("a second run uses a DIFFERENT throwaway key", code2 == 0 and k1 is not None and k2 not in (None, k1))
shutil.rmtree(base)

print("2. fails loud")
base, proj, root, shared, machines = tree()
machines["two"] = (None, ["--file", "SOME_KEY=" + os.path.join(base, "missing")])
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("one machine that cannot answer -> exit 3, nothing archived", code == 3 and "fingerprints incomplete" in line
   and "two" in line and not os.path.exists(os.path.join(root, "CC-B")), line)
shutil.rmtree(base)
base, proj, root, shared, machines = tree()
open(os.path.join(proj, "C--DawnTraderV3-new", SID[:8] + "-ffff-ffff-ffff-ffffffffffff.jsonl"), "w").write("")
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("a name collision -> exit 4", code == 4 and "collision" in line, line)
shutil.rmtree(base)
base, proj, root, shared, machines = tree()
code, _l, _cap = run_(proj, root, shared, machines=machines)
sps = [os.path.join(dp, f) for dp, _d, fs in os.walk(os.path.join(root, ".state")) for f in fs if f.endswith(".json")]
ok("the setup run for the lock checks left a state file", code == 0 and len(sps) == 1, (code, _l, sps))
if sps:                       # without one the two lock checks below cannot be staged: the line above already FAILED
    sp = sps[0]
    open(sp + ".lock", "w").write("123 2026-11-01T00:00:00Z\n")
    code, line, _cap = run_(proj, root, shared, machines=machines)
    ok("a FRESH lock -> that file refused, exit 5", code == 5 and "refused" in line, line)
    old = time.time() - 26 * 3600
    os.utime(sp + ".lock", (old, old))
    code, line, _cap = run_(proj, root, shared, machines=machines)
    ok("a lock OLDER than one interval -> exit 6, naming it and what a human must do", code == 6 and sp + ".lock" in line
       and "confirm no run is alive" in line, line)
shutil.rmtree(base)
base, proj, root, shared, machines = tree()
os.makedirs(os.path.join(proj, "C--DawnTraderV3-old"))           # present, but no conversations in it
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("a session folder present but EMPTY -> exit 7, naming it, nothing archived", code == 7 and "C--DawnTraderV3-old" in line
   and not os.path.exists(os.path.join(root, "CC-B")), line)
shutil.rmtree(base)
# Langston P10 counts leg: a Dawn Trader folder holding a conversation that is neither archived nor excluded is LOUD
NEWDT = "C--DawnTraderV3-sixth"
for label, folder, rel, want in (
        ("a NEW Dawn Trader folder holding a conversation -> exit 7, naming it", NEWDT, "s.jsonl", 7),
        ("...the name test is case-blind", "G--My-Drive-dawn-trader-copy", "s.jsonl", 7),
        ("...a conversation only in a nested folder still counts", NEWDT, "x/subagents/agent-1.jsonl", 7),
        ("...a .jsonl only under memory\\ does not", NEWDT, "memory/m.jsonl", 0),
        ("...an EMPTY Dawn Trader folder stays quiet", NEWDT, None, 0),
        ("...an EXCLUDED folder holding conversations stays quiet, and is not archived", "C--DawnTraderV3", "s.jsonl", 0),
        ("...one of Kyle's other projects stays quiet, and is never read", "G--My-Drive-Kasia-Projects", "s.jsonl", 0)):
    base, proj, root, shared, machines = tree()
    os.makedirs(os.path.join(proj, folder))
    if rel:
        p = os.path.join(proj, folder, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w", newline="\n").write(json.dumps({"type": "user", "uuid": "z9", "timestamp": "2026-11-06T11:00:00Z",
                                                      "message": {"content": "UNMAPPED-MARKER"}}) + "\n")
    code, line, _cap = run_(proj, root, shared, machines=machines)
    arch = "".join(open(os.path.join(r, f), encoding="utf-8").read() for r, _d, fs in os.walk(root) for f in fs
                   if f.endswith(".md"))
    ok(label, code == want and (want == 0 or folder in line) and "UNMAPPED-MARKER" not in arch, (code, line))
    shutil.rmtree(base)
# Langston P10 review C-1: the GATED folder's counts are ALWAYS on the result line - empty, machine-only, kept
HBF = "G--My-Drive-Dawn-Trader"
SCHED = {"type": "user", "uuid": "g1", "timestamp": "2026-11-06T09:00:00Z",
         "message": {"content": '<scheduled-task name="wake-watcher-heartbeat">x</scheduled-task>'}}
HUMAN = {"type": "user", "uuid": "g2", "timestamp": "2026-11-06T09:01:00Z", "message": {"content": "please stop"}}
for label, entries, want in (("C-1: no heartbeat folder at all -> `HEARTBEAT: 0 of 0`", None, "HEARTBEAT: 0 of 0 runs"),
                             ("C-1: a heartbeat folder present but EMPTY -> `0 of 0`, said out loud", [], "HEARTBEAT: 0 of 0 runs"),
                             ("C-1: a machine-only run -> `0 of 1`, distinct from the empty line", [SCHED], "HEARTBEAT: 0 of 1 runs"),
                             ("C-1: a run holding a human turn -> `1 of 1`", [SCHED, HUMAN], "HEARTBEAT: 1 of 1 runs")):
    base, proj, root, shared, machines = tree()
    if entries is not None:
        os.makedirs(os.path.join(proj, HBF))
        if entries:
            open(os.path.join(proj, HBF, "b2000000-0000-0000-0000-000000000000.jsonl"), "w", newline="\n").write(
                "".join(json.dumps(e) + "\n" for e in entries))
    code, line, _cap = run_(proj, root, shared, machines=machines)
    ok(label, code == 0 and want in line, line)
    shutil.rmtree(base)
# Langston P10 r4: the QUIET class - named in the run line and the laptop index, a COUNT in the git-mirrored copy
OTHER = "G--My-Drive-Kasia-Projects"
base, proj, root, shared, machines = tree()
os.makedirs(os.path.join(proj, OTHER))
open(os.path.join(proj, OTHER, "s.jsonl"), "w").write("{}\n")
code, line, _cap = run_(proj, root, shared, machines=machines)
idx, lean = (open(os.path.join(d, f), encoding="utf-8").read() if os.path.exists(os.path.join(d, f)) else ""
             for d, f in ((root, "INDEX.md"), (shared, "TRANSCRIPT_INDEX.md")))
ok("a folder on no list -> exit 0, NAMED in the result line", code == 0 and "1 folder(s) on no list: " + OTHER in line, line)
ok("...named in the laptop-local index", OTHER in idx, idx[:600])
ok("...the git-mirrored index carries a COUNT and never the name", OTHER not in lean and "1 folder(s) on no list" in lean, lean[:600])
ok("...both indexes state the coverage bound", "COVERAGE, and its bound" in idx and "COVERAGE, and its bound" in lean)
open(os.path.join(root, "outside-folders.txt"), "w", encoding="utf-8").write("# Kyle's other work\n%s\tKasia's project\n" % OTHER)
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("once it is on the laptop-local outside list, it is no longer named", code == 0 and "on no list" not in line, line)
open(os.path.join(root, "outside-folders.txt"), "a", encoding="utf-8").write("C--DawnTraderV3-sixth\ttrying to quiet it\n")
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("a Dawn Trader name on the outside list is REFUSED (exit 7) - the list can never mute the loud class",
   code == 7 and "C--DawnTraderV3-sixth" in line and "never quiet" in line, line)
shutil.rmtree(base)
base, proj, root, shared, machines = tree()
code, line, _cap = run_(proj, root, shared, dry=True, machines=machines)
ok("a dry run -> OK, and the archive and shared folders stay empty", code == 0 and "dry run" in line
   and os.listdir(root) == [] and os.listdir(shared) == [], (line, os.listdir(root)))
shutil.rmtree(base)
print("3. Langston P5 r4: the run's own reach, and the last line is always one of the two")
import io as _io, contextlib as _cl


def main_out(argv):
    buf = _io.StringIO()
    try:
        with _cl.redirect_stdout(buf):
            code = ar.main(argv)
    except Exception as e:      # noqa: BLE001 - an escape from main IS the failure under test, reported, not crashed
        return "escaped", "%s: %s" % (type(e).__name__, e)
    return code, buf.getvalue()


base, proj, root, shared, machines = tree()
code, _l, _cap = run_(proj, root, shared, machines=machines)
real_walk = ar.os.walk


def blind(top, onerror=None, **kw):
    if onerror and ".state" in str(top):
        onerror(PermissionError(13, "Permission denied", top))
        return iter(())
    return real_walk(top, onerror=onerror, **kw)


ar.os.walk = blind
try:
    try:
        ar.old_locks(root, time.time())
        ok("an unreadable lock folder RAISES, never reads as 'no stale lock'", False)
    except OSError as e:
        ok("an unreadable lock folder RAISES, never reads as 'no stale lock'", "cannot read the lock folder" in str(e), str(e))
finally:
    ar.os.walk = real_walk
try:
    fresh = ar.old_locks(os.path.join(base, "fresh"), time.time())
except OSError as e:
    fresh = e
ok("a missing .state (no archive yet) is no locks, never a failure", fresh == [], fresh)
saved = dict(ar.MACHINES)
ar.MACHINES.clear()
ar.MACHINES.update(machines)
try:
    ar.os.walk = blind
    try:
        code, out = main_out(["x", "--projects", proj, "--root", root, "--shared", shared])
    finally:
        ar.os.walk = real_walk
    ok("main: an unreadable lock folder ends with ARCHIVE RUN FAILED (exit 8), never a traceback",
       code == 8 and out.strip().split("\n")[-1].startswith("ARCHIVE RUN FAILED — unexpected"), out)
    code, out = main_out(["x", "--projects", proj, "--root", root, "--shared", os.path.join(base, "no-such-shared")])
    ok("main: a missing shared folder ends with ARCHIVE RUN FAILED (exit 8)",
       code == 8 and out.strip().split("\n")[-1].startswith("ARCHIVE RUN FAILED"), out)
    code, out = main_out(["x", "--projects", proj, "--root", root, "--shared", shared])
    ok("main: a clean run ends with ARCHIVE RUN OK (exit 0)", code == 0 and out.strip().split("\n")[-1].startswith("ARCHIVE RUN OK"), out)
finally:
    ar.MACHINES.clear()
    ar.MACHINES.update(saved)
shutil.rmtree(base)

# Langston's cap ruling (2026-11-07): the shared index has NO cap; its size is on the OK line on every run
base, proj, root, shared, machines = tree()
code, line, _cap = run_(proj, root, shared, machines=machines)
sz = os.path.getsize(os.path.join(shared, "TRANSCRIPT_INDEX.md")) if os.path.exists(os.path.join(shared, "TRANSCRIPT_INDEX.md")) else -1
ok("the OK line carries the shared index's size, and it is the file's real size",
   code == 0 and ("shared index %d bytes" % sz) in line, (code, line, sz))
code, line, _cap = run_(proj, root, shared, dry=True, machines=machines)
ok("...a dry run builds no index, so it claims no size", code == 0 and "shared index" not in line, line)
shutil.rmtree(base)

print("4. a raw file rewritten in place is RE-READ, and the result line says so")
base, proj, root, shared, machines = tree()
code, line, _cap = run_(proj, root, shared, machines=machines)
rawp = os.path.join(proj, "C--DawnTraderV3-new", SID + ".jsonl")
open(rawp, "w", newline="\n").write(json.dumps({"type": "user", "uuid": "u1", "timestamp": "2026-11-06T10:00:00Z",
                                                "message": {"content": "short"}}) + "\n")
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("the OK line names the re-read file", code == 0 and ("1 REREAD after an in-place rewrite: " + SID + ".jsonl") in line, line)
code, line, _cap = run_(proj, root, shared, machines=machines)
ok("...and the next run's line does not", code == 0 and "REREAD" not in line, line)
shutil.rmtree(base)

print("5. the run lock (plan C-3, C-8; C-40(a))")
base, proj, root, shared, machines = tree()
lockp = os.path.join(root, rl.LOCK_NAME)
try:
    ar.run(proj, root, shared, machines=machines)
    ok("an unlocked run() raises (C-40(a))", False)
except RuntimeError as e:
    ok("an unlocked run() raises (C-40(a))", "without this process holding" in str(e), e)
ok("...and wrote nothing", os.listdir(root) == [], os.listdir(root))
ok("C-8: a missing lock file is not held", rl.holds_run_lock(root) is False)
open(lockp, "w").write("%d 2026-12-24T00:00:00Z feedface\n" % os.getpid())
ok("ruling (b): a lock naming THIS pid that this process never took is not held (a stale lock, a reused pid)",
   rl.holds_run_lock(root) is False)
os.remove(lockp)
ok("C-8 positive control: a lock take_lock wrote in this process IS held",
   rl.take_lock(root) is True and rl.holds_run_lock(root) is True)
mine = open(lockp, "rb").read()
f = mine.split()
ok("...its line is pid, stamp and a token", len(f) == 3 and f[0] == str(os.getpid()).encode() and len(f[2]) == 16, mine)
ok("...and the same root spelled with a trailing separator is the same lock", rl.holds_run_lock(root + os.sep) is True)
# Langston piece A condition 1: one key per REAL folder, so a junction or symlink to the root is the same lock
link = root.rstrip(os.sep) + "-link"
if sys.platform == "win32":
    import subprocess as _sp
    made = _sp.run(["cmd", "/c", "mklink", "/J", link, root], capture_output=True).returncode == 0
else:
    os.symlink(root, link)
    made = True
ok("...(a link to the root could be made: %s)" % link, made and os.path.isdir(link))
ok("...and the root reached through a junction or symlink is the same lock (realpath)", rl.holds_run_lock(link) is True)
if sys.platform == "win32":
    os.rmdir(link)                  # removes the junction only, never its target
else:
    os.remove(link)
# every arm below runs while this process HOLDS the lock in memory, so each is a real discriminator
open(lockp, "w").write("")
ok("C-8: an emptied lock is not held", rl.holds_run_lock(root) is False)
open(lockp, "w").write("%d 2026-12-24T00:00:00Z feedface\n" % os.getpid())
ok("ruling (b): a lock re-taken under this pid with another token is not held", rl.holds_run_lock(root) is False)
open(lockp, "w").write("%d 2026-12-24T00:00:00Z feedface\n" % (os.getpid() + 1))
ok("C-8: another pid's lock is not held", rl.holds_run_lock(root) is False)
os.remove(lockp)
os.mkdir(lockp)
ok("C-8: an unreadable lock (a folder) is not held", rl.holds_run_lock(root) is False)
os.rmdir(lockp)
open(lockp, "wb").write(mine)
ok("...positive control: the exact bytes back in place are held again", rl.holds_run_lock(root) is True)
open(lockp, "w").write("4242 2026-12-24T00:00:00Z feedface\n")
rl.drop_lock(root)
ok("ruling (b): drop_lock never removes a lock this process does not hold",
   os.path.exists(lockp) and open(lockp).read().startswith("4242"))
if os.path.exists(lockp):              # tolerant: a mutant that drops what it does not hold already removed it
    os.remove(lockp)
open(lockp, "wb").write(mine)
ok("...and after drop_lock this process has forgotten its token (a restored copy is not held)",
   rl.holds_run_lock(root) is False)
os.remove(lockp)
ok("...a fresh take is held", rl.take_lock(root) is True and rl.holds_run_lock(root) is True)
rl.drop_lock(root)
ok("...and drop_lock removes a lock this process holds", not os.path.exists(lockp))
open(lockp, "w").write("4242 2026-12-24T00:00:00Z\n")
code, out = main_out(["dt_archive_run.py", "--projects", proj, "--root", root, "--shared", shared])
ok("main refuses a held lock with exit 11 and names it", code == 11 and "REFUSED: run lock held at" in out
   and "4242" in out and out.strip().splitlines()[-1].startswith("ARCHIVE RUN FAILED"), (code, out))
ok("...and never breaks the other run's lock", os.path.exists(lockp) and open(lockp).read().startswith("4242"))
code, out = main_out(["dt_archive_run.py", "--projects", proj, "--root", root, "--shared", shared, "--dry-run"])
ok("...a dry run is refused the same way", code == 11, (code, out))
if os.path.exists(lockp):              # tolerant: a mutant that broke the lock has already removed it
    os.remove(lockp)
real_run = ar.run
seen = []
ar.run = lambda p, r, s, dry=False: (seen.append(rl.holds_run_lock(r)), (0, "ARCHIVE RUN OK — stub", None))[1]
try:
    code, out = main_out(["dt_archive_run.py", "--projects", proj, "--root", root, "--shared", shared, "--dry-run"])
finally:
    ar.run = real_run
ok("main holds the lock while run() works, dry run included, and drops it after",
   code == 0 and seen == [True] and not os.path.exists(lockp), (code, seen, out))
shutil.rmtree(base)

# Step 4 Part 1 ruling (a): the run lock lost mid-run (deleted, or re-taken by another run) is the run reporting that
# its own mutual exclusion broke - exit 8, the capture clause kept, no record, the index NOT rebuilt.
base, proj, root, shared, machines = tree()
lockp = os.path.join(root, rl.LOCK_NAME)
real_cc, real_build, built = ar.codex_capture, ar.di.build, []


def lose(*a):
    os.remove(lockp)
    return {"status": "absent", "detail": "stub"}


ar.codex_capture = lose
ar.di.build = lambda *a, **k: (built.append(1), real_build(*a, **k))[1]
try:
    code, line, cap = run_(proj, root, shared, machines=machines)
finally:
    ar.codex_capture, ar.di.build = real_cc, real_build
ok("Part 1 (a): a lock deleted mid-run exits 8, says so, keeps the capture clause and returns no record",
   code == 8 and "run lock lost mid-run" in line and line.endswith("; codex capture: not installed") and cap is None,
   (code, line, cap))
ok("...and the index was not rebuilt", built == [], built)
code, line, cap = run_(proj, root, shared, machines=machines)
ok("...positive control: the same tree with the lock kept exits 0", code == 0, (code, line))
real_run = ar.run
ar.run = lambda p, r, s, dry=False: (os.remove(lockp), open(lockp, "w").write("4242 2026-12-26T00:00:00Z feedface\n"),
                                     (8, "ARCHIVE RUN FAILED — stub", None))[2]
try:
    code, out = main_out(["dt_archive_run.py", "--projects", proj, "--root", root, "--shared", shared, "--dry-run"])
finally:
    ar.run = real_run
ok("Part 1 (a)+(b): when another run re-took the lock mid-run, main's finally leaves that run's lock alone",
   code == 8 and os.path.exists(lockp) and open(lockp).read().startswith("4242"), (code, out))
if os.path.exists(lockp):
    os.remove(lockp)
ok("Part 1 (c): restamped is on the OK line, five counts",
   ar.capture_clause({"status": "ok", "files": 1, "units": 1, "refused": [], "headerless": [], "unmapped": [],
                      "repaired": [], "restamped": 2}).endswith(", repaired 0, restamped 2"))
FULL = {"status": "ok", "files": 1, "units": 1, "refused": [], "headerless": [], "unmapped": [], "repaired": [],
        "restamped": 0}
for drop, want in ((("repaired", "restamped"), "; codex capture: record incomplete (missing repaired, restamped)"),
                   (("files",), "; codex capture: record incomplete (missing files)"),
                   (("refused", "units"), "; codex capture: record incomplete (missing units, refused)")):
    try:                               # Langston CN-1: an older capture record that lacks a key
        skew = ar.capture_clause({k: v for k, v in FULL.items() if k not in drop})
    except Exception as e:  # noqa: BLE001 - the failure this guards IS a raise; name it rather than crash the suite
        skew = "%s: %s" % (type(e).__name__, e)
    ok("Part 3 CN-1: a record missing %s says record incomplete and names them, no zero, no KeyError" % "/".join(drop),
       skew == want, skew)
ok("Part 3 CN-1 positive control: the full record prints its five counts",
   ar.capture_clause(FULL) == "; codex capture: 1 units seen in 1 files, refused 0, headerless 0, unmapped 0, "
   "repaired 0, restamped 0", ar.capture_clause(FULL))
shutil.rmtree(base)

# C-38 condition (b): dt_runlock is a LEAF. Its own import set, read from its AST, holds no first-party module (any
# .py in this folder or the conversation index), so one later import cannot quietly re-admit the archive stack into
# the closure of everything that imports the lock. Positive control: the same reader finds dt_archive_run's imports.
import ast as _ast


def _imports(path):
    names = set()
    for n in _ast.walk(_ast.parse(open(path, encoding="utf-8").read())):
        if isinstance(n, _ast.Import):
            names |= {a.name.split(".")[0] for a in n.names}
        elif isinstance(n, _ast.ImportFrom) and n.module:
            names.add(n.module.split(".")[0])
    return names


_first = {f[:-3] for d in (HERE, os.path.join(os.path.dirname(HERE), "conversation-index")) if os.path.isdir(d)
          for f in os.listdir(d) if f.endswith(".py")}
ok("C-38(b) positive control: the reader sees dt_archive_run's first-party imports",
   {"dt_archive", "dt_index", "dt_runlock"} <= (_imports(os.path.join(HERE, "dt_archive_run.py")) & _first))
ok("C-38(b): dt_runlock imports no first-party module", not (_imports(os.path.join(HERE, "dt_runlock.py")) & _first),
   _imports(os.path.join(HERE, "dt_runlock.py")) & _first)

# Langston piece A condition 1: "held" is keyed per process by the IMPORTED MODULE and by the ROOT'S SPELLING, so two
# invariants are pinned here. (1) ONE MODULE: every production file reaches the lock only by importing the name
# dt_runlock - no second module defines a lock function, spells the lock's file name, or imports another *runlock* name
# (a second module object would hold a second, empty _HELD). (2) ONE SPELLING: _key folds every spelling of a folder to
# one key through realpath, never abspath alone (the junction test in section 5 is the behaviour; this is the source).
_LOCKFN = {"take_lock", "drop_lock", "holds_run_lock"}
_prod = sorted(os.path.join(d, f) for d in (HERE, os.path.join(os.path.dirname(HERE), "conversation-index"))
               if os.path.isdir(d) for f in os.listdir(d)
               if f.endswith(".py") and not f.startswith(("test_", "mutate_")) and f != "dt_runlock.py")
_bad, _users = [], []
for _p in _prod:
    _t = _ast.parse(open(_p, encoding="utf-8").read())
    _f = os.path.basename(_p)
    for _n in _ast.walk(_t):
        if isinstance(_n, _ast.FunctionDef) and _n.name in _LOCKFN:
            _bad.append("%s defines %s" % (_f, _n.name))
        if isinstance(_n, _ast.Constant) and _n.value == ".run.lock":
            _bad.append("%s spells the lock file name" % _f)
    _mods = _imports(_p)
    _bad += ["%s imports %s" % (_f, m) for m in sorted(_mods) if "runlock" in m and m != "dt_runlock"]
    if "dt_runlock" in _mods:
        _users.append(_f)
ok("piece A cond 1 positive control: the reader finds the four known importers of dt_runlock",
   {"dt_archive_run.py", "dt_archive_trigger.py", "install_bin.py", "ci_codex_capture.py"} <= set(_users), _users)
ok("piece A cond 1 positive control: the reader finds the lock file name inside dt_runlock itself",
   any(isinstance(n, _ast.Constant) and n.value == ".run.lock"
       for n in _ast.walk(_ast.parse(open(os.path.join(HERE, "dt_runlock.py"), encoding="utf-8").read()))))
_rlfn = {n.name for n in _ast.walk(_ast.parse(open(os.path.join(HERE, "dt_runlock.py"), encoding="utf-8").read()))
         if isinstance(n, _ast.FunctionDef)}
ok("piece A cond 1 positive control: every name the one-module leg looks for is a function dt_runlock defines "
   "(Langston tests-half nit: a renamed lock API must fail here, not leave the leg silently vacuous)",
   _LOCKFN <= _rlfn, sorted(_LOCKFN - _rlfn))
ok("piece A cond 1 (1): one lock module - nothing else defines a lock function, spells .run.lock or imports another "
   "runlock name", not _bad, _bad)
_kd = [n for n in _ast.walk(_ast.parse(open(os.path.join(HERE, "dt_runlock.py"), encoding="utf-8").read()))
       if isinstance(n, _ast.FunctionDef) and n.name == "_key"]
_ks = _ast.unparse(_kd[0]) if len(_kd) == 1 else ""
ok("piece A cond 1 (2): one root spelling - _key keys on os.path.realpath, never abspath alone",
   "os.path.realpath(" in _ks and "os.path.abspath(" not in _ks, _ks)

print("6. the Codex capture inside the run (plan r10 BLOCKER-12, r11 BLOCKER-13, r12, r13 C-30/C-32/C-35, r15 C-40(b))")
CLAUSE = "; codex capture: "
CSID = "c0dec0de-1111-4222-8333-444455556666"


def codex_tree(cwd=r"C:\DawnTraderV3-infra", sid=CSID):
    d = tempfile.mkdtemp(prefix="dt-run-codex-")
    os.makedirs(os.path.join(d, "2026", "12", "24"))
    with open(os.path.join(d, "2026", "12", "24", "rollout.jsonl"), "w", newline="\n") as fh:
        fh.write(json.dumps({"type": "session_meta", "timestamp": "2026-12-24T10:00:00Z",
                             "payload": {"id": sid, "cwd": cwd}}) + "\n")
        fh.write(json.dumps({"type": "response_item", "timestamp": "2026-12-24T10:00:01Z",
                             "payload": {"type": "message", "role": "user",
                                         "content": [{"type": "input_text", "text": "hello " + SECRET}]}}) + "\n")
    return d


ok("the suite's default Codex root is still the empty folder (no test can read the real store)",
   ar.CODEX_ROOT == EMPTY_CODEX and os.listdir(EMPTY_CODEX) == [], ar.CODEX_ROOT)

base, proj, root, shared, machines = tree()
code, line, cap = run_(proj, root, shared, machines=machines)
ok("present, empty root: exit 0, the OK line, status ok and the zero clause with all five counts",
   code == 0 and line.startswith("ARCHIVE RUN OK") and isinstance(cap, dict) and cap.get("status") == "ok"
   and line.endswith(CLAUSE + "0 files read, refused 0, headerless 0, unmapped 0, repaired 0, restamped 0"), line)
ok("the clause comes after the shared index size (C-40(b)(3) order)",
   "; shared index " in line and CLAUSE in line and line.index("; shared index ") < line.index(CLAUSE), line)
shutil.rmtree(base)

# C-28 / C-30: an explicit codex_root is kept, and its INFRA unit counts
base, proj, root, shared, machines = tree()
croot = codex_tree()
code, line, cap = run_(proj, root, shared, machines=machines, codex_root=croot)
ok("C-28/C-30: an explicit codex_root is kept and its unit is seen",
   code == 0 and line.endswith(CLAUSE + "1 units seen in 1 files, refused 0, headerless 0, unmapped 0, repaired 0, restamped 0"), line)
md = os.path.join(root, "codex-readable", "INFRA", CSID + ".md")
ok("the readable Codex copy was written with the RUN's redactor (layer c: the shapeless secret is gone)",
   os.path.exists(md) and SECRET not in open(md, encoding="utf-8").read(), md)
# r11: repaired is on the line. Delete the readable copy; the next run rewrites it and counts it
if os.path.exists(md):      # absent already fails the check above; the next checks still run, never crash
    os.remove(md)
code, line, cap = run_(proj, root, shared, machines=machines, codex_root=croot)
ok("a deleted readable copy is repaired and the line says repaired 1",
   code == 0 and line.endswith(CLAUSE + "1 units seen in 1 files, refused 0, headerless 0, unmapped 0, repaired 1, restamped 0"), line)
# r12 BLOCKER-14: a stored copy that is not a prefix of its session is refused, the code stays 0, refused 1 on the line
raw = os.path.join(root, "codex-raw", "INFRA", CSID + ".jsonl")
os.makedirs(os.path.dirname(raw), exist_ok=True)
with open(raw, "wb") as fh:
    fh.write(b'{"type": "session_meta", "rewritten": true}\n')
code, line, cap = run_(proj, root, shared, machines=machines, codex_root=croot)
ok("BLOCKER-14: a refused unit leaves exit 0 and the OK line, and the clause says refused 1",
   code == 0 and line.startswith("ARCHIVE RUN OK") and CLAUSE + "1 units seen in 1 files, refused 1," in line, line)
shutil.rmtree(croot)
shutil.rmtree(base)

# C-35: the control - a cwd outside the five roles is unmapped, never counted
base, proj, root, shared, machines = tree()
croot = codex_tree(cwd=r"C:\elsewhere")
code, line, cap = run_(proj, root, shared, machines=machines, codex_root=croot)
ok("C-35: a cwd outside the five is unmapped 1 and 0 units seen",
   code == 0 and line.endswith(CLAUSE + "0 units seen in 1 files, refused 0, headerless 0, unmapped 1, repaired 0, restamped 0"), line)
shutil.rmtree(croot)
shutil.rmtree(base)

# absent: no ci_codex_capture.py in either layout -> exit 0, the OK line, status absent, `not installed`
base, proj, root, shared, machines = tree()
saved_dirs = ar.CAPTURE_DIRS
ar.CAPTURE_DIRS = (os.path.join(base, "no-bin"), os.path.join(base, "no-conversation-index"))
try:
    code, line, cap = run_(proj, root, shared, machines=machines)
finally:
    ar.CAPTURE_DIRS = saved_dirs
ok("absent: exit 0, the OK line, status absent and the clause `not installed`",
   code == 0 and line.startswith("ARCHIVE RUN OK") and (cap or {}).get("status") == "absent"
   and line.endswith(CLAUSE + "not installed"), (line, cap))
shutil.rmtree(base)

# unavailable: present, but the import raises
base, proj, root, shared, machines = tree()
saved_mod = sys.modules.get("ci_codex_capture")
sys.modules["ci_codex_capture"] = None     # makes `import ci_codex_capture` raise ImportError
try:
    code, line, cap = run_(proj, root, shared, machines=machines)
finally:
    if saved_mod is None:
        sys.modules.pop("ci_codex_capture", None)
    else:
        sys.modules["ci_codex_capture"] = saved_mod
ok("unavailable: exit 0, the OK line, status unavailable and the ImportError named in the clause",
   code == 0 and line.startswith("ARCHIVE RUN OK") and (cap or {}).get("status") == "unavailable"
   and CLAUSE + "unavailable: ModuleNotFoundError: import of ci_codex_capture halted" in line, (line, cap))
shutil.rmtree(base)

# C-40(b): a RAISING capture is a `failed` dict, the index is still built, the clause names it, the code stays 0
base, proj, root, shared, machines = tree()
if os.path.isdir(ar.CODEX_DIR) and ar.CODEX_DIR not in sys.path:
    sys.path.insert(1, ar.CODEX_DIR)   # the repo layout; in the flat (installed / mutation) layout it sits in HERE
import ci_codex_capture as _cc   # noqa: E402 - the SAME module object run() imports (sys.modules)
real_capture = _cc.capture


def raising(*a, **kw):
    raise _cc.CaptureRefused("unsafe session id '../x'")


_cc.capture = raising
try:
    code, line, cap = run_(proj, root, shared, machines=machines)
finally:
    _cc.capture = real_capture
ok("C-40(b)(2): a raising capture gives a dict with status failed, never None",
   isinstance(cap, dict) and cap.get("status") == "failed", cap)
ok("C-40(b)(3): the index is still built after a caught capture raise and the line carries its size",
   code == 0 and "; shared index " in line and os.path.exists(os.path.join(shared, "TRANSCRIPT_INDEX.md")), line)
ok("C-40(b)(1): the clause is `failed: <text>`",
   line.endswith(CLAUSE + "failed: CaptureRefused: unsafe session id '../x'"), line)
long_text = "y" * 500
_cc.capture = lambda *a, **kw: (_ for _ in ()).throw(RuntimeError(long_text))
try:
    code, line, cap = run_(proj, root, shared, machines=machines)
finally:
    _cc.capture = real_capture
ok("C-40(b)(1): the failure text is cut at 200 characters", len((cap or {}).get("detail", "")) == 200
   and line.endswith(CLAUSE + "failed: " + ("RuntimeError: " + long_text)[:200]), ((cap or {}).get("detail"), line[-60:]))
shutil.rmtree(base)

# r1 item 2 / r2 L56 / C-37: the run hands capture ITS OWN redactor, so the receipt and the manifest carry the digest of
# the redactor that holds layer (c) - never None, and never the digest of a redactor with no layer (c)
base, proj, root, shared, machines = tree()
croot = codex_tree()
code, line, cap = run_(proj, root, shared, machines=machines, codex_root=croot)
import dt_transcript as _dtt   # noqa: E402
dig = (cap or {}).get("redactor")
mans = [os.path.join(dp, f) for dp, _, fs in os.walk(os.path.join(root, _cc.RAW_DIR)) for f in fs
        if f.endswith(".manifest.json")]
stamped = [json.load(open(m, encoding="utf-8")).get("redactor") for m in mans]
ok("the run passes its redactor: a 64-hex digest in the receipt, the same one in the manifest it wrote",
   code == 0 and isinstance(dig, str) and len(dig) == 64 and stamped == [dig], (code, dig, stamped))
ok("...and it is the digest of a redactor WITH layer (c), not of an empty one",
   dig is not None and dig != _cc.redactor_digest(_dtt.Redactor()), dig)
shutil.rmtree(croot)
shutil.rmtree(base)

# C-29: capture_clause(None) adds nothing - the record a failed run hands its caller (the trigger reads it); and a
# status nobody named is said as one, never as a count line
ok("C-29: capture_clause(None) is empty", ar.capture_clause(None) == "", ar.capture_clause(None))
ok("an unknown status is named on the line", ar.capture_clause({"status": "odd"}) == CLAUSE + "unknown status 'odd'",
   ar.capture_clause({"status": "odd"}))
# C-29: a run that fails before capture carries no clause and no record
base, proj, root, shared, machines = tree()
os.remove(os.path.join(proj, "C--DawnTraderV3-new", SID + ".jsonl"))
code, line, cap = run_(proj, root, shared, machines=machines)
ok("C-29: a run failing before capture (exit 7) has no capture clause and no record",
   code == 7 and line.startswith("ARCHIVE RUN FAILED") and CLAUSE not in line and cap is None, (code, line, cap))
shutil.rmtree(base)

# r11: a direct main() run prints the clause
base, proj, root, shared, machines = tree()
saved_m = ar.MACHINES
ar.MACHINES = machines
try:
    mcode, out = main_out(["dt_archive_run.py", "--projects", proj, "--root", root, "--shared", shared])
finally:
    ar.MACHINES = saved_m
ok("r11: a direct main() run prints the clause on its last line",
   mcode == 0 and out.strip().splitlines()[-1].endswith(CLAUSE + "0 files read, refused 0, headerless 0, unmapped 0, repaired 0, restamped 0"),
   (mcode, out[-200:]))
shutil.rmtree(base)

# C-20: dt_archive_run imports from a folder holding no ci_* module (the check and the import live inside run())
flat = tempfile.mkdtemp(prefix="dt-run-flat-")
for f in os.listdir(HERE):
    if f.endswith(".py") and not f.startswith(("test_", "mutate_")):
        shutil.copy(os.path.join(HERE, f), flat)
import subprocess as _sp   # noqa: E402
p = _sp.run([sys.executable, "-I", "-c", "import sys; sys.path.insert(0, sys.argv[1]); import dt_archive_run; "
             "print(dt_archive_run.__file__)", flat], capture_output=True, text=True)
ok("C-20: dt_archive_run imports with no ci_* module beside it (positive control: from the flat copy)",
   p.returncode == 0 and os.path.dirname(p.stdout.strip()) == os.path.realpath(flat).rstrip(os.sep)
   or p.returncode == 0 and os.path.samefile(os.path.dirname(p.stdout.strip()), flat), (p.stdout[-200:], p.stderr[-300:]))
shutil.rmtree(flat)

shutil.rmtree(EMPTY_CODEX, ignore_errors=True)
print("\n%d failed" % len(FAILS))
sys.exit(1 if FAILS else 0)
