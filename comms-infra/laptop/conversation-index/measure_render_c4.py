#!/usr/bin/env python3
"""C-4 (plan r3 L112-118, r4 L167-169): the whole-corpus render, measured WITH layer (c)'s fingerprints loaded.

    python -I measure_render_c4.py [--sessions <dir>] [--repeat N]

The pre-registered rule: if the render exceeds 60 s on the laptop, re-render-and-compare stops being the nightly
detector (sha-vs-manifest nightly, a full re-render only on a digest change). At or under 60 s, r2's detector stands.

What it does, the same steps capture does and nothing else: builds the night's redactor exactly as dt_archive_run does
(a fresh random key, fingerprints() over the same MACHINES, refusing on a failed machine or unusable fingerprints),
reads every *.jsonl under the Codex sessions folder, splits it into units, and for every unit in the five roles renders
the readable copy twice - once with a layer-(a)(b)-only redactor (the r2 L55 baseline) and once with the night's - plus
sha256 of each render. It writes nothing anywhere and PRINTS ONLY COUNTS AND TIMES: no session id, no path, no text.
The run lock is not taken; this reads the sessions folder only, never the archive.
Limit, stated: one machine, one sitting; --repeat N takes the median and the max of the render with layer (c).
"""
import hashlib
import os
import secrets
import statistics
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
sys.path[:0] = [HERE, TA]

import ci_build            # noqa: E402
import ci_codex            # noqa: E402
import ci_codex_capture    # noqa: E402
import dt_archive_run      # noqa: E402
import dt_transcript as dt  # noqa: E402

LIMIT_S = 60.0


def main(argv):
    sessions = argv[argv.index("--sessions") + 1] if "--sessions" in argv else dt_archive_run.CODEX_ROOT
    repeat = int(argv[argv.index("--repeat") + 1]) if "--repeat" in argv else 3
    key = secrets.token_bytes(32)
    t0 = time.perf_counter()
    hs, failed = dt_archive_run.fingerprints(key)
    t_fp = time.perf_counter() - t0
    if failed:
        print("REFUSED: fingerprints incomplete on %d machine(s): %s" % (len(failed), "; ".join(failed)))
        return 3
    red = dt.Redactor(hs, key=key)
    bad = dt.fingerprints_unusable(red)
    if bad:
        print("REFUSED: fingerprints unusable (%s)" % bad)
        return 3
    base = dt.Redactor()
    files = sorted(__import__("glob").glob(os.path.join(sessions, "**", "*.jsonl"), recursive=True))
    t0 = time.perf_counter()
    raws = []
    for p in files:
        with open(p, "rb") as fh:
            raws.append(fh.read())
    t_read = time.perf_counter() - t0
    t0 = time.perf_counter()
    units = [u for raw in raws for u in ci_codex.units(raw.split(b"\n")[:-1])
             if u["session_id"] is not None and u["role"] in ci_codex_capture.ROLES]
    t_split = time.perf_counter() - t0

    def render_all(redactor):
        redact = ci_build.redact_all(redactor, {})
        t = time.perf_counter()
        texts = [ci_codex_capture.readable(u, redact) for u in units]
        took = time.perf_counter() - t
        t = time.perf_counter()
        for x in texts:
            hashlib.sha256(x.encode("utf-8")).hexdigest()
        return took, time.perf_counter() - t, sum(len(x.encode("utf-8")) for x in texts)

    ab, _, ab_bytes = render_all(base)
    runs = [render_all(red) for _ in range(repeat)]
    c_times = [r[0] for r in runs]
    med, worst = statistics.median(c_times), max(c_times)
    print("C-4 RENDER MEASURE at %s on %s, Python %s" % (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                                                         sys.platform, sys.version.split()[0]))
    print("fingerprints: %d machines, %.1fs; layer (c) names loaded %d, unreachable %d, short %d" % (
        len(dt_archive_run.MACHINES), t_fp, red.layer_c_names, len(red.layer_c_unreachable), len(red.layer_c_short)))
    print("corpus: %d session files, %d B; %d units in the five roles" % (len(files), sum(map(len, raws)), len(units)))
    print("read %.1fs · unit split %.1fs" % (t_read, t_split))
    print("render, layers (a)(b) only: %.1fs, %d B of readable output" % (ab, ab_bytes))
    print("render, with layer (c), %d runs: %s s; median %.1fs, max %.1fs; sha256 %.2fs; %d B of readable output" % (
        repeat, ", ".join("%.1f" % t for t in c_times), med, worst, runs[0][1], runs[0][2]))
    branch = "r2's re-render-and-compare stands" if worst <= LIMIT_S else \
        "FALLBACK: sha-vs-manifest nightly, full re-render on a redactor-digest change"
    print("C-4 VERDICT: max %.1fs against the %.0fs limit -> %s" % (worst, LIMIT_S, branch))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
