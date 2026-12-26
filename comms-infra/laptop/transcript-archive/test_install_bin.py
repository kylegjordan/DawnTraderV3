#!/usr/bin/env python3
"""Tests for install_bin.py (B-CONVERSATION-INDEX Step 6, plan r15 C-43). Temporary folders only: the real bin and the
real archive root are never touched. Reads blobs from this checkout's HEAD."""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import install_bin as ib  # noqa: E402

FAILS = []


def ok(label, cond, detail=""):
    print(("ok   " if cond else "FAIL ") + label + ("" if cond else "   %s" % (detail,)))
    if not cond:
        FAILS.append(label)


def git(*a):
    return subprocess.run(["git", "-C", ib.repo_top()] + list(a), capture_output=True).stdout.decode("utf-8").strip()


def refused(fn, *a, **kw):
    try:
        fn(*a, **kw)
    except ib.InstallRefused as e:
        return str(e)
    return None


TOP = ib.repo_top()
HEAD = git("rev-parse", "HEAD")
NAMES = sorted(f for _, f in ib.FROZEN)
base = tempfile.mkdtemp(prefix="install-bin-test-")
dest, root = os.path.join(base, "bin"), os.path.join(base, "archive")
try:
    print("1. a first install")
    lines, prev, disp = ib.install(HEAD, "cc-infra", dest, root, now=1798700000)
    ok("every frozen file and the record are present, nothing else", sorted(os.listdir(dest)) == sorted(NAMES + [ib.RECORD]),
       os.listdir(dest))
    sha, files = ib.read_record(dest)
    ok("the record names the sha and lists every file", sha == HEAD and sorted(files) == NAMES, (sha, sorted(files)))
    want = {f: hashlib.sha256(ib.blob(TOP, HEAD, "%s/%s" % (d, f))).hexdigest() for d, f in ib.FROZEN}
    ok("each record line is the sha256 of the blob at that sha", files == want)
    ok("each installed file hashes to its line", all(ib._sha256(os.path.join(dest, f)) == want[f] for f in NAMES))
    ok("the record says who and when, and that there was no previous copy",
       "by cc-infra" in lines[0] and "2026-12-31T" in lines[0] and lines[1] == "no previous copy" and prev is None, lines[:2])
    o = json.load(open(os.path.join(root, ".capture-open.json"), encoding="utf-8"))
    ok("the capture open set is seeded by the installed trigger: three empty keys", disp == "seeded" and o == {
        "version": 1, "keys": {"transcript-archive-codex-refused": [], "transcript-archive-codex-unmapped": [],
                               "transcript-archive-codex-headerless": []}}, (disp, o))
    ok("verify is clean on a fresh install", ib.verify(dest) == [], ib.verify(dest))
    probe = subprocess.run([sys.executable, "-I", "-c",
                            "import sys; sys.path.insert(0, sys.argv[1]); import dt_archive_trigger, dt_archive_run, "
                            "ci_build, ci_codex_capture; print(ci_codex_capture.__file__); print(dt_archive_run.__file__)",
                            dest], capture_output=True)
    out = probe.stdout.decode("utf-8", "replace").split()
    ok("the installed copy imports flat, and the capture module loads from the bin, not the repo",
       probe.returncode == 0 and len(out) == 2 and all(os.path.dirname(os.path.abspath(p)) == os.path.abspath(dest)
                                                        for p in out), (probe.returncode, out, probe.stderr[-300:]))

    print("2. a second install keeps the previous copy and the live open set")
    live = json.dumps({"version": 1, "keys": {"transcript-archive-codex-refused": ["s9"],
                                              "transcript-archive-codex-unmapped": [],
                                              "transcript-archive-codex-headerless": []}})
    open(os.path.join(root, ".capture-open.json"), "w", encoding="utf-8").write(live)
    lines2, prev2, disp2 = ib.install(HEAD, "cc-infra", dest, root, now=1798700100)
    ok("the previous copy moved to <bin>.<its sha, 9 chars>", prev2 == dest + "." + HEAD[:9] and os.path.isdir(prev2)
       and ib.read_record(prev2)[0] == HEAD, prev2)
    ok("the record names where it went", lines2[1] == "previous copy kept at %s" % prev2, lines2[1])
    ok("the open set is KEPT byte-identical, never re-seeded", disp2 == "kept"
       and open(os.path.join(root, ".capture-open.json"), encoding="utf-8").read() == live, disp2)
    before = sorted(os.listdir(dest))
    why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700200)
    ok("a third install refuses when that previous-copy name is taken, and leaves the bin alone",
       why and "is taken" in why and sorted(os.listdir(dest)) == before, why)
    ok("...and leaves no half-written new folder", not [d for d in os.listdir(base) if ".new-" in d], os.listdir(base))

    print("3. refusals")
    for label, args, frag in (("a short sha", ("abc1234", "cc-infra"), "40-character"),
                              ("a sha that is not a commit here", ("0" * 40, "cc-infra"), "not a commit"),
                              ("no --by", (HEAD, ""), "--by")):
        ok("refuses %s" % label, frag in (refused(ib.install, args[0], args[1], dest + "x", root) or ""))
    open(os.path.join(root, ".run.lock"), "w").write("4242")
    why = refused(ib.install, HEAD, "cc-infra", dest + "y", root)
    ok("refuses while the run lock exists, and writes nothing", why and ".run.lock" in why
       and not os.path.exists(dest + "y"), why)
    os.remove(os.path.join(root, ".run.lock"))
    added = git("log", "--diff-filter=A", "--format=%H", "--", "%s/dt_runlock.py" % ib.REPO_TA).splitlines()
    old = git("rev-parse", added[-1] + "^") if added else ""
    why = refused(ib.install, old, "cc-infra", dest + "z", root)
    ok("a sha missing a frozen file refuses before writing anything", old and why and "git show" in why
       and not os.path.exists(dest + "z") and not [d for d in os.listdir(base) if ".new-" in d], (old, why))

    print("4. verify finds what it should")
    shutil.copytree(dest, dest + "v")
    open(os.path.join(dest + "v", "dt_index.py"), "ab").write(b"\n# changed\n")
    open(os.path.join(dest + "v", "stray.py"), "w").write("x = 1\n")
    os.remove(os.path.join(dest + "v", "ci_text.py"))
    p = ib.verify(dest + "v")
    ok("a changed file, a stray file and a missing file are each named",
       any("dt_index.py does not hash" in x for x in p) and any("stray.py is present" in x for x in p)
       and any("ci_text.py is in the record but missing" in x for x in p), p)
    os.remove(os.path.join(dest + "v", ib.RECORD))
    ok("a bin with no record is not verified", ib.verify(dest + "v") and "missing" in ib.verify(dest + "v")[0])
    ok("the CLI exits 0 on a clean verify and 1 on a dirty one", ib.main(["verify", "--dest", dest]) == 0
       and ib.main(["verify", "--dest", dest + "v"]) == 1)
finally:
    shutil.rmtree(base, ignore_errors=True)
print("\n%d failed" % len(FAILS))
sys.exit(1 if FAILS else 0)
