"""Offline controls for the exact host-local command. Uses a private temp tree only."""

from collections import Counter
import hashlib
from importlib.machinery import SourceFileLoader
from importlib.util import module_from_spec, spec_from_loader
import json
import os
from pathlib import Path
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
            with self.assertRaisesRegex(operator.Refused, "staging root required"):
                operator.run(["arm", GRANT["id"]])

    def test_root_cannot_create_or_widen_slot_via_arguments(self):
        with patch.object(operator.os, "geteuid", return_value=0, create=True):
            with self.assertRaisesRegex(operator.Refused, "usage"):
                operator.run(["arm", GRANT["id"], "--end", "9999"])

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
            "bounded_file": lambda path, uid, mode, maximum, gid=None, pending_ack=False: original_file(
                path, self.uid, mode, maximum, gid, pending_ack),
            "directory": lambda path, uid, mode, gid=None: original_directory(path, self.uid, mode, gid),
            "publish": lambda path, data, mode, gid=None: original_publish(path, data, mode),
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

    def set_start(self, ticks):
        (self.proc / "42/stat").write_text("42 (dawntrader) S " + " ".join(["0"] * 18 + [ticks]))

    def run_verb(self, verb):
        return operator.run([verb, GRANT["id"]])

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
        expired = time.time() - operator.RETENTION - 1
        os.utime(sealed, (expired, expired))
        with self.assertRaisesRegex(operator.Refused, "retention expired"):
            self.run_verb("readback")
        self.write(path, raw)
        with self.assertRaises(FileExistsError):
            self.run_verb("readback")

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
