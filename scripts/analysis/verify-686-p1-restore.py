#!/usr/bin/env python3
"""Compare a pinned KD-250 backup and restore, without returning file contents.

The caller supplies operator-pinned inputs. This module does not grant access,
enforce one-use authorization, or attest to a caller's identity.
"""

import argparse
import hashlib
import json
import os
import re
import stat
from pathlib import Path


BLOCK_SIZE = 64 * 1024
ID = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}")
DIGEST = re.compile(r"[0-9a-f]{64}")


class Refusal(Exception):
    """Fixed result code safe to return to the independent reader."""


def compare_members(sealed, restored, expected_length, expected_digest):
    sealed_hash = hashlib.sha256()
    restored_hash = hashlib.sha256()
    length = 0
    while True:
        original = sealed.read(BLOCK_SIZE)
        copy = restored.read(BLOCK_SIZE)
        if original != copy:
            raise Refusal("byte-mismatch")
        if not original:
            break
        length += len(original)
        if length > expected_length:
            raise Refusal("length-mismatch")
        sealed_hash.update(original)
        restored_hash.update(copy)
    if length != expected_length:
        raise Refusal("length-mismatch")
    if sealed_hash.hexdigest() != expected_digest or restored_hash.hexdigest() != expected_digest:
        raise Refusal("manifest-mismatch")


def require_directory(path):
    if not path.is_absolute() or path.resolve(strict=True) != path:
        raise Refusal("invalid-directory")
    identity = path.lstat()
    if not stat.S_ISDIR(identity.st_mode):
        raise Refusal("invalid-directory")
    return identity


def manifest_object(pairs):
    fields = {}
    for name, value in pairs:
        if name in fields:
            raise Refusal("duplicate-manifest-key")
        fields[name] = value
    return fields


def read_manifest(path, expected_digest, observation):
    if not path.is_absolute() or path.resolve(strict=True) != path:
        raise Refusal("invalid-manifest")
    with open_member(path) as manifest_file:
        before = os.fstat(manifest_file.fileno())
        manifest = manifest_file.read()
        require_unchanged(before, os.fstat(manifest_file.fileno()))
        require_unchanged(before, path.lstat())
    if not DIGEST.fullmatch(expected_digest) or hashlib.sha256(manifest).hexdigest() != expected_digest:
        raise Refusal("manifest-pin-mismatch")
    document = json.loads(manifest, object_pairs_hook=manifest_object)
    if not ID.fullmatch(observation) or document.get("observation_id") != observation:
        raise Refusal("observation-mismatch")
    rows = document.get("members")
    if not isinstance(rows, list) or not rows:
        raise Refusal("invalid-members")
    members = {}
    for row in rows:
        name, length, digest = row["id"], row["bytes"], row["sha256"]
        if not ID.fullmatch(name) or name in members or type(length) is not int or length < 0:
            raise Refusal("invalid-members")
        if not DIGEST.fullmatch(digest):
            raise Refusal("invalid-members")
        members[name] = (length, digest)
    return members


def open_member(path):
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
    flags |= getattr(os, "O_BINARY", 0) | getattr(os, "O_NONBLOCK", 0)
    original = path.lstat()
    if not stat.S_ISREG(original.st_mode) or original.st_nlink != 1:
        raise Refusal("invalid-member")
    descriptor = os.open(path, flags)
    try:
        if not os.path.samestat(original, os.fstat(descriptor)):
            raise Refusal("member-changed")
        file = os.fdopen(descriptor, "rb")
    except BaseException:
        os.close(descriptor)
        raise
    return file


def require_unchanged(before, current):
    if not os.path.samestat(before, current) or current.st_nlink != 1:
        raise Refusal("member-changed")
    if (before.st_size, before.st_mtime_ns) != (current.st_size, current.st_mtime_ns):
        raise Refusal("member-changed")
    # Windows path and descriptor stat calls can report different ctime meanings.
    if os.name == "posix" and before.st_ctime_ns != current.st_ctime_ns:
        raise Refusal("member-changed")


def verify(sealed, restored, manifest, digest, observation):
    sealed_directory = require_directory(sealed)
    restored_directory = require_directory(restored)
    if sealed == restored or sealed in restored.parents or restored in sealed.parents:
        raise Refusal("shared-directory")
    if os.path.samestat(sealed_directory, restored_directory):
        raise Refusal("shared-directory")
    members = read_manifest(manifest, digest, observation)
    if {member.name for member in sealed.iterdir()} != members.keys():
        raise Refusal("sealed-inventory-mismatch")
    if {member.name for member in restored.iterdir()} != members.keys():
        raise Refusal("restore-inventory-mismatch")

    receipt = []
    measured = {}
    identities = set()
    for name, (length, member_digest) in sorted(members.items()):
        source, copy = sealed / name, restored / name
        with open_member(source) as left, open_member(copy) as right:
            source_stat = os.fstat(left.fileno())
            copy_stat = os.fstat(right.fileno())
            for identity in (source_stat, copy_stat):
                key = (identity.st_dev, identity.st_ino)
                if key in identities:
                    raise Refusal("shared-member")
                identities.add(key)
            if source_stat.st_size != length or copy_stat.st_size != length:
                raise Refusal("length-mismatch")
            compare_members(left, right, length, member_digest)
            require_unchanged(source_stat, os.fstat(left.fileno()))
            require_unchanged(copy_stat, os.fstat(right.fileno()))
        measured[source] = source_stat
        measured[copy] = copy_stat
        receipt.append({"id": name, "bytes": length, "sha256": member_digest})
    for path, before in ((sealed, sealed_directory), (restored, restored_directory)):
        after = require_directory(path)
        if not os.path.samestat(before, after) or before.st_mtime_ns != after.st_mtime_ns:
            raise Refusal("directory-changed")
        if {member.name for member in path.iterdir()} != members.keys():
            raise Refusal("directory-changed")

    for path, before in measured.items():
        require_unchanged(before, path.lstat())
    inputs = json.dumps([observation, digest, str(sealed), str(restored)], separators=(",", ":"))
    return {
        "status": "match",
        "observation_id": observation,
        "manifest_sha256": digest,
        "inputs_sha256": hashlib.sha256(inputs.encode()).hexdigest(),
        "members": receipt,
    }


class QuietParser(argparse.ArgumentParser):
    def error(self, message):
        raise Refusal("invalid-invocation")


def main():
    parser = QuietParser(description=__doc__)
    parser.add_argument("--sealed", type=Path, required=True)
    parser.add_argument("--restored", type=Path, required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--manifest-sha256", required=True)
    parser.add_argument("--observation", required=True)
    try:
        args = parser.parse_args()
        result = verify(args.sealed, args.restored, args.manifest, args.manifest_sha256, args.observation)
    except Refusal as error:
        print(json.dumps({"status": "refused", "reason": str(error)}))
        return 1
    except (OSError, RuntimeError, ValueError, TypeError, KeyError, AttributeError):
        print(json.dumps({"status": "refused", "reason": "unreadable-evidence"}))
        return 1
    print(json.dumps(result, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
