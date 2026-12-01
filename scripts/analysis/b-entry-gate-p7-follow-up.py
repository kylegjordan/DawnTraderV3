#!/usr/bin/env python3
"""Summarize the registered Dec 1 P7 hourly buckets from a frozen stdout extract.

Pipe retained PRICED_SHARE_HOUR lines into stdin. This reports the hourly tally
only. Reconcile archive coverage, restarts and RETIRE/REFRESH_REJECT separately.
"""

import json
import re
import sys
from collections import Counter
from datetime import datetime, timedelta

START = datetime.fromisoformat("2026-11-24T21:00+00:00")
END = datetime.fromisoformat("2026-12-01T08:00+00:00")
MINIMUM = 20
COHORTS = {
    "mostly_priced": "AMZN MSFT META AVGO NFLX COST PLTR MSTR COIN MU".split(),
    "mostly_unpriced": "KMB PPL DUK EXC FE ESS CBOE BALL ROP KDP PPLT EWQ A T".split(),
}
TAG = "[B-ENTRY-GATE][P7][PRICED_SHARE_HOUR]"
BUCKET = re.compile(r" hour=(\d{4}-\d{2}-\d{2}T\d{2})Z class=(\w+) priced/unpriced (.+)")
ENTRY = re.compile(r"([^=\s]+)=(\d+)/(\d+)")


def read_buckets(lines):
    window_hours = (START + timedelta(hours=offset) for offset in range((END - START) // timedelta(hours=1)))
    hours = {hour for hour in window_hours if hour.hour >= 21 or hour.hour < 8}
    seen = {"xstock_spot": set(), "crypto_spot": set()}
    priced, unpriced = Counter(), Counter()
    for number, line in enumerate(lines, 1):
        if TAG not in line:
            continue
        bucket = BUCKET.fullmatch(line.partition(TAG)[2].rstrip())
        if not bucket:
            raise ValueError(f"line {number}: malformed hourly bucket")
        hour = datetime.fromisoformat(bucket[1] + ":00+00:00")
        asset_class = bucket[2]
        if hour not in hours or asset_class not in seen:
            continue
        if hour in seen[asset_class]:
            raise ValueError(f"line {number}: repeated {asset_class} bucket at {hour.isoformat()}")
        seen[asset_class].add(hour)
        pairs = set()
        for token in bucket[3].split():
            entry = ENTRY.fullmatch(token)
            if not entry or entry[1] in pairs or int(entry[2]) + int(entry[3]) == 0:
                raise ValueError(f"line {number}: invalid or repeated pair counter {token}")
            pairs.add(entry[1])
            if asset_class == "xstock_spot":
                priced[entry[1]] += int(entry[2])
                unpriced[entry[1]] += int(entry[3])

    if not seen["xstock_spot"]:
        raise ValueError("no registered xStock hourly buckets in the extract")
    return {
        "hours": {cls: {"seen": len(found), "without_bucket": [
            hour.isoformat() for hour in sorted(hours - found)
        ]} for cls, found in seen.items()},
        "cohorts": {
            cohort: {symbol: tally(symbol + "/USD", priced, unpriced) for symbol in names}
            for cohort, names in COHORTS.items()
        },
    }


def tally(pair, priced, unpriced):
    total = priced[pair] + unpriced[pair]
    return {"priced": priced[pair], "unpriced": unpriced[pair], "passes": total,
            "raw_floor_met": total >= MINIMUM}


if __name__ == "__main__":
    try:
        print(json.dumps(read_buckets(sys.stdin), indent=2))
    except ValueError as error:
        sys.exit(str(error))
