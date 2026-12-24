#!/usr/bin/env python3
"""test_ci_reconcile — plan item 9 proof, judged by exit code (0 = every case passed).

    python -I test_ci_reconcile.py

Fixtures are generated per run; nothing real is read. One fixture world holds, per class, one item of every outcome:
  claude_crew  CC-INFRA: matched, a raw file with no archive state (GAP), a state file whose raw file is gone
               (capture-only), a raw file written after the cutoff (not graded)
  codex        INFRA captured (matched) with headers on Dec 1 and Dec 3 (Dec 2 SILENT); PM header not captured (GAP);
               a header after the cutoff and one from a folder outside the five (not graded); a captured unit with
               no header left (capture-only); crew-switch: a FULL history of 31 orders whose oldest is after the
               window start (cap verdict POSSIBLY; fewer than 31, or an older oldest, is "no"), one naming NEW Codex on
               a day no NEW unit covers (GAP), one naming INFRA Codex on a covered day (no gap); a post by PM Codex on
               an uncovered day (GAP)
  documents    a.md indexed (matched), b.md not (GAP), c.md empty (not graded)
  commits      two commits, one indexed (the other a GAP)
Then: main() exits 1 naming every gap; the clean world (gaps filled) exits 0 — the positive control; a wrong
crew-switch sha, an unenumerated Codex sender and a missing index each exit 2. An index built at HEAD reconciled at
HEAD~1 REFUSES: its ids carry another revision (Langston Step 4 part B, Q3).
"""
import hashlib
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import io
import contextlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_reconcile as rc   # noqa: E402
import dt_archive           # noqa: E402

FAILS = []
CUTOFF = "2026-12-10T00:00:00+00:00"
CUT_EPOCH = 1796860800      # 2026-12-10T00:00:00Z (checked in main against the parsed cutoff)


def check(cond, what):
    if not cond:
        FAILS.append(what)
        print("FAIL: " + what)


def w(path, data, mode="w"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, mode, **({} if "b" in mode else {"encoding": "utf-8", "newline": "\n"})) as fh:
        fh.write(data)


def meta(sid, cwd, ts):
    return json.dumps({"type": "session_meta", "timestamp": ts, "payload": {"id": sid, "cwd": cwd}}) + "\n"


def manifest(arch, role, sid, days):
    w(os.path.join(arch, "codex-raw", role, sid + ".manifest.json"),
      json.dumps({"session_id": sid, "role": role, "days": days, "records": 1, "bytes": 1, "sha256": "x",
                  "per_record": []}))


def git(repo, *a):
    subprocess.run(["git", "-C", repo, "-c", "user.name=t", "-c", "user.email=t@invalid", "-c", "core.autocrlf=false"]
                   + list(a), check=True, capture_output=True)


def world(tmp, clean=False):
    arch, proj, sess, repo = (os.path.join(tmp, n) for n in ("archive", "projects", "sessions", "repo"))
    for slug, alias in dt_archive.SLUG_ALIAS.items():
        os.makedirs(os.path.join(arch, ".state", alias), exist_ok=True)
        os.makedirs(os.path.join(proj, slug), exist_ok=True)
    infra = [s for s, a in dt_archive.SLUG_ALIAS.items() if a == "CC-INFRA"][0]
    w(os.path.join(proj, infra, "aaaaaaaa-1111.jsonl"), "{}\n")
    w(os.path.join(arch, ".state", "CC-INFRA", "top_aaaaaaaa.json"), "{}")
    w(os.path.join(proj, infra, "bbbbbbbb-2222.jsonl"), "{}\n")                      # GAP unless clean
    for n in ("aaaaaaaa-1111.jsonl", "bbbbbbbb-2222.jsonl"):                        # written before the cutoff
        os.utime(os.path.join(proj, infra, n), (CUT_EPOCH - 86400, CUT_EPOCH - 86400))
    if clean:
        w(os.path.join(arch, ".state", "CC-INFRA", "top_bbbbbbbb.json"), "{}")
    w(os.path.join(arch, ".state", "CC-INFRA", "top_cccccccc.json"), "{}")          # capture-only
    late = os.path.join(proj, infra, "dddddddd-4444.jsonl")
    w(late, "{}\n")
    os.utime(late, (CUT_EPOCH + 3600, CUT_EPOCH + 3600))                            # not graded
    # codex
    w(os.path.join(sess, "a.jsonl"), meta("s-infra-1", "C:\\DawnTraderV3-infra", "2026-12-01T09:00:00Z")
      + meta("s-infra-2", "C:\\DawnTraderV3-infra", "2026-12-03T09:00:00Z"))
    w(os.path.join(sess, "b.jsonl"), meta("s-pm-1", "/c/DawnTraderV3-pm", "2026-12-04T09:00:00Z"))
    w(os.path.join(sess, "c.jsonl"), meta("s-late", "/c/DawnTraderV3-new", "2026-12-11T09:00:00Z")
      + meta("s-odd", "/home/x/elsewhere", "2026-12-04T09:00:00Z"))
    manifest(arch, "INFRA", "s-infra-1", ["2026-12-01"])
    manifest(arch, "INFRA", "s-infra-2", ["2026-12-03"])
    manifest(arch, "INFRA", "s-gone", ["2026-12-02"])                               # capture-only
    if clean:
        manifest(arch, "PM", "s-pm-1", ["2026-12-04", "2026-12-05"])
        manifest(arch, "NEW", "s-new-x", ["2026-12-06"])
        w(os.path.join(sess, "d.jsonl"), meta("s-new-x", "/c/DawnTraderV3-new", "2026-12-06T09:00:00Z")
          + meta("s-gone", "/c/DawnTraderV3-infra", "2026-12-02T09:00:00Z"))
    hist = [{"id": "S%d" % i, "started": "2026-12-02T1%d:00:00Z" % (i % 10), "incoming": [], "outgoing": []}
            for i in range(29)]
    hist.append({"id": "S90", "started": "2026-12-06T10:00:00Z", "incoming": ["NEW Codex"], "outgoing": ["NEW Claude"]})
    hist.append({"id": "S91", "started": "2026-12-03T10:00:00Z", "incoming": ["INFRA Codex"], "outgoing": []})
    state = os.path.join(tmp, "state.json")
    w(state, json.dumps({"seq": 91, "history": hist, "orders": {}}))
    posts, senders = os.path.join(tmp, "posts.jsonl"), os.path.join(tmp, "senders.json")
    w(posts, json.dumps({"ts": "2026-12-05T12:00:00Z", "sender": "PM Codex"}) + "\n"
      + json.dumps({"ts": "2026-12-05T12:01:00Z", "sender": "Infra Claude"}) + "\n")
    w(senders, json.dumps({"PM Codex": "PM", "Codex": "OLD"}))
    # documents + commits
    os.makedirs(repo)
    git(repo, "init", "-q")
    w(os.path.join(repo, "1-system-manual", "a.md"), "alpha\n")
    w(os.path.join(repo, "1-system-manual", "b.md"), "beta\n")
    w(os.path.join(repo, "1-system-manual", "c.md"), "")
    git(repo, "add", "-A")
    git(repo, "commit", "-q", "-m", "first")
    w(os.path.join(repo, "1-system-manual", "a.md"), "alpha two\n")
    git(repo, "commit", "-q", "-am", "second")
    shas = subprocess.run(["git", "-C", repo, "rev-list", "HEAD"], capture_output=True, text=True).stdout.split()
    head = shas[0][:12]
    idx = os.path.join(tmp, "private.sqlite")
    con = sqlite3.connect(idx)
    con.execute("create table passage (source_class text, source_id text)")
    rows = [("documents", "1-system-manual/a.md@" + head), ("commits", shas[0])]
    if clean:
        rows += [("documents", "1-system-manual/b.md@" + head), ("commits", shas[1])]
    con.executemany("insert into passage values (?,?)", rows)
    con.commit()
    con.close()
    return {"arch": arch, "proj": proj, "sess": sess, "repo": repo, "state": state, "posts": posts,
            "senders": senders, "idx": idx, "state_sha": hashlib.sha256(open(state, "rb").read()).hexdigest()}


def run_main(W, **over):
    args = {"--cutoff": CUTOFF, "--archive": W["arch"], "--projects": W["proj"], "--codex-sessions": W["sess"],
            "--index": W["idx"], "--repo": W["repo"], "--ref": "HEAD", "--crew-switch-state": W["state"],
            "--crew-switch-sha": W["state_sha"], "--codex-posts": W["posts"], "--codex-senders": W["senders"]}
    args.update(over)
    argv = ["ci_reconcile.py"] + [x for k, v in args.items() for x in (k, v)]
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = rc.main(argv)
    return code, buf.getvalue()


def main():
    import datetime
    check(datetime.datetime.fromisoformat(CUTOFF).timestamp() == CUT_EPOCH, "fixture: CUT_EPOCH is not CUTOFF")
    tmp = tempfile.mkdtemp(prefix="ci_rec_")
    try:
        W = world(os.path.join(tmp, "gappy"))
        cc = rc.claude_crew(W["arch"], W["proj"], CUT_EPOCH)["CC-INFRA"]
        check(cc.get("matched") == ["aaaaaaaa"], "claude: matched %r" % cc.get("matched"))
        check(len(cc.get("GAP", [])) == 1 and "bbbbbbbb" in cc["GAP"][0], "claude: GAP %r" % cc.get("GAP"))
        check(len(cc.get("capture-only", [])) == 1 and "cccccccc" in cc["capture-only"][0], "claude: capture-only")
        check(len(cc.get("not graded", [])) == 1 and "dddddddd" in cc["not graded"][0], "claude: after-cutoff")
        role_days, meta_cs = rc.crew_switch_role_days(W["state"], W["state_sha"])
        check(meta_cs["retained_closed_orders"] == 31 and meta_cs["oldest_retained_order_day"] == "2026-12-02",
              "crew-switch: retained %r" % meta_cs)
        check(rc.cap_verdict(meta_cs, "2026-12-01").startswith("POSSIBLY"), "crew-switch: cap bit not POSSIBLY")
        check(rc.cap_verdict(meta_cs, "2026-12-02").startswith("no:"), "crew-switch: cap bit on the window day")
        check(rc.cap_verdict(dict(meta_cs, retained_closed_orders=30), "2026-12-01").startswith("no:"),
              "crew-switch: cap bit with 30 retained")
        posts = rc.post_role_days(W["posts"], json.load(open(W["senders"], encoding="utf-8")))
        cx = rc.codex(W["arch"], W["sess"], "2026-12-10", role_days, posts)
        gaps = cx.get("GAP", [])
        check(any(g.startswith("PM/s-pm-1") for g in gaps), "codex: uncaptured PM header not a GAP %r" % gaps)
        check(any(g.startswith("NEW 2026-12-06: crew-switch order") for g in gaps), "codex: order gap missing %r" % gaps)
        check(any(g.startswith("PM 2026-12-05: Codex post") for g in gaps), "codex: post gap missing %r" % gaps)
        check(not any(g.startswith("INFRA 2026-12-03") for g in gaps), "codex: a covered day raised a gap")
        check(len(gaps) == 3, "codex: expected exactly 3 gaps, got %r" % gaps)
        ng = cx.get("not graded", [])
        check(any("s-late" in g for g in ng) and any("s-odd" in g for g in ng), "codex: not graded %r" % ng)
        check(cx.get("capture-only") == ["INFRA/s-gone (raw file no longer holds this header)"], "codex: capture-only")
        check(cx["per_role"]["INFRA"]["silent_days"] == ["2026-12-02"], "codex: silent days %r"
              % cx["per_role"]["INFRA"]["silent_days"])
        dc = rc.documents(W["idx"], W["repo"], "HEAD")
        check(dc.get("GAP") == ["1-system-manual/b.md"] and dc.get("matched") == ["1-system-manual/a.md"]
              and len(dc.get("not graded", [])) == 1, "documents: %r" % dc)
        try:
            rc.documents(W["idx"], W["repo"], "HEAD~1")
            check(False, "documents: an index built at HEAD reconciled at HEAD~1 was not refused")
        except rc.ReconcileRefused as e:
            check("not at the resolved ref" in str(e), "documents: wrong refusal %s" % e)
        cm = rc.commits(W["idx"], W["repo"], "HEAD")
        check(len(cm.get("GAP", [])) == 1 and len(cm.get("matched", [])) == 1, "commits: %r" % cm)
        code, out = run_main(W)
        check(code == 1 and "RECONCILE GAPS: 6 gap(s)" in out, "main gappy: exit %d, %s" % (code, out[-80:]))
        check('"cap_bit": "POSSIBLY' in out and '"window_start": "2026-12-01"' in out,
              "main gappy: the receipt does not carry the cap verdict and window start")
        C = world(os.path.join(tmp, "clean"), clean=True)
        code, out = run_main(C)
        check(code == 0 and "RECONCILE OK: 0 gap(s)" in out, "main clean (positive control): exit %d, %s"
              % (code, out[-400:]))
        code, out = run_main(W, **{"--crew-switch-sha": "0" * 64})
        check(code == 2 and "not the one recorded" in out, "refusal: wrong state sha exit %d" % code)
        w(W["posts"], json.dumps({"ts": "2026-12-05T12:00:00Z", "sender": "Codex Helper"}) + "\n")
        code, out = run_main(W)
        check(code == 2 and "not in the enumerated sender map" in out, "refusal: unenumerated sender exit %d" % code)
        code, out = run_main(C, **{"--index": os.path.join(tmp, "missing.sqlite")})
        check(code == 2 and "no index" in out, "refusal: missing index exit %d" % code)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("test_ci_reconcile: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
