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
import hashlib
import os
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dt_runlock import LOCK_NAME  # noqa: E402 - the ONE copy of the lock's name (Part 1 note (ii))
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


def repo_top():
    p = subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True)
    if p.returncode != 0:
        raise InstallRefused("not inside a git checkout: %s" % p.stderr.decode("utf-8", "replace").strip())
    return p.stdout.decode("utf-8").strip()


def blob(top, sha, path):
    """The file's bytes as committed at `sha`. A failed read is a refusal, never an empty file."""
    p = subprocess.run(["git", "-C", top, "show", "%s:%s" % (sha, path)], capture_output=True)
    if p.returncode != 0:
        raise InstallRefused("git show %s:%s failed: %s" % (sha, path, p.stderr.decode("utf-8", "replace").strip()))
    return p.stdout


def full_sha(top, sha):
    if not (isinstance(sha, str) and len(sha) == 40 and all(c in "0123456789abcdef" for c in sha)):
        raise InstallRefused("the sha must be the full 40-character lowercase commit id, not %r" % (sha,))
    p = subprocess.run(["git", "-C", top, "cat-file", "-t", sha], capture_output=True)
    if p.returncode != 0 or p.stdout.strip() != b"commit":
        raise InstallRefused("%s is not a commit in this checkout: %s" % (sha, p.stderr.decode("utf-8", "replace").strip()))
    return sha


def read_record(dest):
    """(sha, {name: sha256}) from an INSTALLED_FROM.txt this tool wrote, or (None, {}) for any other shape."""
    try:
        lines = open(os.path.join(dest, RECORD), encoding="utf-8").read().splitlines()
    except OSError:
        return None, {}
    if not lines or not lines[0].startswith("installed from "):
        return None, {}
    sha = lines[0].split()[2]
    files = {}
    for l in lines[1:]:
        parts = l.split("  ", 1)
        if len(parts) == 2 and len(parts[0]) == 64:
            files[parts[1]] = parts[0]
    return sha, files


def _sha256(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def install(sha, by, dest=DEST, root=ROOT, top=None, now=None, python=sys.executable):
    """Returns (record lines, previous-copy path or None, open-set disposition). Raises InstallRefused."""
    if not by:
        raise InstallRefused("--by <session> is required: the record names who installed it")
    top = top or repo_top()
    sha = full_sha(top, sha)
    if os.path.exists(os.path.join(root, LOCK_NAME)):
        raise InstallRefused("%s exists: a run is in progress (or died holding it); install after it clears"
                             % os.path.join(root, LOCK_NAME))
    data = {f: blob(top, sha, "%s/%s" % (d, f)) for d, f in FROZEN}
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
    except Exception:
        shutil.rmtree(new, ignore_errors=True)
        raise
    if prev:
        os.replace(dest, prev)
    os.replace(new, dest)
    os.makedirs(root, exist_ok=True)
    seeded = subprocess.run([python, "-I", "-B", "-c",
                             "import sys; sys.path.insert(0, sys.argv[1]); import dt_archive_trigger as t\n"
                             "try:\n    t.seed_open(sys.argv[2]); print('seeded')\n"
                             "except FileExistsError:\n    print('kept')\n", dest, root], capture_output=True)
    disposition = seeded.stdout.decode("utf-8", "replace").strip()
    if seeded.returncode != 0 or disposition not in ("seeded", "kept"):
        raise InstallRefused("installed, but the capture open set could not be seeded: %s"
                             % seeded.stderr.decode("utf-8", "replace").strip()[-400:])
    return lines, prev, disposition


def verify(dest=DEST, top=None):
    """[problem, ...] - empty when the bin is exactly what its record says and the record is exactly the blobs."""
    sha, files = read_record(dest)
    if not sha:
        return ["%s is missing or not in install_bin.py's form" % os.path.join(dest, RECORD)]
    top = top or repo_top()
    problems = []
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
