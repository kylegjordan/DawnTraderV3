#!/usr/bin/env python3
"""P10 install mutants (KD-271): the measuring parent, the stop-post reader, the R3 grader. Run from anywhere:
    python3 token-watch/tests/mutate_p10_measure.py
It mutates a SCRATCH COPY of token-watch/ in a temp directory, never the checkout.
exit 0 = every mutant killed (its test file exits non-zero WITH a FAIL line). NOT-APPLIED counts as a failure.
Mutants marked LINUX are killed only where the test's Linux sections run (CI, staging); elsewhere they are reported
as SKIPPED-OFF-LINUX and do not count either way, so a laptop run proves only the portable half."""
import os, shutil, subprocess, sys, tempfile

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH = tempfile.mkdtemp(prefix="tw-mut-p10m-", dir=os.path.expanduser("~"))
WORK = os.path.join(SCRATCH, "token-watch")
shutil.copytree(PKG, WORK, ignore=shutil.ignore_patterns("__pycache__"))
os.chdir(WORK)

NL = chr(10)
T = "tests/test_p10_measure.py"
LINUX = sys.platform.startswith("linux")

MUTANTS = [
    # the grader (portable)
    ("grader: leg 1 ignores a memory kill", "tools/p10_r3_grade.py",
     'g["legs"][1] = sp.get("service_result") in LEG1_RESULTS', 'g["legs"][1] = True', False),
    ("grader: leg 1 credits any result but a memory kill", "tools/p10_r3_grade.py",
     'g["legs"][1] = sp.get("service_result") in LEG1_RESULTS',
     'g["legs"][1] = sp.get("service_result") != "oom-kill"', False),
    ("grader: leg 2 ignores the exit status", "tools/p10_r3_grade.py",
     'exited = sp.get("exit_code") == "exited" and sp.get("exit_status") in ("0", "1")', 'exited = sp.get("exit_code") == "exited"', False),
    ("grader: leg 2 ignores the child's exit", "tools/p10_r3_grade.py",
     'exited = child.get("how") == "exited" and child.get("code") == code', 'exited = True', False),
    ("grader: leg 3 is <=", "tools/p10_r3_grade.py", 'g["legs"][3] = four < LEG3_BYTES', 'g["legs"][3] = four <= LEG3_BYTES', False),
    ("grader: leg 4 is <=", "tools/p10_r3_grade.py", 'g["legs"][4] = rss < LEG4_KIB', 'g["legs"][4] = rss <= LEG4_KIB', False),
    ("grader: no receipt reaches the restore (F-1)", "tools/p10_r3_grade.py",
     'g["why"].append("no parent receipt (%s)"', 'g["outcome"] = "LIVENESS-FAILED"; g["why"].append("no parent receipt (%s)"', False),
    ("grader: no stop-post record PASSES", "tools/p10_r3_grade.py", 'g["outcome"], g["why"] = "NO-RECEIPT", ["no stop-post record',
     'g["outcome"], g["why"] = "PASS", ["no stop-post record', False),
    ("grader: duplicates are graded", "tools/p10_r3_grade.py", "    if len(recs) > 1:", "    if False:", False),
    ("grader: a mismatched invocation is graded", "tools/p10_r3_grade.py",
     '    if rc.get("invocation") != inv:' + NL + '        g["outcome"] = "NO-RECEIPT"',
     '    if False:' + NL + '        g["outcome"] = "NO-RECEIPT"', False),
    ("grader: thin sampling is graded", "tools/p10_r3_grade.py", "    if samples < MIN_SAMPLES:", "    if False:", False),
    ("grader: a long gap is graded", "tools/p10_r3_grade.py", "    if gap is None or gap > MAX_GAP_S:", "    if gap is None:", False),
    # the lock skip after a kill (Langston 1586966406908477623)
    ("grader: a lock skip with a page is still a skip", "tools/p10_r3_grade.py",
     "    return (oc[\"skipped\"] is True and not oc[\"pages\"] and", "    return (oc[\"skipped\"] is True and", False),
    ("grader: any exit 75 is a lock skip (the outcome record is not read)", "tools/p10_r3_grade.py",
     "    if outcome_problems(oc, inv, SKIP_EXIT):" + NL + "        return False" + NL + "    return (",
     "    return True" + NL + "    return (", False),
    ("grader: a skip needs no killed run before it", "tools/p10_r3_grade.py",
     "        if not killed or chain > MAX_SKIPS_AFTER_KILL:", "        if chain > MAX_SKIPS_AFTER_KILL:", False),
    ("grader: any number of skips after a kill", "tools/p10_r3_grade.py",
     "        if not killed or chain > MAX_SKIPS_AFTER_KILL:", "        if not killed:", False),
    ("grader: an exit-1 error counts as a kill before a skip", "tools/p10_r3_grade.py",
     'KILL_RESULTS = ("oom-kill", "timeout", "signal", "core-dump")',
     'KILL_RESULTS = ("oom-kill", "timeout", "signal", "core-dump", "exit-code")', False),
    # Langston 1586994630564778196 F2/F3, C-1 (1586987694515425383), NO-RECEIPT routing, the one predecessor rule
    ("grader: a core dump is not a kill", "tools/p10_r3_grade.py",
     'KILL_RESULTS = ("oom-kill", "timeout", "signal", "core-dump")', 'KILL_RESULTS = ("oom-kill", "timeout", "signal")',
     False),
    ("grader: a lock skip's record says its exit failed", "tools/p10_r3_grade.py",
     '        g["legs"][2] = True' + NL, "", False),
    ("grader: the child record is compared whole (C-1)", "tools/p10_r3_grade.py",
     '    if child.get("how") != "exited" or child.get("code") != SKIP_EXIT:',
     '    if rc.get("child") != {"how": "exited", "code": SKIP_EXIT}:', False),
    ("grader: a broken exit-75 record is a failed run again", "tools/p10_r3_grade.py",
     "    broken = broken_skip_record(sp, rc, inv)" + NL, "    broken = []" + NL, False),
    ("grader: a receipt for another run is a readable exit-75 record", "tools/p10_r3_grade.py",
     '        return ["exit %d: receipt invocation %r does not match %r" % (SKIP_EXIT, rc.get("invocation"), inv)]',
     "        return []", False),
    ("grader: the predecessor is the run just before, skip or not", "tools/p10_r3_grade.py",
     '    while j >= 0 and grades[j]["outcome"] in LOCK_SKIPS:' + NL + "        j -= 1" + NL,
     "", False),
    ("grader: the cadence ignores the predecessor rule", "tools/p10_r3_grade.py",
     '(starts or {}).get(grades[j]["invocation"])', '(starts or {}).get(grades[i - 1]["invocation"])', False),
    ("grader: the prediction counts lock skips", "tools/p10_r3_grade.py",
     '        if g["outcome"] not in LOCK_SKIPS:' + NL + "            n += 1", "        n += 1", False),
    ("grader: a lock skip is a restore again", "tools/p10_r3_grade.py",
     "    if lock_skip(sp, rc, inv):", "    if False:", False),
    ("grader: the longest run of skips sums them instead", "tools/p10_r3_grade.py",
     'cur = cur + 1 if g["outcome"] in LOCK_SKIPS else 0', 'cur = cur + 1 if g["outcome"] in LOCK_SKIPS else cur',
     False),
    ("grader: NO-RECEIPT counts toward the verdict", "tools/p10_r3_grade.py",
     'COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED", "CURSOR-LOST")',
     'COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED", "CURSOR-LOST", "NO-RECEIPT")', False),
    ("grader: CURSOR-LOST is not counted", "tools/p10_r3_grade.py",
     'COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED", "CURSOR-LOST")',
     'COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED")', False),
    ("grader: the verdict reads all runs, not the first three", "tools/p10_r3_grade.py", "for i, g in enumerate(counted[:deciding], 1):",
     "for i, g in enumerate(counted, 1):", False),
    ("grader: journal keeps other units", "tools/p10_r3_grade.py",
     'exc))\n        if e.get("_SYSTEMD_UNIT") != unit and e.get("UNIT") != unit:', 'exc))\n        if False:', False),
    ("grader: journal starts keep other units", "tools/p10_r3_grade.py",
     '            if e.get("_SYSTEMD_UNIT") != unit and e.get("UNIT") != unit:', '            if False:', False),
    ("grader: journal runs with no record are dropped", "tools/p10_r3_grade.py",
     "grades = [grade_run(inv, mirror.get(inv, [])) for inv in invocations]",
     "grades = [grade_run(inv, mirror.get(inv, [])) for inv in invocations if inv in mirror]", False),
    # the stop-post reader
    ("guard: invocation not validated", "measure_stoppost.py", "    if not INV_RE.match(inv):", "    if not inv:", False),
    ("guard: owner not checked", "measure_stoppost.py", "if not stat.S_ISREG(st.st_mode) or st.st_uid != uid:",
     "if not stat.S_ISREG(st.st_mode):", True),
    ("guard: symlinks followed", "measure_stoppost.py", 'NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)', "NOFOLLOW = 0", True),
    ("guard: no size cap", "measure_stoppost.py", "    if len(data) > RECEIPT_MAX:", "    if False:", True),
    ("guard: a list receipt accepted", "measure_stoppost.py", "    if not isinstance(rec, dict):", "    if False:", True),
    ("guard: tombstone lines not counted", "measure_stoppost.py", 'n += b.count(b"\\n")', "n += 0", True),
    ("guard: a mirror fault fails the unit", "measure_stoppost.py", "rec.setdefault(\"faults\", []).append(\"mirror: %s: %s\"",
     "return 1; rec.setdefault(\"faults\", []).append(\"mirror: %s: %s\"", False),
    # the measuring parent (fork/wait4/signals: Linux)
    ("parent: exit not passed through", "measured_run.py", "        return \"exited\", c, c", "        return \"exited\", c, 0", True),
    ("parent: signal exit not 128+s", "measured_run.py", "        return \"killed\", s, 128 + s", "        return \"killed\", s, 1", True),
    ("parent: 'file' counted in the four terms", "measured_run.py", 'FOUR_TERMS = ("anon", "slab_unreclaimable", "kernel_stack", "pagetables")',
     'FOUR_TERMS = ("anon", "file", "slab_unreclaimable", "kernel_stack", "pagetables")', True),
    ("parent: last sample, not the maximum", "measured_run.py",
     "self.anon_max = anon if self.anon_max is None else max(self.anon_max, anon)", "self.anon_max = anon", True),
    ("parent: a missing term reads as zero", "measured_run.py", "four = sum(st[k] for k in FOUR_TERMS)",
     "four = sum(st.get(k, 0) for k in FOUR_TERMS)", False),   # portable since S2 (Langston (c), 2d7074760)
    ("parent: TERM never forwarded (F-2)", "measured_run.py", "                os.kill(pid, signal.SIGTERM)", "                pass", True),
    ("parent: no SIGKILL after the grace (F-2)", "measured_run.py", "                os.kill(pid, signal.SIGKILL)", "                pass", True),
    ("parent: receipts never pruned", "measured_run.py", "    for e in files[keep:]:", "    for e in files[len(files):]:", True),
    ("parent: a cgroup fault stops the child's exit passing", "measured_run.py", "        cg = None", "        return 1", True),
    ("parent: rusage not recorded", "measured_run.py", '"ru_maxrss_kib": rusage.ru_maxrss if rusage is not None else None,',
     '"ru_maxrss_kib": None,', True),
    # what the parent starts, and a start that fails (portable: section D)
    ("parent: a failed start exits 0", "measured_run.py", '        how, code, exit_for_parent = "not-started", None, 127',
     '        how, code, exit_for_parent = "not-started", None, 0', False),
    ("parent: the child is another script", "measured_run.py",
     '    return subprocess.Popen(["/usr/bin/python3", "/opt/token-watch/follow_up.py"])',
     '    return subprocess.Popen(["/usr/bin/python3", "/opt/token-watch/birthcap.py"])', False),
    # leg 2 reads the child's outcome (Langston C-1..C-4, section A')
    ("grader: any page passes a catch-up exit 1 (C-3)", "tools/p10_r3_grade.py", "    if other:", "    if False:", False),
    ("grader: an exit 1 passes with no buckets_behind page", "tools/p10_r3_grade.py",
     "    if CATCHUP_PAGE not in prefixes:", "    if False:", False),
    ("grader: stage errors ignored on an exit 1", "tools/p10_r3_grade.py", '    if oc["stage_errors"]:', "    if False:", False),
    ("grader: an abandoned checkpoint ignored on an exit 1", "tools/p10_r3_grade.py", '    if oc["error_abandoned"]:', "    if False:", False),
    ("grader: the outcome's exit code not cross-checked", "tools/p10_r3_grade.py", '    if oc.get("exit_code") != code:', "    if False:", False),
    ("grader: a lost cursor passes (C-2)", "tools/p10_r3_grade.py", '    if oc["cursor_before"] is None:', "    if False:", False),
    ("grader: the close ignores C-4", "tools/p10_r3_grade.py", "    if not steady:", "    if False:", False),
    ("grader: steadiness assumes an hourly cadence", "tools/p10_r3_grade.py",
     "    hours = int(t // 3600) - int(tp // 3600)", "    hours = 1", False),
    ("grader: run 1 can be steady", "tools/p10_r3_grade.py", "    if i == 0:", "    if False:", False),
    ("grader: a cursor-lost run can be steady", "tools/p10_r3_grade.py",
     'return False, None, "the run lost its cursor', 'pass  # "the run lost its cursor', False),
    ("grader: the prediction ends at the first normal run, not the first steady", "tools/p10_r3_grade.py",
     '        if g.get("steady") is True:\n            return {"expected"',
     '        if g.get("kind") == "normal":\n            return {"expected"', False),
    ("grader: a steady-not-normal close carries no open item", "tools/p10_r3_grade.py",
     '    if s0.get("kind") == "normal":', "    if True:", False),
    ("grader: a catch-up run is named normal (C-4)", "tools/p10_r3_grade.py",
     'kind="catch-up" if (oc["buckets_behind"] or oc["buckets_skipped_too_old"]) else "normal"', 'kind="normal"', False),
    ("grader: the prediction ignores the page threshold", "tools/p10_r3_grade.py",
     '"pages": bool(too_old or behind >= BUCKETS_BEHIND_PAGE)', '"pages": bool(too_old or behind >= 1)', False),
    ("grader: coverage is not graded", "tools/p10_r3_grade.py", '        if g["coverage"] < MIN_COVERAGE:',
     "        if False:", False),
    ("grader: sample read errors are not graded", "tools/p10_r3_grade.py",
     "    if not isinstance(errs, int) or isinstance(errs, bool) or errs != 0:", "    if False:", False),
    ("guard: a null cursor is not read as lost", "ops/followup_cursor_guard.py", "    if cb is None:", "    if False:", False),
    ("guard: a unit that does not exist reads as stopped", "ops/followup_cursor_guard.py",
     'props.get("LoadState") == "loaded" and props.get("ActiveState") == "inactive"',
     'props.get("ActiveState") == "inactive"', False),
    ("guard: the timer stop blocks", "ops/followup_cursor_guard.py", '["systemctl", "--no-block", "stop", ',
     '["systemctl", "stop", ', False),
    ("guard: a failed run with an unreadable cursor pages too", "ops/followup_cursor_guard.py",
     '        elif state == "cannot-tell" and env.get("SERVICE_RESULT") in CANNOT_TELL_RESULTS:',
     '        elif state == "cannot-tell":', False),
    ("guard: the unreadable-cursor warning is silent through the catch-up phase", "ops/followup_cursor_guard.py",
     '        elif state == "cannot-tell" and env.get("SERVICE_RESULT") in CANNOT_TELL_RESULTS:',
     '        elif state == "cannot-tell" and env.get("SERVICE_RESULT") == "success":', False),
    ("guard: the read-back names a different unit from the stop", "ops/followup_cursor_guard.py",
     '"--property=LoadState,ActiveState", "token-watch-followup.timer"]',
     '"--property=LoadState,ActiveState", "token-watch-followup-timer"]', False),
    ("guard: the lost page hides that the stop is not durable", "ops/followup_cursor_guard.py",
     '"⚠️ THE TIMER STOP IS NOT DURABLE', '"THE TIMER STOP', False),
    ("guard: the OLDEST mirrored record is read", "ops/followup_cursor_guard.py",
     "    path = os.path.join(mirror, names[-1])", "    path = os.path.join(mirror, names[0])", False),
    ("guard: a record naming another invocation is acted on", "ops/followup_cursor_guard.py",
     '    if not isinstance(rec, dict) or rec.get("invocation") != inv:', "    if not isinstance(rec, dict):", False),
    ("guard: the record size cap is not enforced", "ops/followup_cursor_guard.py",
     "        if len(data) > RECORD_MAX:", "        if False:", False),
    ("guard: a held-lock skip reads as lost (the skip flag is not read)", "ops/followup_cursor_guard.py",
     "    if sk is not False or es not in READ_EXITS:", "    if es not in READ_EXITS:", False),
    ("guard: the exit status is not read", "ops/followup_cursor_guard.py",
     "    if sk is not False or es not in READ_EXITS:", "    if sk is not False:", False),
    ("guard: a clean held-lock skip is not its own state", "ops/followup_cursor_guard.py",
     '    if sk is True and es == "75":', "    if False:", False),
    ("guard: the hold is never written", "ops/followup_cursor_guard.py",
     '            out["held"], hold_detail = write_hold(inv, hold)', '            out["held"], hold_detail = True, "not written"', False),
    ("guard: the page lets the alert be resolved before the job runs again", "ops/followup_cursor_guard.py",
     '(7) ONLY THEN resolve this alert', '(7) resolve this alert', False),
    ("guard: the page forgets the per-unit failure row that silences the restarted run", "ops/followup_cursor_guard.py",
     '(4b) look for an ACTIVE token-watch-unit-failed-', '(4b) look for an ACTIVE row-', False),
    ("guard: the stop ignores its wall-clock budget", "ops/followup_cursor_guard.py",
     "        if left <= 0:", "        if False:", False),
    ("guard: a read-back call is not cut to the time left", "ops/followup_cursor_guard.py",
     "timeout=max(1.0, min(CALL_TIMEOUT_S, left)))", "timeout=CALL_TIMEOUT_S)", False),
    ("unit: no condition holds the runs", "systemd/token-watch-followup.service",
     "ConditionPathExists=!/var/lib/token-watch-guard/followup-cursor-lost.hold", "", False),
    ("grader: a run before the install stamp is graded", "tools/p10_r3_grade.py", "    if before:", "    if False:", False),
    ("grader: a run with no observed start is graded across the boundary", "tools/p10_r3_grade.py",
     "    if unplaced:", "    if False:", False),
    ("grader: the install stamp is optional", "tools/p10_r3_grade.py",
     "    if not a.mirror or not a.journal or not a.installed_at:", "    if not a.mirror or not a.journal:", False),
    ("grader: a run that read nothing can be steady", "tools/p10_r3_grade.py",
     '1 <= g["buckets_read"] <= hours', '0 <= g["buckets_read"] <= hours', False),
    ("grader: a record with no invocation keys under None", "tools/p10_r3_grade.py",
     '            key = "<no invocation: %s>" % name', '            key = None', False),
    ("grader: the prediction ignores the cadence", "tools/p10_r3_grade.py", "        t += timedelta(hours=period_hours)",
     "        t += timedelta(hours=1)", False),
    ("grader: steady means one bucket a run whatever the cadence", "tools/p10_r3_grade.py",
     "        steady = i > 1 and too_old == 0 and read <= period_hours",
     "        steady = i > 1 and too_old == 0 and read <= 1", False),
    ("parent: the outcome file is left behind", "measured_run.py", "        os.unlink(path)", "        pass", False),
    ("parent: an oversized outcome accepted", "measured_run.py", "    if len(data) > max_bytes:", "    if False:", False),
    ("parent: the outcome never reaches the receipt", "measured_run.py", '"child_outcome": outcome,', '"child_outcome": None,', True),
    # the stop terms (KD-278; portable)
    ("stop terms: a memory stop restores", "tools/p10_r3_grade.py", 'return "RETRY", "stopped for memory', 'return "RESTORE", "stopped for memory', False),
    ("stop terms: the 4-hour stop retries", "tools/p10_r3_grade.py", 'return "PAUSE", "stopped at the 4-hour limit',
     'return "RETRY", "stopped at the 4-hour limit', False),
    ("stop terms: a second memory stop never pauses", "tools/p10_r3_grade.py",
     'if prev.get("outcome") == "LIVENESS-FAILED" and prev.get("service_result") == MEMORY_STOP:', "if False:", False),
    ("stop terms: the chain counts a lock skip as a break", "tools/p10_r3_grade.py",
     "        j = real_predecessor(grades, i)" + NL + "        prev =", "        j = i - 1 if i else None" + NL + "        prev =", False),
    ("stop terms: an unnamed systemd result restores", "tools/p10_r3_grade.py", 'return "READ-BY-HAND", ("systemd result %r, main %s/%s, is missing',
     'return "RESTORE", ("systemd result %r, main %s/%s, is missing', False),
    ("stop terms: a run with no record has no action", "tools/p10_r3_grade.py", 'return "READ-BY-HAND", "no usable run record',
     'return None, "no usable run record', False),
    ("stop terms: an exit-code fault is read by hand", "tools/p10_r3_grade.py",
     'EXITED_ERROR_RESULTS = ("success", "exit-code")', 'EXITED_ERROR_RESULTS = ("success",)', False),
    ("stop terms: a crash is read by hand", "tools/p10_r3_grade.py",
     'CRASH_SIGNALS = ("SEGV", "ABRT", "BUS")', 'CRASH_SIGNALS = ()', False),
    ("stop terms: the fault-exit arm ignores how the process ended (an outside SIGTERM restores)", "tools/p10_r3_grade.py",
     '    if how == "exited" and res in EXITED_ERROR_RESULTS:', '    if res in EXITED_ERROR_RESULTS:', False),
    ("stop terms: an outside kill restores", "tools/p10_r3_grade.py",
     'return "READ-BY-HAND", ("killed by SIG', 'return "RESTORE", ("killed by SIG', False),
    ("stop terms: a memory stop after a broken record retries", "tools/p10_r3_grade.py",
     'return "READ-BY-HAND", ("a memory stop straight after', 'return "RETRY", ("a memory stop straight after', False),
    ("stop terms: only a pause is a first stop", "tools/p10_r3_grade.py", 'if g.get("action") in STOPPING_ACTIONS), None)',
     'if g.get("action") == "PAUSE"), None)', False),
    ("stop terms: runs past the stop include lock skips", "tools/p10_r3_grade.py", 'if g["outcome"] not in LOCK_SKIPS)', "if True)", False),
    ("stop terms: a finished breach has no action", "tools/p10_r3_grade.py", 'return "KEEP", "finished over', 'return None, "finished over', False),
]

failed = 0
for name, f, old, new, linux_only in MUTANTS:
    if linux_only and not LINUX:
        print("SKIPPED-OFF-LINUX  %s" % name)
        continue
    path = os.path.join(WORK, f)
    orig = open(path, encoding="utf-8", newline="").read()
    if orig.count(old) != 1:
        print("NOT-APPLIED (%d matches)  %s" % (orig.count(old), name))
        failed += 1
        continue
    open(path, "w", encoding="utf-8", newline="").write(orig.replace(old, new))
    try:
        r = subprocess.run([sys.executable, T], capture_output=True, text=True, timeout=300)
        killed = r.returncode != 0 and "FAIL" in r.stdout
    except subprocess.TimeoutExpired:
        killed = True
    finally:
        open(path, "w", encoding="utf-8", newline="").write(orig)
    print("%s  %s" % ("KILLED  " if killed else "SURVIVED", name))
    failed += 0 if killed else 1

shutil.rmtree(SCRATCH, ignore_errors=True)
print("%d mutants, %d not killed%s" % (len(MUTANTS), failed, "" if LINUX else " (Linux-only mutants skipped)"))
sys.exit(1 if failed else 0)
