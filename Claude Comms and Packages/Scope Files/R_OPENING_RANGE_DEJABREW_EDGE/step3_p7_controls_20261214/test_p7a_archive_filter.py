"""Offline controls for exact-window filtering and safe archive resume."""

import csv
import gzip
import hashlib
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from p7a_archive_filter import digest, extract


def quote(instant, *, symbol="PF_XBTUSD", exchange="kraken-futures"):
    return dict(captured_at=instant, symbol=symbol, exchange=exchange,
                bid=10, ask=11, bid_qty=1, ask_qty=2, last=10.5)


class ArchiveFilterTest(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory(prefix="p7a-test-")
        self.addCleanup(scratch.cleanup)
        base = Path(scratch.name)
        self.output = base / "output"
        self.output.mkdir()
        self.archive = base / "object.gz"
        self.spec = base / "object.json"
        self.target = self.output / "crypto_perp_ticker_snap_2026-09-17"
        self.quotes = self.target / "quotes.csv"
        self.completion = self.target / "completion.json"
        self.in_bounds = [
            quote("2026-09-17T13:28:00.000000Z"),
            quote("2026-09-17T14:00:00.123456Z"),
            quote("2026-09-17T18:35:00.000000+02:00"),
        ]

    def configure(self, lines, *, declared_count=None, truncate=False):
        data = gzip.compress(("\n".join(lines) + "\n").encode())
        if truncate:
            data = data[:-3]
        self.archive.write_bytes(data)
        windows = [
            dict(symbol=symbol, date="2026-09-17", win_from="2026-09-17 13:28:00", win_to="2026-09-17 16:35:00")
            for symbol in ("PF_XBTUSD", "PF_ETHUSD")
        ]
        self.spec.write_text(json.dumps(dict(
            table="crypto_perp_ticker_snap", label="2026-09-17", provenance="unverified-archive",
            row_count=len(lines) if declared_count is None else declared_count,
            bytes_compressed=len(data), sha256=hashlib.sha256(data).hexdigest(), windows=windows,
        )), encoding="utf-8")

    def run_extract(self):
        return extract(self.spec, self.archive, self.output)

    def test_exact_capture_and_identity(self):
        excluded = [
            quote("2026-09-17T13:27:59.999999Z"),
            quote("2026-09-17T16:35:00.000001Z"),
            quote("2026-09-17T14:00:00Z", exchange="kraken"),
            quote("2026-09-17T14:00:00Z", symbol="PF_OTHER"),
        ]
        self.configure([json.dumps(row) for row in self.in_bounds + excluded])
        self.assertEqual(self.run_extract(), "published")
        with self.quotes.open(newline="", encoding="utf-8") as source:
            self.assertEqual([row["captured_at"] for row in csv.DictReader(source)],
                             [row["captured_at"] for row in self.in_bounds])
        completion = json.loads(self.completion.read_bytes())
        self.assertEqual(completion["rows_read"], 7)
        self.assertEqual(completion["provenance"], "unverified-archive")
        self.assertEqual([(row["symbol"], row["rows"]) for row in completion["windows"]],
                         [("PF_ETHUSD", 0), ("PF_XBTUSD", 3)])

    def test_invalid_input_never_publishes(self):
        good = [json.dumps(row) for row in self.in_bounds]
        for lines, options, error in (
            (good + ["{invalid}"], {}, json.JSONDecodeError),
            (good, {"truncate": True}, EOFError),
            (good, {"declared_count": 4}, ValueError),
        ):
            with self.subTest(error=error.__name__):
                self.configure(lines, **options)
                with self.assertRaises(error):
                    self.run_extract()
                self.assertEqual(list(self.output.iterdir()), [])
        self.configure(good)
        self.archive.write_bytes(self.archive.read_bytes() + b"X")
        with self.assertRaisesRegex(ValueError, "pinned byte length and SHA-256"):
            self.run_extract()
        self.assertEqual(list(self.output.iterdir()), [])

    def test_interrupted_publication_and_resume(self):
        self.configure([json.dumps(row) for row in self.in_bounds])
        with patch.object(Path, "rename", side_effect=InterruptedError("before publication")):
            with self.assertRaises(InterruptedError):
                self.run_extract()
        self.assertEqual(list(self.output.iterdir()), [])
        self.assertEqual(self.run_extract(), "published")
        self.archive.unlink()
        self.assertEqual(self.run_extract(), "complete")
        completion = json.loads(self.completion.read_bytes())
        self.completion.write_text(json.dumps(dict(completion, windows=[])), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "window counts"):
            self.run_extract()
        original = self.quotes.read_text(encoding="utf-8")
        for before, after in (("kraken-futures", "other"), ("18:35:00.000000", "18:35:00.000001")):
            self.quotes.write_text(original.replace(before, after, 1), encoding="utf-8")
            self.completion.write_text(json.dumps(dict(completion, output=digest(self.quotes))), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "outside the pinned source or time range"):
                self.run_extract()
        self.completion.write_text(json.dumps(completion), encoding="utf-8")
        self.quotes.write_text("tampered\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "output does not match"):
            self.run_extract()


if __name__ == "__main__":
    unittest.main()
