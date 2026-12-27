#!/usr/bin/env python3
"""Mutation runner for dt_archive_trigger (B-TRANSCRIPT-ARCHIVE P7, the triggers and the alert leg). CONTROL FIRST; a crash is printed apart AND fails."""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "dt_archive_trigger.py"), encoding="utf-8").read()
COPIED = ("test_dt_archive_trigger.py", "dt_archive_run.py", "dt_runlock.py", "dt_archive.py", "dt_index.py", "dt_transcript.py", "dt_secret_hashes.py")


def replace(a, b):
    def f(s):
        assert s.count(a) == 1, "anchor not unique: %r (%d)" % (a[:60], s.count(a))
        return s.replace(a, b)
    return f


MUTATIONS = [
    ("BLOCKER-1: resolve before arming (the r1 order)", replace(
        "    pending = armed + [new_key]\n    write_state(root, pending)\n    for k in armed:                        # RESOLVE LAST",
        "    pending = armed + [new_key]\n    write_state(root, pending)\n    for k in []:                        # RESOLVE LAST")),
    ("BLOCKER-1: one key for every never-ran check (the new one swallowed by dedupe)", replace(
        'new_key = DEADMAN_PREFIX + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now))', 'new_key = DEADMAN_PREFIX + "x"')),
    ("BLOCKER-1: an alert-leg failure exits 0", replace("(code if code != 0 else (10 if why else 0))", "code")),
    ("a failed add still resolves the older checks", replace(
        "    if arm_problem:\n        return \"; \".join([arm_problem] + problems)",
        "    if arm_problem:\n        _ = \"; \".join([arm_problem] + problems)")),
    ("a failed night resolves the never-ran check", replace(
        "            return \"failure alert not raised: %s: %s\" % (type(e).__name__, str(e)[:300])\n        return None",
        "            return \"failure alert not raised: %s: %s\" % (type(e).__name__, str(e)[:300])\n        code = 0")),
    ("a success never resolves the failure alert", replace(
        '        remote(["resolve-key", FAIL_KEY, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])', "        pass")),
    ("a resolved key kept in the state (resolved again forever)", replace("            pending.remove(k)\n", "")),
    ("the never-ran check scheduled for NOW (fires every night)", replace("utc(now + DEADMAN_H * 3600)", "utc(now)")),
    ("evidence without the host (reads as a repo path)", replace('"laptop:~/.claude/transcript-archive/RUNS.log:%d', '"transcript-archive/RUNS.log:%d')),
    ("free-text resolve evidence (REFUSED by the staging gate)", replace(
        'return "laptop:~/.claude/transcript-archive/RUNS.log:%d (nightly %s, exit %s)" % (n, stamp, code)',
        'return "nightly run %d at %s, exit %s" % (n, stamp, code)')),
    ("CONDITION-1: the r1 order - count the line, run the alert leg, THEN write it", replace(
        "        n = log_line(root, \"nightly\", code, line)\n        why = alert_leg(code, line, clock(), n, root, remote, cap)",
        "        n = (sum(1 for _ in open(os.path.join(root, \"RUNS.log\"), \"rb\")) + 1) if os.path.exists(os.path.join(root, \"RUNS.log\")) else 1\n        why = alert_leg(code, line, clock(), n, root, remote, cap)\n        log_line(root, \"nightly\", code, line)")),
    ("log_line returns the wrong number", replace("            n = sum(1 for _ in fh) + 1", "            n = sum(1 for _ in fh)")),
    ("an alert-leg failure not written to RUNS.log", replace('            log_line(root, "nightly-alert", code, "ALERT LEG FAILED: %s" % why)', "            pass")),
    ("a corrupt state read as empty", replace('        raise ValueError("unreadable .alert-state.json")', "        return []")),
    ("a corrupt state overwritten, not kept aside", replace(
        '            os.replace(os.path.join(root, ".alert-state.json"), kept)   # kept for the human, never overwritten', "            pass")),
    ("the failure's own line left out of the alert", replace("% (stamp, line))[:1500]", "% (stamp, \"\"))[:1500]")),
    ("the lock never released", replace("    finally:\n        if held:\n            drop_lock(root)", "    finally:\n        pass")),
    # "a held lock broken instead of waited on" moved with take_lock to dt_runlock.py: mutate_dt_archive_run.py owns it
    ("nightly never gives up on a held lock", replace("        if waited >= wait_s:\n            break", "        if False:\n            break")),
    ("precompact runs over a held lock", replace("    if not take_lock(root):\n        log_line(root, \"precompact\", \"-\", \"SKIPPED — a run is already", "    if not take_lock(root) and False:\n        log_line(root, \"precompact\", \"-\", \"SKIPPED — a run is already")),
    ("no PreCompact floor", replace("    if last is not None and clock() - last < PRECOMPACT_FLOOR_S:", "    if False:")),
    ("a failed run counts as a success for the floor", replace('f[1] in ("nightly", "precompact") and f[2] == "0"', 'f[1] in ("nightly", "precompact")')),
    ("DETACHED_PROCESS re-introduced (the 2026-11-20 window bug)", replace(
        'getattr(subprocess, "CREATE_NO_WINDOW", 0)\n', 'getattr(subprocess, "CREATE_NO_WINDOW", 0) | 0x00000008\n')),
    ("DETACHED_PROCESS re-introduced by name, the natural form (Langston, ebb4a7db7)", replace(
        'getattr(subprocess, "CREATE_NO_WINDOW", 0)\n', 'getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "DETACHED_PROCESS", 0)\n')),
    ("the hidden console dropped", replace(
        ' | getattr(subprocess, "CREATE_NO_WINDOW", 0)\n', "\n")),
    ("the real Popen not handed SPAWN_FLAGS", replace("creationflags=SPAWN_FLAGS,", "creationflags=0x00000208,")),
    ("the hook spawns a fixed path, not its own file", replace('args = [sys.executable, "-I", os.path.abspath(__file__), "precompact-run"]',
                                                                 'args = [sys.executable, "-I", "dt_archive_trigger.py", "precompact-run"]')),
    ("the hook's spawn failure not written down", replace("            log_line(root, \"precompact-hook\", \"-\", \"COULD NOT START THE RUN", "            (lambda *a: None)(root, \"precompact-hook\", \"-\", \"COULD NOT START THE RUN")),
    ("the hook does not record its inputs", replace("\"fired; input keys: %s\" % \",\".join(keys)", "\"fired\"")),
    ("a run that raises escapes the trigger", replace("    except Exception as e:  # noqa: BLE001 - every attempt ends on a result, never a traceback", "    except KeyboardInterrupt as e:  # noqa: BLE001 - every attempt ends on a result, never a traceback")),
    ("a failed remote call read as success", replace("    if p.returncode != 0:\n        raise RuntimeError(\"system-alerts", "    if False:\n        raise RuntimeError(\"system-alerts")),
    ("arguments not quoted for the remote shells", replace("\" \".join(shlex.quote(a) for a in args)", "\" \".join(args)")),
    # B-CONVERSATION-INDEX Step 6: the Codex capture keys (plan r3-r15)
    ("capture: an absent open set read as empty (r6 BLOCKER-3)", replace(
        '        return None, "missing"', "        return {k: [] for _, k in CAPTURE_KEYS}, None")),
    ("capture: a missing key read as empty", replace(
        '            return None, "unreadable: missing key %s" % k', "            keys[k] = []")),
    ("capture: a bad item accepted", replace(
        "        if not isinstance(v, list) or not all(isinstance(i, str) and i for i in v):", "        if not isinstance(v, list):")),
    ("capture: the wrong version accepted", replace(
        '    if not isinstance(d, dict) or d.get("version") != OPEN_VERSION:', "    if not isinstance(d, dict):")),
    ("capture: the leg recreates an absent open set", replace(
        '        return degraded("capture open set %s: no capture alert added or resolved" % why)',
        "        keys = {k: [] for _, k in CAPTURE_KEYS}")),
    ("capture: an item add when the open set write failed (r7)", replace(
        '            return degraded("capture open set not written', '            _ = ("capture open set not written')),
    ("capture: the open set never written before the add", replace("    if new != keys:\n        try:", "    if False:\n        try:")),
    ("capture: the not-installed arm adds no state key (r8 BLOCKER-5)", replace(
        '        return degraded("codex capture not installed")', "        return plan")),
    ("capture: the not-installed and unavailable lines swapped (C-19)", replace(
        '    if st == "absent":\n        return degraded("codex capture not installed")\n    if st == "unavailable":\n        return degraded("codex capture unavailable: %s" % cap.get("detail", ""))\n',
        '    if st == "absent":\n        return degraded("codex capture unavailable: %s" % cap.get("detail", ""))\n    if st == "unavailable":\n        return degraded("codex capture not installed")\n')),
    ("capture: a raising capture read as a record (C-40(b))", replace(
        '    if st == "failed":\n        return degraded(', '    if False:\n        return degraded(')),
    ("capture: refused resolves without re-reading every open id (C-9)", replace(
        " and clean[n] and all(i in clean[n] for i in new[k]):", " and clean[n]:")),
    # Langston Part 2 FINDING-1: C-9 for the per-file keys had no test of its own (the C-9 mutants above edit the shared
    # line, which the refused test kills); this one keeps the refused leg and drops only the per-file legs
    ("capture: unmapped and headerless resolve without re-reading every open path (FINDING-1)", replace(
        " and clean[n] and all(i in clean[n] for i in new[k]):",
        " and clean[n] and (n != \"refused\" or all(i in clean[n] for i in new[k])):")),
    # Langston Part 2 FINDING-2: the per-file clean set is the files that yielded a unit
    ("capture: the per-file clean set taken from checked ids instead of parsed paths (FINDING-2)", replace(
        '             "unmapped": set(cap["parsed"]),', '             "unmapped": set(cap["checked"]),')),
    ("capture: the population floor dropped (r4 BLOCKER-2)", replace(
        "        elif files > 0 and pop[n] > 0 and clean[n]", "        elif clean[n] or True")),
    ("capture: refused may resolve over an empty clean set (C-9)", replace(
        " and clean[n] and all(i in clean[n] for i in new[k]):", " and all(i in clean[n] for i in new[k]):")),
    ("capture: the state key never resolved on a valid night", replace(
        "    plan[\"resolves\"].append(STATE_KEY)          # capture ran and its open set read valid", "    pass")),
    ("capture: the open list never cleared after a resolve", replace(
        "            plan[\"open\"][key] = []                         # cleared only AFTER the resolve succeeded",
        "            pass")),
    ("capture: the open list cleared although the resolve failed", replace(
        "            continue\n        if key != STATE_KEY", "            pass\n        if key != STATE_KEY")),
    ("capture: adds skipped when the never-ran arm failed (C-42)", replace(
        "    problems = capture_adds(plan, remote, stamp, meta)     # THEN every capture add, even when the arm failed (C-42)\n"
        "    if arm_problem:\n        return \"; \".join([arm_problem] + problems)",
        "    if arm_problem:\n        return arm_problem\n    problems = capture_adds(plan, remote, stamp, meta)")),
    ("capture: adds moved after the resolves (r9 BLOCKER-8)", replace(
        '    problems = capture_adds(plan, remote, stamp, meta)     # THEN every capture add, even when the arm failed (C-42)\n    if arm_problem:\n        return "; ".join([arm_problem] + problems)\n    if armed is None:\n        kept = os.path.join(root, ".alert-state.json.unreadable-" + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now)))\n        try:\n            os.replace(os.path.join(root, ".alert-state.json"), kept)   # kept for the human, never overwritten\n        except OSError:\n            kept = "(could not be moved aside)"\n        problems.append("older never-ran checks NOT resolved - %s (kept at %s); they will fire and must be resolved by "\n                        "hand" % (state_problem, kept))\n        write_state(root, [new_key])\n        return "; ".join(problems)\n    pending = armed + [new_key]\n    write_state(root, pending)\n    for k in armed:                        # RESOLVE LAST\n        try:\n            remote(["resolve-key", k, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])\n            pending.remove(k)\n            write_state(root, pending)\n        except Exception as e:  # noqa: BLE001 - stays in the state, retried next success; two checks meanwhile\n            problems.append("older never-ran check %s not resolved: %s: %s" % (k, type(e).__name__, str(e)[:200]))\n    try:\n        remote(["resolve-key", FAIL_KEY, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])\n    except Exception as e:  # noqa: BLE001\n        problems.append("failure alert not resolved: %s: %s" % (type(e).__name__, str(e)[:200]))\n    problems += capture_resolves(plan, remote, root, evidence(n, stamp, code))',
        '    problems = []     # THEN every capture add, even when the arm failed (C-42)\n    if arm_problem:\n        return "; ".join([arm_problem] + problems)\n    if armed is None:\n        kept = os.path.join(root, ".alert-state.json.unreadable-" + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now)))\n        try:\n            os.replace(os.path.join(root, ".alert-state.json"), kept)   # kept for the human, never overwritten\n        except OSError:\n            kept = "(could not be moved aside)"\n        problems.append("older never-ran checks NOT resolved - %s (kept at %s); they will fire and must be resolved by "\n                        "hand" % (state_problem, kept))\n        write_state(root, [new_key])\n        return "; ".join(problems)\n    pending = armed + [new_key]\n    write_state(root, pending)\n    for k in armed:                        # RESOLVE LAST\n        try:\n            remote(["resolve-key", k, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])\n            pending.remove(k)\n            write_state(root, pending)\n        except Exception as e:  # noqa: BLE001 - stays in the state, retried next success; two checks meanwhile\n            problems.append("older never-ran check %s not resolved: %s: %s" % (k, type(e).__name__, str(e)[:200]))\n    try:\n        remote(["resolve-key", FAIL_KEY, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])\n    except Exception as e:  # noqa: BLE001\n        problems.append("failure alert not resolved: %s: %s" % (type(e).__name__, str(e)[:200]))\n    problems += capture_adds(plan, remote, stamp, meta) + capture_resolves(plan, remote, root, evidence(n, stamp, code))')),
    ("capture: the never-ack line dropped from item bodies (C-6)", replace(
        "            + NO_ACK)\n    return key, CAPTURE_TITLES", "            + \"\")\n    return key, CAPTURE_TITLES")),
    ("capture: an item body not cut before the never-ack line", replace(
        '", ".join(items)[:max(0, 1500 - len(head) - len(tail))]', '", ".join(items)')),
    ("capture: reseed without the sentinel (r7)", replace(
        'write_open(root, {k: ["__reseeded %s__" % utc(now)] for _, k in CAPTURE_KEYS})', "write_open(root, {k: [] for _, k in CAPTURE_KEYS})")),
    ("capture: reseed overwrites the damaged file", replace("        os.replace(p, kept)", "        pass")),
    ("capture: seed_open overwrites a live open set", replace(
        "    if os.path.exists(os.path.join(root, OPEN_NAME)):\n        raise FileExistsError", "    if False:\n        raise FileExistsError")),
    ("capture: the record never reaches the alert leg", replace(
        "        why = alert_leg(code, line, clock(), n, root, remote, cap)", "        why = alert_leg(code, line, clock(), n, root, remote)")),
    ("r13 BLOCKER-15 (C-34 form 1): last_success rejects a nightly whose nightly-alert sibling is non-empty", replace(
        "    for l in reversed(lines):\n        f = l.split(\"\\t\")\n",
        "    for i, l in reversed(list(enumerate(lines))):\n        f = l.split(\"\\t\")\n"
        "        if len(f) >= 3 and f[1] == \"nightly\" and lines[i + 1:i + 2] and lines[i + 1].split(\"\\t\")[1:2] == [\"nightly-alert\"]:\n"
        "            continue\n")),
    # Step 4 Part 1 F-2 (ruling 1586463677035319498): a re-take from empty must clear the refused key too
    ("F-2: recaptured left out of the refused clean set", replace(' | set(cap["recaptured"])', '')),
    # Part 3 (Langston, test leg 2): the clean-set and count fields are type-checked with the items
    ("Part 3: the id lists not type-checked", replace(
        '            and all(_id_list(cap.get(f)) for f in ("checked", "recaptured", "parsed"))\n', '')),
    ("Part 3: the id lists checked as lists only, strings inside not checked", replace(
        '    return isinstance(v, list) and all(isinstance(i, str) for i in v)', '    return isinstance(v, list)')),
    ("Part 3: the counts not type-checked", replace(
        '            and all(_count(cap.get(f)) for f in ("files", "units"))):', '            ):')),
    ("Part 3: a bool accepted as a count", replace(
        '    return isinstance(v, int) and not isinstance(v, bool) and v >= 0', '    return isinstance(v, int) and v >= 0')),
    ("Part 3: a negative count accepted", replace(
        '    return isinstance(v, int) and not isinstance(v, bool) and v >= 0', '    return isinstance(v, int) and not isinstance(v, bool)')),
    # Part 3 CN-2 (Langston 1586511269794414807): the items elements reach ", ".join, so they are strings too
    ("CN-2: the items lists checked as lists only", replace(
        'all(_id_list(items.get(n)) for n, _ in CAPTURE_KEYS)',
        'all(isinstance(items.get(n), list) for n, _ in CAPTURE_KEYS)')),
]


def suite(src):
    d = tempfile.mkdtemp(prefix="dt-tmut-")
    try:
        open(os.path.join(d, "dt_archive_trigger.py"), "w", encoding="utf-8").write(src)
        for f in COPIED:
            shutil.copy(os.path.join(HERE, f), d)
        try:
            p = subprocess.run([sys.executable, "-I", os.path.join(d, "test_dt_archive_trigger.py")], capture_output=True, cwd=d, timeout=180)
        except subprocess.TimeoutExpired:      # a HANG is a detection the suite did not make by assertion: counted as a crash
            return 1, None
        tail = [l for l in p.stdout.decode("utf-8", "replace").splitlines() if l.endswith(" failed")]
        return p.returncode, (tail[-1] if tail else None)
    finally:
        shutil.rmtree(d, ignore_errors=True)


rc0, line0 = suite(SRC)
if rc0 != 0 or line0 != "0 failed":
    print("HARNESS BROKEN: the unmutated run does not pass in the scratch layout (rc=%s, %r)" % (rc0, line0))
    sys.exit(2)
caught = crashed = 0
for name, mut in MUTATIONS:
    try:
        m = mut(SRC)
    except AssertionError as e:
        print("ERROR    %s: %s" % (name, e)); continue
    rc, line = suite(m)
    verdict = "SURVIVED" if rc == 0 else ("crashed" if line is None else "caught")
    crashed += verdict == "crashed"
    caught += rc != 0
    print("%-8s %s" % (verdict, name))
print("\n%d/%d caught (%d of them by a crash rather than an assertion) - platform %s" % (caught, len(MUTATIONS), crashed, sys.platform))
sys.exit(0 if caught == len(MUTATIONS) and crashed == 0 else 1)
