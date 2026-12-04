# B-TOKEN-WATCH-FOLLOWUP-MEMORY, AMENDMENT 19 rider (Langston ruling 1578201508191797472): the bounded runs'
# start offsets and the AMENDMENT 17 late-pass upper bound under the run budget. Read-only.
# Run on staging as root:  python3 <this file>      (reads the token-watch-followup unit journal only)
# Population: every follow-up run whose journal segment carries the "follow-up bounded at" warning
# (logged at the end of the re-file block, follow_up.py:717). A run = "Starting" line to the next "Starting".
# Bound A (Langston's form): 240 * max(0, 10 - d), d = start offset in minutes past the hour (T_due = 40.0).
# Bound B (measured): 240 * max(0, 50 - e), e = minutes from the top of the START hour to the bound warning,
#   i.e. the EARLIEST point the registered pass could start (it sits after :717 and before promote.run, :776).
# Both capped at 1,500 per run (AMENDMENT 17). Both are UPPER bounds on a pass that was never built.
import subprocess, re, datetime as D
out = subprocess.run(["journalctl", "-u", "token-watch-followup.service", "--since", "2026-11-28",
                      "-o", "short-iso-precise", "--no-pager"], capture_output=True, text=True).stdout
P = lambda x: D.datetime.fromisoformat(x[:26].replace(",", "."))
runs, cur = [], None
for l in out.splitlines():
    p = l.split(None, 1)
    if len(p) < 2:
        continue
    ts = p[0]
    if "Starting token-watch-followup" in l:
        cur = {"start": ts, "warn": None, "end": None, "res": None}; runs.append(cur); continue
    if cur is None:
        continue
    if re.search(r"follow-up bounded at \d+s: \d+ deferred", l):
        cur["warn"] = ts
    if "Deactivated successfully" in l:
        cur["end"], cur["res"] = ts, "exit0"
    elif "Failed with result" in l:
        cur["end"], cur["res"] = ts, "failed"
A = B = n = n10 = 0
for r in runs:
    if not r["warn"]:
        continue
    st, w = P(r["start"]), P(r["warn"])
    top = st.replace(minute=0, second=0, microsecond=0)
    d = (st - top).total_seconds() / 60
    e = (w - top).total_seconds() / 60
    a = min(1500, 240 * max(0, 10 - d)); b = min(1500, 240 * max(0, 50 - e))
    done = r["end"] is not None
    if done:
        n += 1; A += a; B += b; n10 += d < 10
    print("%s start %s d=%5.2f T_due=%5.2f e=%6.2f boundA=%4.0f boundB=%4.0f %s" % (
        "RUN " if done else "OPEN", r["start"][:19], d, (w - st).total_seconds() / 60, e, a, b, r["res"] or "running"))
print("COMPLETED_BOUNDED_RUNS", n, "STARTED_BEFORE_10", n10, "SUM_BOUND_A", round(A), "SUM_BOUND_B", round(B))
