#!/usr/bin/env python3
"""ci_codex_capture — B-CONVERSATION-INDEX plan item 6: capture the Codex crew's conversations into the archive tree.

    python -I ci_codex_capture.py capture ...   REFUSES (plan r15, C-38 option (b)): capture runs only inside
                                                dt_archive_run.py, under its run lock, with every machine's fingerprints
    python -I ci_codex_capture.py restore --store <codex-raw root or a named snapshot of it> --role <ROLE> --dest <dir>

WHAT IT WRITES, under the archive root (the ruled destination, pre-audit A61/A64):
  codex-raw/<ROLE>/<session-id>.jsonl          a BYTE-EXACT copy of one session UNIT (header-keyed, `ci_codex.units`:
                                               a file with several `session_meta` headers is split at each one)
  codex-raw/<ROLE>/<session-id>.manifest.json  {session_id, role, source, days, records, bytes, sha256, per_record:
                                               [[bytes, sha256], ...], readable_sha256, redactor} — the record
                                               count, byte length and sha of every record, so a restore proves itself
                                               record by record; `redactor` says which redactor wrote the readable copy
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
import errno
import glob
import hashlib
import json
import os
import shutil
import sys
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)   # C-1: `python -I` keeps the script's own folder off sys.path
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_codex   # noqa: E402
import dt_runlock   # noqa: E402 - a leaf (stdlib only: hashlib, os, time), so this module's closure stays small (C-2, C-38)

RAW_DIR, READABLE_DIR = "codex-raw", "codex-readable"
STANDALONE_REFUSED = ("REFUSED: layer (c) needs every machine's fingerprints; run dt_archive_run.py, which captures "
                      "Codex inside its lock")
ROLES = tuple(sorted(set(ci_codex.ROLE_BY_FOLDER.values())))


class CaptureRefused(Exception):
    pass


# THE REDACTOR DIGEST (plan r1 item 2, r2 L56-57, r15 C-37): which redaction produced a readable copy, recorded in its
# manifest as PROVENANCE. It is not the repair trigger - re-render-and-compare is (r2) - unless the C-4 measurement puts
# the nightly check on the fallback branch, where a changed digest is what orders the re-render. Inputs:
#   the sha256 of the source bytes of every first-party module on the render path (RENDER_MODULES:
#   test_step6_fences.py proves it equals the modules a fresh `import ci_build, ci_codex_capture` loads from
#   conversation-index/ and transcript-archive/), each TAKEN BY THE MODULE ITSELF AT EXEC (`SOURCE_SHA256`, C-46);
#   the sorted [name, length] of every loaded layer-(c) entry; and the sorted unreachable names.
# WHY AT EXEC, never re-read here (C-46, Langston Part 4a): dt_runlock and dt_transcript load before the run lock, and
# the nightly trigger then waits up to 15 min for it, so an install could swap the bin between their import and this
# digest. A digest read from the files then would name code that never ran, and an identical render would restamp a
# stale copy. Residual: the microseconds between a module's compile and its own read of __file__, in the same import.
# KEY-INDEPENDENT on purpose: the HMAC key is fresh every run, so a digest over the macs would change every night.
# LIMIT (Langston, C-42 PROCEED 2026-12-26): a layer-(c) value that changes at the same name and length leaves the
# digest unchanged, and on the C-4 fallback branch the digest IS the re-render trigger, so stored copies are not
# re-rendered against the new value until something else moves the digest. The close would be a producer-side revision
# per entry folded in here (key-independent, reveals nothing): flagged, not built.
# It does not cover the Python interpreter or any third-party module (r15 C-4 limit, stated for the receipt).
RENDER_MODULES = ("ci_build", "ci_class6", "ci_codex", "ci_codex_capture", "ci_index", "ci_redact", "ci_remote",
                  "ci_text", "dt_runlock", "dt_transcript")


def redactor_digest(red):
    """sha256 hex over the render-path sources and `red`'s layer-(c) names, lengths and unreachable names. A module on
    the list that is not loaded, or carries no import-time SOURCE_SHA256, REFUSES: a digest over fewer sources reads as
    a complete one."""
    mods = []
    for name in RENDER_MODULES:
        sha = getattr(sys.modules.get(name), "SOURCE_SHA256", None)
        if not sha:
            raise CaptureRefused("redactor digest: %s is not loaded with an import-time source sha" % name)
        mods.append([name, sha])
    layer_c = sorted([n, ln] for ln, macs in red.by_len.items() for n in macs.values())
    unreachable = sorted({u.partition(" (")[0] for u in red.layer_c_unreachable})
    blob = json.dumps({"modules": mods, "layer_c": layer_c, "unreachable": unreachable}, sort_keys=True,
                      separators=(",", ":"))
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()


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


def capture(sessions_root, archive_root, redact, dry=False, red=None):
    """Returns a receipt: captured / appended / unchanged / repaired units, refused and unmapped ones, and `bytes`, the
    bytes APPENDED to raw copies by this run (would be appended, under --dry-run).
    REPAIR (C-2, Langston Step 4 part B): a crash between the raw append and the manifest write leaves a copy whose
    manifest describes a shorter (or no) copy. The manifest and the readable copy are pure functions of the unit in hand,
    so an unchanged copy whose manifest disagrees with it in content is REWRITTEN and named under `repaired`, never
    counted unchanged; otherwise the restore would refuse the whole role forever, reading a crash as damage.
    `red`, the Redactor behind `redact`, gives the receipt and every manifest written its `redactor` digest.
    C-4 FALLBACK (measured 2026-12-26: the whole-corpus render with layer (c) is over 60 s on the laptop): an unchanged
    unit whose manifest carries tonight's digest is NOT re-rendered; its stored readable copy is checked against the
    manifest's readable_sha256 only. A unit whose digest differs is re-rendered: different bytes are `render changed`
    and rewritten; the same bytes are `restamped` (the manifest takes tonight's digest, the copy is rewritten with the
    same bytes), so one redactor change costs one full render, not one every night. With no `red` there is no digest,
    and every unchanged unit is re-rendered as before (r2 L54-55)."""
    if not dt_runlock.holds_run_lock(archive_root):
        raise CaptureRefused("capture needs this process to hold the run lock %s (C-2); run dt_archive_run.py"
                             % os.path.join(archive_root, dt_runlock.LOCK_NAME))
    rec = {"units": 0, "new": 0, "appended": 0, "unchanged": 0, "restamped": 0, "repaired": [], "bytes": 0, "headerless": [],
           "unmapped": [], "refused": [], "files": 0, "checked": [], "recaptured": [], "parsed": [],
           "items": {"refused": [], "unmapped": [], "headerless": []}}
    digest = rec["redactor"] = None if red is None else redactor_digest(red)
    # `parsed`, `checked`, `recaptured` and `items` are for the nightly trigger's capture keys (plan r5 C-9, r7): the
    # bare session ids and file paths it holds open and later re-reads clean. `parsed` = a file that yielded at least
    # one unit of any kind tonight (Langston Part 2 FINDING-2): opening a file is not re-examining it, so a held file
    # that is now empty or has no complete line stays held. `checked` = an existing stored copy was
    # verified; `recaptured` = a session written from empty this run (a first capture, or a re-take after a refused copy
    # was moved aside: Part 1 F-2, so that remedy clears the refused key too). The texts above stay the human record.
    for path in sorted(glob.glob(os.path.join(sessions_root, "**", "*.jsonl"), recursive=True)):
        rec["files"] += 1
        rel = os.path.relpath(path, sessions_root).replace(os.sep, "/")
        with open(path, "rb") as fh:
            raw = fh.read()
        # ONLY WHOLE LINES: the piece after the last newline is either empty or a line still being written, which
        # waits for the next run (the same rule as dt_archive).
        lines = raw.split(b"\n")[:-1]
        yielded = False
        for u in ci_codex.units(lines):
            if not yielded:
                rec["parsed"].append(rel)
                yielded = True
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
                    why, text, restamp = _readable_state(archive_root, rdir, sid, u, redact, digest)
                    if why is None:
                        rec["unchanged"] += 1
                        if restamp:   # C-4 fallback, C-42: re-rendered under a new redactor, same bytes -> new digest
                            rec["restamped"] += 1
                            if not dry:
                                _write_meta(archive_root, rdir, sid, u, rel, redact, text=text, digest=digest)
                        continue
                    rec["repaired"].append("%s/%s: %s; rewritten" % (u["role"], sid, why))
                    if not dry:
                        _write_meta(archive_root, rdir, sid, u, rel, redact, text=text, digest=digest)
                    continue
                rec["checked"].append(sid)
                rec["repaired"].append("%s/%s: manifest did not describe the stored copy; rewritten" % (u["role"], sid))
                if not dry:
                    _write_meta(archive_root, rdir, sid, u, rel, redact, digest=digest)
                continue
            if have and not data.startswith(have):
                rec["refused"].append("%s: stored copy is not a prefix of the session (rewritten in place?)" % sid)
                _item(rec, "refused", sid)
                continue
            rec["checked" if have else "recaptured"].append(sid)
            rec["appended" if have else "new"] += 1
            rec["bytes"] += len(data) - len(have)
            if dry:
                continue
            os.makedirs(rdir, exist_ok=True)
            with open(dest, "ab") as fh:
                fh.write(data[len(have):])
                fh.flush()
                os.fsync(fh.fileno())   # the raw append
            _write_meta(archive_root, rdir, sid, u, rel, redact, digest=digest)
    return rec


MANIFEST_CONTENT_KEYS = ("session_id", "role", "days", "records", "bytes", "sha256", "per_record")


def _sha(data):
    """sha256 of a render (str, as UTF-8) or of stored bytes: the copy is written UTF-8 with newline="\\n", so the two
    agree exactly on an intact copy."""
    return hashlib.sha256(data if isinstance(data, bytes) else data.encode("utf-8")).hexdigest()


def _readable_state(archive_root, rdir, sid, unit, redact, digest=None):
    """For a unit whose raw copy and manifest already match: (reason, fresh render, restamp).
    (None, None, False) = current, nothing rendered or written; (None, text, True) = re-rendered under a different
    redactor digest and byte-identical, so only the digest is re-recorded (C-42: the stored digest changes only on a
    re-render). Reasons: `readable missing` (no .md), `readable unreadable (<OSError type>)` (the .md cannot be opened:
    a folder, no permission - the type says which; the rewrite is the repair), `readable damaged` (the .md's BYTES
    differ from the sha its manifest recorded; read as bytes, Part 1 F-1, so damage that is not valid UTF-8, such as a
    cut inside a multi-byte character, is damage and not a crash), `render changed` (today's render differs from that
    sha), `readable unrecorded` / `readable unrecorded and different` (a manifest written before readable_sha256
    existed: recorded once, never reported as damage; the second says only that the copy differs from tonight's render).
    LIMIT, FAIL-STOP (Langston Part 1 piece B): a rewrite that also fails raises out of capture(), so the run reports
    capture `failed` and the night's REMAINING units are abandoned - the glob is sorted, so one bad .md path stops the
    appends for every session after it until a human clears it. Loud and alerted, never silently partial: the run's
    own last line, RUNS.log, and on the nightly path the nightly trigger's exit 10 and its state alert key
    (dt_archive_trigger capture_plan's degraded arm; test_dt_archive_trigger section 10d asserts the add). A
    PreCompact run raises no alert: there it is the last line and RUNS.log only.
    C-4 FALLBACK: missing and damaged are found at sha cost on every run; the render runs only when the manifest's
    digest is not tonight's (or there is no digest to compare, `digest` None, which keeps r2's every-night render)."""
    try:
        with open(os.path.join(rdir, sid + ".manifest.json"), encoding="utf-8") as fh:
            man = json.load(fh)
    except (OSError, ValueError):
        man = {}
    recorded, stamped = man.get("readable_sha256"), man.get("redactor")
    try:
        with open(os.path.join(archive_root, READABLE_DIR, unit["role"], sid + ".md"), "rb") as fh:
            stored = fh.read()
    except OSError as e:
        if e.errno != errno.ENOENT:
            text = readable(unit, redact)
            return "readable unreadable (%s)" % type(e).__name__, text, False
        text = readable(unit, redact)
        return "readable missing", text, False
    if recorded is None:
        text = readable(unit, redact)
        # no recorded sha, so a mismatch may be damage or a new render: say only what is known (Part 1 note (i))
        same = stored == text.encode("utf-8")
        return ("readable unrecorded" if same else "readable unrecorded and different"), text, False
    if _sha(stored) != recorded:
        text = readable(unit, redact)
        return "readable damaged", text, False
    if digest is not None and stamped == digest:
        return None, None, False          # the redactor that wrote this copy is tonight's: no re-render (C-4)
    text = readable(unit, redact)   # today's render
    if _sha(text) != recorded:
        return "render changed", text, False
    return None, text, digest is not None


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


def _write_meta(archive_root, rdir, sid, unit, rel, redact, text=None, digest=None):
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
    if digest is not None:
        man["redactor"] = digest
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
