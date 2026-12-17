"""Render one read-only P7a hot-leaf query for offline review."""

import argparse
import csv
import io
import json
import re
from pathlib import Path

from p7a_archive_filter import QUOTE_EXCHANGE, QUOTE_FIELDS, reviewed_request, utc, window_counts, windows_for


IDENTIFIER = re.compile(r"[a-z_][a-z0-9_]{0,62}")
RANGE_BOUND = re.compile(r"FOR VALUES FROM \('([^']+)'\) TO \('([^']+)'\)")
RESULT_FIELDS = ("route_ok", "windows", "leaf_oid", "window_results", "exchange", "symbol", "captured_at", *QUOTE_FIELDS)


def identifier(name):
    if not IDENTIFIER.fullmatch(name):
        raise ValueError("unsupported leaf identifier")
    return f'"{name}"'


def literal(value):
    return "'" + value.replace("'", "''") + "'"


def render_query(spec, *, pinned_oid, explain_only=False):
    if type(pinned_oid) is not int or not 1 <= pinned_oid <= 4294967295:
        raise ValueError("a reviewed hot leaf OID is required")
    table, schema, leaf = spec["table"], spec["leaf_schema"], spec["leaf_name"]
    exchange = QUOTE_EXCHANGE[table]
    if schema != "public":
        raise ValueError("hot leaf must be in the registered public schema")
    qualified_leaf = f"{identifier(schema)}.{identifier(leaf)}"
    partition_bound = spec["partition_bound"]
    parsed_bound = RANGE_BOUND.fullmatch(partition_bound)
    if not parsed_bound:
        raise ValueError("hot leaf must have a finite direct range")
    lower, upper = map(utc, parsed_bound.groups())
    windows = windows_for(spec)
    if not all(lower <= start <= end < upper for start, end in windows.values()):
        raise ValueError("hot leaf does not fully cover every frozen window")
    values = ",\n        ".join(
        f"({number}, {literal(symbol)}, {literal(exchange)}, "
        f"TIMESTAMPTZ {literal(start.isoformat())}, TIMESTAMPTZ {literal(end.isoformat())})"
        for number, ((symbol, _), (start, end)) in enumerate(sorted(windows.items()))
    )
    planning_prefix = (
        "SET LOCAL lock_timeout = '500ms';\n"
        "SET LOCAL statement_timeout = '5s';\n"
        "EXPLAIN (ANALYZE FALSE, SETTINGS FALSE, FORMAT JSON)\n"
    ) if explain_only else ""
    return f"""BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';
SET LOCAL standard_conforming_strings = on;

{planning_prefix}WITH route AS MATERIALIZED (
    SELECT child.oid
    FROM pg_catalog.pg_class AS parent
    JOIN pg_catalog.pg_namespace AS parent_ns ON parent_ns.oid = parent.relnamespace
    JOIN pg_catalog.pg_partitioned_table AS pt ON pt.partrelid = parent.oid
    JOIN pg_catalog.pg_attribute AS attr ON attr.attrelid = parent.oid AND attr.attnum = pt.partattrs[0]
    JOIN pg_catalog.pg_inherits AS inh ON inh.inhparent = parent.oid
    JOIN pg_catalog.pg_class AS child ON child.oid = inh.inhrelid
    JOIN pg_catalog.pg_namespace AS child_ns ON child_ns.oid = child.relnamespace
    WHERE parent_ns.nspname = 'public' AND parent.relname = {literal(table)}
      AND pt.partstrat = 'r' AND pt.partnatts = 1
      AND attr.attname = 'captured_at' AND NOT attr.attisdropped
      AND attr.atttypid = 'pg_catalog.timestamptz'::regtype
      AND child_ns.nspname = {literal(schema)} AND child.relname = {literal(leaf)}
      AND child.oid = {pinned_oid}::oid AND child.relkind = 'r' AND child.relispartition
      AND NOT inh.inhdetachpending AND child.oid <> pt.partdefid
      AND pg_catalog.pg_get_expr(child.relpartbound, child.oid) = {literal(partition_bound)}
), wanted(window_number, symbol, exchange, win_from, win_to) AS (
    VALUES {values}
), quotes AS MATERIALIZED (
    SELECT wanted.window_number, q.exchange, q.symbol, q.captured_at,
           q.bid, q.ask, q.bid_qty, q.ask_qty, q.last
    FROM route
    JOIN wanted ON true
    JOIN ONLY {qualified_leaf} AS q ON q.tableoid = route.oid
        AND q.exchange = wanted.exchange AND q.symbol = wanted.symbol
        AND q.captured_at >= wanted.win_from AND q.captured_at <= wanted.win_to
), tallies AS (
    SELECT window_number, count(*) AS quote_count FROM quotes GROUP BY window_number
)
SELECT (SELECT count(*) FROM route) = 1 AS route_ok, (SELECT count(*) FROM wanted) AS windows,
       (SELECT oid::text FROM route) AS leaf_oid,
       (SELECT json_agg(json_build_array(symbol, exchange, win_from, win_to, COALESCE(quote_count, 0))
                        ORDER BY window_number)::text
        FROM wanted LEFT JOIN tallies USING (window_number)) AS window_results,
       NULL::text AS exchange, NULL::text AS symbol, NULL::timestamptz AS captured_at,
       NULL AS bid, NULL AS ask, NULL AS bid_qty, NULL AS ask_qty, NULL AS last
UNION ALL
SELECT true, NULL, NULL, NULL, quotes.exchange, quotes.symbol, quotes.captured_at,
       quotes.bid, quotes.ask, quotes.bid_qty, quotes.ask_qty, quotes.last
FROM quotes;

COMMIT;
"""


def witness_counts(raw, windows, exchange):
    results = json.loads(raw)
    if not isinstance(results, list) or len(results) != len(windows):
        raise ValueError("invalid hot window witness")
    counts = []
    for key, result in zip(sorted(windows), results):
        if not isinstance(result, list) or len(result) != 5:
            raise ValueError("invalid hot window witness")
        symbol, _ = key
        lower, upper = windows[key]
        observed_symbol, observed_exchange, observed_lower, observed_upper, count = result
        if ((observed_symbol, observed_exchange) != (symbol, exchange)
                or (utc(observed_lower), utc(observed_upper)) != (lower, upper)):
            raise ValueError("hot window identity differs from the frozen request")
        if type(count) is not int or count < 0:
            raise ValueError("invalid hot quote count witness")
        counts.append(count)
    return counts


def verify_readback(spec, raw, *, exit_status, pinned_oid):
    """Accept only the complete psql CSV envelope from the rendered transaction."""
    if exit_status != 0:
        raise ValueError("hot transaction failed before a usable readback")
    start = "BEGIN\nSET\nSET\n"
    end = "\nCOMMIT\n"
    raw = raw.replace("\r\n", "\n")
    if not raw.startswith(start) or not raw.endswith(end):
        raise ValueError("incomplete hot transaction envelope")

    reader = csv.DictReader(io.StringIO(raw[len(start):-len(end)]), strict=True)
    if reader.fieldnames != list(RESULT_FIELDS):
        raise ValueError("unexpected hot transaction result header")

    windows = windows_for(spec)
    counts = dict.fromkeys(windows, 0)
    exchange = QUOTE_EXCHANGE[spec["table"]]
    expected_counts = None
    for row in reader:
        if None in row or None in row.values() or row["route_ok"] != "t":
            raise ValueError("hot transaction refused the pinned route")
        if row["windows"]:
            if (expected_counts is not None or row["windows"] != str(len(windows))
                    or row["leaf_oid"] != str(pinned_oid) or any(row[field] for field in RESULT_FIELDS[4:])):
                raise ValueError("invalid hot route witness")
            expected_counts = witness_counts(row["window_results"], windows, exchange)
            continue

        instant = utc(row["captured_at"])
        key = (row["symbol"], instant.date().isoformat())
        bounds = windows.get(key)
        if (row["leaf_oid"] or row["window_results"] or row["exchange"] != exchange
                or bounds is None or not bounds[0] <= instant <= bounds[1]):
            raise ValueError("hot quote is outside the pinned product and time range")
        counts[key] += 1

    if expected_counts is None:
        raise ValueError("hot result must contain one route witness")
    if [counts[key] for key in sorted(windows)] != expected_counts:
        raise ValueError("hot quote rows differ from the database count witness")
    return window_counts(counts)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", required=True, type=Path, help="exact compiled P7a plan")
    parser.add_argument("--leaf-oid", required=True, type=int, help="OID from the reviewed fresh catalog binding")
    parser.add_argument("spec", type=Path)
    parser.add_argument("--verify-readback", type=Path)
    parser.add_argument("--exit-status", type=int)
    parser.add_argument("--explain-only", action="store_true", help="render a bounded plan without running the query")
    args = parser.parse_args()
    spec = reviewed_request(json.loads(args.spec.read_bytes()), args.plan.read_bytes())
    if args.verify_readback is not None:
        if args.explain_only:
            parser.error("--explain-only renders a plan and cannot verify an acquisition readback")
        if args.exit_status is None:
            parser.error("--verify-readback requires --exit-status")
        print(json.dumps(verify_readback(spec, args.verify_readback.read_text(encoding="utf-8"),
                                         exit_status=args.exit_status, pinned_oid=args.leaf_oid)))
    else:
        if args.exit_status is not None:
            parser.error("--exit-status requires --verify-readback")
        print(render_query(spec, pinned_oid=args.leaf_oid, explain_only=args.explain_only), end="")


if __name__ == "__main__":
    main()
