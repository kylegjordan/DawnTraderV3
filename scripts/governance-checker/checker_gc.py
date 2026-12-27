"""
B-CHECKER-REPACK-KILL (row 1j2, KD-264, #1278) — the checker clone's cleanup, and the page when it fails.

Installed BY COPY to /usr/local/lib/governance-checker/checker_gc.py (README "Clone upkeep"). Two entry points:

  run            governance-checker-gc.service. Takes the checker lock without waiting, runs git's cleanup in the
                 FOREGROUND (`gc --auto`, one pack thread), then checks what it left and raises an alert for each of
                 four conditions (scope objective 3). A gc that exits non-zero makes the unit fail, which pages
                 through the handler below; it is not alerted twice.
  failed <unit>  checker-gc-failed@.service, named by the gc unit's OnFailure=. Pages one kill or failure.

WHY THE CLEANUP LIVES HERE. Git ends a fetch by starting `gc --auto` in the background; inside the checker's
one-shot tick systemd killed it part-way when the tick ended, leaving half-written packs (pre-audit A2/A3). The tick
now runs with the automatic cleanup off (tick.sh), and this unit does it instead, alone, under the same lock: the
precedent is comms-infra/helsinki/dt-backup-sync.sh:45-46 ("`gc --auto` runs HERE instead, synchronously, inside the
lock").

THE FOUR CONDITIONS (each its own dedupe key, so a standing one stays one row):
  new-tmp  a tmp_* file in objects/pack/ written after this run started (the 15 held files are older and never trip it)
  gc-log   .git/gc.log is non-empty: while it is, `gc --auto` prints it and exits 0 WITHOUT running (git-gc(1))
  packs    more than 50 packs after the run (git's own autoPackLimit default): the cleanup did not collapse them
  basis    the main pack is past 150% of GC_BASIS_BYTES, the size the unit's TimeoutStartSec was set on: re-time it

THE FAILURE PAGE (pre-audit P6 r11/r12). A kill must page every time, and a storm must not flood:
  - the first 3 kills of a UTC day page one row each: key `<unit>:<date>:occ:<invocation id>`;
  - from the 4th, the key is `<unit>:<date>:<result>`, so repeats with the same systemd result fold into one row, and
    a kill with a DIFFERENT result still pages (a suppressed add returns the existing row unchanged, so folding on
    unit+date alone would freeze the body and hide it). Bound: 3 + 1 per distinct result + 1 per resolve.
  - the day's count comes from the alert store itself, every row in any state, so a resolve or a reboot cannot reset
    it; each row is PARSED and its dedupe_key field compared, never a text match (these bodies quote the keys).
  - a row that will not parse is skipped and this occurrence pages on its own key. A store that cannot be reached
    fails the page too (count and page are the same file): the unit is then left failed with its journal.
  - the adds go through the `system-alerts` CLI, which cannot set one_shot, so a resolved key is free again.
  - systemd passes MONITOR_SERVICE_RESULT / _EXIT_CODE / _EXIT_STATUS / _INVOCATION_ID only to a handler triggered
    by ONE unit, hence the template (`@%n`). Without them this page would carry nothing, so it refuses instead.

After install, every row these raise is RESOLVE-ONLY: an ack mutes the condition (a folded row until the UTC date
turns, ~24 h at most). Owner: Infra Claude (CC-INFRA).
"""

from __future__ import annotations

import fcntl
import json
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone

CLONE = os.environ.get("GOV_CLONE", "/opt/governance-checker/DawnTraderV3")
LOCK = os.environ.get("GOV_LOCK", "/var/lock/governance-checker.lock")
APP_DIR = os.environ.get("GOV_STAGING_REPO", "/home/deploy/dawntrader")
STORE = os.environ.get("SYSTEM_ALERTS_FILE", "/var/log/dawntrader/system-alerts.jsonl")
GC_UNIT = "governance-checker-gc.service"
PACK_LIMIT = 50
BASIS_FACTOR = 1.5
OCC_PER_DAY = 3
OWNER = "Owner: Infra Claude (CC-INFRA). Source: scripts/governance-checker/checker_gc.py (B-CHECKER-REPACK-KILL, #1278)."
RESOLVE_ONLY = ("Do not acknowledge this alert: an acknowledgement silences this condition. Resolve it with evidence "
                "once the cause is fixed.")
GIT_ENV_DROP = ("GIT_CONFIG_COUNT", "GIT_CONFIG_PARAMETERS")
RESULT_MEANING = {
    "oom-kill": "killed for memory (the unit's MemoryMax=1536M or the kernel's out-of-memory killer)",
    "signal": "killed by a signal that was not a memory kill (a stop or a kill by hand, or a crash)",
    "timeout": "stopped for passing the unit's TimeoutStartSec",
    "exit-code": "the cleanup or its wrapper exited non-zero (git's error is in the journal)",
    "core-dump": "crashed and dumped core",
    "watchdog": "stopped by the watchdog",
}


def log(msg: str) -> None:
    print("[checker-gc] " + msg, flush=True)


def git_env(environ=None) -> dict:
    """The environment for the cleanup itself: no inherited git config overrides, so `gc --auto` really runs."""
    env = dict(os.environ if environ is None else environ)
    for k in list(env):
        if k in GIT_ENV_DROP or re.match(r"^GIT_CONFIG_(KEY|VALUE)_\d+$", k):
            del env[k]
    return env


def mint_argv(*, severity: str, dedupe_key: str, title: str, body: str, metadata: dict | None = None,
              now: datetime | None = None) -> list[str]:
    """The one add form (as token-watch/ops/alert_mint.py): an argument list, never a shell string, run as deploy."""
    when = (now or datetime.now(timezone.utc)).strftime("%Y-%m-%dT%H:%M:%SZ")
    argv = ["/usr/bin/npm", "--prefix", APP_DIR, "run", "--silent", "system-alerts", "--", "add",
            "--triggers-at", when, "--category", "health_check", "--severity", severity,
            "--dedupe-key", dedupe_key, "--title", title, "--body", body]
    if metadata is not None:
        argv += ["--metadata", json.dumps(metadata, sort_keys=True)]
    return argv


def mint(run=subprocess.run, **kw) -> bool:
    argv = mint_argv(**kw)
    try:
        r = run(argv, capture_output=True, text=True, timeout=120, cwd=APP_DIR)
    except Exception as exc:  # noqa: BLE001 - any failure to run is a failed mint
        log("MINT_FAILED key=%s: could not run the alert command: %s" % (kw.get("dedupe_key"), exc))
        return False
    if r.returncode != 0:
        log("MINT_FAILED key=%s rc=%s stderr=%s" % (kw.get("dedupe_key"), r.returncode, (r.stderr or "")[:500]))
        return False
    log("minted (or matched an open row) key=%s" % kw.get("dedupe_key"))
    return True


# ── run ──────────────────────────────────────────────────────────────────────────────────────────────────────────

def pack_state(clone: str) -> dict:
    pack_dir = os.path.join(clone, ".git", "objects", "pack")
    packs, tmps = [], []
    for name in os.listdir(pack_dir):
        p = os.path.join(pack_dir, name)
        if name.endswith(".pack"):
            packs.append(os.path.getsize(p))
        elif name.startswith("tmp_"):
            tmps.append((name, os.stat(p).st_mtime))
    gc_log = os.path.join(clone, ".git", "gc.log")
    return {"packs": len(packs), "main_pack": max(packs) if packs else 0, "tmps": tmps,
            "gc_log_bytes": os.path.getsize(gc_log) if os.path.exists(gc_log) else 0}


def conditions(after: dict, started: float, basis: int) -> list[tuple[str, str, str]]:
    """(key suffix, title, body) for each condition that holds after a run."""
    out = []
    new = sorted(n for n, m in after["tmps"] if m >= started)
    if new:
        out.append(("new-tmp", "checker clone cleanup left a new temporary pack file",
                    "The cleanup that started at %s left %d temporary file(s) written during the run: %s. A cleanup "
                    "that was killed or failed part-way leaves these, and each can be as large as the whole repository."
                    % (datetime.fromtimestamp(started, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), len(new),
                       ", ".join(new[:10]))))
    if after["gc_log_bytes"] > 0:
        out.append(("gc-log", "checker clone gc.log is not empty, so the cleanup is not running",
                    "%s/.git/gc.log holds %d bytes. While it does, `git gc --auto` prints it and exits 0 without "
                    "running (git-gc(1), until the file is older than gc.logExpiry, 1 day by default). Read it, fix "
                    "the cause, then remove it." % (CLONE, after["gc_log_bytes"])))
    if after["packs"] > PACK_LIMIT:
        out.append(("packs", "checker clone holds more than %d packs after a cleanup" % PACK_LIMIT,
                    "After the cleanup the clone holds %d packs (limit %d). The cleanup did not collapse them."
                    % (after["packs"], PACK_LIMIT)))
    if after["main_pack"] > basis * BASIS_FACTOR:
        out.append(("basis", "checker clone main pack has outgrown the size its cleanup timeout was set on",
                    "The main pack is %d bytes, past 150%% of the basis %d bytes (GC_BASIS_BYTES in the unit). "
                    "Re-time the cleanup on today's repository and reset TimeoutStartSec and the basis together."
                    % (after["main_pack"], basis)))
    return out


def cmd_run(environ=None, run=subprocess.run, clock=time.time, mint_fn=None) -> int:
    environ = dict(os.environ if environ is None else environ)
    mint_fn = mint_fn or (lambda **kw: mint(run=run, **kw))
    try:
        basis = int(environ["GC_BASIS_BYTES"])
        if basis <= 0:
            raise ValueError(basis)
    except (KeyError, ValueError) as exc:
        log("REFUSED: GC_BASIS_BYTES is missing or not a positive integer (%r); the unit sets it" % (exc,))
        return 78
    free0 = shutil.disk_usage("/").free
    lock_fd = os.open(LOCK, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o666)
    try:
        try:
            fcntl.flock(lock_fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            log("tick running, skipped (lock %s held)" % LOCK)
            return 0
        before = pack_state(CLONE)
        started = clock()
        r = run(["git", "-c", "gc.autoDetach=false", "-c", "pack.threads=1", "gc", "--auto", "--quiet"],
                cwd=CLONE, env=git_env(environ))
        wall = clock() - started
        after = pack_state(CLONE)
    finally:
        os.close(lock_fd)
    free1 = shutil.disk_usage("/").free
    log("rc=%s wall=%.2fs packs %d->%d main_pack=%d basis=%d tmp_files %d->%d gc_log_bytes=%d free %d->%d"
        % (r.returncode, wall, before["packs"], after["packs"], after["main_pack"], basis, len(before["tmps"]),
           len(after["tmps"]), after["gc_log_bytes"], free0, free1))
    failed_mint = False
    for key, title, body in conditions(after, started, basis):
        log("CONDITION %s: %s" % (key, title))
        ok = mint_fn(severity="warning", dedupe_key="governance-checker-gc:%s" % key, title=title,
                     body="%s\n\n%s\n%s" % (body, RESOLVE_ONLY, OWNER),
                     metadata={"source": "governance-checker-gc", "condition": key, "packs": after["packs"],
                               "main_pack": after["main_pack"], "basis": basis})
        failed_mint = failed_mint or not ok
    if r.returncode != 0:
        log("git gc exited %s; the unit fails and checker-gc-failed@ pages it" % r.returncode)
        return r.returncode
    return 1 if failed_mint else 0


# ── failed <unit> ────────────────────────────────────────────────────────────────────────────────────────────────

def read_rows(path: str) -> tuple[dict, int]:
    """Rows by id (a later line for an id wins) and how many lines would not parse. Raises if the store is unreadable."""
    rows, bad = {}, 0
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            if not line.strip():
                continue
            try:
                row = json.loads(line)
            except ValueError:
                bad += 1
                continue
            if not isinstance(row, dict) or not isinstance(row.get("id"), str):
                bad += 1
                continue
            rows[row["id"]] = row
    return rows, bad


def failure_page(unit: str, environ: dict, rows: dict, bad: int, now: datetime) -> dict:
    """The page for one failure: its key, title, body and metadata (pure, so a test can drive every branch)."""
    result = environ["MONITOR_SERVICE_RESULT"]
    inv = environ["MONITOR_INVOCATION_ID"]
    code = environ.get("MONITOR_EXIT_CODE", "")
    status = environ.get("MONITOR_EXIT_STATUS", "")
    date = now.strftime("%Y-%m-%d")
    occ_prefix = "%s:%s:occ:" % (unit, date)
    earlier = [r for r in rows.values()
               if isinstance(r.get("dedupe_key"), str) and r["dedupe_key"].startswith(occ_prefix)]
    folded = [r for r in rows.values()
              if isinstance(r.get("dedupe_key"), str) and r["dedupe_key"].startswith("%s:%s:" % (unit, date))
              and not r["dedupe_key"].startswith(occ_prefix)]
    nth = len(earlier) + len(folded) + 1   # a folded row may hold several kills, so with folds this is a floor
    meaning = RESULT_MEANING.get(result, "systemd result %r" % result)
    fold = len(earlier) >= OCC_PER_DAY and bad == 0
    key = "%s:%s:%s" % (unit, date, result) if fold else occ_prefix + inv
    history = ", ".join(sorted("%s (%s)" % ((r.get("metadata") or {}).get("result", "?"),
                                            (r.get("created_at") or "?")[11:19]) for r in earlier)) or "none"
    lines = ["%s failed: %s." % (unit, meaning),
             "systemd result %s, exit code %s, exit status %s, invocation %s. Its journal: journalctl "
             "_SYSTEMD_INVOCATION_ID=%s" % (result, code or "-", status or "-", inv, inv)]
    if fold:
        lines.append("This row is a FOLD, not one kill: kill %d or later today; from the 4th kill of a day, kills "
                     "with the same result share this row, so its body shows the first of them. Earlier kills "
                     "today: %s."
                     % (nth, history))
    else:
        lines.append("Kill %d today. Earlier kills today: %s." % (nth, history))
    if bad:
        lines.append("%d line(s) of the alert store would not parse, so today's count may be short; this kill pages "
                     "on its own row." % bad)
    lines.append("A killed cleanup can leave a temporary pack as large as the repository in the checker clone; it is "
                 "re-run at the next timer, and its leftovers are pruned after two weeks.")
    lines += ["", RESOLVE_ONLY + " A folded row's mute ends when the UTC date turns.", OWNER]
    meta = {"source": "governance-checker-gc", "unit": unit, "result": result, "exit_code": code,
            "exit_status": status, "invocation_id": inv, "nth_today": nth, "fold": fold, "unparsed_store_lines": bad}
    sev = "warning"
    title = "checker clone cleanup %s (%s)" % ("failed again today" if fold else "failed", result)
    return {"key": key, "severity": sev, "title": title, "body": "\n".join(lines), "metadata": meta}


def cmd_failed(unit: str, environ=None, now=None, mint_fn=None, store=None) -> int:
    environ = dict(os.environ if environ is None else environ)
    if unit != GC_UNIT:
        log("REFUSED: unexpected unit name %r" % unit)
        return 2
    missing = [k for k in ("MONITOR_SERVICE_RESULT", "MONITOR_INVOCATION_ID") if not environ.get(k)]
    if missing:
        log("REFUSED: systemd did not pass %s; this handler must be the templated OnFailure of ONE unit"
            % ", ".join(missing))
        return 3
    try:
        rows, bad = read_rows(store or STORE)
    except OSError as exc:
        log("PAGE_FAILED: the alert store %s cannot be read (%s); the page fails with it. The gc unit stays failed "
            "and its journal holds the kill." % (store or STORE, exc))
        return 1
    page = failure_page(unit, environ, rows, bad, now or datetime.now(timezone.utc))
    ok = (mint_fn or mint)(severity=page["severity"], dedupe_key=page["key"], title=page["title"], body=page["body"],
                           metadata=page["metadata"])
    return 0 if ok else 1


def main(argv: list[str]) -> int:
    if len(argv) == 2 and argv[1] == "run":
        return cmd_run()
    if len(argv) == 3 and argv[1] == "failed":
        return cmd_failed(argv[2])
    print("usage: checker_gc.py run | failed <unit>", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
