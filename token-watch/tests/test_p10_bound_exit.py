"""
token-watch — B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 Step 9 (Langston 2026-12-01, Discord `1577365145288573021`):
(c) every observation is stamped when it is read, not at the run's start; (a) a run stops observing at RUN_BUDGET_S,
oldest deferred entries first (the reserve), then the tiers in order, and RE-FILES everything it did not reach --
counted, never dropped; (b) the unit exits 1 only on what is not retried, or on a carrier page.

Every run is driven through the PRODUCTION entry point `follow_up.run_hour`, stubbing only the network read, the bucket
list, the two downstream stages and the elapsed-time source (`follow_up._monotonic`), which the stubbed network read
advances by a fixed step per call -- so the bound is reached by calls made, exactly as on the box.

Run:  python tests/test_p10_bound_exit.py        (exit 0 = every check passed)
"""

import json
import os
import shutil
import sys
import tempfile
from datetime import datetime, timedelta, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = tempfile.mkdtemp(prefix="token-watch-p10b-", dir=os.path.expanduser("~"))
os.environ["TOKEN_WATCH_ROOT"] = ROOT
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import store  # noqa: E402
import follow_up  # noqa: E402
import summary  # noqa: E402
from config import OBSERVATIONS_DIR  # noqa: E402

UTC = timezone.utc
PASS = FAIL = 0
NL = chr(10)
FAKE = [0.0]
SEEN = []          # mints in the order the stubbed network read was called


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


def obs_rows():
    out = []
    if os.path.isdir(OBSERVATIONS_DIR):
        for n in sorted(os.listdir(OBSERVATIONS_DIR)):
            for raw in open(os.path.join(OBSERVATIONS_DIR, n), encoding="utf-8"):
                if raw.strip():
                    out.append(json.loads(raw))
    return out


def lines(path):
    if not os.path.exists(path):
        return []
    return [json.loads(r) for r in open(path, encoding="utf-8") if r.strip()]


def reset_carriers():
    for name in ("follow_up_carriers", "follow_up_deferral"):
        try:
            os.remove(store.state_path(name))
        except FileNotFoundError:
            pass


def stepping(step, fail=()):
    """A network read that costs `step` seconds of run time; mints in `fail` raise."""
    def token_state(mint):
        FAKE[0] += step
        SEEN.append(mint)
        if mint in fail:
            raise RuntimeError("provider exploded")
        return {"alive": True, "pairs": 1, "evidence": "pairs", "liquidity_usd": 10.0, "pair_address": "P" + mint}
    return token_state


def run_with(entries, now, token_state, batch_sizes=None):
    """One run_hour over ONE real bucket file holding `entries`.

    ⛔ A FILE, NOT A `due_now` STUB (Step 9 reopen, 2026-12-04): a bounded run now trims the lines it re-filed out of
       the bucket it read, and refuses (exit 1) unless it finds them there -- a stubbed bucket has nothing on disk to
       trim, so the run would correctly report a trim failure. The trim itself is tested in test_p10_refile_trim.py."""
    SEEN.clear()
    bucket = now.replace(minute=0, second=0, microsecond=0) - timedelta(hours=1)
    with open(store.due_path(bucket), "w", encoding="utf-8") as fh:
        for e in entries:
            fh.write(json.dumps(e) + chr(10))
    saved = (follow_up.due_now, follow_up._buckets_to_read, follow_up._buckets_too_old,
             follow_up.providers.token_state, follow_up.providers.pool_sol_reserves, follow_up.promote.run,
             follow_up.summary.build, follow_up._monotonic, follow_up._append_many)
    follow_up._buckets_to_read = lambda n: [bucket]
    follow_up._buckets_too_old = lambda n: 0
    follow_up.providers.token_state = token_state
    follow_up.providers.pool_sol_reserves = lambda pair: {"sol": 1.0, "source": "test"}
    follow_up.promote.run = lambda n: {}
    follow_up.summary.build = lambda n: {}
    follow_up._monotonic = lambda: FAKE[0]
    real_many = follow_up._append_many
    if batch_sizes is not None:
        follow_up._append_many = lambda path, recs: (batch_sizes.append((path, len(recs))), real_many(path, recs))[1]
    try:
        st = follow_up.run_hour(now)
    finally:
        (follow_up.due_now, follow_up._buckets_to_read, follow_up._buckets_too_old,
         follow_up.providers.token_state, follow_up.providers.pool_sol_reserves, follow_up.promote.run,
         follow_up.summary.build, follow_up._monotonic, follow_up._append_many) = saved
    return st


store.ensure_dirs()
T0 = datetime(2026, 12, 1, 12, 5, tzinfo=UTC)
PAST = (T0 - timedelta(hours=1)).isoformat()
FUTURE = (T0 + timedelta(hours=3)).isoformat()

print(NL + "=== B1. THE BOUND STOPS AT RUN_BUDGET_S, TIER ORDER FIRST, AND RE-FILES EVERYTHING IT DID NOT REACH")
# Stream order deliberately puts the long tier FIRST: tier order must not be stream order.
E1 = ([{"mint": "W%02d" % i, "age": "7d", "due_at": PAST} for i in range(10)]
      + [{"mint": "F%02d" % i, "age": "90d", "due_at": FUTURE} for i in range(2)]
      + [{"mint": "D%02d" % i, "age": "24h", "due_at": PAST} for i in range(10)]
      + [{"mint": "H%02d" % i, "age": "1h", "due_at": PAST} for i in range(20)])
reset_carriers()
sizes = []
saved_batch = follow_up.DEFER_WRITE_BATCH
follow_up.DEFER_WRITE_BATCH = 5
try:
    st = run_with(E1, T0, stepping(100), sizes)
finally:
    follow_up.DEFER_WRITE_BATCH = saved_batch
target = store.due_path(T0 + timedelta(hours=1))
refiled = lines(target)
check("B1 the bound budget is the shipped 2400 s", follow_up.RUN_BUDGET_S == 2400 and st["run_budget_s"] == 2400, st)
check("B1 exactly 24 calls at 100 s each, then it stops (bounded)",
      st["calls"] == 24 and st["observed"] == 24 and st["bounded"] is True and st["sweep_s"] == 2400.0, st)
check("B1 every 1h is read before any 24h, and no 7d/90d is read (tier order, not stream order)",
      SEEN[:20] == ["H%02d" % i for i in range(20)] and SEEN[20:] == ["D%02d" % i for i in range(4)], SEEN)
check("B1 the 16 overdue entries it did not reach are DEFERRED, per label",
      st["deferred_by_bound"] == 16 and st["deferred_by_label"] == {"24h": 6, "7d": 10}, st["deferred_by_label"])
check("B1 the 2 not-yet-due entries go back unchanged and are counted as such",
      st["requeued_not_yet_due"] == 2
      and sorted(e["mint"] for e in refiled if "deferrals" not in e) == ["F00", "F01"], refiled)
check("B1 every entry is accounted for: due 42 = 24 read + 16 deferred + 2 not yet due",
      st["due"] == 42 and st["due"] == st["calls"] + st["deferred_by_bound"] + st["requeued_not_yet_due"], st)
check("B1 the 18 re-filed entries land in the NEXT hour's bucket, none lost, none doubled",
      len(refiled) == 18 and len({e["mint"] for e in refiled}) == 18, len(refiled))
check("B1 each deferred one carries deferrals 1 and deferred_since = the run start",
      all(e.get("deferrals") == 1 and e.get("deferred_since") == T0.isoformat()
          for e in refiled if e["mint"][0] in "WD"), refiled[:2])
check("B1 re-filed in batches of DEFER_WRITE_BATCH, all to that one bucket",
      [n for _p, n in sizes] == [5, 5, 5, 3] and all(p == target for p, _n in sizes), sizes)
check("B1 how overdue: due an hour before the start, deferred at +2400 s => 6000 s",
      st["max_overdue_s_by_label"] == {"24h": 6000, "7d": 6000}
      and st["max_deferrals_by_label"] == {"24h": 1, "7d": 1}, st["max_overdue_s_by_label"])
check("B1 a bound that defers work is NOT a failure: no page, exit 0",
      st["pages"] == [] and follow_up.exit_code(st) == 0, st["pages"])
pub = store.load_state("follow_up_deferral", {})
check("B1 the deferral record is published for the summary",
      pub.get("bounded") is True and pub.get("deferred_by_bound") == 16 and pub.get("calls") == 24
      and pub.get("run_at") == T0.isoformat(), pub)

print(NL + "=== B2. THE RESERVE: THE OLDEST DEFERRED ENTRIES GO FIRST, FOR 20% OF THE RUN, AND COUNTS CARRY")
T1 = T0 + timedelta(hours=1)
old = [dict(e, due_at=(T0 - timedelta(minutes=10 * (20 - i))).isoformat()) for i, e in   # all overdue, distinct
       enumerate(e for e in refiled if e["mint"][0] in "WD")]
oldest5 = [e["mint"] for e in sorted(old, key=lambda e: e["due_at"])[:5]]
fresh = [{"mint": "N%02d" % i, "age": "1h", "due_at": PAST} for i in range(20)]
st2 = run_with(fresh + old, T1, stepping(100))
refiled2 = lines(store.due_path(T1 + timedelta(hours=1)))
check("B2 the reserve takes 5 calls (0..400 s of a 480 s share) on the five OLDEST-due deferred entries",
      st2["reserve_handled"] == 5 and SEEN[:5] == oldest5, (st2["reserve_handled"], SEEN[:5], oldest5))
check("B2 then the 1h tier, until the bound: 19 more calls",
      st2["calls"] == 24 and SEEN[5:] == ["N%02d" % i for i in range(19)], SEEN[5:])
again = [e for e in refiled2 if e["mint"][0] in "WD"]
check("B2 a twice-deferred entry carries deferrals 2 and KEEPS its first deferred_since",
      len(again) == 11 and all(e.get("deferrals") == 2 and e.get("deferred_since") == T0.isoformat() for e in again),
      (len(again), [e for e in again if e.get("deferrals") != 2 or e.get("deferred_since") != T0.isoformat()]))
check("B2 the one fresh 1h it missed is deferred once, stamped with THIS run's start",
      [(e["mint"], e.get("deferrals"), e.get("deferred_since")) for e in refiled2 if e["mint"][0] == "N"]
      == [("N19", 1, T1.isoformat())], [e for e in refiled2 if e["mint"][0] == "N"])
check("B2 max deferrals published per label", st2["max_deferrals_by_label"].get("7d") == 2, st2)

print(NL + "=== B3. A RUN THAT FITS IS NOT BOUNDED, AND DEFERS NOTHING")
reset_carriers()
st3 = run_with([{"mint": "S%02d" % i, "age": "6h", "due_at": PAST} for i in range(5)], T0, stepping(10))
check("B3 all five read, bounded False, nothing deferred, exit 0",
      st3["calls"] == 5 and st3["bounded"] is False and st3["deferred_by_bound"] == 0
      and follow_up.exit_code(st3) == 0, st3)

print(NL + "=== B4. (c) EACH READ IS STAMPED WHEN IT HAPPENS -- AND A RUN THAT CROSSES MIDNIGHT FILES ACROSS IT")
reset_carriers()
TM = datetime(2026, 12, 1, 23, 50, tzinfo=UTC)
st4 = run_with([{"mint": "M%02d" % i, "age": "1h", "due_at": (TM - timedelta(hours=1)).isoformat()}
                for i in range(12)], TM, stepping(100))
stamps = [r["observed_at"] for r in obs_rows() if r.get("mint", "").startswith("M")]
want = [(TM + timedelta(seconds=100 * (i + 1))).isoformat() for i in range(12)]
check("B4 twelve rows, each stamped run start + elapsed (not the run start)", stamps == want, stamps[:3])
check("B4 the rows after midnight carry the NEXT day", sum(s.startswith("2026-12-02") for s in stamps) == 7, stamps)
day2 = store.observation_path(datetime(2026, 12, 2, 0, 5, tzinfo=UTC))
check("B4 and are FILED in the next day's observation file",
      sum(1 for r in lines(day2) if r.get("mint", "").startswith("M")) == 7, day2)

print(NL + "=== B5. (b) THE EXIT RULE -- WHAT IS NOT RETRIED FAILS; A RETRIED ERROR DOES NOT, BY ITSELF")
ec = follow_up.exit_code
check("B5 a clean run exits 0", ec({}) == 0)
check("B5 a skipped cycle exits 75", ec({"skipped": True, "stage_errors": ["x"]}) == 75)
check("B5 a failed later stage exits 1", ec({"stage_errors": ["promote"]}) == 1)
check("B5 an unreadable tombstone line exits 1", ec({"tombstone_bad_lines": 1}) == 1)
check("B5 an abandoned checkpoint exits 1", ec({"error_abandoned": 1}) == 1)
check("B5 a carrier page exits 1", ec({"pages": ["requeue_streak:3"]}) == 1)
check("B5 retried errors alone exit 0 (`errors` is not read)", ec({"errors": 40, "error_requeued": 40}) == 0)

print(NL + "=== B6. THE REQUEUE STREAK -- POSITIVE CONTROL: PAGES ON THE THIRD CONSECUTIVE RUN, NOT BEFORE")
reset_carriers()
ok_many = [{"mint": "K%03d" % i, "age": "1h", "due_at": PAST} for i in range(300)]
codes = []
for k in range(3):
    sk = run_with(ok_many + [{"mint": "X%d" % k, "age": "1h", "due_at": PAST}], T0 + timedelta(hours=k),
                  stepping(1, fail={"X%d" % k}))
    codes.append((follow_up.exit_code(sk), sk["error_requeued"], sk["calls"], list(sk["pages"])))
check("B6 one requeued failure in 301 calls stays under the ratio (no ratio page)",
      all(not any(p.startswith("requeue_ratio") for p in c[3]) for c in codes), codes)
check("B6 runs 1 and 2 exit 0, run 3 exits 1 on requeue_streak:3",
      [c[0] for c in codes] == [0, 0, 1] and codes[2][3] == ["requeue_streak:3"], codes)
sk = run_with(ok_many, T0 + timedelta(hours=4), stepping(1))
check("B6 a clean run resets the streak: exit 0",
      follow_up.exit_code(sk) == 0 and store.load_state("follow_up_carriers", {}).get("requeue_streak") == 0, sk["pages"])

print(NL + "=== B6b. THE STREAK FLOOR -- RETRIED FAILURES AT THE MEASURED BASELINE NEVER PAGE (Langston Step 4 r2)")
reset_carriers()
ok_1k = [{"mint": "L%04d" % i, "age": "1h", "due_at": PAST} for i in range(1000)]
low = []
for k in range(4):
    sl = run_with(ok_1k + [{"mint": "Y%d" % k, "age": "1h", "due_at": PAST}], T0 + timedelta(hours=10 + k),
                  stepping(1, fail={"Y%d" % k}))
    low.append((follow_up.exit_code(sl), sl["error_requeued"], sl["calls"], list(sl["pages"])))
check("B6b one requeued failure in 1001 calls (1.0e-3, under the 1.5e-3 floor) four runs running: all exit 0",
      [c[0] for c in low] == [0, 0, 0, 0] and all(c[1] == 1 and c[2] == 1001 and c[3] == [] for c in low), low)
check("B6b ...and the streak counter stays at zero",
      store.load_state("follow_up_carriers", {}).get("requeue_streak") == 0, store.load_state("follow_up_carriers", {}))
reset_carriers()
# ⚠️ The second figure of each pair is observed + requeued from those runs' summaries (they carry no `calls` field),
#    fed here as `calls`; the real `calls` were higher (Dec 1 01:44Z: ~45.7k), so this overstates density -- the safe
#    direction. All three runs were PRE-BOUND; see follow_up.py at REQUEUE_STREAK_FLOOR, (b) and (c).
hist = [follow_up._carriers({"error_requeued": r, "calls": c, "deferred_by_bound": 0, "max_overdue_s_by_label": {},
                             "buckets_skipped_too_old": 0, "buckets_behind": 0})
        for r, c in ((4, 18911), (40, 36388), (27, 69631))]
check("B6b the real Nov 30 19:06Z -> Dec 1 10:52Z runs (4 / 40 / 27) no longer page", hist == [[], [], []], hist)

print(NL + "=== B7. THE REQUEUE RATIO -- A SINGLE RUN WITH TOO MANY RETRIED FAILURES PAGES")
reset_carriers()
bad = {"K%03d" % i for i in range(5)}
sr = run_with(ok_many[:100], T0, stepping(1, fail=bad))
check("B7 5 requeued of 100 calls > 0.5% => requeue_ratio:5/100, exit 1",
      sr["pages"] == ["requeue_ratio:5/100"] and follow_up.exit_code(sr) == 1, sr["pages"])
check("B7 a failed call IS a call; a shed is not", sr["calls"] == 100, sr["calls"])


def shed(m):
    raise follow_up.providers.Shed("budget exhausted (test)")


ss = run_with([{"mint": "SH1", "age": "1h", "due_at": PAST}], T0, shed)
check("B7 a shed makes no call", ss["calls"] == 0 and ss["shed"] == 1, ss)

print(NL + "=== B8. THE BACKLOG CARRIERS (unit, on `_carriers`)")


def base(**kw):
    d = {"error_requeued": 0, "calls": 10, "deferred_by_bound": 0, "max_overdue_s_by_label": {},
         "buckets_skipped_too_old": 0, "buckets_behind": 0}
    d.update(kw)
    return d


reset_carriers()
r = [follow_up._carriers(base(deferred_by_bound=n)) for n in (100, 200, 300)]
check("B8 deferred count rising three runs running pages on the third only",
      r[0] == [] and r[1] == [] and r[2] == ["deferral_rising:100/200/300"], r)
reset_carriers()
r = [follow_up._carriers(base(deferred_by_bound=n)) for n in (300, 200, 400)]
check("B8 CONTROL: not monotone => no page", r[2] == [], r)
reset_carriers()
check("B8 a 24h entry overdue past 12 h pages; a 7d one at the same age does not",
      follow_up._carriers(base(max_overdue_s_by_label={"24h": 12 * 3600 + 1, "7d": 12 * 3600 + 1}))
      == ["deferral_age:24h:43201s"])
reset_carriers()
check("B8 a 1h entry overdue past 3 h pages", follow_up._carriers(base(max_overdue_s_by_label={"1h": 3 * 3600 + 1}))
      == ["deferral_age:1h:10801s"])
reset_carriers()
check("B8 three buckets behind pages; two does not",
      follow_up._carriers(base(buckets_behind=3)) == ["buckets_behind:3"]
      and follow_up._carriers(base(buckets_behind=2)) == [])
reset_carriers()
check("B8 any bucket too old to read pages", follow_up._carriers(base(buckets_skipped_too_old=1, buckets_behind=1))
      == ["buckets_behind:1"])
check("B8 an unknown label is tier 2 (last, never first)", follow_up._tier("weird") == 2 and follow_up._tier("1h") == 0)

print(NL + "=== B9. THE SUMMARY PUBLISHES THE DEFERRAL RECORD")
reset_carriers()
run_with(E1, T0, stepping(100))
try:
    out = summary.build(T0 + timedelta(minutes=50))
    fud = (out.get("coverage") or {}).get("follow_up_deferral")
    check("B9 coverage.follow_up_deferral carries this run's bound",
          isinstance(fud, dict) and fud.get("bounded") is True and fud.get("deferred_by_bound") == 16, fud)
except Exception as exc:  # the build itself failing is a failed check, not a skipped one
    check("B9 summary.build ran", False, repr(exc))

print(NL + "=== B10. (c) THE NEVER-EARLY CHECK AND THE DEATH STAMP USE THE LIVE CLOCK, NOT THE RUN START")
reset_carriers()


def b10_state(mint):
    FAKE[0] += 100
    SEEN.append(mint)
    if mint == "B10X1":    # a pool emptied => liquidity_pulled, recorded at the read
        return {"alive": False, "pairs": 1, "evidence": "pairs", "liquidity_usd": 0.0, "pair_address": "PB10X1"}
    return {"alive": True, "pairs": 1, "evidence": "pairs", "liquidity_usd": 10.0, "pair_address": "P" + mint}


E10 = [{"mint": "B10X0", "age": "1h", "due_at": PAST}, {"mint": "B10X1", "age": "1h", "due_at": PAST},
       {"mint": "B10X2", "age": "1h", "due_at": (T0 + timedelta(seconds=150)).isoformat()},
       {"mint": "B10X3", "age": "1h", "due_at": FUTURE}]
st10 = run_with(E10, T0, b10_state)
check("B10 an entry that comes due DURING the run is read when reached (+200 s > +150 s), not put back",
      SEEN == ["B10X0", "B10X1", "B10X2"] and st10["requeued_not_yet_due"] == 1, (SEEN, st10["requeued_not_yet_due"]))
deaths = [r for r in lines(store.tombstone_path()) if r.get("mint") == "B10X1"]
check("B10 the death carries the stamp of the read that found it (run start + 200 s)",
      len(deaths) == 1 and deaths[0]["died_at"] == (T0 + timedelta(seconds=200)).isoformat(), deaths)
x1 = [r["observed_at"] for r in obs_rows() if r.get("mint") == "B10X1"]
check("B10 ...the same stamp as that read's observation row", x1 == [(T0 + timedelta(seconds=200)).isoformat()], x1)

print(NL + "=== B11. THE BACKLOG ARMS PUBLISH BUT DO NOT FAIL THE UNIT; THE FAULT ARMS STILL DO (Langston Step 4)")
check("B11 the backlog set is exactly the declared pair",
      follow_up.BACKLOG_PAGES == {"deferral_rising", "deferral_age"}, sorted(follow_up.BACKLOG_PAGES))
reset_carriers()
aged = follow_up._carriers(base(max_overdue_s_by_label={"1h": 3 * 3600 + 1}))
reset_carriers()
rising = [follow_up._carriers(base(deferred_by_bound=n)) for n in (100, 200, 300)][2]
reset_carriers()
streak = [follow_up._carriers(base(error_requeued=2, calls=1000)) for _ in range(3)][2]
check("B11 the minted pages are the real carrier output (aged, rising, streak)",
      aged == ["deferral_age:1h:10801s"] and rising == ["deferral_rising:100/200/300"]
      and streak == ["requeue_streak:3"], (aged, rising, streak))
check("B11 a deferral_age-only page exits 0", ec({"pages": aged}) == 0)
check("B11 a deferral_rising-only page exits 0", ec({"pages": rising}) == 0)
check("B11 both backlog arms together exit 0", ec({"pages": rising + aged}) == 0)
check("B11 a stage error beside a backlog page exits 1", ec({"stage_errors": ["promote"], "pages": aged}) == 1)
check("B11 a stage error alone exits 1", ec({"stage_errors": ["promote"]}) == 1)
check("B11 a requeue streak beside a backlog page exits 1", ec({"pages": aged + streak}) == 1)
check("B11 requeue_ratio and buckets_behind still exit 1",
      ec({"pages": ["requeue_ratio:5/100"]}) == 1 and ec({"pages": ["buckets_behind:3"]}) == 1)

print(NL + "=== B12. THE OUTCOME RECORD (Langston C-1/C-2): written after the last stage, carries the starting cursor")
store.save_state("follow_up_cursor", {"last_bucket": "2026-12-01T09", "consumed_from": "2026-11-01T00"})
st = run_with([], T0, lambda m: None)
check("B12 POSITIVE CONTROL: a run on a live cursor records where it started", st.get("cursor_before") == "2026-12-01T09",
      st.get("cursor_before"))
os.unlink(os.path.join(ROOT, "state", "follow_up_cursor.json"))
st = run_with([], T0 + timedelta(hours=1), lambda m: None)
check("B12 a run with no cursor records None (the lost-cursor case the grade must catch)",
      "cursor_before" in st and st["cursor_before"] is None, st.get("cursor_before", "ABSENT"))
_oroot = tempfile.mkdtemp(prefix="tw-outcome-", dir=os.path.expanduser("~"))
try:
    _env = {"INVOCATION_ID": "0123456789abcdef0123456789abcdef", "TOKEN_WATCH_ROOT": _oroot}
    _st = dict(st, pages=["buckets_behind:47", "deferral_age:1h:10801s"], buckets_behind=47, stage_errors=[],
               cursor_before="2026-12-15T13")
    _path = follow_up.write_outcome(_st, 1, env=_env)
    with open(_path, "r", encoding="ascii") as fh:
        _rec = json.load(fh)
    check("B12 the record lands at measure/<invocation>.outcome, as JSON",
          _path == os.path.join(_oroot, "measure", _env["INVOCATION_ID"] + ".outcome"), _path)
    check("B12 it carries the invocation, the exit code and every decisive field",
          _rec["invocation"] == _env["INVOCATION_ID"] and _rec["exit_code"] == 1
          and set(follow_up.OUTCOME_KEYS) <= set(_rec) and _rec["pages"] == _st["pages"]
          and _rec["cursor_before"] == "2026-12-15T13" and _rec["buckets_behind"] == 47, _rec)
    check("B12 the decisive fields include all four C-1 names",
          {"pages", "stage_errors", "tombstone_bad_lines", "error_abandoned"} <= set(follow_up.OUTCOME_KEYS))
    check("B12 no temporary file is left", not os.path.exists(_path + ".tmp"))
    check("B12 outside systemd (no INVOCATION_ID) nothing is written",
          follow_up.write_outcome(_st, 0, env={"TOKEN_WATCH_ROOT": _oroot}) is None
          and follow_up.write_outcome(_st, 0, env={"INVOCATION_ID": "x"}) is None)
    _blocker = os.path.join(_oroot, "afile")
    open(_blocker, "w").close()
    check("B12 a write fault is logged and returns None, never raises",
          follow_up.write_outcome(_st, 1, env={"INVOCATION_ID": "y" * 32, "TOKEN_WATCH_ROOT": _blocker}) is None)
finally:
    shutil.rmtree(_oroot, ignore_errors=True)
import ast  # noqa: E402
_main = [n for n in ast.parse(open(follow_up.__file__, encoding="utf-8").read()).body
         if isinstance(n, ast.If) and "__main__" in ast.unparse(n.test)]
_calls = [ast.unparse(c.func) for c in ast.walk(_main[0]) if isinstance(c, ast.Call)] if _main else []
check("B12 the entry point writes the record after the exit code is computed and before it exits",
      _calls.index("exit_code") < _calls.index("write_outcome") < _calls.index("sys.exit") if
      {"exit_code", "write_outcome", "sys.exit"} <= set(_calls) else False, _calls)

shutil.rmtree(ROOT, ignore_errors=True)
print(NL + "%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
