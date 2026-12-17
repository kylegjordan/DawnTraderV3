"""Validate and filter one already restored P7a quote object without any network access."""

import argparse
import csv
import gzip
import hashlib
import io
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
LEGACY_MILLISECOND_UTC = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z")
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


class HashedReader:
    def __init__(self, source):
        self.source = source
        self.bytes_read = 0
        self.sha256 = hashlib.sha256()

    def read(self, size=-1):
        chunk = self.source.read(size)
        self.bytes_read += len(chunk)
        self.sha256.update(chunk)
        return chunk

    def digest(self):
        return {"bytes": self.bytes_read, "sha256": self.sha256.hexdigest()}


def digest(path):
    with path.open("rb") as source:
        tracked = HashedReader(source)
        while tracked.read(1024 * 1024):
            pass
        return tracked.digest()


def reviewed_plan(plan_bytes):
    if hashlib.sha256(plan_bytes).hexdigest() != P7A_PLAN_SHA256:
        raise ValueError("extraction plan differs from the reviewed P7a output")
    return json.loads(plan_bytes)


def reviewed_request(spec, plan_bytes):
    for request in reviewed_plan(plan_bytes)["requests"]:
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
        if (not product or start > end or start.microsecond or end.microsecond
                or start.date().isoformat() != day or end.date().isoformat() != day):
            raise ValueError("invalid P7a product-day bounds")
        if key in windows:
            raise ValueError("duplicate P7a product-day")
        windows[key] = (start, end)
    if not windows:
        raise ValueError("no frozen product-days for this object")
    return windows


def uncertain_upper(raw, instant, upper):
    # B75's legacy JSON timestamp can truncate a source instant up to 999 µs past upper.
    # The registered bounds are whole seconds, so truncation cannot admit a row before lower.
    return instant == upper and LEGACY_MILLISECOND_UTC.fullmatch(raw) is not None


def filter_quotes(source, output, table, label, windows):
    exchange = QUOTE_EXCHANGE[table]
    counts = dict.fromkeys(windows, 0)
    uncertain = dict.fromkeys(windows, 0)
    rows = 0
    with io.TextIOWrapper(gzip.GzipFile(fileobj=source, mode="rb"), encoding="utf-8") as archive, output.open(
        "w", encoding="utf-8", newline=""
    ) as result:
        writer = csv.writer(result, lineterminator="\n")
        writer.writerow(OUTPUT_FIELDS)
        for line in archive:
            row = json.loads(line)
            rows += 1
            raw = row["captured_at"]
            captured = utc(raw)
            key = (row["symbol"], captured.date().isoformat())
            bounds = windows.get(key)
            if row["exchange"] != exchange or bounds is None or not bounds[0] <= captured <= bounds[1]:
                continue
            if uncertain_upper(raw, captured, bounds[1]):
                uncertain[key] += 1
                continue
            writer.writerow((table, label, exchange, key[0], raw, *(row[field] for field in QUOTE_FIELDS)))
            counts[key] += 1
    return rows, counts, uncertain


def window_counts(counts):
    return [
        {"symbol": symbol, "date": day, "rows": count}
        for (symbol, day), count in sorted(counts.items())
    ]


def verify_completion(target, identity, windows, *, receipt_sha256=None):
    receipt = (target / "completion.json").read_bytes()
    if receipt_sha256 is not None and hashlib.sha256(receipt).hexdigest() != receipt_sha256:
        raise ValueError("archive completion differs from the recorded receipt fingerprint")
    completion = json.loads(receipt)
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
            if uncertain_upper(row["captured_at"], captured, bounds[1]):
                raise ValueError("existing completion contains an uncertain upper-bound quote")
            counts[key] += 1
    if window_counts(counts) != completion.get("windows"):
        raise ValueError("existing completion window counts do not match its output")
    uncertain = completion.get("upper_boundary_uncertain")
    if not isinstance(uncertain, list) or len(uncertain) != len(windows):
        raise ValueError("existing completion is missing upper-bound precision evidence")
    total_uncertain = 0
    for (symbol, day), entry in zip(sorted(windows), uncertain):
        if (not isinstance(entry, dict) or (entry.get("symbol"), entry.get("date")) != (symbol, day)
                or type(entry.get("rows")) is not int or entry["rows"] < 0):
            raise ValueError("existing completion has invalid upper-bound precision evidence")
        total_uncertain += entry["rows"]
    if sum(counts.values()) + total_uncertain > identity["rows_read"]:
        raise ValueError("existing completion precision counts exceed its archive row count")
    return completion


def archive_request(spec_path, output_dir, plan_bytes):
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
        "capture_policy": "exact-with-legacy-upper-uncertain-v1",
    }
    target = output_dir / f"{table}_{label}"
    return spec, target, identity, windows


def resume_completion(target, identity, windows, *, receipt_sha256=None):
    if target.is_symlink():
        raise ValueError("retained completion must be a private directory")
    try:
        target.stat()
    except FileNotFoundError:
        return None
    return verify_completion(target, identity, windows, receipt_sha256=receipt_sha256)


def archive_completion(spec_path, output_dir, *, plan_bytes, expected, receipt_sha256):
    """Verify a retained completion without opening or restoring its source object."""
    spec, target, identity, windows = archive_request(spec_path, output_dir, plan_bytes)
    if spec != expected:
        raise ValueError("archive completion belongs to another frozen route")
    if not isinstance(receipt_sha256, str) or not re.fullmatch(r"[0-9a-f]{64}", receipt_sha256):
        raise ValueError("archive coverage requires a recorded receipt fingerprint")
    completion = resume_completion(target, identity, windows, receipt_sha256=receipt_sha256)
    if completion is None:
        raise FileNotFoundError("recorded archive completion is missing")
    return completion


def extract(spec_path, source, output_dir, *, plan_bytes=None):
    """Publish the filtered rows and completion together for a single authorized writer."""
    spec, target, identity, windows = archive_request(spec_path, output_dir, plan_bytes)
    table, label = spec["table"], spec["label"]
    rows_expected = identity["rows_read"]
    if resume_completion(target, identity, windows) is not None:
        return "complete"

    with TemporaryDirectory(prefix=".p7a-", dir=output_dir) as scratch:
        candidate = Path(scratch) / "candidate"
        candidate.mkdir(mode=0o700)
        output = candidate / "quotes.csv"
        with source.open("rb") as archive:
            tracked = HashedReader(archive)
            rows, counts, uncertain = filter_quotes(tracked, output, table, label, windows)
            if tracked.digest() != identity["input"]:
                raise ValueError("consumed archive does not match the pinned byte length and SHA-256")
        if rows != rows_expected:
            raise ValueError(f"full archive row count {rows} differs from pinned count {rows_expected}")
        completion = {
            **identity,
            "output": digest(output),
            "windows": window_counts(counts),
            "upper_boundary_uncertain": window_counts(uncertain),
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
