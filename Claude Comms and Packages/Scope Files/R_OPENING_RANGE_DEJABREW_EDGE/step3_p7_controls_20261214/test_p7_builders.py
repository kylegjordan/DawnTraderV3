#!/usr/bin/env python3
"""Tests for p7_builders.py. Synthetic bars only; no staging read. Exit 0 = PASS, 3 = FAIL.
Run: python test_p7_builders.py [path/to/p7_builders.py]   (the path lets the mutation harness point it at a mutant)

 1 CONTROL WALK == WALK19A: on 400 seeded random mornings (some with missing bars), every long event's A and B results
   from walk19a equal control_walk's at the same entry offset (a_gross, b_status, b_gross, stop, target, b_exit_t,
   b_both, b_note). Positive control: at least 50 long events, and all three B outcomes (stop, target, expiry) occur.
 2 LOOK-AHEAD by hand: signal open / close, honest entry, the three A returns, both paired differences and the gap.
 3 SHORT BREAK is reported, never priced as a long.
 4 PLACEBO: a break only inside o+75..119 (range o+60..74) is found; its signal lies in that window; an expiry lands at
   o+149. Positive control: the honest rule on the same morning finds no event in its own window.
 5 NO-BREAK: a flat morning is no-break; a break morning is not.
 6 CONTROL RISK: an entry below, or exactly at, the range low is no_positive_risk; a data gap is reported.
 1 also carries two hand-built mornings for rare B outcomes (one bar hitting stop and target; an expiry with o+89
   missing), each with a positive control that walk19a itself produces that outcome.
"""
import importlib.util
import os
import random
import sys
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "p7_builders.py")
spec = importlib.util.spec_from_file_location("p7_builders", PATH)
B = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B)
# pricing is always the real p6b_price beside this test's folder, so a mutant copy elsewhere still reaches it
B._P = B.load_pricing(os.path.join(os.path.dirname(HERE), "step3_p6b_pricing_20261214", "p6b_price.py"))
P = B.pricing()

FAILS = []


def check(ok, msg):
    if not ok:
        FAILS.append(msg)


def _crash(tp, val, tb):
    import traceback
    for f in FAILS:
        print("FAIL", f)
    traceback.print_exception(tp, val, tb)
    print("test_p7_builders: FAIL (crashed after %d failure(s))" % len(FAILS))
    sys.stdout.flush()
    os._exit(3)


sys.excepthook = _crash
O = datetime(2026, 10, 15, 13, 30)
T = lambda i: O + timedelta(minutes=i)


def flat(n=150, px=100.0):
    return {T(i): (px, px + 0.5, px - 0.5, px) for i in range(n)}


# 1 control walk == walk19a
rng = random.Random(20261224)
KEYS = ("a_gross", "b_status", "b_gross", "stop", "target", "b_exit_t", "b_both", "b_note")
events = 0
outcomes = set()
for k in range(400):
    m, px = {}, 100.0
    vol = rng.choice([0.05, 0.15, 0.4])
    for i in range(150):
        o_ = px
        c_ = max(1.0, px + rng.gauss(0.0, vol))
        h_ = max(o_, c_) + abs(rng.gauss(0.0, vol / 2))
        l_ = min(o_, c_) - abs(rng.gauss(0.0, vol / 2))
        m[T(i)] = (o_, h_, l_, c_)
        px = c_
    if k % 7 == 0:
        m.pop(T(89), None)          # exercises expiry_last_bar_missing_used_lastc
    if k % 11 == 0:
        m.pop(T(rng.randint(40, 88)), None)
    w = P.walk19a(m, O)
    if w.get("status") != "event" or w["side"] != 1 or w.get("b_status") == "no_positive_risk":
        continue
    events += 1
    mm = int((w["entry_t"] - O).total_seconds() // 60)
    c = B.control_walk(m, O, mm)
    outcomes.add(w["b_status"])
    for key in KEYS:
        if c.get(key) != w.get(key):
            check(False, "1 control==walk19a: morning %d key %s control %r walk19a %r" % (k, key, c.get(key), w.get(key)))
            break


def rare(kind):
    """Hand-built break mornings for the B outcomes the random set rarely reaches: one bar hitting stop and target,
    and an expiry whose last bar (o+89) is missing. Range 99..101, break close 102 at o+20, entry 102.2 at o+21."""
    m = flat(150, 100.0)
    for i in range(15):
        m[T(i)] = (100.0, 101.0, 99.0, 100.0)
    m[T(20)] = (100.5, 102.1, 100.4, 102.0)
    for i in range(21, 150):
        m[T(i)] = (102.2, 102.5, 101.9, 102.3)          # inside stop 99 / target 105.4 until the planted bar
    if kind == "both":
        m[T(40)] = (102.2, 106.0, 98.0, 102.0)          # one bar hits both: the rule says stop
    if kind == "expiry_missing_last":
        m.pop(T(89))
    return m


for kind, want in (("both", ("stop", True, "")), ("expiry_missing_last", ("expiry", False, "expiry_last_bar_missing_used_lastc"))):
    m = rare(kind)
    w = P.walk19a(m, O)
    c = B.control_walk(m, O, 21)
    check((w.get("b_status"), w.get("b_both"), w.get("b_note")) == want,
          "1 rare %s: positive control, walk19a gave %r" % (kind, (w.get("b_status"), w.get("b_both"), w.get("b_note"))))
    for key in KEYS:
        if c.get(key) != w.get(key):
            check(False, "1 control==walk19a: rare %s key %s control %r walk19a %r" % (kind, key, c.get(key), w.get(key)))
            break
check(events >= 50, "1 control==walk19a: positive control, only %d long events" % events)
check({"stop", "target", "expiry"} <= outcomes, "1 control==walk19a: positive control, outcomes %r" % sorted(outcomes))

# 2 look-ahead by hand
m = flat()
for i in range(15):
    m[T(i)] = (100.0, 101.0, 99.0, 100.0)
m[T(20)] = (100.5, 102.1, 100.4, 102.0)      # signal bar: open 100.5, close 102.0 > range high 101
m[T(21)] = (102.2, 102.4, 102.1, 102.3)      # honest entry at 102.2
for i in range(22, 31):
    m[T(i)] = (102.3, 102.6, 102.2, 102.5)
m[T(30)] = (102.5, 103.1, 102.4, 103.0)      # rule A exit: close of entry + 9 = minute 30 -> 103.0
la = B.lookahead(m, O)
check(la["status"] == "event" and la["signal_t"] == T(20) and la["entry_t"] == T(21), "2 look-ahead: event / times")
ex = 103.0
check(abs(la["honest_a"] - (ex - 102.2) / 102.2) < 1e-12, "2 look-ahead: honest A")
check(abs(la["open_a"] - (ex - 100.5) / 100.5) < 1e-12, "2 look-ahead: signal-open A")
check(abs(la["close_a"] - (ex - 102.0) / 102.0) < 1e-12, "2 look-ahead: signal-close A")
check(abs(la["paired_open_minus_honest"] - ((ex - 100.5) / 100.5 - (ex - 102.2) / 102.2)) < 1e-12,
      "2 look-ahead: paired open minus honest")
check(abs(la["paired_close_minus_honest"] - ((ex - 102.0) / 102.0 - (ex - 102.2) / 102.2)) < 1e-12,
      "2 look-ahead: paired close minus honest")
check(abs(la["gap_close_to_next_open"] - (102.2 - 102.0) / 102.0) < 1e-12, "2 look-ahead: gap close -> next open")

# 3 short break
m = flat()
for i in range(15):
    m[T(i)] = (100.0, 101.0, 99.0, 100.0)
m[T(20)] = (99.5, 99.6, 97.9, 98.0)
check(B.lookahead(m, O)["status"] == "short_break", "3 short break: not reported as short_break")

# 4 placebo
m = flat()
for i in range(60, 75):
    m[T(i)] = (100.0, 100.6, 99.4, 100.0)                    # placebo range 99.4 .. 100.6 (flat bars stay inside)
for i in range(75, 150):
    m[T(i)] = (100.0, 100.3, 99.8, 100.0)
m[T(90)] = (100.0, 100.9, 99.9, 100.8)                       # break: close 100.8 > 100.6 at o+90
honest = P.walk19a(m, O)
pl = B.placebo(m, O)
check(honest.get("status") == "no_event", "4 placebo: positive control, the honest window found %r" % honest.get("status"))
check(pl.get("status") == "event" and pl["signal_t"] == T(90), "4 placebo: break at o+90 not found %r" % pl.get("signal_t"))
check(75 <= (pl["signal_t"] - O).total_seconds() / 60 <= 119, "4 placebo: signal outside o+75..119")
check(pl.get("b_status") == "expiry" and pl["b_exit_t"] == T(149), "4 placebo: B expiry not at o+149 %r" % pl.get("b_exit_t"))

# 5 no-break
check(B.no_break(flat(), O), "5 no-break: a flat morning is not no-break")
m = flat()
m[T(20)] = (100.0, 102.0, 99.9, 101.5)
check(not B.no_break(m, O), "5 no-break: a break morning read as no-break")

# 6 control risk / gaps
m = flat()
for i in range(15):
    m[T(i)] = (100.0, 101.0, 99.0, 100.0)
m[T(30)] = (98.8, 99.0, 98.5, 98.9)
c = B.control_walk(m, O, 30)
check(c.get("status") == "entry" and c.get("b_status") == "no_positive_risk", "6 risk: entry below range low %r" % c)
m[T(31)] = (99.0, 99.2, 98.9, 99.1)                         # entry exactly at the range low: risk 0
c0 = B.control_walk(m, O, 31)
check(c0.get("b_status") == "no_positive_risk", "6 risk: an entry exactly at the range low was priced %r" % c0.get("b_status"))
m.pop(T(35))
check(B.control_walk(m, O, 30)["status"] == "data_gap_after_entry", "6 gap: a missing A bar was not a data gap")
m = flat()
m.pop(T(5))
check(B.control_walk(m, O, 30)["status"] == "data_gap", "6 gap: a missing range bar was not a data gap")

if FAILS:
    for f in FAILS:
        print("FAIL", f)
    print("test_p7_builders: FAIL (%d failure(s))" % len(FAILS))
    sys.exit(3)
print("test_p7_builders: PASS (0 failure(s); %d long events compared)" % events)
