"""Compile the two pinned P7a inputs into offline, reviewable extraction requests.

The discovery keys are frozen and pinned here. The metadata receipt is NOT pinned in code: each run names the
receipt's expected SHA-256 and its expected route counts on the command line, and both are recorded in the run receipt
(Langston 1585604622846922884, Q2: re-pinning must not mean removing a lock). A mismatch on either still refuses. The
compiled plan JSON keeps its reviewed shape, so the Dec 17 plan reproduces byte for byte; the window-set identity, the
moved set against a previous plan and the disposition census go to a separate run receipt.
"""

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
COUNT_KEYS = ("hot", "count-matched-archive", "unverified-archive", "unresolved")
SHA256_HEX = frozenset("0123456789abcdef")
EVIDENCE_FIELDS = (
    "source_row_count", "exported_row_count", "downloaded_row_count",
    "evidence_identity_matches", "evidence_checksum_matches",
)


def expected_digest(text):
    if len(text) != 64 or not set(text) <= SHA256_HEX:
        raise ValueError("expected metadata SHA-256 must be 64 lowercase hex characters")
    return text


def expected_counts(text):
    """`hot=N,count-matched-archive=N,unverified-archive=N,unresolved=N`: all four keys, each once, no others."""
    counts = {}
    for part in text.split(","):
        key, sep, value = part.partition("=")
        if not sep or key not in COUNT_KEYS or key in counts or not value.isdigit() or str(int(value)) != value:
            raise ValueError(f"bad expected-counts entry {part!r}")
        counts[key] = int(value)
    if set(counts) != set(COUNT_KEYS):
        raise ValueError("expected counts must name all four of " + ", ".join(COUNT_KEYS))
    return counts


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


def build_routes(discovery, metadata, *, metadata_sha256, expect):
    """Return the plan dict. `metadata_sha256` and `expect` are the run's stated pin and counts (see the module doc)."""
    metadata_sha256 = expected_digest(metadata_sha256)
    if set(expect) != set(COUNT_KEYS):
        raise ValueError("expected counts must name all four of " + ", ".join(COUNT_KEYS))
    trade_text = pinned_text(discovery, DISCOVERY_SHA256)
    archives, leaves = metadata_rows(pinned_text(metadata, metadata_sha256))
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

    if {key: counts.get(key, 0) for key in COUNT_KEYS} != expect or set(counts) - set(COUNT_KEYS):
        raise ValueError(f"P7a route counts {dict(counts)} differ from the stated expectation {expect}")
    return {"counts": dict(counts), "requests": [requests[key] for key in sorted(requests)], "unresolved": unresolved}


def window_key(window):
    return (window["table"], window["symbol"], window["date"], window["win_from"], window["win_to"])


def window_routes(plan):
    """Map each window to its route: (provenance, hot leaf or archive label), or ('unresolved', disposition)."""
    routes = {}
    for request in plan["requests"]:
        route = (request["provenance"], request.get("leaf_name") or request["label"])
        for window in request["windows"]:
            routes[window_key(window)] = route
    for window in plan["unresolved"]:
        routes[window_key(window)] = ("unresolved", window["disposition"])
    if len(routes) != sum(len(r["windows"]) for r in plan["requests"]) + len(plan["unresolved"]):
        raise ValueError("a window appears more than once in the plan")
    return routes


def window_set_sha256(routes):
    return hashlib.sha256(json.dumps(sorted(routes), separators=(",", ":")).encode()).hexdigest()


def run_receipt(plan, plan_bytes, *, metadata_sha256, expect, previous=None):
    """The per-run record: the stated pin and counts, the plan's identity, its disposition census, and (when a previous
    plan is given) the moved set. A previous plan over a different window set refuses: moves are only defined over the
    same windows."""
    routes = window_routes(plan)
    census = Counter(route[1] for route in routes.values() if route[0] == "unresolved")
    receipt = {
        "metadata_sha256": metadata_sha256, "discovery_sha256": DISCOVERY_SHA256, "expected_counts": expect,
        "counts": plan["counts"], "plan_sha256": hashlib.sha256(plan_bytes).hexdigest(),
        "windows": len(routes), "window_set_sha256": window_set_sha256(routes),
        "unresolved_by_disposition": {key: census.get(key, 0) for key in ("no-source", "competing-sources", "partial-source")},
    }
    if previous is not None:
        old_bytes, old_plan = previous
        old = window_routes(old_plan)
        if set(old) != set(routes):
            raise ValueError("the previous plan covers a different window set; a moved set is not defined")
        moved = [{"window": list(key), "from": list(old[key]), "to": list(routes[key])}
                 for key in sorted(routes) if old[key] != routes[key]]
        receipt.update(previous_plan_sha256=hashlib.sha256(old_bytes).hexdigest(), moved=moved,
                       moved_by_transition=dict(Counter(f"{m['from'][0]} -> {m['to'][0]}" for m in moved)))
    return receipt


def plan_json(plan):
    return (json.dumps(plan, sort_keys=True) + "\n").encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rerun2_trades", type=Path, help="exact Git blob bytes")
    parser.add_argument("metadata_receipt", type=Path, help="exact Git blob bytes")
    parser.add_argument("output", type=Path)
    parser.add_argument("--expect-metadata-sha256", required=True, help="SHA-256 of the reviewed metadata receipt")
    parser.add_argument("--expect-counts", required=True, help="hot=N,count-matched-archive=N,unverified-archive=N,unresolved=N")
    parser.add_argument("--receipt", type=Path, required=True, help="where the run receipt is written")
    parser.add_argument("--previous-plan", type=Path, help="a compiled plan to compute the moved set against")
    parser.add_argument("--previous-plan-sha256", help="required with --previous-plan")
    args = parser.parse_args()
    expect = expected_counts(args.expect_counts)
    plan = build_routes(args.rerun2_trades.read_bytes(), args.metadata_receipt.read_bytes(),
                        metadata_sha256=args.expect_metadata_sha256, expect=expect)
    previous = None
    if args.previous_plan is not None:
        old_bytes = args.previous_plan.read_bytes()
        pinned_text(old_bytes, expected_digest(args.previous_plan_sha256 or ""))
        previous = (old_bytes, json.loads(old_bytes))
    data = plan_json(plan)
    receipt = run_receipt(plan, data, metadata_sha256=args.expect_metadata_sha256, expect=expect, previous=previous)
    args.output.write_bytes(data)
    args.receipt.write_text(json.dumps(receipt, sort_keys=True, indent=1) + "\n", encoding="utf-8", newline="\n")
    summary = {k: receipt[k] for k in ("counts", "plan_sha256", "window_set_sha256", "unresolved_by_disposition")}
    if previous is not None:
        summary.update(moved=len(receipt["moved"]), moved_by_transition=receipt["moved_by_transition"])
    print(json.dumps(summary, sort_keys=True))


if __name__ == "__main__":
    main()
