#!/usr/bin/python3 -I
"""KD-250 #686 P1 forced entry point: one graded, metadata-only comparison per armed observation.

Installed root-owned at /usr/local/lib/kd250/kd250_entry.py and named in the temporary account's root-owned
authorized_keys line as `restrict,expiry-time="...",command="/usr/local/lib/kd250/kd250_entry.py"`, so sshd runs
it for every login of that key whatever the client asked for. It runs under the temporary account's own UID.

What it does, in order, and nothing else:
  1. The client's requested command (SSH_ORIGINAL_COMMAND) must be exactly the fixed verb `verify`. Anything else,
     including no command (an interactive login), is refused BEFORE any evidence or arming file is opened.
  2. Reads the root-owned arming file (fixed path). The client supplies no path, argument, environment or input.
  3. Refuses at or after the arming file's hard UTC cutoff.
  4. Takes the observation's claim with an exclusive create in the claim directory. A claim that already exists means
     the observation is consumed: refused, never re-graded.
  5. Runs the reviewed comparator (`verify-686-p1-restore.py`, root-owned copy) with the operator-pinned inputs, a
     clean environment and a run limit that ends at the cutoff. Prints only the comparator's one JSON line.

It grants no access, cannot prove revocation and does not attest who holds the key: the host receipt (auth log
fingerprint, UID, groups) and the admin tool's revoke/deny proof do that.
"""

import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone

ARMING = "/etc/kd250/armed.json"    # fixed; the fixture tests call main() with their own path, nothing else can
VERB = "verify"
FIELDS = ("observation", "manifest", "manifest_sha256", "sealed", "restored", "cutoff_utc", "claim_dir",
          "comparator")


def refuse(reason):
    print(json.dumps({"status": "refused", "reason": reason}))
    return 1


def main(arming_path=ARMING):
    if os.environ.get("SSH_ORIGINAL_COMMAND", None) != VERB:
        return refuse("verb-refused")
    try:
        with open(arming_path, "rb") as handle:
            arming = json.loads(handle.read())
    except (OSError, ValueError):
        return refuse("not-armed")
    if not isinstance(arming, dict) or sorted(arming) != sorted(FIELDS) or \
            not all(isinstance(arming[f], str) and arming[f] for f in FIELDS):
        return refuse("not-armed")
    try:
        cutoff = datetime.strptime(arming["cutoff_utc"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    except ValueError:
        return refuse("not-armed")
    remaining = (cutoff - datetime.now(timezone.utc)).total_seconds()
    if remaining <= 0:
        return refuse("expired")
    claim = os.path.join(arming["claim_dir"], arming["observation"] + ".claimed")
    try:
        fd = os.open(claim, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_NOFOLLOW", 0), 0o600)
    except FileExistsError:
        return refuse("observation-consumed")
    except OSError:
        return refuse("claim-unavailable")
    os.write(fd, ("%d %s\n" % (os.getuid() if hasattr(os, "getuid") else -1,
                               time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))).encode())
    os.close(fd)
    argv = [sys.executable, "-I", arming["comparator"],
            "--sealed", arming["sealed"], "--restored", arming["restored"],
            "--manifest", arming["manifest"], "--manifest-sha256", arming["manifest_sha256"],
            "--observation", arming["observation"]]
    try:
        done = subprocess.run(argv, capture_output=True, text=True, timeout=max(1.0, remaining),
                              env={"PATH": "/usr/bin:/bin", "LANG": "C.UTF-8"}, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        return refuse("cutoff-reached")
    except OSError:
        return refuse("comparator-unavailable")
    lines = done.stdout.strip().splitlines()
    try:
        result = json.loads(lines[-1]) if len(lines) == 1 else None
    except ValueError:
        result = None
    if not isinstance(result, dict) or result.get("status") not in ("match", "refused"):
        return refuse("comparator-output-invalid")
    print(json.dumps(result, sort_keys=True))
    return 0 if result["status"] == "match" and done.returncode == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
