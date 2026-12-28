#!/usr/bin/env python3
"""Replay the exact follow-up startup against one prepared scratch arm.

The operator supplies the sealed inputs, exact source tree, isolated unit and
external terminal/OOM witness. This runner neither captures nor deploys data.
It stops after reserve selection, before any provider or observation call.
"""

import argparse
from datetime import datetime, timezone
import errno
from hashlib import file_digest, sha256
import inspect
import json
import logging
import os
from pathlib import Path
import re
import signal
import socket
import sys
from textwrap import dedent
import time
from types import SimpleNamespace

from measure_followup_memory import EXPECT_MEMORY_MAX, Sampler, _cgroup, _cgroup_dir


STARTUP_MARKS = (
    "budget:enter", "budget:return", "budget:state", "last-seen:enter", "last-seen:return",
    "tombstone-read:enter", "tombstone-read:return", "sort:enter", "sort:return",
    "pack:enter", "pack:return", "reserve:enter", "reserve:return",
    "membership", "stop-before-due",
)
REQUIRED_INPUTS = {"state/last_seen.json", "dead/dead.jsonl"}
OPTIONAL_STATE = {"budget", "inclusion", "closed_months", "journal_cursors", "follow_up_cursor"}
INPUT_DIRS = ("state", "dead", "due")
EVIDENCE_COUNTERS = {
    "stat": ("anon", "file", "shmem", "slab_unreclaimable", "kernel_stack", "pagetables", "pgscan", "pgsteal"),
    "events": ("max", "oom", "oom_kill"),
    "pressure": ("some", "full"),
}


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


def fold_state_hashes(state_dir):
    hashes = {}
    for name in ("budget", "inclusion", "closed_months", "journal_cursors", "follow_up_cursor"):
        try:
            with (Path(state_dir) / f"{name}.json").open("rb") as source:
                hashes[name] = file_digest(source, "sha256").hexdigest()
        except FileNotFoundError:
            hashes[name] = None
    return hashes


def validate_manifest(scratch, manifest, digest, now):
    """Bind the runner to the arm inventory. The launcher verifies large file hashes outside the timed arm."""
    import follow_up
    import store

    with manifest.open("rb") as source:
        contents = source.read(65537)
    if len(contents) > 65536 or sha256(contents).hexdigest() != digest:
        raise ValueError("the sealed manifest length or SHA-256 does not match")
    receipt = json.loads(contents)
    if receipt["utc"] != now.isoformat():
        raise ValueError("the sealed manifest clock does not match the UTC replay clock")

    # Use the production selectors for the due buckets and the older hot
    # journals. An absent selected bucket is explicit in the manifest.
    expected = REQUIRED_INPUTS | {f"state/{name}.json" for name in OPTIONAL_STATE}
    journals = [follow_up.budget.journal_path(now)]
    journals.extend(f"{store.STATE_DIR}/{store.JOURNAL_PREFIX}{month}{store.JOURNAL_SUFFIX}"
                    for month in store.closed_journal_months(now))
    buckets = [store.due_path(hour) for hour in follow_up._buckets_to_read(now)]
    expected.update(Path(path).relative_to(scratch).as_posix() for path in journals + buckets)
    files = receipt["files"]
    if not isinstance(files, dict) or set(files) != expected:
        raise ValueError("the sealed manifest does not match the selected startup inputs")
    present = {name for name, record in files.items() if record is not None}
    actual = {path.relative_to(scratch).as_posix() for directory in INPUT_DIRS
              for path in (scratch / directory).iterdir()}
    if present != actual or not REQUIRED_INPUTS <= present:
        raise ValueError("the scratch inputs do not match the manifest presence records")
    for name in sorted(present):
        path = scratch / name
        record = files[name]
        if (path.is_symlink() or not path.is_file() or not os.access(path, os.R_OK)
                or path.stat().st_size != record["bytes"]
                or not re.fullmatch(r"[a-f0-9]{64}", record["sha256"])):
            raise ValueError("a scratch file does not match its sealed input metadata")


def replay(now, emit):
    import follow_up
    import store

    if now.utcoffset() is None:
        raise ValueError("the pinned startup clock must include an offset")
    now = now.astimezone(timezone.utc)
    remaining = iter(STARTUP_MARKS)

    def mark(stage, **fields):
        expected = next(remaining, None)
        if stage != expected:
            raise RuntimeError(f"startup marker {stage} arrived before {expected}")
        emit(stage, **fields)

    started = time.monotonic()
    real_fold = follow_up.budget.fold_pending
    real_load = follow_up.load_state
    real_select = follow_up.heapq.nsmallest
    real_constructor = vars(store.DeadSet)["from_mints"]
    heapq = follow_up.heapq

    def fold(*args, **kwargs):
        mark("budget:enter")
        result = real_fold(*args, **kwargs)
        mark("budget:return", folded=result["folded"], offset=result["offset"],
             bad_lines=result["bad_lines"], anomaly=bool(result["anomaly"]))
        mark("budget:state", sha256=fold_state_hashes(store.STATE_DIR))
        return result

    def load(name, *args, **kwargs):
        if name != "last_seen":
            return real_load(name, *args, **kwargs)
        mark("last-seen:enter")
        if not Path(store.state_path(name)).is_file():
            raise FileNotFoundError("sealed last-seen file is missing")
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


def validate_evidence(path):
    """Require a complete receipt before claiming the replay finished."""
    with path.open(encoding="utf-8") as evidence:
        validate_evidence_rows(evidence)


def validate_evidence_rows(evidence):
    marks = []
    ended = False
    for seq, line in enumerate(evidence, start=1):
        row = json.loads(line)
        if not isinstance(row, dict):
            raise ValueError(f"invalid sampler object at row {seq}")
        kind = row.get("kind")
        if not line.endswith("\n") or ended or row.get("seq") != seq or (kind == "start") != (seq == 1):
            raise ValueError(f"invalid sampler sequence at row {seq}")
        required = [row.get(key) for key in ("memory_current", "memory_peak")]
        for group, keys in EVIDENCE_COUNTERS.items():
            counters = row.get(group)
            if not isinstance(counters, dict):
                raise ValueError(f"missing or invalid {group} counters at row {seq}")
            required.extend(counters.get(key) for key in keys)
        if kind == "mark":
            marks.append(row.get("stage"))
            required.append(row.get("ru_maxrss_kib"))
        if any(type(value) is not int or value < 0 for value in required):
            raise ValueError(f"missing or invalid memory counters at row {seq}")
        if kind == "mark" and row["ru_maxrss_kib"] == 0:
            raise ValueError(f"missing process RSS high-water at row {seq}")
        if kind == "end":
            if (row.get("joined") is not True or row.get("thread_alive") is not True
                    or row.get("thread_error", "missing") is not None):
                raise ValueError("sampler failed to run through a clean stop")
            ended = True
        elif kind not in ("start", "sample", "mark"):
            raise ValueError(f"unknown sampler event at row {seq}")
    if not ended or tuple(marks) != STARTUP_MARKS:
        raise ValueError("incomplete startup receipt")


def sampled_replay(now, scratch, cgroup):
    path = scratch / "startup.jsonl"
    sampler = Sampler(str(path), cgroup, 0.5)
    sampler.start()
    try:
        replay(now, sampler.mark)
    except Exception as exc:
        sampler.mark("refused", error=type(exc).__name__)
        return 2
    finally:
        sampler.close()
    try:
        validate_evidence(path)
    except (OSError, ValueError) as exc:
        print(f"startup replay refused: {exc}", file=sys.stderr)
        return 2
    return 0


def park_for_witness(stage):
    # The detached watcher must see both this marker and the stopped PID
    # before reading the process. The unit's outer timeout owns teardown.
    print(f"p10-witness {stage}", flush=True)
    signal.raise_signal(signal.SIGSTOP)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scratch", type=Path, required=True)
    parser.add_argument("--now", type=datetime.fromisoformat, required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--manifest-sha256", required=True)
    parser.add_argument("--park-for-witness", action="store_true",
                        help="require an outside launcher to release start and terminal barriers")
    args = parser.parse_args()
    if sys.platform != "linux":
        parser.error("this replay requires the isolated Linux launcher")
    scratch = args.scratch.resolve(strict=True)
    replay_root = Path("/var/lib/token-watch-p10-replay")
    manifest = args.manifest.resolve(strict=True)
    if args.manifest.is_symlink() or not manifest.is_relative_to(replay_root) or not manifest.is_file():
        parser.error("use the private replay manifest")
    if (args.now.utcoffset() is None or os.geteuid() == 0
            or scratch == replay_root or not scratch.is_relative_to(replay_root)
            or scratch.stat().st_uid != os.geteuid() or scratch.stat().st_mode & 0o077):
        parser.error("use an offset-aware clock and a private, non-root scratch arm on the replay path")
    cgroup = _cgroup_dir(None)
    if _cgroup(cgroup)["memory_max"] != str(EXPECT_MEMORY_MAX):
        parser.error("replay requires its own 512 MiB Linux cgroup")
    live_inputs = (
        "/var/lib/token-watch/state/last_seen.json",
        "/var/lib/token-watch/dead/dead.jsonl",
        "/etc/token-watch/helius.env",
    )
    if any(os.access(path, os.R_OK, effective_ids=True) for path in live_inputs):
        parser.error("mask the live store and credentials in the replay namespace")
    if any((scratch / name).is_symlink() for name in INPUT_DIRS):
        parser.error("scratch input directories must not be symlinks")
    if not sockets_are_local():
        parser.error("replay requires the local-only socket fence")
    if args.park_for_witness and not re.fullmatch("[0-9a-f]{32}", os.environ.get("INVOCATION_ID", "")):
        parser.error("witness barriers require a supervised systemd invocation")

    os.umask(0o077)
    os.environ["TOKEN_WATCH_ROOT"] = str(scratch)
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    logging.disable(logging.CRITICAL)
    now = args.now.astimezone(timezone.utc)
    validate_manifest(scratch, manifest, args.manifest_sha256, now)
    if args.park_for_witness:
        park_for_witness("ready")
    result = sampled_replay(now, scratch, cgroup)
    if args.park_for_witness and result == 0:
        park_for_witness("terminal")
    return result


if __name__ == "__main__":
    sys.exit(main())
