"""
token-watch — the Birth Cap's page sender. (B-TOKEN-WATCH-BIRTH-CAP; moved here by #1269)

The Birth Cap tick (`birthcap.py --tick`, as tokenwatch) decides whether the
Helius birth subscription is ON or OFF and leaves the pages it wants sent in
state (`BIRTHCAP_RESULT`). The tick cannot run the trading app's alert command,
so the unit's ExecStartPost runs THIS, as root, to mint them — the same split
as `feed_watch.py --check` / `--mint`.

★ WHY IT LIVES IN ops/ (#1269, Langston 1577537657658015776): the mint used to
  be a function inside `birthcap.py` that imported `alert_mint` from here. That
  put a page-sending path INSIDE the collector — the one boundary
  `test_ops_boundary` exists to keep — and made `birthcap.py` the second
  collector module that runs a local program. Moving it here keeps every
  outward call site in the collector enumerated (`test_pipeline` §6).

Imports: `config` and `store` only (`test_ops_boundary`'s ALLOWED_FOR_OPS).
`store` is the state-file reader and writer; it is neither provider- nor
budget-facing, and it was already in ops/'s transitive closure through
`liveness`, so allowing it directly moves neither check 4 nor check 5.

Run as: birthcap_mint.py --mint (ExecStartPost of token-watch-birthcap.service, as root).
"""
from __future__ import annotations

import logging
import os
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import alert_mint  # noqa: E402  (ops/, beside this file)
from config import BIRTHCAP_CARRY, BIRTHCAP_RESULT, STATE_DIR  # noqa: E402
from store import load_state, save_state  # noqa: E402

UTC = timezone.utc
LOG = logging.getLogger("token-watch.birthcap")
# pages a failed mint could not deliver, re-offered by every later mint (Langston §13 (i)): bounded in count and age
CARRY_MAX = 50
CARRY_MAX_AGE = timedelta(hours=24)
# ⛔ THE UNIT'S TimeoutStartSec=120 COVERS THE ExecStartPost MINT (measured 2026-11-16: a oneshot with a 5 s start timeout
#    killed its 10 s ExecStartPost). alert_mint's own 120 s per call can therefore never fire: systemd kills the run
#    first and the carry is never saved. So each call is cut at MINT_CALL_TIMEOUT_S and no call STARTS after
#    MINT_BUDGET_S — worst case 60 + 30 = 90 s, inside 120 — and whatever was not tried is carried (Langston, finding 3).
MINT_CALL_TIMEOUT_S = 30
MINT_BUDGET_S = 60
# The unit's start-job budget, shared by ExecStart (the tick) and ExecStartPost (the mint) — the clock the mint's budget is
# anchored to (Langston, Step-9 carry finding). test_birthcap reads TimeoutStartSec= from the unit and asserts this equals it.
UNIT_START_TIMEOUT_S = 120
MINT_MARGIN_S = 10
# ⛔ THIS RELIES ON alert_mint.py catching EVERY exception from run() (its `except Exception`): the TimeoutExpired our
#    30 s cut produces must come back as a failed mint (False -> carried), not escape the loop and lose the carry. If that
#    except is ever narrowed, the timeout cut turns back into the defect it cures.
RESULT_MAX_AGE = timedelta(minutes=5)


def _now() -> datetime:
    return datetime.now(UTC)


def _ts(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def _bounded_run(argv, **kw):
    """subprocess.run's contract with the per-call timeout cut to MINT_CALL_TIMEOUT_S — and on a timeout the WHOLE process
    GROUP is killed, not just the direct child (Langston Step-9 rider 2). subprocess.run kills only the child: a node
    grandchild survives (he measured one writing 6 s after its parent died), and TWO overlapping npm+node runs exceed the
    unit's TasksMax=64 — measured 2026-11-16: both abort rc 134 at a peak of 64 tasks — so the next page would abort too."""
    import signal
    import subprocess
    timeout = min(float(kw.pop("timeout", None) or MINT_CALL_TIMEOUT_S), float(MINT_CALL_TIMEOUT_S))
    capture = kw.pop("capture_output", False)
    if capture:
        kw["stdout"], kw["stderr"] = subprocess.PIPE, subprocess.PIPE
    with subprocess.Popen(argv, start_new_session=True, **kw) as proc:
        try:
            out, err = proc.communicate(timeout=timeout)
        except subprocess.TimeoutExpired:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except (ProcessLookupError, PermissionError):
                proc.kill()
            # ⛔ WAIT ON THE PROCESS, NOT ITS PIPES (Langston Step-9 BLOCKER `:565`): a descendant that left the group
            #    (setsid) still holds the inherited stdout, so a second communicate() would block for ITS lifetime — past
            #    the unit's start timeout, and the carry save never runs. communicate() already put the partial output on
            #    the TimeoutExpired it raised; the bare raise keeps it (stdlib subprocess.run does the same).
            proc.wait()
            raise
    return subprocess.CompletedProcess(argv, proc.returncode, out, err)


def mint(now: datetime | None = None, mint_fn=None, clock=None) -> int:
    """ExecStartPost, as root: mint what this tick left. Refuses a result older than RESULT_MAX_AGE."""
    now = now or _now()
    if clock is None:
        import time
        clock = time.monotonic
    if mint_fn is None:
        def mint_fn(**k):
            return alert_mint.mint(run=_bounded_run, **k)
    res = load_state(BIRTHCAP_RESULT, {})
    try:
        checked = _ts(res["checked_at"])
    except (KeyError, TypeError, ValueError):
        LOG.error("birthcap mint: no tick result to read")
        return 1
    if now - checked > RESULT_MAX_AGE:
        LOG.error("birthcap mint: the tick result is from %s — not this run's", res["checked_at"])
        return 1
    # ⛔ A FAILED MINT USED TO DISCARD ITS PAGES (2026-11-16 11:00Z: the false divergence page never reached the
    #    queue). The hourly cross-check pages are made ONCE per hour, so a lost one is lost for good. Undelivered pages
    #    are carried in state and offered again by every later mint until one lands, bounded by CARRY_MAX / CARRY_MAX_AGE.
    carry = load_state(BIRTHCAP_CARRY, {}).get("pages", [])
    # NEWEST FIRST (this tick's pages, then the carry); a key in both keeps this tick's text and the EARLIEST
    # carried_at, so the 24 h bound measures how long the page has been undeliverable (Langston, finding 2)
    pending, at = [], {}
    for p in list(res.get("pages", [])) + carry:
        k = p["dedupe_key"]
        stamp = p.get("carried_at") or now.isoformat()
        if k in at:
            at[k] = min(at[k], stamp, key=_ts)                # compared as times, not as strings
            continue
        at[k] = stamp
        pending.append(p)
    pending = [dict(p, carried_at=at[p["dedupe_key"]]) for p in pending]
    # the budget is anchored to the TICK's start (`checked`), not the mint's: TimeoutStartSec covers both, and a tick can
    # spend ~60 s on its own vendor calls (usage, GET, PUT at providers.TIMEOUT 20 s each) before the mint begins
    budget = min(float(MINT_BUDGET_S),
                 UNIT_START_TIMEOUT_S - (now - checked).total_seconds() - MINT_CALL_TIMEOUT_S - MINT_MARGIN_S)
    if not os.environ.get("INVOCATION_ID"):
        # a HAND-RUN `--mint` is not inside the unit's start job, so its timeout does not apply (rider 1b): full budget
        budget = float(MINT_BUDGET_S)
    failed, start = [], clock()
    for p in pending:
        if clock() - start > budget:
            failed.append(dict(p, _untried=True))         # not tried this run: carried, never dropped for want of time
            continue
        if not mint_fn(severity=p["severity"], dedupe_key=p["dedupe_key"], title=p["title"], body=p["body"]):
            failed.append(p)
    untried = sum(1 for p in failed if p.get("_untried"))
    if untried:
        # ⛔ SAY WHY (rider 1): unit_failed freezes the FIRST failure's journal body, so a silent deferral would mint a
        #    unit-failed row with no cause in it, and every later one would add nothing
        LOG.error("birthcap mint: %d page(s) DEFERRED unsent — the tick result is %.0f s old, leaving a mint budget of "
                  "%.0f s inside the unit's %d s start job; carried to the next mint",
                  untried, (now - checked).total_seconds(), budget, UNIT_START_TIMEOUT_S)
    failed = [{k: v for k, v in p.items() if k != "_untried"} for p in failed]
    # the count bound keeps the NEWEST (failed is newest-first): the current state of an incident outranks its history
    kept = [p for p in failed if now - _ts(p["carried_at"]) <= CARRY_MAX_AGE][:CARRY_MAX]
    if kept or carry:
        save_state(BIRTHCAP_CARRY, {"pages": kept, "updated_at": now.isoformat()})
        if getattr(os, "geteuid", lambda: -1)() == 0:     # the mint runs as root; keep the file the store user's
            import shutil
            try:
                shutil.chown(f"{STATE_DIR}/{BIRTHCAP_CARRY}.json", "tokenwatch", "tokenwatch")
            except (LookupError, OSError) as exc:         # best-effort: only the mint (root) reads the carry
                LOG.warning("birthcap mint: could not hand the carry file to tokenwatch: %s", exc)
    if len(failed) > len(kept):
        LOG.error("birthcap mint: %d undelivered page(s) dropped past the carry bound", len(failed) - len(kept))
    return 1 if failed else 0


def main(argv: list[str]) -> int:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if argv[1:] == ["--mint"]:
        return mint()
    print("usage: birthcap_mint.py --mint", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
