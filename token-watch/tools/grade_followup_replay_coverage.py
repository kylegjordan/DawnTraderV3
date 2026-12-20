#!/usr/bin/env python3
"""Grade sampling coverage in a sealed, completed startup replay receipt.

Run outside the measured process. Candidate mode joins a launch record and
an independent terminal record to the exact R3 receipt. The launcher still
owns the authenticity of those records, isolation and source custody.
"""

import argparse
from decimal import Decimal
from hashlib import sha256
from io import BytesIO, TextIOWrapper
import json
import os
from pathlib import Path
import re
import stat
import sys


P10_HEADROOM_BYTES = 256 * 1024 * 1024
P10_STARTUP_MS = 120_000
P10_MAX_GAP_MS = 2_000
NS_PER_MS = 1_000_000
UNRECLAIMABLE_STAT_FIELDS = ("anon", "slab_unreclaimable", "kernel_stack", "pagetables")
PROCESS_FIELDS = ("boot_id", "invocation_id", "pid", "start_ticks", "cgroup", "cgroup_inode")


def timestamp_ms(row, line_number):
    value = row.get("t")
    if type(value) not in (int, Decimal) or not Decimal(value).is_finite() or value < 0:
        raise ValueError(f"missing or invalid timestamp on row {line_number}")
    millis = Decimal(value) * 1000
    if millis != millis.to_integral_value():
        raise ValueError(f"timestamp exceeds millisecond precision on row {line_number}")
    return int(millis)


def nonnegative_int(value, label):
    if type(value) is not int or value < 0:
        raise ValueError(f"missing or invalid {label}")
    return value


def monotonic_stamp(row, line_number):
    return nonnegative_int(row.get("monotonic_ns"), f"monotonic timestamp on row {line_number}")


def counters_complete(row, line_number):
    return nonnegative_int(row.get("counters_complete_ns"), f"counter-read completion on row {line_number}")


def summarize_coverage(receipt, launch, stop, *, read_stamp=timestamp_ms, read_completion=None, ticks_per_ms=1):
    start = end = None
    samples = []
    for line_number, line in enumerate(receipt, start=1):
        row = json.loads(line, parse_float=Decimal)
        if not isinstance(row, dict) or end is not None:
            raise ValueError(f"unexpected receipt row {line_number}")
        kind = row.get("kind")
        stamp = read_stamp(row, line_number)
        complete = read_completion(row, line_number) if read_completion is not None else stamp
        if complete < stamp:
            raise ValueError(f"counter-read completion preceded its start on row {line_number}")
        if read_completion is not None and not launch <= stamp <= complete <= stop:
            raise ValueError(f"counter read lies outside the witnessed process interval on row {line_number}")
        if line_number == 1:
            if kind != "start":
                raise ValueError("capture must begin with a start row")
            start = (stamp, complete)
        elif kind == "sample":
            if samples and (stamp <= samples[-1][0] or stamp < samples[-1][1]):
                raise ValueError(f"periodic timestamps did not advance on row {line_number}")
            samples.append((stamp, complete))
        elif kind == "end":
            end = (stamp, complete)
        elif kind != "mark":
            raise ValueError(f"unexpected receipt row {line_number}")
    if start is None or end is None or launch == stop:
        raise ValueError("sampler timestamps must fit within the witnessed process interval")
    if not 0 <= launch <= start[0] <= start[1] <= end[0] <= end[1] <= stop:
        raise ValueError("sampler timestamps must fit within the witnessed process interval")

    # Keep marks out of the denominator. The one periodic writer provides
    # the sequence, so reversed timestamps are evidence of a clock problem.
    if samples and (samples[0][0] < start[1] or samples[-1][1] > end[0]):
        raise ValueError("periodic sample lies outside the capture interval")
    # Each counter is read somewhere inside its sample's bracket. Use the
    # earliest prior read and latest subsequent read to bound the real gap.
    earliest = [launch, *(begin for begin, _ in samples)]
    latest = [*(complete for _, complete in samples), stop]
    gaps = [(right - left + ticks_per_ms - 1) // ticks_per_ms for left, right in zip(earliest, latest)]
    return {
        "elapsed_ms": (stop - launch + ticks_per_ms - 1) // ticks_per_ms,
        "sample_count": len(samples),
        "launch_gap_ms": gaps[0],
        "stop_gap_ms": gaps[-1],
        "longest_gap_ms": max(gaps),
    }


def summarize_candidate_resources(receipt, launch_ns, stop_ns, terminal_rss_kib):
    """Grade the resource bounds of one complete candidate capture."""
    lines = list(receipt)
    coverage = summarize_coverage(
        lines, launch_ns, stop_ns,
        read_stamp=monotonic_stamp, read_completion=counters_complete, ticks_per_ms=NS_PER_MS,
    )
    charges = []
    mark_rss = []
    for line_number, line in enumerate(lines, start=1):
        row = json.loads(line)
        stat = row.get("stat")
        if not isinstance(stat, dict):
            raise ValueError(f"missing memory.stat on row {line_number}")
        events = row.get("events")
        if not isinstance(events, dict):
            raise ValueError(f"missing memory.events on row {line_number}")
        for name in ("oom", "oom_kill"):
            if nonnegative_int(events.get(name), f"memory.events {name} on row {line_number}") != 0:
                raise ValueError(f"sampled cgroup recorded {name} on row {line_number}")
        charges.append(sum(nonnegative_int(stat.get(field), f"memory.stat {field} on row {line_number}")
                           for field in UNRECLAIMABLE_STAT_FIELDS))
        if row["kind"] == "mark":
            mark_rss.append(nonnegative_int(row.get("ru_maxrss_kib"), f"RSS on row {line_number}"))

    terminal_rss_kib = nonnegative_int(terminal_rss_kib, "independent terminal RSS")
    if not mark_rss or min(mark_rss) == 0 or terminal_rss_kib < max(mark_rss):
        raise ValueError("missing or inconsistent process RSS high-water")

    charge_bytes = max(charges)
    rss_bytes = terminal_rss_kib * 1024
    return {
        **coverage,
        "sampled_unreclaimable_peak_bytes": charge_bytes,
        "terminal_rss_peak_bytes": rss_bytes,
        "headroom_limit_bytes": P10_HEADROOM_BYTES,
        "startup_limit_ms": P10_STARTUP_MS,
        "max_gap_ms": P10_MAX_GAP_MS,
        "adequate": (coverage["longest_gap_ms"] <= P10_MAX_GAP_MS
                     and coverage["elapsed_ms"] <= P10_STARTUP_MS
                     and charge_bytes < P10_HEADROOM_BYTES
                     and rss_bytes < P10_HEADROOM_BYTES),
    }


def load_witness(path):
    with path.open(encoding="utf-8") as source:
        witness = json.load(source)
    if not isinstance(witness, dict):
        raise ValueError(f"invalid witness object at {path.name}")
    return witness


def process_identity(record):
    for field in ("pid", "start_ticks", "cgroup_inode"):
        if nonnegative_int(record.get(field), field) == 0:
            raise ValueError(f"nonpositive {field}")
    for field in ("boot_id", "invocation_id"):
        if not isinstance(record.get(field), str) or not re.fullmatch("[0-9a-f]{32}", record[field]):
            raise ValueError(f"invalid {field}")
    cgroup = record.get("cgroup")
    if not isinstance(cgroup, str) or not cgroup.startswith("/") or cgroup == "/":
        raise ValueError("missing dedicated cgroup")
    return tuple(record[field] for field in PROCESS_FIELDS)


def read_candidate_receipt(path, terminal):
    with path.open("rb") as receipt:
        opened = os.fstat(receipt.fileno())
        if (not stat.S_ISREG(opened.st_mode)
                or nonnegative_int(terminal.get("receipt_dev"), "receipt device") != opened.st_dev
                or nonnegative_int(terminal.get("receipt_inode"), "receipt inode") != opened.st_ino
                or nonnegative_int(terminal.get("receipt_size"), "receipt size") != opened.st_size):
            raise ValueError("terminal witness names a different receipt object")
        blob = receipt.read(opened.st_size + 1)
        if len(blob) != opened.st_size or terminal.get("receipt_sha256") != sha256(blob).hexdigest():
            raise ValueError("terminal witness does not bind these receipt bytes")
        return blob


def bind_unit_exit(terminal, wait_log, outcome):
    if process_identity(outcome) != process_identity(terminal):
        raise ValueError("unit outcome names a different process")
    outcome_ns = nonnegative_int(outcome.get("monotonic_ns"), "reaped monotonic clock")
    if outcome_ns <= nonnegative_int(terminal.get("monotonic_ns"), "terminal monotonic clock"):
        raise ValueError("unit outcome was not recorded after the terminal barrier")
    if (outcome.get("result") != "success"
            or nonnegative_int(outcome.get("exit_code"), "main exit code") != 0
            or nonnegative_int(outcome.get("wait_exit_code"), "systemd-run exit code") != 0):
        raise ValueError("reaped unit outcome does not establish a successful exit")
    for name in ("oom", "oom_kill"):
        if nonnegative_int(outcome.get(name), f"reaped {name}") != 0:
            raise ValueError(f"cgroup recorded {name} through process exit")

    unit = terminal["cgroup"].rpartition("/")[2]
    lines = wait_log.splitlines()
    unit_line = [line for line in lines if line.startswith("Running as unit: ")]
    result_line = [line for line in lines if line.startswith("Finished with result: ")]
    status_line = [line for line in lines if line.startswith("Main processes terminated with: ")]
    expected_unit = f"Running as unit: {unit}"
    expected_invocation = f"{expected_unit}; invocation ID: {terminal['invocation_id']}"
    success_status = ("Main processes terminated with: code=exited/status=0",
                      "Main processes terminated with: code=exited, status=0/SUCCESS")
    if (unit_line not in ([expected_unit], [expected_invocation])
            or result_line != ["Finished with result: success"]
            or len(status_line) != 1 or status_line[0] not in success_status):
        raise ValueError("unit wait did not establish a unique successful exit for this scratch unit")
    return {**terminal, "exit_code": 0, "result": "success"}


def grade_candidate_capture(path, launch, terminal):
    from replay_followup_startup import validate_evidence_rows

    if process_identity(launch) != process_identity(terminal):
        raise ValueError("terminal witness names a different process")
    if terminal.get("result") != "success" or nonnegative_int(terminal.get("exit_code"), "exit code") != 0:
        raise ValueError("independent terminal does not report exit zero")
    for name in ("oom", "oom_kill"):
        if nonnegative_int(launch.get(name), f"launch {name}") != 0:
            raise ValueError(f"candidate cgroup begins with nonzero {name}")
        if nonnegative_int(terminal.get(name), f"terminal {name}") != 0:
            raise ValueError(f"cgroup recorded {name} during the invocation")
    launch_ms = nonnegative_int(launch.get("epoch_ms"), "launch epoch milliseconds")
    stop_ms = nonnegative_int(terminal.get("epoch_ms"), "terminal epoch milliseconds")
    launch_ns = nonnegative_int(launch.get("monotonic_ns"), "launch monotonic clock")
    stop_ns = nonnegative_int(terminal.get("monotonic_ns"), "terminal monotonic clock")
    elapsed_ns = stop_ns - launch_ns
    if elapsed_ns <= 0 or abs((stop_ms - launch_ms) * NS_PER_MS - elapsed_ns) >= 2 * NS_PER_MS:
        raise ValueError("elapsed epoch and monotonic clocks disagree")
    if elapsed_ns > P10_STARTUP_MS * NS_PER_MS:
        raise ValueError("independent monotonic duration exceeds the startup limit")

    # Validate exactly the bytes graded and hashed, even if the source path changes later.
    with TextIOWrapper(BytesIO(read_candidate_receipt(path, terminal)), encoding="utf-8", newline="") as receipt:
        validate_evidence_rows(receipt)
        receipt.seek(0)
        return summarize_candidate_resources(receipt, launch_ns, stop_ns, terminal.get("rss_kib"))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt", type=Path)
    parser.add_argument("--launch-ms", type=int, help="witnessed process launch, epoch milliseconds")
    parser.add_argument("--stop-ms", type=int, help="witnessed process exit, epoch milliseconds")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--max-gap-ms", type=int, help="sampling-coverage limit pinned before the replay")
    mode.add_argument("--candidate-witness", type=Path, nargs=2, metavar=("LAUNCH", "TERMINAL"),
                      help="grade P10 candidate resources using independently witnessed process evidence")
    parser.add_argument("--unit-wait", type=Path, help="captured C-locale systemd-run --wait output for candidate mode")
    parser.add_argument("--unit-outcome", type=Path, help="independent same-invocation exit and OOM record after reap")
    args = parser.parse_args(argv)
    if args.max_gap_ms is not None:
        if args.max_gap_ms <= 0 or args.launch_ms is None or args.stop_ms is None:
            parser.error("coverage mode requires --launch-ms, --stop-ms and a positive --max-gap-ms")
        if args.unit_wait is not None or args.unit_outcome is not None:
            parser.error("use --unit-wait and --unit-outcome only with --candidate-witness")
    elif any(value is not None for value in (args.launch_ms, args.stop_ms)) or not (args.unit_wait and args.unit_outcome):
        parser.error("candidate mode requires --unit-wait and --unit-outcome and reads its bounds from the witnesses")
    try:
        if args.candidate_witness is None:
            with args.receipt.open(encoding="utf-8") as receipt:
                result = summarize_coverage(receipt, args.launch_ms, args.stop_ms)
            result["max_gap_ms"] = args.max_gap_ms
            result["adequate"] = result["longest_gap_ms"] <= args.max_gap_ms
        else:
            launch, terminal = (load_witness(path) for path in args.candidate_witness)
            process_identity(terminal)
            terminal = bind_unit_exit(terminal, args.unit_wait.read_text(encoding="utf-8"), load_witness(args.unit_outcome))
            result = grade_candidate_capture(args.receipt, launch, terminal)
    except (ArithmeticError, OSError, ValueError, KeyError) as exc:
        print(f"replay evidence refused: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(result, sort_keys=True))
    return 0 if result["adequate"] else 2


if __name__ == "__main__":
    sys.exit(main())
