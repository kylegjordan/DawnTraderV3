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
"""
from __future__ import annotations

import json
import os
import re
import stat
import sys
import time

MIRROR = "/srv/token-watch-review/followup-memory-storesplit/measure"
ACCOUNT = "tokenwatch"
RECEIPT_MAX = 65536
TAG = "TW-STOPPOST"
INV_RE = re.compile(r"^[0-9a-f]{32}$")
NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)     # Linux has it; the getattr only lets the tests import elsewhere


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


def main(env=None, emit=None, mirror=MIRROR, **kw):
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
    return 0


if __name__ == "__main__":
    sys.exit(main())
