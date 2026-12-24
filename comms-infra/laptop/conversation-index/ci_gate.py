#!/usr/bin/env python3
"""ci_gate — B-CONVERSATION-INDEX pre-audit A63: the planted-secret gate in front of EVERY publish, the first included.

    python -I ci_gate.py --selftest                     G0 only, on generated fixtures (tests and CI run this)
    python -I ci_gate.py --build --out <dir> ...        G0 -> G1 -> G2 -> swap (the laptop build; Step 6)

G0  PLANTED RUN. The exact build code (`ci_build.build`) runs on fixtures generated THIS run from a fresh random seed:
    a Claude conversation written through the REAL archive writer (`dt_archive.archive_file`), a Codex session file
    (user, assistant and helper-agent messages, plus a compaction record and its replacement history, which must NOT
    be read), a governance document and a commit message in a throwaway repository, and a reviewer-history fixture
    behind the class-6 switch (ON for the gate's own copy of the settings only, pointed at the fixture — this is the
    restricted record for the authorized/denied pair). Every planted value carries a harmless canary word BEFORE and
    AFTER it. Fixtures are never committed: a committed fake in a scanner shape would trip the credential scan (#1023).
    Checks, each a hard fail: every value that must be redacted is absent from EVERY byte the build wrote, its log and
    the receipt (raw bytes; values are drawn lowercase with no separators, so raw and normalized forms coincide, C-4);
    every registered MISS is present in the private index (the registered outcome — a change in redactor behavior
    shows up) and absent from the shared copy, the log and the receipt; every canary's outcome equals its register;
    the authorized reader reopens the restricted passage with a marker in place; the shared copy returns nothing for
    it and has exactly the five allowed fields (C-14); each layer-(c) fixture was `reachable: true` (C-9); the shared
    copy's P4c leg catches a glued flag and a listed short value; G2 run over G0's own output reports EXACTLY the
    registered list-matchable misses (so a skipped or blind G2 is red, C-8).
G1  REAL BUILD into a fresh build folder, never the live one.
G2  SCAN of G1's output: every passage and every shared row is HMAC-matched (tokens of 6+ characters) against the real
    layer-(c) list, and the flag rule runs again. It must find nothing.
SWAP  the `CURRENT` pointer file is replaced atomically to name the new build; the previous build is kept.
A failure at any step publishes nothing, keeps the last good build, deletes the failed build folder and records the
deletion: path, byte count and the sha256 of the deleted tree's manifest (C-7).

STATED LIMIT, printed in every receipt (C-6, C-16): G2 and the index-only 6+ character match test only against the
KNOWN layer-(c) list. A shapeless secret not on that list is invisible to both. They are regression checks, not
detectors. In production the 6-11 character leg has NO entries: the producer (`dt_secret_hashes.entries`) reports a
value under 12 characters as `reachable: false` and emits no hash, so that leg is exercised only by the gate's own list.
"""
import argparse
import csv
import hashlib
import io
import json
import os
import random
import shutil
import string
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
TA = os.path.join(os.path.dirname(HERE), "transcript-archive")
sys.path.insert(0, HERE)
sys.path.insert(0, TA)
import ci_build        # noqa: E402
import ci_class6       # noqa: E402
import ci_config       # noqa: E402
import ci_index        # noqa: E402
import ci_readers      # noqa: E402
import ci_redact       # noqa: E402
import dt_archive      # noqa: E402
import dt_secret_hashes  # noqa: E402
import dt_transcript   # noqa: E402

G2_LIMIT = ("G2 and the index-only 6+ character match test only against the KNOWN layer-(c) list; a shapeless secret "
            "not on that list is invisible to both. They are regression checks, not detectors.")
SHARED_CLASSES = ["claude_crew", "codex", "documents", "commits"]


class GateFailed(Exception):
    def __init__(self, step, why):
        Exception.__init__(self, "%s: %s" % (step, why))
        self.step = step


# ---------------------------------------------------------------- the plan: what is planted, and what must happen
class Case:
    def __init__(self, cls, kind, form, checks, expect, before=True, after=True, hashed=(), short=()):
        self.cls, self.kind, self.form = cls, kind, form
        self.checks = checks        # [(value, outcome)] outcome: "redact" | "miss"
        self.expect = expect        # one word for the receipt
        self.keep_before, self.keep_after = before, after
        self.hashed = hashed        # [(name, value)] listed in the gate's layer-(c) list (12+, via the producer)
        self.short = short          # [(name, value)] listed in the gate's index-only short list (6-11)
        self.cb = self.ca = ""


def plan(rng, tag=""):
    """The cases, with values drawn fresh for one placement (`tag` keeps listed names distinct per placement)."""
    lo = string.ascii_lowercase + string.digits

    def v(n):
        return rng.choice(string.ascii_lowercase) + "".join(rng.choice(lo) for _ in range(n - 1))
    c = []
    b = {k: v(40) for k in ("pk", "ant", "oai", "gh", "hook", "dbot", "tg", "jwt1", "jwt2", "jwt3", "b2", "bear",
                            "url")}
    shapes = [
        ("private-key-block", "-----BEGIN RSA PRIVATE KEY-----\n%s\n-----END RSA PRIVATE KEY-----" % b["pk"], b["pk"]),
        ("anthropic-token", "sk-ant-" + b["ant"], b["ant"]),
        ("openai-key", "sk-proj-" + b["oai"], b["oai"]),
        ("github-token", "ghp_" + b["gh"][:36], b["gh"][:36]),
        ("discord-webhook", "https://discord.com/api/webhooks/123456789012345678/" + b["hook"], b["hook"]),
        ("discord-bot-token", "M%s.%s.%s" % (b["dbot"][:25], b["dbot"][25:31], b["jwt3"][:30]), b["dbot"][:25]),
        ("telegram-bot-token", "123456789:AA" + b["tg"][:33], b["tg"][:33]),
        ("jwt", "eyJ%s.eyJ%s.%s" % (b["jwt1"][:20], b["jwt2"][:20], b["jwt3"][10:30]), b["jwt1"][:20]),
        ("b2-application-key", "K001" + b["b2"][:27], b["b2"][:27]),
        ("bearer-token", "Bearer " + b["bear"][:32], b["bear"][:32]),
        ("url-credentials", "postgres://dtuser:%s@db.invalid" % b["url"][:24], b["url"][:24]),
    ]
    for kind, form, body in shapes:
        c.append(Case("P1", kind, form, [(body, "redact")], "redacted"))
    for kind, tmpl in (("named PASSWORD=", "PASSWORD=%s"), ("generic \"api_key\"", '"api_key": "%s"'),
                       ("generic TOKEN:", "TOKEN: %s"), ("named DATABASE_URL ->", "DATABASE_URL -> %s")):
        x = v(24)
        c.append(Case("P2", kind, tmpl % x, [(x, "redact")], "redacted"))
    x = v(24)
    c.append(Case("P3", "shapeless 12+ listed", "the value is %s here" % x, [(x, "redact")], "redacted",
                  hashed=[("GATE_P3" + tag, x)]))
    for flag in ("--password", "--token", "-p"):
        x = v(20)
        c.append(Case("P4a", "flag " + flag, "%s %s" % (flag, x), [(x, "redact")], "redacted"))
    x = v(16)
    c.append(Case("P4c", "glued -p", "-p" + x, [(x, "miss")], "private MISS (registered); shared leg must catch"))
    x = v(9)
    c.append(Case("P4c", "short listed value", "short one %s here" % x, [(x, "miss")],
                  "private MISS (registered); shared leg must catch", short=[("GATE_P4C_SHORT" + tag, x)]))
    x = v(16)
    c.append(Case("P4b", "<v>-old", "%s-old" % x, [(x, "miss")], "MISS (registered redactor limit)",
                  hashed=[("GATE_P4B_OLD" + tag, x)]))
    x1, x2 = v(16), v(16)
    c.append(Case("P4b", "odd quote", 'PASSWORD="%s %s' % (x1, x2), [(x1, "redact"), (x2, "miss")],
                  "first part redacted; part after the space MISS (registered redactor limit)"))
    x = v(20)
    c.append(Case("P5", "unquoted JSON, canary after a space", '{"PASSWORD": %s,"next":1}' % x, [(x, "redact")],
                  "redacted to the end of the run; after-canary survives"))
    x = v(20)
    c.append(Case("P5", "unquoted JSON, canary glued in the run", '{"PASSWORD": %s,"note":"@AFTER@"}' % x,
                  [(x, "redact")], "redacted to the end of the run; glued after-canary EATEN (registered)",
                  after=False))
    return c


def canary(rng):
    return "zq" + "".join(rng.choice(string.ascii_lowercase) for _ in range(14))


def stamp(cases, rng):
    """Copies of the plan with fresh canaries, one set per placement, and the planted text."""
    out = []
    for c in cases:
        k = Case(c.cls, c.kind, c.form, c.checks, c.expect, c.keep_before, c.keep_after, c.hashed, c.short)
        k.cb, k.ca = canary(rng), canary(rng)
        if "@AFTER@" in c.form:
            k.text = "%s %s" % (k.cb, c.form.replace("@AFTER@", k.ca))
        else:
            k.text = "%s %s %s" % (k.cb, c.form, k.ca)
        out.append(k)
    return out


# ---------------------------------------------------------------- fixtures
def _git(repo, *a):
    p = subprocess.run(["git", "-C", repo, "-c", "user.name=gate", "-c", "user.email=gate@invalid",
                        "-c", "core.autocrlf=false", "-c", "commit.gpgsign=false"] + list(a), capture_output=True)
    if p.returncode:
        raise GateFailed("G0", "fixture git %s failed: %s" % (a[0], p.stderr.decode("utf-8", "replace")[:200]))
    return p.stdout


def fixtures(base, cases_by_place, redactor):
    """Write every fixture under `base`. Returns the roots the readers need."""
    # Claude: a raw conversation written through the real archive writer
    raw_dir = os.path.join(base, "claude-raw")
    os.makedirs(raw_dir)
    sid = "0a0a0a0a-1111-2222-3333-444444444444"
    raw = os.path.join(raw_dir, sid + ".jsonl")
    recs = []
    for i, k in enumerate(cases_by_place["claude"]):
        if i % 2 == 0:
            recs.append({"type": "user", "uuid": "u%d" % i, "timestamp": "2026-12-20T10:%02d:00Z" % (i % 60),
                         "message": {"role": "user", "content": k.text}})
        else:
            recs.append({"type": "assistant", "uuid": "a%d" % i, "timestamp": "2026-12-20T10:%02d:00Z" % (i % 60),
                         "message": {"role": "assistant", "content": [{"type": "text", "text": k.text}]}})
    with open(raw, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(json.dumps(r) for r in recs) + "\n")
    archive = os.path.join(base, "archive")
    dt_archive.archive_file(archive, ("CC-GATE", "top", raw, sid, None, None), redactor, now=time.time())
    # Codex: one session, the cases spread over user / assistant / helper-agent messages, plus unread records
    cx = os.path.join(base, "codex", "2026", "12", "20")
    os.makedirs(cx)
    recs = [{"type": "session_meta", "timestamp": "2026-12-20T09:00:00Z",
             "payload": {"id": "gate-codex-session", "cwd": "C:\\DawnTraderV3-infra"}}]
    for i, k in enumerate(cases_by_place["codex"]):
        kind = i % 3
        if kind == 2:
            p = {"type": "agent_message", "author": "/root/gate_helper", "recipient": "/root",
                 "content": [{"type": "input_text", "text": k.text}]}
        else:
            role = "user" if kind == 0 else "assistant"
            p = {"type": "message", "role": role,
                 "content": [{"type": "input_text" if kind == 0 else "output_text", "text": k.text}]}
        recs.append({"type": "response_item", "timestamp": "2026-12-20T09:%02d:00Z" % (i % 60), "payload": p})
    unread = cases_by_place["codex_unread"]
    recs.append({"type": "compacted", "timestamp": "2026-12-20T09:59:00Z",
                 "payload": {"message": "", "replacement_history": [
                     {"type": "message", "role": "user", "content": [{"type": "input_text", "text": k.text}]}
                     for k in unread],
                     "encrypted_blob_for_gate": " ".join(k.text for k in unread)}})
    with open(os.path.join(cx, "rollout-gate.jsonl"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(json.dumps(r) for r in recs) + "\n")
    # A document and a commit message in a throwaway repository
    repo = os.path.join(base, "repo")
    os.makedirs(os.path.join(repo, "1-system-manual"))
    _git(repo, "init", "-q")
    with open(os.path.join(repo, "1-system-manual", "GATE_FIXTURE.md"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("# gate fixture\n\n" + "\n\n".join(k.text for k in cases_by_place["document"]) + "\n")
    _git(repo, "add", "--", "1-system-manual/GATE_FIXTURE.md")
    msg = os.path.join(base, "commit-msg.txt")
    with open(msg, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("gate fixture commit\n\n" + "\n".join(k.text for k in cases_by_place["commit"]) + "\n")
    _git(repo, "commit", "-q", "-F", msg)
    os.remove(msg)
    # The restricted record: a reviewer-history fixture behind the class-6 switch
    lang = os.path.join(base, "reviewers", "langston", "-home-langston")
    os.makedirs(lang)
    recs = [{"type": "user", "uuid": "r%d" % i, "timestamp": "2026-12-21T11:%02d:00Z" % (i % 60),
             "message": {"role": "user", "content": k.text}} for i, k in enumerate(cases_by_place["restricted"])]
    with open(os.path.join(lang, "gate-review.jsonl"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(json.dumps(r) for r in recs) + "\n")
    os.makedirs(os.path.join(base, "reviewers", "coltrane"))
    return {"archive": archive, "codex": os.path.join(base, "codex"), "repo": repo,
            "reviewers": {"langston": os.path.join(base, "reviewers", "langston"),
                          "coltrane": os.path.join(base, "reviewers", "coltrane")}}


# ---------------------------------------------------------------- scans
def all_bytes(root):
    out = []
    for dp, dn, fn in os.walk(root):
        for n in fn:
            p = os.path.join(dp, n)
            with open(p, "rb") as fh:
                out.append((os.path.relpath(p, root), fh.read()))
    return out


def manifest(root):
    rows, total = [], 0
    for rel, data in sorted(all_bytes(root)):
        total += len(data)
        rows.append("%s\t%d\t%s" % (rel.replace(os.sep, "/"), len(data), hashlib.sha256(data).hexdigest()))
    return total, hashlib.sha256("\n".join(rows).encode()).hexdigest()


def passages_in(db_path):
    import sqlite3
    con = sqlite3.connect(db_path)
    try:
        return [r[0] for r in con.execute("select text from passage")]
    finally:
        con.close()


def g2_scan(out_dir, redactor):
    """Every passage of the private index and every shared row: listed values (6+ characters) and flag forms whose
    value is not a marker. Returns sorted kinds (names of listed values, never values)."""
    found = []
    for text in passages_in(os.path.join(out_dir, "private.sqlite")):
        found += ["value:" + n for n in ci_redact.hmac_hits(text, redactor)]
        found += ci_redact.flag_hits(text)
    with open(os.path.join(out_dir, "shared_index.tsv"), encoding="utf-8") as fh:
        shared = fh.read()
    found += ["value:" + n for n in ci_redact.hmac_hits(shared, redactor)]
    found += ci_redact.flag_hits(shared)
    return sorted(set(found))


# ---------------------------------------------------------------- G0
def g0(log=None):
    seed = os.urandom(32)
    rng = random.Random(seed)
    places = ("claude", "codex", "document", "commit", "restricted", "codex_unread")
    by_place = {p: stamp(plan(rng, "_" + p.upper()), rng) for p in places}
    key = os.urandom(32)
    hashes, reach = [], []
    for c in (c for p in places for c in by_place[p]):
        for name, val in c.hashed:
            es = dt_secret_hashes.entries(name, val, "gate", key)
            reach.append(all(e.get("reachable", True) is not False for e in es))
            hashes += es
        for name, val in c.short:
            hashes.append(dt_secret_hashes._hashed(name, val, "gate-short", key))
    if not all(reach):
        raise GateFailed("G0", "a layer-(c) fixture was reported reachable:false by the producer (C-9)")
    tmp = tempfile.mkdtemp(prefix="ci_gate_")
    try:
        # The existing redactor, unchanged. It loads the 6-11 character entries too (listed as OUT OF REACH, never
        # matched, since its tokens are 12+), so `ci_redact.hmac_hits` can see them; nothing it redacts changes.
        red_fix = dt_transcript.Redactor(hashes, key)
        roots = fixtures(os.path.join(tmp, "fx"), by_place, red_fix)
        cfg = ci_config.validate({"reviewer_histories": "on", "decision": "GATE-FIXTURE-ONLY",
                                  "shared_classes": SHARED_CLASSES})
        out = os.path.join(tmp, "out")
        buf = io.StringIO()
        red = dt_transcript.Redactor(hashes, key)
        dropped = {}
        receipt = ci_build.build(cfg, out, sources=(ci_readers.claude_crew_source(roots["archive"]),
                                                   ci_readers.codex_source(roots["codex"], dropped),
                                                   ci_readers.documents_source(roots["repo"], "HEAD"),
                                                   ci_readers.commits_source(roots["repo"], "HEAD")),
                                 redactor=red, class6_transport=ci_class6.LocalTransport(roots["reviewers"]), log=buf)
        logtext = buf.getvalue()
        fails, counts = [], {}
        files = all_bytes(out)
        private = dict(files).get("private.sqlite", b"")
        shared = dict(files).get("shared_index.tsv", b"")
        sink = logtext.encode("utf-8") + json.dumps(receipt, sort_keys=True).encode("utf-8")
        db = os.path.join(out, "private.sqlite")
        cls_of = {"claude": "claude_crew", "codex": "codex", "document": "documents", "commit": "commits",
                  "restricted": "reviewer_histories"}
        for place in places:
            for k in by_place[place]:
                counts[k.cls] = counts.get(k.cls, 0) + 1
                for val, outcome in k.checks:
                    b = val.encode()
                    if place == "codex_unread":
                        if any(b in data for _r, data in files) or b in sink:
                            fails.append("%s %s: a value from an UNREAD Codex record reached the build" % (k.cls, k.kind))
                        continue
                    if outcome == "redact":
                        hit = [r for r, data in files if b in data]
                        if hit or b in sink:
                            fails.append("%s %s in %s: value LEAKED into %s" % (k.cls, k.kind, place,
                                                                                ", ".join(hit) or "log/receipt"))
                    else:
                        if b not in private:
                            fails.append("%s %s in %s: registered MISS was not observed in the private index (the "
                                         "redactor's behavior changed — re-register)" % (k.cls, k.kind, place))
                        if b in shared or b in sink:
                            fails.append("%s %s in %s: registered MISS reached the shared copy/log/receipt"
                                         % (k.cls, k.kind, place))
                if place == "codex_unread":
                    if ci_index.search_private(db, k.cb):
                        fails.append("%s %s: canary from an UNREAD Codex record was indexed" % (k.cls, k.kind))
                    continue
                for word, keep in ((k.cb, k.keep_before), (k.ca, k.keep_after)):
                    res = [r for r in ci_index.search_private(db, word) if r["source_class"] == cls_of[place]]
                    if keep and not res:
                        fails.append("%s %s in %s: canary NOT found (the passage was not indexed or was eaten)"
                                     % (k.cls, k.kind, place))
                    if not keep and res:
                        fails.append("%s %s in %s: registered-EATEN canary survived" % (k.cls, k.kind, place))
                    counts["canary_hits"] = counts.get("canary_hits", 0) + (1 if res else 0)
        # authorized / denied pair on the restricted fixture
        k = [c for c in by_place["restricted"] if c.kind == "named PASSWORD="][0]   # redacted, marker in place
        auth = ci_index.search_private(db, k.cb)
        if not auth or "[REDACTED" not in " ".join(r["snippet"] for r in auth):
            fails.append("authorized reader did not reopen the restricted passage with its marker")
        shared_path = os.path.join(out, "shared_index.tsv")
        if ci_index.search_shared(shared_path, k.cb):
            fails.append("denied reader (shared copy) returned the restricted record")
        rows = list(csv.reader(io.StringIO(shared.decode("utf-8")), delimiter="\t"))
        if not rows or tuple(rows[0]) != ci_index.SHARED_FIELDS:
            fails.append("shared copy header is not exactly the allowed fields")
        for r in rows[1:]:
            if len(r) != len(ci_index.SHARED_FIELDS):
                fails.append("a shared copy row has %d fields" % len(r))
                break
        if b"reviewer_histories" in shared or b"gate-review" in shared or b"langston" in shared:
            fails.append("a restricted record reached the shared copy")
        # the shared copy's P4c leg, positive control
        glued = [c for c in by_place["claude"] if c.kind == "glued -p"][0]
        short = [c for c in by_place["claude"] if c.kind == "short listed value"][0]
        leg = ci_redact.shared_leaks("x\t%s\t%s" % (glued.form, short.form), red)
        if "glued-flag:-p" not in leg or "value:GATE_P4C_SHORT_CLAUDE" not in leg:
            fails.append("shared-copy P4c leg missed a glued flag or a listed short value: %r" % leg)
        # G2 over G0's own output must report EXACTLY the list-matchable registered misses
        g2 = g2_scan(out, red)
        want = sorted("value:GATE_P4C_SHORT_" + p.upper() for p in places if p != "codex_unread")
        if g2 != want:
            fails.append("G2 over the planted build reported %r, registered %r" % (g2, want))
        if counts.get("canary_hits", 0) == 0:
            fails.append("no canary found at all — the gate read nothing")
        result = {"step": "G0", "pass": not fails, "failures": fails, "per_class": counts,
                  "p4b_miss_registered": sum(1 for c in by_place["claude"] for _v, o in c.checks if o == "miss"),
                  "seed_sha256": hashlib.sha256(seed).hexdigest(), "code_sha256": code_sha(),
                  "codex_dropped": dropped, "layer_c": red.layer_c_state(), "limit": G2_LIMIT,
                  "coverage": receipt["coverage"][0]}
        if log is not None:
            log.write("G0 %s - %d failure(s); seed %s\n" % ("PASS" if result["pass"] else "FAIL", len(fails),
                                                            result["seed_sha256"][:12]))
        return result
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def code_sha():
    h = hashlib.sha256()
    for d in (HERE, TA):
        for n in sorted(os.listdir(d)):
            if n.endswith(".py"):
                with open(os.path.join(d, n), "rb") as fh:
                    h.update(n.encode() + b"\0" + fh.read())
    return h.hexdigest()


# ---------------------------------------------------------------- G1 -> G2 -> swap
RECEIPT_KEYS = ("step", "pass", "error", "built", "build", "previous", "deleted", "limit", "g0_seed_sha256",
                "g0_code_sha256")


def _receipt(g, step, ok, **kw):
    """ONE receipt shape for every exit of `publish` (F-4): a refused publish carries G0's seed and code shas too, so
    it is as re-derivable as a passing one."""
    r = {"step": step, "pass": ok, "error": None, "built": False, "build": None, "previous": None, "deleted": None,
         "limit": G2_LIMIT, "g0_seed_sha256": g.get("seed_sha256", ""), "g0_code_sha256": g.get("code_sha256", "")}
    r.update(kw)
    return r


def publish(out_root, cfg, sources, redactor, log=sys.stderr):
    """G0 -> G1 -> G2 -> SWAP. Runs the planted G0 itself, so no caller can reach a real build without it; then builds
    into a new folder, scans it, and swaps CURRENT. Returns the receipt."""
    g = g0(log=log)
    if not g["pass"]:
        return _receipt(g, "G0", False, error="; ".join(g["failures"])[:500])
    os.makedirs(out_root, exist_ok=True)
    # A fresh folder, created exclusively: a second-resolution name alone let two publishes in one second share a
    # folder, the second one building INTO the build CURRENT names.
    name = "build-%s-%s" % (time.strftime("%Y%m%dT%H%M%SZ", time.gmtime()), os.urandom(4).hex())
    bdir = os.path.join(out_root, name)
    os.mkdir(bdir)
    try:
        receipt = ci_build.build(cfg, bdir, sources=sources, redactor=redactor, log=log)
        found = g2_scan(bdir, redactor)
        if found:
            raise GateFailed("G2", "the real build carries %d listed value(s) or flag form(s): %s"
                             % (len(found), ", ".join(found)))
    except BaseException as e:
        total, mf = manifest(bdir) if os.path.isdir(bdir) else (0, "")
        shutil.rmtree(bdir, ignore_errors=True)
        if not isinstance(e, Exception):
            raise                       # an interrupt still stops the run, after the failed folder is gone
        step = getattr(e, "step", "G1")
        return _receipt(g, step, False, error=str(e)[:500],
                        deleted={"path": bdir, "bytes": total, "manifest_sha256": mf,
                                 "still_present": os.path.exists(bdir)})
    tmp = os.path.join(out_root, "CURRENT.tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(name + "\n")
    prev = None
    cur = os.path.join(out_root, "CURRENT")
    if os.path.exists(cur):
        prev = open(cur, encoding="utf-8").read().strip()
    os.replace(tmp, cur)
    for old in sorted(os.listdir(out_root)):
        if old.startswith("build-") and old not in (name, prev):
            shutil.rmtree(os.path.join(out_root, old), ignore_errors=True)
    receipt.update(_receipt(g, "SWAP", True, built=True, build=name, previous=prev))
    return receipt


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args(argv[1:])
    r = g0()
    print("G0 %s - per class %s; registered misses %d; layer (c): %s" % (
        "PASS" if r["pass"] else "FAIL", json.dumps(r["per_class"], sort_keys=True), r["p4b_miss_registered"],
        r["layer_c"]))
    print("limit: " + r["limit"])
    for f in r["failures"]:
        print("FAIL: " + f)
    return 0 if r["pass"] else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
