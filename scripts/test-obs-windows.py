#!/usr/bin/env python3
"""Tests for scripts/obs-windows.py (B-DEPLOY-WINDOW-GUARD P12 (i)). Run: python3 scripts/test-obs-windows.py

EXPECTED OUTCOMES ARE STATED IN THE TABLES BEFORE THE RUN (#744 rider). Every refusal is matched by a SUBSTRING of
its rule text, so a case that is refused for the WRONG reason fails. Exit 0 = every case passed; anything else = do
not ship. The mutation run (--mutate) removes each refusal in turn and requires the suite to FAIL for each one -
judged by exit code, never by grepping for FAIL (a crash prints no FAIL line and would read as "survived").
"""
import importlib.util
import io
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "obs-windows.py")


def load(path):
    spec = importlib.util.spec_from_file_location("obs_windows", path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


H = '{"schema":"deploy-windows/1"}'
SHA = "a" * 40


def j(**kw):
    return json.dumps(kw)


OPEN_T = j(type="open", batch="B-X", owner="cc-b", opened_at="2026-11-13T00:00:00Z", end="2026-11-20T00:00:00Z",
           review_by="2026-11-21T00:00:00Z", disturbs="the US session read", detail="B_X_PROGRESS_REPORT.md")
OPEN_E = j(type="open", batch="B-Y", owner="cc-a", opened_at="2026-11-13T00:00:00Z", until_event="the 30th close",
           expected_by="2026-11-25T00:00:00Z", review_by="2026-11-26T00:00:00Z", disturbs="exit timing",
           detail="GOVERNANCE_EXCEPTIONS row 2026-11-13")
NOW = "2026-11-14T00:00:00Z"


def reg(*rows):
    return "\n".join((H,) + rows) + "\n"


# (label, register text, rule substring the refusal must carry) - each must exit 4
BAD = [
    ("empty file", "", "header"),
    ("truncated to nothing but a newline", "\n", "header"),
    ("header not JSON", "schema deploy-windows/1\n", "header is not JSON"),
    ("wrong schema", '{"schema":"deploy-windows/2"}\n', "header must be exactly"),
    ("a row is not JSON", reg("{oops"), "not JSON"),
    ("a row is not an object", reg("[1,2]"), "not a JSON object"),
    ("unknown type", reg(j(type="pause", batch="B-X")), "unknown type"),
    ("missing field", reg(j(type="open", batch="B-X", owner="cc-b", opened_at="2026-11-13T00:00:00Z",
                            end="2026-11-20T00:00:00Z", disturbs="x", detail="y")), "missing review_by"),
    ("unknown field", reg(json.dumps(dict(json.loads(OPEN_T), reviewby="2026-11-21T00:00:00Z"))), "unknown field"),
    ("unknown owner", reg(OPEN_T.replace('"cc-b"', '"claude-new"')), "not a canonical actor"),
    ("malformed time", reg(OPEN_T.replace("2026-11-20T00:00:00Z", "2026-11-20 00:00")), "is not a UTC time"),
    ("impossible date", reg(OPEN_T.replace("2026-11-20T00:00:00Z", "2026-02-30T00:00:00Z")), "not a real date"),
    ("bad batch id", reg(OPEN_T.replace('"B-X"', '"B X"')), "not a batch id"),
    ("duplicate open window", reg(OPEN_T, OPEN_T), "already has an open window"),
    ("both end and event", reg(json.dumps(dict(json.loads(OPEN_T), until_event="e", expected_by="2026-11-25T00:00:00Z"))),
     "EITHER end OR"),
    ("neither end nor event", reg(json.dumps({k: v for k, v in json.loads(OPEN_T).items() if k != "end"})), "EITHER end OR"),
    ("event with no expected_by", reg(json.dumps({k: v for k, v in json.loads(OPEN_E).items() if k != "expected_by"})),
     "needs both until_event and expected_by"),
    ("empty disturbs", reg(OPEN_T.replace("the US session read", " ")), "non-empty string"),
    ("close with no open", reg(j(type="close", batch="B-X", at=NOW, reason="completed", note="")), "has no open window"),
    ("close with unknown reason", reg(OPEN_T, j(type="close", batch="B-X", at=NOW, reason="done", note="")),
     "close reason must be one of"),
    ("amend with no open", reg(j(type="amend", batch="B-X", at=NOW, field="review_by", value=NOW, reason="r")),
     "has no open window"),
    ("amend unknown field", reg(OPEN_T, j(type="amend", batch="B-X", at=NOW, field="owner", value="cc-a", reason="r")),
     "amend field must be one of"),
    ("amend end on an event window", reg(OPEN_E, j(type="amend", batch="B-Y", at=NOW, field="end", value=NOW, reason="r")),
     "is an event window"),
    ("amend expected_by on a timed window", reg(OPEN_T, j(type="amend", batch="B-X", at=NOW, field="expected_by",
                                                          value=NOW, reason="r")), "is a timed window"),
    ("hold with a short sha", reg(j(type="hold", hold="H-1", row="r", opened_at=NOW,
                                    pending=[{"batch": "B-Z", "landing_sha": "abc"}])), "not a full 40-char sha"),
    ("hold pending wrong shape", reg(j(type="hold", hold="H-1", row="r", opened_at=NOW, pending=[{"batch": "B-Z"}])),
     "must be exactly {batch, landing_sha}"),
    ("release with no hold", reg(j(type="release", hold="H-1", at=NOW)), "not an open hold"),
    ("duplicate hold", reg(j(type="hold", hold="H-1", row="r", opened_at=NOW, pending=[]),
                           j(type="hold", hold="H-1", row="r", opened_at=NOW, pending=[])), "already open"),
]

# (label, register, argv after the mode, expected exit, substring expected on stdout or stderr)
CHECK = [
    ("no windows: proceeds, lands in none", reg(), ["check", "--now", NOW], 0, "IN_WINDOW none"),
    ("one open window, not named: refused", reg(OPEN_T), ["check", "--now", NOW], 5, "B-X is in an open observation window"),
    ("one open window, named: proceeds", reg(OPEN_T), ["check", "--now", NOW, "--in-window", "B-X"], 0,
     "IN_WINDOW B-X/cc-b/open"),
    ("two open, one named: refused, names the other", reg(OPEN_T, OPEN_E),
     ["check", "--now", NOW, "--in-window", "B-X"], 5, "B-Y is in an open observation window"),
    ("two open, both named: proceeds", reg(OPEN_T, OPEN_E), ["check", "--now", NOW, "--in-window", "B-X,B-Y"], 0,
     "IN_WINDOW B-X/cc-b/open,B-Y/cc-a/open"),
    ("a name that is not an open window: refused, not echoed", reg(OPEN_T),
     ["check", "--now", NOW, "--in-window", "B-X,SECRETNAME"], 7, "(10 chars, not echoed)"),
    ("the same name twice: refused", reg(OPEN_T), ["check", "--now", NOW, "--in-window", "B-X,B-X"], 7, "twice"),
    ("closed window: proceeds, lands in none", reg(OPEN_T, j(type="close", batch="B-X", at=NOW, reason="completed", note="")),
     ["check", "--now", NOW], 0, "IN_WINDOW none"),
    ("past review_by: stale, does NOT block, still landed in", reg(OPEN_T), ["check", "--now", "2026-11-22T00:00:00Z"], 0,
     "IN_WINDOW B-X/cc-b/stale"),
    ("past end, before review_by: stale", reg(OPEN_T), ["check", "--now", "2026-11-20T12:00:00Z"], 0, "B-X/cc-b/stale"),
    ("past review_by, before end: stale (review_by alone decides)",
     reg(OPEN_T.replace("2026-11-20T00:00:00Z", "2026-12-31T00:00:00Z").replace("2026-11-21T00:00:00Z", "2026-11-15T00:00:00Z")),
     ["check", "--now", "2026-11-16T00:00:00Z"], 0, "B-X/cc-b/stale"),
    ("event window past expected_by: stale", reg(OPEN_E), ["check", "--now", "2026-11-25T12:00:00Z"], 0, "B-Y/cc-a/stale"),
    ("amended review_by moves it back to open: refused", reg(OPEN_T, j(type="amend", batch="B-X", at=NOW,
     field="review_by", value="2026-12-30T00:00:00Z", reason="extended")), ["check", "--now", "2026-11-20T00:00:00Z"], 5,
     "B-X is in an open observation window"),
    ("hold pending is printed", reg(j(type="hold", hold="H-1", row="GE 2026-11-13", opened_at=NOW,
     pending=[{"batch": "B-Z", "landing_sha": SHA}])), ["check", "--now", NOW], 0, "HOLD H-1 GE_2026-11-13 B-Z " + SHA),
    ("released hold is not printed", reg(j(type="hold", hold="H-1", row="r", opened_at=NOW,
     pending=[{"batch": "B-Z", "landing_sha": SHA}]), j(type="release", hold="H-1", at=NOW)), ["check", "--now", NOW], 0,
     "IN_WINDOW none"),
    ("census lists the stale one", reg(OPEN_T, OPEN_E), ["census", "--now", "2026-11-20T12:00:00Z"], 0,
     "STALE B-X cc-b past its end"),
    ("census is silent on an open one", reg(OPEN_E), ["census", "--now", NOW], 0, "WINDOW B-Y cc-a open"),
    ("--in-window on census: refused", reg(), ["census", "--in-window", "B-X"], 2, "check only"),
    ("no mode: usage", reg(), [], 2, "usage"),
    ("malformed register on check: exit 4", "", ["check", "--now", NOW], 4, "REGISTER REFUSED"),
]
NOT_IN = [  # (label index into CHECK, substring that must be ABSENT from the combined output)
    ("census is silent on an open one", "STALE"),
    ("released hold is not printed", "HOLD"),
    ("a name that is not an open window: refused, not echoed", "SECRETNAME"),
]


def run(m, argv, text):
    out, err = io.StringIO(), io.StringIO()
    try:
        rc = m.main(argv, io.StringIO(text), out, err)
    except Exception as e:  # a crash is a failure, never a pass
        return -1, "", "CRASH %s: %s" % (type(e).__name__, e)
    return rc, out.getvalue(), err.getvalue()


def suite(path):
    m = load(path)
    fails = 0
    for label, text, rule in BAD:
        rc, o, e = run(m, ["check", "--now", NOW], text)
        if rc != 4 or rule not in e:
            fails += 1
            print("FAIL bad-shape %-40s rc=%s want 4, rule %r in %r" % (label, rc, rule, e.strip()[:160]))
    results = {}
    for label, text, argv, want, sub in CHECK:
        rc, o, e = run(m, argv, text)
        results[label] = o + e
        if rc != want or sub not in (o + e):
            fails += 1
            print("FAIL check     %-40s rc=%s want %s, %r in %r" % (label, rc, want, sub, (o + e).strip()[:200]))
    for label, absent in NOT_IN:
        if absent in results.get(label, absent):
            fails += 1
            print("FAIL absent    %-40s %r must not appear" % (label, absent))
    if tuple(m.OWNERS) != ("cc-a", "cc-b", "cc-c", "cc-infra", "codex-a", "codex-b", "codex-c", "codex-infra",
                           "kyle", "langston", "coltrane", "pm-claude", "pm-codex"):
        fails += 1
        print("FAIL owners tuple changed - the parity test in server/tests/unit is the authority; update both")
    dfails, dtotal = declared_suite(m)
    fails += dfails
    total = len(BAD) + len(CHECK) + len(NOT_IN) + 1 + dtotal
    print("obs-windows: %d cases, %d failures" % (total, fails))
    return 1 if fails else 0


# ════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# B-DEPLOY-WINDOW-DEPENDENCIES (#1249): declared windows. Expected outcomes are in the tables, written before the run.
# A throwaway git repository supplies real commits, so the changed set and name resolution run through real git.
# ════════════════════════════════════════════════════════════════════════════════════════════════════════════════
DNOW = "2026-12-30T15:00:00Z"            # inside every in-force span below
BEFORE, AFTER = "2026-12-29T00:00:00Z", "2027-01-10T00:00:00Z"
IV = [{"from": BEFORE, "to": AFTER}]     # an interval that is in force at DNOW
IV_PAST = [{"from": "2026-12-01T00:00:00Z", "to": "2026-12-02T00:00:00Z"}]
LIVE = {"2026-11-20T00:00:00Z": "2027-01-20T00:00:00Z", "2026-11-21T00:00:00Z": "2027-01-21T00:00:00Z"}


def live(row):
    """OPEN_T moved forward so it is open (not stale) at DNOW."""
    for a, b in LIVE.items():
        row = row.replace(a, b)
    return row


def dopen(batch="B-D", **terms):
    row = dict(type="open", batch=batch, owner="cc-b", opened_at="2026-12-28T00:00:00Z", end="2027-01-20T00:00:00Z",
               review_by="2027-01-21T00:00:00Z", disturbs="the read", detail="B_D_PRE_AUDIT.md")
    row.update(terms)
    return json.dumps(row)


def damend(field, value, batch="B-D"):
    return j(type="amend", batch=batch, at=DNOW, field=field, value=value, reason="r")


# (label, register rows, rule substring) - each must exit 4 (REGISTER REFUSED)
DBAD = [
    ("restarts not any/one_process", [dopen(restarts="sometimes", code="any")], "restarts must be"),
    ("restarts with an extra key", [dopen(restarts={"one_process": IV, "x": 1}, code="any")], "restarts must be"),
    ("code not one of three forms", [dopen(restarts="any", code="fixed")], "code must be"),
    ("fixed with empty depends", [dopen(restarts="any", code={"fixed": IV, "depends": []})], "non-empty depends"),
    ("fixed names the same thing twice", [dopen(restarts="any", code={"fixed": IV, "depends": ["table:t", "table:t"]})],
     "same thing twice"),
    ("unknown name kind", [dopen(restarts="any", code={"fixed": IV, "depends": ["service:dawntrader"]})], "path:<glob"),
    ("path glob with a space", [dopen(restarts="any", code={"fixed": IV, "depends": ["path:a b.ts"]})], "path:<glob"),
    ("setting without a dot", [dopen(restarts="any", code={"fixed": IV, "depends": ["setting:money_held"]})],
     "setting:<module>.<constant>"),
    ("one_build with a short sha", [dopen(restarts="any", code={"one_build": "abc", "during": IV})], "full 40-char sha"),
    ("contains with a short sha", [dopen(restarts="any", code="any", contains="abc")], "full 40-char sha"),
    ("pending with no text", [dopen(restarts={"one_process": "pending: "}, code="any")], "pending:"),
    ("span not pending and not a list", [dopen(restarts={"one_process": "soon"}, code="any")], "pending:"),
    ("empty interval list", [dopen(restarts={"one_process": []}, code="any")], "non-empty list"),
    ("65 intervals", [dopen(restarts={"one_process": IV * 65}, code="any")], "more than 64 intervals"),
    ("interval with a stray key", [dopen(restarts={"one_process": [{"from": BEFORE, "to": AFTER, "x": 1}]},
                                         code="any")], "exactly {from, to}"),
    ("interval from after to", [dopen(restarts={"one_process": [{"from": AFTER, "to": BEFORE}]}, code="any")],
     "before its .to"),
    ("daily malformed", [dopen(restarts={"one_process": [{"daily": "25:00-26:00", "from": BEFORE, "to": AFTER}]},
                               code="any")], "HH:MM-HH:MM"),
    ("daily same minute", [dopen(restarts={"one_process": [{"daily": "10:00-10:00", "from": BEFORE, "to": AFTER}]},
                                 code="any")], "same minute"),
    ("declared with restarts only", [dopen(restarts="any")], "needs both restarts and code"),
    ("declared with contains only", [dopen(contains=SHA)], "needs both restarts and code"),
    ("amend makes a half-declared window", [OPEN_T, damend("restarts", "any", batch="B-X")],
     "line 3: B-X is declared (restarts) but lacks code - a declared window needs both restarts and code"),
    ("amend started restarts back to pending",
     [dopen(restarts={"one_process": IV}, code="any"), damend("restarts", {"one_process": "pending: the deploy"})],
     "cannot be amended back to pending"),
    ("amend started code back to pending through another kind",
     [dopen(restarts="any", code={"fixed": IV, "depends": ["table:t"]}),
      damend("code", {"one_build": SHA, "during": "pending: the deploy"})], "cannot be amended back to pending"),
]
# Accepted shapes: (label, rows) - each must parse (census exit 0).
DOK = [
    ("a full declared row", [dopen(restarts={"one_process": "pending: this batch's deploy"},
                                   code={"fixed": IV, "depends": ["path:server/*.ts", "table:t", "setting:m.c"]},
                                   contains=SHA)]),
    ("amend pending to intervals", [dopen(restarts={"one_process": "pending: d"}, code="any"),
                                    damend("restarts", {"one_process": IV})]),
    ("amend started to any", [dopen(restarts={"one_process": IV}, code="any"), damend("restarts", "any")]),
    ("undeclared row amended to declared", [OPEN_T, damend("restarts", "any", batch="B-X"),
                                            damend("code", "any", batch="B-X")]),
]


def git_repo(d):
    """c0 base; c1 touches server/a.ts; c2 adds a migration naming tbl_x; c3 touches docs only. Returns the shas."""
    def g(*a):
        return subprocess.run(["git", "-C", d] + list(a), check=True, capture_output=True, text=True).stdout.strip()
    g("init", "-q")
    g("config", "user.email", "t@t")
    g("config", "user.name", "t")
    g("config", "core.autocrlf", "false")

    def write(path, body):
        full = os.path.join(d, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        open(full, "w", encoding="utf-8", newline="").write(body)
    write("server/a.ts", "a" + chr(10))
    write("server/b.ts", "b" + chr(10))
    write("docs/r.md", "r" + chr(10))
    write("drizzle/migrations/m1.sql", "insert into module_constants values ('money_held','refusal_alert_streak');" + chr(10))
    write("shared/schema.ts", "export const tbl_y = 1;" + chr(10))
    g("add", "-A")
    g("commit", "-q", "-m", "c0")
    shas = [g("rev-parse", "HEAD")]
    write("server/a.ts", "a2" + chr(10))
    g("commit", "-q", "-am", "c1")
    shas.append(g("rev-parse", "HEAD"))
    write("drizzle/migrations/m2.sql", "alter table tbl_x add column z int;" + chr(10))
    g("add", "-A")
    g("commit", "-q", "-m", "c2")
    shas.append(g("rev-parse", "HEAD"))
    write("docs/r.md", "r2" + chr(10))
    g("commit", "-q", "-am", "c3")
    shas.append(g("rev-parse", "HEAD"))
    return shas


def declared_suite(m):
    fails, total = 0, 0
    for label, rows, rule in DBAD:
        total += 1
        rc, o, e = run(m, ["census", "--now", DNOW], reg(*rows))
        if rc != 4 or rule not in e:
            fails += 1
            print("FAIL d-bad     %-44s rc=%s want 4, %r in %r" % (label, rc, rule, e.strip()[:200]))
    for label, rows in DOK:
        total += 1
        rc, o, e = run(m, ["census", "--now", DNOW], reg(*rows))
        if rc != 0:
            fails += 1
            print("FAIL d-ok      %-44s rc=%s %r" % (label, rc, e.strip()[:200]))
    with tempfile.TemporaryDirectory() as d:
        try:
            c0, c1, c2, c3 = git_repo(d)
        except Exception as ex:  # no git, no pass
            print("FAIL d-git     cannot build the fixture repository: %s" % ex)
            return fails + 1, total + 1

        # Langston Step 4 fold 1: a path is read once per check however many names ask for it.
        total += 1
        g = m.Git(d, c3, [c0])
        calls = []
        real = g.run
        g.run = lambda *a: (calls.append(a), real(*a))[1]
        first, again, other = g.text_at("shared/schema.ts"), g.text_at("shared/schema.ts"), g.text_at("server/a.ts")
        shows = [a for a in calls if a[0] == "show"]
        if first != again or "tbl_y" not in (first or "") or (other or "").strip() != "a2" or len(shows) != 2:
            fails += 1
            print("FAIL declared  text_at reads each path once (%d show calls, want 2)" % len(shows))

        def ck(*extra, **kw):
            a = ["check", "--now", kw.get("now", DNOW), "--repo", d, "--to", kw.get("to", c3)]
            for f in kw.get("frm", [c0]):
                a += ["--from", f]
            return a + list(extra)
        R8 = "1587228194493435935"
        # (label, rows, argv, want exit, [substrings that must appear], [substrings that must NOT appear])
        cases = [
            ("OBJ-4 restart in force refuses even named, empty changed set",
             [dopen(restarts={"one_process": IV}, code="any")], ck("--in-window", "B-D", frm=[c3]), 9,
             ["DECISION B-D refused:restart", "naming the window does not pass it"], []),
            ("restart pending: clear without naming", [dopen(restarts={"one_process": "pending: d"}, code="any")],
             ck(), 0, ["DECISION B-D clear", "IN_WINDOW B-D/cc-b/open"], ["refused"]),
            ("restart started but outside its interval: clear", [dopen(restarts={"one_process": IV_PAST}, code="any")],
             ck(), 0, ["DECISION B-D clear"], []),
            ("daily wrap 23:30-00:15 in force at 23:45", [dopen(restarts={"one_process": [
                {"daily": "23:30-00:15", "from": BEFORE, "to": AFTER}]}, code="any")],
             ck(now="2026-12-30T23:45:00Z"), 9, ["refused:restart"], []),
            ("daily wrap in force at 00:10", [dopen(restarts={"one_process": [
                {"daily": "23:30-00:15", "from": BEFORE, "to": AFTER}]}, code="any")],
             ck(now="2026-12-31T00:10:00Z"), 9, ["refused:restart"], []),
            ("daily wrap not in force at 12:00", [dopen(restarts={"one_process": [
                {"daily": "23:30-00:15", "from": BEFORE, "to": AFTER}]}, code="any")],
             ck(now="2026-12-31T12:00:00Z"), 0, ["DECISION B-D clear"], []),
            ("daily 14:28-21:17 is over at 21:17 exactly", [dopen(restarts={"one_process": [
                {"daily": "14:28-21:17", "from": BEFORE, "to": AFTER}]}, code="any")],
             ck(now="2026-12-30T21:17:00Z"), 0, ["DECISION B-D clear"], []),
            ("interval is over at its to exactly", [dopen(restarts={"one_process": [
                {"from": BEFORE, "to": DNOW}]}, code="any")], ck(), 0, ["DECISION B-D clear"], []),
            ("one_build in force, target is the build: clear", [dopen(restarts="any",
             code={"one_build": c3, "during": IV})], ck(), 0, ["DECISION B-D clear"], []),
            ("one_build in force, another target: refused", [dopen(restarts="any",
             code={"one_build": c2, "during": IV})], ck(), 9, ["refused:build"], []),
            ("fixed in force, path touched: refused, MATCHED printed", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/a.ts"]})], ck(), 9,
             ["MATCHED B-D path:server/a.ts server/a.ts", "refused:dependency"], []),
            ("fixed in force, glob * crosses /", [dopen(restarts="any", code={"fixed": IV, "depends": ["path:*a.ts"]})],
             ck(), 9, ["MATCHED B-D path:*a.ts server/a.ts"], []),
            ("fixed in force, untouched: clear without naming (J-D)", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/b.ts"]})], ck(), 0, ["DECISION B-D clear"], ["MATCHED"]),
            ("fixed pending, touched: clear, MATCHED still printed", [dopen(restarts="any",
             code={"fixed": "pending: d", "depends": ["path:server/a.ts"]})], ck(), 0,
             ["MATCHED B-D path:server/a.ts", "DECISION B-D clear"], []),
            ("fixed in force, table touched by a migration in range", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["table:tbl_x"]})], ck(), 9,
             ["MATCHED B-D table:tbl_x drizzle/migrations/m2.sql", "refused:dependency"], []),
            ("table resolves through shared/schema.ts, untouched: clear", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["table:tbl_y"]})], ck(), 0, ["DECISION B-D clear"], ["UNRESOLVED"]),
            ("setting resolves (both words, one file), untouched: clear", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["setting:money_held.refusal_alert_streak"]})], ck(), 0,
             ["DECISION B-D clear"], ["UNRESOLVED"]),
            ("setting with one word missing: UNRESOLVED, needs naming", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["setting:money_held.nope"]})], ck(), 5,
             ["UNRESOLVED B-D setting:money_held.nope", "DECISION B-D unnamed"], []),
            ("OBJ-5 a glob naming nothing: UNRESOLVED, needs naming", [dopen(restarts="any",
             code={"fixed": "pending: d", "depends": ["path:nowhere/*"]})], ck(), 5,
             ["UNRESOLVED B-D path:nowhere/*"], []),
            ("UNRESOLVED and named: proceeds", [dopen(restarts="any",
             code={"fixed": "pending: d", "depends": ["path:nowhere/*"]})], ck("--in-window", "B-D"), 0,
             ["DECISION B-D named"], []),
            ("unknown --from: in-force fixed refuses (UNKNOWN matches every name)", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/b.ts"]})], ck(frm=["unknown"]), 9,
             ["FROM unknown unknown", "the changed set is UNKNOWN", "refused:dependency"], []),
            ("unknown --from beside a good one still UNKNOWN", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/b.ts"]})], ck(frm=[c3, "unknown"]), 9,
             ["refused:dependency"], []),
            ("a --from git does not know is UNKNOWN", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/b.ts"]})], ck(frm=["b" * 40]), 9,
             ["FROM " + "b" * 40 + " unknown"], []),
            ("unknown --from, fixed pending: clear", [dopen(restarts="any",
             code={"fixed": "pending: d", "depends": ["path:server/b.ts"]})], ck(frm=["unknown"]), 0,
             ["DECISION B-D clear"], []),
            ("C-12 three --from: a change only one of them sees still matches", [dopen(restarts="any",
             code={"fixed": IV, "depends": ["path:server/a.ts"]})], ck(frm=[c3, c3, c0]), 9,
             ["MATCHED B-D path:server/a.ts server/a.ts"], []),
            ("contains, target has it: clear", [dopen(restarts="any", code="any", contains=c1)], ck(), 0,
             ["DECISION B-D clear"], []),
            ("contains, target lacks it: rollback refused", [dopen(restarts="any", code="any", contains=c3)],
             ck(to=c1), 9, ["refused:rollback"], []),
            ("C-19 contains a sha git cannot find: UNRESOLVED, needs naming, never refused",
             [dopen(restarts="any", code="any", contains="c" * 40)], ck(), 5,
             ["UNRESOLVED B-D contains:" + "c" * 40], ["refused"]),
            ("two terms both refuse: both named in the decision", [dopen(restarts={"one_process": IV},
             code={"fixed": IV, "depends": ["path:server/a.ts"]})], ck(), 9, ["refused:restart+dependency"], []),
            ("OBJ-7 R8 passes a declared refusal", [dopen(restarts={"one_process": IV}, code="any")],
             ck("--r8", R8), 0, ["DECISION B-D r8", "IN_WINDOW B-D/cc-b/open"], []),
            ("R8 does not name an undeclared window", [dopen(restarts={"one_process": IV}, code="any"), live(OPEN_T)],
             ck("--r8", R8), 5, ["DECISION B-X undeclared", "B-X is in an open observation window"], []),
            ("R8 id malformed: call refused, not echoed", [dopen(restarts="any", code="any")], ck("--r8", "12x"), 2,
             ["--r8 takes the PM Discord message id"], ["12x"]),
            ("C-13 declared window open, no --repo: exit 2, never 4", [dopen(restarts="any", code="any")],
             ["check", "--now", DNOW], 2, ["check needs --repo, --to and at least one --from"], ["REGISTER"]),
            ("no declared window: --repo etc. accepted and ignored, no git read", [live(OPEN_T)],
             ck("--in-window", "B-X"), 0, ["DECISION B-X named"], ["FROM "]),
            ("repeated --to refused", [dopen(restarts="any", code="any")], ck("--to", c3), 2, ["repeated"], []),
            ("--repo on census refused", [], ["census", "--repo", d], 2, ["belongs to check only"], []),
            ("C-14 bare census over a declared register: exit 0, same STALE", [dopen(restarts={"one_process": IV},
             code={"fixed": IV, "depends": ["path:nowhere/*"]}), OPEN_T], ["census", "--now", DNOW], 0,
             ["STALE B-X cc-b past its review_by", "WINDOW B-D cc-b open"], ["DECISION", "FROM"]),
            ("stale declared window: DECISION stale, no refusal", [dopen(restarts={"one_process": IV}, code="any",
             review_by="2026-12-29T12:00:00Z")], ck(), 0, ["DECISION B-D stale", "IN_WINDOW B-D/cc-b/stale"], []),
            ("OBJ-8 exit-5 sentence, verbatim", [live(OPEN_T)], ck(), 5, [m.UNNAMED_TEXT % (1, "B-X")], []),
            ("OBJ-8 exit-9 sentence, verbatim", [dopen(restarts={"one_process": IV}, code="any")], ck(), 9,
             [m.HELD_TEXT % (1, "B-D")], []),
        ]
        for label, rows, argv, want, present, absent in cases:
            total += 1
            rc, o, e = run(m, argv, reg(*rows))
            both = o + e
            bad = [x for x in present if x not in both] + [x for x in absent if x in both]
            if rc != want or bad:
                fails += 1
                print("FAIL declared  %-60s rc=%s want %s, missing/forbidden %r" % (label, rc, want, bad))
                print("    %r" % both.strip()[:400])
        # The deploy tool consumes complete, column-zero records from stdout.
        expected_records = ["DECISION B-X stale", "IN_WINDOW B-X/cc-b/stale"]
        for label, argv in [("unnamed", ck()), ("named", ck("--in-window", "B-X"))]:
            total += 1
            rc, stdout, stderr = run(m, argv, reg(OPEN_T))
            records = [line for line in stdout.splitlines() if line.startswith(("DECISION ", "IN_WINDOW "))]
            if rc != 0 or records != expected_records:
                fails += 1
                print(f"FAIL stale undeclared ({label}): rc={rc}, stdout={stdout!r}, stderr={stderr!r}")

    # The scope's two rule sentences are the contract (OBJ-8): the constants the code prints must carry them.
    total += 1
    if "Legacy windows: before protection starts, name every open window and go." not in m.UNNAMED_TEXT or \
            "Declared windows: once protection has started, follow the declared hold; only R8 passes." not in m.HELD_TEXT:
        fails += 1
        print("FAIL OBJ-8 text: a rule sentence changed - the scope's words are the contract")
    f2, t2 = v1_equivalence(m)
    return fails + f2, total + t2


# C-7 / OBJ-2: today's register through the parser before this batch and through this one. Both are read from git BY
# BLOB SHA, so the case cannot drift with the working tree; a missing object FAILS the case (never a skip).
V1_PARSER_BLOB = "8170cc9fe31447d3c867bd4b996f5d688a9b61b3"     # scripts/obs-windows.py before this batch
REGISTER_BLOB = "a8440eed1ad41fe463a688f2a8b0a54190351081"      # DEPLOY_WINDOWS.jsonl at 882d4c245: 21 open, all undeclared
EQ_NOW = "2026-12-28T22:00:00Z"
OLD_SENTENCE = ("WINDOWS REFUSED: a deploy now lands inside %d open window(s). Talk to the owner(s); if the deploy "
                "must go ahead, name EVERY open window: --in-window %s" + chr(10))


def v1_equivalence(m):
    def blob(sha):
        r = subprocess.run(["git", "-C", HERE, "cat-file", "blob", sha], capture_output=True)
        return r.stdout.decode("utf-8") if r.returncode == 0 else None
    old_src, register = blob(V1_PARSER_BLOB), blob(REGISTER_BLOB)
    if old_src is None or register is None:
        print("FAIL v1-equiv  a pinned blob is not in this clone (fetch full history) - not a skip")
        return 1, 1
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "obs-windows-v1.py")
        open(p, "w", encoding="utf-8").write(old_src)
        old = load(p)
    rc, o, e = run(old, ["census", "--now", EQ_NOW], register)
    batches = sorted(line.split()[1] for line in o.splitlines() if line.startswith("WINDOW ") and " open " in line)
    sets = [None, ",".join(batches)] + batches          # none named, all named, each alone
    fails = 0
    if len(batches) != 21:
        print("FAIL v1-equiv  the pinned register should hold 21 open windows, read %d" % len(batches))
        fails += 1
    keep = ("WINDOW ", "HOLD ", "IN_WINDOW ")
    for nm in sets:
        argv = ["check", "--now", EQ_NOW] + ([] if nm is None else ["--in-window", nm])
        r_old, r_new = run(old, argv, register), run(m, argv, register)
        so = [x for x in r_old[1].splitlines() if x.startswith(keep)]
        sn = [x for x in r_new[1].splitlines() if x.startswith(keep)]
        unnamed = [b for b in batches if nm is None or b not in nm.split(",")]
        eo = r_old[2].replace(OLD_SENTENCE % (len(unnamed), ",".join(unnamed)), "<SENTENCE>")
        en = r_new[2].replace(m.UNNAMED_TEXT % (len(unnamed), ",".join(unnamed)), "<SENTENCE>")
        decided = [x for x in r_new[1].splitlines() if x.startswith("DECISION ")]
        undeclared = [x for x in decided if x.endswith(" undeclared")]
        if (r_old[0] != r_new[0] or so != sn or eo != en or "FROM " in r_new[1]
                or len(undeclared) != len(unnamed)):
            fails += 1
            print("FAIL v1-equiv  --in-window %s: exit %s/%s, stdout same %s, stderr same %s, undeclared %d/%d"
                  % ("(none)" if nm is None else nm[:40], r_old[0], r_new[0], so == sn, eo == en,
                     len(undeclared), len(unnamed)))
    return fails, len(sets) + 1


# Each mutation removes ONE refusal. The suite must FAIL (exit non-zero) for every one of them.
MUTATIONS = [
    ("header check", 'if head != {"schema": SCHEMA}:', "if False:"),
    ("unknown type", "if kind not in FIELDS:", "if False:"),
    ("missing field", "        if missing:\n", "        if False:\n"),
    ("unknown field", "        if extra:\n", "        if False:\n"),
    ("duplicate open", "            if b in windows:\n", "            if False:\n"),
    ("owner check", 'if rec["owner"] not in OWNERS:', "if False:"),
    ("end-xor-event", "if has_end == has_event:", "if False:"),
    ("close with no open", '                raise Refused("%s: close names', '                pass  # '),
    ("close reason", 'if rec["reason"] not in CLOSE_REASONS:', "if False:"),
    ("amend field", "if f not in AMEND_FIELDS:", "if False:"),
    ("sha shape", 'or not SHA.match(item["landing_sha"]):', "or False:"),
    ("unnamed open window", "    if unnamed:\n", "    if False:\n"),
    ("name not an open window", "            if nm not in windows:\n", "            if False:\n"),
    ("stale on review_by", 'if now > w["review_by"]:', "if False:"),
    ("iso shape", "if not isinstance(value, str) or not ISO.match(value):", "if not isinstance(value, str):"),
    # B-DEPLOY-WINDOW-DEPENDENCIES: every new refusal and every refuse arm.
    ("restart arm", 'if w["restarts"][0] == "one_process" and in_force(w["restarts"][1], now):', "if False:"),
    ("build arm", 'if kind == "one_build" and in_force(sp, now) and to != extra:', "if False:"),
    ("dependency arm", "if hit and in_force(sp, now):", "if False:"),
    ("unknown matches every name", "hit = hit or bool(touched) or unknown", "hit = hit or bool(touched)"),
    ("rollback arm", "if a is False:", "if False:"),
    ("contains unresolved needs naming", "elif a is None:", "elif False:"),
    ("unresolved needs naming", "                    if not resolves:" + chr(10), "                    if False:" + chr(10)),
    ("held exits 9", "    if held:" + chr(10), "    if False:" + chr(10)),
    ("r8 passes", 'd = "r8" if r8 else "refused:"', 'd = "refused:"'),
    ("declared needs flags", "if repo is None or to is None or not froms:", "if False:"),
    ("one-way span", 'and v[0] != "any" and not started(v[1]):', "and False:"),
    ("half-declared window", 'if has and (w["restarts"] is None or w["code"] is None):', "if False:"),
    ("fixed empty depends", "if not isinstance(deps, list) or not deps:", "if not isinstance(deps, list):"),
    ("depends duplicate", "if len(set(names)) != len(names):", "if False:"),
    ("name kind", "    if not ok:" + chr(10), "    if False:" + chr(10)),
    ("interval order", "if not f < t:", "if False:"),
    ("daily shape", "            if not m:" + chr(10), "            if False:" + chr(10)),
    ("daily same minute", "if d[0] == d[1]:", "if False:"),
    ("interval cap", "if len(value) > MAX_INTERVALS:", "if False:"),
    ("daily wrap", "if (s <= tod < e) if s < e else (tod >= s or tod < e):", "if (s <= tod < e):"),
    ("interval end exclusive", "if not f <= now < t:", "if not f <= now <= t:"),
    ("daily end exclusive", "if (s <= tod < e) if s < e", "if (s <= tod <= e) if s < e"),
    ("from repeat exemption", 'or (flag in seen and flag != "--from")):', "or flag in seen):"),
    ("r8 id shape", "if not R8_REF.match(rest[1]):", "if False:"),
    ("no git work without a declared window", "    if decl:" + chr(10), "    if True:" + chr(10)),
    ("text_at uncached", "        if path not in self._text:" + chr(10), "        if True:" + chr(10)),
    ("half-declared names the open row", "                w[\"line\"] = n    # a half", "                pass    # a half"),
]



def mutate():
    src = open(SRC, encoding="utf-8").read()
    if suite(SRC) != 0:
        print("ABORT: the unmutated suite does not pass - mutation results would mean nothing")
        return 2
    survived = 0
    for label, a, b in MUTATIONS:
        if src.count(a) != 1:
            print("MUTATION NOT APPLIED %-28s (%d matches) - fix the mutation, not the code" % (label, src.count(a)))
            survived += 1
            continue
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "obs-windows.py")
            open(p, "w", encoding="utf-8").write(src.replace(a, b))
            r = subprocess.run([sys.executable, os.path.abspath(__file__), "--suite-only", p],
                               capture_output=True, text=True)
            killed = r.returncode != 0
            print("%-8s %s" % ("killed" if killed else "SURVIVED", label))
            survived += 0 if killed else 1
    print("mutations: %d, survived: %d" % (len(MUTATIONS), survived))
    return 1 if survived else 0


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--suite-only":
        sys.exit(suite(sys.argv[2]))
    if len(sys.argv) == 2 and sys.argv[1] == "--mutate":
        sys.exit(mutate())
    sys.exit(suite(SRC))
