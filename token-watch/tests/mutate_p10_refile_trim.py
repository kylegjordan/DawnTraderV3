#!/usr/bin/env python3
"""P10 re-file trim mutants (B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9 reopen, Langston 2026-12-04 `1578218950762700941`).
Run from anywhere (CI runs it from the repo root):
    python3 token-watch/tests/mutate_p10_refile_trim.py
It mutates a SCRATCH COPY of token-watch/ in a temp directory, never the checkout.
exit 0 = every mutant killed (its test file exits non-zero WITH a FAIL line). NOT-APPLIED counts as a failure.
Each mutant removes or weakens ONE guard of `_trim_refiled` / its call site, so a kill proves that guard is what makes
its check in tests/test_p10_refile_trim.py pass. Not mutated, by design: the per-batch `lock_beat()` heartbeat and the
cursor-directory fsync (their effect is crash durability, which no in-process test can observe)."""
import os, shutil, subprocess, sys, tempfile

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH = tempfile.mkdtemp(prefix="tw-mut-p10t-", dir=os.path.expanduser("~"))   # beside the test's own scratch
WORK = os.path.join(SCRATCH, "token-watch")
shutil.copytree(PKG, WORK, ignore=shutil.ignore_patterns("__pycache__"))
os.chdir(WORK)

NL = chr(10)
T = "tests/test_p10_refile_trim.py"
FU = "follow_up.py"


def m(name, old, new, f=FU):
    return (name, T, [(f, old, new)])


ADV = "        _advance_cursor(buckets or [now.replace(minute=0, second=0, microsecond=0)])" + NL
STAGE = "        if trim[\"abandoned\"] is not None:" + NL + "            stats[\"stage_errors\"].append(\"refile_trim\")" + NL

MUTANTS = [
    # what is removed
    m("the trim removes a reserve-observed line",
      "if pos not in reserve_set and (t > st_t or (t == st_t and pos >= st_pos)):",
      "if (t > st_t or (t == st_t and pos >= st_pos)):"),
    m("the trim keeps the line the bound stopped on", "pos >= st_pos", "pos > st_pos"),
    m("a blank line takes a position",
      "                            blank += 1" + NL + "                            continue",
      "                            blank += 1" + NL + "                            pos += 1" + NL + "                            continue"),
    m("a blank line is dropped, not kept",
      "                            wf.write(line)" + NL + "                            blank += 1",
      "                            blank += 1"),
    m("not-yet-due removals are counted as deferred", "nyd += 1", "deferred += 1"),
    m("the re-file does not count what it wrote", "                    refiled_n += 1" + NL, ""),
    # the guards
    m("no count match before any rename", "if removed_total != refiled_n:", "if False:"),
    m("no size check when the bucket is opened", "if st.st_size != run_sizes[b]:", "if False:"),
    m("no size check after the bucket is read", "if os.fstat(fh.fileno()).st_size != st.st_size:", "if False:"),
    m("no identity/size check at the rename", "if cur.st_ino != ino or cur.st_size != size:", "if False:"),
    m("no lock check at the rename", "if not lock_beat():", "if False:"),
    m("an appeared bucket is not refused", "            if b not in run_sizes:" + NL,
      "            if False:" + NL),
    # the call site
    ("the trim runs BEFORE the cursor advance", T,
     [(FU, ADV, ""), (FU, STAGE, STAGE + ADV)]),
    m("the trim runs on an unbounded run", "if stopped is not None and trim[\"abandoned\"] is None:",
      "if trim[\"abandoned\"] is None:"),
    m("an abandoned trim does not fail the unit", "            stats[\"stage_errors\"].append(\"refile_trim\")",
      "            pass"),
    m("stale trim temps are never removed",
      "trim[\"stale_tmp_removed\"] = _remove_stale_trim_tmps(os.path.dirname(due_path(now)))",
      "trim[\"stale_tmp_removed\"] = 0"),
    m("the stale-temp sweep removes any .tmp", "if name.endswith(\".tmp\") and TRIM_TMP_MARK in name:",
      "if name.endswith(\".tmp\"):"),
    m("temps are left behind on an abandon", "for p in [tmp] + [pl[1] for pl in plans]:", "for p in []:"),
    # the counts (Langston Step-4 clear `1578260354109145152`: the pre-fix shape, counted at the read)
    ("the by-kind counts are taken at the read, not the rename", T,
     [(FU, "\"lines_removed_not_yet_due\": nyd}" + NL,
       "\"lines_removed_not_yet_due\": nyd}" + NL + "            _add_counts(out, kinds)" + NL),
      (FU, "                out[\"buckets_untouched\"] += 1" + NL + "                _add_counts(out, kinds)" + NL,
       "                out[\"buckets_untouched\"] += 1" + NL),
      (FU, "            _add_counts(out, kinds)" + NL + "    except _TrimAbort", "    except _TrimAbort")]),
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
