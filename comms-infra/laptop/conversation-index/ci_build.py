#!/usr/bin/env python3
"""ci_build — B-CONVERSATION-INDEX: assemble passages from the approved sources and write the index into `out_dir`.

The planted-secret gate (`ci_gate`) calls `build` twice — once on planted fixtures (G0), once on the real sources into a
temporary tree (G1) — and only the gate ever swaps a build into the live place.

CLASS 6 (`reviewer_histories`) is OFF by setting (pre-audit A62). The collector is constructed ONLY on the line marked
`CLASS-6 GATE` below, only when the setting is `on` with a decision row. While OFF the build prints
`class 6 reviewer histories: OFF (setting) — 0 files opened` and touches nothing of theirs.
"""
import hashlib
import os
import sys
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))

import ci_class6   # noqa: E402
import ci_codex    # noqa: E402
import ci_index    # noqa: E402
import ci_redact   # noqa: E402
import dt_transcript  # noqa: E402

COVERAGE_OFF = "class 6 reviewer histories: OFF (setting) — 0 files opened"


def redact_all(redactor, counts):
    """The redaction chain every kept string passes: the existing redactor unchanged, then the index-only pass (P2b, P4a)."""
    def f(text):
        return ci_redact.index_pass(redactor(text), counts)
    return f


def _read_lines(path):
    with open(path, "rb") as fh:
        return fh.read().split(b"\n")


def class6_passages(files, redact):
    """Returns (passages, headerless): a Codex unit with no session header is skipped and counted (F-2), never
    given a `None:<i>` passage id, which would collide across files."""
    out, headerless = [], 0
    for who, folder, rel, path in files:
        lines = [x for x in _read_lines(path) if x.strip()]
        if who == "coltrane":
            for u in ci_codex.units(lines):
                if u["session_id"] is None:
                    headerless += 1
                    continue
                for p in ci_codex.passages(u, redact):
                    p.update(source_class="reviewer_histories", role="coltrane", restricted=True)
                    out.append(p)
            continue
        sid = os.path.splitext(os.path.basename(rel))[0]
        txt = (x.decode("utf-8", "replace") for x in lines)
        for uid, ts, line, _o in dt_transcript.distill(txt, redact):
            out.append({"source_class": "reviewer_histories", "role": "langston", "source_id": "%s/%s" % (folder, sid),
                        "passage_id": "%s/%s:%s" % (folder, sid, uid), "date": (ts or "")[:10], "label": "",
                        "batches": sorted(set(ci_codex.BATCH.findall(line))), "text": line, "restricted": True})
    return out, headerless


def build(cfg, out_dir, sources=(), redactor=None, class6_transport=None, log=None):
    """`sources`: callables taking the redaction function and returning passage dicts.
    Returns a receipt dict: passages, shared_rows, files, coverage lines and per-kind redaction counts."""
    log = log or sys.stderr
    redactor = redactor or dt_transcript.Redactor()
    counts = {}
    redact = redact_all(redactor, counts)
    passages = []
    for src in sources:
        passages.extend(src(redact))
    if cfg["reviewer_histories"] == "on":   # CLASS-6 GATE
        coll = ci_class6.ReviewerHistoryCollector(cfg, class6_transport or ci_class6.SshTransport(
            os.path.join(out_dir, "class6-raw")))
        files, rec = coll.collect()
        got, headerless = class6_passages(files, redact)
        passages.extend(got)
        line = ("class 6 reviewer histories: ON (decision %s) — %d files opened; excluded: %s; unmatched: %s;"
                " headerless coltrane units skipped: %d"
                % (cfg["decision"], len(files), ", ".join(sorted(rec["excluded"])) or "none",
                   ", ".join(sorted(rec["unmatched"])) or "none", headerless))
    else:
        line = COVERAGE_OFF
    stats = ci_index.build(passages, out_dir, cfg["shared_classes"], redactor=redactor)
    log.write(line + "\n")
    merged = dict(redactor.counts)
    merged.update(counts)
    stats.update(coverage=[line, redactor.layer_c_state()], redactions=merged)
    return stats
