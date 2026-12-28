"""
token-watch — the store.

APPEND-ONLY FILES. No database, no server, one writer per stream. That is the
resource bound stated in the scope §0 (co-tenancy), not an aesthetic choice:
this process shares a 2-core box with the Discord bridges and the reviewer.

★ THE CENSUS QUESTIONS, ANSWERED IN CODE RATHER THAN IN A DOCUMENT (§9.5(a),
  answered at DESIGN time because that is the only time it is cheap):

    who WRITES/CREATES here?  -> exactly one: record_birth(), from the receiver
    who READS here?           -> ONE TODAY: the follow-up scheduler.
                                 PLANNED, NOT BUILT: the coverage audit and the
                                 summary publisher.
    who MUTATES here?         -> exactly one: record_observation() APPENDS.
                                 Birth records are never modified.
    ★ who DELETES here?       -> exactly one: tier.py, and ONLY bulky payload
                                 past its hot window.
                                 ⛔ BIRTH RECORDS ARE DELETED BY NOTHING, EVER.
    who SCHEDULES here?       -> TWO TIMERS SHIP: follow-up (hourly), tiering
                                 (daily). Two more are designed and NOT built:
                                 the coverage audit and the summary publisher.
                                 All periodic work takes periodic_lock(), so
                                 adding the other two needs no redesign.
    ★ who WRITES STATE here?  -> the two locked jobs — AND the receiver, which
                                 is why it writes an APPEND-ONLY JOURNAL rather
                                 than a state file (budget.record_pending).

⚠️ THIS CENSUS PREVIOUSLY SAID "FOUR SCHEDULERS, ALL TAKE THE LOCK" AND NAMED
   THREE READERS. Only two timers ship, and the receiver — a state writer that
   takes no lock — was missing from the list entirely. Langston found the
   omission (BLOCKER-2) and a fresh reader found the count. ★ The census is the
   artifact the standing rule requires at every hop; one that describes the
   design rather than the code is worse than none, because it is READ as the
   code. Fixed to say what ships and what does not.

⚠️ The one-writer rule is enforced by SHAPE, not by discipline: the receiver is
   the only module that calls record_birth(), every periodic job is serialised
   behind a single lock, and the receiver's own hot path only ever appends.
"""

from __future__ import annotations

import json
import logging
import os
import uuid
import time
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone

from config import harden as _harden
from config import (
    BIRTHS_DIR,
    COLD_DIR,
    DUE_DIR,
    GRID,
    GRID_LABELS,
    LOCK_PATH,
    OBSERVATIONS_DIR,
    ROOT,
    STATE_DIR,
    TOMBSTONE_DIR,
)

UTC = timezone.utc
LOG = logging.getLogger("token-watch.store")

# A lock older than this is treated as abandoned. Deliberately generous: the
# cost of waiting is a skipped cycle, the cost of a false steal is two jobs
# writing at once.
LOCK_STALE_AFTER = timedelta(minutes=30)


def _now() -> datetime:
    return datetime.now(UTC)


def ensure_dirs() -> None:
    for d in (
        BIRTHS_DIR,
        OBSERVATIONS_DIR,
        DUE_DIR,
        TOMBSTONE_DIR,
        COLD_DIR,
        STATE_DIR,
    ):
        os.makedirs(d, exist_ok=True)


def _append(path: str, record: dict) -> None:
    """The only write primitive. Append a single JSON line, flushed to disk.

    fsync on every birth is deliberate. A birth record lost to a page cache on
    an unclean shutdown is not recoverable from anywhere: the chain is
    permanent but re-deriving it means 43.2M transactions/day, which §5
    measures as unaffordable at every tier. One fsync per ~0.24 writes/second
    is nothing; a hole in the base rate is the study.
    """
    _dir = os.path.dirname(path)
    # `_append` MUST NEVER WRITE INTO THE PUBLISHED DIRECTORY. `_harden` sets
    #    0700; applied to `public/` that would make the tracking page
    #    unreadable to the app -- an EMPTY PAGE, not an error, which is the
    #    exact failure mode `summary._publish_dir` already documents. Fail
    #    loudly rather than silently breaking the only visible surface.
    if os.path.basename(_dir) == "public":
        raise ValueError("_append must not write into the published dir: %s" % path)
    os.makedirs(_dir, exist_ok=True)
    # ⛔ THE MODE IS SET IN CODE, NOT INHERITED FROM WHOEVER RAN THE PROCESS.
    #    MEASURED 2026-08-31: `social-checks.jsonl` was 0644 inside a 0751
    #    store, so the trading app's user could read it — against the stated
    #    isolation clause. The cause is that the file's mode depended on the
    #    CALLER'S umask: the service sets UMask=0077, a manual repair run does
    #    not. A permission that varies by who happened to create the file is
    #    not a permission, and the claim about it cannot be true twice.
    with open(path, "a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, separators=(",", ":"), sort_keys=True) + "\n")
        fh.flush()
        os.fsync(fh.fileno())
    _harden(_dir, path)


def _append_many(path: str, records) -> int:
    """`_append` for a batch: one open, the same guard, mode and JSON form, fsync at the end.

    B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 (a): a bounded follow-up run re-files every entry it did not reach, and at
    today's demand that is tens of thousands of lines an hour. One open and one fsync per line would make the
    re-file itself the slow leg. The durability claim is the same as `_append`'s once this returns: every line
    written is flushed and fsynced before the call ends. A crash mid-batch can leave a prefix of the batch on disk
    (and a torn last line, the same exposure `_append` has per line); the follow-up's cursor moves only after its
    re-file, so the next run re-reads the same buckets and a crash duplicates entries rather than dropping them.
    ⛔ WHY THE RECEIVER'S UNLOCKED CONCURRENT APPENDS CANNOT LAND INSIDE ONE OF THESE LINES -- and it rests on a
    CPython layering detail, not on anything this function enforces (Langston, Step 4 2026-12-01, measured:
    1000 records -> ~53 `write()` syscalls of 8350-8374 bytes, 0 of 53 ending off a line boundary; 5 concurrent
    rounds, 0 torn lines). `TextIOWrapper` passes its buffer down only in whole `fh.write()` calls, and each call
    here is one complete line, so every syscall boundary is a record boundary; O_APPEND lands each syscall whole
    at the end of the file. If that layering changed (another buffer policy, binary mode with partial flushes,
    another runtime), one torn line would be a POISON PILL: `_read` runs a bare `json.loads` per line, so every
    later run would raise on the same append-only bucket and the cursor would never advance.
    Returns the number of lines written.
    """
    _dir = os.path.dirname(path)
    if os.path.basename(_dir) == "public":
        raise ValueError("_append_many must not write into the published dir: %s" % path)
    os.makedirs(_dir, exist_ok=True)
    n = 0
    with open(path, "a", encoding="utf-8") as fh:
        for record in records:
            fh.write(json.dumps(record, separators=(",", ":"), sort_keys=True) + "\n")
            n += 1
        fh.flush()
        os.fsync(fh.fileno())
    _harden(_dir, path)
    return n



def _read(path: str):
    """Read a JSONL file. A MISSING FILE IS AN EMPTY ITERATION, and callers
    must never read that as "there is nothing" without a positive control —
    absent-as-valid is the failure class this project keeps paying for.
    """
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                yield json.loads(line)


# ─────────────────────────────────────────────────────────────────────────────
# MUTUAL EXCLUSION — §9.5(a) requires it wherever two or more schedulers touch
# one component. TWO periodic jobs ship (follow-up, tiering); two more are
# designed and not built. The RECEIVER does not take this lock and must not —
# it only ever appends, and blocking ingestion on an hourly job would trade a
# recoverable delay for an unrecoverable census gap.
# ─────────────────────────────────────────────────────────────────────────────
class LockHolder:
    """What `periodic_lock` yields when it holds the lock: TRUTHY, so every
    `if not held:` caller is unchanged, plus `beat()` (B-TOKEN-WATCH-FOLLOWUP-
    MEMORY P4, OBJ-4b(a)).

    ★ WHY A HEARTBEAT: a re-enabled follow-up run exceeds `LOCK_STALE_AFTER`
      (30 min) as the NORMAL case (pre-audit A4: due + promote alone are ~95 min
      of pacer), so without one a live holder ages into "abandoned" and the next
      job steals it mid-run.
    ⛔ `beat()` TOUCHES THE LOCK ONLY WHILE IT STILL CARRIES OUR TOKEN — a beat on
       a lock someone else now holds would extend THEIR lock (the hazard
       `tools/locked_copy.py` documents), so it returns False and touches nothing.
    """

    def __init__(self, holder: str, token: str, fd: int | None = None):
        self.holder, self.token, self.fd = holder, token, fd
        self.last_beat = time.monotonic()   # the last SUCCESSFUL touch
        self.last_try = self.last_beat      # the last attempt, successful or not (the gate's clock)
        self.last_ok = True
        self.lost = False                   # absent or foreign once = lost for good: our token never returns
        self.read_error = None          # the last OSError other than absence, for the release log

    def __bool__(self) -> bool:
        return True

    def ours(self) -> bool:
        self.read_error = None
        try:
            with open(LOCK_PATH, encoding="utf-8") as fh:
                return self.token in fh.read().split()
        except FileNotFoundError:
            return False
        except OSError as exc:
            # a FAULT, not an absence: still False (never risk deleting or
            # extending a lock we cannot read), but named so the log can say so
            self.read_error = exc
            return False

    def beat(self) -> bool:
        self.last_try = time.monotonic()
        if self.lost:
            return False
        if not self.ours():
            # ⛔ ABSENT OR FOREIGN IS TERMINAL, A READ FAULT IS NOT (Langston, P4 re-roll PROCEED): our token
            #    can never come back to that file, so a lost lock is LATCHED -- logged once, False ever after,
            #    and the file is not read again. Unlatched, every per-entry call re-read the file and logged
            #    (measured: 10,000 calls -> 10,000 errors and reads). A read FAULT stays retryable, at the
            #    gate's cadence (last_try), because the lock may still be ours.
            if self.read_error is None:
                self.lost = True
            LOG.error("lock beat REFUSED: the periodic lock %s (holder %s, token %s)%s",
                      "could not be read (%s)" % self.read_error if self.read_error else "is gone or no longer ours",
                      self.holder, self.token, "" if self.read_error else " - not retried for this holder")
            self.last_ok = False
            return False
        # ⛔ BY FILE DESCRIPTOR WHERE THE PLATFORM ALLOWS IT (Langston, P4 Step 4 non-blocking):
        #    `ours()` then a utime BY PATH is check-then-act -- a steal in between would extend the
        #    thief's lock. The fd names the inode WE created, so after a steal it touches the
        #    unlinked file and nothing anyone else holds. Off-Linux (no fd support) it falls back
        #    to the path, with the window that implies.
        if self.fd is not None and os.utime in os.supports_fd:
            os.utime(self.fd)
        else:
            os.utime(LOCK_PATH)
        self.last_beat = self.last_try = time.monotonic()
        self.last_ok = True
        return True


# the line of the lock that REFUSED this process last (holder, pid, token, time), so a job that skips can say
# WHO held it (Langston, P6 Step 4: the refusal path used to throw the holder away)
_LAST_REFUSAL = {"line": None}


def last_refusal() -> str | None:
    """The lock line that refused this process's most recent periodic_lock, or None."""
    return _LAST_REFUSAL["line"]


# the holder of the lock THIS process took, if any -- so code running inside a
# locked job (promote.run, tier's sources) can beat without the object being
# threaded through every call
_HELD = {"holder": None}


# ⛔ THE BEAT IS GATED ON ELAPSED TIME, NOT ON A COUNT (Langston, P4 Step 4 CHANGES-1). What a
#    beat defends is LOCK_STALE_AFTER, a wall-clock quantity; a "beat every 500 entries" holds
#    only while entries are fast (240/min = 125 s per 500), and ~90 timed-out 20 s calls in one
#    window put 30 minutes between beats. So callers call `lock_beat()` as often as they like
#    (per entry, per row, per source) and it touches the lock at most once per BEAT_EVERY_S,
#    derived from the threshold it defends -- the cadence lives here, where the threshold is.
BEAT_EVERY_S = LOCK_STALE_AFTER.total_seconds() / 10


def lock_beat() -> bool:
    """Keep this process's periodic lock fresh; cheap enough to call per entry.

    Inside the gate (less than BEAT_EVERY_S since the last ATTEMPT) it returns that attempt's result
    WITHOUT re-checking ownership; past it, it beats (which checks ownership) and returns the result.
    False if this process holds no lock, the lock is lost (latched), or the last attempt failed.
    """
    h = _HELD["holder"]
    if h is None or h.lost:
        return False
    if time.monotonic() - h.last_try < BEAT_EVERY_S:
        return h.last_ok
    return h.beat()


@contextmanager
def periodic_lock(holder: str, wait: bool = False):
    """Exclusive lock for the periodic jobs.

    O_EXCL rather than fcntl so it behaves identically when tested off-Linux.
    Yields a truthy `LockHolder` if held, False if another job holds it — the
    caller must check and skip rather than proceeding, because "I could not get
    the lock" and "I did the work" must never be the same code path.

    ★ THREE CHANGES (B-TOKEN-WATCH-FOLLOWUP-MEMORY P4, OBJ-4b(a)):
      (1) the line carries holder, pid AND a per-acquisition token, and the
          holder beats it (`LockHolder.beat`, `lock_beat`);
      (2) a lock is stolen only when its mtime is staler than
          `LOCK_STALE_AFTER`, and the steal is LOGGED with the dead holder's
          line — and only if that line is still the one read as stale;
      (3) release is BY TOKEN: `finally` unlinks only a lock that still holds
          our token. The old unconditional unlink deleted the lock of whoever had
          stolen it, so two jobs ran at once (pre-audit A4b).
    """
    os.makedirs(os.path.dirname(LOCK_PATH), exist_ok=True)
    fd = None
    deadline = time.time() + (300 if wait else 0)
    token = uuid.uuid4().hex
    while True:
        try:
            fd = os.open(LOCK_PATH, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            os.write(fd, f"{holder} {os.getpid()} {token} {_now().isoformat()}\n".encode())
            break                       # the fd stays open for the holder's fd-based beat
        except FileExistsError:
            try:
                age = _now() - datetime.fromtimestamp(os.path.getmtime(LOCK_PATH), UTC)
                with open(LOCK_PATH, encoding="utf-8") as fh:
                    stale_line = fh.read()
            except FileNotFoundError:
                continue                # released between the two reads: try again
            if age > LOCK_STALE_AFTER:
                # Abandoned: the holder died without releasing, or stopped
                # beating. Steal it, and say so — a silently stolen lock hides a
                # crashing job. Re-read first: if the line changed, someone else
                # took it in between, and that lock is not ours to remove.
                # ⚠️ NARROWS THE RACE, DOES NOT CLOSE IT: between this re-read and
                #    the unlink a third job can still create a fresh lock that we
                #    then remove. That window is irreducible with a path-based lock
                #    (Langston, P4 Step 4); it existed before P4 too.
                try:
                    with open(LOCK_PATH, encoding="utf-8") as fh:
                        if fh.read() != stale_line:
                            continue
                    os.unlink(LOCK_PATH)
                except FileNotFoundError:
                    continue
                LOG.error("STOLE a stale periodic lock (age %s, past %s): %s",
                          age, LOCK_STALE_AFTER, stale_line.strip())
                continue
            if time.time() >= deadline:
                _LAST_REFUSAL["line"] = stale_line.strip()
                yield False
                return
            time.sleep(2)
    held = LockHolder(holder, token, fd)
    _HELD["holder"] = held
    try:
        yield held
    finally:
        _HELD["holder"] = None
        mine = held.ours()
        try:
            os.close(fd)                # before the unlink: Windows refuses to unlink an open file
        except OSError:
            pass
        if mine:
            try:
                os.unlink(LOCK_PATH)
            except FileNotFoundError:
                pass
        else:
            LOG.error("periodic lock NOT released by %s: it %s (token %s) — left in place", holder,
                      "could not be read (%s)" % held.read_error if held.read_error else "is gone or no longer ours",
                      token)


# ─────────────────────────────────────────────────────────────────────────────
# BIRTHS — the census. Never sampled, never deleted, never modified.
# ─────────────────────────────────────────────────────────────────────────────
def birth_path(when: datetime) -> str:
    return f"{BIRTHS_DIR}/{when.strftime('%Y-%m-%d')}.jsonl"


def record_birth(
    mint: str,
    created_at: datetime,
    first_seen_at: datetime,
    venue: str,
    initial_size,
    initial_liquidity,
    creator: str,
    size_source: str,
    socials: dict,
    followed: bool,
    follow_reason: str,
    signature: str | None = None,
    creator_tokens=None,
    creator_share=None,
    creator_stake_source: str = "not_extracted",
) -> dict:
    """Record one launch and schedule its whole observation grid.

    ★ BOTH TIMESTAMPS ARE PERSISTED, and that is OBJ-2 rather than telemetry.
      We see a token only once the feed notices it. With ~68.67% dying on
      launch day, any discovery delay removes a large and NON-RANDOM slice —
      and size-at-birth is the strongest published predictor (HR 4.51), so a
      delayed first sight silently converts it into size-at-DISCOVERY while we
      go on calling it the published variable. Persisting both turns an
      unknown bias into a stated, measurable one.
      This is LEFT-TRUNCATION, not survivorship — Langston's correction, and
      the name changes the fix.
    """
    rec = {
        "mint": mint,
        # ⛔ THE TRANSACTION SIGNATURE, AND ITS ABSENCE WAS BLOCKER-D'S REAL
        #    CAUSE. The BLOCKER-C corrections carried a signature "so they
        #    would join to the birth row" -- and the birth row had no
        #    signature, so the join was impossible and the reader fell back to
        #    the MINT, which is USDC on every collapse. Nineteen corrections
        #    collapsed to one. A join key written on ONE side of a join is not
        #    a join key.
        "signature": signature,
        "created_at": created_at.astimezone(UTC).isoformat(),
        "first_seen_at": first_seen_at.astimezone(UTC).isoformat(),
        "discovery_lag_s": (first_seen_at - created_at).total_seconds(),
        "venue": venue,
        "initial_size": initial_size,
        # ⛔ PERSISTED, not just computed. A fresh reader found the label was
        # produced by the parser and then DISCARDED before the record was
        # written — so "unresolved" and "genuinely small" were indistinguishable
        # in the stored data, which is the exact discrimination the label exists
        # to provide. Computed-and-dropped is worse than never computed: the
        # code reads as though the protection is there.
        "size_source": size_source,
        "initial_liquidity": initial_liquidity,
        "creator": creator,
        # ⛔ THE CREATOR'S OPENING STAKE. These three are added as EXPLICIT
        #    PARAMETERS rather than left to ride along in a dict, because
        #    `record_birth` takes named arguments and `ingest` passes them one
        #    by one -- so a field the parser produces and the signature does
        #    not name is SILENTLY DROPPED. The parser had them and nothing
        #    carried them; this is that gap closed.
        # ★ The default is `not_extracted`, never 0 or None alone: a birth
        #   recorded before this shipped must be distinguishable from a
        #   creator who genuinely took nothing.
        "creator_tokens": creator_tokens,
        "creator_share": creator_share,
        "creator_stake_source": creator_stake_source,
        "socials": socials,
        "followed": followed,
        "follow_reason": follow_reason,
    }
    _append(birth_path(first_seen_at), rec)
    # EVERY LAUNCH GETS THE GRID (Kyle, 2026-09-01). This used to read
    #   `if followed:` -- so only size-carriers were scheduled at birth and
    #   everyone else waited for the socials sweep to reach them before their
    #   clock even started. Two consequences, both bad: most launches were
    #   never followed at all, and the ones that were had their 1h checkpoint
    #   gated on how far behind the sweep was.
    # THE ARM IS NOW A LABEL, NOT A FILTER. `trait_carrier` / `control_sample`
    #   / `not_sampled` still get assigned once socials resolve, and they are
    #   what the analysis groups by -- but they no longer decide WHO IS
    #   OBSERVED. Full coverage removes sampling error from the comparison
    #   entirely: we hold the whole population rather than an estimate of it.
    # AFFORDABLE, MEASURED: 20,700 launches x 7 grid points = 144,900
    #   checks/day = 101/minute smeared across the hour, against a 300/min
    #   provider ceiling. At our paced 240/min an hour of work takes 25
    #   minutes, so runs do not collide.
    schedule_grid(mint, created_at)
    return rec


# ─────────────────────────────────────────────────────────────────────────────
# THE DUE QUEUE — hour buckets.
#
# ★ WHY BUCKETS RATHER THAN AN INDEX SCAN: at 20,700 births/day the census
#   reaches ~1.86M records over 90 days. Scanning that hourly to ask "what is
#   due now?" would burn the very CPU the co-tenancy clause protects. Bucketing
#   by due-hour at WRITE time means the hourly job opens exactly one small
#   file. It also keeps the whole store append-only — there is no row to
#   update when a checkpoint passes.
# ─────────────────────────────────────────────────────────────────────────────
def due_path(when: datetime) -> str:
    return f"{DUE_DIR}/{when.strftime('%Y-%m-%dT%H')}.jsonl"


def schedule_grid(mint: str, created_at: datetime) -> None:
    """Write one due-entry per grid age, into the bucket for its hour.

    Ages are measured from ON-CHAIN CREATION, never from first sight. A grid
    anchored on discovery would make every cohort's "24h" a different real age,
    and cohorts could no longer pool — which is the entire reason §6 fixes the
    ages.
    """
    now = _now()
    current_bucket = now.strftime("%Y-%m-%dT%H")
    for delta, label in zip(GRID, GRID_LABELS):
        due = created_at.astimezone(UTC) + delta

        # ⛔ BLOCKER-3 (Langston): A GRID POINT ALREADY IN THE PAST IS RECORDED
        #    AS A MISS, NOT WRITTEN TO A BUCKET NOBODY WILL EVER READ.
        #
        #    The scheduler reads exactly ONE bucket — the current hour. A birth
        #    discovered three hours after creation used to write its '1h' entry
        #    into a bucket three hours gone: written, never read, no log, no
        #    counter. Two real triggers, neither exotic: discovery lag over an
        #    hour (the very thing OBJ-2 exists to persist), and any receiver
        #    outage, where the provider's retries deliver births whose early
        #    points are already past.
        #
        # ★ AND THE UNIT FILE MADE IT READ AS COVERED: the timer sets
        #   Persistent=true, which fires once on resume and reads only the
        #   current hour. The unit says catch-up; the code had none. That is
        #   "reads as covered" living in a service file.
        #
        # Same vocabulary as a shed, deliberately: a non-observation is a row,
        # so the analysis can tell "we did not look" from "we looked and found
        # nothing" without joining two files.
        if due <= now:
            record_observation(mint, label, now, {
                "observed": False,
                "reason": "scheduled_in_the_past",
                "due_at": due.isoformat(),
                "first_seen_at": now.isoformat(),
                # P7 C-1 (Langston: the FIFTH writer -- this function's own, outside follow_up.py): the birth it was
                # handed rides the row, so the coverage fold never needs due_at - grid for it.
                "created_at": created_at.astimezone(UTC).isoformat(),
            })
            continue

        # ⛔ THE SAME-HOUR ORPHAN — my first version of this fix still lost it,
        #    and a fresh reader reproduced it: a token created 40 minutes ago
        #    produced ZERO misses and a due entry in the CURRENT bucket.
        #
        #    The first version compared hour-BUCKET strings with `<`, so a
        #    point already past but inside the current hour was neither a miss
        #    nor safely scheduled — it went into the current bucket, which the
        #    hourly job has already read (the timer fires 0-5 minutes past the
        #    hour and reads once). Written, never read: exactly the orphan
        #    BLOCKER-3 was about, surviving inside the hour.
        #
        # ⇒ ANYTHING STILL DUE THIS HOUR GOES INTO THE NEXT BUCKET. It costs at
        #   most one hour of lateness, the true age stays recoverable from
        #   created_at and observed_at, and nothing is silently dropped.
        if due.strftime("%Y-%m-%dT%H") == current_bucket:
            due_bucket = due + timedelta(hours=1)
        else:
            due_bucket = due
        # ★ `created_at` RIDES THE SCHEDULE ENTRY so the death record can carry
        #   it (see record_death). It is derivable from due_at minus the grid
        #   offset, but only APPROXIMATELY at death time — an observation can be
        #   late, and the lateness would land in the birth cohort. Carrying the
        #   exact value costs one field per entry and removes the estimate.
        _append(due_path(due_bucket),
                {"mint": mint, "age": label, "due_at": due.isoformat(),
                 "created_at": created_at.astimezone(UTC).isoformat()})


MINT_CORRECTIONS_PATH = f"{ROOT}/provenance/mint-corrections.jsonl"
POOL_SOL_CORRECTIONS_PATH = f"{ROOT}/provenance/pool-sol-corrections.jsonl"
CREATOR_STAKE_PATH = f"{ROOT}/provenance/creator-stake.jsonl"


def record_creator_stake(rec: dict) -> None:
    """Append ONE backfilled creator stake for a birth already written.

    The birth files are append-only, so this is a separate record set and the
    originals stand. `census()` applies it on the DEFAULT read path.
    """
    if not rec.get("mint") or not rec.get("creator_stake_source"):
        raise ValueError("a creator-stake record needs a mint and a source")
    _append(CREATOR_STAKE_PATH, rec)


def creator_stake_index():
    """mint -> backfilled stake. Ambiguous keys are DROPPED, not guessed.

    A mint is launched once, so two DIFFERENT stakes for one mint means the
    extraction disagreed with itself and neither can be trusted. Identical
    repeats are idempotent, so re-running the backfill does not poison what it
    already wrote -- the lesson from the pool_sol corrections, where a
    re-run undid 86 fixes because the comparison included a run timestamp.
    """
    idx = {}
    for rec in _read(CREATOR_STAKE_PATH):
        m = rec.get("mint")
        if not m:
            continue
        val = {k: rec.get(k) for k in
               ("creator_tokens", "creator_share", "creator_stake_source")}
        if m in idx and idx[m] is not None and idx[m] != val:
            idx[m] = None
            continue
        idx[m] = val
    return idx


def record_pool_sol_correction(rec: dict) -> None:
    """Append ONE corrected `pool_sol` for an observation already written.

    THE OBSERVATION FILE IS NOT REWRITTEN. Both stores are append-only, so a
       correction is a new record and the original stands beside it. Same
       shape as the mint corrections, and for the same reason: a store you
       can edit in place is a store whose history cannot be audited.
    WRITTEN BY `repair_pool_sol.py`, whose header carries the defect these
       correct -- a graduated curve reported as an empty pool, and a
       USDC-quoted reserve scaled as though it were SOL.

    `was` IS REQUIRED AND A RECORD WITHOUT IT IS REJECTED HERE (Langston,
       2026-09-02). The read-path validator was `if was and ...` -- OPT-IN BY
       THE PRESENCE OF A FIELD -- so a correction written without `was` would
       falsify the guard and drop through to the unconditional apply: the
       key-only join that had just been removed, restored by an ABSENT FIELD.
    ⛔ AND THE OPT-OUT BEING AN OMISSION IS THE EXACT DISTINCTION DRAWN SIXTY
       LINES UP: an omission is invisible, a named call is a census. I wrote
       the sibling that ignores it AGAIN, one function apart, inside the fix
       for the first instance -- his third `fix-follows-pointer` in this batch.
    ⇒ A correction that cannot be validated must not be able to ENTER the
       store, which is why this raises rather than the reader coping.
    """
    if not isinstance(rec.get("was"), dict) or not rec["was"]:
        raise ValueError(
            "a pool_sol correction must carry `was` -- the value it was "
            "computed from. Without it the read path cannot tell which row a "
            "correction belongs to, and (mint, observed_at) is not unique.")
    _append(POOL_SOL_CORRECTIONS_PATH, rec)


# ⛔ `read_at` RECORDS WHEN THE RE-PARSE RAN, NOT ANYTHING ABOUT THE
#    OBSERVATION -- so two re-parses of the same bytes producing the same
#    values ARE the same correction, and comparing on it makes the repair
#    non-idempotent.
# ⛔⛔ MEASURED THE MOMENT THE HEALTH CHECK SHIPPED, WHICH IS THE ONLY REASON
#    IT WAS SEEN: re-running the repair appended 86 identical corrections
#    differing ONLY in `read_at`, the index poisoned all 86 keys, and the
#    corrected read path went from 86 rows corrected to 86 rows
#    `ambiguous_unresolvable` -- a LIVE degradation, caused by the safety
#    mechanism's own comparison being too strict.
# ★ Langston's condition earned its keep on its first real run: the surface he
#   required is what turned a silent regression into a non-zero count and a
#   non-zero exit.
_VOLATILE_CORRECTION_FIELDS = ("read_at",)


def _stable(d: dict) -> dict:
    """A correction's meaning, with the fields that change on every run removed."""
    return {k: v for k, v in (d or {}).items()
            if k not in _VOLATILE_CORRECTION_FIELDS}


def pool_sol_correction_index():
    """(mint, observed_at) -> corrected `pool_sol`, for analysis to apply.

    AMBIGUOUS KEYS ARE DROPPED, NOT GUESSED -- the same rule the mint index
       follows. If one key ever carries two different corrections we cannot
       tell which observation each belongs to, and a wrong substitution is
       undetectable in a way a missing one is not.
    LAST WRITE WINS ONLY WHEN THE VALUES AGREE; otherwise the key is poisoned
       to None and the caller must treat that row as uncorrected.
    """
    idx = {}
    for rec in _read(POOL_SOL_CORRECTIONS_PATH):
        key = (rec.get("mint"), rec.get("observed_at"))
        val = rec.get("corrected")
        if not all(key) or not isinstance(val, dict):
            continue
        entry = {"corrected": _stable(val), "was": _stable(rec.get("was") or {})}
        # ⛔ POISONED ON THE WHOLE ENTRY, NOT ON `corrected` ALONE (Langston,
        #    2026-09-02, and this was a FALSE POSITIVE BUILT INTO THE INDEX).
        #    `repair_pool_sol` re-decodes both duplicate-key twins from the
        #    SAME pair address, so twins yield two corrections with the SAME
        #    `corrected` and DIFFERENT `was`. Comparing `corrected` alone left
        #    them unpoisoned, last-write-wins kept one `was`, and the other
        #    twin was then marked `not_applied_value_mismatch` DESPITE a
        #    correct correction for it existing. Keyed on both, the twins
        #    poison the key and neither is silently mismatched.
        if key in idx and idx[key] is not None and idx[key] != entry:
            idx[key] = None
            continue
        idx[key] = entry
    return idx


def _correction_index():
    """(recorded_mint, created_at) -> real mint, for births written before the
    conservation rule landed.

    BACKGROUND, measured 2026-09-01: 19 census rows carry a QUOTE CURRENCY
    where the launched mint belongs -- USDC or wrapped SOL standing in for a
    real launch. All 19 predate the conservation fix, which went live at the
    10h->11h boundary; every event after it was born under the right mint,
    both currencies included, so this is a bounded historical set and not an
    open hole.

    WHAT IT DOES AND DOES NOT CORRUPT, because I overstated this once: a
    per-day COUNT of births is UNAFFECTED -- a collapsed row is still one
    launch, counted once. What breaks is identity: distinct-mint counts are
    short, and any mint-keyed JOIN misses those rows.

    AMBIGUOUS KEYS ARE DROPPED, NOT GUESSED. A collapse is detectable; a
    wrong substitution is not.
    """
    idx, seen = {}, {}
    for rec in _read(MINT_CORRECTIONS_PATH):
        key = (rec.get("recorded_mint"), rec.get("created_at"))
        real = rec.get("corrected_mint")
        if not all(key) or not real:
            continue
        if key in seen and seen[key] != real:
            idx[key] = None             # two launches, one key -- UNRESOLVABLE
            continue
        seen[key] = real
        idx[key] = real
    return idx


def read_census_uncorrected(day_file: str):
    """The RAW census rows, mint identity exactly as first recorded.

    THE NAME IS THE MECHANISM (Langston, 2026-09-01). A raw census plus a
    correction set joined by convention is two objects that must be combined
    correctly by every reader forever, and it fails quietly in whichever one
    forgot. So the DEFAULT read path corrects, and reading raw requires
    calling this -- which makes every bypass a greppable string rather than
    an omission. An omission is invisible; a named call is a census.

    Legitimate callers: anything auditing the correction itself, and anything
    that must reproduce what was recorded at the time.
    """
    return list(_iter_census_uncorrected(day_file))


def _iter_census_uncorrected(day_file: str):
    """The raw census rows ONE AT A TIME (B-TOKEN-WATCH-FOLLOWUP-MEMORY P2b-2 F-d2).

    ⛔ PRIVATE ON PURPOSE (Langston, P2b-2 C-3): the 2026-09-01 rule's force is that
       a bypass of the correction is ONE greppable public name. The public raw
       names are `read_census_uncorrected` and `latest_observations_uncorrected`;
       this generator is the representation `iter_census` streams over, not a
       third door.
    ⚠️ LAZY: `_read` raises an unparseable line's ValueError when the consumer
       reaches it, not when this is called -- a caller's try must wrap the
       CONSUMPTION (P2b-2 C-2).
    ⛔ A VALID-JSON LINE THAT IS NOT AN OBJECT (`123`, `[1]`) IS SKIPPED AND COUNTED, never yielded (#1258, folded into
       B-TOKEN-WATCH-FOLLOWUP-MEMORY, Langston 2026-11-15). It used to reach `r.get(...)` in every census reader and
       raise AttributeError, which no caller caught -- one such line failed the whole summary build. The sweep's own
       reader of the same files (`promote._read_new`) already skips and counts this class. The count is in
       CENSUS_SKIPPED and the summary publishes it, so a dropped line is visible, never silent. Unparseable lines are
       unchanged (they still raise ValueError and the caller drops that day file, P2b-2 C-2): widening that catch
       would hide real defects. Scoped to the CENSUS path only; `_read`'s other callers are untouched.
    """
    seen = 0
    for r in _read(f"{BIRTHS_DIR}/{day_file}"):
        if not isinstance(r, dict):
            seen += 1
            # per FILE, the most seen in one read: a build reads a day file more than once (the watch-set seed and
            # the survivor walk), and the count is of LINES, not of reads
            CENSUS_SKIPPED[day_file] = max(CENSUS_SKIPPED.get(day_file, 0), seen)
            continue
        yield r


# day file -> valid-JSON non-object lines the census readers skipped (#1258); cleared by summary.build
CENSUS_SKIPPED = {}


def census(day_file: str, _idx=None):
    """Census rows with mint identity CORRECTED. The default read path.

    Returns rows carrying `mint` (corrected) and, where a substitution
    happened, `recorded_mint` (what was originally written) so the repair is
    auditable from the row itself rather than only from the index.

    ⚠️ THIS IS THE EAGER FORM: it holds the WHOLE day file. A caller that keeps
       only part of a day file uses `iter_census` instead -- the survivor walk's
       +814k-block hold (P2b-1) was the caller's choice of this form, not a cost
       in the store. Kept as the public default door the correction-naming rule
       rests on (Langston, P2b-2 Step 4 part 2: disposition (1)).
    """
    return list(iter_census(day_file, _idx))


def iter_census(day_file: str, _idx=None):
    """`census` one row at a time -- the same correction, the same backfilled
    stake, applied per row as it is read (B-TOKEN-WATCH-FOLLOWUP-MEMORY P2b-2
    F-d2). `census()` is `list()` of this, so its contract is unchanged.

    ★ WHY IT EXISTS: the survivor walk needs the 100 oldest rows of a day file,
      and building the whole day file as a list held ~+44 MiB through the
      summary's enrich step (P2b-1, `read_census_uncorrected` +740k blocks, ~+814k
      still held after the call returned). A consumer that keeps only what it
      selects now holds only that.
    ⚠️ LAZY: the correction index and the stake index are built on the FIRST
       row requested, and a bad line raises when it is reached.
    """
    idx = _correction_index() if _idx is None else _idx
    # ⛔ THE BACKFILLED CREATOR STAKE IS APPLIED HERE, ON THE DEFAULT PATH.
    #    Langston's rule, earned in this batch: a raw store plus a correction
    #    set joined by convention is two objects that must be combined
    #    correctly by every reader forever, and it fails quietly in whichever
    #    one forgot. A row whose backfill is ambiguous is MARKED rather than
    #    silently left reading `not_extracted`, which would be
    #    indistinguishable from never having been backfilled at all.
    _stake = creator_stake_index()
    for r in _iter_census_uncorrected(day_file):
        key = (r.get("mint"), r.get("created_at"))
        if key in idx:
            real = idx[key]
            if real is None:
                # KNOWN-BAD AND UNREPAIRABLE. Its key is in the corrections
                # store -- so we KNOW this row records a quote currency rather
                # than a launch -- but two launches share the key and a wrong
                # substitution is not detectable, so we refuse to guess.
                # ⛔ IT MUST STILL NOT BE PRESENTED AS A LAUNCH. Marking it
                #    here is derived FROM THE CORRECTIONS DATA, not from a
                #    hard-coded list of currencies -- a denylist is exactly
                #    what the conservation rule was chosen over, and it would
                #    go stale the first time a new quote currency appeared.
                r = dict(r, mint_unresolved=True)
            elif real != r.get("mint"):
                r = dict(r, mint=real, recorded_mint=r.get("mint"))
        # APPLY THE BACKFILLED STAKE, and only where the row does not already
        #    carry one -- a live extraction always wins over a backfill,
        #    because the live one saw the payload at the moment it arrived.
        if r.get("creator_stake_source", "not_extracted") == "not_extracted":
            got = _stake.get(r.get("mint"))
            if got is None and r.get("mint") in _stake:
                # The backfill disagreed with itself for this mint. Marked,
                #    never left reading `not_extracted`, which would be
                #    indistinguishable from never having been backfilled.
                r = dict(r, creator_stake_source="backfill_ambiguous")
            elif got:
                r = dict(r, **got)
        yield r


IDENTITY_PATH = f"{ROOT}/study/identity.jsonl"


def record_identity(mint: str, name: str, symbol: str) -> None:
    """A token's NAME and SYMBOL — a fact that does not change, stored once.

    ⛔ NOT AN OBSERVATION, AND DELIBERATELY NOT IN THE OBSERVATION STREAM. An
       observation is a measurement at a moment; identity is a property.
       Appending identity as observations would inflate the observation counts
       that survival is computed from -- a display convenience corrupting a
       study measurement, which is the trade this store exists to refuse.

    ★ WHY IT EXISTS AT ALL (Kyle, 2026-09-02): the page showed 89 of 100
      tokens with no name. The provider had ALWAYS sent it and we persisted
      the raw reply, but nothing parsed it until 2026-09-01 -- and the tokens
      on that table are the OLDEST, whose next scheduled check is days away.
      So the table was guaranteed to show precisely the rows whose data was
      stalest. Identity is recoverable from the raw store; a name is not a
      time series and does not need re-observing.
    """
    if not mint or not (name or symbol):
        return
    _append(IDENTITY_PATH, {"mint": mint, "name": name, "symbol": symbol})


def identity_for(mints) -> dict:
    """mint -> {name, symbol} for the WANTED mints only. Last write wins, which
    is right: if a provider ever corrects a name, the correction is what we want.

    ⛔ IT REPLACED `identity_map()`, WHICH MAPPED EVERY ROW (B-TOKEN-WATCH-
       FOLLOWUP-MEMORY P2b-2 F-d1). The summary looks up <= 100 mints, and the
       whole-file map was +328.4 MiB / +4.15M blocks over 1,883,655 rows -- the
       live arm's kill site and all_shed's near-miss (P2b-1). Measured over the
       live file before building: 100 wanted mints, 51.4 KiB peak, 11.1 s.
    ⚠️ STILL A FULL SCAN, so last-write-wins holds: the scan cost grows with the
       file, which is append-only with no dedupe (Langston, surfaced at gate B;
       proposed as its own batch, not fixed here).
    ⚠️ BAD LINES behave as before: `_read` raises on an unparseable line. The one
       difference is that an empty `mints` reads nothing at all.
    """
    want = set(mints)
    out = {}
    if not want:
        return out
    for r in _read(IDENTITY_PATH):
        m = r.get("mint")
        if m in want:
            out[m] = {"name": r.get("name"), "symbol": r.get("symbol")}
    return out


def due_now(hour: datetime):
    """Everything scheduled for this hour, minus anything already dead.

    ⛔ DEAD TOKENS ARE NEVER RE-CHECKED (pre-registration §6). Filtering here
       rather than at write time keeps the queue append-only: we never rewrite
       a bucket to remove entries.
    ⚠️ ONE EXCEPTION SINCE 2026-12-04 (B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9):
       a bounded follow-up run removes, from the buckets it read, exactly the
       lines it re-filed forward -- once the forward copy is fsynced and the
       cursor is past them (`follow_up._trim_refiled`). Nothing else is
       rewritten; observed lines stay for the full audit margin.
    """
    # ⛔ DEAD TOKENS ARE NO LONGER FILTERED OUT HERE (Kyle, 2026-09-01).
    #    The pre-registration says dead tokens are never re-checked, and that
    #    rule was implemented by making them UNREACHABLE. The consequence Kyle
    #    spotted: if a "dead" token ever traded again we could not find out,
    #    because we had stopped looking -- so the accuracy of the death
    #    definition was unanswerable from our own data, by construction.
    # ★ THE SURVIVAL DEFINITION IS UNCHANGED. A tombstone still means dead for
    #   every reported figure. What changes is that we keep OBSERVING, and
    #   record separately whether the corpse ever moves. Measuring a rule is
    #   not the same as relaxing it.
    for entry in _read(due_path(hour)):
        yield entry


# ─────────────────────────────────────────────────────────────────────────────
# TOMBSTONES — death, recorded rather than inferred.
# ─────────────────────────────────────────────────────────────────────────────
def tombstone_path() -> str:
    return f"{TOMBSTONE_DIR}/dead.jsonl"


def record_death(mint: str, when: datetime, death_class: str, age_label: str,
                 evidence: dict, created_at: str | None = None) -> None:
    """★ death_class is 'faded' or 'liquidity_pulled', defined EX ANTE.

    Both end at zero, so a win/lose column would treat them identically — but
    they may differ on day one, and THAT DIFFERENCE IS A PRIMARY OBJECT OF THE
    STUDY, not a footnote (pre-registration §5).
    """
    assert death_class in ("faded", "liquidity_pulled"), death_class
    _append(
        tombstone_path(),
        {
            "mint": mint,
            "died_at": when.astimezone(UTC).isoformat(),
            "death_class": death_class,
            "age_at_death": age_label,
            # ⛔ THE BIRTH TIME TRAVELS WITH THE DEATH. Without it every
            #    survival calculation — and every birth-cohort breakdown — has
            #    to join this record against ~1.86M birth rows to find out when
            #    the token started. A death record that cannot say when its own
            #    token was born is half a survival observation.
            "created_at": created_at,
            "evidence": evidence,
        },
    )
    # ⛔⛔ RETRACTION — THE ORIGINAL JUSTIFICATION FOR THIS BLOCK WAS WRONG, and
    # the wrong version was published to Kyle and dispatched to Langston.
    #
    # IT CLAIMED: recording a death invalidates the mtime cache, so the next
    # due-queue lookup re-parses the whole file; at ~376,000 tombstones and
    # ~520 deaths in a busy hour that is ~196 MILLION line re-parses per run,
    # and the hourly job stops finishing inside its hour by month three.
    #
    # ⛔ THAT ARITHMETIC ASSUMED ONE dead_set() CALL PER DEATH. There is not
    #   one. `due_now()` calls dead_set() ONCE and binds it to a local; the
    #   hourly job calls due_now() once. MEASURED with an instrumented counter:
    #   300 deaths in a run produced ONE dead_set() call, not 300.
    # ⛔ AND the follow-up unit is Type=oneshot, so the process exits each hour
    #   and the cache is cold at the top of every run regardless. One full
    #   parse per hourly run is structurally unavoidable and this block cannot
    #   remove it.
    # ⚠️ The two population figures were also asserted rather than derived: the
    #   ~376,000 silently turned a published 68.67% DAY-ONE death rate into a
    #   ~90% CUMULATIVE one, and the 3x "busy hour" multiplier came from
    #   nowhere at all.
    #
    # ✅ WHAT THIS BLOCK ACTUALLY BUYS, stated narrowly enough to be checkable:
    #   `dead_set()` returns the cached set OBJECT, so mutating it in place
    #   makes a death recorded mid-run visible to the remainder of that same
    #   run. Rebuilding would rebind _DEAD_CACHE["set"] to a NEW set while the
    #   generator still held the old one. It also removes the re-parse for any
    #   future caller that does re-enter dead_set() — the coverage audit and
    #   summary publisher are designed and not built.
    # ★ Found by a fresh reader asking what else was consistent with the code;
    #   I had traced the data structure and never traced its callers.
    if _DEAD_CACHE["mtime"] is not None:
        _DEAD_CACHE["set"].add(mint)
        try:
            _DEAD_CACHE["mtime"] = os.path.getmtime(tombstone_path())
        except OSError:
            _DEAD_CACHE["mtime"] = None  # fall back to a re-read; never guess


# ⭐ THE DEAD SET, HELD COMPACTLY (B-TOKEN-WATCH-FOLLOWUP-MEMORY P2b F-b, Langston's design rulings). As a Python set
#    of 766,794 mint strings it cost ~106 MiB of anon - a fifth of the follow-up unit's 512 MiB cap - before the sweep
#    did any work (P2a, measured). Here every mint read from the tombstone file is stored as its ASCII bytes, right-padded
#    with NUL to a FIXED 44-BYTE STRIDE, in ONE sorted contiguous buffer (~34 MB for that population), and looked up by
#    bisection. NOT decoded from base58 (Langston R1): decoding saves ~9 MiB but needs a decoder this tree does not have,
#    creates an undecodable class, and would route every fixture mint ('MINT_A', 'M12', 'DEAD1' - none decodes) to the
#    overflow set, so no test would ever reach the bisect path. A mint that cannot take the stride - non-ASCII, empty,
#    longer than 44, or containing NUL - goes to the overflow set as a string; it is never dropped.
#    Deaths recorded during the run go to the overflow set too, IN PLACE (record_death), so `add` stays O(1) and a
#    reference taken BEFORE the death sees it - the contract store.py's comment above `_DEAD_CACHE` states.
_STRIDE = 44


def _dead_key(mint):
    """The fixed-stride key for a mint, or None when it must live in the overflow set."""
    if not isinstance(mint, str) or not mint:
        return None
    try:
        b = mint.encode("ascii")
    except UnicodeEncodeError:
        return None
    if len(b) > _STRIDE or b"\x00" in b:
        return None
    return b.ljust(_STRIDE, b"\x00")


class DeadSet:
    """Membership-only set of dead mints: `in`, `not in`, `add`, `len`. Built once per tombstone mtime."""

    __slots__ = ("_buf", "_n", "_extra")

    def __init__(self):
        # n sorted, de-duplicated 44-byte keys packed end to end. A bytearray on BOTH paths (Langston, P10 KD-271
        # install review): from_mints builds one, so an empty set must be the same type for any later consumer.
        self._buf = bytearray()
        self._n = 0
        self._extra = set()      # mints that cannot take the stride, and every in-run death

    @classmethod
    def from_mints(cls, mints):
        ds = cls()
        keys = []
        for m in mints:
            k = _dead_key(m)
            if k is None:
                if isinstance(m, str) and m:
                    ds._extra.add(m)
            else:
                keys.append(k)
        # Consume keys in ascending order while releasing their individual
        # allocations as the packed buffer grows.
        keys.sort(reverse=True)
        packed = bytearray()
        last = None
        while keys:
            k = keys.pop()
            if k != last:
                packed.extend(k)
                last = k
        ds._buf = packed
        ds._n = len(packed) // _STRIDE
        return ds

    def __contains__(self, mint):
        if mint in self._extra:
            return True
        k = _dead_key(mint)
        if k is None or not self._n:
            return False
        buf, lo, hi = self._buf, 0, self._n
        while lo < hi:
            mid = (lo + hi) // 2
            if buf[mid * _STRIDE:(mid + 1) * _STRIDE] < k:
                lo = mid + 1
            else:
                hi = mid
        return lo < self._n and buf[lo * _STRIDE:(lo + 1) * _STRIDE] == k

    def add(self, mint):
        if mint not in self:
            self._extra.add(mint)

    def __len__(self):
        return self._n + len(self._extra)

    def buffer_bytes(self):
        """The contiguous buffer's size - reported by the memory harness, not used for decisions."""
        return len(self._buf)


_DEAD_CACHE = {"mtime": None, "set": DeadSet()}
# lines of the tombstone file the last build could not use (unparseable, not an object, or no mint). A bad line is
# COUNTED, never raised (Langston R4): one bad line must not stop the hourly sweep - but the count reaches the
# follow-up's stats and makes the run exit non-zero, because that mint's membership test is now wrong for the run.
_DEAD_STATUS = {"bad_lines": 0}


def dead_set_status() -> dict:
    """{bad_lines} from the last tombstone read. Read it after dead_set()."""
    return dict(_DEAD_STATUS)


def _read_dead_mints(path):
    bad = 0
    with open(path, "r", encoding="utf-8") as fh:        # an OSError here PROPAGATES: unreadable is not "nothing dead"
        for line in fh:
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
            except ValueError:
                bad += 1
                continue
            m = r.get("mint") if isinstance(r, dict) else None
            if not isinstance(m, str) or not m:
                bad += 1
                continue
            yield m
    # MONOTONE per process (Langston, P2b fold-in 2): follow_up reads the count once and summary.build later; a
    # rebuild between them (an external write) must not erase a bad line the run already saw, or the page would carry
    # a bad-line note while the run exited 0.
    _DEAD_STATUS["bad_lines"] = max(_DEAD_STATUS["bad_lines"], bad)


def dead_set() -> DeadSet:
    """Dead mints, cached on the tombstone file's mtime.

    The cache is invalidated by mtime rather than by a timer, so a death
    recorded by this same process is visible to the next lookup within it.
    Returns a DeadSet (membership only). A tombstone file that EXISTS but cannot be read raises OSError - the caller
    decides what an unreadable record means; it is never silently an empty set.
    """
    path = tombstone_path()
    if not os.path.exists(path):
        # ⛔ MARK THE CACHE AS INITIALISED even with no file yet. A fresh reader
        #    found that returning early WITHOUT setting mtime left the cache
        #    cold, so record_death's in-place add was skipped by its
        #    `mtime is not None` guard — and the first death of a run was
        #    invisible to the rest of that run. On a oneshot unit that is a
        #    cold cache at the top of EVERY hour until the file exists.
        if _DEAD_CACHE["mtime"] is None:
            _DEAD_CACHE["mtime"] = 0
            _DEAD_CACHE["set"] = DeadSet()
            _DEAD_STATUS["bad_lines"] = 0
        return _DEAD_CACHE["set"]
    mtime = os.path.getmtime(path)
    if _DEAD_CACHE["mtime"] in (None, 0) or _DEAD_CACHE["mtime"] != mtime:
        _DEAD_CACHE["set"] = DeadSet.from_mints(_read_dead_mints(path))
        _DEAD_CACHE["mtime"] = mtime
    return _DEAD_CACHE["set"]


def latest_observations_uncorrected(mints, max_files: int = 3) -> dict:
    """mint -> its most recent observation row, from the newest `max_files` day files, `pool_sol` AS RECORDED.

    UNCORRECTED, and named so (store.py's rule: a bypass of the correcting read path is a greppable name, not an
    omission). Its one caller, summary's display table, reads only sol_usd / name / symbol / market_cap_usd /
    buys_h24 / sells_h24 / chart_url / socials / observed_at - never pool_sol (Langston, P2b R5).
    ⭐ STREAMED (P2b F-c). It used to be summary's `[json.loads(x) for x in fh]` over a whole day file, which with the
       memory harness's pinned clock is every observation of the run (~512k rows) held as a list - the site where both
       P2a arms were killed. Now each file is read once, line by line, keeping only rows for mints still WANTED.
    Semantics kept exactly (R5): files are taken NEWEST FIRST and a mint found in a newer file is dropped from `want`
    at the FILE boundary, so an older file never overwrites it; within a file "newest" is POSITIONAL - the last
    matching row, which is what `reversed(rows)` picked - not an observed_at compare. A file that cannot be read or
    holds an unparseable line contributes NOTHING, as before (the old list comprehension raised before any row).
    """
    want = set(mints)
    found = {}
    files = (sorted(os.listdir(OBSERVATIONS_DIR), reverse=True)
             if os.path.isdir(OBSERVATIONS_DIR) else [])
    for name in files[:max_files]:
        if not want:
            break
        hit = {}
        try:
            with open(os.path.join(OBSERVATIONS_DIR, name), encoding="utf-8") as fh:
                for x in fh:
                    if not x.strip():
                        continue
                    r = json.loads(x)
                    m = r.get("mint")
                    if m in want and r.get("observed"):
                        hit[m] = r                     # a later line replaces an earlier one: positional newest
        except (OSError, ValueError):
            continue
        found.update(hit)
        want.difference_update(hit)
    return found


# ─────────────────────────────────────────────────────────────────────────────
# OBSERVATIONS — the follow-up results. Append-only; a checkpoint is never
# overwritten, so a re-run produces a second row rather than losing the first.
# ─────────────────────────────────────────────────────────────────────────────
def read_observations_uncorrected(day_file: str):
    """The RAW observation rows, `pool_sol` exactly as first recorded.

    THE NAME IS THE MECHANISM, and this pair exists because I built the
    correction store WITHOUT it (Langston, 2026-09-02, BLOCKER). Sixty lines
    above, `read_census_uncorrected` states the invariant this violated --
    "a raw store plus a correction set joined by convention is two objects
    that must be combined correctly by every reader forever, and it fails
    quietly in whichever one forgot" -- and I wrote the sibling that ignores
    it, same file, same day, one function apart. His words: that pattern is
    why he reads files instead of trusting them.

    NOTHING READS `pool_sol` YET, WHICH IS WHY THE FIX IS FREE TODAY. The
    tracking page that will display it is still owed. A corrections file that
    the default path does not apply is not a repair; it is a repair the next
    reader has to remember, and an omission is invisible while a named call
    is a census.

    Legitimate callers: anything auditing the correction itself, and anything
    that must reproduce what was recorded at the time.
    """
    return list(_read(f"{ROOT}/observations/{day_file}"))


def observations(day_file: str, _idx=None):
    """Observation rows with `pool_sol` CORRECTED -- the default read path.

    Applies `pool_sol_correction_index` by (mint, observed_at). A row whose
    key is POISONED -- two different corrections for one key -- is returned
    with its `pool_sol` marked rather than silently uncorrected: an
    unresolvable row must not be indistinguishable from a clean one.
    """
    idx = pool_sol_correction_index() if _idx is None else _idx
    out = []
    for rec in read_observations_uncorrected(day_file):
        key = (rec.get("mint"), rec.get("observed_at"))
        if key not in idx:
            out.append(rec)
            continue
        entry = idx[key]
        if entry is None:
            # AMBIGUOUS: two corrections disagree for this key. Flagged,
            #    never quietly left as the known-wrong original.
            rec = dict(rec)
            rec["pool_sol_correction"] = "ambiguous_unresolvable"
            out.append(rec)
            continue
        # ⛔⛔ THE KEY IS NOT UNIQUE, MEASURED -- 5 duplicate
        #    (mint, observed_at) pairs in 47,093 rows, and ONE of those pairs
        #    carries a DIFFERENT `pool_sol` on each row. So a correction
        #    matched on the key alone would be applied to two rows and be
        #    wrong for one of them. Found by chasing a one-row discrepancy
        #    (86 corrections, 87 rows differing) rather than rounding it off.
        # ⇒ THE JOIN VALIDATES ITSELF: a correction records the value it was
        #    computed FROM, so it is applied only to a row still holding that
        #    value. A row whose stored value is not the one the correction was
        #    derived from is MARKED, never silently overwritten -- the
        #    correction may belong to its twin.
        # UNCONDITIONAL. It read `if was and ...`, which made the whole
        #    validator opt-in by the presence of a field. `was` is now
        #    required at write time, so there is no opt-out left to forget.
        was = entry.get("was") or {}
        cur = rec.get("pool_sol") or {}
        if any(cur.get(k) != v for k, v in was.items()):
            rec = dict(rec)
            rec["pool_sol_correction"] = "not_applied_value_mismatch"
            out.append(rec)
            continue
        rec = dict(rec)
        rec["pool_sol"] = entry["corrected"]
        rec["pool_sol_correction"] = "applied"
        out.append(rec)
    return out


def correction_health(day_file: str):
    """Counts of each correction outcome for one day. NON-ZERO MEANS LOOK.

    ⛔ WHY THIS EXISTS RATHER THAN THE READ PATH RAISING (Langston, 2026-09-02,
       and the split is his): a read path must not raise on a data condition
       -- that trades a wrong number for no page at all, and the failure lands
       on consumers who did nothing wrong. So the ROW is marked and the RUN is
       counted.
    ⛔ BUT A MISMATCH IS NOT A ROUTINE OUTCOME. Both stores are append-only, so
       a row's value cannot change; a mismatch means the corrections store and
       the observation store disagree about a fact neither can have altered.
       That is a CORRUPTION SIGNAL WEARING A ROUTINE MARKER.
    ★ AND IT CANNOT FIRE TODAY -- every correction was computed from the value
      currently stored -- which is exactly the property that makes it
      dangerous: a never-armed branch is silent with zero opportunity, and its
      silence is not evidence.
    """
    counts = {"applied": 0, "not_applied_value_mismatch": 0,
              "ambiguous_unresolvable": 0, "uncorrected": 0}
    for rec in observations(day_file):
        counts[rec.get("pool_sol_correction") or "uncorrected"] += 1
    return counts


def observation_path(when: datetime) -> str:
    return f"{OBSERVATIONS_DIR}/{when.strftime('%Y-%m-%d')}.jsonl"


def record_observation(mint: str, age_label: str, when: datetime, fields: dict) -> None:
    """⛔ `observed` IS ALWAYS PRESENT ON EVERY ROW — it is defaulted here and
    a caller may override it.

    Langston's Step-4 condition on keeping non-observations in the same stream:
    a reader must be able to filter on `observed` without supplying a default.
    A downstream `?? true` is the absent-as-valid failure waiting to happen.

    ⚠️ THE DOCSTRING PREVIOUSLY SAID "never at the call sites", WHICH WAS FALSE —
    both call sites pass it, and the miss rows are False precisely because
    `rec.update(fields)` lets them. The behaviour was right and the stated
    invariant was not the one enforced; a fresh reader caught the divergence.
    What is guaranteed is PRESENCE, not that call sites stay silent.
    """
    rec = {"mint": mint, "age": age_label, "observed_at": when.astimezone(UTC).isoformat(),
           "observed": True}
    rec.update(fields)
    _append(observation_path(when), rec)


# ─────────────────────────────────────────────────────────────────────────────
# STATE — small counters the periodic jobs keep. Read-modify-write, which is
# exactly why every caller must hold periodic_lock().
# ─────────────────────────────────────────────────────────────────────────────
JOURNAL_PREFIX, JOURNAL_SUFFIX = "spend-journal-", ".jsonl"


def closed_journal_months(now: datetime) -> list:
    """Every month with a spend journal on disk that is BEFORE the current month, oldest first.

    (B-TOKEN-WATCH-FOLLOWUP-MEMORY P9, OBJ-7.) Read from the directory, not derived from "the previous
    month": the follow-up was off from 2026-09-30, so when it returns in November, October is the previous
    month and September's tail -- 6,930,128 B after its last fold (pre-audit A8) -- belongs to no one.
    ⚠️ HERE, NOT IN budget: tier needs it, and the ops/ import closure (which reaches tier) must never reach
       budget, a provider-path module (tests/test_ops_boundary.py).
    """
    cur = now.astimezone(UTC).strftime("%Y-%m")
    out = []
    if os.path.isdir(STATE_DIR):
        for name in os.listdir(STATE_DIR):
            if name.startswith(JOURNAL_PREFIX) and name.endswith(JOURNAL_SUFFIX):
                key = name[len(JOURNAL_PREFIX):-len(JOURNAL_SUFFIX)]
                if len(key) == 7 and key[4] == "-" and key < cur:
                    out.append(key)
    return sorted(out)


def state_path(name: str) -> str:
    return f"{STATE_DIR}/{name}.json"


def load_state(name: str, default: dict) -> dict:
    path = state_path(name)
    if not os.path.exists(path):
        return dict(default)
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def save_state(name: str, value: dict) -> None:
    """Atomic replace — a torn state file on an unclean shutdown would read as
    a plausible-but-wrong budget, which is worse than no budget at all.
    """
    path = state_path(name)
    _dir = os.path.dirname(path)
    os.makedirs(_dir, exist_ok=True)
    # ⛔ A UNIQUE TEMP NAME PER WRITER. It was `path + ".tmp"` -- a FIXED name,
    #    so two concurrent writers use the SAME temp path: writer A renames it
    #    away, and writer B then renames a file that no longer exists.
    #    MEASURED 2026-09-02: FileNotFoundError on budget.json.tmp when a probe
    #    ran beside the hourly sweep. The atomic replace was atomic PER
    #    PROCESS and unsafe across processes -- which is the one hazard the
    #    write-temp-then-rename pattern exists to remove.
    # ⚠️ THIS FIXES THE CRASH, NOT THE LOST UPDATE. `save_state` is
    #    read-modify-write, so two writers still overwrite each other's
    #    changes; that is what `periodic_lock` is for, and the real jobs take
    #    it. The primitive itself is NOT concurrency-safe and must not be
    #    called from anything that skips the lock. My probe did, which is how
    #    this surfaced.
    tmp = "%s.%d.%s.tmp" % (path, os.getpid(), uuid.uuid4().hex[:8])
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(value, fh, sort_keys=True)
        fh.flush()
        os.fsync(fh.fileno())
    os.replace(tmp, path)
    # THE SAME HARDENING AS `_append`, AND IT IS NOT DECORATIVE HERE: `state/`
    #    holds the study's IDENTITY -- the sampling cursor, the inclusion
    #    record and the budget. Hardening the append path and leaving the
    #    state path to the umask is the fix-follows-the-pointer failure: the
    #    correction travels to the line that was REPORTED and not to the class
    #    it belongs to. `path` carries the tmp file's mode after the replace,
    #    so harden AFTER it, never before.
    _harden(_dir, path)
