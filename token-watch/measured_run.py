"""The follow-up's measuring parent (B-TOKEN-WATCH-FOLLOWUP-MEMORY P10, KD-271; Langston F-1, F-2, F-4).

WHY IT EXISTS. Until 2026-12-24 the follow-up ran as the unit's main process, so a memory kill landed on the only
process there was (ExecMainCode=2, status 9) and nothing survived to say how much memory the run had used. This
parent runs `follow_up.py` as its child, samples the unit's own cgroup while the child runs, and after the child
is reaped writes ONE receipt: the child's exit, its peak resident size from the kernel's rusage, and the running
maxima of the four memory terms the grade is set on. The kernel kills the largest task in the cgroup, which is the
child; this parent stays a few MiB.

WHAT IT MUST NEVER DO: change what the follow-up does. The child is started with the unit's old `ExecStart=` argv,
byte for byte (`spawn_child`), and gets the same environment, working directory, stdin, stdout and stderr it got
as the main process (the one difference: `subprocess` closes inherited descriptors above 2, which systemd does not
hand this unit), and this parent exits with the child's code (or
128 + the signal that killed it), so `OnFailure=`, the pager and every exit-code reader see what they saw before.
Any fault inside the measuring is caught and recorded in the receipt; it never stops the child or changes its exit.

TERMINATION (Langston F-2). systemd sends SIGTERM to the whole unit on a stop: after a memory kill under
`OOMPolicy=stop`, or when `TimeoutStartSec=` expires. The child may still be alive (the timeout case). The parent
forwards SIGTERM, waits up to TERM_GRACE_S for the child to exit, then sends SIGKILL itself, reaps, and writes —
all inside the unit's `TimeoutStopSec=` (5 min since P10), so a slow run still leaves a receipt instead of being swept
by systemd's control-group kill with nothing written. The budget that 5 min covers (Langston, 1585703945463140367):
60 s grace + reap and write + the stop-post's own page (its alert command is limited to 120 s) + its ~5 s timer
read-back, about 190 s inside 300 s.

THE RECEIPT goes two places: one `TW-MEASURE <json>` line on stdout (the journal), and the same JSON in
`$TOKEN_WATCH_ROOT/measure/<INVOCATION_ID>.json` (written to a temporary name, fsynced, renamed). It carries the
child's own outcome record (`child_outcome`, Langston C-1): the fields that tell a catch-up exit 1 from a real fault. The unit's
privileged `ExecStopPost=` (`measure_stoppost.py`) reads that file, adds what systemd and the cgroup say after the
run, and mirrors one record to the review folder Langston can read (F-4). The newest KEEP_RECEIPTS files are kept.
"""
from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import time

SAMPLE_S = 0.5            # the cadence of the 12-24 measured replay (tool retired, archived 20261224), so maxima compare
TERM_GRACE_S = 60.0       # well inside the unit's TimeoutStopSec=5min: reap, write and the stop-post's page follow
KEEP_RECEIPTS = 336       # 14 days of hourly runs
FOUR_TERMS = ("anon", "slab_unreclaimable", "kernel_stack", "pagetables")
RECEIPT_TAG = "TW-MEASURE"
OUTCOME_MAX = 16384       # the child's outcome record (follow_up.write_outcome) is a few hundred bytes


def own_cgroup_dir():
    """This process's cgroup-v2 directory, e.g. /sys/fs/cgroup/system.slice/token-watch-followup.service."""
    with open("/proc/self/cgroup", "r", encoding="ascii") as fh:
        for line in fh:
            hier, _, rest = line.rstrip("\n").partition(":")
            ctrl, _, path = rest.partition(":")
            if hier == "0" and ctrl == "":
                return "/sys/fs/cgroup" + path
    raise OSError("no cgroup-v2 line in /proc/self/cgroup")


def read_stat(cg):
    """memory.stat as {key: int}."""
    out = {}
    with open(os.path.join(cg, "memory.stat"), "r", encoding="ascii") as fh:
        for line in fh:
            k, _, v = line.partition(" ")
            try:
                out[k] = int(v)
            except ValueError:
                pass
    return out


def read_text(cg, name):
    """A cgroup file's text, or None if it does not exist (memory.peak needs kernel 5.19+)."""
    try:
        with open(os.path.join(cg, name), "r", encoding="ascii") as fh:
            return fh.read().strip()
    except FileNotFoundError:
        return None


def parse_kv(text):
    if text is None:
        return None
    out = {}
    for line in text.splitlines():
        k, _, v = line.partition(" ")
        try:
            out[k] = int(v)
        except ValueError:
            pass
    return out


class Sampler:
    """Running maxima of the four terms and of anon, with the sample count and the longest gap between samples."""

    def __init__(self, cg):
        self.cg = cg
        self.samples = 0
        self.four_term_max = None
        self.anon_max = None
        self.longest_gap_s = 0.0
        self.last = None
        self.errors = 0
        self.first_error = None

    def sample(self, now):
        try:
            st = read_stat(self.cg)
            four = sum(st[k] for k in FOUR_TERMS)          # a missing term is a KeyError: counted, never zero
            anon = st["anon"]
        except Exception as exc:                            # noqa: BLE001 - recorded, never raised
            self.errors += 1
            if self.first_error is None:
                self.first_error = "%s: %s" % (type(exc).__name__, exc)
            return
        self.samples += 1
        self.four_term_max = four if self.four_term_max is None else max(self.four_term_max, four)
        self.anon_max = anon if self.anon_max is None else max(self.anon_max, anon)
        if self.last is not None:
            self.longest_gap_s = max(self.longest_gap_s, now - self.last)
        self.last = now


def child_exit(status):
    """(how, code, exit_for_parent) from a wait status."""
    if os.WIFEXITED(status):
        c = os.WEXITSTATUS(status)
        return "exited", c, c
    if os.WIFSIGNALED(status):
        s = os.WTERMSIG(status)
        return "killed", s, 128 + s
    return "other", status, 1


def write_receipt(root, invocation, rec, keep=KEEP_RECEIPTS):
    """The receipt file, atomically; then prune to the newest `keep`. Returns the path or raises."""
    d = os.path.join(root, "measure")
    os.makedirs(d, mode=0o750, exist_ok=True)
    final = os.path.join(d, invocation + ".json")
    tmp = final + ".tmp"
    data = (json.dumps(rec, sort_keys=True) + "\n").encode("ascii")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o640)
    try:
        os.write(fd, data)
        os.fsync(fd)
    finally:
        os.close(fd)
    os.replace(tmp, final)
    dfd = os.open(d, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(dfd)
    finally:
        os.close(dfd)
    files = sorted((e for e in os.scandir(d) if e.is_file() and e.name.endswith(".json")),
                   key=lambda e: e.stat().st_mtime, reverse=True)
    for e in files[keep:]:
        os.unlink(e.path)
    return final


def read_outcome(root, invocation, faults, max_bytes=OUTCOME_MAX):
    """The child's outcome record (Langston C-1), then remove it; None, with a fault, if absent or unusable.

    The child writes `$TOKEN_WATCH_ROOT/measure/<INVOCATION_ID>.outcome` after its last stage, so a run killed
    before then has none -- the grade reads that as NO-RECEIPT, never as a pass. Read once and unlinked, so the
    folder holds only receipts; the receipt (and the stop-post's mirror of it) is where the record lives from here.
    """
    if not root or not invocation:
        faults.append("outcome: no %s" % ("TOKEN_WATCH_ROOT" if not root else "INVOCATION_ID"))
        return None
    path = os.path.join(root, "measure", invocation + ".outcome")
    try:
        with open(path, "rb") as fh:
            data = fh.read(max_bytes + 1)
    except FileNotFoundError:
        faults.append("outcome: absent")
        return None
    except OSError as exc:
        faults.append("outcome: %s: %s" % (type(exc).__name__, exc))
        return None
    try:
        os.unlink(path)
    except OSError as exc:
        faults.append("outcome unlink: %s: %s" % (type(exc).__name__, exc))
    if len(data) > max_bytes:
        faults.append("outcome: over %d bytes" % max_bytes)
        return None
    try:
        rec = json.loads(data.decode("ascii"))
    except ValueError as exc:
        faults.append("outcome: %s: %s" % (type(exc).__name__, exc))
        return None
    if not isinstance(rec, dict):
        faults.append("outcome: not a JSON object")
        return None
    return rec


def spawn_child():
    """THE PROCESS THIS PARENT STARTS: the unit's old `ExecStart=` argv, as a literal.

    It is a literal, not built from `sys.executable` and this file's folder, because the package fence
    (`tests/test_pipeline.py`, `PINNED_ARGV`) accepts exactly this argv from exactly this file and refuses
    every other process start that is not `systemctl`. The tests start their own children by passing `spawn=`.
    """
    return subprocess.Popen(["/usr/bin/python3", "/opt/token-watch/follow_up.py"])


def run(spawn=spawn_child, cg_finder=own_cgroup_dir, sample_s=SAMPLE_S, term_grace_s=TERM_GRACE_S,
        clock=time.monotonic, wall=time.time, emit=None, root=None, invocation=None):
    """Start the child, sample, reap, write the receipt. Returns the exit code for this process."""
    emit = emit or (lambda line: (sys.stdout.write(line + "\n"), sys.stdout.flush()))
    root = root if root is not None else os.environ.get("TOKEN_WATCH_ROOT")
    invocation = invocation if invocation is not None else os.environ.get("INVOCATION_ID")
    faults = []
    term = {"at": None}

    def on_term(signum, frame):                             # noqa: ARG001
        if term["at"] is None:
            term["at"] = clock()

    signal.signal(signal.SIGTERM, on_term)
    started_wall = wall()
    proc = pid = None
    try:
        proc = spawn()       # reaped below with os.wait4, for its rusage; proc.wait() is never called
        pid = proc.pid
    except OSError as exc:   # exits 127, the command-not-found code (systemd's own code for a failed exec is 203)
        faults.append("spawn: %s: %s" % (type(exc).__name__, exc))

    try:
        cg = cg_finder()
    except Exception as exc:                                 # noqa: BLE001
        cg = None
        faults.append("cgroup: %s: %s" % (type(exc).__name__, exc))
    sampler = Sampler(cg) if cg else None

    forwarded = killed_by_parent = False
    status = rusage = None
    while pid is not None:
        try:
            got, st, ru = os.wait4(pid, os.WNOHANG)
        except ChildProcessError:
            faults.append("wait4: child vanished")
            break
        except InterruptedError:
            continue
        if got == pid:
            status, rusage = st, ru
            break
        now = clock()
        if term["at"] is not None and not forwarded:
            try:
                os.kill(pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
            forwarded = True
        if forwarded and not killed_by_parent and now - term["at"] >= term_grace_s:
            try:
                os.kill(pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            killed_by_parent = True
        if sampler:
            sampler.sample(now)
        time.sleep(sample_s)

    if proc is not None:     # reaped here, so tell the Popen object: else it queues itself to waitpid() a pid
        proc.returncode = os.waitstatus_to_exitcode(status) if status is not None else -1   # that may be reused
    if pid is None:
        how, code, exit_for_parent = "not-started", None, 127
    else:
        how, code, exit_for_parent = child_exit(status) if status is not None else ("unknown", None, 1)
    outcome = read_outcome(root, invocation, faults) if pid is not None else None
    events = parse_kv(read_text(cg, "memory.events")) if cg else None
    peak = read_text(cg, "memory.peak") if cg else None
    rec = {
        "tag": RECEIPT_TAG, "v": 1, "invocation": invocation, "started_at": round(started_wall, 3),
        "ended_at": round(wall(), 3), "child": {"how": how, "code": code}, "child_outcome": outcome,
        "ru_maxrss_kib": rusage.ru_maxrss if rusage is not None else None,
        "four_term_max_bytes": sampler.four_term_max if sampler else None,
        "anon_max_bytes": sampler.anon_max if sampler else None,
        "samples": sampler.samples if sampler else 0,
        "longest_gap_s": round(sampler.longest_gap_s, 3) if sampler else None,
        "sample_errors": sampler.errors if sampler else None,
        "first_sample_error": sampler.first_error if sampler else None,
        "memory_peak_bytes": int(peak) if peak and peak.isdigit() else None,
        "memory_events": events,
        "sigterm_received": term["at"] is not None, "sigterm_forwarded": forwarded,
        "sigkill_by_parent": killed_by_parent, "faults": faults,
    }
    if root and invocation:
        try:
            rec["receipt_file"] = write_receipt(root, invocation, rec)
        except Exception as exc:                             # noqa: BLE001 - the journal line still carries it
            rec["faults"].append("receipt file: %s: %s" % (type(exc).__name__, exc))
    else:
        rec["faults"].append("receipt file: no %s" % ("TOKEN_WATCH_ROOT" if not root else "INVOCATION_ID"))
    try:
        emit(RECEIPT_TAG + " " + json.dumps(rec, sort_keys=True))
    except Exception:                                        # noqa: BLE001 - never change the child's exit
        pass
    return exit_for_parent


def main():
    return run()


if __name__ == "__main__":
    sys.exit(main())
