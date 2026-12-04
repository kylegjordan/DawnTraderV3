"""
token-watch -- B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9 reopen (Langston 2026-12-04, `1578218950762700941`): a bounded
follow-up run re-files every entry it did not reach into the next hour's bucket, and `_trim_refiled` then drops the
line it came from in the bucket it read -- at the moment the line becomes a copy, never before.

Every run is driven through the PRODUCTION entry point `follow_up.run_hour` over REAL bucket files written byte by
byte (no `due_now` stub), stubbing only the bucket list, the network read, the two downstream stages, tier's tail and
the elapsed-time source, which the stubbed network read advances by a fixed step per call. The direct `_trim_refiled`
calls (T7, T8, T10) exercise the guards a run cannot reach on demand.

⚠️ LINUX ONLY: the trim fsyncs directories (`os.open(dir, O_RDONLY)`), which Windows refuses -- run it where CI runs.

Run:  python3 tests/test_p10_refile_trim.py        (exit 0 = every check passed)
"""

import json
import os
import shutil
import sys
import tempfile
import types
from datetime import datetime, timedelta, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = tempfile.mkdtemp(prefix="token-watch-p10t-", dir=os.path.expanduser("~"))
os.environ["TOKEN_WATCH_ROOT"] = ROOT
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import store  # noqa: E402
import follow_up  # noqa: E402
from config import DUE_DIR  # noqa: E402

UTC = timezone.utc
PASS = FAIL = 0
NL = chr(10)
CRLF = chr(13) + chr(10)
FAKE = [0.0]
SEEN = []


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


T0 = datetime(2026, 12, 1, 12, 5, tzinfo=UTC)
HOUR = T0.replace(minute=0)
BA, BB = HOUR - timedelta(hours=2), HOUR - timedelta(hours=1)
PA, PB = store.due_path(BA), store.due_path(BB)
FWD = store.due_path(T0 + timedelta(hours=1))
PAST = (T0 - timedelta(hours=1)).isoformat()
FUTURE = (T0 + timedelta(hours=3)).isoformat()


def rec(mint, age, due_at=PAST, **kw):
    return json.dumps(dict({"mint": mint, "age": age, "due_at": due_at}, **kw), separators=(",", ":"), sort_keys=True)


# ★ THE MIXED BUCKETS. A holds a blank line, a whitespace-only line, a CRLF line and a last line with NO newline --
#   none of which may move or change; B holds every class the trim must tell apart.
A_LINES = [NL,
           rec("H00", "1h") + NL,
           rec("W00", "7d", deferrals=2, deferred_since=PAST) + CRLF,      # the reserve's one candidate
           "   " + NL,
           rec("D00", "24h") + NL,
           rec("F00", "90d", FUTURE) + NL,
           rec("H01", "1h")]                                              # no final newline
B_LINES = [rec(m, a, d) + NL for m, a, d in (
    ("H02", "1h", PAST), ("D01", "24h", PAST), ("F01", "90d", FUTURE), ("W01", "7d", PAST),
    ("D02", "24h", PAST), ("D03", "3d", PAST), ("H03", "1h", PAST), ("H04", "1h", PAST), ("H05", "6h", PAST))]
A_KEPT = "".join(A_LINES[i] for i in (0, 1, 2, 3, 6))
B_KEPT = "".join(B_LINES[i] for i in (0, 6))
REFILED = {"H04", "H05", "D00", "D01", "D02", "D03", "F00", "F01", "W01"}
ALL_MINTS = {"H00", "H01", "H02", "H03", "W00"} | REFILED


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as fh:
        fh.write(text.encode("utf-8"))


def read(path):
    with open(path, "rb") as fh:
        return fh.read().decode("utf-8")


def mints(path):
    if not os.path.exists(path):
        return []
    return [json.loads(r)["mint"] for r in open(path, encoding="utf-8") if r.strip()]


def temps():
    return sorted(n for n in os.listdir(DUE_DIR) if follow_up.TRIM_TMP_MARK in n)


def fresh(a=None, b=None):
    """Empty the due dir and the run's state, then lay down the two buckets."""
    FAKE[0] = 0.0
    if os.path.isdir(DUE_DIR):
        for n in os.listdir(DUE_DIR):
            os.remove(os.path.join(DUE_DIR, n))
    for name in ("follow_up_cursor", "follow_up_carriers", "follow_up_deferral", "last_seen"):
        try:
            os.remove(store.state_path(name))
        except FileNotFoundError:
            pass
    if a is not None:
        write(PA, a)
    if b is not None:
        write(PB, b)


def stepping(step, on_first=None):
    def token_state(mint):
        if on_first is not None and not SEEN:
            on_first()
        FAKE[0] += step
        SEEN.append(mint)
        return {"alive": True, "pairs": 1, "evidence": "pairs", "liquidity_usd": 10.0, "pair_address": "P" + mint}
    return token_state


def run_with(token_state, budget=500, append_many=None):
    """One run_hour over the REAL buckets BA, BB; the bucket list, network, downstream stages and clock stubbed."""
    SEEN.clear()
    saved = (follow_up._buckets_to_read, follow_up._buckets_too_old, follow_up.providers.token_state,
             follow_up.providers.pool_sol_reserves, follow_up.promote.run, follow_up.summary.build,
             follow_up.tier.tail_due, follow_up._monotonic, follow_up._append_many, follow_up.RUN_BUDGET_S)
    follow_up._buckets_to_read = lambda n: [BA, BB]
    follow_up._buckets_too_old = lambda n: 0
    follow_up.providers.token_state = token_state
    follow_up.providers.pool_sol_reserves = lambda pair: {"sol": 1.0, "source": "test"}
    follow_up.promote.run = lambda n: {}
    follow_up.summary.build = lambda n: {}
    follow_up.tier.tail_due = lambda n: (False, "test")
    follow_up._monotonic = lambda: FAKE[0]
    follow_up.RUN_BUDGET_S = budget
    if append_many is not None:
        follow_up._append_many = append_many
    try:
        return follow_up.run_hour(T0)
    finally:
        (follow_up._buckets_to_read, follow_up._buckets_too_old, follow_up.providers.token_state,
         follow_up.providers.pool_sol_reserves, follow_up.promote.run, follow_up.summary.build,
         follow_up.tier.tail_due, follow_up._monotonic, follow_up._append_many, follow_up.RUN_BUDGET_S) = saved


class ReplaceHook:
    """Wrap os.replace for TRIM renames only (save_state also renames); fail the n-th, or record state at each."""
    def __init__(self, fail_on=None):
        self.fail_on, self.n, self.seen = fail_on, 0, []
        self.real = os.replace

    def __call__(self, src, dst, *a, **kw):
        if follow_up.TRIM_TMP_MARK in str(src):
            self.n += 1
            self.seen.append({"dst": dst, "cursor": store.load_state("follow_up_cursor", {}),
                              "fwd": mints(FWD)})
            if self.fail_on == self.n:
                raise PermissionError("test: rename %d refused" % self.n)
        return self.real(src, dst, *a, **kw)

    def __enter__(self):
        os.replace = self
        return self

    def __exit__(self, *exc):
        os.replace = self.real


store.ensure_dirs()
A0, B0 = "".join(A_LINES), "".join(B_LINES)

print(NL + "=== T1. POSITIVE CONTROL: A MIXED BUCKET PAIR, PER-CLASS COUNTS, BYTES BEFORE AND AFTER")
fresh(A0, B0)
size_a, size_b = len(A0.encode()), len(B0.encode())
with ReplaceHook() as hook:
    st = run_with(stepping(100))
tr = st["refile_trim"]
check("T1 the run is bounded: reserve W00, then H00 H01 H02 H03, stop at H04 (5 calls)",
      st["bounded"] and SEEN == ["W00", "H00", "H01", "H02", "H03"] and st["reserve_handled"] == 1, (SEEN, st["bounded"]))
check("T1 nine lines re-filed: 7 deferred + 2 not-yet-due",
      st["deferred_by_bound"] == 7 and st["requeued_not_yet_due"] == 2, (st["deferred_by_bound"], st["requeued_not_yet_due"]))
check("T1 the forward bucket holds exactly the nine re-filed mints", sorted(mints(FWD)) == sorted(REFILED), mints(FWD))
check("T1 bucket A keeps blank, H00, W00 (CRLF), whitespace, H01 (no newline) BYTE FOR BYTE, in order",
      read(PA) == A_KEPT, repr(read(PA)))
check("T1 bucket B keeps H02 and H03 byte for byte", read(PB) == B_KEPT, repr(read(PB)))
check("T1 per-class counts: removed 9 (deferred 7, not-yet-due 2), kept 5, blank kept 2",
      (tr["lines_removed"], tr["lines_removed_deferred"], tr["lines_removed_not_yet_due"], tr["lines_kept"],
       tr["blank_lines_kept"]) == (9, 7, 2, 5, 2), tr)
check("T1 two buckets trimmed, none untouched, nothing abandoned",
      tr["buckets_trimmed"] == 2 and tr["buckets_untouched"] == 0 and tr["abandoned"] is None, tr)
check("T1 bytes before = the two buckets' run-start sizes; after = their sizes now",
      tr["bytes_before"] == size_a + size_b
      and tr["bytes_after"] == len(A_KEPT.encode()) + len(B_KEPT.encode()), tr)
check("T1 no entry is lost: kept + forward = every mint the run read",
      set(mints(PA)) | set(mints(PB)) | set(mints(FWD)) == ALL_MINTS
      and len(mints(PA)) + len(mints(PB)) + len(mints(FWD)) == len(ALL_MINTS))
check("T1 ORDER: at the first trim rename the cursor is already past both buckets and the forward copy is on disk",
      hook.seen and hook.seen[0]["cursor"].get("last_bucket") == BB.strftime("%Y-%m-%dT%H")
      and sorted(hook.seen[0]["fwd"]) == sorted(REFILED), hook.seen[:1])
check("T1 the run exits 0 and leaves no temp", follow_up.exit_code(st) == 0 and not temps(), (st["stage_errors"], temps()))
check("T1 the deferral record carries the trim's counts",
      store.load_state("follow_up_deferral", {}).get("refile_trim") == tr)

print(NL + "=== T2. AN UNBOUNDED RUN TRIMS NOTHING")
fresh(A0, B0)
try:
    st, err = run_with(stepping(100), budget=2400), None
except Exception as exc:          # a trim reached on an unbounded run has no stop to compare against
    st, err = None, exc
check("T2 the unbounded run completes", err is None, repr(err))
if st is not None:
    tr = st["refile_trim"]
    check("T2 not bounded, buckets byte-identical; the forward bucket holds only the two never-early requeues",
          not st["bounded"] and read(PA) == A0 and read(PB) == B0 and sorted(mints(FWD)) == ["F00", "F01"],
          (st["bounded"], mints(FWD)))
    check("T2 every trim count is zero and nothing is abandoned",
          all(tr[k] == 0 for k in tr if k != "abandoned") and tr["abandoned"] is None, tr)

print(NL + "=== T3. A BUCKET THAT GROWS DURING THE RUN IS NEVER REWRITTEN")
A_NL = A0 + NL
X99 = rec("X99", "1h") + NL
fresh(A_NL, B0)
st = run_with(stepping(100, on_first=lambda: open(PA, "ab").write(X99.encode())))
tr = st["refile_trim"]
check("T3 the trim is abandoned on the size check", "changed size during the run" in (tr["abandoned"] or ""), tr)
check("T3 bucket A = original + the appended line; B untouched; no temp",
      read(PA) == A_NL + X99 and read(PB) == B0 and not temps(), (repr(read(PA)[-60:]), temps()))
check("T3 recorded as a stage error, so the run exits 1",
      "refile_trim" in st["stage_errors"] and follow_up.exit_code(st) == 1, st["stage_errors"])

print(NL + "=== T3b. A BUCKET THAT APPEARS DURING THE RUN")
fresh(A0, None)
st = run_with(stepping(100, on_first=lambda: write(PB, B0)))
tr = st["refile_trim"]
check("T3b abandoned as 'appeared', bucket A untouched, no temp",
      "appeared during the run" in (tr["abandoned"] or "") and read(PA) == A0 and not temps(), tr)

print(NL + "=== T4. A RE-FILE THAT FAILS LEAVES EVERY BUCKET AND THE CURSOR WHERE THEY WERE")
fresh(A0, B0)


def boom(path, recs):
    raise OSError("test: disk full")


raised = None
try:
    run_with(stepping(100), append_many=boom)
except OSError as exc:
    raised = exc
check("T4 run_hour raises", raised is not None)
check("T4 buckets byte-identical, cursor never written, no temp",
      read(PA) == A0 and read(PB) == B0 and store.load_state("follow_up_cursor", {}) == {} and not temps())

print(NL + "=== T5. A RENAME THAT FAILS STOPS THE TRIM; WHAT IS NOT RENAMED STANDS")
fresh(A0, B0)
with ReplaceHook(fail_on=1):
    st = run_with(stepping(100))
tr = st["refile_trim"]
check("T5a first rename refused: both buckets original, abandoned, exit 1, no temp",
      read(PA) == A0 and read(PB) == B0 and tr["buckets_trimmed"] == 0 and "PermissionError" in (tr["abandoned"] or "")
      and follow_up.exit_code(st) == 1 and not temps(), (tr, temps()))
check("T5a COUNTS ON ABORT: nothing renamed, so every removal and keep count is zero",
      all(tr[k] == 0 for k in ("lines_removed", "lines_removed_deferred", "lines_removed_not_yet_due",
                               "lines_kept", "blank_lines_kept")), tr)
fresh(A0, B0)
with ReplaceHook(fail_on=2):
    st = run_with(stepping(100))
tr = st["refile_trim"]
check("T5b second rename refused: A trimmed, B original, one bucket counted, exit 1, no temp",
      read(PA) == A_KEPT and read(PB) == B0 and tr["buckets_trimmed"] == 1 and tr["abandoned"]
      and follow_up.exit_code(st) == 1 and not temps(), (tr, temps()))
check("T5b nothing lost: B's originals and the forward copies both stand",
      set(mints(PA)) | set(mints(PB)) | set(mints(FWD)) == ALL_MINTS)
check("T5b COUNTS ON ABORT describe A alone: removals by kind sum to lines_removed = A's removed lines, "
      "kept = A's kept lines",
      tr["lines_removed"] > 0
      and tr["lines_removed_deferred"] + tr["lines_removed_not_yet_due"] == tr["lines_removed"]
      and tr["lines_removed"] == sum(1 for r in A0.splitlines() if r.strip()) - len(mints(PA)) and tr["lines_kept"] == len(mints(PA)), tr)

print(NL + "=== T6. A CRASHED TRIM'S TEMP IS REMOVED; ANY OTHER .tmp IS NOT")
fresh(A0, B0)
stale = PA + follow_up.TRIM_TMP_MARK + "999.deadbeef.tmp"
other = os.path.join(DUE_DIR, "x.tmp")
write(stale, "junk" + NL)
write(other, "keep" + NL)
st = run_with(stepping(100), budget=2400)
check("T6 one stale trim temp removed, the other .tmp kept",
      st["refile_trim"]["stale_tmp_removed"] == 1 and not os.path.exists(stale) and os.path.exists(other),
      st["refile_trim"])
os.remove(other)

# Direct calls: the T1 layout, the T1 run's reserve and stop, outside any lock.
RS, STOP = {1}, (0, 12)


def direct(refiled_n):
    sizes = follow_up._bucket_sizes([BA, BB])
    out = {}
    out.update({"buckets_trimmed": 0, "buckets_untouched": 0, "lines_kept": 0, "blank_lines_kept": 0,
                "lines_removed": 0, "lines_removed_deferred": 0, "lines_removed_not_yet_due": 0,
                "bytes_before": 0, "bytes_after": 0, "stale_tmp_removed": 0, "abandoned": None})
    follow_up._trim_refiled([BA, BB], sizes, RS, STOP, T0.isoformat(), refiled_n, out)
    return out


print(NL + "=== T7. A COUNT THAT DOES NOT MATCH THE RE-FILE REMOVES NOTHING")
saved_beat = follow_up.lock_beat
follow_up.lock_beat = lambda: True
try:
    fresh(A0, B0)
    out = direct(8)
    check("T7 abandoned 'would remove 9 lines but the re-file wrote 8', buckets untouched, no temp",
          "would remove 9 lines but the re-file wrote 8" in (out["abandoned"] or "")
          and read(PA) == A0 and read(PB) == B0 and not temps(), out)
    check("T7 COUNTS ON ABORT: every count (bytes included) is zero",
          all(out[k] == 0 for k in out if k not in ("abandoned",)), out)
    fresh(A0, B0)
    out = direct(9)
    check("T7 CONTROL: the matching count with the lock held trims both buckets",
          out["abandoned"] is None and out["buckets_trimmed"] == 2 and read(PA) == A_KEPT and read(PB) == B_KEPT, out)
finally:
    follow_up.lock_beat = saved_beat

print(NL + "=== T8. NO RENAME WITHOUT THE LOCK")
fresh(A0, B0)
out = direct(9)          # outside periodic_lock: the real lock_beat returns False
check("T8 abandoned on the lock, buckets untouched, no temp",
      "periodic lock is no longer held" in (out["abandoned"] or "") and read(PA) == A0 and read(PB) == B0
      and not temps(), out)

print(NL + "=== T9. A BUCKET THAT CHANGES BETWEEN ITS READ AND ITS RENAME")
saved_beat, saved_fsync = follow_up.lock_beat, follow_up._fsync_dir
follow_up.lock_beat = lambda: True
grew = []


def fsync_then_grow(d):
    saved_fsync(d)
    if not grew:
        grew.append(1)
        open(PB, "ab").write(X99.encode())


follow_up._fsync_dir = fsync_then_grow
try:
    fresh(A0, B0)
    out = direct(9)
finally:
    follow_up.lock_beat, follow_up._fsync_dir = saved_beat, saved_fsync
check("T9 abandoned 'changed before its rename' on B, after A's rename: A trimmed, one bucket counted",
      "changed before its rename" in (out["abandoned"] or "") and out["buckets_trimmed"] == 1
      and read(PA) == A_KEPT, out)
check("T9 bucket B keeps every line it had plus the append; no temp",
      read(PB) == B0 + X99 and not temps(), (repr(read(PB)[-40:]), temps()))

print(NL + "=== T10. A BUCKET THAT CHANGES WHILE IT IS BEING READ")
saved_beat, saved_json = follow_up.lock_beat, follow_up.json
follow_up.lock_beat = lambda: True
hit = []


def loads_then_grow(s):
    if not hit:
        hit.append(1)
        open(PA, "ab").write(X99.encode())
    return saved_json.loads(s)


follow_up.json = types.SimpleNamespace(loads=loads_then_grow, dumps=saved_json.dumps)
try:
    fresh(A_NL, B0)
    out = direct(9)
finally:
    follow_up.lock_beat, follow_up.json = saved_beat, saved_json
check("T10 abandoned 'changed size while trimmed', both buckets as they stand, no temp",
      "changed size while trimmed" in (out["abandoned"] or "") and read(PA) == A_NL + X99 and read(PB) == B0
      and not temps(), out)

shutil.rmtree(ROOT, ignore_errors=True)
print(NL + "%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
