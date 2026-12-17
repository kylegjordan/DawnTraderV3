"""Compile the two pinned P7a inputs into offline, reviewable extraction requests."""

import argparse
import csv
import hashlib
import io
import json
from collections import Counter, defaultdict
from pathlib import Path

from p7a_archive_filter import QUOTE_EXCHANGE, utc
from p7a_discovery_keys import discovery_keys
from p7a_hot_query import RANGE_BOUND


DISCOVERY_SHA256 = "dde8ca405305ffb7cd2fe257207255a1de5e772621cee86a809b0d12f7e2e167"
METADATA_SHA256 = "4ec6ae2271c495acce003c120b887e1827a3b18dc1b6e3e6a40a59ffea69f88f"
EVIDENCE_FIELDS = (
    "source_row_count", "exported_row_count", "downloaded_row_count",
    "evidence_identity_matches", "evidence_checksum_matches",
)


def pinned_text(data, sha256):
    if hashlib.sha256(data).hexdigest() != sha256:
        raise ValueError("input differs from the reviewed P7a blob")
    return data.decode("utf-8")


def metadata_rows(raw):
    lines = raw.splitlines()
    if lines[:2] != ["BEGIN", "SET"] or lines[-1] != "COMMIT":
        raise ValueError("P7a metadata transaction is incomplete")
    split = next(i for i, line in enumerate(lines) if line.startswith("source_table,root_exists,"))
    return list(csv.DictReader(lines[2:split])), list(csv.DictReader(lines[split:-1]))


def archive_routes(rows):
    sources = defaultdict(list)
    for row in rows:
        table, label = row["source_table"], row["partition_label"]
        count = int(row["manifest_row_count"])
        if row["tier"] != "warm" or row["state"] != "active":
            raise ValueError("the pinned receipt must have only active warm archive rows")
        if not count:
            continue
        has_evidence = any(row[field] for field in EVIDENCE_FIELDS)
        if has_evidence:
            if (row["completeness_basis"] != "source-count-matched"
                    or not all(row[field] == str(count) for field in EVIDENCE_FIELDS[:3])
                    or not all(row[field] == "t" for field in EVIDENCE_FIELDS[3:])):
                raise ValueError("archive count proof conflicts with its manifest")
        elif row["completeness_basis"] == "source-count-matched":
            raise ValueError("archive manifest claims count proof missing from the receipt")
        spec = {
            "table": table, "label": label, "sha256": row["checksum"],
            "min_ts": row["min_ts"], "max_ts": row["max_ts"], "row_count": count,
            "bytes_compressed": int(row["bytes_compressed"]),
            "completeness_basis": row["completeness_basis"],
            "verification_method": row["verification_method"] or None,
            "provenance": "count-matched-archive" if has_evidence else "unverified-archive",
        }
        sources[table].append((utc(row["min_ts"]), utc(row["max_ts"]), False, spec))
    return sources


def hot_routes(rows):
    sources = defaultdict(list)
    for row in rows:
        table = row["source_table"]
        bound = RANGE_BOUND.fullmatch(row["partition_bound"])
        if (row["root_exists"], row["captured_at_range"], row["depth"], row["detach_pending"],
                row["under_default"], row["leaf_kind"], row["leaf_schema"]) != ("t", "t", "1", "f", "f", "r", "public") or not bound:
            raise ValueError("pinned catalog contains an unsupported hot leaf")
        spec = {"table": table, "leaf_schema": row["leaf_schema"], "leaf_name": row["leaf_name"],
                "partition_bound": row["partition_bound"], "provenance": "hot"}
        start, end = map(utc, bound.groups())
        sources[table].append((start, end, True, spec))
    return sources


def build_routes(discovery, metadata):
    trade_text = pinned_text(discovery, DISCOVERY_SHA256)
    archives, leaves = metadata_rows(pinned_text(metadata, METADATA_SHA256))
    keys = discovery_keys(csv.DictReader(io.StringIO(trade_text)))
    archived = archive_routes(archives)
    hot = hot_routes(leaves)
    if set(hot) != set(QUOTE_EXCHANGE) or set(archived) != set(QUOTE_EXCHANGE):
        raise ValueError("P7a receipt does not cover the expected four quote tables")

    requests = {}
    unresolved = []
    counts = Counter()
    for key in keys:
        table = key["table"]
        lower = utc(key["win_from"], frozen=True)
        upper = utc(key["win_to"], frozen=True)
        overlaps = [(start, end, is_hot, spec) for start, end, is_hot, spec in [*hot[table], *archived[table]]
                    if start <= upper and (lower < end if is_hot else lower <= end)]
        if len(overlaps) == 1:
            start, end, is_hot, spec = overlaps[0]
            if start <= lower and (upper < end if is_hot else upper <= end):
                identity = (table, spec.get("leaf_name") if is_hot else spec["label"], spec["provenance"])
                request = requests.setdefault(identity, {**spec, "exchange": QUOTE_EXCHANGE[table], "windows": []})
                request["windows"].append(key)
                counts[spec["provenance"]] += 1
                continue
        disposition = "no-source" if not overlaps else "competing-sources" if len(overlaps) > 1 else "partial-source"
        unresolved.append({**key, "disposition": disposition})
        counts["unresolved"] += 1

    if counts != {"hot": 283, "count-matched-archive": 731, "unverified-archive": 1307, "unresolved": 12}:
        raise ValueError("P7a requests do not reproduce the independently reviewed route counts")
    return {"counts": dict(counts), "requests": [requests[key] for key in sorted(requests)], "unresolved": unresolved}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rerun2_trades", type=Path, help="exact Git blob bytes")
    parser.add_argument("metadata_receipt", type=Path, help="exact Git blob bytes")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    plan = build_routes(args.rerun2_trades.read_bytes(), args.metadata_receipt.read_bytes())
    args.output.write_text(json.dumps(plan, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps(plan["counts"], sort_keys=True))


if __name__ == "__main__":
    main()
