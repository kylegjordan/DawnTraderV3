#!/usr/bin/env python3
"""test_ci_publish — the G0 -> G1 -> G2 -> SWAP path of `ci_gate.publish` (pre-audit A63, C-7), judged by exit code.

    python -I test_ci_publish.py

Fixtures only; nothing real is read. The planted G0 is the real one in case 1 (it must pass), and a stub in the rest so
each case isolates one step:
1 CLEAN PUBLISH: G0 real and passing, a clean source -> CURRENT names the new build, the receipt carries G0's seed and
  code shas; a second clean publish keeps the first as `previous` and still holds both folders; a third removes only
  the build older than previous.
2 G0 FAILS: nothing is built, no folder is created, CURRENT is unchanged.
3 G2 FINDS A LISTED VALUE: a source carrying a 9-character listed value (the redactor cannot reach it; G2 can) ->
  step G2, the build folder deleted with its path, bytes > 0 and manifest sha recorded, CURRENT unchanged.
4 G1 RAISES: a source that throws -> step G1, deleted record, CURRENT unchanged.
5 AN INTERRUPT is not swallowed: a source raising KeyboardInterrupt propagates, and its folder is gone.
6 ONE RECEIPT SHAPE (F-4): the SWAP, G0, G2 and G1 receipts all carry every key in `RECEIPT_KEYS`, and the refused
  ones carry G0's seed and code shas as G0 returned them.
"""
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_config         # noqa: E402
import ci_gate           # noqa: E402
import ci_readers        # noqa: E402
import dt_secret_hashes  # noqa: E402
import dt_transcript     # noqa: E402

FAILS = []
SHORT = "zqshortv9"          # 9 characters: under the redactor's 12, inside G2's 6+ reach


def check(cond, what):
    if not cond:
        FAILS.append(what)
        print("FAIL: " + what)


def src(text):
    def s(redact):
        return [ci_readers._p("commits", "", "c" * 40, "c" * 40 + ":1", "2026-12-20", "commit", redact(text))]
    return s


def boom(exc):
    def s(redact):
        raise exc
    return s


def current(root):
    p = os.path.join(root, "CURRENT")
    return open(p, encoding="utf-8").read().strip() if os.path.exists(p) else None


def builds(root):
    return sorted(n for n in os.listdir(root) if n.startswith("build-")) if os.path.isdir(root) else []


def main():
    key = os.urandom(32)
    red = dt_transcript.Redactor([dt_secret_hashes._hashed("PUBLISH_TEST_SHORT", SHORT, "test", key)], key)
    cfg = ci_config.validate({"reviewer_histories": "off", "decision": "", "shared_classes": ["commits"]})
    tmp = tempfile.mkdtemp(prefix="ci_pub_")
    real_g0 = ci_gate.g0
    try:
        root = os.path.join(tmp, "out")
        r1 = ci_gate.publish(root, cfg, [src("first clean message")], red, log=open(os.devnull, "w"))
        check(r1.get("pass") is True and r1.get("step") == "SWAP" and current(root) == r1.get("build"),
              "1 clean: %r" % {k: r1.get(k) for k in ("step", "pass", "error", "build")})
        check(len(r1.get("g0_seed_sha256", "")) == 64 and len(r1.get("g0_code_sha256", "")) == 64,
              "1 clean: receipt lacks G0's seed or code sha")
        ci_gate.g0 = lambda log=None: {"pass": True, "failures": [], "seed_sha256": "s" * 64, "code_sha256": "c" * 64}
        r2 = ci_gate.publish(root, cfg, [src("second clean message")], red, log=open(os.devnull, "w"))
        check(r2.get("previous") == r1.get("build") and current(root) == r2.get("build")
              and builds(root) == sorted([r1["build"], r2["build"]]), "1 second: previous not kept %r" % builds(root))
        r3 = ci_gate.publish(root, cfg, [src("third clean message")], red, log=open(os.devnull, "w"))
        check(builds(root) == sorted([r2["build"], r3["build"]]), "1 third: older build not pruned %r" % builds(root))
        good, before = current(root), builds(root)
        ci_gate.g0 = lambda log=None: {"pass": False, "failures": ["stub G0 failure"], "seed_sha256": "f" * 64,
                                       "code_sha256": "e" * 64}
        r = ci_gate.publish(root, cfg, [src("never built")], red, log=open(os.devnull, "w"))
        check(r.get("step") == "G0" and r.get("pass") is False and builds(root) == before and current(root) == good,
              "2 G0 fails: %r, builds %r" % (r, builds(root)))
        shapes = [("SWAP", r1), ("G0", r)]
        check(r.get("g0_seed_sha256") == "f" * 64 and r.get("g0_code_sha256") == "e" * 64,
              "6 shape: the G0 refusal dropped G0's seed or code sha %r" % r)
        ci_gate.g0 = lambda log=None: {"pass": True, "failures": [], "seed_sha256": "s" * 64, "code_sha256": "c" * 64}
        r = ci_gate.publish(root, cfg, [src("a message holding %s in it" % SHORT)], red, log=open(os.devnull, "w"))
        d = r.get("deleted") or {}
        check(r.get("step") == "G2" and "PUBLISH_TEST_SHORT" in r.get("error", "") and SHORT not in r.get("error", ""),
              "3 G2: %r" % {k: r.get(k) for k in ("step", "error")})
        check(d.get("bytes", 0) > 0 and len(d.get("manifest_sha256", "")) == 64 and d.get("still_present") is False
              and builds(root) == before and current(root) == good, "3 G2: deletion record %r" % d)
        shapes.append(("G2", r))
        check(r.get("g0_seed_sha256") == "s" * 64, "6 shape: the G2 refusal dropped G0's seed sha")
        r = ci_gate.publish(root, cfg, [boom(RuntimeError("reader broke"))], red, log=open(os.devnull, "w"))
        check(r.get("step") == "G1" and "reader broke" in r.get("error", "") and builds(root) == before
              and current(root) == good, "4 G1: %r" % r)
        shapes.append(("G1", r))
        for step, rr in shapes:
            missing = [k for k in ci_gate.RECEIPT_KEYS if k not in rr]
            check(not missing, "6 shape: the %s receipt lacks %r" % (step, missing))
        try:
            ci_gate.publish(root, cfg, [boom(KeyboardInterrupt())], red, log=open(os.devnull, "w"))
            check(False, "5 interrupt: swallowed")
        except KeyboardInterrupt:
            check(builds(root) == before and current(root) == good, "5 interrupt: folder left behind %r" % builds(root))
    finally:
        ci_gate.g0 = real_g0
        shutil.rmtree(tmp, ignore_errors=True)
    print("test_ci_publish: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
