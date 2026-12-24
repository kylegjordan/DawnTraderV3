#!/usr/bin/env python3
"""test_ci_class6 — B-CONVERSATION-INDEX pre-audit A62 proof, judged by exit code (0 = every case passed).

    python -I test_ci_class6.py

1 NEGATIVE: setting OFF. A recorder wraps open/scandir/listdir/stat/exists/isdir/isfile and sqlite3.connect
  PROCESS-WIDE (C-2), so a hardcoded real path is recorded too. Zero touches on the class-6 fixture and on both real
  roots; zero search results for the canaries; the coverage line reads OFF; the SSH stub was never entered.
2 POSITIVE CONTROL (C-1): the same build with the setting ON, a stubbed decision row, and class 6 pointed at the fixture.
  The recorder MUST record fixture touches and the included canaries MUST be found; the excluded (`-root`) and
  unmatched folders' canaries must NOT be found and both folders are named in the coverage line.
3 SSH STUB (C-3): `ci_remote.invoke`, `ci_remote.invoke_to_file` and `subprocess.Popen` raise UNCONDITIONALLY on any
  call — no host predicate.
4 REFUSAL: `on` without a decision row refuses with exit code 2.
5 STATIC CHECK: `ci_static_check` reports exactly one site and nothing elsewhere.
6 PULL GUARD (F-1): a Coltrane name that is not a four-digit year is UNMATCHED; `SshTransport.pull` refuses an
  unsafe or unclassified folder name BEFORE the transport is entered, and sends a safe include as written.
The fixture also carries two HEADERLESS Coltrane files (F-2): both are skipped and counted, never indexed, and the
build does not fail on a `None:<i>` passage-id collision.
The real-root strings are taken from `ci_class6.REVIEWER_ROOTS`, never written here (the static check would flag them).
"""
import builtins
import io
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ci_build   # noqa: E402
import ci_class6  # noqa: E402
import ci_config  # noqa: E402
import ci_index   # noqa: E402
import ci_remote  # noqa: E402
import ci_static_check  # noqa: E402

CANARY_IN = "zebracanaryincluded"
CANARY_ALERT = "zebracanaryalertlane"
CANARY_COLTRANE = "zebracanarycoltrane"
CANARY_ROOT = "zebracanaryexcludedroot"
CANARY_ODD = "zebracanaryunmatched"
CANARY_HEADLESS = "zebracanaryheadless"
FAILS = []


def check(cond, what):
    if not cond:
        FAILS.append(what)
        print("FAIL: " + what)


class SshEntered(Exception):
    pass


class Recorder:
    """Process-wide filesystem recorder. Records the path argument of every wrapped call, BEFORE calling through."""
    def __init__(self):
        self.paths = []
        self.ssh_entered = 0
        self._saved = []

    def _wrap(self, owner, name):
        orig = getattr(owner, name)

        def w(*a, **k):
            if a and isinstance(a[0], (str, bytes, os.PathLike)):
                self.paths.append(os.fsdecode(os.fspath(a[0])))
            return orig(*a, **k)
        self._saved.append((owner, name, orig))
        setattr(owner, name, w)

    def _stub(self, owner, name):
        orig = getattr(owner, name)

        def s(*a, **k):
            self.ssh_entered += 1
            raise SshEntered("SSH/scp/subprocess stub entered")
        self._saved.append((owner, name, orig))
        setattr(owner, name, s)

    def __enter__(self):
        for owner, name in ((builtins, "open"), (io, "open"), (os, "open"), (os, "scandir"), (os, "listdir"),
                            (os, "stat"), (os, "lstat"), (os.path, "exists"), (os.path, "lexists"),
                            (os.path, "isdir"), (os.path, "isfile"), (sqlite3, "connect")):
            self._wrap(owner, name)
        for owner, name in ((ci_remote, "invoke"), (ci_remote, "invoke_to_file"), (subprocess, "Popen")):
            self._stub(owner, name)
        return self

    def __exit__(self, *exc):
        for owner, name, orig in reversed(self._saved):
            setattr(owner, name, orig)
        return False

    def touched(self, prefix):
        pre = prefix.replace("\\", "/").rstrip("/").casefold()
        return [p for p in self.paths if p.replace("\\", "/").casefold().startswith(pre)]


def claude_line(uid, ts, text):
    return json.dumps({"type": "user", "uuid": uid, "timestamp": ts, "message": {"role": "user", "content": text}})


def make_fixture(base):
    lang = os.path.join(base, "langston")
    colt = os.path.join(base, "coltrane")
    files = {
        os.path.join(lang, "-home-langston", "s1.jsonl"): [claude_line("u1", "2026-12-20T10:00:00Z",
                                                                       "review note %s B-FIXTURE-ONE" % CANARY_IN)],
        os.path.join(lang, "-srv-alert-lane", "a1.jsonl"): [claude_line("u2", "2026-12-21T10:00:00Z",
                                                                        "alert lane %s" % CANARY_ALERT)],
        os.path.join(lang, "-root", "p1.jsonl"): [claude_line("u3", "2026-12-22T10:00:00Z", "probe %s" % CANARY_ROOT)],
        os.path.join(lang, "-weird-folder", "w1.jsonl"): [claude_line("u4", "2026-12-22T11:00:00Z",
                                                                      "odd %s" % CANARY_ODD)],
        os.path.join(colt, "2026", "12", "23", "r1.jsonl"): [
            json.dumps({"type": "session_meta", "timestamp": "2026-12-23T09:00:00Z",
                        "payload": {"id": "colt-sess-1", "cwd": "/home/coltrane"}}),
            json.dumps({"type": "response_item", "timestamp": "2026-12-23T09:01:00Z",
                        "payload": {"type": "message", "role": "user",
                                    "content": [{"type": "input_text", "text": "codex note %s" % CANARY_COLTRANE}]}})],
    }
    for i in (1, 2):   # F-2: no session_meta header, so the Codex unit has no session id
        files[os.path.join(colt, "2026", "12", "24", "h%d.jsonl" % i)] = [
            json.dumps({"type": "response_item", "timestamp": "2026-12-24T09:0%d:00Z" % i,
                        "payload": {"type": "message", "role": "user",
                                    "content": [{"type": "input_text", "text": "loose %s" % CANARY_HEADLESS}]}})]
    for p, lines in files.items():
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8", newline="\n") as fh:
            fh.write("\n".join(lines) + "\n")
    return {"langston": lang, "coltrane": colt}


def cfg(on):
    d = {"reviewer_histories": "on" if on else "off", "decision": "KD-TEST-STUB" if on else "",
         "shared_classes": ["claude_crew", "codex", "documents", "commits"]}
    return ci_config.validate(d)


def run(c, fixture_roots, out):
    log = io.StringIO()
    with Recorder() as rec:
        receipt = ci_build.build(c, out, sources=(), class6_transport=ci_class6.LocalTransport(fixture_roots), log=log)
    return rec, receipt, log.getvalue()


def found(out, word):
    return ci_index.search_private(os.path.join(out, "private.sqlite"), word)


def main():
    tmp = tempfile.mkdtemp(prefix="ci_class6_")
    try:
        fix = make_fixture(os.path.join(tmp, "fixture"))
        real_roots = [r for _w, r in ci_class6.REVIEWER_ROOTS]

        # 1 NEGATIVE
        out = os.path.join(tmp, "out-off")
        try:
            rec, receipt, log = run(cfg(False), fix, out)
        except Exception as e:  # a build that crashes is a failed negative, not a pass
            check(False, "1 negative: build raised %s" % type(e).__name__)
        else:
            check(not rec.touched(os.path.join(tmp, "fixture")), "1 negative: class-6 fixture was touched (%d)"
                  % len(rec.touched(os.path.join(tmp, "fixture"))))
            for r in real_roots:
                check(not rec.touched(r), "1 negative: a real class-6 root was touched")
            check(rec.ssh_entered == 0, "1 negative: SSH stub entered")
            for w in (CANARY_IN, CANARY_ALERT, CANARY_COLTRANE, CANARY_ROOT, CANARY_ODD):
                check(not found(out, w), "1 negative: canary %s found" % w)
            check(receipt["coverage"][0] == ci_build.COVERAGE_OFF and ci_build.COVERAGE_OFF in log,
                  "1 negative: coverage line is not OFF")
            check(len(rec.paths) > 0, "1 negative: recorder recorded nothing at all (the build writes an index)")

        # 2 POSITIVE CONTROL
        out = os.path.join(tmp, "out-on")
        try:
            rec, receipt, log = run(cfg(True), fix, out)
        except Exception as e:
            check(False, "2 positive: build raised %s: %s" % (type(e).__name__, e))
            raise
        check(len(rec.touched(os.path.join(tmp, "fixture"))) > 0, "2 positive: recorder recorded no fixture touch")
        for w in (CANARY_IN, CANARY_ALERT, CANARY_COLTRANE):
            check(len(found(out, w)) == 1, "2 positive: included canary %s not found once" % w)
        for w in (CANARY_ROOT, CANARY_ODD, CANARY_HEADLESS):
            check(not found(out, w), "2 positive: excluded/unmatched/headless canary %s was indexed" % w)
        line = receipt["coverage"][0]
        check("excluded: langston/-root;" in line, "2 positive: -root is not named as EXCLUDED (%s)" % line)
        check("unmatched: langston/-weird-folder" in line, "2 positive: the odd folder is not named as UNMATCHED")
        check("5 files opened" in line, "2 positive: coverage line count is not 5 (%s)" % line)
        check("headerless coltrane units skipped: 2" in line, "2 positive: headerless units not counted as 2 (%s)" % line)
        check(rec.ssh_entered == 0, "2 positive: SSH stub entered on a local transport")
        with open(os.path.join(out, "shared_index.tsv"), encoding="utf-8") as fh:
            shared = fh.read()
        check("reviewer_histories" not in shared and "colt-sess-1" not in shared,
              "2 positive: a class-6 record reached the shared copy")

        # 3 SSH STUB is unconditional: any argv, any host form
        with Recorder() as rec:
            for argv in (["ssh", "example.invalid", "true"], ["scp", "a", "b"], ["anything"]):
                try:
                    ci_remote.invoke(argv)
                    check(False, "3 stub: invoke returned for %r" % argv)
                except SshEntered:
                    pass
        check(rec.ssh_entered == 3, "3 stub: not every call entered the stub")

        # 4 REFUSAL
        try:
            ci_config.validate({"reviewer_histories": "on", "decision": " ", "shared_classes": []})
            check(False, "4 refusal: on without decision was accepted")
        except ci_config.ConfigRefused as e:
            check(e.exit_code == 2, "4 refusal: exit code is not 2")
        try:
            ci_class6.ReviewerHistoryCollector({"reviewer_histories": "off", "decision": ""}, None)
            check(False, "4 refusal: collector constructed while OFF")
        except RuntimeError:
            pass
        check(ci_config.load()["reviewer_histories"] == "off", "4 refusal: the checked-in setting is not off")

        # 5 STATIC CHECK
        at_site, elsewhere = ci_static_check.check(HERE)
        check(at_site == 1 and not elsewhere, "5 static: %d at site, elsewhere %r" % (at_site, elsewhere))

        # 6 PULL GUARD
        check(ci_class6.folder_class("coltrane", "2026")[0] == "include", "6 pull: a year folder is not included")
        for bad in ("2026 x", "2026;id", "sessions", "2026\n"):
            check(ci_class6.folder_class("coltrane", bad)[0] == "unmatched",
                  "6 pull: coltrane non-year folder %r classified include" % bad)
        sent = []
        saved = ci_remote.invoke_to_file

        def fake(argv, path):
            sent.append(argv)
            import tarfile
            with tarfile.open(path, "w"):
                pass
            return 0, b""
        ci_remote.invoke_to_file = fake
        try:
            tr = ci_class6.SshTransport(os.path.join(tmp, "raw"))
            for who, names in (("coltrane", ["2026", "2026 x"]), ("langston", ["-home-langston", "-home-langston;id"]),
                               ("langston", ["-root"]), ("langston", ["-home-langston\n"]), ("coltrane", ["2026\n"])):
                try:
                    tr.pull(who, names)
                    check(False, "6 pull: unsafe or unclassified folder list %r was sent" % names)
                except RuntimeError:
                    pass
            check(not sent, "6 pull: the transport was entered before the refusal (%r)" % sent)
            tr.pull("langston", ["-home-langston", "-srv-alert-lane"])
            root = dict(ci_class6.REVIEWER_ROOTS)["langston"]
            check(len(sent) == 1 and sent[0][-1] == "tar -C %s -cf - -- -home-langston -srv-alert-lane" % root,
                  "6 pull: a safe include list was not sent as written (%r)" % sent)
        finally:
            ci_remote.invoke_to_file = saved
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("test_ci_class6: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
