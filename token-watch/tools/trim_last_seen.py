"""
token-watch -- ONE RECORDED STEP: trim `state/last_seen.json` OFFLINE, once, with the run's own predicate.
(B-TOKEN-WATCH P10 memory leg, 2026-12-28.)

WHY OFFLINE, measured on staging 2026-12-28 (/srv/token-watch-review/followup-memory-storesplit/p10_trim_probe.json):
the follow-up's peak is the whole-file load plus the tombstone set. A trim inside the run only shrinks the file for
the NEXT run -- the run that applies it still loads every entry (full load + build 486,228 KiB, trim-then-build
462,856 KiB: freed entries stay in the allocator). Loading a trimmed file gives 278,748 KiB. So the first graded run
must START from a trimmed file, which only a step between runs can give.

It removes exactly what the run's own save removes (`follow_up.last_seen_carries_nothing`), takes the periodic lock so
no run is mid-flight, keeps a before-copy beside the file (refusing if one already exists), and writes with the run's
own atomic `save_state`. Without --apply it reads and prints, and writes nothing.

⛔ THE BEFORE-COPY HAS A REMOVAL POINT (Langston 1586975615100133417 F3; CLAUDE.md rule 18 (b)): it is ~93 MB in
STATE_DIR and nothing sweeps it. It is the trim's only rollback, so it stays until the first follow-up run started
from the trimmed file grades PASS in tools/p10_r3_grade.py -- a positive set, because PASS entails a receipt, a kept
cursor and real sampling (Langston 1586994630564778196 F1: a lock skip never loaded the file, NO-RECEIPT is a hand
read, and BOUND-BREACHED is the case the copy exists for). Then it is removed by hand
(`rm <state>/last_seen.json.before-p10-trim`), and the P10 record notes the run, the grade and the removal. NOTHING
CARRIES IT and the P10 record is the only keeper (Langston 1587010101846474846 F-1): a second --apply would refuse
while the copy exists, but the step is never run twice; ops/store_watch.py's split is a total per top-level entry, so
a 93 MB file inside the multi-GB `state` total is never named; and its standing row's body is frozen at mint, so a
copy made after the row minted does not appear in it at all.

Run as tokenwatch:  python3 tools/trim_last_seen.py [--apply]
Prints one JSON receipt (counts, both sha256s, the before-copy path).  Exit: 0 done (or dry run) · 2 refused.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from follow_up import last_seen_carries_nothing  # noqa: E402
from store import load_state, periodic_lock, save_state, state_path  # noqa: E402

NAME = "last_seen"
BEFORE_SUFFIX = ".before-p10-trim"


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args(argv)
    path = state_path(NAME)
    before_copy = path + BEFORE_SUFFIX
    with periodic_lock("trim-last-seen") as held:
        if not held:
            print("REFUSED: another periodic job holds the lock", file=sys.stderr)
            return 2
        if not os.path.exists(path):
            print("REFUSED: %s does not exist -- nothing to trim, and absence is not an empty map" % path,
                  file=sys.stderr)
            return 2
        if a.apply and os.path.exists(before_copy):
            print("REFUSED: the before-copy %s already exists; a second trim would overwrite the only copy of the "
                  "original" % before_copy, file=sys.stderr)
            return 2
        sha_before = sha256(path)
        prev = load_state(NAME, {})
        if not isinstance(prev, dict):
            print("REFUSED: %s is not a JSON object" % path, file=sys.stderr)
            return 2
        kept = {m: v for m, v in prev.items() if not last_seen_carries_nothing(v)}
        receipt = {
            "at": datetime.now(timezone.utc).isoformat(),
            "path": path,
            "applied": bool(a.apply),
            "entries_before": len(prev),
            "entries_kept": len(kept),
            "entries_trimmed": len(prev) - len(kept),
            "bytes_before": os.path.getsize(path),
            "sha256_before": sha_before,
        }
        del prev
        if a.apply:
            shutil.copy2(path, before_copy)
            if sha256(before_copy) != sha_before:
                os.remove(before_copy)
                print("REFUSED: the before-copy does not match the original; nothing was changed", file=sys.stderr)
                return 2
            save_state(NAME, kept)
            receipt.update({"before_copy": before_copy, "bytes_after": os.path.getsize(path),
                            "sha256_after": sha256(path)})
        print(json.dumps(receipt, sort_keys=True))
        return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
