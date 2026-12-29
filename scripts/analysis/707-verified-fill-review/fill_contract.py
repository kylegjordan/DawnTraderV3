"""Offline contract probe for #707 r1.12. No capture, database access, or binding grade."""
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation

FROZEN_AT = datetime.fromisoformat("2026-12-29T13:11:21.284599+00:00")
IDENTITY_FIELDS = ("mode", "asset_class", "strategy_name", "symbol")


def positive(value):
    try:
        number = Decimal(value)
    except (TypeError, ValueError, InvalidOperation):
        return None
    return number if number.is_finite() and number > 0 else None


def stamp(value):
    if not value:
        return None
    parsed = datetime.fromisoformat(value)
    if parsed.utcoffset() is None:
        raise ValueError("timestamp lacks a UTC offset")
    return parsed.astimezone(timezone.utc)


def classify(trade, positions, cutoff, epoch=None, verified_fill_at=None):
    open_at = stamp(trade["opened_at"])
    closed_at = stamp(trade["closed_at"])
    fill_at = stamp(verified_fill_at)
    if open_at > cutoff or (closed_at and closed_at < open_at):
        return "conflicting_clock", None
    if fill_at and (fill_at < open_at or fill_at > cutoff or (closed_at and fill_at > closed_at)):
        return "conflicting_clock", None
    links = [row for row in positions if row["trade_id"] == trade["id"]]
    if len(links) > 1 or (links and any(links[0][field] != trade[field] for field in IDENTITY_FIELDS)):
        return "ambiguous_link", None
    # A same-snapshot cancellation and fill disagree even if the close clock is ahead.
    open_position = bool(links and links[0]["state"] == "open")
    if trade["close_reason"] == "never_filled" and (open_position or fill_at is not None):
        return "conflicting_book", None
    if closed_at and closed_at <= cutoff:
        if not trade["close_reason"] or links:
            return "conflicting_book", None
        if trade["close_reason"] == "never_filled":
            return "never_filled", None
        price = positive(trade["actual_entry_price"])
        proof = "booked_close"
        known_filled_by = closed_at
    elif open_position:
        price = positive(links[0]["avg_price"])
        proof = "filled_open"
        known_filled_by = cutoff
    else:
        return ("pending" if links and links[0]["state"] == "pending" else "unverified_fill"), None
    if price is None:
        return "invalid_fill_price", None
    if epoch and open_at < epoch <= known_filled_by:
        if fill_at is None:
            return "unresolved_epoch_crossing", None
        if fill_at >= epoch:
            return "epoch_straddler", None
    registered_stop = positive(trade["stop_loss"])
    original_stop = positive(trade["original_stop_price"])
    if (registered_stop is None or registered_stop >= price or
        (trade["original_stop_price"] and original_stop != registered_stop)):
        return "invalid_geometry", None
    return proof, (price - registered_stop) / price


def controls():
    identity = {"mode": "paper", "asset_class": "xstock_spot", "strategy_name": "strong_bull_trend", "symbol": "CASE/USD"}
    trade = identity | {"id": "test-id", "opened_at": "2026-12-29T11:00:00Z",
                        "closed_at": "", "close_reason": "", "actual_entry_price": "",
                        "stop_loss": "98", "original_stop_price": "98", "entry_price": "100"}
    pos = identity | {"trade_id": trade["id"], "state": "open", "avg_price": "100", "stop_loss": "99"}
    epoch = datetime.fromisoformat("2026-12-29T12:00:00Z")
    close = {"closed_at": "2026-12-29T11:40:00Z", "close_reason": "stop_hit", "actual_entry_price": "100"}
    future_cancel = {
        "closed_at": (FROZEN_AT + timedelta(microseconds=1)).isoformat(),
        "close_reason": "never_filled",
    }
    cases = [
        ("booked close", trade | close, [], None, None, "booked_close"),
        ("open maker fill", trade, [pos], None, None, "filled_open"),
        ("future cancellation with a linked open position", trade | future_cancel, [pos], None, None, "conflicting_book"),
        ("future cancellation with an exact verified fill", trade | future_cancel, [], None, "2026-12-29T11:20:00Z", "conflicting_book"),
        ("immediate fill", trade, [pos], None, "2026-12-29T11:00:00Z", "filled_open"),
        ("priced resting pending", trade, [pos | {"state": "pending"}], None, None, "pending"),
        ("never filled cancel with placement price", trade | close | {"close_reason": "never_filled"}, [], None, None, "never_filled"),
        ("never-filled close with a linked open position", trade | close | {"close_reason": "never_filled"}, [pos], None, None, "conflicting_book"),
        ("never-filled close with an exact verified fill", trade | close | {"close_reason": "never_filled"}, [], None, "2026-12-29T11:20:00Z", "conflicting_book"),
        ("wrong lane linked", trade, [pos | {"mode": "live"}], None, None, "ambiguous_link"),
        ("duplicate positions", trade, [pos, pos], None, None, "ambiguous_link"),
        ("different trade ID", trade, [pos | {"trade_id": "other"}], None, None, "unverified_fill"),
        ("missing actual fill price", trade | close | {"actual_entry_price": ""}, [], None, None, "invalid_fill_price"),
        ("NaN fill price", trade, [pos | {"avg_price": "NaN"}], None, None, "invalid_fill_price"),
        ("proved straddler", trade, [pos], epoch, "2026-12-29T12:30:00Z", "epoch_straddler"),
        ("unproved crossing", trade, [pos], epoch, None, "unresolved_epoch_crossing"),
        ("proved pre-epoch fill", trade, [pos], epoch, "2026-12-29T11:20:00Z", "filled_open"),
        ("pre-epoch booked close", trade | close, [], epoch, None, "booked_close"),
        ("mismatched carried stop", trade | {"original_stop_price": "99"}, [pos], None, None, "invalid_geometry"),
        ("ratcheted position stop is ignored", trade, [pos | {"stop_loss": "200"}], None, None, "filled_open"),
        ("fill timestamp after cutoff", trade, [pos], epoch, "2026-12-29T14:00:00Z", "conflicting_clock"),
        ("close after cutoff without historical position", trade | close | {"closed_at": "2026-12-29T14:00:00Z"}, [], epoch, None, "unverified_fill"),
        ("closed and open conflict in same snapshot", trade | close, [pos], None, None, "conflicting_book"),
    ]
    for label, row, linked, boundary, fill_at, expected in cases:
        grade, geometry = classify(row, linked, FROZEN_AT, boundary, fill_at)
        assert grade == expected, (label, grade, expected)
        if expected in ("filled_open", "booked_close"):
            assert geometry == Decimal("0.02"), (label, geometry)
    return len(cases)
