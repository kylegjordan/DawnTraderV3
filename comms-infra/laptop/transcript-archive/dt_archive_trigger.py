#!/usr/bin/env python3
"""dt_archive_trigger — B-TRANSCRIPT-ARCHIVE P7: the TRIGGERS that call the one archive run (dt_archive_run), and how a
run that FAILED or NEVER HAPPENED reaches a person.

    python -I dt_archive_trigger.py nightly       # the Windows scheduled task
    python -I dt_archive_trigger.py precompact    # the PreCompact hook: starts a run in the background, returns at once

Both are installed from the INSTALLED copy at ~/.claude/transcript-archive-bin (copied from a reviewed sha, each file's
sha256 checked against its blob) - the task AND the hook - so no working clone's unreviewed edit runs unattended
(Langston P7 r1 CONDITION-2: the hook spawns its own __file__, so it must be the installed copy too).

THE RUN LOCK. One run at a time, across every trigger: `<root>/.run.lock`, created exclusively, holding pid + UTC stamp.
Two runs at once would collide on the writer's per-file locks and one would exit 5 for nothing. A PRECOMPACT trigger that
finds it held SKIPS (logged, no alert - the run in progress covers it). The NIGHTLY trigger waits up to NIGHTLY_WAIT_S;
still held after that is a FAILURE (exit 9, alerted, naming the lock). Never broken automatically - the writer's rule: a
human reads the pid and stamp, confirms no run is alive, then deletes it. EXPECTED AND LOUD BY DESIGN: if Windows kills
the nightly at its 1 h limit, the lock is orphaned and every later nightly exits 9 and alerts until a human removes it.

RUNS.log. Every attempt appends `<UTC>\t<trigger>\t<exit>\t<last line>` to `<root>/RUNS.log`, including skips, and a
second line when the alert leg fails. The RUN lock does NOT fence this file (a PreCompact skip writes it without the run
lock); the log has its OWN lock - a byte-range lock held only while counting and appending - and `log_line` returns the
line number it wrote, which is the number the alert's evidence cites (Langston P7 r1 CONDITION-1).

PRECOMPACT FLOOR. A PreCompact run is skipped (logged) when the last successful run of either trigger ended under
PRECOMPACT_FLOOR_S ago: four sessions compacting in an hour must not mean four full passes.

HOW A FAILURE REACHES A PERSON - nightly only, in the staging system-alerts queue (read every turn by every session's
alert check and by Langston's triage; re-surfaced until RESOLVED). TWO kinds of row, never one key for both
(Langston P7 r1 BLOCKER-1: one key forced resolve-then-add, so a failed `add` left NOTHING armed and the night exited 0):
  * the NEVER-RAN CHECK - a scheduled warning at now + DEADMAN_H, "has not succeeded since <stamp>", on its OWN key per
    arm (`transcript-archive-deadman-<stamp>`), so a new one is never swallowed by addAlert's dedupe behind the last one.
    The keys this laptop has armed and not yet seen resolved are kept in `<root>/.alert-state.json`.
  * the FAILURE ALERT - an active warning now, key `transcript-archive-nightly-failed`, carrying the run's own line. A
    failure never touches the never-ran check: a failed night followed by a dark laptop still fires at +26 h.
  success -> ARM FIRST, RESOLVE LAST: add the new check; only once it is in, resolve the older checks' keys and then the
             failure key. A failure part-way leaves the old check standing (add failed) or two checks (a resolve failed -
             retried at the next success): a duplicate alarm, NEVER none.
  failure -> add the failure alert. Nothing is resolved.
  Any alert-leg failure is written to RUNS.log AND makes the nightly exit non-zero (10 when the run itself succeeded), so
  the task's own result shows it too. If `.alert-state.json` is lost, the older checks are never resolved and fire -
  loud, and the human resolves them.
  Ack discipline: an ACKED but unresolved failure row suppresses the next failure mint on its key (addAlert's dedupe) and
  drops out of the per-turn read; it stays the owned record until a success resolves it. It cannot reach the never-ran
  check, which has its own key.
The PreCompact trigger raises nothing: it is a freshness top-up, and the nightly run is the one the alarm watches.

THE CODEX CAPTURE KEYS (B-CONVERSATION-INDEX Step 6, plan r3-r15). The run captures the Codex crew's conversations and
hands back its record as the third value; it never changes the run's code (r10), with one exception that is not a
capture problem: a run that finds, after capture, that it no longer holds its own run lock exits 8 (Step 4 Part 1
(a)). This trigger alone turns that record
into alerts, on a successful night only (a night that never reached capture touches no capture key):
  * three ITEM keys, each an active warning naming what was not captured - `transcript-archive-codex-refused` (a stored
    copy is not a prefix of its session), `-unmapped` (a role outside the five), `-headerless` (no session header).
    A key ADDS when this night names items. It RESOLVES only when this night names none AND read a population that
    could have named one (r4: files > 0 and the key's own population > 0) AND every item named while its row has been
    open was re-read clean tonight (r5 C-9: refused over the ids capture `checked` (an existing copy verified) or
    `recaptured` (written from empty: the re-take after a refused copy is moved aside, Step 4 Part 1 F-2), which
    together must be non-empty; the per-file keys over the paths it `parsed`, a file that yielded at least one unit:
    opening a file is not re-reading it, Langston Part 2 FINDING-2). Anything else leaves the key untouched:
    a smaller read never clears it.
  * the OPEN SET, `<root>/.capture-open.json` (r6 BLOCKER-3), the items each key has named since its row opened. Only
    this leg writes it (tmp + replace), BEFORE the add (a crash after the add over-holds, never under-holds), and a key's
    list is cleared only after its resolve succeeds. It is seeded once at the arming install and NEVER recreated here.
    Absent, unreadable, the wrong version, a missing key or a bad item: the leg adds and resolves no item key and
    leaves the file exactly as it found it (r7 BLOCKER-4). Restore it with `dt_archive_trigger.py reseed-open`, which
    keeps the damaged file as `.capture-open.json.bad-<stamp>` and seeds each key with a sentinel no read can match,
    so every open row is held until a person checks the queue and RUNS.log and removes the sentinel.
  * the STATE key, `transcript-archive-codex-state` (r8 BLOCKER-5), for a night whose capture could not be judged at
    all: capture not installed, unimportable or raising (C-19, C-40(b)), or the open set degraded as above. It names
    the condition and no items, and resolves on the first night capture ran and its open set read valid.
  ORDER, across both legs (r9 BLOCKER-8): arm the new never-ran check; then every capture add (state key, item keys);
  then the success leg's resolves; then the capture resolves. Capture adds run even when the arm failed (C-42), and the
  returned problem joins both. Every capture problem is a problem line, so the nightly exits 10.
  If the state key's own add fails, the queue holds nothing for that night: RUNS.log alone carries it (the residual).

Resolve evidence: `laptop:~/.claude/transcript-archive/RUNS.log:<n> (nightly <stamp>, exit <code>)` - the run's own line,
host named so it is never read as a repo path (Langston P7 r1 (b)).
"""
import json
import os
import shlex
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dt_archive_run as ar  # noqa: E402
from dt_runlock import LOCK_NAME, drop_lock, take_lock, utc  # noqa: E402,F401 - the lock, its name, the stamp (C-38)

DEADMAN_PREFIX = "transcript-archive-deadman-"
FAIL_KEY = "transcript-archive-nightly-failed"
ACTOR = "cc-infra"
CAPTURE_KEYS = (("refused", "transcript-archive-codex-refused"), ("unmapped", "transcript-archive-codex-unmapped"),
                ("headerless", "transcript-archive-codex-headerless"))
STATE_KEY = "transcript-archive-codex-state"
OPEN_NAME = ".capture-open.json"
OPEN_VERSION = 1
NO_ACK = ("Do not ack: an acked row blocks every later alert on this key. Resolve only, and it resolves itself on the "
          "first clean night.")
CAPTURE_TITLES = {
    "refused": "Transcript archive: Codex sessions refused by capture (stored copy is not a prefix)",
    "unmapped": "Transcript archive: Codex sessions from a role outside the five, not captured",
    "headerless": "Transcript archive: Codex content with no session header, not captured"}
DEADMAN_H = 26
NIGHTLY_WAIT_S = 15 * 60
PRECOMPACT_FLOOR_S = 30 * 60
# How the PreCompact hook starts its run: own process group, and a HIDDEN console that the run's ssh children inherit.
# ⛔ NEVER add DETACHED_PROCESS (0x8): Windows ignores CREATE_NO_WINDOW when it is combined with DETACHED_PROCESS, so the
# run had no console and every ssh child it started got a brand-new VISIBLE window - three on Kyle's screen per
# compaction until 2026-11-20 (PM Claude; caught by ~/.claude/winwatch.ps1). Same form as codex-discord-outbox.py:71.
# Both names are 0 off Windows. The hook test asserts these bits on the real Popen call.
SPAWN_FLAGS = getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0) | getattr(subprocess, "CREATE_NO_WINDOW", 0)
STAGING = "root@188.245.193.8"
HOME = os.path.expanduser("~")
ROOT = os.path.join(HOME, ".claude", "transcript-archive")


def _lock_fh(fh, on):
    if os.name == "nt":
        import msvcrt
        fh.seek(0)
        msvcrt.locking(fh.fileno(), msvcrt.LK_LOCK if on else msvcrt.LK_UNLCK, 1)
    else:
        import fcntl
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX if on else fcntl.LOCK_UN)


def log_line(root, trigger, code, line):
    """Append one line under the log's own lock; return the 1-based number of the line written."""
    os.makedirs(root, exist_ok=True)
    with open(os.path.join(root, "RUNS.log"), "a+b") as fh:
        _lock_fh(fh, True)
        try:
            fh.seek(0)
            n = sum(1 for _ in fh) + 1
            fh.seek(0, os.SEEK_END)
            fh.write(("%s\t%s\t%s\t%s\n" % (utc(), trigger, code, " ".join(str(line).split()))).encode("utf-8"))
            fh.flush()
        finally:
            _lock_fh(fh, False)
    return n


def last_success(root):
    """UTC epoch of the last exit-0 line of either trigger in RUNS.log, or None."""
    try:
        lines = open(os.path.join(root, "RUNS.log"), encoding="utf-8").read().splitlines()
    except FileNotFoundError:
        return None
    for l in reversed(lines):
        f = l.split("\t")
        if len(f) >= 3 and f[1] in ("nightly", "precompact") and f[2] == "0":
            try:
                return float(__import__("calendar").timegm(time.strptime(f[0], "%Y-%m-%dT%H:%M:%SZ")))
            except ValueError:
                return None
    return None


def read_state(root):
    """The never-ran check keys armed and not yet seen resolved. A missing file is an empty list; a corrupt one RAISES
    (never read as empty: that would strand the armed checks silently - they would fire, but nothing would say why)."""
    try:
        d = json.load(open(os.path.join(root, ".alert-state.json"), encoding="utf-8"))
    except FileNotFoundError:
        return []
    keys = d.get("deadman_keys") if isinstance(d, dict) else None
    if not isinstance(keys, list) or not all(isinstance(k, str) and k.startswith(DEADMAN_PREFIX) for k in keys):
        raise ValueError("unreadable .alert-state.json")
    return keys


def write_state(root, keys):
    p = os.path.join(root, ".alert-state.json")
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        json.dump({"deadman_keys": keys}, fh)
    os.replace(tmp, p)


def read_open(root):
    """The capture open set: ({key: [item, ...]}, None), or (None, why) for every state that is not exactly valid. Never
    read as empty, never repaired here (r6 BLOCKER-3, r7 BLOCKER-4)."""
    try:
        with open(os.path.join(root, OPEN_NAME), encoding="utf-8") as fh:
            d = json.load(fh)
    except FileNotFoundError:
        return None, "missing"
    except (OSError, ValueError) as e:
        return None, "unreadable: %s: %s" % (type(e).__name__, str(e)[:200])
    if not isinstance(d, dict) or d.get("version") != OPEN_VERSION:
        return None, "unreadable: wrong version"
    keys = d.get("keys")
    if not isinstance(keys, dict):
        return None, "unreadable: no keys"
    out = {}
    for _, k in CAPTURE_KEYS:
        if k not in keys:
            return None, "unreadable: missing key %s" % k
        v = keys[k]
        if not isinstance(v, list) or not all(isinstance(i, str) and i for i in v):
            return None, "unreadable: bad item under %s" % k
        out[k] = list(v)
    return out, None


def write_open(root, keys):
    p = os.path.join(root, OPEN_NAME)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        json.dump({"version": OPEN_VERSION, "keys": {k: keys[k] for _, k in CAPTURE_KEYS}}, fh, sort_keys=True)
        fh.flush()
        os.fsync(fh.fileno())
    os.replace(tmp, p)


def seed_open(root):
    """The arming install's seed: three empty lists. Refuses to overwrite an existing file (a live open set is a record
    of rows still open; replacing it would release them)."""
    if os.path.exists(os.path.join(root, OPEN_NAME)):
        raise FileExistsError("%s exists; use reseed-open to replace a damaged one" % os.path.join(root, OPEN_NAME))
    os.makedirs(root, exist_ok=True)
    write_open(root, {k: [] for _, k in CAPTURE_KEYS})


def reseed_open(root, now=None):
    """The one restore (r7): keep the damaged file aside, write a fresh one whose every key holds one sentinel no read
    can match, so each open capture row is held until a person removes its sentinel. Returns where the old file went."""
    now = time.time() if now is None else now
    p = os.path.join(root, OPEN_NAME)
    kept = None
    if os.path.exists(p):
        kept = p + ".bad-" + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now))
        os.replace(p, kept)
    os.makedirs(root, exist_ok=True)
    write_open(root, {k: ["__reseeded %s__" % utc(now)] for _, k in CAPTURE_KEYS})
    return kept


def _state_alert(condition, stamp):
    return (STATE_KEY, "Transcript archive: Codex capture could not be judged (%s)" % condition[:80],
            ("The laptop's nightly transcript archive succeeded and the index was built at %s, but its Codex capture "
             "could not be judged: %s. No Codex capture alert was added or resolved that night. It resolves itself on "
             "the first night capture runs and its open set reads valid. A missing or damaged open set is restored with "
             "`dt_archive_trigger.py reseed-open` on the laptop; then remove each sentinel after checking the queue and "
             "~/.claude/transcript-archive/RUNS.log. Owner: Infra Claude. " % (stamp, condition))[:1500 - len(NO_ACK)]
            + NO_ACK)


def _item_alert(name, key, items, stamp):
    what = "session" if name == "refused" else "file"
    head = ("The laptop's nightly transcript archive succeeded and the index was built; these Codex %ss were not "
            "captured, as of %s: " % (what, stamp))
    tail = (". The current list is the run's last line and ~/.claude/transcript-archive/RUNS.log on the laptop; the "
            "queue does not refresh this body. It resolves itself only when every %s listed is re-read clean: a %s "
            "deleted or emptied on the Codex side holds this open until a person looks. Owner: Infra Claude. "
            % (what, what)
            + NO_ACK)
    return key, CAPTURE_TITLES[name], head + ", ".join(items)[:max(0, 1500 - len(head) - len(tail))] + tail


def _id_list(v):
    """A capture id/path list as the producer writes it: a list of strings (Part 3)."""
    return isinstance(v, list) and all(isinstance(i, str) for i in v)


def _count(v):
    """A capture count as the producer writes it: a non-negative int, never a bool (Part 3)."""
    return isinstance(v, int) and not isinstance(v, bool) and v >= 0


def capture_plan(cap, root, stamp):
    """Decide the capture leg BEFORE any queue call, writing the open set first. Returns {adds: [(key, title, body)],
    resolves: [key], open: the written open set or None, problems: [line]}. `cap is None` (the run never reached
    capture) decides nothing."""
    plan = {"adds": [], "resolves": [], "open": None, "problems": []}
    if cap is None:
        return plan

    def degraded(condition):
        plan["problems"].append(condition)
        plan["adds"].append(_state_alert(condition, stamp))
        return plan

    st = cap.get("status", "ok") if isinstance(cap, dict) else "malformed"
    if st == "absent":
        return degraded("codex capture not installed")
    if st == "unavailable":
        return degraded("codex capture unavailable: %s" % cap.get("detail", ""))
    if st == "failed":
        return degraded("codex capture failed: %s" % cap.get("detail", ""))
    items = cap.get("items") if st == "ok" else None
    # Part 3 (Langston, test leg 2): the clean-set and population inputs cross the conversation-index ->
    # transcript-archive boundary too, so they are type-checked with the items, never read bare: a renamed or retyped
    # field (a string `recaptured` would set-ify into characters) is a LOUD unreadable record, never a quiet resolve.
    # The items lists too (CN-2): their elements reach ", ".join in _item_alert, where a non-string would raise
    if not (isinstance(items, dict) and all(_id_list(items.get(n)) for n, _ in CAPTURE_KEYS)
            and all(_id_list(cap.get(f)) for f in ("checked", "recaptured", "parsed"))
            and all(_count(cap.get(f)) for f in ("files", "units"))):
        return degraded("codex capture record unreadable (status %r)" % (st,))
    keys, why = read_open(root)
    if keys is None:
        return degraded("capture open set %s: no capture alert added or resolved" % why)
    new = {k: keys[k] + [i for i in items[n] if i not in keys[k]] for n, k in CAPTURE_KEYS}
    if new != keys:
        try:
            write_open(root, new)
        except OSError as e:
            return degraded("capture open set not written: %s: %s: no capture alert added or resolved"
                            % (type(e).__name__, str(e)[:200]))
    plan["open"] = new
    files, units = cap["files"], cap["units"]
    pop = {"refused": units, "unmapped": units + len(items["unmapped"]),
           "headerless": units + len(items["unmapped"]) + len(items["headerless"])}
    clean = {"refused": set(cap["checked"]) | set(cap["recaptured"]),   # Part 1 F-2
             "unmapped": set(cap["parsed"]),       # Part 2 FINDING-2: yielded a unit, not merely opened
             "headerless": set(cap["parsed"])}
    for n, k in CAPTURE_KEYS:
        if items[n]:
            plan["adds"].append(_item_alert(n, k, items[n], stamp))
        elif files > 0 and pop[n] > 0 and clean[n] and all(i in clean[n] for i in new[k]):
            plan["resolves"].append(k)
    plan["resolves"].append(STATE_KEY)          # capture ran and its open set read valid
    return plan


def capture_adds(plan, remote, stamp, meta):
    problems = list(plan["problems"])
    for key, title, body in plan["adds"]:
        try:
            remote(["add", "--triggers-at", stamp, "--category", "health_check", "--severity", "warning",
                    "--dedupe-key", key, "--title", title, "--body", body[:1500],
                    "--metadata", json.dumps(dict(meta, capture_key=key))])
        except Exception as e:  # noqa: BLE001 - a problem line, exit 10; the success leg's resolves still run
            problems.append("capture alert %s not raised: %s: %s" % (key, type(e).__name__, str(e)[:200]))
    return problems


def capture_resolves(plan, remote, root, ev):
    problems = []
    for key in plan["resolves"]:
        try:
            remote(["resolve-key", key, "--by", ACTOR, "--evidence", ev])
        except Exception as e:  # noqa: BLE001 - the key's open list is kept, so the next clean night retries
            problems.append("capture alert %s not resolved: %s: %s" % (key, type(e).__name__, str(e)[:200]))
            continue
        if key != STATE_KEY and plan["open"].get(key):
            plan["open"][key] = []                         # cleared only AFTER the resolve succeeded
            try:
                write_open(root, plan["open"])
            except OSError as e:
                problems.append("capture open set not cleared for %s: %s: %s" % (key, type(e).__name__, str(e)[:200]))
    return problems


def remote_alerts(args, timeout=120):
    """One system-alerts CLI call on staging, as the deploy user. Raises with the reason on any failure."""
    cmd = "cd /home/deploy/dawntrader && npm run -s system-alerts -- " + " ".join(shlex.quote(a) for a in args)
    p = subprocess.run(["ssh", "-o", "ConnectTimeout=15", "-o", "BatchMode=yes", STAGING,
                        "su - deploy -c " + shlex.quote(cmd)], capture_output=True, timeout=timeout)
    if p.returncode != 0:
        raise RuntimeError("system-alerts %s exit %d: %s" % (args[0], p.returncode,
                                                             (p.stderr or p.stdout).decode("utf-8", "replace")[-200:]))
    return p.stdout.decode("utf-8", "replace")


def evidence(n, stamp, code):
    return "laptop:~/.claude/transcript-archive/RUNS.log:%d (nightly %s, exit %s)" % (n, stamp, code)


def alert_leg(code, line, now, n, root, remote=remote_alerts, cap=None):
    """The nightly result -> the alerts queue. `n` is this attempt's RUNS.log line; `cap` the run's capture record.
    Returns None, or why it failed."""
    stamp = utc(now)
    meta = {"owner": "CC-INFRA", "source": "dt_archive_trigger"}
    if code != 0:
        try:
            remote(["add", "--triggers-at", stamp, "--category", "health_check", "--severity", "warning",
                    "--dedupe-key", FAIL_KEY, "--title", "Transcript archive: the nightly run FAILED (exit %s)" % code,
                    "--body", ("The laptop's nightly transcript archive failed at %s: %s. Nothing new was archived; the "
                               "never-ran check armed by the last success still stands. Owner: Infra Claude."
                               % (stamp, line))[:1500],
                    "--metadata", json.dumps(dict(meta, exit=code))])
        except Exception as e:  # noqa: BLE001
            return "failure alert not raised: %s: %s" % (type(e).__name__, str(e)[:300])
        return None
    try:
        armed = read_state(root)
    except (OSError, ValueError) as e:
        armed, state_problem = None, "%s: %s" % (type(e).__name__, e)
    else:
        state_problem = None
    new_key = DEADMAN_PREFIX + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now))
    plan = capture_plan(cap, root, stamp)  # decided, and the open set written, before any queue call
    arm_problem = None
    try:                                   # ARM FIRST
        remote(["add", "--triggers-at", utc(now + DEADMAN_H * 3600), "--category", "health_check",
                "--severity", "warning", "--dedupe-key", new_key,
                "--title", "Transcript archive: the nightly run has not succeeded since %s" % stamp,
                "--body", ("The laptop's nightly transcript archive last succeeded at %s and no later success has "
                           "resolved this check. Either the run did not happen (laptop off, task disabled or broken) or "
                           "it could not reach staging to resolve this - read RUNS.log in ~/.claude/transcript-archive "
                           "on the laptop. Owner: Infra Claude." % stamp),
                "--metadata", json.dumps(dict(meta, last_ok=stamp))])
    except Exception as e:  # noqa: BLE001 - the older check still stands, which is the correct alarm
        arm_problem = "never-ran check not armed (the previous one still stands): %s: %s" % (type(e).__name__,
                                                                                            str(e)[:300])
    problems = capture_adds(plan, remote, stamp, meta)     # THEN every capture add, even when the arm failed (C-42)
    if arm_problem:
        return "; ".join([arm_problem] + problems)
    if armed is None:
        kept = os.path.join(root, ".alert-state.json.unreadable-" + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(now)))
        try:
            os.replace(os.path.join(root, ".alert-state.json"), kept)   # kept for the human, never overwritten
        except OSError:
            kept = "(could not be moved aside)"
        problems.append("older never-ran checks NOT resolved - %s (kept at %s); they will fire and must be resolved by "
                        "hand" % (state_problem, kept))
        write_state(root, [new_key])
        return "; ".join(problems)
    pending = armed + [new_key]
    write_state(root, pending)
    for k in armed:                        # RESOLVE LAST
        try:
            remote(["resolve-key", k, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])
            pending.remove(k)
            write_state(root, pending)
        except Exception as e:  # noqa: BLE001 - stays in the state, retried next success; two checks meanwhile
            problems.append("older never-ran check %s not resolved: %s: %s" % (k, type(e).__name__, str(e)[:200]))
    try:
        remote(["resolve-key", FAIL_KEY, "--by", ACTOR, "--evidence", evidence(n, stamp, code)])
    except Exception as e:  # noqa: BLE001
        problems.append("failure alert not resolved: %s: %s" % (type(e).__name__, str(e)[:200]))
    problems += capture_resolves(plan, remote, root, evidence(n, stamp, code))   # the capture resolves come LAST
    return "; ".join(problems) or None


def run_once(projects, root, shared):
    try:
        return ar.run(projects, root, shared)
    except Exception as e:  # noqa: BLE001 - every attempt ends on a result, never a traceback
        return 8, "ARCHIVE RUN FAILED — unexpected %s: %s" % (type(e).__name__, str(e)[:300]), None


def nightly(projects, root, shared, remote=remote_alerts, runner=run_once, wait_s=NIGHTLY_WAIT_S, sleep=time.sleep,
            clock=time.time):
    """Returns (exit, last line, alert-leg problem or None). exit is the run's, or 10 if the run succeeded and the alert
    leg did not."""
    waited, held = 0, False
    while not take_lock(root):
        if waited >= wait_s:
            break
        sleep(30)
        waited += 30
    else:
        held = True
    try:
        if held:
            code, line, cap = runner(projects, root, shared)
        else:
            cap = None
            code, line = 9, ("ARCHIVE RUN FAILED — another run has held %s for over %d min; read its pid and stamp, "
                             "confirm no run is alive, then delete it" % (os.path.join(root, LOCK_NAME), wait_s // 60))
        n = log_line(root, "nightly", code, line)
        why = alert_leg(code, line, clock(), n, root, remote, cap)
        if why:
            log_line(root, "nightly-alert", code, "ALERT LEG FAILED: %s" % why)
    finally:
        if held:
            drop_lock(root)
    return (code if code != 0 else (10 if why else 0)), line, why


def precompact_run(projects, root, shared, runner=run_once, clock=time.time):
    last = last_success(root)
    if last is not None and clock() - last < PRECOMPACT_FLOOR_S:
        log_line(root, "precompact", "-", "SKIPPED — the last success ended %s, under %d min ago"
                 % (utc(last), PRECOMPACT_FLOOR_S // 60))
        return None
    if not take_lock(root):
        log_line(root, "precompact", "-", "SKIPPED — a run is already in progress")
        return None
    try:
        code, line, _ = runner(projects, root, shared)   # the capture record raises nothing on PreCompact (r3): its
    finally:                                              # clause is already on `line`, which goes to RUNS.log
        drop_lock(root)
    log_line(root, "precompact", code, line)
    return code, line


def precompact_hook(stdin_text, root=ROOT, spawn=None):
    """The hook itself: record that it fired (and whether it was handed a transcript path - pre-audit P7b), start the
    run in the background with no window so compaction is never held up, and return. Prints nothing; never fails the hook."""
    try:
        keys = sorted(json.loads(stdin_text or "{}").keys())
    except ValueError:
        keys = ["<unparseable stdin>"]
    try:
        log_line(root, "precompact-hook", "-", "fired; input keys: %s" % ",".join(keys))
        args = [sys.executable, "-I", os.path.abspath(__file__), "precompact-run"]
        if spawn is not None:
            spawn(args)
        else:
            subprocess.Popen(args, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                             creationflags=SPAWN_FLAGS, close_fds=True, start_new_session=(os.name != "nt"))
    except Exception as e:  # noqa: BLE001 - a hook must never block compaction; the failure is still written down
        try:
            log_line(root, "precompact-hook", "-", "COULD NOT START THE RUN: %s: %s" % (type(e).__name__, e))
        except OSError:
            pass
    return 0


def main(argv):
    try:
        sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    except (AttributeError, ValueError):
        pass
    mode = argv[1] if len(argv) > 1 else ""
    projects = os.path.join(HOME, ".claude", "projects")
    shared = os.path.join(projects, "DT-SHARED-MEMORY")
    if mode == "nightly":
        code, line, why = nightly(projects, ROOT, shared)
        print(line)
        if why:
            print("ALERT LEG FAILED — %s" % why)
        return code
    if mode == "precompact":
        return precompact_hook(sys.stdin.read())
    if mode == "precompact-run":
        precompact_run(projects, ROOT, shared)
        return 0
    if mode == "reseed-open":
        kept = reseed_open(ROOT)
        print("RESEEDED %s; every key holds a sentinel. The old file %s." % (
            os.path.join(ROOT, OPEN_NAME), ("is kept at " + kept) if kept else "was absent"))
        return 0
    print("usage: dt_archive_trigger.py nightly | precompact | precompact-run | reseed-open")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
