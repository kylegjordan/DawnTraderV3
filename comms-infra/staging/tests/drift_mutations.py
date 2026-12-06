#!/usr/bin/env python3
"""Mutation controls for drift_tests.py and staging_session_tests.py (run as root on Helsinki).
Each mutation breaks ONE property; its suite must then fail CLEANLY (a summary line with >0 failed).
The unmutated suites must pass first. A mutation whose text is not found is itself a problem."""
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGETS = {
    "drift": (os.path.join(HERE, "..", "dt-install-drift"), os.path.join(HERE, "drift_tests.py"), "DRIFT_SRC", "drift suite"),
    "session": (os.path.join(HERE, "..", "..", "agent-staging-session"), os.path.join(HERE, "staging_session_tests.py"),
                "ASS_SRC", "staging-session suite"),
    "alert": (os.path.join(HERE, "..", "dt-unit-failure-alert"), os.path.join(HERE, "alert_tests.py"), "ALERT_SRC", "alert suite"),
}
MUTATIONS = [
    ("drift", "compare against the branch head, not the installed sha", "        compare_files(box, shas)\n",
     "        compare_files(box, {k: head or v for k, v in shas.items()})\n"),
    ("drift", "PENDING never goes stale", "        if age > grace:", "        if False:"),
    # B-DEPLOY-WINDOW-GUARD (#1249)
    ("drift", "C-9: the per-file grace is ignored", '        grace = box.get("pending_days", {}).get(repo_path, PENDING_DAYS)',
     "        grace = PENDING_DAYS"),
    ("drift", "B-2: a stale window goes on the verdict", "    for _, batch, owner, why in stale:\n",
     '    for _, batch, owner, why in stale:\n        out("STATE", "stale", "WINDOWS", batch)\n'),
    ("drift", "C-12: a notice-only line is re-raised every run", "        if tag in raised:\n            continue\n",
     "        if False:\n            continue\n"),
    ("drift", "C-16: a crash escapes to check_extra", '    except Exception as e:\n        out("STATE", "the deploy_windows check crashed',
     '    except ZeroDivisionError as e:\n        out("STATE", "the deploy_windows check crashed'),
    ("drift", "attack 2: a no-longer-stale alert is not cleared", "        for key in sorted(open_alert_keys(\"deploy-window-stale:\") - now_stale):\n",
     "        for key in []:\n"),
    ("drift", "attack 2: an unreadable register clears alerts", "    if text is not None and census_ok:\n", "    if True:\n"),
    ("drift", "open_alert_keys ignores later rows of an id", "                last[d.get(\"id\")] = d\n",
     "                last.setdefault(d.get(\"id\"), d)\n"),
    ("drift", "B-8: the fingerprint count is not enforced", "    if hits != 1:\n", "    if hits < 1:\n"),
    ("drift", "B-4: the pinned line is not required exactly", "    if exact != 1:\n", "    if False:\n"),
    ("drift", "B-9: the sshd file set is not compared", "    if files != NOTICE_KEY_SSHD_FILES:\n", "    if False:\n"),
    ("drift", "cert-authority is allowed", "    if ca:\n        return bad(", "    if False:\n        return bad("),
    ("drift", "r6: cert-authority matched case-sensitively", '            if "cert-authority" in line_.lower():\n',
     '            if "cert-authority" in line_:\n'),
    ("drift", "r6: authorized_keys read truncated", "            if len(raw) < st.st_size:\n", "            if False:\n"),
    ("drift", "r6: TrustedUserCAKeys not checked", '    for opt in ("authorizedkeyscommand", "trustedusercakeys", "authorizedprincipalscommand"):\n',
     '    for opt in ("authorizedkeyscommand", "authorizedprincipalscommand"):\n'),
    ("drift", "B-7: authorized_keys2 is not read", "    for rel in files:\n", "    for rel in files[:1]:\n"),
    ("drift", "C-15: an unusable register is off the verdict", '        if rc == 4:\n            out("STATE",',
     '        if rc == 4:\n            out("OK",'),
    ("drift", "no ancestry check on the installed sha", '            if anc is None:\n                out("STATE", "the installed sha', '            if False:\n                out("STATE", "the installed sha'),
    ("drift", "no reload check", '        if props.get("NeedDaemonReload") != "no":', "        if False:"),
    ("drift", "extra drop-ins ignored", "        if have != sorted(dropins):", "        if False:"),
    ("drift", "timers not checked", '    for t in box["timers"]:', "    for t in []:"),
    ("drift", "marker age ignored", "            if age > MARKER_MAX_AGE_S:", "            if True:"),
    ("drift", "page class not written", '"PAGE-" + "".join(c for c in kind if c.isalnum() or c == "-")[:40], "page")', '"STATE", "page")'),
    ("drift", "symlinks followed", "    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)", "    fd = os.open(path, os.O_RDONLY)"),
    ("drift", "no known_hosts check", '    elif name == "staging_host_key":', '    elif name == "staging_host_key_DISABLED":'),
    ("session", "chown by path after close", "            os.fchown(fd, pw.pw_uid, pw.pw_gid)\n",
     "            pass\n"),
    ("session", "temp neither unlinked nor opened O_EXCL|O_NOFOLLOW", '            os.unlink(tmp, dir_fd=dfd)         # a leftover from an earlier crash (a link is removed, not followed)\n        except FileNotFoundError:\n            pass\n        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=dfd)\n',
     '            pass\n        except FileNotFoundError:\n            pass\n        fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600, dir_fd=dfd)\n'),
    ("session", "home followed through a link", "    dfd = os.open(home, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)",
     "    dfd = os.open(home, os.O_RDONLY | os.O_DIRECTORY)"),
    ("drift", "no FragmentPath check", '        if props.get("FragmentPath") != fragment:', "        if False:"),
    ("drift", "PENDING age from the newest commit", '        cts, err = git(box, "log", "--reverse",', '        cts, err = git(box, "log", "-1",'),
    ("drift", "a not-yet-fetched sha reads as tamper", '            if have is None:\n                # C8', '            if False:\n                # C8'),
    ("drift", "main sudoers not scanned", '        todo, seen = [P("/etc/sudoers")], set()', "        todo, seen = [], set()"),
    ("drift", "r3: sudoers includes not followed", '                    todo.append(P(w[1]) if w[1].startswith("/") else os.path.join(os.path.dirname(fp), w[1]))',
     "                    pass"),
    ("drift", "r3: a rule for ALL users not flagged", '                elif w and w[0] == "ALL" and "=" in ln:', "                elif False:"),
    ("drift", "r3: an empty stamp counts as fresh", "        if not first:\n            continue", "        if not first:\n            first = ['0']"),
    ("drift", "r3: a per-file installed sha ignored", "        shas = {f[0]: overrides.get(f[0], sha) for f in box[\"files\"]}",
     "        shas = {f[0]: sha for f in box[\"files\"]}"),
    ("drift", "r3: one alert per class, not per subject", '        CLASSES.add((cls or kind, subj or "-"))', '        CLASSES.add((cls or kind, "-"))'),
    ("drift", "r3: the probe instance, not the paging one", '"agent-unit-failure@dt-install-drift.service": (SS', '"agent-unit-failure@probe.service": (SS'),
    ("drift", "r3: a FIFO page blocks the run", "    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)",
     "    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)"),
    ("drift", "r3: an empty dtapi password field passes", 'if f[0] == "dtapi" and len(f) > 1 and not (f[1] == "*" or f[1].startswith("!")):', 'if f[0] == "dtapi" and len(f) > 1 and not (f[1] in ("*", "") or f[1].startswith("!")):'),
    ("drift", "5a1: an empty dtsql password field passes", 'if f[0] == "dtsql" and len(f) > 1 and not (f[1] == "*" or f[1].startswith("!")):', 'if f[0] == "dtsql" and len(f) > 1 and not (f[1] in ("*", "") or f[1].startswith("!")):'),
    ("drift", "r3: a git error in PENDING is skipped", "        if a is None or b is None:", "        if False:"),
    ("drift", "dtmint '!' accepted", '        if f[0] == "dtmint" and len(f) > 1 and f[1] != "*":', '        if f[0] == "dtmint" and len(f) > 1 and f[1] not in ("*", "!"):'),
    ("alert", "the %N name never matches (the r2 blocker)", "  dt-install-drift|dt-install-drift.service)", "  dt-install-drift.service)"),
    ("alert", "one key for all classes", '    --dedupe-key "dt-unit-failure:$unit:$cls:$key"', '    --dedupe-key "dt-unit-failure:$unit"'),
    ("alert", "r3: one key per class, not per subject", '    --dedupe-key "dt-unit-failure:$unit:$cls:$key"', '    --dedupe-key "dt-unit-failure:$unit:$cls"'),
    ("session", "one agent's failure stops the other", "        except Exception as e:\n            failed.append(agent)", "        except ZeroDivisionError as e:\n            failed.append(agent)"),
    ("session", "short token accepted", "    if exp - time.time() < MIN_EXP_LEFT_S:", "    if False:"),
    ("drift", "Gate 1-2: the primary group is not checked", "            if prim != who:", "            if False:"),
    ("drift", "Gate 1-2 r3: a second name on the primary gid is not compared",
     "                if prim_gid.get(who) == g.gr_gid and g.gr_name != who:", "                if False:"),
    ("drift", "Gate 1-2 r2: an orphan primary gid is skipped", "                    \"apply to it\" % (who, gid, gid), \"SUDO\", who)\n                continue",
     "                    \"apply to it\" % (who, gid, gid), \"SUDO\", who) if False else None\n                continue"),
    # B-DB-READONLY-ROLE (5a1, pre-audit P5): the dtsql account and sudoers checks
    ("drift", "5a1: a dtsql login shell passes", '            if pwd.getpwnam("dtsql").pw_shell not in', "            if False and None not in"),
    ("drift", "5a1: a missing dtsql account is silent", '            out("STATE", "the dtsql account does not exist", "ACCOUNT", "dtsql")', "            pass"),
    ("drift", "5a1: a usable dtsql password passes", 'if f[0] == "dtsql" and len(f) > 1', "if False and len(f) > 1"),
    ("drift", "5a1: dtsql dropped from the supplementary-member loop",
     '            for who in ("dtapi", "dtmint", "dtsql"):\n                if who in g.gr_mem:',
     '            for who in ("dtapi", "dtmint"):\n                if who in g.gr_mem:'),
    ("drift", "5a1: dtsql dropped from the primary-gid map",
     '        for who in ("dtapi", "dtmint", "dtsql"):\n            try:\n                gid0',
     '        for who in ("dtapi", "dtmint"):\n            try:\n                gid0'),
    ("drift", "5a1: dtsql dropped from the primary-group check",
     '        for who in ("dtapi", "dtmint", "dtsql"):\n            try:\n                gid = pwd',
     '        for who in ("dtapi", "dtmint"):\n            try:\n                gid = pwd'),
    ("drift", "5a1: dtsql's own drop-in is not its home", '"dtsql": P("/etc/sudoers.d/dtsql")}', '"dtsql": None}'),
    ("drift", "5a1: dtsql is not policed in sudoers at all",
     ',\n               "dtsql": P("/etc/sudoers.d/dtsql")}', "}"),
    ("drift", "5a1 live: dtmint's reviewed mint-only rule is not assigned to the dtapi drop-in",
     '"dtmint": P("/etc/sudoers.d/dtapi")', '"dtmint": None'),
    # B-DB-READONLY-ROLE Step-4 r2 (Langston C4): dt-sql's state files in the 0755 dir
    ("drift", "C4: the transient rows are never checked", '    for f, mode, user, group in box.get("transient", []):\n',
     "    for f, mode, user, group in []:\n"),
    ("drift", "C4: an absent transient file is reported", "            continue                            # absent is the normal state for these\n",
     '            out("MISSING", P(f), None, f)\n            continue\n'),
    ("drift", "C4: a transient planted as a directory passes",
     'if stat.S_ISREG(st.st_mode) else (False, "not a regular file")\n        if not ok:\n            out("PERM", "%s %s" % (P(f), why), None, f)\n\n\ndef run',
     'if stat.S_ISREG(st.st_mode) else (True, "")\n        if not ok:\n            out("PERM", "%s %s" % (P(f), why), None, f)\n\n\ndef run'),
    ("drift", "C4: log.jsonl row loosened to 0644", '("/var/lib/dt-sql/log.jsonl", 0o640, "deploy", "deploy")',
     '("/var/lib/dt-sql/log.jsonl", 0o644, "deploy", "deploy")'),
    ("drift", "C4: LOCKED row dropped", '"transient": [("/var/lib/dt-sql/LOCKED", 0o640, "deploy", "deploy"),\n                      ("/var/lib/dt-sql/INTENT"',
     '"transient": [("/var/lib/dt-sql/INTENT"'),
    ("drift", "C4: INTENT row loosened to 0644", '("/var/lib/dt-sql/INTENT", 0o640, "deploy", "deploy")',
     '("/var/lib/dt-sql/INTENT", 0o644, "deploy", "deploy")'),
    ("drift", "C4: run() no longer checks modes", "    check_modes(box)\n    check_units(box)\n", "    check_units(box)\n"),
    # B-DEPLOY-WINDOW-GUARD O-3 read-site (Langston C-1..C-3): the refusal count in the daily census
    ("drift", "O-3: the deploy-uid filter is dropped (anyone's dt-deploy-tagged line counts)",
     '"SYSLOG_IDENTIFIER=dt-deploy", "_UID=%d" % uid]', '"SYSLOG_IDENTIFIER=dt-deploy"]'),
    ("drift", "O-3: a failing journal read becomes a silent zero",
     '    if r.returncode != 0:\n        return "journalctl exit', '    if False:\n        return "journalctl exit'),
    ("drift", "O-3: a missing journalctl becomes a silent zero",
     "        return type(e).__name__\n    if r.returncode", "        return uid, {}\n    if r.returncode"),
    ("drift", "O-3: any journal line counts as a refusal", '        if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):', "        if not isinstance(msg, str):"),
    ("drift", "O-3: refusals are not counted when the register is unreadable",
     "    refusals = read_refusals()\n", "    refusals = read_refusals() if text is not None else (1000, {})\n"),
]

bad = 0
for t, (src, suite, var, label) in TARGETS.items():
    b = subprocess.run([sys.executable, suite], env={"PATH": "/usr/bin:/bin", var: src}, capture_output=True, text=True, timeout=900)
    last = (b.stdout.strip().splitlines() or ["?"])[-1]
    if b.returncode != 0 or not re.match(r"^%s: \d+ passed, 0 failed$" % label, last):
        print("BASELINE DOES NOT PASS (%s) — mutation results would be meaningless:\n%s%s" % (t, b.stdout[-600:], b.stderr[-600:]))
        sys.exit(2)
    print("baseline %s: %s" % (t, last))
# B-HELSINKI-DISK-RETENTION P3: every directory this run makes under /tmp is removed when the run ends, on a pass, a
# failure, sys.exit or an uncaught exception (atexit). SIGKILL and SIGTERM skip atexit; the /tmp age pass (P2) covers
# those. A removal that fails is reported on stderr, never swallowed.
import atexit as _p3_atexit  # noqa: E402
import shutil as _p3_shutil  # noqa: E402
import sys as _p3_sys  # noqa: E402
import os as _p3_os  # noqa: E402
import tempfile as _p3_tempfile  # noqa: E402
_TMP_DIRS = []


def _tmpdir(prefix=None):
    d = _p3_tempfile.mkdtemp(prefix=prefix)
    _TMP_DIRS.append(d)
    return d


def _tmp_cleanup():
    failed = 0
    for d in _TMP_DIRS:
        try:
            _p3_shutil.rmtree(d)
        except FileNotFoundError:
            pass
        except OSError as e:
            failed += 1
            _p3_sys.stderr.write("TMP CLEANUP FAILED %s: %s\n" % (d, e))
    if failed:
        # Tranche B C-4 (Langston 1578460496141615115): a failed removal moves the exit code, or nothing reads it.
        # An atexit handler cannot change the status by raising, so flush and leave with 70: a pass becomes a
        # failure, and a failing run's own code is replaced by 70 (the line above says why).
        _p3_sys.stdout.flush()
        _p3_sys.stderr.flush()
        _p3_os._exit(70)


_p3_atexit.register(_tmp_cleanup)


for t, name, old, new in MUTATIONS:
    src, suite, var, label = TARGETS[t]
    base = open(src, encoding="utf-8").read()
    if base.count(old) != 1:
        print("MUTATION NOT APPLIED (%d matches): %s" % (base.count(old), name))
        bad += 1
        continue
    d = _tmpdir(prefix="drift-mut-")
    p = os.path.join(d, os.path.basename(src))
    open(p, "w", encoding="utf-8").write(base.replace(old, new))
    r = subprocess.run([sys.executable, suite], env={"PATH": "/usr/bin:/bin", var: p}, capture_output=True, text=True, timeout=900)
    last = (r.stdout.strip().splitlines() or ["?"])[-1]
    if r.returncode == 0:
        print("SURVIVED (the suite did not notice): %s" % name)
        bad += 1
    elif not re.match(r"^%s: \d+ passed, [1-9]\d* failed$" % label, last):
        print("CRASHED, not a clean kill: %s :: %s" % (name, (r.stderr.strip().splitlines() or ["?"])[-1]))
        bad += 1
    else:
        print("killed: %-48s %s" % (name, last))
print("mutations: %d applied and killed, %d problems" % (len(MUTATIONS) - bad, bad))
sys.exit(1 if bad else 0)
