"""
token-watch — B-TOKEN-WATCH-BIRTH-CAP (KD-90): the birth cap controller and the dead-man's planned-silence reader.

Every controller case goes through the PRODUCTION entry point `birthcap.tick`, with only the three vendor calls
(usage, PUT, GET) replaced by fakes; the census, the switch log, the ledger journal and the state are real files on a
scratch store. The liveness cases go through `liveness.check`, the dead-man's own entry point.

Run:  python tests/test_birthcap.py        (exit 0 = every check passed)
"""

import json
import re
import os
import shutil
import sys
import tempfile
from datetime import datetime, timedelta, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = tempfile.mkdtemp(prefix="token-watch-birthcap-", dir=os.path.expanduser("~"))
os.environ["TOKEN_WATCH_ROOT"] = ROOT
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import config  # noqa: E402
import store  # noqa: E402
import liveness  # noqa: E402
import birthcap  # noqa: E402
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ops"))
import birthcap_mint  # noqa: E402  (the mint moved to ops/ by #1269)

UTC = timezone.utc
NL = chr(10)
PASS = FAIL = 0


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


def reset():
    for d in ("state", "births", "provenance"):
        shutil.rmtree(os.path.join(ROOT, d), ignore_errors=True)
        os.makedirs(os.path.join(ROOT, d), exist_ok=True)
    open(config.BIRTHCAP_SWITCHES, "w").close()


def enable(on=True):
    if on:
        open(birthcap.ENABLE_FLAG, "w").close()
    elif os.path.exists(birthcap.ENABLE_FLAG):
        os.remove(birthcap.ENABLE_FLAG)


def add_births(times):
    by_day = {}
    for t in times:
        by_day.setdefault(t.strftime("%Y-%m-%d"), []).append(t)
    for day, ts in by_day.items():
        with open(os.path.join(config.BIRTHS_DIR, day + ".jsonl"), "a", encoding="utf-8") as fh:
            for t in ts:
                fh.write(json.dumps({"mint": "m%s" % t.timestamp(), "first_seen_at": t.isoformat()}) + NL)


def switches():
    with open(config.BIRTHCAP_SWITCHES, encoding="utf-8") as fh:
        return [json.loads(l) for l in fh if l.strip()]


class Vendor:
    """Fakes for the three vendor calls. `active` is the webhook's stored state."""
    def __init__(self, active=True, remaining=1_000_000, cycle=("2026-11-27", "2026-12-27"), echo_ok=True,
                 extra_webhooks=None, list_shape="list", list_error=None, extra_echo_ok=True, extra_raw=None):
        self.active, self.remaining, self.cycle, self.echo_ok = active, remaining, cycle, echo_ok
        self.puts, self.gets, self.usage_calls = [], 0, 0
        # P3: the key's OTHER webhooks, the list call, and every PUT made to one of them
        self.extra = {w["webhookID"]: dict(w) for w in (extra_webhooks or [])}
        self.list_shape, self.list_error, self.extra_echo_ok = list_shape, list_error, extra_echo_ok
        self.extra_raw = [dict(w) for w in (extra_raw or [])]   # listed only: no usable webhookID to key them by
        self.lists, self.extra_puts, self.preimage_first = 0, [], {}
        self.webhooks, self.rpc = 0, 0
        self.put_credits = 0                           # credits each PUT adds to the webhook meter

    def usage(self):
        self.usage_calls += 1
        return {"creditsRemaining": self.remaining, "creditCycle": {"start": self.cycle[0], "end": self.cycle[1]},
                "credits": {"webhooks": self.webhooks, "rpc": self.rpc}}

    def put(self, wid, body):
        if wid in self.extra:
            # was this webhook's pre-image already in provenance when the call was made? (record BEFORE the call)
            pth = config.BIRTHCAP_ESCALATIONS
            self.preimage_first[wid] = os.path.exists(pth) and any(
                json.loads(l).get("webhook_id") == wid for l in open(pth, encoding="utf-8") if l.strip())
            self.extra_puts.append((wid, dict(body)))
            self.webhooks += self.put_credits
            if self.extra_echo_ok:
                self.extra[wid]["active"] = body["active"]
            return dict(self.extra[wid])
        self.puts.append(body)
        self.webhooks += self.put_credits
        if self.echo_ok:
            self.active = body["active"]
        return {"active": self.active, "authHeader": "set", "webhookURL": body["webhookURL"],
                "disabledAt": None if self.active else "x"}

    def get(self, wid):
        self.gets += 1
        return {"active": self.active}

    def list(self):
        self.lists += 1
        if self.list_error is not None:
            raise self.list_error
        ours = dict(config.BIRTHCAP_WEBHOOK_BODY, webhookID=config.BIRTHCAP_WEBHOOK_ID, active=self.active,
                    authHeader="Bearer s3cret", wallet="Wours")
        items = [ours] + [dict(w) for w in self.extra.values()] + [dict(w) for w in self.extra_raw]
        return {"list": items, "dict": {"webhooks": items}, "junk": {"error": "not a list"}}[self.list_shape]


def tick(v, now):
    return birthcap.tick(now=now, usage_fn=v.usage, put=v.put, get=v.get, lister=v.list)


print("== 1. plan_cycle: the arithmetic, both cycle shapes, and the refusals")
T0 = datetime(2026, 11, 27, 0, 0, 30, tzinfo=UTC)
full = birthcap.plan_cycle(T0, {"creditsRemaining": 1_000_000, "creditCycle": {"start": "2026-11-27", "end": "2026-12-27"}},
                           39_611, 0.0)
check("full cycle: 12 windows", full.get("windows") == 12, full)
check("full cycle: allowance clamped to the births reserve's daily ceiling (29,600)",
      full.get("births_allowance_per_day") == config.BIRTHCAP_MAX_BIRTHS_PER_DAY, full)
check("full cycle: on-window > LIVENESS_GAP_SECONDS", full.get("on_s", 0) > config.LIVENESS_GAP_SECONDS, full)
TT = datetime(2026, 11, 17, 12, 0, tzinfo=UTC)
tail = birthcap.plan_cycle(TT, {"creditsRemaining": 100_000, "creditCycle": {"start": "2026-10-27", "end": "2026-11-27"}},
                           39_611, 0.0)
check("tail: the floor of 4 windows", tail.get("windows") == 4, tail)
check("tail: duty ~0.22", 0.2 < tail.get("duty", 0) < 0.25, tail)
tiny = birthcap.plan_cycle(TT, {"creditsRemaining": 9_000, "creditCycle": {"start": "2026-10-27", "end": "2026-11-27"}},
                           39_611, 0.0)
check("tiny allowance: REFUSED (a failed switch-ON would be invisible)", bool(tiny.get("refused")), tiny)
# an allowance that yields a POSITIVE but too-short on-window at every window count down to 1 (2 windows: ~109 s;
# 1 window: ~654 s) must still be refused, not accepted because the window is merely positive
thin = birthcap.plan_cycle(TT, {"creditsRemaining": 12_672, "creditCycle": {"start": "2026-10-27", "end": "2026-11-27"}},
                           39_611, 0.0)
check("a positive on-window at or under LIVENESS_GAP_SECONDS is REFUSED, not accepted", bool(thin.get("refused")), thin)
check("a refused plan wants the feed ON", birthcap.desired(TT, tiny) == "on")
rich = birthcap.plan_cycle(TT, {"creditsRemaining": 1_000_000, "creditCycle": {"start": "2026-10-27", "end": "2026-11-27"}},
                           1_000, 0.0)
check("allowance above the launch rate: always ON", rich.get("always_on") is True, rich)

print("== 2. desired: time-scheduled, the measured on-time fraction is the duty, the phase rotates daily")
on = sum(1 for m in range(0, 1440) if birthcap.desired(T0 + timedelta(minutes=m), full) == "on")
check("over one day the on-minutes match the duty (+-1%)", abs(on / 1440 - full["duty"]) < 0.01, (on, full["duty"]))
day0 = [birthcap.desired(T0 + timedelta(minutes=m), full) for m in range(0, 120)]
day1 = [birthcap.desired(T0 + timedelta(days=1, minutes=m), full) for m in range(0, 120)]
check("the phase differs between consecutive days", day0 != day1)

print("== 3. tick: disabled, first tick, a switch OFF and ON, the echo")
reset()
v = Vendor()
r = tick(v, T0)
check("disabled, fresh state: ONE ON-PUT confirms the feed (no GET, no usage read)",
      r["action"] == "disabled-restored-on" and len(v.puts) == 1 and v.puts[0]["active"] is True and v.gets == 0
      and v.usage_calls == 0, r)
r = tick(v, T0 + timedelta(minutes=1))
check("disabled with ON confirmed: no vendor call at all", r["action"] == "disabled" and len(v.puts) == 1 and v.gets == 0, r)
reset()
v = Vendor()
enable()
store.save_state(birthcap.STATE, dict(store.load_state(birthcap.STATE, {}), plan=full))
off_time = next(T0 + timedelta(minutes=m) for m in range(1, 1440) if birthcap.desired(T0 + timedelta(minutes=m), full) == "off")
r = tick(v, off_time)
check("first enabled tick learns the applied state with ONE GET, logged and charged", v.gets == 1 and switches()[0]["kind"] == "get", switches())
check("then switches OFF with a full-body PUT", v.puts and v.puts[-1]["active"] is False and v.puts[-1]["webhookURL"], v.puts)
check("the PUT body carries NO authHeader (the controller never holds the secret)", "authHeader" not in v.puts[-1])
check("the switch record is ok and charged", switches()[-1]["ok"] is True and switches()[-1]["credits"] == 100, switches()[-1])
st = store.load_state(birthcap.STATE, {})
check("applied state is off", st.get("applied") == "off", st)
on_time = next(off_time + timedelta(minutes=m) for m in range(1, 1440) if birthcap.desired(off_time + timedelta(minutes=m), full) == "on")
r = tick(v, on_time)
check("switches back ON at the next on-window", v.active is True and switches()[-1]["requested"] == "on", switches()[-1])
journal = open(os.path.join(config.STATE_DIR, "spend-journal-%s.jsonl" % on_time.strftime("%Y-%m"))).read()
check("every vendor call is charged to the ledger journal as `switch`", journal.count('"kind": "switch"') == 3, journal)

print("== 4. an echo that does not confirm the switch pages and forgets the applied state")
reset(); enable(); v = Vendor(echo_ok=False)
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
r = tick(v, off_time)
check("a mismatched echo pages", any(p["dedupe_key"].startswith("birthcap-switch-failed") for p in r["pages"]), r["pages"])
check("and the applied state is unknown (re-learned next tick)", store.load_state(birthcap.STATE, {}).get("applied") is None)

print("== 5. fail closed to ON: unreadable record, missing handshake, the breaker")
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
os.remove(config.BIRTHCAP_SWITCHES)
r = tick(v, off_time)
check("switch log absent: no OFF switch, critical page", not v.puts and any(p["dedupe_key"] == "birthcap-record-unreadable" for p in r["pages"]), r)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "off", "plan": full, "off_at": off_time.isoformat()})
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write("{not json" + NL)
r = tick(v, off_time + timedelta(minutes=1))
check("switch log unparseable while OFF: forced back ON", v.puts and v.puts[-1]["active"] is True, v.puts)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
saved = liveness.PLANNED_OFF_READER
liveness.PLANNED_OFF_READER = False
r = tick(v, off_time)
liveness.PLANNED_OFF_READER = saved
check("no planned-off reader in liveness: no OFF switch, page", not v.puts and any(p["dedupe_key"] == "birthcap-handshake" for p in r["pages"]), r)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    for i in range(config.birthcap_switch_ceiling(12)):
        fh.write(json.dumps({"kind": "put", "requested_at": off_time.replace(hour=0, minute=1).isoformat(), "ok": True}) + NL)
r = tick(v, off_time)
check("breaker at the ceiling: no OFF switch, page", not v.puts and any(p["dedupe_key"].startswith("birthcap-breaker") for p in r["pages"]), r)

reset(); enable(); v = Vendor(active=False, echo_ok=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
on_t2 = next(T0 + timedelta(minutes=m) for m in range(0, 1440) if birthcap.desired(T0 + timedelta(minutes=m), full) == "on")
for i in range(80):                                           # an ON-PUT that never takes, once a minute
    tick(v, on_t2 + timedelta(seconds=30 * i))
hard = config.birthcap_switch_ceiling(12) + birthcap.HARD_MARGIN
calls = sum(1 for r in switches() if r.get("kind") in ("put", "get"))
check("a switch that keeps failing stops at the HARD daily ceiling (no runaway at 100 credits a minute)",
      calls <= hard and len(v.puts) + v.gets <= hard, (calls, len(v.puts), v.gets, hard))

reset(); enable(); v = Vendor(active=False, echo_ok=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
open(config.BIRTHCAP_SWITCHES, "a").write("not json" + chr(10))  # stays unparseable after appends: only the state counter caps
for i in range(80):
    tick(v, on_t2 + timedelta(seconds=30 * i))
check("with the switch log unreadable, the state counter still holds the hard ceiling",
      len(v.puts) + v.gets <= hard, (len(v.puts), v.gets, hard))

for name, pl in (("full", full), ("tail", tail)):            # r2-5: the breaker's headroom across the UTC-day phase jump
    w = int(pl["windows"]); start = birthcap._ts(pl["cycle_start"]); worst = 0
    prev = birthcap.desired(start - timedelta(minutes=1), pl)
    for d in range(10):
        n = 0
        for m in range(1440):
            cur = birthcap.desired(start + timedelta(days=d, minutes=m), pl)
            n += cur != prev
            prev = cur
        worst = max(worst, n)
    check("%s plan: scheduled switches per UTC day, phase jump at midnight included, stay under the breaker" % name,
          worst <= 2 * w + 1 < config.birthcap_switch_ceiling(w), (worst, w, config.birthcap_switch_ceiling(w)))

print("== 6. a switch-OFF that succeeded at the API but births keep arriving")
reset(); enable(); v = Vendor(active=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full, "off_at": off_time.isoformat(), "off_rate_per_min": 24})
add_births([off_time + timedelta(seconds=30 + i) for i in range(5)])                    # inside the grace: ignored
add_births([off_time + timedelta(minutes=3, seconds=i) for i in range(10)])              # 10 rows in one minute after
r = tick(v, off_time + timedelta(minutes=5))
check("rows over max(4, 0.25 x 24) in a minute after the grace page", any(p["dedupe_key"].startswith("birthcap-off-failed") for p in r["pages"]), r["pages"])
reset(); enable(); v = Vendor(active=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full, "off_at": off_time.isoformat(), "off_rate_per_min": 24})
add_births([off_time + timedelta(seconds=10 + i * 3) for i in range(15)])                # a dense in-flight tail (<60 s)
r = tick(v, off_time + timedelta(minutes=5))
check("an in-flight tail inside the grace does not page", not any(p["dedupe_key"].startswith("birthcap-off-failed") for p in r["pages"]), r["pages"])

print("== 6b. B-BIRTHCAP-OFF-GUARD P1: ONE forced re-PUT of the OFF body per OFF event (OBJ-1)")
EVENT = off_time.strftime("%Y%m%dT%H%M%S")
DAY = off_time.strftime("%Y-%m-%d")
check("precondition: the plan still wants OFF through every tick of this section",
      all(birthcap.desired(off_time + timedelta(minutes=m), full) == "off" for m in range(0, 14)))


def leak_state(**extra):
    reset(); enable()
    st0 = {"applied": "off", "plan": full, "off_at": off_time.isoformat(), "off_rate_per_min": 24}
    st0.update(extra)
    store.save_state(birthcap.STATE, st0)


def keys(r):
    return [p["dedupe_key"] for p in r["pages"]]


leak_state(); v = Vendor(active=False)
add_births([off_time + timedelta(minutes=3, seconds=i) for i in range(10)])               # a leak after the grace
r = tick(v, off_time + timedelta(minutes=5))
st = store.load_state(birthcap.STATE, {})
recs = switches()
check("a leak after the grace: exactly ONE more OFF PUT, full body, no GET",
      len(v.puts) == 1 and v.puts[0]["active"] is False and v.puts[0]["webhookURL"] and v.gets == 0
      and r["action"] == "off-retry", (v.puts, v.gets, r["action"]))
check("the retry is recorded as `off-retry`, OFF, and priced like any switch",
      len(recs) == 1 and recs[0].get("reason") == "off-retry" and recs[0]["requested"] == "off"
      and recs[0]["kind"] == "put" and recs[0]["ok"] is True and recs[0]["credits"] == 100, recs)
_jp6b = os.path.join(config.STATE_DIR, "spend-journal-%s.jsonl" % off_time.strftime("%Y-%m"))
journal = open(_jp6b).read() if os.path.exists(_jp6b) else ""     # an uncharged retry writes no journal: a FAIL, not a crash
check("the retry is charged to the ledger journal as `switch`", journal.count('"kind": "switch"') == 1, journal)
check("the retry is counted against today's calls", int(st.get("calls", {}).get(DAY, 0)) == 1, st.get("calls"))
check("the page key is unchanged — off_at is the event's identity and is NOT rewritten",
      "birthcap-off-failed-%s" % EVENT in keys(r) and st.get("off_at") == off_time.isoformat()
      and st.get("off_retry_at") == (off_time + timedelta(minutes=5)).isoformat(), (keys(r), st.get("off_at")))
check("the retry does NOT re-measure off_rate_per_min (mid-leak it would desensitise the detector)",
      st.get("off_rate_per_min") == 24, st.get("off_rate_per_min"))
r = tick(v, off_time + timedelta(minutes=10))
check("quiet after the retry: no further PUT and the failed-OFF page stops (hits count from the retry's grace)",
      len(v.puts) == 1 and not any(k.startswith("birthcap-off-failed") for k in keys(r)), (len(v.puts), keys(r)))
add_births([off_time + timedelta(minutes=11, seconds=i) for i in range(10)])              # leaking again after it
r = tick(v, off_time + timedelta(minutes=13))
check("still leaking after the retry: the same page key again and NO third PUT of the same body",
      len(v.puts) == 1 and "birthcap-off-failed-%s" % EVENT in keys(r), (len(v.puts), keys(r)))
check("... it escalates instead (P3): one list call, and with only our own webhook listed nothing else is PUT",
      v.lists == 1 and not v.extra_puts and "birthcap-off-escalated-%s" % EVENT in keys(r)
      and r["action"] == "off-escalated", (v.lists, v.extra_puts, keys(r), r["action"]))

leak_state(); v = Vendor(active=False)                     # the switch LOG holds the day's ceiling; the state counter 0
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    for i in range(config.birthcap_switch_ceiling(12)):
        fh.write(json.dumps({"kind": "put", "requested_at": off_time.replace(hour=0, minute=1).isoformat(), "ok": True}) + NL)
add_births([off_time + timedelta(minutes=3, seconds=i) for i in range(10)])
r = tick(v, off_time + timedelta(minutes=5))
st = store.load_state(birthcap.STATE, {})
check("ceiling reached on the LOG count: no retry, and the retry-blocked page under its own key",
      not v.puts and "birthcap-off-retry-blocked-%s" % EVENT in keys(r) and r["action"] == "off-retry-blocked"
      and not st.get("off_retry_at"), (v.puts, keys(r), r["action"]))
check("the breaker page does not fire for a leak (it lives inside applied != want)",
      not any(k.startswith("birthcap-breaker") for k in keys(r)), keys(r))

leak_state(calls={DAY: config.birthcap_switch_ceiling(12)}); v = Vendor(active=False)   # empty log, state at ceiling
add_births([off_time + timedelta(minutes=3, seconds=i) for i in range(10)])
r = tick(v, off_time + timedelta(minutes=5))
check("ceiling reached on the STATE floor alone (log empty): still no retry, still the blocked page",
      not v.puts and "birthcap-off-retry-blocked-%s" % EVENT in keys(r), (v.puts, keys(r)))


def log_call(reason, at, kind="put"):
    """A switch-log record as the tick appends it the moment a call returns (fsync), before the state is saved."""
    with open(config.BIRTHCAP_SWITCHES, "a") as fh:
        fh.write(json.dumps({"kind": kind, "requested_at": at.isoformat(), "ok": True, "credits": 100,
                             "reason": reason}) + NL)


# gate A P1-1: THE LOG, NOT STATE, IS THE AUTHORITY FOR "ONCE PER EVENT". A tick killed after its retry PUT returned
# (log appended) and before its state save leaves the state without `off_retry_at`: the next tick must not PUT again.
leak_state(); v = Vendor(active=False)
log_call("off-retry", off_time + timedelta(minutes=5))
add_births([off_time + timedelta(minutes=7, seconds=i) for i in range(10)])
r = tick(v, off_time + timedelta(minutes=9))
st = store.load_state(birthcap.STATE, {})
check("P1-1: a retry already in the LOG but not in state (killed before the save): NO second PUT, the retry time restored",
      not v.puts and st.get("off_retry_at") == (off_time + timedelta(minutes=5)).isoformat()
      and r["action"] != "off-retry", (v.puts, st.get("off_retry_at"), r["action"]))
leak_state(); v = Vendor(active=False)
log_call("off-retry", off_time - timedelta(minutes=30))                  # a PREVIOUS event's retry
add_births([off_time + timedelta(minutes=3, seconds=i) for i in range(10)])
r = tick(v, off_time + timedelta(minutes=5))
check("P1-1 control: a retry logged BEFORE this event's off_at belongs to another event — this one still gets its retry",
      len(v.puts) == 1 and r["action"] == "off-retry", (v.puts, r["action"]))

leak_state(off_retry_at=(off_time + timedelta(minutes=5)).isoformat(), off_escalated=off_time.isoformat())
v = Vendor(active=False)
r = tick(v, on_time)
st = store.load_state(birthcap.STATE, {})
check("a confirmed switch (here the next ON) ends the OFF event: its retry and escalation state are cleared",
      st.get("applied") == "on" and "off_retry_at" not in st and "off_escalated" not in st, st)

print("== 6c. B-BIRTHCAP-OFF-GUARD P3 (OBJ-3): still leaking after the OFF AND its retry — list, disable, page")
RETRY = off_time + timedelta(minutes=5)
T_ESC = off_time + timedelta(minutes=13)
OUR_URL = config.BIRTHCAP_WEBHOOK_BODY["webhookURL"]
CEIL = config.birthcap_switch_ceiling(12)
ESC_KEY = "birthcap-off-escalated-%s" % EVENT
DUP = {"webhookID": "dup-1111", "webhookURL": OUR_URL, "active": True, "transactionTypes": ["SWAP"],
       "accountAddresses": ["DupAddr111"], "webhookType": "enhanced", "txnStatus": "all", "encoding": "jsonParsed",
       "authHeader": "Bearer dupsecret", "wallet": "Wdup", "project": "pdup"}
FOREIGN = {"webhookID": "foreign-2222", "webhookURL": "https://elsewhere.example/hook", "active": True,
           "transactionTypes": ["ANY"], "accountAddresses": ["F"], "webhookType": "raw", "txnStatus": "all"}
IDLE = dict(DUP, webhookID="idle-3333", active=False)


def esc_setup(**extra):
    leak_state(off_retry_at=RETRY.isoformat(), **extra)
    add_births([off_time + timedelta(minutes=11, seconds=i) for i in range(10)])


def escalations():
    pth = config.BIRTHCAP_ESCALATIONS
    return [json.loads(l) for l in open(pth, encoding="utf-8") if l.strip()] if os.path.exists(pth) else []


def page_body(r, key):
    return next((p.get("body", "") for p in r["pages"] if p["dedupe_key"] == key), "")


def journal_switches():
    jp = os.path.join(config.STATE_DIR, "spend-journal-%s.jsonl" % off_time.strftime("%Y-%m"))
    return (open(jp).read() if os.path.exists(jp) else "").count('"kind": "switch"')


esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP, FOREIGN, IDLE])
r = tick(v, T_ESC)
st = store.load_state(birthcap.STATE, {})
recs = switches()
body = page_body(r, ESC_KEY)
check("escalation: ONE list call, our own webhook never PUT a third time, only the duplicate disabled",
      v.lists == 1 and not v.puts and [w for w, _ in v.extra_puts] == ["dup-1111"], (v.lists, v.puts, v.extra_puts))
sent = v.extra_puts[0][1] if v.extra_puts else {}
check("... the duplicate gets ITS OWN listed body echoed with active false — not ours, and no secret or extra field",
      sent == {"webhookURL": OUR_URL, "transactionTypes": ["SWAP"], "accountAddresses": ["DupAddr111"],
               "webhookType": "enhanced", "txnStatus": "all", "active": False}, sent)
check("... the body is EXACTLY the five known-good keys plus active: the listed `encoding` is not echoed (gate A P3-1)",
      sorted(sent) == sorted(list(config.BIRTHCAP_WEBHOOK_BODY) + ["active"]) and "encoding" not in sent
      and len(config.BIRTHCAP_WEBHOOK_BODY) == 5, sorted(sent))
esc = escalations()
check("... its pre-image is in provenance BEFORE the call, once, without its authHeader",
      v.preimage_first.get("dup-1111") is True and len(esc) == 1 and esc[0]["webhook_id"] == "dup-1111"
      and esc[0]["event"] == EVENT and "authHeader" not in esc[0]["pre_image"]
      and esc[0]["pre_image"].get("wallet") == "Wdup" and esc[0]["pre_image"].get("active") is True, esc)
check("... the list and the disable are recorded with their own kinds (never `put`), ok, 100 credits each",
      [(x["kind"], x["ok"], x["credits"], x.get("reason")) for x in recs]
      == [("list", True, config.BIRTHCAP_LIST_CREDITS, "off-escalate"), ("disable", True, config.SWITCH_CREDITS, "off-escalate")]
      and recs[0].get("listed") == 4 and recs[1].get("webhook_id") == "dup-1111" and recs[1].get("echo_active") is False,
      recs)
check("... both are counted against today's calls and both charged to the ledger as `switch`",
      int(st.get("calls", {}).get(DAY, 0)) == 2 and journal_switches() == 2
      and st.get("switch_charged", 0) == config.BIRTHCAP_LIST_CREDITS + config.SWITCH_CREDITS,
      (st.get("calls"), journal_switches(), st.get("switch_charged")))
check("... the escalation page fires critical and names what it did and what it left, by id",
      ESC_KEY in keys(r) and r["action"] == "off-escalated"
      and next(p for p in r["pages"] if p["dedupe_key"] == ESC_KEY).get("severity") == "critical"
      and "Disabled (pointed at our receiver): dup-1111." in body and "foreign-2222 (another receiver" in body
      and "idle-3333 (points at our receiver, already active=False)" in body
      and "%s (ours:" % config.BIRTHCAP_WEBHOOK_ID in body and "Tried and failed" not in body
      and "CEILING" not in body, body)
check("... the foreign webhook and the idle duplicate are untouched at the vendor",
      v.extra["foreign-2222"]["active"] is True and v.extra["idle-3333"]["active"] is False
      and v.extra["dup-1111"]["active"] is False, v.extra)
check("... the event is marked escalated (its own off_at) and the off-failed page still fires beside it",
      st.get("off_escalated") == off_time.isoformat() and "birthcap-off-failed-%s" % EVENT in keys(r), (st, keys(r)))
add_births([off_time + timedelta(minutes=14, seconds=i) for i in range(10)])
r = tick(v, off_time + timedelta(minutes=16))
check("still leaking after the escalation: ONCE PER EVENT — no second list, no further PUT, no second escalation page",
      v.lists == 1 and len(v.extra_puts) == 1 and not v.puts and ESC_KEY not in keys(r)
      and "birthcap-off-failed-%s" % EVENT in keys(r), (v.lists, v.extra_puts, keys(r)))

esc_setup(calls={DAY: CEIL}); v = Vendor(active=False, extra_webhooks=[DUP])
r = tick(v, T_ESC)
st = store.load_state(birthcap.STATE, {})
body = page_body(r, ESC_KEY)
check("ceiling already reached: NO call at all, and the escalation page still fires naming the ceiling",
      v.lists == 0 and not v.extra_puts and not v.puts and not switches() and ESC_KEY in keys(r)
      and "STOPPED BY THE DAILY SWITCH CEILING before the list call" in body, (v.lists, keys(r), body))
check("... and a blocked escalation is NOT marked done: no call was made, so nothing is spent (gate A P3-2)",
      st.get("off_escalated") != off_time.isoformat(), st.get("off_escalated"))
_day2 = (T_ESC + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
T_NEXT = next((_day2 + timedelta(minutes=m) for m in range(5, 1440)
               if birthcap.desired(_day2 + timedelta(minutes=m), full) == "off"), None)
check("precondition: the plan wants OFF at some minute of the next UTC day (the escalation re-evaluates there)",
      T_NEXT is not None, T_NEXT)
add_births([T_NEXT - timedelta(minutes=3) + timedelta(seconds=i) for i in range(10)])
r = tick(v, T_NEXT)
st = store.load_state(birthcap.STATE, {})
check("... the UTC day rolls, the ceiling is clear: the escalation runs then — one list, the duplicate disabled, marked",
      v.lists == 1 and [w for w, _ in v.extra_puts] == ["dup-1111"] and st.get("off_escalated") == off_time.isoformat(),
      (v.lists, v.extra_puts, st.get("off_escalated"), r["action"]))

esc_setup(calls={DAY: CEIL - 1}); v = Vendor(active=False, extra_webhooks=[DUP])
r = tick(v, T_ESC)
st = store.load_state(birthcap.STATE, {})
body = page_body(r, ESC_KEY)
check("ceiling reached BY the list call: the list is made and counted, the disable is not",
      v.lists == 1 and not v.extra_puts and [x["kind"] for x in switches()] == ["list"]
      and int(st.get("calls", {}).get(DAY, 0)) == CEIL and not escalations(), (v.lists, v.extra_puts, switches()))
check("... and the page names the duplicate as NOT disabled and the ceiling that stopped it",
      "dup-1111 (points at our receiver, active; NOT disabled: daily ceiling)" in body
      and "STOPPED BY THE DAILY SWITCH CEILING before the disables" in body and "Disabled (pointed at our receiver): none." in body,
      body)

esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP], list_shape="dict")
r = tick(v, T_ESC)
check("a `{\"webhooks\": [...]}` list response is accepted the same way",
      [w for w, _ in v.extra_puts] == ["dup-1111"] and [x["kind"] for x in switches()] == ["list", "disable"], v.extra_puts)

esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP], list_shape="junk")
r = tick(v, T_ESC)
recs = switches()
body = page_body(r, ESC_KEY)
check("an unrecognised list response: recorded as a failed, charged call; nothing disabled; the page says so",
      not v.extra_puts and len(recs) == 1 and recs[0]["kind"] == "list" and recs[0]["ok"] is False
      and recs[0]["credits"] == config.BIRTHCAP_LIST_CREDITS and "unrecognised list response" in recs[0].get("error", "")
      and "Tried and failed: list: unrecognised list response" in body and ESC_KEY in keys(r), (recs, body))


class _Http4xx(Exception):
    code = 404


class _Http5xx(Exception):
    code = 503


esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP], list_error=_Http4xx("not found"))
r = tick(v, T_ESC)
st = store.load_state(birthcap.STATE, {})
recs = switches()
check("a list refused with a 4xx: recorded, counted, charged 0 credits; the page still fires",
      len(recs) == 1 and recs[0]["ok"] is False and recs[0]["credits"] == 0 and int(st.get("calls", {}).get(DAY, 0)) == 1
      and ESC_KEY in keys(r) and not v.extra_puts, (recs, st.get("calls"), keys(r)))
esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP], list_error=_Http5xx("unavailable"))
r = tick(v, T_ESC)
recs = switches()
check("... a 5xx is charged its full price (only a refusal is free)",
      len(recs) == 1 and recs[0]["ok"] is False and recs[0]["credits"] == config.BIRTHCAP_LIST_CREDITS, recs)

esc_setup(); v = Vendor(active=False, extra_webhooks=[DUP], extra_echo_ok=False)
r = tick(v, T_ESC)
recs = switches()
body = page_body(r, ESC_KEY)
check("a disable whose echo still says active: counted as FAILED, not disabled, and named in the page",
      recs[-1]["kind"] == "disable" and recs[-1]["ok"] is False and recs[-1].get("echo_active") is True
      and "Tried and failed: dup-1111 (echo active=True)" in body and "Disabled (pointed at our receiver): none." in body,
      (recs, body))

esc_setup(); v = Vendor(active=True, extra_webhooks=[DUP])
r = tick(v, T_ESC)
body = page_body(r, ESC_KEY)
check("our own webhook listed ACTIVE after its OFF and retry: still not PUT, and the page names it for the person",
      not v.puts and "%s (ours: the vendor lists it active=True" % config.BIRTHCAP_WEBHOOK_ID in body, (v.puts, body))

esc_setup(); store.save_state(birthcap.STATE, dict(store.load_state(birthcap.STATE, {}), off_escalated=off_time.isoformat()))
v = Vendor(active=False, extra_webhooks=[DUP])
r = tick(v, T_ESC)
check("an event already escalated (restart with the state on disk): no list, no PUT, no escalation page",
      v.lists == 0 and not v.extra_puts and ESC_KEY not in keys(r), (v.lists, keys(r)))

# gate A P1-1, escalation leg: the list call is in the LOG but the tick died before its state save — no second list
esc_setup(); log_call("off-escalate", T_ESC - timedelta(minutes=1), kind="list")
v = Vendor(active=False, extra_webhooks=[DUP])
r = tick(v, T_ESC)
st = store.load_state(birthcap.STATE, {})
check("P1-1: an escalation already in the LOG but not in state: no second list, no disable, no page, the mark restored",
      v.lists == 0 and not v.extra_puts and ESC_KEY not in keys(r) and st.get("off_escalated") == off_time.isoformat(),
      (v.lists, v.extra_puts, keys(r), st.get("off_escalated")))
esc_setup(); log_call("off-escalate", off_time - timedelta(minutes=1), kind="list")      # a PREVIOUS event's list
v = Vendor(active=False, extra_webhooks=[DUP])
r = tick(v, T_ESC)
check("P1-1 control: an escalation logged before this event's off_at does not count — this event escalates",
      v.lists == 1 and [w for w, _ in v.extra_puts] == ["dup-1111"], (v.lists, v.extra_puts))

# gate A P3-1: validate against the KNOWN-GOOD keys — a listing missing one is never sent a partial body
esc_setup(); v = Vendor(active=False, extra_webhooks=[{k: x for k, x in DUP.items() if k != "txnStatus"}])
r = tick(v, T_ESC)
body = page_body(r, ESC_KEY)
check("P3-1: a duplicate whose listing lacks a known-good field: NO PUT, no provenance row, the page names the field",
      not v.extra_puts and not v.puts and not escalations() and [x["kind"] for x in switches()] == ["list"]
      and "dup-1111 (points at our receiver, active; NOT disabled: the vendor's listing lacks txnStatus, and a "
          "partial PUT is refused)" in body and "Disabled (pointed at our receiver): none." in body, (v.extra_puts, body))

# gate A P3-3: no id, no call — a listed row without a string webhookID is named and never touched
NOID = {k: x for k, x in DUP.items() if k != "webhookID"}
for label, raw in (("missing", NOID), ("non-string", dict(NOID, webhookID=1234)), ("empty", dict(NOID, webhookID=""))):
    esc_setup(); v = Vendor(active=False, extra_raw=[raw])
    r = tick(v, T_ESC)
    body = page_body(r, ESC_KEY)
    check("P3-3: a listed webhook with a %s webhookID pointing at our receiver: no PUT of any kind, named in the page"
          % label, not v.extra_puts and not v.puts and not escalations() and [x["kind"] for x in switches()] == ["list"]
          and "(a listed webhook with no webhookID, url=%s, active=True: never touched)" % OUR_URL in body,
          (v.extra_puts, v.puts, body))

print("== 6d. the new record kinds count against the day's ceiling and fool no reader of the switch log")
recs6d = [{"kind": "put", "requested": "off", "requested_at": off_time.isoformat(), "ok": True, "credits": 100},
          {"kind": "list", "requested_at": T_ESC.isoformat(), "ok": True, "credits": 100},
          {"kind": "disable", "requested_at": T_ESC.isoformat(), "ok": True, "credits": 100, "webhook_id": "dup-1111"},
          {"kind": "put", "requested": "on", "requested_at": on_time.isoformat(), "ok": True, "credits": 100}]
plain = [recs6d[0], recs6d[3]]
check("switches_on_day counts the list and the disable as vendor calls (4, not 2)",
      birthcap.switches_on_day(recs6d, DAY) == 4 and birthcap.switches_on_day(plain, DAY) == 2,
      (birthcap.switches_on_day(recs6d, DAY), birthcap.switches_on_day(plain, DAY)))
day0 = off_time.replace(hour=0, minute=0, second=0, microsecond=0)
check("on_fraction is unchanged by them (it reads only our webhook's confirmed ON/OFF)",
      birthcap.on_fraction(recs6d, day0) == birthcap.on_fraction(plain, day0) < 1.0,
      (birthcap.on_fraction(recs6d, day0), birthcap.on_fraction(plain, day0)))
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    for x in recs6d:
        fh.write(json.dumps(x) + NL)
w_mixed = liveness.planned_windows(config.BIRTHCAP_SWITCHES)
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    for x in plain:
        fh.write(json.dumps(x) + NL)
w_plain = liveness.planned_windows(config.BIRTHCAP_SWITCHES)
check("the dead-man's planned off windows are unchanged by them (one window, OFF to ON)",
      w_mixed == w_plain and len(w_plain) == 1 and w_plain[0][0] == off_time, (w_mixed, w_plain))

print("== 7. disabling restores the feed")
reset(); enable(False); v = Vendor(active=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
r = tick(v, off_time)
check("flag removed while OFF: the feed is switched back ON", v.puts and v.puts[-1]["active"] is True and r["action"] == "disabled-restored-on", r)
_jp = os.path.join(config.STATE_DIR, "spend-journal-%s.jsonl" % off_time.strftime("%Y-%m"))
_journal = open(_jp).read() if os.path.exists(_jp) else ""
st = store.load_state(birthcap.STATE, {})
check("... and the billed restore is charged like any vendor call: one `switch` in the ledger journal AND the window "
      "counter moves by its credits (§9e Part B: a window open across a disable must still pair it)",
      _journal.count('"kind": "switch"') == 1 and st.get("switch_charged") == config.SWITCH_CREDITS,
      (_journal, st.get("switch_charged")))
reset(); enable(False); v = Vendor(active=False)
store.save_state(birthcap.STATE, {"applied": None, "plan": full})      # what every failure leaves (gate A C-1)
r = tick(v, off_time)
check("flag removed with the applied state UNKNOWN: the feed is switched back ON",
      len(v.puts) == 1 and v.active is True and r["action"] == "disabled-restored-on", r)
reset(); enable(False); v = Vendor(active=False, echo_ok=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
keys = set()
for i in range(60):
    r = tick(v, off_time + timedelta(minutes=i))
    keys |= {p["dedupe_key"] for p in r["pages"]}
hard_d = config.birthcap_switch_ceiling(12) + birthcap.HARD_MARGIN
check("disabled and the restore keeps failing: it RETRIES each tick, up to the hard ceiling, then stops",
      len(v.puts) == hard_d and r["action"] == "disabled-restore-capped", (len(v.puts), hard_d, r["action"]))
check("one page key per UTC day per cause while the restore fails (failed PUT, then the hard ceiling)",
      keys == {"birthcap-disabled-not-restored-%s" % off_time.strftime("%Y-%m-%d"),
               "birthcap-disabled-restore-capped-%s" % off_time.strftime("%Y-%m-%d")}, keys)
reset(); enable(False); v = Vendor(active=False, echo_ok=False)
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
open(config.BIRTHCAP_SWITCHES, "a").write("not json" + chr(10))  # log unparseable: only the state counter caps
for i in range(60):
    tick(v, off_time + timedelta(minutes=i))
check("disabled, log unparseable: the state counter still caps the restore attempts", len(v.puts) == hard_d, len(v.puts))

print("== 8. the backstop: a day that reaches its allowance stops and is recorded as truncated")
reset(); enable(); v = Vendor()
small = dict(full, births_allowance_per_day=5)
store.save_state(birthcap.STATE, {"applied": "on", "plan": small})
on_t = next(T0 + timedelta(minutes=m) for m in range(0, 1440) if birthcap.desired(T0 + timedelta(minutes=m), small) == "on")
add_births([on_t - timedelta(seconds=10 + i) for i in range(6)])
r = tick(v, on_t)
check("allowance reached inside an on-window: switched OFF", v.puts and v.puts[-1]["active"] is False, v.puts)
check("a truncated-day record is written", os.path.exists(config.BIRTHCAP_TRUNCATED) and on_t.strftime("%Y-%m-%d") in open(config.BIRTHCAP_TRUNCATED).read())

print("== 9. liveness: planned silence is a planned_off record, unplanned silence is still a gap")
reset()
t_off = datetime(2026, 11, 28, 1, 0, tzinfo=UTC)
t_on = t_off + timedelta(minutes=40)
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
    fh.write(json.dumps({"kind": "put", "requested": "on", "requested_at": t_on.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0}})
add_births([t_off - timedelta(seconds=5), t_on + timedelta(seconds=55)])
s = liveness.check(t_on + timedelta(minutes=2))
gaps = open(liveness.GAPS_PATH).read() if os.path.exists(liveness.GAPS_PATH) else ""
check("a 40-minute planned off window writes NO gap", gaps == "", gaps)
check("and writes a planned_off record with no loss estimate", os.path.exists(config.BIRTHCAP_PLANNED_OFF)
      and "estimated_rows_missed" not in open(config.BIRTHCAP_PLANNED_OFF).read())
check("no open gap", liveness.open_gap() is None)
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
    fh.write(json.dumps({"kind": "put", "requested": "on", "requested_at": t_on.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0}})
add_births([t_off - timedelta(seconds=5), t_on + timedelta(minutes=30)])               # the switch-ON failed: 30 min dark
s = liveness.check(t_on + timedelta(minutes=31))
check("silence past the on-switch beyond the gap threshold is still a gap", os.path.exists(liveness.GAPS_PATH)
      and "feed_gap" in open(liveness.GAPS_PATH).read())
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0},
                                  "last_row_at": (t_off - timedelta(seconds=5)).isoformat()})
s = liveness.check(t_off + timedelta(hours=30))
check("an OFF with no ON is bounded: 30 h of silence opens a gap", liveness.open_gap() is not None, s)
reset()
os.remove(config.BIRTHCAP_SWITCHES)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0},
                                  "last_row_at": (t_off - timedelta(seconds=5)).isoformat()})
s = liveness.check(t_off + timedelta(minutes=20))
check("an unreadable switch log gives no planned windows: silence opens a gap", liveness.open_gap() is not None, s)
# B-1: a gap opened while the switch log was unreadable must not "recover" when the log later covers it
s = liveness.check(t_off + timedelta(minutes=20))
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
s = liveness.check(t_off + timedelta(minutes=25))
gaps = open(liveness.GAPS_PATH).read() if os.path.exists(liveness.GAPS_PATH) else ""
check("an open gap later covered by a planned window is NOT closed as a recovery (no row arrived)",
      "prospective_closed" not in gaps and liveness.open_gap() is None
      and "reclassified_open_gap" in open(config.BIRTHCAP_PLANNED_OFF).read(), (gaps, liveness.open_gap()))
# B-2: births keep arriving 29 min after an echoed OFF (it did not take), then the feed really dies
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0}})
add_births([t_off + timedelta(minutes=m) for m in range(-5, 30)])
s = liveness.check(t_off + timedelta(minutes=29, seconds=30))
s = liveness.check(t_off + timedelta(minutes=50))
check("a failed OFF (rows 29 min after it) followed by real silence opens a gap within the threshold, not at ~24 h",
      liveness.open_gap() is not None, s)
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0}})
add_births([t_off - timedelta(seconds=5)] + [t_off + timedelta(seconds=x) for x in (10, 30, 49, 90)])
s = liveness.check(t_off + timedelta(minutes=50))
check("an in-flight tail up to 90 s after the OFF leaves the planned window whole (no gap)", liveness.open_gap() is None, s)
# a controller that died with the feed OFF: its last_tick ends the planned window
reset()
with open(config.BIRTHCAP_SWITCHES, "w") as fh:
    fh.write(json.dumps({"kind": "put", "requested": "off", "requested_at": t_off.isoformat(), "ok": True}) + NL)
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0},
                                  "last_row_at": (t_off - timedelta(seconds=5)).isoformat()})
store.save_state(config.BIRTHCAP_STATE_NAME, {"last_tick": (t_off + timedelta(minutes=1)).isoformat()})
s = liveness.check(t_off + timedelta(minutes=30))
check("a controller silent since off+1 min: 30 min of silence is a gap, not a planned window", liveness.open_gap() is not None, s)
store.save_state(config.BIRTHCAP_STATE_NAME, {"last_tick": (t_off + timedelta(minutes=29)).isoformat()})
store.save_state(liveness.STATE, {"cursor": {"path": liveness._birth_path(t_off), "offset": 0},
                                  "last_row_at": (t_off - timedelta(seconds=5)).isoformat()})
s = liveness.check(t_off + timedelta(minutes=30))
check("a controller still ticking: the same silence stays planned", liveness.open_gap() is None, s)

print("== 10. the hourly cross-check against the vendor's own counter")
reset(); enable(); v = Vendor()
h0 = datetime(2026, 11, 28, 3, 0, 20, tzinfo=UTC)
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 1000, 500
tick(v, h0)                                                    # first snapshot of hour 03
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])   # 300 births in hour 03
v.webhooks, v.rpc = 1000 + 300, 500                            # the vendor agrees, no RPC
r = tick(v, h0 + timedelta(hours=1))
check("vendor = census births: no divergence page", not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"]), r["pages"])
add_births([h0 + timedelta(hours=1, minutes=5, seconds=i) for i in range(300)])
v.webhooks, v.rpc = 1300 + 600, 500 + 400                      # vendor charged 600 for 300 births, and 400 RPC
r = tick(v, h0 + timedelta(hours=2))
check("vendor charged 2x the census births in ONE hour: NO hourly divergence page (the page moved to the ON-window compare)",
      not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"]), r["pages"])
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get("2026-11-28T04", {})
check("... but the hour row records it: verdict divergent, share 0.5, paged True (that hour ALSO paged an RPC overrun)",
      hrow.get("verdict") == "divergent" and hrow.get("share") == 0.5 and hrow.get("paged") is True, hrow)
check("RPC spend above a zero allowance: overrun page and a replan",
      any(p["dedupe_key"].startswith("birthcap-rpc-overrun") for p in r["pages"]) and store.load_state(birthcap.STATE, {}).get("replan"), r["pages"])
check("two replan triggers in one hour are JOINED, the second does not overwrite the first (divergence + rpc overrun)",
      set(str(store.load_state(birthcap.STATE, {}).get("replan")).split("+"))
      == {"divergence-hour:2026-11-28T04", "rpc-overrun:2026-11-28T04"}, store.load_state(birthcap.STATE, {}).get("replan"))

store.save_state(birthcap.STATE, dict(store.load_state(birthcap.STATE, {}), replan=False))
add_births([h0 + timedelta(hours=2, minutes=5, seconds=i) for i in range(300)])
v.webhooks = 1900 + 600                                        # 2x again, and NO rpc this hour: only the divergence can replan
r = tick(v, h0 + timedelta(hours=3))
check("a webhook divergence alone sets replan, IMMEDIATELY and with its reason (the webhook leg is the births budget)",
      not any(p["dedupe_key"].startswith("birthcap-rpc-overrun") for p in r["pages"])
      and store.load_state(birthcap.STATE, {}).get("replan") == "divergence-hour:2026-11-28T05", r["pages"])
check("... and that divergence-only hour's row is paged False (no page was sent for it)",
      store.load_state(birthcap.STATE, {}).get("hours", {}).get("2026-11-28T05", {}).get("paged") is False,
      store.load_state(birthcap.STATE, {}).get("hours", {}).get("2026-11-28T05"))
r = tick(v, h0 + timedelta(hours=3, minutes=1))
rp = store.load_state(birthcap.STATE, {}).get("replans", [])
hb = store.load_state(birthcap.STATE, {}).get("hours", {})
check("the replan is RECORDED with its reason and the allowance before and after (Langston condition 1)",
      rp and rp[-1]["reason"] == "divergence-hour:2026-11-28T05" and "allowance_before" in rp[-1] and "allowance_after" in rp[-1], rp[-1:])
h0 = h0 + timedelta(hours=1)
store.save_state(birthcap.STATE, dict(store.load_state(birthcap.STATE, {}), replan=False))
add_births([h0 + timedelta(hours=2, minutes=5, seconds=i) for i in range(300)])
with open(config.BIRTHCAP_SWITCHES, "a") as fh:                # a switch GET in that hour: the vendor bills it 100
    fh.write(json.dumps({"kind": "get", "requested_at": (h0 + timedelta(hours=2, minutes=30)).isoformat(),
                         "credits": config.SWITCH_CREDITS, "echo_active": True}) + NL)
v.webhooks = 2500 + config.SWITCH_CREDITS                      # the meter moved by the switch alone: births are not counted
r = tick(v, h0 + timedelta(hours=3))
check("a frozen vendor counter (vendor +100 = the switch alone, census +300 births) pages under its OWN key, not as a divergence",
      any(p["dedupe_key"].startswith("birthcap-vendor-meter-frozen-") for p in r["pages"])
      and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"]), r["pages"])
check("... and asks for a replan with its reason", store.load_state(birthcap.STATE, {}).get("replan") == "frozen-meter:2026-11-28T06",
      store.load_state(birthcap.STATE, {}).get("replan"))
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 1000, 0
tick(v, h0)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(100)])  # 100 births: under the 200 the gate needs
with open(config.BIRTHCAP_SWITCHES, "a") as fh:
    fh.write(json.dumps({"kind": "get", "requested_at": (h0 + timedelta(minutes=30)).isoformat(),
                         "credits": config.SWITCH_CREDITS, "echo_active": True}) + NL)
v.webhooks = 1000 + config.SWITCH_CREDITS
r = tick(v, h0 + timedelta(hours=1))
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(h0.strftime("%Y-%m-%dT%H"), {})
check("the frozen gate counts BIRTHS, not births + switches: 100 births + a 100-credit switch is not a frozen meter",
      hrow.get("verdict") != "frozen"
      and not any(p["dedupe_key"].startswith("birthcap-vendor-meter-frozen") for p in r["pages"]), (hrow, r["pages"]))
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 1000, 0
tick(v, h0)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])
v.webhooks = 1000 + 150                                        # the vendor bills HALF the census: under-billing is tested too
tick(v, h0 + timedelta(hours=1))
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(h0.strftime("%Y-%m-%dT%H"), {})
check("an hour the vendor UNDER-bills (150 for 300) is divergent too (the gate's base is the larger side)",
      hrow.get("verdict") == "divergent" and hrow.get("share") == 0.5, hrow)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 1000, 500
tick(v, h0)
v.webhooks, v.rpc = 1000, 501                                 # one rpc credit with a zero allowance
r = tick(v, h0 + timedelta(hours=1))
check("ANY rpc spend against a zero allowance pages (no absolute +50 slack)", any(p["dedupe_key"].startswith("birthcap-rpc-overrun") for p in r["pages"]), r["pages"])

reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
h1 = datetime(2026, 11, 28, 10, 37, 20, tzinfo=UTC)          # the first snapshot lands mid-hour (switch-on, restart)
v.webhooks, v.rpc = 5000, 500
tick(v, h1)
add_births([h1.replace(minute=5) + timedelta(seconds=i) for i in range(700)])   # births from the WHOLE hour 10
v.webhooks = 5148                                              # the vendor delta covers only 10:37 -> 11:00
r = tick(v, h1.replace(hour=11, minute=0, second=20))
check("a mid-hour first snapshot is NOT compared (no false divergence, no false replan)",
      not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"])
      and not store.load_state(birthcap.STATE, {}).get("replan"), r["pages"])
add_births([h1.replace(hour=11, minute=5) + timedelta(seconds=i) for i in range(300)])
v.webhooks = 5148 + 600                                        # the next, WHOLE hour is compared again (2x: pages)
r = tick(v, h1.replace(hour=12, minute=0, second=20))
check("the next whole hour is compared again (its row carries a verdict)",
      store.load_state(birthcap.STATE, {}).get("hours", {}).get("2026-11-28T11", {}).get("verdict") == "divergent",
      store.load_state(birthcap.STATE, {}).get("hours", {}))
# the vendor's counter is per billing cycle and resets (the 27th): a negative hour is a reset, never a divergence
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 818_000, 25_000
tick(v, h0)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])
v.cycle = ("2026-12-27", "2027-01-27")                       # the cycle turned inside the hour
v.webhooks, v.rpc = 120, 0
r = tick(v, h0 + timedelta(hours=1))
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(h0.strftime("%Y-%m-%dT%H"), {})
check("a cycle reset inside an hour (vendor 818,000 -> 120, cycle changed) is verdict reset: no replan, no page",
      hrow.get("verdict") == "reset" and not store.load_state(birthcap.STATE, {}).get("replan")
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen", "birthcap-vendor-meter-backwards"))
                  for p in r["pages"]), (hrow, r["pages"]))
check("... and the row records WHICH test fired: cycle (Langston §9e (a))", hrow.get("reset_test") == "cycle", hrow)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 818_000, 25_000
tick(v, h0)
_st = store.load_state(birthcap.STATE, {})
_st["usage_snap"].pop("cycle", None)                           # a snapshot taken before the cycle was recorded
store.save_state(birthcap.STATE, _st)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])
v.webhooks, v.rpc = 120, 0
r = tick(v, h0 + timedelta(hours=1))
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(h0.strftime("%Y-%m-%dT%H"), {})
check("a snapshot with no cycle and a negative delta is a reset by the FALLBACK, and says so: reset_test negative-delta",
      hrow.get("verdict") == "reset" and hrow.get("reset_test") == "negative-delta"
      and not store.load_state(birthcap.STATE, {}).get("replan"), hrow)
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 818_000, 25_000
tick(v, h0)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])
v.webhooks, v.rpc = 120, 25_000                                # the SAME cycle: the counter went backwards inside it
r = tick(v, h0 + timedelta(hours=1))
hk = h0.strftime("%Y-%m-%dT%H")
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(hk, {})
check("a negative delta inside the SAME cycle is NOT a reset: verdict backwards, paged, reset_test None",
      hrow.get("verdict") == "backwards" and hrow.get("paged") is True and hrow.get("reset_test") is None, hrow)
check("... it pages under its OWN key, not as a divergence or a frozen meter",
      any(p["dedupe_key"] == "birthcap-vendor-meter-backwards-%s" % hk for p in r["pages"])
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen")) for p in r["pages"]),
      r["pages"])
check("... and asks for a replan with its reason", store.load_state(birthcap.STATE, {}).get("replan") == "backwards-meter:%s" % hk,
      store.load_state(birthcap.STATE, {}).get("replan"))
# the exact test is the cycle identity the usage read carries: a reset after a quiet cycle can read as a POSITIVE delta
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(full, always_on=True)})
v.webhooks, v.rpc = 200, 10
tick(v, h0)
add_births([h0 + timedelta(minutes=5, seconds=i) for i in range(300)])
v.cycle = ("2026-12-27", "2027-01-27")                       # the cycle turned; the new cycle's counts are HIGHER
v.webhooks, v.rpc = 900, 600
r = tick(v, h0 + timedelta(hours=1))
hrow = store.load_state(birthcap.STATE, {}).get("hours", {}).get(h0.strftime("%Y-%m-%dT%H"), {})
check("a cycle change with a POSITIVE delta (200 -> 900 across the 27th) is verdict reset (reset_test cycle): no replan, no page",
      hrow.get("verdict") == "reset" and hrow.get("reset_test") == "cycle" and not store.load_state(birthcap.STATE, {}).get("replan")
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen")) for p in r["pages"]),
      (hrow, r["pages"]))
check("... and the rpc counter rising across the reset (10 -> 600, zero allowance) is not an overrun",
      not any(p["dedupe_key"].startswith("birthcap-rpc-overrun") for p in r["pages"]), r["pages"])
unit = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "systemd", "token-watch-birthcap.service")).read()
tasks = int(re.search(r"^TasksMax=(\d+)", unit, re.M).group(1))
check("the unit's TasksMax leaves room for the node mint (measured minimum 48; 32 aborted rc 134)", tasks >= 48, tasks)

print("== 10b. the ON-window compare (Langston, 2026-11-20): the divergence page, the frozen meter, the cumulative leg")
W_ON = next(T0 + timedelta(minutes=m) for m in range(1, 1440)
            if birthcap.desired(T0 + timedelta(minutes=m), full) == "on"
            and birthcap.desired(T0 + timedelta(minutes=m - 1), full) == "off")
W_OFF = next(W_ON + timedelta(minutes=m) for m in range(1, 1440) if birthcap.desired(W_ON + timedelta(minutes=m), full) == "off")


def window_run(vendor_extra=0, births_n=300, tail=(), late=(), close_after=timedelta(minutes=3), pre=None, new_cycle=None):
    """One planned ON window through the production tick: ON switch, births inside it, OFF switch, then the close.
    The meter moves by births + the two switches' credits (+ vendor_extra). Returns the last tick's result and state."""
    reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
    store.save_state(birthcap.STATE, dict({"applied": "off", "plan": full}, **(pre or {})))
    tick(v, W_ON)
    add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(births_n)])
    v.webhooks += births_n + vendor_extra
    if new_cycle:
        v.cycle = new_cycle                                    # the billing cycle turned inside the window, WITH the counter
    tick(v, W_OFF)
    add_births([W_OFF + t for t in tail] + [W_OFF + t for t in late])
    v.webhooks += len(tail) + len(late)
    r = tick(v, W_OFF + timedelta(seconds=60))
    st1 = store.load_state(birthcap.STATE, {})
    r2 = tick(v, W_OFF + close_after)
    return r, st1, r2, store.load_state(birthcap.STATE, {}), v


r, st1, r2, st2, v = window_run()
check("the ON switch opened a window at a snapshot taken BEFORE its own 100 credits", (st1.get("window") or {}).get("web") == 50_000,
      st1.get("window"))
check("the window is NOT compared before the OFF + 120 s proof time", not st1.get("windows_checked"), st1.get("windows_checked"))
row = (st2.get("windows_checked") or [{}])[-1]
check("a clean window closes after a quiet minute: vendor = births + both switches, verdict ok, no page",
      row.get("verdict") == "ok" and row.get("vendor_webhooks") == 500 and row.get("births") == 300
      and row.get("switch_credits") == 200 and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r2["pages"]), row)
check("the closed window is gone from state (the next ON opens a fresh one)", "window" not in st2, st2.get("window"))
# the install transition: a window opened by the previous install has no `sw`. Its close must not throw (on the ON path
# that would stop the feed coming back), and its switch credits cannot be paired: recorded UNPAIRED, out of the 72 h sum.
reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
tick(v, W_ON)
_st = store.load_state(birthcap.STATE, {}); _st["window"].pop("sw", None); store.save_state(birthcap.STATE, _st)
add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(300)])
v.webhooks += 300
r_a = tick(v, W_OFF)
r_b = tick(v, W_OFF + timedelta(minutes=3))
st_u = store.load_state(birthcap.STATE, {})
row = (st_u.get("windows_checked") or [{}])[-1]
check("a window opened before the counter existed closes UNPAIRED: no page, switch credits unknown (None), kept out of the "
      "cumulative leg and counted aside", row.get("verdict") == "unpaired" and row.get("switch_credits") is None
      and not row.get("paged") and not any(p["dedupe_key"].startswith("birthcap-") and "window" in p["dedupe_key"]
                                             for p in r_a["pages"] + r_b["pages"])
      and (st_u.get("cumulative") or {}).get("windows") == 0 and (st_u.get("cumulative") or {}).get("unpaired_windows") == 1,
      (row, st_u.get("cumulative")))
check("P2-2: the two denominators differ here: `windows` (summed, comparable) is 0 while `kept_windows` (every kept window, "
      "the denominator of not_quiet_windows) is 1", (st_u.get("cumulative") or {}).get("windows") == 0
      and (st_u.get("cumulative") or {}).get("kept_windows") == 1, st_u.get("cumulative"))
r, st1, r2, st2, v = window_run(tail=[timedelta(seconds=20), timedelta(seconds=45)])
row = (st2.get("windows_checked") or [{}])[-1]
check("an in-flight tail inside the grace is counted on both sides: clean", row.get("verdict") == "ok" and row.get("births") == 302, row)
r, st1, r2, st2, v = window_run(vendor_extra=300)
pg = r["pages"] + r2["pages"]
check("vendor charged 2x the births across a WHOLE window: a divergence page for that window (here compared when the replan's"
      " schedule switched straight back ON, end 'reopened')",
      any(p["dedupe_key"].startswith("birthcap-divergence-" + W_ON.strftime("%Y%m%dT%H%M%S")) for p in pg)
      and any(w.get("verdict") == "divergent" and w.get("opened_at") == W_ON.isoformat() for w in st2.get("windows_checked", [])),
      (pg, st2.get("windows_checked")))
reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
tick(v, W_ON)
add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(300)])
tick(v, W_OFF)
r2 = tick(v, W_OFF + timedelta(minutes=3))
check("a meter that moved only by the two switches' 200 credits across a window (300 births) pages FROZEN under its own key",
      any(p["dedupe_key"].startswith("birthcap-vendor-meter-frozen-window-") for p in r2["pages"])
      and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r2["pages"]), r2["pages"])
r, st1, r2, st2, v = window_run(births_n=150, vendor_extra=-150)
row = (st2.get("windows_checked") or [{}])[-1]
check("the window frozen gate counts BIRTHS: 150 births and a meter moved by the switches alone is not a frozen meter",
      row.get("verdict") != "frozen"
      and not any(p["dedupe_key"].startswith("birthcap-vendor-meter-frozen") for p in r["pages"] + r2["pages"]), row)
# an under-estimated tail: a birth after the grace delays the close to the next quiet minute, and is counted
r, st1, r2, st2, v = window_run(late=[timedelta(seconds=150)], close_after=timedelta(seconds=170))
check("a birth after the grace (off+150 s) is not a quiet minute: the window waits", not st2.get("windows_checked"),
      st2.get("windows_checked"))
r3 = tick(v, W_OFF + timedelta(minutes=5))
row = (store.load_state(birthcap.STATE, {}).get("windows_checked") or [{}])[-1]
check("... and closes on the next quiet minute with the late birth counted on both sides (clean)",
      row.get("verdict") == "ok" and row.get("births") == 301 and row.get("end") == "off", row)
# a failed OFF (births every minute) still closes, at the quiet-max age, marked not-quiet
reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
tick(v, W_ON)
add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(300)])
v.webhooks += 300
tick(v, W_OFF)
add_births([W_OFF + timedelta(seconds=90 + 60 * i) for i in range(20)])
v.webhooks += 20
for m in (3, 10, 14):
    tick(v, W_OFF + timedelta(minutes=m))
check("births every minute after the OFF: no compare before the quiet-max age",
      not store.load_state(birthcap.STATE, {}).get("windows_checked"))
tick(v, W_OFF + timedelta(seconds=config.BIRTHCAP_WINDOW_QUIET_MAX_S + 30))
row = (store.load_state(birthcap.STATE, {}).get("windows_checked") or [{}])[-1]
check("... then it is compared anyway, marked off-not-quiet", row.get("end") == "off-not-quiet", row)

print("== 10b.1 B-BIRTHCAP-OFF-GUARD P2 (OBJ-2): a never-quiet OFF window is flagged `not_quiet`, whatever it billed")
_st_nq = store.load_state(birthcap.STATE, {})
check("the leaking window above (base >= 200) bills correctly, so its verdict stays `ok` — and it is flagged not_quiet",
      row.get("verdict") == "ok" and row.get("not_quiet") is True, row)
check("... it is counted on the cumulative line AND stays in the summed leg (neutral to the ratio)",
      (_st_nq.get("cumulative") or {}).get("not_quiet_windows") == 1 and (_st_nq.get("cumulative") or {}).get("windows") == 1,
      _st_nq.get("cumulative"))
# THE CASE A VERDICT FIX WOULD MISS: base < 200, so the verdict never leaves `small`. On the live path an ON window holds
# two switches (base >= 200), so a small not-quiet window is one ADOPTED at install/restore (no ON switch inside it) whose
# OFF then leaks BELOW the failed-OFF threshold (1 birth a minute < 4): never quiet, never retried, never paged by P1.
reset(); enable(); v = Vendor(active=True); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
tick(v, W_ON)
_adopted = store.load_state(birthcap.STATE, {}).get("window") or {}
add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(30)])
v.webhooks += 30
tick(v, W_OFF)
add_births([W_OFF + timedelta(seconds=90 + 60 * i) for i in range(17)])
v.webhooks += 17
for m in (3, 10, 14):
    tick(v, W_OFF + timedelta(minutes=m))
r_nq = tick(v, W_OFF + timedelta(seconds=config.BIRTHCAP_WINDOW_QUIET_MAX_S + 30))
_st_nq = store.load_state(birthcap.STATE, {})
row = (_st_nq.get("windows_checked") or [{}])[-1]
check("precondition: the window was ADOPTED (no ON switch inside it)", _adopted.get("reason") == "adopt", _adopted)
check("a small never-quiet window (sub-threshold leak, base < 200): verdict `small`, `not_quiet` true",
      row.get("end") == "off-not-quiet" and row.get("verdict") == "small" and row.get("switch_credits") == 100
      and max(row.get("vendor_webhooks", 0), row.get("births", 0) + 100) < config.BIRTHCAP_DIVERGENCE_MIN
      and row.get("not_quiet") is True, row)
check("... no second page for it (P2 adds none; a sub-threshold leak raises no P1 page either)",
      not any(p["dedupe_key"].startswith(("birthcap-off-failed", "birthcap-divergence", "birthcap-off-retry"))
              for p in r_nq["pages"]), r_nq["pages"])
check("... counted on the cumulative line and INCLUDED in the summed leg",
      (_st_nq.get("cumulative") or {}).get("not_quiet_windows") == 1 and (_st_nq.get("cumulative") or {}).get("windows") == 1,
      _st_nq.get("cumulative"))
# P2-1 (gate A): THE WINDOW CARRIES ITS OWN OFF'S LEAK EVIDENCE. The leak detector catches the OFF; before the quiet-max
# the schedule switches straight back ON, so the window closes `reopened` — the end reason alone would read it as quiet.
def leak_then_reopen(leak):
    reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
    store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
    tick(v, W_ON)
    add_births([W_ON + timedelta(seconds=30 + i * 10) for i in range(300)])
    v.webhooks += 300
    tick(v, W_OFF)
    if leak:
        add_births([W_OFF + timedelta(seconds=60 + 10 * k) for k in range(30)])   # 6 a minute, every minute: never quiet
        v.webhooks += 30
    r_hit = tick(v, W_OFF + timedelta(minutes=3)) if leak else {"pages": []}
    st_hit = store.load_state(birthcap.STATE, {})
    _s = dict(st_hit, plan=dict(full, always_on=True, births_allowance_per_day=10 ** 6))
    _s["plan"].pop("block_s", None)
    store.save_state(birthcap.STATE, _s)
    tick(v, W_OFF + (timedelta(minutes=4) if leak else timedelta(seconds=90)))   # control: reopen before the proof time
    return r_hit, st_hit, store.load_state(birthcap.STATE, {})


r_hit, st_hit, st_ro = leak_then_reopen(True)
check("P2-1 precondition: the leak was caught (off-failed page) and the still-open window carries `leak_at`",
      any(p["dedupe_key"].startswith("birthcap-off-failed-") for p in r_hit["pages"])
      and (st_hit.get("window") or {}).get("leak_at") and not st_hit.get("windows_checked"),
      (r_hit["pages"], st_hit.get("window")))
row = (st_ro.get("windows_checked") or [{}])[-1]
check("P2-1: a leaking OFF window the schedule REOPENS before its quiet-max closes `reopened` and is still flagged "
      "not_quiet, carrying leak_at", row.get("end") == "reopened" and row.get("not_quiet") is True
      and row.get("leak_at") == (st_hit.get("window") or {}).get("leak_at"), row)
check("... counted on the cumulative line", (st_ro.get("cumulative") or {}).get("not_quiet_windows") == 1
      and (st_ro.get("cumulative") or {}).get("kept_windows") == 1, st_ro.get("cumulative"))
r_hit, st_hit, st_ro = leak_then_reopen(False)
row = (st_ro.get("windows_checked") or [{}])[-1]
check("P2-1 control: the same reopen with no leak is `reopened`, not_quiet false, no leak_at",
      row.get("end") == "reopened" and row.get("not_quiet") is False and "leak_at" not in row
      and (st_ro.get("cumulative") or {}).get("not_quiet_windows") == 0, row)
# the control: a quiet OFF closes exactly as before
r, st1, r2, st2, v = window_run()
row = (st2.get("windows_checked") or [{}])[-1]
check("control — a quiet OFF window: end `off`, `not_quiet` false, counted 0",
      row.get("end") == "off" and row.get("not_quiet") is False and row.get("verdict") == "ok"
      and (st2.get("cumulative") or {}).get("not_quiet_windows") == 0, (row, st2.get("cumulative")))
# the live 11-18 hour-edge split, inside one window: the hourly rows disagree, the window does not
reset(); enable(); v = Vendor(active=False); v.put_credits = config.SWITCH_CREDITS; v.webhooks = 50_000
store.save_state(birthcap.STATE, {"applied": "off", "plan": full})
tick(v, W_ON)
edge = (W_ON + timedelta(hours=1)).replace(minute=0, second=0)
add_births([edge - timedelta(minutes=30) + timedelta(seconds=i * 3) for i in range(532)])   # census: all before the edge (to :56:36)
v.webhooks += 396                                                                          # the vendor bills 396 of them before it
tick(v, edge + timedelta(seconds=20))
v.webhooks += 136                                                                          # ... and the rest just after
# the divergent hour replans at once (tested above); hold the schedule so this case tests only the window compare
store.save_state(birthcap.STATE, dict(store.load_state(birthcap.STATE, {}), replan=False))
tick(v, W_OFF)
r2 = tick(v, W_OFF + timedelta(minutes=3))
row = (store.load_state(birthcap.STATE, {}).get("windows_checked") or [{}])[-1]
wrow = [w for w in store.load_state(birthcap.STATE, {}).get("windows_checked", []) if w.get("opened_at") == W_ON.isoformat()]
check("the live hour-edge split (396 / 532, then +136) pairs clean over the whole window: verdict ok, no divergence page",
      wrow and wrow[-1].get("verdict") == "ok" and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r2["pages"]), wrow)
# a window with no OFF boundary (always_on) is cut at two plan blocks, never a wall-clock constant
check("the no-OFF bound is two plan blocks: W=12 -> 4 h, an always-on plan -> two W_MIN blocks (12 h)",
      birthcap._window_bound_s(full) == 2 * full["block_s"] == 14400.0
      and birthcap._window_bound_s(dict(full, always_on=True, block_s=None)) == 2 * 86400.0 / config.BIRTHCAP_W_MIN)
reset(); enable(); v = Vendor(active=True); v.webhooks = 50_000
always = dict(full, always_on=True, births_allowance_per_day=10 ** 6)
always.pop("block_s", None)
store.save_state(birthcap.STATE, {"applied": "on", "plan": always})
ta = datetime(2026, 11, 28, 1, 0, 30, tzinfo=UTC)
tick(v, ta)
check("ON with no window (install, restore) adopts one at a snapshot", (store.load_state(birthcap.STATE, {}).get("window") or {}).get("reason") == "adopt")
add_births([ta + timedelta(minutes=10 + i) for i in range(400)])
v.webhooks += 400
tick(v, ta + timedelta(hours=11, minutes=50))
check("... it is not cut before two blocks", not store.load_state(birthcap.STATE, {}).get("windows_checked"))
tick(v, ta + timedelta(hours=12, minutes=1))
stc = store.load_state(birthcap.STATE, {})
row = (stc.get("windows_checked") or [{}])[-1]
check("... and at two blocks it is cut, compared clean, and a new window continues from the same snapshot",
      row.get("end") == "cut" and row.get("verdict") == "ok" and (stc.get("window") or {}).get("reason") == "cut"
      and (stc.get("window") or {}).get("web") == 50_400, (row, stc.get("window")))
check("... and a CUT window is not flagged `not_quiet` (only a never-quiet OFF is; P2)",
      row.get("not_quiet") is False and (stc.get("cumulative") or {}).get("not_quiet_windows") == 0,
      (row, stc.get("cumulative")))
check("... and the continuing window carries the billing cycle it was opened in",
      (stc.get("window") or {}).get("cycle") == "2026-11-27", stc.get("window"))


# Langston §9e Part A: "a switch whose requested_at equals the compare instant is excluded by opened <= ts < now while the
# vendor delta has already absorbed it ... worth one Part-B test". A GET is billed like a PUT, so this fake's GET moves the
# meter; the window must pair each switch charge with the meter delta it landed in, by code order, never by timestamp.
class GetBills(Vendor):
    def get(self, wid):
        self.webhooks += config.SWITCH_CREDITS
        return Vendor.get(self, wid)


reset(); enable(); v = GetBills(active=True); v.webhooks = 50_000
store.save_state(birthcap.STATE, {"plan": always})            # applied lost: this tick GETs it, then adopts a window
tick(v, ta)
w0 = store.load_state(birthcap.STATE, {}).get("window") or {}
check("applied lost: one GET, billed, then a window adopted at a snapshot taken AFTER the GET's charge",
      v.gets == 1 and w0.get("reason") == "adopt" and w0.get("web") == 50_000 + config.SWITCH_CREDITS, (v.gets, w0))
add_births([ta + timedelta(minutes=10 + i) for i in range(400)])
v.webhooks += 400
r = tick(v, ta + timedelta(hours=12, minutes=1))
stc = store.load_state(birthcap.STATE, {})
row = (stc.get("windows_checked") or [{}])[-1]
check("... the GET charged BEFORE the adopt snapshot is not counted inside the window: 400 births, 0 switch credits, ok",
      row.get("vendor_webhooks") == 400 and row.get("births") == 400 and row.get("switch_credits") == 0
      and row.get("verdict") == "ok" and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"]), row)
# the cut tick itself re-learns a lost applied state: its GET lands in the meter delta at the compare instant
st_ = store.load_state(birthcap.STATE, {}); st_.pop("applied", None); store.save_state(birthcap.STATE, st_)
add_births([ta + timedelta(hours=12, minutes=10 + i) for i in range(400)])
v.webhooks += 400
r = tick(v, ta + timedelta(hours=24, minutes=2))
stc = store.load_state(birthcap.STATE, {})
row = (stc.get("windows_checked") or [{}])[-1]
check("a GET in the cut's own tick IS in the vendor delta and IS counted: 500 = 400 births + 100, verdict ok",
      v.gets == 2 and row.get("vendor_webhooks") == 400 + config.SWITCH_CREDITS and row.get("switch_credits") == config.SWITCH_CREDITS
      and row.get("verdict") == "ok" and not any(p["dedupe_key"].startswith("birthcap-divergence") for p in r["pages"]), row)
add_births([ta + timedelta(hours=24, minutes=10 + i) for i in range(400)])
v.webhooks += 400
r = tick(v, ta + timedelta(hours=36, minutes=3))
row = (store.load_state(birthcap.STATE, {}).get("windows_checked") or [{}])[-1]
check("... and the window the cut reopened does not count that GET a second time: 400 births, 0 switch credits, ok",
      row.get("vendor_webhooks") == 400 and row.get("switch_credits") == 0 and row.get("verdict") == "ok", row)
# the cumulative leg: one-sided, the money direction
over = [{"opened_at": (W_ON - timedelta(hours=h + 1)).isoformat(), "closed_at": (W_ON - timedelta(hours=h)).isoformat(),
         "vendor_webhooks": 1_100, "births": 900, "switch_credits": 100, "verdict": "ok", "share": 0.09, "paged": False}
        for h in range(1, 6)]
r, st1, r2, st2, v = window_run(pre={"windows_checked": over})
check("the vendor billing 9 % ABOVE the census, window by window under the 10 % line, pages CRITICAL on the cumulative leg",
      any(p["dedupe_key"].startswith("birthcap-cumulative-overbill-") and p["severity"] == "critical" for p in r2["pages"]),
      (r2["pages"], st2.get("cumulative")))
under = [dict(o, vendor_webhooks=900) for o in over]
r, st1, r2, st2, v = window_run(pre={"windows_checked": under})
check("... and billing BELOW the census does not (one-sided)",
      not any(p["dedupe_key"].startswith("birthcap-cumulative-overbill-") for p in r2["pages"]), st2.get("cumulative"))
old = [dict(o, closed_at=(W_ON - timedelta(hours=80)).isoformat()) for o in over]
r, st1, r2, st2, v = window_run(pre={"windows_checked": old})
check("rows older than 72 h leave the cumulative leg", st2.get("cumulative", {}).get("windows") == 1, st2.get("cumulative"))

# the counter resets at the billing-cycle boundary: a window spanning it is recorded, never paged, never summed
NEXT = ("2026-12-27", "2027-01-27")
r, st1, r2, st2, v = window_run(vendor_extra=-50_000, new_cycle=NEXT)
row = (st2.get("windows_checked") or [{}])[-1]
pg = r["pages"] + r2["pages"]
check("a window spanning a cycle reset is verdict reset (reset_test cycle): no divergence, frozen or backwards page, no replan",
      row.get("verdict") == "reset" and row.get("reset_test") == "cycle"
      and not str(st2.get("replan") or "").startswith("divergence-window")
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen", "birthcap-vendor-meter-backwards"))
                  for p in pg), (row, pg))
r, st1, r2, st2, v = window_run(vendor_extra=-50_000, new_cycle=NEXT, pre={"windows_checked": over})
check("... and it is kept OUT of the cumulative leg: the 9 % overbilling still pages CRITICAL, the reset counted aside",
      any(p["dedupe_key"].startswith("birthcap-cumulative-overbill-") for p in r2["pages"])
      and st2.get("cumulative", {}).get("windows") == 5 and st2.get("cumulative", {}).get("reset_windows") == 1
      and st2.get("cumulative", {}).get("meter_fault_windows") == 0, (r2["pages"], st2.get("cumulative")))
r, st1, r2, st2, v = window_run(vendor_extra=-50_000)
row = (st2.get("windows_checked") or [{}])[-1]
pg = r["pages"] + r2["pages"]
check("a window whose meter went BACKWARDS inside one cycle is verdict backwards, paged, under its own key (Langston §9e (a))",
      row.get("verdict") == "backwards" and row.get("paged") is True and row.get("reset_test") is None
      and any(p["dedupe_key"].startswith("birthcap-vendor-meter-backwards-window-") for p in pg)
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen")) for p in pg), (row, pg))
check("... and the window arm does not replan on it (the hourly arm owns that, as for frozen)",
      "window" not in str(st2.get("replan") or ""), st2.get("replan"))
r, st1, r2, st2, v = window_run(vendor_extra=-50_000, pre={"windows_checked": over})
check("a backwards window is EXCLUDED like a reset and counted aside: the 9 % overbilling still pages CRITICAL (RIDER-1)"
      " (compared at the hourly arm's backwards replan, end 'reopened')",
      any(p["dedupe_key"].startswith("birthcap-cumulative-overbill-") and p["severity"] == "critical" for p in r["pages"] + r2["pages"])
      and st2.get("cumulative", {}).get("windows") == 5 and st2.get("cumulative", {}).get("reset_windows") == 0
      and st2.get("cumulative", {}).get("meter_fault_windows") == 1, (r2["pages"], st2.get("cumulative")))
frozen_row = dict(over[0], opened_at=(W_ON - timedelta(hours=8)).isoformat(), closed_at=(W_ON - timedelta(hours=7)).isoformat(),
                  vendor_webhooks=100, births=900, verdict="frozen", share=0.0, paged=True)
r, st1, r2, st2, v = window_run(pre={"windows_checked": over + [frozen_row]})
check("a frozen window is EXCLUDED too: its census-only births would hide the 9 % overbilling, which still pages CRITICAL",
      any(p["dedupe_key"].startswith("birthcap-cumulative-overbill-") and p["severity"] == "critical" for p in r2["pages"])
      and st2.get("cumulative", {}).get("windows") == 6 and st2.get("cumulative", {}).get("meter_fault_windows") == 1,
      (r2["pages"], st2.get("cumulative")))
r, st1, r2, st2, v = window_run(vendor_extra=400, new_cycle=("2026-12-27", "2027-01-27"))
row = (st2.get("windows_checked") or [{}])[-1]
pg = r["pages"] + r2["pages"]
check("a window whose cycle changed is verdict reset even when its delta is POSITIVE (+400 over the census would page)",
      row.get("verdict") == "reset"
      and not any(p["dedupe_key"].startswith(("birthcap-divergence", "birthcap-vendor-meter-frozen")) for p in pg), (row, pg))
r, st1, r2, st2, v = window_run(vendor_extra=400, new_cycle=("2026-12-27", "2027-01-27"), pre={"windows_checked": over})
check("... and that window is kept out of the cumulative leg too",
      st2.get("cumulative", {}).get("windows") == 5 and st2.get("cumulative", {}).get("reset_windows") == 1,
      st2.get("cumulative"))

# NAMED CHECK, NOT A CODE CHANGE (Langston §9e Part A, obligation 1): a window under BIRTHCAP_DIVERGENCE_MIN whose meter
# did not move is verdict 'small', NOT 'frozen' (the frozen arm is gated on births >= the minimum), so it STAYS in the
# cumulative leg and its census-only births DILUTE the 72 h overbilling test. Pinned here so the behaviour is a decision
# on the record, AT ITS THRESHOLD (Langston §9e Part B condition 2): the 9 % overbilling below drops under the 3 % line
# once the dead windows hold 326 census-only births, so THREE small dead windows (150 births each, meter 0) mask it and
# TWO (+3.45 %) still page. Both sides of the line are checked below; five would also mask, but five is not the line.
dead_small = [dict(over[0], opened_at=(W_ON - timedelta(hours=h + 10)).isoformat(), closed_at=(W_ON - timedelta(hours=h + 9)).isoformat(),
                   vendor_webhooks=0, births=150, switch_credits=0, verdict='small', share=0.0, paged=False) for h in range(5)]
# an ON window always holds two switches (base >= 200), so on the live path 'small' arises in a window with NO switch
# inside it: an adopted or cut window. Drive one through the production tick: adopt, 150 births, meter dead, cut.
reset(); enable(); v = Vendor(active=True); v.webhooks = 50_000
store.save_state(birthcap.STATE, {'applied': 'on', 'plan': always, 'windows_checked': over})
tick(v, ta)
add_births([ta + timedelta(minutes=10 + i) for i in range(150)])
r = tick(v, ta + timedelta(hours=12, minutes=1))
st2 = store.load_state(birthcap.STATE, {})
row = (st2.get('windows_checked') or [{}])[-1]
check("a small window with a DEAD meter (150 births, vendor +0, no switch) is verdict small: no frozen, divergence or backwards page",
      row.get('verdict') == 'small' and row.get('vendor_webhooks') == 0 and row.get('births') == 150 and row.get('switch_credits') == 0
      and not any(p['dedupe_key'].startswith(('birthcap-vendor-meter-frozen', 'birthcap-divergence', 'birthcap-vendor-meter-backwards'))
                  for p in r['pages']), (row, r['pages']))
check("... and it STAYS in the cumulative leg (summed, not counted aside as a meter fault)",
      st2.get('cumulative', {}).get('windows') == 6 and st2.get('cumulative', {}).get('meter_fault_windows') == 0, st2.get('cumulative'))
def _share(c):
    return round(100.0 * (c['vendor'] - c['census']) / c['census'], 2)
r, st1, r2, st2, v = window_run(pre={'windows_checked': over + dead_small[:2]})
check("... TWO of them (300 census-only births) do NOT mask it: the 9 % overbilling still pages, at +3.45 %",
      any(p['dedupe_key'].startswith('birthcap-cumulative-overbill-') for p in r2['pages'])
      and st2.get('cumulative', {}).get('windows') == 8 and _share(st2['cumulative']) == 3.45,
      (r2['pages'], st2.get('cumulative')))
r, st1, r2, st2, v = window_run(pre={'windows_checked': over + dead_small[:3]})
check("... THREE of them (450 census-only births, past the 326 line) DILUTE it under 3 %: no page (the named residual)",
      not any(p['dedupe_key'].startswith('birthcap-cumulative-overbill-') for p in r2['pages'])
      and st2.get('cumulative', {}).get('windows') == 9 and _share(st2['cumulative']) < 3.0,
      (r2['pages'], st2.get('cumulative')))

print("== 10c. the replan join, --replan, --status (Langston §9e (c) and RIDER-2)")
_s = {}
birthcap._flag_replan(_s, "a")
birthcap._flag_replan(_s, "b")
birthcap._flag_replan(_s, "a")
check("_flag_replan joins a second reason with + and does not repeat one already pending", _s.get("replan") == "a+b", _s)
_s = {"replan": True}
birthcap._flag_replan(_s, "x")
check("a legacy pending True reads as manual when joined", _s.get("replan") == "manual+x", _s)
_s = {"replan": False}
birthcap._flag_replan(_s, "x")
check("a cleared replan (False) is replaced, not joined", _s.get("replan") == "x", _s)
reset()
store.save_state(birthcap.STATE, {"applied": "on", "plan": full})
rc = birthcap.main(["birthcap", "--replan"])
check("--replan records its reason as manual (not True, not cycle)", rc == 0 and store.load_state(birthcap.STATE, {}).get("replan") == "manual",
      store.load_state(birthcap.STATE, {}).get("replan"))
import contextlib as _ctx
import io as _io
_hours = {"2026-11-28T%02d" % h: {"verdict": "ok", "n": h} for h in range(15)}
store.save_state(birthcap.STATE, {"applied": "on", "plan": full, "cumulative": {"windows": 3}, "replan": "manual",
                                  "hours": _hours, "replans": [{"reason": "r%d" % i} for i in range(15)],
                                  "windows_checked": [{"verdict": "ok", "i": i} for i in range(15)]})
_out = _io.StringIO()
with _ctx.redirect_stdout(_out):
    rc = birthcap.main(["birthcap", "--status"])
try:
    _js = json.loads(_out.getvalue())
except ValueError:
    _js = {}
check("--status prints plan + cumulative + pending replan + the last replans, hour rows and windows",
      rc == 0 and set(_js) == {"plan", "cumulative", "pending_replan", "replans", "hours", "windows"}
      and _js.get("plan") == full and _js.get("cumulative") == {"windows": 3} and _js.get("pending_replan") == "manual", _js)
check("... each history is the LAST %d rows (hours by key order, newest kept)" % birthcap.STATUS_TAIL,
      len(_js.get("hours", {})) == birthcap.STATUS_TAIL and "2026-11-28T14" in _js.get("hours", {})
      and "2026-11-28T02" not in _js.get("hours", {})
      and [x["reason"] for x in _js.get("replans", [])][-1] == "r14" and len(_js.get("replans", [])) == birthcap.STATUS_TAIL
      and len(_js.get("windows", [])) == birthcap.STATUS_TAIL, _js.get("hours"))
def _status_run(out, err):
    """--status with its output captured; an EXCEPTION is a result, not a crash, so a broken refusal reads as a FAIL."""
    with _ctx.redirect_stdout(out), _ctx.redirect_stderr(err):
        try:
            return birthcap.main(["birthcap", "--status"])
        except Exception as exc:                                  # noqa: BLE001 - the raise IS the finding
            return "raised %s: %s" % (type(exc).__name__, exc)


_err = _io.StringIO()
with open(store.state_path(birthcap.STATE), "w", encoding="utf-8") as fh:
    fh.write("{not json")
rc = _status_run(_io.StringIO(), _err)
check("--status REFUSES (rc 1, a stderr line) on a state file it cannot parse, never prints a plan",
      rc == 1 and "cannot read" in _err.getvalue(), (rc, _err.getvalue()))
os.remove(store.state_path(birthcap.STATE))
_out, _err = _io.StringIO(), _io.StringIO()
rc = _status_run(_out, _err)
check("--status REFUSES on a state file it cannot open, never prints null as if no plan existed (the false-absence fix)",
      rc == 1 and "cannot read" in _err.getvalue() and "null" not in _out.getvalue(), (rc, _out.getvalue(), _err.getvalue()))

print("== 11. the cap does not disable itself (Langston gate C blocker)")
reset()
day0 = datetime(2026, 11, 20, 0, 0, tzinfo=UTC)
recs = []
for d in range(7, 0, -1):                                      # 7 capped days, oldest first as the log is: ON 18 h, OFF 6 h
    ds = day0 - timedelta(days=d)
    recs.append({"kind": "put", "requested": "off", "requested_at": (ds + timedelta(hours=6)).isoformat(), "ok": True})
    recs.append({"kind": "put", "requested": "on", "requested_at": (ds + timedelta(hours=12)).isoformat(), "ok": True})
    add_births([ds + timedelta(seconds=i * 50) for i in range(300)])       # 300 recorded rows a day
check("on_fraction reads the measured ON share of a day", abs(birthcap.on_fraction(recs, day0 - timedelta(days=1)) - 0.75) < 1e-9,
      birthcap.on_fraction(recs, day0 - timedelta(days=1)))
check("the launch rate is de-censored: 300 rows at 0.75 ON = 400 launches/day",
      abs(birthcap.trailing_launch_rate(day0, recs) - 400.0) < 1e-6, birthcap.trailing_launch_rate(day0, recs))
check("without the switch log the rate falls back to the raw rows (300)", abs(birthcap.trailing_launch_rate(day0, None) - 300.0) < 1e-6)

print("== 11b. P5: only births delivered while the feed was ON count toward the launch rate (B-BIRTHCAP-OFF-GUARD)")
for d in range(7, 0, -1):                                      # the same 7 days, now each with 60 births LEAKED in OFF time
    ds = day0 - timedelta(days=d)
    add_births([ds + timedelta(hours=8, seconds=i * 30) for i in range(60)])
check("a leak through a confirmed OFF does not inflate the rate: still 300 ON rows at 0.75 = 400 (480 if counted)",
      abs(birthcap.trailing_launch_rate(day0, recs) - 400.0) < 1e-6, birthcap.trailing_launch_rate(day0, recs))
check("CONTROL: without the switch log the same files read 360 a day - the leak rows are there to be excluded",
      abs(birthcap.trailing_launch_rate(day0, None) - 360.0) < 1e-6, birthcap.trailing_launch_rate(day0, None))


def _one_day(extra_recs, extra_births, raw_lines=()):
    reset()
    ds = day0 - timedelta(days=1)
    rr = [{"kind": "put", "requested": "off", "requested_at": (ds + timedelta(hours=6)).isoformat(), "ok": True}]
    rr += extra_recs(ds)
    rr.append({"kind": "put", "requested": "on", "requested_at": (ds + timedelta(hours=12)).isoformat(), "ok": True})
    rr.sort(key=lambda r: r["requested_at"])
    add_births([ds + timedelta(seconds=i * 50) for i in range(300)] + extra_births(ds))
    if raw_lines:
        with open(os.path.join(config.BIRTHS_DIR, ds.strftime("%Y-%m-%d") + ".jsonl"), "a", encoding="utf-8") as fh:
            for line in raw_lines:
                fh.write(line + NL)
    return birthcap.trailing_launch_rate(day0, rr)


none = lambda ds: []
rate = _one_day(none, lambda ds: [ds + timedelta(hours=6, seconds=30 + i) for i in range(10)]
                + [ds + timedelta(hours=6, seconds=90 + i) for i in range(10)]
                + [ds + timedelta(hours=13, seconds=i) for i in range(10)])
check("births inside the 60 s grace after a confirmed OFF count, births after it do not, births after the ON count: "
      "(300 + 10 + 10) / 0.75", abs(rate - 320 / 0.75) < 1e-6, rate)
rate = _one_day(lambda ds: [{"kind": "put", "requested": "off", "ok": True,
                             "requested_at": (ds + timedelta(hours=6, minutes=5)).isoformat()}],
                lambda ds: [ds + timedelta(hours=6, minutes=5, seconds=30 + i) for i in range(10)])
check("an off->off re-PUT (the P1 retry) does not reopen the grace: its 10 births 30 s later are not counted (400)",
      abs(rate - 400.0) < 1e-6, rate)
rate = _one_day(lambda ds: [{"kind": "put", "requested": "on", "ok": False,
                             "requested_at": (ds + timedelta(hours=7)).isoformat()}],
                lambda ds: [ds + timedelta(hours=8, seconds=i) for i in range(10)])
check("an UNCONFIRMED put moves nothing: births after a failed ON at 07:00 are still in OFF time (400)",
      abs(rate - 400.0) < 1e-6, rate)
rate = _one_day(none, none, raw_lines=("{not json", json.dumps({"mint": "x"}), json.dumps({"first_seen_at": None}),
                                       json.dumps(["a list"])))
check("rows with a missing or unparseable first_seen_at are COUNTED (over-count is spend-safe): (300 + 4) / 0.75",
      abs(rate - 304 / 0.75) < 1e-6, rate)
check("on_spans: a log with no confirmed switch is one unbounded span (all ON, as on_fraction reads it)",
      birthcap.on_spans([{"kind": "put", "requested": "off", "requested_at": TT.isoformat(), "ok": False},
                         {"kind": "list", "requested_at": TT.isoformat(), "ok": True}]) == [(None, None)])
_sp = birthcap.on_spans([{"kind": "put", "requested": "off", "requested_at": TT.isoformat(), "ok": True},
                         {"kind": "disable", "requested": "on", "requested_at": (TT + timedelta(hours=1)).isoformat(), "ok": True}])
check("on_spans: a list/disable record never opens a span (only our own confirmed puts move the state)",
      _sp == [(None, TT + timedelta(seconds=config.BIRTHCAP_OFF_GRACE_S))], _sp)
reset(); enable(); v = Vendor()
st_always = dict(full, always_on=True, births_allowance_per_day=5)
store.save_state(birthcap.STATE, {"applied": "on", "plan": st_always})
t_mid = datetime(2026, 11, 28, 12, 0, 30, tzinfo=UTC)
add_births([t_mid - timedelta(seconds=10 + i) for i in range(6)])
r = tick(v, t_mid)
check("an ALWAYS-ON plan still stops at its daily allowance (the backstop applies in every plan state)",
      v.puts and v.puts[-1]["active"] is False, (v.puts, r))
reset(); enable(); v = Vendor()
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(tiny)})
r = tick(v, TT + timedelta(minutes=1))                         # inside tiny's own cycle (no replan)
check("a REFUSED plan with a negative allowance switches the feed OFF (credits gone), not ON with no ceiling",
      tiny.get("births_allowance_per_day", 0) < 0 and v.puts and v.puts[-1]["active"] is False, (tiny.get("births_allowance_per_day"), v.puts))
def _plan(rem):
    return birthcap.plan_cycle(TT, {"creditsRemaining": rem, "creditCycle": {"start": "2026-10-27", "end": "2026-11-27"}},
                               39_611, 0.0)
at_floor, below = _plan(60_000), _plan(25_000)
check("the floor holds (rule says 2, the plan runs 4): floor_binds True, below_floor False",
      at_floor.get("windows") == 4 and at_floor.get("floor_binds") is True and at_floor.get("below_floor") is False, at_floor)
check("a plan that walks below the floor for the 900 s assert says so: below_floor True, floor_binds False",
      below.get("windows", 9) < 4 and below.get("below_floor") is True and below.get("floor_binds") is False, below)

print("== 11b.1 P6: the P5 rate driven through tick() - the plan the controller builds reads the de-leaked rate")
# The P5 checks above call trailing_launch_rate directly. This drives the production path (pre-audit §2 P6): a tick with
# no plan reads the switch log itself (`read_switches`) and builds the plan from the rate it gets back.


def _p6_rate(write_log):
    reset(); enable()
    if write_log:
        with open(config.BIRTHCAP_SWITCHES, "a", encoding="utf-8") as fh:
            for r6 in recs:                                     # §11's 7 capped days: ON 18 h, OFF 6 h
                fh.write(json.dumps(r6) + NL)
    for d in range(7, 0, -1):                                   # 300 ON-time rows a day + 60 leaked at 08:00 (OFF time)
        ds = day0 - timedelta(days=d)
        add_births([ds + timedelta(seconds=i * 50) for i in range(300)]
                   + [ds + timedelta(hours=8, seconds=i * 30) for i in range(60)])
    tick(Vendor(cycle=("2026-11-20", "2026-12-20")), day0 + timedelta(seconds=30))
    return (store.load_state(birthcap.STATE, {}).get("plan") or {}).get("launch_rate_per_day")


_p6_with, _p6_without = _p6_rate(True), _p6_rate(False)
check("through tick(): the plan's launch rate excludes the 60 leaked births a day (400, not 480)",
      _p6_with == 400.0, _p6_with)
check("CONTROL through tick(): with an empty switch log the same files plan at the raw 360 (the log removes the leak)",
      _p6_without == 360.0, _p6_without)

print("== 11c. P4: the spend-ahead replan, once per UTC day (B-BIRTHCAP-OFF-GUARD OBJ-4; Langston 1579238227125080168)")
# One plan, built so every operand shows: 29,600 births + 2,400 switching + 1,000 rpc = 33,000 credits a day, reserve
# 5,000, made at 11-27 12:00:30 — so the first check of 11-29 (00:00:30) is EXACTLY 1.5 days later: expected 49,500.
# `full` was planned with 1,000,000 remaining, so the vendor's `remaining` is 1,000,000 - spent.
P4P = dict(full, planned_at="2026-11-27T12:00:30+00:00", rpc_rate_per_day=1000.0, reserve=5000.0)
D2 = datetime(2026, 11, 29, 0, 0, 30, tzinfo=UTC)
check("precondition: the plan's daily operands are 29,600 births + 2,400 switching + 1,000 rpc",
      (P4P["births_allowance_per_day"], P4P.get("switching_per_day"), P4P["rpc_rate_per_day"]) == (29_600, 2_400, 1000.0),
      (P4P["births_allowance_per_day"], P4P.get("switching_per_day"), P4P["rpc_rate_per_day"]))


def _p4(spent, plan=None, at=D2, extra=None, cycle=("2026-11-27", "2026-12-27")):
    reset(); enable()
    v = Vendor(remaining=1_000_000 - spent, cycle=cycle)
    store.save_state(birthcap.STATE, dict({"applied": "on", "plan": dict(plan or P4P)}, **(extra or {})))
    tick(v, at)
    return v, store.load_state(birthcap.STATE, {})


v, s = _p4(54_600)
check("the meter 5,100 credits ahead of the plan (> its 5,000 reserve) at the day's first check: a spend-ahead replan",
      s.get("replan") == "spend-ahead:2026-11-29T00" and s.get("spend_check", {}).get("verdict") == "fired"
      and s.get("spend_check", {}).get("expected") == 49_500.0, (s.get("replan"), s.get("spend_check")))
check("... and with no usage snapshot at all (a fresh state, as after a restart that lost it) it still ran",
      s.get("usage_snap", {}).get("hour") == "2026-11-29T00", s.get("usage_snap"))
store.save_state(birthcap.STATE, dict(s, replan="spend-ahead:2026-11-29T00"))
tick(v, D2 + timedelta(minutes=1))
s2 = store.load_state(birthcap.STATE, {})
check("the fired check is recorded in `replans` with its reason, and the replan re-anchors the plan at that tick",
      (s2.get("replans") or [{}])[-1].get("reason") == "spend-ahead:2026-11-29T00"
      and s2.get("plan", {}).get("planned_at") == (D2 + timedelta(minutes=1)).isoformat(), (s2.get("replans"), s2.get("plan")))
def _sa(st):
    """The spend-ahead pieces of a joined replan reason. This fake vendor does not bill switch PUTs into its meter, so the
    HOURLY compare may add its own `divergence-hour` piece once it has two whole hours — not this check's business."""
    return [p for p in str(st.get("replan") or "").split("+") if p.startswith("spend-ahead")]


store.save_state(birthcap.STATE, dict(s, replan=False))
tick(v, D2 + timedelta(hours=1))
s1 = store.load_state(birthcap.STATE, {})
check("ONCE A DAY: the next hour, still 5,100+ ahead, does NOT flag again — and is not even re-evaluated",
      not _sa(s1) and s1.get("spend_check", {}).get("at") == D2.isoformat(), (s1.get("replan"), s1.get("spend_check")))
store.save_state(birthcap.STATE, dict(s1, replan=False))     # drop the hourly compare's piece so the plan stays put
tick(v, D2 + timedelta(days=1))
check("... and the next UTC day's first cross-check evaluates afresh (2.5 days: expected 82,500, so within)",
      store.load_state(birthcap.STATE, {}).get("spend_check", {}).get("day") == "2026-11-30"
      and store.load_state(birthcap.STATE, {}).get("spend_check", {}).get("expected") == 82_500.0
      and not store.load_state(birthcap.STATE, {}).get("replan"), store.load_state(birthcap.STATE, {}).get("spend_check"))
v, s = _p4(54_400)
check("4,900 ahead (inside the reserve): no replan, verdict within",
      not s.get("replan") and s.get("spend_check", {}).get("verdict") == "within", (s.get("replan"), s.get("spend_check")))
v, s = _p4(54_500)
check("EXACTLY the reserve ahead (5,000): no replan — the trigger is strictly MORE than the reserve",
      not s.get("replan") and s.get("spend_check", {}).get("ahead") == 5000.0, (s.get("replan"), s.get("spend_check")))
P4A = dict(P4P, always_on=True)
P4A.pop("switching_per_day")
v, s = _p4(51_000, plan=P4A)
check("an ALWAYS-ON plan carries no switching_per_day: read as 0 (30,600/day, expected 45,900), and 5,100 ahead fires",
      s.get("replan") == "spend-ahead:2026-11-29T00" and s.get("spend_check", {}).get("expected") == 45_900.0,
      (s.get("replan"), s.get("spend_check")))
_late = datetime(2026, 11, 29, 5, 17, 10, tzinfo=UTC)          # mid-hour, and the last snapshot is 12 hours old
_el = (_late - datetime(2026, 11, 27, 12, 0, 30, tzinfo=UTC)).total_seconds() / 86400.0
v, s = _p4(round(33_000 * _el) + 5_100, at=_late,
           extra={"usage_snap": {"hour": "2026-11-28T17", "at": "2026-11-28T17:40:00+00:00", "webhooks": 0, "rpc": 0,
                                 "cycle": "2026-11-27"}})
check("a SKIPPED HOUR (last snapshot 12 h old, this tick mid-hour): the hourly compare is skipped but spend-ahead still runs",
      s.get("replan") == "spend-ahead:2026-11-29T05" and not s.get("hours"), (s.get("replan"), s.get("hours")))
v, s = _p4(60_000, cycle=("2026-11-28", "2026-12-28"))
check("the vendor's cycle is NOT the plan's (a reset the plan has not caught up with): no spend-ahead, verdict other-cycle",
      not s.get("replan") and s.get("spend_check", {}).get("verdict") == "other-cycle", (s.get("replan"), s.get("spend_check")))
v, s = _p4(60_000)
check("... CONTROL: the same 60,000 spent inside the plan's own cycle does fire", s.get("replan") == "spend-ahead:2026-11-29T00",
      s.get("replan"))
reset(); enable()
v = Vendor(remaining=1_000_000 - 56_000)      # at 01:00:30 the plan expects 50,875, so 5,125 ahead: over the reserve
_good = v.usage
v.usage = lambda: {k: x for k, x in _good().items() if k != "creditsRemaining"}
store.save_state(birthcap.STATE, {"applied": "on", "plan": dict(P4P)})
tick(v, D2)
s = store.load_state(birthcap.STATE, {})
check("a usage read with no creditsRemaining: the check fails ALONE — the hour's snapshot is still taken, the day not marked",
      s.get("usage_snap", {}).get("hour") == "2026-11-29T00" and "spend_check_day" not in s and not s.get("replan"),
      (s.get("usage_snap"), s.get("spend_check_day"), s.get("replan")))
v.usage = _good
tick(v, D2 + timedelta(hours=1))
check("... and the next hour retries it and fires",
      _sa(store.load_state(birthcap.STATE, {})) == ["spend-ahead:2026-11-29T01"]
      and store.load_state(birthcap.STATE, {}).get("spend_check", {}).get("verdict") == "fired",
      (store.load_state(birthcap.STATE, {}).get("replan"), store.load_state(birthcap.STATE, {}).get("spend_check")))


print("== 12. a failed mint does not lose its pages (Langston §13 (i))")
os.environ["INVOCATION_ID"] = "test-unit-run"                 # as systemd sets it; a hand run is tested below
reset()
tm = datetime(2026, 11, 28, 4, 0, 30, tzinfo=UTC)
page = {"dedupe_key": "birthcap-divergence-2026-11-28T03", "severity": "warning", "title": "t", "body": "b"}
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [page]})
sent = []
def failing(**k):
    sent.append(("fail", k["dedupe_key"])); return False
def working(**k):
    sent.append(("ok", k["dedupe_key"])); return True
rc = birthcap_mint.mint(now=tm, mint_fn=failing)
carry = store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])
check("a failed mint returns non-zero and CARRIES the page", rc == 1 and [p["dedupe_key"] for p in carry] == [page["dedupe_key"]], (rc, carry))
store.save_state(birthcap.RESULT, {"checked_at": (tm + timedelta(minutes=1)).isoformat(), "pages": []})
rc = birthcap_mint.mint(now=tm + timedelta(minutes=1), mint_fn=working)
check("the next mint (a tick with no new pages) re-offers and delivers the carried page, then clears the carry",
      rc == 0 and ("ok", page["dedupe_key"]) in sent and store.load_state(config.BIRTHCAP_CARRY, {}).get("pages") == [], (rc, sent))
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [page]})
birthcap_mint.mint(now=tm, mint_fn=failing)
store.save_state(birthcap.RESULT, {"checked_at": (tm + timedelta(hours=25)).isoformat(), "pages": []})
rc = birthcap_mint.mint(now=tm + timedelta(hours=25), mint_fn=failing)
check("a page undeliverable for over 24 h is dropped from the carry (bounded), not kept forever",
      store.load_state(config.BIRTHCAP_CARRY, {}).get("pages") == [], store.load_state(config.BIRTHCAP_CARRY, {}))
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="k%d" % i) for i in range(80)]})
birthcap_mint.mint(now=tm, mint_fn=lambda **k: False)
check("the carry is bounded in count (CARRY_MAX)", len(store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])) == birthcap_mint.CARRY_MAX)
reset()
old = [dict(page, dedupe_key="old%d" % i, carried_at=(tm - timedelta(hours=6)).isoformat()) for i in range(birthcap_mint.CARRY_MAX)]
store.save_state(config.BIRTHCAP_CARRY, {"pages": old})
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="new%d" % i) for i in range(3)]})
birthcap_mint.mint(now=tm, mint_fn=lambda **k: False)
keys = [p["dedupe_key"] for p in store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])]
check("the count bound keeps the NEWEST pages (all 3 new kept; the oldest carried ones go)",
      all("new%d" % i in keys for i in range(3)) and len(keys) == birthcap_mint.CARRY_MAX, keys[:5])
reset()
store.save_state(config.BIRTHCAP_CARRY, {"pages": [dict(page, carried_at=(tm - timedelta(hours=23)).isoformat())]})
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [page]})
birthcap_mint.mint(now=tm, mint_fn=lambda **k: False)
c = store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])
check("a key carried and raised again keeps its EARLIEST carried_at (the 24 h bound can bind)",
      len(c) == 1 and c[0]["carried_at"] == (tm - timedelta(hours=23)).isoformat(), c)
reset()
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="s%d" % i) for i in range(5)]})
ticks = iter([0, 0, 40, 80, 120, 160, 200, 240])
tried = []


def slow(**k):
    tried.append(k["dedupe_key"])
    return True


rc = birthcap_mint.mint(now=tm, mint_fn=slow, clock=lambda: next(ticks))
c = [p["dedupe_key"] for p in store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])]
check("past MINT_BUDGET_S no further call STARTS; the untried pages are carried, not dropped",
      tried == ["s0", "s1"] and c == ["s2", "s3", "s4"] and rc == 1, (tried, c, rc))
import subprocess as _sp
import time as _time
r = birthcap_mint._bounded_run([sys.executable, "-c", "print('hi')"], capture_output=True, text=True, timeout=120)
check("_bounded_run keeps subprocess.run's contract (rc, captured text)", r.returncode == 0 and r.stdout.strip() == "hi", r)
if os.name == "posix":
    marker = os.path.join(ROOT, "grandchild-marker")
    child = ("import subprocess,sys,time; subprocess.Popen([sys.executable,'-c',"
             "\"import time; time.sleep(2); open(%r,'w').write('alive')\"]); time.sleep(30)" % marker)
    saved = birthcap_mint.MINT_CALL_TIMEOUT_S
    birthcap_mint.MINT_CALL_TIMEOUT_S = 1                          # alert_mint asks for 120: the cut must win
    t0 = _time.monotonic()
    try:
        birthcap_mint._bounded_run([sys.executable, "-c", child], capture_output=True, text=True, timeout=120)
        timed_out = False
    except _sp.TimeoutExpired:
        timed_out = True
    finally:
        birthcap_mint.MINT_CALL_TIMEOUT_S = saved
    took = _time.monotonic() - t0
    _time.sleep(3)
    check("a call is cut at MINT_CALL_TIMEOUT_S though alert_mint asks for 120", timed_out and took < 5, (timed_out, took))
    check("the timeout kills the whole process GROUP: the grandchild never writes (rider 2)",
          not os.path.exists(marker), "the grandchild survived")
    # a descendant that LEAVES the group (setsid) survives the group kill and keeps the inherited stdout open: the
    # call must still return at the cut, not after that descendant's lifetime (Langston Step-9 BLOCKER `:565`)
    escaper = ("import subprocess,sys,time; subprocess.Popen([sys.executable,'-c',"
               "\"import os,time; os.setsid(); time.sleep(4)\"]); time.sleep(30)")
    birthcap_mint.MINT_CALL_TIMEOUT_S = 1
    t0 = _time.monotonic()
    try:
        birthcap_mint._bounded_run([sys.executable, "-c", escaper], capture_output=True, text=True, timeout=120)
        cut = False
    except _sp.TimeoutExpired:
        cut = True
    finally:
        birthcap_mint.MINT_CALL_TIMEOUT_S = saved
    took = _time.monotonic() - t0
    check("a descendant that escaped the group (setsid) and holds stdout does NOT hold the call past the cut",
          cut and took < 2.5, (cut, took))
else:
    print("  skip the process-group kill check (POSIX only; CI runs it)")
unit_text = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "systemd", "token-watch-birthcap.service")).read()
tss = int(re.search(r"^TimeoutStartSec=(\d+)", unit_text, re.M).group(1))
check("UNIT_START_TIMEOUT_S equals the unit's own TimeoutStartSec (read from the file, not carried)",
      birthcap_mint.UNIT_START_TIMEOUT_S == tss, (birthcap_mint.UNIT_START_TIMEOUT_S, tss))
check("a mint that starts at once can use its full budget and still fit the start job",
      birthcap_mint.MINT_BUDGET_S + birthcap_mint.MINT_CALL_TIMEOUT_S + birthcap_mint.MINT_MARGIN_S <= tss)
reset()
late = tm + timedelta(seconds=85)                          # the tick took 85 s: 120 - 85 - 30 - 10 < 0
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="L%d" % i) for i in range(3)]})
tried = []
rc = birthcap_mint.mint(now=late, mint_fn=slow, clock=lambda: 0)
c = [p["dedupe_key"] for p in store.load_state(config.BIRTHCAP_CARRY, {}).get("pages", [])]
check("a tick that already used 85 s of the 120 s start job leaves no mint budget: nothing starts, all carried",
      tried == [] and c == ["L0", "L1", "L2"] and rc == 1, (tried, c))
reset()
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="E%d" % i) for i in range(3)]})
tried = []
rc = birthcap_mint.mint(now=tm + timedelta(seconds=1), mint_fn=slow, clock=lambda: 0)
check("a prompt tick (1 s) leaves the full budget: every page is tried", tried == ["E0", "E1", "E2"] and rc == 0, tried)
import logging as _logging
_seen = []
class _H(_logging.Handler):
    def emit(self, rec):
        _seen.append((rec.levelno, rec.getMessage()))
_h = _H()
birthcap_mint.LOG.addHandler(_h)
reset()
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="D%d" % i) for i in range(2)]})
tried = []
birthcap_mint.mint(now=late, mint_fn=slow, clock=lambda: 0)
birthcap_mint.LOG.removeHandler(_h)
check("a deferral is LOGGED at error with the result age and the budget (unit_failed freezes the first body)",
      any(l >= _logging.ERROR and "DEFERRED" in m and "85 s old" in m for l, m in _seen), _seen)
reset()
store.save_state(birthcap.RESULT, {"checked_at": tm.isoformat(), "pages": [dict(page, dedupe_key="H%d" % i) for i in range(2)]})
tried = []
del os.environ["INVOCATION_ID"]                                # a HAND run of --mint
rc = birthcap_mint.mint(now=late, mint_fn=slow, clock=lambda: 0)
os.environ["INVOCATION_ID"] = "test-unit-run"
check("a hand-run --mint is not inside the unit's start job: the same 85 s-old result is still minted",
      tried == ["H0", "H1"] and rc == 0, tried)

os.environ.pop("INVOCATION_ID", None)

print("== 12b. #1269 riders (Langston): the unit runs the tick as tokenwatch and the mint as root, and the installer")
print("        installs the mint and proves it imports (B-BIRTHCAP-OFF-GUARD P7)")
_PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_svc = open(os.path.join(_PKG, "systemd", "token-watch-birthcap.service"), encoding="utf-8").read()
check("rider 1: the birth cap unit ticks as tokenwatch, mints as root (ExecStartPost=+), and a failure pages",
      "User=tokenwatch" in _svc
      and "ExecStart=/usr/bin/python3 /opt/token-watch/birthcap.py --tick" in _svc
      and "ExecStartPost=+/usr/bin/python3 /opt/token-watch/ops/birthcap_mint.py --mint" in _svc
      and "OnFailure=token-watch-failed@%n.service" in _svc, _svc)
_inst = open(os.path.join(_PKG, "deploy", "install_storage.sh"), encoding="utf-8").read()
import re as _re12b  # noqa: E402
_ops = (_re12b.search(r'^OPS="([^"]*)"', _inst, _re12b.M) or [None, ""])[1].split()
check("rider 1: the installer installs the mint the unit's ExecStartPost runs (ops/birthcap_mint.py is in OPS)",
      "ops/birthcap_mint.py" in _ops, _ops)
_imp = [l for l in _inst.split(NL) if "python3 -c" in l and "import config" in l]
check("rider 2: the installer's import check imports birthcap_mint too, with ops/ on the path",
      len(_imp) == 1 and "sys.path.insert(0, 'ops')" in _imp[0]
      and _re12b.search(r"\bimport config, budget, liveness, birthcap, birthcap_mint\b", _imp[0]) is not None, _imp)

# gate C condition (Langston 1579374071857291368): the check above runs from the tree root, which puts the root on the
# path whatever the mint does. The unit runs the mint as a script from ops/, so the installer probes that way too --
# and this RUNS that composition, so the mint losing its own sys.path.insert is caught here, not at the first tick.
_probe = [l for l in _inst.split(NL) if 'cd "$stage/ops"' in l]
check("gate C: the installer also imports the mint standing where the unit stands (from ops/, PYTHONPATH unset)",
      len(_probe) == 1 and "env -u PYTHONPATH" in _probe[0] and 'python3 -c "import birthcap_mint"' in _probe[0], _probe)
import subprocess as _sp12b  # noqa: E402
_env12b = {k: v for k, v in os.environ.items() if k != "PYTHONPATH"}
_env12b["TOKEN_WATCH_ROOT"] = os.path.join(ROOT, "importcheck12b")
_r12b = _sp12b.run([sys.executable, "-c", "import birthcap_mint"], cwd=os.path.join(_PKG, "ops"), env=_env12b,
                   capture_output=True, text=True, timeout=120)
check("gate C: the mint imports with only ops/ on the path, as its unit runs it (its own sys.path.insert finds the root)",
      _r12b.returncode == 0, (_r12b.returncode, _r12b.stderr[-300:]))

print("== 12c. P8 (Langston's ruling on the FOLLOWUP-MEMORY rider, 1579327972467282022): install_storage.sh leaves an")
print("        unchanged file alone and swaps a changed one in whole -- run, not read (C-4)")
import subprocess as _sp12c  # noqa: E402
_fn = _inst[_inst.index("swap_in() {"):]
_fn = _fn[:_fn.index(NL + "}" + NL) + len(NL + "}" + NL)]
_st = _inst[_inst.index("STALE=$(find"):]
_st = _st[:_st.index(NL, _st.index('fail "an unfinished swap')) + 1]   # ends on the message, not the test it guards
check("12c the shipped swap_in installs as root:root 0644 to <target>.new (the half a non-root runner cannot exercise)",
      _fn.count('install -o root -g root -m 0644 "$1" "$2.new"') == 1 and _fn.count('= "644 0 0" ]') == 1, _fn)
# A non-root runner cannot give a file to root, so the harness drops the owner from `install` and compares with its
# own uid/gid. Everything else runs as shipped.
_fnh = _fn.replace('install -o root -g root -m 0644', 'install -m 0644').replace('= "644 0 0" ]', '= "644 $(id -u) $(id -g)" ]')
_w12 = tempfile.mkdtemp(prefix="tw-swap-")
_D, _U, _G = (os.path.join(_w12, d) for d in ("dest", "units", "stage"))
for _d in (os.path.join(_D, "ops"), _U, _G):
    os.makedirs(_d)
_h = os.path.join(_w12, "h.sh")
with open(_h, "w", encoding="utf-8", newline="") as _fh:
    _fh.write("set -eu" + NL + 'fail() { echo "FAIL $*" >&2; exit 1; }' + NL
              + 'DEST="%s"; UNITS="%s"' % (_D.replace("\\", "/"), _U.replace("\\", "/")) + NL + _fnh
              + 'if [ "$1" = swap ]; then swap_in "$2" "$3"; exit 0; fi' + NL + _st + "echo CLEAN" + NL)
_BASH = shutil.which("bash") or "bash"   # Windows: the Git bash on PATH, not System32's WSL launcher
def _run12(*a):
    r = _sp12c.run([_BASH, _h.replace("\\", "/")] + [x.replace("\\", "/") for x in a], capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr
def _put(p, body, mode=0o644):
    with open(p, "w", encoding="utf-8", newline="") as fh:
        fh.write(body)
    os.chmod(p, mode)
def _read(p):
    with open(p, encoding="utf-8", newline="") as fh:
        return fh.read()
_sA, _tA = os.path.join(_G, "a.py"), os.path.join(_D, "a.py")
_put(_sA, "same" + NL); _put(_tA, "same" + NL)
_i0 = os.stat(_tA).st_ino
_r = _run12("swap", _sA, _tA)
check("12c (a) an identical 0644 file is left alone: same inode after swap_in", _r[0] == 0 and os.stat(_tA).st_ino == _i0,
      (_r, _i0, os.stat(_tA).st_ino))
_sB, _tB = os.path.join(_G, "b.py"), os.path.join(_D, "ops", "b.py")
_put(_sB, "new" + NL); _put(_tB, "old" + NL)
_i0 = os.stat(_tB).st_ino
_r = _run12("swap", _sB, _tB)
check("12c (b) a changed file is swapped in whole: new inode, staged bytes", _r[0] == 0 and os.stat(_tB).st_ino != _i0
      and _read(_tB) == "new" + NL, (_r, _i0, os.stat(_tB).st_ino, _read(_tB)))
_sN, _tN = os.path.join(_G, "n.service"), os.path.join(_U, "token-watch-n.service")
_put(_sN, "[Unit]" + NL)
_r = _run12("swap", _sN, _tN)
check("12c (b) a file the box does not have yet is installed", _r[0] == 0 and _read(_tN) == "[Unit]" + NL, _r)
_sC, _tC = os.path.join(_G, "c.py"), os.path.join(_D, "c.py")
_put(_sC, "same" + NL); _put(_tC, "same" + NL, 0o600)
if (os.stat(_tC).st_mode & 0o777) != 0o600:
    print("  SKIP 12c (c) this filesystem cannot hold mode 0600 (Linux CI is the run of record)")
else:
    _r = _run12("swap", _sC, _tC)
    check("12c (c) an identical file whose mode drifted comes back 0644 (mode is part of the match, C-1)",
          _r[0] == 0 and (os.stat(_tC).st_mode & 0o777) == 0o644, (_r, oct(os.stat(_tC).st_mode)))
_left = [os.path.join(dp, f) for dp, _dn, fs in os.walk(_w12) for f in fs if f.endswith(".new")]
check("12c (d) no *.new survives a swap", _left == [], _left)
_r = _run12("stale")
check("12c (e) positive control: a tree with no *.new passes the unfinished-swap check", _r[0] == 0 and "CLEAN" in _r[1], _r)
_put(os.path.join(_U, "other.service.new"), "x")
_r = _run12("stale")
check("12c (e) another package's .new under the unit directory is not ours to refuse", _r[0] == 0 and "CLEAN" in _r[1], _r)
for _p in (os.path.join(_D, "ops", "b.py.new"), os.path.join(_U, "token-watch-n.service.new")):
    _put(_p, "x")
    _r = _run12("stale")
    check("12c (e) a left-over %s refuses the next run before anything is touched (C-3)" % os.path.basename(_p),
          _r[0] == 1 and "an unfinished swap is on the box" in _r[2] and "CLEAN" not in _r[1], _r)
    os.remove(_p)
# C-5 (Langston, gate D 1579385856609882206): the unfinished-swap search is scoped -- the unit glob under $UNITS and
#    -maxdepth under $DEST. Correct while every target sits inside that scope; these fences fail HERE, not silently on
#    the box, the day a unit is named otherwise or a file is placed deeper.
import fnmatch as _fm12  # noqa: E402
_ug = re.search(r"find \"\$UNITS\" -maxdepth 1 -name '([^']+)\.new'", _st)
_uf = re.search(r'^UNIT_FILES="([^"]*)"', _inst, re.M)
_un = _uf.group(1).split() if _uf else []
_uout = [u for u in _un if not (_ug and _fm12.fnmatchcase(u, _ug.group(1)))]
check("12c C-5 every unit the installer writes is inside the unfinished-swap search glob",
      _ug is not None and len(_un) > 0 and _uout == [], (_ug and _ug.group(1), len(_un), _uout))
_dg = re.search(r'find "\$DEST" -maxdepth (\d+) -name', _st)
_al = []
for _v in ("OPS", "PINNED", "CORE", "TOOLS"):
    _m = re.search(r'^%s="([^"]*)"' % _v, _inst, re.M)
    _al += _m.group(1).split() if _m else [None]
_dout = [f for f in _al if f is None or not _dg or f.count("/") + 1 > int(_dg.group(1))]
check("12c C-5 every file the installer writes under the tree is within the search depth",
      _dg is not None and len(_al) > 0 and _dout == [], (_dg and _dg.group(1), len(_al), _dout))
with open(_h, encoding="utf-8", newline="") as _fh:
    _hb = _fh.read()
_hb2 = _hb.replace('DEST="%s";' % _D.replace("\\", "/"), 'DEST="%s";' % os.path.join(_w12, "absent").replace("\\", "/"))
_h2 = os.path.join(_w12, "h2.sh")
with open(_h2, "w", encoding="utf-8", newline="") as _fh:
    _fh.write(_hb2)
_r = _sp12c.run([_BASH, _h2.replace("\\", "/"), "stale"], capture_output=True, text=True)
_r = (_r.returncode, _r.stdout, _r.stderr)
check("12c (f) a tree that cannot be searched refuses the run, distinguishably from a stale swap (C-3's other arm)",
      _hb2 != _hb and _r[0] == 1 and "cannot search" in _r[2] and "CLEAN" not in _r[1]
      and "an unfinished swap is on the box" not in _r[2], _r)
shutil.rmtree(_w12, ignore_errors=True)

print()
shutil.rmtree(ROOT, ignore_errors=True)
print("%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
