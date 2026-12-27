#!/usr/bin/env python3
"""B-CHECKER-REPACK-KILL (row 1j2, KD-264, #1278) - the Linux harness for tick.sh and checker_gc.py.

Linux only (flock, fcntl, bash, git). Runs entirely in a temporary directory: every path the two scripts would
touch on the box (the clone, the lock, the alert store) is overridden, and no alert is minted (the mint is a stub).
Nothing here reads or writes /opt/governance-checker, /var/lock or /var/log.

    python3 -I scripts/governance-checker/test_repack_kill.py              # the tests
    python3 -I scripts/governance-checker/test_repack_kill.py --mutants    # the tests, then each mutant must FAIL

A mutant is judged by the EXIT CODE of a fresh test run against a mutated copy, never by grepping its output, and
each mutation is checked to have changed the file before it counts.
"""
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
TICK = os.environ.get("RK_TICK", os.path.join(HERE, "tick.sh"))
GC_PY = os.environ.get("RK_GC", os.path.join(HERE, "checker_gc.py"))
BRANCH = "migration/aws-supabase"
GIT_ID = ["-c", "user.name=rk", "-c", "user.email=rk@example.invalid", "-c", "init.defaultBranch=main"]


def git(*args, cwd=None, check=True):
    return subprocess.run(["git", *GIT_ID, *args], cwd=cwd, check=check, capture_output=True, text=True)


def clean_env(**extra):
    env = {k: v for k, v in os.environ.items() if not k.startswith(("GIT_", "GOV_"))}
    env.update(extra)
    return env


def load_gc(clone, lock):
    os.environ["GOV_CLONE"], os.environ["GOV_LOCK"] = clone, lock
    spec = importlib.util.spec_from_file_location("checker_gc_under_test", GC_PY)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.CLONE, mod.LOCK = clone, lock
    return mod


class Repo:
    """A bare origin with the review branch, and a clone of it, both in a temporary directory."""

    def __init__(self, root):
        self.root = root
        self.origin = os.path.join(root, "origin.git")
        self.work = os.path.join(root, "work")
        self.clone = os.path.join(root, "clone")
        git("init", "--bare", self.origin)
        git("init", self.work)
        with open(os.path.join(self.work, "a.txt"), "w") as fh:
            fh.write("one\n")
        git("add", "a.txt", cwd=self.work)
        git("commit", "-m", "one", cwd=self.work)
        git("push", self.origin, "HEAD:refs/heads/" + BRANCH, cwd=self.work)
        git("clone", "--branch", BRANCH, self.origin, self.clone)

    def advance(self):
        with open(os.path.join(self.work, "a.txt"), "a") as fh:
            fh.write("more\n")
        git("commit", "-am", "more", cwd=self.work)
        git("push", self.origin, "HEAD:refs/heads/" + BRANCH, cwd=self.work)
        return git("rev-parse", "HEAD", cwd=self.work).stdout.strip()


class HoldLock:
    """Hold the lock from another process for the life of the context, so the hold is real, not in-process."""

    def __init__(self, path, seconds=30):
        self.path, self.seconds, self.p = path, seconds, None

    def __enter__(self):
        self.p = subprocess.Popen(["flock", self.path, "sh", "-c", "echo held; sleep %d" % self.seconds],
                                  stdout=subprocess.PIPE, text=True)
        assert self.p.stdout.readline().strip() == "held"
        return self

    def __exit__(self, *exc):
        self.p.kill()
        self.p.wait()
        self.p.stdout.close()


class TickTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="rk_tick_")
        self.repo = Repo(self.tmp)
        self.lock = os.path.join(self.tmp, "gov.lock")
        self.out = os.path.join(self.tmp, "poller.out")
        self.stub = os.path.join(self.tmp, "stub.sh")
        with open(self.stub, "w") as fh:
            # What the poller would see: the cleanup settings in effect, and whether the lock is still held.
            fh.write('git config --get gc.auto > "$RK_OUT" || echo unset > "$RK_OUT"\n'
                     'git config --get maintenance.auto >> "$RK_OUT" || echo unset >> "$RK_OUT"\n'
                     'if flock -n "$GOV_LOCK" true; then echo lock-free >> "$RK_OUT"; '
                     'else echo lock-held >> "$RK_OUT"; fi\n')

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def tick(self, **extra):
        env = clean_env(GOV_CLONE=self.repo.clone, GOV_LOCK=self.lock, GOV_LOCK_WAIT_S="1",
                        GOV_MERGE_REF="origin/" + BRANCH, GOV_POLLER_CMD="bash " + self.stub, RK_OUT=self.out)
        env.update(extra)
        return subprocess.run(["bash", TICK], env=env, capture_output=True, text=True, timeout=60)

    def poller_saw(self):
        with open(self.out) as fh:
            return fh.read().split()

    def test_normal_tick_runs_poller_with_cleanup_off_and_lock_held(self):
        r = self.tick()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(self.poller_saw(), ["0", "false", "lock-held"])

    def test_tick_writes_nothing_to_clone_config(self):
        self.tick()
        cfg = git("config", "--local", "--list", cwd=self.repo.clone).stdout
        self.assertNotIn("gc.auto", cfg)
        self.assertNotIn("maintenance.auto", cfg)

    def test_held_lock_skips_tick_and_poller(self):
        with HoldLock(self.lock):
            r = self.tick()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("tick skipped", r.stdout)
        self.assertFalse(os.path.exists(self.out), "the poller ran without the lock")

    def test_command_line_override_refused(self):
        r = self.tick(GIT_CONFIG_PARAMETERS="'gc.auto'='1'")
        self.assertEqual(r.returncode, 78, r.stderr)
        self.assertIn("REFUSED", r.stderr)
        self.assertFalse(os.path.exists(self.out), "the poller ran with the cleanup on")

    def test_missing_clone_refused(self):
        r = self.tick(GOV_CLONE=os.path.join(self.tmp, "nope"))
        self.assertEqual(r.returncode, 1)
        self.assertFalse(os.path.exists(self.out))

    def test_failed_fetch_is_non_fatal(self):
        git("remote", "set-url", "origin", os.path.join(self.tmp, "gone.git"), cwd=self.repo.clone)
        r = self.tick()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("fetch failed", r.stderr)
        self.assertEqual(self.poller_saw()[-1], "lock-held")

    def test_tick_fast_forwards_the_clone(self):
        tip = self.repo.advance()
        r = self.tick()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(git("rev-parse", "HEAD", cwd=self.repo.clone).stdout.strip(), tip)

    def test_lock_released_when_poller_exits(self):
        self.tick()
        r = subprocess.run(["flock", "-n", self.lock, "true"])
        self.assertEqual(r.returncode, 0, "the lock outlived the tick")


class FakeRun:
    def __init__(self, rc=0, side_effect=None):
        self.rc, self.side_effect, self.calls = rc, side_effect, []

    def __call__(self, argv, **kw):
        self.calls.append((argv, kw))
        if self.side_effect:
            self.side_effect()
        return subprocess.CompletedProcess(argv, self.rc, "", "")


class GcRunTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="rk_gc_")
        self.repo = Repo(self.tmp)
        self.lock = os.path.join(self.tmp, "gov.lock")
        self.gc = load_gc(self.repo.clone, self.lock)
        self.pack_dir = os.path.join(self.repo.clone, ".git", "objects", "pack")
        self.mints = []
        self.env = {"GC_BASIS_BYTES": "1000000", "GIT_CONFIG_COUNT": "1", "GIT_CONFIG_KEY_0": "gc.auto",
                    "GIT_CONFIG_VALUE_0": "0", "GIT_CONFIG_PARAMETERS": "'gc.auto'='0'", "PATH": os.environ["PATH"],
                    "HOME": self.tmp}

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def mint(self, **kw):
        self.mints.append(kw)
        return True

    def keys(self):
        return sorted(m["dedupe_key"] for m in self.mints)

    def run_gc(self, run, env=None):
        return self.gc.cmd_run(environ=env or self.env, run=run, mint_fn=self.mint)

    def test_basis_missing_or_bad_refused(self):
        for bad in ({}, {"GC_BASIS_BYTES": "0"}, {"GC_BASIS_BYTES": "x"}):
            run = FakeRun()
            self.assertEqual(self.gc.cmd_run(environ=bad, run=run, mint_fn=self.mint), 78)
            self.assertEqual(run.calls, [])

    def test_held_lock_skips_without_running_git(self):
        run = FakeRun()
        with HoldLock(self.lock):
            self.assertEqual(self.run_gc(run), 0)
        self.assertEqual(run.calls, [])

    def test_cleanup_runs_foreground_single_thread_without_inherited_overrides(self):
        run = FakeRun()
        self.assertEqual(self.run_gc(run), 0)
        (argv, kw), = run.calls
        self.assertEqual(argv[:1], ["git"])
        self.assertIn("gc.autoDetach=false", argv)
        self.assertIn("pack.threads=1", argv)
        self.assertEqual(argv[-3:], ["gc", "--auto", "--quiet"])
        self.assertEqual(kw["cwd"], self.repo.clone)
        leaked = [k for k in kw["env"] if k.startswith("GIT_CONFIG")]
        self.assertEqual(leaked, [], "inherited git overrides would switch the cleanup off")

    def test_new_tmp_during_run_pages_old_tmp_does_not(self):
        old = os.path.join(self.pack_dir, "tmp_pack_old")
        open(old, "w").close()
        os.utime(old, (time.time() - 3600, time.time() - 3600))
        new = os.path.join(self.pack_dir, "tmp_pack_new")

        def write_new():
            # The kernel stamps a file from a coarse clock that can trail time.time() by up to a tick, so a file
            # made within the first few ms of the run can carry an mtime just before `started`. A real cleanup
            # writes its temporary pack for seconds, so its final mtime is well after; the sleep models that.
            time.sleep(0.05)
            open(new, "w").close()
        self.assertEqual(self.run_gc(FakeRun(side_effect=write_new)), 0)
        self.assertEqual(self.keys(), ["governance-checker-gc:new-tmp"])
        self.assertIn("tmp_pack_new", self.mints[0]["body"])
        self.assertNotIn("tmp_pack_old", self.mints[0]["body"])

    def test_gc_log_pages(self):
        with open(os.path.join(self.repo.clone, ".git", "gc.log"), "w") as fh:
            fh.write("warning: too many unreachable loose objects\n")
        self.run_gc(FakeRun())
        self.assertEqual(self.keys(), ["governance-checker-gc:gc-log"])

    def test_pack_count_over_limit_pages(self):
        for i in range(self.gc.PACK_LIMIT + 1):
            open(os.path.join(self.pack_dir, "pack-rk%03d.pack" % i), "w").close()
        self.run_gc(FakeRun())
        self.assertEqual(self.keys(), ["governance-checker-gc:packs"])

    def test_pack_count_at_limit_does_not_page(self):
        have = len([n for n in os.listdir(self.pack_dir) if n.endswith(".pack")])
        for i in range(self.gc.PACK_LIMIT - have):
            open(os.path.join(self.pack_dir, "pack-rk%03d.pack" % i), "w").close()
        self.run_gc(FakeRun())
        self.assertEqual(self.keys(), [])

    def test_main_pack_past_basis_pages(self):
        with open(os.path.join(self.pack_dir, "pack-big.pack"), "wb") as fh:
            fh.truncate(1500001)
        self.run_gc(FakeRun())
        self.assertEqual(self.keys(), ["governance-checker-gc:basis"])

    def test_every_page_is_resolve_only_and_owned(self):
        with open(os.path.join(self.repo.clone, ".git", "gc.log"), "w") as fh:
            fh.write("x\n")
        self.run_gc(FakeRun())
        body = self.mints[0]["body"]
        self.assertIn("Do not acknowledge", body)
        self.assertIn("CC-INFRA", body)

    def test_git_failure_returns_its_code(self):
        self.assertEqual(self.run_gc(FakeRun(rc=128)), 128)

    def test_failed_mint_fails_the_unit(self):
        with open(os.path.join(self.repo.clone, ".git", "gc.log"), "w") as fh:
            fh.write("x\n")
        rc = self.gc.cmd_run(environ=self.env, run=FakeRun(), mint_fn=lambda **kw: False)
        self.assertEqual(rc, 1)

    def test_real_gc_on_a_real_clone(self):
        rc = self.gc.cmd_run(environ=self.env, mint_fn=self.mint)
        self.assertEqual(rc, 0)
        self.assertEqual(self.keys(), [])


class GcFailedTests(unittest.TestCase):
    UNIT = "governance-checker-gc.service"
    NOW = datetime(2026, 12, 27, 18, 0, tzinfo=timezone.utc)

    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="rk_fail_")
        self.store = os.path.join(self.tmp, "alerts.jsonl")
        open(self.store, "w").close()
        self.gc = load_gc(os.path.join(self.tmp, "clone"), os.path.join(self.tmp, "gov.lock"))
        self.mints = []

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def mint(self, **kw):
        self.mints.append(kw)
        return True

    def env(self, result="oom-kill", inv="inv0"):
        return {"MONITOR_SERVICE_RESULT": result, "MONITOR_INVOCATION_ID": inv,
                "MONITOR_EXIT_CODE": "killed", "MONITOR_EXIT_STATUS": "9"}

    def add_rows(self, keys, date="2026-12-27"):
        with open(self.store, "a") as fh:
            for i, k in enumerate(keys):
                fh.write(json.dumps({"id": "r%s%d" % (date, i), "dedupe_key": k, "created_at": date + "T01:00:00Z",
                                     "metadata": {"result": "oom-kill"}}) + "\n")

    def failed(self, env=None, unit=None):
        return self.gc.cmd_failed(unit or self.UNIT, environ=env or self.env(), now=self.NOW, mint_fn=self.mint,
                                  store=self.store)

    def test_wrong_unit_refused(self):
        self.assertEqual(self.failed(unit="other.service"), 2)
        self.assertEqual(self.mints, [])

    def test_missing_monitor_env_refused(self):
        self.assertEqual(self.failed(env={"MONITOR_SERVICE_RESULT": "oom-kill"}), 3)
        self.assertEqual(self.mints, [])

    def test_unreadable_store_fails_the_page(self):
        os.remove(self.store)
        self.assertEqual(self.failed(), 1)
        self.assertEqual(self.mints, [])

    def test_first_three_kills_each_get_their_own_row(self):
        occ = self.UNIT + ":2026-12-27:occ:"
        self.add_rows([occ + "a", occ + "b"])
        self.assertEqual(self.failed(env=self.env(inv="inv3")), 0)
        self.assertEqual(self.mints[0]["dedupe_key"], occ + "inv3")
        self.assertIn("Kill 3 today", self.mints[0]["body"])

    def test_fourth_kill_folds_by_result(self):
        occ = self.UNIT + ":2026-12-27:occ:"
        self.add_rows([occ + "a", occ + "b", occ + "c"])
        self.failed(env=self.env(inv="inv4"))
        self.assertEqual(self.mints[0]["dedupe_key"], self.UNIT + ":2026-12-27:oom-kill")
        self.assertTrue(self.mints[0]["metadata"]["fold"])

    def test_unparsed_store_line_blocks_the_fold(self):
        occ = self.UNIT + ":2026-12-27:occ:"
        self.add_rows([occ + "a", occ + "b", occ + "c"])
        with open(self.store, "a") as fh:
            fh.write("{not json\n")
        self.failed(env=self.env(inv="inv4"))
        self.assertEqual(self.mints[0]["dedupe_key"], occ + "inv4")
        self.assertEqual(self.mints[0]["metadata"]["unparsed_store_lines"], 1)

    def test_yesterdays_kills_do_not_count(self):
        self.add_rows([self.UNIT + ":2026-12-26:occ:" + c for c in "abc"], date="2026-12-26")
        self.failed()
        self.assertTrue(self.mints[0]["dedupe_key"].startswith(self.UNIT + ":2026-12-27:occ:"))
        self.assertIn("Kill 1 today", self.mints[0]["body"])

    def test_failed_mint_fails_the_page(self):
        rc = self.gc.cmd_failed(self.UNIT, environ=self.env(), now=self.NOW, mint_fn=lambda **kw: False,
                                store=self.store)
        self.assertEqual(rc, 1)


# ── mutants: each must make the suite FAIL (judged by exit code) ─────────────────────────────────────────────────

MUTANTS = [
    ("tick", "no lock wait", 'if ! flock -w "$WAIT_S" 9; then', "if false; then"),
    ("tick", "cleanup left on", "export GIT_CONFIG_COUNT=2", "export GIT_CONFIG_COUNT=0"),
    ("tick", "no override fence", 'if [ "$got_gc" != "0" ] || [ "$got_mt" != "false" ]; then', "if false; then"),
    ("tick", "no fast-forward", 'git merge --ff-only --quiet "$BRANCH"', "true"),
    ("gc", "detached cleanup", '"gc.autoDetach=false"', '"gc.autoDetach=true"'),
    ("gc", "threads unbounded", '"pack.threads=1"', '"pack.threads=0"'),
    ("gc", "overrides inherited", "if k in GIT_ENV_DROP or", "if False and"),
    ("gc", "old tmp files page", "if m >= started", "if m >= 0"),
    ("gc", "lock not taken", "fcntl.flock(lock_fd, fcntl.LOCK_EX | fcntl.LOCK_NB)", "pass"),
    ("gc", "fold one early", "fold = len(earlier) >= OCC_PER_DAY and", "fold = len(earlier) >= OCC_PER_DAY - 1 and"),
    ("gc", "fold despite bad lines", "OCC_PER_DAY and bad == 0", "OCC_PER_DAY"),
    ("gc", "pack limit off by one", 'if after["packs"] > PACK_LIMIT:', 'if after["packs"] >= PACK_LIMIT:'),
    ("gc", "mint failure swallowed", "return 1 if failed_mint else 0", "return 0"),
]


def run_mutants():
    failures = 0
    for which, name, old, new in MUTANTS:
        src = TICK if which == "tick" else GC_PY
        with open(src, encoding="utf-8", newline="") as fh:
            text = fh.read()
        if text.count(old) != 1:
            print("MUTANT %-24s NOT APPLIED (pattern found %d times)" % (name, text.count(old)))
            failures += 1
            continue
        tmp = tempfile.mkdtemp(prefix="rk_mut_")
        try:
            dst = os.path.join(tmp, os.path.basename(src))
            with open(dst, "w", encoding="utf-8", newline="") as fh:
                fh.write(text.replace(old, new))
            env = dict(os.environ, **{"RK_TICK" if which == "tick" else "RK_GC": dst})
            r = subprocess.run([sys.executable, "-I", os.path.abspath(__file__)], env=env, capture_output=True,
                               text=True, timeout=600)
            verdict = "KILLED" if r.returncode != 0 else "SURVIVED"
            print("MUTANT %-24s %s (suite exit %d)" % (name, verdict, r.returncode))
            failures += r.returncode == 0
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    print("mutants: %d of %d killed" % (len(MUTANTS) - failures, len(MUTANTS)))
    return failures


if __name__ == "__main__":
    if sys.platform != "linux":
        sys.exit("test_repack_kill.py runs on Linux only (flock, fcntl, bash)")
    mutants = "--mutants" in sys.argv
    argv = [a for a in sys.argv if a != "--mutants"]
    result = unittest.main(argv=argv, exit=False, verbosity=1).result
    ok = result.wasSuccessful()
    if not ok or not mutants:
        sys.exit(0 if ok else 1)
    sys.exit(1 if run_mutants() else 0)
