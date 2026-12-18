#!/usr/bin/env python3
"""Replay the exact follow-up startup against one prepared scratch arm.

The operator supplies the sealed inputs, exact source tree, isolated unit and
external terminal/OOM witness. This runner neither captures nor deploys data.
It stops after reserve selection, before any provider or observation call.
"""

import argparse
from datetime import datetime
import errno
from hashlib import sha256
import inspect
import json
import logging
import os
from pathlib import Path
import socket
import sys
from textwrap import dedent
import time
from types import SimpleNamespace

from measure_followup_memory import EXPECT_MEMORY_MAX, Sampler, _cgroup, _cgroup_dir


class ReserveSelected(Exception):
    """Successful diagnostic stop before any reserve candidate is used."""


def sockets_are_local():
    with socket.socket(socket.AF_UNIX):
        pass
    for family in (socket.AF_INET, socket.AF_INET6):
        try:
            with socket.socket(family):
                return False
        except OSError as exc:
            if exc.errno not in (errno.EACCES, errno.EPERM, errno.EAFNOSUPPORT):
                raise
    return True


def insert_once(source, old, new):
    if source.count(old) != 1:
        raise RuntimeError("constructor marker anchor changed")
    return source.replace(old, new)


def mark_constructor(cls, mark):
    # Compile only the constructor from the pinned local Python source. Keep
    # every original statement and reject source shapes not reviewed here.
    method = cls.from_mints.__func__
    source = dedent(inspect.getsource(method))
    for_line = "    for m in mints:\n"
    source = insert_once(source, for_line, '    mark("tombstone-read:enter")\n' + for_line)
    sorts = [line for line in ("    keys.sort()\n", "    keys.sort(reverse=True)\n") if line in source]
    if len(sorts) != 1:
        raise RuntimeError("constructor sort anchor changed")
    source = insert_once(
        source, sorts[0], '    mark("tombstone-read:return")\n    mark("sort:enter")\n' +
        sorts[0] + '    mark("sort:return")\n    mark("pack:enter")\n',
    )
    source = insert_once(source, "    return ds\n", '    mark("pack:return")\n    return ds\n')
    scope = dict(method.__globals__, mark=mark)
    exec(compile(source, inspect.getfile(method), "exec"), scope)
    return scope[method.__name__]


def replay(now, mark):
    import follow_up
    import store

    started = time.monotonic()
    real_fold = follow_up.budget.fold_pending
    real_load = follow_up.load_state
    real_select = follow_up.heapq.nsmallest
    real_constructor = vars(store.DeadSet)["from_mints"]
    heapq = follow_up.heapq

    def fold(*args, **kwargs):
        mark("budget:enter")
        result = real_fold(*args, **kwargs)
        mark("budget:return", folded=result["folded"])
        return result

    def load(name, *args, **kwargs):
        if name != "last_seen":
            return real_load(name, *args, **kwargs)
        mark("last-seen:enter")
        result = real_load(name, *args, **kwargs)
        mark("last-seen:return", state_rows=len(result))
        return result

    def select(limit, entries):
        mark("reserve:enter")
        candidates = real_select(limit, entries)
        mark("reserve:return", entries=len(candidates), elapsed_s=round(time.monotonic() - started, 3))
        dead = store._DEAD_CACHE["set"]
        positions = sha256()
        for due_at, position, _ in candidates:
            positions.update(json.dumps([due_at, position]).encode("ascii") + b"\n")
        overflow = sha256()
        for mint in sorted(dead._extra):
            overflow.update(json.dumps(mint, ensure_ascii=True).encode("ascii") + b"\n")
        mark("membership", entries=len(dead), packed_bytes=dead.buffer_bytes(),
             packed_sha256=sha256(dead._buf).hexdigest(), overflow_sha256=overflow.hexdigest(),
             reserve_sha256=positions.hexdigest(), bad_lines=store.dead_set_status()["bad_lines"])
        raise ReserveSelected

    store.DeadSet.from_mints = mark_constructor(store.DeadSet, mark)
    follow_up.budget.fold_pending = fold
    follow_up.load_state = load
    follow_up.heapq = SimpleNamespace(nsmallest=select)
    try:
        follow_up.run_hour(now)
    except ReserveSelected:
        # run_hour has unwound its scratch lock here.
        mark("stop-before-due")
        return
    finally:
        follow_up.heapq = heapq
        follow_up.load_state = real_load
        follow_up.budget.fold_pending = real_fold
        store.DeadSet.from_mints = real_constructor
    raise RuntimeError("startup returned without reserve selection")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scratch", type=Path, required=True)
    parser.add_argument("--now", type=datetime.fromisoformat, required=True)
    args = parser.parse_args()
    if sys.platform != "linux":
        parser.error("this replay requires the isolated Linux launcher")
    scratch = args.scratch.resolve(strict=True)
    replay_root = Path("/var/lib/token-watch-p10-replay")
    if (args.now.utcoffset() is None or os.geteuid() == 0
            or scratch == replay_root or not scratch.is_relative_to(replay_root)
            or scratch.stat().st_uid != os.geteuid() or scratch.stat().st_mode & 0o077):
        parser.error("use an offset-aware clock and a private, non-root scratch arm on the replay path")
    cgroup = _cgroup_dir(None)
    if _cgroup(cgroup)["memory_max"] != str(EXPECT_MEMORY_MAX):
        parser.error("replay requires its own 512 MiB Linux cgroup")
    if any(os.access(path, os.R_OK | os.X_OK) for path in ("/var/lib/token-watch", "/etc/token-watch")):
        parser.error("mask the live store and credentials in the replay namespace")
    inputs = [scratch / name for name in ("state", "dead", "due")]
    if any(path.is_symlink() or any(child.is_symlink() for child in path.iterdir()) for path in inputs):
        parser.error("scratch inputs must not be symlinks")
    if not sockets_are_local():
        parser.error("replay requires the local-only socket fence")

    os.umask(0o077)
    os.environ["TOKEN_WATCH_ROOT"] = str(scratch)
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    logging.disable(logging.CRITICAL)
    sampler = Sampler(str(scratch / "startup.jsonl"), cgroup, 0.5)
    sampler.start()
    try:
        replay(args.now, sampler.mark)
    except Exception as exc:
        sampler.mark("refused", error=type(exc).__name__)
        return 2
    finally:
        sampler.close()
    return 2 if sampler.thread_error else 0


if __name__ == "__main__":
    sys.exit(main())
