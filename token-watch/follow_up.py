"""
token-watch — the follow-up scheduler. (OBJ-4, OBJ-5)

Runs hourly. Reads THIS hour's due bucket, observes each token still alive,
records the observation, and on death records the class and stops.

★ IT OPENS EXACTLY ONE SMALL FILE. The due queue is bucketed by hour at write
  time, so there is no index scan over ~1.86M census rows — which is what
  protects the 2-core box the co-tenancy clause is about.

⛔ ONE OF TWO SHIPPED PERIODIC JOBS over one store (the other is tiering; two
  more are designed and not built), so it takes the exclusive lock and SKIPS if
  another job holds it. Skipping is correct: the grid is fixed ages
  from creation, so a checkpoint missed by an hour is a late observation, while
  two jobs interleaving would be a corrupt one.
"""

from __future__ import annotations

import heapq
import json
import logging
import os
import sys
import time
import uuid
from datetime import datetime, timedelta, timezone

from config import harden as _harden
import promote
import summary
import tier
import budget
import providers
from store import (
    _append as store_append,
    _append_many,
    dead_set,
    dead_set_status,
    due_path,
    due_now,
    ensure_dirs,
    load_state,
    periodic_lock,
    lock_beat,
    record_death,
    record_identity,
    record_observation,
    save_state,
    state_path,
)

UTC = timezone.utc
LOG = logging.getLogger("token-watch.follow_up")


# ⛔ THE ONLY FIELDS ANY READER TAKES FROM A `last_seen` ENTRY (P10 memory leg, 2026-12-28). Every read of an entry is
#    inside the observation of that same coin: `classify_death` reads `previous.get("pairs")` behind a `previous and`
#    short-circuit, and the tombstone attribute reads `pool_sol` / `pool_sol_source` from `prev.get(mint) or {}`. Nothing
#    tests `mint in prev`. So an entry whose `pairs` is falsy and whose two pool fields are None gives both readers
#    EXACTLY what absence gives -- and keeping it costs its share of a whole-file load every run (599,323 of 764,883 in
#    the staging file of 2026-12-28T03:43:05Z, sha256 70d126a7...c123, all of them `alive: False`; the file moves every
#    run, so the trim receipt records its own). A reader of any OTHER field makes this a behaviour change: add the field
#    here first (tests/test_p10_last_seen_trim.py holds the readers to this tuple: the fields read through `previous`
#    and `_p`, and every `prev.get(` in run_hour, which must be one of the two known shapes). The fence does NOT see a
#    read of `v` inside the save's `_keep(m, v)`; today that reads `v` only through last_seen_carries_nothing, so a
#    field read added there must be added to this tuple by hand (Langston 1586994630564778196).
LAST_SEEN_READ_FIELDS = ("pairs", "pool_sol", "pool_sol_source")


def last_seen_carries_nothing(entry) -> bool:
    """True when every reader of this `last_seen` entry would get what an absent entry gives.

    `pairs` is read for its truth value only; the pool fields are copied onto a tombstone as-is, so 0.0 or "" is a
    value and only None is absence. Anything that is not a dict is KEPT: what cannot be classified is not trimmed.
    """
    if not isinstance(entry, dict):
        return False
    return not entry.get("pairs") and entry.get("pool_sol") is None and entry.get("pool_sol_source") is None


def classify_death(state: dict, previous: dict | None) -> str | None:
    """★ DEATH IS RECORDED, NOT INFERRED, and the class is defined EX ANTE.

    'faded'           — volume decays to nil while a pool still exists.
    'liquidity_pulled' — liquidity removed; the pool is gone or emptied.

    Both end at zero, so a win/lose column would treat them identically — but
    they may differ ON DAY ONE, and that difference is a primary object of the
    study rather than a footnote.

    ⚠️ Returns None when the evidence does not distinguish them. NOT guessing
       is the point: a misclassified death is worse than an unclassified one,
       because it enters the analysis wearing a class it never earned.
    """
    if state.get("alive"):
        return None
    # ⛔⛔ THE CLASS NAME OVERSTATES THE EVIDENCE, AND IT MISLED BOTH KYLE AND
    #    ME (2026-09-02). "liquidity_pulled" sounds like we read a liquidity
    #    figure and saw it at zero. WE NEVER HAVE. MEASURED over the whole
    #    tombstone population: 10,146 of 10,146 liquidity_pulled deaths came
    #    from `no_pairs_returned` with `pairs: 0`, and ZERO of 14,365 deaths
    #    ever carried a liquidity NUMBER at all -- the `liq <= 0` branch below
    #    has never once fired.
    # ★ THE CLASSIFICATION IS STILL SOUND: the pool vanishing is real evidence,
    #   and a re-check hours later found 0 of 60 had returned. But it is
    #   EVIDENCE, not a measurement of money removed, and the name claims the
    #   stronger thing.
    # ⚠️ THE STORED CLASS IS PRE-REGISTERED AND IS NOT RENAMED HERE -- renaming
    #    a term defined ex ante would break comparability with everything
    #    already recorded under it. The DISPLAY says what was actually
    #    observed instead, which is where a reader meets it.
    # ⚠️ AND THE SEPARATE on-chain read NEVER FED THIS AT ALL: it only runs
    #    for tokens that are ALIVE. Its two-day outage did not affect a single
    #    death classification -- and worse, when it DID run it returned holder
    #    concentration rather than liquidity. It now reads the pool's real SOL
    #    (`pool_sol`), which is what could make this branch honest: a fall from
    #    a real balance to zero BETWEEN two checks is a pull caught in the act,
    #    rather than a pool found already gone.
    if state.get("evidence") == "no_pairs_returned":
        # ⚠️ NO PAIR IS AMBIGUOUS: it is what a pulled pool looks like AND what
        # an indexing gap looks like. If we ever saw a pool for this token,
        # its disappearance is evidence; if we never did, it is not.
        return "liquidity_pulled" if previous and previous.get("pairs") else None
    liq = state.get("liquidity_usd")
    if liq is not None and float(liq) <= 0:
        return "liquidity_pulled"
    # ⛔ `or 0` COERCED A MISSING VOLUME TO ZERO, so an ABSENT reading was
    #    classified `faded` -- a death recorded from data we never had.
    #    Langston, 2026-09-02: the line two above handles the identical hazard
    #    correctly (`if liq is not None`), and the two sat in the same function
    #    with opposite treatment of the same absence. #546, absent-as-valid.
    # ★ An absent volume now returns None -- unclassified -- which costs one
    #   more observation and is the trade this function already states: a
    #   misclassified death is worse than an unclassified one.
    vol = state.get("volume_h24")
    if vol is not None and float(vol) <= 0:
        return "faded"
    return None


# ⛔ CATCH-UP BOUND. A long outage must not make one run try to observe days of
#    backlog: that would blow the lock's staleness window and get the lock
#    stolen mid-run. Anything older is left in place and COUNTED, so the gap is
#    a reported number rather than a silence.
CATCHUP_MAX_BUCKETS = 48

# A failed observation (any exception other than Shed) is RECORDED and retried
# next hour, up to this many attempts in all, then recorded `abandoned`
# (B-TOKEN-WATCH-FOLLOWUP-MEMORY P5, OBJ-4b(b)). It mirrors promote's
# MAX_RESOLUTION_ATTEMPTS: the error branch used to count the failure, log it
# and DROP the entry while the cursor advanced, so the checkpoint vanished with
# no row naming it and the error rate was not a measured rate.
MAX_ERROR_ATTEMPTS = 3

# ⛔ THE RUN BOUND (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 (a), Langston 2026-12-01 `1577365145288573021`). One hour-bucket
#    now holds 10k+ entries (seven checkpoints per birth at ~30k births a day) and one network call per entry runs at
#    ~127-144 a minute, so an unbounded sweep ran for nine hours and stacked the hourly timer behind it. A run now
#    stops observing at RUN_BUDGET_S and RE-FILES everything it did not reach into the next hour's bucket, COUNTED
#    (`deferred_by_bound`) -- never dropped.
# ⚠️ A BOUND DOES NOT DRAIN A BACKLOG. With demand above supply the deferred count grows every hour; the bound ends
#    runs on time and the carriers below make the growth page. Raising supply is a separate ruling (paper §3).
RUN_BUDGET_S = 2400
# The oldest deferred entries get the first 20% of the run, so a deferral cannot age without limit behind fresh work.
RESERVE_SHARE = 0.20
# How many deferred entries the reserve can take at most: its share of the run at ~4 calls a second (the measured
# rate is ~2.1-2.4/s, so this cap is above what the share can use). It bounds the selection's memory, not the work.
RESERVE_RATE_PER_S = 4
RESERVE_CAP = int(RESERVE_SHARE * RUN_BUDGET_S * RESERVE_RATE_PER_S)
# Tier order inside a run (Langston (a)): the day-one checkpoints first -- 68.67% die on day one, so a late 1h/6h read
# is a spent one -- then 24h/3d, then 7d/30d/90d. An unknown label goes LAST, never first.
TIER_OF = {"1h": 0, "6h": 0, "24h": 1, "3d": 1, "7d": 2, "30d": 2, "90d": 2}
TIERS = (0, 1, 2)
# Re-filed in batches of this many lines (one open + one fsync per batch, `store._append_many`).
DEFER_WRITE_BATCH = 1000

# ⛔ WHAT PAGES INSTEAD OF A REQUEUED ERROR (Langston (b)). Pre-registered here; the numbers are his to move.
#    - REQUEUE_STREAK_PAGE consecutive runs whose requeued failures exceed REQUEUE_STREAK_FLOOR of the calls made
#      (a sustained elevation no single run trips the ratio arm on -- see the calibration below);
#    - requeued failures above REQUEUE_RATIO_PAGE of the calls actually made (worst seen 40 / 45.7k = 0.09%);
#    - the deferred count rising three runs running, or a deferred entry overdue past its tier's limit;
#    - BUCKETS_BEHIND_PAGE or more hour-buckets read in one run, or any bucket too old to read at all.
REQUEUE_STREAK_PAGE = 3
# ⛔ THE STREAK COUNTS A RUN ONLY ABOVE A DECLARED FLOOR, NEVER ON PRESENCE (Langston Step 4 r2, 2026-12-01,
#    `1577402521339830466`). A presence test pages on the baseline: a bounded run makes ~5.1-5.8k calls, so at the
#    densities below a zero-requeue run stops being routine and the unit would exit 1 every hour on retried work.
#    CALIBRATED AGAINST: every terminal run of token-watch-followup.service, Nov 1 -> Dec 1 10:52Z (journal), 283
#    non-skipped, 189 with calls; 178 had zero requeues, 11 had some; pooled 86 / 1,380,770 = 6.2e-5. Per-run density
#    of the 11 (requeued / (observed + requeued) -- those summaries carry no `calls` field): 1.2e-4 .. 1.10e-3, worst
#    3 / 2,725 (Nov 24 19:06Z); 40 / 36,388 (Dec 1 01:44Z) is 1.10e-3. The floor sits above every run seen and 3.3x
#    under REQUEUE_RATIO_PAGE, so on that history the streak never pages; the old presence test would have paged at
#    Nov 24 23:06Z, Nov 25 01:07Z, Nov 25 02:20Z and Dec 1 10:52Z. The numbers are Langston's to move.
# ⚠️ WHAT THAT CALIBRATION DOES AND DOES NOT ESTABLISH (Langston Step 4 r3, 2026-12-01, `1577417622054637779` and
#    `1577418438744477918`; comment-only amendment, r4). The VALUE 0.0015 WAS FIXED AT r3 (`43e3d0ed8`) AND THIS
#    AMENDMENT DOES NOT CHANGE IT.
#    (a) IN A BOUNDED RUN: RUN_BUDGET_S (2400 s) x the measured 2.1-2.4 calls a second is ~5.0-5.8k calls, so the floor
#        is ~8-9 requeued failures in one run (0.0015 x 5,040 = 7.6; x 5,760 = 8.6; the test is strictly greater).
#    (b) EVERY RUN ABOVE WAS PRE-BOUND (unbounded sweeps of 18.9k-69.6k entries). The 283-run replay, its 11-run
#        density range and the "old test would have paged 4 times" count describe that regime; they do NOT transfer
#        to bounded runs, whose size, tier order and retry mix differ.
#    (c) TWO DENOMINATORS, ONE RUN. The densities above are requeued / (observed + requeued), because those summaries
#        carry no `calls` field; this code divides by `calls`. For the Dec 1 01:44Z run: 40 / 36,388 (observed +
#        requeued) = 1.10e-3, but 40 / ~45.7k calls = 8.75e-4 (the "0.09%" on the ratio line above). The proxy
#        overstates density, so the margin under the floor on `calls` is ~1.7x, not 1.36x.
#    (d) PRE-REGISTERED CALIBRATION, BEFORE THE STREAK ARM IS TRUSTED: the `calls`-denominated density of every
#        bounded run in the first week after install (the first three named first), read as root from the unit
#        journal and committed as a derivation Langston can re-run. If any baseline bounded run exceeds 0.0015 the
#        floor moves, by Langston's ruling, before a streak page is acted on.
#    Untested choice, named: a run with zero calls scores density 0 and resets the streak even if it carried requeues
#    (a requeue implies an attempted call, so this should not occur).
REQUEUE_STREAK_FLOOR = 0.0015
REQUEUE_RATIO_PAGE = 0.005
DEFERRAL_PAGE_S = {0: 3 * 3600, 1: 12 * 3600, 2: 48 * 3600}
BUCKETS_BEHIND_PAGE = 3
# ⛔ THE BACKLOG ARMS PUBLISH; THEY DO NOT FAIL THE UNIT (Langston Step 4, 2026-12-01, `1577391769652306061`).
#    While demand is above supply the deferred count rises and the oldest 1h/6h deferrals pass 3 h and stay past
#    it, so these two arms would page EVERY run, on a backlog this increment has DECIDED not to drain. The unit-
#    failure alert is keyed on the unit name with no cause in it, so an hourly exit 1 from them would make a real
#    fault (a stage error, an abandoned checkpoint) indistinguishable from the known backlog -- the defect (b) was
#    ruled to fix. They still mint into `stats["pages"]`, the LOG.error line and the published
#    `follow_up_deferral` record. requeue_streak, requeue_ratio and buckets_behind are faults and still exit 1.
# ⛔ PRE-REGISTERED RE-ARM: this set is EMPTIED -- both arms return to the exit rule -- in the commit that raises
#    supply (option paper §3), so the bound is never left without an alarm that fails the unit.
BACKLOG_PAGES = frozenset({"deferral_rising", "deferral_age"})


def _last_consumed(now):
    """The last hour-bucket this job finished, or None on a first run.

    ⛔ None IS NOT `now - 1h`. Collapsing them is what made the two cases
       indistinguishable below.
    """
    st = load_state("follow_up_cursor", {})
    v = st.get("last_bucket")
    if not v:
        return None
    try:
        return datetime.strptime(v, "%Y-%m-%dT%H").replace(tzinfo=UTC)
    except ValueError:
        return None


def _buckets_to_read(now):
    """Every unread bucket from the cursor up to and including this hour.

    ⛔ THREE DISTINCT CASES, and the first version collapsed two of them.
       It ended `return out or [cur]`, so "no unread buckets" fell through to
       "read this hour again" — and re-reading a consumed bucket RE-OBSERVES
       entries already observed, RE-APPENDS every not-yet-due entry to the
       next bucket (the original is deliberately left in place), and SPENDS
       THE LIQUIDITY CARVE TWICE.
    ★ Langston: *"I could not get the lock" and "I did the work" must never be
      the same code path* — this was that, one file over, in the fix I wrote
      for it.

      first run (no cursor) -> [this hour] only. NOT all of history.
      cursor behind         -> every unread bucket, bounded.
      cursor current        -> [] . Reading nothing is the correct answer.
    """
    cur = now.replace(minute=0, second=0, microsecond=0)
    last = _last_consumed(now)
    if last is None:
        return [cur]
    start = last + timedelta(hours=1)
    out = []
    while start <= cur and len(out) < CATCHUP_MAX_BUCKETS:
        out.append(start)
        start += timedelta(hours=1)
    return out


def _buckets_too_old(now):
    """How many buckets the bound left behind. Reported, never silent."""
    last = _last_consumed(now)
    if last is None:
        return 0
    start = last + timedelta(hours=1)
    cur = now.replace(minute=0, second=0, microsecond=0)
    total = 0
    while start <= cur:
        total += 1
        start += timedelta(hours=1)
    return max(0, total - CATCHUP_MAX_BUCKETS)


def _birth(entry: dict) -> dict:
    """{'created_at': ...} from the due entry, or {} (P7 C-1, Langston: stamp the birth, don't infer it).

    ⭐ Every observation row the follow-up writes -- observed, shed, error, abandoned -- carries the token's
       creation time when its due entry does, so the summary's coverage fold reads the birth day EXACTLY
       instead of estimating it as observed_at minus the grid offset (which is off by the observation's
       lateness, and spills rows across midnight). Entries written before `schedule_grid` carried it give {}.
    ⚠️ COST, measured before adoption: 41 bytes a row compact, ~+9.5% on a 432 B mean row (change list,
       P7 design r2, C-1) -- named against P15 / #1246.
    """
    c = entry.get("created_at")
    return {"created_at": c} if isinstance(c, str) and c else {}


def _entries_across(buckets):
    for b in buckets:
        for e in due_now(b):
            yield e


def _advance_cursor(buckets):
    """Stamp the last bucket read, and keep where this cursor's lineage began.

    ⛔ `consumed_from` IS WRITTEN ONCE AND NEVER MOVES (B-TOKEN-WATCH-STORAGE
       amendment 1, C-1). It is the first hour this cursor ever read, and
       `tier.classify_due_buckets` removes nothing before it. When there is NO
       cursor (a first run, or a lost cursor) it is set to the earliest bucket
       of this run — which, by `_buckets_to_read`, is only the current hour —
       so every bucket from before the loss stays, never-read and never removed.
    ⚠️ A cursor that EXISTS without `consumed_from` keeps it absent: that is a
       cursor written before the field existed, and its true start is set once,
       by `tools/backfill_consumed_from.py`, from the observations record.
       Inventing it here would date it to whenever the job next ran.
    ⛔ A DAMAGED cursor — `last_bucket` missing or unparsable while
       `consumed_from` survives — IS A LOST CURSOR, and starts a new lineage
       (a second reader's catch, Step 3). `_last_consumed` already treats it
       as a first run and reads only this hour; keeping the old
       `consumed_from` would then put every hour between the real position and
       now inside the "read" range, and the prune would remove them unread.
    """
    if not buckets:
        return
    prev = load_state("follow_up_cursor", {})
    rec = {"last_bucket": max(buckets).strftime("%Y-%m-%dT%H")}
    prev_last_ok = _last_consumed(None) is not None
    if prev_last_ok and prev.get("consumed_from"):
        rec["consumed_from"] = prev["consumed_from"]
    elif not prev_last_ok:
        rec["consumed_from"] = min(buckets).strftime("%Y-%m-%dT%H")
    save_state("follow_up_cursor", rec)


def _append_next_bucket(entry: dict, now: datetime) -> None:
    """Move a not-yet-due entry into the next hour's bucket.

    An append, like everything else in this store — the original entry stays
    where it was, so the schedule remains auditable after the fact.
    """
    store_append(due_path(now + timedelta(hours=1)), entry)


def _clock() -> datetime:
    return datetime.now(UTC)


def _monotonic() -> float:
    """The run's elapsed-time source -- one function, so a test can drive the bound and the fresh clock together."""
    return time.monotonic()


def _tier(age) -> int:
    return TIER_OF.get(age, 2)


def _positions(buckets):
    """Every entry of this run's buckets with its position in the stream.

    ★ RE-STREAMED ONCE PER PASS, AND STABLE BY POSITION. Nothing appends to a bucket this run reads: the receiver
      schedules only into hours after the current one, and this job's own re-files go to `now + 1h`, outside the
      read set. Built on `_entries_across` so the memory tool's patch point still sees every entry.
    ⛔ `_trim_refiled` NUMBERS THE SAME LINES THE SAME WAY (every non-blank line, in order, across buckets) and
      removes by these positions -- so a change to how this stream is built is a change to what the trim removes.
    """
    for i, e in enumerate(_entries_across(buckets)):
        yield i, e


# ⛔ THE RE-FILE TRIM (B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9 reopen, Langston 2026-12-04 `1578218950762700941`).
#    A bounded run re-files every entry it did not reach into the next hour's bucket, and the bucket it read kept the
#    original line for the 7-day audit margin -- so one entry deferred for days was stored once per hour it was passed
#    over (~13 copies a day of a ~67 MB backlog), and the store went over its 8 GiB cap. A line is now dropped AT THE
#    MOMENT IT BECOMES A COPY: once its re-filed twin is fsynced in the forward bucket and the cursor has moved past
#    the bucket it came from. Lines the run observed (reserve and tier passes) are KEPT for the full margin.
#    Temp names carry this marker so a crashed trim's leftovers are found and removed by the next run.
TRIM_TMP_MARK = ".trim."


class _TrimAbort(Exception):
    """A precondition of the trim failed; nothing more is removed this run."""


def _fsync_dir(d: str) -> None:
    fd = os.open(d, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def _bucket_sizes(buckets) -> dict:
    """The run-start size of every bucket this run reads -- the trim's proof the bucket is the one the run read."""
    out = {}
    for b in buckets:
        p = due_path(b)
        if os.path.exists(p):
            out[b] = os.path.getsize(p)
    return out


def _remove_stale_trim_tmps(due_dir: str) -> int:
    """Remove temps a crashed trim left behind. Called under the lock, so no live trim owns one."""
    n = 0
    if not os.path.isdir(due_dir):
        return 0
    for name in os.listdir(due_dir):
        if name.endswith(".tmp") and TRIM_TMP_MARK in name:
            os.unlink(os.path.join(due_dir, name))
            n += 1
    return n


def _trim_refiled(buckets, run_sizes, reserve_set, stopped, dnow_iso, refiled_n, out) -> None:
    """Remove from the buckets this run read exactly the lines its re-file copied forward.

    ★ THE SAME PREDICATE AS THE RE-FILE LOOP, ON THE SAME POSITIONS. Positions number every non-blank line of
      `buckets`, in order, across buckets -- exactly as `_positions` -> `due_now` -> `store._read` number them.
      A blank line takes no position and is kept verbatim. Kept lines are written back byte-for-byte, in order.
    ⛔ ORDER, which is what makes a removed line a copy and never the only one (Langston's conditions):
      (1) the re-file batches were fsynced by `_append_many` before this is called; (2) the cursor was saved
      past these buckets before this is called; both directories are fsynced here before any rename;
      (3) each bucket is rewritten temp -> fsync -> `os.replace` -> directory fsync, under `periodic_lock`.
    ⛔ IT REMOVES NOTHING UNLESS IT CAN PROVE IT IS READING WHAT THE RUN READ:
      - every bucket's size must equal its run-start size when opened, after it is read, and again at the rename
        (and the file must still be the one opened);
      - the total it would remove must equal `refiled_n`, the count the re-file loop wrote, before ANY rename;
      - the lock must still be held at every rename.
      Any failure abandons the rest of the trim, removes the temps, and is recorded; the original buckets stand and
      fall to the 7-day prune as before.
    """
    st_t, st_pos = stopped
    plans = []          # (path, tmp, ino, size, removed, kinds)
    tmp = None
    pos = -1
    removed_total = 0
    try:
        for b in buckets:
            path = due_path(b)
            if not os.path.exists(path):
                if b in run_sizes:
                    raise _TrimAbort("bucket %s vanished during the run" % b.strftime("%Y-%m-%dT%H"))
                continue
            if b not in run_sizes:
                raise _TrimAbort("bucket %s appeared during the run" % b.strftime("%Y-%m-%dT%H"))
            # newline="": the same line splitting as `_read` (universal newlines), with the endings kept as-is, so a
            # kept line is written back exactly as it was read.
            with open(path, "r", encoding="utf-8", newline="") as fh:
                st = os.fstat(fh.fileno())
                if st.st_size != run_sizes[b]:
                    raise _TrimAbort("bucket %s changed size during the run" % b.strftime("%Y-%m-%dT%H"))
                tmp = "%s%s%d.%s.tmp" % (path, TRIM_TMP_MARK, os.getpid(), uuid.uuid4().hex[:8])
                removed = kept = blank = nyd = deferred = 0
                with open(tmp, "w", encoding="utf-8", newline="") as wf:
                    for line in fh:
                        if not line.strip():
                            wf.write(line)
                            blank += 1
                            continue
                        pos += 1
                        if pos % DEFER_WRITE_BATCH == 0:
                            lock_beat()
                        e = json.loads(line)
                        t = _tier(e.get("age"))
                        if pos not in reserve_set and (t > st_t or (t == st_t and pos >= st_pos)):
                            due_at = e.get("due_at")
                            if due_at and due_at > dnow_iso:
                                nyd += 1
                            else:
                                deferred += 1
                            removed += 1
                        else:
                            wf.write(line)
                            kept += 1
                    wf.flush()
                    os.fsync(wf.fileno())
                if os.fstat(fh.fileno()).st_size != st.st_size:
                    raise _TrimAbort("bucket %s changed size while trimmed" % b.strftime("%Y-%m-%dT%H"))
            removed_total += removed
            kinds = {"lines_kept": kept, "blank_lines_kept": blank,
                     "lines_removed_deferred": deferred, "lines_removed_not_yet_due": nyd}
            if removed:
                plans.append((path, tmp, st.st_ino, st.st_size, removed, kinds))
            else:
                os.unlink(tmp)
                out["buckets_untouched"] += 1
                _add_counts(out, kinds)
            tmp = None
        if removed_total != refiled_n:
            raise _TrimAbort("would remove %d lines but the re-file wrote %d" % (removed_total, refiled_n))
        if plans:
            # The forward bucket's directory entry and the cursor's rename, durable before the first removal.
            _fsync_dir(os.path.dirname(plans[0][0]))
            _fsync_dir(os.path.dirname(state_path("follow_up_cursor")))
        while plans:
            path, ptmp, ino, size, removed, kinds = plans[0]
            cur = os.stat(path)
            if cur.st_ino != ino or cur.st_size != size:
                raise _TrimAbort("bucket %s changed before its rename" % os.path.basename(path))
            if not lock_beat():
                raise _TrimAbort("the periodic lock is no longer held")
            os.replace(ptmp, path)
            plans.pop(0)
            _harden(os.path.dirname(path), path)
            _fsync_dir(os.path.dirname(path))
            out["buckets_trimmed"] += 1
            out["bytes_before"] += size
            out["bytes_after"] += os.path.getsize(path)
            out["lines_removed"] += removed
            # Counted here, at the rename, never at the read: on an abort every count describes only buckets that
            # were actually rewritten (or left as they were), so the by-kind removals always sum to lines_removed.
            _add_counts(out, kinds)
    except _TrimAbort as why:
        out["abandoned"] = str(why)
        LOG.error("re-file trim abandoned, originals kept: %s", why)
    except Exception as exc:
        out["abandoned"] = "%s: %s" % (type(exc).__name__, exc)
        LOG.exception("re-file trim failed, originals kept")
    finally:
        for p in [tmp] + [pl[1] for pl in plans]:
            if p and os.path.exists(p):
                try:
                    os.unlink(p)
                except OSError:
                    LOG.exception("could not remove trim temp %s", p)


def _add_counts(out: dict, kinds: dict) -> None:
    for k, v in kinds.items():
        out[k] += v


def _carriers(stats: dict) -> list:
    """The pages a run raises in place of `errors`, and the state they carry across runs. Inside the lock."""
    car = load_state("follow_up_carriers", {}) or {}
    density = stats["error_requeued"] / stats["calls"] if stats["calls"] else 0.0
    streak = int(car.get("requeue_streak", 0)) + 1 if density > REQUEUE_STREAK_FLOOR else 0
    hist = list(car.get("deferred_history") or [])[-2:] + [stats["deferred_by_bound"]]
    pages = []
    if streak >= REQUEUE_STREAK_PAGE:
        pages.append("requeue_streak:%d" % streak)
    if stats["calls"] and stats["error_requeued"] / stats["calls"] > REQUEUE_RATIO_PAGE:
        pages.append("requeue_ratio:%d/%d" % (stats["error_requeued"], stats["calls"]))
    if len(hist) >= 3 and hist[-1] > 0 and hist[-3] < hist[-2] < hist[-1]:
        pages.append("deferral_rising:%s" % "/".join(str(h) for h in hist[-3:]))
    for label, late in sorted(stats["max_overdue_s_by_label"].items()):
        if late > DEFERRAL_PAGE_S[_tier(label)]:
            pages.append("deferral_age:%s:%ds" % (label, late))
    if stats["buckets_skipped_too_old"] or stats["buckets_behind"] >= BUCKETS_BEHIND_PAGE:
        pages.append("buckets_behind:%d" % stats["buckets_behind"])
    save_state("follow_up_carriers", {"requeue_streak": streak, "deferred_history": hist})
    return pages


def exit_code(stats: dict) -> int:
    """⛔ A SKIPPED CYCLE MUST NOT EXIT 0 (75, EX_TEMPFAIL).

    Exit 1 on what is NOT retried -- a failed later stage, an unreadable tombstone line, an abandoned checkpoint --
    and on a carrier page (P10 (b), Langston 2026-12-01) -- except a BACKLOG_PAGES arm, which publishes without
    failing the unit until supply is raised (Langston Step 4, 2026-12-01). ⛔ `errors` IS NOT READ HERE: it sums retried single-call
    failures with the rest, and every error in the last 14 terminal runs was a retried one, so the unit failed on
    work that was already re-queued. Retried failures page through the carriers instead.
    """
    if stats.get("skipped"):
        return 75
    faults = [p for p in (stats.get("pages") or []) if p.split(":", 1)[0] not in BACKLOG_PAGES]
    return 1 if (stats.get("stage_errors") or stats.get("tombstone_bad_lines")
                 or stats.get("error_abandoned") or faults) else 0


# ⛔ THE OUTCOME RECORD (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, Langston C-1, 1585679870808039666). A catch-up page and a
#    real fault both exit 1, so the exit status cannot tell the R3 grade which one a run was. These fields can, and
#    they are written as JSON once `run_hour` has returned -- after the last `stage_errors` writer (tier) -- which
#    `follow_up_deferral` is not (it is saved before promote, summary and tier, and holds no error fields). The
#    measuring parent reads the file after it reaps this process and copies it into the receipt the stop-post mirrors.
#    Written only under systemd (INVOCATION_ID and TOKEN_WATCH_ROOT both set); a fault here is logged and never
#    changes the exit code.
OUTCOME_KEYS = ("skipped", "pages", "stage_errors", "tombstone_bad_lines", "error_abandoned",
                "buckets_behind", "buckets_skipped_too_old", "buckets_read", "cursor_before")


def write_outcome(stats: dict, code: int, env=None) -> str | None:
    env = os.environ if env is None else env
    inv, root = env.get("INVOCATION_ID"), env.get("TOKEN_WATCH_ROOT")
    if not inv or not root:
        return None
    try:
        rec = {"v": 1, "invocation": inv, "exit_code": code}
        rec.update({k: stats.get(k) for k in OUTCOME_KEYS})
        d = os.path.join(root, "measure")
        os.makedirs(d, mode=0o750, exist_ok=True)
        final = os.path.join(d, inv + ".outcome")
        tmp = final + ".tmp"
        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o640)
        try:
            os.write(fd, (json.dumps(rec, sort_keys=True) + "\n").encode("ascii"))
            os.fsync(fd)
        finally:
            os.close(fd)
        os.replace(tmp, final)
        return final
    except Exception as exc:                                 # noqa: BLE001 - never change the run's exit
        LOG.error("outcome record not written: %s: %s", type(exc).__name__, exc)
        return None


def run_hour(now: datetime | None = None) -> dict:
    now = now or datetime.now(UTC)
    # ⛔ THE READ IS STAMPED WHEN IT HAPPENS (P10 (c)). `now` is the run's start; a run lasts up to RUN_BUDGET_S plus
    #    the tail, and every observation used to carry the start -- off by hours, and filed under the wrong day when a
    #    run crossed midnight. `clk()` is the run start plus the elapsed monotonic time, so it never runs backwards.
    t0 = _monotonic()

    def clk() -> datetime:
        return now + timedelta(seconds=_monotonic() - t0)

    ensure_dirs()
    # ⛔ EVERY KEY PRESENT ON EVERY PATH. A fresh reader pointed out that
    #    `skipped` existed only on the skip branch — reintroducing exactly the
    #    absent-as-valid shape record_observation forbids for `observed`: a
    #    reader would need a default to interpret its absence.
    stats = {"due": 0, "observed": 0, "dead": 0, "shed": 0, "unclassified": 0,
             "revived": 0, "post_mortem": 0,
             "errors": 0, "skipped": False, "folded_spend_rows": 0,
             "last_seen_pruned": 0, "last_seen_trimmed": 0, "unclassified_by_age": {},
             "requeued_not_yet_due": 0, "buckets_read": 0,
             "buckets_skipped_too_old": 0,
             "error_requeued": 0, "error_abandoned": 0,
             # P10: calls actually made (the liquidity leg always sheds, so `shed` is not a call count); the bound and
             # what it deferred; and the pages that replace reading `errors` in the exit code.
             "calls": 0, "bounded": False, "sweep_s": 0.0, "run_budget_s": RUN_BUDGET_S,
             "reserve_handled": 0, "deferred_by_bound": 0, "deferred_by_label": {},
             "max_overdue_s_by_label": {}, "max_deferrals_by_label": {}, "deferred_no_due_at": 0,
             "buckets_behind": 0, "tombstone_bad_lines": 0, "pages": [],
             # the cursor this run started from ("%Y-%m-%dT%H"), or None when it had none -- the outcome record
             # carries it so a lost cursor (buckets_behind 0, no page, exit 0) is told apart from a caught-up one
             "cursor_before": None,
             # a stage AFTER the sweep that failed (promote, summary, tier): each exits 1 below (Langston C-2 -- the
             # fault used to be logged into its own sub-dict and exit 0; promote has no other carrier at all)
             "stage_errors": [],
             # THE RE-FILE TRIM (Step 9 reopen): what it removed, per class, and its bytes before/after -- zeros on a run
             # that was not bounded; `abandoned` names why a trim stopped (the run then exits 1 via `stage_errors`).
             "refile_trim": {"buckets_trimmed": 0, "buckets_untouched": 0, "lines_kept": 0, "blank_lines_kept": 0,
                             "lines_removed": 0, "lines_removed_deferred": 0, "lines_removed_not_yet_due": 0,
                             "bytes_before": 0, "bytes_after": 0, "stale_tmp_removed": 0, "abandoned": None}}

    # 🗑 THE DEAD-MAN'S SWITCH NO LONGER RUNS HERE (B-TOKEN-WATCH-STORAGE
    #    amendment 1, A9). It ran from this sweep until 2026-11-05, and that
    #    is how it went silent: the sweep was switched off on 2026-09-30 and
    #    the feed check went with it, so a nine-day feed outage (#1247) was
    #    recorded by nothing. It now runs on its own timer,
    #    `token-watch-feed-watch` (`ops/feed_watch.py`), which is ALSO the
    #    one writer of `state/liveness.json` — two lock-free writers of one
    #    read-modify-write state file lose updates (#1132 rider C-4).

    with periodic_lock("follow_up") as held:
        if not held:
            # ⛔ NOT the same code path as "did the work". A skipped cycle must
            # be visible, or a permanently-stuck lock reads as a quiet market.
            LOG.warning("another periodic job holds the lock — cycle SKIPPED, not performed")
            stats["skipped"] = True
            # ⚠️ AND NO BURN CHECK RUNS ON THIS PATH — the return is before it.
            #    That is stated rather than hidden: a skipped hour is an hour
            #    with no budget projection, which matters if skips persist.
            return stats

        # ★ FOLD THE RECEIVER'S JOURNAL FIRST, inside the lock. This is the
        # only place birth spend enters the ledger, so the burn monitor below
        # is reading a total that includes the 776,000-credit leg. Before
        # BLOCKER-1 was fixed it was reading liquidity only, which capped the
        # visible total at the 200k carve and made both burn thresholds
        # unreachable.
        folded = budget.fold_pending(now)
        stats["folded_spend_rows"] = folded["folded"]

        prev = load_state("last_seen", {})
        unclassified_by_age = {}

        # ⛔ CATCH UP ON UNREAD BUCKETS — BLOCKER-3 was only half-fixed, and a
        #    fresh reader executed the other half. The write side now records
        #    past grid points as misses; the READ side still consumed exactly
        #    one bucket, so a missed run (a held lock, a service failure, an
        #    outage) orphaned that whole hour: no miss row, no counter, no log,
        #    exit 0 — indistinguishable from an hour with nothing due.
        # ★ AND THE UNIT FILE MADE IT READ AS COVERED FROM BOTH SIDES: the
        #   timer's Persistent=true fires once on resume, and "once" against a
        #   one-bucket reader is not catch-up. I cited that fact while fixing
        #   only the writer.
        # ⚠️ BOUNDED at CATCHUP_MAX_BUCKETS: an unbounded catch-up after a long
        #   outage would try to observe days of backlog in one run and blow the
        #   lock's staleness window. Anything older is left in place and
        #   COUNTED, so the gap is visible rather than silently skipped.
        buckets = _buckets_to_read(now)
        _cb = _last_consumed(now)
        stats["cursor_before"] = _cb.strftime("%Y-%m-%dT%H") if _cb is not None else None
        # ⛔ THE SIZES THE RUN READ, taken before the first read: the re-file trim rewrites a bucket only if it still
        #    holds exactly these bytes, so a bucket that changed during the run is never rewritten from a stale read.
        run_sizes = _bucket_sizes(buckets)
        stats["buckets_read"] = len(buckets)
        stats["buckets_skipped_too_old"] = _buckets_too_old(now)
        stats["buckets_behind"] = max(0, len(buckets) - 1) + stats["buckets_skipped_too_old"]
        # ⛔ READ ONCE, BEFORE THE LOOP. The tombstone set decides whether each
        #    observation is a normal one or a POST-MORTEM, and re-reading it per
        #    token would re-parse the whole tombstone file thousands of times an
        #    hour -- the same cost the bucketed queue exists to avoid.
        # ⚠️ It is a SNAPSHOT: a token that dies during this run is treated as
        #    alive for the rest of it. That is correct rather than sloppy -- its
        #    death is recorded by the branch below and applies from the next run,
        #    so no observation is ever attributed to the wrong side of a death.
        dead_now = dead_set()
        # ⛔ A TOMBSTONE LINE THE READ COULD NOT USE IS AN ERROR FOR THIS RUN (Langston, P2b R4). It is counted, not
        #    raised, so one bad line cannot stop the sweep - but that mint's membership test is wrong for the whole run
        #    (a dead token re-observed and counted alive), so the count reaches stats and the run exits non-zero.
        stats["tombstone_bad_lines"] = dead_set_status()["bad_lines"]
        if stats["tombstone_bad_lines"]:
            LOG.error("tombstone file: %d line(s) could not be read", stats["tombstone_bad_lines"])
            stats["errors"] += 1
        def _observe_one(entry):
            stats["due"] += 1
            lock_beat()                 # P4: per entry; store gates it on elapsed time (OBJ-4b(a))
            mint, age = entry["mint"], entry["age"]

            # ⛔ NEVER OBSERVE EARLY. The job reads a whole hour-bucket at the
            #    top of the hour, but entries inside it are due at different
            #    minutes — so without this check a token born at :55 has its
            #    "1h" checkpoint read at :02 the next hour, i.e. AT SEVEN
            #    MINUTES OF AGE. Measured across the hour: 60, 52, 32, 7 and 3
            #    minutes for tokens born at :02, :10, :30, :55 and :59.
            # ★ THAT IS WORSE THAN LATE, AND NOT SYMMETRICALLY SO. With 68.67%
            #   dying on day one, a token read at 3 minutes looks alive, the
            #   entry is consumed, and the real 1h checkpoint never happens —
            #   the observation is not just noisy, it is spent.
            # ⇒ re-queue to the next bucket. Observations become
            #   LATE-BUT-NEVER-EARLY, and the true age is always recoverable
            #   from created_at and observed_at.
            due_at = entry.get("due_at")
            if due_at and due_at > clk().isoformat():
                _append_next_bucket(entry, now)
                stats["requeued_not_yet_due"] += 1
                return
            try:
                state = providers.token_state(mint)
            except providers.Shed as s:
                # The shed order firing is an EVENT, recorded as an
                # observation that did not happen. A silent skip and a
                # completed call must never look the same in the record.
                stats["shed"] += 1
                record_observation(mint, age, clk(), dict({"shed": str(s), "observed": False}, **_birth(entry)))
                return
            except Exception as exc:
                # ⛔ RECORDED, AND RETRIED -- NEVER DROPPED (P5, OBJ-4b(b)). The
                #    failure is an observation that did not happen, so it gets a
                #    row like the shed does; the entry goes to the next hour's
                #    bucket carrying its attempt count, and after
                #    MAX_ERROR_ATTEMPTS it is recorded `abandoned` -- the third
                #    state, on the record, never neither.
                stats["errors"] += 1
                stats["calls"] += 1      # a call was made and failed; a Shed made none
                attempts = int(entry.get("attempts", 0)) + 1
                giving_up = attempts >= MAX_ERROR_ATTEMPTS
                LOG.exception("observation failed for %s at %s (attempt %d%s)", mint, age, attempts,
                              ", abandoned" if giving_up else "")
                record_observation(mint, age, clk(), {
                    "observed": False,
                    "reason": "abandoned" if giving_up else "error",
                    "error": type(exc).__name__,
                    "attempts": attempts,
                    **_birth(entry),
                })
                if giving_up:
                    stats["error_abandoned"] += 1
                else:
                    _append_next_bucket(dict(entry, attempts=attempts), now)
                    stats["error_requeued"] += 1
                return

            stats["calls"] += 1
            fields = dict(state)
            # IDENTITY IS RECORDED SEPARATELY FROM THE MEASUREMENT. It rides
            #    this response for free, and storing it here means a token
            #    whose next check is days away still has a name on the page.
            if state.get("name") or state.get("symbol"):
                record_identity(mint, state.get("name"), state.get("symbol"))
            fields["observed"] = True
            fields.update(_birth(entry))     # P7 C-1: the birth rides the row (both observation writes below)

            # ⛔⛔ THE REAL MONEY IN THE POOL, IN SOL -- the measurement this
            #    study always meant and never took. It replaces a call named
            #    `pool_liquidity` that actually returned who holds the most
            #    TOKENS: holder concentration, not liquidity. The budget was
            #    reserved for a liquidity figure and spent for two days without
            #    ever producing one, and `liquidity_pulled` has never been
            #    backed by a liquidity number.
            # ★ IT READS THE POOL, NOT THE MINT. Liquidity is a property of the
            #   pot; the mint is only the label on one side of it. That is why
            #   the corrected call takes `pair_address`.
            # ⚠️ THE FIRST LEG TO SHED, AND UNDER AMENDMENT 18 IT ALWAYS SHEDS. The gate is
            #    `spent_by("liquidity") < LIQUIDITY_AUDIT_CARVE` (budget.allowed) — an exhaust-first
            #    calendar-month carve, never paced — and the carve is now 0, so every read below raises
            #    Shed and records source "shed". Demand was ~2.3k credits/hour (one or two calls per
            #    alive observation), and buckets are read oldest-first, so any carve would have sampled
            #    the oldest backlog. Births are never touched by it.
            if state.get("alive"):
                try:
                    fields["pool_sol"] = providers.pool_sol_reserves(
                        state.get("pair_address"))
                except providers.Shed:
                    stats["shed"] += 1
                    fields["pool_sol"] = {"sol": None, "source": "shed"}
                except Exception as e:
                    # ⛔ A FAILED READ MUST NOT LOOK LIKE A READ THAT WAS NEVER
                    #    DUE. Previously this branch wrote nothing, so the key
                    #    was simply absent — identical on disk to the case
                    #    where the guard above decided no read was needed. A
                    #    bad key or an RPC change would then be invisible in
                    #    the observation stream, which is the discrimination
                    #    the Shed marker exists to preserve, one branch over.
                    LOG.exception("liquidity read failed for %s", mint)
                    fields["pool_sol"] = {"sol": None, "source": "error", "error": type(e).__name__}

            # ⛔ AN ALREADY-DEAD TOKEN IS OBSERVED, NOT RE-KILLED. Its
            #    tombstone stands -- every survival figure still counts it
            #    dead -- but the observation is marked so the analysis can
            #    tell a post-mortem look from a live one, and a REVIVAL is
            #    recorded as its own event rather than silently reopening a
            #    death that the pre-registration fixed ex ante.
            if mint in dead_now:
                fields["post_mortem"] = True
                stats["post_mortem"] += 1
                if state.get("alive"):
                    fields["revived"] = True
                    stats["revived"] += 1
                    LOG.warning("REVIVAL: %s traded again at %s after being "
                                "recorded dead", mint, age)
                record_observation(mint, age, clk(), fields)
                stats["observed"] += 1
                prev[mint] = {"pairs": state.get("pairs"),
                              "alive": state.get("alive")}
                return

            t_obs = clk()               # one stamp for the observation and, if it died, the death
            record_observation(mint, age, t_obs, fields)
            stats["observed"] += 1

            if not state.get("alive"):
                cls = classify_death(state, prev.get(mint))
                if cls:
                    _ev = {k: state.get(k) for k in
                           ("volume_h24", "liquidity_usd", "pairs", "evidence")}
                    # The magnitude, carried from the last observation at which
                    # this token was alive. None where we never sampled it --
                    # and None is NOT zero, which is the whole point.
                    _p = prev.get(mint) or {}
                    _ev["last_pool_sol"] = _p.get("pool_sol")
                    _ev["last_pool_sol_source"] = _p.get("pool_sol_source")
                    record_death(mint, t_obs, cls, age, _ev,
                                 created_at=entry.get("created_at"))
                    stats["dead"] += 1
                else:
                    # Ambiguous: it stays in the schedule. A token wrongly
                    # tombstoned is never re-checked, which is unrecoverable —
                    # so ambiguity costs one more observation, not a record.
                    stats["unclassified"] += 1
                    unclassified_by_age[age] = unclassified_by_age.get(age, 0) + 1
            # ⛔ THE LAST-KNOWN POOL BALANCE RIDES `prev` SO IT CAN BE STAMPED
            #    ON THE TOMBSTONE. Langston's ruling: `pool_sol` becomes an
            #    ATTRIBUTE of the death, never the CLASSIFIER. Nothing is
            #    redefined, no cohort splits, and every `liquidity_pulled`
            #    death gains a MAGNITUDE -- the pot held 6.19 SOL when we last
            #    looked, versus it held 0.0000 and always had. That difference
            #    is what the pre-registration calls a primary object.
            # ★ AND IT SURVIVES SAMPLING, WHICH IS WHY IT IS AN ATTRIBUTE: at
            #   ~20% coverage an attribute is a stated subsample with a number
            #   attached, while a CLASS whose membership depends on whether we
            #   happened to look is a record of our sampler, not of the token.
            prev[mint] = {"pairs": state.get("pairs"),
                          "alive": state.get("alive"),
                          "pool_sol": (fields.get("pool_sol") or {}).get("sol"),
                          "pool_sol_source": (fields.get("pool_sol") or {}).get("source")}


        # ⛔ THE PASSES (P10 (a)). The reserve first: the oldest deferred entries, up to RESERVE_SHARE of the run.
        #    Then the tiers in order. Whatever the clock stops is re-filed below, counted per label.
        def _elapsed() -> float:
            return _monotonic() - t0

        reserve_set = set()
        cands = heapq.nsmallest(RESERVE_CAP, ((e.get("due_at") or "", pos, e)
                                              for pos, e in _positions(buckets) if e.get("deferrals")))
        for _d, pos, e in cands:
            if _elapsed() >= RESERVE_SHARE * RUN_BUDGET_S:
                break
            reserve_set.add(pos)
            _observe_one(e)
        del cands
        stats["reserve_handled"] = len(reserve_set)

        stopped = None
        for t in TIERS:
            for pos, e in _positions(buckets):
                if pos in reserve_set or _tier(e.get("age")) != t:
                    continue
                if _elapsed() >= RUN_BUDGET_S:
                    stopped = (t, pos)
                    break
                _observe_one(e)
            if stopped is not None:
                break
        stats["bounded"] = stopped is not None
        # ⚠️ `sweep_s` is BUDGET elapsed, not sweep duration: the clock starts at run entry, before ensure_dirs, the
        #    lock, the receiver-journal fold and the reserve's selection stream, all of which spend the budget.
        stats["sweep_s"] = round(_elapsed(), 1)

        # ⛔ EVERY ENTRY THE BOUND STOPPED IS RE-FILED AND COUNTED -- NEVER DROPPED. It goes to the next hour's bucket
        #    carrying `deferrals` (how many runs have passed it over) and `deferred_since` (the first); a not-yet-due
        #    one goes back unchanged, as the never-early check would have sent it. The cursor advances only after
        #    this, so a crash part-way re-reads these buckets: an entry can be duplicated, never lost.
        #    ★ The line it came from is then REMOVED from the bucket read (`_trim_refiled`, below the cursor advance):
        #    it is a copy from this point on. `refiled_n` is the count the trim must match before it removes anything.
        refiled_n = 0
        dnow_iso = None
        if stopped is not None:
            st_t, st_pos = stopped
            dnow = clk()
            dnow_iso = dnow.isoformat()
            target = due_path(now + timedelta(hours=1))
            by_label = stats["deferred_by_label"]
            overdue = stats["max_overdue_s_by_label"]
            most = stats["max_deferrals_by_label"]
            batch = []
            for t in TIERS:
                if t < st_t:
                    continue
                for pos, e in _positions(buckets):
                    if pos in reserve_set or _tier(e.get("age")) != t or (t == st_t and pos < st_pos):
                        continue
                    stats["due"] += 1
                    refiled_n += 1
                    lock_beat()
                    due_at = e.get("due_at")
                    if due_at and due_at > dnow_iso:
                        batch.append(e)
                        stats["requeued_not_yet_due"] += 1
                    else:
                        n = int(e.get("deferrals", 0)) + 1
                        d = dict(e, deferrals=n)
                        d.setdefault("deferred_since", now.isoformat())
                        batch.append(d)
                        label = e.get("age")
                        stats["deferred_by_bound"] += 1
                        by_label[label] = by_label.get(label, 0) + 1
                        most[label] = max(most.get(label, 0), n)
                        if due_at:
                            late = int((dnow - datetime.fromisoformat(due_at)).total_seconds())
                            overdue[label] = max(overdue.get(label, 0), late)
                        else:
                            stats["deferred_no_due_at"] += 1
                    if len(batch) >= DEFER_WRITE_BATCH:
                        _append_many(target, batch)
                        batch = []
            if batch:
                _append_many(target, batch)
            LOG.warning("follow-up bounded at %ss: %d deferred to %s", RUN_BUDGET_S, stats["deferred_by_bound"],
                        (now + timedelta(hours=1)).strftime("%Y-%m-%dT%H"))

        # ⛔ PRUNE `last_seen` AGAINST THE TOMBSTONES — Langston, Step-4 item 5,
        # and he is right that this is the defect I had just fixed one file
        # over and left standing here. Unpruned it holds every followed mint
        # ever observed (~417,600 by day 90 on our own expected rates), loaded
        # and re-serialised WHOLE every hour — while `dead_set` correctly stops
        # re-checking those same mints. The dead can never appear again, so
        # keeping their last-seen state buys nothing and costs the whole file.
        # Advance to THIS hour regardless: a quiet hour is still a consumed
        # hour, and leaving the cursor behind would make every later run
        # re-read it.
        _advance_cursor(buckets or [now.replace(minute=0, second=0, microsecond=0)])
        # ⛔ THE RE-FILE TRIM -- after the forward append (fsynced by `_append_many`) AND the cursor, never before:
        #    a line is removed only once its re-filed copy is durable and the bucket it sat in is consumed.
        trim = stats["refile_trim"]
        try:
            trim["stale_tmp_removed"] = _remove_stale_trim_tmps(os.path.dirname(due_path(now)))
        except OSError as exc:
            trim["abandoned"] = "stale temp cleanup: %s" % exc
            LOG.exception("re-file trim: stale temp cleanup failed")
        if stopped is not None and trim["abandoned"] is None:
            _trim_refiled(buckets, run_sizes, reserve_set, stopped, dnow_iso, refiled_n, trim)
        if trim["abandoned"] is not None:
            stats["stage_errors"].append("refile_trim")
        dead = dead_set()
        # ⛔ ONE PASS, TWO COUNTERS (P10 memory leg, Langston 2026-12-28): the tombstone prune and the carries-nothing
        #    trim are different removals, so each keeps its own gauge -- `last_seen_pruned` keeps meaning what it
        #    always meant. One comprehension, so the run still holds only one extra copy of the map.
        _pruned = [0, 0]

        def _keep(m, v):
            if m in dead:
                _pruned[0] += 1
                return False
            if last_seen_carries_nothing(v):
                _pruned[1] += 1
                return False
            return True

        prev = {m: v for m, v in prev.items() if _keep(m, v)}
        stats["last_seen_pruned"], stats["last_seen_trimmed"] = _pruned
        stats["unclassified_by_age"] = unclassified_by_age
        save_state("last_seen", prev)
        # ⛔ RELEASED HERE (B-TOKEN-WATCH-FOLLOWUP-MEMORY P2b-2 F-e): nothing reads
        #    `prev` after the save, but `promote.run` and `summary.build` run below
        #    in this same frame, so it stayed referenced through both -- 268,740
        #    entries in P2b-1's live arm. Graded on the MEASURED peak, never on
        #    reuse: freed blocks return to pools, and requests over 512 B cannot
        #    use them (Langston, P2b-2 C-4).
        del prev
        # A quantified residual beats a stated one: the one-directional
        # under-count of `liquidity_pulled` is now countable per age label
        # rather than described in a document.
        if unclassified_by_age:
            un = load_state("unclassified", {})
            for age, c in unclassified_by_age.items():
                un[age] = un.get(age, 0) + c
            save_state("unclassified", un)

        # ⛔ THE CARRIERS (P10 (b)) -- what pages now that `errors` no longer fails the run -- and the deferral record
        #    the summary publishes. Before the summary builds, so the page shows this run.
        stats["pages"] = _carriers(stats)
        for why in stats["pages"]:
            LOG.error("follow-up page: %s", why)
        save_state("follow_up_deferral", {
            "run_at": now.isoformat(), "sweep_s": stats["sweep_s"], "run_budget_s": RUN_BUDGET_S,
            "bounded": stats["bounded"], "calls": stats["calls"], "due": stats["due"],
            "reserve_handled": stats["reserve_handled"], "deferred_by_bound": stats["deferred_by_bound"],
            "deferred_by_label": stats["deferred_by_label"],
            "max_overdue_s_by_label": stats["max_overdue_s_by_label"],
            "max_deferrals_by_label": stats["max_deferrals_by_label"],
            "deferred_no_due_at": stats["deferred_no_due_at"], "buckets_behind": stats["buckets_behind"],
            "error_requeued": stats["error_requeued"], "pages": stats["pages"],
            "refile_trim": stats["refile_trim"],
        })

        # ⛔ THE SOCIALS SWEEP (#973). The webhook's creation event carries no
        #    social fields, so the trait definition's first limb was dead and
        #    the study had silently degraded to size-only. This reads the
        #    channels off the follow-up response we already fetch — free — and
        #    promotes anything that qualifies. Inside the lock: it appends to
        #    the store and rewrites its own cursor state.
        try:
            stats["promote"] = promote.run(now)
        except Exception as exc:
            LOG.error("socials sweep failed: %s", exc)
            stats["promote"] = {"error": str(exc)}
            stats["stage_errors"].append("promote")

        # ⛔ THE PUBLISHED SUMMARY — INSIDE the lock, unlike the dead-man's
        #    switch above. It uses save_state, which is read-modify-write, and
        #    store.py's own rule is that every such caller holds the lock. The
        #    switch is outside because a stuck lock must never silence a
        #    watchdog; a summary is not a watchdog, and a skipped refresh is
        #    visible on the page as a stale `generated_at`.
        # ⛔ THE FRESH CLOCK, NOT THE RUN-START `now` (07eba4b2; Langston 2026-11-22 `1574004423271649361`). A run
        #    takes 63-80 min, so `now` stamped `generated_at` an hour before the file was written (measured 62m42s:
        #    mtime 09:59:08Z vs generated_at 08:56:25Z) and the :12 skip check read a publish as stale. The same
        #    clock also feeds the label states and so exit 4 (`job_fault_exit_code`); safe, because their lookback
        #    is at least 3 cycles (`_hours_back(now, 3 * cycle_s)`), so only a verdict already one bucket from
        #    flipping can move. Same pattern as tier below (C-3).
        try:
            stats["summary"] = {k: v for k, v in summary.build(_clock()).items()
                                if k in ("generated_at",)}
        except Exception as exc:
            LOG.error("summary build failed: %s", exc)
            stats["summary"] = {"error": str(exc)}
            stats["stage_errors"].append("summary")

        # ⛔ TIER, FROM THE TAIL, INSIDE THE LOCK (P10 fold, Langston 2026-11-15 `1571573900708679733`). The follow-up
        #    holds the lock ~52-55 min of every hour, so tier's own timer never gets a slot; tier now runs here once a
        #    UTC day from 04:30Z (`tier.tail_due`), and its timer is the backstop. LAST, after this run's own work, so
        #    a tier fault can never cost a follow-up hour; a fault or a refusal exits 1 and pages, as tier's unit did.
        #    Memory: tier has run daily under its own MemoryMax=256M with no OOM kill, and `prev` is released above.
        tnow = _clock()                 # C-3: a fresh clock, never the run-start `now`
        try:
            due, why = tier.tail_due(tnow)
            if due:
                t = tier.run_locked(tnow)
                LOG.info("tier (follow-up tail; %s) %s", why, t)
                stats["tier"] = {k: t.get(k) for k in ("moved", "freed_bytes", "refused", "journals_moved",
                                                       "due_buckets_removed", "due_bytes_removed")}
                if t.get("refused"):
                    stats["stage_errors"].append("tier refused")
            else:
                stats["tier"] = {"not_due": why}
        except Exception as exc:
            LOG.error("tier (follow-up tail) failed: %s", exc)
            stats["tier"] = {"error": str(exc)}
            stats["stage_errors"].append("tier")

    LOG.info("follow-up %s", stats)
    burn = budget.burn_report(now)
    if burn["level"]:
        LOG.warning("BURN %s — projected %s of %s (binding leg: %s), shedding=%s",
                    burn["level"], burn["projected"], budget.MONTHLY_CREDIT_CAP,
                    burn["binding_leg"], burn["shedding"])
    return stats


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO,
                        format="%(asctime)s %(levelname)s %(name)s %(message)s")
    result = run_hour()
    # ⛔ A SKIPPED CYCLE MUST NOT EXIT 0. Under a oneshot unit, systemd records
    #    a skipped hour and a completed hour IDENTICALLY on a zero exit — so a
    #    lock wedged by a hung tiering run would show a clean success every
    #    hour while no spend was folded and no burn check ran. The log line was
    #    right and did not reach the exit code, which is what a supervisor
    #    actually reads. Found by a fresh reader.
    code = exit_code(result)
    write_outcome(result, code)
    sys.exit(code)
