#!/usr/bin/env python3
"""B-DEPLOY-WINDOW-GUARD P12 (iii) / pre-audit D-4 - the register check, run on dt-deploy's REAL bytes in a sandbox.

Usage (Linux, as any user; no staging path is touched):
    python3 scripts/test-dt-deploy-windows.py [--dt-deploy /usr/local/bin/dt-deploy] [--obs-windows <path>]
              [--expect-sha256 <hex>]

WHY A SANDBOX: cases (a) and (b) need an absent or broken register at the branch head, and fail-closed would then
refuse every session's deploy for the length of the test (pre-audit D-4, Langston-accepted). So this copies the given
dt-deploy, ASSERTS ITS sha256 AT RUN TIME (Langston's D-4 rider: not at copy time), swaps ONLY the marked CONSTANTS
block (paths, branch) for a throwaway tree, and runs it against a local bare "origin" whose branch head carries the
register in each state. A fake npm and pm2 sit first on PATH, so nothing real is built, migrated or restarted.

EXPECTED OUTCOMES ARE IN THE CASE TABLE, WRITTEN BEFORE THE RUN. A refusal case must ALSO leave the app clone's HEAD
where it was (proof it exited before `git reset --hard`) and write no notice line unless the case says so.
Exit 0 = every case as stated.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--dt-deploy", default=os.path.join(HERE, "dt-deploy.sh"))
ap.add_argument("--obs-windows", default=os.path.join(HERE, "obs-windows.py"))
ap.add_argument("--expect-sha256")
A = ap.parse_args()

data = open(A.dt_deploy, "rb").read()
digest = hashlib.sha256(data).hexdigest()
print("dt-deploy under test: %s sha256=%s (read now, at run time)" % (A.dt_deploy, digest))
if A.expect_sha256 and A.expect_sha256 != digest:
    sys.exit("ABORT: sha256 %s is not the expected %s - this is not the copy you meant to test" % (digest, A.expect_sha256))
src = data.decode("utf-8")
a, b = src.index("# ── CONSTANTS"), src.index("# ── END CONSTANTS ──")
T = tempfile.mkdtemp(prefix="dtd-win-")
PASS = FAIL = 0


def check(name, ok, detail=""):
    global PASS, FAIL
    if ok:
        PASS += 1
    else:
        FAIL += 1
        print("FAIL: %s\n      %s" % (name, str(detail)[-700:]))


def sh(*args, cwd=None):
    return subprocess.run(list(args), cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


GIT = ["git", "-c", "user.email=t@t", "-c", "user.name=t"]
work, bare, app = T + "/work", T + "/origin.git", T + "/app"
os.makedirs(work + "/1-system-manual")
sh("git", "init", "-q", "-b", "migration/aws-supabase", work)
open(work + "/.gitignore", "w").write("dist/\n")
H = '{"schema":"deploy-windows/1"}'


def win(batch, owner):
    return json.dumps({"type": "open", "batch": batch, "owner": owner, "opened_at": "2026-01-01T00:00:00Z",
                       "end": "2099-01-01T00:00:00Z", "review_by": "2099-01-02T00:00:00Z", "disturbs": "the read",
                       "detail": "a report"})


def commit(register_text, msg):
    p = work + "/1-system-manual/DEPLOY_WINDOWS.jsonl"
    if register_text is None:
        if os.path.exists(p):
            os.unlink(p)
    else:
        open(p, "w").write(register_text)
    open(work + "/f.txt", "a").write(msg + "\n")
    sh("git", "add", "-A", cwd=work)
    sh(*GIT, "commit", "-qm", msg, cwd=work)
    return sh("git", "rev-parse", "HEAD", cwd=work)


# B-ROLLBACK-EPOCH-FORWARD P6: every target carries a manifest, and the branch head an orphan list.
os.makedirs(work + "/drizzle/migrations")
os.makedirs(work + "/scripts")
MANIFEST_TEXT = "# manifest\n2026-01-01-a.sql\n  2026-01-02-b.sql  \n\n"
ORPHAN_TEXT = "# orphans\n2026-01-00-orphan.sql\n"
open(work + "/drizzle/migrations/MANIFEST.txt", "w").write(MANIFEST_TEXT)
open(work + "/scripts/dt-deploy-allowed-orphans.txt", "w").write(ORPHAN_TEXT)
BASE = commit(H + "\n", "base: an empty register")
sh("git", "clone", "-q", "--bare", work, bare)
sh("git", "clone", "-q", "-b", "migration/aws-supabase", bare, app)
fake = T + "/bin"
os.makedirs(fake)
open(fake + "/npm", "w").write("""#!/bin/sh
echo "npm $*" >> "%s/npm.log"
case "$*" in *system-alerts*) [ -z "$FAKE_NPM_SLEEP" ] || sleep "$FAKE_NPM_SLEEP" ;; esac
if [ "${FAKE_CUTOVER:-0}" = 1 ] && [ "$*" = "run build" ]; then
  mkdir -p dist
  git rev-parse HEAD > dist/BUILD_SHA
  exit 0
fi
exit ${FAKE_NPM_RC:-1}
""" % T)
# B-DEPLOY-WINDOW-DEPENDENCIES: with FAKE_PM2_OK=1 a restart "serves" the worktree's sha through the liveness fixture,
# so a case can run the whole chain to the record. jlist prints nothing (restart_time=unknown).
LIVE_FILE = T + "/liveness.json"
open(fake + "/pm2", "w").write("""#!/bin/sh
if [ "${FAKE_PM2_OK:-0}" = 1 ] && [ "$1" = restart ]; then
  printf '{"buildSha":"%%s","engineExpected":false}' "$(git rev-parse HEAD)" > "%s"
  exit 0
fi
[ "${FAKE_PM2_OK:-0}" = 1 ] && [ "$1" = jlist ] && exit 0
exit 1
""" % LIVE_FILE)
# O-3 read-site (Langston C-1..C-3): a logger stub ALWAYS first on PATH, so the sandbox never writes the host journal.
# It records its arguments; with FAKE_LOGGER_RC non-zero it also writes to stderr and fails, the case the fence covers.
open(fake + "/logger", "w").write("#!/bin/sh\nprintf '%%s\\n' \"$*\" >> %s/logger.log\n"
                                  "if [ \"${FAKE_LOGGER_RC:-0}\" != 0 ]; then echo 'logger: socket refused' >&2; exit \"$FAKE_LOGGER_RC\"; fi\n" % T)
# Tripwires: the retired 8c cutover gate called a database reader and a node identity proof. Neither may run now.
for f in ("dt-sql", "node"):
    open(fake + "/" + f, "w").write('#!/bin/sh\necho "%s called" >> "%s/guard.log"\nexit 1\n' % (f, T))
for f in ("npm", "pm2", "logger", "dt-sql", "node"):
    os.chmod(fake + "/" + f, 0o755)
# P6: the migration check's reader. OFF the PATH (the PATH dt-sql above is the 8c tripwire and must stay silent).
# Answers by query: the applied-migrations read names _migrations; the epoch read does not. Every call is logged.
DTSQL = T + "/dt-sql-fake"
open(DTSQL, "w").write("""#!/bin/sh
q=$(cat)
echo call >> "%s/dtsql.log"
if [ -n "$FAKE_DTSQL_BUSY" ]; then
  n=$(cat "%s/busy.n" 2>/dev/null || echo 0); n=$((n + 1)); echo "$n" > "%s/busy.n"
  if [ "$n" -le "$FAKE_DTSQL_BUSY" ]; then echo "dt-sql: busy" >&2; exit 5; fi
fi
if [ -n "$FAKE_DTSQL_RC" ]; then echo "dt-sql: fake failure $FAKE_DTSQL_RC" >&2; exit "$FAKE_DTSQL_RC"; fi
case "$q" in
  *_migrations*) printf '%%b\\n' "${FAKE_DTSQL_APPLIED:-L public.calibration_epoch_boundaries\\nM 2026-01-01-a.sql\\nM 2026-01-02-b.sql}" ;;
  *) printf '%%b\\n' "${FAKE_DTSQL_EPOCH-C}" ;;
esac
""" % (T, T, T))
os.chmod(DTSQL, 0o755)
obs = T + "/dt-obs-windows"
shutil.copyfile(A.obs_windows, obs)
os.chmod(obs, 0o755)
consts = {"APP_DIR": app, "LOCK_DIR": T + "/lock", "RECORD": T + "/record", "BRANCH": "origin/migration/aws-supabase",
          "REGISTER_PATH": "1-system-manual/DEPLOY_WINDOWS.jsonl", "OBS_WINDOWS": obs, "NOTICE": T + "/notice",
          "MINT_TIMEOUT_S": "1", "DT_SQL": DTSQL, "ORPHAN_LIST_PATH": "scripts/dt-deploy-allowed-orphans.txt",
          "DT_SQL_BUSY_WAIT_S": "0", "LIVENESS_URL": "file://" + LIVE_FILE}
shipped = [ln.split("=", 1)[0] for ln in src[a:b].splitlines() if "=" in ln and not ln.startswith("#")]
check("the harness sets exactly the shipped constants", set(shipped) == set(consts), shipped)
tested = T + "/dt-deploy"
open(tested, "w").write(src[:a] + "".join('%s="%s"\n' % kv for kv in consts.items()) + src[b:])
os.chmod(tested, 0o755)


def head():
    return sh("git", "rev-parse", "HEAD", cwd=app)


def notice_lines():
    try:
        return open(T + "/notice").read().splitlines()
    except FileNotFoundError:
        return []


def deploy(sha, *extra, npm_rc="1", npm_sleep="", logger_rc="0", gate_env=None):
    env = dict(os.environ, PATH=fake + ":" + os.environ["PATH"], FAKE_NPM_RC=npm_rc,
               FAKE_NPM_SLEEP=npm_sleep, FAKE_LOGGER_RC=logger_rc)
    if gate_env:
        env.update(gate_env)
    r = subprocess.run(["bash", tested, sha, "--by", "cc-infra"] + list(extra), capture_output=True, text=True, env=env,
                       timeout=120)
    return r.returncode, r.stdout + r.stderr


def push(register_text, msg):
    sha = commit(register_text, msg)
    sh("git", "push", "-q", bare, "migration/aws-supabase", cwd=work)
    return sha


def case(label, register_text, extra, want_rc, want_text, head_moves=False, notices=0, npm_rc="1", dirty=False,
         absent=None, env=None):
    sh("git", "reset", "-q", "--hard", BASE, cwd=app)
    for f in ("notice", "dtsql.log", "busy.n", "logger.log"):
        if os.path.exists(T + "/" + f):
            os.unlink(T + "/" + f)
    sha = push(register_text, label)
    if dirty:
        open(app + "/f.txt", "a").write("dirty\n")
    before = head()
    rc, out = deploy(sha, *extra, npm_rc=npm_rc, gate_env=env)
    if dirty:
        sh("git", "checkout", "-q", "--", "f.txt", cwd=app)
    moved = head() != before
    ok = rc == want_rc and want_text in out and moved == head_moves and len(notice_lines()) == notices \
        and (absent is None or absent not in out)
    check("%s: exit %d, '%s', HEAD %s, %d notice line(s)" % (label, want_rc, want_text,
          "moves" if head_moves else "unchanged", notices), ok,
          "rc=%s moved=%s notices=%s\n%s" % (rc, moved, notice_lines(), out))
    return out


# (a) register absent at the head
case("(a) register absent", None, [], 4, "does not exist at origin/migration/aws-supabase")
# (b) register malformed
case("(b) register malformed (no header)", win("B-X", "cc-b") + "\n", [], 4, "REGISTER REFUSED")
# (c) one open window, not named
case("(c) one open window, not named", H + "\n" + win("B-X", "cc-b") + "\n", [], 5, "B-X is in an open observation window")
# O-3 read-site: the refusal writes ONE journal line, and a failing logger changes neither the exit nor the output
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
if os.path.exists(T + "/logger.log"):
    os.unlink(T + "/logger.log")
sha = push(H + "\n" + win("B-X", "cc-b") + "\n", "O-3 journal line")
before = head()
rc_ok, out_ok = deploy(sha)
lines = open(T + "/logger.log").read().splitlines() if os.path.exists(T + "/logger.log") else []
check("O-3: an exit-5 refusal writes exactly one journal line, tag dt-deploy, priority user.warning, naming exit and register",
      rc_ok == 5 and len(lines) == 1 and lines[0].startswith("-t dt-deploy -p user.warning -- REFUSED exit=5 register_sha=" + sha)
      and "register_blob=" in lines[0]
      and "reason=this deploy would land inside an open observation window" in lines[0], "rc=%s lines=%s" % (rc_ok, lines))
_rc, out_ok = deploy(sha)      # again, so neither compared run is the one whose fetch printed the new commit
rc_bad, out_bad = deploy(sha, logger_rc="1")
stamp = re.compile(r"^\[[0-9T:.\-]+Z\] ", re.M)       # the progress lines carry a wall-clock stamp; nothing else may differ
check("O-3 fence: a FAILING logger leaves exit 5, HEAD unchanged, and the deployer's output byte-identical",
      rc_bad == 5 and head() == before and stamp.sub("", out_bad) == stamp.sub("", out_ok) and "socket refused" not in out_bad
      and out_bad.count("dt-deploy: REFUSED") == 1 and "  register_sha=" + sha in out_bad,
      "rc=%s\n--- with a working logger ---\n%s\n--- with a failing logger ---\n%s" % (rc_bad, out_ok, out_bad))
# (d) two open, one named
case("(d) two open, only one named", H + "\n" + win("B-X", "cc-b") + "\n" + win("B-Y", "cc-a") + "\n",
     ["--in-window", "B-X"], 5, "B-Y is in an open observation window")
# (e) C-1: the WORKTREE copy says no windows, the HEAD copy has one - HEAD wins
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
open(app + "/1-system-manual/DEPLOY_WINDOWS.jsonl", "w").write(H + "\n")      # the stale, previously-deployed copy
out = case("(e) worktree copy differs from HEAD's; HEAD's open window wins", H + "\n" + win("B-Z", "cc-c") + "\n", [], 5,
           "B-Z is in an open observation window")
check("(e) ... and the refusal names the register it read (C-2)", "register_sha=" in out and "register_blob=" in out, out)
# a name that is not an open window, and the --in-window refusal arms
out = case("an --in-window name that is not open, not echoed", H + "\n" + win("B-X", "cc-b") + "\n",
     ["--in-window", "B-X,TOPSECRET"], 5, "not echoed")
check("FINDING-1: a bad name gets ITS OWN reason, never 'would land inside an open window'",
      "names something that is not an open window" in out and "would land inside" not in out, out)
case("FINDING-1: a bad name with NO window open at all", H + "\n", ["--in-window", "B-TYPO"], 5,
     "names something that is not an open window", absent="would land inside")
rc, out = deploy(BASE, "--in-window=B-X")
check("the '=' form of --in-window is refused", rc == 1 and "SPACE-separated" in out, out)
# PASS through the check, then the dirty-tree refusal (exit 3): proves the check passed AND (C-13) no notice before it
case("no windows + a dirty tree: past the check, refused at the dirty tree, NO notice", H + "\n", [], 3,
     "worktree is DIRTY", dirty=True)
case("named window + a dirty tree: past the check, NO notice (C-13: after :219)", H + "\n" + win("B-X", "cc-b") + "\n",
     ["--in-window", "B-X"], 3, "worktree is DIRTY", dirty=True)
# C-12: the alert mint fails -> notice-only, the deploy goes on (and fails later at the fake build, after the reset)
out = case("named window, clean tree, mint fails: notice-only, the deploy proceeds", H + "\n" + win("B-X", "cc-b") + "\n",
           ["--in-window", "B-X"], 1, "IN-WINDOW ALERT NOT RAISED", head_moves=True, notices=1)
check("... the notice line says notice-only and names the window", notice_lines()
      and "window_notice=notice-only" in notice_lines()[0] and "in_window=B-X/cc-b/open" in notice_lines()[0], notice_lines())
# the mint succeeds -> alerted, with the per-attempt key
case("named window, mint succeeds: alerted", H + "\n" + win("B-X", "cc-b") + "\n", ["--in-window", "B-X"], 1,
     "alert: alerted", head_moves=True, notices=1, npm_rc="0")
log = open(T + "/npm.log").read() if os.path.exists(T + "/npm.log") else ""   # absent = no mint ran: a FAIL below, never a crash
check("the mint used category governance and the per-attempt key", "--category governance" in log
      and "--dedupe-key deploy-in-window:B-X:" in log, log[-600:])
# C-12: the NOTICE cannot be written -> exit 6, tree untouched
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
if os.path.exists(T + "/notice"):
    os.unlink(T + "/notice")
os.makedirs(T + "/notice")                                # a directory where the file must go: the append fails
sha = push(H + "\n" + win("B-X", "cc-b") + "\n", "notice unwritable")
before = head()
if os.path.exists(T + "/npm.log"):
    os.unlink(T + "/npm.log")
rc, out = deploy(sha, "--in-window", "B-X", npm_rc="0")
check("the notice cannot be appended -> exit 6, HEAD unchanged, the lock released",
      rc == 6 and head() == before and not os.path.exists(T + "/lock") and "cannot write the in-window notice" in out and "no alert was raised" in out,
      "rc=%s\n%s" % (rc, out))
check("C-18: ... and NO alert was minted on the exit-6 path (npm.log empty)",
      not os.path.exists(T + "/npm.log") or open(T + "/npm.log").read() == "",
      open(T + "/npm.log").read() if os.path.exists(T + "/npm.log") else "")
os.rmdir(T + "/notice")
# a stale window does not block, and is still landed in
stale = json.dumps({"type": "open", "batch": "B-OLD", "owner": "cc-b", "opened_at": "2020-01-01T00:00:00Z",
                    "end": "2020-01-02T00:00:00Z", "review_by": "2020-01-03T00:00:00Z", "disturbs": "x", "detail": "y"})
case("a STALE window does not block, prints STALE WINDOW, and is noticed", H + "\n" + stale + "\n", [], 1,
     "STALE WINDOW B-OLD", head_moves=True, notices=1, npm_rc="0")
# C-19: an OPEN window whose free text contains the word 'stale' is not labelled stale
ev = json.dumps({"type": "open", "batch": "B-OPEN", "owner": "cc-b", "opened_at": "2026-01-01T00:00:00Z",
                 "until_event": "the stale price fix lands", "expected_by": "2099-01-01T00:00:00Z",
                 "review_by": "2099-01-02T00:00:00Z", "disturbs": "x", "detail": "y"})
case("C-19: 'stale' in an open window's text does not print STALE WINDOW", H + "\n" + ev + "\n", ["--in-window", "B-OPEN"],
     3, "worktree is DIRTY", dirty=True, absent="STALE WINDOW")
# C-20: holds - a landing sha in the deploy, one on a side branch, and one git cannot resolve
sh("git", "checkout", "-q", "-b", "side", BASE, cwd=work)
SIDE = commit(H + "\n", "a side-branch commit")
sh("git", "push", "-q", bare, "side", cwd=work)
sh("git", "checkout", "-q", "migration/aws-supabase", cwd=work)
GHOST = "9" * 40
hold = json.dumps({"type": "hold", "hold": "H-1", "row": "GE-row", "opened_at": "2026-01-01T00:00:00Z",
                   "pending": [{"batch": "B-IN", "landing_sha": BASE}, {"batch": "B-SIDE", "landing_sha": SIDE},
                               {"batch": "B-GHOST", "landing_sha": GHOST}]})
out = case("C-20: a register with a hold passes the check (holds never refuse)", H + "\n" + hold + "\n", [], 3,
           "worktree is DIRTY", dirty=True)
check("C-20: the landing sha inside the deploy -> becomes LIVE", "hold H-1: B-IN becomes LIVE" in out, out)
check("C-20: the side-branch landing sha -> stays NOT live", "hold H-1: B-SIDE stays NOT live" in out, out)
check("C-20: an unresolvable landing sha -> CANNOT BE DETERMINED, never 'not live'",
      "hold H-1: B-GHOST liveness CANNOT BE DETERMINED" in out and "B-GHOST stays NOT live" not in out, out)
# C-21: a mint that hangs is cut off by the timeout and counts as a failure -> notice-only; the deploy goes on
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
if os.path.exists(T + "/notice"):
    os.unlink(T + "/notice")
sha = push(H + "\n" + win("B-X", "cc-b") + "\n", "a hanging mint")
import time as _t
_t0 = _t.time()
rc, out = deploy(sha, "--in-window", "B-X", npm_rc="0", npm_sleep="30")
_el = _t.time() - _t0
check("C-21: a mint that hangs 30 s is cut off (timeout 1 s here) -> notice-only, and the run does not wait it out",
      "IN-WINDOW ALERT NOT RAISED" in out and bool(notice_lines()) and "window_notice=notice-only" in notice_lines()[0]
      and _el < 25, "elapsed %.1fs rc=%s\n%s" % (_el, rc, out))
# ── B-ROLLBACK-EPOCH-FORWARD P6: the applied-migrations check (after the dirty tree, before any notice or reset) ──
def dtsql_calls():
    return len(open(T + "/dtsql.log").read().splitlines()) if os.path.exists(T + "/dtsql.log") else 0


def logged():
    return open(T + "/logger.log").read() if os.path.exists(T + "/logger.log") else ""


REASON = ["--reason", "rollback file lost with the laptop"]
X = "2026-02-02-x.sql"
EXTRA_APPLIED = "L public.calibration_epoch_boundaries\\nM 2026-01-01-a.sql\\nM 2026-01-02-b.sql\\nM " + X
out = case("MIG pass: every applied migration is in the target manifest", H + "\n", [], 1, "migration check: pass",
           head_moves=True)
check("MIG pass: TWO reads (the epoch ledger exists, so it is read on every deploy to check the orphan list)",
      dtsql_calls() == 2, "calls=%s" % dtsql_calls())
case("MIG pass: no epoch ledger -> ONE read (the orphan-list epoch check cannot run)", H + "\n", [], 1,
     "migration check: pass", head_moves=True,
     env={"FAKE_DTSQL_APPLIED": "L -\\nM 2026-01-01-a.sql\\nM 2026-01-02-b.sql"})
check("MIG pass, no ledger: ... exactly one read", dtsql_calls() == 1, "calls=%s" % dtsql_calls())
# Langston F-1: the orphan list is a second door into the allowed side; it carries the same epoch rule as the override.
case("MIG refuse: an orphan-list name the epoch ledger lists -> exit 7, nothing touched", H + "\n", [], 7,
     "orphan-list name 2026-01-00-orphan.sql moved a calibration epoch",
     env={"FAKE_DTSQL_EPOCH": "C\\nE 2026-01-00-orphan.sql"})
case("MIG refuse: ... even when that orphan is applied and would otherwise pass", H + "\n", [], 7,
     "may not be treated as matched", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED.replace(X, "2026-01-00-orphan.sql"),
                                           "FAKE_DTSQL_EPOCH": "C\\nE 2026-01-00-orphan.sql"})
case("MIG pass: the epoch ledger names a migration that is not an orphan -> no orphan refusal", H + "\n", [], 1,
     "migration check: pass", head_moves=True, env={"FAKE_DTSQL_EPOCH": "C\\nE 2026-01-01-a.sql"})
case("MIG epoch read of an unexpected shape, no override -> exit 8 (read on every deploy)", H + "\n", [], 8,
     "epoch-ledger read returned a line of an unexpected shape", env={"FAKE_DTSQL_EPOCH": "C\\nsurprise"})
case("MIG pass: an applied migration on the orphan list is allowed", H + "\n", [], 1, "migration check: pass",
     head_moves=True, env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED.replace(X, "2026-01-00-orphan.sql")})
out = case("MIG refuse: an applied migration the target lacks -> exit 7, nothing touched", H + "\n", [], 7,
           "applied migration(s) that the target", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED})
check("MIG refuse: ... it names the migration and says no rollback file exists at the branch head",
      "unmatched migration: " + X + " — rollback file: none at the branch head" in out
      and "UNMATCHED migration_check" in logged() and "REFUSED exit=7 migration_check" in logged(), out + logged())
out = case("MIG override: named + reason -> OVERRIDDEN, the deploy proceeds", H + "\n", ["--allow-unmatched", X] + REASON,
           1, "migration check: OVERRIDDEN for " + X, head_moves=True, env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED})
check("MIG override: ... two reads (applied + epoch ledger), and the override is journalled with actor and reason",
      dtsql_calls() == 2 and "OVERRIDE migration_check" in logged() and "by=cc-infra" in logged()
      and "reason=rollback file lost with the laptop" in logged(), "calls=%s\n%s" % (dtsql_calls(), logged()))
case("MIG override refused: the migration moved an epoch -> exit 7", H + "\n", ["--allow-unmatched", X] + REASON, 7,
     "moved a calibration epoch", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED, "FAKE_DTSQL_EPOCH": "C\\nE " + X})
case("MIG override refused: a name that is not unmatched -> exit 7, not echoed", H + "\n",
     ["--allow-unmatched", "2026-09-09-other.sql"] + REASON, 7, "not one of the unmatched migrations",
     env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED}, absent="2026-09-09-other.sql")
case("MIG override refused: a second unmatched migration left unnamed -> exit 7", H + "\n",
     ["--allow-unmatched", X] + REASON, 7, "unmatched migration 2026-02-03-y.sql is not named",
     env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED + "\\nM 2026-02-03-y.sql"})
case("MIG override refused: the epoch ledger does not exist -> exit 7", H + "\n", ["--allow-unmatched", X] + REASON, 7,
     "epoch ledger does not exist", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED.replace("public.calibration_epoch_boundaries", "-")})
case("MIG override refused: nothing is unmatched -> exit 7", H + "\n", ["--allow-unmatched", X] + REASON, 7,
     "nothing to override")
case("MIG epoch read of an unexpected shape -> exit 8", H + "\n", ["--allow-unmatched", X] + REASON, 8,
     "epoch-ledger read returned a line of an unexpected shape",
     env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED, "FAKE_DTSQL_EPOCH": "C\\nsurprise"})
case("MIG epoch read without its marker -> exit 8", H + "\n", ["--allow-unmatched", X] + REASON, 8,
     "did not return its marker line exactly once", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED, "FAKE_DTSQL_EPOCH": "E 2026-03-03-z.sql"})
case("MIG epoch read with the marker twice -> exit 8", H + "\n", ["--allow-unmatched", X] + REASON, 8,
     "did not return its marker line exactly once", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED, "FAKE_DTSQL_EPOCH": "C\\nC"})
case("MIG epoch read that is empty -> exit 8 (no line is the marker)", H + "\n", ["--allow-unmatched", X] + REASON, 8,
     "unexpected shape", env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED, "FAKE_DTSQL_EPOCH": ""})
# every dt-sql exit is its own refusal; only BUSY (5) is retried, three attempts in all
for rc_, text in (("4", "dt-sql is LOCKED"), ("3", "Do NOT retry"), ("6", "transport check failed"),
                  ("1", "failed inside the database"), ("2", "refused the call before any login"),
                  ("9", "dt-sql exited 9")):
    case("MIG dt-sql exit %s -> exit 8, one attempt" % rc_, H + "\n", [], 8, text, env={"FAKE_DTSQL_RC": rc_})
    check("MIG dt-sql exit %s: ... never retried" % rc_, dtsql_calls() == 1, "calls=%s" % dtsql_calls())
case("MIG dt-sql BUSY on all 3 attempts -> exit 8", H + "\n", [], 8, "BUSY on all 3 attempts", env={"FAKE_DTSQL_BUSY": "9"})
check("MIG BUSY: ... exactly three attempts", dtsql_calls() == 3, "calls=%s" % dtsql_calls())
case("MIG dt-sql BUSY twice then answers -> pass", H + "\n", [], 1, "migration check: pass", head_moves=True,
     env={"FAKE_DTSQL_BUSY": "2"})
for label, applied, text in (
        ("a line of an unexpected shape", "L public.calibration_epoch_boundaries\\nM 2026-01-01-a.sql\\nhello",
         "unexpected shape"),
        ("a name without .sql", "L public.calibration_epoch_boundaries\\nM 2026-01-01-a", "unexpected shape"),
        ("two ledger lines", "L x\\nL y\\nM 2026-01-01-a.sql", "exactly once"),
        ("no ledger line", "M 2026-01-01-a.sql", "exactly once"),
        ("no applied migration", "L public.calibration_epoch_boundaries", "no applied migration")):
    case("MIG applied read with %s -> exit 8" % label, H + "\n", [], 8, text, env={"FAKE_DTSQL_APPLIED": applied})
os.chmod(DTSQL, 0o644)
case("MIG dt-sql not installed -> exit 8", H + "\n", [], 8, "is not installed, so the database")
os.chmod(DTSQL, 0o755)
# the manifest and the orphan list are read at their refs, never from the worktree
os.unlink(work + "/drizzle/migrations/MANIFEST.txt")
case("MIG the target carries no manifest -> exit 8", H + "\n", [], 8, "MANIFEST.txt cannot be read at the target")
open(work + "/drizzle/migrations/MANIFEST.txt", "w").write("# only comments\n\n")
case("MIG the target's manifest names nothing -> exit 8", H + "\n", [], 8, "names no migration")
open(work + "/drizzle/migrations/MANIFEST.txt", "w").write(MANIFEST_TEXT)
os.unlink(work + "/scripts/dt-deploy-allowed-orphans.txt")
case("MIG the orphan list is missing at the branch head -> exit 8", H + "\n", [], 8, "orphan list")
open(work + "/scripts/dt-deploy-allowed-orphans.txt", "w").write(ORPHAN_TEXT)
# a rollback file at the branch head is named in the refusal
open(work + "/drizzle/migrations/2026-02-02-x-rollback.sql", "w").write("SELECT 1;\n")
out = case("MIG refuse names the rollback file the branch carries", H + "\n", [], 7, "rollback file: 2026-02-02-x-rollback.sql",
           env={"FAKE_DTSQL_APPLIED": EXTRA_APPLIED})
os.unlink(work + "/drizzle/migrations/2026-02-02-x-rollback.sql")
# argument refusals: exit 1, before the lock, the database never read
for label, extra, text in (
        ("--allow-unmatched= form", ["--allow-unmatched=" + X] + REASON, "SPACE-separated"),
        ("--reason= form", ["--allow-unmatched", X, "--reason=rollback file lost"], "SPACE-separated"),
        ("an override without a reason", ["--allow-unmatched", X], "needs --reason"),
        ("a reason without an override", REASON, "without --allow-unmatched"),
        ("a reason too short", ["--allow-unmatched", X, "--reason", "short"], "10 to 300 characters"),
        ("a reason with '='", ["--allow-unmatched", X, "--reason", "because a=b happened"], "may not contain '='"),
        ("a name that is not a .sql file", ["--allow-unmatched", "x.txt"] + REASON, "ONE exact migration file name"),
        ("the same name twice", ["--allow-unmatched", X, "--allow-unmatched", X] + REASON, "given twice")):
    case("MIG args: %s -> exit 1" % label, H + "\n", extra, 1, text)
    check("MIG args: %s: ... the database was never read" % label, dtsql_calls() == 0, "calls=%s" % dtsql_calls())

# the helper absent -> exit 4
os.rename(obs, obs + ".gone")
case("the parser not installed -> exit 4", H + "\n", [], 4, "is not installed")
os.rename(obs + ".gone", obs)

# The 8c Phase-B cutover gate is retired (B-PRICE-SIDE-BY-JOB 8c OFF-removal Step 10). Its migration stays in the
# repo for good, so every future target carries it. Control: such a target, WITHOUT the retired census file, deploys
# on the ordinary path - it reaches build and migrate and never consults a database reader or a node identity proof.
os.makedirs(work + "/drizzle/migrations", exist_ok=True)
open(work + "/drizzle/migrations/2026-11-25-b-price-side-8c-off-removal.sql", "w").write("SELECT 1;\n")
target = push(H + "\n", "target carries the applied 8c migration")
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
for name in ("guard.log", "npm.log"):
    if os.path.exists(T + "/" + name):
        os.unlink(T + "/" + name)
rc, out = deploy(target, gate_env={"FAKE_CUTOVER": "1"})
guard_calls = open(T + "/guard.log").read().splitlines() if os.path.exists(T + "/guard.log") else []
npm_calls = open(T + "/npm.log").read().splitlines() if os.path.exists(T + "/npm.log") else []
check("a target carrying the 8c migration deploys on the ordinary path with no cutover gate",
      rc == 1 and head() == target and npm_calls == ["npm run build", "npm run db:migrate"] and guard_calls == []
      and not any(w in out for w in ("prerequisite", "Phase A", "8c pending", "8c migration already"))
      and not os.path.exists(T + "/lock"),
      "rc=%s head=%s guard=%s npm=%s\n%s" % (rc, head(), guard_calls, npm_calls, out))

# ══ B-DEPLOY-WINDOW-DEPENDENCIES (#1249): declared windows through the real dt-deploy. Expected outcomes before the run.
def dwin(batch, owner, **terms):
    row = json.loads(win(batch, owner))
    row.update(terms)
    return json.dumps(row)


IV = [{"from": "2026-01-01T00:00:00Z", "to": "2099-01-01T00:00:00Z"}]          # in force for the whole run
HELD = dwin("B-D", "cc-b", restarts={"one_process": IV}, code="any")
R8ID = "1587228194493435935"
R8 = ["--r8", "a live break: the exit monitor is down", "--r8-ref", R8ID]


def set_live(sha):
    if sha is None:
        if os.path.exists(LIVE_FILE):
            os.unlink(LIVE_FILE)
    else:
        open(LIVE_FILE, "w").write('{"buildSha":"%s","engineExpected":false}' % sha)


def set_record(sha):
    if sha is None:
        if os.path.exists(T + "/record"):
            os.unlink(T + "/record")
    else:
        open(T + "/record", "w").write("sha=%s\ndeployed_at=2026-01-01T00:00:00Z\n" % sha)


set_live(None)
set_record(None)
out = case("DECL a restart hold in force: exit 9 even when named, nothing touched", H + "\n" + HELD + "\n",
           ["--in-window", "B-D"], 9, "only R8 passes")
check("DECL ... the decision is printed and the reason is the restart", "dt-deploy: window: DECISION B-D refused:restart" in out
      and "a declared observation window's protection is in force and holds this deploy (named above). Declared windows: once "
      "protection has started, follow the declared hold; only R8 passes. R8: --r8 '<reason>' --r8-ref <PM's Discord message id>, by way of PM."
      in out, out)
check("DECL ... the liveness route unread names the database as the likely cause (C-15)",
      "a database outage is the likely cause" in out and "serving now: live=unknown record=unknown head=" + BASE in out, out)
out = case("DECL exit-5 text, verbatim (OBJ-8)", H + "\n" + win("B-X", "cc-b") + "\n", [], 5,
           "this deploy would land inside an open observation window that must be named (named above). Legacy windows: "
           "before protection starts, name every open window and go. Name them: --in-window <batch,...>.")
check("DECL exit 5 ... the parser's sentence is relayed too", "Legacy windows: before protection starts, name every open window and go." in out
      and "DECISION B-X undeclared" in out, out)
out = case("DECL R8 passes the hold: the check passes, the alert and notice carry both", H + "\n" + HELD + "\n", R8, 1,
           "alert: alerted", head_moves=True, notices=1, npm_rc="0")
nl = notice_lines()[0] if notice_lines() else ""
check("DECL R8 ... notice: decisions, r8_ref and the percent-encoded reason",
      "decisions=B-D:r8" in nl and "r8_ref=" + R8ID in nl and "r8_reason=a%20live%20break:%20the%20exit%20monitor%20is%20down" in nl, nl)
log = open(T + "/npm.log").read() if os.path.exists(T + "/npm.log") else ""
check("DECL R8 ... the alert names PM, the message id and the reason",
      "PM Claude: this is an R8 deploy" in log and "PM message " + R8ID in log and "the exit monitor is down" in log
      and '"r8_ref":"%s"' % R8ID in log, log[-900:])
case("DECL R8 with no hold to pass -> exit 1, nothing touched", H + "\n", R8, 1, "nothing for R8 to pass")
for label, extra, text in (
        ("--r8 without --r8-ref", ["--r8", "a live break: the exit monitor is down"], "needs --r8-ref"),
        ("--r8-ref without --r8", ["--r8-ref", R8ID], "without --r8"),
        ("--r8-ref not digits", ["--r8", "a live break: the exit monitor is down", "--r8-ref", "abc"], "17 to 20 digits"),
        ("--r8 too short", ["--r8", "short", "--r8-ref", R8ID], "10 to 300 characters"),
        ("--r8 with '='", ["--r8", "because a=b happened here", "--r8-ref", R8ID], "may not contain '='"),
        ("--r8= form", ["--r8=x", "--r8-ref", R8ID], "SPACE-separated"),
        ("--r8 twice", R8 + ["--r8", "a second reason given"], "duplicate --r8")):
    case("DECL args: %s -> exit 1" % label, H + "\n" + HELD + "\n", extra, 1, text, absent="abc" if "digits" in label else None)
# OBJ-6 (iii): touched nothing -> CLEAR, no naming, and the owner is still noticed
CLEARW = dwin("B-D", "cc-b", restarts="any", code={"fixed": IV, "depends": ["path:f.txt"]})
set_live(None)
out = case("DECL fixed in force, live unknown -> the changed set is UNKNOWN: refused", H + "\n" + CLEARW + "\n", [], 9,
           "refused:dependency")
check("DECL UNKNOWN ... the MATCHED line says the set is unknown", "the changed set is UNKNOWN" in out, out)
# three froms: f.txt changes on every push, so give it a dependency it never touches
DEPW = dwin("B-D", "cc-b", restarts="any", code={"fixed": IV, "depends": ["path:dep.txt"]})
open(work + "/dep.txt", "w").write("main\n")
SETUP = push(H + "\n", "setup: dep.txt on the branch")
sh("git", "checkout", "-q", "-b", "livebuild", SETUP, cwd=work)
open(work + "/dep.txt", "w").write("the build that is serving\n")
sh("git", "add", "-A", cwd=work)
sh(*GIT, "commit", "-qm", "a build that served but was never recorded", cwd=work)
LIVEB = sh("git", "rev-parse", "HEAD", cwd=work)
sh("git", "push", "-q", bare, "livebuild", cwd=work)
sh("git", "checkout", "-q", "migration/aws-supabase", cwd=work)


def three(label, live, rec, want_rc, want_text, **kw):
    sh("git", "fetch", "-q", "origin", cwd=app)            # SETUP was pushed after the app clone last fetched
    sh("git", "reset", "-q", "--hard", SETUP, cwd=app)
    for f in ("notice", "npm.log"):
        if os.path.exists(T + "/" + f):
            os.unlink(T + "/" + f)
    set_live(live)
    set_record(rec)
    sha = push(H + "\n" + DEPW + "\n", label)
    before = head()
    rc, out = deploy(sha, npm_rc=kw.get("npm_rc", "1"))
    ok = rc == want_rc and want_text in out and (head() != before) == kw.get("moves", False)
    check("%s: exit %d, '%s'" % (label, want_rc, want_text), ok, "rc=%s\n%s" % (rc, out))
    return out


out = three("DECL C-12 the serving build changed dep.txt; record and HEAD did not -> refused", LIVEB, SETUP, 9,
            "MATCHED B-D path:dep.txt dep.txt")
check("DECL C-12 ... three FROM lines, the live one named", "FROM %s ok" % LIVEB in out and out.count("window: FROM ") == 3, out)
out = three("DECL C-12 control: all three at the setup commit -> CLEAR, no naming", SETUP, SETUP, 1, "dt-deploy: CLEAR B-D",
            moves=True, npm_rc="0")
check("DECL CLEAR ... the owner is still noticed, decision clear", notice_lines()
      and "decisions=B-D:clear" in notice_lines()[0] and "in_window=B-D/cc-b/open" in notice_lines()[0], notice_lines())
# C-18: the npm-ci decision still compares against the PRE-reset HEAD
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
open(work + "/package-lock.json", "w").write("{}\n")
sha = push(H + "\n", "C-18 the lockfile changes")
rc, out = deploy(sha)
check("C-18: the lockfile line names the pre-reset HEAD as the from side", "package-lock.json differs (%s -> %s)" % (BASE, sha)
      in out, "rc=%s\n%s" % (rc, out))
# The whole chain to the record: an R8 deploy that completes writes every new field
sh("git", "reset", "-q", "--hard", BASE, cwd=app)
set_live(BASE)
set_record(BASE)
for f in ("notice", "npm.log"):
    if os.path.exists(T + "/" + f):
        os.unlink(T + "/" + f)
sha = push(H + "\n" + HELD + "\n", "a completed R8 deploy")
rc, out = deploy(sha, *R8, npm_rc="0", gate_env={"FAKE_CUTOVER": "1", "FAKE_PM2_OK": "1"})
rec = open(T + "/record").read() if os.path.exists(T + "/record") else ""
want = ["sha=" + sha, "decisions=B-D:r8", "window_names=none", "from_live=" + BASE, "from_record=" + BASE,
        "from_head=" + BASE, "r8=a live break: the exit monitor is down", "r8_ref=" + R8ID]
check("OBJ-7: a completed R8 deploy's record carries the decision, the three froms, r8 and r8_ref",
      rc == 0 and all(w + "\n" in rec for w in want), "rc=%s missing=%s\n%s\n%s" % (rc, [w for w in want if w + "\n" not in rec],
                                                                              rec, out[-1500:]))
# C-13: an older parser refuses the new flags -> exit 1 with its own cause, never 4
v1 = subprocess.run(["git", "-C", HERE, "cat-file", "blob", "8170cc9fe31447d3c867bd4b996f5d688a9b61b3"], capture_output=True)
if v1.returncode != 0:
    check("C-13: the pre-batch parser blob is readable (fetch full history)", False, v1.stderr)
else:
    os.rename(obs, obs + ".new")
    open(obs, "wb").write(v1.stdout)
    os.chmod(obs, 0o755)
    case("C-13: an older dt-obs-windows refuses the call -> exit 1, out of step, never 4", H + "\n", [], 1,
         "the installed parser and this dt-deploy are out of step", absent="unusable register")
    os.unlink(obs)
    os.rename(obs + ".new", obs)
set_live(None)
set_record(None)

shutil.rmtree(T)
print("dt-deploy windows sandbox: %d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
