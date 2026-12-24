"""Grade the follow-up's natural runs after the P10 install (B-TOKEN-WATCH-FOLLOWUP-MEMORY, KD-271 term 3).

Run as root on staging (or by anyone who can read the review folder and the unit's journal):
    journalctl -u token-watch-followup.service -o json --since '<install time>' > /root/ic_p10g/journal.json
    python3 /opt/token-watch/tools/p10_r3_grade.py --mirror <review folder>/measure --journal /root/ic_p10g/journal.json

THE POPULATION is every invocation of `token-watch-followup.service` the journal names, not every record the review
folder holds: a run that left no record must still be counted, or a run that died silently would vanish from the
grade (Langston item 3). A record with no matching journal invocation is reported, not graded.

FOUR OUTCOMES (Langston F-1: only the liveness legs may reach the restore; an instrument fault is not a result):
  PASS            legs 1-4 all hold.
  BOUND-BREACHED  legs 1-2 hold (the run lived and finished) and leg 3 or 4 fails (memory over the line). Counted;
                  "not fixed". Whether it restores is Kyle's term (PM 1585666710877241527 asks him).
  LIVENESS-FAILED leg 1 or 2 fails (killed for memory, timed out, crashed, or a non-zero exit). Counted; this is
                  the outcome KD-271 term 4 restores on. Read from systemd's own verdict, never from the parent.
  NO-RECEIPT      legs 1-2 hold but the memory legs cannot be graded: no stop-post record, no parent receipt, a
                  duplicate, a mismatched invocation, a missing maximum, or sampling too thin to trust (fewer
                  than MIN_SAMPLES samples, or a gap longer than MAX_GAP_S). An instrument fault: NOT counted, never
                  a restore, and it is reported so the instrument gets fixed.
  A run with no stop-post record at all has no systemd verdict either, so it is NO-RECEIPT, read by hand.

  CURSOR-LOST     legs 1-2 hold but the run started with no cursor (Langston C-2): it read only its own hour, paged
                  nothing and exited 0 while the backlog went unread. Counted, never a PASS; not a restore (the old
                  version would read the same lost cursor) -- it goes to Kyle through PM.

THE LEGS, per run, cap 512 MiB (`MemoryMax=512M`): (1) SERVICE_RESULT is not "oom-kill"; (2) the main process and
the child both exited (EXIT_CODE "exited") with status 0, or with status 1 whose only cause is the catch-up page
(below); (3) the sampled four-term maximum (anon + slab_unreclaimable + kernel_stack + pagetables) < 268,435,456 B;
(4) the child's ru_maxrss < 262,144 KiB. Legs 3-4 are a JUDGEMENT set below the hard cap, not a measured figure: a
run that finishes is under 512 MiB by construction, so a target must sit below it or "finished but over target"
could never be graded (Langston, term 2, 1585681596462141544).
LEG 2 AND THE CATCH-UP PAGE (Langston C-1/C-3, 1585679870808039666; amended terms 1585681596462141544). A catch-up
run exits 1 by design: `follow_up.py` pages `buckets_behind` while it works through a backlog, and that page is a
fault in its exit rule. The exit status cannot tell that from a real fault, so the decision reads the child's own
outcome record (`receipt.child_outcome`, written after its last stage): an exit 1 passes leg 2 only when the record
shows no skip, no `stage_errors`, no `tombstone_bad_lines`, no `error_abandoned`, every page's prefix in
CATCHUP_PAGES, and at least one `buckets_behind` page. `requeue_streak` and `requeue_ratio` still fail it. A run that
exits 0 or 1 with no usable outcome record is NO-RECEIPT, never a pass.
EACH RUN IS NAMED catch-up or normal (Langston C-4): catch-up when its record shows `buckets_behind` or
`buckets_skipped_too_old` above 0; normal when both are 0 and the cursor was live.
THE VERDICT on the install: the first THREE counted runs (PASS, BOUND-BREACHED, LIVENESS-FAILED, CURSOR-LOST) decide
it: FIXED if all three pass, NOT-FIXED at the first that does not, PENDING until three are counted. THE CLOSE needs
more (C-4): FIXED and at least one counted NORMAL run that PASSED, so the verdict never rests on catch-up runs alone.
--predict (C-2): from the before-copy's `follow_up_cursor.json` and the first run's hour, the number of catch-up runs
to publish before run 1. Exit: 0 on a clean grade (any verdict), 2 on a refusal (unreadable input).
"""
from __future__ import annotations

import argparse
import json
import os
import sys

LEG3_BYTES = 268_435_456
LEG4_KIB = 262_144
MIN_SAMPLES = 2
MAX_GAP_S = 5.0
UNIT = "token-watch-followup.service"
DECIDING_RUNS = 3
COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED", "CURSOR-LOST")
# The pages an exit 1 may carry and still pass leg 2. `buckets_behind` is the catch-up page; the two backlog arms
# never cause exit 1 (`follow_up.BACKLOG_PAGES`) but fire on most backlog runs, so leaving them out would fail every
# catch-up run on a page that did not cause its exit (Langston 1585681596462141544; C-3 as first written named
# `buckets_behind` alone -- see the Change List).
CATCHUP_PAGES = frozenset({"buckets_behind", "deferral_rising", "deferral_age"})
CATCHUP_PAGE = "buckets_behind"
# follow_up.py's own figures (tests/test_p10_measure.py checks they still match): the bucket bound per run and the
# page threshold.
CATCHUP_MAX_BUCKETS = 48
BUCKETS_BEHIND_PAGE = 3


class Refusal(Exception):
    pass


def journal_invocations(lines, unit=UNIT):
    """Ordered, de-duplicated invocation ids of `unit` from `journalctl -o json` lines."""
    seen, out = set(), []
    for n, line in enumerate(lines, 1):
        line = line.strip()
        if not line:
            continue
        try:
            e = json.loads(line)
        except ValueError as exc:
            raise Refusal("journal line %d is not JSON: %s" % (n, exc))
        if e.get("_SYSTEMD_UNIT") != unit and e.get("UNIT") != unit:
            continue
        inv = e.get("_SYSTEMD_INVOCATION_ID") or e.get("INVOCATION_ID")
        if inv and inv not in seen:
            seen.add(inv)
            out.append(inv)
    return out


def load_mirror(folder):
    """{invocation: [record, ...]} from the review folder; a torn file refuses."""
    out = {}
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".json"):
            continue
        try:
            with open(os.path.join(folder, name), "r", encoding="ascii") as fh:
                rec = json.load(fh)
        except (OSError, ValueError) as exc:
            raise Refusal("mirror file %s unreadable: %s" % (name, exc))
        out.setdefault(rec.get("invocation"), []).append(rec)
    return out


def outcome_problems(oc, inv, code):
    """Why the child's outcome record cannot decide leg 2 (empty list: it can)."""
    if not isinstance(oc, dict):
        return ["no child outcome record"]
    bad = []
    if oc.get("invocation") != inv:
        bad.append("outcome invocation %r does not match" % (oc.get("invocation"),))
    if oc.get("exit_code") != code:
        bad.append("outcome exit_code %r != exit status %r" % (oc.get("exit_code"), code))
    for k in ("tombstone_bad_lines", "error_abandoned", "buckets_behind", "buckets_skipped_too_old"):
        if not isinstance(oc.get(k), int) or isinstance(oc.get(k), bool):
            bad.append("outcome %s is not an integer" % k)
    for k in ("pages", "stage_errors"):
        if not isinstance(oc.get(k), list) or not all(isinstance(x, str) for x in oc.get(k)):
            bad.append("outcome %s is not a list of strings" % k)
    if not isinstance(oc.get("skipped"), bool):
        bad.append("outcome skipped is not a boolean")
    cb = oc.get("cursor_before", "absent")
    if cb is not None and not isinstance(cb, str):
        bad.append("outcome cursor_before is neither a string nor null")
    return bad


def catchup_faults(oc):
    """For an exit 1: the causes other than the catch-up page (empty list: the page was the only cause)."""
    f = []
    if oc["skipped"]:
        f.append("skipped")
    if oc["stage_errors"]:
        f.append("stage_errors %s" % oc["stage_errors"])
    if oc["tombstone_bad_lines"]:
        f.append("tombstone_bad_lines %d" % oc["tombstone_bad_lines"])
    if oc["error_abandoned"]:
        f.append("error_abandoned %d" % oc["error_abandoned"])
    prefixes = [pg.split(":", 1)[0] for pg in oc["pages"]]
    other = [pg for pg, px in zip(oc["pages"], prefixes) if px not in CATCHUP_PAGES]
    if other:
        f.append("pages outside the catch-up set %s" % other)
    if CATCHUP_PAGE not in prefixes:
        f.append("no %s page to explain the exit 1" % CATCHUP_PAGE)
    return f


def grade_run(inv, recs):
    """One run's grade: {invocation, outcome, legs, why, ...}."""
    g = {"invocation": inv, "outcome": None, "legs": {1: None, 2: None, 3: None, 4: None}, "why": []}
    if not recs:
        g["outcome"], g["why"] = "NO-RECEIPT", ["no stop-post record: systemd's verdict must be read by hand"]
        return g
    if len(recs) > 1:
        g["outcome"], g["why"] = "NO-RECEIPT", ["%d stop-post records for one invocation" % len(recs)]
        return g
    sp = recs[0]
    rc = sp.get("receipt") if isinstance(sp.get("receipt"), dict) else None
    g.update(service_result=sp.get("service_result"), dead_jsonl_lines=sp.get("dead_jsonl_lines"),
             dead_jsonl_bytes=sp.get("dead_jsonl_bytes"), memory_peak_bytes=sp.get("memory_peak_bytes"),
             stoppost_faults=sp.get("faults"))
    g["legs"][1] = sp.get("service_result") != "oom-kill"
    exited = sp.get("exit_code") == "exited" and sp.get("exit_status") in ("0", "1")
    code = int(sp.get("exit_status")) if exited else None
    if exited and rc is not None and rc.get("invocation") == inv:
        child = rc.get("child") or {}
        exited = child.get("how") == "exited" and child.get("code") == code
    g["legs"][2] = exited
    if not (g["legs"][1] and g["legs"][2]):
        g["outcome"] = "LIVENESS-FAILED"
        g["why"].append("systemd result %r, main %s/%s%s" % (
            sp.get("service_result"), sp.get("exit_code"), sp.get("exit_status"),
            "" if rc is None else ", child %s" % (rc.get("child"),)))
        return g
    if rc is None:
        g["outcome"] = "NO-RECEIPT"
        g["why"].append("no parent receipt (%s)" % "; ".join(sp.get("faults") or ["no fault recorded"]))
        return g
    if rc.get("invocation") != inv:
        g["outcome"] = "NO-RECEIPT"
        g["why"].append("receipt invocation %r does not match %r" % (rc.get("invocation"), inv))
        return g
    oc = rc.get("child_outcome")
    bad = outcome_problems(oc, inv, code)
    if bad:
        g["legs"][2] = None
        g["outcome"], g["why"] = "NO-RECEIPT", bad
        return g
    g.update(exit_status=code, pages=oc["pages"], buckets_behind=oc["buckets_behind"],
             buckets_skipped_too_old=oc["buckets_skipped_too_old"], cursor_before=oc["cursor_before"],
             kind="catch-up" if (oc["buckets_behind"] or oc["buckets_skipped_too_old"]) else "normal")
    if code == 1:
        f = catchup_faults(oc)
        if f:
            g["legs"][2] = False
            g["outcome"] = "LIVENESS-FAILED"
            g["why"].append("exit 1 on a fault, not the catch-up page alone: %s" % "; ".join(f))
            return g
    if oc["cursor_before"] is None:
        g["kind"] = "cursor-lost"
        g["outcome"] = "CURSOR-LOST"
        g["why"].append("the run started with no cursor: it read one hour and the backlog went unread (C-2)")
        return g
    four, rss = rc.get("four_term_max_bytes"), rc.get("ru_maxrss_kib")
    samples, gap = rc.get("samples") or 0, rc.get("longest_gap_s")
    g.update(four_term_max_bytes=four, ru_maxrss_kib=rss, samples=samples, longest_gap_s=gap)
    thin = []
    if not isinstance(four, int):
        thin.append("no four-term maximum")
    if not isinstance(rss, int):
        thin.append("no ru_maxrss")
    if samples < MIN_SAMPLES:
        thin.append("%d sample(s) < %d" % (samples, MIN_SAMPLES))
    if gap is None or gap > MAX_GAP_S:
        thin.append("longest gap %r s > %s s" % (gap, MAX_GAP_S))
    if thin:
        g["outcome"], g["why"] = "NO-RECEIPT", thin
        return g
    g["legs"][3] = four < LEG3_BYTES
    g["legs"][4] = rss < LEG4_KIB
    g["outcome"] = "PASS" if g["legs"][3] and g["legs"][4] else "BOUND-BREACHED"
    if g["outcome"] == "BOUND-BREACHED":
        g["why"].append("four-term %d vs %d; ru_maxrss %d KiB vs %d" % (four, LEG3_BYTES, rss, LEG4_KIB))
    return g


def verdict(grades, deciding=DECIDING_RUNS):
    counted = [g for g in grades if g["outcome"] in COUNTED]
    for i, g in enumerate(counted[:deciding], 1):
        if g["outcome"] != "PASS":
            return "NOT-FIXED", "counted run %d of %d is %s (%s)" % (i, deciding, g["outcome"], g["invocation"])
    if len(counted) >= deciding:
        return "FIXED", "the first %d counted runs all PASS" % deciding
    return "PENDING", "%d of %d counted runs so far, all PASS" % (len(counted), deciding)


def close_condition(grades, v):
    """C-4: the batch closes only when the verdict is FIXED AND a counted NORMAL run has PASSED."""
    normal = [g["invocation"] for g in grades if g.get("kind") == "normal" and g["outcome"] == "PASS"]
    if v != "FIXED":
        return False, "verdict is %s" % v
    if not normal:
        return False, "FIXED on catch-up runs only: no normal run has passed yet (C-4)"
    return True, "FIXED, and normal run %s passed" % normal[0]


def prediction(grades, expected):
    """C-2: the published catch-up count against what the graded runs showed, up to the first normal run."""
    seen = 0
    for g in grades:
        if g.get("kind") == "catch-up":
            seen += 1
        elif g.get("kind") in ("normal", "cursor-lost"):
            return {"expected": expected, "observed": seen, "complete": True, "match": seen == expected}
    return {"expected": expected, "observed": seen, "complete": False, "match": None}


def predict_catchup(last_bucket, first_run, max_runs=500, period_hours=1):
    """Simulate runs from `first_run` (an aware datetime) on a cursor at `last_bucket` ("%Y-%m-%dT%H").

    Each run reads up to CATCHUP_MAX_BUCKETS buckets from cursor+1h to its own hour, then stamps the newest read
    (follow_up._buckets_to_read / _advance_cursor).
    ★ RUN 1 IS EXACT: its unread, read, skipped-too-old and buckets_behind follow from the cursor and its start hour
      alone (buckets_behind = len(read) - 1 + too_old, follow_up.py run_hour). Its own outcome record falsifies it.
    ⚠️ RUNS 2+ ASSUME A CADENCE: the next run starts `period_hours` later (OnCalendar=hourly; a run that overruns
      the hour starts the next one at the following tick). The run bound (RUN_BUDGET_S 40 min plus the post-sweep
      stages) is what makes 1 the expectation; it is unmeasured on the live store after the fix, so publish 1 and 2.
    """
    if not isinstance(period_hours, int) or isinstance(period_hours, bool) or period_hours < 1:
        raise ValueError("period_hours must be a whole number of hours >= 1")
    from datetime import datetime, timedelta, timezone
    last = datetime.strptime(last_bucket, "%Y-%m-%dT%H").replace(tzinfo=timezone.utc)
    t = first_run.replace(minute=0, second=0, microsecond=0)
    rows = []
    for i in range(1, max_runs + 1):
        backlog = int((t - last).total_seconds() // 3600)
        read = min(max(backlog, 0), CATCHUP_MAX_BUCKETS)
        too_old = max(0, backlog - CATCHUP_MAX_BUCKETS)
        behind = max(0, read - 1) + too_old
        steady = too_old == 0 and read <= period_hours
        rows.append({"run": i, "hour": t.strftime("%Y-%m-%dT%H"), "unread": backlog, "read": read,
                     "buckets_behind": behind, "pages": bool(too_old or behind >= BUCKETS_BEHIND_PAGE),
                     "steady": steady})
        # ⚠️ STEADY IS NOT NORMAL: at a cadence of p hours every run reads p buckets, so buckets_behind settles at
        #    p - 1 (follow_up's own formula) and is 0 only when p == 1. The table stops at the first steady run.
        if steady:
            break
        last += timedelta(hours=read)
        t += timedelta(hours=period_hours)
    return {"cursor": last_bucket, "first_run_hour": rows[0]["hour"], "period_hours": period_hours,
            "run1_exact": {k: rows[0][k] for k in ("unread", "read", "buckets_behind")}
            | {"buckets_skipped_too_old": max(0, rows[0]["unread"] - CATCHUP_MAX_BUCKETS)}, "runs": rows,
            "catchup_runs": sum(not r["steady"] for r in rows),
            "paging_runs": sum(r["pages"] for r in rows),
            "first_steady_run": next((r["run"] for r in rows if r["steady"]), None),
            "first_normal_run": next((r["run"] for r in rows if r["buckets_behind"] == 0), None)}


def grade(invocations, mirror, expected_catchup=None):
    grades = [grade_run(inv, mirror.get(inv, [])) for inv in invocations]
    unmatched = sorted(k for k in mirror if k not in set(invocations))
    v, why = verdict(grades)
    ready, ready_why = close_condition(grades, v)
    out = {"runs": grades, "unmatched_records": unmatched, "verdict": v, "verdict_why": why,
           "close_ready": ready, "close_why": ready_why,
           "no_receipt": sum(g["outcome"] == "NO-RECEIPT" for g in grades)}
    if expected_catchup is not None:
        out["prediction"] = prediction(grades, expected_catchup)
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--mirror", help="the review folder's measure/ directory")
    ap.add_argument("--journal", help="journalctl -u %s -o json output" % UNIT)
    ap.add_argument("--expect-catchup", type=int, help="the catch-up count published before run 1 (C-2)")
    ap.add_argument("--predict", action="store_true", help="print the catch-up count instead of grading")
    ap.add_argument("--cursor-file", help="with --predict: the before-copy's state/follow_up_cursor.json")
    ap.add_argument("--first-run", help="with --predict: the first run's start, ISO 8601 UTC (e.g. 2026-12-25T11:05Z)")
    ap.add_argument("--period-hours", type=int, default=1,
                    help="with --predict: hours between run starts after run 1 (run 1 is exact either way)")
    a = ap.parse_args(argv)
    if a.predict:
        from datetime import datetime, timezone
        try:
            with open(a.cursor_file, "r", encoding="utf-8") as fh:
                last = json.load(fh)["last_bucket"]
            first = datetime.strptime(a.first_run.rstrip("Z"), "%Y-%m-%dT%H:%M").replace(tzinfo=timezone.utc)
            res = predict_catchup(last, first, period_hours=a.period_hours)
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            print("REFUSED: %s" % exc, file=sys.stderr)
            return 2
        print(json.dumps(res, indent=1, sort_keys=True))
        return 0
    if not a.mirror or not a.journal:
        print("REFUSED: --mirror and --journal are required to grade", file=sys.stderr)
        return 2
    try:
        with open(a.journal, "r", encoding="utf-8") as fh:
            invs = journal_invocations(fh)
        mirror = load_mirror(a.mirror)
    except (Refusal, OSError) as exc:
        print("REFUSED: %s" % exc, file=sys.stderr)
        return 2
    print(json.dumps(grade(invs, mirror, a.expect_catchup), indent=1, sort_keys=True, default=str))
    return 0


if __name__ == "__main__":
    sys.exit(main())
