#!/usr/bin/env python3
"""dt_runlock — B-CONVERSATION-INDEX Step 6 (plan C-2, C-8; C-38 ruling 1585625920075726902): the archive's run lock,
and only the lock. A LEAF: it imports no first-party module, so anything may import it without pulling the archive
stack into its closure (a fence asserts that). The predicate for layer (c) lives beside `Redactor` in dt_transcript.

    <root>/.run.lock   "<pid> <utc>\\n", created with O_CREAT|O_EXCL; never broken by the writer (a stale lock is a
                       human's: read the pid and stamp, confirm no run is alive, then delete it)

`utc()` is the ONE copy of the stamp format: the lock's second field, RUNS.log and `last_success` all read it.
"""
import os
import time

LOCK_NAME = ".run.lock"
STAMP = "%Y-%m-%dT%H:%M:%SZ"


def utc(t=None):
    return time.strftime(STAMP, time.gmtime(time.time() if t is None else t))


def take_lock(root):
    """True if this process now holds the run lock; False if another holds it. Raises on any other failure."""
    os.makedirs(root, exist_ok=True)
    try:
        fd = os.open(os.path.join(root, LOCK_NAME), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        return False
    with os.fdopen(fd, "w") as fh:
        fh.write("%d %s\n" % (os.getpid(), utc()))
    return True


def drop_lock(root):
    try:
        os.remove(os.path.join(root, LOCK_NAME))
    except FileNotFoundError:
        pass


def holds_run_lock(root):
    """True only when <root>/.run.lock names THIS process (C-8). Every other state is False, fail-closed: a missing
    file, an empty one (the window between O_EXCL create and the write), a first field that is not an integer, any
    OSError. The compare is int to int, so a `str == int` slip cannot refuse every night silently."""
    try:
        with open(os.path.join(root, LOCK_NAME), encoding="utf-8") as fh:
            first = fh.read().split()
    except OSError:
        return False
    if not first:
        return False
    try:
        return int(first[0]) == os.getpid()
    except ValueError:
        return False
