#!/usr/bin/env python3
"""P10 install (KD-271): the measuring parent, the privileged stop-post reader and the R3 grader.
    python3 token-watch/tests/test_p10_measure.py
Sections A (grader) and B's parsing run anywhere. Sections B's file-safety checks and C (the parent: fork, wait4,
signals) need Linux; elsewhere they print SKIP and are counted, and CI runs on Linux, where nothing is skipped.
The real-cgroup proof (a memory kill under OOMPolicy=stop, the receipt surviving it, ExecStopPost reading the
cgroup) is NOT here: it needs systemd and runs on staging in PM's slot (plan VIII). Exit 0 = no FAIL."""
import json
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import textwrap
import threading
import time

PKG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PKG)
sys.path.insert(0, os.path.join(PKG, "tools"))
import measured_run as mr          # noqa: E402
import measure_stoppost as sp      # noqa: E402
sys.path.insert(0, os.path.join(PKG, "ops"))
import followup_cursor_guard as fg  # noqa: E402
import p10_r3_grade as gr          # noqa: E402

NL = chr(10)
LINUX = sys.platform.startswith("linux")
PASS = FAIL = SKIP = 0


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


def skip(label):
    global SKIP
    SKIP += 1
    print("  SKIP %s (needs Linux)" % label)


INV = "0123456789abcdef0123456789abcdef"
INV2 = "fedcba9876543210fedcba9876543210"


def outcome(inv=INV, code=0, pages=(), behind=0, too_old=0, stage_errors=(), bad_lines=0, abandoned=0,
            skipped=False, cursor="2026-12-25T10", **over):
    """The child's outcome record (follow_up.write_outcome), a normal caught-up run by default."""
    o = {"v": 1, "invocation": inv, "exit_code": code, "skipped": skipped, "pages": list(pages),
         "stage_errors": list(stage_errors), "tombstone_bad_lines": bad_lines, "error_abandoned": abandoned,
         "buckets_behind": behind, "buckets_skipped_too_old": too_old, "buckets_read": max(1, behind + 1),
         "cursor_before": cursor}
    o.update(over)
    return o


def receipt(inv=INV, how="exited", code=0, four=200_000_000, rss=200_000, samples=100, gap=0.6, oc="default",
            errors=0, span="default"):
    # The child record carries one field measured_run.py:280 does not write today, so every grader test reads it
    # the way a later parent may write it (C-1, Langston 1586995503281733725: the grader reads it by field).
    return {"tag": "TW-MEASURE", "invocation": inv, "child": {"how": how, "code": code, "later_field": None},
            "child_outcome": outcome(inv, code) if oc == "default" else oc,
            "four_term_max_bytes": four, "ru_maxrss_kib": rss, "samples": samples, "longest_gap_s": gap,
            "sample_errors": errors, "started_at": 1000.0,
            "ended_at": 1000.0 + (samples * 0.55 if span == "default" else span)}


def stop(inv=INV, result="success", ec="exited", es="0", rc="default"):
    return {"tag": "TW-STOPPOST", "invocation": inv, "service_result": result, "exit_code": ec, "exit_status": es,
            "dead_jsonl_lines": 800_000, "dead_jsonl_bytes": 40_000_000, "memory_peak_bytes": 300_000_000,
            "receipt": receipt(inv) if rc == "default" else rc, "faults": []}


print(NL + "=== A. THE GRADER: four outcomes, legs read from the right source, the population is the journal")
g = gr.grade_run(INV, [stop()])
check("A1 POSITIVE CONTROL: a clean run under both lines is PASS", g["outcome"] == "PASS" and all(g["legs"].values()), g)
g = gr.grade_run(INV, [stop(result="oom-kill", ec="killed", es="KILL", rc=None)])
check("A2 a memory kill is LIVENESS-FAILED from systemd's verdict even with no parent receipt",
      g["outcome"] == "LIVENESS-FAILED" and g["legs"][1] is False, g)
g = gr.grade_run(INV, [stop(result="timeout", ec="killed", es="TERM", rc=receipt(how="killed", code=15))])
check("A3 a timeout fails legs 1 (not an allowed result) and 2, and is LIVENESS-FAILED",
      g["outcome"] == "LIVENESS-FAILED" and g["legs"][2] is False and g["legs"][1] is False, g)
for _res in (None, "timeout", "signal", "core-dump", "watchdog", "start-limit-hit", "resources"):
    g = gr.grade_run(INV, [stop(result=_res)])
    check("A4d leg 1 is an allowlist: result %r on an exit 0 is LIVENESS-FAILED, named" % (_res,),
          g["outcome"] == "LIVENESS-FAILED" and g["legs"][1] is False and repr(_res) in g["why"][0], g)
check("A4e the allowlist is exactly the two results a healthy run can produce", gr.LEG1_RESULTS == ("success", "exit-code"))
g = gr.grade_run(INV, [stop(result="exit-code", es="1", rc=receipt(code=1))])
check("A4 a non-zero exit is LIVENESS-FAILED", g["outcome"] == "LIVENESS-FAILED", g)
g = gr.grade_run(INV, [stop(es="1", rc=None)])
check("A4b a main exit 1 with no parent receipt is NO-RECEIPT: its cause cannot be read (C-1), never a pass",
      g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(es="2", rc=receipt(code=2))])
check("A4c an exit status other than 0 or 1 is LIVENESS-FAILED from systemd alone",
      g["outcome"] == "LIVENESS-FAILED" and g["legs"][2] is False, g)
g = gr.grade_run(INV, [stop(rc=receipt(code=1))])
check("A5 a child exit 1 under a main exit 0 still fails leg 2 (the parent's receipt is read)",
      g["outcome"] == "LIVENESS-FAILED", g)
g = gr.grade_run(INV, [stop(rc=receipt(four=gr.LEG3_BYTES))])
check("A6 four-term AT the line breaches leg 3 (strictly under passes)", g["outcome"] == "BOUND-BREACHED"
      and g["legs"][3] is False and g["legs"][4] is True, g)
g = gr.grade_run(INV, [stop(rc=receipt(four=gr.LEG3_BYTES - 1))])
check("A6 control: one byte under the line passes leg 3", g["outcome"] == "PASS", g)
g = gr.grade_run(INV, [stop(rc=receipt(rss=gr.LEG4_KIB))])
check("A7 ru_maxrss AT the line breaches leg 4", g["outcome"] == "BOUND-BREACHED" and g["legs"][4] is False, g)
g = gr.grade_run(INV, [stop(rc=None)])
check("A8 F-1: legs 1-2 pass but no parent receipt is NO-RECEIPT, never a restore", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [])
check("A9 no stop-post record at all is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(), stop()])
check("A10 two records for one invocation is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(inv=INV2, oc=outcome(INV)))])
check("A11 a receipt for another invocation is NO-RECEIPT (even when the outcome inside it names this one)",
      g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(four=None))])
check("A12 a missing four-term maximum is NO-RECEIPT, not a pass", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(rss=None))])
check("A13 a missing ru_maxrss is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(samples=1))])
check("A14 one sample is too thin to grade", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(gap=gr.MAX_GAP_S + 0.1))])
check("A15 a sampling gap over the limit is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(samples=3, gap=0.5, errors=11_000, span=5_700.0))])
check("A18b Langston's case: 3 good samples then ~11,000 read errors over a 95-minute run is NO-RECEIPT, not PASS",
      g["outcome"] == "NO-RECEIPT" and any("sample_errors" in w for w in g["why"])
      and any("cover" in w for w in g["why"]), g)
g = gr.grade_run(INV, [stop(rc=receipt(errors=1))])
check("A18c a single read error is NO-RECEIPT: the window it left is measured by nothing",
      g["outcome"] == "NO-RECEIPT" and g["why"] == ["sample_errors 1: a read error leaves a window no gap measures"], g)
for _e in (None, True, "0"):
    g = gr.grade_run(INV, [stop(rc=receipt(errors=_e))])
    check("A18d sample_errors %r is not a zero" % (_e,), g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(samples=100, span=100 * gr.SAMPLE_S / gr.MIN_COVERAGE + 1))])
check("A18e just under the coverage floor is NO-RECEIPT", g["outcome"] == "NO-RECEIPT"
      and g["coverage"] < gr.MIN_COVERAGE, g)
g = gr.grade_run(INV, [stop(rc=receipt(samples=100, span=100 * gr.SAMPLE_S / gr.MIN_COVERAGE))])
check("A18f POSITIVE CONTROL: exactly at the coverage floor is graded (PASS)", g["outcome"] == "PASS"
      and g["coverage"] == gr.MIN_COVERAGE, g)
for _sp in (0.0, -1.0):
    g = gr.grade_run(INV, [stop(rc=receipt(span=_sp))])
    check("A18g a run span of %r is no usable span" % (_sp,), g["outcome"] == "NO-RECEIPT"
          and any("run span" in w for w in g["why"]), g)
_r = receipt(); _r["started_at"] = None
g = gr.grade_run(INV, [stop(rc=_r)])
check("A18h a missing start time is no usable span", g["outcome"] == "NO-RECEIPT", g)
check("A18i the lines are the ruled 384 MiB: 402,653,184 B and 393,216 KiB (0.75 of MemoryMax 512M)",
      gr.LEG3_BYTES == 384 * 1024 * 1024 == 402_653_184 and gr.LEG4_KIB == 384 * 1024 == 393_216)
_sx = stop(rc=receipt(four=gr.LEG3_BYTES))
g = gr.grade_run(INV, [_sx])
check("A18j a BOUND-BREACHED carries the ratchet against its dead_jsonl_lines",
      g["outcome"] == "BOUND-BREACHED" and any(w.startswith("RATCHET: diagnose against dead_jsonl_lines 800000")
                                               for w in g["why"]), g)
_sx["dead_jsonl_lines"] = None
g = gr.grade_run(INV, [_sx])
check("A18k a breach with no dead_jsonl_lines says it cannot be read against the dead set",
      g["outcome"] == "BOUND-BREACHED" and any("cannot be read against the dead set" in w for w in g["why"]), g)
g = gr.grade_run(INV, [stop(rc=receipt(gap=None))])
check("A16 an unknown gap is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
check("A17 F-6: every graded run carries the tombstone size", g.get("dead_jsonl_lines") == 800_000
      and g.get("dead_jsonl_bytes") == 40_000_000, g)

P, B, L, N = "PASS", "BOUND-BREACHED", "LIVENESS-FAILED", "NO-RECEIPT"


def runs(*outs):
    return [{"outcome": o, "invocation": "i%d" % i} for i, o in enumerate(outs)]


check("A18 three counted passes is FIXED", gr.verdict(runs(P, P, P))[0] == "FIXED")
check("A19 a NO-RECEIPT is not counted: P N P P is FIXED", gr.verdict(runs(P, N, P, P))[0] == "FIXED")
check("A20 P P is PENDING", gr.verdict(runs(P, P))[0] == "PENDING")
check("A21 P B P is NOT-FIXED", gr.verdict(runs(P, B, P))[0] == "NOT-FIXED")
check("A22 L first is NOT-FIXED", gr.verdict(runs(L))[0] == "NOT-FIXED")
check("A23 a 4th-run failure after three passes does not undo FIXED", gr.verdict(runs(P, P, P, L))[0] == "FIXED")
check("A24 N N N is PENDING (instrument faults decide nothing)", gr.verdict(runs(N, N, N))[0] == "PENDING")

jl = [json.dumps({"_SYSTEMD_UNIT": gr.UNIT, "_SYSTEMD_INVOCATION_ID": INV, "MESSAGE": "a"}),
      json.dumps({"_SYSTEMD_UNIT": gr.UNIT, "_SYSTEMD_INVOCATION_ID": INV, "MESSAGE": "b"}),
      json.dumps({"_SYSTEMD_UNIT": "other.service", "_SYSTEMD_INVOCATION_ID": "x" * 32}),
      json.dumps({"UNIT": gr.UNIT, "INVOCATION_ID": INV2, "MESSAGE": "systemd's own line"}), ""]
check("A25 journal: ordered, de-duplicated, other units excluded", gr.journal_invocations(jl) == [INV, INV2],
      gr.journal_invocations(jl))
try:
    gr.journal_invocations(["{torn"])
    check("A26 a torn journal line refuses", False)
except gr.Refusal:
    check("A26 a torn journal line refuses", True)
res = gr.grade([INV, INV2], {INV: [stop()], "z" * 32: [stop(inv="z" * 32)]})
check("A27 a journal run with no record is graded NO-RECEIPT, a record with no journal run is reported",
      [r["outcome"] for r in res["runs"]] == [P, N] and res["unmatched_records"] == ["z" * 32], res)

d = tempfile.mkdtemp(prefix="tw-p10g-")
try:
    with open(os.path.join(d, "a.json"), "w") as fh:
        json.dump(stop(), fh)
    with open(os.path.join(d, "j.json"), "w") as fh:
        fh.write(json.dumps(dict(json.loads(jl[0]), __REALTIME_TIMESTAMP="1766000000000000")) + NL)
    os.makedirs(os.path.join(d, "m"))
    shutil.move(os.path.join(d, "a.json"), os.path.join(d, "m", "a.json"))
    rc = gr.main(["--mirror", os.path.join(d, "m"), "--journal", os.path.join(d, "j.json"),
                  "--installed-at", "2025-12-17T00:00:00Z"])
    check("A28 the command line grades a folder and a journal file (exit 0)", rc == 0, rc)
    with open(os.path.join(d, "m", "b.json"), "w") as fh:
        fh.write("{torn")
    rc = gr.main(["--mirror", os.path.join(d, "m"), "--journal", os.path.join(d, "j.json")])
    check("A29 a torn mirror file refuses (exit 2)", rc == 2, rc)
finally:
    shutil.rmtree(d, ignore_errors=True)

print(NL + "=== A-LOCK. A KILLED RUN'S LEFTOVER LOCK: the skip after it is not a restore (Langston 1586966406908477623)")
import follow_up as fu             # noqa: E402
import store as st                 # noqa: E402
check("AL0 the grader's skip exit is follow_up's own: a skipped cycle exits %d" % gr.SKIP_EXIT,
      fu.exit_code({"skipped": True}) == gr.SKIP_EXIT and fu.exit_code({"skipped": False, "pages": []}) == 0)
check("AL0b at most two skips after a kill holds only while the lock goes stale inside one hourly period",
      st.LOCK_STALE_AFTER.total_seconds() == 1800 and gr.MAX_SKIPS_AFTER_KILL == 2, st.LOCK_STALE_AFTER)


def skip_stop(inv, **oc_over):
    o = outcome(inv, code=gr.SKIP_EXIT, skipped=True, cursor=None, **oc_over)
    o["buckets_read"] = 0
    return stop(inv=inv, result="exit-code", es=str(gr.SKIP_EXIT),
                rc=dict(receipt(inv=inv, code=gr.SKIP_EXIT), child_outcome=o))


# What systemd 255 writes for each stop (measured on Helsinki 2026-12-28; see the grader's constants): the signal NAME.
SYSTEMD_STOP = {"oom-kill": ("killed", "KILL"), "timeout": ("killed", "TERM"), "signal": ("killed", "KILL"),
                "core-dump": ("dumped", "SEGV")}


def kill_stop(inv, result="oom-kill", ec=None, es=None):
    d_ec, d_es = SYSTEMD_STOP.get(result, ("killed", "KILL"))
    return stop(inv=inv, result=result, ec=ec or d_ec, es=es or d_es, rc=None)


I3 = "a" * 32
I4 = "b" * 32
g = gr.grade_run(INV, [skip_stop(INV)])
check("AL1 a clean lock skip grades LOCK-SKIPPED on its own (provisional)", g["outcome"] == "LOCK-SKIPPED", g)
check("AL1b a lock skip's record says its exit agreed (leg 2 true), not that it failed (Langston F3)",
      g["legs"][2] is True, g["legs"])
check("AL1c the fixture child record carries a field the parent does not write yet, so C-1 is exercised by every"
      " grader test (Langston 1586995503281733725)", "later_field" in receipt()["child"], receipt()["child"])
for _lab, _over in (("a page", {"pages": ["buckets_behind:3"]}), ("a stage error", {"stage_errors": ["tier"]}),
                    ("a bad tombstone line", {"bad_lines": 1}), ("an abandoned check", {"abandoned": 1}),
                    ("skipped false", {"skipped_override": False})):
    if "skipped_override" in _over:
        _s = skip_stop(INV)
        _s["receipt"]["child_outcome"]["skipped"] = False
    else:
        _s = skip_stop(INV, **_over)
    g = gr.grade_run(INV, [_s])
    check("AL2 an exit 75 with %s is not a lock skip: LIVENESS-FAILED" % _lab, g["outcome"] == "LIVENESS-FAILED", g)
_s = skip_stop(INV)
_s["receipt"]["child"] = {"how": "exited", "code": 0}
check("AL3 a child that did not itself exit 75 is not a lock skip",
      gr.grade_run(INV, [_s])["outcome"] == "LIVENESS-FAILED")
_s = skip_stop(INV)
_s["receipt"] = None
g = gr.grade_run(INV, [_s])
check("AL3b exit 75 with no parent receipt is NO-RECEIPT, read by hand -- never a restore (restore term line 3)",
      g["outcome"] == "NO-RECEIPT" and "no parent receipt" in g["why"][0] and g["legs"][2] is None, g)
for _lab, _brk in (("a receipt for another run", lambda s: s["receipt"].__setitem__("invocation", INV2)),
                   ("no child exit", lambda s: s["receipt"].pop("child")),
                   ("no child outcome", lambda s: s["receipt"].pop("child_outcome")),
                   ("an outcome for another run",
                    lambda s: s["receipt"]["child_outcome"].__setitem__("invocation", INV2))):
    _s = skip_stop(INV)
    _brk(_s)
    check("AL3c exit 75 with %s is NO-RECEIPT" % _lab, gr.grade_run(INV, [_s])["outcome"] == "NO-RECEIPT")
check("AL3d POSITIVE CONTROL: a whole record that says the run did more than skip stays LIVENESS-FAILED (counted)",
      gr.grade_run(INV, [skip_stop(INV, pages=["buckets_behind:3"])])["outcome"] == "LIVENESS-FAILED")

check("AL4a every way systemd reports a death holding the lock is a kill (core-dump included, Langston F2)",
      set(gr.KILL_RESULTS) == {"oom-kill", "timeout", "signal", "core-dump"}, gr.KILL_RESULTS)
for _res in gr.KILL_RESULTS:
    res = gr.grade([INV, INV2], {INV: [kill_stop(INV, _res)], INV2: [skip_stop(INV2)]})
    check("AL4 %s then a skip: the kill is LIVENESS-FAILED and the skip LOCK-SKIPPED" % _res,
          [r["outcome"] for r in res["runs"]] == [L, "LOCK-SKIPPED"] and res["lock_skipped"] == 1, res)
res = gr.grade([INV, INV2, I3], {INV: [kill_stop(INV)], INV2: [skip_stop(INV2)], I3: [skip_stop(I3)]})
check("AL5 a kill then two skips: both LOCK-SKIPPED", [r["outcome"] for r in res["runs"]] == [L, "LOCK-SKIPPED",
      "LOCK-SKIPPED"], res)
res = gr.grade([INV, INV2, I3, I4], {INV: [kill_stop(INV)], INV2: [skip_stop(INV2)], I3: [skip_stop(I3)],
                                      I4: [skip_stop(I4)]})
check("AL6 a third skip after the kill is LOCK-BUSY", [r["outcome"] for r in res["runs"]][3] == "LOCK-BUSY"
      and res["lock_busy"] == 1 and res["lock_skip_longest_run"] == 3, res)
res = gr.grade([INV, INV2], {INV: [stop()], INV2: [skip_stop(INV2)]})
check("AL7 a skip after a run that finished is LOCK-BUSY", res["runs"][1]["outcome"] == "LOCK-BUSY", res)
res = gr.grade([INV2], {INV2: [skip_stop(INV2)]})
check("AL8 a skip as the first run is LOCK-BUSY", res["runs"][0]["outcome"] == "LOCK-BUSY", res)
res = gr.grade([INV, INV2], {INV: [stop(es="1", result="exit-code", rc=receipt(code=1))],
                              INV2: [skip_stop(INV2)]})
check("AL9 a skip after a real error (exit 1, not a kill) is LOCK-BUSY",
      [r["outcome"] for r in res["runs"]] == [L, "LOCK-BUSY"], res)
res = gr.grade([INV, INV2, I3, I4], {INV: [stop()], INV2: [skip_stop(INV2)], I3: [stop(inv=I3)],
                                      I4: [skip_stop(I4)]})
check("AL9b a routine skip behind another job is LOCK-BUSY, not a restore; runs of skips are measured, not summed",
      [r["outcome"] for r in res["runs"]] == [P, "LOCK-BUSY", P, "LOCK-BUSY"] and res["lock_busy"] == 2
      and res["lock_skip_longest_run"] == 1, res)
res = gr.grade([INV, INV2, I3], {INV: [kill_stop(INV, "core-dump")], INV2: [skip_stop(INV2)], I3: [skip_stop(I3)]})
check("AL4b a core dump then two skips: both LOCK-SKIPPED, and no why-line says no run was killed",
      [r["outcome"] for r in res["runs"]] == [L, "LOCK-SKIPPED", "LOCK-SKIPPED"]
      and not any("no killed run" in w for r in res["runs"] for w in r["why"]), res)
check("AL10 neither skip outcome is counted, so neither can reach the verdict",
      "LOCK-SKIPPED" not in gr.COUNTED and "LOCK-BUSY" not in gr.COUNTED
      and gr.verdict(runs(P, "LOCK-SKIPPED", "LOCK-BUSY", P, P))[0] == "FIXED")

print(NL + "=== A'. LEG 2 READS THE CHILD'S OUTCOME: a catch-up exit 1 passes, a real fault does not (C-1, C-3)")
BB = "buckets_behind:47"


def g1(code=1, **kw):
    return gr.grade_run(INV, [stop(es=str(code), rc=receipt(code=code, oc=outcome(code=code, **kw)))])


g = g1(pages=[BB], behind=47)
check("A30 POSITIVE CONTROL: a catch-up exit 1 whose only cause is the buckets_behind page PASSES, named catch-up",
      g["outcome"] == "PASS" and g["legs"][2] is True and g.get("kind") == "catch-up", g)
g = g1(pages=[BB, "deferral_rising:1/2/3", "deferral_age:1h:10801s"], behind=47)
check("A31 the two backlog arms beside it still PASS (they never cause exit 1)", g["outcome"] == "PASS", g)
for _lab, _kw in (("a requeue_streak page", dict(pages=[BB, "requeue_streak:3"], behind=47)),
                  ("a requeue_ratio page", dict(pages=[BB, "requeue_ratio:9/100"], behind=47)),
                  ("a stage error (tier)", dict(pages=[BB], behind=47, stage_errors=["tier"])),
                  ("an unreadable tombstone line", dict(pages=[BB], behind=47, bad_lines=1)),
                  ("an abandoned checkpoint", dict(pages=[BB], behind=47, abandoned=2)),
                  ("a skipped cycle", dict(pages=[BB], behind=47, skipped=True)),
                  ("backlog pages with no buckets_behind page", dict(pages=["deferral_age:1h:10801s"], behind=0)),
                  ("no page at all", dict(pages=[], behind=0))):
    g = g1(**_kw)
    check("A32 an exit 1 with %s is LIVENESS-FAILED" % _lab,
          g["outcome"] == "LIVENESS-FAILED" and g["legs"][2] is False, g)
for _lab, _rc in (("absent", receipt(code=1, oc=None)), ("for another invocation", receipt(code=1, oc=outcome(INV2, 1, [BB], 47))),
                  ("with another exit code", receipt(code=1, oc=outcome(INV, 0, [BB], 47))),
                  ("with pages as a string", receipt(code=1, oc=dict(outcome(INV, 1, [BB], 47), pages=BB))),
                  ("with a boolean count", receipt(code=1, oc=outcome(INV, 1, [BB], 47, bad_lines=True))),
                  ("with no skipped flag", receipt(code=1, oc=outcome(INV, 1, [BB], 47, skipped=None)))):
    g = gr.grade_run(INV, [stop(es="1", rc=_rc)])
    check("A33 an exit 1 with the outcome record %s is NO-RECEIPT, never a pass" % _lab, g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(oc=None))])
check("A34 an exit 0 with no outcome record is NO-RECEIPT (the cursor cannot be checked)", g["outcome"] == "NO-RECEIPT", g)
g = g1(code=0, cursor=None)
check("A35 C-2: exit 0, nothing behind, no cursor is CURSOR-LOST, not a pass", g["outcome"] == "CURSOR-LOST"
      and g.get("kind") == "cursor-lost", g)
check("A36 ...and it counts against the verdict", gr.verdict(runs("PASS", "CURSOR-LOST", "PASS"))[0] == "NOT-FIXED")
g = g1(code=0, behind=2)
check("A37 C-4: an exit 0 still two behind is a PASS named catch-up, not normal", g["outcome"] == "PASS"
      and g.get("kind") == "catch-up", g)
g = g1(code=0)
check("A38 C-4: nothing behind on a live cursor is named normal", g.get("kind") == "normal" and g["outcome"] == "PASS", g)
g = gr.grade_run(INV, [stop(es="1", rc=receipt(code=1, four=gr.LEG3_BYTES, oc=outcome(INV, 1, [BB], 47)))])
check("A39 a catch-up run over the memory line is BOUND-BREACHED (legs 3-4 still apply)", g["outcome"] == "BOUND-BREACHED", g)

_I = ["%032x" % i for i in range(1, 6)]


def _mrun(i, code, **kw):
    return stop(inv=_I[i], es=str(code), rc=receipt(inv=_I[i], code=code, oc=outcome(_I[i], code, **kw)))


_cu = dict(code=1, pages=[BB], behind=47)
_H = 3600.0
_T0 = 1_766_000_000.0 - 1_766_000_000.0 % _H + 300      # five minutes past an hour


def _starts(*hours):
    return {_I[i]: _T0 + h * _H for i, h in enumerate(hours)}


_hourly = _starts(0, 1, 2, 3, 4)
res = gr.grade(_I[:3], {_I[i]: [_mrun(i, **_cu)] for i in range(3)}, expected_catchup=5, starts=_hourly)
check("A40 C-4: three catch-up PASSES are FIXED for the install but NOT close-ready",
      res["verdict"] == "FIXED" and res["close_ready"] is False and "C-4" in res["close_why"], res)
_four = dict({_I[i]: [_mrun(i, **_cu)] for i in range(3)}, **{_I[3]: [_mrun(3, 0)]})
res = gr.grade(_I[:4], _four, starts=_hourly)
check("A41 C-4: ...a steady normal PASS after them (1 bucket over a 1 h cadence) is close-ready, no open item",
      res["close_ready"] is True and res["close_open_item"] is None and res["runs"][3]["steady"] is True
      and res["runs"][3]["cadence_hours"] == 1, res)
res = gr.grade(_I[:4], _four, expected_catchup=3, starts=_hourly)
check("A42 C-2/C-5: N = runs before the first steady run, compared",
      res["prediction"] == {"expected": 3, "observed": 3, "complete": True, "match": True}, res.get("prediction"))
res = gr.grade(_I[:4], _four, expected_catchup=5, starts=_hourly)
check("A43 C-2: a wrong published count is a miss", res["prediction"]["match"] is False, res.get("prediction"))
res = gr.grade(_I[:2], {_I[i]: [_mrun(i, **_cu)] for i in range(2)}, expected_catchup=5, starts=_hourly)
check("A44 C-2: no steady run yet leaves the comparison open", res["prediction"]["complete"] is False
      and res["prediction"]["match"] is None, res.get("prediction"))
res = gr.grade(_I[:4], _four, starts=None)
check("A44b no observed starts: nothing is steady and the close waits, saying why", res["close_ready"] is False
      and res["runs"][3]["steady"] is None and "observed start" in res["runs"][3]["steady_why"], res)
_two = dict({_I[i]: [_mrun(i, **_cu)] for i in range(3)}, **{_I[3]: [_mrun(3, 0, behind=1)]})
res = gr.grade(_I[:4], _two, expected_catchup=3, starts=_starts(0, 2, 4, 6))
check("A44c C-4 at a 2 h cadence: a run 1 behind that read 2 buckets is steady, closes, and carries the open item"
      " with the cadence; C-5: the prediction completes", res["close_ready"] is True and res["runs"][3]["steady"] is True
      and res["runs"][3]["kind"] == "catch-up" and "cadence 2 h" in (res["close_open_item"] or "")
      and "buckets_behind 1" in res["close_open_item"] and res["prediction"]["complete"] is True, res)
res = gr.grade(_I[:2], {_I[0]: [_mrun(0, 0)], _I[1]: [_mrun(1, 0)]}, starts=_starts(0, 1))
check("A44d C-4 (ii): run 1 is never steady, even caught up; run 2 is", res["runs"][0]["steady"] is False
      and "run 1 of the population has no predecessor" in res["runs"][0]["steady_why"]
      and res["runs"][1]["steady"] is True, res)
_kill = {_I[0]: [_mrun(0, **_cu)], _I[1]: [stop(inv=_I[1], result="oom-kill", ec="killed", es="KILL", rc=None)],
         _I[2]: [_mrun(2, 0)]}
res = gr.grade(_I[:3], _kill, starts=_starts(0, 1, 2))
check("A44e C-4 (i): the cadence comes from the previous OBSERVED start, a killed run's included (1 h, steady)",
      res["runs"][2]["cadence_hours"] == 1 and res["runs"][2]["steady"] is True, res["runs"][2])
res = gr.grade(_I[:2], {_I[0]: [_mrun(0, **_cu)], _I[1]: [_mrun(1, **_cu)]}, starts=_starts(0, 2))
check("A44f a run that read 48 buckets over a 2 h cadence is not steady", res["runs"][1]["steady"] is False, res["runs"][1])
_sk = {_I[0]: [_mrun(0, 0)], _I[1]: [skip_stop(_I[1])], _I[2]: [_mrun(2, 0, behind=1)]}
res = gr.grade(_I[:3], _sk, starts=_starts(0, 1, 2))
check("A44m the one predecessor rule: a lock skip is passed over, so a run reading 2 buckets 2 h after the last run"
      " that read is steady (cadence 2, not 1)", res["runs"][1]["outcome"] == "LOCK-BUSY"
      and res["runs"][2]["cadence_hours"] == 2 and res["runs"][2]["steady"] is True, res["runs"][2])
res = gr.grade(_I[:2], {_I[0]: [skip_stop(_I[0])], _I[1]: [_mrun(1, 0)]}, starts=_starts(0, 1))
check("A44n only a lock skip before it: no predecessor that read, so not steady", res["runs"][1]["steady"] is False
      and "no predecessor that read" in res["runs"][1]["steady_why"], res["runs"][1])
_pk = {_I[0]: [_mrun(0, **_cu)], _I[1]: [skip_stop(_I[1])], _I[2]: [_mrun(2, **_cu)], _I[3]: [_mrun(3, 0)]}
res = gr.grade(_I[:4], _pk, expected_catchup=2, starts=_starts(0, 1, 2, 3))
check("A44o C-2/C-5: a lock skip is not counted toward the observed N (it read nothing)",
      res["prediction"] == {"expected": 2, "observed": 2, "complete": True, "match": True}, res.get("prediction"))
res = gr.grade(_I[:2], {_I[0]: [_mrun(0, 0)], _I[1]: [_mrun(1, 0, too_old=3)]}, starts=_starts(0, 1))
check("A44g a run that skipped buckets as too old is not steady", res["runs"][1]["steady"] is False, res["runs"][1])
res = gr.grade(_I[:2], {_I[0]: [_mrun(0, 0)], _I[1]: [_mrun(1, 0, behind=1)]},
               starts={_I[0]: _T0 + 50 * 60, _I[1]: _T0 + 50 * 60 + 1.98 * _H})
check("A44h the cadence is clock-hour boundaries: a 1.98 h gap crossing two hours is a 2 h cadence",
      res["runs"][1]["cadence_hours"] == 2 and res["runs"][1]["steady"] is True, res["runs"][1])
res = gr.grade(_I[:3], dict(_kill, **{_I[1]: [_mrun(1, 0, cursor=None)]}), expected_catchup=1, starts=_starts(0, 1, 2))
check("A44i a cursor-lost run voids the comparison rather than matching it, and is never steady",
      res["prediction"]["complete"] is True and res["prediction"]["match"] is None
      and "lost its cursor" in res["prediction"]["why"] and res["runs"][1]["steady"] is False, res["prediction"])
def _raises(fn, exc):
    try:
        fn()
    except exc:
        return True
    return False


res = gr.grade(_I[:2], {_I[0]: [_mrun(0, 0)], _I[1]: [_mrun(1, 0, buckets_read=0)]},
               starts={_I[0]: _T0, _I[1]: _T0 + 600})
check("A44k two starts inside one clock hour: a run that read nothing is NOT steady and the close does not land on it",
      res["runs"][1]["cadence_hours"] == 0 and res["runs"][1]["steady"] is False and res["close_ready"] is False, res["runs"][1])
check("A44l deploy_boundary: a run before the stamp refuses, a run with no start refuses, a clean set carries both",
      _raises(lambda: gr.deploy_boundary(_I[:2], _starts(0, 1), _T0 + 1), gr.Refusal)
      and _raises(lambda: gr.deploy_boundary(_I[:2], {_I[0]: _T0}, _T0 - 1), gr.Refusal)
      and gr.deploy_boundary(_I[:2], _starts(0, 1), _T0) == {"installed_at": _T0, "earliest_observed_start": _T0})
_jl = [json.dumps({"_SYSTEMD_UNIT": gr.UNIT, "_SYSTEMD_INVOCATION_ID": INV, "__REALTIME_TIMESTAMP": "2000000"}),
       json.dumps({"UNIT": gr.UNIT, "INVOCATION_ID": INV, "__REALTIME_TIMESTAMP": "1500000"}),
       json.dumps({"_SYSTEMD_UNIT": "other.service", "_SYSTEMD_INVOCATION_ID": INV2, "__REALTIME_TIMESTAMP": "1"}),
       json.dumps({"_SYSTEMD_UNIT": gr.UNIT, "_SYSTEMD_INVOCATION_ID": INV2}), ""]
check("A44j journal_starts: the earliest timestamp per invocation of the unit, in seconds; no time adds none",
      gr.journal_starts(_jl) == {INV: 1.5}, gr.journal_starts(_jl))

from datetime import datetime, timezone  # noqa: E402
_p = gr.predict_catchup("2026-12-15T13", datetime(2026, 12, 24, 15, 5, tzinfo=timezone.utc))
check("A45 C-2: cursor 12-15T13, first run 12-24 15:05Z: 218 unread, N=5 runs before steady, the 6th steady+normal",
      _p["runs"][0]["unread"] == 218 and _p["runs_before_steady"] == 5 and _p["catchup_runs"] == 5
      and _p["paging_runs"] == 5 and _p["first_steady_run"] == 6 and _p["first_normal_run"] == 6, _p)
_p = gr.predict_catchup("2026-12-15T13", datetime(2026, 12, 25, 11, 5, tzinfo=timezone.utc))
check("A46 C-2: a first run at 12-25 11:05Z: N=6, 5 of them paging, the 7th steady and normal",
      _p["runs_before_steady"] == 6 and _p["paging_runs"] == 5 and _p["first_steady_run"] == 7
      and _p["first_normal_run"] == 7, _p)
_p = gr.predict_catchup("2026-12-15T13", datetime(2026, 12, 25, 11, 5, tzinfo=timezone.utc), period_hours=2)
check("A46b a two-hour cadence: 6 catch-up runs, all 6 paging, steady at run 7 -- and NO normal run ever "
      "(steady buckets_behind is 1), while run 1's exact figures do not move",
      _p["runs_before_steady"] == 6 and _p["paging_runs"] == 6 and _p["first_steady_run"] == 7
      and _p["first_normal_run"] is None and _p["runs"][-1]["buckets_behind"] == 1
      and _p["run1_exact"] == {"unread": 238, "read": 48, "buckets_behind": 237, "buckets_skipped_too_old": 190}, _p)
check("A46c run 1's buckets_behind is follow_up's own formula: read - 1 + skipped-too-old",
      _p["run1_exact"]["buckets_behind"] == _p["run1_exact"]["read"] - 1 + _p["run1_exact"]["buckets_skipped_too_old"])
for _bad in (0, -1, 1.5, True):
    try:
        gr.predict_catchup("2026-12-15T13", datetime(2026, 12, 25, 11, 5, tzinfo=timezone.utc), period_hours=_bad)
        check("A46d a cadence of %r refuses" % (_bad,), False)
    except ValueError:
        check("A46d a cadence of %r refuses" % (_bad,), True)
_p = gr.predict_catchup("2026-12-25T10", datetime(2026, 12, 25, 11, 5, tzinfo=timezone.utc))
check("A47 C-2 control: a current cursor predicts no catch-up and run 1 normal -- but N=1, as run 1 is never steady",
      _p["catchup_runs"] == 0 and _p["first_normal_run"] == 1 and _p["runs_before_steady"] == 1
      and _p["first_steady_run"] == 2, _p)
import ast  # noqa: E402
_fu = {}
for _n in ast.parse(open(os.path.join(PKG, "follow_up.py"), encoding="utf-8").read()).body:
    if isinstance(_n, ast.Assign) and len(_n.targets) == 1 and isinstance(_n.targets[0], ast.Name):
        _fu[_n.targets[0].id] = _n.value
_backlog = {e.value for e in _fu["BACKLOG_PAGES"].args[0].elts}
check("A48b the grader's sample cadence is the parent's", gr.SAMPLE_S == mr.SAMPLE_S, (gr.SAMPLE_S, mr.SAMPLE_S))
check("A48 the grader's figures are follow_up.py's: the bucket bound, the page threshold, the backlog arms",
      ast.literal_eval(_fu["CATCHUP_MAX_BUCKETS"]) == gr.CATCHUP_MAX_BUCKETS
      and ast.literal_eval(_fu["BUCKETS_BEHIND_PAGE"]) == gr.BUCKETS_BEHIND_PAGE
      and gr.CATCHUP_PAGES == _backlog | {gr.CATCHUP_PAGE}, (_backlog, gr.CATCHUP_PAGES))
d = tempfile.mkdtemp(prefix="tw-p10p-")
try:
    with open(os.path.join(d, "c.json"), "w") as fh:
        json.dump({"last_bucket": "2026-12-15T13", "consumed_from": "2026-11-01T00"}, fh)
    check("A49 --predict reads the before-copy's cursor file (exit 0)",
          gr.main(["--predict", "--cursor-file", os.path.join(d, "c.json"), "--first-run", "2026-12-24T15:05Z"]) == 0)
    with open(os.path.join(d, "bad.json"), "w") as fh:
        json.dump({}, fh)
    check("A50 --predict on a cursor file with no last_bucket refuses (exit 2)",
          gr.main(["--predict", "--cursor-file", os.path.join(d, "bad.json"), "--first-run", "2026-12-24T15:05Z"]) == 2)
    check("A51 grading without --mirror refuses (exit 2)", gr.main(["--journal", os.path.join(d, "c.json")]) == 2)
    _md = os.path.join(d, "m")
    os.makedirs(_md)
    for _i, _rec in enumerate([_mrun(0, **_cu), _mrun(1, 0)]):
        with open(os.path.join(_md, "%d.json" % _i), "w") as fh:
            json.dump(_rec, fh)
    with open(os.path.join(d, "j.json"), "w") as fh:
        for _i, _h in ((0, 0), (1, 1)):
            fh.write(json.dumps({"_SYSTEMD_UNIT": gr.UNIT, "_SYSTEMD_INVOCATION_ID": _I[_i],
                                 "__REALTIME_TIMESTAMP": str(int((_T0 + _h * _H) * 1e6))}) + NL)
    import contextlib  # noqa: E402
    import io  # noqa: E402
    _buf = io.StringIO()
    with contextlib.redirect_stdout(_buf):
        _rc = gr.main(["--mirror", _md, "--journal", os.path.join(d, "j.json"), "--expect-catchup", "1",
                       "--installed-at", time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(_T0 - 60))])
    _out = json.loads(_buf.getvalue())
    check("A52 end to end: the CLI reads observed starts from the journal, so run 2 is steady and N=1 matches;"
          " the install stamp and the earliest start are carried",
          _rc == 0 and _out["runs"][1]["steady"] is True and _out["runs"][1]["observed_start"] == _T0 + _H
          and _out["prediction"]["match"] is True and _out["deploy_boundary"] == {
              "installed_at": _T0 - 60, "earliest_observed_start": _T0}, _out.get("deploy_boundary"))
    _jargs = ["--mirror", _md, "--journal", os.path.join(d, "j.json")]
    _err = io.StringIO()
    with contextlib.redirect_stderr(_err):
        _rc = gr.main(_jargs)
    check("A53 grading with no install stamp refuses (exit 2), naming the missing stamp -- not a parse accident",
          _rc == 2 and "--installed-at are required" in _err.getvalue(), _err.getvalue())
    check("A54 a stamp AFTER run 1 started refuses: the population straddles the deploy (exit 2)",
          gr.main(_jargs + ["--installed-at", time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(_T0 + 60))]) == 2)
    check("A55 a stamp with no time zone refuses (exit 2)", gr.main(_jargs + ["--installed-at", "2026-12-25T11:00:00"]) == 2)
    with open(os.path.join(_md, "zz.json"), "w") as fh:
        json.dump({"tag": "x"}, fh)
    with open(os.path.join(_md, "zy.json"), "w") as fh:
        json.dump(dict(_mrun(4, 0), invocation=_I[4]), fh)
    _buf = io.StringIO()
    with contextlib.redirect_stdout(_buf):
        _rc = gr.main(_jargs + ["--installed-at", time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(_T0 - 60))])
    _out = json.loads(_buf.getvalue()) if _rc == 0 else {}
    check("A56 a mirror record with no invocation is a NAMED unmatched bucket beside a real one, not a traceback",
          _rc == 0 and _out["unmatched_records"] == sorted([_I[4], "<no invocation: zz.json>"]), _out.get("unmatched_records"))
finally:
    shutil.rmtree(d, ignore_errors=True)

print(NL + "=== B. THE STOP-POST READER: systemd's verdict, the cgroup, the tombstone, the receipt, safely")
d = tempfile.mkdtemp(prefix="tw-p10s-")
try:
    cg = os.path.join(d, "cg")
    os.makedirs(cg)
    with open(os.path.join(cg, "memory.peak"), "w") as fh:
        fh.write("536870912\n")
    with open(os.path.join(cg, "memory.events"), "w") as fh:
        fh.write("low 0\nhigh 0\nmax 3330\noom 1\noom_kill 1\n")
    root = os.path.join(d, "root")
    os.makedirs(os.path.join(root, "dead"))
    os.makedirs(os.path.join(root, "measure"))
    with open(os.path.join(root, "dead", "dead.jsonl"), "w") as fh:
        fh.write('{"mint":"a"}\n{"mint":"b"}\n{"mint":"c"}\n')
    with open(os.path.join(root, "measure", INV + ".json"), "w") as fh:
        json.dump(receipt(), fh)
    env = {"INVOCATION_ID": INV, "SERVICE_RESULT": "oom-kill", "EXIT_CODE": "killed", "EXIT_STATUS": "9",
           "TOKEN_WATCH_ROOT": root}
    uid = os.getuid() if hasattr(os, "getuid") else 0
    if LINUX:
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B1 systemd's verdict is carried as given", rec["service_result"] == "oom-kill"
              and rec["exit_code"] == "killed" and rec["exit_status"] == "9", rec)
        check("B2 memory.peak and memory.events are read", rec["memory_peak_bytes"] == 536870912
              and rec["memory_events"]["oom_kill"] == 1, rec)
        check("B3 F-6: tombstone bytes and line count", rec["dead_jsonl_lines"] == 3 and rec["dead_jsonl_bytes"] == 39, rec)
        check("B4 the parent's receipt is copied whole", rec["receipt"] == receipt() and rec["faults"] == [], rec)
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid + 1)
        check("B5 a file not owned by the service account is refused (receipt and tombstone)",
              rec["receipt"] is None and rec["dead_jsonl_lines"] is None
              and any("receipt" in f for f in rec["faults"]), rec)
        os.rename(os.path.join(root, "measure", INV + ".json"), os.path.join(d, "secret.json"))
        os.symlink(os.path.join(d, "secret.json"), os.path.join(root, "measure", INV + ".json"))
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B6 a symlinked receipt is refused (O_NOFOLLOW)", rec["receipt"] is None
              and any("receipt" in f for f in rec["faults"]), rec)
        os.unlink(os.path.join(root, "measure", INV + ".json"))
        shutil.rmtree(os.path.join(root, "measure"))
        os.makedirs(os.path.join(d, "elsewhere"))
        shutil.move(os.path.join(d, "secret.json"), os.path.join(d, "elsewhere", INV + ".json"))
        os.symlink(os.path.join(d, "elsewhere"), os.path.join(root, "measure"))
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B7 a symlinked DIRECTORY on the way is refused too", rec["receipt"] is None, rec)
        os.unlink(os.path.join(root, "measure"))
        os.makedirs(os.path.join(root, "measure"))
        with open(os.path.join(root, "measure", INV + ".json"), "w") as fh:
            fh.write(" " * (sp.RECEIPT_MAX + 1))
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B8 an oversized receipt is refused", rec["receipt"] is None
              and any("over" in f for f in rec["faults"]), rec)
        with open(os.path.join(root, "measure", INV + ".json"), "w") as fh:
            fh.write("[1, 2]")
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B9 a receipt that is not a JSON object is refused", rec["receipt"] is None, rec)
        os.unlink(os.path.join(root, "measure", INV + ".json"))
        rec = sp.collect(env, cg_finder=lambda: cg, uid_of=lambda: uid)
        check("B10 an absent receipt is a named fault, not a crash", "receipt: absent" in rec["faults"], rec)
    else:
        for n in range(1, 11):
            skip("B%d stop-post file safety" % n)
    rec = sp.collect(dict(env, INVOCATION_ID="../../etc/passwd"), cg_finder=lambda: cg, uid_of=lambda: uid)
    check("B11 a malformed invocation id is refused and no receipt path is built from it",
          rec["invocation"] is None and rec["receipt"] is None, rec)
    out = []
    mirror = os.path.join(d, "mirror")
    rc = sp.main(env=dict(env), emit=out.append, mirror=mirror, cg_finder=lambda: cg, uid_of=lambda: uid)
    files = os.listdir(mirror) if os.path.isdir(mirror) else []
    check("B12 main writes ONE mirror record and ONE journal line, and exits 0", rc == 0 and len(files) == 1
          and len(out) == 1 and out[0].startswith(sp.TAG + " ") and files[0].endswith("-%s.json" % INV), (rc, files, out))
    rc = sp.main(env={}, emit=out.append, mirror=os.path.join(d, "nope", "\0bad"), cg_finder=lambda: 1 / 0)
    check("B13 every fault is recorded and it still exits 0 (the unit is never failed by its reader)", rc == 0
          and "mirror" in out[-1], out[-1][:300])
finally:
    shutil.rmtree(d, ignore_errors=True)

print(NL + "=== S. THE SAMPLER (portable): a missing memory.stat term is counted as an error, never read as zero")
d = tempfile.mkdtemp(prefix="tw-p10s-")
try:
    _full = {"anon": 1000, "slab_unreclaimable": 20, "kernel_stack": 30, "pagetables": 40}
    with open(os.path.join(d, "memory.stat"), "w", encoding="ascii") as fh:
        fh.write("".join("%s %d\n" % kv for kv in _full.items()) + "file 999\n")
    _s = mr.Sampler(d)
    _s.sample(1.0)
    check("S1 POSITIVE CONTROL: a full memory.stat is one sample whose four-term value is the sum of the four",
          _s.samples == 1 and _s.errors == 0 and _s.four_term_max == sum(_full[k] for k in mr.FOUR_TERMS), vars(_s))
    for _drop in mr.FOUR_TERMS:
        with open(os.path.join(d, "memory.stat"), "w", encoding="ascii") as fh:
            fh.write("".join("%s %d\n" % kv for kv in _full.items() if kv[0] != _drop))
        _s = mr.Sampler(d)
        _s.sample(1.0)
        check("S2 memory.stat without %s is an ERROR, not a sample with that term at zero (leg 3's quantity)" % _drop,
              _s.samples == 0 and _s.errors == 1 and _s.four_term_max is None and "KeyError" in (_s.first_error or ""),
              vars(_s))
finally:
    shutil.rmtree(d, ignore_errors=True)

print(NL + "=== F. THE CURSOR-LOST GUARD (ops/followup_cursor_guard.py): three states, a stop that is read back, a page that names which (ruling B)")


def _sprec(cb="2026-12-25T10", inv=INV, rc_inv=None, oc_inv=None, oc="default", rc="default", key=True,
           skipped=False, es="0"):
    o = {"invocation": oc_inv or inv}
    if skipped != "absent":
        o["skipped"] = skipped
    if key:
        o["cursor_before"] = cb
    r = {"invocation": rc_inv or inv, "child_outcome": o if oc == "default" else oc}
    return {"invocation": inv, "receipt": r if rc == "default" else rc, "exit_status": es,
            "faults": ["receipt: absent"] if rc is None else []}


_HD = tempfile.mkdtemp(prefix="tw-p10hold-")
_HOLD = os.path.join(_HD, "guard", "followup-cursor-lost.hold")


check("F1 POSITIVE CONTROL: receipt + outcome + JSON null cursor is LOST", fg.cursor_state(_sprec(cb=None))[0] == "lost")
check("F2 a bucket is PRESENT", fg.cursor_state(_sprec()) == ("present", "2026-12-25T10"))
for _lab, _r in (("no receipt", _sprec(rc=None)), ("receipt invocation mismatch", _sprec(cb=None, rc_inv=INV2)),
                 ("no outcome", _sprec(oc=None)), ("outcome invocation mismatch", _sprec(cb=None, oc_inv=INV2)),
                 ("no cursor_before key", _sprec(key=False)), ("a non-bucket string", _sprec(cb="yesterday")),
                 ("a number", _sprec(cb=0)), ("no invocation id", dict(_sprec(cb=None), invocation=None))):
    check("F3 %s is CANNOT-TELL, never lost" % _lab, fg.cursor_state(_r)[0] == "cannot-tell", fg.cursor_state(_r))
check("F3b a missing receipt names the stop-post's own fault", "receipt: absent" in fg.cursor_state(_sprec(rc=None))[1])
# ⛔ Langston's blocker on 692cbefd5: a held-lock skip leaves cursor_before null and must never read as LOST
check("F3c POSITIVE CONTROL for the gate: not skipped, exit 1, null cursor is still LOST",
      fg.cursor_state(_sprec(cb=None, es="1"))[0] == "lost")
check("F3d a HELD-LOCK SKIP (skipped True, exit 75) with a null cursor is SKIPPED, never lost",
      fg.cursor_state(_sprec(cb=None, skipped=True, es="75"))[0] == "skipped", fg.cursor_state(_sprec(cb=None, skipped=True, es="75")))
for _lab, _r in (("skipped True with exit 0", _sprec(cb=None, skipped=True, es="0")),
                 ("skipped absent", _sprec(cb=None, skipped="absent")),
                 ("skipped None", _sprec(cb=None, skipped=None)),
                 ("not skipped but exit 75", _sprec(cb=None, es="75")),
                 ("a signal (KILL)", _sprec(cb=None, es="KILL")),
                 ("no exit status", _sprec(cb=None, es=None)),
                 ("exit 2", _sprec(cb=None, es="2"))):
    _st = fg.cursor_state(_r)
    check("F3e %s with a null cursor is CANNOT-TELL naming both values, never lost" % _lab,
          _st[0] == "cannot-tell" and "skipped=" in _st[1] and "exited" in _st[1], _st)


class _R:
    def __init__(self, rc=0, out="", err=""):
        self.returncode, self.stdout, self.stderr = rc, out, err


class _Fake:
    """Stands in for the stop-post's `subprocess` module: records each argv, answers from a script."""
    def __init__(self, answers, clock=None, cost=0.0):
        self.calls, self.answers, self.timeouts, self.clock, self.cost = [], list(answers), [], clock, cost

    def run(self, argv, **kw):
        self.calls.append(list(argv))
        self.timeouts.append(kw.get("timeout"))
        if self.clock is not None:
            self.clock[0] += self.cost
        a = self.answers.pop(0) if self.answers else _R()
        if isinstance(a, Exception):
            raise a
        return a


_real_fg_subprocess = fg.subprocess
_ok = "LoadState=loaded\nActiveState=inactive\n"
try:
    _f = _Fake([_R(0), _R(0, _ok)])
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None)
    check("F4 POSITIVE CONTROL: --no-block stop, then a read-back of loaded+inactive, is CONFIRMED", _c is True
          and _f.calls == [["systemctl", "--no-block", "stop", fg.TIMER],
                           ["systemctl", "show", "--property=LoadState,ActiveState", fg.TIMER]], (_c, _d, _f.calls))
    _f = _Fake([_R(0)] + [_R(0, "LoadState=not-found\nActiveState=inactive\n")] * 3)
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None, tries=3)
    check("F5 a unit that does not exist reads inactive at exit 0 -- and is NOT a confirmed stop", _c is False
          and len(_f.calls) == 4, (_c, _d))
    _f = _Fake([_R(0)] + [_R(0, "LoadState=loaded\nActiveState=active\n")] * 3)
    fg.subprocess = _f
    _naps = []
    _c, _d = fg.stop_timer(sleep=_naps.append, tries=3, pause=0.25)
    check("F6 a timer still active after the tries is NOT confirmed, and the read-back paused between tries",
          _c is False and _naps == [0.25] * 3, (_c, _d, _naps))
    _f = _Fake([_R(5, err="Failed to stop")])
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None)
    check("F7 a failed systemctl stop is NOT confirmed and is not read back as if it worked",
          _c is False and "exited 5" in _d and len(_f.calls) == 1, (_c, _d))
    _f = _Fake([OSError("no systemctl")])
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None)
    check("F8 a stop that cannot run is NOT confirmed", _c is False and "could not run" in _d, _d)
    _f = _Fake([_R(0), _R(1, _ok), _R(0, _ok)])
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None, tries=3)
    check("F9 a read-back that exits non-zero does not count even with the right text; the next one does",
          _c is True and len(_f.calls) == 3, (_c, _f.calls))
    _clk = [0.0]
    _f = _Fake([_R(0)] + [_R(0, "LoadState=loaded\nActiveState=active\n")] * 10, clock=_clk, cost=14.0)
    fg.subprocess = _f
    _c, _d = fg.stop_timer(sleep=lambda s: None, clock=lambda: _clk[0])
    check("F9b the stop and its read-back stop on the WALL-CLOCK budget, not only on tries; no call is given more"
          " time than is left", _c is False and "budget ran out" in _d and _clk[0] <= fg.STOP_BUDGET_S + fg.CALL_TIMEOUT_S
          and len(_f.calls) < 11 and all(_to is not None and _to <= fg.CALL_TIMEOUT_S for _to in _f.timeouts),
          (_c, _d, _clk, _f.timeouts))
    _clk = [0.0]
    _f = _Fake([_R(0)] + [_R(0, "LoadState=loaded\nActiveState=active\n")] * 10, clock=_clk, cost=25.0)
    fg.subprocess = _f
    fg.stop_timer(sleep=lambda s: None, clock=lambda: _clk[0])
    check("F9c each call's timeout is cut to the time left (55 s left -> 15; 10 s left -> 10)",
          _f.timeouts[:3] == [fg.CALL_TIMEOUT_S, fg.CALL_TIMEOUT_S, 10.0], _f.timeouts)
    _src = open(os.path.join(PKG, "ops", "followup_cursor_guard.py"), encoding="utf-8").read()
    check("F10 the literal timer name in both argvs is TIMER (the fence needs literals; this keeps them one name)",
          _src.count('"%s"' % fg.TIMER) == 3, _src.count('"%s"' % fg.TIMER))

    _mints = []
    _f = _Fake([_R(0), _R(0, _ok)])
    fg.subprocess = _f
    _did = fg.act(_sprec(cb=None), {"SERVICE_RESULT": "success"}, mint=lambda **k: _mints.append(k) or True,
                  sleep=lambda s: None, hold=_HOLD)
    check("F11 LOST: the timer is stopped and confirmed, and ONE critical page carries the repair steps",
          _did["state"] == "lost" and _did["timer_stopped"] is True and _did["paged"] is True and len(_mints) == 1
          and _mints[0]["severity"] == "critical" and _mints[0]["dedupe_key"] == fg.LOST_KEY
          and "CONFIRMED" in _mints[0]["body"] and "tell PM BEFORE the write" in _mints[0]["body"]
          and "per re-read hour" in _mints[0]["body"] and "NOT DURABLE" in _mints[0]["body"]
          and "next reboot" in _mints[0]["body"], (_did, _mints))
    _hb = open(_HOLD, encoding="ascii").read() if os.path.exists(_HOLD) else ""
    check("F11b LOST writes the HOLD (naming the invocation) and the page says so and makes its removal a repair step",
          _did.get("held") is True and INV in _hb and "Hold WRITTEN" in _mints[0]["body"]
          and ("(4) remove %s" % _HOLD) in _mints[0]["body"], (_did, _hb))
    _b = _mints[0]["body"]
    check("F11d the alert is resolved LAST, after the timer start and a normal record-producing run, and the page says "
          "the row is the hold's only trace (Langston (e))", 0 <= _b.find("(5) start the timer") < _b.find("(7) ONLY THEN resolve")
          and "OnFailure= never fires" in _b and "install_storage" not in _b, _b[-900:])
    check("F11e before the timer starts, the page has the reader clear an active per-unit failure row, else the "
          "restarted run's failure is silent (Langston, review of 2d7074760)",
          0 <= _b.find("token-watch-unit-failed-token-watch-followup.service") < _b.find("(5) start the timer"), _b[-1200:])
    os.remove(_HOLD)
    _mints = []
    fg.subprocess = _Fake([_R(0), _R(0, _ok)])
    _bad = os.path.join(_HD, "afile")
    open(_bad, "w").close()
    _did = fg.act(_sprec(cb=None), {"SERVICE_RESULT": "success"}, mint=lambda **k: _mints.append(k) or True,
                  sleep=lambda s: None, hold=os.path.join(_bad, "x.hold"))
    check("F11c a hold that cannot be written still stops the timer and pages, and the page says to create it by hand",
          _did.get("held") is False and _did["timer_stopped"] is True and len(_mints) == 1
          and "Hold NOT WRITTEN" in _mints[0]["body"], (_did, _mints))
    _mints = []
    fg.subprocess = _Fake([_R(5, err="nope")])
    _did = fg.act(_sprec(cb=None), {"SERVICE_RESULT": "exit-code"}, mint=lambda **k: _mints.append(k) or True,
                  sleep=lambda s: None, hold=_HOLD)
    check("F12 LOST with an unconfirmed stop still pages, and says to stop it by hand",
          _did["timer_stopped"] is False and len(_mints) == 1 and "NOT CONFIRMED" in _mints[0]["body"]
          and "NOT stopped" in _mints[0]["title"], (_did, _mints))
    for _res, _want in (("success", 1), ("exit-code", 1), ("oom-kill", 0), ("timeout", 0), (None, 0)):
        _mints = []
        _f = _Fake([])
        fg.subprocess = _f
        _did = fg.act(_sprec(rc=None), {"SERVICE_RESULT": _res}, mint=lambda **k: _mints.append(k) or True,
                      sleep=lambda s: None, hold=_HOLD)
        check("F13 CANNOT-TELL on result %s: the timer is NEVER touched; only a healthy result (success or the"
              " catch-up exit-code) pages (%d)"
              % (_res, _want), _did["state"] == "cannot-tell" and _f.calls == [] and len(_mints) == _want
              and all(m["severity"] == "warning" and m["dedupe_key"] == fg.UNREAD_KEY
                      and "does NOT apply" in m["body"] for m in _mints), (_did, _mints))
    _mints = []
    _f = _Fake([])
    fg.subprocess = _f
    if os.path.exists(_HOLD):
        os.remove(_HOLD)                                     # left by F12's LOST; F14b asserts the skip writes none
    _did = fg.act(_sprec(cb=None, skipped=True, es="75"), {"SERVICE_RESULT": "exit-code"},
                  mint=lambda **k: _mints.append(k) or True, sleep=lambda s: None, hold=_HOLD)
    check("F14b A HELD-LOCK SKIP: no hold, no timer call, no page", _did["state"] == "skipped" and _f.calls == []
          and _mints == [] and not os.path.exists(_HOLD), (_did, _mints))
    _mints = []
    _f = _Fake([])
    fg.subprocess = _f
    _did = fg.act(_sprec(), {"SERVICE_RESULT": "success"}, mint=lambda **k: _mints.append(k) or True, hold=_HOLD)
    check("F14 PRESENT: nothing is stopped and nothing pages", _did["state"] == "present" and _f.calls == []
          and _mints == [], _did)
    fg.subprocess = _Fake([_R(0), _R(0, _ok)])
    _did = fg.act(_sprec(cb=None), {}, mint=lambda **k: 1 / 0, sleep=lambda s: None, hold=_HOLD)
    check("F15 a page that raises is recorded as a fault, never raised", "fault" in _did, _did)
finally:
    fg.subprocess = _real_fg_subprocess
check("F16 the real subprocess module is restored", fg.subprocess is subprocess)


# the guard's own entry: it reads only the record measure_stoppost mirrored for this invocation
check("F17 the guard reads the same review folder measure_stoppost mirrors to", fg.MIRROR == sp.MIRROR)
_unit = open(os.path.join(PKG, "systemd", "token-watch-followup.service"), encoding="utf-8").read().splitlines()
_posts = [ln for ln in _unit if ln.startswith("ExecStopPost=")]
check("F18 the unit runs the stop-post FIRST and the guard SECOND, both as root and never as a failure (-+)",
      _posts == ["ExecStopPost=-+/usr/bin/python3 /opt/token-watch/measure_stoppost.py",
                 "ExecStopPost=-+/usr/bin/python3 /opt/token-watch/ops/followup_cursor_guard.py"], _posts)
_ul = [ln for ln in _unit if ln.startswith("ConditionPathExists=")]
_unit_sect = "\n".join(_unit).split("[Service]")[0]
check("F24 the unit holds every triggered run while the guard's hold file exists ([Unit], the guard's own path)",
      _ul == ["ConditionPathExists=!" + fg.HOLD] and _ul[0] in _unit_sect, _ul)
d = tempfile.mkdtemp(prefix="tw-p10cg-")
try:
    _m = os.path.join(d, "mirror")
    _w = iter([1000.0, 2000.0, 3000.0, 4000.0])
    sp.write_mirror(dict(_sprec(), invocation=INV), _m, wall=lambda: next(_w))          # older: cursor present
    sp.write_mirror(dict(_sprec(cb=None), invocation=INV), _m, wall=lambda: next(_w))   # newest: cursor lost
    sp.write_mirror(dict(_sprec(inv=INV2)), _m, wall=lambda: next(_w))                 # another run
    try:
        fg.subprocess = _Fake([_R(0), _R(0, _ok)])
        _lines, _mints = [], []
        _rc = fg.main(env={"INVOCATION_ID": INV, "SERVICE_RESULT": "success"}, emit=_lines.append, mirror=_m,
                      mint=lambda **k: _mints.append(k) or True, sleep=lambda s: None, hold=_HOLD)
        _did = json.loads(_lines[0].split(" ", 1)[1]) if _lines else {}
        check("F19 END TO END: the guard reads the NEWEST record measure_stoppost.write_mirror left for this run, finds"
              " the cursor lost, stops the timer and pages once; exit 0", _rc == 0 and len(_lines) == 1
              and _lines[0].startswith(fg.TAG + " ") and _did.get("state") == "lost" and _did.get("timer_stopped") is True
              and len(_mints) == 1 and _did.get("record", "").endswith("-%s.json" % INV), (_rc, _lines, _mints))
        for _lab, _env, _want in (("no record for this run", {"INVOCATION_ID": "f" * 32}, "mirrored no record"),
                                  ("a bad INVOCATION_ID", {"INVOCATION_ID": "../x"}, "no valid INVOCATION_ID"),
                                  ("an unlistable folder", {"INVOCATION_ID": INV}, "cannot be listed")):
            fg.subprocess = _Fake([])
            _lines, _mints = [], []
            _mm = os.path.join(d, "absent") if _lab == "an unlistable folder" else _m
            fg.main(env=dict(_env, SERVICE_RESULT="exit-code"), emit=_lines.append, mirror=_mm,
                    mint=lambda **k: _mints.append(k) or True, sleep=lambda s: None, hold=_HOLD)
            _did = json.loads(_lines[0].split(" ", 1)[1])
            check("F20 %s is CANNOT-TELL naming why; the timer is untouched; a healthy result pages a warning" % _lab,
                  _did["state"] == "cannot-tell" and _want in _did["reason"] + _did["record"] and fg.subprocess.calls == []
                  and len(_mints) == 1 and _mints[0]["severity"] == "warning", (_did, _mints))
        with open(os.path.join(_m, "99999999T000000Z-%s.json" % INV), "w") as fh:
            fh.write(" " * (fg.RECORD_MAX + 1))
        _r, _why = fg.load_record(INV, _m)
        check("F21 a record over the size cap is refused, not parsed", _r is None and "over" in _why, _why)
        os.remove(os.path.join(_m, "99999999T000000Z-%s.json" % INV))
        with open(os.path.join(_m, "99999999T000000Z-%s.json" % INV), "w") as fh:
            json.dump(dict(_sprec(cb=None), invocation=INV2), fh)
        _r, _why = fg.load_record(INV, _m)
        check("F22 a record whose body names another invocation is refused", _r is None and "does not name" in _why, _why)
        _lines = []
        fg.main(env={"INVOCATION_ID": INV}, emit=_lines.append, mirror=_m, mint=lambda **k: 1 / 0, hold=_HOLD)
        check("F23 a fault anywhere is one journal line and exit 0, never raised", len(_lines) == 1, _lines)
    finally:
        fg.subprocess = _real_fg_subprocess
finally:
    shutil.rmtree(d, ignore_errors=True)
    shutil.rmtree(_HD, ignore_errors=True)

print(NL + "=== C. THE MEASURING PARENT: same child, exit passed through, receipt after any ending (F-2)")
if not LINUX:
    for n in range(1, 14):
        skip("C%d measuring parent" % n)
else:
    d = tempfile.mkdtemp(prefix="tw-p10m-")
    try:
        cg = os.path.join(d, "cg")
        os.makedirs(cg)
        stat = os.path.join(cg, "memory.stat")

        def write_stat(anon, slab=10, ks=20, pt=30):
            with open(stat + ".t", "w") as fh:
                fh.write("anon %d\nfile 999\nslab_unreclaimable %d\nkernel_stack %d\npagetables %d\n" % (anon, slab, ks, pt))
            os.replace(stat + ".t", stat)

        write_stat(100)
        with open(os.path.join(cg, "memory.peak"), "w") as fh:
            fh.write("12345\n")
        with open(os.path.join(cg, "memory.events"), "w") as fh:
            fh.write("max 0\noom 0\noom_kill 0\n")

        def child(body):
            p = os.path.join(d, "child_%d.py" % (len(os.listdir(d))))
            with open(p, "w") as fh:
                fh.write(textwrap.dedent(body))
            return [sys.executable, p]

        def go(argv, **kw):
            out = []
            root = kw.pop("root", os.path.join(d, "root"))
            rc = mr.run(spawn=lambda: subprocess.Popen(argv), cg_finder=kw.pop("cg_finder", lambda: cg), sample_s=0.05, emit=out.append, root=root,
                        invocation=kw.pop("invocation", INV), **kw)
            rec = json.loads(out[0].split(" ", 1)[1]) if out and out[0].startswith(mr.RECEIPT_TAG + " ") else None
            return rc, rec, out

        rc, rec, out = go(child("""
            import os, sys, time
            stat = sys.argv[1] if len(sys.argv) > 1 else None
            b = bytearray(60 * 1024 * 1024)
            for i in range(0, len(b), 4096): b[i] = 1
            time.sleep(0.3)
            sys.exit(0)
            """))
        check("C1 POSITIVE CONTROL: a clean child gives exit 0 and a receipt", rc == 0 and rec is not None
              and rec["child"] == {"how": "exited", "code": 0}, (rc, out))
        check("C2 ru_maxrss is the child's (>= the 60 MiB it touched)", rec and rec["ru_maxrss_kib"] >= 60 * 1024,
              rec and rec["ru_maxrss_kib"])
        check("C3 the four-term maximum is the sum of the four named terms only (not 'file')",
              rec and rec["four_term_max_bytes"] == 100 + 10 + 20 + 30 and rec["anon_max_bytes"] == 100, rec)
        check("C4 the receipt file holds the same record", rec and os.path.exists(rec.get("receipt_file", ""))
              and json.load(open(rec["receipt_file"]))["ru_maxrss_kib"] == rec["ru_maxrss_kib"], rec)

        def bump():
            time.sleep(0.3)
            write_stat(9000)
            time.sleep(0.3)
            write_stat(500)

        t = threading.Thread(target=bump)
        t.start()
        rc, rec, out = go(child("import time; time.sleep(1.2)"))
        t.join()
        check("C5 the maximum is a running maximum (a spike between two lower readings is kept)",
              rec and rec["anon_max_bytes"] == 9000 and rec["samples"] >= 5, rec)
        rc, rec, out = go(child("import sys; sys.exit(3)"))
        check("C6 a child exit 3 is the parent's exit 3", rc == 3 and rec["child"] == {"how": "exited", "code": 3}, rec)
        rc, rec, out = go(child("import os, signal; os.kill(os.getpid(), signal.SIGKILL)"))
        check("C7 a child killed by SIGKILL (as the memory kill does) gives 137 and a receipt", rc == 137
              and rec["child"] == {"how": "killed", "code": 9}, (rc, rec))

        def term_me(after):
            time.sleep(after)
            os.kill(os.getpid(), signal.SIGTERM)

        t = threading.Thread(target=term_me, args=(0.4,))
        t.start()
        rc, rec, out = go(child("import time; time.sleep(30)"), term_grace_s=5)
        t.join()
        check("C8 SIGTERM is forwarded; a child that honours it ends by TERM, no SIGKILL needed",
              rec and rec["sigterm_received"] and rec["sigterm_forwarded"] and not rec["sigkill_by_parent"]
              and rec["child"] == {"how": "killed", "code": 15} and rc == 143, (rc, rec))
        t = threading.Thread(target=term_me, args=(0.4,))
        t.start()
        t0 = time.monotonic()
        rc, rec, out = go(child("""
            import signal, time
            signal.signal(signal.SIGTERM, signal.SIG_IGN)
            time.sleep(30)
            """), term_grace_s=1.0)
        took = time.monotonic() - t0
        t.join()
        check("C9 F-2: a child that outlives TERM is SIGKILLed by the parent after the grace, and a receipt is written",
              rec and rec["sigkill_by_parent"] and rec["child"] == {"how": "killed", "code": 9} and took < 5, (took, rec))
        signal.signal(signal.SIGTERM, signal.SIG_DFL)
        rc, rec, out = go(child("import sys; sys.exit(0)"), cg_finder=lambda: 1 / 0)
        check("C10 a cgroup fault is recorded and the child still runs and its exit passes through",
              rc == 0 and rec["four_term_max_bytes"] is None and any("cgroup" in f for f in rec["faults"]), rec)
        os.unlink(stat)
        rc, rec, out = go(child("import time; time.sleep(0.3)"))
        check("C11 an unreadable memory.stat is counted as sample errors, never as a zero maximum",
              rc == 0 and rec["four_term_max_bytes"] is None and rec["sample_errors"] >= 1, rec)
        write_stat(1)
        rdir = os.path.join(d, "prune")
        for i in range(5):
            mr.write_receipt(rdir, "%032x" % i, {"i": i}, keep=3)
            time.sleep(0.02)
        left = sorted(os.listdir(os.path.join(rdir, "measure")))
        check("C12 receipts are pruned to the newest KEEP", left == ["%032x.json" % i for i in (2, 3, 4)], left)
        rc, rec, out = go(child("import sys; sys.exit(0)"), root="", invocation=INV)
        check("C13 with no state root the journal line still carries the receipt", rc == 0 and rec is not None
              and any("receipt file" in f for f in rec["faults"]), rec)
    finally:
        signal.signal(signal.SIGTERM, signal.SIG_DFL)
        shutil.rmtree(d, ignore_errors=True)

print(NL + "=== D. WHAT THE PARENT STARTS, and a start that fails (portable)")
_seen = []


class _FakePopen:
    pid = 4242

    def __init__(self, argv, *a, **kw):
        _seen.append((argv, a, kw))


_real_popen = mr.subprocess.Popen
mr.subprocess.Popen = _FakePopen
try:
    mr.spawn_child()
finally:
    mr.subprocess.Popen = _real_popen
check("D1 the child is the unit's old ExecStart argv, byte for byte, and nothing else",
      _seen == [(["/usr/bin/python3", "/opt/token-watch/follow_up.py"], (), {})], _seen)
check("D2 main() starts that child (run's default spawn is spawn_child)",
      mr.run.__defaults__[0] is mr.spawn_child, mr.run.__defaults__)


def _no_start():
    raise FileNotFoundError(2, "No such file or directory", "/usr/bin/python3")


_out = []
try:
    _rc = mr.run(spawn=_no_start, cg_finder=lambda: None, emit=_out.append, root="", invocation=INV)
finally:
    signal.signal(signal.SIGTERM, signal.SIG_DFL)
_rec = json.loads(_out[0].split(" ", 1)[1]) if _out and _out[0].startswith(mr.RECEIPT_TAG + " ") else None
check("D3 a child that cannot start exits 127 (command not found), never 0", _rc == 127, _rc)
check("D4 ...and still leaves a receipt naming the start fault", _rec is not None
      and _rec["child"] == {"how": "not-started", "code": None}
      and any(f.startswith("spawn: FileNotFoundError") for f in _rec["faults"]), _rec)

print(NL + "=== E. THE PARENT READS THE CHILD'S OUTCOME RECORD INTO THE RECEIPT (C-1; portable)")
d = tempfile.mkdtemp(prefix="tw-p10o-")
try:
    os.makedirs(os.path.join(d, "measure"))
    _op = os.path.join(d, "measure", INV + ".outcome")

    def _put(data):
        with open(_op, "wb") as fh:
            fh.write(data)

    _put(json.dumps(outcome(INV, 1, ["buckets_behind:47"], 47)).encode("ascii"))
    _f = []
    _o = mr.read_outcome(d, INV, _f)
    check("E1 POSITIVE CONTROL: the record is read whole and removed", _o == outcome(INV, 1, ["buckets_behind:47"], 47)
          and not os.path.exists(_op) and _f == [], (_o, _f))
    _f = []
    check("E2 an absent record is None with the fault 'outcome: absent'",
          mr.read_outcome(d, INV, _f) is None and _f == ["outcome: absent"], _f)
    for _lab, _data in (("torn", b"{torn"), ("a list", b"[1]"), ("over the cap", b'{"a": 1}' + b" " * mr.OUTCOME_MAX),
                        ("not ASCII", b"{\"a\": \"\xff\"}")):
        _put(_data)
        _f = []
        check("E3 a record that is %s is None with a fault" % _lab, mr.read_outcome(d, INV, _f) is None and len(_f) == 1, _f)
    _f = []
    check("E4 no root names its own fault", mr.read_outcome("", INV, _f) is None and _f == ["outcome: no TOKEN_WATCH_ROOT"], _f)
finally:
    shutil.rmtree(d, ignore_errors=True)
if not LINUX:
    skip("E5 the receipt carries the child's record (real child)")
else:
    d = tempfile.mkdtemp(prefix="tw-p10oe-")
    try:
        _cp = os.path.join(d, "child.py")
        with open(_cp, "w") as fh:
            fh.write(textwrap.dedent("""
                import json, os, sys
                d = os.path.join(sys.argv[1], "measure")
                os.makedirs(d, exist_ok=True)
                with open(os.path.join(d, sys.argv[2] + ".outcome"), "w") as fh:
                    json.dump({"v": 1, "invocation": sys.argv[2], "exit_code": 1, "pages": ["buckets_behind:47"]}, fh)
                sys.exit(1)
                """))
        _out = []
        try:
            _rc = mr.run(spawn=lambda: subprocess.Popen([sys.executable, _cp, d, INV]), cg_finder=lambda: None,
                         sample_s=0.05, emit=_out.append, root=d, invocation=INV)
        finally:
            signal.signal(signal.SIGTERM, signal.SIG_DFL)
        _rec = json.loads(_out[0].split(" ", 1)[1])
        check("E5 the receipt carries the child's record, and the exit passes through",
              _rc == 1 and _rec["child_outcome"] == {"v": 1, "invocation": INV, "exit_code": 1,
                                                    "pages": ["buckets_behind:47"]}
              and not os.path.exists(os.path.join(d, "measure", INV + ".outcome")), (_rc, _rec))
    finally:
        shutil.rmtree(d, ignore_errors=True)

print(NL + "=== K. THE STOP TERMS (KD-278): retry, pause, restore, read by hand")
I5, I6 = "c" * 32, "d" * 32


def acts(res):
    return [r["action"] for r in res["runs"]]


res = gr.grade([INV, INV2, I3], {INV: [stop()], INV2: [stop(inv=INV2)], I3: [stop(inv=I3)]})
check("K1 POSITIVE CONTROL: three clean runs carry no action and no stop",
      acts(res) == [None, None, None] and res["stop_terms"]["first_stop"] is None
      and res["stop_terms"]["tell_kyle"] == [] and res["stop_terms"]["read_by_hand"] == [], res["stop_terms"])
res = gr.grade([INV], {INV: [kill_stop(INV)]})
check("K2 one memory stop is RETRY, not a restore, and Kyle is told (term 1)",
      acts(res) == ["RETRY"] and res["stop_terms"]["first_stop"] is None and res["stop_terms"]["tell_kyle"] == [INV]
      and res["stop_terms"]["memory_stops"] == 1, res)
res = gr.grade([INV, INV2], {INV: [kill_stop(INV)], INV2: [kill_stop(INV2)]})
check("K3 two memory stops in a row: the second is PAUSE and is the first stop (term 2)",
      acts(res) == ["RETRY", "PAUSE"] and res["stop_terms"]["first_stop"]["invocation"] == INV2
      and res["stop_terms"]["first_stop"]["action"] == "PAUSE" and res["stop_terms"]["memory_stops"] == 2, res)
res = gr.grade([INV, INV2, I3], {INV: [kill_stop(INV)], INV2: [skip_stop(INV2)], I3: [kill_stop(I3)]})
check("K4 a lock skip between two memory stops does not break the chain (one predecessor rule)",
      acts(res) == ["RETRY", None, "PAUSE"] and res["runs"][1]["outcome"] == "LOCK-SKIPPED", res)
res = gr.grade([INV, INV2, I3], {INV: [kill_stop(INV)], INV2: [stop(inv=INV2)], I3: [kill_stop(I3)]})
check("K5 a run that finished between two memory stops breaks the chain: both RETRY",
      acts(res) == ["RETRY", None, "RETRY"] and res["stop_terms"]["first_stop"] is None
      and res["stop_terms"]["tell_kyle"] == [INV, I3], res)
for _es in ("TERM", "KILL"):
    res = gr.grade([INV], {INV: [kill_stop(INV, "timeout", es=_es)]})
    check("K6 one stop at the 4-hour limit (killed/%s, as measured) is PAUSE at once (term 2)" % _es,
          acts(res) == ["PAUSE"] and res["stop_terms"]["first_stop"]["action"] == "PAUSE", res)
check("K7 the restore and read-by-hand sets are exactly these",
      set(gr.EXITED_ERROR_RESULTS) == {"success", "exit-code"} and set(gr.CRASH_SIGNALS) == {"SEGV", "ABRT", "BUS"}
      and set(gr.OUTSIDE_SIGNALS) == {"KILL", "TERM"}, (gr.EXITED_ERROR_RESULTS, gr.CRASH_SIGNALS, gr.OUTSIDE_SIGNALS))
for _sig in ("SEGV", "ABRT", "BUS"):
    res = gr.grade([INV], {INV: [kill_stop(INV, "core-dump", es=_sig)]})
    check("K8 a crash on SIG%s (core-dump, dumped) is a real error: RESTORE (term 3)" % _sig,
          acts(res) == ["RESTORE"] and res["stop_terms"]["first_stop"]["action"] == "RESTORE", res)
for _res, _sig in (("signal", "KILL"), ("success", "TERM")):
    res = gr.grade([INV], {INV: [kill_stop(INV, _res, es=_sig)]})
    check("K8b an outside SIG%s (systemd result %r, killed, as measured) is READ-BY-HAND, never a restore" % (_sig, _res),
          res["runs"][0]["outcome"] == L and acts(res) == ["READ-BY-HAND"] and res["stop_terms"]["first_stop"] is None
          and res["stop_terms"]["read_by_hand"] == [INV], res)
res = gr.grade([INV], {INV: [kill_stop(INV, "signal", es="9")]})
check("K8c a signal written as a number (systemd writes the name) is READ-BY-HAND, never a restore",
      acts(res) == ["READ-BY-HAND"] and res["stop_terms"]["first_stop"] is None, res)
res = gr.grade([INV], {INV: [stop(es="1", result="exit-code", rc=receipt(code=1))]})
check("K9 an exit 1 on a fault (not the catch-up page) is a real error: RESTORE",
      res["runs"][0]["outcome"] == L and acts(res) == ["RESTORE"], res)
for _res in (None, "watchdog"):
    res = gr.grade([INV], {INV: [stop(result=_res, ec="killed", es="KILL", rc=None)]})
    check("K10 systemd result %r is not a result: READ-BY-HAND, never a stop" % (_res,),
          res["runs"][0]["outcome"] == L and acts(res) == ["READ-BY-HAND"]
          and res["stop_terms"]["first_stop"] is None and res["stop_terms"]["read_by_hand"] == [INV], res)
res = gr.grade([INV, INV2], {INV2: [stop(inv=INV2)]})
check("K11 a run with no record is READ-BY-HAND and listed, never a stop (term 3)",
      acts(res) == ["READ-BY-HAND", None] and res["stop_terms"]["read_by_hand"] == [INV]
      and res["stop_terms"]["first_stop"] is None, res)
res = gr.grade([INV], {INV: [stop(rc=receipt(four=gr.LEG3_BYTES))]})
check("K12 a run over the memory line that finished is KEEP, not a stop (KD-274 term 2)",
      res["runs"][0]["outcome"] == B and acts(res) == ["KEEP"] and res["stop_terms"]["first_stop"] is None, res)
res = gr.grade([INV, INV2, I3, I5], {INV: [kill_stop(INV, "timeout")], INV2: [skip_stop(INV2)],
                                     I3: [stop(inv=I3)], I5: [kill_stop(I5, "signal")]})
check("K13 runs after the first stop are counted (lock skips excluded); the first stop stays the first",
      res["stop_terms"]["first_stop"]["invocation"] == INV and res["stop_terms"]["ran_past_stop"] == 2, res)
check("K14 every grade says the damage check is not graded here and is read by hand",
      res["stop_terms"]["damage"].startswith("NOT GRADED") and "by hand" in res["stop_terms"]["damage"], res)
for _mid, _label in (([stop(inv=INV2), stop(inv=INV2)], "two stop-post records"), (None, "no stop-post record")):
    _m = {INV: [kill_stop(INV)], I3: [kill_stop(I3)]}
    if _mid is not None:
        _m[INV2] = _mid
    res = gr.grade([INV, INV2, I3], _m)
    check("K15 a memory stop straight after a NO-RECEIPT run (%s) is READ-BY-HAND, not RETRY: the chain cannot be "
          "read across a broken record (Langston BLOCKER-1)" % _label,
          acts(res) == ["RETRY", "READ-BY-HAND", "READ-BY-HAND"] and res["runs"][1]["outcome"] == "NO-RECEIPT"
          and res["stop_terms"]["memory_stops"] == 2 and res["stop_terms"]["read_by_hand"] == [INV2, I3]
          and res["stop_terms"]["tell_kyle"] == [INV], res)
res = gr.grade([INV, INV2, I3, I5], {INV: [kill_stop(INV)], I3: [kill_stop(I3)], I5: [kill_stop(I5)]})
check("K16 after a read-by-hand memory stop, the next memory stop in a row is PAUSE",
      acts(res) == ["RETRY", "READ-BY-HAND", "READ-BY-HAND", "PAUSE"]
      and res["stop_terms"]["first_stop"]["invocation"] == I5, res)
res = gr.grade([INV, INV2], {INV: [kill_stop(INV, "timeout")]})
check("K17 runs past the stop are runs other than lock skips: a NO-RECEIPT run after it counts (not the COUNTED set)",
      res["runs"][1]["outcome"] == "NO-RECEIPT" and res["stop_terms"]["ran_past_stop"] == 1, res)

print(NL + "PASS %d FAIL %d SKIP %d" % (PASS, FAIL, SKIP))
sys.exit(1 if FAIL else 0)
