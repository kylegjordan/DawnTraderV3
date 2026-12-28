#!/usr/bin/env python3
"""Mutation runner for dt_archive (B-TRANSCRIPT-ARCHIVE P5). Each mutation breaks ONE guarantee in a TEMP copy of the
writer, runs test_dt_archive.py against it, and must make it FAIL - by EXIT CODE and with its own "<n> failed" line.
CONTROL FIRST: the unmutated writer in the same scratch layout must print "0 failed", or the run stops (HARNESS
BROKEN). A mutant detected only by a crash is printed apart AND fails the run (Langston P3(c) r2 nit)."""
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "dt_archive.py"), encoding="utf-8").read()
COPIED = ("test_dt_archive.py", "dt_transcript.py", "dt_index.py")   # dt_archive imports dt_index (RAW_STORES)


def replace(a, b):
    def f(s):
        assert s.count(a) == 1, "anchor not unique: %r (%d)" % (a[:60], s.count(a))
        return s.replace(a, b)
    return f


MUTATIONS = [
    ("MF1: state keyed on the path as spelled", replace('    return os.path.join(root, ".state", alias, k + ".json")',
                                                       '    return os.path.join(root, ".state", alias, hashlib.sha256(rf[2].encode("utf-8")).hexdigest()[:12] + "_" + k + ".json")')),
    ("MF1: identity not normalised", replace("    return os.path.normcase(os.path.realpath(os.path.abspath(path)))", "    return path")),
    ("MF2: a dry run cuts the uncommitted tail", replace("            if not dry:\n                with open(p, \"r+b\") as fh:", "            if True:\n                with open(p, \"r+b\") as fh:")),
    ("MF2: a dry run does not report what it would cut", replace('"held": len(keep), "would_cut": would_cut,', '"held": len(keep),')),
    ("MF3: a flag with no value accepted", replace('            if v is None or v.startswith("--"):', '            if False:')),
    ("MF4: UTC read as local time", replace("        return calendar.timegm(time.strptime(str(ts)[:19], \"%Y-%m-%dT%H:%M:%S\"))",
                                            "        return time.mktime(time.strptime(str(ts)[:19], \"%Y-%m-%dT%H:%M:%S\"))")),
    ("MF4: an unreadable stamp releases at once", replace("    except (ValueError, TypeError):\n        return None", "    except (ValueError, TypeError):\n        return 0.0")),
    ("undated header cut from the filename", replace("                chunk += header(rf, day_of.get(rel, \"undated\"))",
                                                     "                chunk += header(rf, rel.split(os.sep)[-1][:10])")),
    ("a dry run takes the lock", replace("    if not dry:          # a dry run writes NOTHING", "    if True:          # a dry run writes NOTHING")),
    ("a dead nested link written as if it resolved", replace("        if (alias, m.group(1), m.group(2)) in nested:", "        if True:")),
    ("every nested link called missing", replace('    nested = frozenset((rf[0], rf[4][:8], rf[5]) for rf in rfs if rf[1] == "sub")', "    nested = frozenset()")),
    ("R2-MF1: a dry run's would-cut not printed", replace(
        '            print("WOULD CUT %d uncommitted byte(s) from %s (left by a run that never committed)" % (n, rel))', "            pass")),
    ("R2-MF1: a real recovery cut not reported", replace('                "cut": would_cut, "reread": reread}', '                "cut": [], "reread": reread}')),
    ("R2-MF2: --key-file without --hashes accepted", replace('    if opts.get("--key-file") and not opts.get("--hashes"):', "    if False:")),
    ("R2-MF3: an unreadable folder read as empty", replace("os.walk(p, onerror=unreadable)", "os.walk(p)")),
    ("R3-MF1: an unstattable entry read as neither (isdir/isfile silence)", replace(
        "                if attempt == 2:" + chr(10) + "                    unreadable(e)",
        "                return \"other\"")),
    ("R3-MF1: a present but unstattable slug read as absent", replace(
        "        except OSError as e:\n            unreadable(e)               # present but unstattable: refuse, never read as absent",
        "        except OSError as e:\n            continue               # present but unstattable: refuse, never read as absent")),
    ("R3-MF1: a dangling slug link read as absent", replace(
        "            if os.path.lexists(base):   # the name is there but points nowhere: a dangling junction, never \"absent\"",
        "            if False:   # the name is there but points nowhere: a dangling junction, never \"absent\"")),
    ("C-5 injectivity not checked", replace("    check_injective(rfs)                    # BEFORE any write (C-5)\n", "")),
    ("recovery does not cut back", replace("            if not dry:\n                with open(p, \"r+b\") as fh:\n                    fh.truncate(n)", "            pass")),
    ("no intent commit before writing", replace("        write_state(sp, st)\n        for rel, items in sorted(by_file.items()):",
                                                "        for rel, items in sorted(by_file.items()):")),
    ("a shorter archive file repaired silently", replace(
        '            raise Refused("%s is %d bytes, shorter than its committed %d - something else changed it; not repairing" % (p, size, n))',
        '            continue')),
    ("ids from earlier runs not skipped", replace("            if uid in done or (uid, line) in seen_run:", "            if (uid, line) in seen_run:")),
    ("a uuid repeated in one run written twice", replace("            if uid in done or (uid, line) in seen_run:", "            if uid in done:")),
    ("a half-written line consumed", replace("    end = new.rfind(b\"\\n\")", "    new = new + b\"\\n\"\n    end = len(new) - 1")),
    ("the lock not honoured", replace('    except FileExistsError:\n        raise Refused(', '    except FileExistsError:\n        return\n        raise Refused(')),
    ("a held notice written at once", replace("            if quiet or (a is not None and b is not None and a - b >= HOLD_S):", "            if True:")),
    ("a held notice never released", replace("            if quiet or (a is not None and b is not None and a - b >= HOLD_S):", "            if False:")),
    ("a later delivery does not cancel", replace("            if left.get(h[\"key\"], 0) > 0:", "            if False:")),
    ("the state line repeated every run", replace("                if st[\"layer_c\"].get(rel) != c9:", "                if True:")),
    ("the state line written only once ever", replace("                if st[\"layer_c\"].get(rel) != c9:", "                if rel not in st[\"layer_c\"]:")),
    ("CRLF written", replace('                fh.write(chunk.encode("utf-8"))', '                fh.write(chunk.replace("\\n", "\\r\\n").encode("utf-8"))')),
    ("dry run writes", replace("        if dry:\n            return", "        if False:\n            return")),
    ("folders outside the five read", replace("    for slug in sorted(SLUG_ALIAS) + (sorted(GATED) if gate is not None else []):\n        alias, base = (SLUG_ALIAS.get(slug) or GATED[slug]), os.path.join(projects, slug)",
                                              "    for slug in sorted(os.listdir(projects)):\n        alias, base = (SLUG_ALIAS.get(slug) or GATED.get(slug) or 'X'), os.path.join(projects, slug)")),
    ("the raw text kept in the state", replace(
        '"order": list(order),\n                             "c9": state_line})',
        '"order": list(order),\n                             "c9": state_line, "raw": lines})')),
    ("P5 r4: a top .jsonl that is neither file nor folder dropped silently", replace(
        "            if name.endswith(\".jsonl\") and k == \"other\":", "            if False:")),
    ("P5 r4: a nested .jsonl that is neither file nor folder dropped silently", replace(
        "                                unreadable(OSError(0, \"neither a file nor a folder\", fp))", "                                continue")),
    ("REREAD: a rewritten raw file resumed at the old offset (the defect)", replace(
        "    start = 0 if reread else off\n", "    start = off\n")),
    ("REREAD: only a SHORTER rewrite detected (the fingerprint ignored)", replace(
        "            elif hashlib.sha256(data[:off - base]).hexdigest() != st[\"tail\"]:", "            elif False:")),
    ("REREAD: the fingerprint never stored", replace("        st[\"tail\"] = tail          # from the bytes this run read, never a second open\n", "")),
    ("REREAD: a re-read cancels held notices with deliveries already weighed", replace(
        "left = {} if reread else dict(ledger.get(\"delivered_key\", {}))", "left = dict(ledger.get(\"delivered_key\", {}))")),
    ("REREAD: EVERY run labelled a re-read", replace("    reread = None\n    with open(raw, \"rb\") as fh:", "    reread = \"first\"\n    with open(raw, \"rb\") as fh:")),
    ("REREAD: only a file's FIRST run labelled a re-read (restored, Langston r7: the r6 form was caught, not equivalent)",
        replace("    reread = None\n    with open(raw, \"rb\") as fh:", "    reread = None if off else \"always\"\n    with open(raw, \"rb\") as fh:")),
    ("REREAD r8: a legacy state (no fingerprint) not re-read", replace(
        "                reread = \"no fingerprint yet (a state written before fingerprints existed): re-read once to vouch for the offset\"",
        "                reread = None")),
    ("REREAD: an untouched file re-read every run", replace(
        "            elif hashlib.sha256(data[:off - base]).hexdigest() != st[\"tail\"]:",
        "            elif True:")),
    ("P5 r6 FINDING-1: a held notice taken again from re-read bytes", replace(
        "            if uid in held_by_id:\n                held_by_id[uid].update(line=line, c9=state_line, order=list(order))\n                continue\n", "")),
    ("P5 r6 FINDING-2: the fingerprint from a SECOND open after the write", replace(
        "        st[\"tail\"] = tail          # from the bytes this run read, never a second open",
        "        st[\"tail\"] = (lambda b: hashlib.sha256(b[max(0, new_off - TAIL):new_off]).hexdigest() if len(b) >= new_off else None)(open(raw, \"rb\").read())")),
    ("P5 r6: the fingerprint window off by its own length", replace(
        "    tail = hashlib.sha256(data[max(0, new_off - TAIL) - base:new_off - base]).hexdigest() if new_off else None",
        "    tail = hashlib.sha256(data[max(0, new_off - TAIL) - base + 1:new_off - base]).hexdigest() if new_off else None")),
    ("REREAD: a dry run hides the re-read", replace('"would_cut": would_cut,\n                    "reread": reread}', '"would_cut": would_cut,\n                    "reread": None}')),
    # held-notice item (P5 r7): a hold keeps the layer (c) state it was redacted under
    ("C9-HOLD: a new hold forgets its state", replace('"order": list(order),\n                             "c9": state_line})',
                                                      '"order": list(order)})')),
    ("C9-HOLD: a re-yielded hold skipped, not refreshed", replace("                held_by_id[uid].update(line=line, c9=state_line, order=list(order))",
                                                                  "                pass")),
    ("C9-HOLD: a refresh keeps the old state", replace("                held_by_id[uid].update(line=line, c9=state_line, order=list(order))",
                                                       "                held_by_id[uid].update(line=line, order=list(order))")),
    ("C9-HOLD: a refresh keeps the old order", replace("                held_by_id[uid].update(line=line, c9=state_line, order=list(order))",
                                                       "                held_by_id[uid].update(line=line, c9=state_line)")),
    ("C9-HOLD: a released hold borrows the current state", replace('h["line"], h.get("c9") or C9_UNRECORDED))',
                                                                   'h["line"], state_line))')),
    ("C9-HOLD: a legacy hold borrows the current state", replace('h["line"], h.get("c9") or C9_UNRECORDED))',
                                                                 'h["line"], h.get("c9") or state_line))')),
    ("C9-HOLD: the state line only at a file's first line", replace('                if st["layer_c"].get(rel) != c9:',
                                                                    '                if st["layer_c"].get(rel) != c9 and _u == items[0][0]:')),
    # the ONE Dawn Trader folder test
    ("FOLDER: the name test case-sensitive", replace('DT_NAME = re.compile(r"dawntrader|dawn-trader", re.IGNORECASE)', 'DT_NAME = re.compile(r"DawnTrader|Dawn-Trader")')),
    ("FOLDER: EXCLUDED ignored", replace('    return "excluded" if slug in EXCLUDED else "UNMAPPED"', '    return "UNMAPPED"')),
    ("FOLDER: every folder Dawn Trader's", replace("    if not DT_NAME.search(slug):\n        return \"outside\"", "    if False:\n        return \"outside\"")),
    # the GATED folder: per conversation, default-human (Langston P10 r3 (iii))
    ("GATE: the gated folder archived whole", replace("            kept = [rf for rf in out[start:] if rf[1] == \"top\" and gate(rf)]",
                                                      "            kept = [rf for rf in out[start:] if rf[1] == \"top\"]")),
    ("GATE: the gated folder never listed", replace("    for slug in sorted(SLUG_ALIAS) + (sorted(GATED) if gate is not None else []):",
                                                    "    for slug in sorted(SLUG_ALIAS):")),
    ("GATE: a queued_command message not a human turn", replace("            if isinstance(a, dict) and a.get(\"type\") == \"queued_command\" and _human_content(a.get(\"prompt\")):",
                                                                "            if False:")),
    ("GATE: an image read as machine", replace("    if any(b.get(\"type\") not in (\"tool_result\", \"text\") for b in blocks):\n        return True",
                                               "    if False:\n        return True")),
    ("GATE: isMeta read as human", replace("            if not isinstance(e, dict) or e.get(\"isMeta\"):", "            if not isinstance(e, dict):")),
    ("GATE: a machine shape read as human", replace("|resume wake-watcher-heartbeat|# Autonomous loop check|", "|# Autonomous loop check|")),
    ("GATE: default-MACHINE (an unknown shape dropped)", replace("        return bool(c.strip()) and not MACHINE_TEXT.match(c)",
                                                                 "        return bool(re.match(r\"\\s*KYLE\", c))")),
    ("GATE: the cache trusted over a changed size", replace("                if isinstance(hit, list) and len(hit) == 3 and hit[:2] == now and isinstance(hit[2], bool):",
                                                            "                if isinstance(hit, list) and len(hit) == 3 and isinstance(hit[2], bool):")),
    ("GATE: an archived conversation re-judged by the cache", replace(
        "                    os.stat(sp)" + chr(10) + "                    return True",
        "                    os.stat(sp)" + chr(10) + "                    pass")),
    ("GATE: a dry run writes the cache", replace("        if self.dry or not self.changed:", "        if not self.changed:")),
    ("GATE: the cache never consulted", replace("                if isinstance(hit, list) and len(hit) == 3 and hit[:2] == now and isinstance(hit[2], bool):\n                    return hit[2]",
                                                "                if False:\n                    return hit[2]")),
    # Langston P10 review C-1/C-2/C-3 and obs (a)
    ("C-2: a parentless nested file dropped", replace("(rf[4] in ids or gate(rf))", "rf[4] in ids")),
    ("C-3: a corrupt cache raises", replace("        except (OSError, ValueError):\n            self.cache = {}", "        except FileNotFoundError:\n            self.cache = {}")),
    ("C-3: a non-dict cache trusted", replace("        if not isinstance(self.cache, dict):\n            self.cache = {}", "        if False:\n            self.cache = {}")),
    ("C-3: a wrong-shape entry trusted", replace("                if isinstance(hit, list) and len(hit) == 3 and hit[:2] == now and isinstance(hit[2], bool):",
                                                 "                if hit and hit[:2] == now and isinstance(hit[2], bool):")),
    ("C-1: every judged run counted as kept", replace("self.kept.get(rf[0], 0) + bool(v)", "self.kept.get(rf[0], 0) + 1")),
    ("C-1: nested files counted as runs", replace('        if rf[1] == "top":\n            self.seen[rf[0]]', '        if True:\n            self.seen[rf[0]]')),
    ("obs (a): a bare block read as machine", replace("    if isinstance(c, dict):", "    if False:")),
    ("obs (a): plain strings in a list read as machine", replace("    if any(isinstance(b, str) and b.strip() and not MACHINE_TEXT.match(b) for b in c):",
                                                                 "    if False:")),
    # Langston P10 PROCEED: the gate's retry, kind_of's re-stat, a non-bool cached verdict
    ("RETRY: the gate never retries a failed read", replace("        for attempt in (1, 2):        # one re-stat before refusing",
                                                            "        for attempt in (2,):        # one re-stat before refusing")),
    ("RETRY: a read that keeps failing reads as 'no human turn'", replace(
        "                if attempt == 2:\n                    raise Refused(", "                if attempt == 2:\n                    return False\n                    raise Refused(")),
    ("RETRY: kind_of never re-stats", replace("        for attempt in (1, 2):\n            try:\n                st = os.stat(path)",
                                              "        for attempt in (2,):\n            try:\n                st = os.stat(path)")),
    ("RETRY: a non-bool cached verdict trusted", replace(" and hit[:2] == now and isinstance(hit[2], bool):\n                    return hit[2]",
                                                        " and hit[:2] == now:\n                    return hit[2]")),
    ("MUST-FIX: the state probed with os.path.exists (swallows OSError)", replace(
        "                try:" + chr(10) + "                    os.stat(sp)" + chr(10) + "                    return True" + chr(10) + "                except FileNotFoundError:" + chr(10) + "                    pass",
        "                if os.path.exists(sp):" + chr(10) + "                    return True")),
]


def suite(src):
    d = tempfile.mkdtemp(prefix="dt-amut-")
    try:
        open(os.path.join(d, "dt_archive.py"), "w", encoding="utf-8").write(src)
        for f in COPIED:
            shutil.copy(os.path.join(HERE, f), d)
        p = subprocess.run([sys.executable, "-I", os.path.join(d, "test_dt_archive.py")], capture_output=True, cwd=d,
                           timeout=600)
        tail = [l for l in p.stdout.decode("utf-8", "replace").splitlines() if l.endswith(" failed")]
        return p.returncode, (tail[-1] if tail else None)
    finally:
        shutil.rmtree(d, ignore_errors=True)


rc0, line0 = suite(SRC)
if rc0 != 0 or line0 != "0 failed":
    print("HARNESS BROKEN: the unmutated writer does not pass in the scratch layout (rc=%s, %r)" % (rc0, line0))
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
print("\n%d/%d caught (%d of them by a crash rather than an assertion)" % (caught, len(MUTATIONS), crashed))
sys.exit(0 if caught == len(MUTATIONS) and crashed == 0 else 1)
