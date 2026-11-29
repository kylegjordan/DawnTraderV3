"""Offline controls for the exact host-local command. Uses a private temp tree only."""

from collections import Counter
import hashlib
from importlib.machinery import SourceFileLoader
from importlib.util import module_from_spec, spec_from_loader
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Event, Thread
import time
from types import SimpleNamespace
import unittest
from unittest.mock import patch


sys.dont_write_bytecode = True
if sys.platform == "win32":
    # The format and authorization negatives also run without the Linux file fixtures.
    sys.modules.setdefault("fcntl", SimpleNamespace())
    sys.modules.setdefault("pwd", SimpleNamespace())
loader = SourceFileLoader("pfc_operator", str(Path(__file__).resolve().parents[1] / "dt-pfc-obj5"))
operator = module_from_spec(spec_from_loader(loader.name, loader))
loader.exec_module(operator)

GRANT = {
    "id": "12345678-abcd-1234-abcd-123456789012", "build": "a" * 40,
    "hostBoot": "abcdef01-1234-1234-1234-abcdef012345", "pid": 42,
    "startTicks": "600", "startMs": 1_000, "endMs": 2_000,
}
STAGING = Path(__file__).resolve().parents[1]
UNITS = STAGING / "systemd"


def unit_option(unit, name):
    values = [line[len(name) + 1:] for line in (UNITS / unit).read_text().splitlines()
              if line.startswith(name + "=")]
    if len(values) != 1:
        raise AssertionError(f"expected one {name} in {unit}")
    return values[0]


def raw_rows(rows, outcome="complete"):
    payload = b"".join(json.dumps(row).encode() + b"\n" for row in rows)
    counts = dict(Counter(row["kind"] for row in rows))
    counts["terminal"] = 1
    end = len(rows) + 1
    terminal = {
        "seq": end, "kind": "terminal", "outcome": outcome, "reason": "fixture",
        "start": 1, "end": end, "counts": counts, "payloadBytes": len(payload),
        "payloadSha256": hashlib.sha256(payload).hexdigest(),
    }
    return payload + json.dumps(terminal).encode() + b"\n"


def complete_rows(grant=GRANT, accepted_at=1_500):
    kinds = ("arm", "old_state", "replacement_open", "restore_selected", "restore_terminal", "ticker")
    rows = [{"kind": kind, "seq": index} for index, kind in enumerate(kinds, 1)]
    rows[0].update(grant={**grant, "acceptUntilMs": grant["endMs"]}, generation=7, at=accepted_at)
    return rows


class FormatControls(unittest.TestCase):
    def test_non_root_refused_before_lookup_or_verb(self):
        with patch.object(operator.os, "geteuid", return_value=1001, create=True):
            for args in (["arm", GRANT["id"]], ["expire"]):
                with self.assertRaisesRegex(operator.Refused, "staging root required"):
                    operator.run(args)

    def test_root_cannot_create_or_widen_slot_via_arguments(self):
        with patch.object(operator.os, "geteuid", return_value=0, create=True):
            for args in (["arm", GRANT["id"], "--end", "9999"], ["expire", GRANT["id"]]):
                with self.assertRaisesRegex(operator.Refused, "usage"):
                    operator.run(args)

    def test_timer_points_to_the_fixed_private_root_command(self):
        service = "dt-pfc-obj5-expire.service"
        timer = "dt-pfc-obj5-expire.timer"
        self.assertEqual(shlex.split(unit_option(service, "ExecStart")), ["/usr/local/sbin/dt-pfc-obj5", "expire"])
        self.assertEqual(unit_option(service, "Type"), "oneshot")
        self.assertEqual(unit_option(service, "User"), "root")
        self.assertEqual(unit_option(service, "Group"), "root")
        self.assertEqual(unit_option(service, "ReadWritePaths"), str(operator.STATE).replace("\\", "/"))
        self.assertEqual(unit_option(service, "OnFailure"), "dt-unit-failure@dt-pfc-obj5-expire.service")
        self.assertEqual(unit_option(timer, "Persistent"), "true")
        self.assertEqual(unit_option(timer, "WantedBy"), "timers.target")
        self.assertEqual(unit_option(timer, "OnCalendar"), "*-*-* *:00:00 UTC")

    def test_independent_digest_and_sequence_controls(self):
        raw = raw_rows(complete_rows())
        proof = operator.verify_export(raw, GRANT)
        self.assertEqual(proof["sha256"], hashlib.sha256(raw).hexdigest())
        self.assertEqual(proof["end"], 7)
        self.assertEqual(proof["counts"]["ticker"], 1)
        duplicate = complete_rows()
        duplicate[-1]["seq"] -= 1
        for damaged in (raw[:-1], raw.replace(b'"ticker"', b'"altered"', 1), raw_rows(duplicate)):
            with self.assertRaises(operator.Refused):
                operator.verify_export(damaged, GRANT)

    def test_complete_without_required_boundary_and_wrong_grant_refused(self):
        for rows in (complete_rows()[:1], complete_rows({**GRANT, "startTicks": "601"})):
            with self.assertRaises(operator.Refused):
                operator.verify_export(raw_rows(rows), GRANT)


@unittest.skipUnless(sys.platform.startswith("linux"), "requires the real Linux file operations")
class LinuxControls(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory(prefix="pfc-obj5-offline-")
        self.addCleanup(tmp.cleanup)
        self.uid, self.gid = os.geteuid(), os.getegid()
        root = Path(tmp.name)
        self.state, self.home, self.proc = (root / name for name in ("state", "deploy", "proc"))
        self.clock = 1_500
        for name, mode in (("", 0o710), ("approvals", 0o700), ("inbox", 0o750), ("output", 0o700), ("sealed", 0o700)):
            path = self.state / name
            path.mkdir()
            path.chmod(mode)
        (self.home / ".pm2/pids").mkdir(parents=True)
        (self.home / "dawntrader").mkdir()
        (self.proc / "42").mkdir(parents=True)
        (self.proc / "42/cwd").symlink_to(self.home / "dawntrader", target_is_directory=True)
        (self.proc / "sys/kernel/random").mkdir(parents=True)
        (self.proc / "sys/kernel/random/boot_id").write_text(GRANT["hostBoot"] + "\n")
        self.write(self.home / "dawntrader-deploy.record", "sha=" + GRANT["build"] + "\n")
        self.write(self.home / ".pm2/pids/dawntrader-0.pid", "42\n")
        self.set_start("600")
        self.write(self.state / "output/boot.json", json.dumps({key: GRANT[key] for key in operator.BOOT_FIELDS}))
        self.write(self.state / "approvals" / (GRANT["id"] + ".json"), json.dumps(GRANT))
        original_file = operator.bounded_file
        original_directory = operator.directory
        original_publish = operator.publish
        original_lock = operator.locked
        # Fixture files have the local test UID. Exercise the actual Linux modes, lock, no-replace and no-follow I/O.
        for name, value in {
            "STATE": self.state, "DEPLOY_HOME": self.home, "PROC": self.proc,
            "now_ms": lambda: self.clock,
            "bounded_file": lambda path, uid, mode, maximum, gid=None, pending_ack=False, links=(1,): original_file(
                path, self.uid, mode, maximum, gid, pending_ack, links),
            "directory": lambda path, uid, mode, gid=None: original_directory(path, self.uid, mode, gid),
            "publish": lambda path, data, mode, gid=None: self.publish_at_fixture_time(original_publish, path, data, mode),
            "locked": lambda: original_lock(self.uid),
        }.items():
            patcher = patch.object(operator, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)
        uid_patch = patch.object(operator.os, "geteuid", return_value=0)
        uid_patch.start()
        self.addCleanup(uid_patch.stop)
        deploy_patch = patch.object(operator.pwd, "getpwnam", return_value=SimpleNamespace(pw_uid=self.uid, pw_gid=self.gid))
        deploy_patch.start()
        self.addCleanup(deploy_patch.stop)

    @staticmethod
    def write(path, contents):
        path.write_bytes(contents.encode() if isinstance(contents, str) else contents)
        path.chmod(0o600)

    def publish_at_fixture_time(self, publish, path, data, mode):
        publish(path, data, mode)
        if path.parent == self.state / "sealed":
            ns = self.clock * 1_000_000
            os.utime(path, ns=(ns, ns))

    def set_start(self, ticks):
        (self.proc / "42/stat").write_text("42 (dawntrader) S " + " ".join(["0"] * 18 + [ticks]))

    def run_verb(self, verb):
        return operator.run([verb, GRANT["id"]])

    def run_expiry_unit(self):
        command = shlex.split(unit_option("dt-pfc-obj5-expire.service", "ExecStart"))
        return operator.run(command[1:])

    def ack_after_grant(self, permission=None, before_ack=None, hold_link_until=None):
        path = self.state / "inbox/grant.json"
        deadline = time.monotonic() + 2
        while not path.exists() and time.monotonic() < deadline:
            time.sleep(0.005)
        if path.exists() and (permission is None or permission.wait(2)):
            issued = json.loads(path.read_text())
            if before_ack:
                before_ack()
            ack = self.state / "output" / (GRANT["id"] + ".armed.json")
            pending = ack.with_suffix(".tmp")
            self.write(pending, json.dumps({**issued, "generation": 7, "acceptedAt": self.clock}))
            if hold_link_until is None:
                pending.replace(ack)
            else:
                os.link(pending, ack)
                try:
                    hold_link_until.wait(2)
                finally:
                    pending.unlink()

    def arm_with_ack(self):
        worker = Thread(target=self.ack_after_grant)
        worker.start()
        try:
            return self.run_verb("arm")
        finally:
            worker.join()

    def test_arm_once_and_seal_independently_without_replacement(self):
        self.assertEqual(self.arm_with_ack()["generation"], 7)
        with self.assertRaisesRegex(operator.Refused, "already used"):
            self.run_verb("arm")
        path = self.state / "output" / (GRANT["id"] + ".jsonl")
        raw = raw_rows(complete_rows())
        self.write(path, raw)
        first = self.run_verb("readback")
        self.write(path, b"changed by serving process")
        self.assertEqual(self.run_verb("readback"), first)
        self.assertEqual(first["sha256"], hashlib.sha256(raw).hexdigest())
        sealed = self.state / "sealed" / path.name
        self.assertEqual(sealed.read_bytes(), raw)
        self.clock = first["expiresAtMs"]
        with self.assertRaisesRegex(operator.Refused, "retention expired"):
            self.run_verb("readback")
        self.assertTrue(sealed.exists())
        self.assertEqual(self.run_expiry_unit()["seal"]["status"], "expired")
        self.write(path, raw)
        with self.assertRaisesRegex(operator.Refused, "seal marker present"):
            self.run_verb("readback")

    def test_linux_calendar_resolves_both_hourly_ticks(self):
        schedule = unit_option("dt-pfc-obj5-expire.timer", "OnCalendar")
        result = subprocess.run(["systemd-analyze", "calendar", "--iterations=2",
                                 "--base-time=2026-11-29 17:12:00 UTC", schedule],
                                capture_output=True, text=True, check=True, env={**os.environ, "TZ": "UTC"})
        self.assertIn("2026-11-29 18:00:00 UTC", result.stdout)
        self.assertIn("2026-11-29 19:00:00 UTC", result.stdout)

    def test_failure_hook_names_infra_and_surfaces_a_failed_alert_write(self):
        hook = unit_option("dt-pfc-obj5-expire.service", "OnFailure")
        template, target = hook.removesuffix(".service").split("@", 1)
        program, argument = shlex.split(unit_option(template + "@.service", "ExecStart"))
        self.assertEqual(program, "/usr/local/bin/dt-unit-failure-alert")
        self.assertEqual(argument, "%i")
        self.assertEqual(unit_option(template + "@.service", "Restart"), "on-failure")
        self.assertEqual(unit_option(template + "@.service", "RestartSec"), "10min")
        fake_npm = self.state / "fake-npm"
        alert = self.state / "failure-alert"
        source = (STAGING / Path(program).name).read_text()
        for name, value in (("NPM", fake_npm), ("APP_DIR", self.state)):
            source, count = re.subn(rf"^{name}=.*$", f"{name}={shlex.quote(str(value))}", source, flags=re.M)
            self.assertEqual(count, 1)
        alert.write_text(source)
        self.write(fake_npm, '#!/bin/sh\nprintf "%s\\n" "$@"\nexit "${ALERT_TEST_STATUS:-0}"\n')
        fake_npm.chmod(0o700)
        for status in (0, 1):
            result = subprocess.run(["/bin/sh", str(alert), target], capture_output=True, text=True,
                                    timeout=10, env={**os.environ, "ALERT_TEST_STATUS": str(status)})
            self.assertEqual(result.returncode, status)
            args = result.stdout.splitlines()
            metadata = json.loads(args[args.index("--metadata") + 1])
            self.assertEqual(metadata["owner"], "CC-INFRA")
            self.assertEqual(metadata["unit"], "dt-pfc-obj5-expire")
            self.assertEqual(metadata["class"], "UNIT-FAILED")
            self.assertIn("dt-unit-failure:dt-pfc-obj5-expire:UNIT-FAILED:", args[args.index("--dedupe-key") + 1])

    def test_acknowledged_without_export_gets_a_durable_incomplete_disposition(self):
        self.arm_with_ack()
        name = GRANT["id"]
        ack = self.state / "output" / (name + ".armed.json")
        record = self.state / "approvals" / (name + ".retired.json")
        (self.proc / "42/stat").unlink()
        self.clock = GRANT["endMs"] + 14 * 86_400_000 - 1
        self.assertEqual(self.run_expiry_unit()["needsReview"], [])
        self.assertTrue(ack.exists())
        self.clock += 1
        real_publish = operator.publish
        with patch.object(operator, "publish", side_effect=OSError("retirement write failed")):
            failed = self.run_expiry_unit()
        self.assertIsNone(failed["unsealed"])
        self.assertEqual(failed["needsReview"][0]["owner"], "INFRA")
        self.assertTrue(ack.exists())
        self.assertFalse(record.exists())

        def publish_before_cleanup(path, *args):
            if path == record:
                self.assertTrue(ack.exists())
            return real_publish(path, *args)

        with patch.object(operator, "publish", side_effect=publish_before_cleanup):
            result = self.run_expiry_unit()
        disposition = json.loads(record.read_bytes())
        self.assertEqual(disposition, {"id": name, "slotEndMs": GRANT["endMs"], "owner": "NEW",
                                       "outcome": "incomplete", "acknowledged": True})
        self.assertEqual(result["unsealed"]["disposition"], disposition)
        self.assertEqual(result["needsReview"][0]["paths"], [f"approvals/{record.name}"])
        self.assertFalse(ack.exists())
        self.assertEqual(self.run_expiry_unit()["unsealed"]["disposition"], disposition)

    def test_later_arm_preserves_predeadline_evidence_and_failed_reservation_preserves_disposition(self):
        self.arm_with_ack()
        old_id = GRANT["id"]
        ack = self.state / "output" / (old_id + ".armed.json")
        spool = self.state / "output" / (old_id + ".jsonl")
        self.write(spool, raw_rows(complete_rows()))
        grant = self.state / "inbox/grant.json"
        held = {path: path.read_bytes() for path in (spool, ack, grant)}
        new_id = "87654321-abcd-1234-abcd-123456789012"
        new_grant = self.state / "approvals" / (new_id + ".json")
        self.clock = GRANT["endMs"] + 100
        self.write(new_grant, json.dumps({**GRANT, "id": new_id, "endMs": self.clock + 100}))
        with patch.object(operator, "publish", side_effect=OSError("new reservation failed")) as publish:
            with self.assertRaisesRegex(operator.Refused, "no scheduled retirement disposition"):
                operator.run(["arm", new_id])
            publish.assert_not_called()
        self.assertEqual({path: path.read_bytes() for path in held}, held)
        self.clock = GRANT["endMs"] + 14 * 86_400_000
        self.write(new_grant, json.dumps({**GRANT, "id": new_id, "endMs": self.clock + 100}))
        with self.assertRaisesRegex(operator.Refused, "no scheduled retirement disposition"):
            operator.run(["arm", new_id])
        self.assertEqual(self.run_expiry_unit()["unsealed"]["disposition"]["outcome"], "incomplete")
        record = self.state / "approvals" / (old_id + ".retired.json")
        before = record.read_bytes()
        with self.assertRaisesRegex(operator.Refused, "needs INFRA and NEW clearance"):
            operator.run(["arm", new_id])
        clearance = self.state / "approvals" / (old_id + ".rearm-clearance.json")
        decision = {"id": old_id, "evidenceRef": "f" * 40, "retirementSha256": "0" * 64,
                    "infraDecision": "custody-cleared", "newDecision": "incomplete-recorded"}
        self.write(clearance, json.dumps(decision))
        with self.assertRaisesRegex(operator.Refused, "clearance mismatch"):
            operator.run(["arm", new_id])
        self.assertEqual(self.run_expiry_unit()["needsReview"][0]["reason"], "incomplete retirement clearance mismatch")
        decision["retirementSha256"] = hashlib.sha256(before).hexdigest()
        self.write(clearance, json.dumps(decision))
        self.assertEqual(self.run_expiry_unit()["needsReview"], [])
        with patch.object(operator, "publish", side_effect=OSError("new reservation failed")):
            with self.assertRaisesRegex(OSError, "new reservation failed"):
                operator.run(["arm", new_id])
        self.assertEqual(record.read_bytes(), before)

    def check_receipt_retry(self, sealed_export):
        self.arm_with_ack()
        name = GRANT["id"]
        approvals = self.state / "approvals"
        if sealed_export:
            spool = self.state / "output" / (name + ".jsonl")
            self.write(spool, raw_rows(complete_rows()))
            self.clock = self.run_verb("readback")["expiresAtMs"]
            evidence = self.state / "sealed" / spool.name
            receipt = approvals / (name + ".seal-expiry.json")
        else:
            self.clock = GRANT["endMs"] + 14 * 86_400_000
            evidence = self.state / "output" / (name + ".armed.json")
            receipt = approvals / (name + ".retired.json")
        real_sync = operator.sync_directory

        def fail_approvals(path):
            if path == approvals:
                raise OSError("approval directory sync failed")
            real_sync(path)

        with patch.object(operator, "sync_directory", side_effect=fail_approvals):
            for _ in range(2):
                result = self.run_expiry_unit()
                self.assertEqual(result["needsReview"][0]["reason"], "approval directory sync failed")
                self.assertTrue(evidence.exists())
                self.assertTrue(receipt.exists())
        raw = receipt.read_bytes()
        alias = approvals / ".obj5-11111111"
        ambiguous = approvals / ".obj5-22222222"
        os.link(receipt, alias)
        self.write(ambiguous, raw)
        result = self.run_expiry_unit()
        self.assertFalse(alias.exists())
        self.assertFalse(evidence.exists())
        self.assertEqual(receipt.read_bytes(), raw)
        self.assertEqual(ambiguous.read_bytes(), raw)
        self.assertIn({"owner": "INFRA", "reason": "ambiguous publication fragments preserved",
                       "paths": [f"approvals/{ambiguous.name}"]}, result["needsReview"])

    def test_seal_removal_retries_receipt_sync_and_recovers_only_verified_alias(self):
        self.check_receipt_retry(sealed_export=True)

    def test_ack_removal_retries_receipt_sync_and_recovers_only_verified_alias(self):
        self.check_receipt_retry(sealed_export=False)

    def check_deletion_sync_retry(self, directory):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        self.clock = max(receipt["expiresAtMs"], GRANT["endMs"] + 14 * 86_400_000)
        evidence = self.state / "sealed" / spool.name if directory == "sealed" else spool.with_suffix(".armed.json")
        self.assertTrue(evidence.exists())
        active_grant = self.state / "inbox/grant.json"
        active_bytes = active_grant.read_bytes()
        new_id = "87654321-abcd-1234-abcd-123456789012"
        new_grant = self.state / "approvals" / (new_id + ".json")
        self.write(new_grant, json.dumps({**GRANT, "id": new_id, "endMs": self.clock + 100}))
        real_sync = operator.sync_directory

        def fail_sync(path):
            if path == self.state / directory:
                raise OSError("deletion sync failed")
            real_sync(path)

        with patch.object(operator, "sync_directory", side_effect=fail_sync):
            for _ in range(2):
                result = self.run_expiry_unit()
                self.assertEqual(result["needsReview"], [{"owner": "INFRA", "reason": "deletion sync failed"}])
                self.assertIsNone(result["unsealed"])
                self.assertFalse(evidence.exists())
        recovered = self.run_expiry_unit()
        self.assertEqual(recovered["needsReview"], [])
        self.assertEqual(recovered["unsealed"]["disposition"]["outcome"], "sealed")
        with patch.object(operator, "sync_directory", side_effect=fail_sync):
            with self.assertRaisesRegex(OSError, "deletion sync failed"):
                operator.run(["arm", new_id])
            self.assertEqual(active_grant.read_bytes(), active_bytes)
            self.assertFalse((self.state / "approvals" / (new_id + ".issued")).exists())
        with patch.object(operator, "read_ack", side_effect=lambda grant, _: grant):
            self.assertEqual(operator.run(["arm", new_id])["id"], new_id)
        self.assertEqual(json.loads(active_grant.read_bytes())["id"], new_id)

    def test_seal_deletion_sync_failure_retries_on_empty_and_blocks_arm(self):
        self.check_deletion_sync_retry("sealed")

    def test_spool_deletion_sync_failure_retries_on_empty_and_blocks_arm(self):
        self.check_deletion_sync_retry("output")

    def test_empty_inbox_approval_fragment_blocks_fresh_arm(self):
        fragment = self.state / "approvals/.obj5-11111111"
        active_grant = self.state / "inbox/grant.json"
        marker = self.state / "approvals" / (GRANT["id"] + ".issued")
        self.write(fragment, b"interrupted reservation")
        self.assertFalse(active_grant.exists())
        self.assertIn({"owner": "INFRA", "reason": "ambiguous publication fragments preserved",
                       "paths": [f"approvals/{fragment.name}"]}, self.run_expiry_unit()["needsReview"])
        with self.assertRaisesRegex(operator.Refused, "approval publication fragment"):
            self.run_verb("arm")
        self.assertFalse(active_grant.exists())
        self.assertFalse(marker.exists())
        self.assertEqual(fragment.read_bytes(), b"interrupted reservation")
        fragment.unlink()
        self.arm_with_ack()
        self.assertTrue(active_grant.exists())

    def test_scheduled_seal_expiry_after_missed_runs_preserves_markers(self):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        sealed = self.state / "sealed" / spool.name
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        self.assertEqual(receipt["expiresAtMs"], self.clock + 14 * 86_400_000)
        markers = {self.state / "approvals" / (name + suffix) for suffix in (".issued", ".sealed")}
        unrelated = self.state / "output" / "other.jsonl"
        self.write(unrelated, b"unrelated")
        witnesses = {path: path.read_bytes() for path in markers | {unrelated}}
        (self.proc / "42/stat").unlink()
        self.clock = receipt["expiresAtMs"] - 1
        self.assertEqual(self.run_expiry_unit()["seal"]["status"], "retained")
        self.assertEqual(self.run_verb("readback"), receipt)
        self.clock += 3 * 3_600_000
        seal = self.run_expiry_unit()["seal"]
        self.assertEqual(seal, {"id": name, "sha256": receipt["sha256"],
                               "expiresAtMs": receipt["expiresAtMs"], "status": "expired"})
        self.assertFalse(sealed.exists())
        self.assertIsNone(self.run_expiry_unit()["seal"])
        self.assertEqual({path: path.read_bytes() for path in witnesses}, witnesses)
        self.write(spool, raw_rows(complete_rows()))
        with self.assertRaisesRegex(operator.Refused, "seal marker present"):
            self.run_verb("readback")
        self.assertFalse(sealed.exists())
        self.set_start("600")
        self.write(self.state / "approvals" / (name + ".json"), json.dumps({**GRANT, "endMs": self.clock + 100}))
        with self.assertRaisesRegex(operator.Refused, "already used observation ID"):
            self.run_verb("arm")

    def test_expiry_refuses_shared_lock_contention_and_bad_seal(self):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        sealed = self.state / "sealed" / spool.name
        self.clock = receipt["expiresAtMs"]
        with operator.locked():
            with self.assertRaises(BlockingIOError):
                self.run_expiry_unit()
        self.assertTrue(sealed.exists())
        marker = self.state / "approvals" / (name + ".sealed")
        digest = marker.read_bytes()
        self.write(marker, b"0" * 64)
        self.assertEqual(self.run_expiry_unit()["needsReview"][0]["reason"], "sealed digest mismatch")
        self.assertTrue(sealed.exists())
        self.write(marker, digest)
        self.assertEqual(self.run_expiry_unit()["seal"]["status"], "expired")
        self.assertFalse(sealed.exists())

    def test_verified_seal_expires_when_the_spool_is_invalid(self):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        ack = self.state / "output" / (name + ".armed.json")
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        self.write(ack, b"")
        self.clock = max(receipt["expiresAtMs"], GRANT["endMs"] + 14 * 86_400_000)
        result = self.run_expiry_unit()
        self.assertEqual(result["seal"]["status"], "expired")
        self.assertEqual(result["seal"]["sha256"], receipt["sha256"])
        self.assertFalse((self.state / "sealed" / spool.name).exists())
        self.assertTrue(ack.exists())
        self.assertEqual(result["needsReview"], [{"owner": "INFRA", "reason": f"untrusted {ack.name} file"}])

    def test_scheduled_seal_expiry_does_not_depend_on_the_deploy_directory(self):
        self.arm_with_ack()
        name = GRANT["id"]
        output = self.state / "output"
        spool = output / (name + ".jsonl")
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        sealed = self.state / "sealed" / spool.name
        output.chmod(0o750)
        self.clock = receipt["expiresAtMs"] - 1
        self.assertEqual(self.run_expiry_unit()["seal"]["status"], "retained")
        self.assertTrue(sealed.exists())
        self.clock += 1
        result = self.run_expiry_unit()
        self.assertEqual(result["seal"]["status"], "expired")
        self.assertEqual(result["seal"]["sha256"], receipt["sha256"])
        self.assertEqual(result["needsReview"], [{"owner": "INFRA", "reason": "untrusted output directory"}])
        self.assertFalse(sealed.exists())
        output.rename(self.state / "old-output")
        result = self.run_expiry_unit()
        self.assertIsNone(result["seal"])
        self.assertIsNone(result["unsealed"])
        self.assertEqual(result["needsReview"][0]["owner"], "INFRA")

    def test_recovery_of_verified_root_link_preserves_early_seal_and_requires_matching_inode(self):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        sealed = self.state / "sealed" / spool.name
        self.write(spool, raw_rows(complete_rows()))
        receipt = self.run_verb("readback")
        marker = self.state / "approvals" / (name + ".sealed")
        digest = marker.read_bytes()
        outside = self.state / "approvals" / ".obj5-00000000"
        ambiguous = sealed.parent / ".obj5-22222222"
        self.write(ambiguous, sealed.read_bytes())
        os.link(sealed, outside)
        self.assertIn("no verified temporary link", self.run_expiry_unit()["needsReview"][0]["reason"])
        self.assertEqual(sealed.stat().st_nlink, 2)
        self.assertTrue(outside.exists())
        self.assertTrue(ambiguous.exists())
        outside.unlink()
        alias = sealed.parent / ".obj5-11111111"
        os.link(sealed, alias)
        self.clock = receipt["expiresAtMs"] - 1
        result = self.run_expiry_unit()
        self.assertEqual(result["seal"]["recoveredTemporary"], alias.name)
        self.assertEqual(result["seal"]["status"], "retained")
        self.assertEqual(result["needsReview"][0]["paths"], [f"sealed/{ambiguous.name}"])
        self.assertFalse(alias.exists())
        self.assertEqual(sealed.stat().st_nlink, 1)
        self.assertEqual(self.run_verb("readback"), receipt)
        os.link(sealed, alias)
        self.clock += 1
        result = self.run_expiry_unit()
        self.assertEqual(result["seal"]["recoveredTemporary"], alias.name)
        self.assertEqual(result["seal"]["status"], "expired")
        self.assertFalse(sealed.exists())
        self.assertFalse(alias.exists())
        self.assertTrue(ambiguous.exists())
        self.assertEqual(marker.read_bytes(), digest)

    def test_expiry_uses_the_unsealed_deadline_and_preserves_interrupted_partial(self):
        self.arm_with_ack()
        name = GRANT["id"]
        spool = self.state / "output" / (name + ".jsonl")
        ack = self.state / "output" / (name + ".armed.json")
        issued = self.state / "approvals" / (name + ".issued")
        issued_digest = issued.read_bytes()
        partial = self.state / "output" / (name + ".jsonl.abcdef01-1234-1234-1234-abcdef012345.tmp")
        self.write(spool, raw_rows(complete_rows()))
        self.write(partial, raw_rows(complete_rows()))
        self.clock = GRANT["endMs"] + 14 * 86_400_000 - 1
        before = self.run_expiry_unit()
        self.assertEqual(before["unsealed"]["removed"], [])
        self.assertEqual(before["needsReview"], [])
        self.assertTrue(spool.exists())
        self.assertTrue(ack.exists())
        self.clock += 1
        with self.assertRaisesRegex(operator.Refused, "unsealed evidence retention expired"):
            self.run_verb("readback")
        # A crash after reservation cannot create a valid seal at or after expiry.
        marker = self.state / "approvals" / (name + ".sealed")
        digest = hashlib.sha256(spool.read_bytes()).hexdigest().encode()
        self.write(marker, digest)
        result = self.run_expiry_unit()
        self.assertIsNone(result["seal"])
        self.assertTrue(result["unsealed"]["sealMarkerPresent"])
        self.assertCountEqual(result["unsealed"]["removed"], [spool.name, ack.name])
        self.assertFalse(spool.exists())
        self.assertFalse(ack.exists())
        self.assertEqual(marker.read_bytes(), digest)
        self.assertEqual(issued.read_bytes(), issued_digest)
        self.assertEqual(partial.read_bytes(), raw_rows(complete_rows()))
        self.assertIn({"owner": "INFRA", "reason": "ambiguous publication fragments preserved",
                       "paths": [f"output/{partial.name}"]}, result["needsReview"])
        self.assertFalse((self.state / "sealed" / spool.name).exists())

    def test_concurrent_arm_and_stale_boot(self):
        self.set_start("601")
        with self.assertRaisesRegex(operator.Refused, "stale host or process boot"):
            self.run_verb("arm")
        self.set_start("600")
        allow = Event()
        outcomes = []
        worker = Thread(target=lambda: outcomes.append(self.run_verb("arm")))
        ack = Thread(target=self.ack_after_grant, args=(allow,))
        worker.start()
        ack.start()
        try:
            limit = time.monotonic() + 2
            while not (self.state / "inbox/grant.json").exists() and time.monotonic() < limit:
                time.sleep(0.005)
            with self.assertRaises(BlockingIOError):
                self.run_verb("arm")
        finally:
            allow.set()
            worker.join()
            ack.join()
        self.assertEqual(len(outcomes), 1)

    def test_exact_start_and_outside_both_boundaries(self):
        for moment in (GRANT["startMs"] - 1, GRANT["endMs"] + 1):
            self.clock = moment
            with self.assertRaisesRegex(operator.Refused, "outside approved slot"):
                self.run_verb("arm")
        self.clock = GRANT["startMs"]
        self.assertEqual(self.arm_with_ack()["acceptedAt"], self.clock)

    def test_process_that_exits_after_grant_cannot_confirm_arm(self):
        worker = Thread(target=self.ack_after_grant, kwargs={
            "before_ack": (self.proc / "42/stat").unlink,
        })
        worker.start()
        try:
            with self.assertRaises(FileNotFoundError) as refused:
                self.run_verb("arm")
            self.assertEqual(Path(refused.exception.filename), self.proc / "42/stat")
        finally:
            worker.join()

    def test_ack_is_read_after_the_real_two_link_publication_interval(self):
        observed_link = Event()
        real_read = operator.bounded_file

        def read_during_publication(path, *args, **kwargs):
            try:
                return real_read(path, *args, **kwargs)
            except operator.AckUnavailable:
                observed_link.set()
                raise

        worker = Thread(target=self.ack_after_grant, kwargs={"hold_link_until": observed_link})
        worker.start()
        try:
            with patch.object(operator, "bounded_file", side_effect=read_during_publication):
                self.assertEqual(self.run_verb("arm")["generation"], 7)
            self.assertTrue(observed_link.is_set())
        finally:
            observed_link.set()
            worker.join()

    def test_consumed_uuid_cannot_be_reissued_after_cleanup(self):
        self.arm_with_ack()
        (self.state / "inbox/grant.json").unlink()
        (self.state / "output" / (GRANT["id"] + ".armed.json")).unlink()
        self.clock = GRANT["endMs"] + 100
        rewritten = {**GRANT, "endMs": self.clock + 100}
        self.write(self.state / "approvals" / (GRANT["id"] + ".json"), json.dumps(rewritten))
        with self.assertRaisesRegex(operator.Refused, "already used observation ID"):
            self.run_verb("arm")
        self.assertFalse((self.state / "inbox/grant.json").exists())

    def test_exact_end_and_corrupt_spool(self):
        self.clock = GRANT["endMs"]
        self.assertEqual(self.arm_with_ack()["acceptedAt"], self.clock)
        path = self.state / "output" / (GRANT["id"] + ".jsonl")
        self.write(path, raw_rows(complete_rows())[:-1])
        with self.assertRaisesRegex(operator.Refused, "invalid export bounds"):
            self.run_verb("readback")
        self.assertFalse((self.state / "sealed" / path.name).exists())

    def test_missing_approval_and_symlink_spool(self):
        with self.assertRaises(FileNotFoundError):
            operator.run(["arm", "00000000-0000-0000-0000-000000000000"])
        self.arm_with_ack()
        path = self.state / "output" / (GRANT["id"] + ".jsonl")
        path.symlink_to(self.state / "output/boot.json")
        with self.assertRaises(OSError):
            self.run_verb("readback")


if __name__ == "__main__":
    unittest.main(verbosity=2)
