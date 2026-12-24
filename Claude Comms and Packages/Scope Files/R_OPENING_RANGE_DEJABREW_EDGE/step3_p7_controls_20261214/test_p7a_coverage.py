"""Exercise the coverage report with local hot transcripts and gzip fixtures."""

import csv
import gzip
import hashlib
import io
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from p7a_archive_filter import extract
from p7a_coverage import build_coverage, route_key
from p7a_hot_query import RESULT_FIELDS


DAY = "2026-09-17"
TABLE = "crypto_perp_ticker_snap"


def window(symbol, day=DAY):
    return {
        "symbol": symbol, "date": day, "table": TABLE,
        "win_from": f"{day} 13:28:00", "win_to": f"{day} 16:35:00",
    }


def quote(symbol, timestamp):
    return {
        "exchange": "kraken-futures", "symbol": symbol, "captured_at": timestamp,
        "bid": 10, "ask": 11, "bid_qty": 1, "ask_qty": 2, "last": 10.5,
    }


def hot_request(leaf, *symbols):
    return {"table": TABLE, "leaf_name": leaf, "provenance": "hot",
            "windows": [window(symbol) for symbol in symbols]}


class CoverageTest(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory(prefix="p7a-coverage-")
        self.addCleanup(scratch.cleanup)
        self.base = Path(scratch.name)
        self.output = self.base / "output"
        self.output.mkdir()

        self.hot = hot_request("leaf_a", "HOT_OBSERVED", "HOT_EMPTY")
        self.failed = hot_request("leaf_b", "FAILED")
        self.waiting = hot_request("leaf_c", "NOT_READ")
        self.archive, self.archive_spec, source = self.write_archive(
            DAY, "unverified-archive", ["UNCERTAIN", "UNVERIFIED_EMPTY", "ARCHIVE_OBSERVED"],
            [quote("UNCERTAIN", f"{DAY}T16:35:00.000Z"),
             quote("ARCHIVE_OBSERVED", f"{DAY}T16:35:00.000Z"),
             quote("ARCHIVE_OBSERVED", f"{DAY}T14:00:00.000Z")],
        )
        self.complete, self.complete_spec, complete_source = self.write_archive(
            "2026-09-18", "count-matched-archive", ["ARCHIVE_EMPTY"],
            [quote("OTHER", "2026-09-18T14:00:00Z")],
        )
        unresolved = {**window("UNRESOLVED"), "disposition": "no-source"}
        self.plan = json.dumps({
            "requests": [self.hot, self.failed, self.waiting, self.archive, self.complete],
            "unresolved": [unresolved],
        }).encode()
        pin = patch("p7a_archive_filter.P7A_PLAN_SHA256", hashlib.sha256(self.plan).hexdigest())
        pin.start()
        self.addCleanup(pin.stop)
        for spec, gzip_file in ((self.archive_spec, source), (self.complete_spec, complete_source)):
            self.assertEqual(extract(spec, gzip_file, self.output, plan_bytes=self.plan), "published")
            gzip_file.unlink()

        self.hot_windows = [
            [symbol, "kraken-futures", f"{DAY}T13:28:00Z", f"{DAY}T16:35:00Z", count]
            for symbol, count in (("HOT_EMPTY", 0), ("HOT_OBSERVED", 1))
        ]
        self.hot_row = f"t,,,,kraken-futures,HOT_OBSERVED,{DAY}T14:00:00.000000Z,10,11,1,2,10.5"
        self.hot_args = {
            "raw": self.hot_transcript(self.hot_windows, self.hot_row),
            "exit_status": 0, "pinned_oid": 244,
        }
        self.inputs = {
            "hot_readbacks": {route_key(self.hot): self.hot_args},
            "archive_readbacks": {
                route_key(self.archive): self.archive_readback(self.archive, self.archive_spec),
                route_key(self.complete): self.archive_readback(self.complete, self.complete_spec),
            },
            "output_dir": self.output, "failed_routes": [route_key(self.failed)],
        }

    def write_archive(self, day, provenance, symbols, quotes):
        data = gzip.compress("".join(json.dumps(row) + "\n" for row in quotes).encode())
        request = {
            "table": TABLE, "label": day, "provenance": provenance, "row_count": len(quotes),
            "windows": [window(symbol, day) for symbol in symbols],
            "bytes_compressed": len(data), "sha256": hashlib.sha256(data).hexdigest(),
        }
        spec = self.base / f"{day}.json"
        source = self.base / f"{day}.gz"
        spec.write_text(json.dumps(request), encoding="utf-8")
        source.write_bytes(data)
        return request, spec, source

    def archive_readback(self, request, spec):
        receipt = self.output / f"{TABLE}_{request['label']}" / "completion.json"
        return {"spec_path": spec, "receipt_sha256": hashlib.sha256(receipt.read_bytes()).hexdigest()}

    def hot_transcript(self, results, record=""):
        output = io.StringIO()
        output.write("BEGIN\nSET\nSET\n")
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(RESULT_FIELDS)
        writer.writerow(("t", 2, 244, json.dumps(results), *("" for _ in RESULT_FIELDS[4:])))
        if record:
            output.write(record + "\n")
        output.write("COMMIT\n")
        return output.getvalue()

    def test_one_row_per_window_with_disposition_and_precision(self):
        rows = build_coverage(self.plan, **self.inputs)
        actual = {
            row["symbol"]: (row["disposition"], row["definite_rows"], row["upper_boundary_uncertain_rows"])
            for row in rows
        }
        self.assertEqual(len(rows), 9)
        self.assertEqual(actual, {
            "HOT_OBSERVED": ("observed", 1, 0), "HOT_EMPTY": ("verified-empty", 0, 0),
            "FAILED": ("failed", None, None), "NOT_READ": ("not-read", None, None),
            "UNCERTAIN": ("upper-bound-uncertain", 0, 1),
            "UNVERIFIED_EMPTY": ("unverified-empty", 0, 0), "ARCHIVE_OBSERVED": ("observed", 1, 1),
            "ARCHIVE_EMPTY": ("verified-empty", 0, 0), "UNRESOLVED": ("no-source", None, None),
        })
        uncertain = next(row for row in rows if row["symbol"] == "UNCERTAIN")
        self.assertEqual(uncertain["route"], route_key(self.archive))
        self.assertEqual({row["route_substituted_from"] for row in rows}, {None})

    def receipt(self, moved):
        return {"plan_sha256": hashlib.sha256(self.plan).hexdigest(), "moved": moved}

    def test_route_receipt_marks_only_the_moved_windows(self):
        w = window("ARCHIVE_EMPTY", "2026-09-18")
        key = [w["table"], w["symbol"], w["date"], w["win_from"], w["win_to"]]
        moved = [{"window": key, "from": ["hot", "leaf_old"], "to": ["count-matched-archive", "2026-09-18"]}]
        rows = build_coverage(self.plan, **self.inputs, route_receipt=self.receipt(moved))
        marked = {row["symbol"]: row["route_substituted_from"] for row in rows if row["route_substituted_from"]}
        self.assertEqual(marked, {"ARCHIVE_EMPTY": "hot:leaf_old"})

    def test_route_receipt_marks_a_window_moved_to_unresolved(self):
        w = window("UNRESOLVED")
        key = [w["table"], w["symbol"], w["date"], w["win_from"], w["win_to"]]
        moved = [{"window": key, "from": ["hot", "leaf_gone"], "to": ["unresolved", "no-source"]}]
        rows = build_coverage(self.plan, **self.inputs, route_receipt=self.receipt(moved))
        marked = {row["symbol"]: row["route_substituted_from"] for row in rows if row["route_substituted_from"]}
        self.assertEqual(marked, {"UNRESOLVED": "hot:leaf_gone"})
        wrong = [dict(moved[0], to=["unresolved", "partial-source"])]
        with self.assertRaisesRegex(ValueError, "hot:leaf_gone -> unresolved:partial-source"):
            build_coverage(self.plan, **self.inputs, route_receipt=self.receipt(wrong))

    def test_route_receipt_must_match_the_plan_and_routes(self):
        w = window("ARCHIVE_EMPTY", "2026-09-18")
        key = [w["table"], w["symbol"], w["date"], w["win_from"], w["win_to"]]
        good = {"window": key, "from": ["hot", "leaf_old"], "to": ["count-matched-archive", "2026-09-18"]}
        for receipt in (dict(self.receipt([good]), plan_sha256="0" * 64),                     # another plan
                        {"plan_sha256": hashlib.sha256(self.plan).hexdigest()},             # no moved set
                        self.receipt([dict(good, to=["unverified-archive", "2026-09-18"])]),  # wrong new route
                        self.receipt([good, good])):                                        # listed twice
            with self.subTest(receipt=receipt), self.assertRaises(ValueError):
                build_coverage(self.plan, **self.inputs, route_receipt=receipt)

    def test_refuses_partial_hot_and_mismatched_archive(self):
        self.hot_args["exit_status"] = 1
        with self.assertRaisesRegex(ValueError, "hot transaction failed"):
            build_coverage(self.plan, **self.inputs)
        self.hot_args["exit_status"] = 0
        self.inputs["archive_readbacks"][route_key(self.archive)] = self.archive_readback(
            self.complete, self.complete_spec,
        )
        with self.assertRaisesRegex(ValueError, "another frozen route"):
            build_coverage(self.plan, **self.inputs)

    def test_refuses_row_loss_and_wrong_window_even_with_commit(self):
        for record in ("", self.hot_row.replace("HOT_OBSERVED", "HOT_EMPTY")):
            self.hot_args["raw"] = self.hot_transcript(self.hot_windows, record)
            with self.assertRaisesRegex(ValueError, "database count witness"):
                build_coverage(self.plan, **self.inputs)

    def test_refuses_changed_wanted_identity_with_successful_zero_count(self):
        empty, observed = self.hot_windows
        for column, alternate in ((0, "OTHER"), (1, "other-venue"),
                                  (2, f"{DAY}T14:01:00Z"), (3, f"{DAY}T13:59:00Z")):
            changed = observed.copy()
            changed[column] = alternate
            changed[4] = 0
            self.hot_args["raw"] = self.hot_transcript([empty, changed])
            with self.assertRaisesRegex(ValueError, "window identity differs"):
                build_coverage(self.plan, **self.inputs)

    def test_missing_completion_and_invalid_retained_completion_differ(self):
        route = route_key(self.archive)
        readback_args = self.inputs["archive_readbacks"].pop(route)
        rows = build_coverage(self.plan, **self.inputs)
        readback = next(row for row in rows if row["symbol"] == "UNCERTAIN")
        self.assertEqual((readback["disposition"], readback["definite_rows"]), ("not-read", None))
        self.inputs["archive_readbacks"][route] = readback_args
        target = self.output / f"{TABLE}_{DAY}"
        retained = target.rename(self.output / "retained")
        with self.assertRaisesRegex(FileNotFoundError, "recorded archive completion is missing"):
            build_coverage(self.plan, **self.inputs)
        retained.rename(target)
        (target / "completion.json").unlink()
        with self.assertRaises(FileNotFoundError):
            build_coverage(self.plan, **self.inputs)

    def test_refuses_a_rewritten_uncertain_count(self):
        receipt = self.output / f"{TABLE}_{DAY}" / "completion.json"
        completion = json.loads(receipt.read_bytes())
        entry = next(row for row in completion["upper_boundary_uncertain"] if row["symbol"] == "UNCERTAIN")
        self.assertEqual(entry["rows"], 1)
        entry["rows"] = 0
        receipt.write_text(json.dumps(completion), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "recorded receipt fingerprint"):
            build_coverage(self.plan, **self.inputs)

    def test_refuses_changed_plan_and_conflicting_outcome(self):
        with self.assertRaisesRegex(ValueError, "plan differs"):
            build_coverage(self.plan + b"\n", **self.inputs)
        self.inputs["failed_routes"].append(route_key(self.hot))
        with self.assertRaisesRegex(ValueError, "uniquely match"):
            build_coverage(self.plan, **self.inputs)


if __name__ == "__main__":
    unittest.main()
