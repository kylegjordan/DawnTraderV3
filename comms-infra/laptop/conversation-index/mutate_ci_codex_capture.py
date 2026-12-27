#!/usr/bin/env python3
"""mutate_ci_codex_capture — every mutant must turn test_ci_codex_capture RED, judged by exit code, with the expected
failure text in its output (plan item 6: the codex-raw refusals in dt_index and dt_archive, the restore with
fallbacks disabled, the append-only rule, whole lines only, the redacted readable copy, the record a refusal names).
Each mutant copies both packages into a temporary tree, replaces ONE line found by its exact text (refused unless it
occurs exactly once; the line number is printed and the file is confirmed changed) and runs the test there.
Exit 0 only when the unmutated control passed and every mutant was killed.

    python -I mutate_ci_codex_capture.py
"""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
CI, TR = "conversation-index", "transcript-archive"

MUTANTS = [
    ("M1 dt_index.scan lists codex-raw", TR, "dt_index.py", "        if alias in RAW_STORES:", "        if False:",
     "6 scan"),
    ("M2 dt_archive writes a reserved alias", TR, "dt_archive.py", "    if alias in RESERVED_ALIASES:",
     "    if False:", "7 archive"),
    ("M3 restore falls through a manifest mismatch", CI, "ci_codex_capture.py",
     '                or m.get("bytes") != len(data) or m.get("sha256") != hashlib.sha256(data).hexdigest() or per != want):',
     "                or False):", "5 restore flip"),
    ("M4 rewrite-in-place accepted", CI, "ci_codex_capture.py", "            if have and not data.startswith(have):",
     "            if False:", "3 rewrite"),
    ("M5 partial last line captured", CI, "ci_codex_capture.py", '        lines = raw.split(b"\\n")[:-1]',
     '        lines = raw.split(b"\\n")', "2 byte-exact"),
    ("M6 readable copy not redacted (the re-render check)", CI, "ci_codex_capture.py",
     "    text = readable(unit, redact)   # today's render",
     "    text = readable(unit, lambda s: s)   # today's render", "4 readable"),
    ("M6b readable copy not redacted (the write path)", CI, "ci_codex_capture.py",
     "    text = readable(unit, redact) if text is None else text",
     "    text = readable(unit, lambda s: s) if text is None else text", "1 readable"),
    ("M7 copies and manifests need not pair", CI, "ci_codex_capture.py",
     '        raise CaptureRefused("%s: copies and manifests do not pair one-to-one" % role)', "        pass",
     "5 restore"),
    ("M8 restore falls back to the live Codex store", CI, "ci_codex_capture.py",
     '        raise CaptureRefused("no %s folder in the store %s" % (role, store))',
     '        rdir = os.path.join(os.path.expanduser("~"), ".codex", "sessions")', "5b fallback"),
    ("M9 refusal does not locate the damaged record", CI, "ci_codex_capture.py",
     "            where = next((i for i, (a, b) in enumerate(zip(per, want)) if a != b), min(len(per), len(want)))",
     "            where = 0", "refusal does not name record 2 of 3"),
    ("M10 the index reader fences codex-raw by its own literal again (F-3)", CI, "ci_readers.py",
     '            if alias.startswith(".") or alias in dt_index.RAW_STORES or not os.path.isdir(adir):',
     '            if alias.startswith(".") or alias == "codex-raw" or not os.path.isdir(adir):',
     "8 reader: a second raw store in RAW_STORES was still read"),
    ("M11 the index reader has no raw-store fence (F-3)", CI, "ci_readers.py",
     '            if alias.startswith(".") or alias in dt_index.RAW_STORES or not os.path.isdir(adir):',
     '            if alias.startswith(".") or not os.path.isdir(adir):', "8 reader: a codex-raw day file reached the index"),
    ("M12 dt_archive reserves a hard-coded set again (one set, every site)", TR, "dt_archive.py",
     'RESERVED_ALIASES = dt_index.RAW_STORES | frozenset({"codex-readable"})',
     'RESERVED_ALIASES = frozenset({"codex-raw", "codex-readable"})', "8 archive: the reserved set is not derived"),
    ("M13 capture loses its own folder on sys.path (C-1)", CI, "ci_codex_capture.py",
     "sys.path.insert(0, HERE)   # C-1: `python -I` keeps the script's own folder off sys.path",
     "pass", "9 entry: python -I ci_codex_capture.py --help exited 1"),
    ("M14 an unchanged copy with a wrong manifest is not repaired (C-2)", CI, "ci_codex_capture.py",
     "                if _manifest_matches(rdir, sid, u):", "                if True:",
     "10 crash: the next run did not repair"),
    ("M15 bytes counts every unit seen, not bytes appended", CI, "ci_codex_capture.py",
     '            rec["bytes"] += len(data) - len(have)', '            rec["bytes"] += len(data)',
     "10 crash: append bytes"),
    ("M16 the manifest is committed before the readable copy again (C-3)", CI, "ci_codex_capture.py",
     "    text = readable(unit, redact) if text is None else text",
     '    open(os.path.join(rdir, sid + ".manifest.json"), "w", encoding="utf-8").write(json.dumps(_manifest(unit, '
     'rel))); text = readable(unit, redact) if text is None else text',
     "10b crash: positive control, the manifest was committed before the readable copy"),
    ("M17 the same old order, seen by the truncation arm (C-3)", CI, "ci_codex_capture.py",
     "    text = readable(unit, redact) if text is None else text",
     '    open(os.path.join(rdir, sid + ".manifest.json"), "w", encoding="utf-8").write(json.dumps(_manifest(unit, '
     'rel))); text = readable(unit, redact) if text is None else text',
     "10c crash: positive control, the manifest was committed before the readable copy"),
    ("M18 the raw append is not synced (r1 C-3)", CI, "ci_codex_capture.py",
     "                os.fsync(fh.fileno())   # the raw append", "                pass", "11 durability"),
    ("M19 the readable temp file is not synced (r1 C-3)", CI, "ci_codex_capture.py",
     "        os.fsync(fh.fileno())   # the readable copy's temp file", "        pass", "11 durability"),
    ("M20 the staged manifest is not synced (r1 C-3)", CI, "ci_codex_capture.py",
     "        os.fsync(fh.fileno())   # the staged manifest", "        pass", "11 durability"),
    ("M21 a missing readable copy reads as current", CI, "ci_codex_capture.py",
     '        return "readable missing", text, False', "        return None, None, False", "11 readable missing"),
    ("M22 a damaged readable copy reads as current", CI, "ci_codex_capture.py",
     '        return "readable damaged", text, False', "        return None, None, False", "11 readable damaged"),
    ("M23 a changed render reads as current", CI, "ci_codex_capture.py",
     '        return "render changed", text, False', "        return None, None, False", "11 render changed"),
    ("M24 the readable sha is not recorded", CI, "ci_codex_capture.py",
     "    man = dict(_manifest(unit, rel), readable_sha256=_sha(text))", "    man = _manifest(unit, rel)",
     "11 manifest"),
    ("M25 a current unit is not listed as checked", CI, "ci_codex_capture.py",
     '                    rec["checked"].append(sid)', "                    pass", "11 clean"),
    ("M26 capture runs without the run lock (C-2)", CI, "ci_codex_capture.py",
     "    if not dt_runlock.holds_run_lock(archive_root):", "    if False:", "12 capture() ran without the run lock"),
    ("M27 the standalone capture command is not refused (C-38 b)", CI, "ci_codex_capture.py",
     '    if argv[1:2] == ["capture"]:', "    if False:", "12 the standalone capture command"),
    # the redactor digest (plan r1 item 2, r2 L56-57, r15 C-37/C-42), section 13
    ("M28 the digest depends on the HMAC key", CI, "ci_codex_capture.py", '    layer_c = sorted([n, ln] for ln, macs in red.by_len.items() for n in macs.values())',
     '    layer_c = sorted([n, ln] for ln, macs in red.by_len.items() for n in macs.items())', "13 the digest changed with the HMAC key alone"),
    ("M29 layer-(c) entries left out of the digest", CI, "ci_codex_capture.py", '    layer_c = sorted([n, ln] for ln, macs in red.by_len.items() for n in macs.values())', "    layer_c = []",
     "13 the digest did not move on an added layer-(c) entry"),
    ("M30 the digest depends on entry order", CI, "ci_codex_capture.py", '    layer_c = sorted([n, ln] for ln, macs in red.by_len.items() for n in macs.values())',
     '    layer_c = list([n, ln] for ln, macs in red.by_len.items() for n in macs.values())', "13 the digest depends on entry order"),
    ("M31 unreachable reasons in the digest", CI, "ci_codex_capture.py", '    unreachable = sorted({u.partition(" (")[0] for u in red.layer_c_unreachable})',
     "    unreachable = sorted(set(red.layer_c_unreachable))", "13 the digest moved on an unreachable REASON"),
    ("M32 unreachable names left out of the digest", CI, "ci_codex_capture.py", '    unreachable = sorted({u.partition(" (")[0] for u in red.layer_c_unreachable})', "    unreachable = []",
     "13 the digest did not move on an added unreachable name"),
    ("M33 a render-path module not loaded is skipped", CI, "ci_codex_capture.py",
     '            raise CaptureRefused("redactor digest: %s is not loaded with an import-time source sha" % name)',
     "            continue",
     "13 a render-path module not loaded did not refuse"),
    ("M34 a render-path module missing from the list", CI, "ci_codex_capture.py",
     '                  "ci_text", "dt_runlock", "dt_transcript")', '                  "dt_runlock", "dt_transcript")',
     "13 the digest did not move on a render-path source change"),
    ("M35 the manifest is not stamped", CI, "ci_codex_capture.py", '        man["redactor"] = digest', "        pass",
     "13 the receipt and the manifest did not carry"),
    ("M36 a digest invented with no redactor", CI, "ci_codex_capture.py",
     '    digest = rec["redactor"] = None if red is None else redactor_digest(red)',
     '    digest = rec["redactor"] = "0" * 64 if red is None else redactor_digest(red)',
     "13 a capture given no redactor invented a digest"),
    ("M37 C-4 fallback off: every unchanged unit re-rendered", CI, "ci_codex_capture.py",
     "    if digest is not None and stamped == digest:", "    if False:", "14 same digest: the unit was re-rendered"),
    ("M38 the shortcut ignores the digest", CI, "ci_codex_capture.py",
     "    if digest is not None and stamped == digest:", "    if digest is not None:",
     "14 a new digest with identical output"),
    ("M39 the shortcut taken with no digest to compare", CI, "ci_codex_capture.py",
     "    if digest is not None and stamped == digest:", "    if stamped == digest:",
     "11 render changed: a matching manifest with a new render was not reported"),
    ("M40 no restamp on an identical re-render", CI, "ci_codex_capture.py",
     "    return None, text, digest is not None", "    return None, text, False",
     "14 --dry-run: a new digest must re-render and count a restamp"),
    ("M41 the restamp never written", CI, "ci_codex_capture.py",
     "                                _write_meta(archive_root, rdir, sid, u, rel, redact, text=text, digest=digest)",
     "                                pass", "14 a new digest with identical output"),
    ("M42 the restamp written under --dry-run", CI, "ci_codex_capture.py",
     "                            if not dry:", "                            if True:",
     "14 --dry-run: a new digest must re-render and count a restamp but write nothing"),
    ("M43 a damaged copy passes when the digest matches", CI, "ci_codex_capture.py",
     "    if _sha(stored) != recorded:", "    if False:", "14 same digest still finds a damaged copy"),
    # Step 4 Part 1 (ruling 1586463677035319498)
    ("M44 F-1 the copy read as text again", CI, "ci_codex_capture.py",
     '        with open(os.path.join(archive_root, READABLE_DIR, unit["role"], sid + ".md"), "rb") as fh:',
     '        with open(os.path.join(archive_root, READABLE_DIR, unit["role"], sid + ".md"), encoding="utf-8", newline="") as fh:',
     "15 F-1: a copy damaged into invalid UTF-8"),
    ("M45 F-1 an unopenable copy read as missing", CI, "ci_codex_capture.py",
     "        if e.errno != errno.ENOENT:", "        if False:", "15 F-1: an unopenable copy"),
    ("M46 F-1 only a missing copy caught", CI, "ci_codex_capture.py",
     "    except OSError as e:", "    except FileNotFoundError as e:", "15 F-1: an unopenable copy"),
    ("M47 F-2 a re-take listed as checked", CI, "ci_codex_capture.py",
     '            rec["checked" if have else "recaptured"].append(sid)', '            rec["checked"].append(sid)',
     "15 F-2: a refused copy moved aside"),
    ("M48 F-2 a re-take listed nowhere", CI, "ci_codex_capture.py",
     '            rec["checked" if have else "recaptured"].append(sid)', '            (rec["checked"] if have else []).append(sid)',
     "15 F-2: a refused copy moved aside"),
    ("M49 note (i) an unrecorded difference called a render change", CI, "ci_codex_capture.py",
     '        return ("readable unrecorded" if same else "readable unrecorded and different"), text, False',
     '        return ("readable unrecorded" if same else "render changed"), text, False',
     "15 note (i)"),
    # Part 3 folds of Langston's own Step-4 mutants (piece B test leg, 1586496155381010514): X4 and X1 SURVIVED at
    # 0a3387781 because the test matched by substring; these bind the exact reason and the error type
    ("M50 X4 an intact unrecorded copy also called different", CI, "ci_codex_capture.py",
     '        return ("readable unrecorded" if same else "readable unrecorded and different"), text, False',
     '        return ("readable unrecorded and different" if same else "readable unrecorded and different"), text, False',
     "11 readable unrecorded"),
    ("M51 X1 the error type dropped from the unreadable reason", CI, "ci_codex_capture.py",
     '            return "readable unreadable (%s)" % type(e).__name__, text, False',
     '            return "readable unreadable", text, False',
     "15 F-1: an unopenable copy"),
    # Langston Part 2 FINDING-2: a file the glob opened is not a file that was re-examined
    ("M52 FINDING-2 every opened file counted as parsed", CI, "ci_codex_capture.py",
     "        yielded = False", '        rec["parsed"].append(rel); yielded = True',
     "1 parsed"),
    # Langston Part 4a (C-46): the digest names the code that was LOADED - each module's sha taken at its own exec
    ("M53 C-46 the digest re-reads the files at capture", CI, "ci_codex_capture.py",
     '        sha = getattr(sys.modules.get(name), "SOURCE_SHA256", None)',
     '        sha = hashlib.sha256(open(sys.modules[name].__file__, "rb").read()).hexdigest()',
     "13 the digest re-read a render-path file at capture"),
    ("M54 C-46 dt_transcript's sha taken over other bytes", TR, "dt_transcript.py",
     "    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()",
     '    SOURCE_SHA256 = hashlib.sha256(_src.read() + b"x").hexdigest()',
     "13 dt_transcript's import-time SOURCE_SHA256"),
    ("M55 C-46 dt_runlock's sha taken over other bytes", TR, "dt_runlock.py",
     "    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()",
     "    SOURCE_SHA256 = hashlib.sha256(_src.read()[1:]).hexdigest()",
     "13 dt_runlock's import-time SOURCE_SHA256"),
]


def fresh():
    t = tempfile.mkdtemp(prefix="ci_cmut_")
    shutil.copytree(HERE, os.path.join(t, CI), ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copytree(TA, os.path.join(t, TR), ignore=shutil.ignore_patterns("__pycache__"))
    return t


def apply(tree, pkg, fname, old, new):
    p = os.path.join(tree, pkg, fname)
    lines = open(p, encoding="utf-8").read().split("\n")
    idx = [i for i, l in enumerate(lines) if l == old]
    if len(idx) != 1:
        raise SystemExit("REFUSED: mutant line found %d times in %s" % (len(idx), fname))
    before = "\n".join(lines)
    lines[idx[0]] = new
    after = "\n".join(lines)
    if after == before:
        raise SystemExit("REFUSED: mutation did not change %s" % fname)
    open(p, "w", encoding="utf-8", newline="\n").write(after)
    return idx[0] + 1


def run_in(tree):
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    p = subprocess.run([sys.executable, "-I", "test_ci_codex_capture.py"], cwd=os.path.join(tree, CI),
                       capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    t = fresh()
    try:
        rc, out = run_in(t)
        print("control (unmutated): exit %d" % rc)
        if rc != 0:
            print(out[-2000:])
            return 1
    finally:
        shutil.rmtree(t, ignore_errors=True)
    bad = 0
    for name, pkg, fname, old, new, expect in MUTANTS:
        t = fresh()
        try:
            ln = apply(t, pkg, fname, old, new)
            rc, out = run_in(t)
            killed = rc != 0 and expect in out
            print("%s %s at %s:%d: exit %d" % ("KILLED " if killed else "SURVIVED", name, fname, ln, rc))
            if not killed:
                bad += 1
                print(out[-1500:])
        finally:
            shutil.rmtree(t, ignore_errors=True)
    print("mutate_ci_codex_capture: %d/%d killed" % (len(MUTANTS) - bad, len(MUTANTS)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
