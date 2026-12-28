#!/usr/bin/env python3
"""ci_reconcile — B-CONVERSATION-INDEX plan item 9 (pre-audit A64): COMPLETENESS AGAINST INDEPENDENT EVIDENCE.

    python -I ci_reconcile.py --cutoff <ISO-8601 UTC> --archive <archive root> --projects <~/.claude/projects>
        --codex-sessions <~/.codex/sessions> --index <build>/private.sqlite --repo <clone> --ref <cutoff ref>
        [--crew-switch-state <frozen copy of state.json> --crew-switch-sha <sha256 recorded when it was frozen>]
        [--codex-posts <jsonl of {"ts","sender"}> --codex-senders <json {sender: role}>]

Each class is counted at the cutoff from a source the capture does NOT read, and every figure carries its predicate
(C-12). Every item ends in exactly one outcome:
  matched          in the capture and in the independent count
  GAP              the independent evidence says it should be captured and it is not — the run exits 1
  capture-only     captured, no longer in the independent source (a raw file trimmed or deleted later); stated
  not graded       after the cutoff, or nothing to index (an empty document); stated, never a pass

THE CLASSES:
  claude_crew   capture: the archive's per-file state, `.state/<alias>/top_<sid8>.json` (one per raw top-level file)
                independent: the five project folders' own listing, top-level `*.jsonl`: count, bytes, newest mtime
  codex         capture: `codex-raw/<ROLE>/<sid>.manifest.json`
                (i) the filesystem leg (C-11): every `session_meta` record in `~/.codex/sessions/**/*.jsonl`, read
                    here by its own reader; count, bytes, newest header per role, and every SILENT DAY (a calendar
                    day between a role's first and last header with no header) listed for review
                (ii) crew-switch orders from the state file FROZEN at the cutoff, sha256 checked; the file keeps only
                    the last 30 closed orders (`crew-switch.py:217-221`), so it is a RETENTION CEILING, stated beside
                    every count, and whether the cap bit is derived from the frozen file (C-10)
                (iii) Codex posts, keyed on sender; a sender naming Codex that is not in the enumerated map REFUSES
                (ii) and (iii) are a LOWER BOUND: a role-day with an order or a post and no captured unit holding a
                record that day is a GAP; a role-day with neither raises no expectation — which is why (i) exists
  documents     capture: distinct indexed document ids; independent: `git ls-tree -r <ref>` over the approved roots.
                NOT a second enumeration: the reader runs the same command with the same roots and extensions, so
                this catches failures DOWNSTREAM of enumeration only, never a wrong root list, filter or ref (stated
                in the predicate). Every indexed id carries `@<sha12>`; one that is not the resolved --ref REFUSES
                (an index built at another ref would otherwise read every unchanged path as matched).
  commits       capture: distinct indexed commit ids; independent: `git rev-list <ref>`
Exit 0 = no GAP · 1 = at least one GAP (named) · 2 = refused (an input missing or unusable, an unenumerated sender,
a state file whose sha256 is not the recorded one).
"""
import argparse
import datetime
import glob
import hashlib
import json
import os
import re
import sqlite3
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "transcript-archive"))
import ci_readers   # noqa: E402  (DOC_ROOTS / DOC_EXT: the predicate is shared on purpose, so both sides count one set)
import dt_archive   # noqa: E402  (SLUG_ALIAS: the folder-to-alias table, configuration, not the capture's reader)

CODEX_ROLE_BY_FOLDER = {"DawnTraderV3-old": "OLD", "DawnTraderV3-new": "NEW", "DawnTraderV3-analyst": "ANALYST",
                        "DawnTraderV3-infra": "INFRA", "DawnTraderV3-pm": "PM"}
CODEX_NAME = re.compile(r"^(OLD|NEW|ANALYST|INFRA|PM) Codex$")      # crew-switch.py:49
HISTORY_CAP = 30                                                     # crew-switch.py:220, `[-30:] + [o]`
MAX_KEPT = HISTORY_CAP + 1          # a close keeps the last 30 and appends one, so a full history holds 31


class ReconcileRefused(Exception):
    pass


def _day(ts):
    return ts[:10] if isinstance(ts, str) and len(ts) >= 10 else None


def _item(out, outcome, what):
    out.setdefault(outcome, []).append(what)


def claude_crew(archive, projects, cutoff_epoch):
    res = {}
    for slug, alias in sorted(dt_archive.SLUG_ALIAS.items()):
        sdir = os.path.join(archive, ".state", alias)
        if not os.path.isdir(sdir):
            raise ReconcileRefused("no archive state folder for %s at %s" % (alias, sdir))
        cap = {n[len("top_"):-len(".json")] for n in os.listdir(sdir) if n.startswith("top_") and n.endswith(".json")}
        pdir = os.path.join(projects, slug)
        if not os.path.isdir(pdir):
            raise ReconcileRefused("no project folder %s" % pdir)
        ind, after, nbytes, newest = {}, set(), 0, 0.0
        for e in os.scandir(pdir):
            if not (e.name.endswith(".jsonl") and e.is_file()):
                continue
            st = e.stat()
            sid8 = e.name[:-len(".jsonl")][:8]
            ind[sid8] = e.name
            nbytes += st.st_size
            newest = max(newest, st.st_mtime)
            if st.st_mtime > cutoff_epoch:
                after.add(sid8)
        out = {"predicate": "capture = .state/%s/top_*.json; independent = %s/*.jsonl, top level, regular files; "
                            "after-the-cutoff = last write (st_mtime) after it, so a session started before the cutoff "
                            "and still appending is not graded" % (alias, slug),
               "capture": len(cap), "independent": len(ind), "independent_bytes": nbytes,
               "independent_newest": datetime.datetime.fromtimestamp(newest, datetime.timezone.utc).isoformat()
               if newest else None}
        for sid8 in sorted(set(ind) | cap):
            if sid8 in ind and sid8 in cap:
                _item(out, "matched", sid8)
            elif sid8 in ind:
                _item(out, "not graded" if sid8 in after else "GAP",
                      "%s/%s%s" % (slug, ind[sid8], " (written after the cutoff)" if sid8 in after else ""))
            else:
                _item(out, "capture-only", "%s/%s (raw file no longer listed)" % (alias, sid8))
        res[alias] = out
    return res


def codex_capture(archive):
    """{(role, sid): days} from the capture's manifests."""
    cap = {}
    for m in sorted(glob.glob(os.path.join(archive, "codex-raw", "*", "*.manifest.json"))):
        with open(m, encoding="utf-8") as fh:
            d = json.load(fh)
        cap[(d["role"], d["session_id"])] = set(d.get("days") or [])
    return cap


def codex_headers(sessions_root):
    """The filesystem leg's OWN reader (not ci_codex.units): every line whose JSON type is session_meta."""
    heads, per_role = {}, {}
    for path in sorted(glob.glob(os.path.join(sessions_root, "**", "*.jsonl"), recursive=True)):
        size = os.path.getsize(path)
        roles_here = set()
        with open(path, "rb") as fh:
            for line in fh:
                if b"session_meta" not in line:
                    continue
                try:
                    r = json.loads(line)
                except ValueError:
                    continue
                if r.get("type") != "session_meta":
                    continue
                p = r.get("payload") or {}
                folder = re.split(r"[\\/]", (p.get("cwd") or "").rstrip("\\/"))[-1]
                role = CODEX_ROLE_BY_FOLDER.get(folder, "UNMAPPED:" + folder)
                heads[(role, p.get("id"))] = r.get("timestamp") or ""
                roles_here.add(role)
        for role in roles_here:
            agg = per_role.setdefault(role, {"files": 0, "bytes": 0})
            agg["files"] += 1
            agg["bytes"] += size
    return heads, per_role


def silent_days(days):
    days = sorted(d for d in days if d)
    if not days:
        return []
    d0, d1 = datetime.date.fromisoformat(days[0]), datetime.date.fromisoformat(days[-1])
    have, out, d = set(days), [], d0
    while d <= d1:
        if d.isoformat() not in have:
            out.append(d.isoformat())
        d += datetime.timedelta(days=1)
    return out


def crew_switch_role_days(state_path, recorded_sha):
    raw = open(state_path, "rb").read()
    sha = hashlib.sha256(raw).hexdigest()
    if recorded_sha and sha != recorded_sha:
        raise ReconcileRefused("crew-switch state sha256 %s is not the one recorded at the freeze (%s)"
                               % (sha, recorded_sha))
    st = json.loads(raw)
    orders = list(st.get("history") or []) + list((st.get("orders") or {}).values())
    role_days = {}
    for o in orders:
        day = _day(o.get("started"))
        for n in (o.get("incoming") or []) + (o.get("outgoing") or []):
            m = CODEX_NAME.match(n)
            if m and day:
                role_days.setdefault((m.group(1), day), []).append(o.get("id"))
    hist = st.get("history") or []
    oldest = min((_day(o.get("started")) for o in hist if _day(o.get("started"))), default=None)
    return role_days, {"sha256": sha, "retained_closed_orders": len(hist), "cap": HISTORY_CAP,
                       "oldest_retained_order_day": oldest}


def cap_verdict(meta, window_start):
    """Whether the 30-order cap may have dropped orders inside the window, from the FROZEN FILE alone (A64, C-10):
    the history grows by one per close until it holds 31, then each close drops its oldest. So fewer than 31 retained
    means nothing was ever dropped; a full history drops nothing inside the window only if its oldest retained order
    is on or before the window's first day. Never from a sequence number."""
    n, oldest = meta["retained_closed_orders"], meta["oldest_retained_order_day"]
    if n < MAX_KEPT:
        return "no: %d closed orders retained, fewer than %d, so none was ever dropped" % (n, MAX_KEPT)
    if oldest and window_start and oldest <= window_start:
        return "no: the history is full but its oldest order (%s) is on or before the window start (%s)" % (
            oldest, window_start)
    return ("POSSIBLY: the history is full and its oldest order (%s) is after the window start (%s); orders before "
            "it may have been dropped, so the order leg is a lower bound there" % (oldest, window_start))


def post_role_days(posts_path, senders):
    role_days = {}
    with open(posts_path, encoding="utf-8") as fh:
        for line in fh:
            if not line.strip():
                continue
            r = json.loads(line)
            s = r.get("sender") or ""
            if s in senders:
                if _day(r.get("ts")):
                    role_days.setdefault((senders[s], _day(r.get("ts"))), []).append(s)
            elif "codex" in s.lower():
                raise ReconcileRefused("sender %r names Codex but is not in the enumerated sender map; every spelling a "
                                       "role used must be enumerated before its posts count" % s)
    return role_days


def codex(archive, sessions_root, cutoff_day, state=None, posts=None):
    cap = codex_capture(archive)
    heads, per_role = codex_headers(sessions_root)
    res = {"predicate": "capture = codex-raw/<ROLE>/*.manifest.json; leg (i) = session_meta records in %s/**/*.jsonl, "
                        "role = last folder of payload.cwd; per_role files/bytes = files CONTAINING that role (a file holding two "
                        "roles counts in both, so per-role bytes are not a partition of the total)" % sessions_root,
           "capture": len(cap), "independent": len(heads), "per_role": {},
           "window_start": min((_day(ts) for ts in heads.values() if _day(ts)), default=None)}
    for role in sorted({r for r, _ in heads} | {r for r, _ in cap}):
        hd = [_day(ts) for (r, _), ts in heads.items() if r == role]
        agg = per_role.get(role, {"files": 0, "bytes": 0})
        res["per_role"][role] = {"captured_units": sum(1 for r, _ in cap if r == role),
                                 "header_units": len(hd), "files": agg["files"], "bytes": agg["bytes"],
                                 "newest_header": max((ts for (r, _), ts in heads.items() if r == role), default=None),
                                 "silent_days": silent_days(hd)}
    for key in sorted(set(heads) | set(cap), key=lambda k: (k[0], str(k[1]))):
        name = "%s/%s" % key
        if key in heads and key in cap:
            _item(res, "matched", name)
        elif key in heads:
            late = (_day(heads[key]) or "") > cutoff_day
            unmapped = key[0].startswith("UNMAPPED:")
            _item(res, "not graded" if late or unmapped else "GAP",
                  name + (" (header after the cutoff)" if late else " (folder outside the five roles)" if unmapped
                          else ""))
        else:
            _item(res, "capture-only", name + " (raw file no longer holds this header)")
    covered = {}
    for (role, _), days in cap.items():
        for d in days:
            covered.setdefault((role, d), True)
    for leg, rd in (("crew-switch order", state), ("Codex post", posts)):
        if rd is None:
            res.setdefault("legs not run", []).append(leg)
            continue
        for (role, day), refs in sorted(rd.items()):
            if day > cutoff_day:
                continue
            if (role, day) not in covered:
                _item(res, "GAP", "%s %s: %s on that day (%s) and no captured unit holds a record that day"
                      % (role, day, leg, ", ".join(sorted(set(str(x) for x in refs)))))
    return res


def git(repo, *args):
    p = subprocess.run(["git", "-C", repo] + list(args), capture_output=True)
    if p.returncode != 0:
        raise ReconcileRefused("git %s exited %d: %s" % (" ".join(args[:2]), p.returncode,
                                                         p.stderr.decode("utf-8", "replace").strip()[:200]))
    return p.stdout


def indexed(index_path, source_class):
    if not os.path.isfile(index_path):
        raise ReconcileRefused("no index at %s" % index_path)
    con = sqlite3.connect("file:%s?mode=ro" % index_path.replace("\\", "/"), uri=True)
    try:
        return {r[0] for r in con.execute("select distinct source_id from passage where source_class = ?",
                                          (source_class,))}
    finally:
        con.close()


def documents(index_path, repo, ref):
    sha = git(repo, "rev-parse", "--verify", ref + "^{commit}").decode().strip()
    ids = indexed(index_path, "documents")
    stale = sorted(s for s in ids if "@" not in s or not sha.startswith(s.rsplit("@", 1)[1]) or len(s.rsplit("@", 1)[1]) < 12)
    if stale:
        raise ReconcileRefused("%d indexed document id(s) are not at the resolved ref %s (first: %s); reconcile the "
                               "index at the ref it was built at" % (len(stale), sha[:12], stale[0]))
    cap = {s.rsplit("@", 1)[0] for s in ids}
    names = [n.decode("utf-8", "replace") for n in
             git(repo, "ls-tree", "-r", "-z", "--name-only", sha, "--", *ci_readers.DOC_ROOTS).split(b"\0") if n]
    ind = [n for n in names if n.lower().endswith(ci_readers.DOC_EXT)]
    res = {"predicate": "independent = git ls-tree -r %s over %s, names ending %s; the SAME enumeration the reader uses, "
                        "so it grades only what happens after enumeration; every indexed id is at this ref"
                        % (sha[:12], list(ci_readers.DOC_ROOTS), list(ci_readers.DOC_EXT)),
           "capture": len(cap), "independent": len(ind)}
    for path in sorted(set(ind) | cap):
        if path in cap and path in ind:
            _item(res, "matched", path)
        elif path in ind:
            empty = not git(repo, "cat-file", "blob", "%s:%s" % (sha, path)).strip()
            _item(res, "not graded" if empty else "GAP", path + (" (empty file, nothing to index)" if empty else ""))
        else:
            _item(res, "capture-only", path + " (not in the tree at the ref)")
    return res


def commits(index_path, repo, ref):
    sha = git(repo, "rev-parse", "--verify", ref + "^{commit}").decode().strip()
    cap = indexed(index_path, "commits")
    ind = set(git(repo, "rev-list", sha).decode().split())
    res = {"predicate": "independent = git rev-list %s" % sha[:12], "capture": len(cap), "independent": len(ind)}
    for c in sorted(ind | cap):
        if c in cap and c in ind:
            _item(res, "matched", c)
        elif c in ind:
            empty = not git(repo, "log", "-1", "--format=%B", c).strip()
            _item(res, "not graded" if empty else "GAP", c + (" (empty message)" if empty else ""))
        else:
            _item(res, "capture-only", c + " (not reachable from the ref)")
    return res


def summarize(receipt):
    """Counts per outcome; the matched lists are dropped from the printed receipt (they are the bulk)."""
    gaps = 0
    for cls, body in receipt.items():
        for b in (body.values() if cls == "claude_crew" else [body]):
            gaps += len(b.get("GAP", []))
            b["matched"] = len(b.get("matched", []))
    return gaps


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("--cutoff", required=True)
    ap.add_argument("--archive", required=True)
    ap.add_argument("--projects", required=True)
    ap.add_argument("--codex-sessions", required=True)
    ap.add_argument("--index", required=True)
    ap.add_argument("--repo", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--crew-switch-state")
    ap.add_argument("--crew-switch-sha")
    ap.add_argument("--codex-posts")
    ap.add_argument("--codex-senders")
    a = ap.parse_args(argv[1:])
    try:
        cut = datetime.datetime.fromisoformat(a.cutoff.replace("Z", "+00:00"))
        if cut.tzinfo is None:
            raise ReconcileRefused("--cutoff must carry a UTC offset")
        if a.crew_switch_state and not a.crew_switch_sha:
            raise ReconcileRefused("--crew-switch-state needs --crew-switch-sha, recorded when the file was frozen")
        if bool(a.codex_posts) != bool(a.codex_senders):
            raise ReconcileRefused("--codex-posts and --codex-senders go together")
        state = cs_meta = posts = None
        if a.crew_switch_state:
            state, cs_meta = crew_switch_role_days(a.crew_switch_state, a.crew_switch_sha)
        if a.codex_posts:
            with open(a.codex_senders, encoding="utf-8") as fh:
                posts = post_role_days(a.codex_posts, json.load(fh))
        receipt = {"claude_crew": claude_crew(a.archive, a.projects, cut.timestamp()),
                   "codex": codex(a.archive, a.codex_sessions, cut.date().isoformat(), state, posts),
                   "documents": documents(a.index, a.repo, a.ref),
                   "commits": commits(a.index, a.repo, a.ref)}
        if cs_meta:
            cs_meta["cap_bit"] = cap_verdict(cs_meta, receipt["codex"]["window_start"])
            receipt["codex"]["crew_switch"] = cs_meta
    except (ReconcileRefused, OSError, ValueError) as e:
        print("REFUSED: %s" % e)
        return 2
    gaps = summarize(receipt)
    print(json.dumps(receipt, indent=1, sort_keys=True))
    print("RECONCILE %s: %d gap(s) at cutoff %s" % ("OK" if not gaps else "GAPS", gaps, a.cutoff))
    return 1 if gaps else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
