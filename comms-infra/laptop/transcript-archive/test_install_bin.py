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

    print("5. Step 4 Part 3a (Langston 1586544816660029501): the swap under the lock, the lock name, verify's two lines")
    lock = os.path.join(root, ib.LOCK_NAME)
    ok("a successful install leaves no lock behind (dropped in the finally)", not os.path.exists(lock), os.listdir(root))
    real_blob, planted = ib.blob, []

    def racing_blob(top, sha, path):
        if not planted:                     # a run starts after the early existence test, while the blobs are read
            open(lock, "w").write("9999 2026-12-31T00:00:00Z abc\n")
            planted.append(1)
        return real_blob(top, sha, path)
    shutil.rmtree(dest + "." + HEAD[:9])   # free the previous-copy name so only the race can refuse
    before = sorted(os.listdir(dest))
    ib.blob = racing_blob
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700300)
    finally:
        ib.blob = real_blob
    ok("a run that takes the lock while the blobs are read stops the swap: refused, bin untouched, no new folder",
       why and "a run started" in why and sorted(os.listdir(dest)) == before
       and not [d for d in os.listdir(base) if ".new-" in d] and not os.path.exists(dest + "." + HEAD[:9]), why)
    ok("...and the run's lock is left exactly as the run wrote it",
       open(lock).read() == "9999 2026-12-31T00:00:00Z abc\n", open(lock).read())
    os.remove(lock)
    ok("lock_name_of reads the repo copy's name, and None for a source without one",
       ib.lock_name_of(ib.blob(TOP, HEAD, ib.REPO_TA + "/dt_runlock.py")) == ib.LOCK_NAME == ".run.lock"
       and ib.lock_name_of(b"x = 1\n") is None and ib.lock_name_of(b"def (") is None)
    cur = os.path.join(dest, "dt_runlock.py")
    keep = open(cur, "rb").read()
    open(cur, "wb").write(keep.replace(b'LOCK_NAME = ".run.lock"', b'LOCK_NAME = ".other.lock"'))
    why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700400)
    ok("an installed copy naming another lock refuses before anything is read or written",
       why and "'.other.lock'" in why and not [d for d in os.listdir(base) if ".new-" in d], why)
    open(cur, "wb").write(keep)
    saved = ib.LOCK_NAME
    ib.LOCK_NAME = ".other.lock"          # as if the repo's constant moved: the blob at HEAD still says .run.lock
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "n", root, now=1798700500)
    finally:
        ib.LOCK_NAME = saved
    ok("a blob whose lock name differs from this tool's refuses, writing nothing",
       why and "names the lock '.run.lock'" in why and not os.path.exists(dest + "n"), why)
    shutil.copytree(dest, dest + "w")
    os.makedirs(dest + "w.new-20261231T000000Z")
    os.makedirs(dest + "w." + HEAD[:9])
    os.remove(os.path.join(dest + "w", ib.RECORD))
    p = ib.verify(dest + "w")
    ok("a bin with no record: verify names both copies found beside it, and judges neither",
       len(p) == 3 and "missing" in p[0] and all("verify does not judge which copy is good" in x for x in p[1:])
       and any(x.startswith("found beside it: " + dest + "w.new-20261231T000000Z ") for x in p)
       and any(x.startswith("found beside it: " + dest + "w." + HEAD[:9] + " ") for x in p), p)
    shutil.rmtree(dest + "w.new-20261231T000000Z")
    shutil.rmtree(dest + "w." + HEAD[:9])
    rec = os.path.join(dest, ib.RECORD)
    text = open(rec, encoding="utf-8").read()
    open(rec, "w", encoding="utf-8", newline="\n").write(text.replace(HEAD, "f" * 40, 1))
    p = ib.verify(dest)
    ok("a record sha this checkout cannot read is ONE line, not a git-show failure per file",
       len(p) == 1 and "cannot be read in this checkout" in p[0] and not any("git show" in x for x in p[1:]), p)
    open(os.path.join(dest, "ci_text.py"), "ab").write(b"\n# changed\n")
    p = ib.verify(dest)
    ok("...and the files are still checked against their record lines",
       len(p) == 2 and any("ci_text.py does not hash" in x for x in p), p)

    print("6. Part 3a round 2 (Langston 1586545970374639728): import before swap, half-state named, riders")
    shutil.rmtree(dest)                     # section 5 left this bin edited on purpose: start from a fresh install
    for d in os.listdir(base):
        if d.startswith("bin."):
            shutil.rmtree(os.path.join(base, d))
    ib.install(HEAD, "cc-infra", dest, root, now=1798700550)
    rec0 = open(os.path.join(dest, ib.RECORD), encoding="utf-8").read()

    def blob_with(extra):
        def fake(top, sha, path):
            b = real_blob(top, sha, path)
            return extra + b if path.endswith("/dt_archive_trigger.py") else b
        return fake
    before = sorted(os.listdir(dest))
    ib.blob = blob_with(b"import ci_gate  # a module outside today's frozen list\n")
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700600)
    finally:
        ib.blob = real_blob
    ok("BLOCKER-1: a sha whose trigger does not import refuses BEFORE the swap, naming the import",
       why and "does not import" in why and "ci_gate" in why and "live bin is untouched" in why, why)
    ok("...the live bin is untouched: same files, same record, no previous copy made, no new folder, no lock",
       sorted(os.listdir(dest)) == before and open(os.path.join(dest, ib.RECORD), encoding="utf-8").read() == rec0
       and not os.path.exists(dest + "." + HEAD[:9]) and not [d for d in os.listdir(base) if ".new-" in d]
       and not os.path.exists(lock), os.listdir(base))
    ok("import_problem: None for the live bin, a reason for a folder that cannot import",
       ib.import_problem(dest) is None and ib.import_problem(base) is not None)

    real_replace, calls = os.replace, []

    def failing_replace(nth):
        def fake(a, b):
            calls.append((a, b))
            if len(calls) == nth:
                raise PermissionError(13, "held open by a running PreCompact child")
            return real_replace(a, b)
        return fake
    for nth, label in ((1, "the first rename"), (2, "the second rename")):
        del calls[:]
        ib.os.replace = failing_replace(nth)
        try:
            why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700700 + nth)
        finally:
            ib.os.replace = real_replace
        newdir = [d for d in os.listdir(base) if ".new-" in d]
        if nth == 1:
            ok("a failure at %s is INSTALL REFUSED, nothing moved, bin intact, no new folder, lock dropped" % label,
               why and "before anything moved" in why and "PermissionError" in why and sorted(os.listdir(dest)) == before
               and not newdir and not os.path.exists(lock), (why, newdir))
        else:
            ok("a failure at %s names the half-state at once: no bin, and both copies beside it; lock dropped" % label,
               why and "half-way" in why and "there is no bin now" in why and "PermissionError" in why
               and not os.path.exists(dest) and why.count("found beside it:") == 2 and not os.path.exists(lock), why)
            real_replace(dest + "." + HEAD[:9], dest)       # put the known-good copy back, as the human would
            for d in newdir:
                shutil.rmtree(os.path.join(base, d))
    ok("...and the human's move restores a clean bin", ib.verify(dest) == [], ib.verify(dest))

    real_verify = ib.verify
    ib.verify = lambda d, t=None: ["planted problem"]
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest, root, now=1798700800)
    finally:
        ib.verify = real_verify
    ok("rider (i): the installer reads its own result back and says so when it is not clean",
       why and why.startswith("installed, but verify reports: planted problem"), why)
    real_replace(dest + "." + HEAD[:9], dest + ".kept-by-test")
    shutil.rmtree(dest + ".kept-by-test")

    for first in ("installed from \n", "installed from abc1234 at 2026-12-31T00:00:00Z by x\n",
                  "installed from " + HEAD.upper() + " at x\n"):
        d = os.path.join(base, "rr")
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, ib.RECORD), "w", encoding="utf-8", newline="\n").write(first + "no previous copy\n")
        ok("rider (ii): read_record(%r...) is (None, {}), not an exception" % first[:22], ib.read_record(d) == (None, {}))
    saved_frozen = ib.FROZEN
    ib.FROZEN = saved_frozen + ((ib.REPO_CI, "dt_index.py"),)
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "c", root)
    finally:
        ib.FROZEN = saved_frozen
    ok("two frozen files with one basename refuse before anything is read", why and "share a basename" in why
       and "dt_index.py" in why and not os.path.exists(dest + "c"), why)
    ok("today's frozen list has one file per basename", len({f for _, f in ib.FROZEN}) == len(ib.FROZEN))

    print("7. Part 3a round 3 (Langston 1586553619644289067): the probe's verdict, and git that cannot start")
    sp = os.path.join(base, "bin with a space")
    ib.install(HEAD, "cc-infra", sp, os.path.join(base, "archive space"), now=1798700900)
    ok("a bin path containing a space installs and verifies clean (the verdict is one marked line, not split on spaces)",
       ib.verify(sp) == [] and ib.import_problem(sp) is None, ib.verify(sp))
    shutil.rmtree(sp)
    ib.blob = blob_with(b"print('/somewhere/else/dt_index.py')\nprint('IMPORT-PROBE OUTSIDE spoof')\n")
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "p", root, now=1798700950)
    finally:
        ib.blob = real_blob
    ok("a module that prints at import, even a spoofed verdict line, is not misread: the install goes through",
       why is None and open(os.path.join(dest + "p", "dt_archive_trigger.py"), "rb").read().startswith(b"print("), why)
    shutil.rmtree(dest + "p")
    # ci_build and ci_codex_capture insert <parent of the bin>/transcript-archive ahead of the bin (Langston's
    # outside-the-diff finding): a first-party module planted there loads instead of the bin's own copy
    plant = os.path.join(base, "transcript-archive")
    os.makedirs(plant)
    shutil.copy(os.path.join(dest, "ci_codex_capture.py"), os.path.join(plant, "ci_codex_capture.py"))
    p = ib.import_problem(dest)
    ok("a first-party module that imports fine but resolves outside the bin is named (the folder half of the probe)",
       p is not None and "outside" in p and "ci_codex_capture from " + plant in p, p)
    shutil.rmtree(plant)
    ok("...and with the plant gone the same bin probes clean", ib.import_problem(dest) is None, ib.import_problem(dest))
    # round 4 (Langston 1586565529139675217): the probe judges every frozen module, not only the four it imports
    os.makedirs(plant)
    shutil.copy(os.path.join(dest, "ci_class6.py"), os.path.join(plant, "ci_class6.py"))
    p = ib.import_problem(dest)
    ok("a NON-probe first-party module (ci_class6) resolving outside the bin is named too",
       p is not None and "ci_class6 from " + plant in p, p)
    shutil.rmtree(plant)
    ib.blob = blob_with(b"import sys\nsys.stdout.write('a partial line, no newline')\n")
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "w", root, now=1798700960)
    finally:
        ib.blob = real_blob
    ok("a module leaving a PARTIAL line on stdout at import: the probe and the seed verdicts still start their own line",
       why is None and open(os.path.join(dest + "w", "dt_archive_trigger.py"), "rb").read().startswith(b"import sys"),
       why)
    shutil.rmtree(dest + "w")
    ib.blob = blob_with(b"import atexit\natexit.register(lambda: print('\\nIMPORT-PROBE OK'))\n")
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "x", root, now=1798700970)
    finally:
        ib.blob = real_blob
    os.makedirs(plant)
    shutil.copy(os.path.join(dest, "ci_class6.py"), os.path.join(plant, "ci_class6.py"))
    p = ib.import_problem(dest + "x")
    shutil.rmtree(plant)
    ok("an exit-time 'IMPORT-PROBE OK' without this run's nonce cannot mask a real OUTSIDE verdict",
       why is None and p is not None and "ci_class6 from " + plant in p, (why, p))
    shutil.rmtree(dest + "x")
    ib.blob = blob_with(b"import atexit, sys\natexit.register(lambda: print('\\nIMPORT-PROBE ' + sys.argv[3] + ' OK'))\n")
    try:
        why = refused(ib.install, HEAD, "cc-infra", dest + "y", root, now=1798700980)
    finally:
        ib.blob = real_blob
    ok("...and a second line carrying the nonce (a module reading argv) refuses rather than picking one",
       why and "exactly one verdict line" in why and not os.path.exists(dest + "y"), why)
    ok("marked_verdict: one nonce line is read, none or two are None, an un-nonced marked line is ignored",
       ib.marked_verdict(b"x\nM n1 OK\n", "M ", "n1") == "OK" and ib.marked_verdict(b"M OK\n", "M ", "n1") is None
       and ib.marked_verdict(b"M n1 OK\nM n1 OK\n", "M ", "n1") is None
       and ib.marked_verdict(b"M OK\nM n1 OUTSIDE a\n", "M ", "n1") == "OUTSIDE a", None)

    real_run = ib.subprocess.run

    def no_git(cmd, *a, **kw):
        if cmd and cmd[0] == "git":
            raise FileNotFoundError(2, "The system cannot find the file specified")
        return real_run(cmd, *a, **kw)
    ib.subprocess.run = no_git
    try:
        v = ib.verify(dest)
        why = refused(ib.install, HEAD, "cc-infra", dest + "g", root)
        code = ib.main(["verify", "--dest", dest])
    finally:
        ib.subprocess.run = real_run
    ok("git that cannot start: verify says the record's sha cannot be read, naming git, and still checks the files",
       len(v) == 1 and "cannot be read" in v[0] and "git could not be run" in v[0], v)
    ok("...install refuses, naming git, and writes nothing", why and "git could not be run" in why
       and not os.path.exists(dest + "g"), why)
    ok("...and the CLI returns its own verdict (exit 1), not a traceback", code == 1, code)
finally:
    shutil.rmtree(base, ignore_errors=True)
print("\n%d failed" % len(FAILS))
sys.exit(1 if FAILS else 0)
