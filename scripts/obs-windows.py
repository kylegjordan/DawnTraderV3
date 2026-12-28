#!/usr/bin/env python3
"""dt-obs-windows — read the register of open observation windows (B-DEPLOY-WINDOW-GUARD, #1249).

Installed as /usr/local/bin/dt-obs-windows on staging (0755 root). ONE parser, used by two callers:
  * dt-deploy, before every deploy:   git show "$BRANCH":1-system-manual/DEPLOY_WINDOWS.jsonl | dt-obs-windows check ...
  * dt-install-drift, once a day:     the same blob | dt-obs-windows census
⚠️ THE NAME MUST NOT CONTAIN "dt-deploy". server/db-pool-alerts.ts:378 treats a process whose command line contains
   that substring as a live deploy (consumed at :146 when a lock has no readable pid). Pre-audit A-4 / C-8.

THE REGISTER (pre-audit P1). Line 1 is the header {"schema":"deploy-windows/1"} - so an EMPTY or TRUNCATED file is
refused, never read as "no windows". Then one JSON object per line, APPEND-ONLY (a window is closed by an entry,
never by deleting its row):
  open    {type, batch, owner, opened_at, end | (until_event + expected_by), review_by, disturbs, detail
           [, restarts, code [, contains]]}           the bracketed part makes it a DECLARED window (below)
  amend   {type, batch, at, field, value, reason}     field: end | until_event | expected_by | review_by | disturbs | detail
                                                      | restarts | code | contains (value = the JSON form below, re-checked whole)
  close   {type, batch, at, reason, note}             reason: completed | replaced | abandoned | superseded
  hold    {type, hold, row, opened_at, pending: [{batch, landing_sha}, ...]}
  release {type, hold, at}
Blank lines are allowed. Anything else is REFUSED BY NAME, line number first.

A window is STALE when now is past its review_by, or past its end, or past its expected_by. A stale window does not
block a deploy (scope J3); it is still reported, and dt-deploy still notifies its owner.

DECLARED WINDOWS (B-DEPLOY-WINDOW-DEPENDENCIES, #1249; TEST_PERIOD_STANDARD R3). A window that carries `restarts` and
`code` is decided by this tool and never needs naming; one without them (UNDECLARED) is read exactly as before: it
blocks until named. The two terms are judged SEPARATELY - either one alone refuses (Langston KD-283 condition (a)):
  "restarts": "any" | {"one_process": SPAN}
  "code":     "any" | {"fixed": SPAN, "depends": [NAME, ...]} | {"one_build": "<40-char sha>", "during": SPAN}
  "contains": "<40-char sha>"        optional: while the window is open, a deploy whose target lacks it is a ROLLBACK
  SPAN  := "pending: <the action that starts protection>"
         | [{"from": T, "to": T} | {"daily": "HH:MM-HH:MM", "from": T, "to": T}, ...]   (1-64 intervals, UTC, from < to)
  NAME  := "path:<glob over repo paths; * crosses /; no spaces, use ? for one>"
         | "table:<name>" | "setting:<module_name>.<constant_name>"
Protection has STARTED for a term when its SPAN is a list; it is IN FORCE when now falls in one of the intervals. A
`daily` interval covers that UTC time of day on every day inside [from, to); "23:30-00:15" wraps past midnight and
covers 23:30-24:00 and 00:00-00:15. Once started, a term can never be amended back to `pending` (see parse).
With protection in force: one_process refuses every deploy (each one restarts the app); one_build refuses a target
other than its sha; fixed refuses when a name MATCHES the changed set (or the set is UNKNOWN). Such a refusal is passed
only by R8 (--r8 <PM message id>, by way of PM); naming does not pass it. A name that resolves to nothing at the target
(UNRESOLVED), or a `contains` sha git cannot find, is a clerical slip: the window then needs naming, as an undeclared
one does - it is never read as clear, and never as a refusal for ever (Langston C-11, C-19).
THE CHANGED SET (check only): the union of `git diff --name-only --no-renames <from> <to>` over every --from (the
running build, the deploy record and HEAD - after a failed deploy no single one is always what serves). Any --from
that is `unknown` or that git cannot diff makes the set UNKNOWN, and UNKNOWN matches every name. path: names match
changed paths; table: and setting: names match changed drizzle/migrations/*.sql files that mention them (word match;
a mention in a comment is a known false match). A name RESOLVES when, at <to>, a file matches the glob, or a
migration or shared/schema.ts mentions the table (both words of the setting, in one file).

EXIT: 0 = read, and (check) the deploy may proceed · 4 = the register is unusable · 5 = (check) the deploy must not
proceed: an open window that needs naming is not named · 7 = (check) an --in-window name is not an open window, or is
given twice · 9 = (check) a declared window's protection holds the deploy (only R8 passes) · 2 = this tool was called
wrongly, including a check with a declared window open and no --repo/--to/--from (an older caller; never 4, which
would send the deployer to fix a register that is fine - Langston C-13). (5, 7 and 9 are separate so dt-deploy names
the RIGHT cause - Langston Step 8 FINDING-1.)
OUTPUT (stdout, one fact per line, values never contain spaces except after the last field):
  WINDOW <batch> <owner> <open|stale> <until-text>
  HOLD <hold> <row> <batch> <landing_sha>          (one line per pending batch of an unreleased hold)
  IN_WINDOW <batch/owner/state,...|none>           (check only: every window the deploy lands in, open or stale)
  STALE <batch> <owner> <reason>                   (census only)
  FROM <sha|unknown> <ok|unknown>                  (check, declared window open: each --from and whether git read it)
  MATCHED <batch> <name> <changed path>            (check: a declared name the changed set touches; path last)
  UNRESOLVED <batch> <name>                        (check: a declared name that names nothing at <to>)
  DECISION <batch> <undeclared|named|clear|refused:<restart|build|dependency|rollback>[+...]|r8|stale>   (check)
Refusals go to stderr. A value the CALLER typed (an --in-window name) is never echoed, only its length (#987).
"""
import fnmatch
import json
import re
import subprocess
import sys
from datetime import datetime, timezone

SCHEMA = "deploy-windows/1"
# Every NON-MACHINE actor in ALERT_ACTORS (the deploy set plus the advisory pair). server/tests/unit/dt-deploy-actor-parity
# .test.ts fails unless this tuple equals that derivation (a window's owner need not be able to deploy).
# + the two ADVISORY actors (Langston gate B: PM Claude must be able to own a window; its canonical actor is pm-claude).
OWNERS = ("cc-a", "cc-b", "cc-c", "cc-infra", "codex-a", "codex-b", "codex-c", "codex-infra", "kyle", "langston", "coltrane",
          "pm-claude", "pm-codex")
CLOSE_REASONS = ("completed", "replaced", "abandoned", "superseded")
AMEND_FIELDS = ("end", "until_event", "expected_by", "review_by", "disturbs", "detail", "restarts", "code", "contains")
DECLARED = ("restarts", "code", "contains")
DAILY = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$")
MAX_INTERVALS = 64
MAX_NAMES = 64
PATH_GLOB = re.compile(r"^[\x21-\x7e]{1,256}$")
TABLE = re.compile(r"^[A-Za-z_][A-Za-z0-9_.]{0,127}$")
SETTING = re.compile(r"^([A-Za-z0-9_-]{1,64})\.([A-Za-z0-9_.-]{1,128})$")
R8_REF = re.compile(r"^[0-9]{17,20}$")
MIGRATIONS = "drizzle/migrations/"
SCHEMA_FILE = "shared/schema.ts"
ISO = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")
BATCH = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$")
SHA = re.compile(r"^[0-9a-f]{40}$")
FIELDS = {
    "open": ({"type", "batch", "owner", "opened_at", "review_by", "disturbs", "detail"},
             {"end", "until_event", "expected_by", "restarts", "code", "contains"}),
    "amend": ({"type", "batch", "at", "field", "value", "reason"}, set()),
    "close": ({"type", "batch", "at", "reason", "note"}, set()),
    "hold": ({"type", "hold", "row", "opened_at", "pending"}, set()),
    "release": ({"type", "hold", "at"}, set()),
}


class Refused(Exception):
    pass


def ts(value, where, name):
    if not isinstance(value, str) or not ISO.match(value):
        raise Refused("%s: %s is not a UTC time of the form YYYY-MM-DDTHH:MM:SSZ" % (where, name))
    try:
        return datetime.strptime(value, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    except ValueError:
        raise Refused("%s: %s is not a real date" % (where, name))


def text(value, where, name):
    if not isinstance(value, str) or not value.strip():
        raise Refused("%s: %s must be a non-empty string" % (where, name))
    if "\n" in value or "\r" in value:
        raise Refused("%s: %s must be one line" % (where, name))
    return value


def batch_id(value, where, name="batch"):
    if not isinstance(value, str) or not BATCH.match(value):
        raise Refused("%s: %s is not a batch id (letters, digits, . _ -, 2-64 chars)" % (where, name))
    return value


def full_sha(value, where, name):
    if not isinstance(value, str) or not SHA.match(value):
        raise Refused("%s: %s is not a full 40-char sha" % (where, name))
    return value


def span(value, where, name):
    """("pending", text) | ("intervals", [(from, to, (start_min, end_min) | None), ...])."""
    if isinstance(value, str):
        if not value.startswith("pending: ") or not value[len("pending: "):].strip():
            raise Refused("%s: %s must be \"pending: <the action that starts protection>\" or a list of intervals"
                          % (where, name))
        return ("pending", text(value, where, name))
    if not isinstance(value, list) or not value:
        raise Refused("%s: %s must be \"pending: ...\" or a non-empty list of intervals" % (where, name))
    if len(value) > MAX_INTERVALS:
        raise Refused("%s: %s has more than %d intervals" % (where, name, MAX_INTERVALS))
    out = []
    for i, iv in enumerate(value):
        at = "%s[%d]" % (name, i)
        if not isinstance(iv, dict) or set(iv) not in ({"from", "to"}, {"daily", "from", "to"}):
            raise Refused("%s: %s must be exactly {from, to} or {daily, from, to}" % (where, at))
        f, t = ts(iv["from"], where, at + ".from"), ts(iv["to"], where, at + ".to")
        if not f < t:
            raise Refused("%s: %s.from must be before its .to" % (where, at))
        d = None
        if "daily" in iv:
            m = DAILY.match(iv["daily"]) if isinstance(iv["daily"], str) else None
            if not m:
                raise Refused("%s: %s.daily must be HH:MM-HH:MM (UTC)" % (where, at))
            d = (int(m.group(1)) * 60 + int(m.group(2)), int(m.group(3)) * 60 + int(m.group(4)))
            if d[0] == d[1]:
                raise Refused("%s: %s.daily starts and ends at the same minute" % (where, at))
        out.append((f, t, d))
    return ("intervals", out)


def dep_name(value, where, name):
    if not isinstance(value, str) or ":" not in value:
        raise Refused("%s: %s must be path:<glob>, table:<name> or setting:<module>.<constant>" % (where, name))
    kind, rest = value.split(":", 1)
    ok = {"path": PATH_GLOB.match(rest), "table": TABLE.match(rest), "setting": SETTING.match(rest)}.get(kind)
    if not ok:
        raise Refused("%s: %s must be path:<glob without spaces>, table:<name> or setting:<module>.<constant>"
                      % (where, name))
    return value


def restarts_term(value, where):
    if value == "any":
        return ("any", None)
    if not isinstance(value, dict) or set(value) != {"one_process"}:
        raise Refused("%s: restarts must be \"any\" or {\"one_process\": SPAN}" % where)
    return ("one_process", span(value["one_process"], where, "restarts.one_process"))


def code_term(value, where):
    if value == "any":
        return ("any", None, None)
    if isinstance(value, dict) and set(value) == {"fixed", "depends"}:
        deps = value["depends"]
        if not isinstance(deps, list) or not deps:
            raise Refused("%s: code.fixed needs a non-empty depends list - a fixed code term that names nothing "
                          "can never be checked" % where)
        if len(deps) > MAX_NAMES:
            raise Refused("%s: code.depends has more than %d names" % (where, MAX_NAMES))
        names = [dep_name(d, where, "code.depends[%d]" % i) for i, d in enumerate(deps)]
        if len(set(names)) != len(names):
            raise Refused("%s: code.depends names the same thing twice" % where)
        return ("fixed", span(value["fixed"], where, "code.fixed"), names)
    if isinstance(value, dict) and set(value) == {"one_build", "during"}:
        return ("one_build", span(value["during"], where, "code.during"), full_sha(value["one_build"], where,
                                                                                   "code.one_build"))
    raise Refused("%s: code must be \"any\", {\"fixed\": SPAN, \"depends\": [...]} or "
                  "{\"one_build\": <sha>, \"during\": SPAN}" % where)


def started(term_span):
    return term_span is not None and term_span[0] == "intervals"


def term_span(w, f):
    """The SPAN a declared term carries, or None (any / absent)."""
    t = w.get(f)
    if t is None or t[0] == "any":
        return None
    return t[1]


def in_force(sp, now):
    if not started(sp):
        return False
    tod = now.hour * 60 + now.minute
    for f, t, d in sp[1]:
        if not f <= now < t:
            continue
        if d is None:
            return True
        s, e = d
        if (s <= tod < e) if s < e else (tod >= s or tod < e):
            return True
    return False


def parse(src):
    """The register as {batch: window} for every window still open, plus the unreleased holds. Raises Refused."""
    lines = src.split("\n")
    if not lines or lines[0].strip() == "":
        raise Refused("line 1: the header {\"schema\":\"%s\"} is missing - an empty or truncated register is refused" % SCHEMA)
    try:
        head = json.loads(lines[0])
    except ValueError:
        raise Refused("line 1: the header is not JSON")
    if head != {"schema": SCHEMA}:
        raise Refused("line 1: the header must be exactly {\"schema\":\"%s\"}" % SCHEMA)
    windows, holds = {}, {}
    for n, raw in enumerate(lines[1:], start=2):
        if raw.strip() == "":
            continue
        where = "line %d" % n
        try:
            rec = json.loads(raw)
        except ValueError:
            raise Refused("%s: not JSON" % where)
        if not isinstance(rec, dict):
            raise Refused("%s: not a JSON object" % where)
        kind = rec.get("type")
        if kind not in FIELDS:
            raise Refused("%s: unknown type (open, amend, close, hold, release)" % where)
        need, optional = FIELDS[kind]
        missing = sorted(need - set(rec))
        if missing:
            raise Refused("%s: %s is missing %s" % (where, kind, ", ".join(missing)))
        extra = sorted(set(rec) - need - optional)
        if extra:
            raise Refused("%s: %s has unknown field %s" % (where, kind, ", ".join(extra)))
        if kind == "open":
            b = batch_id(rec["batch"], where)
            if b in windows:
                raise Refused("%s: %s already has an open window - amend it, or close it first" % (where, b))
            if rec["owner"] not in OWNERS:
                raise Refused("%s: owner is not a canonical actor (%s)" % (where, " | ".join(OWNERS)))
            w = {"batch": b, "owner": rec["owner"], "opened_at": ts(rec["opened_at"], where, "opened_at"),
                 "review_by": ts(rec["review_by"], where, "review_by"),
                 "disturbs": text(rec["disturbs"], where, "disturbs"), "detail": text(rec["detail"], where, "detail"),
                 "end": None, "until_event": None, "expected_by": None,
                 "restarts": None, "code": None, "contains": None, "line": n}
            has_end, has_event = "end" in rec, ("until_event" in rec or "expected_by" in rec)
            if has_end == has_event:
                raise Refused("%s: an open window has EITHER end OR until_event + expected_by" % where)
            if has_end:
                w["end"] = ts(rec["end"], where, "end")
            else:
                if "until_event" not in rec or "expected_by" not in rec:
                    raise Refused("%s: an event window needs both until_event and expected_by" % where)
                w["until_event"] = text(rec["until_event"], where, "until_event")
                w["expected_by"] = ts(rec["expected_by"], where, "expected_by")
            if "restarts" in rec:
                w["restarts"] = restarts_term(rec["restarts"], where)
            if "code" in rec:
                w["code"] = code_term(rec["code"], where)
            if "contains" in rec:
                w["contains"] = full_sha(rec["contains"], where, "contains")
            windows[b] = w
        elif kind == "amend":
            b = batch_id(rec["batch"], where)
            ts(rec["at"], where, "at")
            text(rec["reason"], where, "reason")
            if b not in windows:
                raise Refused("%s: amend names %s, which has no open window" % (where, b))
            f = rec["field"]
            if f not in AMEND_FIELDS:
                raise Refused("%s: amend field must be one of %s" % (where, ", ".join(AMEND_FIELDS)))
            w = windows[b]
            if f == "restarts":
                v = restarts_term(rec["value"], where)
            elif f == "code":
                v = code_term(rec["value"], where)
            elif f == "contains":
                v = full_sha(rec["value"], where, "value")
            elif f in ("end", "review_by", "expected_by"):
                v = ts(rec["value"], where, "value")
            else:
                v = text(rec["value"], where, "value")
            # ONE-WAY (Langston C-4/J-A): a term whose protection has started can never go back to "pending". If it
            # could, an owner could re-open a span that already protected and make a deploy that was held - or one
            # that went through on R8 - read later as if nothing had been in force. Dropping the term to "any" stays
            # possible: that is a deliberate act, written into this append-only file with its reason.
            if f in ("restarts", "code") and started(term_span(w, f)) and v[0] != "any" and not started(v[1]):
                raise Refused("%s: %s's %s protection has started - it cannot be amended back to pending" % (where, b, f))
            if f == "end" and w["until_event"] is not None:
                raise Refused("%s: %s is an event window - amend until_event or expected_by, not end" % (where, b))
            if f in ("until_event", "expected_by") and w["end"] is not None:
                raise Refused("%s: %s is a timed window - amend end, not %s" % (where, b, f))
            w[f] = v
            if f in DECLARED:
                w["line"] = n    # a half-declared window is reported at the row that last declared a term (nit)
        elif kind == "close":
            b = batch_id(rec["batch"], where)
            ts(rec["at"], where, "at")
            if rec["reason"] not in CLOSE_REASONS:
                raise Refused("%s: close reason must be one of %s" % (where, ", ".join(CLOSE_REASONS)))
            if not isinstance(rec["note"], str) or "\n" in rec["note"]:
                raise Refused("%s: note must be a one-line string" % where)
            if b not in windows:
                raise Refused("%s: close names %s, which has no open window" % (where, b))
            del windows[b]
        elif kind == "hold":
            h = batch_id(rec["hold"], where, "hold")
            if h in holds:
                raise Refused("%s: hold %s is already open" % (where, h))
            text(rec["row"], where, "row")
            ts(rec["opened_at"], where, "opened_at")
            if not isinstance(rec["pending"], list):
                raise Refused("%s: pending must be a list" % where)
            pend = []
            for i, item in enumerate(rec["pending"]):
                if not isinstance(item, dict) or set(item) != {"batch", "landing_sha"}:
                    raise Refused("%s: pending[%d] must be exactly {batch, landing_sha}" % (where, i))
                pb = batch_id(item["batch"], where, "pending[%d].batch" % i)
                if not isinstance(item["landing_sha"], str) or not SHA.match(item["landing_sha"]):
                    raise Refused("%s: pending[%d].landing_sha is not a full 40-char sha" % (where, i))
                pend.append((pb, item["landing_sha"]))
            holds[h] = {"hold": h, "row": rec["row"], "pending": pend}
        elif kind == "release":
            h = batch_id(rec["hold"], where, "hold")
            ts(rec["at"], where, "at")
            if h not in holds:
                raise Refused("%s: release names %s, which is not an open hold" % (where, h))
            del holds[h]
    for b in sorted(windows):
        w = windows[b]
        has = [f for f in DECLARED if w[f] is not None]
        if has and (w["restarts"] is None or w["code"] is None):
            raise Refused("line %d: %s is declared (%s) but lacks %s - a declared window needs both restarts and code"
                          % (w["line"], b, ", ".join(has), " and ".join(f for f in ("restarts", "code") if w[f] is None)))
    return windows, holds


def declared(w):
    return w["restarts"] is not None


class Git(object):
    """The changed set and name resolution, read from the deploy clone. Every failure becomes UNKNOWN or a refusal
    of the call - never an empty answer read as 'nothing changed'."""

    def __init__(self, repo, to, froms):
        self.repo, self.to, self.froms = repo, to, froms
        self._tree = None
        # One read per path per check (Langston Step 4, fold 1): resolution reads every migration and schema.ts once
        # PER NAME, inside the deploy lock, so uncached it was ~53 s at 64 names on a 437-migration corpus. The refs
        # are fixed for the life of this object, so a path's text cannot change between reads.
        self._text = {}

    def run(self, *args):
        r = subprocess.run(["git", "-C", self.repo] + list(args), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        return r.returncode, r.stdout

    def has_commit(self, sha):
        return self.run("cat-file", "-e", sha + "^{commit}")[0] == 0

    def changed(self, out):
        """(set of paths, unknown?)"""
        paths, unknown = set(), False
        for f in self.froms:
            ok = f != "unknown" and self.has_commit(f)
            if ok:
                rc, raw = self.run("diff", "--name-only", "--no-renames", "-z", f, self.to)
                ok = rc == 0
                if ok:
                    paths.update(x for x in raw.decode("utf-8", "replace").split("\0") if x)
            out.write("FROM %s %s\n" % (f, "ok" if ok else "unknown"))
            unknown = unknown or not ok
        return paths, unknown

    def tree(self):
        if self._tree is None:
            rc, raw = self.run("ls-tree", "-r", "-z", "--name-only", self.to)
            if rc != 0:
                raise Refused("cannot list the tree of --to in --repo")
            self._tree = [x for x in raw.decode("utf-8", "replace").split("\0") if x]
        return self._tree

    def text_at(self, path):
        if path not in self._text:
            self._text[path] = None
            for ref in [self.to] + [f for f in self.froms if f != "unknown"]:
                rc, raw = self.run("show", "%s:%s" % (ref, path))
                if rc == 0:
                    self._text[path] = raw.decode("utf-8", "replace")
                    break
        return self._text[path]

    def is_ancestor(self, sha):
        """True | False | None (git cannot answer: the sha is not an object here)."""
        if not self.has_commit(sha):
            return None
        rc = self.run("merge-base", "--is-ancestor", sha, self.to)[0]
        return True if rc == 0 else False if rc == 1 else None


def words(name):
    kind, rest = name.split(":", 1)
    if kind == "table":
        return [rest]
    m = SETTING.match(rest)
    return [m.group(1), m.group(2)]


def mentions(text_, ws):
    return all(re.search(r"(?<![A-Za-z0-9_])%s(?![A-Za-z0-9_])" % re.escape(x), text_) for x in ws)


def glob_hit(glob, path):
    # fnmatchcase: case-sensitive like git; "*" matches across "/" (stated in the header and the form).
    return fnmatch.fnmatchcase(path, glob)


def state(w, now):
    """('open'|'stale', reason) - stale is non-blocking (J3)."""
    if now > w["review_by"]:
        return "stale", "past its review_by %s" % w["review_by"].strftime("%Y-%m-%dT%H:%M:%SZ")
    if w["end"] is not None and now > w["end"]:
        return "stale", "past its end %s with no close entry" % w["end"].strftime("%Y-%m-%dT%H:%M:%SZ")
    if w["expected_by"] is not None and now > w["expected_by"]:
        return "stale", "past its expected_by %s with no close entry" % w["expected_by"].strftime("%Y-%m-%dT%H:%M:%SZ")
    return "open", ""


def until_text(w):
    if w["end"] is not None:
        return "until " + w["end"].strftime("%Y-%m-%dT%H:%M:%SZ")
    return "until %s (expected by %s)" % (w["until_event"], w["expected_by"].strftime("%Y-%m-%dT%H:%M:%SZ"))


# OBJ-8 / C-10: the two refusal sentences, asserted verbatim by scripts/test-obs-windows.py.
UNNAMED_TEXT = ("WINDOWS REFUSED: a deploy now lands inside %d open window(s) that must be named (undeclared, or "
                "declared with a name or a contains sha that resolves to nothing). Legacy windows: before protection "
                "starts, name every open window and go. Name them: --in-window %s\n")
HELD_TEXT = ("WINDOWS REFUSED: %d declared window(s) have protection in force and hold this deploy (%s). Declared "
             "windows: once protection has started, follow the declared hold; only R8 passes. R8 is a live break, "
             "money or data at risk, or security, by way of PM; naming the window does not pass it.\n")


def main(argv, stdin, out, err):
    if not argv or argv[0] not in ("check", "census"):
        err.write("usage: dt-obs-windows check|census [--now <UTC>] [--in-window <batch,...>] [--repo <dir> --to <sha> "
                  "--from <sha|unknown> ...] [--r8 <PM message id>] < register\n")
        return 2
    mode, rest = argv[0], argv[1:]
    now, names, seen = datetime.now(timezone.utc), None, set()
    repo, to, froms, r8 = None, None, [], None
    while rest:
        flag = rest[0]
        # --from is the ONE repeatable flag (one per build that may be serving; Langston C-12).
        if (flag not in ("--now", "--in-window", "--repo", "--to", "--from", "--r8") or len(rest) < 2
                or (flag in seen and flag != "--from")):
            err.write("dt-obs-windows: REFUSED - bad or repeated argument (%d chars, not echoed)\n" % len(flag))
            return 2
        seen.add(flag)
        if flag in ("--repo", "--to", "--from", "--r8") and mode != "check":
            err.write("dt-obs-windows: REFUSED - %s belongs to check only\n" % flag)
            return 2
        if flag == "--now":
            try:
                now = ts(rest[1], "--now", "value")
            except Refused as e:
                err.write("dt-obs-windows: REFUSED - %s\n" % e)
                return 2
        elif flag == "--in-window":
            if mode != "check":
                err.write("dt-obs-windows: REFUSED - --in-window belongs to check only\n")
                return 2
            names = [x for x in rest[1].split(",")]
        elif flag == "--repo":
            repo = rest[1]
        elif flag == "--to":
            if not SHA.match(rest[1]):
                err.write("dt-obs-windows: REFUSED - --to is not a full 40-char sha\n")
                return 2
            to = rest[1]
        elif flag == "--from":
            if rest[1] != "unknown" and not SHA.match(rest[1]):
                err.write("dt-obs-windows: REFUSED - --from is not a full 40-char sha or 'unknown'\n")
                return 2
            froms.append(rest[1])
        elif flag == "--r8":
            if not R8_REF.match(rest[1]):
                err.write("dt-obs-windows: REFUSED - --r8 takes the PM Discord message id (17-20 digits; %d chars, "
                          "not echoed)\n" % len(rest[1]))
                return 2
            r8 = rest[1]
        rest = rest[2:]
    try:
        windows, holds = parse(stdin.read())
    except Refused as e:
        err.write("REGISTER REFUSED: %s\n" % e)
        return 4
    states = {b: state(w, now) for b, w in windows.items()}
    for b in sorted(windows):
        w = windows[b]
        out.write("WINDOW %s %s %s %s\n" % (b, w["owner"], states[b][0], until_text(w)))
    for h in sorted(holds):
        for pb, sha in holds[h]["pending"]:
            out.write("HOLD %s %s %s %s\n" % (h, holds[h]["row"].replace(" ", "_"), pb, sha))
    if mode == "census":
        for b in sorted(windows):
            if states[b][0] == "stale":
                out.write("STALE %s %s %s\n" % (b, windows[b]["owner"], states[b][1]))
        return 0
    named = set()
    if names is not None:
        for nm in names:
            if nm not in windows:
                err.write("WINDOWS REFUSED: --in-window names something that is not an open window "
                          "(%d chars, not echoed). Open now: %s\n" % (len(nm), ", ".join(sorted(windows)) or "none"))
                return 7
            if nm in named:
                err.write("WINDOWS REFUSED: --in-window names the same window twice\n")
                return 7
            named.add(nm)
    decl = [b for b in sorted(windows) if states[b][0] == "open" and declared(windows[b])]
    needs_name, refused = set(), {}
    if decl:
        if repo is None or to is None or not froms:
            err.write("dt-obs-windows: REFUSED - a declared window is open (%s), so check needs --repo, --to and at "
                      "least one --from. The caller is probably older than this tool: install dt-deploy and "
                      "dt-obs-windows from the same sha.\n" % ",".join(decl))
            return 2
        g = Git(repo, to, froms)
        if not g.has_commit(to):
            err.write("dt-obs-windows: REFUSED - --to is not a commit in --repo\n")
            return 2
        changed, unknown = g.changed(out)
        try:
            tree = g.tree()
        except Refused as e:
            err.write("dt-obs-windows: REFUSED - %s\n" % e)
            return 2
        mig_changed = sorted(p for p in changed if p.startswith(MIGRATIONS) and p.endswith(".sql"))
        mig_text = dict((p, g.text_at(p) or "") for p in mig_changed)
        corpus = None
        for b in decl:
            w, why = windows[b], []
            if w["restarts"][0] == "one_process" and in_force(w["restarts"][1], now):
                why.append("restart")
            kind, sp, extra = w["code"]
            if kind == "one_build" and in_force(sp, now) and to != extra:
                why.append("build")
            if kind == "fixed":
                hit = False
                for nm in extra:
                    k, rest_ = nm.split(":", 1)
                    if k == "path":
                        resolves = any(glob_hit(rest_, p) for p in tree)
                        touched = sorted(p for p in changed if glob_hit(rest_, p))
                    else:
                        if corpus is None:
                            corpus = [p for p in tree if (p.startswith(MIGRATIONS) and p.endswith(".sql"))
                                      or p == SCHEMA_FILE]
                        ws = words(nm)
                        resolves = any(mentions(g.text_at(p) or "", ws) for p in corpus)
                        touched = [p for p in mig_changed if mentions(mig_text[p], ws)]
                    for p in touched:
                        out.write("MATCHED %s %s %s\n" % (b, nm, p))
                    if unknown:
                        out.write("MATCHED %s %s (the changed set is UNKNOWN)\n" % (b, nm))
                    hit = hit or bool(touched) or unknown
                    if not resolves:
                        out.write("UNRESOLVED %s %s\n" % (b, nm))
                        needs_name.add(b)
                if hit and in_force(sp, now):
                    why.append("dependency")
            if w["contains"] is not None:
                a = g.is_ancestor(w["contains"])
                if a is False:
                    why.append("rollback")
                elif a is None:
                    out.write("UNRESOLVED %s contains:%s\n" % (b, w["contains"]))
                    needs_name.add(b)
            if why:
                refused[b] = why
    for b in sorted(windows):
        w = windows[b]
        if states[b][0] == "stale":
            d = "stale"
        elif b in refused:
            d = "r8" if r8 else "refused:" + "+".join(refused[b])
        elif not declared(w) and b not in named:
            d = "undeclared"
        elif b in named:
            d = "named"
        elif b in needs_name:
            d = "unnamed"
        else:
            d = "clear"
        out.write("DECISION %s %s\n" % (b, d))
    held = [b for b in sorted(refused) if not r8]
    if held:
        for b in held:
            w = windows[b]
            err.write("WINDOWS REFUSED: %s's declared protection holds this deploy: %s (owner %s, %s; disturbs: %s)\n"
                      % (b, "+".join(refused[b]), w["owner"], until_text(w), w["disturbs"]))
        err.write(HELD_TEXT % (len(held), ",".join(held)))
        return 9
    unnamed = [b for b in sorted(windows) if states[b][0] == "open" and b not in named
               and (not declared(windows[b]) or b in needs_name)]
    if unnamed:
        for b in unnamed:
            w = windows[b]
            err.write("WINDOWS REFUSED: %s is in an open observation window (owner %s, %s; disturbs: %s; detail: %s)\n"
                      % (b, w["owner"], until_text(w), w["disturbs"], w["detail"]))
        err.write(UNNAMED_TEXT % (len(unnamed), ",".join(unnamed)))
        return 5
    landed = ["%s/%s/%s" % (b, windows[b]["owner"], states[b][0]) for b in sorted(windows)]
    out.write("IN_WINDOW %s\n" % (",".join(landed) if landed else "none"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:], sys.stdin, sys.stdout, sys.stderr))
