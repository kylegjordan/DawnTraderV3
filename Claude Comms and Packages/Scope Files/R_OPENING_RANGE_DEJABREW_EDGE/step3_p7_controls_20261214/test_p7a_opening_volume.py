"""Controls for the offline opening-volume receipt and proxy."""

import csv
import io
import json
import unittest
from collections import Counter
from decimal import Decimal
from pathlib import Path

from p7a_opening_volume import (
    CURRENT, DAYS, EXCHANGE, FIELDS, PINNED_INDEXES, PINNED_LEAVES, PINNED_PARENT,
    TABLE, expected_indexes, expected_keys, instant, leaf_name, month_bounds, verify_readback,
)


def witness_row(month):
    return {"kind": "route", "month": month, "route_witness": json.dumps({
        "name": leaf_name(month), "bounds": month_bounds(month), "parent_oid": str(PINNED_PARENT),
        "leaf_oid": str(PINNED_LEAVES[month][0]), "login_role": "dt_reader", "executing_role": "dt_reader",
        "readable_fields_match": True, "matching_indexes": expected_indexes(month, PINNED_INDEXES, PINNED_LEAVES[month]),
    })}


def bar_row(symbol, minute, value):
    return {"kind": "bar", "month": minute.strftime("%Y-%m"), "exchange": EXCHANGE,
            "symbol": symbol, "interval_begin": minute.isoformat(), "visible_rows": "1",
            "volume": str(value), "trade_count": "2", "arrived_at": instant(minute.date(), 45).isoformat()}


def envelope(rows):
    out = io.StringIO()
    out.write("BEGIN\nSET\nSET\nSET\nSET\nSET\n")
    writer = csv.DictWriter(out, FIELDS, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    out.write("COMMIT\n")
    return out.getvalue()


class OpeningVolumeTest(unittest.TestCase):
    def setUp(self):
        self.routes = [witness_row(month) for month in PINNED_LEAVES]
        history = {day: number for number, day in enumerate(DAYS[:-1], 1)}
        self.bars = [bar_row(symbol, minute, history.get(minute.date(), Decimal("16.2")))
                     for symbol, minute in sorted(expected_keys())]

    def verify(self, *, comparable=True):
        return verify_readback(envelope(self.routes + self.bars), exit_status=0, comparable=comparable)

    def test_population_matches_the_frozen_rerun_ledger(self):
        ledger = Path(__file__).parent.parent / "step3_p2_20261213" / "rerun2_trades.csv"
        with ledger.open(newline="", encoding="utf-8") as source:
            pilot = {
                (row["sym"], row["date"]): row["status"]
                for row in csv.DictReader(source)
                if row["group"] == "crypto spot" and row["tbl"] == TABLE and
                row["sym"] in ("BTC/USD", "ETH/USD") and row["date"] in {day.isoformat() for day in DAYS}
            }
        self.assertEqual(len(pilot), 42)
        self.assertEqual(pilot["ETH/USD", "2026-11-03"], "data_gap")
        self.assertEqual({(symbol, t.date().isoformat()) for symbol, t in expected_keys()}, set(pilot))
        self.assertEqual(Counter(t.strftime("%Y-%m") for _, t in expected_keys()), {"2026-11": 570, "2026-12": 60})

    def test_failed_terminal_and_incomplete_envelope_refuse(self):
        raw = envelope(self.routes + self.bars)
        with self.assertRaisesRegex(ValueError, "failed"):
            verify_readback(raw, exit_status=75)
        with self.assertRaisesRegex(ValueError, "incomplete"):
            verify_readback(raw.removesuffix("COMMIT\n"), exit_status=0)
        self.assertEqual(len(verify_readback(raw.replace("\n", "\r\n"), exit_status=0)["minutes"]), 630)

    def test_same_count_duplicate_and_missing_key_refuse(self):
        self.bars[-1] = self.bars[-2].copy()
        with self.assertRaisesRegex(ValueError, "duplicate opening-volume key"):
            self.verify()
        self.bars.pop()
        with self.assertRaisesRegex(ValueError, "lost a route or minute"):
            self.verify()

    def test_identity_and_duplicate_physical_rows_refuse(self):
        for field, altered in (("exchange", "kraken-futures"), ("month", "2026-10"),
                               ("symbol", "BTC/USDT"), ("visible_rows", "2")):
            with self.subTest(field=field):
                original = self.bars[0][field]
                self.bars[0][field] = altered
                with self.assertRaises(ValueError):
                    self.verify()
                self.bars[0][field] = original

    def test_route_reader_and_index_changes_refuse(self):
        route = json.loads(self.routes[0]["route_witness"])
        mutations = (
            {"executing_role": "other_reader"},
            {"leaf_oid": "1"},
            {"matching_indexes": [route["matching_indexes"][0]] * 2},
            {"matching_indexes": [
                route["matching_indexes"][0] | {"definition": "CREATE INDEX wrong"},
                route["matching_indexes"][1],
            ]},
        )
        for mutation in mutations:
            with self.subTest(mutation=mutation):
                self.routes[0]["route_witness"] = json.dumps(route | mutation)
                with self.assertRaisesRegex(ValueError, "monthly"):
                    self.verify()

    def test_clock_and_volume_evidence_stay_separate(self):
        self.bars[0].update(visible_rows="0", volume="", trade_count="", arrived_at="")
        self.bars[1]["volume"] = "0.00000000"
        self.bars[2]["volume"] = "NaN"
        self.bars[3]["arrived_at"] = ""
        self.bars[4]["arrived_at"] = "2026-11-03 14:45:00.000001+00"
        result = self.verify()
        self.assertEqual([row["volume_status"] for row in result["minutes"][:6]],
                         ["no_row", "ambiguous_zero", "invalid", "positive", "positive", "positive"])
        self.assertEqual([row["arrival_status"] for row in result["minutes"][:6]],
                         ["no_row", "enqueue_by_cutoff", "enqueue_by_cutoff", "unstamped",
                          "late_enqueue", "enqueue_by_cutoff"])
        self.assertIn("2026-11-03", result["comparisons"][0]["ungraded_dates"])
        self.assertIsNone(result["comparisons"][0]["active_proxy"])
        self.assertTrue(result["comparisons"][1]["active_proxy"])
        self.assertEqual(result["sessions"][0]["decision_time_volume"], "ungraded")
        untrusted_clock = self.verify(comparable=False)
        self.assertEqual(untrusted_clock["minutes"][5]["arrival_status"], "clock_unverified")
        self.assertTrue(all(item["p80_proxy"] is None for item in untrusted_clock["comparisons"]))

    def test_exact_p80_equality_and_before_rounding(self):
        comparison = self.verify()["comparisons"][0]
        self.assertEqual(Decimal(comparison["p80_proxy"]), Decimal("243"))
        self.assertTrue(comparison["active_proxy"])
        tested = next(row for row in self.bars if row["symbol"] == "BTC/USD" and
                      row["interval_begin"] == instant(CURRENT, 30).isoformat())
        tested["volume"] = "16.19999999"
        comparison = self.verify()["comparisons"][0]
        self.assertFalse(comparison["active_proxy"])
        self.assertEqual(comparison["ungraded_dates"], [])


if __name__ == "__main__":
    unittest.main()
