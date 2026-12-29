"""Offline #707 r1.12 transport and cutoff fixture. Synthetic inputs only."""
from collections import Counter
import csv
from pathlib import Path
import hashlib
import io
import json
import re
from datetime import datetime, timezone

from fill_contract import classify, controls

EXPECTED = {"statement_started_at", "materialized_by", "start_at", "end_at", "trades", "positions"}
LANE = ("paper", "xstock_spot", "strong_bull_trend")


def stamp(value):
    parsed = datetime.fromisoformat(value)
    if parsed.utcoffset() is None:
        raise ValueError("missing timestamp offset")
    return parsed.astimezone(timezone.utc)


def unique_object(entries):
    result = {}
    for key, value in entries:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result


def read_cohort(stdout, exit_code, arm, expected_bounds, epoch, serving_before, serving_after):
    if exit_code != 0:
        raise ValueError("unsuccessful transport")
    rows = list(csv.reader(io.StringIO(stdout.decode('utf-8')), strict=True))
    if [*rows[:4], *rows[-1:]] != [["BEGIN"], ["SET"], ["SET"], ["evidence"], ["COMMIT"]] or len(rows) != 6 or len(rows[4]) != 1:
        raise ValueError("unexpected or incomplete CSV evidence receipt")
    payload = json.loads(rows[4][0], object_pairs_hook=unique_object)
    if not isinstance(payload, dict) or set(payload) != EXPECTED:
        raise ValueError("unexpected evidence envelope")
    build, boot, pid, restarts, _ = serving_before
    if not re.fullmatch(r"[0-9a-f]{40}", build) or not boot or pid <= 0 or restarts < 0:
        raise ValueError("incomplete serving identity")
    if serving_before[:4] != serving_after[:4]:
        raise ValueError("changed serving build or boot")
    start, end = (stamp(payload[key]) for key in ("start_at", "end_at"))
    began, completed = (stamp(payload[key]) for key in ("statement_started_at", "materialized_by"))
    epoch = stamp(epoch)
    if (start, end) != tuple(map(stamp, expected_bounds)) or not start < end <= began <= completed:
        raise ValueError("invalid query window or timestamps")
    if not stamp(serving_before[4]) <= began <= completed <= stamp(serving_after[4]):
        raise ValueError("statement outside serving witness span")
    if arm == "pre":
        if not completed < epoch:
            raise ValueError("pre-epoch proof crosses the boundary")
    elif arm == "post":
        if start < epoch:
            raise ValueError("post-epoch open window starts before the boundary")
    else:
        raise ValueError("missing arm")
    if not isinstance(payload["trades"], list) or not isinstance(payload["positions"], list):
        raise ValueError("invalid row carriers")
    links = {}
    for trade in payload["trades"]:
        trade_id = trade["id"]
        if not trade_id or trade_id in links:
            raise ValueError("missing or duplicate trade ID")
        if tuple(trade[field] for field in ("mode", "asset_class", "strategy_name")) != LANE:
            raise ValueError("wrong trade lane")
        if not start <= stamp(trade["opened_at"]) < end:
            raise ValueError("trade outside frozen window")
        links[trade_id] = []
    positions = set()
    for position in payload["positions"]:
        if position["trade_id"] not in links or not position["id"] or position["id"] in positions:
            raise ValueError("unowned or duplicated position ID")
        positions.add(position["id"])
        links[position["trade_id"]].append(position)
    # Preserve disagreeing matches for the classifier. Dropping them could falsely qualify a trade.
    per_trade_receipts = {}
    for trade in payload["trades"]:
        trade_id = trade["id"]
        positions_in_order = sorted(links[trade_id], key=lambda position: position["id"])
        canonical = json.dumps({"trade": trade, "linked_positions": positions_in_order},
                               sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        per_trade_receipts[trade_id] = hashlib.sha256(canonical).hexdigest()
    return dict(arm=arm, epoch=epoch, bounds=(start, end), statement_started_at=began, materialized_by=completed,
                trades=payload["trades"], links=links, trade_receipts=per_trade_receipts,
                raw_sha256=hashlib.sha256(stdout).hexdigest(), serving_before=serving_before,
                serving_after=serving_after)


def write_fixture_stream(data):
    carrier = io.StringIO(newline="")
    writer = csv.writer(carrier, lineterminator="\n")
    writer.writerows([["BEGIN"], ["SET"], ["SET"], ["evidence"],
                      [data if isinstance(data, str) else json.dumps(data)], ["COMMIT"]])
    return carrier.getvalue().encode("utf-8")


def fixture():
    before = ("a" * 40, "test-boot", 101, 5, "2026-12-29T11:58:00Z")
    after = (*before[:4], "2026-12-29T12:01:00Z")
    epoch = "2026-12-29T12:00:00Z"
    bounds = ("2026-12-29T09:00:00Z", "2026-12-29T11:00:00Z")
    identity = dict(mode=LANE[0], asset_class=LANE[1], strategy_name=LANE[2], symbol="SYNTH/USD")
    trade = dict(identity, id="trade", opened_at=bounds[0])
    position = dict(identity, id="position", trade_id="trade", state="open", avg_price="100")
    payload = dict(statement_started_at="2026-12-29T11:59:59.700Z",
                   materialized_by="2026-12-29T11:59:59.999999Z",
                   start_at=bounds[0], end_at=bounds[1], trades=[trade], positions=[position])

    base = dict(stdout=write_fixture_stream(payload), exit_code=0, arm="pre", expected_bounds=bounds,
                epoch=epoch, serving_before=before, serving_after=after)
    baseline = read_cohort(**base)
    first, trade_receipts, digest = baseline["links"], baseline["trade_receipts"], baseline["raw_sha256"]
    assert first == {"trade": [position]} and len(digest) == len(trade_receipts["trade"]) == 64
    # A wrong-lane second position survives admission so the classifier can refuse both positions.
    second = dict(position, id="wrong-lane-link", mode="live")
    two_snapshot = read_cohort(**(base | dict(stdout=write_fixture_stream(dict(payload, positions=[position, second])))))
    two, two_receipts, raw_two = two_snapshot["links"], two_snapshot["trade_receipts"], two_snapshot["raw_sha256"]
    assert two == {"trade": [position, second]} and two_receipts != trade_receipts
    swapped = read_cohort(
        **(base | dict(stdout=write_fixture_stream(dict(payload, positions=[second, position]))))
    )
    swapped_receipts, raw_swapped = swapped["trade_receipts"], swapped["raw_sha256"]
    assert swapped_receipts == two_receipts and raw_swapped != raw_two
    good_post_bounds = ("2026-12-29T12:00:00Z", "2026-12-29T12:00:30Z")
    good_post = dict(payload, statement_started_at="2026-12-29T12:00:45Z",
                     materialized_by="2026-12-29T12:00:45.5Z", start_at=good_post_bounds[0],
                     end_at=good_post_bounds[1],
                     trades=[dict(trade, opened_at=good_post_bounds[0])])
    assert "trade" in read_cohort(**(base | dict(arm="post", expected_bounds=good_post_bounds,
                                                 stdout=write_fixture_stream(good_post))))["links"]
    refusals = {
        "failed command with parseable payload": dict(exit_code=1),
        "missing transaction trailer": dict(stdout=base["stdout"].removesuffix(b"COMMIT\n")),
        "duplicate JSON key": dict(stdout=write_fixture_stream(json.dumps(payload)[:-1] + ',"trades":[]}')),
        "cutoff equal to epoch": dict(stdout=write_fixture_stream(dict(payload, materialized_by=epoch))),
        "reverse statement clocks": dict(stdout=write_fixture_stream(dict(payload, materialized_by=before[4]))),
        "changed boot": dict(serving_after=(after[0], "different-boot", *after[2:])),
        "changed restart count": dict(serving_after=(*after[:3], 6, after[4])),
        "missing build": dict(serving_before=("", *before[1:])),
        "matching missing boots": dict(serving_before=(before[0], "", *before[2:]),
                                       serving_after=(after[0], "", *after[2:])),
        "witness ends before cutoff": dict(serving_after=(*after[:4], before[4])),
        "wrong registered lower bound": dict(stdout=write_fixture_stream(dict(payload, start_at="2026-12-29T08:00:00Z"))),
        "trade at exclusive end": dict(stdout=write_fixture_stream(dict(payload, trades=[dict(trade, opened_at=bounds[1])]))),
        "duplicate trade ID": dict(stdout=write_fixture_stream(dict(payload, trades=[trade, trade]))),
        "orphan position": dict(stdout=write_fixture_stream(dict(payload, positions=[dict(position, trade_id="other")]))),
        "duplicate position ID": dict(stdout=write_fixture_stream(dict(payload, positions=[position, position]))),
        "pre-origin post window": dict(arm="post"),
    }
    for name, changes in refusals.items():
        try:
            read_cohort(**(base | changes))
        except ValueError:
            continue
        raise AssertionError(f"mutation was accepted: {name}")
    print(f"3 accepted shapes and {len(refusals)} refusals passed (offline fixtures only).")
    print("Per-trade receipts distinguish an extra wrong-lane link and survive output reordering.")
    print(f"Synthetic positive control stdout SHA-256: {digest}")



def membership_receipt(snapshot):
    """Classify each admitted record once. Only the snapshot proves booking."""
    cutoff = snapshot["materialized_by"]
    epoch = snapshot["epoch"]
    fills = {"booked_close", "filled_open"}
    dispositions = {}
    verified_by_entry_mode = Counter()
    bands = {"before_18z": Counter(), "from_18z": Counter()}
    for trade in sorted(snapshot["trades"], key=lambda row: row["id"]):
        trade_id = trade["id"]
        opened_at = stamp(trade["opened_at"])
        band = "before_18z" if opened_at.hour < 18 else "from_18z"
        disposition, stop_fraction = classify(trade, snapshot["links"][trade_id], cutoff, epoch)
        bands[band][disposition] += 1
        if disposition in fills:
            chosen_entry_mode = trade.get("chosen_entry_mode")
            entry_mode = chosen_entry_mode if chosen_entry_mode in ("maker", "taker") else "unclassified"
            verified_by_entry_mode[entry_mode] += 1
        dispositions[trade_id] = {
            "opened_at": opened_at.isoformat(),
            "chosen_entry_mode": trade.get("chosen_entry_mode"),
            "band": band,
            "disposition": disposition,
            "verified_fill": disposition in fills,
            "stop_fraction": str(stop_fraction) if stop_fraction is not None else None,
            "evidence_sha256": snapshot["trade_receipts"][trade_id],
        }
    return {
        "arm": snapshot["arm"],
        "epoch": epoch.isoformat(),
        "statement_started_at": snapshot["statement_started_at"].isoformat(),
        "materialized_by": cutoff.isoformat(),
        "bounds": [bound.isoformat() for bound in snapshot["bounds"]],
        "serving_before": snapshot["serving_before"],
        "serving_after": snapshot["serving_after"],
        "raw_sha256": snapshot["raw_sha256"],
        "population": len(dispositions),
        "by_time_band": bands,
        "verified_by_entry_mode": verified_by_entry_mode,
        "trades": dispositions,
    }


def integrated_controls():
    epoch = "2026-12-29T12:00:00Z"
    identity = dict(mode=LANE[0], asset_class=LANE[1], strategy_name=LANE[2], symbol="SYNTH/USD")
    cases = [
        ("booked", "booked_close"),
        ("maker", "filled_open"),
        ("immediate", "filled_open"),
        ("pending", "pending"),
        ("never", "never_filled"),
        ("wrong", "ambiguous_link"),
        ("ambiguous", "ambiguous_link"),
        ("missing", "invalid_fill_price"),
        ("stop", "invalid_geometry"),
        ("unproved", "unverified_fill"),
    ]
    expected = dict(cases)
    for arm, start, end, early, late, closed, cutoff in [
        ("pre", "2026-12-28T16:00:00Z", "2026-12-29T11:00:00Z",
         "2026-12-28T17:59:59.999999Z", "2026-12-28T18:00:00Z",
         "2026-12-28T18:15:00Z", "2026-12-29T11:59:59.999999Z"),
        ("post", "2026-12-29T12:00:00Z", "2026-12-29T19:00:00Z",
         "2026-12-29T17:59:59.999999Z", "2026-12-29T18:00:00Z",
         "2026-12-29T18:15:00Z", "2026-12-29T19:02:00Z"),
    ]:
        rows = []
        for index, (name, _) in enumerate(cases):
            trade = dict(identity, id=name, opened_at=early if index % 2 == 0 else late, entry_price="100",
                         closed_at=None, close_reason=None, actual_entry_price=None,
                         stop_loss="98", original_stop_price="98",
                         chosen_entry_mode="taker" if name == "immediate" else "maker")
            if name in ("booked", "never", "missing"):
                trade.update(closed_at=closed, close_reason="never_filled" if name == "never" else "stop_hit",
                             actual_entry_price=None if name == "missing" else "100")
            if name == "stop":
                trade["original_stop_price"] = "99"
            rows.append(trade)

        def position(name, **overrides):
            return dict(identity, id=name + "-position", trade_id=name, state="open", avg_price="100") | overrides

        positions = [position("maker", stop_loss="200"), position("immediate"),
                     position("pending", state="pending"), position("wrong", mode="live"),
                     position("ambiguous"), position("ambiguous", id="wrong-lane-duplicate", symbol="OTHER/USD"),
                     position("stop")]
        bounds = (start, end)
        payload = dict(statement_started_at=end, materialized_by=cutoff, start_at=start,
                       end_at=end, trades=rows, positions=positions)
        build = ("a" if arm == "pre" else "b") * 40
        before = (build, arm + "-boot", 101, 5, end)
        after = (*before[:4], cutoff)
        raw = write_fixture_stream(payload)
        snapshot = read_cohort(raw, 0, arm, bounds, epoch, before, after)
        receipt = membership_receipt(snapshot)
        reversed_raw = write_fixture_stream(payload | dict(trades=rows[::-1], positions=positions[::-1]))
        reordered = membership_receipt(read_cohort(reversed_raw, 0, arm, bounds, epoch, before, after))
        assert receipt["population"] == 10 and receipt["epoch"] == stamp(epoch).isoformat()
        assert {trade_id: row["disposition"] for trade_id, row in receipt["trades"].items()} == expected
        assert [sum(band.values()) for band in receipt["by_time_band"].values()] == [5, 5]
        positive = {trade_id: row["stop_fraction"] for trade_id, row in receipt["trades"].items()
                    if row["verified_fill"]}
        assert positive == {"booked": "0.02", "maker": "0.02", "immediate": "0.02"}
        assert receipt["verified_by_entry_mode"] == {"maker": 2, "taker": 1}
        assert receipt["trades"] == reordered["trades"] and receipt["raw_sha256"] != reordered["raw_sha256"]
        print(json.dumps({"arm": arm, "scope": "synthetic", "population": receipt["population"],
                          "by_time_band": receipt["by_time_band"], "verified_by_entry_mode": receipt["verified_by_entry_mode"],
                          "raw_sha256": receipt["raw_sha256"],
                          "per_trade_sha256": snapshot["trade_receipts"]}, sort_keys=True))


def render_snapshot_sql(start_at, end_at):
    """Render the fixed template for offline inspection without executing SQL."""
    bounds = {"@START_UTC@": stamp(start_at), "@END_UTC@": stamp(end_at)}
    if bounds["@START_UTC@"] >= bounds["@END_UTC@"]:
        raise ValueError("snapshot window must have a positive duration")
    sql = Path(__file__).with_name("snapshot.sql.template").read_text(encoding="utf-8")
    for token, moment in bounds.items():
        if sql.count(token) != 1:
            raise ValueError(f"unexpected template occurrence: {token}")
        sql = sql.replace(token, moment.isoformat())
    return sql


def renderer_controls():
    sql = render_snapshot_sql("2026-12-29T12:00:00Z", "2026-12-29T14:00:00+01:00")
    assert ("VALUES (TIMESTAMPTZ '2026-12-29T12:00:00+00:00', "
            "TIMESTAMPTZ '2026-12-29T13:00:00+00:00')") in sql
    assert sql.startswith("-- #707") and sql.strip().endswith("COMMIT;")
    assert "BEGIN TRANSACTION READ ONLY;" in sql
    assert "SET LOCAL statement_timeout = '4s';" in sql
    assert "@START_UTC@" not in sql and "@END_UTC@" not in sql

    refusals = (
        ("2026-12-29T12:00:00", "2026-12-29T13:00:00Z"),
        ("2026-12-29T13:00:00Z", "2026-12-29T12:00:00Z"),
        ("2026-12-29T12:00:00Z", "2026-12-29T12:00:00Z"),
        ("2026-12-29T12:00:00Z' -- malformed", "2026-12-29T13:00:00Z"),
    )
    for start_at, end_at in refusals:
        try:
            render_snapshot_sql(start_at, end_at)
        except ValueError:
            continue
        raise AssertionError("invalid bounds were accepted")
    return {"utc_render_controls": 1 + len(refusals)}


if __name__ == "__main__":
    fixture()
    integrated_controls()
    print(json.dumps({"membership_controls": controls()} | renderer_controls(), sort_keys=True))
