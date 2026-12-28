#!/usr/bin/env python3
"""P10 run-bound / exit-rule / fresh-clock mutants (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 Step 9, Langston 2026-12-01
`1577365145288573021`). Run from anywhere (CI runs it from the repo root):
    python3 token-watch/tests/mutate_p10_bound_exit.py
It mutates a SCRATCH COPY of token-watch/ in a temp directory, never the checkout.
exit 0 = every mutant killed (its test file exits non-zero WITH a FAIL line). NOT-APPLIED counts as a failure."""
import os, shutil, subprocess, sys, tempfile

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH = tempfile.mkdtemp(prefix="tw-mut-p10b-", dir=os.path.expanduser("~"))   # beside the test's own scratch
WORK = os.path.join(SCRATCH, "token-watch")
shutil.copytree(PKG, WORK, ignore=shutil.ignore_patterns("__pycache__"))
os.chdir(WORK)

NL = chr(10)
T = "tests/test_p10_bound_exit.py"
FU = "follow_up.py"


def m(name, old, new, f=FU):
    return (name, T, [(f, old, new)])


MUTANTS = [
    # (a) the bound, the tier order, the reserve
    m("(a) the bound never stops the run", "                if _elapsed() >= RUN_BUDGET_S:", "                if False:"),
    m("(a) tiers run longest-first", "TIERS = (0, 1, 2)", "TIERS = (2, 1, 0)"),
    m("(a) an unknown label runs FIRST", "TIER_OF.get(age, 2)", "TIER_OF.get(age, 0)"),
    m("(a) bounded flag never set", "stats[\"bounded\"] = stopped is not None", "stats[\"bounded\"] = False"),
    m("(a) the reserve takes nothing", "for pos, e in _positions(buckets) if e.get(\"deferrals\")",
      "for pos, e in _positions(buckets) if False"),
    m("(a) the reserve takes the NEWEST deferrals", "heapq.nsmallest(RESERVE_CAP", "heapq.nlargest(RESERVE_CAP"),
    m("(a) the reserve ignores its share", "if _elapsed() >= RESERVE_SHARE * RUN_BUDGET_S:", "if False:"),
    # (a) the re-file
    m("(a) deferrals is not incremented", "n = int(e.get(\"deferrals\", 0)) + 1", "n = int(e.get(\"deferrals\", 0))"),
    m("(a) deferred_since is overwritten each run", "d.setdefault(\"deferred_since\", now.isoformat())",
      "d[\"deferred_since\"] = now.isoformat()"),
    m("(a) the re-file drops the entry the bound stopped on", "(t == st_t and pos < st_pos)",
      "(t == st_t and pos <= st_pos)"),
    m("(a) the re-file skips the tier the bound stopped in", "if t < st_t:", "if t <= st_t:"),
    m("(a) a not-yet-due entry is counted as deferred",
      # anchored with its next line: the Step-9-reopen trim (12-04) carries the same test, counting, not re-filing
      "if due_at and due_at > dnow_iso:" + NL + "                        batch.append(e)",
      "if False:" + NL + "                        batch.append(e)"),
    m("(a) a deferred entry is dropped", "                        batch.append(d)" + NL, ""),
    m("(a) the final partial batch is not written", "            if batch:" + NL + "                _append_many(target, batch)",
      "            if False:" + NL + "                _append_many(target, batch)"),
    m("(a) re-filed into the CURRENT hour", "target = due_path(now + timedelta(hours=1))", "target = due_path(now)"),
    m("(a) deferred_by_bound not counted", "                        stats[\"deferred_by_bound\"] += 1" + NL, ""),
    # (c) the fresh clock
    m("(c) the observation is stamped at run start", "t_obs = clk()", "t_obs = now"),
    m("(c) the never-early check uses run start", "due_at > clk().isoformat()", "due_at > now.isoformat()"),
    m("(c) the death is stamped at run start", "record_death(mint, t_obs,", "record_death(mint, now,"),
    # (b) the exit rule
    m("(b) exit ignores stage errors", "return 1 if (stats.get(\"stage_errors\") or stats.get(\"tombstone_bad_lines\")",
      "return 1 if (False or stats.get(\"tombstone_bad_lines\")"),
    m("(b) exit ignores tombstone bad lines", "or stats.get(\"tombstone_bad_lines\")" + NL, "or False" + NL),
    m("(b) exit ignores abandoned checkpoints", "or stats.get(\"error_abandoned\") or", "or False or"),
    m("(b) exit ignores fault pages", "or faults) else 0", "or False) else 0"),
    m("(b) exit fails on a retried error again", "or faults) else 0",
      "or faults or stats.get(\"errors\")) else 0"),
    m("(b) the backlog arms are back in the exit set",
      "BACKLOG_PAGES = frozenset({\"deferral_rising\", \"deferral_age\"})", "BACKLOG_PAGES = frozenset()"),
    m("(b) only backlog pages fail the unit", "if p.split(\":\", 1)[0] not in BACKLOG_PAGES]",
      "if p.split(\":\", 1)[0] in BACKLOG_PAGES]"),
    # (b) the carriers
    m("(b) the streak pages one run late", "if streak >= REQUEUE_STREAK_PAGE:", "if streak > REQUEUE_STREAK_PAGE:"),
    m("(b) the streak never resets",
      "streak = int(car.get(\"requeue_streak\", 0)) + 1 if density > REQUEUE_STREAK_FLOOR else 0",
      "streak = int(car.get(\"requeue_streak\", 0)) + (1 if density > REQUEUE_STREAK_FLOOR else 0)"),
    m("(b) the streak is a presence test again", "+ 1 if density > REQUEUE_STREAK_FLOOR else 0",
      "+ 1 if stats[\"error_requeued\"] > 0 else 0"),
    m("(b) the streak floor is ten times higher", "REQUEUE_STREAK_FLOOR = 0.0015", "REQUEUE_STREAK_FLOOR = 0.015"),
    m("(b) the ratio threshold is 100%", "stats[\"error_requeued\"] / stats[\"calls\"] > REQUEUE_RATIO_PAGE:",
      "stats[\"error_requeued\"] / stats[\"calls\"] > 1:"),
    m("(b) a rising deferral count never pages", "hist[-3] < hist[-2] < hist[-1]", "False"),
    m("(b) an aged deferral never pages", "if late > DEFERRAL_PAGE_S[_tier(label)]:", "if False:"),
    m("(b) buckets-behind pages one bucket late", "stats[\"buckets_behind\"] >= BUCKETS_BEHIND_PAGE:",
      "stats[\"buckets_behind\"] > BUCKETS_BEHIND_PAGE:"),
    m("(b) the carriers are never consulted", "stats[\"pages\"] = _carriers(stats)", "stats[\"pages\"] = []"),
    m("calls not counted on a successful read", "            stats[\"calls\"] += 1" + NL + "            fields = dict(state)",
      "            fields = dict(state)"),
    m("calls not counted on a failed read", "                stats[\"calls\"] += 1      # a call was made and failed",
      "                pass      # a call was made and failed"),
    # publication
    m("the deferral record is not saved", "save_state(\"follow_up_deferral\", {", "(lambda *a: None)(\"follow_up_deferral\", {"),
    m("the summary drops the deferral record", "follow_up_deferral=load_state(\"follow_up_deferral\", {}) or None,",
      "follow_up_deferral=None,", "summary.py"),
    # the outcome record (Langston C-1/C-2, B12)
    m("the outcome record drops stage_errors", '"skipped", "pages", "stage_errors", "tombstone_bad_lines"',
      '"skipped", "pages", "tombstone_bad_lines"'),
    m("the starting cursor is never recorded", '        stats["cursor_before"] = _cb.strftime("%Y-%m-%dT%H") if _cb is not None else None',
      "        pass"),
    m("the outcome record is written before the exit code", "    code = exit_code(result)" + NL + "    write_outcome(result, code)",
      "    write_outcome(result, 0)" + NL + "    code = exit_code(result)"),
]
files = sorted({f for _n, _t, edits in MUTANTS for f, _a, _b in edits})
orig = {f: open(f, encoding="utf-8").read() for f in files}
bad = 0
try:
    for name, test, edits in MUTANTS:
        texts = dict(orig)
        ok = True
        for f, a, b in edits:
            if texts[f].count(a) != 1:
                print("NOT-APPLIED %s (anchor count %d in %s)" % (name, texts[f].count(a), f))
                ok = False
                break
            texts[f] = texts[f].replace(a, b)
        if not ok:
            bad += 1
            continue
        for f in files:
            if texts[f] != orig[f]:
                open(f, "w", encoding="utf-8", newline="").write(texts[f])
        p = subprocess.run([sys.executable, test], capture_output=True, env=dict(os.environ, PYTHONDONTWRITEBYTECODE="1"), text=True, timeout=900)
        fails = [l.strip()[:110] for l in p.stdout.splitlines() if l.strip().startswith("FAIL")]
        killed = p.returncode != 0 and bool(fails)
        print(("KILLED  " if killed else "SURVIVED") + " %-50s rc=%d %s" % (name, p.returncode, fails[:1]))
        bad += not killed
        for f in files:
            open(f, "w", encoding="utf-8", newline="").write(orig[f])
finally:
    for f, t in orig.items():
        open(f, "w", encoding="utf-8", newline="").write(t)
    os.chdir(os.path.expanduser("~"))
    shutil.rmtree(SCRATCH, ignore_errors=True)        # the copy is removed, never left behind
sys.exit(1 if bad else 0)
