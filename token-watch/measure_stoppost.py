"""The follow-up unit's privileged ExecStopPost (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, KD-271; Langston F-1, F-3, F-4, F-6).

Runs as root (`ExecStopPost=-+...`) in the unit's own cgroup after every run, killed or not. It does not depend on
the measuring parent having survived, which is the point: it carries what systemd and the kernel say about the run.
- systemd's own verdict: $SERVICE_RESULT ("success", "oom-kill", "timeout", "exit-code", ...), $EXIT_CODE and
  $EXIT_STATUS (the main process's). Leg 1 of the grade is read from here, not from the parent (F-1).
- the cgroup's memory.peak and memory.events while the cgroup still exists. The 12-24 replay read the same files
  the same way and got them for all three arms, the memory-killed one included (F-3).
- the size of the tombstone file and its line count, a proxy for the dead set the run loaded (duplicates and bad
  lines are counted too), so a failed memory leg can be read against the backlog it carried (F-6).
- the parent's receipt (`$TOKEN_WATCH_ROOT/measure/$INVOCATION_ID.json`), copied whole if present and valid.
It writes ONE record to the review folder Langston can read (F-4), and the same record as one journal line.

ROOT READING A FOLDER ANOTHER ACCOUNT CAN WRITE. Every file under $TOKEN_WATCH_ROOT is the service account's to
change, so each one is opened through its directory with O_NOFOLLOW at every component and refused unless it is a
regular file owned by that account; the receipt is size-capped and must parse as one JSON object. The invocation id
comes from systemd's environment, never from a file, and must be 32 lower-case hex digits.
It always exits 0 and its line in the unit carries "-": a fault here is recorded, never turned into a unit failure.

★ THE CURSOR-LOST ARM (Langston ruling B, 1585694844720775261). A run that starts with no cursor reads one hour and
starts a new lineage; every further run extends it, and a repair then re-reads (restored last_bucket -> now) hours,
spending the liquidity carve once more for each. Ending the lost lineage after its FIRST run is what keeps that cost
at one hour, so this hook stops the timer itself instead of waiting for a person. Three states, never collapsed:
- LOST: receipt present, its child outcome present, both naming this invocation, and cursor_before is JSON null.
  -> stop the timer (--no-block, then read it back) and page critical with the repair steps.
- CANNOT TELL: no receipt, an unparsable one, an invocation mismatch, no outcome, no cursor_before key, or a value
  that is neither null nor a bucket. Nothing says the cursor is gone and the repair would be wrong (there is nothing
  to restore), so the timer is NOT stopped; a run that exited 0 pages a warning naming the reason (a failed run
  already pages through OnFailure=). An instrument fault is not a result (the grader's F-1 line).
- PRESENT: nothing to do.
The record is written and emitted BEFORE any of that, so a slow page cannot cost the record.
"""
from __future__ import annotations

import json
import os
import re
import stat
import subprocess
import sys
import time

# The page goes through the same minting function as the other root jobs (ops/alert_mint.py). systemd runs this file
# as a script, so sys.path[0] is the tree root and ops/ is added here; alert_mint imports only the standard library.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "ops"))
import alert_mint  # noqa: E402

MIRROR = "/srv/token-watch-review/followup-memory-storesplit/measure"
ACCOUNT = "tokenwatch"
RECEIPT_MAX = 65536
TAG = "TW-STOPPOST"
INV_RE = re.compile(r"^[0-9a-f]{32}$")
NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)     # Linux has it; the getattr only lets the tests import elsewhere
TIMER = "token-watch-followup.timer"
LOST_KEY = "token-watch-followup-cursor-lost"
UNREAD_KEY = "token-watch-followup-cursor-unread"
# The cannot-tell warning fires on the two results a healthy run produces -- the grader's leg-1 allowlist. Every
# catch-up run exits 1 (follow_up's buckets_behind fault) and so ends "exit-code": gating on "success" alone would
# silence it for the whole phase where the cursor is most in doubt (Langston item 4). A memory kill, a timeout or a
# signal pages through OnFailure= already, and its cursor question is not this arm's.
CANNOT_TELL_RESULTS = ("success", "exit-code")
READBACK_TRIES = 10
READBACK_PAUSE_S = 0.5
BUCKET_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}$")


def own_cgroup_dir():
    with open("/proc/self/cgroup", "r", encoding="ascii") as fh:
        for line in fh:
            hier, _, rest = line.rstrip("\n").partition(":")
            ctrl, _, path = rest.partition(":")
            if hier == "0" and ctrl == "":
                return "/sys/fs/cgroup" + path
    raise OSError("no cgroup-v2 line in /proc/self/cgroup")


def open_owned(root, parts, uid):
    """An fd for root/parts..., walked with O_NOFOLLOW at every component; the leaf must be a regular file of uid."""
    fd = os.open(root, os.O_RDONLY | os.O_DIRECTORY | NOFOLLOW)
    try:
        for p in parts[:-1]:
            nfd = os.open(p, os.O_RDONLY | os.O_DIRECTORY | NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = nfd
        leaf = os.open(parts[-1], os.O_RDONLY | NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
    finally:
        os.close(fd)
    st = os.fstat(leaf)
    if not stat.S_ISREG(st.st_mode) or st.st_uid != uid:
        os.close(leaf)
        raise PermissionError("not a regular file owned by %s" % ACCOUNT)
    return leaf


def count_lines(fd):
    """(bytes, newline count) of an open file, read in 1 MiB pieces."""
    n = size = 0
    while True:
        b = os.read(fd, 1 << 20)
        if not b:
            return size, n
        size += len(b)
        n += b.count(b"\n")


def read_receipt(fd):
    data = os.read(fd, RECEIPT_MAX + 1)
    if len(data) > RECEIPT_MAX:
        raise ValueError("receipt over %d bytes" % RECEIPT_MAX)
    rec = json.loads(data.decode("ascii"))
    if not isinstance(rec, dict):
        raise ValueError("receipt is not a JSON object")
    return rec


def account_uid():
    import pwd                                              # POSIX only; imported here so the tests import anywhere
    return pwd.getpwnam(ACCOUNT).pw_uid


def collect(env, cg_finder=own_cgroup_dir, uid_of=account_uid, wall=time.time):
    faults = []
    inv = env.get("INVOCATION_ID", "")
    if not INV_RE.match(inv):
        faults.append("invocation id missing or malformed")
        inv = None
    rec = {"tag": TAG, "v": 1, "invocation": inv, "written_at": round(wall(), 3),
           "service_result": env.get("SERVICE_RESULT"), "exit_code": env.get("EXIT_CODE"),
           "exit_status": env.get("EXIT_STATUS"), "memory_peak_bytes": None, "memory_events": None,
           "dead_jsonl_bytes": None, "dead_jsonl_lines": None, "receipt": None, "faults": faults}
    try:
        cg = cg_finder()
        with open(os.path.join(cg, "memory.peak"), "r", encoding="ascii") as fh:
            rec["memory_peak_bytes"] = int(fh.read().strip())
        with open(os.path.join(cg, "memory.events"), "r", encoding="ascii") as fh:
            rec["memory_events"] = {k: int(v) for k, v in (ln.split(" ", 1) for ln in fh.read().splitlines())}
    except Exception as exc:                                 # noqa: BLE001
        faults.append("cgroup: %s: %s" % (type(exc).__name__, exc))
    root = env.get("TOKEN_WATCH_ROOT")
    if not root:
        faults.append("no TOKEN_WATCH_ROOT")
        return rec
    try:
        uid = uid_of()
    except Exception as exc:                                 # noqa: BLE001
        faults.append("account: %s: %s" % (type(exc).__name__, exc))
        return rec
    try:
        fd = open_owned(root, ["dead", "dead.jsonl"], uid)
        try:
            rec["dead_jsonl_bytes"], rec["dead_jsonl_lines"] = count_lines(fd)
        finally:
            os.close(fd)
    except Exception as exc:                                 # noqa: BLE001
        faults.append("dead.jsonl: %s: %s" % (type(exc).__name__, exc))
    if inv:
        try:
            fd = open_owned(root, ["measure", inv + ".json"], uid)
            try:
                rec["receipt"] = read_receipt(fd)
            finally:
                os.close(fd)
        except FileNotFoundError:
            faults.append("receipt: absent")
        except Exception as exc:                             # noqa: BLE001
            faults.append("receipt: %s: %s" % (type(exc).__name__, exc))
    return rec


def write_mirror(rec, mirror=MIRROR, wall=time.time):
    os.makedirs(mirror, mode=0o755, exist_ok=True)
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime(wall()))
    name = "%s-%s.json" % (stamp, rec["invocation"] or "no-invocation")
    final = os.path.join(mirror, name)
    tmp = final + ".tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC | NOFOLLOW, 0o644)
    try:
        os.write(fd, (json.dumps(rec, sort_keys=True) + "\n").encode("ascii"))
        os.fsync(fd)
    finally:
        os.close(fd)
    os.replace(tmp, final)
    return final


def cursor_state(rec):
    """("lost" | "present" | "cannot-tell", reason) from this hook's own record."""
    inv = rec.get("invocation")
    if not inv:
        return "cannot-tell", "no valid invocation id, so no receipt can be matched"
    rc = rec.get("receipt")
    if not isinstance(rc, dict):
        why = [f for f in rec.get("faults") or [] if str(f).startswith("receipt")]
        return "cannot-tell", "no parent receipt (%s)" % ("; ".join(why) or "not read")
    if rc.get("invocation") != inv:
        return "cannot-tell", "the receipt names invocation %r" % (rc.get("invocation"),)
    oc = rc.get("child_outcome")
    if not isinstance(oc, dict):
        return "cannot-tell", "the receipt carries no child outcome record"
    if oc.get("invocation") != inv:
        return "cannot-tell", "the outcome record names invocation %r" % (oc.get("invocation"),)
    if "cursor_before" not in oc:
        return "cannot-tell", "the outcome record carries no cursor_before"
    cb = oc["cursor_before"]
    if cb is None:
        return "lost", "the run started with no cursor"
    if isinstance(cb, str) and BUCKET_RE.match(cb):
        return "present", cb
    return "cannot-tell", "cursor_before %r is neither null nor a bucket" % (cb,)


def stop_timer(sleep=time.sleep, tries=READBACK_TRIES, pause=READBACK_PAUSE_S):
    """(confirmed, detail). --no-block: on a manual `systemctl stop` of the service a stop job is queued, and the timer
    is ordered Before= its service (systemd.timer(5), implicit dependencies) so its stop would wait on the very job
    running this hook. The read-back needs LoadState=loaded AND ActiveState=inactive: `systemctl show` on a unit that
    does not exist answers inactive at exit 0, so a mistyped name would otherwise read as a successful stop.
    WHAT A NOT CONFIRMED MEANS (Langston item 4, design PROCEED 1585703945463140367): on a NATURAL end of the oneshot
    there is no stop job for the timer's to queue behind, so the read-back should pass; after a HAND `systemctl stop`
    of the service the timer's stop queues behind this very hook and the read-back honestly says NOT CONFIRMED. That
    arm is the fail-safe working, not a defect: the page then tells the reader to stop the timer by hand."""
    try:
        r = subprocess.run(["systemctl", "--no-block", "stop", "token-watch-followup.timer"],
                           capture_output=True, text=True, timeout=30)
    except Exception as exc:                                 # noqa: BLE001
        return False, "the stop could not run: %s: %s" % (type(exc).__name__, exc)
    if r.returncode != 0:
        return False, "systemctl stop exited %s: %s" % (r.returncode, (r.stderr or "").strip()[:300])
    props = None
    for _ in range(tries):
        try:
            r = subprocess.run(["systemctl", "show", "--property=LoadState,ActiveState", "token-watch-followup.timer"],
                               capture_output=True, text=True, timeout=30)
            props = dict(ln.split("=", 1) for ln in (r.stdout or "").splitlines() if "=" in ln)
            if r.returncode == 0 and props.get("LoadState") == "loaded" and props.get("ActiveState") == "inactive":
                return True, "read back LoadState=loaded ActiveState=inactive"
        except Exception as exc:                             # noqa: BLE001
            props = {"error": "%s: %s" % (type(exc).__name__, exc)}
        sleep(pause)
    return False, "read back %r after %d tries" % (props, tries)


def act(rec, env, mint=alert_mint.mint, sleep=time.sleep):
    """The cursor arm. Returns what it did, for the journal line; never raises."""
    state, reason = cursor_state(rec)
    out = {"state": state, "reason": reason, "timer_stopped": None, "paged": None}
    inv = rec.get("invocation")
    try:
        if state == "lost":
            out["timer_stopped"], detail = stop_timer(sleep=sleep)
            out["stop_detail"] = detail
            body = "\n".join([
                "The token-watch follow-up run %s started with NO CURSOR: it read one hour and left the backlog unread,"
                " and every further run would extend the new lineage." % inv,
                "",
                ("Timer stop CONFIRMED (%s)." % detail) if out["timer_stopped"] else
                ("⛔ Timer stop NOT CONFIRMED (%s). Stop %s by hand now." % (detail, TIMER)),
                "",
                "Repair (Langston ruling B; KD-271): (1) tell PM BEFORE the write; (2) write back the WHOLE cursor "
                "record: last_bucket = the newest bucket the last good run read, consumed_from = the old lineage's, "
                "from the before-copy of state/; (3) the re-read is (restored last_bucket -> now) in hours and the "
                "liquidity carve is spent once more per re-read hour: compute that count at repair time from the lost "
                "lineage's own cursor and publish it; (4) start the timer.",
                "",
                "⚠️ THIS STOP IS NOT DURABLE (Langston item 5): the timer is WantedBy=timers.target with Persistent=true,"
                " so the next reboot or the next install_storage.sh run starts it again, fires the missed window at "
                "once, and the new lineage extends WITHOUT a fresh page while this alert stays active. The one-hour "
                "bound holds only until then: repair before either, or stop the timer again first.",
                "Owner: Infra Claude (CC-INFRA). Source: token-watch/measure_stoppost.py (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10).",
            ])
            out["paged"] = mint(severity="critical", dedupe_key=LOST_KEY,
                                title="token-watch follow-up lost its cursor (timer %s)"
                                % ("stopped" if out["timer_stopped"] else "NOT stopped"), body=body)
        elif state == "cannot-tell" and env.get("SERVICE_RESULT") in CANNOT_TELL_RESULTS:
            body = "\n".join([
                "The token-watch follow-up run %s ended with result %s, but whether it started with a cursor cannot "
                "be read: %s." % (inv, env.get("SERVICE_RESULT"), reason),
                "",
                "The timer was NOT stopped, and the cursor repair does NOT apply: nothing here says the cursor is gone, "
                "and an instrument fault is not a result. Read state/follow_up_cursor.json by hand; only a missing "
                "cursor there makes this the cursor-lost case.",
                "Owner: Infra Claude (CC-INFRA). Source: token-watch/measure_stoppost.py (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10).",
            ])
            out["paged"] = mint(severity="warning", dedupe_key=UNREAD_KEY,
                                title="token-watch follow-up: cursor state unreadable on a healthy run", body=body)
    except Exception as exc:                                 # noqa: BLE001
        out["fault"] = "%s: %s" % (type(exc).__name__, exc)
    return out


def main(env=None, emit=None, mirror=MIRROR, mint=alert_mint.mint, sleep=time.sleep, **kw):
    env = os.environ if env is None else env
    emit = emit or (lambda line: (sys.stdout.write(line + "\n"), sys.stdout.flush()))
    try:
        rec = collect(env, **kw)
    except Exception as exc:                                 # noqa: BLE001
        rec = {"tag": TAG, "v": 1, "faults": ["collect: %s: %s" % (type(exc).__name__, exc)]}
    try:
        rec["mirror_file"] = write_mirror(rec, mirror)
    except Exception as exc:                                 # noqa: BLE001
        rec.setdefault("faults", []).append("mirror: %s: %s" % (type(exc).__name__, exc))
    try:
        emit(TAG + " " + json.dumps(rec, sort_keys=True))
    except Exception:                                        # noqa: BLE001
        pass
    try:
        did = act(rec, env, mint=mint, sleep=sleep)
        emit(TAG + "-CURSOR " + json.dumps(did, sort_keys=True))
    except Exception:                                        # noqa: BLE001
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
