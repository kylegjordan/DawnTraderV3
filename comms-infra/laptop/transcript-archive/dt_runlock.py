#!/usr/bin/env python3
"""dt_runlock — B-CONVERSATION-INDEX Step 6 (plan C-2, C-8; C-38 ruling 1585625920075726902): the archive's run lock,
and only the lock. A LEAF: it imports no first-party module, so anything may import it without pulling the archive
stack into its closure (a fence asserts that). The predicate for layer (c) lives beside `Redactor` in dt_transcript.

    <root>/.run.lock   "<pid> <utc> <token>\\n", created with O_CREAT|O_EXCL; never broken by the writer (a stale lock
                       is a human's: read the pid and stamp, confirm no run is alive, then delete it)

HELD IS EXACT (Step 4 Part 1 ruling (b), 1586463677035319498): `take_lock` remembers the exact bytes it wrote, keyed
by the root, and `holds_run_lock` is True only when the file holds those bytes now. So a stale lock naming a reused pid
is not held, and a lock that was deleted and re-taken by another run mid-run is not held either. The token is random
and in-process only: it needs no /proc, so the module stays cross-platform. Every importer reaches one module object
(they all import it by the name `dt_runlock`), so the memory is shared across both doors, and the root is keyed by
its realpath so every spelling of one folder is one entry. test_dt_archive_run's one-module, one-spelling fence pins
both (Langston piece A condition 1).
`drop_lock` removes only a lock this process holds, so a run that lost its lock never deletes the next run's.

`utc()` is the ONE copy of the stamp format: the lock's second field, RUNS.log and `last_success` all read it.
"""
import hashlib
import os
import time
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

LOCK_NAME = ".run.lock"
STAMP = "%Y-%m-%dT%H:%M:%SZ"
_HELD = {}   # normalised root -> the exact bytes take_lock wrote there


def _key(root):
    """One key per real folder (Langston piece A condition 1): realpath, so a junction, symlink or re-junctioned
    spelling of the same root finds the same entry; normcase for Windows."""
    return os.path.normcase(os.path.realpath(root))


def utc(t=None):
    return time.strftime(STAMP, time.gmtime(time.time() if t is None else t))


def take_lock(root):
    """True if this process now holds the run lock; False if another holds it. Raises on any other failure."""
    os.makedirs(root, exist_ok=True)
    try:
        fd = os.open(os.path.join(root, LOCK_NAME), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        return False
    body = ("%d %s %s\n" % (os.getpid(), utc(), os.urandom(8).hex())).encode("ascii")
    _HELD[_key(root)] = body
    with os.fdopen(fd, "wb") as fh:
        fh.write(body)
    return True


def drop_lock(root):
    """Remove the lock only if this process holds it; forget it either way."""
    held = holds_run_lock(root)
    _HELD.pop(_key(root), None)
    if not held:
        return
    try:
        os.remove(os.path.join(root, LOCK_NAME))
    except FileNotFoundError:
        pass


def holds_run_lock(root):
    """True only when <root>/.run.lock holds exactly the bytes this process's take_lock wrote there (C-8, ruling (b)).
    Every other state is False, fail-closed: no take_lock in this process, a missing file, an empty one (the window
    between O_EXCL create and the write), another run's lock, a stale lock naming this pid, any OSError."""
    want = _HELD.get(_key(root))
    if not want:
        return False
    try:
        with open(os.path.join(root, LOCK_NAME), "rb") as fh:
            have = fh.read()
    except OSError:
        return False
    return have == want
