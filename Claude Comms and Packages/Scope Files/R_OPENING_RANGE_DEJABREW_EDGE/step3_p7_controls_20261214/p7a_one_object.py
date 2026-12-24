"""Run ONE reviewed P7a warm object: a retained completion is verified before any fetch, the output
mount's reserve is checked before the fetch, the fetch is attempted once, then the reviewed filter publishes.

Plan conditions this module implements (P7A_EXTRACTION_PLAN.md at a0c134c3f):
  :65  "Use the verified completion before invoking the restore. A valid completion makes zero fetches in the
        positive repeat control. No completion permits a fetch only after all fresh proofs. An invalid completion
        is a stop and never falls through to a fetch. Measure free space on the output mount ..."
  :53  one attempt per permitted object, a byte cap on what is accepted, partial scratch removed on refusal.

It opens no connection. `fetch(spec, dest, max_bytes, deadline_s)` is injected: the real adapter (the pinned warm
selector p7a_warm_pin.mjs over the B75 restore) is NOT wired here, because the provider-version / strong-validator
evidence of plan :53/:57/:82 does not exist yet. `free_bytes(path)` is injectable for the reserve controls.
"""

import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

from p7a_archive_filter import archive_request, extract, resume_completion


class Refused(RuntimeError):
    """A stop before or after the single permitted fetch. Never retried by this module."""


def free_bytes(path):
    return shutil.disk_usage(path).free


def retained_bytes(output_dir):
    return sum(p.stat().st_size for p in Path(output_dir).rglob("*") if p.is_file() and not p.is_symlink())


def run_one(spec_path, output_dir, *, plan_bytes, fetch, reserve_bytes, output_bound_bytes, deadline_s,
            free=free_bytes):
    """Return a receipt dict. Raises on any stop; `fetches` in the receipt is 0 or 1, never more."""
    output_dir = Path(output_dir)
    for name, value in (("reserve_bytes", reserve_bytes), ("output_bound_bytes", output_bound_bytes),
                        ("deadline_s", deadline_s)):
        if type(value) is not int or value <= 0:
            raise Refused(f"{name} must be a positive integer")
    spec, target, identity, windows = archive_request(Path(spec_path), output_dir, plan_bytes)

    # An invalid completion raises here, before the free-space read and before any fetch.
    if resume_completion(target, identity, windows) is not None:
        return {"result": "complete", "fetches": 0, "table": spec["table"], "label": spec["label"]}

    compressed = spec["bytes_compressed"]
    retained = retained_bytes(output_dir)
    need = compressed + output_bound_bytes + reserve_bytes
    available = free(output_dir)
    if available < need:
        raise Refused(f"output mount has {available} free bytes; this object needs {need} "
                      f"({compressed} compressed + {output_bound_bytes} output bound + {reserve_bytes} reserve)")

    # The fetched object and the filter's candidate both live on the output mount, so one free-space read covers both.
    with TemporaryDirectory(prefix=".p7a-fetch-", dir=output_dir) as scratch:
        dest = Path(scratch) / "object.gz"
        fetch(spec, dest, compressed, deadline_s)
        got = dest.stat().st_size if dest.is_file() else -1
        if got != compressed:
            raise Refused(f"fetch returned {got} bytes; the pinned object is {compressed}")
        result = extract(Path(spec_path), dest, output_dir, plan_bytes=plan_bytes)

    published = target / "quotes.csv"
    written = published.stat().st_size
    if written > output_bound_bytes:
        # Published and self-consistent, but the reserve arithmetic used a bound it exceeded: stop before any
        # further object so the next reserve check is not built on a wrong figure.
        raise Refused(f"filtered output {written} bytes exceeded the {output_bound_bytes}-byte bound used for the reserve")
    return {"result": result, "fetches": 1, "table": spec["table"], "label": spec["label"],
            "free_before": available, "need": need, "retained_before": retained, "output_bytes": written}
