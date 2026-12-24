"""Run ONE reviewed P7a warm object: a retained completion is verified before any fetch, the output
mount's reserve is checked before the fetch, the fetch is attempted once, then the reviewed filter publishes.

Plan conditions this module implements (P7A_EXTRACTION_PLAN.md at a0c134c3f):
  :65  "Use the verified completion before invoking the restore. A valid completion makes zero fetches in the
        positive repeat control. No completion permits a fetch only after all fresh proofs. An invalid completion
        is a stop and never falls through to a fetch. Measure free space on the output mount ..."
  :53  one attempt per permitted object, a byte cap on what is accepted, partial scratch removed on refusal.

It opens no connection. `fetch(spec, dest, max_bytes, deadline_s)` is injected. `capped_fetch(open_body)` builds
that fetch from a body opener and enforces the plan :53 byte cap off the stream itself, plus the deadline (Langston
1585598727895122033 condition (1): the B75 adapter bounds time only and has no byte counter). The network body
opener is still NOT wired here: locator privacy, custody, slot clearance and the reserve read stand (his condition
(2)). Gate (a) clause 1 (provider version) is discharged for this study by the same ruling; the full SHA-256 check in
`extract` is the identity evidence. `free_bytes(path)` is injectable for the reserve controls.
"""

import shutil
import time
from pathlib import Path
from tempfile import TemporaryDirectory

from p7a_archive_filter import archive_request, extract, resume_completion


class Refused(RuntimeError):
    """A stop before or after the single permitted fetch. Never retried by this module."""


def free_bytes(path):
    return shutil.disk_usage(path).free


def capped_fetch(open_body, *, read_timeout_s=30, chunk=1 << 20, clock=time.monotonic):
    """Return a `fetch(spec, dest, max_bytes, deadline_s)` that counts bytes off the body as it streams.

    A body longer than max_bytes is refused after reading exactly max_bytes + 1 bytes; the rest is never read, so an
    oversized or endless body cannot fill the output mount. The deadline is checked before every read, and the opener
    gets min(read_timeout_s, deadline_s) as its per-operation timeout, so a stalled read raises TimeoutError there.
    Worst case a refusal lands at deadline_s + one per-operation timeout. One attempt: nothing here retries. On any
    refusal the caller's scratch directory (and the partial file in it) is removed by run_one's TemporaryDirectory.
    """
    def fetch(spec, dest, max_bytes, deadline_s):
        start = clock()
        body = open_body(spec, timeout=min(read_timeout_s, deadline_s))
        got = 0
        try:
            with open(dest, "wb") as out:
                while True:
                    if clock() - start >= deadline_s:
                        raise Refused(f"deadline of {deadline_s}s passed after {got} bytes")
                    try:
                        block = body.read(min(chunk, max_bytes + 1 - got))
                    except TimeoutError as e:   # socket.timeout is TimeoutError since Python 3.10
                        raise Refused(f"read stalled past the per-operation timeout after {got} bytes") from e
                    if not block:
                        break
                    got += len(block)
                    if got > max_bytes:
                        raise Refused(f"body exceeds the {max_bytes}-byte cap; stopped reading at {got} bytes")
                    out.write(block)
        finally:
            body.close()
        return got
    return fetch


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
