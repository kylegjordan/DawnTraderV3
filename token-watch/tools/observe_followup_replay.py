#!/usr/bin/env python3
"""Observe and release the two barriers of one reviewed P10 scratch invocation.

Run only after the launcher attests mounted inputs and isolation on the parked
process. This observer neither starts a unit nor changes live configuration.
It records the terminal barrier; the launcher adds the independent unit exit.
"""

import argparse
from hashlib import file_digest
import json
import os
from pathlib import Path
import re
import select
import signal
import stat
import subprocess
import sys
import time

from grade_followup_replay_coverage import P10_STARTUP_MS, process_identity
from read_followup_replay_witness import (
    ProcessNotParked, SHORT_KILL_UNIT_PATTERN, UNIT_PATTERN, read_witness,
)


READY = b"p10-witness ready\n"
TERMINAL = b"p10-witness terminal\n"


def clock_pair():
    return {"epoch_ms": time.time_ns() // 1_000_000, "monotonic_ns": time.monotonic_ns()}


def open_regular(path):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    source = os.fdopen(fd, "rb")
    if not stat.S_ISREG(os.fstat(fd).st_mode):
        source.close()
        raise ValueError(f"not a regular evidence file: {path.name}")
    return source


def emit_record(path, record):
    with path.open("x", encoding="utf-8", newline="\n") as output:
        json.dump(record, output, sort_keys=True)
        output.write("\n")
        output.flush()
        os.fsync(output.fileno())


def startup_marker(log):
    if log.read(len(READY) + 1) != READY:
        raise ValueError("unit output does not contain only the initial ready marker")


def await_terminal_marker(log, pidfd, launch_ns):
    poll = select.poll()
    poll.register(pidfd, select.POLLIN)
    buffer = bytearray()
    deadline = launch_ns + P10_STARTUP_MS * 1_000_000
    while time.monotonic_ns() <= deadline:
        buffer.extend(log.read(len(TERMINAL) + 1 - len(buffer)))
        if bytes(buffer) == TERMINAL:
            return clock_pair()
        if not TERMINAL.startswith(buffer):
            raise ValueError("unexpected unit output before the terminal barrier")
        if poll.poll(10):
            raise ValueError("replay exited before the independent terminal barrier")
    raise ValueError("replay did not reach a terminal barrier within the startup limit")


def receipt_identity(path):
    with open_regular(path) as source:
        before = os.fstat(source.fileno())
        digest = file_digest(source, "sha256").hexdigest()
        after = os.fstat(source.fileno())
        if (before.st_size, before.st_mtime_ns, before.st_ctime_ns) != (
                after.st_size, after.st_mtime_ns, after.st_ctime_ns):
            raise ValueError("startup receipt changed while hashing")
        return dict(receipt_dev=after.st_dev, receipt_inode=after.st_ino,
                    receipt_size=after.st_size, receipt_sha256=digest)


def terminal_witness(read_args, launch_ns):
    deadline = launch_ns + P10_STARTUP_MS * 1_000_000
    while time.monotonic_ns() <= deadline:
        try:
            return read_witness(*read_args)
        except ProcessNotParked:
            time.sleep(0.01)
    raise ValueError("terminal marker did not lead to a stopped process before cutoff")


def observe(args):
    unit_pattern = SHORT_KILL_UNIT_PATTERN if args.synthetic_short_kill else UNIT_PATTERN
    if not re.fullmatch(unit_pattern, args.unit):
        raise ValueError("unit name does not match the selected observation mode")
    read_args = (args.unit, args.invocation, args.pid)
    with args.parked_witness.open(encoding="utf-8") as source:
        attested = json.load(source)
    if not isinstance(attested, dict):
        raise ValueError("invalid start witness object")
    expected = process_identity(attested)
    launch = read_witness(*read_args)
    if process_identity(launch) != expected or launch["oom"] or launch["oom_kill"]:
        raise ValueError("parked process no longer matches the cleared start witness")
    if args.receipt.exists():
        raise ValueError("scratch already has a startup receipt")

    # Keep one kernel reference to the same process through both releases.
    pidfd = os.pidfd_open(args.pid)
    try:
        with open_regular(args.unit_output) as log:
            startup_marker(log)
            if process_identity(read_witness(*read_args)) != expected:
                raise ValueError("the process changed while opening its pidfd")
            launch.update(clock_pair())
            signal.pidfd_send_signal(pidfd, signal.SIGCONT)
            terminal_clock = await_terminal_marker(log, pidfd, launch["monotonic_ns"])
            terminal = terminal_witness(read_args, launch["monotonic_ns"])
            if process_identity(terminal) != expected:
                raise ValueError("terminal barrier belongs to a different process")
            if terminal["oom"] or terminal["oom_kill"]:
                raise ValueError("the isolated unit recorded an OOM event")
            receipt = receipt_identity(args.receipt)
            if read_witness(*read_args) != terminal:
                raise ValueError("the process or its counters changed while hashing the terminal receipt")
            emit_record(args.launch, launch)
            emit_record(args.terminal_barrier, {**terminal, **terminal_clock, **receipt})
            if args.synthetic_short_kill:
                if read_witness(*read_args) != terminal:
                    raise ValueError("the synthetic child changed after the terminal receipt was sealed")
                signal.pidfd_send_signal(pidfd, signal.SIGKILL)
            else:
                signal.pidfd_send_signal(pidfd, signal.SIGCONT)
    finally:
        os.close(pidfd)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unit", required=True)
    parser.add_argument("--invocation", required=True)
    parser.add_argument("--pid", required=True, type=int)
    parser.add_argument("--synthetic-short-kill", action="store_true",
                        help="kill the dedicated synthetic control while parked after the terminal receipt")
    for path in ("parked-witness", "unit-output", "receipt", "launch", "terminal-barrier"):
        parser.add_argument(f"--{path}", required=True, type=Path)
    args = parser.parse_args(argv)
    if sys.platform != "linux" or not hasattr(os, "pidfd_open") or not hasattr(signal, "pidfd_send_signal"):
        parser.error("the observer requires Linux pidfd support")
    if args.launch.exists() or args.terminal_barrier.exists():
        parser.error("use fresh private witness files")
    os.umask(0o077)
    try:
        observe(args)
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        print(f"replay observer refused: {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
