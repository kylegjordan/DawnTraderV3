#!/usr/bin/env python3
"""B-CI-SPLIT-SLOW-TESTS P-3: the tally fence (C-2).

A CI step pipes one test runner through this check. Every input line is copied to stdout
unchanged, so the job log is the runner's own log; the verdict goes to stderr. The run is
green only when the runner's LAST non-blank line is the exact tally this check expects.

  <mutation runner> | python3 scripts/crew-tooling/ci-tally-check.py mutants <harness path>
      expects  "N of N killed (W workers)"
      N = `declared` for that harness in mutation-anchor-manifest.json (never a number in ci.yml)
      W = $MUTANT_WORKERS, which must be set to an integer above 1 (never written a second time)

  <plain suite> | python3 scripts/crew-tooling/ci-tally-check.py suite
      expects  "N passed, 0 failed" with N > 0
      N is NOT pinned: `suite` mode anchors nothing but N > 0, so a suite that loses tests (a gated
      section skipped, a case deleted) stays green here. A green suite tally is not a count.

Exit 0 = the tally matched. Exit 1 = the tally is missing, short, or not the last line.
Exit 2 = refused before judging: bad usage, $MUTANT_WORKERS unset or <= 1, or the harness
not declared exactly once in the manifest. A missing tally is a failure, never a zero.
A refusal still copies the whole input through first, so the log shows what ran.

Why the last line: both runner families print their tally as their final line, and a stdout
line printed after it (a second run, a stray print) means the tally no longer describes the
run. A Python traceback goes to stderr, which this pipe never sees: a late crash is caught by
the runner's own non-zero exit under `set -o pipefail`, not by this last-line read. Why $MUTANT_WORKERS must be above 1: an env value that never reaches the process (a
mistyped name, the wrong env: level) must turn the job red, not slow it down silently.
"""
import json
import os
import re
import sys

MANIFEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mutation-anchor-manifest.json")
SUITE = re.compile(r"([0-9]+) passed, 0 failed")
USAGE = "usage: ci-tally-check.py mutants <harness path> [--manifest FILE] | ci-tally-check.py suite"


def expected_mutants(harness, manifest):
    """Return the exact closing line for a mutation runner, or raise ValueError (a refusal)."""
    raw = os.environ.get("MUTANT_WORKERS")
    if raw is None:
        raise ValueError("MUTANT_WORKERS is not set in this step's environment")
    if not re.fullmatch(r"[0-9]+", raw) or int(raw) <= 1:
        raise ValueError("MUTANT_WORKERS must be an integer above 1, got %r" % raw)
    with open(manifest, encoding="utf-8") as f:
        data = json.load(f)
    rows = [h for h in data.get("harnesses", []) if h.get("harness") == harness]
    if len(rows) != 1:
        raise ValueError("%s is declared %d times in %s, need exactly 1" % (harness, len(rows), manifest))
    n = rows[0].get("declared")
    if type(n) is not int or n <= 0:
        raise ValueError("%s has no positive integer `declared` in %s (got %r)" % (harness, manifest, n))
    return "%d of %d killed (%d workers)" % (n, n, int(raw))


def main(argv):
    mode, setup_error, expected = (argv[1] if len(argv) > 1 else None), None, None
    try:
        if mode == "mutants" and len(argv) in (3, 5) and (len(argv) == 3 or argv[3] == "--manifest"):
            expected = expected_mutants(argv[2], argv[4] if len(argv) == 5 else MANIFEST)
        elif mode == "suite" and len(argv) == 2:
            pass
        else:
            setup_error = USAGE
    except (OSError, ValueError) as exc:
        setup_error = str(exc)

    last = None
    for raw in sys.stdin.buffer:  # bytes in, bytes out: the copy is exact on every platform
        sys.stdout.buffer.write(raw)
        sys.stdout.buffer.flush()
        line = raw.decode("utf-8", "replace")
        if line.strip():
            last = line.rstrip("\r\n")

    if setup_error:
        sys.stderr.write("TALLY REFUSED: %s\n" % setup_error)
        return 2
    if last is None:
        sys.stderr.write("TALLY FAIL: the runner printed nothing; a missing tally is a failure\n")
        return 1
    if mode == "mutants":
        if last != expected:
            sys.stderr.write("TALLY FAIL: last line %r, expected %r\n" % (last, expected))
            return 1
        sys.stderr.write("TALLY OK: %s\n" % expected)
        return 0
    m = SUITE.fullmatch(last)
    if not m or int(m.group(1)) == 0:
        sys.stderr.write("TALLY FAIL: last line %r, expected 'N passed, 0 failed' with N > 0\n" % last)
        return 1
    sys.stderr.write("TALLY OK: %s\n" % last)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
