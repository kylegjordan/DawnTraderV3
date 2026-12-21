#!/usr/bin/env python3
"""Run the KD-250 manifest controls against the verifier CLI with test data."""

import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


VERIFIER = Path(__file__).with_name("verify-686-p1-restore.py")
OBSERVATION = "kd250-test"


class ManifestTests(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory(prefix="kd250-manifest-test-")
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name).resolve()
        self.sealed = self.root / "sealed"
        self.restored = self.root / "restored"
        self.sealed.mkdir()
        self.restored.mkdir()
        self.manifest = self.root / "manifest.json"

    def add_member(self, name, data):
        (self.sealed / name).write_bytes(data)
        (self.restored / name).write_bytes(data)
        return {"id": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}

    def check_receipt(self, manifest_text, status):
        body = manifest_text.encode("utf-8")
        self.manifest.write_bytes(body)
        command = [
            sys.executable, str(VERIFIER), "--sealed", str(self.sealed),
            "--restored", str(self.restored), "--manifest", str(self.manifest),
            "--manifest-sha256", hashlib.sha256(body).hexdigest(),
            "--observation", OBSERVATION,
        ]
        result = subprocess.run(command, capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, status)
        self.assertEqual(result.stderr, "")
        return json.loads(result.stdout)

    def test_valid_member_inventories(self):
        members = [self.add_member("current", b"synthetic current fixture")]
        receipt = self.check_receipt(json.dumps({"observation_id": OBSERVATION, "members": members}), 0)
        self.assertEqual(receipt["status"], "match")
        self.assertEqual(receipt["members"], members)

        members.append(self.add_member("prior", b"synthetic retained fixture"))
        receipt = self.check_receipt(json.dumps({"observation_id": OBSERVATION, "members": members}), 0)
        self.assertEqual(receipt["status"], "match")
        self.assertEqual(receipt["members"], members)

    def test_duplicate_manifest_keys_refuse_even_with_a_matching_pin(self):
        members = [self.add_member("current", b"synthetic current fixture")]
        inventory = json.dumps(members)
        header = f'{{"observation_id": {json.dumps(OBSERVATION)}, "members": {inventory},'
        for repeated_field in (f'"members": {inventory}', '"note": {"version": 1, "version": 1}'):
            with self.subTest(field=repeated_field):
                receipt = self.check_receipt(header + repeated_field + "}", 1)
                self.assertEqual(receipt, {"status": "refused", "reason": "duplicate-manifest-key"})


if __name__ == "__main__":
    unittest.main()
