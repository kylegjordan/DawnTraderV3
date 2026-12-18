"""Render or verify the frozen P7a opening-volume receipt offline."""

import argparse
import csv
import hashlib
import io
import json
import re
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal, localcontext
from pathlib import Path

from p7a_archive_filter import utc
from p7a_hot_query import literal


EXCHANGE = "kraken"
TABLE = "crypto_spot_ohlc_1m"
SYMBOLS = ("BTC/USD", "ETH/USD")
FIRST, CURRENT = date(2026, 11, 3), date(2026, 12, 2)
MARKET_CLOSURE = date(2026, 11, 26)
DAYS = tuple(
    day for offset in range((CURRENT - FIRST).days + 1)
    if (day := FIRST + timedelta(days=offset)).weekday() < 5 and day != MARKET_CLOSURE
)
MINUTES = range(30, 45)
FIELDS = ("kind", "month", "exchange", "symbol", "interval_begin", "visible_rows",
          "volume", "trade_count", "arrived_at", "route_witness")
CATALOG = Path(__file__).with_name("crypto_spot_monthly_bar_metadata.txt")
CATALOG_SHA256 = "060a804bb553baef09597e49007997fcdc4200b920568e3b749a29c4b2d9ee5b"
PARENT_INDEXES = (f"{TABLE}_sym_time", f"{TABLE}_symbol_interval_unique")
PINNED_PARENT = 52931
PINNED_INDEXES = (52940, 56312)
PINNED_LEAVES = {"2026-11": (53331, 53340, 56328), "2026-12": (53343, 53352, 56330)}
MAX_TRANSCRIPT_BYTES = 256 * 1024
NUMBER = re.compile(r"-?[0-9]{1,20}(?:\.[0-9]{1,8})?")
INTEGER = re.compile(r"-?[0-9]{1,10}")


def instant(day, minute):
    return datetime.combine(day, time(14, minute, tzinfo=timezone.utc))


def expected_keys():
    return {(symbol, instant(day, minute)) for symbol in SYMBOLS for day in DAYS for minute in MINUTES}


def month_bounds(month):
    start = date.fromisoformat(f"{month}-01")
    stop = (start + timedelta(days=32)).replace(day=1)
    return f"FOR VALUES FROM ('{start} 00:00:00+00') TO ('{stop} 00:00:00+00')"


def leaf_name(month):
    return f"{TABLE}_{month.replace('-', '_')}"


def expected_indexes(month, parent_indexes, leaf_spec):
    leaf = leaf_name(month)
    ordered = f"{leaf}_symbol_interval_begin_idx"
    unique = f"{leaf}_symbol_interval_begin_key"
    return [
        {"parent_index": PARENT_INDEXES[0], "parent_index_oid": str(parent_indexes[0]),
         "leaf_index": ordered, "leaf_index_oid": str(leaf_spec[1]),
         "definition": f"CREATE INDEX {ordered} ON public.{leaf} USING btree (symbol, interval_begin DESC)"},
        {"parent_index": PARENT_INDEXES[1], "parent_index_oid": str(parent_indexes[1]),
         "leaf_index": unique, "leaf_index_oid": str(leaf_spec[2]),
         "definition": f"CREATE UNIQUE INDEX {unique} ON public.{leaf} USING btree (symbol, interval_begin)"},
    ]


def render_query(*, parent_oid=PINNED_PARENT, parent_indexes=PINNED_INDEXES, leaves=PINNED_LEAVES):
    """Render the complete receipt statement without opening a connection."""
    if set(leaves) != set(PINNED_LEAVES):
        raise ValueError("both registered months are required")
    oids = (parent_oid, *parent_indexes, *(oid for leaf in leaves.values() for oid in leaf))
    if len(oids) != 9 or len(set(oids)) != 9 or any(type(oid) is not int or not 1 <= oid <= 4294967295 for oid in oids):
        raise ValueError("invalid pinned catalog OIDs")
    catalog = CATALOG.read_text(encoding="utf-8")
    if hashlib.sha256(catalog.encode()).hexdigest() != CATALOG_SHA256:
        raise ValueError("catalog statement changed from the reviewed bytes")
    settings, catalog = catalog.split("\n\n", 1)
    catalog = catalog.removesuffix(";\nCOMMIT;\n")

    routes = ",\n        ".join(
        f"('{month}', '{leaf_name(month)}', {spec[0]}::oid, "
        f"{literal(json.dumps(expected_indexes(month, parent_indexes, spec)))}::jsonb)"
        for month, spec in sorted(leaves.items())
    )
    openings = ",\n        ".join(
        f"('{day:%Y-%m}', {literal(symbol)}, TIMESTAMPTZ {literal(instant(day, 30).isoformat())})"
        for symbol in SYMBOLS for day in DAYS
    )
    branches = []
    for month in sorted(leaves):
        branches.append(f"""
    SELECT k.month, k.symbol, k.interval_begin, p.n, p.volume, p.trade_count, p.arrived_at
    FROM eligible AS e
    JOIN wanted AS k ON k.month = '{month}'
    JOIN matched_routes AS r ON r.month = k.month
    CROSS JOIN LATERAL (
        SELECT count(*)::int AS n,
               CASE WHEN count(*) = 1 THEN min(b.volume)::text END AS volume,
               CASE WHEN count(*) = 1 THEN min(b.trade_count) END AS trade_count,
               CASE WHEN count(*) = 1 THEN min(b.arrived_at) END AS arrived_at
        FROM (
            SELECT bar.volume, bar.trade_count, bar.arrived_at
            FROM ONLY public.{leaf_name(month)} AS bar
            WHERE bar.tableoid = r.leaf_oid AND bar.exchange COLLATE "C" = '{EXCHANGE}'
              AND bar.symbol = k.symbol AND bar.symbol COLLATE "C" = k.symbol COLLATE "C"
              AND bar.interval_begin = k.interval_begin
            LIMIT 2
        ) AS b
    ) AS p""")
    bars = "\n    UNION ALL".join(branches)
    return f"""{settings}
SET LOCAL DateStyle = 'ISO, YMD';
SET LOCAL row_security = off;

WITH metadata AS MATERIALIZED (
{catalog}
), pinned(month, name, leaf_oid, index_witness) AS (
    VALUES {routes}
), matched_routes AS MATERIALIZED (
    SELECT p.month, p.leaf_oid
    FROM pinned AS p
    JOIN metadata AS m ON m.name = p.name AND m.leaf_oid = p.leaf_oid
    WHERE m.parent_oid = {parent_oid}::oid AND m.login_role = 'dt_reader'
      AND m.executing_role = 'dt_reader' AND m.readable_fields_match
      AND jsonb_array_length(m.matching_indexes) = 2
      AND m.matching_indexes @> p.index_witness
), eligible AS MATERIALIZED (
    SELECT 1 FROM matched_routes HAVING count(*) = 2
), openings(month, symbol, open_at) AS (
    VALUES {openings}
), wanted AS (
    SELECT o.month, o.symbol, o.open_at + n * INTERVAL '1 minute' AS interval_begin
    FROM openings AS o CROSS JOIN generate_series(0, 14) AS n
), bars AS MATERIALIZED ({bars}
)
SELECT 'route' AS kind, p.month, NULL::text AS exchange, NULL::text AS symbol,
       NULL::timestamptz AS interval_begin, NULL::int AS visible_rows, NULL::text AS volume,
       NULL::int AS trade_count, NULL::timestamptz AS arrived_at, to_jsonb(m)::text AS route_witness
FROM pinned AS p LEFT JOIN metadata AS m ON m.name = p.name
UNION ALL
SELECT 'bar', month, '{EXCHANGE}', symbol, interval_begin, n, volume, trade_count, arrived_at, NULL
FROM bars
ORDER BY kind DESC, month, symbol, interval_begin;

COMMIT;
"""


def verify_route(month, raw, parent_oid, parent_indexes, leaves):
    witness = json.loads(raw)
    if not isinstance(witness, dict):
        raise ValueError("missing monthly route witness")
    leaf = leaves[month][0]
    expected = (leaf_name(month), month_bounds(month), str(parent_oid), str(leaf), "dt_reader", "dt_reader", True)
    fields = ("name", "bounds", "parent_oid", "leaf_oid", "login_role", "executing_role", "readable_fields_match")
    if tuple(witness.get(field) for field in fields) != expected or witness["readable_fields_match"] is not True:
        raise ValueError("monthly route or reader differs from the frozen witness")
    indexes = witness.get("matching_indexes")
    expected = expected_indexes(month, parent_indexes, leaves[month])
    if not isinstance(indexes, list) or len(indexes) != 2 or not all(index in indexes for index in expected):
        raise ValueError("monthly indexes differ from the frozen witness")
    return witness


def classify_bar(row, interval, comparable):
    if row["visible_rows"] == "0":
        if any(row[field] for field in ("volume", "trade_count", "arrived_at")):
            raise ValueError("no-row marker carries a payload")
        return {"volume_status": "no_row", "arrival_status": "no_row"}
    if row["visible_rows"] != "1":
        raise ValueError("duplicate or invalid bar witness")
    value = row["volume"]
    if NUMBER.fullmatch(value):
        volume = Decimal(value)
        volume_status = "positive" if volume > 0 else "ambiguous_zero" if volume == 0 else "invalid"
    elif value in {"NaN", "Infinity", "-Infinity"}:
        volume_status = "invalid"
    else:
        raise ValueError("invalid stored-volume representation")
    trades = row["trade_count"]
    if trades and (not INTEGER.fullmatch(trades) or not -(2 ** 31) <= int(trades) < 2 ** 31):
        raise ValueError("invalid stored trade count")
    arrival = row["arrived_at"]
    if not arrival:
        arrival_status = "unstamped"
    elif arrival in {"infinity", "-infinity"}:
        arrival_status = "invalid"
    else:
        arrived_at = utc(arrival)
        if not comparable:
            arrival_status = "clock_unverified"
        else:
            arrival_status = "enqueue_by_cutoff" if arrived_at <= instant(interval.date(), 45) else "late_enqueue"
    return {"volume_status": volume_status, "arrival_status": arrival_status}


def verify_readback(raw, *, exit_status, comparable=False, parent_oid=PINNED_PARENT,
                    parent_indexes=PINNED_INDEXES, leaves=PINNED_LEAVES):
    """Accept only the complete receipt. Clock comparability needs separate evidence."""
    if type(exit_status) is not int or exit_status != 0:
        raise ValueError("opening-volume transaction failed")
    if len(raw.encode("utf-8")) > MAX_TRANSCRIPT_BYTES:
        raise ValueError("opening-volume transcript exceeds the offline verifier bound")
    start = "BEGIN\nSET\nSET\nSET\nSET\nSET\n"
    end = "\nCOMMIT\n"
    raw = raw.replace("\r\n", "\n")
    if not raw.startswith(start) or not raw.endswith(end):
        raise ValueError("incomplete opening-volume transaction envelope")
    reader = csv.DictReader(io.StringIO(raw[len(start):-len(end)]), strict=True)
    if reader.fieldnames != list(FIELDS):
        raise ValueError("unexpected opening-volume receipt header")

    expected = expected_keys()
    routes, rows = {}, {}
    for row in reader:
        if None in row or None in row.values():
            raise ValueError("malformed opening-volume row")
        month = row["month"]
        if row["kind"] == "route":
            if month not in leaves or month in routes or any(row[field] for field in FIELDS[2:-1]):
                raise ValueError("unexpected or duplicate route record")
            routes[month] = verify_route(month, row["route_witness"], parent_oid, parent_indexes, leaves)
            continue
        if row["kind"] != "bar" or row["exchange"] != EXCHANGE or row["route_witness"]:
            raise ValueError("unexpected opening-volume identity")
        interval = utc(row["interval_begin"])
        key = (row["symbol"], interval)
        if key not in expected or key in rows or month != interval.strftime("%Y-%m"):
            raise ValueError("unexpected or duplicate opening-volume key")
        rows[key] = row | classify_bar(row, interval, comparable)

    if set(routes) != set(leaves) or rows.keys() != expected:
        raise ValueError("opening-volume receipt lost a route or minute")
    return summarize(routes, rows)


def summarize(routes, rows):
    sessions, comparison = [], []
    with localcontext() as context:
        context.prec = 40
        for symbol in SYMBOLS:
            totals = {}
            for day in DAYS:
                opening = [rows[symbol, instant(day, minute)] for minute in MINUTES]
                retained = [row for row in opening if row["volume_status"] == "positive"]
                admissible = [row for row in retained if row["arrival_status"] == "enqueue_by_cutoff"]
                total = sum((Decimal(row["volume"]) for row in admissible), Decimal(0)) if len(admissible) == 15 else None
                totals[day] = total
                sessions.append({
                    "month": day.strftime("%Y-%m"), "exchange": EXCHANGE, "symbol": symbol, "date": day.isoformat(),
                    "positive_retained_minutes": len(retained), "proxy_minutes": len(admissible),
                    "opening_volume_proxy": str(total) if total is not None else None,
                    "decision_time_volume": "ungraded",
                })
            missing = [day.isoformat() for day, total in totals.items() if total is None]
            threshold = active = None
            if not missing:
                ranked = sorted(totals[day] for day in DAYS[:-1])
                threshold = ranked[15] + Decimal("0.2") * (ranked[16] - ranked[15])
                active = totals[CURRENT] >= threshold
            comparison.append({
                "month": CURRENT.strftime("%Y-%m"), "exchange": EXCHANGE, "symbol": symbol,
                "date": CURRENT.isoformat(), "p80_proxy": str(threshold) if threshold is not None else None,
                "active_proxy": active, "ungraded_dates": missing,
            })
    return {"routes": routes, "minutes": [rows[key] for key in sorted(rows)],
            "sessions": sessions, "comparisons": comparison}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify-readback", type=Path)
    parser.add_argument("--exit-status", type=int)
    parser.add_argument("--comparable-arrival-clock", action="store_true",
                        help="grade the proxy only with separate clock comparability evidence")
    args = parser.parse_args()
    if args.verify_readback is not None:
        if args.exit_status is None:
            parser.error("--verify-readback requires --exit-status")
        try:
            with args.verify_readback.open("rb") as source:
                raw = source.read(MAX_TRANSCRIPT_BYTES + 1).decode("utf-8")
            print(json.dumps(verify_readback(raw, exit_status=args.exit_status,
                                           comparable=args.comparable_arrival_clock), indent=2))
        except (ValueError, csv.Error, OSError) as exc:
            parser.exit(1, f"Opening-volume receipt refused: {exc}\n")
    elif args.exit_status is not None or args.comparable_arrival_clock:
        parser.error("verification options require --verify-readback")
    else:
        print(render_query(), end="")


if __name__ == "__main__":
    main()
