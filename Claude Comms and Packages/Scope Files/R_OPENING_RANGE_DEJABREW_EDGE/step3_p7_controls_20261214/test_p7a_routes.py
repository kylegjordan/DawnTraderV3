"""Offline controls for p7a_routes: the stated pin and counts, the run receipt, and the moved set.

    python -s -E test_p7a_routes.py        (standard library only; reads the two committed inputs and both receipts)

The inputs are read from the checkout and their CRLF line ends turned back into the LF bytes Git stores, so the pinned
SHA-256 values are the blob values on any platform.
"""

import csv
import hashlib
import json
import unittest
from pathlib import Path

import p7a_routes as R

HERE = Path(__file__).resolve().parent
TRADES = HERE.parent / "step3_p2_20261213" / "rerun2_trades.csv"
M17, M24 = HERE / "p7a_metadata_20261217.txt", HERE / "p7a_metadata_20261224.txt"
REROUTED = HERE / "p7a_rerouted_20261224.csv"
SHA17 = "4ec6ae2271c495acce003c120b887e1827a3b18dc1b6e3e6a40a59ffea69f88f"
SHA24 = "601e46dfbcc180cf9786bad93eaa653fa7f10a2735bb7203bfac0ffca5ad8905"
PLAN17 = "40e9b3fab8cd4e64c6788727ab75fe90a5d28b629d54613f056449ff3db502cc"
C17 = {"hot": 283, "count-matched-archive": 731, "unverified-archive": 1307, "unresolved": 12}
C24 = {"hot": 236, "count-matched-archive": 778, "unverified-archive": 1307, "unresolved": 12}


def blob(path):
    return path.read_bytes().replace(b"\r\n", b"\n")


class Routes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.trades, cls.m17, cls.m24 = blob(TRADES), blob(M17), blob(M24)
        cls.plan17 = R.build_routes(cls.trades, cls.m17, metadata_sha256=SHA17, expect=dict(C17))
        cls.bytes17 = R.plan_json(cls.plan17)
        cls.plan24 = R.build_routes(cls.trades, cls.m24, metadata_sha256=SHA24, expect=dict(C24))
        cls.bytes24 = R.plan_json(cls.plan24)

    def test_dec17_reproduces_the_reviewed_plan_byte_for_byte(self):
        self.assertEqual(hashlib.sha256(self.bytes17).hexdigest(), PLAN17)

    def test_dec24_moves_exactly_the_reviewed_47(self):
        receipt = R.run_receipt(self.plan24, self.bytes24, metadata_sha256=SHA24, expect=dict(C24),
                                previous=(self.bytes17, self.plan17))
        self.assertEqual(receipt["counts"], C24)
        self.assertEqual(receipt["previous_plan_sha256"], PLAN17)
        self.assertEqual(receipt["moved_by_transition"], {"hot -> count-matched-archive": 47})
        self.assertEqual(receipt["unresolved_by_disposition"], {"no-source": 12, "competing-sources": 0, "partial-source": 0})
        rows = list(csv.DictReader(REROUTED.read_text(encoding="utf-8").splitlines()))
        want = sorted((r["table"], r["win_from"], r["win_to"], r["frozen_hot_leaf"], r["new_archive_label"]) for r in rows)
        got = sorted((m["window"][0], m["window"][3], m["window"][4], m["from"][1], m["to"][1]) for m in receipt["moved"])
        self.assertEqual(got, want)

    def test_window_set_identity_is_the_same_and_sensitive(self):
        r17 = R.run_receipt(self.plan17, self.bytes17, metadata_sha256=SHA17, expect=dict(C17))
        r24 = R.run_receipt(self.plan24, self.bytes24, metadata_sha256=SHA24, expect=dict(C24))
        self.assertEqual((r17["windows"], r24["windows"]), (2333, 2333))
        self.assertEqual(r17["window_set_sha256"], r24["window_set_sha256"])
        # Recomputed here from the plan's own windows, not through the function under test.
        keys = sorted([w["table"], w["symbol"], w["date"], w["win_from"], w["win_to"]]
                      for w in [*(w for r in self.plan24["requests"] for w in r["windows"]), *self.plan24["unresolved"]])
        self.assertEqual(len(keys), 2333)
        self.assertEqual(r24["window_set_sha256"], hashlib.sha256(json.dumps(keys, separators=(",", ":")).encode()).hexdigest())
        fewer = dict(self.plan24, unresolved=self.plan24["unresolved"][1:])
        self.assertNotEqual(R.window_set_sha256(R.window_routes(fewer)), r24["window_set_sha256"])

    def test_previous_plan_over_other_windows_refuses(self):
        fewer = dict(self.plan17, unresolved=self.plan17["unresolved"][1:])
        with self.assertRaisesRegex(ValueError, "different window set"):
            R.run_receipt(self.plan24, self.bytes24, metadata_sha256=SHA24, expect=dict(C24),
                          previous=(R.plan_json(fewer), fewer))

    def test_wrong_pin_refuses(self):
        with self.assertRaisesRegex(ValueError, "differs from the reviewed"):
            R.build_routes(self.trades, self.m24, metadata_sha256=SHA17, expect=dict(C24))

    def test_each_count_off_by_one_refuses(self):
        for key in C24:
            for delta in (-1, 1):
                with self.subTest(key=key, delta=delta), self.assertRaisesRegex(ValueError, "differ from the stated"):
                    R.build_routes(self.trades, self.m24, metadata_sha256=SHA24, expect=dict(C24, **{key: C24[key] + delta}))


class Parsers(unittest.TestCase):
    def test_counts_parse(self):
        self.assertEqual(R.expected_counts("hot=236,count-matched-archive=778,unverified-archive=1307,unresolved=12"), C24)

    def test_bad_counts_refuse(self):
        for text in ("hot=236,count-matched-archive=778,unverified-archive=1307",                 # missing key
                     "hot=236,count-matched-archive=778,unverified-archive=1307,unresolved=12,x=1",  # extra key
                     "hot=236,hot=236,count-matched-archive=778,unverified-archive=1307,unresolved=12",  # duplicate
                     "hot=0236,count-matched-archive=778,unverified-archive=1307,unresolved=12",  # leading zero
                     "hot=-1,count-matched-archive=778,unverified-archive=1307,unresolved=12",    # negative
                     "hot,count-matched-archive=778,unverified-archive=1307,unresolved=12"):      # no value
            with self.subTest(text=text), self.assertRaises(ValueError):
                R.expected_counts(text)

    def test_bad_digest_refuses(self):
        for text in (SHA24.upper(), SHA24[:-1], SHA24 + "0", "g" * 64):
            with self.subTest(text=text), self.assertRaises(ValueError):
                R.expected_digest(text)

    def test_build_refuses_partial_expectation(self):
        with self.assertRaisesRegex(ValueError, "all four"):
            R.build_routes(b"", b"", metadata_sha256=SHA24, expect={"hot": 1})


class Cli(unittest.TestCase):
    def test_previous_plan_digest_is_checked(self):
        import subprocess, sys, tempfile
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            for name, path in (("r2.csv", TRADES), ("m17.txt", M17), ("m24.txt", M24)):
                (t / name).write_bytes(blob(path))
            base = [sys.executable, "-s", "-E", str(HERE / "p7a_routes.py"), str(t / "r2.csv")]
            run17 = subprocess.run(base + [str(t / "m17.txt"), str(t / "p17.json"), "--expect-metadata-sha256", SHA17,
                                   "--expect-counts", ",".join(f"{k}={v}" for k, v in C17.items()),
                                   "--receipt", str(t / "rc17.json")], capture_output=True, text=True)
            self.assertEqual(run17.returncode, 0, run17.stderr)
            self.assertEqual(hashlib.sha256((t / "p17.json").read_bytes()).hexdigest(), PLAN17)
            self.assertEqual(json.loads((t / "rc17.json").read_text(encoding="utf-8"))["metadata_sha256"], SHA17)
            cmd24 = base + [str(t / "m24.txt"), str(t / "p24.json"), "--expect-metadata-sha256", SHA24,
                            "--expect-counts", ",".join(f"{k}={v}" for k, v in C24.items()),
                            "--receipt", str(t / "rc24.json"), "--previous-plan", str(t / "p17.json")]
            bad = subprocess.run(cmd24 + ["--previous-plan-sha256", "0" * 64], capture_output=True, text=True)
            self.assertNotEqual(bad.returncode, 0)
            self.assertIn("differs from the reviewed", bad.stderr)
            self.assertFalse((t / "p24.json").exists())
            good = subprocess.run(cmd24 + ["--previous-plan-sha256", PLAN17], capture_output=True, text=True)
            self.assertEqual(good.returncode, 0, good.stderr)
            self.assertEqual(len(json.loads((t / "rc24.json").read_text(encoding="utf-8"))["moved"]), 47)


if __name__ == "__main__":
    unittest.main()
