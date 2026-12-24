"""Offline controls for p7a_one_object: completion before fetch, reserve before fetch, one attempt, scratch removed.

    python -I test_p7a_one_object.py        (standard library only; no network, no database)
"""

import gzip
import hashlib
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from p7a_one_object import Refused, run_one

BIG = 10 ** 12


def quote(instant, symbol="PF_XBTUSD"):
    return json.dumps(dict(captured_at=instant, symbol=symbol, exchange="kraken-futures",
                           bid=10, ask=11, bid_qty=1, ask_qty=2, last=10.5))


class OneObjectTest(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory(prefix="p7a-one-")
        self.addCleanup(scratch.cleanup)
        base = Path(scratch.name)
        self.output = base / "output"
        self.output.mkdir()
        self.spec = base / "object.json"
        self.target = self.output / "crypto_perp_ticker_snap_2026-09-17"
        lines = [quote("2026-09-17T13:28:00.000000Z"), quote("2026-09-17T14:00:00.123456Z"),
                 quote("2026-09-17T14:00:00Z", symbol="PF_ETHUSD"), quote("2026-09-17T20:00:00Z")]
        self.data = gzip.compress(("\n".join(lines) + "\n").encode())
        windows = [dict(symbol=s, date="2026-09-17", win_from="2026-09-17 13:28:00", win_to="2026-09-17 16:35:00")
                   for s in ("PF_XBTUSD", "PF_ETHUSD")]
        self.spec.write_text(json.dumps(dict(
            table="crypto_perp_ticker_snap", label="2026-09-17", provenance="unverified-archive",
            row_count=len(lines), bytes_compressed=len(self.data),
            sha256=hashlib.sha256(self.data).hexdigest(), windows=windows)), encoding="utf-8")
        self.calls = []

    def fetch_bytes(self, payload):
        def fetch(spec, dest, max_bytes, deadline_s):
            self.calls.append((spec["label"], max_bytes, deadline_s))
            dest.write_bytes(payload)
        return fetch

    def never(self, *args):
        raise AssertionError("fetch must not be called")

    def run_(self, fetch, *, free=BIG, reserve=1000, bound=10_000):
        return run_one(self.spec, self.output, plan_bytes=None, fetch=fetch, reserve_bytes=reserve,
                       output_bound_bytes=bound, deadline_s=60, free=lambda path: free)

    def leftovers(self):
        return sorted(p.name for p in self.output.iterdir())

    def test_absent_fetches_once_then_repeat_fetches_zero(self):
        receipt = self.run_(self.fetch_bytes(self.data))
        self.assertEqual((receipt["result"], receipt["fetches"]), ("published", 1))
        self.assertEqual(self.calls, [("2026-09-17", len(self.data), 60)])
        self.assertEqual(self.leftovers(), [self.target.name])
        repeat = self.run_(self.never)
        self.assertEqual((repeat["result"], repeat["fetches"]), ("complete", 0))

    def test_invalid_completion_stops_without_fetch(self):
        self.run_(self.fetch_bytes(self.data))
        completion = self.target / "completion.json"
        record = json.loads(completion.read_bytes())
        completion.write_text(json.dumps(dict(record, windows=[])), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "window counts"):
            self.run_(self.never)

    def test_reserve_boundary(self):
        need = len(self.data) + 10_000 + 1000
        with self.assertRaisesRegex(Refused, "free bytes"):
            self.run_(self.never, free=need - 1)
        self.assertEqual(self.leftovers(), [])
        self.assertEqual(self.run_(self.fetch_bytes(self.data), free=need)["fetches"], 1)

    def test_fetch_failure_leaves_no_scratch(self):
        def partial(spec, dest, max_bytes, deadline_s):
            self.calls.append(1)
            dest.write_bytes(self.data[:5])
            raise TimeoutError("stalled body")
        with self.assertRaises(TimeoutError):
            self.run_(partial)
        self.assertEqual((self.calls, self.leftovers()), ([1], []))

    def test_wrong_length_refused_before_filter(self):
        for payload in (self.data[:-1], self.data + b"x", b""):
            with self.assertRaisesRegex(Refused, "fetch returned"):
                self.run_(self.fetch_bytes(payload))
            self.assertEqual(self.leftovers(), [])

    def test_same_length_wrong_content_refused(self):
        # Same length AND the same decompressed rows (only the gzip header's mtime byte differs), so only the
        # pinned SHA-256 can refuse it: a replaced object that happens to filter identically is still refused.
        wrong = bytearray(self.data)
        wrong[4] ^= 1
        self.assertEqual(gzip.decompress(bytes(wrong)), gzip.decompress(self.data))
        with self.assertRaisesRegex(ValueError, "byte length and SHA-256"):
            self.run_(self.fetch_bytes(bytes(wrong)))
        self.assertEqual(self.leftovers(), [])

    def test_output_bound_exceeded_stops(self):
        with self.assertRaisesRegex(Refused, "exceeded"):
            self.run_(self.fetch_bytes(self.data), bound=10)

    def test_bad_parameters_refuse_before_fetch(self):
        for kwargs in (dict(reserve=0), dict(bound=-1), dict(reserve=1.5)):
            with self.assertRaisesRegex(Refused, "positive integer"):
                self.run_(self.never, **kwargs)


if __name__ == "__main__":
    unittest.main()
