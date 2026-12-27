#!/usr/bin/env python3
"""Tests for dt_archive_trigger (B-TRANSCRIPT-ARCHIVE P7). No server is touched: the alerts queue is a FAKE STAGING that
keeps rows with addAlert's real dedupe rule (a non-resolved row on the key swallows a new add) and resolve-key's real
filter, and can fail any one call. `python3 -I test_dt_archive_trigger.py` - exit 0 = all pass."""
import calendar
import json
import os
import re
import shlex as _sh
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dt_archive_trigger as tr  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except (AttributeError, ValueError):
    pass
FAILS = []
NOW = float(calendar.timegm((2026, 11, 7, 2, 30, 0)))
DAY = 24 * 3600
# A COPY of the staging evidence gate's path:line rule (server/services/system-alerts.ts, isValidResolutionEvidence).
PATH_LINE = re.compile(r"[\w./-]*[./][\w./-]*:\d+")


def ok(name, cond, detail=None):
    print(("ok   " if cond else "FAIL ") + name + ("" if cond or detail is None else "   [%r]" % (detail,)))
    if not cond:
        FAILS.append(name)


def flag(args, name):
    return args[args.index("--" + name) + 1] if "--" + name in args else None


class Staging:
    """Rows keyed like the real queue. fail_at: the 1-based index of the ONE call that raises (None = none). Records
    whether the run lock was held at each call (root given)."""
    def __init__(self, fail_at=None, root=None, fail_kind=None, fail_key=None):
        self.rows, self.calls, self.fail_at, self.root, self.locked, self.fail_kind = [], [], fail_at, root, [], fail_kind
        self.fail_key = fail_key            # (command, key): every such call raises
        self.open_at_add = {}               # capture key -> the open set on disk when its add was sent

    def __call__(self, args, timeout=120):
        self.calls.append(list(args))
        if self.root:
            self.locked.append(os.path.exists(os.path.join(self.root, ".run.lock")))
        key_of = flag(args, "dedupe-key") if args[0] == "add" else (args[1] if len(args) > 1 else None)
        if self.fail_at == len(self.calls) or (self.fail_kind and args[0] == self.fail_kind) or (
                self.fail_key and (args[0], key_of) == self.fail_key):
            raise RuntimeError("ssh: connect to host 188.245.193.8 port 22: Connection timed out")
        if args[0] == "add":
            key = flag(args, "dedupe-key")
            if self.root and hasattr(tr, "read_open"):
                self.open_at_add[key] = tr.read_open(self.root)[0]
            if any(r["key"] == key and r["state"] != "resolved" for r in self.rows):
                return "{}"                                       # addAlert's dedupe: swallowed
            self.rows.append({"key": key, "state": "scheduled" if flag(args, "triggers-at") > tr.utc(self.now) else "active",
                              "title": flag(args, "title"), "body": flag(args, "body"), "at": flag(args, "triggers-at"),
                              "category": flag(args, "category"), "severity": flag(args, "severity")})
        elif args[0] == "resolve-key":
            if not PATH_LINE.search(flag(args, "evidence") or ""):
                raise RuntimeError("system-alerts resolve-key exit 1: resolution_evidence rejected")
            for r in self.rows:
                if r["key"] == args[1] and r["state"] != "resolved":
                    r["state"] = "resolved"
        return "{}"

    def armed(self):
        return [r for r in self.rows if r["key"].startswith(tr.DEADMAN_PREFIX) and r["state"] != "resolved"]

    def failing(self):
        return [r for r in self.rows if r["key"] == tr.FAIL_KEY and r["state"] != "resolved"]


EMPTY = {"title": "", "at": "", "category": "", "severity": "", "key": "", "body": "", "state": ""}


def a0(st):
    """The first armed check, or an empty row - a missing one FAILS the check that reads it, never crashes the suite."""
    return (st.armed() or [EMPTY])[0]


def runs(root):
    p = os.path.join(root, "RUNS.log")
    return open(p, encoding="utf-8").read().splitlines() if os.path.exists(p) else []


def fresh():
    d = tempfile.mkdtemp(prefix="dt-trig-")
    return d, os.path.join(d, "archive")


def call(fn, *a, **kw):
    try:
        return fn(*a, **kw)
    except Exception as e:  # noqa: BLE001 - an escape is reported as a failed check, never a crashed suite
        return ("escaped", "%s: %s" % (type(e).__name__, e))


def bounded_sleep(limit=200, record=None):
    n = [0]

    def f(_s):
        n[0] += 1
        if record is not None:
            record.append(_s)
        if n[0] > limit:
            raise RuntimeError("slept %d times - the wait never gives up" % limit)
    return f


OKRUN = lambda *a: (0, "ARCHIVE RUN OK — 3 raw files, 9 lines", None)      # noqa: E731
BADRUN = lambda *a: (5, "ARCHIVE RUN FAILED — 1 file(s) refused: x", None)  # noqa: E731


def night(st, root, t, runner=OKRUN, **kw):
    st.now = t
    kw.setdefault("sleep", bounded_sleep())
    kw.setdefault("wait_s", 60)
    return call(tr.nightly, "p", root, "s", remote=st, runner=runner, clock=lambda: t, **kw)


print("1. a clean success: arm first, resolve last")
base, root = fresh()
st = Staging(root=root)
r1 = night(st, root, NOW)
ok("first night: exit 0, no problem", r1 == (0, "ARCHIVE RUN OK — 3 raw files, 9 lines", None), r1)
ok("one never-ran check armed, +26 h, warning health_check", len(st.armed()) == 1 and a0(st)["at"] == tr.utc(NOW + 26 * 3600)
   and a0(st)["category"] == "health_check" and a0(st)["severity"] == "warning", st.rows)
ok("its title says what firing would mean", "has not succeeded since 2026-11-07T02:30:00Z" in a0(st)["title"], st.rows)
ok("first call is the ADD (arm first)", st.calls[0][0] == "add" and flag(st.calls[0], "dedupe-key").startswith(tr.DEADMAN_PREFIX), st.calls)
ok("the run lock is HELD at every alerts call", st.locked and all(st.locked), st.locked)
calls0 = len(st.calls)
r2 = night(st, root, NOW + DAY)
ok("second night: exit 0", r2[0] == 0 and r2[2] is None, r2)
ok("still exactly ONE armed check, the new one", len(st.armed()) == 1 and "2026-11-08T02:30:00Z" in a0(st)["title"], st.rows)
seq = [c[0] for c in st.calls[calls0:]]
ok("order: add the new check, THEN resolve the old one, then the failure key", seq == ["add", "resolve-key", "resolve-key"]
   and st.calls[calls0 + 1][1].startswith(tr.DEADMAN_PREFIX) and st.calls[calls0 + 2][1] == tr.FAIL_KEY, st.calls[calls0:])
ev = (flag(st.calls[calls0 + 1], "evidence") if len(st.calls) > calls0 + 1 else "") or ""
ok("evidence names the host and cites this night's own RUNS.log line", ev.startswith("laptop:~/.claude/transcript-archive/RUNS.log:2 ")
   and runs(root)[1].split("\t")[1] == "nightly", (ev, runs(root)))
ok("...and passes the gate's path:line rule", bool(PATH_LINE.search(ev)), ev)
ok("the state file holds only the live key", tr.read_state(root) == [a0(st)["key"]], tr.read_state(root))
ok("the run lock is released", not os.path.exists(os.path.join(root, ".run.lock")))
shutil.rmtree(base)

print("2. BLOCKER-1: a successful night may NEVER end with zero checks armed - every single-call failure")
SEQ_LEN = 3                       # a success night: add, resolve the older check, resolve the failure key
for i in range(1, SEQ_LEN + 1):
    base, root = fresh()
    st = Staging(root=root)
    night(st, root, NOW)                          # night 1 arms check A
    st.fail_at = len(st.calls) + i                # night 2: call i of its sequence fails
    r = night(st, root, NOW + DAY)
    ok("call %d of the success sequence fails -> at least one check still armed" % i, len(st.armed()) >= 1, st.rows)
    ok("call %d fails -> the nightly exits non-zero (10), never 0" % i, r[0] == 10 and r[2], r)
    ok("call %d fails -> RUNS.log has the run line AND an ALERT LEG FAILED line" % i,
       runs(root)[-2].split("\t")[1] == "nightly" and "ALERT LEG FAILED" in runs(root)[-1], runs(root))
    st.fail_at = None
    night(st, root, NOW + 2 * DAY)                # night 3: all calls work
    ok("call %d case: the next clean night converges to exactly one armed check" % i, len(st.armed()) == 1, st.rows)
    shutil.rmtree(base)

print("3. a failed night raises the failure alert and leaves the never-ran check alone")
base, root = fresh()
st = Staging(root=root)
night(st, root, NOW)
armed_before = [r["key"] for r in st.armed()]
c_before = len(st.calls)
r = night(st, root, NOW + DAY, runner=BADRUN)
ok("returns the run's own failure code", r[0] == 5, r)
ok("one ACTIVE failure alert carrying the run's line", len(st.failing()) == 1 and (st.failing() or [EMPTY])[0]["state"] == "active"
   and "1 file(s) refused: x" in (st.failing() or [EMPTY])[0]["body"] and "FAILED (exit 5)" in (st.failing() or [EMPTY])[0]["title"], st.rows)
ok("the never-ran check is untouched (a dark laptop after a failure still fires)", [r["key"] for r in st.armed()] == armed_before, st.rows)
ok("nothing resolved on a failed night (one call: the failure add)", [c[0] for c in st.calls[c_before:]] == ["add"]
   and flag(st.calls[c_before], "dedupe-key") == tr.FAIL_KEY, st.calls[c_before:])
night(st, root, NOW + 2 * DAY)
ok("the next success resolves the failure alert", st.failing() == [], st.rows)
st.fail_kind = "add"
r = night(st, root, NOW + 3 * DAY, runner=BADRUN)
ok("a failure alert that cannot be raised is reported (non-zero, logged)", r[0] == 5 and r[2] and "ALERT LEG FAILED" in runs(root)[-1], (r, runs(root)))
shutil.rmtree(base)

print("4. CONDITION-1: the cited line is the nightly's own, even with a PreCompact skip landing mid-leg")
base, root = fresh()
st = Staging(root=root)
night(st, root, NOW)
orig = st.__call__


class Interleaved(Staging):
    def __call__(self, args, timeout=120):
        tr.log_line(root, "precompact", "-", "SKIPPED — a run is already in progress")   # a compaction lands here
        return Staging.__call__(self, args, timeout)


st2 = Interleaved(root=root)
st2.rows = st.rows
night(st2, root, NOW + DAY)
ev = [flag(c, "evidence") for c in st2.calls if c[0] == "resolve-key"]
m = re.search(r"RUNS\.log:(\d+) ", ev[0] or "") if ev else None
cited = int(m.group(1)) if m else 0
lines = runs(root)
ok("the cited line IS a nightly line (not the interleaved skip)", cited and lines[cited - 1].split("\t")[1] == "nightly"
   and "2026-11-08" in flag(st2.calls[0], "title"), (ev, lines))
ok("log_line returns the number it wrote", tr.log_line(root, "x", "-", "y") == len(runs(root)), runs(root))
shutil.rmtree(base)

print("5. the state file")
base, root = fresh()
os.makedirs(root)
open(os.path.join(root, ".alert-state.json"), "w").write("{not json")
st = Staging(root=root)
r = night(st, root, NOW)
ok("a corrupt state still ARMS the new check", len(st.armed()) == 1, st.rows)
ok("...and is reported, not read as empty", r[0] == 10 and "NOT resolved" in (r[2] or ""), r)
ok("...and the corrupt file is kept aside for the human", any(f.startswith(".alert-state.json.unreadable-") for f in os.listdir(root)), os.listdir(root))
r = call(tr.read_state, root)
ok("the fresh state is readable again", r == [a0(st)["key"]], r)
open(os.path.join(root, ".alert-state.json"), "w").write(json.dumps({"deadman_keys": ["somebody-else"]}))
r = call(tr.read_state, root)
ok("a state naming a foreign key is refused, not trusted", isinstance(r, tuple) and r[0] == "escaped", r)
shutil.rmtree(base)

print("6. the run lock")
base, root = fresh()
os.makedirs(root)
open(os.path.join(root, ".run.lock"), "w").write("4242 2026-11-07T01:00:00Z" + chr(10))
st, slept, ran = Staging(root=root), [], []
r = night(st, root, NOW, runner=lambda *a: ran.append(1) or (0, "x", None), sleep=bounded_sleep(record=slept))
ok("nightly waits, then FAILS with exit 9 naming the lock", r[0] == 9 and ".run.lock" in r[1] and sum(slept) == 60, (r, slept))
ok("the run itself never started", ran == [])
ok("the failure is alerted", len(st.failing()) == 1 and "FAILED (exit 9)" in (st.failing() or [EMPTY])[0]["title"], st.rows)
ok("the other run's lock is NOT removed", os.path.exists(os.path.join(root, ".run.lock"))
   and open(os.path.join(root, ".run.lock")).read().startswith("4242"))
if not os.path.exists(os.path.join(root, ".run.lock")):
    open(os.path.join(root, ".run.lock"), "w").write("4242 2026-11-07T01:00:00Z" + chr(10))
ran = []
r = call(tr.precompact_run, "p", root, "s", runner=lambda *a: ran.append(1) or (0, "x", None), clock=lambda: NOW)
ok("precompact SKIPS while it is held, without running", r is None and ran == [] and "already in progress" in runs(root)[-1], (r, runs(root)))
ok("...and did not take or remove it", os.path.exists(os.path.join(root, ".run.lock"))
   and open(os.path.join(root, ".run.lock")).read().startswith("4242"))
if os.path.exists(os.path.join(root, ".run.lock")):
    os.remove(os.path.join(root, ".run.lock"))
seq = []
r = night(st, root, NOW, sleep=bounded_sleep(record=seq))
ok("a free lock: no waiting at all", r[0] == 0 and seq == [], (r, seq))


def boom(*a):
    raise PermissionError(13, "Permission denied", "x")


saved = tr.ar.run
tr.ar.run = boom
try:
    r = call(tr.run_once, "p", root, "s")
finally:
    tr.ar.run = saved
ok("run_once turns an escape into exit 8 and the FAILED line", r[0] == 8 and r[1].startswith("ARCHIVE RUN FAILED — unexpected PermissionError"), r)
ok("run_once's escape arm is a 3-tuple with no capture record (C-17)", len(r) == 3 and r[2] is None, r)
r = night(Staging(root=root), root, NOW, runner=boom)
ok("even a runner that raises leaves no lock behind", not os.path.exists(os.path.join(root, ".run.lock")), r)
shutil.rmtree(base)

print("7. the PreCompact floor and run")
base, root = fresh()
os.makedirs(root)
tr.log_line(root, "nightly", 0, "ARCHIVE RUN OK")
t_ok = tr.last_success(root)
ran = []
r = call(tr.precompact_run, "p", root, "s", runner=lambda *a: ran.append(1) or (0, "x", None), clock=lambda: t_ok + 10 * 60)
ok("a success 10 min ago: SKIPPED, logged, not run", r is None and ran == [] and "under 30 min ago" in runs(root)[-1], (r, runs(root)))
r = call(tr.precompact_run, "p", root, "s", runner=lambda *a: ran.append(1) or (0, "ARCHIVE RUN OK — 1 raw files, 2 lines", None),
         clock=lambda: t_ok + 31 * 60)
ok("a success 31 min ago: runs, logs, releases the lock", r == (0, "ARCHIVE RUN OK — 1 raw files, 2 lines") and ran == [1]
   and "\tprecompact\t0\t" in runs(root)[-1] and not os.path.exists(os.path.join(root, ".run.lock")), (r, runs(root)))
# The last success is now the precompact line just written, stamped by log_line with the REAL clock - one second
# later than t_ok whenever a second boundary fell in between (2 of 25 runs, 2026-11-20). So read it back, not t_ok.
t_last = tr.last_success(root)
with open(os.path.join(root, "RUNS.log"), "a", encoding="utf-8", newline=chr(10)) as fh:   # a FAILED run, 1 h LATER
    fh.write("%s\tnightly\t5\tARCHIVE RUN FAILED\n" % tr.utc(t_ok + 3600))
ok("a FAILED run is not a success for the floor", t_last is not None and t_last < t_ok + 3600 and tr.last_success(root) == t_last,
   (tr.last_success(root), t_last, t_ok))
ran = []
r = call(tr.precompact_run, "p", root, "s", runner=lambda *a: ran.append(1) or (0, "x", None), clock=lambda: t_ok + 3600 + 5 * 60)
ok("...so a failure 5 min ago does not suppress the PreCompact run", ran == [1], (r, runs(root)))
shutil.rmtree(base)

print("8. the PreCompact hook")
base, root = fresh()
spawned = []
rc = call(tr.precompact_hook, json.dumps({"session_id": "s", "transcript_path": "t", "trigger": "auto"}), root=root,
          spawn=spawned.append)
ok("returns 0 at once", rc == 0, rc)
ok("starts the run in the background, as precompact-run", len(spawned) == 1 and spawned[0][-1] == "precompact-run"
   and spawned[0][1] == "-I", spawned)
ok("spawns ITS OWN file (so registering the installed copy runs the installed copy)",
   spawned and os.path.normcase(spawned[0][2]) == os.path.normcase(os.path.abspath(tr.__file__)), spawned)
ok("records that it fired and which inputs it got (P7b)", runs(root) and "session_id,transcript_path,trigger" in runs(root)[-1], runs(root))


def nospawn(args):
    raise OSError(8, "Exec format error")


rc = call(tr.precompact_hook, "not json", root=root, spawn=nospawn)
ok("a spawn that fails still returns 0 and is written down", rc == 0 and "COULD NOT START THE RUN" in runs(root)[-1], (rc, runs(root)))
ok("an unparseable input is recorded, not fatal", any("<unparseable stdin>" in l for l in runs(root)), runs(root))

# The REAL start path (no spawn= injected), with Popen recorded instead of run: the flags it is handed are the fence
# against the window bug. DETACHED_PROCESS (0x8) must never be set - Windows then ignores CREATE_NO_WINDOW and each ssh
# child of the run opens a visible window (2026-11-20). On Windows the run must get its own group and a hidden console.
popened = []
saved_popen = tr.subprocess.Popen
tr.subprocess.Popen = lambda args, **kw: popened.append(kw)
try:
    rc = call(tr.precompact_hook, "{}", root=root)
finally:
    tr.subprocess.Popen = saved_popen
fl = popened[0].get("creationflags") if popened else None
ok("the real start path calls Popen once, with the module's SPAWN_FLAGS", rc == 0 and len(popened) == 1 and fl == tr.SPAWN_FLAGS, (rc, popened))
ok("...and never with DETACHED_PROCESS (0x8), which cancels the hidden console", fl is not None and fl & 0x00000008 == 0, fl)

# The Windows value, checked on EVERY host (Langston, ebb4a7db7): off Windows the subprocess flag names are absent, so
# SPAWN_FLAGS is 0 there and the checks above cannot tell a dropped hidden console from a correct one. Load a fresh copy
# of the module with the three Windows constants present in subprocess, so the same assertions bind on Linux too.
import importlib.util  # noqa: E402

WIN_FLAGS = {"CREATE_NEW_PROCESS_GROUP": 0x00000200, "CREATE_NO_WINDOW": 0x08000000, "DETACHED_PROCESS": 0x00000008}
saved_attrs = {n: getattr(tr.subprocess, n) for n in WIN_FLAGS if hasattr(tr.subprocess, n)}
for n, v in WIN_FLAGS.items():
    setattr(tr.subprocess, n, v)
try:
    spec = importlib.util.spec_from_file_location("dt_archive_trigger_winflags", tr.__file__)
    trw = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(trw)
finally:
    for n in WIN_FLAGS:
        if n in saved_attrs:
            setattr(tr.subprocess, n, saved_attrs[n])
        else:
            delattr(tr.subprocess, n)
popened = []
tr.subprocess.Popen = lambda args, **kw: popened.append(kw)
try:
    rc = call(trw.precompact_hook, "{}", root=root)
finally:
    tr.subprocess.Popen = saved_popen
fw = popened[0].get("creationflags") if popened else None
ok("with Windows' flag names present, the start path gets exactly NEW_PROCESS_GROUP | CREATE_NO_WINDOW (0x08000200)",
   rc == 0 and len(popened) == 1 and fw == 0x08000200 and trw.SPAWN_FLAGS == 0x08000200, (rc, fw, getattr(trw, "SPAWN_FLAGS", None)))
ok("...and DETACHED_PROCESS (0x8) is clear there too", fw is not None and fw & 0x00000008 == 0, fw)
if os.name != "nt":
    ok("...while off Windows the real module passes no flags at all", fl == 0, fl)
shutil.rmtree(base)

print("9. the real remote call's shape (no ssh made)")
seen = []
saved = tr.subprocess.run


class P:
    returncode, stdout, stderr = 0, b"{}", b""


tr.subprocess.run = lambda cmd, **kw: seen.append(cmd) or P()
try:
    call(tr.remote_alerts, ["add", "--title", "it's a test; $(rm -rf /)"])
finally:
    tr.subprocess.run = saved
ok("ssh in batch mode to staging", seen and seen[0][:5] == ["ssh", "-o", "ConnectTimeout=15", "-o", "BatchMode=yes"]
   and seen[0][5] == tr.STAGING, seen)
try:
    outer = _sh.split(seen[0][-1]) if seen else []
    inner = _sh.split(outer[-1]) if len(outer) == 5 else []
except ValueError as e:
    outer, inner = ["unparseable: %s" % e], []
ok("parsed by BOTH remote shells, the arguments come out exactly as given", outer[:4] == ["su", "-", "deploy", "-c"]
   and inner[-3:] == ["add", "--title", "it's a test; $(rm -rf /)"], (outer, inner))
tr.subprocess.run = lambda cmd, **kw: type("F", (), {"returncode": 1, "stdout": b"", "stderr": b"refused"})()
try:
    r = call(tr.remote_alerts, ["resolve-key", "k"])
finally:
    tr.subprocess.run = saved
ok("a non-zero exit RAISES with the reason (never a quiet success)", isinstance(r, tuple) and r[0] == "escaped"
   and "refused" in r[1], r)

print("10. the Codex capture keys (B-CONVERSATION-INDEX Step 6 plan r3-r15)")
RK, UK, HK = (k for _, k in tr.CAPTURE_KEYS)
ITEM_KEYS = (RK, UK, HK)


def rec(files=2, units=2, refused=(), unmapped=(), headerless=(), checked=("s1",), parsed=("a.jsonl", "b.jsonl"),
        recaptured=()):
    return {"status": "ok", "files": files, "units": units, "new": 0, "appended": 0, "unchanged": units, "bytes": 0,
            "refused": ["%s: stored copy is not a prefix of the session (rewritten in place?)" % i for i in refused],
            "unmapped": ["%s CC-X" % i for i in unmapped], "headerless": ["%s (3 lines)" % i for i in headerless],
            "repaired": [], "checked": list(checked), "recaptured": list(recaptured), "parsed": list(parsed),
            "items": {"refused": list(refused), "unmapped": list(unmapped), "headerless": list(headerless)}}


def caprun(cap):
    return lambda *a: (0, "ARCHIVE RUN OK — 3 raw files, 9 lines; codex capture: ...", cap)


def open_rows(st, key):
    return [r for r in st.rows if r["key"] == key and r["state"] != "resolved"]


def touched(st, since, key):
    """The commands this night sent for `key`: 'add' / 'resolve-key'."""
    return [c[0] for c in st.calls[since:] if (c[0] == "add" and flag(c, "dedupe-key") == key)
            or (c[0] == "resolve-key" and c[1] == key)]


def cap_root():
    base, root = fresh()
    os.makedirs(root)
    tr.seed_open(root)
    return base, root, Staging(root=root)


def openset(root):
    return (tr.read_open(root)[0] or {})


base, root, st = cap_root()
night(st, root, NOW)
c0 = len(st.calls)
r = night(st, root, NOW + DAY, runner=caprun(rec(refused=("s9",), checked=("s1",))))
ok("a refused unit on an archiving night: exit 0, no problem", r[0] == 0 and r[2] is None, r)
ok("...the refused key is added, active, naming the id", len(open_rows(st, RK)) == 1 and open_rows(st, RK)[0]["state"] == "active"
   and "s9" in open_rows(st, RK)[0]["body"], st.rows)
b = (open_rows(st, RK) or [EMPTY])[0]["body"]
ok("...its body is stamped, points at RUNS.log, says what resolving needs, and carries the never-ack line (C-5/C-6/C-9)",
   "as of 2026-11-08T02:30:00Z" in b and "RUNS.log" in b and "re-read clean" in b and b.endswith(tr.NO_ACK) and len(b) <= 1500, b)
ok("...the open set held the id on disk when the add was sent (written BEFORE the add)",
   (st.open_at_add.get(RK) or {}).get(RK) == ["s9"], st.open_at_add.get(RK))
seq = [(c[0], flag(c, "dedupe-key") if c[0] == "add" else c[1]) for c in st.calls[c0:]]
first_resolve = next((i for i, c in enumerate(seq) if c[0] == "resolve-key"), len(seq))
ok("order (BLOCKER-8): arm the never-ran check, then the capture add, then every resolve",
   len(seq) >= 2 and seq[0][1].startswith(tr.DEADMAN_PREFIX) and seq[1] == ("add", RK)
   and all(c[0] == "add" for c in seq[:first_resolve]) and all(c[0] == "resolve-key" for c in seq[first_resolve:]), seq)
res = [c[1] for c in seq[first_resolve:]]
ok("...the success leg's resolves come before the capture resolves", len(res) == 5 and res[0].startswith(tr.DEADMAN_PREFIX)
   and res[1:] == [tr.FAIL_KEY, UK, HK, tr.STATE_KEY], seq)
c1 = len(st.calls)
r = night(st, root, NOW + 2 * DAY, runner=caprun(rec(checked=("s1",))))
ok("C-9: a clean night whose read MISSES the open id leaves the row open (refused empty, units > 0)",
   len(open_rows(st, RK)) == 1 and touched(st, c1, RK) == [] and openset(root).get(RK) == ["s9"], (st.calls[c1:], openset(root)))
c2 = len(st.calls)
r = night(st, root, NOW + 3 * DAY, runner=caprun(rec(checked=("s1", "s9"))))
ok("...and a night that re-reads that id clean resolves it (the positive control)", open_rows(st, RK) == []
   and touched(st, c2, RK) == ["resolve-key"] and r[0] == 0, (r, st.rows))
ok("...and only then is the open set cleared", openset(root).get(RK) == [], openset(root))
shutil.rmtree(base)

# Step 4 Part 1 F-2: the operator's other remedy - move the refused copy aside and let the run re-take it from empty
# - lands the id in `recaptured`, not `checked`, and must clear the row too; recaptured alone fills the clean set
base, root, st = cap_root()
night(st, root, NOW)
night(st, root, NOW + DAY, runner=caprun(rec(refused=("s9",), checked=("s1",))))
c3 = len(st.calls)
night(st, root, NOW + 2 * DAY, runner=caprun(rec(checked=("s1",), recaptured=("s9",))))
ok("Part 1 F-2: a refused id re-taken from empty (recaptured) resolves the refused key", open_rows(st, RK) == []
   and touched(st, c3, RK) == ["resolve-key"] and openset(root).get(RK) == [], (st.calls[c3:], openset(root)))
shutil.rmtree(base)
base, root, st = cap_root()
c = len(st.calls)
night(st, root, NOW, runner=caprun(rec(checked=(), recaptured=("s7",))))
ok("...and recaptured alone fills the non-empty clean set", touched(st, c, RK) == ["resolve-key"], st.calls[c:])
shutil.rmtree(base)

base, root, st = cap_root()
c = len(st.calls)
night(st, root, NOW, runner=caprun(rec(checked=())))
ok("C-9: units read but none with a stored copy (checked empty) does not resolve refused", touched(st, c, RK) == []
   and touched(st, c, UK) == ["resolve-key"], st.calls[c:])
many = tuple("sess-%04d-%s" % (i, "x" * 20) for i in range(300))
night(st, root, NOW + DAY, runner=caprun(rec(refused=many)))
b = (open_rows(st, RK) or [EMPTY])[0]["body"]
ok("a 300-id refusal: the body is cut to 1500 and still ends with the never-ack line", len(b) <= 1500 and b.endswith(tr.NO_ACK)
   and many[0] in b, (len(b), b[-80:]))
shutil.rmtree(base)

print("10b. BLOCKER-2: a key resolves only over a population that could have named an item")
base, root, st = cap_root()
night(st, root, NOW, runner=caprun(rec(refused=("s9",), unmapped=("u.jsonl",), headerless=("h.jsonl",))))
ok("three rows open", all(len(open_rows(st, k)) == 1 for k in ITEM_KEYS), st.rows)
for label, cap in (("0 files read", rec(files=0, units=0, checked=(), parsed=())),
                   ("files but no units", rec(files=1, units=0, checked=(), parsed=("u.jsonl", "h.jsonl")))):
    c = len(st.calls)
    r = night(st, root, NOW + DAY, runner=caprun(cap))
    ok("%s: no item key is resolved or added" % label, all(touched(st, c, k) == [] for k in ITEM_KEYS) and r[0] == 0, st.calls[c:])
c = len(st.calls)
night(st, root, NOW + 2 * DAY, runner=caprun(rec(files=1, units=0, headerless=("h.jsonl",), checked=(), parsed=("u.jsonl", "h.jsonl"))))
ok("every unit headerless: refused and unmapped untouched (their populations are 0), headerless held",
   touched(st, c, RK) == [] and touched(st, c, UK) == [] and touched(st, c, HK) == ["add"], st.calls[c:])
c = len(st.calls)
night(st, root, NOW + 3 * DAY, runner=caprun(rec(units=1, checked=("s9",), parsed=("u.jsonl", "h.jsonl"))))
ok("positive control: a clean read over all three populations resolves all three", all(open_rows(st, k) == [] for k in ITEM_KEYS)
   and openset(root) == {k: [] for k in ITEM_KEYS}, (st.rows, openset(root)))
shutil.rmtree(base)

# Langston Part 2 FINDING-1: C-9 for the per-file keys, isolated from the population floor. Each night reads 2 files and
# 2 units (every floor passes), so only the per-file clean set can hold the row: a held path not parsed tonight keeps
# its key open; parsed again, it resolves. r5 extended C-9 to these keys because a file that stops being read would
# otherwise resolve unmapped without any role having changed.
for n, k in (("unmapped", UK), ("headerless", HK)):
    base, root, st = cap_root()
    night(st, root, NOW)
    night(st, root, NOW + DAY, runner=caprun(rec(**{n: ("b.jsonl",)})))
    c = len(st.calls)
    night(st, root, NOW + 2 * DAY, runner=caprun(rec(files=2, units=2, parsed=("a.jsonl",))))
    ok("FINDING-1 %s: a clean night that did not parse the held file leaves the row open (every floor passes)" % n,
       len(open_rows(st, k)) == 1 and touched(st, c, k) == [] and openset(root).get(k) == ["b.jsonl"],
       (st.calls[c:], openset(root)))
    c = len(st.calls)
    night(st, root, NOW + 3 * DAY, runner=caprun(rec(files=2, units=2, parsed=("a.jsonl", "b.jsonl"))))
    ok("...positive control: the held file parsed again resolves %s and clears its open list" % n,
       open_rows(st, k) == [] and touched(st, c, k) == ["resolve-key"] and openset(root).get(k) == [], st.calls[c:])
    shutil.rmtree(base)

print("10c. BLOCKER-4/5: a degraded open set adds the state key and nothing else, and leaves the file as found")


def degrade(root, how):
    p = os.path.join(root, tr.OPEN_NAME)
    if how == "absent":
        os.remove(p)
    elif how == "unreadable":
        open(p, "w").write("{half")
    elif how == "wrong version":
        open(p, "w").write(json.dumps({"version": 2, "keys": {k: [] for k in ITEM_KEYS}}))
    elif how == "missing key":
        open(p, "w").write(json.dumps({"version": 1, "keys": {RK: ["s9"], UK: []}}))
    elif how == "bad item":
        open(p, "w").write(json.dumps({"version": 1, "keys": {RK: ["s9", 7], UK: [], HK: []}}))


for how in ("absent", "unreadable", "wrong version", "missing key", "bad item", "write fails"):
    base, root, st = cap_root()
    night(st, root, NOW, runner=caprun(rec(refused=("s9",))))                # an open refused row
    saved_w = tr.write_open
    if how == "write fails":
        def bad_write(*a):
            raise OSError(28, "No space left on device")
        tr.write_open = bad_write
    else:
        degrade(root, how)
    p = os.path.join(root, tr.OPEN_NAME)
    before = open(p, "rb").read() if os.path.exists(p) else None
    c = len(st.calls)
    try:
        r = night(st, root, NOW + DAY, runner=caprun(rec(refused=("s8",), checked=("s1", "s9"))))
    finally:
        tr.write_open = saved_w
    after = open(p, "rb").read() if os.path.exists(p) else None
    ok("%s: exit 10 with the problem line" % how, r[0] == 10 and "capture open set" in (r[2] or ""), r)
    ok("%s: the state key is added (BLOCKER-5)" % how, touched(st, c, tr.STATE_KEY) == ["add"] and len(open_rows(st, tr.STATE_KEY)) == 1, st.calls[c:])
    ok("%s: no item key is added or resolved, the open row stays" % how, all(touched(st, c, k) == [] for k in ITEM_KEYS)
       and len(open_rows(st, RK)) == 1, st.calls[c:])
    ok("%s: the open set file is byte-identical (never recreated or reset)" % how, before == after, (before, after))
    ok("%s: the success leg still ran (never-ran check re-armed, failure key resolved)" % how,
       len(st.armed()) == 1 and "2026-11-08" in a0(st)["title"] and tr.FAIL_KEY in [c2[1] for c2 in st.calls[c:] if c2[0] == "resolve-key"], st.calls[c:])
    sb = (open_rows(st, tr.STATE_KEY) or [EMPTY])[0]["body"]
    ok("%s: the state body carries the never-ack line, under 1500" % how, sb.endswith(tr.NO_ACK) and len(sb) <= 1500, sb)
    if how == "unreadable":
        kept = call(tr.reseed_open, root, NOW + DAY)
        ok("reseed keeps the damaged file aside and seeds a sentinel in every key", isinstance(kept, str) and os.path.basename(kept)
           == tr.OPEN_NAME + ".bad-20261108T023000Z" and os.path.exists(kept) and open(kept, "rb").read() == before
           and all(len(v) == 1 and v[0].startswith("__reseeded ") for v in openset(root).values()), (kept, openset(root)))
        c = len(st.calls)
        night(st, root, NOW + 2 * DAY, runner=caprun(rec(checked=("s1", "s9"))))
        ok("N+1 on the reseeded file: the open refused row is NOT resolved while the sentinel stands", len(open_rows(st, RK)) == 1
           and touched(st, c, RK) == [], st.calls[c:])
        ok("...and the state key IS resolved: the open set read valid", open_rows(st, tr.STATE_KEY) == [], st.rows)
        o = openset(root)
        o[RK] = [i for i in o[RK] if not i.startswith("__reseeded ")]
        tr.write_open(root, o)
        night(st, root, NOW + 3 * DAY, runner=caprun(rec(checked=("s1", "s9"))))
        ok("...the person removes the sentinel, and the next clean night resolves it", open_rows(st, RK) == [], st.rows)
    shutil.rmtree(base)

base, root, st = cap_root()
open(os.path.join(root, ".alert-state.json"), "w").write("{not json")
p = os.path.join(root, tr.OPEN_NAME)
before = open(p, "rb").read()
night(st, root, NOW)
ok("the never-ran state reset (corrupt .alert-state.json) leaves the open set byte-identical", open(p, "rb").read() == before)
ok("seed_open refuses to overwrite a live open set", isinstance(call(tr.seed_open, root), tuple))
shutil.rmtree(base)

print("10d. C-19 / C-40(b): a capture that could not be judged")
for st_name, detail, want in (("absent", "ci_codex_capture.py is in none of x", "codex capture not installed"),
                              ("unavailable", "ImportError: no module named ci_codex", "codex capture unavailable: ImportError"),
                              ("failed", "CaptureRefused: unsafe session id 'a/b'", "codex capture failed: CaptureRefused")):
    base, root, st = cap_root()
    night(st, root, NOW, runner=caprun(rec(refused=("s9",))))
    c = len(st.calls)
    r = night(st, root, NOW + DAY, runner=caprun({"status": st_name, "detail": detail}))
    ok("%s: exit 10, the line names it" % st_name, r[0] == 10 and want in (r[2] or "") and r[1].startswith("ARCHIVE RUN OK"), r)
    ok("%s: the state key is added; none of the three item keys is touched" % st_name,
       touched(st, c, tr.STATE_KEY) == ["add"] and all(touched(st, c, k) == [] for k in ITEM_KEYS), st.calls[c:])
    ok("%s: the nightly-alert line is in RUNS.log" % st_name, "ALERT LEG FAILED" in runs(root)[-1] and want in runs(root)[-1], runs(root)[-1:])
    shutil.rmtree(base)

# Part 3 (Langston, test leg 2): the clean-set and count fields are type-checked like the items. Each bad shape below
# would otherwise resolve the open refused key (the string "s9" set-ifies to {"s", "9"}; a dropped list reads as empty)
for label, bad in (("recaptured as a string", {"recaptured": "s9"}), ("checked missing", {"checked": None}),
                   ("parsed holding a non-string", {"parsed": [1]}), ("files as a bool", {"files": True}),
                   ("units negative", {"units": -1})):
    base, root, st = cap_root()
    night(st, root, NOW, runner=caprun(rec(refused=("s9",))))
    good = rec(checked=("s9",))
    for f, v in bad.items():
        if v is None:
            del good[f]
        else:
            good[f] = v
    c = len(st.calls)
    r = night(st, root, NOW + DAY, runner=caprun(good))
    ok("Part 3 %s: a LOUD unreadable record (state key added), the refused key NOT resolved" % label,
       r[0] == 10 and "codex capture record unreadable" in (r[2] or "") and touched(st, c, tr.STATE_KEY) == ["add"]
       and len(open_rows(st, RK)) == 1 and all(touched(st, c, k) == [] for k in ITEM_KEYS), (r, st.calls[c:]))
    shutil.rmtree(base)
base, root, st = cap_root()
night(st, root, NOW, runner=caprun(rec(refused=("s9",))))
night(st, root, NOW + DAY, runner=caprun(rec(checked=("s9",))))
ok("Part 3 positive control: the same night with every field well-formed resolves the refused key",
   open_rows(st, RK) == [], st.rows)
shutil.rmtree(base)
# Part 3 CN-2: an items list holding a non-string is the same LOUD unreadable record; unchecked, it raised out of
# capture_plan at the ", ".join in _item_alert and the nightly path never printed its last line
base, root, st = cap_root()
bad = rec(refused=("s9",))
bad["items"]["refused"] = [7]
c = len(st.calls)
r = night(st, root, NOW, runner=caprun(bad))
ok("Part 3 CN-2: an items element that is not a string is a LOUD unreadable record, nothing raised",
   r[0] == 10 and "codex capture record unreadable" in (r[2] or "") and touched(st, c, tr.STATE_KEY) == ["add"]
   and all(touched(st, c, k) == [] for k in ITEM_KEYS), (r, st.calls[c:]))
shutil.rmtree(base)

base, root, st = cap_root()
c = len(st.calls)
night(st, root, NOW)
ok("a code-0 night with no capture record (None) touches no capture key", all(touched(st, c, k) == [] for k in ITEM_KEYS + (tr.STATE_KEY,)), st.calls)
c = len(st.calls)
night(st, root, NOW + DAY, runner=caprun({"status": "absent", "detail": "x"}))
night(st, root, NOW + 2 * DAY, runner=caprun(rec()))
ok("a valid night after a degraded one resolves the state key", open_rows(st, tr.STATE_KEY) == [], st.rows)
for row in st.rows:
    if row["key"] == RK:
        row["state"] = "acknowledged"
night(st, root, NOW + 3 * DAY, runner=BADRUN)
ok("an acked capture row does not block a real failure mint (FAIL_KEY is its own key)", len(st.failing()) == 1, st.rows)
shutil.rmtree(base)

print("10e. BLOCKER-8 / C-42: failures inside the ordered phases")
base, root, st = cap_root()
night(st, root, NOW)
st.fail_key = ("add", tr.STATE_KEY)
c = len(st.calls)
r = night(st, root, NOW + DAY, runner=caprun({"status": "absent", "detail": "x"}))
ok("a failing state-key add: exit 10, both problems on the line", r[0] == 10 and "not installed" in (r[2] or "")
   and tr.STATE_KEY + " not raised" in (r[2] or ""), r)
ok("...and the success leg's resolves still ran (FAIL_KEY resolved, the older check resolved)",
   tr.FAIL_KEY in [x[1] for x in st.calls[c:] if x[0] == "resolve-key"] and len(st.armed()) == 1, st.calls[c:])
shutil.rmtree(base)
base, root, st = cap_root()
night(st, root, NOW)
st.fail_key = ("add", RK)
st.fail_at = len(st.calls) + 1                            # the never-ran arm (the first call) fails too
c = len(st.calls)
r = night(st, root, NOW + DAY, runner=caprun(rec(refused=("s9",))))
ok("C-42: an arm failure still makes every capture add", touched(st, c, RK) == ["add"], st.calls[c:])
ok("...and the returned problem joins the arm failure with the capture-add failure", r[0] == 10 and "never-ran check not armed" in (r[2] or "")
   and RK + " not raised" in (r[2] or ""), r)
ok("...the open set still holds the id whose add failed", openset(root).get(RK) == ["s9"], openset(root))
shutil.rmtree(base)
base, root, st = cap_root()
night(st, root, NOW, runner=caprun(rec(refused=("s9",))))
st.fail_key = ("resolve-key", RK)
night(st, root, NOW + DAY, runner=caprun(rec(checked=("s1", "s9"))))
ok("a failed capture resolve keeps the open list (the next clean night retries)", openset(root).get(RK) == ["s9"]
   and len(open_rows(st, RK)) == 1, (openset(root), st.rows))
shutil.rmtree(base)

print("10f. r13 BLOCKER-15 / C-33 / C-39: a degraded nightly suppresses the next PreCompact inside the floor")
base, root, st = cap_root()
r = night(st, root, NOW, runner=caprun({"status": "unavailable", "detail": "ImportError: x"}))
ok("the degraded nightly returned 10", r[0] == 10, r)
ok("...and wrote its nightly-alert line", runs(root) and runs(root)[-1].split("\t")[1] == "nightly-alert", runs(root))
t_last = tr.last_success(root)
ran = []
r = call(tr.precompact_run, "p", root, "s", runner=lambda *a: ran.append(1) or (0, "x", None), clock=lambda: t_last + 10 * 60)
ok("a PreCompact 10 min later is SKIPPED with the floor line", r is None and ran == [] and "under 30 min ago" in runs(root)[-1], (r, runs(root)))
shutil.rmtree(base)

print("\n%d failed" % len(FAILS))
sys.exit(1 if FAILS else 0)
