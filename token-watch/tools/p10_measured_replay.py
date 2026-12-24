#!/usr/bin/env python3
"""P10 measured replay: the follow-up's real startup, run against a sealed copy of its real inputs.

Langston ruling (ii), Discord 1585249807642001419 (2026-12-23): take the measured replay and drop the
synthetic rehearsal. This file replaces p10_rehearsal_driver.py and p10_rehearsal_fixture.py. No account
is created: each arm runs as the follow-up's own service user, with the live store and its credentials
made inaccessible and only that arm writable.

WHAT THIS CREATES ON STAGING, and what it does not (Langston condition 1, 1585273611906842696): no account,
group, key or other identity, and nothing that outlives teardown. Created, all removed by teardown and
measured by the census: the root-owned replay tree (a sealed cut of the live inputs, two source trees,
three private arm copies), the anchor unit and its slice, one transient unit per arm, and a deadman timer.
Receipts go to the custody directory under /root.

Run as root on staging. Every command prints one JSON object per line and exits 0 done, 2 refused.
  census                 our footprint (replay tree, custody, units, processes) and the live store's
                         file names. Read-only.
  setup --now UTC        check the pins and the installed MemoryMax, select the startup inputs with the
                         production selectors, show arm B's cut is the bulk of the whole-file reads,
                         copy one coherent sealed cut inside a whole-cut census, build three private
                         arms with their manifests, start the anchor slice, arm the deadman timer.
  verify --arm X         every arm file against its manifest (size and SHA-256). Refuses on the first miss.
  refusal-control        flips one byte of one arm-a input, shows verify refusing it, restores, re-verifies.
  run --arm X            one transient unit, capped at the follow-up unit's installed MemoryMax (read
                         from systemd at setup and again before the arm), running the reviewed runner.
                         The live cut census (every input the manifest names, and all of dead/) is
                         taken before and after the arm; anything but an in-place .jsonl append makes
                         the arm UNGRADED, refuses, and stops every later arm (KD-261).
  teardown               stops our units, removes the replay tree, and proves absence beside a
                         known-present control for every lookup. Runs on its own from any state, and
                         the deadman timer runs it DEADMAN_S after setup unless it ran first.
  --dry-run              (before the command) prints every mutation instead of making it. setup and
                         teardown take a census before and after and refuse if our footprint changed.

PRE-REGISTERED, written before any run (Langston condition 2):
  The deciding counter is the delta of memory.events oom_kill on the replay slice across one arm.
  memory.events is hierarchical, so a kill is still counted after the arm's own cgroup is gone.
  Supporting evidence: the memory.stat workingset_refault_anon and pgmajfault deltas on the same slice,
  and the startup marks the runner's sampler recorded with its cgroup counters at each mark.
  Never an end-of-run gauge.
    A  installed code, full inputs              expect oom_kill delta >= 1. The harm reproduced: the
                                                positive control.
    B  installed code, last_seen 1 entry in 10  if last_seen's size is what kills: oom_kill delta 0, all 15
                                                marks, exit 0. A kill here says the size of last_seen alone is
                                                not the cause. load_state stays a hypothesis until A and B
                                                separate (condition 2).
    C  candidate store.py, full inputs          the install arm: oom_kill delta 0, all 15 marks, exit 0.
  The runner exits 0 only when its own receipt holds all 15 marks and a clean sampler stop. Its receipt
  does not require a periodic sample, so a B or C run with fewer than 2 periodic samples is UNGRADED,
  never a pass (Langston 1585257319397068861 point 1).
  NOT RE-READ: that memory.stat's refault and major-fault counters keep a removed child's share on this
  kernel. The deciding counter, oom_kill, is in memory.events, which is hierarchical here (no
  memory_localevents on the cgroup2 mount).
  The cap is the follow-up unit's installed MemoryMax, read from systemd, never a chosen number: setup
  and every run refuse unless it is MEMORY_MAX (536870912, 512 MiB), the figure the runner also
  requires of its own cgroup (Langston condition 4).
  Arm B is a real arm only if last_seen is the bulk of what the runner reads whole (Langston condition 3).
  The ONE denominator that refuses is the selected state .json the runner loads through load_state
  (store.py:1320): setup refuses when last_seen's share of those is below BULK_SHARE. The whole state
  directory's bytes are recorded beside it for the reader and decide nothing. Measured 2026-12-23 (sizes
  only): last_seen 84,766,811 B against 17,749 B of other selected state .json, share 0.999791; against
  the 306,929,267 B directory it would be 0.276, which is why the directory is not the gate. The
  state directory's other large files are the spend journal (180,094,242 B; the budget fold reads it a
  line at a time from its cursor) and promote.json (40,034,239 B; promote.run, after the provider calls
  this runner stops before). dead.jsonl (449,776,728 B) is streamed into the packed dead set, not loaded.
  If A does not kill, the run establishes nothing about B or C, and the verdict says so: B and C refuse to
  start until A's receipt exists, and they are UNGRADED unless A's verdict is PASS. Each receipt names the
  A receipt that established the kill (Langston condition 2, 1585268729636196373).
  Because memory.events is hierarchical, every run records the slice's members (child cgroups, their pids
  and their own oom_kill) at both reads. Before the run the anchor must be the only member; after it, the
  anchor (same pids, own oom_kill unmoved) and this arm's unit with no process left. Anything else makes the
  arm UNGRADED and the command exit 2 (Langston condition 1). A member that joined and left strictly between
  the two reads is not seen; the slice name is used by this tool only. The member read is also one level
  deep: cgroup.procs is per-cgroup, so a process in a grandchild cgroup of the arm unit or of the anchor is
  invisible to the no-process-left and anchor-pids checks. These units carry no Delegate=, so systemd
  creates none; attribution is unaffected, memory.events being hierarchical.
  What the self-test reaches, and what it does not: the verdict is a pure function, grade(), and every
  branch of it is tested (A PASS and VOID; B complete and killed; C PASS and FAIL; too few samples; arm A
  not PASS forcing B and C UNGRADED; a membership fault; a repeated stage not counting twice), as is
  read_marks, the parser that turns the runner's startup.jsonl into those marks (complete, torn last row,
  periodic samples, refused, missing file). live_running() is tested on unit states. cmd_run's two
  pre-run gates (no arm unit running; the deadman timer armed and no teardown in flight) are driven
  THROUGH cmd_run on systemd output recorded from real transient units (p10_systemd_recorded.json), with
  only systemctl faked; this is the gate the 2026-12-23 18:15Z slot refused every run on. The unit-name
  check is driven too (8 hex passes, 6 hex refuses), and arms b and c are driven to arm A's receipt check.
  The dry path is driven on a fake cgroup tree: slice members, the anchor's swap cap, slice_counters and the
  dry print. NOT reached by any test: the systemd-run call itself, the counter reads after it, the
  ExecStopPost capture under systemd (its Python is run and parsed on the kernel, not through systemd's
  Exec parser) and the receipt write; those run for the first time in a slot, and their receipts are the
  record.
  Swap and the off-staging host (Langston 1585383412603289691, 1585384380027895809): the live unit leaves
  MemorySwapMax=infinity and is swapless only because staging has no swap, so every arm and the anchor set
  MemorySwapMax=0 and read it back from their own cgroups (the anchor before each run, each arm through its
  ExecStopPost file); a run without that proof is UNGRADED. Setup refuses below 12 GiB free and unless the
  running launcher equals the CUSTODY copy the deadman runs. A CUSTODY/host.json, refused on any host with a
  tokenwatch account, labels a SYNTHETIC store, names an existing no-login non-root account for the arms,
  and names the paths the census records before and after.
  The cut is not quiescent: births, due and state keep growing while the follow-up is down (Langston
  condition 2). So setup takes a size, mtime and inode census of every selected input and every dead/
  file immediately before and after the whole copy. A state .json or anything in dead/ that moved, or
  a .jsonl that shrank or was replaced, redoes the whole cut (three tries, then refuse). A .jsonl outside
  dead/ may only have grown, and its copied prefix is re-hashed by copy_coherent. Both censuses, the
  grown files and dead_frozen go in the setup receipt.
  Teardown does not rest on the last line of anything that can be killed (Langston condition 5): an arm
  that is oom-killed by design dies inside its own unit, while the launcher waits outside the slice and
  ignores SIGHUP, so a dropped session does not stop it reading the counters; each arm unit is
  --collect'ed and capped at RuntimeMaxSec; and the deadman timer runs teardown even if this session
  never returns. Setup also ignores SIGHUP from its first line, so a dropped session cannot stop it
  part-way through the copy and arm builds, before the deadman is armed; the deadman is armed last, once
  setup has nothing left to do, so it can never race a running setup. Residual: a hard kill of setup
  (SIGKILL, or a reboot) before the deadman is armed still leaves the root-owned replay tree; nothing
  removes it, and it is caught only by the census and by the next setup's refusal to start over an
  existing tree, which then needs a teardown by hand.
  The clock (Langston, 1585297107676565606): run is allowed only at minutes :15-:39, and the deadman fires
  DEADMAN_S after setup, before the next :15. So setup, refusal-control and arms A, B and C, in that order,
  all start inside ONE :15-:40 window, or the arm not yet started goes unrun. Budget from an hh:15 setup,
  worst case per arm: setup copies about 4.2 GB (the 1,060,817,417 B selection into the seal and three
  arms; arm B smaller) and hashes it; a 1 GiB copy of non-live data on this disk took 3.7 s (2026-12-23),
  so setup is about a minute, not measured on the real cut until the slot. Each arm is capped at
  RuntimeMaxSec=600, so even if A and B each run the full cap, C starts by about hh:37. The live follow-up
  is oom-killed 18 s after it starts (six runs 09:00-14:01Z 2026-12-23, 18-19 s each), so arm A should
  take well under a minute. If setup has not finished by hh:19, teardown and report rather than start.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import pwd
import re
import shutil
import signal
import subprocess
import sys
from datetime import datetime, timezone

REPLAY = Path("/var/lib/token-watch-p10-replay")   # replay_followup_startup.py refuses any other root
LIVE = Path("/var/lib/token-watch")
INSTALLED = Path("/opt/token-watch")
CUSTODY = Path("/root/ic_p10m")                    # pinned tool copies in, counter receipts out
USER = "tokenwatch"                                 # the follow-up unit's User= and Group= (HOST may name another)
HOST_FILE = CUSTODY / "host.json"                   # absent on the live host; see load_host
SLICE = "system-tw10replay.slice"
ANCHOR = "token-watch-p10-replay-anchor.service"
UNIT_PREFIX = "token-watch-p10-replay-"
MEMORY_MAX = 512 * 1024 * 1024                      # the follow-up unit's MemoryMax=512M; the runner checks it
# The live unit leaves MemorySwapMax=infinity and is swapless only because staging has no swap. Every unit
# here sets 0 and reads it back from its own cgroup, so the kill is the cap on any host (Langston
# 1585383412603289691 condition 1, 1585384380027895809).
DISK_FLOOR = 12 << 30            # setup refuses below this free, whatever the copy needs (condition 3)
STOPPOST = "stoppost.txt"        # each arm's own cgroup files, written by its ExecStopPost before reap
STOPPOST_FILES = ("memory.swap.max", "memory.max", "memory.peak", "memory.events", "memory.swap.events")
# Passed through systemd's Exec parser, so it holds no double quote, dollar, percent or backslash.
STOPPOST_PY = ("import os,sys;c='/sys/fs/cgroup'+open('/proc/self/cgroup').read().split(':',2)[2].strip();"
               "open(sys.argv[1],'w').write(''.join('== '+f+chr(10)+(open(c+'/'+f).read() if os.path.exists(c+'/'+f)"
               " else 'MISSING'+chr(10)) for f in sys.argv[2:]))")
KEEP_EVERY = 10
BULK_SHARE = 0.5                 # last_seen's minimum share of the runner's whole-file state reads (condition 3)
DEADMAN = UNIT_PREFIX + "deadman"
DEADMAN_S = 3300                 # setup + three arms of at most RuntimeMaxSec=600 each, with margin
FOLLOWUP_UNIT = "token-watch-followup.service"
LIVE_UNITS = (FOLLOWUP_UNIT, "token-watch-summary.service")
# Both live units are Type=oneshot: a running one reads "activating" (then "deactivating"), never "active".
RUNNING_STATES = ("active", "activating", "deactivating", "reloading")
RUNNER = "tools/replay_followup_startup.py"
SAMPLER = "tools/measure_followup_memory.py"
CANDIDATE = "store.candidate.py"
PINS = {  # SHA-256 of the file bytes
    ("installed", "store.py"): "caafad7a479115d302693512ea495d2d4648ad5fa4e44d08ea7cb31a5ea8d49a",      # blob 112998b3, rollback
    ("installed", "follow_up.py"): "ddcb59be6b521a01680d1e3e4d9ba0e92d85cfcfc5c517ea874c20c0f4c94a03",  # = 136e8c093
    ("custody", RUNNER): "a83646c2f075126fd1877ed8114a59a5a85bb14467c0cb36bf2be598ebc6f744",           # 136e8c093
    ("custody", SAMPLER): "90efce796a2b7ca7cfa6dfab2d3278cf7b3bf07079b1df6ca1de49aaca977519",          # 136e8c093
    ("custody", CANDIDATE): "45c995f931b445a4772e8a5225f7007000bb3a1d09a630ee5ca109ad3a361213",        # blob 5dda3764, 376b92054
}
ARMS = {"a": ("installed", False), "b": ("installed", True), "c": ("candidate", False)}
# The one shape of an arm unit: cmd_run builds it as UNIT_PREFIX + arm + "-" + 8 hex digits + ".service".
ARM_UNIT = re.compile(r"^%s[%s]-[0-9a-f]{8}\.service$" % (re.escape(UNIT_PREFIX), "".join(sorted(ARMS))))
STARTUP_MARKS = 15
MIN_SAMPLES = 2   # the sampler's first periodic row lands at +0.5 s; a run too fast to sample is not graded
LIVE_DENY = ("/var/lib/token-watch", "/etc/token-watch")
STAT_KEYS = ("workingset_refault_anon", "pgmajfault")
STATE_ORDER = ("budget", "inclusion", "closed_months", "journal_cursors", "follow_up_cursor")
SELECT = r'''
import json, os, sys
from datetime import datetime
from pathlib import Path
sys.path.insert(0, sys.argv[1])
import follow_up, store
now = datetime.fromisoformat(sys.argv[2])
root = Path(os.environ["TOKEN_WATCH_ROOT"])
exp = {"state/last_seen.json", "dead/dead.jsonl"}
exp |= {f"state/{n}.json" for n in ("budget", "inclusion", "closed_months", "journal_cursors", "follow_up_cursor")}
journals = [follow_up.budget.journal_path(now)]
journals.extend(f"{store.STATE_DIR}/{store.JOURNAL_PREFIX}{m}{store.JOURNAL_SUFFIX}" for m in store.closed_journal_months(now))
buckets = [store.due_path(h) for h in follow_up._buckets_to_read(now)]
exp.update(Path(p).relative_to(root).as_posix() for p in journals + buckets)
print(json.dumps(sorted(exp)))
'''  # the same expressions as replay_followup_startup.validate_manifest, so the runner re-derives this set
DRY = False


def say(event, **fields):
    print(json.dumps({"event": event, **fields}, sort_keys=True, default=str), flush=True)


def refuse(reason):
    say("refused", reason=reason)
    sys.exit(2)


def act(desc, fn, *args, **kwargs):
    if DRY:
        say("dry", action=desc)
        return None
    return fn(*args, **kwargs)


def sh(*cmd, check=True):
    if not os.path.isabs(cmd[0]):
        refuse("%s is not an absolute path" % cmd[0])
    try:
        p = subprocess.run(cmd, capture_output=True, text=True)
    except OSError as exc:
        refuse("%s could not run: %s" % (cmd[0], exc))
    if check and p.returncode:
        refuse("%s exited %d: %s" % (cmd[0], p.returncode, p.stderr.strip()[:300]))
    return p


def sha_file(path, drop=True):
    h, n = hashlib.sha256(), 0
    with open(path, "rb") as fh:
        while chunk := fh.read(1 << 20):
            h.update(chunk)
            n += len(chunk)
        if drop:
            os.posix_fadvise(fh.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)
    return n, h.hexdigest()


def settle(fo, fi=None):
    """Write the copy out and drop both from the page cache, so every arm starts equally cold."""
    fo.flush()
    os.fdatasync(fo.fileno())
    os.posix_fadvise(fo.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)
    if fi is not None:
        os.posix_fadvise(fi.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)


def tokenwatch():
    rec = pwd.getpwnam(USER)
    return rec.pw_uid, rec.pw_gid


def load_host(path):
    """The test-host setting (Langston 1585384380027895809 Q2; 1585383412603289691 condition 3). Absent: the
    live host, its store, its service user, the review mirror watched. Present: only on a host with NO
    tokenwatch account, so a copy left on staging refuses instead of labelling live data SYNTHETIC. It names
    an existing non-root, no-login account for the arms and the paths the census watches. It sits in CUSTODY,
    which is root's and inside the census footprint."""
    if not path.exists():
        return {"store": "LIVE", "user": "tokenwatch", "watch": ["/srv/token-watch-review"]}
    try:
        host = json.loads(path.read_text())
    except (OSError, ValueError) as exc:
        refuse("%s is unreadable: %s" % (path, exc))
    if (not isinstance(host, dict) or set(host) != {"store", "user", "watch"} or host["store"] != "SYNTHETIC"
            or not isinstance(host["user"], str) or not isinstance(host["watch"], list)
            or not all(isinstance(w, str) and w.startswith("/") for w in host["watch"])):
        refuse("%s must be exactly {store: SYNTHETIC, user: <name>, watch: [absolute paths]}" % path)
    try:
        pwd.getpwnam("tokenwatch")
    except KeyError:
        pass
    else:
        refuse("%s is present on a host that has a tokenwatch account: a test-host setting on a live host" % path)
    try:
        rec = pwd.getpwnam(host["user"])
    except KeyError:
        refuse("%s names no existing account: %r" % (path, host["user"]))
    if rec.pw_uid == 0 or rec.pw_shell not in ("/usr/sbin/nologin", "/sbin/nologin", "/bin/false", "/usr/bin/false"):
        refuse("%s names %s, which is root or has a login shell" % (path, host["user"]))
    return host


HOST = load_host(HOST_FILE)
USER = HOST["user"]


def tool_sha256():
    return sha_file(Path(os.path.abspath(__file__)), drop=False)[1]


def tool_pin_refusal(running, custody_copy):
    """The deadman runs CUSTODY's copy; the run is this file. They must be the same bytes, or the teardown
    that ends the pass is code nobody reviewed with it (Langston condition 2: pin the thing under test)."""
    if not custody_copy.is_file():
        return "%s is missing: the deadman would have no launcher to run" % custody_copy
    got = sha_file(custody_copy, drop=False)[1]
    return None if got == running else "%s is %s, the running launcher is %s" % (custody_copy, got, running)


def disk_refusal(free, need):
    floor = max(need, DISK_FLOOR)
    return None if free >= floor else "not enough free disk: %d free, need %d (copy %d, floor %d)" % (
        free, floor, need, DISK_FLOOR)


# ---------- census ----------

def our_units():
    out = sh("/usr/bin/systemctl", "list-units", "--all", "--plain", "--no-legend", "--full",
             UNIT_PREFIX + "*", SLICE, check=False).stdout
    return sorted(line.split()[0] for line in out.splitlines() if line.strip())


def replay_procs():
    return sh("/usr/bin/pgrep", "-a", "-f", "replay_followup_startup", check=False).stdout.strip().splitlines()


def tree(root):
    if not root.exists():
        return None
    out = {}
    for base, _dirs, files in os.walk(root):
        for name in files:
            p = Path(base) / name
            st = p.lstat()
            out[str(p.relative_to(root))] = [st.st_size, st.st_uid, oct(st.st_mode & 0o7777)]
    return out


def watched(paths):
    """Files and bytes under each watched path, or None if absent. Recorded before and after, never part of
    the footprint: a mirror there may legitimately change while we run (condition 3)."""
    out = {}
    for w in paths:
        if not os.path.exists(w):
            out[w] = None
            continue
        n = total = 0
        for base, _dirs, files in os.walk(w):
            for name in files:
                n += 1
                total += os.lstat(os.path.join(base, name)).st_size
        out[w] = [n, total]
    return out


def census():
    live = {d: sorted(os.listdir(LIVE / d)) for d in ("state", "dead")}
    live["due_files"] = len(os.listdir(LIVE / "due"))
    return {"replay": tree(REPLAY), "custody": tree(CUSTODY), "units": our_units(),
            "procs": replay_procs(), "live": live, "watched": watched(HOST["watch"])}


def footprint(c):
    return {k: c[k] for k in ("replay", "custody", "units", "procs")}


def summarise(c):
    fp = json.dumps(footprint(c), sort_keys=True).encode()
    return {"replay_files": None if c["replay"] is None else len(c["replay"]),
            "custody_files": None if c["custody"] is None else len(c["custody"]),
            "units": c["units"], "procs": c["procs"], "footprint_sha256": hashlib.sha256(fp).hexdigest(),
            "live_state_names": len(c["live"]["state"]), "live_due_files": c["live"]["due_files"],
            "watched": c.get("watched"), "store": HOST["store"]}


def compare_census(before, after):
    """Our footprint must be identical; live-store name changes are printed, never ours to explain away."""
    if footprint(before) != footprint(after):
        refuse("dry-run changed our footprint: %s" % json.dumps(
            {k: [before[k], after[k]] for k in footprint(before) if before[k] != after[k]})[:600])
    changed = {d: sorted(set(before["live"][d]) ^ set(after["live"][d])) for d in ("state", "dead")}
    say("census-unchanged", before=summarise(before), after=summarise(after), live_name_changes=changed,
        live_due_files=[before["live"]["due_files"], after["live"]["due_files"]])


# ---------- pins and selection ----------

def check_pins():
    for (where, rel), pin in PINS.items():
        path = (INSTALLED if where == "installed" else CUSTODY / "src") / rel
        if not path.is_file() or sha_file(path, drop=False)[1] != pin:
            refuse("%s %s does not match its pin" % (where, rel))
    say("pins", checked=len(PINS))


def select_inputs(now_iso, root=LIVE):
    """The runner's own selectors, run as the service user with no write access needed: store and
    follow_up do nothing at import (store.ensure_dirs is only called, never run at import)."""
    p = sh("/usr/sbin/runuser", "-u", USER, "--", "/usr/bin/env", "-i", "TOKEN_WATCH_ROOT=%s" % root, "PATH=/usr/bin:/bin",
           "/usr/bin/python3", "-B", "-E", "-s", "-c", SELECT, str(INSTALLED), now_iso)
    rels = json.loads(p.stdout)
    for rel in rels:
        if not re.fullmatch(r"(state|dead|due)/[A-Za-z0-9_.:+-]+", rel):
            refuse("unexpected selected input %r" % rel)
    return rels


def prefix_sha(path, n):
    h, left = hashlib.sha256(), n
    with open(path, "rb") as fh:
        while left and (chunk := fh.read(min(1 << 20, left))):
            h.update(chunk)
            left -= len(chunk)
        os.posix_fadvise(fh.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)
    return h.hexdigest() if left == 0 else None


def installed_memory_max():
    """The follow-up unit's MemoryMax as systemd reports it (unit file plus drop-ins). Refuses unless it is
    MEMORY_MAX: the replay's cap must be the installed one, not a number chosen here (condition 4)."""
    got = sh("/usr/bin/systemctl", "show", "-p", "MemoryMax", "--value", FOLLOWUP_UNIT, check=False).stdout.strip()
    if got != str(MEMORY_MAX):
        refuse("%s MemoryMax is %r, not %d: the replay cap must be the installed one" % (FOLLOWUP_UNIT, got, MEMORY_MAX))
    return int(got)


def bulk_share(present, state_sizes):
    """last_seen's share of the state .json files the runner loads whole, and of the whole state directory."""
    whole = {r: n for r, n in present.items() if r.startswith("state/") and r.endswith(".json")}
    ls = whole.get("state/last_seen.json", 0)
    total = sum(whole.values())
    return {"last_seen": ls, "whole_file_reads": total, "other_whole_file_reads": total - ls,
            "share": round(ls / total, 6) if total else 0.0, "state_dir_bytes": sum(state_sizes.values()),
            "largest_state_files": sorted(state_sizes.items(), key=lambda kv: -kv[1])[:4]}


def cut_census(root, rels):
    """[size, mtime_ns, inode] for every selected input and every file in dead/, read from root."""
    out = {}
    names = set(rels) | {"dead/" + p.name for p in (root / "dead").iterdir() if p.is_file()}
    for rel in sorted(names):
        try:
            st = os.lstat(root / rel)
        except FileNotFoundError:
            continue
        out[rel] = [st.st_size, st.st_mtime_ns, st.st_ino]
    return out


def cut_moved(pre, post):
    """What moved between the two censuses, and which .jsonl only grew. Growth is allowed only for a .jsonl
    outside dead/ that kept its inode; anything else that differs, vanished or (in dead/) appeared moved."""
    moved, grown = [], []
    for rel, (size, mtime, ino) in pre.items():
        now = post.get(rel)
        if now is None:
            moved.append(rel + " vanished")
        elif now == [size, mtime, ino]:
            continue
        elif rel.endswith(".jsonl") and not rel.startswith("dead/") and now[2] == ino and now[0] >= size:
            grown.append(rel)
        else:
            moved.append(rel)
    moved += [rel + " appeared" for rel in post if rel not in pre and rel.startswith("dead/")]
    return sorted(moved), sorted(grown)


def seal_cut(order, seal, cut, gid):
    """Copy every input into seal/ inside a whole-cut census, redoing the whole cut if anything moved
    (condition 2). Fills seal and cut; returns the .jsonl copied as a prefix of a growing file."""
    moved = []
    for attempt in range(1, 4):
        pre = cut_census(LIVE, order)
        prefixes = []
        for rel in order:   # state .json first, so a budget offset never points past its journal's copy
            n, digest, prefix = copy_coherent(LIVE / rel, REPLAY / "seal" / rel)
            seal[rel] = {"bytes": n, "sha256": digest}
            os.chown(REPLAY / "seal" / rel, 0, gid)
            os.chmod(REPLAY / "seal" / rel, 0o640)
            if prefix:
                prefixes.append(rel)
        post = cut_census(LIVE, order)
        moved, grown = cut_moved(pre, post)
        say("cut-census", attempt=attempt, moved=moved, grown=grown,
            dead_frozen=not any(r.startswith("dead/") for r in moved))
        if not moved:
            cut.update(pre=pre, post=post, grown=grown, attempts=attempt,
                       dead_frozen=all(pre[r] == post.get(r) for r in pre if r.startswith("dead/")))
            return prefixes
        for rel in order:
            (REPLAY / "seal" / rel).unlink(missing_ok=True)
            seal[rel] = None
    refuse("the live inputs kept moving across three whole-cut copies: %s" % moved[:5])


def copy_coherent(src, dst):
    """One coherent copy of a live file. A .json state file must not change during the copy. An
    append-only .jsonl may grow: then exactly the bytes present at the first stat are copied, which must
    end on a whole line. Size and mtime alone cannot show a same-size rewrite inside one timestamp tick
    (measured by the self-test), so the source's first n bytes are read again and must hash the same."""
    for _attempt in range(3):
        st0 = os.stat(src)
        h, n = hashlib.sha256(), 0
        with open(src, "rb") as fi, open(dst, "xb") as fo:
            left = st0.st_size
            while left and (chunk := fi.read(min(1 << 20, left))):
                fo.write(chunk)
                h.update(chunk)
                n += len(chunk)
                left -= len(chunk)
                last = chunk[-1:]
            settle(fo, fi)
        st1 = os.stat(src)
        same_file = (n == st0.st_size and st1.st_ino == st0.st_ino
                     and prefix_sha(src, n) == h.hexdigest())
        if same_file and (st1.st_size, st1.st_mtime_ns) == (st0.st_size, st0.st_mtime_ns):
            return n, h.hexdigest(), False
        if same_file and src.suffix == ".jsonl" and st1.st_size > st0.st_size and (n == 0 or last == b"\n"):
            return n, h.hexdigest(), True
        os.unlink(dst)
    refuse("%s kept changing during the copy" % src)


def keep_one_in(src, dst, every):
    """Stream last_seen.json and keep entries 1, 1+every, 1+2*every ... without loading the file.
    Memory stays near one read chunk; the file is never parsed whole."""
    dec = json.JSONDecoder()
    state = {"buf": "", "pos": 0}
    rows_in = rows_out = 0
    with open(src, encoding="utf-8") as fi, open(dst, "x", encoding="utf-8") as fo:
        def fill():
            chunk = fi.read(1 << 20)
            state["buf"] = state["buf"][state["pos"]:] + chunk
            state["pos"] = 0
            if len(state["buf"]) > 64 << 20:
                refuse("a last_seen entry is larger than 64 MiB")
            return bool(chunk)

        def peek():
            while True:
                buf, pos = state["buf"], state["pos"]
                while pos < len(buf) and buf[pos] in " \t\r\n":
                    pos += 1
                state["pos"] = pos
                if pos < len(buf):
                    return buf[pos]
                if not fill():
                    return ""

        def take(kind):
            peek()
            while True:
                try:
                    value, end = dec.raw_decode(state["buf"], state["pos"])
                except json.JSONDecodeError:
                    if not fill():
                        refuse("last_seen ended inside a value")
                    continue
                if not isinstance(value, kind):
                    refuse("last_seen holds an unexpected %s" % type(value).__name__)
                state["pos"] = end
                return value

        def expect(ch):
            if peek() != ch:
                refuse("last_seen: expected %r" % ch)
            state["pos"] += 1

        expect("{")
        fo.write("{")
        if peek() == "}":
            refuse("last_seen is empty")
        while True:
            key = take(str)
            expect(":")
            value = take(dict)
            if rows_in % every == 0:
                fo.write((", " if rows_out else "") + json.dumps(key) + ": " + json.dumps(value))
                rows_out += 1
            rows_in += 1
            nxt = peek()
            state["pos"] += 1
            if nxt == "}":
                break
            if nxt != ",":
                refuse("last_seen: unexpected %r after an entry" % nxt)
        if peek() != "":
            refuse("last_seen has trailing content")
        fo.write("}")
        settle(fo, fi)
    n, digest = sha_file(dst)
    return n, digest, rows_in, rows_out


# ---------- setup ----------

def parse_now(text):
    now = datetime.fromisoformat(text)
    if now.utcoffset() is None:
        refuse("--now needs an offset")
    now = now.astimezone(timezone.utc)
    if now.isoformat() != text:
        refuse("--now must be written as %s" % now.isoformat())
    age = (datetime.now(timezone.utc) - now).total_seconds()
    if not 0 <= age <= 600:
        refuse("--now must be within the last ten minutes (age %d s)" % age)
    return text


def guard_window():
    minute = datetime.now(timezone.utc).minute
    if not 15 <= minute < 40:
        refuse("run only between :15 and :40, clear of the follow-up (:00-:05) and summary (:12) runs")
    running = live_running(lambda u: sh("/usr/bin/systemctl", "is-active", u, check=False).stdout.strip())
    if running:
        refuse("a live token-watch unit is running: %s" % running)


def live_running(state_of):
    """The live units in a running state. A post-boot catch-up (Persistent=true) can fire at any minute,
    so this, not the clock window, is the guard then; a oneshot never reads "active" while it runs."""
    return ["%s=%s" % (u, s) for u, s in ((u, state_of(u)) for u in LIVE_UNITS) if s in RUNNING_STATES]


def busy_arms(units, state_of):
    """Arm units (ARM_UNIT, a positive match) in a running state. Langston 1585364183124410420 (b): the
    exclusion list this replaces refused every run once setup armed the deadman timer (measured in the
    2026-12-23 18:15Z slot: 'another arm is running: [...deadman.timer]'), and any further unit in this
    namespace would have re-blocked it the same way. our_units() itself stays whole: setup, census,
    receipts and teardown need the deadman in it (condition (a))."""
    return [u for u in units if ARM_UNIT.match(u) and state_of(u) in RUNNING_STATES]


def deadman_unready(state_of):
    """Why a run may not start on the deadman's account, or None. Condition (c): the run rides on the
    deadman (condition 5), so its timer must be armed ("active" while it waits). And its service running
    means a teardown is in flight, removing the replay tree, so a run must refuse then too."""
    timer, service = state_of(DEADMAN + ".timer"), state_of(DEADMAN + ".service")
    if timer != "active":
        return "the deadman timer is not armed (%s.timer is %r)" % (DEADMAN, timer)
    if service in RUNNING_STATES:
        return "a teardown is in flight (%s.service is %r)" % (DEADMAN, service)
    return None


def unit_state(u):
    return sh("/usr/bin/systemctl", "is-active", u, check=False).stdout.strip()


def build_src(code):
    dst = REPLAY / ("src-" + code)
    shutil.copytree(INSTALLED, dst, ignore=shutil.ignore_patterns("__pycache__", "INSTALLED*"))
    for rel in (RUNNER, SAMPLER):
        shutil.copyfile(CUSTODY / "src" / rel, dst / rel)
    if code == "candidate":
        shutil.copyfile(CUSTODY / "src" / CANDIDATE, dst / "store.py")
    for base, dirs, files in os.walk(dst):
        os.chmod(base, 0o755)
        for name in files:
            os.chmod(Path(base) / name, 0o644)
    want = {"store.py": PINS[("custody", CANDIDATE)] if code == "candidate" else PINS[("installed", "store.py")],
            "follow_up.py": PINS[("installed", "follow_up.py")],
            RUNNER: PINS[("custody", RUNNER)], SAMPLER: PINS[("custody", SAMPLER)]}
    for rel, pin in want.items():
        if sha_file(dst / rel, drop=False)[1] != pin:
            refuse("src-%s %s does not match its pin" % (code, rel))


def build_arm(arm, now_iso, seal):
    code, cut = ARMS[arm]
    uid, gid = tokenwatch()
    base = REPLAY / ("arm-" + arm)
    os.mkdir(base, 0o700)
    for d in ("state", "dead", "due"):
        os.mkdir(base / d, 0o700)
    files, rows = {}, None
    for rel, rec in seal.items():
        if rec is None:
            files[rel] = None
            continue
        if cut and rel == "state/last_seen.json":
            n, digest, rows_in, rows_out = keep_one_in(REPLAY / "seal" / rel, base / rel, KEEP_EVERY)
            rows = {"rows_in": rows_in, "rows_out": rows_out}
        else:
            with open(REPLAY / "seal" / rel, "rb") as fi, open(base / rel, "xb") as fo:
                shutil.copyfileobj(fi, fo, 1 << 20)
                settle(fo, fi)
            n, digest = rec["bytes"], rec["sha256"]
        files[rel] = {"bytes": n, "sha256": digest}
    for p in [base, *(base / d for d in ("state", "dead", "due"))]:
        os.chown(p, uid, gid)
    for rel, rec in files.items():
        if rec is not None:
            os.chown(base / rel, uid, gid)
            os.chmod(base / rel, 0o600)
    blob = json.dumps({"utc": now_iso, "files": files}, sort_keys=True).encode()
    if len(blob) > 65536:
        refuse("arm %s manifest is %d bytes; the runner reads at most 65536" % (arm, len(blob)))
    manifest = REPLAY / ("arm-%s.manifest.json" % arm)
    with open(manifest, "xb") as fh:
        fh.write(blob)
    os.chmod(manifest, 0o644)
    say("arm-built", arm=arm, code=code, files=sum(r is not None for r in files.values()),
        bytes=sum(r["bytes"] for r in files.values() if r), manifest_sha256=hashlib.sha256(blob).hexdigest(),
        last_seen_cut=rows)
    return hashlib.sha256(blob).hexdigest()


def cmd_setup(a):
    signal.signal(signal.SIGHUP, signal.SIG_IGN)   # a dropped session must not leave a half-built tree (condition 5)
    if os.geteuid() != 0:
        refuse("run as root")
    before = census()
    if REPLAY.exists():
        refuse("the replay root already exists: %s" % REPLAY)
    if our_units():
        refuse("replay units are already loaded: %s" % our_units())
    now_iso = parse_now(a.now)
    if not DRY:
        guard_window()
    tool = tool_sha256()
    pin = tool_pin_refusal(tool, CUSTODY / "p10_measured_replay.py")
    if pin:
        refuse(pin)
    say("host", tool_sha256=tool, store=HOST["store"], user=USER, slice=SLICE, watch=HOST["watch"])
    check_pins()
    memory_max = installed_memory_max()
    rels = select_inputs(now_iso)
    present = {rel: (LIVE / rel).stat().st_size for rel in rels if (LIVE / rel).is_file()}
    for rel in rels:
        if (LIVE / rel).is_symlink() or ((LIVE / rel).exists() and not (LIVE / rel).is_file()):
            refuse("selected input %s is not a regular file" % rel)
    if not {"state/last_seen.json", "dead/dead.jsonl"} <= set(present):
        refuse("a required input is missing from the live store")
    share = bulk_share(present, {"state/" + p.name: p.stat().st_size
                                 for p in (LIVE / "state").iterdir() if p.is_file() and not p.is_symlink()})
    say("arm-b-share", bulk_share_min=BULK_SHARE, **share)
    if share["share"] < BULK_SHARE:
        refuse("last_seen is %.1f%% of the state the runner reads whole: arm B would be a null arm"
               % (100 * share["share"]))
    need = 4 * sum(present.values()) + (5 << 30)
    free = shutil.disk_usage(REPLAY.parent).free
    say("selected", inputs=len(rels), present=len(present), bytes=sum(present.values()), disk_free=free, disk_need=need,
        disk_floor=DISK_FLOOR)
    low = disk_refusal(free, need)
    if low:
        refuse(low)
    order = sorted(present, key=lambda r: (r == "state/last_seen.json", not r.endswith(".json"),
                                           STATE_ORDER.index(r[6:-5]) if r[6:-5] in STATE_ORDER else 9, r))
    seal = {rel: None for rel in rels}
    cut = {}

    def make_seal():
        _uid, gid = tokenwatch()
        os.mkdir(REPLAY, 0o711)
        for d in ("seal", "seal/state", "seal/dead", "seal/due"):
            os.mkdir(REPLAY / d, 0o750)
            os.chown(REPLAY / d, 0, gid)   # the service user re-runs the selectors on the seal; no write
        prefixes = seal_cut(order, seal, cut, gid)
        again = select_inputs(now_iso, REPLAY / "seal")
        if again != rels:
            refuse("the sealed cut selects different inputs from the live store: %s" % sorted(set(again) ^ set(rels))[:5])
        say("sealed", files=len(order), bytes=sum(r["bytes"] for r in seal.values() if r), append_prefixes=prefixes,
            reselected_identical=True)

    act("create %s (0711) and copy %d live inputs, %d bytes, into seal/ (root:%s 0750)"
        % (REPLAY, len(order), sum(present.values()), USER), make_seal)
    for code in ("installed", "candidate"):
        act("build %s/src-%s from %s plus the pinned tools" % (REPLAY, code, INSTALLED), build_src, code)
    manifests = {}
    for arm in ARMS:
        manifests[arm] = act("build arm %s (%s code, last_seen %s) owned by %s 0700 with its manifest"
                             % (arm, ARMS[arm][0], "1 in %d" % KEEP_EVERY if ARMS[arm][1] else "whole", USER),
                             build_arm, arm, now_iso, seal)
    act("start %s in %s (sleep, 16M, swap 0, user nobody) so the slice and its counters outlive each arm"
        % (ANCHOR, SLICE), start_anchor)
    act("arm %s.timer: teardown in %d s unless it has run first" % (DEADMAN, DEADMAN_S), start_deadman)
    if DRY:
        compare_census(before, census())
        return
    anchor_swap = anchor_swap_max()   # after the deadman is armed, so a refusal here is still torn down
    if anchor_swap != "0":
        refuse("the anchor's memory.swap.max is %r, not 0" % anchor_swap)
    receipt = {"now": now_iso, "inputs": seal, "manifests": manifests, "memory_max": memory_max,
               "arm_b_share": share, "cut": cut, "deadman_s": DEADMAN_S, "tool_sha256": tool,
               "store": HOST["store"], "user": USER, "slice": SLICE, "anchor_swap_max": anchor_swap}
    write_receipt("setup", receipt)
    say("setup-done", now=now_iso, manifests=manifests, census=summarise(census()))


def start_anchor():
    """The slice's one standing member, so the slice and its counters outlive each arm."""
    return sh("/usr/bin/systemd-run", "--unit=" + ANCHOR, "--slice=" + SLICE, "--property=MemoryMax=16M",
              "--property=MemorySwapMax=0", "--property=User=nobody", "/usr/bin/sleep", "infinity")


def anchor_swap_max():
    """The anchor's swap cap as its own cgroup holds it, not as the unit was asked for."""
    return (slice_path() / ANCHOR / "memory.swap.max").read_text().strip()


def read_stoppost(path):
    """The arm's own cgroup files as its ExecStopPost wrote them: {file: text}, or None if nothing was written."""
    if not path.is_file():
        return None
    out, name = {}, None
    for line in path.read_text(errors="replace").splitlines():
        if line.startswith("== "):
            name = line[3:]
            out[name] = []
        elif name is not None:
            out[name].append(line)
    return {k: "\n".join(v).strip() for k, v in out.items()}


def swap_faults(stop):
    """Every reason the arm's kill might not be the cap's alone: no capture, swap not 0, cap not MEMORY_MAX."""
    if stop is None:
        return ["no stop-post capture: the arm's own swap cap is unproven"]
    faults = []
    if stop.get("memory.swap.max") != "0":
        faults.append("arm memory.swap.max is %r, not 0" % stop.get("memory.swap.max"))
    if stop.get("memory.max") != str(MEMORY_MAX):
        faults.append("arm memory.max is %r, not %d" % (stop.get("memory.max"), MEMORY_MAX))
    return faults


def start_deadman():
    """Teardown that does not depend on this session returning (condition 5). Runs outside the replay slice."""
    return sh("/usr/bin/systemd-run", "--unit=" + DEADMAN, "--on-active=%d" % DEADMAN_S, "--timer-property=AccuracySec=1s",
              "--collect", "/usr/bin/python3", "-B", "-E", "-s", str(CUSTODY / "p10_measured_replay.py"),
              "teardown", "--deadman")


def write_receipt(name, body):
    (CUSTODY / "receipts").mkdir(mode=0o700, exist_ok=True)
    with open(CUSTODY / "receipts" / ("%s-%s.json" % (name, datetime.now(timezone.utc).strftime("%H%M%S"))), "x") as fh:
        json.dump(body, fh, sort_keys=True)


# ---------- verify and the refusal control ----------

def cmd_verify(a):
    arm = a.arm
    base = REPLAY / ("arm-" + arm)
    uid, _gid = tokenwatch()
    manifest = REPLAY / ("arm-%s.manifest.json" % arm)
    try:
        files = json.loads(manifest.read_bytes())["files"]
    except (OSError, ValueError, KeyError) as exc:
        refuse("arm %s: unreadable manifest (%s)" % (arm, type(exc).__name__))
    st = base.lstat()
    if st.st_uid != uid or st.st_mode & 0o7777 != 0o700:
        refuse("arm %s: the arm directory is not %s 0700" % (arm, USER))
    actual = {p.relative_to(base).as_posix() for d in ("state", "dead", "due") for p in (base / d).iterdir()}
    present = {rel for rel, rec in files.items() if rec is not None}
    if actual != present:
        refuse("arm %s: files differ from the manifest: %s" % (arm, sorted(actual ^ present)[:5]))
    for rel in sorted(present):
        p = base / rel
        st = p.lstat()
        if not p.is_file() or p.is_symlink() or st.st_uid != uid or st.st_mode & 0o7777 != 0o600:
            refuse("arm %s: %s is not a private regular file" % (arm, rel))
        if st.st_size != files[rel]["bytes"]:
            refuse("arm %s: %s size mismatch" % (arm, rel))
        if sha_file(p)[1] != files[rel]["sha256"]:
            refuse("arm %s: %s sha256 mismatch" % (arm, rel))
    say("verified", arm=arm, files=len(present))


def cmd_refusal_control(_a):
    files = json.loads((REPLAY / "arm-a.manifest.json").read_bytes())["files"]
    rel = "state/closed_months.json" if files.get("state/closed_months.json") else \
        next(r for r in sorted(files) if files[r] and r.startswith("state/") and files[r]["bytes"] < 1 << 20)
    path = REPLAY / "arm-a" / rel
    expected = "arm a: %s sha256 mismatch" % rel
    say("expect", command="verify --arm a", exit=2, reason=expected)
    original = path.read_bytes()
    if not original:
        refuse("%s is empty; pick another file" % rel)
    mutated = original[:-1] + bytes([original[-1] ^ 0x01])   # same size, so only the hash can catch it

    def write(data):
        with open(path, "r+b") as fh:
            fh.write(data)
            fh.truncate()

    act("flip the last byte of arm-a/%s (same size)" % rel, write, mutated)
    if DRY:
        return
    me = [sys.executable, "-B", os.path.abspath(__file__)]
    try:
        bad = subprocess.run(me + ["verify", "--arm", "a"], capture_output=True, text=True)
    finally:
        write(original)
    got = json.loads(bad.stdout.strip().splitlines()[-1]) if bad.stdout.strip() else {}
    good = subprocess.run(me + ["verify", "--arm", "a"], capture_output=True, text=True)
    ok = bad.returncode == 2 and got.get("reason") == expected and good.returncode == 0
    say("refusal-control", mutated_exit=bad.returncode, mutated_reason=got.get("reason"),
        restored_exit=good.returncode, matched_expectation=ok)
    if not ok:
        refuse("the refusal control did not behave as stated")


# ---------- run ----------

def slice_path():
    cg = sh("/usr/bin/systemctl", "show", "-p", "ControlGroup", "--value", SLICE).stdout.strip()
    if not cg:
        refuse("%s has no cgroup; is the anchor running?" % SLICE)
    return Path("/sys/fs/cgroup") / cg.lstrip("/")


def oom_kills(cgroup):
    events = dict(line.split() for line in (cgroup / "memory.events").read_text().splitlines())
    return int(events["oom_kill"])


def slice_members(base):
    """Who is in the slice right now: its own processes, and each child cgroup with its pids and its own
    oom_kill. memory.events is hierarchical here, so the slice's delta counts every member; this is what
    lets a receipt say the delta belongs to the one arm (Langston condition 1, 1585268729636196373)."""
    children = {}
    for child in sorted(base.iterdir()):
        if child.is_dir() and (child / "cgroup.procs").exists():
            children[child.name] = {"pids": (child / "cgroup.procs").read_text().split(), "oom_kill": oom_kills(child)}
    return {"direct_pids": (base / "cgroup.procs").read_text().split(), "children": children}


def membership_faults(before, after, unit):
    """Every reason the slice delta might not belong to this arm alone. The anchor is the only other member
    allowed, it must be the same live process at both reads, and its own oom_kill must not move. The arm unit
    may still be listed after the run (a failed unit is kept), but with no process left in it."""
    faults = []
    if before["direct_pids"] or after["direct_pids"]:
        faults.append("processes directly in the slice: %s / %s" % (before["direct_pids"], after["direct_pids"]))
    if set(before["children"]) != {ANCHOR}:
        faults.append("members before the run: %s" % sorted(before["children"]))
    extra = set(after["children"]) - {ANCHOR, unit}
    if extra or ANCHOR not in after["children"]:
        faults.append("members after the run: %s" % sorted(after["children"]))
    if ANCHOR in before["children"] and ANCHOR in after["children"]:
        a0, a1 = before["children"][ANCHOR], after["children"][ANCHOR]
        if not a0["pids"] or a0["pids"] != a1["pids"]:
            faults.append("anchor pids changed: %s -> %s" % (a0["pids"], a1["pids"]))
        if a1["oom_kill"] != a0["oom_kill"]:
            faults.append("anchor oom_kill moved: %d -> %d" % (a0["oom_kill"], a1["oom_kill"]))
    if unit in after["children"] and after["children"][unit]["pids"]:
        faults.append("arm unit still has processes: %s" % after["children"][unit]["pids"])
    return faults


def arm_a_result(receipts):
    """B and C are read only against A (Langston condition 2): A must have run, exactly once, and its verdict
    is what B and C are graded under. Returns (verdict, receipt file name) or refuses."""
    found = sorted(receipts.glob("run-a-*.json")) if receipts.exists() else []
    if len(found) != 1:
        refuse("arm A must run first, exactly once: %d run-a receipts in %s" % (len(found), receipts))
    return json.loads(found[0].read_text())["verdict"], found[0].name


def live_moves(receipts):
    """Every earlier arm receipt recording a live input that moved during its run. KD-261: the test must not
    touch the live store, so one such receipt stops every later arm (Langston 1585406597797257337, PM 21:23Z).
    The arm cannot reach the live store at all (InaccessiblePaths in arm_command); this is the census that
    shows the result, not the fence itself."""
    out = []
    for p in sorted(receipts.glob("run-*.json")) if receipts.exists() else []:
        try:
            moved = json.loads(p.read_text()).get("live_moved")
        except (OSError, ValueError) as exc:
            refuse("receipt %s is unreadable (%s)" % (p.name, type(exc).__name__))
        if moved:
            out.append("%s: %s" % (p.name, moved[:5]))
    return out


def slice_counters():
    base = slice_path()
    events = dict(line.split() for line in (base / "memory.events").read_text().splitlines())
    stat = dict(line.split() for line in (base / "memory.stat").read_text().splitlines())
    return {"oom_kill": int(events["oom_kill"]), "oom": int(events["oom"]), "max": int(events["max"]),
            **{k: int(stat[k]) for k in STAT_KEYS}}


FOUR_TERM = ("anon", "slab_unreclaimable", "kernel_stack", "pagetables")   # R3's sampled peak (P2b-2, :413)


def _hi(cur, v):
    """A running maximum over readings that may be absent: None until the first int, never 0 for 'not read'
    (Langston 1585657228038504462: `or 0` under a max publishes an absent figure as a measured zero)."""
    if type(v) is not int:
        return cur
    return v if cur is None else max(cur, v)


def read_marks(path):
    """The runner's startup.jsonl, read to its end or its torn last row. Every figure is a MAXIMUM over the rows that
    carry it, or None when no row did (absent is never zero):
      peak_bytes          cgroup memory.peak, any row
      rss_max_kib         ru_maxrss_kib, MARK rows only: the runner writes it there and nowhere else
                          (measure_followup_memory.py mark(); replay_followup_startup.py requires it on every mark).
                          It replaces `last_rss_kib`, which read the LAST row - a sample or end row that never carries
                          the key, so it was None by construction, worst of all in the killed arm (Langston, P10).
      anon_max_bytes      memory.stat anon, any row
      four_term_max_bytes anon + slab_unreclaimable + kernel_stack + pagetables, on rows carrying all four
    Recorded, not graded here: this replay's verdict stays grade()'s; R3's legs are graded by the install's grader."""
    marks, last, refused, samples = [], None, None, 0
    peak = rss = anon = four = None
    try:
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                row = json.loads(line)
                last = row
                peak = _hi(peak, row.get("memory_peak"))
                st = row.get("stat") if isinstance(row.get("stat"), dict) else {}
                anon = _hi(anon, st.get("anon"))
                if all(type(st.get(k)) is int for k in FOUR_TERM):
                    four = _hi(four, sum(st[k] for k in FOUR_TERM))
                if row.get("kind") == "mark":
                    rss = _hi(rss, row.get("ru_maxrss_kib"))
                if row.get("kind") == "sample":
                    samples += 1
                if row.get("kind") == "mark" and row.get("stage") != "refused":
                    marks.append(row.get("stage"))
                elif row.get("kind") == "mark":
                    refused = row.get("error")
    except FileNotFoundError:
        return {"rows": 0}
    except ValueError:
        pass   # a row torn by the kill ends the read; what came before it stands
    return {"marks": marks, "refused": refused, "samples": samples, "last_kind": last and last.get("kind"), "last_events": last and last.get("events"),
            "rss_max_kib": rss, "peak_bytes": peak, "anon_max_bytes": anon, "four_term_max_bytes": four}


def grade(arm, oom_kill, marks, returncode, a_verdict, faults, swap=(), live=()):
    """The verdict, from the slice's oom_kill delta, the runner's marks, the unit's exit and arm A's verdict.
    Complete means every startup stage DISTINCT: a repeated stage never counts twice toward STARTUP_MARKS."""
    stages = marks.get("marks", [])
    complete = oom_kill == 0 and len(set(stages)) == STARTUP_MARKS and returncode == 0
    verdict = {"a": ("PASS" if oom_kill >= 1 else "VOID: the harm did not reproduce; B and C establish nothing"),
               "b": "no kill, complete" if complete else "killed or incomplete after %s" % (stages or ["nothing"])[-1],
               "c": "PASS" if complete else "FAIL"}[arm]
    if arm in "bc" and oom_kill == 0 and marks.get("samples", 0) < MIN_SAMPLES:
        verdict = "UNGRADED: %d periodic samples, fewer than %d" % (marks.get("samples", 0), MIN_SAMPLES)
    if arm in "bc" and a_verdict != "PASS":
        verdict = "UNGRADED: arm A did not establish the kill (%s)" % a_verdict
    if faults:
        verdict = "UNGRADED: the slice delta is not this arm's alone: %s" % "; ".join(faults)
    if swap:
        verdict = "UNGRADED: the arm's own cgroup does not prove a swapless cap: %s" % "; ".join(swap)
    if live:
        verdict = "UNGRADED: a live input moved during the arm: %s" % "; ".join(live)
    return verdict


def cmd_run(a):
    arm = a.arm
    if os.geteuid() != 0:
        refuse("run as root")
    guard_window()
    memory_max = installed_memory_max()
    if sh("/usr/bin/systemctl", "is-active", ANCHOR, check=False).stdout.strip() != "active":
        refuse("the anchor is not running")
    busy = busy_arms(our_units(), unit_state)
    if busy:
        refuse("another arm is running: %s" % busy)
    unready = deadman_unready(unit_state)
    if unready:
        refuse(unready)
    if (REPLAY / ("arm-" + arm) / "startup.jsonl").exists():
        refuse("arm %s has already run; each arm runs once" % arm)
    prior = live_moves(CUSTODY / "receipts")
    if prior:
        refuse("a live input moved during an earlier arm; no further arm runs: %s" % "; ".join(prior))
    a_verdict, a_receipt = arm_a_result(CUSTODY / "receipts") if arm in "bc" else (None, None)
    cmd_verify(a)
    manifest = REPLAY / ("arm-%s.manifest.json" % arm)
    digest = hashlib.sha256(manifest.read_bytes()).hexdigest()
    now_iso = json.loads(manifest.read_bytes())["utc"]
    live_rels = sorted(json.loads(manifest.read_bytes())["files"])   # the cut's inputs; cut_census adds dead/
    unit = "%s%s-%s.service" % (UNIT_PREFIX, arm, os.urandom(4).hex())
    if not ARM_UNIT.match(unit):
        refuse("arm unit name %s does not match ARM_UNIT, so busy_arms could not see it" % unit)
    cmd = arm_command(arm, unit, manifest, digest, now_iso)
    base = REPLAY / ("arm-" + arm)
    tool = tool_sha256()
    members_before = slice_members(slice_path())
    early = membership_faults(members_before, members_before, unit)
    if early:
        refuse("the slice is not ready for one arm: %s" % "; ".join(early))
    anchor_swap = anchor_swap_max()
    if anchor_swap != "0":
        refuse("the anchor's memory.swap.max is %r, not 0" % anchor_swap)
    live_pre = cut_census(LIVE, live_rels)
    before = slice_counters()
    say("run-start", arm=arm, unit=unit, code=ARMS[arm][0], counters=before, members=members_before,
        anchor_swap_max=anchor_swap, tool_sha256=tool, store=HOST["store"], live_cut_files=len(live_pre))
    if DRY:
        say("dry", action=" ".join(cmd))
        return
    signal.signal(signal.SIGHUP, signal.SIG_IGN)   # a dropped session must not stop the counter reads
    try:
        p = subprocess.run(cmd, capture_output=True, text=True)
    finally:
        sh("/usr/bin/systemctl", "stop", unit, check=False)
        sh("/usr/bin/systemctl", "reset-failed", unit, check=False)
    after = slice_counters()
    members_after = slice_members(slice_path())
    live_moved, live_grown = cut_moved(live_pre, cut_census(LIVE, live_rels))
    faults = membership_faults(members_before, members_after, unit)
    stop = read_stoppost(base / STOPPOST)
    swap = swap_faults(stop)
    out = p.stdout + p.stderr
    result = re.search(r"Finished with result: (\S+)", out)
    main = re.search(r"Main processes terminated with: (\S+)", out)
    delta = {k: after[k] - before[k] for k in before}
    marks = read_marks(base / "startup.jsonl")
    n_marks = len(set(marks.get("marks", [])))
    verdict = grade(arm, delta["oom_kill"], marks, p.returncode, a_verdict, faults, swap, live_moved)
    body = {"arm": arm, "unit": unit, "code": ARMS[arm][0], "systemd_run_exit": p.returncode, "memory_max": memory_max,
            "members_before": members_before, "members_after": members_after, "membership_faults": faults,
            "kill_established_by": a_receipt if arm in "bc" else None, "arm_a_verdict": a_verdict,
            "result": result and result.group(1), "main": main and main.group(1), "slice_delta": delta,
            "marks_reached": n_marks, "last_mark": (marks.get("marks") or [None])[-1], "sampler": marks,
            "verdict": verdict, "stderr_tail": (base / "stderr.log").read_text(errors="replace")[-300:]
            if (base / "stderr.log").exists() else None, "stop_post": stop, "swap_faults": swap,
            "anchor_swap_max": anchor_swap, "tool_sha256": tool, "store": HOST["store"], "user": USER,
            "live_cut_files": len(live_pre), "live_moved": live_moved, "live_grown": live_grown}
    write_receipt("run-" + arm, body)
    say("run-done", **body)
    if faults or swap or live_moved:
        refuse("slice membership, swap cap or live store: %s" % "; ".join(faults + swap + live_moved))


def arm_command(arm, unit, manifest, digest, now_iso):
    """The systemd-run line for one arm. Its cap is the installed MemoryMax with swap 0, and its ExecStopPost
    writes the arm's own cgroup files into the arm directory before systemd reaps the cgroup."""
    base = REPLAY / ("arm-" + arm)
    src = REPLAY / ("src-" + ARMS[arm][0])
    props = ["Type=exec", "ExitType=main", "Restart=no", "User=" + USER, "Group=" + USER,
             "MemoryAccounting=yes", "MemoryMax=%d" % MEMORY_MAX, "MemorySwapMax=0", "RuntimeMaxSec=600",
             "PrivateNetwork=yes", "RestrictAddressFamilies=AF_UNIX", "PrivateTmp=yes", "PrivateDevices=yes",
             "NoNewPrivileges=yes", "ProtectSystem=strict", "ProtectHome=yes",
             "InaccessiblePaths=" + " ".join(list(LIVE_DENY) + [str(REPLAY / "seal")]
                                             + [str(REPLAY / ("arm-" + o)) for o in ARMS if o != arm]),
             "ReadWritePaths=%s" % base, "StandardInput=null",
             "StandardOutput=file:%s/stdout.log" % base, "StandardError=file:%s/stderr.log" % base,
             'ExecStopPost=/usr/bin/python3 -B -E -s -c "%s" %s %s' % (STOPPOST_PY, base / STOPPOST,
                                                                    " ".join(STOPPOST_FILES))]
    cmd = ["/usr/bin/systemd-run", "--wait", "--collect", "--unit=" + unit, "--slice=" + SLICE]
    cmd += ["--property=" + p for p in props]
    cmd += ["/usr/bin/python3", "-B", "-E", "-s", str(src / RUNNER), "--scratch", str(base), "--now", now_iso,
            "--manifest", str(manifest), "--manifest-sha256", digest]
    return cmd


# ---------- teardown ----------

def listed(name):
    out = sh("/usr/bin/systemctl", "list-units", "--all", "--plain", "--no-legend", "--full", name, check=False).stdout
    return any(line.split()[0] == name for line in out.splitlines() if line.strip())


def lookups():
    """Each lookup beside the same lookup on a known-present object. A slice is never "not-found" to
    systemctl show (any slice name loads on demand, measured 2026-12-23), so the slice is looked up by
    its cgroup directory and by the unit list instead."""
    def load(unit):
        return sh("/usr/bin/systemctl", "show", "-p", "LoadState", "--value", unit, check=False).stdout.strip()
    cg = Path("/sys/fs/cgroup/system.slice")
    return {"slice_cgroup": (cg / SLICE).exists(), "control_cgroup": cg.is_dir(),
            "slice_listed": listed(SLICE), "control_listed": listed("token-watch-followup.timer"),
            "anchor": load(ANCHOR), "control_unit": load("token-watch-followup.timer"),
            "replay_root": REPLAY.exists(), "control_path": LIVE.exists(),
            "replay_procs": replay_procs(),
            "control_procs": bool(sh("/usr/bin/pgrep", "-x", "sshd", check=False).stdout.strip()),
            "units": our_units()}


def own_unit(deadman):
    """The deadman's service, when teardown is running inside it: never stopped by itself, never 'left over'."""
    return DEADMAN + ".service" if deadman else None


def cmd_teardown(a):
    if os.geteuid() != 0:
        refuse("run as root")
    me = own_unit(getattr(a, "deadman", False))
    before = census()
    say("teardown-present", by_deadman=bool(me), **lookups())
    for unit in sorted(our_units(), key=lambda u: not u.endswith(".timer")):   # the deadman timer first
        if unit not in (SLICE, me):
            act("stop " + unit, sh, "/usr/bin/systemctl", "stop", unit, check=False)
            act("reset-failed " + unit, sh, "/usr/bin/systemctl", "reset-failed", unit, check=False)
    act("stop " + SLICE, sh, "/usr/bin/systemctl", "stop", SLICE, check=False)
    if REPLAY.exists():
        act("remove " + str(REPLAY), shutil.rmtree, REPLAY)
    if DRY:
        compare_census(before, census())
        return
    after = lookups()
    after["units"] = [u for u in after["units"] if u != me]
    controls = (after["control_unit"] == "loaded" and after["control_path"] and after["control_procs"]
                and after["control_cgroup"] and after["control_listed"])
    clean = (not after["slice_cgroup"] and not after["slice_listed"] and after["anchor"] == "not-found"
             and not after["replay_root"] and not after["replay_procs"] and not after["units"])
    say("teardown-proof", controls_present=controls, clean=clean, **after)
    write_receipt("teardown", after)
    if not (controls and clean):
        refuse("teardown incomplete or a control failed: report to PM before anything else")


def main():
    global DRY
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("census")
    p = sub.add_parser("setup")
    p.add_argument("--now", required=True)
    for name in ("verify", "run"):
        sub.add_parser(name).add_argument("--arm", choices=sorted(ARMS), required=True)
    sub.add_parser("refusal-control")
    sub.add_parser("teardown").add_argument("--deadman", action="store_true", help=argparse.SUPPRESS)
    a = ap.parse_args()
    DRY = a.dry_run
    if a.cmd == "census":
        c = census()
        say("census", **summarise(c))
        return
    {"setup": cmd_setup, "verify": cmd_verify, "run": cmd_run,
     "refusal-control": cmd_refusal_control, "teardown": cmd_teardown}[a.cmd](a)


if __name__ == "__main__":
    main()
