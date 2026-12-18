"""Exercise the startup replay against local fixtures with no provider access."""

from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "tools"))
NOW = datetime(2026, 12, 18, 10, 20, tzinfo=timezone.utc)


class StartupReplayTest(unittest.TestCase):
    def test_exact_marks_utc_and_no_due_processing(self):
        cursor = self.cursor.read_bytes()
        utc = self.run_replay(NOW)
        other_zone = self.run_replay(NOW.astimezone(timezone(timedelta(hours=5, minutes=30))))
        self.assertEqual(tuple(utc), self.runner.STARTUP_MARKS)
        self.assertEqual(tuple(other_zone), self.runner.STARTUP_MARKS)
        self.assertEqual(utc["reserve:return"]["entries"], 1)
        self.assertEqual(utc["membership"]["entries"], 1)
        self.assertEqual(utc["membership"], other_zone["membership"])
        self.assertIsNotNone(utc["budget:state"]["sha256"]["journal_cursors"])
        self.assertEqual(self.cursor.read_bytes(), cursor)

    def test_absent_tombstones_refuse_success(self):
        self.tombstone.unlink()
        events = {}
        with self.assertRaisesRegex(RuntimeError, "reserve:enter arrived before tombstone-read:enter"):
            self.run_replay(NOW, events)
        self.assertIn("last-seen:return", events)
        self.assertNotIn("stop-before-due", events)

    def test_partial_tombstone_read_never_marks_a_return(self):
        def partial_read(_path):
            yield "DEAD"
            raise PermissionError("fixture tombstone read failed")

        events = {}
        with patch.object(self.store, "_read_dead_mints", partial_read):
            with self.assertRaises(PermissionError):
                self.run_replay(NOW, events)
        self.assertIn("tombstone-read:enter", events)
        self.assertNotIn("tombstone-read:return", events)

    def test_absent_last_seen_refuses_the_default_state(self):
        Path(self.store.state_path("last_seen")).unlink()
        events = {}
        with self.assertRaises(FileNotFoundError):
            self.run_replay(NOW, events)
        self.assertIn("last-seen:enter", events)
        self.assertNotIn("last-seen:return", events)

    def test_manifest_binds_exact_bucket_and_older_journal(self):
        arm = Path(self.scratch.name)
        older_journal = Path(self.follow_up.budget.journal_path(NOW.replace(month=11)))
        older_journal.write_text("{}\n", encoding="utf-8")
        files = {f"state/{name}.json": None for name in ("budget", "inclusion", "closed_months", "journal_cursors")}
        sources = (self.tombstone, self.cursor, Path(self.store.state_path("last_seen")),
                   Path(self.store.due_path(NOW)), Path(self.follow_up.budget.journal_path(NOW)), older_journal)
        for path in sources:
            data = path.read_bytes()
            files[path.relative_to(arm).as_posix()] = {"bytes": len(data), "sha256": sha256(data).hexdigest()}
        manifest = arm / "manifest.json"

        def verify(clock=NOW):
            manifest.write_bytes(json.dumps({"utc": clock.isoformat(), "files": files}).encode())
            self.runner.validate_manifest(arm, manifest, sha256(manifest.read_bytes()).hexdigest(), NOW)

        verify()
        with self.assertRaisesRegex(ValueError, "manifest clock"):
            verify(NOW + timedelta(minutes=1))
        month = older_journal.relative_to(arm).as_posix()
        original = files.pop(month)
        with self.assertRaisesRegex(ValueError, "selected startup inputs"):
            verify()
        files[month] = original
        due = Path(self.store.due_path(NOW)).relative_to(arm).as_posix()
        files[due]["bytes"] += 1
        with self.assertRaisesRegex(ValueError, "sealed input metadata"):
            verify()

    def setUp(self):
        self.scratch = TemporaryDirectory()
        self.addCleanup(self.scratch.cleanup)
        # Re-import the startup modules against this fixture's store.
        with patch.dict(os.environ, {"TOKEN_WATCH_ROOT": self.scratch.name}):
            for name in ("follow_up", "store", "config", "budget", "providers"):
                sys.modules.pop(name, None)
            import follow_up
            import replay_followup_startup
            import store

        self.follow_up = follow_up
        self.store = store
        self.runner = replay_followup_startup
        store.ensure_dirs()
        store.save_state("follow_up_cursor", {"last_bucket": "2026-12-18T09"})
        store.save_state("last_seen", {"KNOWN": {"alive": True}})
        self.cursor = Path(store.STATE_DIR) / "follow_up_cursor.json"
        self.tombstone = Path(store.tombstone_path())
        self.tombstone.write_text('{"mint":"DEAD"}\n', encoding="utf-8")
        due = {"mint": "DUE", "due_at": "2026-12-18T10:01:00+00:00", "age": "1h", "deferrals": 1}
        Path(store.due_path(NOW)).write_text(json.dumps(due) + "\n", encoding="utf-8")
        spend = {"ts": NOW.isoformat(), "kind": "birth", "n": 1}
        Path(follow_up.budget.journal_path(NOW)).write_text(json.dumps(spend) + "\n", encoding="utf-8")

    def run_replay(self, now, events=None):
        if events is None:
            events = {}
        cache = {"mtime": None, "set": self.store.DeadSet()}
        with patch.object(self.store, "_DEAD_CACHE", cache):
            with patch.object(self.follow_up.providers, "token_state", side_effect=AssertionError("provider reached")):
                try:
                    self.runner.replay(now, lambda stage, **fields: events.__setitem__(stage, fields))
                finally:
                    self.assertFalse(Path(self.store.LOCK_PATH).exists())
        return events


if __name__ == "__main__":
    unittest.main()
