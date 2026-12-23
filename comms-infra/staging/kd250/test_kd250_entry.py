#!/usr/bin/env python3
"""Disposable-fixture test of the KD-250 forced entry point (synthetic files only; no staging access).

Run: python comms-infra/staging/kd250/test_kd250_entry.py   (exit 0 = every case behaved as expected)
"""
import contextlib
import hashlib
import importlib.util
import io
import json
import os
import shutil
import sys
import tempfile
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
COMPARATOR = os.path.join(REPO, "scripts", "analysis", "verify-686-p1-restore.py")
spec = importlib.util.spec_from_file_location("kd250_entry", os.path.join(HERE, "kd250_entry.py"))
entry = importlib.util.module_from_spec(spec)
spec.loader.exec_module(entry)


def make_set(root, obs, mutate=False):
    sealed, restored = os.path.join(root, obs + ".sealed"), os.path.join(root, obs + ".restored")
    os.mkdir(sealed)
    os.mkdir(restored)
    members = []
    for name, size in (("m0.json", 854), ("m1.json", 70000)):
        data = os.urandom(size)
        open(os.path.join(sealed, name), "wb").write(data)
        copy = bytes([data[0] ^ 1]) + data[1:] if (mutate and name == "m0.json") else data
        open(os.path.join(restored, name), "wb").write(copy)
        members.append({"id": name, "bytes": size, "sha256": hashlib.sha256(data).hexdigest()})
    body = json.dumps({"observation_id": obs, "members": members}).encode()
    manifest = os.path.join(root, obs + ".manifest.json")
    open(manifest, "wb").write(body)
    return sealed, restored, manifest, hashlib.sha256(body).hexdigest()


def arm(root, obs, cutoff, extra=None):
    sealed, restored, manifest, digest = obs
    doc = {"observation": os.path.basename(manifest)[:-len(".manifest.json")], "manifest": manifest,
           "manifest_sha256": digest, "sealed": sealed, "restored": restored, "cutoff_utc": cutoff,
           "claim_dir": os.path.join(root, "claims"), "comparator": COMPARATOR}
    doc.update(extra or {})
    path = os.path.join(root, "armed.json")
    open(path, "w").write(json.dumps(doc))
    return path


def call(path, verb):
    if verb is None:
        os.environ.pop("SSH_ORIGINAL_COMMAND", None)
    else:
        os.environ["SSH_ORIGINAL_COMMAND"] = verb
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        rc = entry.main(path)
    lines = out.getvalue().strip().splitlines()
    assert len(lines) == 1, "entry point must print exactly one line, got %r" % lines
    return rc, json.loads(lines[0]), out.getvalue()


def main():
    root = tempfile.mkdtemp(prefix="kd250-fixture-")
    os.mkdir(os.path.join(root, "claims"))
    future = (datetime.now(timezone.utc) + timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%SZ")
    past = (datetime.now(timezone.utc) - timedelta(minutes=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    good = make_set(root, "obs-match")
    bad = make_set(root, "obs-mismatch", mutate=True)
    results, failures = [], 0

    def case(name, path, verb, want_rc, want):
        nonlocal failures
        rc, doc, raw = call(path, verb)
        ok = rc == want_rc and all(doc.get(k) == v for k, v in want.items())
        ok = ok and root not in raw and "m0.json" not in raw.replace('"id": "m0.json"', "")
        results.append("%s %s rc=%d %s" % ("PASS" if ok else "FAIL", name, rc, json.dumps(doc, sort_keys=True)[:160]))
        failures += 0 if ok else 1

    missing = os.path.join(root, "absent.json")
    case("no-verb-refused-before-arming", missing, None, 1, {"reason": "verb-refused"})
    case("wrong-verb-refused-before-arming", missing, "verify; id", 1, {"reason": "verb-refused"})
    case("shell-verb-refused", missing, "sh", 1, {"reason": "verb-refused"})
    # Langston 6a condition (1585189862477275249): exact equality, no normalisation; these two fence .strip()/.lower()
    case("trailing-space-verb-refused", missing, "verify ", 1, {"reason": "verb-refused"})
    case("upper-case-verb-refused", missing, "VERIFY", 1, {"reason": "verb-refused"})
    case("not-armed", missing, "verify", 1, {"reason": "not-armed"})
    case("extra-arming-field", arm(root, good, future, {"x": "y"}), "verify", 1, {"reason": "not-armed"})
    case("expired", arm(root, good, past), "verify", 1, {"reason": "expired"})
    p = arm(root, good, future)
    case("match", p, "verify", 0, {"status": "match", "observation_id": "obs-match"})
    case("replay-refused", p, "verify", 1, {"reason": "observation-consumed"})
    case("same-length-mismatch-refused", arm(root, bad, future), "verify", 1, {"reason": "byte-mismatch"})
    shutil.rmtree(root)
    print("\n".join(results))
    print("%d of %d cases as expected" % (len(results) - failures, len(results)))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
