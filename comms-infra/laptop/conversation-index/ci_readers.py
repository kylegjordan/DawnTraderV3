#!/usr/bin/env python3
"""ci_readers — B-CONVERSATION-INDEX: the source readers for the approved classes (KD-88, KD-102).

Each `*_source(...)` returns a callable `src(redact) -> [passage dict]` for `ci_build.build(sources=...)`. A passage is
{source_class, role, source_id, passage_id, date, label, batches, text, restricted}. Every text goes through `redact`
(the existing redactor, unchanged, then the index-only flag pass) before it is returned.

  claude_crew  the REDACTED Claude archive day files (`<archive>/<ALIAS>/<YYYY-MM-DD>_<sid8>.md`, the same files
               `dt_index.scan` reads; the narrow approved copy, pre-audit A1). One passage per paragraph. The archive is
               already redacted; the chain runs again on it anyway, so the index-only pass reaches these lines too.
  codex        `~/.codex/sessions/**/*.jsonl` through `ci_codex` (header-keyed units).
  documents    governance and historical documents AT ONE COMMITTED REF (`git ls-tree` + `git cat-file`), one passage
               per paragraph; source id `<path>@<sha12>` (exact-revision links, plan item 3).
  commits      every commit message reachable from that ref; source id = the full 40-character sha.
Git is read through `git -C <repo>` with stderr captured and a non-zero exit REFUSED (never an empty read taken as
"no documents"; CLAUDE.md rule 22).
"""
import glob
import os
import re
import subprocess
import sys

import ci_codex

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "transcript-archive"))
import dt_index  # noqa: E402  (RAW_STORES: the one list of unredacted folders in the archive tree, F-3)

DAY_FILE = re.compile(r"^(\d{4}-\d{2}-\d{2})_([0-9a-f]{8})\.md$")
HEADER = re.compile(r"^# (\S+) — (\d{4}-\d{2}-\d{2}) — session (\S+)$")
BATCH = ci_codex.BATCH
DOC_ROOTS = ("1-system-manual", "Claude Comms and Packages/Scope Files", "Claude Comms and Packages/Batch Completion",
             "Claude Comms and Packages/Change Lists", "Claude Comms and Packages/Langston Design Asks",
             "bridge/canonical")
DOC_EXT = (".md", ".txt")


class SourceRefused(Exception):
    pass


def _paragraphs(lines):
    """[(first line number, paragraph text)] — blank lines separate paragraphs."""
    out, buf, start = [], [], None
    for i, l in enumerate(lines, 1):
        if l.strip():
            if not buf:
                start = i
            buf.append(l.rstrip())
        elif buf:
            out.append((start, "\n".join(buf)))
            buf = []
    if buf:
        out.append((start, "\n".join(buf)))
    return out


def _p(cls, role, sid, pid, date, label, text, restricted=False):
    return {"source_class": cls, "role": role, "source_id": sid, "passage_id": pid, "date": date, "label": label,
            "batches": sorted(set(BATCH.findall(text))), "text": text, "restricted": restricted}


def claude_crew_source(archive_root):
    def src(redact):
        out = []
        for alias in sorted(os.listdir(archive_root)):
            adir = os.path.join(archive_root, alias)
            if alias.startswith(".") or alias in dt_index.RAW_STORES or not os.path.isdir(adir):
                continue
            for name in sorted(os.listdir(adir)):
                m = DAY_FILE.match(name)
                if not m:
                    continue
                day, sid8 = m.groups()
                with open(os.path.join(adir, name), encoding="utf-8", errors="replace") as fh:
                    lines = fh.read().split("\n")
                sid = sid8
                for l in lines[:3]:
                    h = HEADER.match(l)
                    if h:
                        sid = h.group(3)
                for ln, para in _paragraphs(lines):
                    if para.startswith("# ") or para.startswith("> source:") or para.startswith("> redaction layer"):
                        continue
                    out.append(_p("claude_crew", alias, "%s/%s" % (alias, sid), "%s/%s:%d" % (alias, name, ln), day,
                                  "", redact(para)))
        return out
    return src


def codex_source(sessions_root, dropped=None, units_seen=None):
    def src(redact):
        out = []
        for path in sorted(glob.glob(os.path.join(sessions_root, "**", "*.jsonl"), recursive=True)):
            with open(path, "rb") as fh:
                # ONLY WHOLE LINES, the capture's rule (ci_codex_capture): a final piece with no newline is a record
                # still being written and waits for the next run, so the index never holds a passage the copy excluded.
                lines = [x for x in fh.read().split(b"\n")[:-1] if x.strip()]
            for u in ci_codex.units(lines):
                if units_seen is not None:
                    units_seen.append((u["session_id"], u["role"], os.path.relpath(path, sessions_root)))
                if u["session_id"] is None:
                    continue
                out.extend(ci_codex.passages(u, redact, dropped))
        return out
    return src


def git(repo, *args):
    p = subprocess.run(["git", "-C", repo] + list(args), capture_output=True)
    if p.returncode != 0:
        raise SourceRefused("git %s exited %d: %s" % (" ".join(args[:2]), p.returncode,
                                                       p.stderr.decode("utf-8", "replace").strip()[:300]))
    return p.stdout


def resolve(repo, ref):
    return git(repo, "rev-parse", "--verify", ref + "^{commit}").decode().strip()


def documents_source(repo, ref, roots=DOC_ROOTS):
    def src(redact):
        sha = resolve(repo, ref)
        names = git(repo, "ls-tree", "-r", "-z", "--name-only", sha, "--", *roots).split(b"\0")
        out = []
        for raw in names:
            if not raw:
                continue
            path = raw.decode("utf-8", "replace")
            if not path.lower().endswith(DOC_EXT):
                continue
            body = git(repo, "cat-file", "blob", "%s:%s" % (sha, path)).decode("utf-8", "replace")
            for ln, para in _paragraphs(body.split("\n")):
                out.append(_p("documents", "document", "%s@%s" % (path, sha[:12]), "%s@%s:%d" % (path, sha[:12], ln),
                              "", "", redact(para)))
        return out
    return src


def commits_source(repo, ref):
    def src(redact):
        sha = resolve(repo, ref)
        raw = git(repo, "log", "--format=%H%x00%aI%x00%B%x1e", sha).decode("utf-8", "replace")
        out = []
        for rec in raw.split("\x1e"):
            rec = rec.strip("\n")
            if not rec:
                continue
            h, date, body = (rec.split("\x00", 2) + ["", ""])[:3]
            if not body.strip():
                continue
            out.append(_p("commits", "commit", h, h, date[:10], "", redact(body.strip())))
        return out
    return src
