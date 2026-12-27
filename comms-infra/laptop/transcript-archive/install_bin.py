#!/usr/bin/env python3
"""Install the transcript archive's laptop bin from a REVIEWED commit (B-CONVERSATION-INDEX Step 6, plan r15 C-43).

The nightly task and the PreCompact hook run the INSTALLED copy at ~/.claude/transcript-archive-bin, never the repo, and
a push does not update it (System Impact Map, "Transcript Archive"). Until now each install was a hand copy recorded in
a free-text INSTALLED_FROM.txt. This writes it from one frozen list:

  install --sha <40-char reviewed sha> --by <session> [--dest DIR] [--root DIR]
      reads every file as the git blob AT THAT SHA (never the working tree), writes them into a fresh folder beside the
      bin, moves the current bin aside to <bin>.<its sha, 9 chars> (refusing if that name is taken), moves the new one
      in, writes INSTALLED_FROM.txt (the sha, when, by whom, where the previous copy went, and one `<sha256>  <name>`
      line per file), re-reads every installed file against its blob, and seeds the capture open set in <root> with
      the INSTALLED trigger's own seed_open - kept as it is if one exists (r6 BLOCKER-3: a live open set is a record
      of rows still open). Refuses while <root>/.run.lock exists: an install never swaps the bin under a running night.
      It registers nothing: the task XML is copied, and `schtasks /create /xml` stays a separate, named, human step.
  verify [--dest DIR]
      every file INSTALLED_FROM.txt lists is present, hashes to its line, and equals the blob at the recorded sha; no
      file is present that it does not list. Exit 0 clean, 1 otherwise.
  list
      prints the frozen list, one name per line.

THE FROZEN LIST is fenced (test_step6_fences.py, C-15/C-18/C-37): its modules must equal the first-party import closure
of dt_archive_trigger.py computed by AST (function-level imports included), its data files the scripts the closure
reads by path, and its conversation-index members the capture members of mutate_dt_archive_run.py's COPIED. A module
that joins the run path without joining this list fails the fence before it can break the bin.
"""
import ast
import hashlib
import os
import secrets
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dt_runlock import LOCK_NAME, drop_lock, take_lock  # noqa: E402 - the ONE copy of the lock's name (Part 1 note (ii))
REPO_TA = "comms-infra/laptop/transcript-archive"
REPO_CI = "comms-infra/laptop/conversation-index"
TA_MODULES = ("dt_archive.py", "dt_archive_run.py", "dt_archive_trigger.py", "dt_index.py", "dt_runlock.py",
              "dt_transcript.py")
TA_DATA = ("dt_secret_hashes.py",)            # read by path and sent as a script (dt_archive_run.keyed_copy)
TA_TASK = ("DawnTrader-Transcript-Archive.task.xml",)
CI_MODULES = ("ci_build.py", "ci_class6.py", "ci_codex.py", "ci_codex_capture.py", "ci_index.py", "ci_redact.py",
              "ci_remote.py", "ci_text.py")
FROZEN = tuple((REPO_TA, f) for f in TA_MODULES + TA_DATA + TA_TASK) + tuple((REPO_CI, f) for f in CI_MODULES)
RECORD = "INSTALLED_FROM.txt"
HOME = os.path.expanduser("~")
DEST = os.path.join(HOME, ".claude", "transcript-archive-bin")
ROOT = os.path.join(HOME, ".claude", "transcript-archive")


class InstallRefused(Exception):
    pass


def utc(t=None):
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() if t is None else t))


def _git(args):
    """git, with a git that cannot be started (not installed, not on PATH) a refusal rather than a traceback
    (Part 3a round 3: main and verify catch InstallRefused only)."""
    try:
        return subprocess.run(["git"] + list(args), capture_output=True)
    except OSError as e:
        raise InstallRefused("git could not be run (%s: %s)" % (type(e).__name__, e))


def repo_top():
    p = _git(["-C", HERE, "rev-parse", "--show-toplevel"])
    if p.returncode != 0:
        raise InstallRefused("not inside a git checkout: %s" % p.stderr.decode("utf-8", "replace").strip())
    return p.stdout.decode("utf-8").strip()


def blob(top, sha, path):
    """The file's bytes as committed at `sha`. A failed read is a refusal, never an empty file."""
    p = _git(["-C", top, "show", "%s:%s" % (sha, path)])
    if p.returncode != 0:
        raise InstallRefused("git show %s:%s failed: %s" % (sha, path, p.stderr.decode("utf-8", "replace").strip()))
    return p.stdout


def full_sha(top, sha):
    if not (isinstance(sha, str) and len(sha) == 40 and all(c in "0123456789abcdef" for c in sha)):
        raise InstallRefused("the sha must be the full 40-character lowercase commit id, not %r" % (sha,))
    p = _git(["-C", top, "cat-file", "-t", sha])
    if p.returncode != 0 or p.stdout.strip() != b"commit":
        raise InstallRefused("%s is not a commit in this checkout: %s" % (sha, p.stderr.decode("utf-8", "replace").strip()))
    return sha


def read_record(dest):
    """(sha, {name: sha256}) from an INSTALLED_FROM.txt this tool wrote, or (None, {}) for any other shape."""
    try:
        lines = open(os.path.join(dest, RECORD), encoding="utf-8").read().splitlines()
    except OSError:
        return None, {}
    head = lines[0].split() if lines else []
    # Part 3a rider (ii): a truncated or hand-edited first line is "not this tool's form", never an IndexError
    if len(head) < 3 or head[:2] != ["installed", "from"] or not (len(head[2]) == 40
                                                                  and all(c in "0123456789abcdef" for c in head[2])):
        return None, {}
    sha = head[2]
    files = {}
    for l in lines[1:]:
        parts = l.split("  ", 1)
        if len(parts) == 2 and len(parts[0]) == 64:
            files[parts[1]] = parts[0]
    return sha, files


def lock_name_of(source):
    """The module-level `LOCK_NAME = "..."` in a dt_runlock source (bytes), or None for any other shape."""
    try:
        tree = ast.parse(source)
    except (SyntaxError, ValueError):
        return None
    for n in tree.body:
        if (isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name)
                and n.targets[0].id == "LOCK_NAME" and isinstance(n.value, ast.Constant)
                and isinstance(n.value.value, str)):
            return n.value.value
    return None


PROBE_MODULES = ("dt_archive_trigger", "dt_archive_run", "ci_build", "ci_codex_capture")
PROBE_MARK = "IMPORT-PROBE "
SEED_MARK = "SEED "
# The child imports the probe modules, then judges EVERY first-party module it loaded (any frozen .py name) against the
# folder itself, and prints one verdict line. Round 3 (Langston 1586553619644289067): judged in the child, read back as
# one marked line, so a path with a space or a module printing at import cannot be misread as a module path, and a
# first-party module that resolves elsewhere (a module's own sys.path insert reaching a folder ahead of the bin) is
# named, not only a probe module. Round 4 (Langston 1586565529139675217): the line carries a per-run nonce from argv and
# exactly ONE such line must appear, so neither an import-time line nor an exit-time one (atexit) can stand in for the
# verdict; a stray marked line without the nonce is ignored, a second nonce line refuses. The leading newline ends any
# partial line a module left on stdout, so the verdict always starts its own line.
PROBE = ("import importlib, os, sys\n"
         "folder, names, nonce = sys.argv[1], sys.argv[2].split(','), sys.argv[3]\n"
         "sys.path.insert(0, folder)\n"
         "for m in sys.argv[4:]:\n    importlib.import_module(m)\n"
         "want = os.path.normcase(os.path.abspath(folder))\n"
         "def where(n):\n    f = getattr(sys.modules[n], '__file__', None) or ''\n"
         "    return os.path.normcase(os.path.dirname(os.path.abspath(f))) if f else None\n"
         "bad = sorted('%s from %s' % (n, getattr(sys.modules[n], '__file__', None))\n"
         "             for n in names if n in sys.modules and where(n) != want)\n"
         "v = 'OK' if not bad else 'OUTSIDE ' + ' | '.join(bad)\n"
         "print('\\n" + PROBE_MARK + "' + nonce + ' ' + v, flush=True)\n")


def marked_verdict(stdout, mark, nonce):
    """The text after `<mark><nonce> ` on the ONE stdout line carrying it; None when none or more than one does."""
    head = mark + nonce + " "
    lines = [l for l in stdout.decode("utf-8", "replace").splitlines() if l.startswith(head)]
    return lines[0][len(head):].strip() if len(lines) == 1 else None


def import_problem(folder, python=sys.executable):
    """None when every PROBE_MODULES module imports and every first-party module it loads comes from `folder` itself;
    else what went wrong (Part 3a BLOCKER-1, rounds 3-4)."""
    names = ",".join(sorted(f[:-3] for _, f in FROZEN if f.endswith(".py")))
    nonce = secrets.token_hex(16)
    p = subprocess.run([python, "-I", "-B", "-c", PROBE, folder, names, nonce] + list(PROBE_MODULES),
                       capture_output=True)
    if p.returncode != 0:
        return p.stderr.decode("utf-8", "replace").strip()[-400:]
    verdict = marked_verdict(p.stdout, PROBE_MARK, nonce)
    if verdict is None:
        return "the import probe did not print exactly one verdict line for this run"
    if verdict == "OK":
        return None
    return "a first-party module loaded from outside %s: %s" % (folder, verdict[len("OUTSIDE "):])


def _sha256(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def install(sha, by, dest=DEST, root=ROOT, top=None, now=None, python=sys.executable):
    """Returns (record lines, previous-copy path or None, open-set disposition). Raises InstallRefused."""
    if not by:
        raise InstallRefused("--by <session> is required: the record names who installed it")
    names = [f for _, f in FROZEN]
    if len(set(names)) != len(names):     # Part 3a: the bin is flat, so two repo files with one name would install one
        raise InstallRefused("two frozen files share a basename (%s): the flat bin would hold only one"
                             % sorted({n for n in names if names.count(n) > 1}))
    top = top or repo_top()
    sha = full_sha(top, sha)
    # Step 4 Part 3a (Langston 1586544816660029501), the lock name's provenance: this tool checks and takes the lock
    # by the REPO copy's name, while a running night holds it by the INSTALLED copy's name. They must agree, and so
    # must the copy being installed, or the check passes silently in both directions. A bin with no dt_runlock.py
    # (none yet) has no night to collide with.
    cur = os.path.join(dest, "dt_runlock.py")
    if os.path.exists(cur):
        with open(cur, "rb") as fh:
            have = lock_name_of(fh.read())
        if have != LOCK_NAME:
            raise InstallRefused("the installed dt_runlock.py names the lock %r, this tool %r: a night would hold a lock "
                                 "this install cannot see; stop the task and install by hand" % (have, LOCK_NAME))
    if os.path.exists(os.path.join(root, LOCK_NAME)):
        raise InstallRefused("%s exists: a run is in progress (or died holding it); install after it clears"
                             % os.path.join(root, LOCK_NAME))
    data = {f: blob(top, sha, "%s/%s" % (d, f)) for d, f in FROZEN}
    if lock_name_of(data["dt_runlock.py"]) != LOCK_NAME:
        raise InstallRefused("dt_runlock.py at %s names the lock %r, this tool %r: the name changes across this install; "
                             "stop the task and install by hand" % (sha, lock_name_of(data["dt_runlock.py"]), LOCK_NAME))
    now = time.time() if now is None else now
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now))
    new = "%s.new-%s" % (dest, stamp)
    if os.path.exists(new):
        raise InstallRefused("%s already exists" % new)
    prev = None
    if os.path.exists(dest):
        old_sha, _ = read_record(dest)
        prev = "%s.%s" % (dest, old_sha[:9] if old_sha else "prev-" + stamp)
        if os.path.exists(prev):
            raise InstallRefused("the previous copy's name %s is taken; move it first" % prev)
    os.makedirs(new)
    try:
        for f, b in data.items():
            with open(os.path.join(new, f), "wb") as fh:
                fh.write(b)
        lines = ["installed from %s at %s by %s (install_bin.py, plan r15 C-43; every file is the blob at that sha)"
                 % (sha, utc(now), by),
                 ("previous copy kept at %s" % prev) if prev else "no previous copy"]
        lines += ["%s  %s" % (hashlib.sha256(data[f]).hexdigest(), f) for f in sorted(data)]
        with open(os.path.join(new, RECORD), "w", encoding="utf-8", newline="\n") as fh:
            fh.write("\n".join(lines) + "\n")
        for f, b in data.items():                       # re-read from disk: verify the artifact, not the source
            if _sha256(os.path.join(new, f)) != hashlib.sha256(b).hexdigest():
                raise InstallRefused("%s did not write back identical; nothing was swapped" % f)
        # Part 3a BLOCKER-1: prove the copy imports BEFORE it replaces anything. `new` is hash-verified byte-identical
        # to what the bin becomes, so importing from `new` proves importing from the bin; a sha that does not import
        # (a module outside today's frozen list, say) refuses with the live bin untouched.
        why = import_problem(new, python)
        if why:
            raise InstallRefused("the copy at %s does not import, so nothing was swapped and the live bin is "
                                 "untouched: %s" % (sha, why))
    except Exception:
        shutil.rmtree(new, ignore_errors=True)
        raise
    # The swap runs under the run lock (Part 3a (b)), and only the swap: the existence test above is the early refusal
    # with the good message; this take makes it sound. A run can start at any hour, not only at night - a compaction in
    # any session spawns the PreCompact run (dt_archive_trigger.py precompact-run), which takes this lock. A run that
    # started while the blobs were read holds it, the take fails, and nothing is swapped. Held for two renames only,
    # so a hard kill strands it only where the bin already needs a human; a lock is never broken automatically.
    try:
        took = take_lock(root)
    except OSError as e:
        shutil.rmtree(new, ignore_errors=True)
        raise InstallRefused("the run lock could not be taken: %s: %s; nothing was swapped" % (type(e).__name__, e))
    if not took:
        shutil.rmtree(new, ignore_errors=True)
        raise InstallRefused("%s appeared while the files were read: a run started; nothing was swapped"
                             % os.path.join(root, LOCK_NAME))
    try:
        if prev:
            os.replace(dest, prev)
        os.replace(new, dest)
    except OSError as e:
        what = "%s: %s" % (type(e).__name__, e)
        if prev and os.path.exists(prev) and not os.path.exists(dest):
            # rider (i): name the half-state at the moment it is made, not when a human comes asking
            raise InstallRefused("the swap failed half-way (%s): there is no bin now; %s"
                                 % (what, " | ".join(verify(dest, top))))
        shutil.rmtree(new, ignore_errors=True)
        raise InstallRefused("the swap failed before anything moved (%s); nothing was swapped" % what)
    finally:
        drop_lock(root)
    nonce = secrets.token_hex(16)
    seeded = subprocess.run([python, "-I", "-B", "-c",
                             "import sys; sys.path.insert(0, sys.argv[1]); import dt_archive_trigger as t\n"
                             "m = '\\n" + SEED_MARK + "' + sys.argv[3] + ' '\n"
                             "try:\n    t.seed_open(sys.argv[2]); print(m + 'seeded', flush=True)\n"
                             "except FileExistsError:\n    print(m + 'kept', flush=True)\n", dest, root, nonce],
                            capture_output=True)
    # the same read as the import probe: one nonce-carrying line, so no module's own output can stand in for it
    disposition = marked_verdict(seeded.stdout, SEED_MARK, nonce)
    if seeded.returncode != 0 or disposition not in ("seeded", "kept"):
        raise InstallRefused("installed, but the capture open set could not be seeded: %s"
                             % seeded.stderr.decode("utf-8", "replace").strip()[-400:])
    problems = verify(dest, top)            # rider (i): the installer reads its own result back
    if problems:
        raise InstallRefused("installed, but verify reports: %s" % " | ".join(problems))
    return lines, prev, disposition


def verify(dest=DEST, top=None):
    """[problem, ...] - empty when the bin is exactly what its record says and the record is exactly the blobs."""
    sha, files = read_record(dest)
    if not sha:
        # Part 3a (a): name what an interrupted install leaves beside the bin; which copy is good is a human's call
        out = ["%s is missing or not in install_bin.py's form" % os.path.join(dest, RECORD)]
        parent, name = os.path.split(os.path.abspath(dest))
        try:
            beside = sorted(n for n in os.listdir(parent) if n.startswith(name + "."))
        except OSError:
            beside = []
        out += ["found beside it: %s (an earlier or interrupted install; verify does not judge which copy is good)"
                % os.path.join(parent, n) for n in beside]
        return out
    problems = []
    # Part 3a: a record sha this checkout cannot read (pruned, unfetched, or not a checkout) is ONE line, not a "git
    # show failed" per file that reads as the bin being wrong; the files are then checked against their record only
    try:
        top = top or repo_top()
        full_sha(top, sha)
        reachable = True
    except InstallRefused as e:
        reachable = False
        problems.append("the record's sha cannot be read in this checkout (%s): each file was checked against its "
                        "record line only, not against the blob" % e)
    present = {f for f in os.listdir(dest) if f != RECORD and f != "__pycache__"}
    for f in sorted(present - set(files)):
        problems.append("%s is present but not in the record" % f)
    paths = {f: "%s/%s" % (d, f) for d, f in FROZEN}
    for f, want in sorted(files.items()):
        p = os.path.join(dest, f)
        if not os.path.exists(p):
            problems.append("%s is in the record but missing" % f)
            continue
        if _sha256(p) != want:
            problems.append("%s does not hash to its record line" % f)
        if f not in paths:
            problems.append("%s is not on the frozen list" % f)
            continue
        if not reachable:
            continue
        try:
            if hashlib.sha256(blob(top, sha, paths[f])).hexdigest() != want:
                problems.append("%s differs from the blob at %s" % (f, sha))
        except InstallRefused as e:
            problems.append(str(e))
    return problems


def main(argv):
    def opt(name, default=None):
        return argv[argv.index(name) + 1] if name in argv and argv.index(name) + 1 < len(argv) else default

    mode = argv[0] if argv else ""
    try:
        if mode == "list":
            print("\n".join(f for _, f in FROZEN))
            return 0
        if mode == "verify":
            problems = verify(opt("--dest", DEST))
            print("\n".join(problems) if problems else "VERIFIED %s" % opt("--dest", DEST))
            return 1 if problems else 0
        if mode == "install":
            lines, prev, disposition = install(opt("--sha"), opt("--by"), opt("--dest", DEST), opt("--root", ROOT))
            print("INSTALLED %s (%d files); previous copy %s; capture open set %s" % (
                lines[0].split()[2], len(lines) - 2, prev or "none", disposition))
            print("The task is NOT re-registered: if its XML changed, run schtasks /create /xml yourself.")
            return 0
    except InstallRefused as e:
        print("INSTALL REFUSED: %s" % e)
        return 2
    print("usage: install_bin.py install --sha <40-char> --by <session> [--dest DIR] [--root DIR] | verify [--dest DIR]"
          " | list")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
