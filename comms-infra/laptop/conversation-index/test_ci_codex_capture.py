#!/usr/bin/env python3
"""test_ci_codex_capture — plan item 6 proof, judged by exit code (0 = every case passed).

    python -I test_ci_codex_capture.py

1 SPLIT + SELECTOR: a file with a headerless prefix, two `session_meta` headers (two roles) and a line still being
  written; a second file whose role folder is outside the five. Two units captured; the prefix and the unmapped role
  are REPORTED; the partial line is not captured.
2 BYTE-EXACT: each raw copy equals its unit's records byte for byte; the manifest's counts and per-record shas agree.
3 APPEND vs REWRITE: new records append to the stored copy; a session rewritten in place is REFUSED, copy untouched.
4 READABLE IS REDACTED: a planted named value is absent from the readable copy and present in the raw copy.
5 RESTORE: a clean store restores byte-equal; one flipped byte, a missing manifest, an extra copy, and A64's three
  shortened-page histories (tail cut, one interior record omitted, one body clipped mid-record) each REFUSE the whole
  restore and copy nothing. A crash is a failure, not a refusal.
5b FALLBACKS DISABLED (A64): with the named snapshot renamed away and every other path a stub that raises, the restore
  refuses and touches nothing outside the snapshot.
6 dt_index.scan NEVER LISTS codex-raw: a recorder on os.listdir/os.scandir sees no path under it, and a day-file-shaped
  file planted there is not in the result.
7 dt_archive REFUSES the reserved aliases: archive_file with alias codex-raw raises Refused and writes nothing.
8 THE INDEX READER USES THE ONE RAW-STORE LIST (F-3): `ci_readers.claude_crew_source` never returns a planted
  codex-raw day file, and a second raw store added to `dt_index.RAW_STORES` is skipped too. Positive control: the same
  folder is read while it is NOT in the list. And dt_archive's reserved set is DERIVED from that list: reloaded with a
  second raw store in RAW_STORES, it reserves that store too.
9 ENTRY POINTS (C-1): `python -I <module> --help` exits 0 for every command-line module in the package (-I keeps the
  script's own folder off sys.path, so a module that does not insert it cannot import its siblings).
10 CRASH WINDOW (C-2): a crash between the raw append and the manifest write is REPAIRED on the next run (named under
  `repaired`, not counted unchanged), after which the restore succeeds byte-equal; a run that appends nothing reports
  bytes 0, and an append reports exactly the bytes it appended. Positive control: before the repair run the restore
  REFUSES.
10b CRASH AFTER THE RAW APPEND, AT THE readable() CALL (C-3): the manifest is replaced last, so a crash before it
  leaves the old manifest; the next run REPAIRS (not "unchanged") and the readable copy then holds the appended record.
  Positive control in the same arm: after the crash the manifest still describes the previous copy.
10c THE TRUNCATION ARM (C-3, Langston's probe): the readable file opens (truncating it to 0 bytes) and the write then
  fails. Same outcome: old manifest, repaired on the next run, readable copy whole again.
"""
import glob
import hashlib
import json
import os
import importlib
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_build          # noqa: E402
import ci_codex_capture as cap  # noqa: E402
import ci_readers        # noqa: E402
import dt_archive        # noqa: E402
import dt_index          # noqa: E402
import dt_transcript     # noqa: E402
import dt_runlock        # noqa: E402

FAILS = []
SECRET = "zsecretvalueplanted0123"


def capture_(sessions, archive, redact, **kw):
    """capture() under the run lock it requires (C-2), as dt_archive_run gives it; dropped even when capture raises."""
    took = dt_runlock.take_lock(archive)
    try:
        return cap.capture(sessions, archive, redact, **kw)
    finally:
        if took:
            dt_runlock.drop_lock(archive)


def check(cond, what):
    if not cond:
        FAILS.append(what)
        print("FAIL: " + what)


def meta(sid, cwd, ts="2026-12-20T09:00:00Z"):
    return json.dumps({"type": "session_meta", "timestamp": ts, "payload": {"id": sid, "cwd": cwd}})


def msg(role, text, ts="2026-12-20T09:01:00Z"):
    kind = "input_text" if role == "user" else "output_text"
    return json.dumps({"type": "response_item", "timestamp": ts,
                       "payload": {"type": "message", "role": role, "content": [{"type": kind, "text": text}]}})


def write(path, lines, tail=""):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(lines) + "\n" + tail)


def red():
    return ci_build.redact_all(dt_transcript.Redactor(), {})


def main():
    tmp = tempfile.mkdtemp(prefix="ci_cap_")
    try:
        sess, arch = os.path.join(tmp, "sessions"), os.path.join(tmp, "archive")
        f1 = os.path.join(sess, "2026", "12", "20", "rollout-a.jsonl")
        u1 = [meta("sess-infra-1", "C:\\DawnTraderV3-infra"), msg("user", "hello PASSWORD=%s" % SECRET),
              msg("assistant", "reply one")]
        u2 = [meta("sess-pm-1", "/c/DawnTraderV3-pm"), msg("user", "pm question")]
        write(f1, ["{\"type\":\"orphan\"}"] + u1 + u2, tail='{"type":"response_item","partial')
        write(os.path.join(sess, "2026", "12", "20", "rollout-b.jsonl"),
              [meta("sess-odd-1", "/home/someone/elsewhere"), msg("user", "not ours")])
        rec = capture_(sess, arch, red())
        check(rec["units"] == 2 and rec["new"] == 2, "1 split: expected 2 new units, got %r" % rec)
        check(len(rec["headerless"]) == 1 and len(rec["unmapped"]) == 1, "1 selector: headerless/unmapped not reported")
        # the bare names the nightly trigger holds open (plan r5 C-9, r7): paths for the per-file keys, ids for refused
        check(rec["items"] == {"refused": [], "unmapped": ["2026/12/20/rollout-b.jsonl"],
                               "headerless": ["2026/12/20/rollout-a.jsonl"]}
              and rec["parsed"] == ["2026/12/20/rollout-a.jsonl", "2026/12/20/rollout-b.jsonl"],
              "1 items: the trigger's paths are wrong %r / %r" % (rec["items"], rec["parsed"]))
        # Langston Part 2 FINDING-2: `parsed` is a file that yielded a unit, not a file the glob opened. A file with no
        # complete line (emptied, or rewritten in place mid-line) is counted in `files` and is NOT parsed, so a per-file
        # key holding it stays open; a file whose only unit is headerless IS parsed (it was re-examined).
        s2, a2 = os.path.join(tmp, "sessions2"), os.path.join(tmp, "archive2")
        os.makedirs(s2)
        with open(os.path.join(s2, "e.jsonl"), "w", encoding="utf-8", newline="\n") as fh:
            fh.write('{"type":"session_meta","partial')   # no newline at all: no complete line
        write(os.path.join(s2, "h.jsonl"), [msg("user", "no header here")])
        write(os.path.join(s2, "m.jsonl"), [meta("sess-infra-9", "C:\\DawnTraderV3-infra"), msg("user", "q")])
        r2 = capture_(s2, a2, red())
        check(r2["files"] == 3 and r2["parsed"] == ["h.jsonl", "m.jsonl"],
              "1 parsed: a file with no complete line must not count as parsed, %r / %r" % (r2["files"], r2["parsed"]))
        # the write path redacts on its own: a later run's re-render check would heal an unredacted copy, which must
        # not be what keeps a planted value out of the readable copy
        hum1 = open(os.path.join(arch, "codex-readable", "INFRA", "sess-infra-1.md"), encoding="utf-8").read()
        check(SECRET not in hum1 and "[REDACTED" in hum1, "1 readable: the first write left a planted value visible")
        p_inf = os.path.join(arch, "codex-raw", "INFRA", "sess-infra-1.jsonl")
        p_pm = os.path.join(arch, "codex-raw", "PM", "sess-pm-1.jsonl")
        check(os.path.exists(p_inf) and os.path.exists(p_pm), "1 split: a raw copy is missing")
        # 2 byte-exact
        want = b"".join(l.encode() + b"\n" for l in u2)
        got = open(p_pm, "rb").read() if os.path.exists(p_pm) else b""
        check(got == want, "2 byte-exact: PM copy differs from its unit (partial line captured?)")
        m = json.load(open(p_pm[:-len(".jsonl")] + ".manifest.json", encoding="utf-8"))
        check(m["records"] == 2 and m["bytes"] == len(want) and m["sha256"] == hashlib.sha256(want).hexdigest()
              and m["per_record"][1] == [len(u2[1].encode()), hashlib.sha256(u2[1].encode()).hexdigest()],
              "2 manifest: counts or shas disagree")
        # 3 append vs rewrite
        write(f1, ["{\"type\":\"orphan\"}"] + u1 + u2 + [msg("assistant", "pm answer")])
        rec = capture_(sess, arch, red())
        check(rec["appended"] == 1 and rec["unchanged"] == 1, "3 append: expected 1 appended + 1 unchanged, %r" % rec)
        check(open(p_pm, "rb").read().startswith(want), "3 append: stored prefix changed")
        before = open(p_inf, "rb").read()
        write(f1, ["{\"type\":\"orphan\"}"] + [u1[0], msg("user", "rewritten history"), u1[2]] + u2
              + [msg("assistant", "pm answer")])
        rec = capture_(sess, arch, red())
        check(len(rec["refused"]) == 1 and open(p_inf, "rb").read() == before, "3 rewrite: not refused or copy changed")
        check(rec["items"]["refused"] == ["sess-infra-1"] and "sess-infra-1" not in rec["checked"]
              and rec["checked"] == ["sess-pm-1"],
              "3 items: refused id or the clean set is wrong %r / %r" % (rec["items"], rec["checked"]))
        # 4 readable redacted
        hum = open(os.path.join(arch, "codex-readable", "INFRA", "sess-infra-1.md"), encoding="utf-8").read()
        check(SECRET not in hum and "[REDACTED" in hum, "4 readable: planted value visible in the readable copy")
        check(SECRET.encode() in before, "4 raw: the raw copy is not raw")
        # 5 restore
        store = os.path.join(arch, "codex-raw")
        dest = os.path.join(tmp, "restored")
        r = cap.restore(store, "PM", dest)
        check(r["units"] == 1 and open(os.path.join(dest, "sess-pm-1.jsonl"), "rb").read() == open(p_pm, "rb").read(),
              "5 restore: clean store did not restore byte-equal")
        snap = os.path.join(tmp, "snap")
        for case in ("flip", "nomanifest", "extra", "tailcut", "interior", "clipped"):
            shutil.rmtree(snap, ignore_errors=True)
            shutil.copytree(store, snap)
            pm = os.path.join(snap, "PM")
            if case == "flip":
                b = bytearray(open(os.path.join(pm, "sess-pm-1.jsonl"), "rb").read())
                b[5] ^= 1
                open(os.path.join(pm, "sess-pm-1.jsonl"), "wb").write(bytes(b))
            elif case == "nomanifest":
                os.remove(os.path.join(pm, "sess-pm-1.manifest.json"))
            elif case == "extra":
                shutil.copyfile(os.path.join(pm, "sess-pm-1.jsonl"), os.path.join(pm, "sess-pm-2.jsonl"))
            else:
                # A64's shortened-page histories: the tail cut, one INTERIOR record omitted, one body clipped
                # mid-record. Each keeps whole lines (so a line count alone could pass) and must still refuse.
                fp = os.path.join(pm, "sess-pm-1.jsonl")
                recs = open(fp, "rb").read().split(b"\n")[:-1]
                if case == "tailcut":
                    recs = recs[:-1]
                elif case == "interior":
                    recs = recs[:1] + recs[2:]
                else:
                    recs[1] = recs[1][:len(recs[1]) // 2]
                open(fp, "wb").write(b"".join(r + b"\n" for r in recs))
            d2 = os.path.join(tmp, "restored-" + case)
            try:
                cap.restore(snap, "PM", d2)
                check(False, "5 restore %s: accepted" % case)
            except cap.CaptureRefused as e:
                check(not os.path.exists(d2), "5 restore %s: refused but copied something" % case)
                at = {"flip": "record 1 of 3", "tailcut": "record 3 of 3", "interior": "record 2 of 3",
                      "clipped": "record 2 of 3"}.get(case)
                check(at is None or at in str(e), "5 restore %s: refusal does not name %s: %s" % (case, at, e))
            except Exception as e:     # a crash is not a refusal: it names no cause and may leave a partial copy
                check(False, "5 restore %s: crashed with %s instead of refusing" % (case, type(e).__name__))
        # 5b FALLBACKS DISABLED (A64): the named snapshot is renamed away and every path outside it is a stub that
        # raises; the restore must REFUSE (CaptureRefused) without touching anything else.
        gone = os.path.join(tmp, "snap-gone")
        shutil.rmtree(snap, ignore_errors=True)
        shutil.copytree(store, snap)
        os.rename(os.path.join(snap, "PM"), gone)
        touched = []
        olist2 = os.listdir
        import builtins
        bopen = builtins.open

        def guard(path, *a, **k):
            if not os.path.abspath(os.fspath(path)).startswith(os.path.abspath(snap)):
                touched.append(os.fspath(path))
                raise AssertionError("restore read outside its named snapshot: %s" % path)
            return bopen(path, *a, **k)

        def guard_list(path="."):
            if not os.path.abspath(os.fspath(path)).startswith(os.path.abspath(snap)):
                touched.append(os.fspath(path))
                raise AssertionError("restore listed outside its named snapshot: %s" % path)
            return olist2(path)
        builtins.open, os.listdir = guard, guard_list
        try:
            cap.restore(snap, "PM", os.path.join(tmp, "restored-gone"))
            check(False, "5b fallback: restore succeeded with its snapshot renamed away")
        except cap.CaptureRefused:
            pass
        except Exception as e:
            check(False, "5b fallback: %s instead of a refusal (touched %r)" % (type(e).__name__, touched[:2]))
        finally:
            builtins.open, os.listdir = bopen, olist2
        check(not touched, "5b fallback: restore reached outside its snapshot: %r" % touched[:2])
        # 6 scan never lists codex-raw
        planted = os.path.join(arch, "codex-raw", "2026-12-20_abcdef12.md")
        write(planted, ["# codex-raw — 2026-12-20 — session abcdef12", "", "**[10:00:00] User:** zcanaryrawstore"])
        seen = []
        olist, oscan = os.listdir, os.scandir

        def rl(p="."):
            seen.append(os.fspath(p))
            return olist(p)

        def rs(p="."):
            seen.append(os.fspath(p))
            return oscan(p)
        os.listdir, os.scandir = rl, rs
        try:
            convs, actions = dt_index.scan(arch)
        finally:
            os.listdir, os.scandir = olist, oscan
        check(not any("codex-raw" in s for s in seen), "6 scan: listed a path under codex-raw")
        check(not any(k[0] == "codex-raw" for k in convs), "6 scan: a codex-raw file reached the index")
        check(len(seen) > 0, "6 scan: recorder recorded nothing (positive control)")
        # 7 dt_archive refuses reserved aliases
        raw = os.path.join(tmp, "x.jsonl")
        write(raw, [json.dumps({"type": "user", "uuid": "u", "timestamp": "2026-12-20T10:00:00Z",
                                "message": {"role": "user", "content": "x"}})])
        root7 = os.path.join(tmp, "arch7")
        for alias in ("codex-raw", "codex-readable"):
            try:
                dt_archive.archive_file(root7, (alias, "top", raw, "11112222-aaaa", None, None),
                                        dt_transcript.Redactor())
                check(False, "7 archive: alias %s accepted" % alias)
            except dt_archive.Refused:
                check(not os.path.exists(root7), "7 archive: refused %s but wrote something" % alias)
        # 8 the index reader uses dt_index.RAW_STORES
        os.makedirs(os.path.join(arch, "codex-raw", "INFRA"), exist_ok=True)
        write(os.path.join(arch, "codex-raw", "2026-12-21_abcdef13.md"),
              ["# codex-raw — 2026-12-21 — session abcdef13", "", "**[10:00:00] User:** zcanaryrawread"])
        write(os.path.join(arch, "other-raw", "2026-12-21_abcdef14.md"),
              ["# other-raw — 2026-12-21 — session abcdef14", "", "**[10:00:00] User:** zcanaryotherraw"])
        chain8 = ci_build.redact_all(dt_transcript.Redactor(), {})

        def texts():
            return " ".join(p["text"] for p in ci_readers.claude_crew_source(arch)(chain8))
        got = texts()
        check("zcanaryrawread" not in got, "8 reader: a codex-raw day file reached the index")
        check("zcanaryotherraw" in got, "8 reader: positive control, other-raw was not read while unlisted")
        saved = dt_index.RAW_STORES
        dt_index.RAW_STORES = frozenset(saved | {"other-raw"})
        try:
            got = texts()
        finally:
            dt_index.RAW_STORES = saved
        check("zcanaryotherraw" not in got, "8 reader: a second raw store in RAW_STORES was still read")
        saved = dt_index.RAW_STORES
        dt_index.RAW_STORES = frozenset(saved | {"other-raw"})
        try:
            importlib.reload(dt_archive)
            check("other-raw" in dt_archive.RESERVED_ALIASES and "codex-readable" in dt_archive.RESERVED_ALIASES,
                  "8 archive: the reserved set is not derived from RAW_STORES %r" % (dt_archive.RESERVED_ALIASES,))
        finally:
            dt_index.RAW_STORES = saved
            importlib.reload(dt_archive)
        # 9 entry points
        for mod in ("ci_codex_capture.py", "ci_gate.py", "ci_reconcile.py"):
            p = subprocess.run([sys.executable, "-I", os.path.join(HERE, mod), "--help"], capture_output=True)
            check(p.returncode == 0, "9 entry: python -I %s --help exited %d: %s"
                  % (mod, p.returncode, p.stderr.decode("utf-8", "replace").strip()[-160:]))
        # 10 crash window between the raw append and the manifest write
        s10, a10 = os.path.join(tmp, "s10"), os.path.join(tmp, "a10")
        f10 = os.path.join(s10, "2026", "12", "24", "rollout-c.jsonl")
        base = [meta("sess-pm-9", "/c/DawnTraderV3-pm"), msg("user", "first")]
        write(f10, base)
        r = capture_(s10, a10, red())
        check(r["new"] == 1 and r["bytes"] > 0, "10 crash: first capture %r" % r)
        write(f10, base + [msg("assistant", "second")])
        orep = os.replace

        def boom(src, dst):
            if dst.endswith(".manifest.json"):
                raise OSError("simulated crash before the manifest write")
            return orep(src, dst)
        os.replace = boom
        try:
            capture_(s10, a10, red())
            check(False, "10 crash: the simulated crash did not happen")
        except OSError:
            pass
        finally:
            os.replace = orep
        store10 = os.path.join(a10, "codex-raw")
        try:
            cap.restore(store10, "PM", os.path.join(tmp, "d10a"))
            check(False, "10 crash: positive control, the restore did not refuse the crashed copy")
        except cap.CaptureRefused:
            pass
        r = capture_(s10, a10, red())
        check(len(r["repaired"]) == 1 and r["unchanged"] == 0 and r["bytes"] == 0
              and "manifest did not describe the stored copy" in r["repaired"][0],
              "10 crash: the next run did not repair the manifest %r" % r)
        check(r["checked"] == ["sess-pm-9"], "10 crash: a manifest repair is clean for the refused key, not in checked %r"
              % r["checked"])
        try:
            got10 = cap.restore(store10, "PM", os.path.join(tmp, "d10b"))
            check(got10["records"] == 3, "10 crash: restored %r" % got10)
        except cap.CaptureRefused as e:
            check(False, "10 crash: the restore still refuses after the repair: %s" % e)
        r = capture_(s10, a10, red())
        check(r["unchanged"] == 1 and not r["repaired"] and r["bytes"] == 0, "10 crash: a clean rerun %r" % r)
        third = msg("user", "third")
        write(f10, base + [msg("assistant", "second"), third])
        r = capture_(s10, a10, red())
        check(r["appended"] == 1 and r["bytes"] == len(third.encode("utf-8")) + 1,
              "10 crash: append bytes %r, want %d" % (r, len(third.encode("utf-8")) + 1))
        # 10b crash at the readable() call, after the raw append (C-3: the manifest is the commit marker)
        fourth = msg("assistant", "fourth-marker")
        write(f10, base + [msg("assistant", "second"), third, fourth])
        mpath = os.path.join(store10, "PM", "sess-pm-9.manifest.json")
        before = open(mpath, encoding="utf-8").read()
        oread = cap.readable

        def rboom(unit, redact):
            raise OSError("simulated crash in the readable write")
        cap.readable = rboom
        try:
            capture_(s10, a10, red())
            check(False, "10b crash: the simulated crash did not happen")
        except OSError:
            pass
        finally:
            cap.readable = oread
        check(open(mpath, encoding="utf-8").read() == before,
              "10b crash: positive control, the manifest was committed before the readable copy")
        r = capture_(s10, a10, red())
        check(len(r["repaired"]) == 1 and r["unchanged"] == 0 and r["bytes"] == 0,
              "10b crash: the next run did not repair after a readable-copy crash %r" % r)
        md = os.path.join(a10, cap.READABLE_DIR, "PM", "sess-pm-9.md")
        text = open(md, encoding="utf-8").read() if os.path.exists(md) else ""
        check("fourth-marker" in text, "10b crash: the readable copy lacks the appended record after the repair")
        # 10c the truncation arm: the readable copy's temp file opens (truncated to 0 bytes), then its write fails.
        # Since r1 C-3 the .md is written to a temp file and renamed, so the stored .md must survive whole.
        fifth = msg("user", "fifth-marker")
        write(f10, base + [msg("assistant", "second"), third, fourth, fifth])
        before = open(mpath, encoding="utf-8").read()
        md_before = open(md, encoding="utf-8").read()

        class Truncating:
            def __init__(self, fh):
                self.fh = fh

            def __enter__(self):
                return self

            def __exit__(self, *a):
                self.fh.close()

            def write(self, s):
                raise OSError("simulated crash after the readable file was truncated")

        def topen(path, mode="r", *a, **k):
            fh = open(path, mode, *a, **k)
            return Truncating(fh) if str(path).endswith(".md.tmp") and "w" in mode else fh
        cap.open = topen
        try:
            capture_(s10, a10, red())
            check(False, "10c crash: the simulated truncation did not happen")
        except OSError:
            pass
        finally:
            del cap.open
        check(os.path.exists(md + ".tmp") and os.path.getsize(md + ".tmp") == 0,
              "10c crash: positive control, the readable copy's temp file was not truncated")
        check(open(md, encoding="utf-8").read() == md_before and "fourth-marker" in md_before,
              "10c crash: the stored readable copy did not survive a crash in its write")
        check(open(mpath, encoding="utf-8").read() == before,
              "10c crash: positive control, the manifest was committed before the readable copy")
        r = capture_(s10, a10, red())
        check(len(r["repaired"]) == 1 and r["unchanged"] == 0 and r["bytes"] == 0,
              "10c crash: the next run did not repair after a truncated readable copy %r" % r)
        text = open(md, encoding="utf-8").read() if os.path.exists(md) else ""
        check("fifth-marker" in text and "fourth-marker" in text,
              "10c crash: the readable copy is not whole after the repair")
        # 11 the readable check (r2 L54-55, r3 L94-97): each reason, its repair, and a clean run after it
        s11, a11 = os.path.join(tmp, "s11"), os.path.join(tmp, "a11")
        write(os.path.join(s11, "2026", "12", "21", "r11.jsonl"),
              [meta("sess-pm-11", "/c/DawnTraderV3-pm"), msg("user", "eleven " + SECRET)])
        calls = []
        real_fsync = cap.os.fsync
        cap.os.fsync = lambda fd: (calls.append(fd), real_fsync(fd))[1]
        try:
            r = capture_(s11, a11, red())
        finally:
            cap.os.fsync = real_fsync
        dirs = 2 if os.name == "posix" else 0
        check(r["new"] == 1 and len(calls) == 3 + dirs,
              "11 durability: expected 3 file syncs%s on a new unit, saw %d" % (" + 2 folder syncs" if dirs else "",
                                                                              len(calls)))
        md11 = os.path.join(a11, cap.READABLE_DIR, "PM", "sess-pm-11.md")
        man11 = os.path.join(a11, cap.RAW_DIR, "PM", "sess-pm-11.manifest.json")
        good = open(md11, encoding="utf-8", newline="").read()
        check(json.load(open(man11, encoding="utf-8")).get("readable_sha256")
              == hashlib.sha256(good.encode("utf-8")).hexdigest(), "11 manifest: readable_sha256 not recorded")
        r = capture_(s11, a11, red())
        check(r["unchanged"] == 1 and r["repaired"] == [] and r["checked"] == ["sess-pm-11"],
              "11 clean: positive control, a current copy was not left alone %r" % r)

        def reason(label):
            rr = capture_(s11, a11, red())
            # EXACT reason, never a substring: "readable unrecorded" is a prefix of "... and different" (Langston X4)
            ok = rr["repaired"] == ["PM/sess-pm-11: %s; rewritten" % label] and rr["unchanged"] == 0
            check(ok and open(md11, encoding="utf-8", newline="").read() == good,
                  "11 %s: not repaired under that reason %r" % (label, rr))
            again = capture_(s11, a11, red())
            check(again["unchanged"] == 1 and again["repaired"] == [], "11 %s: the run after the repair %r"
                  % (label, again))
        os.remove(md11)
        reason("readable missing")
        open(md11, "w", encoding="utf-8").write(good + "tampered")
        reason("readable damaged")
        m = json.load(open(man11, encoding="utf-8"))
        del m["readable_sha256"]
        json.dump(m, open(man11, "w", encoding="utf-8"))
        reason("readable unrecorded")
        real_readable = cap.readable
        cap.readable = lambda unit, redact: real_readable(unit, redact) + "\nrenderer v2"
        try:
            rr = capture_(s11, a11, red())
        finally:
            cap.readable = real_readable
        check(len(rr["repaired"]) == 1 and "render changed" in rr["repaired"][0]
              and "manifest did not describe" not in rr["repaired"][0],
              "11 render changed: a matching manifest with a new render was not reported as such %r" % rr)
        # 12 THE RUN LOCK AND THE STANDALONE COMMAND (plan r3 C-2, r15 C-38 option (b)). capture() refuses unless THIS
        # process holds <archive>/.run.lock; positive control: the same call under the lock captures. The standalone
        # `capture` command refuses with the line naming the archive run, exit 2, before parsing anything.
        s12, a12 = os.path.join(tmp, "s12"), os.path.join(tmp, "a12")
        os.makedirs(os.path.join(s12, "2026", "12", "24"))
        with open(os.path.join(s12, "2026", "12", "24", "r.jsonl"), "w", newline="\n") as fh:
            fh.write(meta("e" * 8 + "-1111-2222-3333-444455556666", r"C:\DawnTraderV3-infra", "2026-12-24T10:00:00Z") + "\n")
        try:
            cap.capture(s12, a12, red())
            unlocked = None
        except cap.CaptureRefused as e:
            unlocked = str(e)
        check(unlocked is not None and ".run.lock" in unlocked, "12 capture() ran without the run lock: %r" % unlocked)
        check(not os.path.exists(os.path.join(a12, cap.RAW_DIR)), "12 the refused unlocked capture wrote a raw copy")
        os.makedirs(a12, exist_ok=True)
        with open(os.path.join(a12, dt_runlock.LOCK_NAME), "w") as fh:
            fh.write("%d 2026-12-24T10:00:00Z\n" % (os.getpid() + 1))
        try:
            cap.capture(s12, a12, red())
            other = None
        except cap.CaptureRefused as e:
            other = str(e)
        check(other is not None, "12 capture() ran under a lock naming another pid")
        os.remove(os.path.join(a12, dt_runlock.LOCK_NAME))
        r12 = capture_(s12, a12, red())
        check(r12["units"] == 1 and r12["new"] == 1, "12 positive control: capture under the lock captured %r" % r12)
        p = subprocess.run([sys.executable, "-I", os.path.join(HERE, "ci_codex_capture.py"), "capture", "--sessions",
                            s12, "--archive", a12], capture_output=True, text=True)
        check(p.returncode == 2 and p.stdout.strip() == cap.STANDALONE_REFUSED,
              "12 the standalone capture command did not refuse with exit 2 and the line: %r %r" % (p.returncode, p.stdout))

        # 13 THE REDACTOR DIGEST (plan r1 item 2, r2 L56-57, r15 C-37/C-42): provenance in the receipt and every manifest
        # written; key-independent; moved by a layer-(c) name or length, an unreachable name, or a render-path source;
        # a module on the list that is not loaded refuses. Section 14: the C-4 fallback and the C-42 restamp.
        def mkred(key, entries, unreachable=()):
            kid = dt_transcript.key_id(key)
            hs = [{"name": n, "length": ln, "hmac": hashlib.sha256((n + key.hex()).encode()).hexdigest(), "key_id": kid}
                  for n, ln in entries]
            return dt_transcript.Redactor(hs + [{"name": n, "reachable": False, "reason": why} for n, why in unreachable],
                                          key)
        k1, k2 = b"k" * 32, b"q" * 32
        base = mkred(k1, [("DB_URL", 40), ("TOKEN_A", 24)], [("HELIUS", "file missing")])
        d0 = cap.redactor_digest(base)
        check(len(d0) == 64 and all(c in "0123456789abcdef" for c in d0), "13 the digest is not a sha256 hex: %r" % d0)
        check(cap.redactor_digest(mkred(k2, [("DB_URL", 40), ("TOKEN_A", 24)], [("HELIUS", "file missing")])) == d0,
              "13 the digest changed with the HMAC key alone (it must be key-independent)")
        check(cap.redactor_digest(mkred(k1, [("TOKEN_A", 24), ("DB_URL", 40)], [("HELIUS", "file missing")])) == d0,
              "13 the digest depends on entry order")
        check(cap.redactor_digest(mkred(k1, [("DB_URL", 40), ("TOKEN_A", 24)], [("HELIUS", "other reason")])) == d0,
              "13 the digest moved on an unreachable REASON (names only)")
        moved = {"an added layer-(c) entry": mkred(k1, [("DB_URL", 40), ("TOKEN_A", 24), ("B2_KEY", 31)],
                                                   [("HELIUS", "file missing")]),
                 "a changed length": mkred(k1, [("DB_URL", 41), ("TOKEN_A", 24)], [("HELIUS", "file missing")]),
                 "a renamed entry": mkred(k1, [("DB_URL2", 40), ("TOKEN_A", 24)], [("HELIUS", "file missing")]),
                 "an added unreachable name": mkred(k1, [("DB_URL", 40), ("TOKEN_A", 24)],
                                                    [("HELIUS", "file missing"), ("SMTP", "no host")]),
                 "no layer (c) at all": dt_transcript.Redactor()}
        for what, r in moved.items():
            check(cap.redactor_digest(r) != d0, "13 the digest did not move on %s" % what)
        # C-46 (Langston Part 4a): each module's sha is the one it took over its own source at exec, never re-read
        for name in cap.RENDER_MODULES:
            m = sys.modules[name]
            with open(m.__file__, "rb") as fh:
                on_disk = hashlib.sha256(fh.read()).hexdigest()
            check(getattr(m, "SOURCE_SHA256", None) == on_disk,
                  "13 %s's import-time SOURCE_SHA256 is not the sha of the file it was loaded from" % name)
        mod = sys.modules["dt_transcript"]
        orig = mod.__file__
        alt = os.path.join(tmp, "dt_transcript_changed.py")
        with open(orig, "rb") as fh, open(alt, "wb") as out:
            out.write(fh.read() + b"\n# one byte more\n")
        try:
            mod.__file__ = alt     # the file changed under a loaded module (an install between import and capture)
            check(cap.redactor_digest(base) == d0,
                  "13 the digest re-read a render-path file at capture: it must name the code that was loaded (C-46)")
        finally:
            mod.__file__ = orig
        for name in ("dt_transcript", "ci_text"):   # one loaded before the run lock, one after (each must count)
            m = sys.modules[name]
            sha0 = m.SOURCE_SHA256
            try:
                m.SOURCE_SHA256 = "0" * 64   # the code that ran differs
                check(cap.redactor_digest(base) != d0, "13 the digest did not move on a render-path source change (%s)"
                      % name)
            finally:
                m.SOURCE_SHA256 = sha0
        check(cap.redactor_digest(base) == d0, "13 positive control: the restored source gives the first digest back")
        for how in ("not loaded", "no import-time sha"):
            gone = sys.modules.pop("ci_remote") if how == "not loaded" else None
            if gone is None:
                sha_r = sys.modules["ci_remote"].SOURCE_SHA256
                del sys.modules["ci_remote"].SOURCE_SHA256
            try:
                try:
                    cap.redactor_digest(base)
                    refused = None
                except cap.CaptureRefused as e:
                    refused = str(e)
            finally:
                if gone is not None:
                    sys.modules["ci_remote"] = gone
                else:
                    sys.modules["ci_remote"].SOURCE_SHA256 = sha_r
            check(refused is not None and "ci_remote" in refused,
                  "13 a render-path module %s did not refuse: %r" % (how, refused))
        s13, a13 = os.path.join(tmp, "s13"), os.path.join(tmp, "a13")
        write(os.path.join(s13, "2026", "12", "26", "r.jsonl"),
              [meta("f" * 8 + "-1111-2222-3333-444455556666", r"C:\DawnTraderV3-infra", "2026-12-26T10:00:00Z"),
               msg("user", "hello", "2026-12-26T10:01:00Z")])
        r13 = capture_(s13, a13, ci_build.redact_all(base, {}), red=base)
        mans = glob.glob(os.path.join(a13, cap.RAW_DIR, "*", "*.manifest.json"))
        got = [json.load(open(m, encoding="utf-8")).get("redactor") for m in mans]
        check(r13["new"] == 1 and r13["redactor"] == d0 and got == [d0],
              "13 the receipt and the manifest did not carry the run's digest: %r %r" % (r13.get("redactor"), got))
        # 14 THE C-4 FALLBACK (measured 2026-12-26 over 60 s): render only when the manifest's digest is not tonight's
        mdfile = glob.glob(os.path.join(a13, cap.READABLE_DIR, "*", "*.md"))[0]
        md_bytes = lambda: open(mdfile, "rb").read()   # noqa: E731
        renders = []
        real_readable = cap.readable

        def counting(unit, redact):
            renders.append(unit["session_id"])
            return real_readable(unit, redact)
        cap.readable = counting
        try:
            del renders[:]
            r14a = capture_(s13, a13, ci_build.redact_all(base, {}), red=base)
            check(r14a["unchanged"] == 1 and r14a["restamped"] == 0 and renders == [],
                  "14 same digest: the unit was re-rendered or restamped: %r renders %d" % (r14a, len(renders)))
            other = moved["an added layer-(c) entry"]
            d1, before = cap.redactor_digest(other), md_bytes()
            del renders[:]
            r14b = capture_(s13, a13, ci_build.redact_all(other, {}), dry=True, red=other)
            got = [json.load(open(m, encoding="utf-8")).get("redactor") for m in mans]
            check(r14b["unchanged"] == 1 and r14b["restamped"] == 1 and len(renders) == 1 and got == [d0],
                  "14 --dry-run: a new digest must re-render and count a restamp but write nothing: %r %r" % (r14b, got))
            del renders[:]
            r14c = capture_(s13, a13, ci_build.redact_all(other, {}), red=other)
            got = [json.load(open(m, encoding="utf-8")).get("redactor") for m in mans]
            check(r14c["unchanged"] == 1 and r14c["restamped"] == 1 and r14c["repaired"] == [] and len(renders) == 1
                  and got == [d1] and md_bytes() == before,
                  "14 a new digest with identical output: re-render once, restamp the manifest, same copy bytes: %r %r"
                  % (r14c, got))
            del renders[:]
            r14d = capture_(s13, a13, ci_build.redact_all(other, {}), red=other)
            check(r14d["restamped"] == 0 and renders == [], "14 the night after a restamp re-rendered again: %r" % r14d)
            with open(mdfile, "ab") as fh:
                fh.write(b"tampered")
            del renders[:]
            r14e = capture_(s13, a13, ci_build.redact_all(other, {}), red=other)
            check(len(r14e["repaired"]) == 1 and "readable damaged" in r14e["repaired"][0] and md_bytes() == before,
                  "14 same digest still finds a damaged copy at sha cost and rewrites it: %r" % r14e)
            os.remove(mdfile)
            r14f = capture_(s13, a13, ci_build.redact_all(other, {}), red=other)
            check(len(r14f["repaired"]) == 1 and "readable missing" in r14f["repaired"][0] and md_bytes() == before,
                  "14 same digest still finds a missing copy and rewrites it: %r" % r14f)
            planted = "hello"   # the unit's text; a redactor that redacts it changes the render
            changes = lambda t: t.replace(planted, "[R]")   # noqa: E731
            del renders[:]
            r14g = capture_(s13, a13, changes, red=base)
            got = [json.load(open(m, encoding="utf-8")).get("redactor") for m in mans]
            check(len(r14g["repaired"]) == 1 and "render changed" in r14g["repaired"][0] and got == [d0]
                  and b"[R]" in md_bytes(), "14 a new digest with different output is `render changed`, rewritten: %r"
                  % r14g)
            del renders[:]
            r14h = capture_(s13, a13, changes)
            r14i = capture_(s13, a13, changes)
            check(r14h["restamped"] == 0 and r14i["restamped"] == 0 and len(renders) == 2,
                  "14 no redactor given: every run re-renders (r2), never restamps: %r %r %d" % (r14h, r14i, len(renders)))
        finally:
            cap.readable = real_readable
        # 15 STEP 4 PART 1 (ruling 1586463677035319498): F-1 the copy is read as BYTES, F-2 a re-take from empty is
        # `recaptured`, note (i) an unrecorded copy that differs is not called a render change.
        s15, a15 = os.path.join(tmp, "s15"), os.path.join(tmp, "a15")
        write(os.path.join(s15, "2026", "12", "26", "r15.jsonl"),
              [meta("sess-pm-15", "/c/DawnTraderV3-pm"), msg("user", "fifteen " + SECRET)])
        capture_(s15, a15, red())
        md15 = os.path.join(a15, cap.READABLE_DIR, "PM", "sess-pm-15.md")
        man15 = os.path.join(a15, cap.RAW_DIR, "PM", "sess-pm-15.manifest.json")
        raw15 = os.path.join(a15, cap.RAW_DIR, "PM", "sess-pm-15.jsonl")
        good15 = open(md15, "rb").read()
        with open(md15, "wb") as fh:          # the first byte of a two-byte character: not valid UTF-8
            fh.write(good15 + "\u00e9".encode("utf-8")[:1])
        try:
            r15, why = capture_(s15, a15, red()), None
        except Exception as e:   # noqa: BLE001 - the pre-fix shape raised UnicodeDecodeError out of capture()
            r15, why = None, "%s: %s" % (type(e).__name__, e)
        check(r15 is not None and len(r15["repaired"]) == 1 and "readable damaged" in r15["repaired"][0]
              and open(md15, "rb").read() == good15,
              "15 F-1: a copy damaged into invalid UTF-8 was not repaired as damaged: %r %r" % (why, r15))
        os.remove(md15)
        os.mkdir(md15)                       # a copy that exists but cannot be opened
        try:                                 # the platform's own error for opening a folder (EISDIR / EACCES)
            open(md15, "rb")
            want15 = None
        except OSError as e:
            want15 = type(e).__name__
        try:
            r15, why = capture_(s15, a15, red(), dry=True), None
        except Exception as e:   # noqa: BLE001
            r15, why = None, "%s: %s" % (type(e).__name__, e)
        os.rmdir(md15)
        with open(md15, "wb") as fh:
            fh.write(good15)
        check(r15 is not None and want15 is not None and len(r15["repaired"]) == 1
              and r15["repaired"][0].endswith(": readable unreadable (%s); rewritten" % want15),
              "15 F-1: an unopenable copy was not named as unreadable with its error type (%s): %r %r"
              % (want15, why, r15))
        m15 = json.load(open(man15, encoding="utf-8"))
        del m15["readable_sha256"]
        json.dump(m15, open(man15, "w", encoding="utf-8"))
        with open(md15, "ab") as fh:
            fh.write(b"x")
        r15 = capture_(s15, a15, red())
        check(len(r15["repaired"]) == 1 and "readable unrecorded and different" in r15["repaired"][0]
              and open(md15, "rb").read() == good15,
              "15 note (i): an unrecorded copy that differs was not labelled as such: %r" % r15)
        with open(raw15, "wb") as fh:
            fh.write(b'{"type": "session_meta", "rewritten": true}\n')
        r15 = capture_(s15, a15, red())
        check(r15["items"]["refused"] == ["sess-pm-15"], "15 F-2 setup: the rewritten copy was not refused %r" % r15)
        os.replace(raw15, raw15 + ".aside")   # the operator's remedy: move the bad copy aside, let the run re-take it
        r15 = capture_(s15, a15, red())
        check(r15["new"] == 1 and r15["recaptured"] == ["sess-pm-15"] and r15["checked"] == [] and r15["refused"] == [],
              "15 F-2: a refused copy moved aside was not re-taken as recaptured: %r" % r15)
        r15 = capture_(s15, a15, red())
        check(r15["unchanged"] == 1 and r15["recaptured"] == [] and r15["checked"] == ["sess-pm-15"],
              "15 F-2: the run after the re-take: %r" % r15)
        s13n, a13n = os.path.join(tmp, "s13n"), os.path.join(tmp, "a13n")
        shutil.copytree(s13, s13n)
        r13n = capture_(s13n, a13n, red())
        mans = glob.glob(os.path.join(a13n, cap.RAW_DIR, "*", "*.manifest.json"))
        check(r13n["redactor"] is None and len(mans) == 1 and "redactor" not in json.load(open(mans[0], encoding="utf-8")),
              "13 a capture given no redactor invented a digest")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("test_ci_codex_capture: %s (%d failure(s))" % ("PASS" if not FAILS else "FAIL", len(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
