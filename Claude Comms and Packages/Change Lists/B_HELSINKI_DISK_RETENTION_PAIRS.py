#!/usr/bin/env python3
"""B-HELSINKI-DISK-RETENTION item 9 - the seven-pair assertion over the remover's own log.

Reads /var/log/helsinki-tmp-retention.jsonl (0644, so Langston can run it as himself) and, for each UTC day in the
window, requires EXACTLY ONE "daily" start and EXACTLY ONE "retry" start, each followed by its summary with
failed=false. Only then does it print the worst duration per mode, which is what the two TimeoutStartSec ceilings
are re-sized against.

Why per DAY and not just per pair: a run that fails BEFORE its start line leaves no line at all - the lock held
(exit 4, helsinki-tmp-retention run():492-498), the start-line write failing (exit 3, run_pass():424), or an OSError
before it (os.open of /tmp, the holder census; exit 3). Counting pairs alone cannot see that run; counting starts per
day can. A start with no summary is the killed-run shape - first read as "the ceiling may have been hit" (C-4), which
is exactly the population the re-size needs.

Usage: B_HELSINKI_DISK_RETENTION_PAIRS.py <log> <first-day YYYY-MM-DD> <days>
Exit 0 = every day complete and clean (worst durations printed). Exit 1 = a defect is listed (the re-size goes to the
unit's failure state, not the log). Exit 2 = bad arguments or unreadable log.
"""
import datetime as dt
import json
import sys

MODES = ("daily", "retry")


def ts(s):
    return dt.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)


def main(argv):
    if len(argv) != 3:
        print(__doc__.split("Usage:")[1].split("Exit 0")[0].strip(), file=sys.stderr)
        return 2
    path, first, ndays = argv
    try:
        day0 = dt.datetime.strptime(first, "%Y-%m-%d").date()
        n = int(ndays)
        lines = open(path, encoding="utf-8").read().splitlines()
    except (ValueError, OSError) as e:
        print("cannot start: %s" % e, file=sys.stderr)
        return 2
    days = [day0 + dt.timedelta(days=i) for i in range(n)]
    defects, runs, bad, open_start = [], [], 0, None
    for i, raw in enumerate(lines, 1):
        try:
            rec = json.loads(raw)
        except ValueError:
            bad += 1
            defects.append("BAD-LINE line %d (a torn write is a killed-run sign)" % i)
            continue
        kind, mode = rec.get("kind"), rec.get("mode")
        if kind == "start":
            if open_start is not None:
                runs.append(dict(open_start, end=None))
            open_start = {"mode": mode, "start": rec["ts"], "line": i, "entries": rec.get("entries")}
        elif kind == "summary":
            if open_start is not None and open_start["mode"] == mode:
                runs.append(dict(open_start, end=rec["ts"], failed=rec.get("failed")))
                open_start = None
            else:
                defects.append("ORPHAN-SUMMARY line %d mode=%s (no open start of that mode)" % (i, mode))
    if open_start is not None:
        runs.append(dict(open_start, end=None))
    worst = {}
    for day in days:
        for mode in MODES:
            mine = [r for r in runs if r["mode"] == mode and ts(r["start"]).date() == day]
            if not mine:
                defects.append("MISSING-START %s %s: no line at all - it failed before its start line or never "
                               "fired; read the unit's failure state and its OnFailure post" % (day, mode))
                continue
            if len(mine) > 1:
                defects.append("EXTRA %s %s: %d starts (%s) - a by-hand or boot catch-up run; a human decides"
                               % (day, mode, len(mine), ", ".join(r["start"] for r in mine)))
            for r in mine:
                if r["end"] is None:
                    defects.append("NO-SUMMARY %s %s start %s (line %d): killed - the ceiling may have been hit"
                                   % (day, mode, r["start"], r["line"]))
                    continue
                if r.get("failed") is not False:
                    defects.append("FAILED %s %s start %s: summary failed=%r" % (day, mode, r["start"], r.get("failed")))
                secs = (ts(r["end"]) - ts(r["start"])).total_seconds()
                print("%s %-5s start %s summary %s %5.0f s entries=%s failed=%s"
                      % (day, mode, r["start"], r["end"], secs, r["entries"], r.get("failed")))
                if mode not in worst or secs > worst[mode][0]:
                    worst[mode] = (secs, r["start"])
    for d in defects:
        print("DEFECT " + d)
    if defects:
        print("RESULT FAIL - %d defect(s) over %d day(s) from %s; do not re-size from this log" % (len(defects), n, day0))
        return 1
    for mode in MODES:
        print("WORST %s %.0f s (run started %s; 1-s log resolution)" % (mode, worst[mode][0], worst[mode][1]))
    print("RESULT PASS - %d day(s) from %s, one daily and one retry pair each, none failed" % (n, day0))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
