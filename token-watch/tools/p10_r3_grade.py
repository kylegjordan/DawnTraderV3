"""Grade the follow-up's natural runs after the P10 install (B-TOKEN-WATCH-FOLLOWUP-MEMORY, KD-271 term 3).

Run as root on staging (or by anyone who can read the review folder and the unit's journal):
    journalctl -u token-watch-followup.service -o json --since '<install time>' > /root/ic_p10g/journal.json
    python3 /opt/token-watch/tools/p10_r3_grade.py --mirror <review folder>/measure --journal /root/ic_p10g/journal.json

THE POPULATION is every invocation of `token-watch-followup.service` the journal names, not every record the review
folder holds: a run that left no record must still be counted, or a run that died silently would vanish from the
grade (Langston item 3). A record with no matching journal invocation is reported, not graded.

FOUR OUTCOMES (Langston F-1: only the liveness legs may reach the restore; an instrument fault is not a result):
  PASS            legs 1-4 all hold.
  BOUND-BREACHED  legs 1-2 hold (the run lived and finished) and leg 3 or 4 fails (memory over the line). Counted;
                  "not fixed". Whether it restores is Kyle's term (PM 1585666710877241527 asks him).
  LIVENESS-FAILED leg 1 or 2 fails (killed for memory, timed out, crashed, or a non-zero exit). Counted; this is
                  the outcome KD-271 term 4 restores on. Read from systemd's own verdict, never from the parent.
  NO-RECEIPT      legs 1-2 hold but the memory legs cannot be graded: no stop-post record, no parent receipt, a
                  duplicate, a mismatched invocation, a missing maximum, or sampling too thin to trust (fewer
                  than MIN_SAMPLES samples, or a gap longer than MAX_GAP_S). An instrument fault: NOT counted, never
                  a restore, and it is reported so the instrument gets fixed.
  A run with no stop-post record at all has no systemd verdict either, so it is NO-RECEIPT, read by hand.

THE LEGS, per run, cap 512 MiB (`MemoryMax=512M`): (1) SERVICE_RESULT is not "oom-kill"; (2) the main process exited
with status 0 (EXIT_CODE "exited", EXIT_STATUS "0") and, where the parent's receipt exists, so did the child;
(3) the sampled four-term maximum (anon + slab_unreclaimable + kernel_stack + pagetables) < 268,435,456 B;
(4) the child's ru_maxrss < 262,144 KiB.
THE VERDICT on the batch: the first THREE counted runs (PASS, BOUND-BREACHED, LIVENESS-FAILED) decide it: FIXED if
all three pass, NOT-FIXED at the first that does not, PENDING until three are counted.
Exit: 0 on a clean grade (any verdict), 2 on a refusal (unreadable input).
"""
from __future__ import annotations

import argparse
import json
import os
import sys

LEG3_BYTES = 268_435_456
LEG4_KIB = 262_144
MIN_SAMPLES = 2
MAX_GAP_S = 5.0
UNIT = "token-watch-followup.service"
DECIDING_RUNS = 3
COUNTED = ("PASS", "BOUND-BREACHED", "LIVENESS-FAILED")


class Refusal(Exception):
    pass


def journal_invocations(lines, unit=UNIT):
    """Ordered, de-duplicated invocation ids of `unit` from `journalctl -o json` lines."""
    seen, out = set(), []
    for n, line in enumerate(lines, 1):
        line = line.strip()
        if not line:
            continue
        try:
            e = json.loads(line)
        except ValueError as exc:
            raise Refusal("journal line %d is not JSON: %s" % (n, exc))
        if e.get("_SYSTEMD_UNIT") != unit and e.get("UNIT") != unit:
            continue
        inv = e.get("_SYSTEMD_INVOCATION_ID") or e.get("INVOCATION_ID")
        if inv and inv not in seen:
            seen.add(inv)
            out.append(inv)
    return out


def load_mirror(folder):
    """{invocation: [record, ...]} from the review folder; a torn file refuses."""
    out = {}
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".json"):
            continue
        try:
            with open(os.path.join(folder, name), "r", encoding="ascii") as fh:
                rec = json.load(fh)
        except (OSError, ValueError) as exc:
            raise Refusal("mirror file %s unreadable: %s" % (name, exc))
        out.setdefault(rec.get("invocation"), []).append(rec)
    return out


def grade_run(inv, recs):
    """One run's grade: {invocation, outcome, legs, why, ...}."""
    g = {"invocation": inv, "outcome": None, "legs": {1: None, 2: None, 3: None, 4: None}, "why": []}
    if not recs:
        g["outcome"], g["why"] = "NO-RECEIPT", ["no stop-post record: systemd's verdict must be read by hand"]
        return g
    if len(recs) > 1:
        g["outcome"], g["why"] = "NO-RECEIPT", ["%d stop-post records for one invocation" % len(recs)]
        return g
    sp = recs[0]
    rc = sp.get("receipt") if isinstance(sp.get("receipt"), dict) else None
    g.update(service_result=sp.get("service_result"), dead_jsonl_lines=sp.get("dead_jsonl_lines"),
             dead_jsonl_bytes=sp.get("dead_jsonl_bytes"), memory_peak_bytes=sp.get("memory_peak_bytes"),
             stoppost_faults=sp.get("faults"))
    g["legs"][1] = sp.get("service_result") != "oom-kill"
    leg2 = sp.get("exit_code") == "exited" and sp.get("exit_status") == "0"
    if rc is not None and rc.get("invocation") == inv:
        child = rc.get("child") or {}
        leg2 = leg2 and child.get("how") == "exited" and child.get("code") == 0
    g["legs"][2] = leg2
    if not (g["legs"][1] and g["legs"][2]):
        g["outcome"] = "LIVENESS-FAILED"
        g["why"].append("systemd result %r, main %s/%s%s" % (
            sp.get("service_result"), sp.get("exit_code"), sp.get("exit_status"),
            "" if rc is None else ", child %s" % (rc.get("child"),)))
        return g
    if rc is None:
        g["outcome"] = "NO-RECEIPT"
        g["why"].append("no parent receipt (%s)" % "; ".join(sp.get("faults") or ["no fault recorded"]))
        return g
    if rc.get("invocation") != inv:
        g["outcome"] = "NO-RECEIPT"
        g["why"].append("receipt invocation %r does not match %r" % (rc.get("invocation"), inv))
        return g
    four, rss = rc.get("four_term_max_bytes"), rc.get("ru_maxrss_kib")
    samples, gap = rc.get("samples") or 0, rc.get("longest_gap_s")
    g.update(four_term_max_bytes=four, ru_maxrss_kib=rss, samples=samples, longest_gap_s=gap)
    thin = []
    if not isinstance(four, int):
        thin.append("no four-term maximum")
    if not isinstance(rss, int):
        thin.append("no ru_maxrss")
    if samples < MIN_SAMPLES:
        thin.append("%d sample(s) < %d" % (samples, MIN_SAMPLES))
    if gap is None or gap > MAX_GAP_S:
        thin.append("longest gap %r s > %s s" % (gap, MAX_GAP_S))
    if thin:
        g["outcome"], g["why"] = "NO-RECEIPT", thin
        return g
    g["legs"][3] = four < LEG3_BYTES
    g["legs"][4] = rss < LEG4_KIB
    g["outcome"] = "PASS" if g["legs"][3] and g["legs"][4] else "BOUND-BREACHED"
    if g["outcome"] == "BOUND-BREACHED":
        g["why"].append("four-term %d vs %d; ru_maxrss %d KiB vs %d" % (four, LEG3_BYTES, rss, LEG4_KIB))
    return g


def verdict(grades, deciding=DECIDING_RUNS):
    counted = [g for g in grades if g["outcome"] in COUNTED]
    for i, g in enumerate(counted[:deciding], 1):
        if g["outcome"] != "PASS":
            return "NOT-FIXED", "counted run %d of %d is %s (%s)" % (i, deciding, g["outcome"], g["invocation"])
    if len(counted) >= deciding:
        return "FIXED", "the first %d counted runs all PASS" % deciding
    return "PENDING", "%d of %d counted runs so far, all PASS" % (len(counted), deciding)


def grade(invocations, mirror):
    grades = [grade_run(inv, mirror.get(inv, [])) for inv in invocations]
    unmatched = sorted(k for k in mirror if k not in set(invocations))
    v, why = verdict(grades)
    return {"runs": grades, "unmatched_records": unmatched, "verdict": v, "verdict_why": why,
            "no_receipt": sum(g["outcome"] == "NO-RECEIPT" for g in grades)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--mirror", required=True, help="the review folder's measure/ directory")
    ap.add_argument("--journal", required=True, help="journalctl -u %s -o json output" % UNIT)
    a = ap.parse_args(argv)
    try:
        with open(a.journal, "r", encoding="utf-8") as fh:
            invs = journal_invocations(fh)
        mirror = load_mirror(a.mirror)
    except (Refusal, OSError) as exc:
        print("REFUSED: %s" % exc, file=sys.stderr)
        return 2
    print(json.dumps(grade(invs, mirror), indent=1, sort_keys=True, default=str))
    return 0


if __name__ == "__main__":
    sys.exit(main())
