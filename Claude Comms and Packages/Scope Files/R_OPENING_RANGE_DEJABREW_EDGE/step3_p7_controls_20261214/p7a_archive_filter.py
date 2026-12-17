"""Validate and filter one already restored P7a quote object without any network access."""

import argparse
import csv
import gzip
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory


QUOTE_EXCHANGE = {
    "crypto_perp_ticker_snap": "kraken-futures",
    "crypto_spot_ticker_snap": "kraken",
    "xstock_perp_ticker_snap": "kraken-futures",
    "xstock_spot_ticker_snap": "kraken-equities",
}
QUOTE_FIELDS = ("bid", "ask", "bid_qty", "ask_qty", "last")
OUTPUT_FIELDS = ("table", "label", "exchange", "symbol", "captured_at", *QUOTE_FIELDS)
TIMESTAMP = re.compile(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}(?::\d{2})?)?")
LABEL = re.compile(r"\d{4}-\d{2}(?:-\d{2})?")
P7A_PLAN_SHA256 = "40e9b3fab8cd4e64c6788727ab75fe90a5d28b629d54613f056449ff3db502cc"


def utc(value, *, frozen=False):
    if not isinstance(value, str) or not TIMESTAMP.fullmatch(value):
        raise ValueError("capture timestamp must be ISO format at microsecond precision or less")
    instant = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if instant.tzinfo is None and not frozen:
        raise ValueError("capture timestamp has no timezone")
    if instant.tzinfo is None:
        return instant.replace(tzinfo=timezone.utc)
    return instant.astimezone(timezone.utc)


def digest(path):
    total = 0
    sha = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            total += len(chunk)
            sha.update(chunk)
    return {"bytes": total, "sha256": sha.hexdigest()}


def reviewed_request(spec, plan_bytes):
    if hashlib.sha256(plan_bytes).hexdigest() != P7A_PLAN_SHA256:
        raise ValueError("extraction plan differs from the reviewed P7a output")
    for request in json.loads(plan_bytes)["requests"]:
        if request == spec:
            return request
    raise ValueError("request does not match the reviewed P7a extraction plan")


def windows_for(spec):
    windows = {}
    for window in spec["windows"]:
        product = window["symbol"]
        day = window["date"]
        start = utc(window["win_from"], frozen=True)
        end = utc(window["win_to"], frozen=True)
        key = (product, day)
        if not product or start > end or start.date().isoformat() != day or end.date().isoformat() != day:
            raise ValueError("invalid P7a product-day bounds")
        if key in windows:
            raise ValueError("duplicate P7a product-day")
        windows[key] = (start, end)
    if not windows:
        raise ValueError("no frozen product-days for this object")
    return windows


def filter_quotes(source, output, table, label, windows):
    exchange = QUOTE_EXCHANGE[table]
    counts = dict.fromkeys(windows, 0)
    rows = 0
    with gzip.open(source, "rt", encoding="utf-8") as archive, output.open("w", encoding="utf-8", newline="") as result:
        writer = csv.writer(result, lineterminator="\n")
        writer.writerow(OUTPUT_FIELDS)
        for line in archive:
            row = json.loads(line)
            rows += 1
            captured = utc(row["captured_at"])
            key = (row["symbol"], captured.date().isoformat())
            bounds = windows.get(key)
            if row["exchange"] != exchange or bounds is None or not bounds[0] <= captured <= bounds[1]:
                continue
            writer.writerow((table, label, exchange, key[0], row["captured_at"], *(row[field] for field in QUOTE_FIELDS)))
            counts[key] += 1
    return rows, counts


def window_counts(counts):
    return [
        {"symbol": symbol, "date": day, "rows": count}
        for (symbol, day), count in sorted(counts.items())
    ]


def verify_completion(target, identity, windows):
    completion = json.loads((target / "completion.json").read_bytes())
    if any(completion.get(field) != value for field, value in identity.items()):
        raise ValueError("existing completion belongs to a different archive request")
    output = target / "quotes.csv"
    if digest(output) != completion.get("output"):
        raise ValueError("existing completion output does not match its receipt")
    counts = dict.fromkeys(windows, 0)
    with output.open(newline="", encoding="utf-8") as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != list(OUTPUT_FIELDS):
            raise ValueError("existing completion has an unexpected quote header")
        for row in reader:
            captured = utc(row["captured_at"])
            key = (row["symbol"], captured.date().isoformat())
            bounds = windows.get(key)
            if (None in row or None in row.values()
                    or (row["table"], row["label"], row["exchange"]) != (
                        identity["table"], identity["label"], QUOTE_EXCHANGE[identity["table"]])
                    or bounds is None or not bounds[0] <= captured <= bounds[1]):
                raise ValueError("existing completion contains a quote outside the pinned source or time range")
            counts[key] += 1
    if window_counts(counts) != completion.get("windows"):
        raise ValueError("existing completion window counts do not match its output")


def extract(spec_path, source, output_dir, *, plan_bytes=None):
    """Publish the filtered rows and completion together for a single authorized writer."""
    spec_bytes = spec_path.read_bytes()
    spec = json.loads(spec_bytes)
    if plan_bytes is not None:
        spec = reviewed_request(spec, plan_bytes)
    table, label = spec["table"], spec["label"]
    provenance = spec["provenance"]
    rows_expected = spec["row_count"]
    if table not in QUOTE_EXCHANGE or not LABEL.fullmatch(label):
        raise ValueError("unknown quote table or invalid archive label")
    if provenance not in {"count-matched-archive", "unverified-archive"} or type(rows_expected) is not int or rows_expected <= 0:
        raise ValueError("invalid archive provenance or declared row count")
    windows = windows_for(spec)
    identity = {
        "table": table,
        "label": label,
        "provenance": provenance,
        "spec_sha256": hashlib.sha256(spec_bytes).hexdigest(),
        "input": {"bytes": spec["bytes_compressed"], "sha256": spec["sha256"]},
        "rows_read": rows_expected,
    }
    target = output_dir / f"{table}_{label}"
    if target.exists():
        verify_completion(target, identity, windows)
        return "complete"

    if digest(source) != identity["input"]:
        raise ValueError("restored object does not match the pinned byte length and SHA-256")
    with TemporaryDirectory(prefix=".p7a-", dir=output_dir) as scratch:
        candidate = Path(scratch) / "candidate"
        candidate.mkdir(mode=0o700)
        output = candidate / "quotes.csv"
        rows, counts = filter_quotes(source, output, table, label, windows)
        if rows != rows_expected:
            raise ValueError(f"full archive row count {rows} differs from pinned count {rows_expected}")
        completion = {
            **identity,
            "output": digest(output),
            "windows": window_counts(counts),
        }
        (candidate / "completion.json").write_text(json.dumps(completion, sort_keys=True) + "\n", encoding="utf-8")
        candidate.rename(target)
    return "published"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", required=True, type=Path, help="exact compiled P7a plan")
    parser.add_argument("spec", type=Path, help="pinned object and exact product-day windows")
    parser.add_argument("restored_gzip", type=Path)
    parser.add_argument("private_output_directory", type=Path)
    args = parser.parse_args()
    print(extract(args.spec, args.restored_gzip, args.private_output_directory, plan_bytes=args.plan.read_bytes()))


if __name__ == "__main__":
    main()
