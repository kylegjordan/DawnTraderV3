"""Reconcile the frozen P7a windows against locally verified extraction evidence."""

import hashlib

from p7a_archive_filter import archive_completion, reviewed_plan
from p7a_hot_query import verify_readback


def route_key(request):
    return request["table"], request.get("leaf_name", request.get("label")), request["provenance"]


def counts_by_window(counts):
    return {(entry["symbol"], entry["date"]): entry["rows"] for entry in counts}


def window_key(window):
    return window["table"], window["symbol"], window["date"], window["win_from"], window["win_to"]


def substitutions(plan_bytes, plan, receipt):
    """Window key -> the route it was moved FROM, taken from the route builder's run receipt (p7a_routes.run_receipt).

    Langston 1585604622846922884 point 4: a window re-routed from a hot leaf to an archive label inherits the archive's
    upper-boundary accounting, which a hot read never produces, so its coverage row must say it was substituted or a
    later reader compares the two grades as one instrument. The receipt must belong to THIS plan, and every moved
    window must sit on its stated new route in it. A window can move to unresolved as well as away from it (a re-pin
    that loses a source), so unresolved windows are routes too, ('unresolved', disposition), and are marked the same
    way (Langston 1585615453315665991 point 2).
    """
    if receipt is None:
        return {}
    if receipt.get("plan_sha256") != hashlib.sha256(plan_bytes).hexdigest() or "moved" not in receipt:
        raise ValueError("the route receipt does not belong to this plan or carries no moved set")
    routes = {window_key(w): (r["provenance"], r.get("leaf_name") or r["label"])
              for r in plan["requests"] for w in r["windows"]}
    routes.update({window_key(w): ("unresolved", w["disposition"]) for w in plan["unresolved"]})
    moved = {}
    for entry in receipt["moved"]:
        key = tuple(entry["window"])
        if key in moved:
            raise ValueError("window %s is listed twice in the route receipt's moved set" % (key,))
        if routes.get(key) != tuple(entry["to"]):
            raise ValueError("window %s moved %s -> %s in the route receipt, but this plan routes it to %s"
                             % (key, ":".join(entry["from"]), ":".join(entry["to"]), routes.get(key)))
        moved[key] = "%s:%s" % tuple(entry["from"])
    return moved


def coverage_row(window, route, disposition, definite=None, uncertain=None, substituted_from=None):
    return {
        **window,
        "route": route,
        "route_substituted_from": substituted_from,
        "disposition": disposition,
        "definite_rows": definite,
        "upper_boundary_uncertain_rows": uncertain,
    }


def record_window(window, route, definite, uncertain, substituted_from=None):
    if definite:
        disposition = "observed"
    elif uncertain:
        disposition = "upper-bound-uncertain"
    elif route[2] == "unverified-archive":
        disposition = "unverified-empty"
    else:
        disposition = "verified-empty"
    return coverage_row(window, route, disposition, definite, uncertain, substituted_from)


def build_coverage(plan_bytes, *, hot_readbacks, archive_readbacks, output_dir, failed_routes=(), route_receipt=None):
    """Use only the exact plan, full hot transcripts and verified private completions.

    Map each route key to its original hot readback arguments or the archive spec
    and recorded completion fingerprint. Pass terminal failed routes separately.
    An invalid or missing recorded receipt stops reconciliation. `route_receipt`, the route builder's run receipt for
    this plan, marks every re-routed window's row with the route it came from.
    """
    plan = reviewed_plan(plan_bytes)
    moved = substitutions(plan_bytes, plan, route_receipt)
    requests = {route_key(request): request for request in plan["requests"]}
    hot_routes = set(hot_readbacks)
    archive_routes = set(archive_readbacks)
    failed_routes = set(failed_routes)
    if ((hot_routes | archive_routes | failed_routes) - requests.keys()
            or hot_routes & archive_routes or (hot_routes | archive_routes) & failed_routes
            or any(route[2] != "hot" for route in hot_routes)
            or any(route[2] == "hot" for route in archive_routes)):
        raise ValueError("coverage evidence does not uniquely match a frozen route")

    rows = [coverage_row(window, None, window["disposition"], substituted_from=moved.get(window_key(window)))
            for window in plan["unresolved"]]
    for route, request in requests.items():
        definite = None
        uncertain = {}
        if route in hot_readbacks:
            definite = counts_by_window(verify_readback(request, **hot_readbacks[route]))
        elif route in archive_readbacks:
            completion = archive_completion(
                output_dir=output_dir, plan_bytes=plan_bytes, expected=request, **archive_readbacks[route],
            )
            definite = counts_by_window(completion["windows"])
            uncertain = counts_by_window(completion["upper_boundary_uncertain"])
        for window in request["windows"]:
            key = window["symbol"], window["date"]
            came_from = moved.get(window_key(window))
            if definite is None:
                disposition = "failed" if route in failed_routes else "not-read"
                rows.append(coverage_row(window, route, disposition, substituted_from=came_from))
            else:
                rows.append(record_window(window, route, definite[key], uncertain.get(key, 0), came_from))
    return rows
