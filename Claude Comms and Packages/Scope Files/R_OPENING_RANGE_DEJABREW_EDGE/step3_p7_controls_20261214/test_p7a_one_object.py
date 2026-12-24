"""Offline controls for p7a_one_object: completion before fetch, reserve before fetch, one attempt, scratch removed.

    python -I test_p7a_one_object.py        (standard library only; no network, no database)
"""

import gzip
import hashlib
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from p7a_one_object import Refused, capped_fetch, run_one

BIG = 10 ** 12


def quote(instant, symbol="PF_XBTUSD"):
    return json.dumps(dict(captured_at=instant, symbol=symbol, exchange="kraken-futures",
                           bid=10, ask=11, bid_qty=1, ask_qty=2, last=10.5))


class Fixture(unittest.TestCase):
    """The pinned object, its spec and the run_one call; no tests of its own."""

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


class OneObjectTest(Fixture):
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


class Body:
    """A stand-in HTTP body. `script` yields one item per read: bytes, or an exception to raise. `consumed` counts
    every byte handed out, so a test can prove the cap stopped the READ, not just the write."""
    def __init__(self, script, clock=None, step=0.0):
        self.script, self.consumed, self.closed, self.sizes = iter(script), 0, False, []
        self.clock, self.step, self.pending = clock, step, b""

    def read(self, n):
        """Like a socket read: returns at most n bytes, keeping any remainder of the current item for the next read."""
        self.sizes.append(n)
        if self.clock is not None:
            self.clock[0] += self.step
        if not self.pending:
            item = next(self.script, b"")
            if isinstance(item, BaseException):
                raise item
            self.pending = item
        out, self.pending = self.pending[:n], self.pending[n:]
        self.consumed += len(out)
        return out

    def close(self):
        self.closed = True


def endless(block):
    while True:
        yield block


class CappedFetchTest(Fixture):
    """Langston 1585598727895122033 condition (1): the adapter counts bytes off the stream and stops at the cap,
    with an oversized-body control and a stalled-body control against the deadline."""

    def opener(self, body, seen=None):
        def open_body(spec, timeout):
            if seen is not None:
                seen.append(timeout)
            return body
        return open_body

    def test_exact_body_publishes_through_run_one(self):
        body, seen = Body([self.data[:7], self.data[7:]]), []
        receipt = self.run_(capped_fetch(self.opener(body, seen), read_timeout_s=30, chunk=4))
        self.assertEqual((receipt["result"], receipt["fetches"]), ("published", 1))
        self.assertTrue(body.closed)
        self.assertEqual(seen, [30])
        self.assertTrue(all(0 < n <= 4 for n in body.sizes), body.sizes)

    def test_oversized_endless_body_stops_at_cap_plus_one(self):
        # 7-byte socket reads against an 8-byte chunk: only a read size bounded by the remaining cap lands exactly on
        # cap + 1 (an unbounded read overshoots to the next multiple of 7).
        self.assertNotEqual((len(self.data) + 1) % 7, 0)
        body = Body(endless(b"x" * 7))
        with self.assertRaisesRegex(Refused, "cap"):
            self.run_(capped_fetch(self.opener(body), chunk=8))
        self.assertEqual(body.consumed, len(self.data) + 1)
        self.assertTrue(body.closed)
        self.assertEqual(self.leftovers(), [])

    def test_body_one_byte_long_refused_at_cap(self):
        body = Body([self.data + b"y"])
        with self.assertRaisesRegex(Refused, "cap"):
            self.run_(capped_fetch(self.opener(body), chunk=1 << 20))
        self.assertEqual(body.consumed, len(self.data) + 1)
        self.assertEqual(self.leftovers(), [])

    def test_stalled_read_refused_and_scratch_removed(self):
        body = Body([self.data[:5], TimeoutError("timed out")])
        with self.assertRaisesRegex(Refused, "stalled"):
            self.run_(capped_fetch(self.opener(body), chunk=5))
        self.assertTrue(body.closed)
        self.assertEqual(self.leftovers(), [])

    def test_trickling_body_refused_at_deadline(self):
        clock = [0.0]
        body = Body(endless(b"z"), clock=clock, step=25.0)   # each read takes 25 s of the 60 s deadline
        with self.assertRaisesRegex(Refused, "deadline"):
            self.run_(capped_fetch(self.opener(body), chunk=1, clock=lambda: clock[0]))
        self.assertLessEqual(body.consumed, 3)
        self.assertTrue(body.closed)
        self.assertEqual(self.leftovers(), [])

    def test_opener_timeout_never_exceeds_deadline(self):
        seen = []
        self.run_(capped_fetch(self.opener(Body([self.data]), seen), read_timeout_s=600))
        self.assertEqual(seen, [60])


if __name__ == "__main__":
    unittest.main()
