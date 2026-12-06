#!/usr/bin/env python3
"""Tests for helsinki-tmp-retention (B-HELSINKI-DISK-RETENTION P2 + P8). Run as root on Helsinki:

    python3 comms-infra/helsinki/tests/test_helsinki_tmp_retention.py

Every scenario drives the tool's own entry point, run(argv), with its paths pointed into a private directory under
$HOME (never /tmp). The held-file and working-directory cases use real child processes, so the holder check reads
the real /proc. Exit 0 only when every check passes. RETENTION_PATH overrides the tool's path (mutation runs).
"""
import contextlib
import fcntl
import importlib.machinery
import importlib.util
import io
import json
import os
import pwd
import shutil
import subprocess
import sys
import time

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.environ.get("RETENTION_PATH") or os.path.join(HERE, "..", "helsinki-tmp-retention")
DAY = 86400
NL = chr(10)
FAILS = []
COUNT = [0]


def check(name, got, want):
    COUNT[0] += 1
    if got == want:
        print("PASS  " + name)
    else:
        FAILS.append(name)
        print("FAIL  %s: got %r, want %r" % (name, got, want))


def load():
    loader = importlib.machinery.SourceFileLoader("retention_under_test", TOOL)
    spec = importlib.util.spec_from_loader(loader.name, loader)
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)
    return mod


M = load()
ROOT = os.path.join(os.path.expanduser("~"), "ic-tmpret-test-%d" % os.getpid())
UID_COLTRANE = pwd.getpwnam("nobody").pw_uid       # stands in for coltrane: the test sets COLTRANE_USER = "nobody"
UID_OTHER = pwd.getpwnam("daemon").pw_uid
C1_PREFIXES = ("addr-gates-", "drift-af-", "dt-sql-tests-", "setter-mutant-",   # tranche B, Langston C-1
               "langston-queue-t-",                                          # ...and C-3
               "gate-t-",                                                    # ...and the C-2 rider
               "warn-dedupe-selftest-", "dtn-t-", "dtd-win-",                # item 9 (Langston 1579015716437360683)
               "token-watch-measure-", "tw-birthcap-review-")
C1_OLD = tuple(p + "old" for p in C1_PREFIXES)
C1_YOUNG = tuple(p + "young" for p in C1_PREFIXES)
CHILDREN = []


def fresh(tag):
    """A clean world: tmp/, state/, the log path, and an outside/ directory symlinks can point at."""
    base = os.path.join(ROOT, tag)
    os.makedirs(os.path.join(base, "tmp"))
    os.makedirs(os.path.join(base, "outside"))
    M.TMP = os.path.join(base, "tmp")
    M.PROC = "/proc"
    M.LOG = os.path.join(base, "log.jsonl")
    M.STATE_DIR = os.path.join(base, "state")
    M.STATE = os.path.join(M.STATE_DIR, "state.json")
    M.LOCK = os.path.join(M.STATE_DIR, "run.lock")
    M.COLTRANE_USER = "nobody"
    return base


def T(name):
    return os.path.join(M.TMP, name)


def write(path, text="x" * 100):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as fh:
        fh.write(text)
    return path


def age(path, days, atime_days=None, uid=None):
    """Set mtime (and atime) on path and everything under it, bottom-up, never following a link."""
    m = time.time() - days * DAY
    a = time.time() - (days if atime_days is None else atime_days) * DAY
    nodes = []
    if os.path.isdir(path) and not os.path.islink(path):
        for dp, dirs, files in os.walk(path, topdown=False):
            nodes += [os.path.join(dp, f) for f in files] + [os.path.join(dp, d) for d in dirs]
    nodes.append(path)
    for n in nodes:
        if uid is not None:
            os.chown(n, uid, -1, follow_symlinks=False)
        os.utime(n, (a, m), follow_symlinks=False)


def ago_iso(seconds):
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() - seconds))


def log_lines():
    try:
        with open(M.LOG) as fh:
            return [json.loads(x) for x in fh]
    except FileNotFoundError:
        return []


def entries(lines, name):
    return [x for x in lines if x.get("kind") == "entry" and x.get("name") == name]


def state():
    try:
        with open(M.STATE) as fh:
            return json.load(fh)
    except FileNotFoundError:
        return {}


def hold_fd(path):
    p = subprocess.Popen([sys.executable, "-c", "import sys,time; f=open(sys.argv[1]); time.sleep(120)", path])
    CHILDREN.append(p)
    want = os.path.realpath(path)
    for _ in range(200):
        try:
            if any(os.readlink("/proc/%d/fd/%s" % (p.pid, fd)) == want for fd in os.listdir("/proc/%d/fd" % p.pid)):
                return p
        except OSError:
            pass
        time.sleep(0.02)
    raise SystemExit("holder process never opened %s" % path)


def hold_cwd(path):
    p = subprocess.Popen(["sleep", "120"], cwd=path)
    CHILDREN.append(p)
    want = os.path.realpath(path)
    for _ in range(200):
        try:
            if os.readlink("/proc/%d/cwd" % p.pid) == want and os.readlink("/proc/%d/exe" % p.pid).endswith("sleep"):
                return p
        except OSError:
            pass
        time.sleep(0.02)
    raise SystemExit("holder process never entered %s" % path)


def run_quiet(argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
        rc = M.run(argv)
    return rc, out.getvalue()


# ─────────────────────────────── A: the daily pass ───────────────────────────────

def scenario_daily():
    base = fresh("daily")
    outside = write(os.path.join(base, "outside", "target.txt"), "keep me")
    os.makedirs(T("systemd-private-abc")); write(T("systemd-private-abc/f")); age(T("systemd-private-abc"), 40)
    os.makedirs(T(".X11-unix")); age(T(".X11-unix"), 40)
    write(T("tmpold")); age(T("tmpold"), 31)
    write(T("tmpyoung")); age(T("tmpyoung"), 29)
    write(T("drift-t-old/a/f")); age(T("drift-t-old"), 8)
    write(T("drift-t-young/f")); age(T("drift-t-young"), 6)
    write(T("notafixture-8d/f")); age(T("notafixture-8d"), 8)
    # C-1 (Langston 1578460496141615115) and item 9 (1579015716437360683): the eleven producer prefixes added
    # after the A-4 census, each removed at 8 days
    # and kept at 6 - and a daemon-owned 8-day entry with one of them stays in the 30-day class.
    for p in C1_PREFIXES:
        write(T(p + "old/f")); age(T(p + "old"), 8)
        write(T(p + "young/f")); age(T(p + "young"), 6)
    write(T("setter-mutant-daemon/f")); age(T("setter-mutant-daemon"), 8, uid=UID_OTHER)
    write(T("coltrane-8d/f")); age(T("coltrane-8d"), 8, uid=UID_COLTRANE)
    write(T("coltrane-6d/f")); age(T("coltrane-6d"), 6, uid=UID_COLTRANE)
    write(T("daemon-31d")); age(T("daemon-31d"), 31, uid=UID_OTHER)
    write(T("daemon-8d")); age(T("daemon-8d"), 8, uid=UID_OTHER)
    write(T("deep-new/a/b/old.txt")); age(T("deep-new"), 40); write(T("deep-new/a/b/new.txt"))
    os.utime(T("deep-new/a/b"), (time.time() - 40 * DAY,) * 2)
    os.makedirs(T("linkdir")); os.symlink(outside, T("linkdir/to-outside")); age(T("linkdir"), 40)
    os.symlink(outside, T("toplink")); age(T("toplink"), 40)
    odir = os.path.join(base, "outside", "dir"); write(os.path.join(odir, "inner.txt"), "keep me too")
    os.makedirs(T("linkdir2")); os.symlink(odir, T("linkdir2/to-dir")); age(T("linkdir2"), 40)
    write(T("held-fd/sub/open.txt")); age(T("held-fd"), 40)
    write(T("held-cwd/sub/f")); age(T("held-cwd"), 40)
    write(T("young-held/open.txt")); age(T("young-held"), 2)
    hold_fd(T("held-fd/sub/open.txt"))
    hold_cwd(T("held-cwd/sub"))
    hold_fd(T("young-held/open.txt"))
    atime_nodes = [T("deep-new"), T("deep-new/a"), T("deep-new/a/b")]
    atimes = [os.lstat(n).st_atime for n in atime_nodes]

    rc, out = run_quiet([])
    lines = log_lines()
    check("A: the daily pass exits 0", rc, 0)
    gone = lambda n: not os.path.lexists(T(n))
    for n in ("tmpold", "drift-t-old", "coltrane-8d", "daemon-31d", "linkdir", "toplink", "linkdir2") + C1_OLD:
        check("A: removed - %s" % n, gone(n), True)
    for n in ("systemd-private-abc", ".X11-unix", "tmpyoung", "drift-t-young", "notafixture-8d", "coltrane-6d",
              "daemon-8d", "deep-new", "held-fd", "held-cwd", "young-held", "setter-mutant-daemon") + C1_YOUNG:
        check("A: kept - %s" % n, gone(n), False)
    check("A: a symlink inside a removed tree is removed as a link; its target survives",
          open(outside).read(), "keep me")
    check("A: a link to a directory inside a removed tree is removed as a link; the directory survives",
          open(os.path.join(odir, "inner.txt")).read(), "keep me too")
    check("A: the walk left every access time alone (O_NOATIME)",
          [os.lstat(n).st_atime for n in atime_nodes], atimes)
    check("A: the start line says the coltrane form is mtime_only before any O_NOATIME install is recorded",
          [x["form"] for x in lines if x["kind"] == "start"], ["mtime_only"])
    h = entries(lines, "held-fd")
    check("A: an open file holds its tree - logged held, with the holder", [x["action"] for x in h], ["held"])
    check("  ...and the holder names the fd", any(s.endswith(":fd") for s in h[0].get("holders", [])) if h else None,
          True)
    check("  ...and the pass census caught it, before any per-entry scan", [x.get("at") for x in h], ["census"])
    c = entries(lines, "held-cwd")
    check("A: a working directory inside holds its tree", [x["action"] for x in c], ["held"])
    check("  ...and the holder names the cwd", any(s.endswith(":cwd") for s in c[0].get("holders", [])) if c else None,
          True)
    check("A: a held entry too young to remove is reported kept, not held", entries(lines, "young-held"), [])
    check("A: each removal is logged",
          sorted(x["name"] for x in lines if x.get("action") == "removed"),
          sorted(["tmpold", "drift-t-old", "coltrane-8d", "daemon-31d", "linkdir", "toplink", "linkdir2"] + list(C1_OLD)))
    check("  ...and no line carries a size: df is the figure (Langston condition 2)",
          sorted({k for x in lines for k in x if "bytes" in k}), [])
    s = [x for x in lines if x["kind"] == "summary"]
    check("A: one summary line, not failed", [x["failed"] for x in s], [False])
    check("A: exactly the held candidates are recorded for one retry", sorted(state().get("skipped", {})),
          ["held-cwd", "held-fd"])
    check("A: the summary is printed too", json.loads(out.strip().split(NL)[-1])["kind"] if out.strip() else None,
          "summary")
    # positive control for the atime check: a plain listing of an aged directory DOES move it
    ctl = os.path.join(base, "outside", "ctl"); os.makedirs(ctl); write(os.path.join(ctl, "f")); age(ctl, 40)
    before = os.lstat(ctl).st_atime
    os.listdir(ctl)
    check("A: positive control - a plain listing of an aged directory moves its access time",
          os.lstat(ctl).st_atime != before, True)


# ─────────────────────── B2: the log is appended, never read back ───────────────────────

def scenario_append_only():
    """Langston condition B: a live pass writes its log without ever opening it for reading. The tool's own `open` is
    replaced by one that refuses the log path; every other open passes through. Positive control: the same guard does
    refuse a read of the log, so its silence on the pass is evidence."""
    import builtins
    fresh("append-only")
    write(T("tmpold")); age(T("tmpold"), 31)
    reads = []

    def guarded_open(path, *a, **k):
        if os.path.abspath(str(path)) == os.path.abspath(M.LOG):
            reads.append(path)
            raise AssertionError("the log was opened for reading")
        return builtins.open(path, *a, **k)

    M.open = guarded_open
    try:
        rc, out = run_quiet([])
        check("B2: a live pass with log reads refused exits 0", rc, 0)
        check("B2: ...and opened the log for reading zero times", reads, [])
        check("B2: ...and still removed the aged entry", os.path.lexists(T("tmpold")), False)
        check("B2: ...and appended its start, entry and summary lines",
              [x["kind"] for x in log_lines() if x["kind"] in ("start", "entry", "summary")],
              ["start", "entry", "summary"])
        check("B2: append_line returns nothing (no line number has a reader)", M.append_line({"kind": "probe"}), None)
        try:
            guarded_open(M.LOG)
        except AssertionError:
            pass
        check("B2: positive control - the guard does refuse a read of the log", len(reads), 1)
    finally:
        del M.open


# ─────────────────────────────── B: dry run ───────────────────────────────

def scenario_dry():
    fresh("dry")
    write(T("tmpold")); age(T("tmpold"), 31)
    write(T("held-fd/open.txt")); age(T("held-fd"), 40)
    hold_fd(T("held-fd/open.txt"))
    rc, out = run_quiet(["--dry-run"])
    printed = [json.loads(x) for x in out.strip().split(NL) if x]
    check("B: dry run exits 0", rc, 0)
    check("B: dry run removes nothing", [os.path.lexists(T(n)) for n in ("tmpold", "held-fd")], [True, True])
    check("B: dry run writes no log", os.path.exists(M.LOG), False)
    check("B: dry run records no retry state", state().get("skipped"), None)
    check("B: dry run lists what it would remove",
          [x["name"] for x in printed if x.get("action") == "would_remove"], ["tmpold"])
    check("B: dry run lists what is held", [x["name"] for x in printed if x.get("action") == "held"], ["held-fd"])


# ─────────────────────────────── C: the retry pass ───────────────────────────────

def scenario_retry():
    fresh("retry")
    for n in ("drift-t-r1", "drift-t-r2", "drift-t-r3"):
        write(T(n + "/f")); age(T(n), 8)
    hold_fd(T("drift-t-r3/f"))
    os.makedirs(M.STATE_DIR)
    M.save_state({"skipped": {"drift-t-r1": {"ts": ago_iso(3 * 3600)}, "drift-t-r2": {"ts": ago_iso(3600)},
                              "drift-t-r3": {"ts": ago_iso(3 * 3600)}}})
    rc, _ = run_quiet(["--retry"])
    lines = log_lines()
    check("C: retry exits 0", rc, 0)
    check("C: an entry skipped 3 h ago and no longer held is removed", os.path.lexists(T("drift-t-r1")), False)
    check("C: an entry skipped 1 h ago is not attempted yet", os.path.lexists(T("drift-t-r2")), True)
    check("  ...and the start line names it as too early",
          [x["retry_too_early"] for x in lines if x["kind"] == "start"], [["drift-t-r2"]])
    check("C: an entry still held at its retry is kept", os.path.lexists(T("drift-t-r3")), True)
    check("C: each entry gets ONE retry - the attempted ones leave the record, the early one stays",
          sorted(state().get("skipped", {})), ["drift-t-r2"])
    check("C: a retry adds nothing to the retry record - the summary says 0 skipped for retry",
          [x["skipped_for_retry"] for x in lines if x["kind"] == "summary"], [0])


# ─────────────────────────────── D: the coltrane atime term ───────────────────────────────

def scenario_atime():
    fresh("atime-on")
    write(T("c-read-yesterday/f")); age(T("c-read-yesterday"), 8, atime_days=1, uid=UID_COLTRANE)
    write(T("c-untouched/f")); age(T("c-untouched"), 8, uid=UID_COLTRANE)
    write(T("drift-t-read/f")); age(T("drift-t-read"), 8, atime_days=1)
    check("D: recording the O_NOATIME install time succeeds", run_quiet(["--record-noatime-install",
                                                                          ago_iso(8 * DAY)])[0], 0)
    rc, _ = run_quiet([])
    lines = log_lines()
    check("D: with the install 8 d old, the start line says mtime_and_atime",
          [x["form"] for x in lines if x["kind"] == "start"], ["mtime_and_atime"])
    check("D: a coltrane tree read yesterday is kept", os.path.lexists(T("c-read-yesterday")), True)
    check("D: a coltrane tree untouched for 8 d is removed", os.path.lexists(T("c-untouched")), False)
    check("D: the atime term is coltrane-only - a root fixture read yesterday is still removed",
          os.path.lexists(T("drift-t-read")), False)
    check("D: the install record is logged", [x["kind"] for x in lines][:1], ["noatime_install_recorded"])

    fresh("atime-early")
    write(T("c-read-yesterday/f")); age(T("c-read-yesterday"), 8, atime_days=1, uid=UID_COLTRANE)
    run_quiet(["--record-noatime-install", ago_iso(3 * DAY)])
    run_quiet([])
    check("D: with the install only 3 d old the form is mtime_only",
          [x["form"] for x in log_lines() if x["kind"] == "start"], ["mtime_only"])
    check("  ...so the coltrane tree read yesterday is removed on mtime alone",
          os.path.lexists(T("c-read-yesterday")), False)


# ─────────────────────────────── E-I: refusals and the second holder check ───────────────────────────────

def scenario_refusals():
    fresh("lock")
    write(T("tmpold")); age(T("tmpold"), 31)
    os.makedirs(M.STATE_DIR)
    fd = os.open(M.LOCK, os.O_RDWR | os.O_CREAT, 0o600)
    fcntl.flock(fd, fcntl.LOCK_EX)
    check("E: a second run while the lock is held exits 4", run_quiet([])[0], 4)
    check("  ...and removes nothing", os.path.lexists(T("tmpold")), True)
    os.close(fd)

    base = fresh("nolog")
    write(T("tmpold")); age(T("tmpold"), 31)
    M.LOG = os.path.join(base, "outside")            # a directory: the evidence line cannot be written
    check("F: an unwritable log exits 3", run_quiet([])[0], 3)
    check("  ...before removing anything", os.path.lexists(T("tmpold")), True)

    base = fresh("noproc")
    write(T("tmpold")); age(T("tmpold"), 31)
    M.PROC = os.path.join(base, "outside")           # no processes listed: the holder check cannot run
    check("G: no process list exits 3", run_quiet([])[0], 3)
    check("  ...and removes nothing", os.path.lexists(T("tmpold")), True)

    fresh("args")
    check("H: an unparseable install time is refused", run_quiet(["--record-noatime-install", "yesterday"])[0], 2)
    check("H: a future install time is refused",
          run_quiet(["--record-noatime-install", ago_iso(-DAY)])[0], 2)
    check("  ...and neither was recorded", state().get("noatime_installed_at"), None)
    check("H: an unknown argument is a usage error", run_quiet(["--now"])[0], 2)

    # I: the holder check immediately before removal, on its own - an entry the pass census missed
    fresh("recheck")
    write(T("drift-t-late/open.txt")); age(T("drift-t-late"), 8)
    write(T("drift-t-free/f")); age(T("drift-t-free"), 8)
    hold_fd(T("drift-t-late/open.txt"))
    tfd = os.open(M.TMP, M.DIR_FLAGS)
    try:
        dev, real = os.fstat(tfd).st_dev, os.path.realpath(M.TMP)
        r = M._attempt(tfd, real, dev, "drift-t-late", "mtime_only", time.time(), False, census={})
        check("I: a holder that appeared after the census is caught by the re-check", r["action"], "held")
        check("  ...and it is the re-check, not the census, that caught it", "at" in r, False)
        r = M._attempt(tfd, real, dev, "drift-t-free", "mtime_only", time.time(), False, census={})
        check("I: control - the same path with no holder removes it", r["action"], "removed")
    finally:
        os.close(tfd)


# ─────────────────────────────── J: guards a plain fixture cannot reach ───────────────────────────────

def scenario_guards():
    fresh("guards")
    now = time.time()
    m_cut = now - 7 * DAY
    write(T("flat/f")); age(T("flat"), 40)
    write(T("nested/sub/f")); age(T("nested"), 40)
    write(T("other/f")); age(T("other"), 40)
    tfd = os.open(M.TMP, M.DIR_FLAGS)
    try:
        dev, real = os.fstat(tfd).st_dev, os.path.realpath(M.TMP)
        wrong = dev + 1                                   # stands in for a different filesystem
        check("J: a top-level directory on another filesystem is kept as a mount point",
              M.age_reason(tfd, "flat", os.lstat(T("flat")), wrong, m_cut, None), "mount point")
        fd = os.open(T("nested"), M.DIR_FLAGS)
        try:
            check("J: a directory on another filesystem inside the tree stops the walk",
                  M._tree_reason(fd, wrong, m_cut, None), "mount point inside")
        finally:
            os.close(fd)
        check("J: an entry whose directory is not the one measured is kept as replaced",
              M.age_reason(tfd, "flat", os.lstat(T("other")), dev, m_cut, None), "replaced while reading")
        fd = os.open(T("nested"), M.DIR_FLAGS)
        try:
            try:
                M._rm_inside(fd, wrong)
                raised = None
            except OSError as e:
                raised = str(e)
        finally:
            os.close(fd)
        # The reason is checked, not just the refusal: the post-open identity check below ALSO refuses a directory on
        # another device, so a bare "it raised" could not tell the mount-point check apart from that backstop (the
        # mount-point mutant survived exactly that way on the first run of this test, 2026-12-04).
        check("J: removal refuses to cross into another filesystem",
              (raised or "").startswith("mount point inside"), True)
        check("  ...and leaves that directory in place", os.path.lexists(T("nested/sub/f")), True)

        # A directory INSIDE a tree replaced between its lstat and its open: the open lands on the replacement, and
        # the post-open identity check must refuse rather than empty it (Langston Step-4 note on _rm_inside).
        write(T("inner/sub/f")); write(T("inner/keep"))
        real_open = os.open

        def swap_open(path, flags, mode=0o777, *, dir_fd=None):
            if path == "sub" and dir_fd is not None:
                os.open = real_open
                os.rename(T("inner/sub"), T("inner/sub-orig"))
                os.mkdir(T("inner/sub")); write(T("inner/sub/g"))
            return real_open(path, flags, mode, dir_fd=dir_fd)
        fd = os.open(T("inner"), M.DIR_FLAGS)
        try:
            os.open = swap_open
            try:
                M._rm_inside(fd, dev)
                raised = None
            except OSError as e:
                raised = str(e)
        finally:
            os.open = real_open
            os.close(fd)
        check("J: a sub-directory replaced between lstat and open is refused, not emptied",
              (raised or "").startswith("replaced before removal"), True)
        check("  ...and the replacement's contents are still there", os.path.isfile(T("inner/sub/g")), True)

        real_scan = M.scan_holders
        write(T("drift-t-swap/f")); age(T("drift-t-swap"), 8)
        write(T("drift-t-grow/a/f")); age(T("drift-t-grow"), 8)

        def swap(_real):
            shutil.rmtree(T("drift-t-swap"))
            write(T("drift-t-swap")); age(T("drift-t-swap"), 8)
            return {}

        def grow(_real):
            write(T("drift-t-grow/a/new.txt"))            # changes a/, not the top-level directory
            return {}
        try:
            M.scan_holders = swap
            r = M._attempt(tfd, real, dev, "drift-t-swap", "mtime_only", now, False, census={})
            check("J: an entry replaced between measurement and removal is not removed", r["action"], "changed")
            check("  ...and its replacement is still there", os.path.isfile(T("drift-t-swap")), True)
            M.scan_holders = grow
            r = M._attempt(tfd, real, dev, "drift-t-grow", "mtime_only", now, False, census={})
            check("J: a tree written to deep inside, after it was measured, is not removed", r["action"], "changed")
            check("  ...and the reason is the re-measured age", r.get("reason"), "newer mtime inside")
        finally:
            M.scan_holders = real_scan
    finally:
        os.close(tfd)


def main():
    if os.geteuid() != 0:
        print("run as root: the tests chown fixtures to other users")
        return 2
    try:
        scenario_daily()
        scenario_dry()
        scenario_append_only()
        scenario_retry()
        scenario_atime()
        scenario_refusals()
        scenario_guards()
    finally:
        for p in CHILDREN:
            p.kill()
            p.wait()
        shutil.rmtree(ROOT, ignore_errors=True)
    print("%d/%d checks passed" % (COUNT[0] - len(FAILS), COUNT[0]))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
