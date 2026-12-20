"""Exercise the startup replay against local fixtures with no provider access."""

from contextlib import redirect_stderr, redirect_stdout
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from io import BytesIO, StringIO
import json
import os
from pathlib import Path
import signal
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "tools"))
NOW = datetime(2026, 12, 18, 10, 20, tzinfo=timezone.utc)


class ReplayCoverageTest(unittest.TestCase):
    def test_observer_kills_only_a_still_parked_synthetic_child_after_sealing(self):
        import observe_followup_replay as observer

        normal_unit = "token-watch-p10-replay-0123456789abcdef.service"
        kill_unit = "token-watch-p10-replay-short-kill-0123456789abcdef.service"
        identity = dict(pid=20, start_ticks=1024, boot_id="a" * 32, invocation_id="b" * 32,
                        cgroup_inode=30, oom=0, oom_kill=0)
        cases = ((normal_unit, False, False), (kill_unit, True, False),
                 (kill_unit, True, True), (normal_unit, True, False), (kill_unit, False, False))
        for unit, short_kill, changed in cases:
            with self.subTest(unit=unit, short_kill=short_kill, changed=changed), TemporaryDirectory() as root:
                path = Path(root)
                parked = dict(identity, cgroup=f"/system.slice/{unit}")
                args = SimpleNamespace(unit=unit, invocation=parked["invocation_id"], pid=parked["pid"],
                                       synthetic_short_kill=short_kill, parked_witness=path / "parked.json",
                                       unit_output=path / "output", receipt=path / "startup",
                                       launch=path / "launch.json", terminal_barrier=path / "terminal.json")
                args.parked_witness.write_text(json.dumps(parked), encoding="utf-8")
                signals = []

                def send(pidfd, number):
                    self.assertEqual(pidfd, 7)
                    if signals:
                        sealed = json.loads(args.terminal_barrier.read_text(encoding="utf-8"))
                        self.assertEqual(sealed["receipt_sha256"], "c" * 64)
                        self.assertEqual(sealed["pid"], parked["pid"])
                    else:
                        self.assertFalse(args.terminal_barrier.exists())
                    signals.append(number)

                def read_witness(*_):
                    if changed and args.terminal_barrier.exists():
                        return dict(parked, start_ticks=1025)
                    return dict(parked)

                with (patch.object(observer, "open_regular", return_value=BytesIO(observer.READY)),
                      patch.object(observer, "read_witness", side_effect=read_witness) as witness,
                      patch.object(observer, "await_terminal_marker", return_value={"monotonic_ns": 20}),
                      patch.object(observer, "terminal_witness", return_value=dict(parked)),
                      patch.object(observer, "receipt_identity", return_value={"receipt_sha256": "c" * 64}),
                      patch.object(observer.os, "pidfd_open", return_value=7, create=True),
                      patch.object(observer.os, "close"),
                      patch.object(observer.signal, "SIGKILL", 9, create=True),
                      patch.object(observer.signal, "SIGCONT", 18, create=True),
                      patch.object(observer.signal, "pidfd_send_signal", side_effect=send, create=True)):
                    if (unit == kill_unit) != short_kill:
                        with self.assertRaisesRegex(ValueError, "unit name"):
                            observer.observe(args)
                        witness.assert_not_called()
                        self.assertEqual(signals, [])
                    elif changed:
                        with self.assertRaisesRegex(ValueError, "changed after the terminal receipt"):
                            observer.observe(args)
                        self.assertEqual(signals, [signal.SIGCONT])
                    else:
                        observer.observe(args)
                        self.assertEqual(signals, [signal.SIGCONT, signal.SIGKILL if short_kill else signal.SIGCONT])

    def test_exact_coverage_exit_includes_witnessed_boundaries(self):
        from grade_followup_replay_coverage import main

        # All interval values are seconds in the input, milliseconds in the grade.
        cases = (
            ("periodic", [0.5, 1, 1.5], 2, 2100, 0, (500, 600, 600)),
            ("missing", [], 2, 2100, 2, (2100, 2100, 2100)),
            ("short without samples", [], 1.2, 1300, 0, (1300, 1300, 1300)),
            ("exact limit", [2], 2, 2100, 0, (2000, 100, 2000)),
            ("launch gap", [2.001], 2.01, 2100, 2, (2001, 99, 2001)),
            ("interior gap", [0.2, 2.201], 2.25, 2300, 2, (200, 99, 2001)),
            ("stop gap", [0.1, 1], 1.15, 3001, 2, (100, 2001, 2001)),
        )
        with TemporaryDirectory() as root:
            path = Path(root) / "startup.jsonl"
            for name, samples, sampler_end, stop, exit_code, gaps in cases:
                with self.subTest(case=name):
                    rows = [{"kind": "start", "t": 0.05}, {"kind": "mark", "t": 0.08}]
                    rows.extend({"kind": "sample", "t": stamp} for stamp in samples)
                    rows.append({"kind": "end", "t": sampler_end})
                    path.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
                    output = StringIO()
                    with redirect_stdout(output):
                        self.assertEqual(main([str(path), "--launch-ms", "0", "--stop-ms", str(stop),
                                               "--max-gap-ms", "2000"]), exit_code)
                    grade = json.loads(output.getvalue())
                    self.assertEqual(grade["sample_count"], len(samples))
                    self.assertEqual(grade["elapsed_ms"], stop)
                    self.assertEqual(tuple(grade[k] for k in ("launch_gap_ms", "stop_gap_ms", "longest_gap_ms")), gaps)

    def test_incomplete_or_unbound_receipt_refuses(self):
        from grade_followup_replay_coverage import summarize_coverage

        start = '{"kind":"start","t":1.0}'
        end = '{"kind":"end","t":1.1}'
        with self.assertRaisesRegex(ValueError, "witnessed process interval"):
            summarize_coverage([start], 1000, 1200)
        with self.assertRaisesRegex(ValueError, "witnessed process interval"):
            summarize_coverage([start, end], 1001, 1200)
        with self.assertRaisesRegex(ValueError, "outside the capture interval"):
            summarize_coverage([start, '{"kind":"sample","t":1.2}', end], 1000, 1200)
        with self.assertRaisesRegex(ValueError, "timestamps did not advance"):
            summarize_coverage([start, '{"kind":"sample","t":1.08}', '{"kind":"sample","t":1.05}', end],
                               1000, 1200)

    def test_sampler_brackets_the_counter_read(self):
        from measure_followup_memory import Sampler

        with TemporaryDirectory() as root:
            path = Path(root) / "bracket.jsonl"
            sampler = Sampler(str(path), None, 0.5)
            clock = Mock(return_value=100)

            def read_counters():
                clock.return_value += 550_000_000
                return {"stat": {"anon": 42}}

            with patch.object(sampler, "read", side_effect=read_counters), patch("time.monotonic_ns", clock):
                sampler.write("sample", _final=True)
            row = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(row["stat"]["anon"], 42)
            self.assertEqual(row["monotonic_ns"], 100)
            self.assertEqual(row["counters_complete_ns"], 550_000_100)

    def test_candidate_requires_same_process_and_exact_receipt(self):
        from grade_followup_replay_coverage import grade_candidate_capture, P10_HEADROOM_BYTES, summarize_coverage
        from replay_followup_startup import EVIDENCE_COUNTERS, STARTUP_MARKS

        counters = {group: dict.fromkeys(fields, 0) for group, fields in EVIDENCE_COUNTERS.items()}
        sampled = dict(memory_current=1200, memory_peak=2400, **counters)
        rows = [dict(sampled, kind="start", t=1, monotonic_ns=10_000_000_010)]
        rows.extend(dict(sampled, kind="mark", t=1.1, monotonic_ns=10_100_000_000, stage=stage, ru_maxrss_kib=100)
                    for stage in STARTUP_MARKS)
        rows.append(dict(sampled, kind="sample", t=1.2, monotonic_ns=10_200_000_000))
        rows.append(dict(sampled, kind="end", t=1.3, monotonic_ns=10_299_999_990,
                         joined=True, thread_alive=True, thread_error=None))
        rows = [dict(row, counters_complete_ns=row["monotonic_ns"]) for row in rows]
        identity = dict(pid=20, start_ticks=1024, boot_id="a" * 32, invocation_id="b" * 32,
                        cgroup="/fixture", cgroup_inode=30, oom=0, oom_kill=0)
        launch = dict(identity, epoch_ms=1000, monotonic_ns=10_000_000_000)
        with TemporaryDirectory() as root:
            path = Path(root) / "startup.jsonl"

            def seal(capture, epoch_ms=1300, monotonic_ns=10_300_000_000):
                blob = "".join(json.dumps(dict(row, seq=index)) + "\n" for index, row in enumerate(capture, 1)).encode()
                path.write_bytes(blob)
                info = path.stat()
                return dict(identity, epoch_ms=epoch_ms, monotonic_ns=monotonic_ns, result="success",
                            exit_code=0, rss_kib=120, receipt_dev=info.st_dev, receipt_inode=info.st_ino,
                            receipt_size=info.st_size, receipt_sha256=sha256(blob).hexdigest())

            terminal = seal(rows)
            self.assertTrue(grade_candidate_capture(path, launch, terminal)["adequate"])
            at_limit = dict(terminal, rss_kib=P10_HEADROOM_BYTES // 1024)
            self.assertFalse(grade_candidate_capture(path, launch, at_limit)["adequate"])
            with self.assertRaisesRegex(ValueError, "different process"):
                grade_candidate_capture(path, launch, dict(terminal, start_ticks=1025))
            with self.assertRaisesRegex(ValueError, "recorded oom_kill"):
                grade_candidate_capture(path, launch, dict(terminal, oom_kill=1))
            path.write_bytes(path.read_bytes().replace(b"2400", b"3400", 1))
            with self.assertRaisesRegex(ValueError, "does not bind these receipt bytes"):
                grade_candidate_capture(path, launch, terminal)
            for name in ("oom", "oom_kill"):
                contradictory = [*rows[:-2], dict(rows[-2], events={**counters["events"], name: 1}), rows[-1]]
                bad_terminal = seal(contradictory)
                with self.assertRaisesRegex(ValueError, f"sampled cgroup recorded {name}"):
                    grade_candidate_capture(path, launch, bad_terminal)
            missing_clock = [*rows[:-2], {key: value for key, value in rows[-2].items() if key != "monotonic_ns"}, rows[-1]]
            bad_terminal = seal(missing_clock)
            with self.assertRaisesRegex(ValueError, "missing or invalid monotonic timestamp"):
                grade_candidate_capture(path, launch, bad_terminal)

            # The endpoint clocks agree. A transient wall-clock step hides the interior gap.
            first = dict(rows[-2], t=1.9, monotonic_ns=10_900_000_000, counters_complete_ns=10_900_000_000)
            second = dict(rows[-2], t=3.45, monotonic_ns=12_900_000_000, counters_complete_ns=12_900_000_000)
            third = dict(rows[-2], t=5.0, monotonic_ns=14_500_000_000, counters_complete_ns=14_500_000_000)
            end = dict(rows[-1], t=5.9, monotonic_ns=14_900_000_000, counters_complete_ns=14_900_000_000)
            shifted = [*rows[:-2], first, second, third, end]
            exact = seal(shifted, 6000, 15_000_000_000)
            self.assertTrue(grade_candidate_capture(path, launch, exact)["adequate"])
            for gap_ns, expected_ms in ((2_000_000_001, 2001), (2_550_000_000, 2550)):
                interval_end = first["monotonic_ns"] + gap_ns
                shifted[-3] = dict(second, monotonic_ns=interval_end, counters_complete_ns=interval_end)
                shifted_terminal = seal(shifted, 6000, 15_000_000_000)
                grade = grade_candidate_capture(path, launch, shifted_terminal)
                with path.open(encoding="utf-8") as old_clock_receipt:
                    self.assertLessEqual(summarize_coverage(old_clock_receipt, 1000, 6000)["longest_gap_ms"], 2000)
                self.assertEqual(grade["longest_gap_ms"], expected_ms)
                self.assertFalse(grade["adequate"])

            # The readings start 2 s apart, but a counter may be read 550 ms later.
            shifted[-3] = dict(second, counters_complete_ns=13_450_000_000)
            delayed_terminal = seal(shifted, 6000, 15_000_000_000)
            delayed_grade = grade_candidate_capture(path, launch, delayed_terminal)
            self.assertEqual(delayed_grade["longest_gap_ms"], 2550)
            self.assertFalse(delayed_grade["adequate"])
            shifted[-3] = {key: value for key, value in second.items() if key != "counters_complete_ns"}
            missing_completion = seal(shifted, 6000, 15_000_000_000)
            with self.assertRaisesRegex(ValueError, "missing or invalid counter-read completion"):
                grade_candidate_capture(path, launch, missing_completion)

    def test_candidate_wait_requires_clean_exit_from_same_unit(self):
        from grade_followup_replay_coverage import bind_unit_exit

        terminal = dict(pid=20, start_ticks=1024, boot_id="a" * 32, invocation_id="b" * 32,
                        cgroup="/system.slice/tw-fixture.service", cgroup_inode=30, monotonic_ns=10, oom=0, oom_kill=0)
        outcome = dict(terminal, monotonic_ns=11, result="success", exit_code=0, wait_exit_code=0)
        prefix = "Running as unit: tw-fixture.service"
        status = "\nFinished with result: success\nMain processes terminated with: code=exited/status=0\n"
        self.assertEqual(bind_unit_exit(terminal, prefix + status, outcome)["exit_code"], 0)
        self.assertEqual(bind_unit_exit(terminal, prefix + "; invocation ID: " + "b" * 32 + status, outcome)["exit_code"], 0)
        for invalid in (prefix.replace("tw-fixture", "tw-other") + status,
                        prefix + "; invocation ID: " + "c" * 32 + status,
                        prefix + status.replace("code=exited/status=0", "code=killed/status=TERM"),
                        prefix + status.replace("result: success", "result: oom-kill"),
                        prefix + status + status):
            with self.assertRaisesRegex(ValueError, "unique successful exit"):
                bind_unit_exit(terminal, invalid, outcome)
        for fields, reason in (({"invocation_id": "c" * 32}, "different process"),
                               ({"wait_exit_code": 137}, "successful exit"),
                               ({"monotonic_ns": 9}, "after the terminal barrier"),
                               ({"oom_kill": 1}, "through process exit")):
            with self.assertRaisesRegex(ValueError, reason):
                bind_unit_exit(terminal, prefix + status, {**outcome, **fields})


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

    def test_complete_replay_requires_memory_evidence_and_clean_stop(self):
        # Use the same startup inputs in each arm. Only the evidence source or join changes.
        import measure_followup_memory as measurement

        root = Path(self.scratch.name)
        cgroup = root / "fixture-cgroup"
        cgroup.mkdir()
        (cgroup / "memory.max").write_text("536870912\n", encoding="utf-8")
        (cgroup / "memory.current").write_text("25000000\n", encoding="utf-8")
        (cgroup / "memory.pressure").write_text("some total=4\nfull total=2\n", encoding="utf-8")
        fixtures = {
            "memory.peak": "27000000\n",
            "memory.stat": "anon 19\nfile 11\nshmem 0\nslab_unreclaimable 5\nkernel_stack 2\npagetables 1\npgscan 6\npgsteal 3\n",
            "memory.events": "max 0\noom 0\noom_kill 0\n",
        }
        for case in ("complete", *fixtures, "incomplete join"):
            with self.subTest(case=case):
                arm = root / case
                arm.mkdir()
                for name, value in fixtures.items():
                    (cgroup / name).write_text(value if case != name else "", encoding="utf-8")

                sampler = measurement.Sampler(str(arm / "startup.jsonl"), str(cgroup), 0.5)
                if case == "incomplete join":
                    sampler.thread = Mock(ident=1)
                    sampler.thread.is_alive.return_value = True
                errors = StringIO()
                with (patch.object(self.runner, "Sampler", return_value=sampler),
                      patch.object(measurement, "_maxrss_kib", return_value=24000),
                      patch.object(self.store, "_DEAD_CACHE", {"mtime": None, "set": self.store.DeadSet()}),
                      patch.object(self.follow_up.providers, "token_state", side_effect=AssertionError("provider reached")),
                      redirect_stderr(errors)):
                    result = self.runner.sampled_replay(NOW, arm, str(cgroup))
                rows = [json.loads(line) for line in (arm / "startup.jsonl").read_text(encoding="utf-8").splitlines()]
                self.assertEqual(tuple(row["stage"] for row in rows if row["kind"] == "mark"), self.runner.STARTUP_MARKS)
                self.assertEqual(rows[-1]["kind"], "end")
                self.assertGreater(rows[-1]["monotonic_ns"], rows[0]["monotonic_ns"])
                self.assertTrue(all(row["counters_complete_ns"] >= row["monotonic_ns"] for row in rows))
                self.assertFalse(Path(self.store.LOCK_PATH).exists())
                if case == "complete":
                    self.assertEqual(result, 0)
                    self.assertEqual(rows[-1]["memory_peak"], 27000000)
                elif case in fixtures:
                    self.assertEqual(result, 2)
                    self.assertIn("missing or invalid memory counters", errors.getvalue())
                else:
                    self.assertEqual(result, 2)
                    self.assertFalse(rows[-1]["joined"])
                    self.assertIn("sampler failed to run through a clean stop", errors.getvalue())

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
