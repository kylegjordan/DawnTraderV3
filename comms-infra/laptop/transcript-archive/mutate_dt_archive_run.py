#!/usr/bin/env python3
"""Mutation runner for dt_archive_run (B-TRANSCRIPT-ARCHIVE P7). CONTROL FIRST; a crash is printed apart AND fails."""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "dt_archive_run.py"), encoding="utf-8").read()
CI = os.path.join(HERE, os.pardir, "conversation-index")
# C-25: (directory, name) pairs. The capture members are the AST closure of ci_codex_capture + ci_build (plan r7
# C-15(a)); copied FLAT beside the run, which is the installed layout (C-11), so every pass exercises it.
# dt_archive_trigger.py and install_bin.py are copied only to be READ: the suite's one-lock-module fence (Langston piece
# A condition 1) parses every production file beside it and needs the known importers present (its positive control)
COPIED = tuple((HERE, f) for f in ("test_dt_archive_run.py", "dt_archive.py", "dt_index.py", "dt_transcript.py",
                                   "dt_secret_hashes.py", "dt_archive_trigger.py", "install_bin.py")) + \
    tuple((CI, f) for f in ("ci_build.py", "ci_class6.py", "ci_codex.py", "ci_codex_capture.py", "ci_index.py",
                            "ci_redact.py", "ci_remote.py", "ci_text.py"))
RUNLOCK = open(os.path.join(HERE, "dt_runlock.py"), encoding="utf-8").read()


def replace(a, b):
    def f(s):
        assert s.count(a) == 1, "anchor not unique: %r (%d)" % (a[:60], s.count(a))
        return s.replace(a, b)
    return f


MUTATIONS = [
    ("an empty session folder passes quietly", replace("    if empty:\n        return 7,", "    if False:\n        return 7,")),
    ("a missing machine tolerated (partial fingerprints)", replace("        if failed:\n            return 3,", "        if False:\n            return 3,")),
    ("an old lock not checked", replace("    if stale:\n        return 6,", "    if False:\n        return 6,")),
    ("a fresh lock treated as old", replace("                if now - os.path.getmtime(p) > LOCK_MAX_S:", "                if True:")),
    ("one fixed key for every run", replace("    key = os.urandom(32)", "    key = bytes(32)")),
    ("the index not built", replace("        if not dry:\n            ix = di.build(", "        if False:\n            ix = di.build(")),
    ("a dry run builds the index", replace("        if not dry:\n            ix = di.build(", "        if True:\n            ix = di.build(")),
    ("refused files reported as OK", replace("        if refused:\n            return 5,", "        if False:\n            return 5,")),
    ("a collision reported as OK", replace('            return 4, "ARCHIVE RUN FAILED — %s" % e', '            return 0, "ARCHIVE RUN OK — %s" % e')),
    ("P5 r4: an unreadable lock folder reads as no stale lock", replace(
        "os.walk(top, onerror=unreadable)", "os.walk(top)")),
    ("P5 r4: an absent .state raises (first run dies)", replace(
        "    if not os.path.lexists(top):", "    if False:")),
    ("P5 r4: an unexpected failure escapes main as a traceback", replace(
        "    except Exception as e:     # noqa: BLE001 - the last line", "    except KeyboardInterrupt as e:     # noqa: BLE001 - the last line")),
    ("REREAD not named in the run's result line", replace('rr = [os.path.basename(r["raw"]) for r in results if r.get("reread")]', "rr = []")),
    # Langston P10 counts leg: an unmapped Dawn Trader folder is loud
    ("UNMAPPED: a Dawn Trader folder neither read nor excluded passes quietly", replace("    if unmapped:\n        return 7,", "    if False:\n        return 7,")),
    ("UNMAPPED: an empty Dawn Trader folder made loud", replace("        if any(f.endswith(\".jsonl\") for f in files):", "        if True:")),
    ("UNMAPPED: a conversation only in a nested folder missed", replace("        if any(f.endswith(\".jsonl\") for f in files):", "        if any(f.endswith(\".jsonl\") for f in files) and _root == folder:")),
    ("UNMAPPED: the memory junction walked", replace("        dirs[:] = [d for d in dirs if d != \"memory\"]\n        if any(", "        if any(")),
    # Langston P10 r4: the QUIET class and its laptop-local list
    ("QUIET: a folder on no list not named", replace('            ("; %d folder(s) on no list: %s" % (len(unlisted), ", ".join(unlisted))) if unlisted else "")',
                                                     '            "")')),
    ("QUIET: the outside list may quiet a Dawn Trader name", replace("    if bad:\n        raise ValueError(", "    if False:\n        raise ValueError(")),
    ("QUIET: the outside list ignored", replace("and s not in outside\n", "\n")),
    ("QUIET: the index told nothing", replace("            ix = di.build(root, shared, unlisted=unlisted)", "            ix = di.build(root, shared)")),
    ("C-1: the gated counts left off the result line", replace("red.layer_c_names, gated,", 'red.layer_c_names, "",')),
    ("CAP RULING: the shared index size left off the OK line", replace('            body += "; shared index %d bytes" % ix["shared_bytes"]',
                                                               "            pass")),
    # the run lock (plan C-3, C-40(a)): the door and main
    ("C-40(a): run() lets an unlocked caller through", replace("    if not rl.holds_run_lock(root):\n        raise RuntimeError(",
                                                             "    if False:\n        raise RuntimeError(")),
    ("C-3: main runs over a held lock", replace("        if not held:\n            try:", "        if False:\n            try:")),
    ("C-3: main never drops its lock", replace("    finally:\n        if held:\n            rl.drop_lock(root)", "    finally:\n        pass")),
    # the Codex capture inside the run (plan r10 BLOCKER-12, r11 BLOCKER-13, r12 BLOCKER-14, r15 C-40(b), C-28)
    ("BLOCKER-12: capture never called (status absent forever)", replace(
        "        cap = codex_capture(root, red, dry, CODEX_ROOT if codex_root is None else codex_root)",
        '        cap = {"status": "absent"}')),
    ("C-28: an explicit codex_root ignored", replace("CODEX_ROOT if codex_root is None else codex_root", "CODEX_ROOT")),
    ("C-40(b): a raising capture escapes the run", replace(
        "    except Exception as e:     # noqa: BLE001 - C-40(b): a raising capture is a 'failed' record, and the run goes on",
        "    except KeyboardInterrupt as e:     # noqa: BLE001 - C-40(b): a raising capture is a 'failed' record, and the run goes on")),
    ("C-40(b)(1): the failure text not cut", replace(
        '        return {"status": "failed", "detail": ("%s: %s" % (type(e).__name__, e))[:CUT]}',
        '        return {"status": "failed", "detail": ("%s: %s" % (type(e).__name__, e))}')),
    ("C-19: absent read as ok (no check before import)", replace(
        '    if not any(os.path.exists(os.path.join(d, "ci_codex_capture.py")) for d in CAPTURE_DIRS):', "    if False:")),
    ("C-19: an import raise escapes the run", replace(
        "    except Exception as e:     # noqa: BLE001 - any raise on import is the 'unavailable' arm, named, never a crash",
        "    except KeyboardInterrupt as e:     # noqa: BLE001 - any raise on import is the 'unavailable' arm, named, never a crash")),
    ("layer (c): capture redacts with no redactor at all, not the run's", replace(
        "ci_build.redact_all(red, {})", "ci_build.redact_all(lambda t: t, {})")),
    ("C-11: the flat installed layout not searched", replace("CAPTURE_DIRS = (HERE, CODEX_DIR)", "CAPTURE_DIRS = (CODEX_DIR,)")),
    ("r1 item 2: the run's redactor not handed to capture (no digest)", replace(
        "dry=dry, red=red)", "dry=dry)")),
    ("r1 item 2: capture handed a redactor without layer (c) for its digest", replace(
        "dry=dry, red=red)", "dry=dry, red=dt.Redactor())")),
    ("BLOCKER-13: the clause left off the OK line", replace(' + body + capture_clause(cap), cap', ' + body, cap')),
    ("C-29: a failed run still carries a clause", replace('    if cap is None:\n        return ""', '    if cap is None:\n        return "; codex capture: not installed"')),
    ("BLOCKER-14: refused not counted on the line", replace('        head, len(cap["refused"]),', "        head, 0,")),
    ("r11: repaired not counted on the line", replace('        len(cap["repaired"]), cap["restamped"])',
                                                       '        0, cap["restamped"])')),
    ("C-35: unmapped not counted on the line", replace('len(cap["unmapped"]),\n', '0,\n')),
    # Step 4 Part 1 (ruling 1586463677035319498)
    ("Part 1 (c): restamped not counted on the line", replace('len(cap["repaired"]), cap["restamped"])',
                                                               'len(cap["repaired"]), 0)')),
    # Part 3 CN-1 (Langston 1586511269794414807): an incomplete record is named, never zero-filled or a KeyError
    ("CN-1: the missing-key check dropped", replace('    if missing:\n        return', '    if False:\n        return')),
    ("CN-1: the missing keys not named", replace('% ", ".join(missing)', '% "some keys"')),
    ("CN-1: restamped not among the checked keys", replace('"repaired", "restamped")', '"repaired")')),
    ("piece A cond 1: the run spells the lock file name itself", replace(
        'raise RuntimeError("run() called without this process holding %s" % os.path.join(root, rl.LOCK_NAME))',
        'raise RuntimeError("run() called without this process holding %s" % os.path.join(root, ".run.lock"))')),
    ("Part 1 (a): a lock lost mid-run goes unnoticed", replace(
        "        if not rl.holds_run_lock(root):    # Part 1 ruling (a)", "        if False:    # Part 1 ruling (a)")),
    ("absent: the clause does not say not installed", replace('        return "; codex capture: not installed"', '        return ""')),
    ("C-40(b)(1): failed and unavailable carry no detail", replace(
        '        return "; codex capture: %s: %s" % (st, cap.get("detail", ""))', '        return "; codex capture: %s" % (st,)')),
]

# Mutants of dt_runlock.py (ruling 1585625920075726902 condition (c)): the relocated trigger `:52` and the C-8 arms,
# killed by test_dt_archive_run.py. No seventh runner: this harness mutates that leaf too.
RUNLOCK_MUTATIONS = [
    ("relocated :52: a held lock broken instead of waited on", replace(
        "    except FileExistsError:\n        return False",
        "    except FileExistsError:\n        os.remove(os.path.join(root, LOCK_NAME))\n        return take_lock(root)")),
    ("C-8: an unreadable lock reads as held", replace("    except OSError:\n        return False", "    except OSError:\n        return True")),
    # ruling (b), Step 4 Part 1: held means the exact bytes this process wrote (these replace the four pid-compare arms)
    ("ruling (b): no take_lock in this process reads as held", replace("    if not want:\n        return False",
                                                                       "    if not want:\n        return True")),
    ("ruling (b): a stale lock naming this pid reads as held", replace("    return have == want",
                                                                       "    return have.split()[:1] == want.split()[:1]")),
    ("ruling (b): any lock reads as held once taken", replace("    return have == want", "    return bool(have)")),
    ("ruling (b): drop_lock removes a lock it does not hold", replace("    if not held:\n        return\n",
                                                                      "    if False:\n        return\n")),
    ("ruling (b): drop_lock forgets nothing", replace("    _HELD.pop(_key(root), None)\n", "")),
    ("ruling (b): the root not normalised", replace("    return os.path.normcase(os.path.realpath(root))", "    return root")),
    ("piece A cond 1: a linked root keyed apart (abspath, not realpath)", replace(
        "    return os.path.normcase(os.path.realpath(root))", "    return os.path.normcase(os.path.abspath(root))")),
    ("ruling (b): the token left off the line", replace(
        '    body = ("%d %s %s\\n" % (os.getpid(), utc(), os.urandom(8).hex())).encode("ascii")',
        '    body = ("%d %s\\n" % (os.getpid(), utc())).encode("ascii")')),
    ("C-38(b): a first-party import re-enters the leaf", replace("import os\nimport time\n", "import os\nimport time\nimport dt_index  # noqa: F401\n")),
    ("the lock never dropped", replace("        os.remove(os.path.join(root, LOCK_NAME))\n    except FileNotFoundError:",
                                       "        pass\n    except FileNotFoundError:")),
]


def suite(src, runlock=RUNLOCK):
    d = tempfile.mkdtemp(prefix="dt-rmut-")
    try:
        open(os.path.join(d, "dt_archive_run.py"), "w", encoding="utf-8").write(src)
        open(os.path.join(d, "dt_runlock.py"), "w", encoding="utf-8").write(runlock)
        for where, f in COPIED:
            shutil.copy(os.path.join(where, f), d)
        p = subprocess.run([sys.executable, "-I", os.path.join(d, "test_dt_archive_run.py")], capture_output=True, cwd=d, timeout=600)
        tail = [l for l in p.stdout.decode("utf-8", "replace").splitlines() if l.endswith(" failed")]
        return p.returncode, (tail[-1] if tail else None)
    finally:
        shutil.rmtree(d, ignore_errors=True)


try:
    rc0, line0 = suite(SRC)
    flat = tempfile.mkdtemp(prefix="dt-rmut-flat-")
    try:
        for where, f in COPIED + ((HERE, "dt_runlock.py"),):
            shutil.copy(os.path.join(where, f), flat)
        imp = subprocess.run([sys.executable, "-I", "-c", "import sys; sys.path.insert(0, sys.argv[1]); import ci_codex_capture",
                              flat], capture_output=True, timeout=120)
    finally:
        shutil.rmtree(flat, ignore_errors=True)
except Exception as e:     # noqa: BLE001 - a copy error is a broken harness, said as one (C-25)
    print("HARNESS BROKEN: %s: %s" % (type(e).__name__, e))
    sys.exit(2)
if imp.returncode != 0:
    print("HARNESS BROKEN: ci_codex_capture does not import in the flat scratch layout: %s"
          % imp.stderr.decode("utf-8", "replace")[-300:])
    sys.exit(2)
if rc0 != 0 or line0 != "0 failed":
    print("HARNESS BROKEN: the unmutated run does not pass in the scratch layout (rc=%s, %r)" % (rc0, line0))
    sys.exit(2)
caught = crashed = 0
ALL = [(n, m, "run") for n, m in MUTATIONS] + [(n, m, "runlock") for n, m in RUNLOCK_MUTATIONS]
for name, mut, target in ALL:
    try:
        m = mut(SRC if target == "run" else RUNLOCK)
    except AssertionError as e:
        print("ERROR    %s: %s" % (name, e)); continue
    rc, line = suite(m) if target == "run" else suite(SRC, runlock=m)
    verdict = "SURVIVED" if rc == 0 else ("crashed" if line is None else "caught")
    crashed += verdict == "crashed"
    caught += rc != 0
    print("%-8s %s" % (verdict, name))
print("\n%d/%d caught (%d of them by a crash rather than an assertion)" % (caught, len(ALL), crashed))
sys.exit(0 if caught == len(ALL) and crashed == 0 else 1)
