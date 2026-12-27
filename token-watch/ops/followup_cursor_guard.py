"""
token-watch — the follow-up's CURSOR-LOST guard. (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, Langston ruling B)

Run as: followup_cursor_guard.py (the SECOND ExecStopPost of token-watch-followup.service, as root, after
measure_stoppost.py has written and mirrored this run's record). It lives in ops/ for the reason
ops/birthcap_mint.py does (#1269): it pages through ops/alert_mint.py, and no collector module may import ops/
(test_ops_boundary check 2). It imports nothing from the collector at all.

★ WHY IT EXISTS. A run that starts with no cursor reads one hour and starts a new lineage; every further run extends
it, and a repair then re-reads (restored last_bucket -> now) hours, spending the liquidity carve once more for each.
Ending the lost lineage after its FIRST run is what keeps that cost at one hour, so this guard stops the timer itself
instead of waiting for a person. Four states, never collapsed:
- LOST: the mirrored record's receipt and its child outcome both name this invocation, the outcome says the run was
  NOT skipped and the run exited 0 or 1, and cursor_before is JSON null -> write the hold file, stop the timer
  (--no-block, then read it back) and page critical with the repair steps.
- SKIPPED: the outcome says skipped and the run exited 75 (another periodic job held the lock). The run never read
  its cursor; lock skips are the norm. Nothing to do.
- CANNOT TELL: no mirrored record, an unreadable one, an invocation mismatch, no receipt, no outcome, a skipped/exit
  pairing other than the two above, no
  cursor_before key, or a value that is neither null nor a bucket. Nothing says the cursor is gone and the repair
  would be wrong (there is nothing to restore), so the timer is NOT stopped; a run whose result is one a healthy run
  produces pages a warning naming the reason. An instrument fault is not a result (the grader's F-1 line).
- PRESENT: nothing to do.
It reads ONLY the record measure_stoppost.py mirrored for this invocation (newest `<stamp>-<INVOCATION_ID>.json` in
MIRROR, opened without following links, size-capped), plus systemd's INVOCATION_ID and SERVICE_RESULT. It always
exits 0 and its unit line carries "-": a fault here is recorded on its journal line, never a unit failure.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time

import alert_mint   # a sibling in ops/: the unit runs this file as a script, so sys.path[0] is ops/

TAG = "TW-CURSOR-GUARD"
# The review folder measure_stoppost.py mirrors to; asserted equal to measure_stoppost.MIRROR by the tests (this
# module may not import the collector, so the one path is held in two places and pinned together there).
MIRROR = "/srv/token-watch-review/followup-memory-storesplit/measure"
RECORD_MAX = 262144                          # the mirrored record carries a receipt capped at 65,536 B, plus its own fields
INV_RE = re.compile(r"^[0-9a-f]{32}$")
NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)     # Linux has it; the getattr only lets the tests import elsewhere
TIMER = "token-watch-followup.timer"
LOST_KEY = "token-watch-followup-cursor-lost"
UNREAD_KEY = "token-watch-followup-cursor-unread"
# The cannot-tell warning fires on the two results a healthy run produces -- the grader's leg-1 allowlist. Every
# catch-up run exits 1 (follow_up's buckets_behind fault) and so ends "exit-code": gating on "success" alone would
# silence it for the whole phase where the cursor is most in doubt (Langston item 4). A memory kill, a timeout or a
# signal pages through OnFailure= already, and its cursor question is not this arm's.
CANNOT_TELL_RESULTS = ("success", "exit-code")
READBACK_TRIES = 10
READBACK_PAUSE_S = 0.5
# The stop and its read-back share ONE wall-clock budget (Langston, review of 692cbefd5): bounded on tries alone the
# worst case was 30 + 10 x (30 + 0.5) = 335 s, more than the unit's whole TimeoutStopSec=5min before the stop-post
# and the 120 s page. ~61.5 s worst case here (the last call's 1 s floor plus one 0.5 s pause can overshoot a nearly
# spent 60 s budget -- a soft cap, not a hard one; Langston) + the page's 120 s + the stop-post's seconds < 300 s.
STOP_BUDGET_S = 60.0
CALL_TIMEOUT_S = 15.0
# ★ THE HOLD (Langston item 5, review of 692cbefd5). The timer stop alone is not durable: a reboot (the timer is
# WantedBy=timers.target, Persistent=true) or a hand `systemctl enable --now`/`start` starts it again --
# install_storage.sh does NOT (it only daemon-reloads, its own line 287; corrected per Langston, review of 2d7074760). The unit carries `ConditionPathExists=!` this path, so while the file
# exists every triggered run ends condition-failed BEFORE ExecStart= -- no lineage extends, from any re-arm path.
# Root-owned, outside TOKEN_WATCH_ROOT, so the study's own account can neither write nor remove it. The repair removes
# it as its last step but one.
HOLD = "/var/lib/token-watch-guard/followup-cursor-lost.hold"
# The only exit statuses of a run that got past the lock and read its cursor (follow_up.exit_code: 0, or 1 on a fault
# or a catch-up page). 75 is the held-lock skip; anything else, or a signal name, is not a run that read the cursor.
READ_EXITS = ("0", "1")
BUCKET_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}$")


def cursor_state(rec):
    """("lost" | "present" | "skipped" | "cannot-tell", reason) from this hook's own record.
    ⛔ LOST NEEDS POSITIVE EVIDENCE THAT THE RUN READ ITS CURSOR (Langston, CHANGES NEEDED on 692cbefd5): follow_up
    initialises cursor_before to None and a held-lock skip returns before the only line that sets it, so a null
    cursor on a skipped run says nothing about the cursor. LOST therefore requires `skipped` is False AND the
    stop-post's EXIT_STATUS is 0 or 1. A clean held-lock skip (skipped True AND exit 75) is its own state: lock skips
    are the documented norm, so it neither stops nor pages. Any other pairing is cannot-tell, naming both values."""
    inv = rec.get("invocation")
    if not inv:
        return "cannot-tell", "no valid invocation id, so no receipt can be matched"
    rc = rec.get("receipt")
    if not isinstance(rc, dict):
        why = [f for f in rec.get("faults") or [] if str(f).startswith(("receipt", "record"))]
        return "cannot-tell", "no parent receipt (%s)" % ("; ".join(why) or "not read")
    if rc.get("invocation") != inv:
        return "cannot-tell", "the receipt names invocation %r" % (rc.get("invocation"),)
    oc = rc.get("child_outcome")
    if not isinstance(oc, dict):
        return "cannot-tell", "the receipt carries no child outcome record"
    if oc.get("invocation") != inv:
        return "cannot-tell", "the outcome record names invocation %r" % (oc.get("invocation"),)
    sk, es = oc.get("skipped"), rec.get("exit_status")
    if sk is True and es == "75":
        return "skipped", "the run skipped on a held lock (exit 75) before reading its cursor"
    if sk is not False or es not in READ_EXITS:
        return "cannot-tell", "the outcome says skipped=%r and the run exited %r: not a run that read its cursor" % (sk, es)
    if "cursor_before" not in oc:
        return "cannot-tell", "the outcome record carries no cursor_before"
    cb = oc["cursor_before"]
    if cb is None:
        return "lost", "the run started with no cursor"
    if isinstance(cb, str) and BUCKET_RE.match(cb):
        return "present", cb
    return "cannot-tell", "cursor_before %r is neither null nor a bucket" % (cb,)


def write_hold(inv, path=HOLD, wall=time.time):
    """(written, detail). The file is the durable half of the stop; it is written BEFORE the timer stop, so a stop
    that fails still leaves no run able to start."""
    try:
        os.makedirs(os.path.dirname(path), mode=0o755, exist_ok=True)
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC | NOFOLLOW, 0o644)
        try:
            os.write(fd, (json.dumps({"invocation": inv, "written_at": round(wall(), 3), "by": TAG},
                                     sort_keys=True) + "\n").encode("ascii"))
            os.fsync(fd)
        finally:
            os.close(fd)
    except Exception as exc:                                 # noqa: BLE001
        return False, "the hold %s could not be written: %s: %s" % (path, type(exc).__name__, exc)
    return True, "hold written at %s" % path


def stop_timer(sleep=time.sleep, tries=READBACK_TRIES, pause=READBACK_PAUSE_S, budget=STOP_BUDGET_S,
               clock=time.monotonic):
    """(confirmed, detail). --no-block: on a manual `systemctl stop` of the service a stop job is queued, and the timer
    is ordered Before= its service (systemd.timer(5), implicit dependencies) so its stop would wait on the very job
    running this hook. The read-back needs LoadState=loaded AND ActiveState=inactive: `systemctl show` on a unit that
    does not exist answers inactive at exit 0, so a mistyped name would otherwise read as a successful stop.
    WHAT A NOT CONFIRMED MEANS (Langston item 4, design PROCEED 1585703945463140367): on a NATURAL end of the oneshot
    there is no stop job for the timer's to queue behind, so the read-back should pass; after a HAND `systemctl stop`
    of the service the timer's stop queues behind this very hook and the read-back honestly says NOT CONFIRMED. That
    arm is the fail-safe working, not a defect: the page then tells the reader to stop the timer by hand.
    Bounded by `budget` seconds of wall clock as well as by `tries`; each call's timeout is cut to what is left."""
    deadline = clock() + budget
    try:
        r = subprocess.run(["systemctl", "--no-block", "stop", "token-watch-followup.timer"],
                           capture_output=True, text=True, timeout=max(1.0, min(CALL_TIMEOUT_S, deadline - clock())))
    except Exception as exc:                                 # noqa: BLE001
        return False, "the stop could not run: %s: %s" % (type(exc).__name__, exc)
    if r.returncode != 0:
        return False, "systemctl stop exited %s: %s" % (r.returncode, (r.stderr or "").strip()[:300])
    props = None
    for _ in range(tries):
        left = deadline - clock()
        if left <= 0:
            return False, "read back %r: the %.0f s budget ran out" % (props, budget)
        try:
            r = subprocess.run(["systemctl", "show", "--property=LoadState,ActiveState", "token-watch-followup.timer"],
                               capture_output=True, text=True, timeout=max(1.0, min(CALL_TIMEOUT_S, left)))
            props = dict(ln.split("=", 1) for ln in (r.stdout or "").splitlines() if "=" in ln)
            if r.returncode == 0 and props.get("LoadState") == "loaded" and props.get("ActiveState") == "inactive":
                return True, "read back LoadState=loaded ActiveState=inactive"
        except Exception as exc:                             # noqa: BLE001
            props = {"error": "%s: %s" % (type(exc).__name__, exc)}
        sleep(pause)
    return False, "read back %r after %d tries" % (props, tries)


def act(rec, env, mint=alert_mint.mint, sleep=time.sleep, hold=HOLD):
    """The cursor arm. Returns what it did, for the journal line; never raises."""
    state, reason = cursor_state(rec)
    out = {"state": state, "reason": reason, "timer_stopped": None, "paged": None}
    inv = rec.get("invocation")
    try:
        if state == "lost":
            out["held"], hold_detail = write_hold(inv, hold)
            out["hold_detail"] = hold_detail
            out["timer_stopped"], detail = stop_timer(sleep=sleep)
            out["stop_detail"] = detail
            body = "\n".join([
                "The token-watch follow-up run %s started with NO CURSOR: it read one hour and left the backlog unread,"
                " and every further run would extend the new lineage." % inv,
                "",
                ("Timer stop CONFIRMED (%s)." % detail) if out["timer_stopped"] else
                ("⛔ Timer stop NOT CONFIRMED (%s). Stop %s by hand now." % (detail, TIMER)),
                ("Hold WRITTEN (%s): every triggered run ends condition-failed before it starts." % hold_detail)
                if out["held"] else
                ("⛔ Hold NOT WRITTEN (%s). Create %s by hand now: without it the next timer start extends the new "
                 "lineage." % (hold_detail, hold)),
                "",
                "Repair (Langston ruling B; KD-271): (1) tell PM BEFORE the write; (2) write back the WHOLE cursor "
                "record: last_bucket = the newest bucket the last good run read, consumed_from = the old lineage's, "
                "from the before-copy of state/; (3) the re-read is (restored last_bucket -> now) in hours and the "
                "liquidity carve is spent once more per re-read hour: compute that count at repair time from the lost "
                "lineage's own cursor and publish it; (4) remove %s; (4b) look for an ACTIVE token-watch-unit-failed-"
                "token-watch-followup.service row: the OnFailure= pager keys per UNIT, so while one is active a failure "
                "of the restarted run mints nothing -- resolve it with evidence first, or watch that run by hand; "
                "(5) start the timer; (6) wait for one natural run that "
                "writes its stop-post record and grades normal; (7) ONLY THEN resolve this alert -- its last step. "
                "While the hold exists this row stays active: it is the ONLY trace, because a condition-failed start "
                "is not a failure and OnFailure= never fires, so an early resolve leaves the job silently dead." % hold,
                "",
                "⚠️ THE TIMER STOP IS NOT DURABLE (Langston item 5): the timer is WantedBy=timers.target with "
                "Persistent=true, so the next reboot (or a hand enable --now/start) starts it again and fires the "
                "missed window at once, with no fresh page while this alert stays active. What holds the one-hour "
                "bound is the hold file above (the unit's ConditionPathExists=!): keep it until the repair.",
                "Owner: Infra Claude (CC-INFRA). Source: token-watch/ops/followup_cursor_guard.py (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10).",
            ])
            out["paged"] = mint(severity="critical", dedupe_key=LOST_KEY,
                                title="token-watch follow-up lost its cursor (timer %s)"
                                % ("stopped" if out["timer_stopped"] else "NOT stopped"), body=body)
        elif state == "cannot-tell" and env.get("SERVICE_RESULT") in CANNOT_TELL_RESULTS:
            body = "\n".join([
                "The token-watch follow-up run %s ended with result %s, but whether it started with a cursor cannot "
                "be read: %s." % (inv, env.get("SERVICE_RESULT"), reason),
                "",
                "The timer was NOT stopped, and the cursor repair does NOT apply: nothing here says the cursor is gone, "
                "and an instrument fault is not a result. Read state/follow_up_cursor.json by hand; only a missing "
                "cursor there makes this the cursor-lost case.",
                "Owner: Infra Claude (CC-INFRA). Source: token-watch/ops/followup_cursor_guard.py (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10).",
            ])
            out["paged"] = mint(severity="warning", dedupe_key=UNREAD_KEY,
                                title="token-watch follow-up: cursor state unreadable on a healthy run", body=body)
    except Exception as exc:                                 # noqa: BLE001
        out["fault"] = "%s: %s" % (type(exc).__name__, exc)
    return out


def load_record(inv, mirror=MIRROR):
    """(record or None, reason). The newest mirrored record for this invocation; any doubt is a reason, never a guess."""
    if not isinstance(inv, str) or not INV_RE.match(inv):
        return None, "no valid INVOCATION_ID (%r), so no record can be matched" % (inv,)
    try:
        names = sorted(n for n in os.listdir(mirror) if n.endswith("-%s.json" % inv))
    except OSError as exc:
        return None, "the mirror folder cannot be listed: %s: %s" % (type(exc).__name__, exc)
    if not names:
        return None, "measure_stoppost mirrored no record for this invocation"
    path = os.path.join(mirror, names[-1])
    try:
        fd = os.open(path, os.O_RDONLY | NOFOLLOW)
        try:
            data = os.read(fd, RECORD_MAX + 1)
        finally:
            os.close(fd)
        if len(data) > RECORD_MAX:
            return None, "the mirrored record %s is over %d bytes" % (names[-1], RECORD_MAX)
        rec = json.loads(data.decode("ascii"))
    except (OSError, ValueError) as exc:
        return None, "the mirrored record %s is unreadable: %s: %s" % (names[-1], type(exc).__name__, exc)
    if not isinstance(rec, dict) or rec.get("invocation") != inv:
        return None, "the mirrored record %s does not name this invocation" % names[-1]
    return rec, names[-1]


def main(env=None, emit=None, mirror=MIRROR, mint=alert_mint.mint, sleep=time.sleep, hold=HOLD):
    env = os.environ if env is None else env
    emit = emit or (lambda line: (sys.stdout.write(line + "\n"), sys.stdout.flush()))
    try:
        inv = env.get("INVOCATION_ID")
        rec, src = load_record(inv, mirror)
        if rec is None:
            rec = {"invocation": inv if isinstance(inv, str) and INV_RE.match(inv) else None,
                   "faults": ["record: %s" % src]}
        did = act(rec, env, mint=mint, sleep=sleep, hold=hold)
        did["record"] = src
    except Exception as exc:                                 # noqa: BLE001
        did = {"fault": "%s: %s" % (type(exc).__name__, exc)}
    try:
        emit(TAG + " " + json.dumps(did, sort_keys=True))
    except Exception:                                        # noqa: BLE001
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
