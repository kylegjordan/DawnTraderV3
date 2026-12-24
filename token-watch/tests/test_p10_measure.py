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


def receipt(inv=INV, how="exited", code=0, four=200_000_000, rss=200_000, samples=100, gap=0.6):
    return {"tag": "TW-MEASURE", "invocation": inv, "child": {"how": how, "code": code},
            "four_term_max_bytes": four, "ru_maxrss_kib": rss, "samples": samples, "longest_gap_s": gap}


def stop(inv=INV, result="success", ec="exited", es="0", rc="default"):
    return {"tag": "TW-STOPPOST", "invocation": inv, "service_result": result, "exit_code": ec, "exit_status": es,
            "dead_jsonl_lines": 800_000, "dead_jsonl_bytes": 40_000_000, "memory_peak_bytes": 300_000_000,
            "receipt": receipt(inv) if rc == "default" else rc, "faults": []}


print(NL + "=== A. THE GRADER: four outcomes, legs read from the right source, the population is the journal")
g = gr.grade_run(INV, [stop()])
check("A1 POSITIVE CONTROL: a clean run under both lines is PASS", g["outcome"] == "PASS" and all(g["legs"].values()), g)
g = gr.grade_run(INV, [stop(result="oom-kill", ec="killed", es="9", rc=None)])
check("A2 a memory kill is LIVENESS-FAILED from systemd's verdict even with no parent receipt",
      g["outcome"] == "LIVENESS-FAILED" and g["legs"][1] is False, g)
g = gr.grade_run(INV, [stop(result="timeout", ec="killed", es="15", rc=receipt(how="killed", code=15))])
check("A3 a timeout fails leg 2 and is LIVENESS-FAILED", g["outcome"] == "LIVENESS-FAILED" and g["legs"][2] is False
      and g["legs"][1] is True, g)
g = gr.grade_run(INV, [stop(result="exit-code", es="1", rc=receipt(code=1))])
check("A4 a non-zero exit is LIVENESS-FAILED", g["outcome"] == "LIVENESS-FAILED", g)
g = gr.grade_run(INV, [stop(es="1", rc=None)])
check("A4b a main exit 1 is LIVENESS-FAILED from systemd alone (no receipt needed)", g["outcome"] == "LIVENESS-FAILED"
      and g["legs"][2] is False, g)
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
g = gr.grade_run(INV, [stop(rc=receipt(inv=INV2))])
check("A11 a receipt for another invocation is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(four=None))])
check("A12 a missing four-term maximum is NO-RECEIPT, not a pass", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(rss=None))])
check("A13 a missing ru_maxrss is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(samples=1))])
check("A14 one sample is too thin to grade", g["outcome"] == "NO-RECEIPT", g)
g = gr.grade_run(INV, [stop(rc=receipt(gap=gr.MAX_GAP_S + 0.1))])
check("A15 a sampling gap over the limit is NO-RECEIPT", g["outcome"] == "NO-RECEIPT", g)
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
        fh.write(jl[0] + NL)
    os.makedirs(os.path.join(d, "m"))
    shutil.move(os.path.join(d, "a.json"), os.path.join(d, "m", "a.json"))
    rc = gr.main(["--mirror", os.path.join(d, "m"), "--journal", os.path.join(d, "j.json")])
    check("A28 the command line grades a folder and a journal file (exit 0)", rc == 0, rc)
    with open(os.path.join(d, "m", "b.json"), "w") as fh:
        fh.write("{torn")
    rc = gr.main(["--mirror", os.path.join(d, "m"), "--journal", os.path.join(d, "j.json")])
    check("A29 a torn mirror file refuses (exit 2)", rc == 2, rc)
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

print(NL + "PASS %d FAIL %d SKIP %d" % (PASS, FAIL, SKIP))
sys.exit(1 if FAIL else 0)
