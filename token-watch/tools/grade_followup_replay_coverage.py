#!/usr/bin/env python3
"""Grade sampling coverage in a sealed, completed startup replay receipt.

Run outside the measured process. The launcher must separately verify the
receipt identity, R3 exit, and independent process start and stop evidence.
"""

import argparse
from decimal import Decimal
import json
from pathlib import Path
import sys


def timestamp_ms(row, line_number):
    value = row.get("t")
    if type(value) not in (int, Decimal) or not Decimal(value).is_finite() or value < 0:
        raise ValueError(f"missing or invalid timestamp on row {line_number}")
    millis = Decimal(value) * 1000
    if millis != millis.to_integral_value():
        raise ValueError(f"timestamp exceeds millisecond precision on row {line_number}")
    return int(millis)


def summarize_coverage(receipt, launch_ms, stop_ms):
    start = end = None
    samples = []
    for line_number, line in enumerate(receipt, start=1):
        row = json.loads(line, parse_float=Decimal)
        if not isinstance(row, dict) or end is not None:
            raise ValueError(f"unexpected receipt row {line_number}")
        kind = row.get("kind")
        stamp = timestamp_ms(row, line_number)
        if line_number == 1:
            if kind != "start":
                raise ValueError("capture must begin with a start row")
            start = stamp
        elif kind == "sample":
            if samples and stamp <= samples[-1]:
                raise ValueError(f"periodic timestamps did not advance on row {line_number}")
            samples.append(stamp)
        elif kind == "end":
            end = stamp
        elif kind != "mark":
            raise ValueError(f"unexpected receipt row {line_number}")
    if start is None or end is None or launch_ms >= stop_ms or not 0 <= launch_ms <= start <= end <= stop_ms:
        raise ValueError("sampler timestamps must fit within the witnessed process interval")

    # Keep marks out of the denominator. The one periodic writer provides
    # the sequence, so reversed timestamps are evidence of a clock problem.
    if samples and (samples[0] < start or samples[-1] > end):
        raise ValueError("periodic sample lies outside the capture interval")
    boundaries = [launch_ms, *samples, stop_ms]
    gaps = [right - left for left, right in zip(boundaries, boundaries[1:])]
    return {
        "elapsed_ms": stop_ms - launch_ms,
        "sample_count": len(samples),
        "launch_gap_ms": gaps[0],
        "stop_gap_ms": gaps[-1],
        "longest_gap_ms": max(gaps),
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt", type=Path)
    parser.add_argument("--launch-ms", type=int, required=True, help="witnessed process launch, epoch milliseconds")
    parser.add_argument("--stop-ms", type=int, required=True, help="witnessed process exit, epoch milliseconds")
    parser.add_argument("--max-gap-ms", type=int, required=True, help="limit pinned before the replay")
    args = parser.parse_args(argv)
    if args.max_gap_ms <= 0:
        parser.error("--max-gap-ms must be positive")
    try:
        with args.receipt.open(encoding="utf-8") as receipt:
            result = summarize_coverage(receipt, args.launch_ms, args.stop_ms)
    except (ArithmeticError, OSError, ValueError) as exc:
        print(f"sampling coverage refused: {exc}", file=sys.stderr)
        return 2
    adequate = result["longest_gap_ms"] <= args.max_gap_ms
    print(json.dumps({**result, "max_gap_ms": args.max_gap_ms, "adequate": adequate}, sort_keys=True))
    return 0 if adequate else 2


if __name__ == "__main__":
    sys.exit(main())
