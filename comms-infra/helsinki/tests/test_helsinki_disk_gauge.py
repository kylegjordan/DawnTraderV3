#!/usr/bin/env python3
"""B-HELSINKI-DISK-RETENTION P1 - helsinki-disk-gauge, driven through its PRODUCTION entry point run().

    python3 test_helsinki_disk_gauge.py            (exit 0 = every check passed; Linux only - O_NOATIME, statvfs)

⛔ Every alert check calls run() with only its OUTSIDE world replaced: the staging alert CLI (`_alerts`) by FakeStore,
   the disk read (`statvfs`) by a settable value, the class walk by a stub, and the log/state/lock paths by files in a
   private directory. The walk itself is tested separately, on a real tree, with a positive control.
⛔ FakeStore carries the same staging-store behaviours as comms-infra/langston-memory/bin/test_size_watch_alerts.py:
   ADD with a dedupe key matching a NON-resolved row returns that row unchanged (its triggers_at too); RESOLVE has no
   state guard; a missing id exits 1 with exactly `Alert <id> not found` on stderr; a broken transport exits non-zero.
⛔ The private directory is under $HOME, never /tmp (#979), and is removed on exit.
GAUGE_PATH overrides the tool under test so a mutation runner can point this at a mutated copy."""
import datetime
import importlib.machinery
import importlib.util
import json
import os
import re
import shutil
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
GAUGE = os.environ.get("GAUGE_PATH") or os.path.join(HERE, "..", "helsinki-disk-gauge")

FAILS = []
PASSES = 0
GIB = 1073741824
TOTAL = 80307429376


def check(name, got, want):
    global PASSES
    if got == want:
        PASSES += 1
        print("PASS  %s" % name)
    else:
        FAILS.append(name)
        print("FAIL  %s  (expected %r, got %r)" % (name, want, got))


def load(path, name):
    loader = importlib.machinery.SourceFileLoader(name, path)
    spec = importlib.util.spec_from_loader(name, loader)
    mod = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    loader.exec_module(mod)
    return mod


class FakeStore:
    def __init__(self):
        self.rows, self.calls, self.n = [], [], 0
        self.fail_resolve = False
        self.fail_add = False
        self.resolve_stderr = None      # set: resolve exits 1 with this stderr (a broken transport, not a missing row)

    def __call__(self, argv):
        self.calls.append(list(argv))
        if argv[0] == "add":
            if self.fail_add:
                return 1, "", "ssh: connect to host 188.245.193.8 port 22: Connection timed out"
            key = argv[argv.index("--dedupe-key") + 1]
            for r in self.rows:
                if r["key"] == key and r["state"] != "resolved":
                    return 0, json.dumps({"id": r["id"]}), ""
            self.n += 1
            row = {"id": "id-%03d" % self.n, "key": key, "state": "scheduled",
                   "severity": argv[argv.index("--severity") + 1],
                   "title": argv[argv.index("--title") + 1], "body": argv[argv.index("--body") + 1],
                   "triggers_at": argv[argv.index("--triggers-at") + 1]}
            self.rows.append(row)
            return 0, json.dumps({"id": row["id"]}), ""
        if argv[0] == "resolve":
            if self.fail_resolve:
                return 1, "", "ssh: connect: Connection timed out"
            if self.resolve_stderr is not None:
                return 1, "", self.resolve_stderr
            for r in self.rows:
                if r["id"] == argv[1]:
                    r["state"] = "resolved"
                    r["evidence"] = argv[argv.index("--evidence") + 1]
                    r["by"] = argv[argv.index("--by") + 1]
                    return 0, json.dumps({"id": r["id"]}), ""
            return 1, "", "Alert %s not found" % argv[1]
        return 2, "", "unknown verb"

    def active(self, key):
        return [r for r in self.rows if r["key"] == key and r["state"] != "resolved"]

    def resolved(self, key):
        return [r for r in self.rows if r["key"] == key and r["state"] == "resolved"]

    def adds(self, key):
        return [c for c in self.calls if c[0] == "add" and c[c.index("--dedupe-key") + 1] == key]


def world(tmp, tag):
    """A gauge module whose log/state/lock live in tmp/<tag>, whose disk reads `disk["bavail"]`, and whose walk is a
    stub. Returns (module, store, disk)."""
    d = os.path.join(tmp, tag)
    os.makedirs(d)
    m = load(GAUGE, "gauge_%s" % tag)
    m.LOG = os.path.join(d, "gauge.jsonl")
    m.STATE_DIR = os.path.join(d, "state")
    m.STATE = os.path.join(m.STATE_DIR, "state.json")
    m.LOCK = os.path.join(m.STATE_DIR, "run.lock")
    store = FakeStore()
    m._alerts = store
    disk = {"bavail": 20 * GIB}
    m.statvfs = lambda path: {"bavail": disk["bavail"], "bfree": disk["bavail"] + 3 * GIB, "total": TOTAL}
    m.measure_classes = lambda budget_s: {"stub": True}
    return m, store, disk


def lines(m):
    with open(m.LOG, encoding="utf-8") as fh:
        return [json.loads(x) for x in fh]


def state(m):
    with open(m.STATE, encoding="utf-8") as fh:
        return json.load(fh)


def iso_in(hours):
    t = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=hours)
    return t.strftime("%Y-%m-%dT%H:%M:%SZ")


# ─────────────────────────────── level rows ───────────────────────────────

def t_levels(tmp):
    m, s, disk = world(tmp, "levels")
    W, C, H = m.WARN_B, m.CRIT_B, m.HYST_B

    # Healthy: no level row, heartbeat armed, exit 0.
    disk["bavail"] = W + H + GIB
    check("healthy run exits 0", m.run(), 0)
    check("healthy run raises no warn row", len(s.adds("helsinki-disk-warn")), 0)
    check("healthy run arms the heartbeat", len(s.active("helsinki-disk-gauge-heartbeat")), 1)
    L = lines(m)
    check("healthy run writes sample then alerts line", [x["kind"] for x in L], ["sample", "alerts"])
    check("sample carries an id", isinstance(L[0].get("id"), str) and len(L[0]["id"]) == 32, True)
    check("alerts line points at its sample by id", L[1]["sample_id"], L[0]["id"])
    check("no line number is recorded anywhere", any("sample_line" in x for x in L), False)

    # Arrival state (7.74 GiB < warn): warn row, exit 1, no critical.
    disk["bavail"] = int(7.74 * GIB)
    check("below warn exits 1", m.run(), 1)
    check("below warn raises one warn row", len(s.active("helsinki-disk-warn")), 1)
    check("warn row severity is warning", s.active("helsinki-disk-warn")[0]["severity"], "warning")
    check("below warn raises no critical row", len(s.adds("helsinki-disk-critical")), 0)
    check("warn id stored", state(m)["warn_alert_id"], s.active("helsinki-disk-warn")[0]["id"])
    check("warn body has no apostrophe", "'" in s.active("helsinki-disk-warn")[0]["body"], False)

    # Below critical: both rows.
    disk["bavail"] = C - GIB
    check("below critical exits 1", m.run(), 1)
    check("below critical raises critical row", len(s.active("helsinki-disk-critical")), 1)
    check("critical row severity is critical", s.active("helsinki-disk-critical")[0]["severity"], "critical")
    check("still exactly one warn row", len(s.active("helsinki-disk-warn")), 1)

    # Inside critical's band (level .. level+1 GiB): critical left as it is; warn still active.
    disk["bavail"] = C + H // 2
    rc = m.run()
    check("critical band: row left as it is", len(s.active("helsinki-disk-critical")), 1)
    check("critical band: no resolve call for critical",
          [c for c in s.calls if c[0] == "resolve" and c[1] == state(m)["critical_alert_id"]], [])
    check("critical band exits 1 (warn active)", rc, 1)

    # Above critical + 1 GiB, still below warn: critical resolves citing the sample id + ts, warn stays.
    disk["bavail"] = C + H + GIB
    check("critical cleared, warn active exits 1", m.run(), 1)
    check("critical resolved", len(s.active("helsinki-disk-critical")), 0)
    ev = s.resolved("helsinki-disk-critical")[0]["evidence"]
    smp = lines(m)[-2]                        # the sample of the run just finished
    check("that line is a sample", smp["kind"], "sample")
    check("critical resolve evidence cites the sample id and ts, not path:line", ev,
          "helsinki-disk-gauge sample id=%s ts=%s in %s (bavail %d B)" % (smp["id"], smp["ts"], m.LOG, C + H + GIB))
    check("critical resolved by the gauge's own machine actor",
          s.resolved("helsinki-disk-critical")[0]["by"], "helsinki-disk-gauge")
    check("critical id cleared from state", state(m).get("critical_alert_id"), None)
    check("warn untouched", len(s.active("helsinki-disk-warn")), 1)

    # Warn band: row left as it is; exit stays 1 (condition not proven clear).
    disk["bavail"] = W + H // 2
    check("warn band exits 1", m.run(), 1)
    check("warn band leaves the row", len(s.active("helsinki-disk-warn")), 1)

    # Above warn + 1 GiB: warn resolves, exit 0.
    disk["bavail"] = W + H + GIB
    check("warn cleared exits 0", m.run(), 0)
    check("warn resolved", len(s.active("helsinki-disk-warn")), 0)
    check("warn id cleared from state", state(m).get("warn_alert_id"), None)

    # Resolve of a row that no longer exists counts as discharged.
    disk["bavail"] = int(7.74 * GIB)
    m.run()
    wid = state(m)["warn_alert_id"]
    s.rows = [r for r in s.rows if r["id"] != wid]
    disk["bavail"] = W + H + GIB
    check("not-found warn resolve exits 0", m.run(), 0)
    check("not-found warn id cleared", state(m).get("warn_alert_id"), None)

    # A failed resolve keeps the id and fails the run (exit 3), so the next clear run retries.
    disk["bavail"] = int(7.74 * GIB)
    m.run()
    wid = state(m)["warn_alert_id"]
    s.fail_resolve = True
    disk["bavail"] = W + H + GIB
    check("failed resolve exits 3", m.run(), 3)
    check("failed resolve keeps the id", state(m)["warn_alert_id"], wid)
    s.fail_resolve = False
    check("next clear run resolves", m.run(), 0)
    check("retried resolve cleared the row", len(s.active("helsinki-disk-warn")), 0)

    # Langston condition A: a broken transport that ALSO says "not found" is a failed resolve, never "discharged".
    # A loose match would clear the stored id and leave the live row with nothing that will ever resolve it (#447).
    disk["bavail"] = int(7.74 * GIB)
    m.run()
    wid = state(m)["warn_alert_id"]
    s.resolve_stderr = "/bin/sh: 1: npm: command not found"
    disk["bavail"] = W + H + GIB
    check("transport 'command not found' resolve exits 3", m.run(), 3)
    check("transport 'command not found' keeps the id", state(m)["warn_alert_id"], wid)
    check("transport 'command not found' leaves the row active", len(s.active("helsinki-disk-warn")), 1)
    s.resolve_stderr = None
    check("next clear run after transport failure resolves", m.run(), 0)

    # The level edge, from a clean state: one byte below raises, exactly at the level does not.
    m, s, disk = world(tmp, "edge")
    disk["bavail"] = m.WARN_B
    check("exactly at warn exits 0", m.run(), 0)
    check("exactly at warn raises no row", len(s.adds("helsinki-disk-warn")), 0)
    disk["bavail"] = m.WARN_B - 1
    check("one byte below warn exits 1", m.run(), 1)
    check("one byte below warn raises the row", len(s.active("helsinki-disk-warn")), 1)


# ─────────────────────────────── heartbeat ───────────────────────────────

def t_heartbeat(tmp):
    m, s, disk = world(tmp, "heartbeat")
    disk["bavail"] = 30 * GIB
    m.run()
    hb = s.active("helsinki-disk-gauge-heartbeat")
    check("heartbeat armed once", len(hb), 1)
    fire = datetime.datetime.strptime(hb[0]["triggers_at"], "%Y-%m-%dT%H:%M:%SZ").replace(
        tzinfo=datetime.timezone.utc)
    left = (fire - datetime.datetime.now(datetime.timezone.utc)).total_seconds() / 3600
    check("heartbeat fires about 26 h out", 25.9 < left <= 26.0, True)
    check("heartbeat body names the owner", "Owner CC-INFRA" in hb[0]["body"], True)
    check("heartbeat body has no apostrophe", "'" in hb[0]["body"], False)

    # 2 h or more left: kept, no new add, no resolve.
    n_calls = len(s.calls)
    m.run()
    check("heartbeat kept while over 2 h remain", s.calls[n_calls:], [])
    st = state(m)
    st["heartbeat_fires_at"] = iso_in(2.2)    # just above the re-arm line: still kept
    m.save_state(st)
    n_calls = len(s.calls)
    m.run()
    check("heartbeat kept at 2.2 h left", s.calls[n_calls:], [])

    # Under 2 h left: prior resolved with evidence, new one armed 26 h out.
    st = state(m)
    st["heartbeat_fires_at"] = iso_in(1.8)
    m.save_state(st)
    old = st["heartbeat_alert_id"]
    check("re-arm run exits 0", m.run(), 0)
    check("prior heartbeat resolved", [r["state"] for r in s.rows if r["id"] == old], ["resolved"])
    check("prior heartbeat evidence cites a sample id",
          [r["evidence"] for r in s.rows if r["id"] == old][0].startswith("helsinki-disk-gauge sample id="), True)
    check("prior heartbeat resolved by the gauge's own machine actor",
          [r["by"] for r in s.rows if r["id"] == old], ["helsinki-disk-gauge"])
    check("exactly one heartbeat active after re-arm", len(s.active("helsinki-disk-gauge-heartbeat")), 1)
    check("new heartbeat id stored", state(m)["heartbeat_alert_id"] != old, True)

    # Transport broken at re-arm time: resolve fails -> no add; the row keeps its original triggers_at; exit 3.
    st = state(m)
    st["heartbeat_fires_at"] = iso_in(1)
    m.save_state(st)
    cur = st["heartbeat_alert_id"]
    orig = [r["triggers_at"] for r in s.rows if r["id"] == cur][0]
    s.fail_resolve = True
    n_add = len(s.adds("helsinki-disk-gauge-heartbeat"))
    check("broken transport exits 3", m.run(), 3)
    check("broken transport: no heartbeat add", len(s.adds("helsinki-disk-gauge-heartbeat")), n_add)
    check("broken transport: row unresolved", [r["state"] for r in s.rows if r["id"] == cur], ["scheduled"])
    check("broken transport: original triggers_at kept",
          [r["triggers_at"] for r in s.rows if r["id"] == cur], [orig])
    s.fail_resolve = False

    # Any add failure in the level section also leaves the heartbeat alone.
    s.fail_add = True
    disk["bavail"] = int(7.74 * GIB)
    n_calls = len(s.calls)
    check("failed level add exits 3", m.run(), 3)
    check("failed level add: heartbeat not touched",
          [c[0] for c in s.calls[n_calls:] if "helsinki-disk-gauge-heartbeat" in c or (c[0] == "resolve" and c[1] == cur)],
          [])
    s.fail_add = False


def t_log_unwritable(tmp):
    m, s, disk = world(tmp, "nolog")
    disk["bavail"] = 30 * GIB
    m.run()                                   # healthy first run arms the heartbeat
    st = state(m)
    st["heartbeat_fires_at"] = iso_in(1)      # a re-arm would be due
    m.save_state(st)
    hb = st["heartbeat_alert_id"]
    m.LOG = os.path.join(tmp, "nolog", "no-such-dir", "gauge.jsonl")
    n_calls = len(s.calls)
    check("unwritable log exits 3", m.run(), 3)
    check("unwritable log: no heartbeat call", [c for c in s.calls[n_calls:]
                                                if "helsinki-disk-gauge-heartbeat" in c or hb in c], [])
    check("unwritable log: heartbeat row stays unresolved", len(s.active("helsinki-disk-gauge-heartbeat")), 1)
    # A full disk is exactly when the level rows matter: they are still raised without evidence.
    disk["bavail"] = m.CRIT_B - GIB
    check("unwritable log below critical exits 3", m.run(), 3)
    check("unwritable log still raises the critical row", len(s.active("helsinki-disk-critical")), 1)
    check("unwritable log still raises the warn row", len(s.active("helsinki-disk-warn")), 1)
    check("unwritable log resolves nothing", [c for c in s.calls[n_calls:] if c[0] == "resolve"], [])


def t_lock(tmp):
    import fcntl
    m, s, disk = world(tmp, "lock")
    os.makedirs(m.STATE_DIR, exist_ok=True)
    fd = os.open(m.LOCK, os.O_RDWR | os.O_CREAT, 0o600)
    fcntl.flock(fd, fcntl.LOCK_EX)
    try:
        check("held lock exits 4", m.run(), 4)
        check("held lock makes no alert call", s.calls, [])
    finally:
        os.close(fd)


# ─────────────────────────────── the walk ───────────────────────────────

def t_walk(tmp):
    m = load(GAUGE, "gauge_walk")
    root = os.path.join(tmp, "tree")
    os.makedirs(os.path.join(root, "a", "b"))
    for p, n in (("f1", 10000), ("a/f2", 20000), ("a/b/f3", 30000)):
        with open(os.path.join(root, p), "wb") as fh:
            fh.write(b"x" * n)
    os.symlink("/etc", os.path.join(root, "link"))   # must be counted as a link, never followed
    acc = m.measure_dir(root, m.Budget(30))
    expect = 0
    n = 0
    for dp, dn, fn in os.walk(root):
        for x in dn + fn:
            expect += os.lstat(os.path.join(dp, x)).st_blocks * 512
            n += 1
    check("walk alloc equals lstat sum", acc["alloc"], expect)
    check("walk entry count", acc["n"], n)
    check("walk followed no symlink", acc["err"], 0)
    check("walk not partial", acc["partial"], False)
    check("absent path is None", m.measure_dir(os.path.join(root, "nope"), m.Budget(30)), None)

    exhausted = m.Budget(0)
    time.sleep(0.01)
    check("exhausted budget marks partial", m.measure_dir(root, exhausted)["partial"], True)

    # atime: the walk must not refresh directory atime. Positive control first: a plain listing does (with
    # atime forced older than mtime, relatime updates it on the next read).
    sub = os.path.join(root, "a")
    old = time.time() - 86400 * 3
    os.utime(sub, (old, time.time() - 86400))
    os.listdir(sub)
    control_moved = os.stat(sub).st_atime > old + 1
    check("CONTROL: a plain listing refreshes atime (mount honours atime)", control_moved, True)
    os.utime(sub, (old, time.time() - 86400))
    m.measure_dir(root, m.Budget(30))
    check("the gauge walk leaves directory atime alone", abs(os.stat(sub).st_atime - old) < 1, True)

    # /tmp split: entries attributed by owner of the top-level entry.
    t = os.path.join(tmp, "faketmp")
    os.makedirs(os.path.join(t, "mine"))
    with open(os.path.join(t, "mine", "x"), "wb") as fh:
        fh.write(b"y" * 5000)
    big = os.path.join(tmp, "big-outside")
    with open(big, "wb") as fh:
        fh.write(b"z" * 1048576)
    os.symlink(big, os.path.join(t, "biglink"))     # a top-level link: its own inode counts, its target never does
    out = m.measure_tmp(t, m.Budget(30), os.stat(t).st_dev)
    me = m.owner_name(os.getuid())
    texpect = 0
    for dp, dn, fn in os.walk(t):
        for x in dn + fn:
            texpect += os.lstat(os.path.join(dp, x)).st_blocks * 512
    check("tmp split puts own entries in own bucket", out[me]["n"], 3)
    check("tmp split alloc equals lstat sum (top-level link not followed)", out[me]["alloc"], texpect)
    check("tmp split has three buckets", sorted(out), sorted(list(m.TMP_OWNERS) + ["other"]))


def t_actor(tmp):
    """The gauge's --by must be a MACHINE entry in ALERT_ACTORS, or the staging CLI refuses every resolve it makes
    (B-ALERT-ACTOR-ALLOWLIST #987). Read from the TS table itself; a table that cannot be read FAILS, never skips."""
    m, s, disk = world(tmp, "actor")
    ts_path = os.environ.get("GAUGE_ALERTS_TS") or os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "server", "services", "system-alerts.ts")
    try:
        src = open(ts_path, encoding="utf-8").read()
    except OSError as e:
        check("ALERT_ACTORS readable at %s" % ts_path, "%s" % type(e).__name__, "readable")
        return
    entries = re.findall(r"\{ value: '([^']+)',\s*tag: '([^']+)'", src)
    check("ALERT_ACTORS parsed (positive control: cc-infra is roster)", ("cc-infra", "roster") in entries, True)
    check("gauge actor is a MACHINE entry in ALERT_ACTORS", (m.ACTOR, "machine") in entries, True)
    check("gauge actor is not a session name", m.ACTOR.startswith(("cc-", "codex-", "pm-")), False)


def main():
    if not sys.platform.startswith("linux"):
        print("SKIP: Linux only")
        return 2
    tmp = tempfile.mkdtemp(prefix="ic_gauge_test_", dir=os.path.expanduser("~"))
    try:
        for t in (t_levels, t_heartbeat, t_log_unwritable, t_lock, t_walk, t_actor):
            t(tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("%d passed, %d failed" % (PASSES, len(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
