#!/usr/bin/env python3
"""Build the frozen P10 toy fixture and its sealed manifest, outside any replay arm.

The inputs are exactly those written by StartupReplayTest.setUp in
tests/test_replay_followup_startup.py at 136e8c093, at the frozen clock
2026-12-18T10:20:00Z. The manifest uses the runner's own selectors, sorted keys,
compact separators and one final LF. The caller compares the printed length and
SHA-256 with the pinned 743 B / 710b143c... before using anything built here.

  p10_rehearsal_fixture.py --root DIR --manifest FILE

DIR must not exist. Nothing outside DIR and FILE is written; no provider is called.
"""

import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

NOW = datetime(2026, 12, 18, 10, 20, tzinfo=timezone.utc)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    root.mkdir(mode=0o700)  # refuses an existing directory
    os.environ["TOKEN_WATCH_ROOT"] = str(root)
    tools = Path(__file__).resolve().parent
    sys.path.insert(0, str(tools.parent))
    sys.path.insert(0, str(tools))
    import follow_up
    import store
    from replay_followup_startup import INPUT_DIRS, OPTIONAL_STATE, REQUIRED_INPUTS

    # Exactly StartupReplayTest.setUp, with LF bytes written explicitly (write_text is CRLF on Windows).
    store.ensure_dirs()
    store.save_state("follow_up_cursor", {"last_bucket": "2026-12-18T09"})
    store.save_state("last_seen", {"KNOWN": {"alive": True}})
    Path(store.tombstone_path()).write_bytes(b'{"mint":"DEAD"}\n')
    due = {"mint": "DUE", "due_at": "2026-12-18T10:01:00+00:00", "age": "1h", "deferrals": 1}
    Path(store.due_path(NOW)).write_bytes((json.dumps(due) + "\n").encode())
    spend = {"ts": NOW.isoformat(), "kind": "birth", "n": 1}
    Path(follow_up.budget.journal_path(NOW)).write_bytes((json.dumps(spend) + "\n").encode())

    # The runner's own selection (validate_manifest), so the manifest cannot drift from it.
    expected = REQUIRED_INPUTS | {f"state/{name}.json" for name in OPTIONAL_STATE}
    journals = [follow_up.budget.journal_path(NOW)]
    journals.extend(f"{store.STATE_DIR}/{store.JOURNAL_PREFIX}{month}{store.JOURNAL_SUFFIX}"
                    for month in store.closed_journal_months(NOW))
    buckets = [store.due_path(hour) for hour in follow_up._buckets_to_read(NOW)]
    expected.update(Path(p).relative_to(root).as_posix() for p in journals + buckets)
    files = {}
    for name in sorted(expected):
        path = root / name
        if path.exists():
            data = path.read_bytes()
            files[name] = {"bytes": len(data), "sha256": sha256(data).hexdigest()}
        else:
            files[name] = None
    present = {p.relative_to(root).as_posix() for d in INPUT_DIRS for p in (root / d).iterdir()}
    if present != {n for n, r in files.items() if r is not None}:
        print("fixture refused: files outside the manifest selection", file=sys.stderr)
        return 2
    blob = (json.dumps({"files": files, "utc": NOW.isoformat()}, sort_keys=True, separators=(",", ":")) + "\n").encode()
    with open(args.manifest, "xb") as out:
        out.write(blob)
    print(json.dumps({"manifest_bytes": len(blob), "manifest_sha256": sha256(blob).hexdigest(),
                      "present": len(present), "absent": sum(r is None for r in files.values())}, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
