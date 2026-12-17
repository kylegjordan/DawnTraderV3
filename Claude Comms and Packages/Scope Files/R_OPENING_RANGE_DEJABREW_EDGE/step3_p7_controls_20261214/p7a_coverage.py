"""Reconcile the frozen P7a windows against locally verified extraction evidence."""

from p7a_archive_filter import archive_completion, reviewed_plan
from p7a_hot_query import verify_readback


def route_key(request):
    return request["table"], request.get("leaf_name", request.get("label")), request["provenance"]


def counts_by_window(counts):
    return {(entry["symbol"], entry["date"]): entry["rows"] for entry in counts}


def coverage_row(window, route, disposition, definite=None, uncertain=None):
    return {
        **window,
        "route": route,
        "disposition": disposition,
        "definite_rows": definite,
        "upper_boundary_uncertain_rows": uncertain,
    }


def record_window(window, route, definite, uncertain):
    if definite:
        disposition = "observed"
    elif uncertain:
        disposition = "upper-bound-uncertain"
    elif route[2] == "unverified-archive":
        disposition = "unverified-empty"
    else:
        disposition = "verified-empty"
    return coverage_row(window, route, disposition, definite, uncertain)


def build_coverage(plan_bytes, *, hot_readbacks, archive_readbacks, output_dir, failed_routes=()):
    """Use only the exact plan, full hot transcripts and verified private completions.

    Map each route key to its original hot readback arguments or the archive spec
    and recorded completion fingerprint. Pass terminal failed routes separately.
    An invalid or missing recorded receipt stops reconciliation.
    """
    plan = reviewed_plan(plan_bytes)
    requests = {route_key(request): request for request in plan["requests"]}
    hot_routes = set(hot_readbacks)
    archive_routes = set(archive_readbacks)
    failed_routes = set(failed_routes)
    if ((hot_routes | archive_routes | failed_routes) - requests.keys()
            or hot_routes & archive_routes or (hot_routes | archive_routes) & failed_routes
            or any(route[2] != "hot" for route in hot_routes)
            or any(route[2] == "hot" for route in archive_routes)):
        raise ValueError("coverage evidence does not uniquely match a frozen route")

    rows = [coverage_row(window, None, window["disposition"]) for window in plan["unresolved"]]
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
            if definite is None:
                disposition = "failed" if route in failed_routes else "not-read"
                rows.append(coverage_row(window, route, disposition))
            else:
                rows.append(record_window(window, route, definite[key], uncertain.get(key, 0)))
    return rows
