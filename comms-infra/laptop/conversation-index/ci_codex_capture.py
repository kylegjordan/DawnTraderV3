#!/usr/bin/env python3
"""ci_codex_capture — B-CONVERSATION-INDEX plan item 6: capture the Codex crew's conversations into the archive tree.

    python -I ci_codex_capture.py capture --sessions <~/.codex/sessions> --archive <archive root> [--dry-run]
    python -I ci_codex_capture.py restore --store <codex-raw root or a named snapshot of it> --role <ROLE> --dest <dir>

WHAT IT WRITES, under the archive root (the ruled destination, pre-audit A61/A64):
  codex-raw/<ROLE>/<session-id>.jsonl          a BYTE-EXACT copy of one session UNIT (header-keyed, `ci_codex.units`:
                                               a file with several `session_meta` headers is split at each one)
  codex-raw/<ROLE>/<session-id>.manifest.json  {session_id, role, source, days, records, bytes, sha256, per_record:
                                               [[bytes, sha256], ...]} — the record count, byte length and sha of
                                               every record, so a restore proves itself record by record
  codex-readable/<ROLE>/<session-id>.md        the REDACTED readable copy, built with ci_codex's keep/drop rule and
                                               the same redaction chain as the index
`codex-raw/` holds UNREDACTED text, inside a tree whose other readers assume it is redacted. So `dt_index.scan` never
lists it and `dt_archive` refuses to write into it (both mutation-tested); this module is its only writer.
A unit is append-only in practice: when the stored copy is a byte prefix of the unit, only the tail is appended; any
other difference REFUSES (a session file rewritten in place is a finding, never silently overwritten). A unit with no
header (lines before the first `session_meta`) and a role outside the five are reported, never captured under a guess.

RESTORE (A64, "fallbacks disabled"): copies one role's units from the named store and verifies each against its
manifest — record count, bytes, per-record sha, whole sha; a refusal names the first record that differs. ANY mismatch, missing file or missing manifest REFUSES the
whole restore; it never falls back to `~/.codex` or to a partial copy.
"""
import argparse
import glob
import hashlib
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_codex   # noqa: E402

RAW_DIR, READABLE_DIR = "codex-raw", "codex-readable"
ROLES = tuple(sorted(set(ci_codex.ROLE_BY_FOLDER.values())))


class CaptureRefused(Exception):
    pass


def _unit_bytes(unit):
    return b"".join(r + b"\n" for r in unit["records"])


def _days(records):
    """The UTC days the unit's records carry (their top-level `timestamp`), for the completeness check (A64): a
    role-day with an order or a post is covered only by a unit holding a record on that day."""
    days = set()
    for r in records:
        try:
            ts = json.loads(r).get("timestamp") or ""
        except (ValueError, AttributeError):
            continue
        if len(ts) >= 10:
            days.add(ts[:10])
    return sorted(days)


def _manifest(unit, source):
    data = _unit_bytes(unit)
    return {"session_id": unit["session_id"], "role": unit["role"], "source": source, "days": _days(unit["records"]),
            "records": len(unit["records"]), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(),
            "per_record": [[len(r), hashlib.sha256(r).hexdigest()] for r in unit["records"]]}


def _safe_id(sid):
    if not sid or any(c in sid for c in "/\\:") or sid in (".", ".."):
        raise CaptureRefused("unsafe session id %r" % (sid,))
    return sid


def readable(unit, redact):
    lines = ["# Codex %s — session %s" % (unit["role"], unit["session_id"]), "> source: Codex session file", ""]
    for p in ci_codex.passages(unit, redact):
        lines.append("**[%s %s] %s:** %s" % (p["date"], p["time"], p["label"], p["text"]))
        lines.append("")
    return "\n".join(lines)


def capture(sessions_root, archive_root, redact, dry=False):
    """Returns a receipt: captured / appended / unchanged units, refused and unmapped ones, bytes."""
    rec = {"units": 0, "new": 0, "appended": 0, "unchanged": 0, "bytes": 0, "headerless": [], "unmapped": [],
           "refused": [], "files": 0}
    for path in sorted(glob.glob(os.path.join(sessions_root, "**", "*.jsonl"), recursive=True)):
        rec["files"] += 1
        rel = os.path.relpath(path, sessions_root).replace(os.sep, "/")
        with open(path, "rb") as fh:
            raw = fh.read()
        # ONLY WHOLE LINES: the piece after the last newline is either empty or a line still being written, which
        # waits for the next run (the same rule as dt_archive).
        lines = raw.split(b"\n")[:-1]
        for u in ci_codex.units(lines):
            if u["session_id"] is None:
                rec["headerless"].append("%s (%d lines)" % (rel, len(u["records"])))
                continue
            if u["role"] not in ROLES:
                rec["unmapped"].append("%s %s" % (rel, u["role"]))
                continue
            rec["units"] += 1
            sid = _safe_id(u["session_id"])
            rdir = os.path.join(archive_root, RAW_DIR, u["role"])
            dest = os.path.join(rdir, sid + ".jsonl")
            data = _unit_bytes(u)
            rec["bytes"] += len(data)
            have = b""
            if os.path.exists(dest):
                with open(dest, "rb") as fh:
                    have = fh.read()
            if have == data:
                rec["unchanged"] += 1
                continue
            if have and not data.startswith(have):
                rec["refused"].append("%s: stored copy is not a prefix of the session (rewritten in place?)" % sid)
                continue
            rec["appended" if have else "new"] += 1
            if dry:
                continue
            os.makedirs(rdir, exist_ok=True)
            with open(dest, "ab") as fh:
                fh.write(data[len(have):])
                fh.flush()
                os.fsync(fh.fileno())
            tmp = os.path.join(rdir, sid + ".manifest.json.tmp")
            with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
                json.dump(_manifest(u, rel), fh)
            os.replace(tmp, os.path.join(rdir, sid + ".manifest.json"))
            hdir = os.path.join(archive_root, READABLE_DIR, u["role"])
            os.makedirs(hdir, exist_ok=True)
            with open(os.path.join(hdir, sid + ".md"), "w", encoding="utf-8", newline="\n") as fh:
                fh.write(readable(u, redact))
    return rec


def restore(store, role, dest):
    """Verify-then-copy one role's units from `store` (a codex-raw root). Refuses on any mismatch; no fallback."""
    rdir = os.path.join(store, role)
    if not os.path.isdir(rdir):
        raise CaptureRefused("no %s folder in the store %s" % (role, store))
    names = sorted(n for n in os.listdir(rdir) if n.endswith(".jsonl"))
    mans = sorted(n for n in os.listdir(rdir) if n.endswith(".manifest.json"))
    if [n[:-len(".jsonl")] for n in names] != [n[:-len(".manifest.json")] for n in mans]:
        raise CaptureRefused("%s: copies and manifests do not pair one-to-one" % role)
    checked = []
    for n in names:
        sid = n[:-len(".jsonl")]
        with open(os.path.join(rdir, n), "rb") as fh:
            data = fh.read()
        with open(os.path.join(rdir, sid + ".manifest.json"), encoding="utf-8") as fh:
            m = json.load(fh)
        recs = data.split(b"\n")
        if recs and recs[-1] == b"":
            recs = recs[:-1]
        per, want = [[len(r), hashlib.sha256(r).hexdigest()] for r in recs], m.get("per_record") or []
        if (m.get("session_id") != sid or m.get("role") != role or m.get("records") != len(recs)
                or m.get("bytes") != len(data) or m.get("sha256") != hashlib.sha256(data).hexdigest() or per != want):
            # The per-record list LOCATES the damage: the first record whose length or sha differs (or the first
            # missing one), so a refusal names where the copy went wrong, not just that it did.
            where = next((i for i, (a, b) in enumerate(zip(per, want)) if a != b), min(len(per), len(want)))
            raise CaptureRefused("%s/%s does not match its manifest at record %d of %d; nothing restored"
                                 % (role, sid, where + 1, len(want)))
        checked.append((sid, len(recs), len(data)))
    os.makedirs(dest, exist_ok=True)
    for n in names:
        shutil.copyfile(os.path.join(rdir, n), os.path.join(dest, n))
    return {"role": role, "units": len(checked), "records": sum(c[1] for c in checked),
            "bytes": sum(c[2] for c in checked)}


def main(argv):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("capture")
    c.add_argument("--sessions", required=True)
    c.add_argument("--archive", required=True)
    c.add_argument("--dry-run", action="store_true")
    r = sub.add_parser("restore")
    r.add_argument("--store", required=True)
    r.add_argument("--role", required=True, choices=ROLES)
    r.add_argument("--dest", required=True)
    a = ap.parse_args(argv[1:])
    try:
        if a.cmd == "capture":
            import ci_build
            import dt_transcript
            out = capture(a.sessions, a.archive, ci_build.redact_all(dt_transcript.Redactor(), {}), dry=a.dry_run)
        else:
            out = restore(a.store, a.role, a.dest)
    except CaptureRefused as e:
        print("REFUSED: %s" % e)
        return 2
    print(json.dumps(out, indent=1, sort_keys=True))
    return 1 if out.get("refused") else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
