#!/usr/bin/env python3
"""Read an independently parked P10 replay process. This tool sends no signals.

Capture once at each barrier. The outside launcher records the release/arrival
clocks, binds the receipt and acquires the final systemd and kernel outcomes.
"""

import argparse
import json
from pathlib import Path
import re
import subprocess
import sys


UNIT_PATTERN = r"token-watch-p10-replay-[0-9a-f]{16}\.service"
SHORT_KILL_UNIT_PATTERN = r"token-watch-p10-replay-short-kill-[0-9a-f]{16}\.service"
PROC = Path("/proc")
CGROUP_ROOT = Path("/sys/fs/cgroup")
BOOT_ID = PROC / "sys/kernel/random/boot_id"


class ProcessNotParked(ValueError):
    """The process is visible and has not entered its barrier."""


def unit_properties(unit):
    result = subprocess.run(
        ["systemctl", "show", "--property=MainPID,InvocationID,ControlGroup", unit],
        check=True, stdout=subprocess.PIPE, text=True, timeout=5,
    )
    properties = dict(line.split("=", 1) for line in result.stdout.splitlines())
    invocation = properties.get("InvocationID", "")
    pid = int(properties.get("MainPID", "0"))
    cgroup = properties.get("ControlGroup", "")
    if pid <= 1 or cgroup != f"/system.slice/{unit}" or not re.fullmatch("[0-9a-f]{32}", invocation):
        raise ValueError("unit has no verifiable main process and dedicated cgroup")
    return pid, invocation, cgroup


def invocation_identity(unit):
    if not re.fullmatch(f"(?:{UNIT_PATTERN}|{SHORT_KILL_UNIT_PATTERN})", unit):
        raise ValueError("expected a dedicated P10 replay unit")
    return unit_properties(unit)


def fields_from_proc_stat(raw, pid):
    identity, delimiter, fields = raw.rpartition(") ")
    fields = fields.split()
    if not delimiter or not identity.startswith(f"{pid} (") or len(fields) <= 19:
        raise ValueError("cannot read the process start identity")
    if fields[0] != "T":
        raise ProcessNotParked("replay process is not parked at a witness barrier")
    ticks = int(fields[19])  # Field 22, counting after pid and the parenthesized comm.
    if ticks <= 0:
        raise ValueError("invalid process start ticks")
    return ticks


def replay_cgroup(process):
    lines = process.joinpath("cgroup").read_text(encoding="utf-8").splitlines()
    paths = [line.removeprefix("0::") for line in lines if line.startswith("0::")]
    if len(paths) != 1:
        raise ValueError("missing or ambiguous unified cgroup membership")
    return paths[0]


def read_witness(unit, invocation, expected_pid):
    pid, live_invocation, cgroup = invocation_identity(unit)
    if pid != expected_pid or invocation != live_invocation:
        raise ValueError("current service does not match the expected replay invocation")

    process = PROC / str(pid)
    start_ticks = fields_from_proc_stat(process.joinpath("stat").read_text(encoding="utf-8"), pid)
    directory = CGROUP_ROOT / cgroup.removeprefix("/")
    inode = directory.stat().st_ino
    memory = dict(line.split() for line in directory.joinpath("memory.events.local").read_text().splitlines())
    rss = re.search(r"^VmHWM:[ \t]+([1-9][0-9]*) kB$", process.joinpath("status").read_text(), re.MULTILINE)
    if rss is None:
        raise ValueError("missing process RSS high-water")
    boot_id = BOOT_ID.read_text().strip().replace("-", "")
    if not re.fullmatch("[0-9a-f]{32}", boot_id):
        raise ValueError("invalid boot ID")

    if (replay_cgroup(process) != cgroup
            or fields_from_proc_stat(process.joinpath("stat").read_text(encoding="utf-8"), pid) != start_ticks
            or directory.stat().st_ino != inode
            or unit_properties(unit) != (pid, live_invocation, cgroup)):
        raise ValueError("replay process identity changed during the read")

    return dict(boot_id=boot_id, invocation_id=invocation, pid=pid, start_ticks=start_ticks,
                cgroup=cgroup, cgroup_inode=inode, rss_kib=int(rss[1]),
                oom=int(memory["oom"]), oom_kill=int(memory["oom_kill"]))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unit", required=True)
    parser.add_argument("--invocation", required=True)
    parser.add_argument("--pid", required=True, type=int)
    args = parser.parse_args(argv)
    if sys.platform != "linux":
        parser.error("the witness must read the real isolated Linux process")
    try:
        receipt = read_witness(args.unit, args.invocation, args.pid)
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        print(f"witness refused: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(receipt, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
