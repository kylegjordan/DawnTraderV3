#!/usr/bin/env python3
"""ci_index — B-CONVERSATION-INDEX: write the private keyword-and-passage index and the shared (git-public) copy.

PRIVATE INDEX (`<out>/private.sqlite`, laptop only, never in git): one row per passage — source class, role, source id,
passage id, date, label, batch ids and the (already redacted) text — plus an SQLite FTS5 table holding ONLY the
normalized form of the text (`ci_text.normalize`: casefold, split at non-token characters). Search normalizes the query
the same way. This is the keyword baseline of scope OBJ-3; no vectors.

SHARED COPY (`<out>/shared_index.tsv`): mirrored into git, so it counts as published (pre-audit A63). Its field set is
EXACTLY `SHARED_FIELDS` (C-14): source class, role, source id, date, batch ids — one row per source record. NO snippet,
NO label, NO topic, NO path under a restricted root. A restricted passage, or one from a class not listed in
`shared_classes`, leaves no row at all. Every row is checked by `ci_redact.shared_leaks` before it is written; a hit
refuses the build (P4c).
"""
import csv
import hashlib
import io
import os
import sqlite3
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

import ci_redact   # noqa: E402 - after the C-46 SOURCE_SHA256 block
import ci_text   # noqa: E402 - after the C-46 SOURCE_SHA256 block

SHARED_FIELDS = ("source_class", "role", "source_id", "date", "batches")


class IndexRefused(Exception):
    pass


def shared_rows(passages, shared_classes):
    rows = {}
    for p in passages:
        if p.get("restricted") or p["source_class"] not in shared_classes:
            continue
        k = (p["source_class"], p["role"] or "", p["source_id"] or "")
        r = rows.setdefault(k, {"source_class": k[0], "role": k[1], "source_id": k[2], "date": p["date"],
                                "batches": set()})
        if p["date"] and (not r["date"] or p["date"] < r["date"]):
            r["date"] = p["date"]
        r["batches"].update(p.get("batches") or [])
    out = []
    for k in sorted(rows):
        r = dict(rows[k])
        r["batches"] = " ".join(sorted(r["batches"]))
        out.append(r)
    return out


def build(passages, out_dir, shared_classes, redactor=None):
    """Write both files into `out_dir` (which the caller owns; the gate points it at a temporary tree).
    Returns {"passages", "shared_rows", "files"}."""
    os.makedirs(out_dir, exist_ok=True)
    db_path = os.path.join(out_dir, "private.sqlite")
    if os.path.exists(db_path):
        os.remove(db_path)
    con = sqlite3.connect(db_path)
    try:
        con.execute("create table passage (id integer primary key, source_class text, role text, source_id text, "
                    "passage_id text unique, date text, label text, batches text, text text)")
        con.execute("create virtual table fts using fts5(norm, content='', tokenize='unicode61 remove_diacritics 0')")
        for p in passages:
            cur = con.execute("insert into passage (source_class, role, source_id, passage_id, date, label, batches, "
                              "text) values (?,?,?,?,?,?,?,?)",
                              (p["source_class"], p["role"], p["source_id"], p["passage_id"], p["date"],
                               p.get("label") or "", " ".join(p.get("batches") or []), p["text"]))
            con.execute("insert into fts (rowid, norm) values (?, ?)",
                        (cur.lastrowid, ci_text.norm_string(p["text"] + " " + " ".join(p.get("batches") or []))))
        con.commit()
    finally:
        con.close()
    rows = shared_rows(passages, shared_classes)
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=SHARED_FIELDS, delimiter="\t", lineterminator="\n")
    w.writeheader()
    for r in rows:
        if redactor is not None:
            leaks = ci_redact.shared_leaks("\t".join(r[f] for f in SHARED_FIELDS), redactor)
            if leaks:
                raise IndexRefused("shared copy row would carry %d listed value(s) or glued flag(s): %s"
                                   % (len(leaks), ", ".join(sorted(set(leaks)))))
        w.writerow(r)
    shared_path = os.path.join(out_dir, "shared_index.tsv")
    with open(shared_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(buf.getvalue())
    return {"passages": len(passages), "shared_rows": len(rows), "files": [db_path, shared_path]}


def _snippet(text, terms, width=160):
    low = text.casefold()
    at = min((low.find(t) for t in terms if low.find(t) >= 0), default=0)
    start = max(0, at - width // 3)
    return ("..." if start else "") + " ".join(text[start:start + width].split()) + "..."


def search_private(db_path, query, limit=10):
    """Authorized reader. Returns [{source_class, role, source_id, passage_id, date, label, snippet}]."""
    terms = ci_text.normalize(query)
    if not terms:
        return []
    con = sqlite3.connect(db_path)
    try:
        q = " ".join('"%s"' % t for t in terms)
        cur = con.execute("select p.source_class, p.role, p.source_id, p.passage_id, p.date, p.label, p.text "
                          "from fts join passage p on p.id = fts.rowid where fts match ? order by rank limit ?",
                          (q, limit))
        return [{"source_class": a, "role": b, "source_id": c, "passage_id": d, "date": e, "label": f,
                 "snippet": _snippet(g, terms)} for a, b, c, d, e, f, g in cur]
    finally:
        con.close()


def search_shared(shared_path, query):
    """Denied reader: the shared copy only. Matches the query against the published fields; carries no snippet."""
    terms = set(ci_text.normalize(query))
    out = []
    with open(shared_path, encoding="utf-8", newline="") as fh:
        for r in csv.DictReader(fh, delimiter="\t"):
            if terms and terms <= set(ci_text.normalize(" ".join(r.values()))):
                out.append(r)
    return out
