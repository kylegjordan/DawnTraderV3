#!/usr/bin/env python3
"""ci_class6 — B-CONVERSATION-INDEX source class 6, `reviewer_histories` (Langston's and Coltrane's conversations).

OFF BY SETTING until Kyle says yes (scope amendment r2 item 1; pre-audit A62). `ci_build` constructs the collector only
when `ci_sources.json` says `reviewer_histories: on` with a `decision` row, and the constructor refuses again on its
own. While OFF nothing in the index opens, lists, stats or fetches anything under the two roots below.

THE ONLY SITE of the two real-root literals in the index package is `REVIEWER_ROOTS` below (C-2 bounded by C-15;
`ci_static_check.py` enforces it and must print `class-6 root literals: 1 site (class-6 module), 0 elsewhere in the
index package`).

FOLDER PREDICATE (C-13; r4 note (ii)). Langston's root is a mixed tree, so it is never taken whole:
  include  `-home-langston`, `-srv-alert-lane`, `-home-langston-scratch-inv-<n>-task-worker-<n>`;
  exclude  `-root`, `-tmp` — invocations run from root's home or /tmp (cwd=/root or /tmp, userType=external):
           runtime probes of the reviewer, not his bridge, alert-lane or review-worker conversations. Decided, and
           named in every receipt so it can be revisited at switch time;
  any other folder is excluded and NAMED in the receipt as unmatched.
Coltrane's `sessions` tree is date-foldered and taken whole: only four-digit year folders are included (anchored like
Langston's, F-1); any other name is UNMATCHED and named.

PULL GUARD (F-1, Langston Step 4 part A). The pull builds one remote shell command, so every folder name it sends
must be a classified include AND match `SAFE_FOLDER` in full (`fullmatch`: a `$` alone admits a trailing newline), or
the pull refuses before anything runs. A remotely listed
name with a space or a shell character can therefore never reach the remote shell.

WHEN ON, the pull is read-only over the existing root SSH path (`ci_remote`), as a tar stream into the laptop's private
raw store; distilling and redacting happen on the laptop. Nothing is installed on Helsinki.
"""
import hashlib
import os
import re
import tarfile
with open(__file__, "rb") as _src:   # C-46 (Langston Part 4a): this module's source bytes AT EXEC, for redactor_digest
    SOURCE_SHA256 = hashlib.sha256(_src.read()).hexdigest()
del _src

import ci_remote   # noqa: E402 - after the C-46 SOURCE_SHA256 block

REVIEWER_ROOTS = (("langston", "/home/langston/.claude/projects"), ("coltrane", "/home/coltrane/.codex/sessions"))
REMOTE_HOST = "root@204.168.141.77"

LANGSTON_INCLUDE = (re.compile(r"^-home-langston$"), re.compile(r"^-srv-alert-lane$"),
                    re.compile(r"^-home-langston-scratch-inv-\d+-task-worker-\d+$"))
COLTRANE_INCLUDE = re.compile(r"^\d{4}$")
SAFE_FOLDER = re.compile(r"^-?[A-Za-z0-9][A-Za-z0-9._-]*$")
LANGSTON_EXCLUDE = {
    "-root": "runtime probes run from root's home (cwd=/root, userType=external); decided r4, Langston note (ii)",
    "-tmp": "runtime probes run from /tmp (cwd=/tmp, userType=external); decided r4, Langston note (ii)",
}


def folder_class(who, name):
    """('include', None) | ('exclude', reason) | ('unmatched', reason)."""
    if who == "coltrane":
        if COLTRANE_INCLUDE.fullmatch(name):
            return "include", None
        return "unmatched", "not a four-digit year folder"
    if any(rx.fullmatch(name) for rx in LANGSTON_INCLUDE):
        return "include", None
    if name in LANGSTON_EXCLUDE:
        return "exclude", LANGSTON_EXCLUDE[name]
    return "unmatched", "matches neither the include nor the exclude list"


class LocalTransport:
    """Reads a tree already on this machine: the raw store after a pull, or a test fixture."""

    def __init__(self, root_map):
        self.root_map = dict(root_map)          # who -> local directory

    def folders(self, who):
        base = self.root_map[who]
        return sorted(e.name for e in os.scandir(base) if e.is_dir())

    def files(self, who, folder):
        base = os.path.join(self.root_map[who], folder)
        for dp, _dn, fn in os.walk(base):
            for n in sorted(fn):
                if n.endswith(".jsonl"):
                    p = os.path.join(dp, n)
                    yield os.path.relpath(p, self.root_map[who]).replace(os.sep, "/"), p


class SshTransport:
    """The switch-time route: list folders and pull included ones as one tar stream per reviewer, read-only."""

    def __init__(self, raw_store):
        self.raw_store = raw_store

    def folders(self, who):
        root = dict(REVIEWER_ROOTS)[who]
        rc, out, _err = ci_remote.invoke(["ssh", REMOTE_HOST, "find %s -mindepth 1 -maxdepth 1 -type d -printf '%%f\\n'"
                                          % root])
        if rc != 0:
            raise RuntimeError("class 6: folder listing failed for %s (exit %d)" % (who, rc))
        return sorted(x for x in out.decode("utf-8", "replace").split("\n") if x)

    def pull(self, who, folders):
        root = dict(REVIEWER_ROOTS)[who]
        dest = os.path.join(self.raw_store, who)
        os.makedirs(dest, exist_ok=True)
        tar_path = os.path.join(dest, "pull.tar")
        for f in folders:
            if not SAFE_FOLDER.fullmatch(f) or folder_class(who, f)[0] != "include":
                raise RuntimeError("REFUSED: class 6 pull: folder name %r is not a safe classified include" % f)
        rc, _err = ci_remote.invoke_to_file(["ssh", REMOTE_HOST, "tar -C %s -cf - -- %s" % (root, " ".join(folders))],
                                            tar_path)
        if rc != 0:
            raise RuntimeError("class 6: pull failed for %s (exit %d)" % (who, rc))
        tree = os.path.join(dest, "tree")
        with tarfile.open(tar_path) as tf:
            tf.extractall(tree, filter="data")
        return tree


class ReviewerHistoryCollector:
    def __init__(self, cfg, transport):
        if cfg.get("reviewer_histories") != "on" or not str(cfg.get("decision") or "").strip():
            raise RuntimeError("REFUSED: class 6 reviewer histories are OFF (setting)")
        self.cfg = cfg
        self.transport = transport

    def collect(self):
        """Return (files, receipt). files: [(who, folder, relpath, local_path)]."""
        files, receipt = [], {"included": {}, "excluded": {}, "unmatched": {}}
        for who, _root in REVIEWER_ROOTS:
            if isinstance(self.transport, SshTransport):
                names = self.transport.folders(who)
                keep = [n for n in names if folder_class(who, n)[0] == "include"]
                local = LocalTransport({who: self.transport.pull(who, keep)})
            else:
                local = self.transport
                names = local.folders(who)
            for name in names:
                kind, reason = folder_class(who, name)
                if kind != "include":
                    receipt["excluded" if kind == "exclude" else "unmatched"]["%s/%s" % (who, name)] = reason
                    continue
                n = 0
                for rel, path in local.files(who, name):
                    files.append((who, name, rel, path))
                    n += 1
                receipt["included"]["%s/%s" % (who, name)] = n
        return files, receipt
