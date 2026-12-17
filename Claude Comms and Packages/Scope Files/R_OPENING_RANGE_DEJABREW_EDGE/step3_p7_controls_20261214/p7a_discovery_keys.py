"""List frozen discovery product-days for P7a before assigning warm or hot sources."""

import argparse
import csv
from collections import Counter
from datetime import date, datetime, time, timedelta
from pathlib import Path


# These are the freeze's dates and bar-basis exclusions. The Dec 4 and Dec 7–11
# populations have separate checks and cannot become P7a extraction keys.
DISCOVERY_END = date(2026, 12, 2)
DST_START = date(2026, 3, 8)
DST_END = date(2026, 11, 1)
EXCLUDED_BASIS = {"unverified-legacy", "gate-deployed-unrecorded"}
QUOTE_TABLES = {
    "crypto_perp_ohlc_1m": "crypto_perp_ticker_snap",
    "crypto_spot_ohlc_1m": "crypto_spot_ticker_snap",
    "xstock_perp_ohlc_1m": "xstock_perp_ticker_snap",
    "xstock_spot_ohlc_1m": "xstock_spot_ticker_snap",
}


def open_time(day):
    # Match the 2026 New York clock used in P6. The open is expressed in UTC.
    hour = 13 if DST_START <= day < DST_END else 14
    return datetime.combine(day, time(hour, 30))


def discovery_keys(rows):
    discovery = []
    for row in rows:
        day = date.fromisoformat(row["date"])
        if day > DISCOVERY_END or row["basis"] in EXCLUDED_BASIS:
            continue
        if day.year != DISCOVERY_END.year:
            raise ValueError(f"outside the 2026 clock for this freeze: {day}")
        discovery.append((QUOTE_TABLES[row["tbl"]], row["sym"], day, row))

    products = {(table, symbol) for table, symbol, _, row in discovery if row["side"] == "1"}
    keys = {}
    for table, symbol, day, row in discovery:
        if (table, symbol) not in products:
            continue
        key = (table, symbol, day)
        if key in keys:
            raise ValueError(f"duplicate discovery product-day: {key}")
        start = open_time(day)
        keys[key] = {
            "table": table,
            "symbol": symbol,
            "date": day.isoformat(),
            "group": row["group"],
            "original_bar_status": row["status"],
            "win_from": (start - timedelta(minutes=2)).isoformat(sep=" "),
            "win_to": (start + timedelta(minutes=185)).isoformat(sep=" "),
        }
    if not keys:
        raise ValueError("empty discovery product-day census")
    return [keys[key] for key in sorted(keys)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rerun2_trades", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    with args.rerun2_trades.open(newline="", encoding="utf-8") as source:
        keys = discovery_keys(csv.DictReader(source))
    with args.output.open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=list(keys[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(keys)
    counts = Counter((key["group"], key["original_bar_status"]) for key in keys)
    for (group, status), count in sorted(counts.items()):
        print(f"{group}\t{status}\t{count}")
    print(f"total discovery product-days\t{len(keys)}")


if __name__ == "__main__":
    main()
