"""token-watch — THE BIRTH CAP (B-TOKEN-WATCH-BIRTH-CAP, KD-90).

Kyle (2026-11-16): "Let's self cap the number of launches we check track per day. We track everything already in
our track list and then all of the new coins up to the daily track limit."

★ WHAT THIS DOES. Once a minute it decides whether the Helius birth subscription should be ON or OFF right now,
  from a timetable fixed once per credit cycle, and switches it with a full-body PUT of `active` if the applied
  state differs. Everything already tracked is untouched: the follow-up, the socials sweep and the census of
  births already recorded do not pass through here.

⛔ THE CAP STOPS HELIUS SENDING; IT NEVER DISCARDS AN ARRIVAL. A birth is charged when Helius sends it, so a filter
   on our side saves nothing and loses the row. `birth` stays in NEVER_SHED.
⛔ SCHEDULED BY TIME, NOT BY COUNT (Langston ruling 1b). A per-window quota would make inclusion depend on the local
   launch rate, which correlates with the outcome the study predicts (hype waves produce graduates). Fixed
   on-durations make inclusion a known constant; the measured on-time in `switches.jsonl` is the weight.
⛔ THE CREDIT ALLOWANCE IS A BACKSTOP, FIXED ONCE PER CYCLE — never a daily credits-left ÷ days-left recompute,
   which would couple each day's inclusion probability to the days before it. A day the backstop binds is a
   `truncated_day`, its own stratum.
⛔ FAIL CLOSED TO *ON*. Overspend is recoverable; a dark census is not. Every refusal path (no plan, unreadable
   switch log, missing liveness handshake, breaker) leaves the feed ON and pages.

Run as: birthcap.py --tick (the timer, as tokenwatch) · --status · --replan.  The pages the tick leaves are minted
by ops/birthcap_mint.py --mint (ExecStartPost, as root) — moved out of the collector by #1269.  Switching only happens
while `state/birthcap.enabled` exists (the switch-on step).
"""
from __future__ import annotations

import json
import logging
import math
import os
import sys
from datetime import datetime, timedelta, timezone

import budget
import liveness
import providers
from config import (
    BIRTHCAP_SNAP_OPEN_S, BIRTHCAP_WINDOW_QUIET_MAX_S, BIRTHCAP_WINDOWS_KEEP_S, BIRTHCAP_CUMULATIVE_MIN,
    BIRTHCAP_CUMULATIVE_OVER_SHARE, BIRTHCAP_OFF_PROOF_S, BIRTHCAP_ESCALATIONS, BIRTHCAP_LIST_CREDITS,
    BIRTHCAP_RESULT, BIRTHCAP_STATE_NAME,
    BIRTHCAP_DIVERGENCE_MIN, BIRTHCAP_DIVERGENCE_SHARE, BIRTHCAP_FAILED_OFF_MIN_ROWS,
    BIRTHCAP_FAILED_OFF_RATE_SHARE, BIRTHCAP_OFF_GRACE_S, BIRTHCAP_PHASE_STEP, BIRTHCAP_PLANNED_OFF,
    BIRTHCAP_RESERVE_RATE_ERROR, BIRTHCAP_SWITCHES, BIRTHCAP_TRUNCATED, BIRTHCAP_W_MAX, BIRTHCAP_W_MIN,
    BIRTHCAP_MAX_BIRTHS_PER_DAY, BIRTHCAP_WEBHOOK_BODY, BIRTHCAP_WEBHOOK_ID, BIRTHS_DIR, EXPECTED_LAUNCHES_PER_DAY, LIVENESS_GAP_SECONDS,
    STATE_DIR, SWITCH_CREDITS, SWITCH_SHARE_MAX, birthcap_switch_ceiling,
)
from store import load_state, save_state, state_path

UTC = timezone.utc
LOG = logging.getLogger("token-watch.birthcap")
STATE = BIRTHCAP_STATE_NAME
RESULT = BIRTHCAP_RESULT                                      # the tick writes it; ops/birthcap_mint.py reads it
STATUS_TAIL = 12                                              # rows of each history `--status` prints
ENABLE_FLAG = f"{STATE_DIR}/birthcap.enabled"
TRAILING_DAYS = 7
# The breaker blocks OFF switches at the ceiling; switching back ON may use HARD_MARGIN more calls, and then every
# vendor call stops for the day (a GET or an ON-PUT that keeps failing would otherwise cost 100 credits a minute).
HARD_MARGIN = 4


class RecordUnreadable(RuntimeError):
    """The switch log is absent or unparseable — the breaker and the weights would read low (Langston r2-5)."""


def _now() -> datetime:
    return datetime.now(UTC)


def _ts(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


# ── the switch log: append-only, fsync'd; the study's weight record and the breaker's instrument ─────────────
def read_switches(path: str = BIRTHCAP_SWITCHES) -> list[dict]:
    if not os.path.exists(path):
        raise RecordUnreadable(f"{path} is absent")
    out = []
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            if not line.strip():
                continue
            try:
                out.append(json.loads(line))
            except ValueError as exc:
                raise RecordUnreadable(f"{path} line {n} is unparseable: {exc}") from exc
    return out


def _append(path: str, rec: dict) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "a", encoding="utf-8") as fh:
        fh.write(json.dumps(rec, sort_keys=True) + "\n")
        fh.flush()
        os.fsync(fh.fileno())


SWITCH_LOG_CALL_KINDS = ("put", "get", "list", "disable")   # every vendor call the switch log records


def switches_on_day(records: list[dict], day: str) -> int:
    """Calls charged to the vendor on this UTC day — the breaker's count. Our own PUTs, the rare GET, and the OFF
    escalation's LIST and its DISABLEs of other URL-matching webhooks (B-BIRTHCAP-OFF-GUARD P3). The escalation's calls
    carry their own kinds, never `put`: liveness and the on-time fraction read every ok `put` as OUR webhook switching."""
    return sum(1 for r in records if r.get("kind") in SWITCH_LOG_CALL_KINDS and str(r.get("requested_at", ""))[:10] == day)


# ── the plan: fixed once per credit cycle ────────────────────────────────────────────────────────────────────
def windows_for(gross_per_day: float) -> int:
    """Ruling 1 (Langston), with his L-11 correction: switching <= 8% of the GROSS day allowance, floor 4, ceiling 12."""
    rule = math.floor(SWITCH_SHARE_MAX * gross_per_day / (2 * SWITCH_CREDITS))
    return max(BIRTHCAP_W_MIN, min(BIRTHCAP_W_MAX, rule))


def plan_cycle(now: datetime, usage: dict, launch_rate_per_day: float, rpc_rate_per_day: float) -> dict:
    """The timetable for the rest of this credit cycle. Pure: every input is passed in.

    Refuses (returns refused=...) rather than produce a schedule whose on-window is too short for a failed switch-ON
    to be visible as silence > LIVENESS_GAP_SECONDS (Langston C-5)."""
    cyc = usage.get("creditCycle") or {}
    start = datetime.fromisoformat(cyc["start"]).replace(tzinfo=UTC)
    end = datetime.fromisoformat(cyc["end"]).replace(tzinfo=UTC)
    remaining = float(usage["creditsRemaining"])
    days_left = max((end - now).total_seconds() / 86400.0, 1e-6)
    gross = remaining / days_left
    reserve = max(rpc_rate_per_day * days_left,
                  launch_rate_per_day * 60 / 86400.0,                 # the counter's ~60 s lumpy lag
                  BIRTHCAP_RESERVE_RATE_ERROR * launch_rate_per_day)  # one day of launch-rate error
    base = {"cycle_start": start.isoformat(), "cycle_end": end.isoformat(), "planned_at": now.isoformat(),
            "remaining_at_plan": remaining, "days_left": round(days_left, 4), "gross_per_day": round(gross, 1),
            "launch_rate_per_day": round(launch_rate_per_day, 1), "rpc_rate_per_day": rpc_rate_per_day,
            "reserve": round(reserve, 1)}
    w = windows_for(gross)
    rule_w = math.floor(SWITCH_SHARE_MAX * gross / (2 * SWITCH_CREDITS))
    while True:
        switching = 2 * w * SWITCH_CREDITS
        allow = min((remaining - reserve) / days_left - switching - rpc_rate_per_day,
                    float(BIRTHCAP_MAX_BIRTHS_PER_DAY))     # never plan beyond what the births reserve covers
        duty = allow / launch_rate_per_day if launch_rate_per_day > 0 else 0.0
        if duty >= 1.0:
            return dict(base, always_on=True, windows=0, duty=1.0, births_allowance_per_day=round(allow, 1),
                        rule_windows=rule_w)
        block = 86400.0 / w
        on_s = duty * block
        if on_s > LIVENESS_GAP_SECONDS:
            return dict(base, always_on=False, windows=w, rule_windows=rule_w,
                        floor_binds=rule_w < BIRTHCAP_W_MIN and w == BIRTHCAP_W_MIN,
                        below_floor=w < BIRTHCAP_W_MIN,         # the floor was abandoned for the 900 s assert
                        switching_per_day=switching, births_allowance_per_day=round(allow, 1),
                        duty=round(duty, 4), block_s=block, on_s=round(on_s, 1))
        if w <= 1:
            return dict(base, refused="on-window would be %.0f s <= LIVENESS_GAP_SECONDS (%d): a failed switch-ON "
                                      "would be invisible" % (on_s, LIVENESS_GAP_SECONDS),
                        births_allowance_per_day=round(allow, 1), duty=round(duty, 4))
        w -= 1


def desired(now: datetime, plan: dict) -> str:
    if plan.get("refused") or plan.get("always_on"):
        return "on"
    start = _ts(plan["cycle_start"])
    day_index = (now.date() - start.date()).days
    block = float(plan["block_s"])
    offset = (day_index * BIRTHCAP_PHASE_STEP % 1.0) * block
    sec = now.hour * 3600 + now.minute * 60 + now.second
    pos = (sec - offset) % block
    return "on" if pos < float(plan["on_s"]) else "off"


# ── the census reader: incremental, one pass of new rows per tick ────────────────────────────────────────────
def read_new_births(st: dict, now: datetime) -> list[datetime]:
    """first_seen_at of every row appended since the last tick. Day roll drains the old file first."""
    cur = st.setdefault("census", {"day": now.strftime("%Y-%m-%d"), "offset": 0})
    out = []
    while True:
        path = f"{BIRTHS_DIR}/{cur['day']}.jsonl"
        if os.path.exists(path):
            with open(path, "rb") as fh:
                fh.seek(cur["offset"])
                for raw in fh:
                    if not raw.endswith(b"\n"):
                        break                      # a partial last line: read it next tick
                    cur["offset"] += len(raw)
                    try:
                        t = json.loads(raw).get("first_seen_at")
                        if t:
                            out.append(_ts(t))
                    except ValueError:
                        continue
        if cur["day"] >= now.strftime("%Y-%m-%d"):
            break
        nxt = (datetime.strptime(cur["day"], "%Y-%m-%d") + timedelta(days=1)).strftime("%Y-%m-%d")
        cur["day"], cur["offset"] = nxt, 0
    return out


def _bucket(st: dict, stamps: list[datetime], now: datetime) -> None:
    """Per-minute and per-UTC-day counts of arrivals, keyed by first_seen_at. Kept for 2 days."""
    mins = st.setdefault("minutes", {})
    days = st.setdefault("days", {})
    for t in stamps:
        k = t.strftime("%Y-%m-%dT%H:%M")
        mins[k] = mins.get(k, 0) + 1
        d = t.strftime("%Y-%m-%d")
        days[d] = days.get(d, 0) + 1
    cutoff = (now - timedelta(days=2)).strftime("%Y-%m-%dT%H:%M")
    for k in [k for k in mins if k < cutoff]:
        del mins[k]
    for k in [k for k in days if k < cutoff[:10]]:
        del days[k]


def rate_per_min_before(st: dict, t: datetime, minutes: int = 5) -> float:
    mins = st.get("minutes", {})
    tot = sum(mins.get((t - timedelta(minutes=i)).strftime("%Y-%m-%dT%H:%M"), 0) for i in range(1, minutes + 1))
    return tot / float(minutes)


def failed_off_minutes(st: dict, off_at: datetime, now: datetime, threshold: float) -> list[str]:
    """Minutes, wholly after off + grace, whose arrivals reach the threshold — births arriving while Helius should
    be silent prove the switch-off failed (Langston C-2(ii), r2-4: rolling over the whole off window)."""
    first = off_at + timedelta(seconds=BIRTHCAP_OFF_GRACE_S)
    first = first.replace(second=0, microsecond=0) + timedelta(minutes=1)
    hits, m = [], first
    while m + timedelta(minutes=1) <= now:
        k = m.strftime("%Y-%m-%dT%H:%M")
        if st.get("minutes", {}).get(k, 0) >= threshold:
            hits.append(k)
        m += timedelta(minutes=1)
    return hits


# ── the switch: the only writer of the external subscription ────────────────────────────────────────────────
def handshake_ok() -> tuple[bool, str]:
    """An off-switch needs the installed dead-man to understand planned silence (Langston blocker 4 / C-13)."""
    if not getattr(liveness, "PLANNED_OFF_READER", False):
        return False, "liveness has no PLANNED_OFF_READER: a planned off window would page as a dead feed"
    if getattr(liveness, "SWITCHES_PATH", None) != BIRTHCAP_SWITCHES:
        return False, "liveness reads %r, the controller writes %r" % (getattr(liveness, "SWITCHES_PATH", None),
                                                                        BIRTHCAP_SWITCHES)
    return True, ""


def do_switch(target: str, now: datetime, put=providers.webhook_put) -> dict:
    """One full-body PUT. The response IS the read-back (a GET costs 100). Returns the switch record."""
    body = dict(BIRTHCAP_WEBHOOK_BODY, active=(target == "on"))
    rec = {"kind": "put", "requested": target, "requested_at": now.isoformat(), "credits": SWITCH_CREDITS}
    try:
        resp = put(BIRTHCAP_WEBHOOK_ID, body)
        rec["responded_at"] = _now().isoformat()
        rec["echo_active"] = resp.get("active")
        rec["echo_disabled_at"] = resp.get("disabledAt")
        rec["echo_auth_set"] = bool(resp.get("authHeader"))
        rec["echo_url_ok"] = resp.get("webhookURL") == BIRTHCAP_WEBHOOK_BODY["webhookURL"]
        rec["ok"] = (resp.get("active") is (target == "on")) and rec["echo_auth_set"] and rec["echo_url_ok"]
    except Exception as exc:                                  # noqa: BLE001 — a failed PUT is a recorded switch
        rec["responded_at"] = _now().isoformat()
        rec["error"] = "%s: %s" % (type(exc).__name__, str(exc)[:300])
        rec["ok"] = False
        if getattr(exc, "code", None) and 400 <= int(exc.code) < 500:
            rec["credits"] = 0                                # a refused PUT is not charged (pre-audit A3)
    return rec


def _event_call_at(records: list[dict], reason: str, off_at: str) -> str | None:
    """The latest switch-log call made for this OFF event under `reason` ("off-retry" or "off-escalate"), or None.
    ⛔ THE LOG IS THE AUTHORITY FOR "ONCE", AS IT IS FOR THE COUNT (Langston gate A P1-1): state is saved only at the
       END of a tick, so a kill between a call and that save would otherwise re-arm the call. Every such call is
       appended (fsync) the moment it returns, and its `requested_at` is never before the event's own `off_at`."""
    t0 = _ts(off_at)
    hits = [str(r["requested_at"]) for r in records
            if r.get("reason") == reason and r.get("requested_at") and _ts(r["requested_at"]) >= t0]
    return max(hits, key=_ts) if hits else None


def _off_retry(st: dict, now: datetime, put, records: list[dict] | None, today: str, calls: dict, ceiling: int,
               event: str, pages: list, result: dict) -> None:
    """B-BIRTHCAP-OFF-GUARD P1 (OBJ-1): ONE forced re-PUT of the OFF body per OFF event, on the first tick the detector
    sees births after the grace. Called directly, never by setting `applied = None` (that would spend a GET first).
    ⛔ `off_rate_per_min` is NOT re-measured here: mid-leak it would count the leak itself, raise the threshold and
       desensitise the detector that triggered the retry.
    ⛔ `off_at` is NOT rewritten: it is the event's identity and its page key. The retry sets `off_retry_at` only.
    ⛔ A FAILED retry is recorded and NOT re-sent — `applied` stays "off" so the event goes on to its escalation; no
       third PUT of the same body, ever, for one event."""
    if records is None:
        return                                                # never switch OFF blind (the switch branch's own rule)
    used = max(switches_on_day(records, today), int(calls.get(today, 0)))   # the log is the count, the state its floor
    if used >= ceiling:
        # ⛔ ITS OWN KEY: the breaker page sits inside `applied != want`, which a leak never reaches (applied == want ==
        #    "off"), and the off-failed key repeats every tick — without this a leak that cannot be retried raises no
        #    new page at all (Langston Step-2 ruling 1579238227125080168).
        pages.append(_page("birthcap-off-retry-blocked-%s" % event, "critical",
                           "Birth cap switch-OFF failed and the daily switch ceiling blocks the retry — births still arriving",
                           "off at %s; %d vendor calls today against a ceiling of %d, so the OFF cannot be re-sent. "
                           "Check the webhook in the Helius dashboard." % (st["off_at"], used, ceiling)))
        result["action"] = "off-retry-blocked"
        return
    rec = do_switch("off", now, put=put)
    rec["reason"] = "off-retry"
    calls[today] = int(calls.get(today, 0)) + 1
    _append(BIRTHCAP_SWITCHES, rec)
    records.append(rec)
    _charge_switch(st, rec, now)
    st["off_retry_at"] = now.isoformat()
    result["action"] = "off-retry"


# The body fields a full PUT carries: EXACTLY the known-good body's keys (`BIRTHCAP_WEBHOOK_BODY`, the body our own
# switches send and A3 measured accepted). Anything else the vendor lists (webhookID, wallet, project, authHeader,
# encoding...) is server-held or unmeasured and is never echoed: a full PUT keeps the stored authHeader (A3).
# ⛔ VALIDATED AGAINST THE KNOWN-GOOD SET, NEVER AGAINST ABSENCE (Langston gate A P3-1, the B-DEPLOY-DRIFT-LINE rule): a
#    listed object missing any of these is NOT disabled — a partial PUT is refused 400 (A3) — it is left, naming the
#    field. `encoding` is dropped: it was never read off a real response (P0 projected only six fields), and the
#    pre-image keeps whatever the vendor listed, so a restore loses nothing.
_WEBHOOK_BODY_FIELDS = tuple(BIRTHCAP_WEBHOOK_BODY)


def _escalation_call(kind: str, fn, credits: int, now: datetime, extra: dict) -> tuple[dict, object]:
    """One escalation vendor call as a switch-log record. A 4xx is refused, not charged (A3); any other failure is."""
    rec = {"kind": kind, "requested_at": now.isoformat(), "credits": credits, "reason": "off-escalate"}
    rec.update(extra)
    resp = None
    try:
        resp = fn()
        rec["responded_at"] = _now().isoformat()
        rec["ok"] = True
    except Exception as exc:                                  # noqa: BLE001 — a failed call is a recorded call
        rec["responded_at"] = _now().isoformat()
        rec["error"] = "%s: %s" % (type(exc).__name__, str(exc)[:300])
        rec["ok"] = False
        if getattr(exc, "code", None) and 400 <= int(exc.code) < 500:
            rec["credits"] = 0
    return rec, resp


def _off_escalate(st: dict, now: datetime, put, lister, records: list[dict] | None, today: str, calls: dict,
                  ceiling: int, event: str, hits: list, pages: list, result: dict) -> None:
    """B-BIRTHCAP-OFF-GUARD P3 (OBJ-3): births still arriving after the OFF AND its one retry. List the key's webhooks,
    disable every OTHER active webhook pointing at our receiver, and page what is left, by id, with the reason.
    ⛔ ONCE PER EVENT: `off_escalated` is set to the event's `off_at` when the FIRST call is booked, so a failing list
       cannot be re-charged every tick — and an escalation the ceiling blocks before any call is NOT marked, so it is
       re-evaluated each tick and runs once the UTC day rolls (Langston gate A P3-2: a blocked call is not a charge).
       The log carries the same mark (`reason == "off-escalate"`), read back by the tick (P1-1).
    ⛔ ONLY webhooks whose `webhookURL` equals ours are touched (condition 6). Each is disabled by echoing back ITS OWN
       listed body with `active: false` — never ours, which would replace its addresses and types — and its listed
       object (authHeader removed) is written to provenance BEFORE the call, so the action is recorded and reversible.
    ⛔ OUR OWN id is never re-PUT here: it has had its OFF and its retry, and a third PUT of the same body is what P1
       rules out. If the vendor still lists it active, the page says so — that is the person's case to act on.
    ⛔ Every call is checked against the day's count (log, floored by state) and the ceiling before it is made, then
       recorded, charged and counted. The page fires whatever happened, including when nothing could be done."""
    if records is None:
        return                                                # never act on the vendor blind (the switch branch's rule)
    our_url = BIRTHCAP_WEBHOOK_BODY["webhookURL"]
    disabled, left, failed = [], [], []
    blocked = None

    def used() -> int:
        return max(switches_on_day(records, today), int(calls.get(today, 0)))

    def book(rec: dict) -> None:
        # (asymmetric: blocked BEFORE any call re-runs next UTC day; blocked AFTER book() runs spends the event, and the
        #  critical page is then the only carrier of a duplicate still active -- Langston, gate A P3-2)
        st["off_escalated"] = st["off_at"]                    # a call was made: the event's one escalation is spent
        calls[today] = int(calls.get(today, 0)) + 1
        _append(BIRTHCAP_SWITCHES, rec)
        records.append(rec)
        _charge_switch(st, rec, now)

    items = None
    if used() >= ceiling:
        blocked = "the list call (%d vendor calls today against a ceiling of %d)" % (used(), ceiling)
    else:
        rec, resp = _escalation_call("list", lister, BIRTHCAP_LIST_CREDITS, now, {"event": event})
        if rec["ok"]:
            items = resp.get("webhooks") if isinstance(resp, dict) else resp
            if not isinstance(items, list) or not all(isinstance(w, dict) for w in items):
                rec["ok"], rec["error"], items = False, "unrecognised list response: %s" % type(resp).__name__, None
            else:
                rec["listed"] = len(items)
        book(rec)
        if items is None:
            failed.append("list: %s" % rec.get("error"))

    for w in items or []:
        wid, active = w.get("webhookID"), w.get("active")
        missing = [k for k in _WEBHOOK_BODY_FIELDS if k not in w]
        if not isinstance(wid, str) or not wid:
            # ⛔ NO ID, NO CALL (gate A P3-3): the PUT would go to `.../webhooks/None` — a vendor call on a malformed row
            left.append("(a listed webhook with no webhookID, url=%s, active=%s: never touched)"
                        % (w.get("webhookURL"), active))
        elif w.get("webhookURL") != our_url:
            left.append("%s (another receiver, active=%s: never touched)" % (wid, active))
        elif wid == BIRTHCAP_WEBHOOK_ID:
            left.append("%s (ours: the vendor lists it active=%s after an OFF and its retry; not PUT a third time)"
                        % (wid, active))
        elif active is not True:
            left.append("%s (points at our receiver, already active=%s)" % (wid, active))
        elif missing:
            left.append("%s (points at our receiver, active; NOT disabled: the vendor's listing lacks %s, and a "
                        "partial PUT is refused)" % (wid, ", ".join(missing)))
        elif blocked is not None or used() >= ceiling:
            blocked = blocked or "the disables (%d vendor calls today against a ceiling of %d)" % (used(), ceiling)
            left.append("%s (points at our receiver, active; NOT disabled: daily ceiling)" % wid)
        else:
            body = {k: w[k] for k in _WEBHOOK_BODY_FIELDS}
            body["active"] = False
            _append(BIRTHCAP_ESCALATIONS, {"event": event, "at": now.isoformat(), "webhook_id": wid,
                                           "pre_image": {k: v for k, v in w.items() if k != "authHeader"}})
            rec, resp = _escalation_call("disable", lambda: put(wid, body), SWITCH_CREDITS, now,
                                         {"event": event, "webhook_id": wid})
            if rec["ok"]:
                rec["echo_active"] = resp.get("active") if isinstance(resp, dict) else None
                rec["ok"] = rec["echo_active"] is False
            book(rec)
            (disabled if rec["ok"] else failed).append(
                "%s%s" % (wid, "" if rec["ok"] else " (%s)" % (rec.get("error") or "echo active=%s" % rec.get("echo_active"))))

    lines = ["off at %s; the OFF and its one retry did not stop births. Minutes still arriving: %s."
             % (st["off_at"], ", ".join(hits[:10]) or "none")]
    lines.append("Disabled (pointed at our receiver): %s." % (", ".join(disabled) or "none"))
    if failed:
        lines.append("Tried and failed: %s." % ", ".join(failed))
    lines.append("Left as they are: %s." % (", ".join(left) or "none listed"))
    if blocked:
        lines.append("STOPPED BY THE DAILY SWITCH CEILING before %s." % blocked)
    lines.append("Pre-images of anything disabled are in provenance/off_escalations.jsonl. Check the webhooks in the "
                 "Helius dashboard.")
    pages.append(_page("birthcap-off-escalated-%s" % event, "critical",
                       "Birth cap switch-OFF still failing after its retry — escalated", " ".join(lines)))
    result["action"] = "off-escalated"


def tick(now: datetime | None = None, usage_fn=providers.helius_usage, put=providers.webhook_put,
         get=providers.webhook_get, lister=providers.webhook_list) -> dict:
    now = now or _now()
    st = load_state(STATE, {})
    pages: list[dict] = []
    result = {"checked_at": now.isoformat(), "pages": pages, "action": None}

    stamps = read_new_births(st, now)
    _bucket(st, stamps, now)

    if not os.path.exists(ENABLE_FLAG):
        # ⛔ DISABLED MEANS ON, not "frozen where it was": removing the flag mid-off-window must restore the feed.
        #    Gate on anything but a CONFIRMED ON: every failure leaves `applied` None, never "off" (Langston gate A C-1),
        #    and a fresh state has no `applied` at all — one ON-PUT is the cheapest way to know. It retries each tick
        #    while disabled, under the same hard daily ceiling as the enabled path, with ONE page key per UTC day.
        if st.get("applied") != "on":
            today = now.strftime("%Y-%m-%d")
            plan = st.get("plan")
            hard = birthcap_switch_ceiling(int(plan.get("windows", 0)) if plan else 0) + HARD_MARGIN
            calls = st.setdefault("calls", {})
            try:
                logged = switches_on_day(read_switches(), today)
            except RecordUnreadable:
                logged = 0                                    # the state counter below is the floor
            used = max(logged, int(calls.get(today, 0)))
            if used >= hard:
                pages.append(_page("birthcap-disabled-restore-capped-%s" % today, "critical",
                                   "Birth cap is disabled but could not restore the feed — hard daily ceiling reached",
                                   "%d vendor calls today against a hard ceiling of %d; applied %s. Check the webhook "
                                   "in the Helius dashboard." % (used, hard, st.get("applied"))))
                result["action"] = "disabled-restore-capped"
            else:
                rec = do_switch("on", now, put=put)
                calls[today] = int(calls.get(today, 0)) + 1      # C-2: every vendor call bumps the state counter
                _append(BIRTHCAP_SWITCHES, rec)
                _charge_switch(st, rec, now)
                st["applied"] = "on" if rec.get("ok") else None
                if rec.get("ok"):
                    st["applied_at"] = now.isoformat()
                    result["action"] = "disabled-restored-on"
                else:
                    pages.append(_page("birthcap-disabled-not-restored-%s" % today, "critical",
                                       "Birth cap is disabled but could not restore the feed — retrying each minute",
                                       json.dumps(rec, sort_keys=True)))
                    result["action"] = "disabled-restore-failed"
        else:
            result["action"] = "disabled"
        save_state(STATE, st)
        save_state(RESULT, result)
        return result

    # the plan: computed at switch-on and at each new cycle; a usage read is free
    plan = st.get("plan")
    if plan is None or now >= _ts(plan["cycle_end"]) or st.get("replan"):
        try:
            usage = usage_fn()
            try:
                rate_records = read_switches()
            except RecordUnreadable:
                rate_records = None                           # the backstop still bounds the spend
            launch = trailing_launch_rate(now, rate_records)
            before = (st.get("plan") or {}).get("births_allowance_per_day")
            reason = st.get("replan") if isinstance(st.get("replan"), str) else ("initial" if st.get("plan") is None else "cycle")
            plan = plan_cycle(now, usage, launch, st.get("rpc_rate_per_day", 0.0))
            # ⛔ EVERY REPLAN IS RECORDED WITH ITS REASON AND THE ALLOWANCE BEFORE/AFTER (Langston condition 1): the
            #    feedback path trip -> replan -> new W/phase -> new boundaries -> more partly-on hours is unmeasured.
            st.setdefault("replans", []).append({"at": now.isoformat(), "reason": reason, "allowance_before": before,
                                                 "allowance_after": plan.get("births_allowance_per_day")})
            st["replans"] = st["replans"][-100:]
            st["plan"], st["replan"] = plan, False
            LOG.info("birthcap plan: %s", plan)
            if plan.get("refused"):
                pages.append(_page("birthcap-plan-refused", "critical",
                                   "Birth cap refused its schedule — no timetable; the daily allowance still caps the feed",
                                   plan["refused"]))
        except Exception as exc:                              # noqa: BLE001
            LOG.error("birthcap: could not plan: %s", exc)
            plan = None
    want = desired(now, plan) if plan else "on"

    # the backstop: a day that reaches its allowance stops early and is its own stratum
    today = now.strftime("%Y-%m-%d")
    # ⛔ APPLIED IN EVERY PLAN STATE, always_on and refused included (Langston gate C blocker): those are exactly the
    #    states where nothing else bounds the spend.
    if plan and plan.get("births_allowance_per_day") is not None:
        if st.get("days", {}).get(today, 0) >= float(plan["births_allowance_per_day"]):
            want = "off"
            if st.get("truncated_day") != today:
                st["truncated_day"] = today
                _append(BIRTHCAP_TRUNCATED, {"day": today, "at": now.isoformat(), "births": st.get("days", {}).get(today, 0),
                                             "allowance": plan["births_allowance_per_day"]})

    # the switch record must be readable before anything is switched (r2-5)
    try:
        records = read_switches()
    except RecordUnreadable as exc:
        pages.append(_page("birthcap-record-unreadable", "critical", "Birth cap switch log unreadable — feed forced ON",
                           str(exc)))
        records, want = None, "on"

    applied = st.get("applied")
    ceiling = birthcap_switch_ceiling(int(plan.get("windows", 0)) if plan else 0)
    hard = ceiling + HARD_MARGIN                              # beyond this, NO vendor call of any kind today
    # the log is the count; a state-held counter is its floor, so an unreadable log cannot uncap the calls
    calls = st.setdefault("calls", {})
    for d in sorted(calls)[:-3]:
        del calls[d]
    used = max(switches_on_day(records or [], today), int(calls.get(today, 0)))
    if applied is None and used >= hard:
        pages.append(_page("birthcap-hard-ceiling-%s" % today, "critical",
                           "Birth cap hit its hard daily call ceiling — no further vendor calls today",
                           "%d vendor calls today against a hard ceiling of %d; the applied state is unknown. Check the "
                           "webhook in the Helius dashboard." % (used, hard)))
    elif applied is None:
        # the applied state is lost: ONE GET learns it, and it counts against the breaker
        try:
            obj = get(BIRTHCAP_WEBHOOK_ID)
            applied = "on" if obj.get("active") else "off"
            rec = {"kind": "get", "requested_at": now.isoformat(), "credits": SWITCH_CREDITS, "echo_active": obj.get("active")}
        except Exception as exc:                              # noqa: BLE001
            rec = {"kind": "get", "requested_at": now.isoformat(), "credits": SWITCH_CREDITS, "error": str(exc)[:300]}
        if records is not None:
            _append(BIRTHCAP_SWITCHES, rec)
            records.append(rec)
        _charge_switch(st, rec, now)                          # a GET is charged like a PUT (pre-audit A3)
        calls[today] = int(calls.get(today, 0)) + 1
        st["applied"] = applied

    if want == "off":
        ok, why = handshake_ok()
        if not ok:
            pages.append(_page("birthcap-handshake", "critical", "Birth cap refused to switch OFF — feed left ON", why))
            want = "on"

    if applied != want and applied is not None:
        used = max(switches_on_day(records or [], today), int(calls.get(today, 0)))
        if used >= ceiling and want == "off":
            pages.append(_page("birthcap-breaker-%s" % today, "critical", "Birth cap switch breaker tripped — feed left ON",
                               "%d vendor calls today against a ceiling of %d" % (used, ceiling)))
        elif used >= hard:
            # ⛔ even a switch back ON stops here: a PUT that keeps failing would otherwise spend 100 credits a minute
            pages.append(_page("birthcap-hard-ceiling-%s" % today, "critical",
                               "Birth cap hit its hard daily call ceiling — no further vendor calls today",
                               "%d vendor calls today against a hard ceiling of %d; wanted %s, applied %s. Check the "
                               "webhook in the Helius dashboard." % (used, hard, want.upper(), applied)))
        elif records is None and want == "off":
            pass                                              # already paged; never switch OFF blind
        else:
            if want == "off":
                st["off_rate_per_min"] = rate_per_min_before(st, now)
            else:
                _window_open(st, now, usage_fn, "on", pages)  # snapshot BEFORE the ON switch is charged
            rec = do_switch(want, now, put=put)
            calls[today] = int(calls.get(today, 0)) + 1
            _append(BIRTHCAP_SWITCHES, rec)
            _charge_switch(st, rec, now)
            result["action"] = "switched-%s" % want
            if rec.get("ok"):
                st["applied"], st["applied_at"] = want, now.isoformat()
                # a confirmed switch, either way, ends the previous OFF event: its retry state goes with it
                st.pop("off_retry_at", None)
                st.pop("off_escalated", None)
                if want == "off":
                    st["off_at"] = now.isoformat()
                    if st.get("window"):
                        st["window"]["off_at"] = now.isoformat()
            else:
                pages.append(_page("birthcap-switch-failed-%s" % now.strftime("%Y%m%dT%H%M"), "critical",
                                   "Birth cap switch to %s did not take" % want.upper(), json.dumps(rec, sort_keys=True)))
                st["applied"] = None                          # unknown: the next tick re-learns it (one GET)
                if want == "on":
                    st.pop("window", None)                    # no ON, no window

    # a switch-OFF that "succeeded" but births keep arriving (C-2 (ii))
    if st.get("applied") == "off" and st.get("off_at"):
        off_at = _ts(st["off_at"])
        event = off_at.strftime("%Y%m%dT%H%M%S")              # ⛔ off_at IS the event's identity; a retry never rewrites it
        thr = max(BIRTHCAP_FAILED_OFF_MIN_ROWS, BIRTHCAP_FAILED_OFF_RATE_SHARE * float(st.get("off_rate_per_min", 0)))
        if records is not None:
            # ⛔ "ONCE PER EVENT" IS READ BACK FROM THE LOG (P1-1): a tick killed after its call and before its state
            #    save left the call in the log but not in state; restore it here so the call is never made twice.
            if not st.get("off_retry_at"):
                done = _event_call_at(records, "off-retry", st["off_at"])
                if done:
                    st["off_retry_at"] = done
            if st.get("off_escalated") != st["off_at"] and _event_call_at(records, "off-escalate", st["off_at"]):
                st["off_escalated"] = st["off_at"]
        # after a retry, only births after the RETRY's own grace count: the leak that triggered it is already answered
        since = max(off_at, _ts(st["off_retry_at"])) if st.get("off_retry_at") else off_at
        hits = failed_off_minutes(st, since, now, thr)
        if hits:
            pages.append(_page("birthcap-off-failed-%s" % event, "critical",
                               "Birth cap switch-OFF failed — births still arriving",
                               "off at %s; minutes at or over %.1f rows: %s" % (st["off_at"], thr, ", ".join(hits[:10]))))
            # ⛔ THE WINDOW CARRIES ITS OWN OFF'S LEAK EVIDENCE (Langston gate A P2-1): a replan that switches back ON
            #    inside the quiet-max closes this window `reopened`, not `off-not-quiet`, and the leak must still count.
            w = st.get("window")
            if w and w.get("off_at") == st["off_at"] and not w.get("leak_at"):
                w["leak_at"] = now.isoformat()
            if not st.get("off_retry_at"):
                _off_retry(st, now, put, records, today, calls, ceiling, event, pages, result)
            elif st.get("off_escalated") != st["off_at"]:
                # still leaking after the retry's own grace: escalate, once per event (P3)
                _off_escalate(st, now, put, lister, records, today, calls, ceiling, event, hits, pages, result)

    # the ON-window compare (the divergence page) and the cumulative leg
    if plan is not None:
        try:
            if st.get("applied") == "on" and not st.get("window"):
                _window_open(st, now, usage_fn, "adopt")       # ON with no window (install, restore): start one here
            _window_close_check(st, now, usage_fn, plan, pages)
        except Exception as exc:                              # noqa: BLE001 — a missed compare is logged, not fatal
            LOG.error("birthcap: window compare failed: %s", exc)

    # the vendor's own counter, once per clock hour, against what we can account for (r2-1 (b), Langston answer 4)
    if plan is not None:
        try:
            _hourly_crosscheck(st, now, records or [], usage_fn, pages)
        except Exception as exc:                              # noqa: BLE001 — a missed cross-check is logged, not fatal
            LOG.error("birthcap: hourly cross-check failed: %s", exc)

    st["last_tick"] = now.isoformat()
    save_state(STATE, st)
    save_state(RESULT, result)
    return result


def _hourly_crosscheck(st: dict, now: datetime, records: list[dict], usage_fn, pages: list) -> None:
    """At the first tick of each clock hour: compare the vendor's `webhooks` delta over the previous hour with the
    births the census recorded in it plus the switch credits we spent in it, and the vendor's `rpc` delta with the
    allowance. Ratios only above BIRTHCAP_DIVERGENCE_MIN (an off hour's 0/0 is skipped)."""
    hour = now.strftime("%Y-%m-%dT%H")
    snap = st.get("usage_snap")
    if snap and snap.get("hour") == hour:
        return
    usage = usage_fn()
    # ⛔ SPEND-AHEAD (B-BIRTHCAP-OFF-GUARD P4, OBJ-4) — HERE, ABOVE BOTH GUARDS BELOW, so a missed tick, a mid-hour
    #    snapshot or a restart still runs it. Its own try: a failed check must not cost the hour its snapshot.
    try:
        _spend_ahead_check(st, now, usage, hour)
    except Exception as exc:                                  # noqa: BLE001 — a missed check is logged, retried next hour
        LOG.error("birthcap: spend-ahead check failed: %s", exc)
    cur = {"hour": hour, "at": now.isoformat(), "webhooks": usage["credits"]["webhooks"], "rpc": usage["credits"]["rpc"],
           "cycle": _cycle_of(usage)}
    st["usage_snap"] = cur
    if not snap or snap.get("hour") != (now - timedelta(hours=1)).strftime("%Y-%m-%dT%H"):
        return                                                # need two consecutive hours to align
    # ⛔ THE PREVIOUS SNAPSHOT MUST OPEN ITS HOUR. A snapshot taken mid-hour (the first enabled tick, a restart, a
    #    missed tick) covers only part of the hour while the census and switch sums cover all of it — a false
    #    divergence AND a false replan. Measured at switch-on, 2026-11-16 11:00Z: snap at 10:37:20, vendor +148
    #    against 724 births + 200 switch credits. Skip that hour; the next one is whole.
    snap_at = _ts(snap["at"]) if snap.get("at") else None
    hour_start = (now - timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
    if snap_at is None or (snap_at - hour_start).total_seconds() > BIRTHCAP_SNAP_OPEN_S:
        return
    dv_web = cur["webhooks"] - snap["webhooks"]
    dv_rpc = cur["rpc"] - snap["rpc"]
    prev = snap["hour"]
    births = sum(v for k, v in st.get("minutes", {}).items() if k.startswith(prev))
    switch_cr = sum(int(r.get("credits", 0)) for r in records if str(r.get("requested_at", ""))[:13] == prev)
    expected = births + switch_cr
    base_n = max(dv_web, expected)                            # a frozen vendor counter is tested too (gate C item 3)
    share = round(abs(dv_web - expected) / base_n, 4) if base_n else 0.0
    verdict, paged = ("small" if base_n < BIRTHCAP_DIVERGENCE_MIN else "ok"), False
    reset_test = _reset_test(dv_web, snap.get("cycle"), cur["cycle"])
    reset = reset_test is not None
    if reset:
        # ⛔ THE VENDOR'S COUNTER RESETS AT ITS BILLING-CYCLE BOUNDARY (`providers.helius_usage`: "this project's cycle";
        #    the free cycle turns on the 27th). The two snapshots straddle it, so the delta is not a spend: no replan.
        verdict, share = "reset", 0.0
    elif _backwards(dv_web, snap.get("cycle"), cur["cycle"]):
        # ⛔ THE SAME CYCLE AND A NEGATIVE DELTA IS NOT A RESET (Langston §9e (a)): the counter went BACKWARDS inside a
        #    cycle. A meter fault, not a spend: own key, own title, a replan, and no comparison.
        verdict, share, paged = "backwards", 0.0, True
        _flag_replan(st, "backwards-meter:%s" % prev)
        pages.append(_page("birthcap-vendor-meter-backwards-%s" % prev, "warning",
                           "Birth cap: the vendor's webhook meter went backwards inside a billing cycle",
                           "hour %s: vendor webhooks %+d within cycle %s while the census recorded %d births + %d switch "
                           "credits; the cap cannot read its own spend" % (prev, dv_web, cur["cycle"], births, switch_cr)))
    elif dv_web - switch_cr <= 0 and births >= BIRTHCAP_DIVERGENCE_MIN:
        # ⛔ A DEAD METER IS NOT A BILLING DISAGREEMENT (Langston condition 4): the cap is flying blind. Own key, own title.
        #    "Did not move" means NO MORE THAN THE SWITCHES ALONE EXPLAIN (Langston §9e BLOCKER-1): the vendor bills a
        #    switch at 100 credits into this same counter, so a meter that stopped counting births still moves by the
        #    switch credits. Gated on BIRTHS, not births + switches, so an hour of switches and no births is not frozen.
        verdict, paged = "frozen", True
        _flag_replan(st, "frozen-meter:%s" % prev)
        pages.append(_page("birthcap-vendor-meter-frozen-%s" % prev, "warning", "Birth cap: the vendor's webhook meter did not move",
                           "hour %s: vendor webhooks %+d, no more than the %d switch credits, while the census recorded %d "
                           "births; the cap cannot see its own spend" % (prev, dv_web, switch_cr, births)))
    elif base_n >= BIRTHCAP_DIVERGENCE_MIN and abs(dv_web - expected) / base_n > BIRTHCAP_DIVERGENCE_SHARE:
        # ⛔ REPLAN, DO NOT PAGE (Langston condition 1): the replan re-derives from the vendor meter, the authority, so a noisy
        #    trigger on it is near a no-op; the PAGE moved to the ON-window compare, where the delivery lag cannot land.
        verdict = "divergent"
        _flag_replan(st, "divergence-hour:%s" % prev)
    allow_rpc_hour = float(st.get("rpc_rate_per_day", 0.0)) / 24.0
    # switch credits land in `webhooks`, not `rpc` (live pause: rpc flat at 25,168 across both PUTs, webhooks +~200
    # each); with a zero allowance ANY rpc spend is unplanned (gate C item 4)
    if not reset and dv_rpc > 0 and dv_rpc > 1.25 * allow_rpc_hour + (50 if allow_rpc_hour > 0 else 0):
        _flag_replan(st, "rpc-overrun:%s" % prev)
        paged = True
        pages.append(_page("birthcap-rpc-overrun-%s" % prev, "warning", "Birth cap: RPC spend above its allowance — replanning",
                           "hour %s: vendor rpc +%d against an allowance of %.0f/hour (liquidity carve is 0 under "
                           "AMENDMENT 18, so any rpc spend is unplanned)" % (prev, dv_rpc, allow_rpc_hour)))
    hours = st.setdefault("hours", {})
    hours[prev] = {"vendor_webhooks": dv_web, "vendor_rpc": dv_rpc, "births": births, "switch_credits": switch_cr,
                   "share": share, "verdict": verdict, "paged": paged,
                   "reset_test": reset_test}  # a dirty row with no page != never evaluated (cond. 5)
    for k in sorted(hours)[:-72]:                             # keep three days
        del hours[k]


def _spend_ahead_check(st: dict, now: datetime, usage: dict, hour: str) -> None:
    """Once per UTC day, at its first hourly cross-check: has the vendor meter moved since the plan by more than the
    plan allowed PLUS the plan's own reserve? Then replan from the meter now, not at the next cycle (OBJ-4).

    All in credits. spent = remaining_at_plan - creditsRemaining (the vendor meter, rpc included); expected = (births
    allowance + switching + rpc allowance) per day x days since the plan was made; fire when spent - expected > reserve.
    ⛔ ONCE A DAY, NOT EVERY HOUR (Langston `1579238227125080168`): inside a day the daily backstop makes spend lumpy,
       and an hourly straight-line compare reads that shape as overspend — 88 % of the reserve on clean data from an
       arbitrary baseline; at the day boundary the shape cancels (3.8 %). The price: at the measured meter factor 0.99 a
       November-sized overspend is seen 23 h later (pre-audit §P4).
    ⛔ NOT ACROSS A CYCLE BOUNDARY: a reset is the cycle replan's job, and the two meters are not comparable.
    The day is marked only once a verdict is reached, so a read that throws is retried at the next hour."""
    day = now.strftime("%Y-%m-%d")
    if st.get("spend_check_day") == day:
        return
    plan = st.get("plan") or {}
    cyc = _cycle_of(usage)
    if not cyc or datetime.fromisoformat(cyc).replace(tzinfo=UTC).isoformat() != plan.get("cycle_start"):
        st["spend_check"] = {"day": day, "at": now.isoformat(), "verdict": "other-cycle",
                             "usage_cycle": cyc, "plan_cycle": plan.get("cycle_start")}
        st["spend_check_day"] = day
        return
    elapsed = (now - _ts(plan["planned_at"])).total_seconds() / 86400.0
    spent = float(plan["remaining_at_plan"]) - float(usage["creditsRemaining"])
    per_day = (float(plan["births_allowance_per_day"])
               + float(plan.get("switching_per_day", 0))   # the always_on and refused plans carry none
               + float(plan["rpc_rate_per_day"]))
    expected = per_day * elapsed
    fired = spent - expected > float(plan["reserve"])
    st["spend_check"] = {"day": day, "at": now.isoformat(), "spent": round(spent, 1), "expected": round(expected, 1),
                         "ahead": round(spent - expected, 1), "reserve": plan["reserve"],
                         "elapsed_days": round(elapsed, 4), "verdict": "fired" if fired else "within"}
    st["spend_check_day"] = day
    if fired:
        _flag_replan(st, "spend-ahead:%s" % hour)


def _cycle_of(usage: dict) -> str | None:
    """The billing cycle a usage read belongs to (its start), or None when the read does not carry one."""
    return (usage.get("creditCycle") or {}).get("start")


def _reset_test(delta: int, cycle_then: str | None, cycle_now: str | None) -> str | None:
    """Which test says two usage reads straddle a billing-cycle boundary (so their difference is not a spend), or None.
    "cycle": both reads carry a cycle and they differ — the exact test (a reset after a quiet cycle can still read as a
    small POSITIVE delta). "negative-delta": a read does not carry its cycle (a snapshot taken before the cycle was
    recorded) and the delta is negative — the fallback. Both cycles known and EQUAL with a negative delta is NOT a reset:
    that is `_backwards`. The test that fired is recorded on the row (Langston §9e (a))."""
    if cycle_then and cycle_now:
        return "cycle" if cycle_then != cycle_now else None
    return "negative-delta" if delta < 0 else None


def _backwards(delta: int, cycle_then: str | None, cycle_now: str | None) -> bool:
    """The counter went backwards INSIDE one billing cycle: both reads carry the same cycle and the delta is negative."""
    return bool(cycle_then and cycle_now and cycle_then == cycle_now and delta < 0)


def _flag_replan(st: dict, reason: str) -> None:
    """Ask for a replan, KEEPING any reason already pending: two triggers in one tick (a frozen meter and an RPC overrun)
    are joined with "+" rather than the second overwriting the first. A legacy `True` reads as "manual"."""
    prev = st.get("replan")
    if prev is True:
        prev = "manual"
    if not isinstance(prev, str) or not prev:
        st["replan"] = reason
    elif reason not in prev.split("+"):
        st["replan"] = prev + "+" + reason


def _charge_switch(st: dict, rec: dict, now: datetime) -> None:
    """Charge one vendor call that billed credits: the budget ledger AND the running counter the ON window pairs
    against the vendor meter (§9e Part B). One place, so a charged call can never reach one and miss the other."""
    cr = int(rec.get("credits", 0))
    if cr:
        budget.record_pending("switch", 1, now)
        st["switch_charged"] = int(st.get("switch_charged", 0)) + cr


def _window_open(st: dict, now: datetime, usage_fn, reason: str, pages: list | None = None) -> None:
    """Start an ON window at a vendor snapshot. A window still waiting for its quiet minute after its OFF (a replan that
    switched straight back ON) is compared first, against this same snapshot, so no window is lost. A failed usage read
    starts no window (nothing to compare against). The window keeps the switch-credit counter as it stood at the snapshot
    (`sw`): every charge after this line is in both the meter delta and the counter delta, whatever its timestamp."""
    try:
        usage = usage_fn()
        web = int(usage["credits"]["webhooks"])
    except Exception as exc:                                  # noqa: BLE001
        LOG.error("birthcap: no usage snapshot, this ON window will not be compared: %s", exc)
        st.pop("window", None)
        return
    cycle = _cycle_of(usage)
    prev = st.get("window")
    if prev and prev.get("off_at") and pages is not None:
        _window_compare(st, prev, now, web, cycle, "reopened", pages)
    st["window"] = {"opened_at": now.isoformat(), "web": web, "cycle": cycle, "reason": reason,
                    "sw": int(st.get("switch_charged", 0)),
                    "from_min": (now + timedelta(minutes=1)).strftime("%Y-%m-%dT%H:%M") if prev and prev.get("off_at") else None}


def _window_bound_s(plan: dict) -> float:
    """How long a window may stay open with no OFF boundary (always_on, a breaker-forced ON, a refused plan) before it is
    cut and compared: two blocks of the plan, never a wall-clock constant (Langston condition 2 — at W_MIN a block is 6 h,
    and a 3-empty-hour gap sits inside the normal envelope). An always-on or refused plan has no blocks of its own — a
    block_s it still carries is the one it was computed from, not a boundary it switches on — so it takes the W_MIN block."""
    if plan.get("always_on") or plan.get("refused"):
        block = 86400.0 / BIRTHCAP_W_MIN
    else:
        block = plan.get("block_s") or (86400.0 / BIRTHCAP_W_MIN)
    return 2.0 * float(block)


def _quiet_minute(st: dict, since: datetime, now: datetime) -> bool:
    """A FULL minute with no births has passed since `since` or since the last minute after `since` that held births,
    and the minute in progress holds none. (Births in `since`'s own minute are taken as before it: minute buckets.)"""
    mins = st.get("minutes", {})
    m0 = since.replace(second=0, microsecond=0)
    last, m = None, m0 + timedelta(minutes=1)
    while m <= now:
        if mins.get(m.strftime("%Y-%m-%dT%H:%M"), 0):
            last = m
        m += timedelta(minutes=1)
    start = since if last is None else last + timedelta(minutes=1)
    first_full = start if (start.second == 0 and start.microsecond == 0) else start.replace(second=0, microsecond=0) + timedelta(minutes=1)
    return first_full + timedelta(minutes=1) <= now


def _window_close_check(st: dict, now: datetime, usage_fn, plan: dict, pages: list) -> None:
    """Close and compare the ON window: after its OFF once the census has been quiet for a full minute (or
    BIRTHCAP_WINDOW_QUIET_MAX_S after it), or, with no OFF, once it outlives two plan blocks — then a new window
    continues from the same snapshot."""
    w = st.get("window")
    if not w:
        return
    opened = _ts(w["opened_at"])
    if w.get("off_at"):
        off = _ts(w["off_at"])
        if now < off + timedelta(seconds=BIRTHCAP_OFF_PROOF_S):
            return
        quiet = _quiet_minute(st, off + timedelta(seconds=BIRTHCAP_OFF_GRACE_S), now)
        if not quiet and now < off + timedelta(seconds=BIRTHCAP_WINDOW_QUIET_MAX_S):
            return
        end_reason, reopen = ("off" if quiet else "off-not-quiet"), False
    else:
        if (now - opened).total_seconds() < _window_bound_s(plan):
            return
        end_reason, reopen = "cut", True
    try:
        usage = usage_fn()
        web_now = int(usage["credits"]["webhooks"])
    except Exception as exc:                                  # noqa: BLE001 — retried next tick
        LOG.error("birthcap: window close deferred, no usage snapshot: %s", exc)
        return
    cycle_now = _cycle_of(usage)
    _window_compare(st, w, now, web_now, cycle_now, end_reason, pages)
    if reopen:
        st["window"] = {"opened_at": now.isoformat(), "web": web_now, "cycle": cycle_now, "reason": "cut",
                        "sw": int(st.get("switch_charged", 0)),
                        "from_min": (now + timedelta(minutes=1)).strftime("%Y-%m-%dT%H:%M")}
    else:
        st.pop("window", None)


def _window_compare(st: dict, w: dict, now: datetime, web_now: int, cycle_now: str | None, end_reason: str,
                    pages: list) -> None:
    """The compare itself: the vendor's webhook delta over the window against the census births in it (minutes from
    `from_min`, or the ON minute, up to and including this one) plus the switch credits charged between the two meter
    reads. Those are paired by CODE ORDER (the counter at each read), never by `requested_at`: a GET or PUT in the tick
    that takes a read carries that read's own timestamp, so a time filter puts it on the wrong side (§9e Part B, the
    compare-instant case Langston named)."""
    opened = _ts(w["opened_at"])
    lo, hi = (w.get("from_min") or opened.strftime("%Y-%m-%dT%H:%M")), now.strftime("%Y-%m-%dT%H:%M")
    births = sum(v for k, v in st.get("minutes", {}).items() if lo <= k <= hi)
    paired = "sw" in w                                       # False only for a window opened before the counter existed
    switch_cr = int(st.get("switch_charged", 0)) - int(w["sw"]) if paired else 0
    expected = births + switch_cr
    dv = web_now - int(w["web"])
    base = max(dv, expected)
    row = {"opened_at": w["opened_at"], "closed_at": now.isoformat(), "end": end_reason, "open_reason": w.get("reason"),
           "vendor_webhooks": dv, "births": births, "switch_credits": switch_cr if paired else None,
           "share": round(abs(dv - expected) / base, 4) if base else 0.0, "verdict": "small", "paged": False}
    key = opened.strftime("%Y%m%dT%H%M%S")
    # ⛔ A NEVER-QUIET OFF WINDOW IS NOT OK, WHATEVER IT BILLED (B-BIRTHCAP-OFF-GUARD OBJ-2, Langston Step-2 condition 2):
    #    set BEFORE the verdict branches and orthogonal to them. `verdict` keeps its billing meaning — a leak is billed
    #    correctly, so on billing alone it reads `ok`, and below the 200-credit base it never leaves `small`; a verdict
    #    fix would therefore miss the small window. No page here: the OFF event already pages under P1's key.
    #    A window whose OFF the leak detector caught (`leak_at`, set in the tick's leak branch) is flagged whatever its
    #    close: a `reopened` close of a confirmed-leaking OFF is the case the end reason alone misses (gate A P2-1).
    row["not_quiet"] = end_reason == "off-not-quiet" or bool(w.get("leak_at"))
    if w.get("leak_at"):
        row["leak_at"] = w["leak_at"]
    row["reset_test"] = _reset_test(dv, w.get("cycle"), cycle_now)
    if not paired:
        # ⛔ A WINDOW OPENED BEFORE THE SWITCH-CREDIT COUNTER EXISTED (the install of §9e Part B lands mid-window): its
        #    switch credits cannot be paired, so it is recorded UNPAIRED, never paged, never a replan, and kept out of the
        #    cumulative leg like a reset. One window at most, once; every window after it carries `sw`.
        row["verdict"], row["share"] = "unpaired", 0.0
    elif row["reset_test"]:
        # ⛔ A CYCLE RESET INSIDE THE WINDOW (the counter is per billing cycle): the window cannot be compared. Recorded,
        #    never paged, never a replan, and kept OUT of the cumulative leg below — its huge negative would otherwise
        #    cancel every overbilled window for the next 72 h.
        row["verdict"], row["share"] = "reset", 0.0
    elif _backwards(dv, w.get("cycle"), cycle_now):
        # ⛔ BACKWARDS INSIDE ONE CYCLE (Langston §9e (a)): paged, no replan (the hourly arm replans, as for frozen).
        row["verdict"], row["share"], row["paged"] = "backwards", 0.0, True
        pages.append(_page("birthcap-vendor-meter-backwards-window-%s" % key, "warning",
                           "Birth cap: the vendor's webhook meter went backwards inside a billing cycle",
                           "ON window %s -> %s (%s): vendor webhooks %+d within cycle %s while the census recorded %d births "
                           "+ %d switch credits" % (w["opened_at"], now.isoformat(), end_reason, dv, cycle_now, births,
                                                    switch_cr)))
    elif dv - switch_cr <= 0 and births >= BIRTHCAP_DIVERGENCE_MIN:
        # ⛔ "DID NOT MOVE" = NO MORE THAN THE SWITCHES ALONE EXPLAIN (Langston §9e BLOCKER-1); gated on births.
        row["verdict"], row["paged"] = "frozen", True
        pages.append(_page("birthcap-vendor-meter-frozen-window-%s" % key, "warning",
                           "Birth cap: the vendor's webhook meter did not move",
                           "ON window %s -> %s (%s): vendor webhooks %+d, no more than the %d switch credits, while the "
                           "census recorded %d births" % (w["opened_at"], now.isoformat(), end_reason, dv, switch_cr, births)))
    elif base >= BIRTHCAP_DIVERGENCE_MIN:
        row["verdict"] = "ok"
        if abs(dv - expected) / base > BIRTHCAP_DIVERGENCE_SHARE:
            row["verdict"], row["paged"] = "divergent", True
            _flag_replan(st, "divergence-window:%s" % key)
            pages.append(_page("birthcap-divergence-%s" % key, "warning",
                               "Birth cap: vendor webhook spend disagrees with the census",
                               "ON window %s -> %s (%s): vendor webhooks +%d, census births %d + switch credits %d = %d"
                               % (w["opened_at"], now.isoformat(), end_reason, dv, births, switch_cr, expected)))
    cutoff = now - timedelta(seconds=BIRTHCAP_WINDOWS_KEEP_S)
    kept = [r for r in st.get("windows_checked", []) if _ts(r["closed_at"]) >= cutoff] + [row]
    st["windows_checked"] = kept
    # ⛔ THE CUMULATIVE LEG (Langston condition 3): one-sided, the money direction — the vendor billing MORE than the
    #    census counts, summed over the kept windows. This is what makes not paging a single hour safe.
    # ⛔ A METER FAULT IS EXCLUDED LIKE A RESET AND COUNTED ASIDE (Langston §9e RIDER-1): a frozen window's census-only
    #    births, or a backwards window's negative delta, would otherwise bias the 72 h sum the cumulative leg rests on.
    # ★ A NOT-QUIET WINDOW STAYS IN `summed` (OBJ-2, decision recorded in the pre-audit P2): its leak is billed
    #    correctly, so it is neutral to the vendor/census ratio; excluding it would hide real spend from this leg. It is
    #    COUNTED below so `--status` shows it even after the row scrolls out of the window tail.
    summed = [r for r in kept if r.get("verdict") not in ("reset", "frozen", "backwards", "unpaired")]
    cv = sum(r["vendor_webhooks"] for r in summed)
    ce = sum(r["births"] + r["switch_credits"] for r in summed)
    st["cumulative"] = {"at": now.isoformat(), "vendor": cv, "census": ce, "windows": len(summed),
                        "reset_windows": sum(1 for r in kept if r.get("verdict") == "reset"),
                        "unpaired_windows": sum(1 for r in kept if r.get("verdict") == "unpaired"),
                        "meter_fault_windows": sum(1 for r in kept if r.get("verdict") in ("frozen", "backwards")),
                        # ⛔ TWO DENOMINATORS (gate A P2-2): `windows` counts `summed` (comparable windows only);
                        #    `not_quiet_windows` counts over EVERY kept window, whose count is `kept_windows`. Never
                        #    form not_quiet_windows / windows.
                        "not_quiet_windows": sum(1 for r in kept if r.get("not_quiet")),
                        "kept_windows": len(kept)}
    if ce >= BIRTHCAP_CUMULATIVE_MIN and (cv - ce) / ce > BIRTHCAP_CUMULATIVE_OVER_SHARE:
        pages.append(_page("birthcap-cumulative-overbill-%s" % now.strftime("%Y-%m-%d"), "critical",
                           "Birth cap: the vendor has billed more than the census over the last 72 h",
                           "%d windows: vendor webhooks %d against census births + switch credits %d (+%.1f %%); credits "
                           "drain faster than the plan assumes" % (len(summed), cv, ce, 100.0 * (cv - ce) / ce)))


def on_fraction(records: list[dict], day_start: datetime) -> float:
    """The measured share of one UTC day the feed was ON, from the confirmed switches (a day with none is all ON)."""
    day_end = day_start + timedelta(days=1)
    state, t, on_s = "on", day_start, 0.0
    for r in records:
        if r.get("kind") != "put" or not r.get("ok"):
            continue
        ts = _ts(r["requested_at"])
        if ts >= day_end:
            break
        if ts > t:
            on_s += (ts - t).total_seconds() if state == "on" else 0.0
            t = ts
        state = r.get("requested", state)
    on_s += (day_end - t).total_seconds() if state == "on" else 0.0
    return on_s / 86400.0


def on_spans(records: list[dict]) -> list[tuple[datetime | None, datetime | None]]:
    """The spans in which a delivered birth counts toward the launch rate (B-BIRTHCAP-OFF-GUARD P5), from the same
    confirmed switches `on_fraction` reads: ON from each confirmed off->on, to BIRTHCAP_OFF_GRACE_S after each
    confirmed on->off (the vendor's in-flight deliveries; the same grace the leak detector gives). An off->off re-PUT
    (the P1 retry) does not move the end — the grace belongs to the transition, not to every PUT. `None` = unbounded.
    A log with no confirmed switch is one unbounded span: all ON, as `on_fraction` reads it."""
    spans, state, start = [], "on", None
    for r in records:
        if r.get("kind") != "put" or not r.get("ok"):
            continue
        target = r.get("requested", state)
        ts = _ts(r["requested_at"])
        if state == "on" and target == "off":
            spans.append((start, ts + timedelta(seconds=BIRTHCAP_OFF_GRACE_S)))
        elif state == "off" and target == "on":
            start = ts
        state = target
    if state == "on":
        spans.append((start, None))
    return spans


def _in_spans(t: datetime, spans: list[tuple[datetime | None, datetime | None]]) -> bool:
    return any((a is None or t >= a) and (b is None or t < b) for a, b in spans)


def trailing_launch_rate(now: datetime, records: list[dict] | None = None) -> float:
    """LAUNCHES per day over the last TRAILING_DAYS complete UTC days: each day's births delivered while the feed was
    ON divided by that day's measured ON fraction (Langston gate C blocker). Delivered rows alone are censored by the
    cap itself — they converge on the allowance, which would make the next plan always-on. A day ON under 5 % of the
    time is skipped; with no readable switch log every row counts and every day counts as fully ON (an under-estimate;
    the daily backstop still bounds the spend).
    B-BIRTHCAP-OFF-GUARD P5: only births whose `first_seen_at` falls in an ON span count (`on_spans`). A leak through a
    confirmed OFF is delivered in OFF time; counting it against the ON fraction inflated the rate by the leak, so the
    next plan under-sized the allowance. A row whose `first_seen_at` is missing or unparseable is COUNTED: an over-
    count raises the rate, which shrinks the next plan's ON time — the spend-safe direction."""
    spans = on_spans(records) if records is not None else None
    rates = []
    for i in range(1, TRAILING_DAYS + 1):
        day = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        path = f"{BIRTHS_DIR}/{day.strftime('%Y-%m-%d')}.jsonl"
        if os.path.exists(path):
            rows = 0
            with open(path, "rb") as fh:
                for raw in fh:
                    if spans is None:
                        rows += 1
                        continue
                    try:
                        counted = _in_spans(_ts(json.loads(raw)["first_seen_at"]), spans)
                    except (ValueError, KeyError, TypeError, AttributeError):
                        counted = True                          # unreadable: counted (spend-safe, see above)
                    rows += counted
            frac = on_fraction(records, day) if records is not None else 1.0
            if frac >= 0.05:
                rates.append(rows / frac)
    return sum(rates) / len(rates) if rates else float(EXPECTED_LAUNCHES_PER_DAY)


def _page(key: str, severity: str, title: str, body: str) -> dict:
    return {"dedupe_key": key, "severity": severity, "title": title,
            "body": body + "\n\nOwner: Infra Claude (CC-INFRA). Source: token-watch/birthcap.py "
                           "(B-TOKEN-WATCH-BIRTH-CAP). Resolve with evidence, never ack."}


def main(argv: list[str]) -> int:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if argv[1:] == ["--tick"]:
        r = tick()
        LOG.info("birthcap tick: %s", {k: r[k] for k in ("action",)} | {"pages": len(r["pages"])})
        return 0
    if argv[1:] == ["--status"]:
        # ⛔ READ THE FILE DIRECTLY AND REFUSE ON FAILURE: `load_state` returns its default when `os.path.exists` is
        #    False, and that is ALSO False when the state directory cannot be traversed — so an unreadable state printed
        #    `null` as if no plan existed. Plan + cumulative + the last replans, hour rows and windows (Langston §9e RIDER-2).
        path = state_path(STATE)
        try:
            with open(path, "r", encoding="utf-8") as fh:
                st = json.load(fh)
        except (OSError, ValueError) as exc:
            print("birthcap --status: cannot read %s: %s" % (path, exc), file=sys.stderr)
            return 1
        hours = st.get("hours", {})
        print(json.dumps({"plan": st.get("plan"), "cumulative": st.get("cumulative"), "pending_replan": st.get("replan"),
                          "replans": st.get("replans", [])[-STATUS_TAIL:],
                          "hours": {k: hours[k] for k in sorted(hours)[-STATUS_TAIL:]},
                          "windows": st.get("windows_checked", [])[-STATUS_TAIL:]}, indent=1, sort_keys=True))
        return 0
    if argv[1:] == ["--replan"]:
        st = load_state(STATE, {})
        _flag_replan(st, "manual")                            # recorded as "manual", not "cycle" (Langston §9e (c))
        save_state(STATE, st)
        return 0
    print("usage: birthcap.py --tick | --status | --replan", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
