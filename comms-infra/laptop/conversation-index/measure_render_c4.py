#!/usr/bin/env python3
"""C-4 (plan r3 L112-118, r4 L167-169): the whole-corpus render, measured WITH layer (c)'s fingerprints loaded.

    python -I measure_render_c4.py [--sessions <dir>] [--repeat N]

The pre-registered rule: if the render exceeds 60 s on the laptop, re-render-and-compare stops being the nightly
detector (sha-vs-manifest nightly, a full re-render only on a digest change). At or under 60 s, r2's detector stands.

What it does, the same steps capture does and nothing else: builds the night's redactor exactly as dt_archive_run does
(a fresh random key, fingerprints() over the same MACHINES, refusing on a failed machine or unusable fingerprints),
reads every *.jsonl under the Codex sessions folder ONE FILE AT A TIME, as capture does, splits it into units, and for
every unit in the five roles renders the readable copy - one pass with a layer-(a)(b)-only redactor (the r2 L55
baseline), then N passes with the night's - plus sha256 of each render. (A first version held the whole 5.2 GB corpus
in memory and measured paging, not rendering: its (a)(b) render read 4x the r2 figure on the same corpus.) It writes nothing anywhere and PRINTS ONLY COUNTS AND TIMES: no session id, no path, no text.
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

    def one_pass(redactor):
        """One file at a time, as capture reads (never the whole corpus in memory): times read, split, render, sha256."""
        redact = ci_build.redact_all(redactor, {})
        t = {"read": 0.0, "split": 0.0, "render": 0.0, "sha": 0.0}
        n_bytes = n_units = out = 0
        for p in files:
            a = time.perf_counter()
            with open(p, "rb") as fh:
                raw = fh.read()
            b = time.perf_counter()
            units = [u for u in ci_codex.units(raw.split(b"\n")[:-1])
                     if u["session_id"] is not None and u["role"] in ci_codex_capture.ROLES]
            c = time.perf_counter()
            texts = [ci_codex_capture.readable(u, redact) for u in units]
            d = time.perf_counter()
            for x in texts:
                hashlib.sha256(x.encode("utf-8")).hexdigest()
            e = time.perf_counter()
            t["read"] += b - a
            t["split"] += c - b
            t["render"] += d - c
            t["sha"] += e - d
            n_bytes += len(raw)
            n_units += len(units)
            out += sum(len(x.encode("utf-8")) for x in texts)
            del raw, units, texts
        return t, n_bytes, n_units, out

    ab, n_bytes, n_units, ab_out = one_pass(base)
    runs = [one_pass(red) for _ in range(repeat)]
    c_times = [r[0]["render"] for r in runs]
    med, worst = statistics.median(c_times), max(c_times)
    print("C-4 RENDER MEASURE at %s on %s, Python %s (streamed, one file at a time)" % (
        time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), sys.platform, sys.version.split()[0]))
    print("fingerprints: %d machines, %.1fs; layer (c) names loaded %d, unreachable %d, short %d" % (
        len(dt_archive_run.MACHINES), t_fp, red.layer_c_names, len(red.layer_c_unreachable), len(red.layer_c_short)))
    print("corpus: %d session files, %d B; %d units in the five roles" % (len(files), n_bytes, n_units))
    print("pass 0, layers (a)(b) only: read %.1fs, split %.1fs, render %.1fs, sha256 %.2fs, %d B readable" % (
        ab["read"], ab["split"], ab["render"], ab["sha"], ab_out))
    for k, r in enumerate(runs, 1):
        print("pass %d, with layer (c): read %.1fs, split %.1fs, render %.1fs, sha256 %.2fs, %d B readable" % (
            k, r[0]["read"], r[0]["split"], r[0]["render"], r[0]["sha"], r[3]))
    print("render with layer (c): median %.1fs, max %.1fs" % (med, worst))
    branch = "r2's re-render-and-compare stands" if worst <= LIMIT_S else \
        "FALLBACK: sha-vs-manifest nightly, full re-render on a redactor-digest change"
    print("C-4 VERDICT: max %.1fs against the %.0fs limit -> %s" % (worst, LIMIT_S, branch))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
