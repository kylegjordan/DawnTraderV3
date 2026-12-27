#!/usr/bin/env python3
"""ci_codex — B-CONVERSATION-INDEX: read a Codex session file (`~/.codex/sessions/**/*.jsonl`) into session UNITS.

SELECTOR (pre-audit A61, plan item 6): header-keyed. A unit starts at each `session_meta` record and is keyed on its
`payload.id`; a file holding several headers is split at each one. A file is not a session.
ROLE: the last folder name of the header's `payload.cwd`, through ROLE_BY_FOLDER. Any other folder is UNMAPPED and is
returned with that label so the caller can give it a disposition (it is never silently dropped or silently kept).

KEEP / DROP (A61, mirroring what the Claude archive keeps):
  keep  `response_item/message` with role user or assistant (their input_text / output_text; an image is `[image]`);
        `response_item/agent_message` — a message between the session and one of its own helper agents (its `author`
        and `recipient` are helper paths such as `/root/s9_scribe`; settled from the record STRUCTURE in Step 3, no
        text read), labelled with both ends;
        `compacted` — as a MARKER only: Step 3 measured all 1,011 compaction records on this laptop, and the summary is
        held only as `encrypted_content` (the `message` field is empty in every one), so there is no readable summary
        to keep. `replacement_history` repeats earlier records and is never read.
  drop  `developer` messages (harness-injected), `reasoning`, every tool call and output, telemetry. Counted per kind
        in `dropped`, so a format change shows up as a number instead of a silent loss.
Every kept string goes through the caller's redactor (the existing `dt_transcript.Redactor`, unchanged) and then the
index-only pass (`ci_redact`), before it can reach a passage.
"""
import hashlib
import json
import re
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

ROLE_BY_FOLDER = {"DawnTraderV3-old": "OLD", "DawnTraderV3-new": "NEW", "DawnTraderV3-analyst": "ANALYST",
                  "DawnTraderV3-infra": "INFRA", "DawnTraderV3-pm": "PM"}
BATCH = re.compile(r"\b(?:B-[A-Z0-9]+(?:-[A-Z0-9]+)*|P\d{1,2}-B\d+(?:\.\d+[a-z]?)?|KD-\d+)\b")


def role_of(cwd):
    folder = re.split(r"[\\/]", (cwd or "").rstrip("\\/"))[-1]
    return ROLE_BY_FOLDER.get(folder, "UNMAPPED:" + folder)


def _texts(content):
    out = []
    for c in content or []:
        if not isinstance(c, dict):
            continue
        if c.get("type") in ("input_text", "output_text") and isinstance(c.get("text"), str):
            out.append(c["text"])
        elif c.get("type") == "input_image":
            out.append("[image]")
    return "\n".join(out)


def units(raw_lines):
    """Split raw lines (bytes or str, in file order) at each session_meta. Yields dicts:
    {session_id, role, cwd, start, records: [raw line bytes, ...]}. Lines before the first header form a unit with
    session_id None (the caller reports it; it is never merged into a neighbour)."""
    cur = None
    for raw in raw_lines:
        b = raw if isinstance(raw, bytes) else raw.encode("utf-8")
        try:
            r = json.loads(b)
        except ValueError:
            r = None
        if isinstance(r, dict) and r.get("type") == "session_meta":
            if cur is not None:
                yield cur
            p = r.get("payload") or {}
            cur = {"session_id": p.get("id"), "role": role_of(p.get("cwd")), "cwd": p.get("cwd"),
                   "start": p.get("timestamp") or r.get("timestamp"), "records": [b]}
            continue
        if cur is None:
            cur = {"session_id": None, "role": None, "cwd": None, "start": None, "records": []}
        cur["records"].append(b)
    if cur is not None:
        yield cur


def passages(unit, redact, dropped=None):
    """The kept records of one unit as passage dicts (text already redacted by `redact`)."""
    dropped = {} if dropped is None else dropped
    sid = unit["session_id"]
    out = []
    for i, b in enumerate(unit["records"]):
        try:
            r = json.loads(b)
        except ValueError:
            dropped["unparseable"] = dropped.get("unparseable", 0) + 1
            continue
        t = r.get("type")
        p = r.get("payload") if isinstance(r.get("payload"), dict) else {}
        ts = r.get("timestamp") or ""
        label = text = None
        if t == "response_item" and p.get("type") == "message" and p.get("role") in ("user", "assistant"):
            label, text = ("User" if p["role"] == "user" else "Session"), _texts(p.get("content"))
        elif t == "response_item" and p.get("type") == "agent_message":
            label = "Agent %s -> %s" % (p.get("author") or "?", p.get("recipient") or "?")
            text = _texts(p.get("content"))
        elif t == "compacted":
            label, text = "Compaction", "(compaction; its summary is stored encrypted and is not readable)"
        elif t != "session_meta":
            k = "%s:%s" % (t, p.get("type") or p.get("role") or "")
            if t == "response_item" and p.get("type") == "message":
                k = "message:%s" % p.get("role")
            dropped[k] = dropped.get(k, 0) + 1
            continue
        else:
            continue
        if not (text or "").strip():
            continue
        clean = redact(text)
        out.append({"source_class": "codex", "role": unit["role"], "source_id": sid,
                    "passage_id": "%s:%d" % (sid, i), "date": ts[:10], "time": ts[11:19], "label": label,
                    "batches": sorted(set(BATCH.findall(clean))), "text": clean, "restricted": False})
    return out
