#!/usr/bin/env python3
"""B-HELSINKI-DISK-RETENTION item 9 - the seven-pair assertion over the remover's own log.

Reads /var/log/helsinki-tmp-retention.jsonl (0644, so Langston can run it as himself) and, for each UTC day in the
window, requires EXACTLY ONE "daily" start and EXACTLY ONE "retry" start, each followed by its summary with
failed=false. It prints the worst duration per mode on every completed read (exit 0, 1 or 3); only on exit 0 is that
worst what the two TimeoutStartSec ceilings are judged against.

Why per DAY and not just per pair: a run that fails BEFORE its start line leaves no line at all - the lock held
(exit 4, helsinki-tmp-retention run():494-498), the start-line write failing (exit 3, run_pass():424), or an OSError
before it (os.open of /tmp, the scandir, the holder census; exit 3), or makedirs/lock open/load_state (uncaught,
exit 1). Counting pairs alone cannot see that run; counting starts per day can. A start with no summary is the
killed-run shape - the ceiling may have been hit (C-4), which is exactly the population the re-size needs.

LOAD-BEARING INVARIANT (Langston, 2026-12-06): the pairing below is ONE open_start state machine over the whole log.
It is correct only because the remover holds flock(LOCK_EX|LOCK_NB) across the whole run (run():494-498), so two
passes can never interleave their lines. If that lock ever becomes per-mode or blocking, this reader silently
mis-pairs - change the reader in the same commit.

A worst duration counts as MEASURED only from runs with entries > 0: a 0-entry run times process start-up, not the
walk. A mode with no such run in the window is printed UNMEASURED, and its ceiling may not be called re-sized.

Defect classes, which take different remedies:
  exit 1 - UNIT FAILURE: MISSING-START, NO-SUMMARY, FAILED. No re-size; read the unit's failure state and its
           OnFailure post.
  exit 3 - HUMAN DECIDES: EXTRA, BAD-LINE, ORPHAN-SUMMARY only (no unit-failure defect). There is no unit failure
           state to read; Langston and the owner decide whether the window stands.
BAD-LINE and ORPHAN-SUMMARY are judged inside the window only: a torn line takes the day of the last good line
before it (else the first after it; a log with no good line at all is flagged, fail-closed).
A by-hand pass on a day the timer did not fire is NOT flagged: it is counted as that day's one run of its mode.

Usage: B_HELSINKI_DISK_RETENTION_PAIRS.py <log> <first-day YYYY-MM-DD> <days>
Exit 0 = every day complete and clean (worst durations printed). Exit 1 = a unit-failure defect is listed.
Exit 3 = only human-decides defects are listed. Exit 2 = bad arguments, unreadable log, a window that ends after
today (UTC), or a window whose last day is today while the log holds no retry summary for today (Langston C-1:
a MISSING-START there would void the window on a day nothing failed). Self-sourced from the log, no clock cut-off.
MISSING-START also covers a timer that never fired (no failure state exists): before chasing one, read the timer's
LastTriggerUSec and the service's ExecMainStatus, AND whether the box was down (Langston N-1, corrected in his
1579048924763787325). Both timers are Persistent=true, so on a boot catch-up they fire seconds apart: the retry finds
the lock held, exits 4 and writes no line (helsinki-tmp-retention.service:27-28; his C-3 1578480795130142844). So a
day the box was down reads MISSING-START (daily and retry), the recovery day's retry can read MISSING-START too, and
EXTRA is the unlikely outcome.
"""
import datetime as dt
import json
import sys

MODES = ("daily", "retry")
UNIT_FAILURE = ("MISSING-START", "NO-SUMMARY", "FAILED")


def ts(s):
    return dt.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)


def main(argv):
    if len(argv) != 3:
        print(__doc__.split("Usage:")[1].split("Exit 0")[0].strip(), file=sys.stderr)
        return 2
    path, first, ndays = argv
    today = dt.datetime.now(dt.timezone.utc).date()
    try:
        day0 = dt.datetime.strptime(first, "%Y-%m-%d").date()
        n = int(ndays)
        if n < 1:
            raise ValueError("days must be at least 1, got %d" % n)
        if day0 + dt.timedelta(days=n - 1) > today:
            # a day that has not happened yet is not a unit failure; refuse rather than print MISSING-START
            raise ValueError("window ends %s, after today %s (UTC) - run it once the last day's retry has fired"
                             % (day0 + dt.timedelta(days=n - 1), today))
        lines = open(path, encoding="utf-8").read().splitlines()
    except (ValueError, OSError) as e:
        print("cannot start: %s" % e, file=sys.stderr)
        return 2
    days = [day0 + dt.timedelta(days=i) for i in range(n)]
    window = set(days)
    defects, runs, open_start = [], [], None
    retry_summary_days = set()  # UTC days holding any retry summary line (Langston C-1, 2026-12-06)
    bad, good_days = [], []  # bad: line numbers; good_days: (line number, UTC day) of every parsed record
    for i, raw in enumerate(lines, 1):
        try:
            rec = json.loads(raw)
            day = ts(rec["ts"]).date()
        except (ValueError, KeyError, TypeError):
            bad.append(i)
            continue
        good_days.append((i, day))
        kind, mode = rec.get("kind"), rec.get("mode")
        if kind == "summary" and mode == "retry":
            retry_summary_days.add(day)
        if kind == "start":
            if open_start is not None:
                runs.append(dict(open_start, end=None))
            open_start = {"mode": mode, "start": rec["ts"], "line": i, "entries": rec.get("entries")}
        elif kind == "summary":
            if open_start is not None and open_start["mode"] == mode:
                runs.append(dict(open_start, end=rec["ts"], failed=rec.get("failed")))
                open_start = None
            elif day in window:
                defects.append(("ORPHAN-SUMMARY", "line %d mode=%s %s (no open start of that mode)" % (i, mode, rec["ts"])))
    if open_start is not None:
        runs.append(dict(open_start, end=None))
    if days[-1] == today and today not in retry_summary_days:
        # the last day is today and its retry has not finished: refuse, never a MISSING-START that voids the window
        print("cannot start: the window's last day is today (%s UTC) and the log holds no retry summary for it yet - "
              "run it after today's retry (OnCalendar 05:37 UTC) has finished. Still refusing after 06:08 UTC (05:37 plus "
              "the retry's 1800 s ceiling) means today's retry was killed or never fired: that is a unit failure - read "
              "the retry unit's failure state and its OnFailure post" % today, file=sys.stderr)
        return 2
    for i in bad:
        before = [d for (j, d) in good_days if j < i]
        after = [d for (j, d) in good_days if j > i]
        day = before[-1] if before else (after[0] if after else None)
        if day is None or day in window:
            defects.append(("BAD-LINE", "line %d, day %s (a torn write is a killed-run sign)" % (i, day or "unknown")))
    worst = {}
    for day in days:
        for mode in MODES:
            mine = [r for r in runs if r["mode"] == mode and ts(r["start"]).date() == day]
            if not mine:
                defects.append(("MISSING-START", "%s %s: no line at all - it failed before its start line or never "
                                "fired, or the box was down; read the timer's LastTriggerUSec, the service's ExecMainStatus and its OnFailure "
                                "post, and check whether the box was down (uptime, last -x)" % (day, mode)))
                continue
            if len(mine) > 1:
                defects.append(("EXTRA", "%s %s: %d starts (%s) - a by-hand or boot catch-up run; a human decides"
                                % (day, mode, len(mine), ", ".join(r["start"] for r in mine))))
            for r in mine:
                if r["end"] is None:
                    defects.append(("NO-SUMMARY", "%s %s start %s (line %d): killed - the ceiling may have been hit"
                                    % (day, mode, r["start"], r["line"])))
                    continue
                if r.get("failed") is not False:
                    defects.append(("FAILED", "%s %s start %s: summary failed=%r" % (day, mode, r["start"], r.get("failed"))))
                secs = (ts(r["end"]) - ts(r["start"])).total_seconds()
                print("%s %-5s start %s summary %s %5.0f s entries=%s failed=%s"
                      % (day, mode, r["start"], r["end"], secs, r["entries"], r.get("failed")))
                ent = r["entries"]
                if isinstance(ent, int) and ent > 0 and (mode not in worst or secs > worst[mode][0]):
                    worst[mode] = (secs, r["start"], ent)
    # worsts print BEFORE the defect returns, so a window Langston and the owner decide to keep needs no re-run
    # (Langston fold-in 4, 1579048924763787325). On exit 1 or 3 they are information only, never a re-size.
    for mode in MODES:
        if mode in worst:
            print("WORST %s %.0f s (run started %s, entries=%d; 1-s log resolution)" % ((mode,) + worst[mode]))
        else:
            print("WORST %s UNMEASURED - no %s run in the window had entries > 0; its ceiling may not be called "
                  "re-sized" % (mode, mode))
    for cls, text in defects:
        print("DEFECT %s %s" % (cls, text))
    if any(cls in UNIT_FAILURE for cls, _ in defects):
        print("RESULT FAIL - unit failure: %d defect(s) over %d day(s) from %s; no re-size - read the unit's failure "
              "state and its OnFailure post" % (len(defects), n, day0))
        return 1
    if defects:
        print("RESULT HUMAN - %d defect(s) over %d day(s) from %s, none a unit failure; no unit failure state exists "
              "to read - Langston and the owner decide whether the window stands" % (len(defects), n, day0))
        return 3
    print("RESULT PASS - %d day(s) from %s, one daily and one retry pair each, none failed" % (n, day0))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
