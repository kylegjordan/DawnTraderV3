"""Grade the follow-up's natural runs after the P10 install (B-TOKEN-WATCH-FOLLOWUP-MEMORY, KD-271 term 3).

Run as root on staging (or by anyone who can read the review folder and the unit's journal):
    journalctl -u token-watch-followup.service -o json --since '<install time>' > /root/ic_p10g/journal.json
    python3 /opt/token-watch/tools/p10_r3_grade.py --mirror <review folder>/measure --journal /root/ic_p10g/journal.json \
        --installed-at <install stamp, ISO 8601 UTC>

THE DEPLOY BOUNDARY (Langston item 1, 1585703945463140367): the unit is failing hourly BEFORE the install, and every
one of those runs is an invocation the journal names. `--since` is typed by hand and bounds nothing the grader can
check, so the install stamp is a REQUIRED argument: a graded run whose observed start precedes it, or that has no
observed start to place, REFUSES the grade (a count that straddles a deploy is two populations). Both the stamp and
the earliest observed start are carried in the output.

THE POPULATION is every invocation of `token-watch-followup.service` the journal names, not every record the review
folder holds: a run that left no record must still be counted, or a run that died silently would vanish from the
grade (Langston item 3). A record with no matching journal invocation is reported, not graded.

FOUR OUTCOMES (Langston F-1: only the liveness legs may reach the restore; an instrument fault is not a result):
  PASS            legs 1-4 all hold.
  BOUND-BREACHED  legs 1-2 hold (the run lived and finished) and leg 3 or 4 fails (memory over the line). Counted;
                  "not fixed", and NOT a restore: the new version stays and the repair continues (Kyle, KD-274
                  term 2, 2026-12-27).
  LIVENESS-FAILED leg 1 or 2 fails (killed for memory, stopped by the unit's 4-hour TimeoutStartSec, crashed, or a
                  non-zero exit that is not the catch-up page alone). Counted. Read from systemd's own verdict, never
                  from the parent. What it LEADS TO is the stop terms below, not the outcome name: a memory stop is
                  NOT a restore (KD-278 replaces KD-274 term 1).
  NO-RECEIPT      legs 1-2 hold but the memory legs cannot be graded: no stop-post record, no parent receipt, a
                  duplicate, a mismatched invocation, a missing maximum, or sampling too thin to trust (fewer
                  than MIN_SAMPLES samples, or a gap longer than MAX_GAP_S). An instrument fault: NOT counted, never
                  a restore, and it is reported so the instrument gets fixed.
  A run with no stop-post record at all has no systemd verdict either, so it is NO-RECEIPT, read by hand.
  LOCK-SKIPPED    the follow-up's own lock skip (systemd exit-code, main and child exited 75, the child's record says
                  skipped and nothing else) straight after a KILLED run, at most MAX_SKIPS_AFTER_KILL in a row. A kill
                  leaves the run's periodic lock behind (release is a `finally`, store.periodic_lock), the next start
                  comes seconds later and skips until the lock is LOCK_STALE_AFTER old. NOT counted, never a restore:
                  it is the kill's echo, not a second fault (Langston 1586966406908477623; PM 1586966553935749191).
  LOCK-BUSY       the same skip with no killed run before it, or more than MAX_SKIPS_AFTER_KILL in a row. NORMAL, not
                  a fault: all periodic jobs share one lock (store.LOCK_PATH), so a start that meets another job's
                  run skips by design (renamed from STUCK-LOCK, PM 1586976976126607363: the old name read as a fault).
                  NOT counted, never a restore. The grade reports how many, and the longest unbroken run of skips
                  (`lock_skip_longest_run`), so a lock that never clears is visible without calling every skip one.
                  NOTHING THRESHOLDS IT (Langston 1586994630564778196: working as designed, unaddressed; no gate is
                  proposed). A holder that beats every start reads PENDING with 0 counted runs, which alone looks like
                  "not enough runs yet": the longest run tells them apart, so every grade read quotes it.

  CURSOR-LOST     legs 1-2 hold but the run started with no cursor (Langston C-2): it read only its own hour, paged
                  nothing and exited 0 while the backlog went unread. Counted, never a PASS; not a restore (the old
                  version would read the same lost cursor) -- it goes to Kyle through PM.

THE STOP TERMS (KD-278, Kyle 2026-12-28 ~09:49Z, relayed by PM; they replace KD-274 term 1). Each run carries an
`action`, and the grade carries `stop_terms`, so the report says what to do, not only what happened:
  RETRY        a run stopped for memory (systemd result "oom-kill"): the new version stays and tries again. PM tells
               Kyle each time (term 1). The run's runs-after are still graded.
  PAUSE        the SECOND memory stop in a row, or ANY stop at the 4-hour limit (result "timeout"): Infra pauses the
               job and PM takes it to Kyle (term 2). "In a row" uses the one predecessor rule (real_predecessor): a
               lock skip between two memory stops does not break the chain; any other run does.
  RESTORE      a real error (term 3): a LIVENESS-FAILED run that EXITED on a fault (systemd result "success" or
               "exit-code", main process "exited" -- a non-zero exit that is not the catch-up page alone), or that
               CRASHED (main process "killed"/"dumped" by SEGV, ABRT or BUS). PM is told before any restore (KD-274
               standing order).
  READ-BY-HAND a NO-RECEIPT run; a LIVENESS-FAILED run whose systemd result or signal is missing or not one named
               here; a run killed by KILL or TERM from outside (an outside kill, or a host-level memory kill, is no
               evidence the new version is faulty: Langston BLOCKER-2 1587101769207513200); and a memory stop whose
               real predecessor is NO-RECEIPT (the chain cannot be READ across a broken record, so it is neither a
               retry nor a pause: Langston BLOCKER-1). A missing or broken run record is not a result, so Infra reads
               that run by hand (term 3). Never a restore by itself.
  TO-KYLE      a CURSOR-LOST run (C-2; unchanged).
  KEEP         a BOUND-BREACHED run: "not fixed", the new version stays (KD-274 term 2; unchanged).
  (none)       PASS and the two lock skips.
  ⚠️ NOT GRADED HERE: term 3's other trigger, the new version DAMAGING THE STUDY'S FILES. Nothing in the stop-post
     record or the journal can show it, so `stop_terms.damage` says so on every grade and Infra checks it by hand.
  `stop_terms.first_stop` is the first run whose action is PAUSE or RESTORE, in journal order: under the terms the
  job should not have run past it, so a population that continues past one is named (`ran_past_stop`: the runs after
  it other than lock skips -- a NO-RECEIPT run counts, because the job did run; it is NOT the COUNTED set).

THE LEGS, per run, cap 512 MiB (`MemoryMax=512M`): (1) SERVICE_RESULT is in the allowlist LEG1_RESULTS ("success",
"exit-code"); "oom-kill", "timeout", "signal", "core-dump" or a missing result fails it; (2) the main process and the
child both exited (EXIT_CODE "exited") with status 0, or with status 1 whose only cause is the catch-up page (below);
(3) the sampled four-term maximum (anon + slab_unreclaimable + kernel_stack + pagetables) < 402,653,184 B (384 MiB,
LEG3_BYTES); (4) the child's ru_maxrss < 393,216 KiB (LEG4_KIB). Legs 3-4 are a JUDGEMENT set below the hard cap,
not a measured figure: a run that finishes is under 512 MiB by construction, so a target must sit below it or
"finished but over target" could never be graded (Langston, term 2, 1585681596462141544).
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
more (C-4, ruled 1585696809827967217): FIXED and at least one counted STEADY run that PASSED (steady_of: nothing too
old, and no more buckets read than clock hours since the previous run's OBSERVED start, from the journal). A close on
a steady run that is not also normal carries a named open item (close_open_item).
--predict (C-2/C-5): from the before-copy's `follow_up_cursor.json` and the first run's hour, run 1's exact figures
and N = runs before the first steady run, at a stated cadence. Exit: 0 on a clean grade (any verdict), 2 on a refusal.
"""
from __future__ import annotations

import argparse
import json
import os
import sys

# ★ LEGS 3-4 AT 384 MiB: A LABELLED JUDGEMENT, NOT A DERIVED FIGURE (Langston ruling A, 1585694844720775261).
#   384/512 = 0.75 of the unit's MemoryMax=512M, which is itself "headroom, not a derived figure" (unit :32-33).
#   The old 256 MiB sat BELOW live healthy runs' anon maxima (271.6 / 273 / 255.4 MiB). Those are ANON figures and
#   leg 3 gates the four-term (measured_run.FOUR_TERMS: anon + slab_unreclaimable + kernel_stack + pagetables),
#   which is >= anon by construction, so they are a LOWER
#   BOUND on what leg 3 would have read on those runs, never the figure itself (his condition 2).
# ⚠️ IT BUYS TIME, NOT A PROPERTY (his condition 3): dead_set() is read whole twice a run and the dead set grows
#   ~4,640/day by design, so a fixed byte line is one this job is built to walk into. RATCHET: the first
#   BOUND-BREACHED is diagnosed against its run's dead_jsonl_lines BEFORE anyone proposes raising the line again;
#   the grade carries that denominator for exactly that reason, and says so when it is missing.
LEG3_BYTES = 402_653_184
LEG4_KIB = 393_216
MIN_SAMPLES = 2
MAX_GAP_S = 5.0
# ★ COVERAGE, NOT ONLY THE GAP BETWEEN GOOD SAMPLES (his condition 1). A sampler read error returns before it moves
#   the last-sample time, so an error window after the LAST good sample closed no gap: three good samples then
#   ~11,000 errors read as samples=3, longest_gap_s=0.5, and passed. So a graded run needs sample_errors == 0 AND
#   samples covering the run: samples x SAMPLE_S >= MIN_COVERAGE x (ended_at - started_at). With zero errors every
#   loop pass is a sample, so the ratio bounds only the loop's own pace; 0.5 = a mean period of at most 1 s against
#   the 0.5 s cadence (a CPU-quota'd cgroup stretches the sleep, so 1.0 is unreachable). His example scores 0.0003.
SAMPLE_S = 0.5            # equals measured_run.SAMPLE_S (a test reads both)
MIN_COVERAGE = 0.5
UNIT = "token-watch-followup.service"
DECIDING_RUNS = 3
LEG1_RESULTS = ("success", "exit-code")
# THE LOCK SKIP (Langston 1586966406908477623). follow_up.exit_code returns 75 on a skipped cycle; a killed run's lock
# is stolen only once its mtime is older than store.LOCK_STALE_AFTER (30 min). After a kill one start comes seconds
# later (the hourly timer elapsed during the ~95 min run) and at most one hourly start falls inside the 30 min, so a
# kill is followed by at most two skips. A third is not the kill's echo. A core dump dies holding the lock like a signal
# (Langston 1586994630564778196 F2); `watchdog` cannot happen here (the unit sets no WatchdogSec).
SKIP_EXIT = 75
KILL_RESULTS = ("oom-kill", "timeout", "signal", "core-dump")
MAX_SKIPS_AFTER_KILL = 2
LOCK_SKIPS = ("LOCK-SKIPPED", "LOCK-BUSY")
# THE STOP TERMS (KD-278). MEMORY_STOP leads to RETRY, a second in a row to PAUSE; TIME_STOP to PAUSE at once. A
# LIVENESS-FAILED run that exited on a fault (EXITED_ERROR_RESULTS, main "exited") or crashed (CRASH_SIGNALS) leads to
# RESTORE; an outside kill (OUTSIDE_SIGNALS) and anything missing or unnamed are read by hand (term 3).
# What systemd writes, MEASURED on Helsinki, systemd 255.4, transient units, 2026-12-28: EXIT_STATUS carries the signal
# NAME, never its number. SIGKILL -> result "signal", killed/KILL. SIGTERM -> result "success", killed/TERM (a clean
# signal for systemd, so the result alone would read it as a fault exit). SIGSEGV, SIGABRT -> "core-dump", dumped/SEGV,
# dumped/ABRT. The runtime limit -> "timeout", killed/TERM, or killed/KILL when the process ignores TERM.
MEMORY_STOP = "oom-kill"
TIME_STOP = "timeout"
EXITED_ERROR_RESULTS = ("success", "exit-code")
CRASH_SIGNALS = ("SEGV", "ABRT", "BUS")
OUTSIDE_SIGNALS = ("KILL", "TERM")
STOPPING_ACTIONS = ("PAUSE", "RESTORE")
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
        key = rec.get("invocation") if isinstance(rec, dict) else None
        if not isinstance(key, str) or not key:
            key = "<no invocation: %s>" % name           # a named bucket, so the unmatched list still sorts
        out.setdefault(key, []).append(rec)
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
    for k in ("tombstone_bad_lines", "error_abandoned", "buckets_behind", "buckets_skipped_too_old", "buckets_read"):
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


def lock_skip(sp, rc, inv):
    """True when this run is follow_up.py's own lock skip and nothing else: systemd says exit-code, the main process
    and the child both exited SKIP_EXIT, and the child's outcome record says skipped with no page, no stage error, no
    bad tombstone line and no abandoned check."""
    if (sp.get("service_result"), sp.get("exit_code"), sp.get("exit_status")) != ("exit-code", "exited",
                                                                                str(SKIP_EXIT)):
        return False
    if rc is None or rc.get("invocation") != inv:
        return False
    # By field, never dict equality (Langston C-1, 1586987694515425383): a field added to the child record by
    # measured_run.py must not turn every lock skip into a failed run.
    child = rc.get("child") if isinstance(rc.get("child"), dict) else {}
    if child.get("how") != "exited" or child.get("code") != SKIP_EXIT:
        return False
    oc = rc.get("child_outcome")
    if outcome_problems(oc, inv, SKIP_EXIT):
        return False
    return (oc["skipped"] is True and not oc["pages"] and not oc["stage_errors"] and not oc["tombstone_bad_lines"]
            and not oc["error_abandoned"])


def broken_skip_record(sp, rc, inv):
    """For a stop systemd reports as a lock skip (exit-code, main exited SKIP_EXIT) that lock_skip() refused: why its
    record cannot be read (empty list: it can, so the refusal stands as a failed run). A missing or broken record is
    not a result -- it never brings the old version back; the run is read by hand (PM 1586990247487602760, line 3 of
    the restore term). A record that is whole and says the run did more than skip, or whose child exited otherwise,
    is a result and stays LIVENESS-FAILED."""
    if (sp.get("service_result"), sp.get("exit_code"), sp.get("exit_status")) != ("exit-code", "exited",
                                                                                str(SKIP_EXIT)):
        return []
    if rc is None:
        return ["exit %d with no parent receipt (%s)" % (SKIP_EXIT, "; ".join(sp.get("faults") or ["no fault recorded"]))]
    if rc.get("invocation") != inv:
        return ["exit %d: receipt invocation %r does not match %r" % (SKIP_EXIT, rc.get("invocation"), inv)]
    child = rc.get("child")
    if not isinstance(child, dict) or "how" not in child or "code" not in child:
        return ["exit %d: the receipt holds no child exit" % SKIP_EXIT]
    return ["exit %d: %s" % (SKIP_EXIT, p) for p in outcome_problems(rc.get("child_outcome"), inv, SKIP_EXIT)]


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
             stoppost_faults=sp.get("faults"), main_exit_code=sp.get("exit_code"), main_exit_status=sp.get("exit_status"))
    # Leg 1 is an ALLOWLIST (Langston, A4b CHANGES): the unit carries no SuccessExitStatus=, so "success" and
    # "exit-code" are the only results a healthy run can produce. A missing result, "oom-kill", "timeout", "signal",
    # "core-dump" or anything else fails it and is named; "not oom-kill" credited every other value and an absent one.
    g["legs"][1] = sp.get("service_result") in LEG1_RESULTS
    exited = sp.get("exit_code") == "exited" and sp.get("exit_status") in ("0", "1")
    code = int(sp.get("exit_status")) if exited else None
    if exited and rc is not None and rc.get("invocation") == inv:
        child = rc.get("child") or {}
        exited = child.get("how") == "exited" and child.get("code") == code
    g["legs"][2] = exited
    if lock_skip(sp, rc, inv):
        # Provisional: grade() keeps it LOCK-SKIPPED only straight after a killed run, else LOCK-BUSY.
        g["outcome"] = "LOCK-SKIPPED"
        # Leg 2 was computed against exits 0/1 above; lock_skip() has just proved parent and child agree at 75, so the
        # record must not say the exit failed (Langston 1586994630564778196 F3).
        g["legs"][2] = True
        g["why"].append("exit %d: the cycle skipped on a held periodic lock and did nothing else" % SKIP_EXIT)
        return g
    broken = broken_skip_record(sp, rc, inv)
    if broken:
        g["legs"][2] = None
        g["outcome"], g["why"] = "NO-RECEIPT", broken
        return g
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
             buckets_read=oc["buckets_read"],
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
    errs = rc.get("sample_errors")
    if not isinstance(errs, int) or isinstance(errs, bool) or errs != 0:
        thin.append("sample_errors %r: a read error leaves a window no gap measures" % (errs,))
    t0, t1 = rc.get("started_at"), rc.get("ended_at")
    if not all(isinstance(t, (int, float)) and not isinstance(t, bool) for t in (t0, t1)) or t1 <= t0:
        thin.append("no usable run span (started_at %r, ended_at %r)" % (t0, t1))
    else:
        g["coverage"] = round(samples * SAMPLE_S / (t1 - t0), 4)
        if g["coverage"] < MIN_COVERAGE:
            thin.append("samples cover %.4f of the run < %s" % (g["coverage"], MIN_COVERAGE))
    if thin:
        g["outcome"], g["why"] = "NO-RECEIPT", thin
        return g
    g["legs"][3] = four < LEG3_BYTES
    g["legs"][4] = rss < LEG4_KIB
    g["outcome"] = "PASS" if g["legs"][3] and g["legs"][4] else "BOUND-BREACHED"
    if g["outcome"] == "BOUND-BREACHED":
        g["why"].append("four-term %d vs %d; ru_maxrss %d KiB vs %d" % (four, LEG3_BYTES, rss, LEG4_KIB))
        dl = g.get("dead_jsonl_lines")
        g["why"].append("RATCHET: diagnose against dead_jsonl_lines %d before proposing a higher line" % dl
                        if isinstance(dl, int) and not isinstance(dl, bool) else
                        "RATCHET: no dead_jsonl_lines on this run, so the breach cannot be read against the dead "
                        "set; recover it before proposing a higher line")
    return g


def verdict(grades, deciding=DECIDING_RUNS):
    counted = [g for g in grades if g["outcome"] in COUNTED]
    for i, g in enumerate(counted[:deciding], 1):
        if g["outcome"] != "PASS":
            return "NOT-FIXED", "counted run %d of %d is %s (%s)" % (i, deciding, g["outcome"], g["invocation"])
    if len(counted) >= deciding:
        return "FIXED", "the first %d counted runs all PASS" % deciding
    return "PENDING", "%d of %d counted runs so far, all PASS" % (len(counted), deciding)


def journal_starts(lines, unit=UNIT):
    """{invocation: observed start} -- the earliest journal timestamp (__REALTIME_TIMESTAMP, microseconds) of each
    invocation of `unit`, in seconds. Every run that started has one, a killed or failed run included."""
    out = {}
    for line in lines:
        line = line.strip()
        if not line:
            continue
        try:
            e = json.loads(line)
            if e.get("_SYSTEMD_UNIT") != unit and e.get("UNIT") != unit:
                continue
            inv = e.get("_SYSTEMD_INVOCATION_ID") or e.get("INVOCATION_ID")
            t = int(e["__REALTIME_TIMESTAMP"]) / 1e6
        except (ValueError, KeyError, TypeError):
            continue                          # journal_invocations refuses a torn line; a line with no time adds none
        if inv and (inv not in out or t < out[inv]):
            out[inv] = t
    return out


def real_predecessor(grades, i):
    """THE ONE PREDECESSOR RULE (Langston 1586991008292274310 finding, PM 1586990247487602760): the index of the nearest
    run before run i whose outcome is not a lock skip, or None. A lock skip read nothing and moved no cursor, so it is
    never the run another run is judged against. Used by the kill lookback, by the cadence, and by the two-stops
    chain of the stop terms (run_action, KD-278).
    Passing a run over LENGTHENS the cadence, the side that can make a run read steady and close the batch, so the rule
    rests on one invariant (Langston 1586998279575572593 point 1): every run in LOCK_SKIPS consumed no bucket and left
    the cursor untouched. Child half: follow_up.py:659-668 takes the periodic lock before anything else in the cycle
    and, not holding it, sets `skipped` and returns -- before the journal fold, the bucket read and the cursor save.
    Grader half: lock_skip() admits only a run whose own outcome record says skipped with no page, no stage error,
    no bad tombstone line and no abandoned check; LOCK-BUSY is a relabelled LOCK-SKIPPED, never anything else.
    A NO-RECEIPT run is NOT passed over, deliberately: what it read is unknown, and keeping it as the predecessor
    can only shorten the cadence, which makes the next run read unsteady, never steady (point 2)."""
    j = i - 1
    while j >= 0 and grades[j]["outcome"] in LOCK_SKIPS:
        j -= 1
    return j if j >= 0 else None


def steady_of(grades, i, starts):
    """(steady, cadence_hours, why) for run i (Langston C-4 ruling, 1585696809827967217).
    STEADY = no bucket skipped as too old AND buckets read <= the bucket hours since the previous run started.
    (i) The cadence is the OBSERVED start of the previous run in the population (real_predecessor: lock skips are
        passed over, they read nothing), whatever its outcome -- a failed run still started and still ticked --
        never the timer's schedule. Buckets are clock hours, so the cadence is
        the number of clock-hour boundaries between the two starts (a 1.98 h gap that crosses two is 2).
    (ii) Run 1 has no predecessor, so it is never steady (DECIDING_RUNS covers it).
    (iii) STEADY IS NOT CAUGHT UP: at a 2 h cadence buckets_behind settles at 1 and stays there."""
    g = grades[i]
    if i == 0:
        return False, None, "run 1 of the population has no predecessor, so it cannot be steady"
    if g.get("kind") == "cursor-lost":
        return False, None, "the run lost its cursor: it read one hour by construction, which says nothing of pace"
    if not isinstance(g.get("buckets_read"), int) or not isinstance(g.get("buckets_skipped_too_old"), int):
        return None, None, "no outcome record figures to judge steadiness"
    j = real_predecessor(grades, i)
    if j is None:
        return False, None, "only lock skips came before it, so it has no predecessor that read"
    t, tp = (starts or {}).get(g["invocation"]), (starts or {}).get(grades[j]["invocation"])
    if t is None or tp is None:
        return None, None, "no observed start for this run or the one before it"
    hours = int(t // 3600) - int(tp // 3600)
    # buckets_read >= 1 (Langston item 6): two starts inside one clock hour (a hand start beside the timer tick)
    # give hours 0, and a run that read nothing must not grade steady -- or the close lands on it.
    ok = g["buckets_skipped_too_old"] == 0 and 1 <= g["buckets_read"] <= hours
    return ok, hours, "read %d bucket(s) over a %d h cadence, %d too old" % (
        g["buckets_read"], hours, g["buckets_skipped_too_old"])


def close_condition(grades, v):
    """C-4 (ruled): the batch closes only when the verdict is FIXED AND a counted STEADY run has PASSED.
    Returns (ready, why, open_item): a close on a steady run that is not also normal carries a named open item."""
    steady = [g for g in grades if g.get("steady") is True and g["outcome"] == "PASS"]
    if v != "FIXED":
        return False, "verdict is %s" % v, None
    if not steady:
        return False, "FIXED, but no steady run has passed yet (C-4)", None
    s0 = steady[0]
    if s0.get("kind") == "normal":
        return True, "FIXED, and steady normal run %s passed" % s0["invocation"], None
    return True, "FIXED, and steady run %s passed" % s0["invocation"], (
        "OPEN ITEM (C-4 (iii)): the close lands on a run that is steady but NOT caught up -- cadence %s h, "
        "buckets_behind %s. The bound does not drain a backlog (follow_up.py RUN_BUDGET_S comment), so the measured "
        "cadence and the deferral history go into the close record as a named item with a home." % (
            s0.get("cadence_hours"), s0.get("buckets_behind")))


def prediction(grades, expected):
    """C-2/C-5: the published N -- runs before the first STEADY run -- against the graded population, with the same
    steady predicate predict_catchup uses, so the comparison can complete at any cadence. Every run that read counts
    toward the observed N, whatever its outcome; a lock skip does not -- it read no bucket and moved no cursor, so
    predict_catchup has no run to match it (Langston 1586994630564778196). A cursor-lost run voids the comparison."""
    n = 0
    for i, g in enumerate(grades):
        if g.get("kind") == "cursor-lost":
            return {"expected": expected, "observed": n, "complete": True, "match": None,
                    "why": "run %d lost its cursor, which ends the lineage the prediction was made on" % (i + 1)}
        if g.get("steady") is True:
            return {"expected": expected, "observed": n, "complete": True, "match": n == expected}
        if g["outcome"] not in LOCK_SKIPS:
            n += 1
    return {"expected": expected, "observed": n, "complete": False, "match": None}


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
        steady = i > 1 and too_old == 0 and read <= period_hours
        rows.append({"run": i, "hour": t.strftime("%Y-%m-%dT%H"), "unread": backlog, "read": read,
                     "buckets_behind": behind, "pages": bool(too_old or behind >= BUCKETS_BEHIND_PAGE),
                     "steady": steady})
        # ⚠️ STEADY IS NOT NORMAL: at a cadence of p hours every run reads p buckets, so buckets_behind settles at
        #    p - 1 (follow_up's own formula) and is 0 only when p == 1. The table stops at the first steady run.
        #    Run 1 is never steady: it has no predecessor (steady_of, Langston C-4 (ii)), here as in the grade.
        if steady:
            break
        last += timedelta(hours=read)
        t += timedelta(hours=period_hours)
    return {"cursor": last_bucket, "first_run_hour": rows[0]["hour"], "period_hours": period_hours,
            "run1_exact": {k: rows[0][k] for k in ("unread", "read", "buckets_behind")}
            | {"buckets_skipped_too_old": max(0, rows[0]["unread"] - CATCHUP_MAX_BUCKETS)}, "runs": rows,
            "runs_before_steady": sum(not r["steady"] for r in rows),
            "catchup_runs": sum(r["buckets_behind"] > 0 or r["unread"] > CATCHUP_MAX_BUCKETS for r in rows),
            "paging_runs": sum(r["pages"] for r in rows),
            "first_steady_run": next((r["run"] for r in rows if r["steady"]), None),
            "first_normal_run": next((r["run"] for r in rows if r["buckets_behind"] == 0), None)}


def deploy_boundary(invocations, starts, installed_at):
    """{installed_at, earliest_observed_start}; refuses a population that straddles the install (Langston item 1)."""
    placed = [(starts or {}).get(inv) for inv in invocations]
    unplaced = [inv for inv, t in zip(invocations, placed) if t is None]
    before = [inv for inv, t in zip(invocations, placed) if t is not None and t < installed_at]
    if before:
        raise Refusal("%d graded run(s) started before the install stamp %s (first: %s): the population straddles the "
                      "deploy -- re-take the journal from the install" % (len(before), installed_at, before[0]))
    if unplaced:
        raise Refusal("%d graded run(s) have no observed start to place against the install (first: %s)"
                      % (len(unplaced), unplaced[0]))
    return {"installed_at": installed_at, "earliest_observed_start": min(placed) if placed else None}


def parse_stamp(text):
    """An ISO 8601 UTC stamp to epoch seconds; a stamp with no zone refuses (the journal's clock is UTC)."""
    from datetime import datetime
    t = datetime.fromisoformat(str(text).strip().replace("Z", "+00:00"))
    if t.tzinfo is None:
        raise ValueError("install stamp %r carries no time zone" % (text,))
    return t.timestamp()


def longest_skip_run(grades):
    """The longest unbroken run of lock skips (either name) in the population, in runs."""
    best = cur = 0
    for g in grades:
        cur = cur + 1 if g["outcome"] in LOCK_SKIPS else 0
        best = max(best, cur)
    return best


def run_action(grades, i):
    """(action, why) for run i under the stop terms (KD-278; see the module docstring). Reads the outcome and
    systemd's own result only; the chain of memory stops passes over lock skips by the one predecessor rule."""
    g = grades[i]
    o, res = g["outcome"], g.get("service_result")
    if o == "NO-RECEIPT":
        return "READ-BY-HAND", "no usable run record: not a result, Infra reads this run by hand (KD-278 term 3)"
    if o == "CURSOR-LOST":
        return "TO-KYLE", "the run lost its cursor; the old version would read the same lost cursor (C-2)"
    if o == "BOUND-BREACHED":
        return "KEEP", "finished over the memory line: not fixed, the new version stays (KD-274 term 2)"
    if o != "LIVENESS-FAILED":
        return None, None
    if res == TIME_STOP:
        return "PAUSE", "stopped at the 4-hour limit: Infra pauses the job, PM takes it to Kyle (KD-278 term 2)"
    if res == MEMORY_STOP:
        j = real_predecessor(grades, i)
        prev = grades[j] if j is not None else {}
        if prev.get("outcome") == "LIVENESS-FAILED" and prev.get("service_result") == MEMORY_STOP:
            return "PAUSE", ("second memory stop in a row (after %s): Infra pauses the job, PM takes it to Kyle "
                             "(KD-278 term 2)" % prev["invocation"])
        if prev.get("outcome") == "NO-RECEIPT":
            return "READ-BY-HAND", ("a memory stop straight after a run with no usable record (%s): the chain cannot "
                                    "be read across a broken record, so it is neither a retry nor a pause; Infra reads "
                                    "it by hand (KD-278 terms 2-3)" % prev["invocation"])
        return "RETRY", "stopped for memory: the new version stays and tries again; PM tells Kyle (KD-278 term 1)"
    how, sig = g.get("main_exit_code"), g.get("main_exit_status")
    if how == "exited" and res in EXITED_ERROR_RESULTS:
        return "RESTORE", ("a real error (systemd result %r, exited %s): the old version comes back, PM told first "
                           "(KD-278 term 3)" % (res, sig))
    if how in ("killed", "dumped") and sig in CRASH_SIGNALS:
        return "RESTORE", ("crashed on SIG%s: a real error, the old version comes back, PM told first "
                           "(KD-278 term 3)" % (sig,))
    if how == "killed" and sig in OUTSIDE_SIGNALS:
        return "READ-BY-HAND", ("killed by SIG%s from outside (an outside kill, or a host-level memory kill): no evidence "
                                "the new version is faulty, Infra reads this run by hand (KD-278 term 3)" % (sig,))
    return "READ-BY-HAND", ("systemd result %r, main %s/%s, is missing or not one the terms name: not a result, Infra "
                            "reads this run by hand (KD-278 term 3)" % (res, how, sig))


def stop_terms(grades):
    """The grade-level summary of the stop terms (KD-278)."""
    at = next((i for i, g in enumerate(grades) if g.get("action") in STOPPING_ACTIONS), None)
    first = None if at is None else grades[at]
    # Runs after the first stop other than lock skips (a NO-RECEIPT run counts: the job did run). Not the COUNTED set.
    after = 0 if at is None else sum(1 for g in grades[at + 1:] if g["outcome"] not in LOCK_SKIPS)
    return {"first_stop": None if first is None else {"invocation": first["invocation"], "action": first["action"],
                                                      "why": first["action_why"]},
            "ran_past_stop": after,
            "memory_stops": sum(g["outcome"] == "LIVENESS-FAILED" and g.get("service_result") == MEMORY_STOP
                                for g in grades),
            "tell_kyle": [g["invocation"] for g in grades if g.get("action") == "RETRY"],
            "read_by_hand": [g["invocation"] for g in grades if g.get("action") == "READ-BY-HAND"],
            "damage": "NOT GRADED: whether the new version damaged the study's files (KD-278 term 3) is not in the "
                      "stop-post record or the journal; Infra checks it by hand"}


def grade(invocations, mirror, expected_catchup=None, starts=None, installed_at=None):
    boundary = None if installed_at is None else deploy_boundary(invocations, starts, installed_at)
    grades = [grade_run(inv, mirror.get(inv, [])) for inv in invocations]
    for i, g in enumerate(grades):
        if g["outcome"] != "LOCK-SKIPPED":
            continue
        j = real_predecessor(grades, i)
        chain = i - (-1 if j is None else j)
        prior = grades[j] if j is not None else None
        killed = (prior is not None and prior["outcome"] == "LIVENESS-FAILED"
                  and prior.get("service_result") in KILL_RESULTS)
        if not killed or chain > MAX_SKIPS_AFTER_KILL:
            g["outcome"] = "LOCK-BUSY"
            g["why"].append("no killed run before it: another periodic job held the lock" if not killed else
                            "skip %d in a row after the kill, past %d" % (chain, MAX_SKIPS_AFTER_KILL))
    for i, g in enumerate(grades):
        g["observed_start"] = (starts or {}).get(g["invocation"])
        g["steady"], g["cadence_hours"], g["steady_why"] = steady_of(grades, i, starts)
        g["action"], g["action_why"] = run_action(grades, i)
    unmatched = sorted(k for k in mirror if k not in set(invocations))
    v, why = verdict(grades)
    ready, ready_why, open_item = close_condition(grades, v)
    out = {"runs": grades, "unmatched_records": unmatched, "verdict": v, "verdict_why": why,
           "close_ready": ready, "close_why": ready_why, "close_open_item": open_item,
           "no_receipt": sum(g["outcome"] == "NO-RECEIPT" for g in grades),
           "lock_skipped": sum(g["outcome"] == "LOCK-SKIPPED" for g in grades),
           "lock_busy": sum(g["outcome"] == "LOCK-BUSY" for g in grades),
           "lock_skip_longest_run": longest_skip_run(grades), "deploy_boundary": boundary,
           "stop_terms": stop_terms(grades)}
    if expected_catchup is not None:
        out["prediction"] = prediction(grades, expected_catchup)
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--mirror", help="the review folder's measure/ directory")
    ap.add_argument("--journal", help="journalctl -u %s -o json output" % UNIT)
    ap.add_argument("--expect-catchup", type=int,
                    help="the published N before run 1: runs before the first steady run (C-2/C-5)")
    ap.add_argument("--installed-at", help="REQUIRED to grade: the install stamp, ISO 8601 UTC (Langston item 1)")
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
    if not a.mirror or not a.journal or not a.installed_at:
        print("REFUSED: --mirror, --journal and --installed-at are required to grade", file=sys.stderr)
        return 2
    try:
        installed_at = parse_stamp(a.installed_at)
        with open(a.journal, "r", encoding="utf-8") as fh:
            jlines = fh.readlines()
        invs = journal_invocations(jlines)
        starts = journal_starts(jlines)
        mirror = load_mirror(a.mirror)
        res = grade(invs, mirror, a.expect_catchup, starts, installed_at)
    except (Refusal, OSError, ValueError) as exc:
        print("REFUSED: %s" % exc, file=sys.stderr)
        return 2
    print(json.dumps(res, indent=1, sort_keys=True, default=str))
    return 0


if __name__ == "__main__":
    sys.exit(main())
