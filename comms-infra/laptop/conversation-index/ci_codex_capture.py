#!/usr/bin/env python3
"""ci_codex_capture — B-CONVERSATION-INDEX plan item 6: capture the Codex crew's conversations into the archive tree.

    python -I ci_codex_capture.py capture ...   REFUSES (plan r15, C-38 option (b)): capture runs only inside
                                                dt_archive_run.py, under its run lock, with every machine's fingerprints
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
sys.path.insert(0, HERE)   # C-1: `python -I` keeps the script's own folder off sys.path
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_codex   # noqa: E402
import dt_runlock   # noqa: E402 - a leaf (imports os and time only), so this module's closure stays small (C-2, C-38)

RAW_DIR, READABLE_DIR = "codex-raw", "codex-readable"
STANDALONE_REFUSED = ("REFUSED: layer (c) needs every machine's fingerprints; run dt_archive_run.py, which captures "
                      "Codex inside its lock")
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


def _item(rec, kind, name):
    if name not in rec["items"][kind]:
        rec["items"][kind].append(name)


def capture(sessions_root, archive_root, redact, dry=False):
    """Returns a receipt: captured / appended / unchanged / repaired units, refused and unmapped ones, and `bytes`, the
    bytes APPENDED to raw copies by this run (would be appended, under --dry-run).
    REPAIR (C-2, Langston Step 4 part B): a crash between the raw append and the manifest write leaves a copy whose
    manifest describes a shorter (or no) copy. The manifest and the readable copy are pure functions of the unit in hand,
    so an unchanged copy whose manifest disagrees with it in content is REWRITTEN and named under `repaired`, never
    counted unchanged; otherwise the restore would refuse the whole role forever, reading a crash as damage."""
    if not dt_runlock.holds_run_lock(archive_root):
        raise CaptureRefused("capture needs this process to hold the run lock %s (C-2); run dt_archive_run.py"
                             % os.path.join(archive_root, dt_runlock.LOCK_NAME))
    rec = {"units": 0, "new": 0, "appended": 0, "unchanged": 0, "repaired": [], "bytes": 0, "headerless": [],
           "unmapped": [], "refused": [], "files": 0, "checked": [], "read": [],
           "items": {"refused": [], "unmapped": [], "headerless": []}}
    # `read`, `checked` and `items` are for the nightly trigger's capture keys (plan r5 C-9, r7): the bare session ids
    # and file paths it holds open and later re-reads clean. The texts above stay the human record.
    for path in sorted(glob.glob(os.path.join(sessions_root, "**", "*.jsonl"), recursive=True)):
        rec["files"] += 1
        rel = os.path.relpath(path, sessions_root).replace(os.sep, "/")
        rec["read"].append(rel)
        with open(path, "rb") as fh:
            raw = fh.read()
        # ONLY WHOLE LINES: the piece after the last newline is either empty or a line still being written, which
        # waits for the next run (the same rule as dt_archive).
        lines = raw.split(b"\n")[:-1]
        for u in ci_codex.units(lines):
            if u["session_id"] is None:
                rec["headerless"].append("%s (%d lines)" % (rel, len(u["records"])))
                _item(rec, "headerless", rel)
                continue
            if u["role"] not in ROLES:
                rec["unmapped"].append("%s %s" % (rel, u["role"]))
                _item(rec, "unmapped", rel)
                continue
            rec["units"] += 1
            sid = _safe_id(u["session_id"])
            rdir = os.path.join(archive_root, RAW_DIR, u["role"])
            dest = os.path.join(rdir, sid + ".jsonl")
            data = _unit_bytes(u)
            have = b""
            if os.path.exists(dest):
                with open(dest, "rb") as fh:
                    have = fh.read()
            if have == data:
                if _manifest_matches(rdir, sid, u):
                    rec["checked"].append(sid)
                    why, text = _readable_state(archive_root, rdir, sid, u, redact)
                    if why is None:
                        rec["unchanged"] += 1
                        continue
                    rec["repaired"].append("%s/%s: %s; rewritten" % (u["role"], sid, why))
                    if not dry:
                        _write_meta(archive_root, rdir, sid, u, rel, redact, text=text)
                    continue
                rec["checked"].append(sid)
                rec["repaired"].append("%s/%s: manifest did not describe the stored copy; rewritten" % (u["role"], sid))
                if not dry:
                    _write_meta(archive_root, rdir, sid, u, rel, redact)
                continue
            if have and not data.startswith(have):
                rec["refused"].append("%s: stored copy is not a prefix of the session (rewritten in place?)" % sid)
                _item(rec, "refused", sid)
                continue
            if have:
                rec["checked"].append(sid)
            rec["appended" if have else "new"] += 1
            rec["bytes"] += len(data) - len(have)
            if dry:
                continue
            os.makedirs(rdir, exist_ok=True)
            with open(dest, "ab") as fh:
                fh.write(data[len(have):])
                fh.flush()
                os.fsync(fh.fileno())   # the raw append
            _write_meta(archive_root, rdir, sid, u, rel, redact)
    return rec


MANIFEST_CONTENT_KEYS = ("session_id", "role", "days", "records", "bytes", "sha256", "per_record")


def _sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _readable_state(archive_root, rdir, sid, unit, redact):
    """For a unit whose raw copy and manifest already match: (None, None) if the readable copy is current, else
    (reason, the fresh render). The render is re-done every run (r2 L54-55), so a change in the redaction lists or the
    renderer that alters this unit's output is caught and rewritten, and one that alters no unit rewrites nothing.
    Reasons: `readable missing` (no .md), `readable damaged` (the .md differs from the sha its manifest recorded),
    `render changed` (today's render differs from that sha), `readable unrecorded` (a manifest written before
    readable_sha256 existed: recorded once, never reported as damage)."""
    text = readable(unit, redact)   # today's render
    try:
        with open(os.path.join(rdir, sid + ".manifest.json"), encoding="utf-8") as fh:
            recorded = json.load(fh).get("readable_sha256")
    except (OSError, ValueError):
        recorded = None
    try:
        with open(os.path.join(archive_root, READABLE_DIR, unit["role"], sid + ".md"), encoding="utf-8",
                  newline="") as fh:
            stored = fh.read()
    except FileNotFoundError:
        return "readable missing", text
    if recorded is None:
        return ("readable unrecorded" if stored == text else "render changed"), text
    if _sha(stored) != recorded:
        return "readable damaged", text
    if _sha(text) != recorded:
        return "render changed", text
    return None, None


def _fsync_dir(path):
    """POSIX only: make a rename in `path` durable. Windows has no directory handle to sync (r1 L17-22)."""
    if os.name != "posix":
        return
    fd = os.open(path, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def _manifest_matches(rdir, sid, unit):
    """The stored manifest describes this unit's bytes (its `source` path may legitimately differ: not compared)."""
    try:
        with open(os.path.join(rdir, sid + ".manifest.json"), encoding="utf-8") as fh:
            cur = json.load(fh)
    except (OSError, ValueError):
        return False
    want = _manifest(unit, None)
    return all(cur.get(k) == want[k] for k in MANIFEST_CONTENT_KEYS)


def _write_meta(archive_root, rdir, sid, unit, rel, redact, text=None):
    """The readable copy, then the manifest, both derived from the unit alone. The manifest is replaced LAST, so it is
    the commit marker for the pair (C-3): a crash anywhere before that replace leaves a manifest that does not describe
    the stored copy, and the next run's repair branch rewrites both. Replacing it first left a window in which the
    manifest matched, the readable copy was missing, and every later run reported the unit unchanged."""
    hdir = os.path.join(archive_root, READABLE_DIR, unit["role"])
    os.makedirs(hdir, exist_ok=True)
    text = readable(unit, redact) if text is None else text
    md = os.path.join(hdir, sid + ".md")
    with open(md + ".tmp", "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
        fh.flush()
        os.fsync(fh.fileno())   # the readable copy's temp file
    os.replace(md + ".tmp", md)
    man = dict(_manifest(unit, rel), readable_sha256=_sha(text))
    tmp = os.path.join(rdir, sid + ".manifest.json.tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(man, fh)
        fh.flush()
        os.fsync(fh.fileno())   # the staged manifest
    _fsync_dir(hdir)                                              # the readable copy's rename is durable first
    os.replace(tmp, os.path.join(rdir, sid + ".manifest.json"))   # LAST: the commit marker for the pair (C-3)
    _fsync_dir(rdir)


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
    r = sub.add_parser("restore")
    r.add_argument("--store", required=True)
    r.add_argument("--role", required=True, choices=ROLES)
    r.add_argument("--dest", required=True)
    if argv[1:2] == ["capture"]:
        # C-38 option (b): the standalone command is not a layer-(c) entry point in Step 6. It refuses before parsing
        # anything, so it needs neither the lock nor the predicate (C-3's LOCK_HELD = 3 and C-42's exit 4 retired).
        print(STANDALONE_REFUSED)
        return 2
    a = ap.parse_args(argv[1:])
    try:
        out = restore(a.store, a.role, a.dest)
    except CaptureRefused as e:
        print("REFUSED: %s" % e)
        return 2
    print(json.dumps(out, indent=1, sort_keys=True))
    return 1 if out.get("refused") else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
