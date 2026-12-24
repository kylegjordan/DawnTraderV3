#!/usr/bin/env python3
"""Self-test for p10_measured_replay.py on Linux, against SYNTHETIC inputs under a test root.

It never reads the live store: LIVE and REPLAY are pointed at directories under the given test root
before any function runs. Section numbers here match the "# N." headers in the code. What it proves:
  1. the streaming last_seen cut keeps 1 entry in KEEP_EVERY, in order, and refuses malformed shapes;
  2. copy_coherent copies a still .json exactly, copies only the first-stat prefix of a growing .jsonl,
     and refuses a .json that changes during the copy;
  3. [root + tokenwatch user] build_arm writes a private arm whose manifest matches its files, which verify
     accepts, and the arm-B cut gives a different last_seen with its own correct manifest record;
  4. [root + tokenwatch user] verify refuses on the FIRST unexpected state: a flipped byte (same size), an
     extra file, a wrong mode;
  5. no program is run by a bare name, in either calling form (checked on the source);
  6. the slice-membership check faults on a stranger member, a moved or restarted anchor, a process left in
     the arm unit, or a process directly in the slice, and passes a clean slice;
  7. B and C refuse to start without exactly one arm-A receipt;
  8. the whole-cut census redoes the cut when a state .json or anything in dead/ moved, or a .jsonl shrank
     or was replaced, and lets only an outside-dead .jsonl grow; 8b [root] the seal_cut retry loop redoes
     the whole cut once on a dead/ write and refuses a cut that keeps moving;
  9. arm B's share is last_seen against the state .json the runner reads whole, and setup's threshold
     refuses a null arm;
 10. the cap is read from the installed unit and refused unless it is exactly MEMORY_MAX;
 11. grade(): every verdict branch, including a repeated stage not counting twice toward STARTUP_MARKS;
 12. read_marks(): complete, torn last row, periodic samples, refused, missing file;
 13. live_running(): a oneshot that reads "activating" or "deactivating" counts as running, for BOTH
     live units (follow-up and summary);
 14. cmd_run's gates, driven through cmd_run itself with only systemctl faked, and faked only with bytes
     recorded from real transient units (p10_systemd_recorded.json, whose two systemd-run exits and clean
     snapshot are asserted first): deadman armed and no arm -> both gates pass; a real arm unit active ->
     "another arm is running"; no deadman, or a fired deadman whose teardown is running or done -> refuses
     on the deadman; the unit-name check passes 8 hex and refuses 6 hex (os.urandom replaced); arms b and c
     with both gates clear refuse on arm A's receipt; on a fake cgroup tree with DRY set, cmd_run reads the
     members, the anchor's memory.swap.max and the counters and prints the dry action, and refuses an
     anchor whose swap cap reads max; 14b the non-dry path, with the arm's systemd-run replaced: an arm that
     touches nothing records no live move, a dead/ file appearing during it makes it UNGRADED and refuses,
     and after that every arm refuses before anything else runs (KD-261);
 15. each custody copy landed beside the tool (p10_custody/) has the sha256 its PINS entry names, and the
     launcher's STARTUP_MARKS equals the number of distinct stages in the pinned runner's STARTUP_MARKS;
 16. the off-staging conditions: the arm command and the anchor set MemorySwapMax=0; the arm's ExecStopPost
     capture code runs on this kernel and is parsed back; swap faults (no capture, swap not 0, cap not the
     installed one) leave a run UNGRADED; the launcher must equal its CUSTODY copy; setup's 12 GiB disk
     floor; watched paths are counted and kept out of the footprint; the test-host setting is refused on a
     host with a tokenwatch account, for root, a login account, an unknown account, or any other shape.
Only sections 3, 4 and 8b need privilege, because each sets a file owner. Run as any user, they are SKIPPED
and named on the last line.
Usage: python3 p10_measured_replay_selftest.py <tool path> <empty test root>
Exit 0 = every section ran and passed; 1 = a check failed; 3 = every check that ran passed, some SKIPPED.
"""

import argparse
import contextlib
import io
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys

tool, root = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
if any(root.iterdir()):
    sys.exit("run against an empty test root")
spec = importlib.util.spec_from_file_location("replay", tool)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
m.LIVE, m.REPLAY, m.CUSTODY = root / "live", root / "replay", root / "custody"
results, skipped = [], []
try:
    TOKENWATCH = m.tokenwatch()
except KeyError:
    TOKENWATCH = None
# Only three sections need privilege, all because they set an owner: 3-4 build and verify an arm owned by
# the tokenwatch user, and the seal_cut retry loop chowns each seal copy to root. They run only as root on a
# host that has that user; everywhere else they are SKIPPED, counted, and the exit is 3, never 0.
AS_ROOT = os.geteuid() == 0


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + (" :: " + str(detail) if detail else ""), flush=True)


def skip(section, why):
    skipped.append(section)
    print("SKIP %s :: %s" % (section, why), flush=True)


def refuses(fn, *args):
    try:
        fn(*args)
    except SystemExit as exc:
        return exc.code
    return None


def refusal(fn, *args):
    """(exit code, refused reason) for one call; (None, None) when it returns."""
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            fn(*args)
    except SystemExit as exc:
        rows = [json.loads(x) for x in buf.getvalue().splitlines() if x.startswith("{")]
        return exc.code, next((r.get("reason") for r in rows if r.get("event") == "refused"), None)
    return None, None


def sha(b):
    return hashlib.sha256(b).hexdigest()


# --- synthetic live store
for d in ("state", "dead", "due"):
    (m.LIVE / d).mkdir(parents=True)
last_seen = {"m%05d" % i: {"alive": i % 2 == 0, "pairs": i, "pool_sol": None, "pool_sol_source": None}
             for i in range(2501)}
(m.LIVE / "state/last_seen.json").write_text(json.dumps(last_seen, sort_keys=True))
(m.LIVE / "state/budget.json").write_text('{"spent": 1}')
(m.LIVE / "dead/dead.jsonl").write_text("".join('{"mint": "d%d"}\n' % i for i in range(300)))
(m.LIVE / "due/2026-12-23T11.jsonl").write_text('{"mint": "x"}\n')

# 1. streaming cut
out = root / "cut.json"
n, digest, rin, rout = m.keep_one_in(m.LIVE / "state/last_seen.json", out, m.KEEP_EVERY)
want = dict(list(last_seen.items())[::m.KEEP_EVERY])
got = json.loads(out.read_text())
check("cut keeps 1 in %d, in order" % m.KEEP_EVERY, got == want and list(got) == list(want)
      and (rin, rout) == (2501, 251) and digest == sha(out.read_bytes()), (rin, rout))
for bad in ('{"a": [1]}', '{}', '{"a": {}} x', '{"a": {"b": 1}'):
    p = root / "bad.json"
    p.write_text(bad)
    (root / "bad.out").unlink(missing_ok=True)
    check("cut refuses %r" % bad, refuses(m.keep_one_in, p, root / "bad.out", 10) == 2)

# 2. coherent copy
(root / "cp").mkdir()
n, digest, prefix = m.copy_coherent(m.LIVE / "state/budget.json", root / "cp/budget.json")
check("still .json copied whole", (n, digest, prefix) == (12, sha(b'{"spent": 1}'), False))
growing = m.LIVE / "dead/grow.jsonl"
growing.write_bytes(b'{"a": 1}\n' * 1000)
real_settle = m.settle


def settle_then_append(fo, fi=None):
    real_settle(fo, fi)
    if fi is not None and fi.name == str(growing):
        with open(growing, "ab") as g:
            g.write(b'{"a": 2}\n')


m.settle = settle_then_append
n, digest, prefix = m.copy_coherent(growing, root / "cp/grow.jsonl")
check("growing .jsonl copies its first-stat prefix", (n, prefix) == (9000, True)
      and digest == sha(b'{"a": 1}\n' * 1000), (n, prefix))


rewrites = iter(range(2, 10))


def settle_then_rewrite(fo, fi=None):
    """Same size, new content, written straight after the copy: size and mtime may not show it."""
    real_settle(fo, fi)
    if fi is not None and fi.name.endswith("budget.json"):
        with open(m.LIVE / "state/budget.json", "r+b") as fh:
            fh.write(b'{"spent": %d}' % next(rewrites))


m.settle = settle_then_rewrite
check("a .json changing during the copy is refused",
      refuses(m.copy_coherent, m.LIVE / "state/budget.json", root / "cp/b2.json") == 2)
m.settle = real_settle
(m.LIVE / "state/budget.json").write_text('{"spent": 1}')
growing.unlink()

# 3. build an arm from a synthetic seal (needs root and the tokenwatch user)
if AS_ROOT and TOKENWATCH is not None:
    rels = ["state/last_seen.json", "state/budget.json", "state/inclusion.json", "dead/dead.jsonl",
            "due/2026-12-23T11.jsonl"]
    for d in ("seal/state", "seal/dead", "seal/due"):
        (m.REPLAY / d).mkdir(parents=True)
    seal = {}
    for rel in rels:
        src = m.LIVE / rel
        if src.exists():
            b = src.read_bytes()
            (m.REPLAY / "seal" / rel).write_bytes(b)
            seal[rel] = {"bytes": len(b), "sha256": sha(b)}
        else:
            seal[rel] = None
    now = "2026-12-23T11:20:00+00:00"
    m.build_arm("a", now, seal)
    m.build_arm("b", now, seal)
    check("verify accepts a fresh arm a", refuses(m.cmd_verify, type("A", (), {"arm": "a"})) is None)
    check("verify accepts a fresh arm b", refuses(m.cmd_verify, type("A", (), {"arm": "b"})) is None)
    man_a = json.loads((m.REPLAY / "arm-a.manifest.json").read_bytes())
    man_b = json.loads((m.REPLAY / "arm-b.manifest.json").read_bytes())
    check("manifest carries the absent input as null", man_a["files"]["state/inclusion.json"] is None
          and man_a["utc"] == now)
    check("arm b has its own cut last_seen record", man_b["files"]["state/last_seen.json"]["bytes"]
          < man_a["files"]["state/last_seen.json"]["bytes"] and man_b["files"]["dead/dead.jsonl"]
          == man_a["files"]["dead/dead.jsonl"])
    uid, _ = m.tokenwatch()
    st = (m.REPLAY / "arm-a/state/budget.json").stat()
    check("arm files are the service user's, 0600", (st.st_uid, st.st_mode & 0o777) == (uid, 0o600))

    # 4. first-unexpected-state refusals, each restored before the next
    target = m.REPLAY / "arm-a/state/budget.json"
    original = target.read_bytes()
    target.write_bytes(original[:-1] + bytes([original[-1] ^ 1]))
    proc = subprocess.run([sys.executable, "-c", "import importlib.util,sys;from pathlib import Path;"
                           "s=importlib.util.spec_from_file_location('r',sys.argv[1]);m=importlib.util.module_from_spec(s);"
                           "s.loader.exec_module(m);m.REPLAY=Path(sys.argv[2]);m.cmd_verify(type('A',(),{'arm':'a'}))",
                           str(tool), str(m.REPLAY)], capture_output=True, text=True)
    line = json.loads(proc.stdout.strip().splitlines()[-1])
    check("flipped byte refused with the stated reason", proc.returncode == 2
          and line["reason"] == "arm a: state/budget.json sha256 mismatch", line)
    target.write_bytes(original)
    os.chown(target, uid, -1)
    os.chmod(target, 0o600)
    extra = m.REPLAY / "arm-a/due/extra.jsonl"
    extra.write_text("")
    check("an extra file is refused", refuses(m.cmd_verify, type("A", (), {"arm": "a"})) == 2)
    extra.unlink()
    os.chmod(target, 0o644)
    check("a wrong mode is refused", refuses(m.cmd_verify, type("A", (), {"arm": "a"})) == 2)
    os.chmod(target, 0o600)
    check("restored arm verifies again", refuses(m.cmd_verify, type("A", (), {"arm": "a"})) is None)
else:
    skip('sections 3-4', 'needs root and the tokenwatch user (build_arm and verify set and check its owner)')

# 5. every program the tool runs is named by absolute path, in every calling form (sh(...) and
# act(..., sh, ...)); a dry run only prints act() commands, so this is checked on the source itself
import ast
bare = []
for node in ast.walk(ast.parse(tool.read_text(encoding="utf-8"))):
    if not isinstance(node, ast.Call):
        continue
    args = node.args
    if isinstance(node.func, ast.Name) and node.func.id == "sh":
        prog = args[0] if args else None
    elif any(isinstance(x, ast.Name) and x.id == "sh" for x in args):
        i = [j for j, x in enumerate(args) if isinstance(x, ast.Name) and x.id == "sh"][0]
        prog = args[i + 1] if len(args) > i + 1 else None
    else:
        continue
    if isinstance(prog, ast.Constant) and isinstance(prog.value, str) and not prog.value.startswith("/"):
        bare.append((node.lineno, prog.value))
check("no program is run by a bare name", bare == [], bare)

# 6. slice membership (Langston condition 1) against a fake cgroup tree
def cg(base, members, direct=()):
    if base.exists():
        shutil.rmtree(base)
    base.mkdir(parents=True)
    (base / "cgroup.procs").write_text("".join("%s\n" % x for x in direct))
    (base / "memory.events").write_text("oom 0\noom_kill 0\n")
    for name, (pids, kills) in members.items():
        (base / name).mkdir()
        (base / name / "cgroup.procs").write_text("".join("%s\n" % x for x in pids))
        (base / name / "memory.events").write_text("oom %d\noom_kill %d\n" % (kills, kills))
    return m.slice_members(base)


fake, unit = root / "cg", m.UNIT_PREFIX + "a-0000.service"
b0 = cg(fake, {m.ANCHOR: (["41"], 0)})
check("clean slice: no faults", m.membership_faults(b0, cg(fake, {m.ANCHOR: (["41"], 0), unit: ([], 1)}), unit) == [])
check("a stranger member is a fault",
      any("members after" in f for f in m.membership_faults(b0, cg(fake, {m.ANCHOR: (["41"], 0), "x.service": (["9"], 0)}), unit)))
check("anchor oom_kill moving is a fault",
      any("anchor oom_kill" in f for f in m.membership_faults(b0, cg(fake, {m.ANCHOR: (["41"], 1)}), unit)))
check("a restarted anchor is a fault",
      any("anchor pids" in f for f in m.membership_faults(b0, cg(fake, {m.ANCHOR: (["77"], 0)}), unit)))
check("a live process left in the arm unit is a fault",
      any("still has processes" in f for f in m.membership_faults(b0, cg(fake, {m.ANCHOR: (["41"], 0), unit: (["5"], 0)}), unit)))
check("a process directly in the slice is a fault",
      any("directly" in f for f in m.membership_faults(b0, cg(fake, {m.ANCHOR: (["41"], 0)}, direct=["3"]), unit)))
extra0 = cg(fake, {m.ANCHOR: (["41"], 0), "y.service": (["8"], 0)})
check("a second member before the run is a fault", any("before" in f for f in m.membership_faults(extra0, extra0, unit)))

# 7. arm A gate (Langston condition 2)
rc = root / "receipts-test"
check("B refuses with no A receipt", refuses(m.arm_a_result, rc) == 2)
rc.mkdir()
(rc / "run-a-120000.json").write_text(json.dumps({"verdict": "PASS"}))
check("A receipt read back", m.arm_a_result(rc) == ("PASS", "run-a-120000.json"))
(rc / "run-a-120500.json").write_text(json.dumps({"verdict": "VOID"}))
check("two A receipts refused", refuses(m.arm_a_result, rc) == 2)

# 8. whole-cut census (Langston condition 2), on the synthetic live store
order = ["state/last_seen.json", "state/budget.json", "state/spend-journal-2026-12.jsonl", "due/x.jsonl"]
(m.LIVE / "state/budget.json").write_text('{"b": 1}')
(m.LIVE / "state/spend-journal-2026-12.jsonl").write_text('{"a": 1}\n')
(m.LIVE / "due/x.jsonl").write_text('{"d": 1}\n')
(m.LIVE / "dead/dead.jsonl").write_text('{"mint": "M1"}\n')
pre = m.cut_census(m.LIVE, order)
check("census covers every selected input and dead/", set(pre) == set(order) | {"dead/dead.jsonl"}, sorted(pre))
check("nothing moved: no redo", m.cut_moved(pre, m.cut_census(m.LIVE, order)) == ([], []))
with open(m.LIVE / "state/spend-journal-2026-12.jsonl", "a") as fh:
    fh.write('{"a": 2}\n')
check("an outside-dead .jsonl that grew is allowed, and named",
      m.cut_moved(pre, m.cut_census(m.LIVE, order)) == ([], ["state/spend-journal-2026-12.jsonl"]))
os.utime(m.LIVE / "state/budget.json", ns=(1, 1))
mv, _g = m.cut_moved(pre, m.cut_census(m.LIVE, order))
check("a state .json that moved redoes the cut", mv == ["state/budget.json"], mv)
pre = m.cut_census(m.LIVE, order)
with open(m.LIVE / "dead/dead.jsonl", "a") as fh:
    fh.write('{"mint": "M2"}\n')
mv, g = m.cut_moved(pre, m.cut_census(m.LIVE, order))
check("dead/ growing redoes the cut (dead must be frozen)", mv == ["dead/dead.jsonl"] and g == [], (mv, g))
pre = m.cut_census(m.LIVE, order)
(m.LIVE / "dead/other.jsonl").write_text("")
mv, _g = m.cut_moved(pre, m.cut_census(m.LIVE, order))
check("a new file in dead/ redoes the cut", mv == ["dead/other.jsonl appeared"], mv)
(m.LIVE / "dead/other.jsonl").unlink()
pre = m.cut_census(m.LIVE, order)
(m.LIVE / "due/x.jsonl").write_text("")
mv, _g = m.cut_moved(pre, m.cut_census(m.LIVE, order))
check("a .jsonl that shrank redoes the cut", mv == ["due/x.jsonl"], mv)
pre = m.cut_census(m.LIVE, order)
(m.LIVE / "due/x.tmp").write_text('{"d": 1}\n{"d": 2}\n{"d": 3}\n')   # made while the old inode is held
os.replace(m.LIVE / "due/x.tmp", m.LIVE / "due/x.jsonl")
post = m.cut_census(m.LIVE, order)
mv, _g = m.cut_moved(pre, post)
check("a replaced .jsonl (new inode) redoes the cut even though it grew",
      post["due/x.jsonl"][2] != pre["due/x.jsonl"][2] and post["due/x.jsonl"][0] > pre["due/x.jsonl"][0]
      and mv == ["due/x.jsonl"], (mv, pre["due/x.jsonl"], post["due/x.jsonl"]))
pre = m.cut_census(m.LIVE, order)
(m.LIVE / "due/x.jsonl").unlink()
mv, _g = m.cut_moved(pre, m.cut_census(m.LIVE, order))
check("a vanished input redoes the cut", mv == ["due/x.jsonl vanished"], mv)

# 8b. the retry loop itself (needs root: seal_cut chowns each copy to root): a dead/ write during
#     the first copy redoes the whole cut once
if AS_ROOT:
    pre_dead = (m.LIVE / "dead/dead.jsonl").read_bytes()
    order = ["state/last_seen.json", "state/budget.json", "state/spend-journal-2026-12.jsonl", "dead/dead.jsonl"]
    sealroot = m.REPLAY / "seal"
    if m.REPLAY.exists():
        shutil.rmtree(m.REPLAY)
    for d in ("state", "dead", "due"):
        (sealroot / d).mkdir(parents=True)
    real_copy, calls = m.copy_coherent, []


    def copy_once_disturbed(src, dst):
        out = real_copy(src, dst)
        calls.append(str(src))
        if len(calls) == 1:
            with open(m.LIVE / "dead/dead.jsonl", "a") as fh:
                fh.write('{"mint": "M9"}\n')
        return out


    m.copy_coherent = copy_once_disturbed
    seal, cut = {r: None for r in order}, {}
    got = refuses(m.seal_cut, order, seal, cut, 0)
    check("a cut disturbed once is redone, then sealed", got is None and cut.get("attempts") == 2
          and cut.get("dead_frozen") is True and all(seal[r] for r in order), (got, cut.get("attempts")))
    check("the sealed dead.jsonl is the post-disturbance file",
          (sealroot / "dead/dead.jsonl").read_bytes() == (m.LIVE / "dead/dead.jsonl").read_bytes() != pre_dead)


    def copy_always_disturbed(src, dst):
        out = real_copy(src, dst)
        with open(m.LIVE / "dead/dead.jsonl", "a") as fh:
            fh.write('{"mint": "MX"}\n')
        return out


    m.copy_coherent = copy_always_disturbed
    for r in order:
        (sealroot / r).unlink(missing_ok=True)
    seal, cut = {r: None for r in order}, {}
    check("a cut that keeps moving is refused after three tries", refuses(m.seal_cut, order, seal, cut, 0) == 2
          and cut == {} and not any((sealroot / r).exists() for r in order))
    m.copy_coherent = real_copy
    shutil.rmtree(m.REPLAY)
else:
    skip('section 8b', 'needs root (seal_cut chowns each seal copy to root:0)')

# 9. arm B share (Langston condition 3), with the measured 2026-12-23 sizes
present = {"state/last_seen.json": 84766811, "state/budget.json": 2164, "state/inclusion.json": 15152,
           "state/closed_months.json": 259, "state/journal_cursors.json": 108, "state/follow_up_cursor.json": 66,
           "state/spend-journal-2026-12.jsonl": 180094242, "dead/dead.jsonl": 449776728}
sizes = {"state/last_seen.json": 84766811, "state/spend-journal-2026-12.jsonl": 180094242,
         "state/promote.json": 40034239, "state/summary.json": 1888379}
s = m.bulk_share(present, sizes)
check("share counts only the state .json read whole",
      (s["whole_file_reads"], s["other_whole_file_reads"]) == (84784560, 17749), s)
check("measured share is above the threshold", s["share"] >= m.BULK_SHARE and s["share"] > 0.999, s["share"])
small = dict(present, **{"state/last_seen.json": 1000, "state/inclusion.json": 9000})
check("a small last_seen falls below the threshold", m.bulk_share(small, sizes)["share"] < m.BULK_SHARE)
src_text = tool.read_text(encoding="utf-8")


class PastShare(Exception):
    pass


def drive_setup(last_seen_bytes, other_bytes):
    """cmd_setup DRIVEN from its first line to the disk check (Langston 1585395612411494542 FINDING-1: a
    source-text check is beaten by commenting the gate out with its text kept). Everything before the share
    gate that needs root or the live host is faked; the share gate, its inputs and the SIGHUP line run as
    written. Returns (outcome, refused reason, SIGHUP disposition at the first check after it)."""
    dl = root / "setup-live"
    shutil.rmtree(dl, ignore_errors=True)
    for d in ("state", "dead"):
        (dl / d).mkdir(parents=True)
    (dl / "state/last_seen.json").write_bytes(b"x" * last_seen_bytes)
    (dl / "state/inclusion.json").write_bytes(b"x" * other_bytes)
    (dl / "dead/dead.jsonl").write_bytes(b"{}\n")
    seen = []

    def euid():
        seen.append(signal.getsignal(signal.SIGHUP))
        return 0

    def past(*_a):
        raise PastShare()

    names = ("LIVE", "REPLAY", "DRY", "census", "our_units", "parse_now", "tool_sha256", "tool_pin_refusal",
             "check_pins", "installed_memory_max", "select_inputs", "disk_refusal")
    saved = {k: getattr(m, k) for k in names}
    saved_euid = m.os.geteuid
    signal.signal(signal.SIGHUP, signal.SIG_DFL)
    m.LIVE, m.REPLAY, m.DRY = dl, root / "setup-replay-absent", True
    m.census, m.our_units, m.parse_now = (lambda: {}), (lambda: []), (lambda _n: "2026-12-23T18:20:00+00:00")
    m.tool_sha256, m.tool_pin_refusal, m.check_pins = (lambda: "0" * 64), (lambda *_a: None), (lambda: None)
    m.installed_memory_max = lambda: m.MEMORY_MAX
    m.select_inputs = lambda _now: ["state/last_seen.json", "state/inclusion.json", "dead/dead.jsonl"]
    m.disk_refusal = past
    m.os.geteuid = euid
    try:
        try:
            code, reason = refusal(m.cmd_setup, argparse.Namespace(now=None))
            outcome = "refused" if code is not None else "returned"
        except PastShare:
            outcome, reason = "past-share", None
    finally:
        for k, v in saved.items():
            setattr(m, k, v)
        m.os.geteuid = saved_euid
        signal.signal(signal.SIGHUP, signal.SIG_DFL)
    return outcome, reason, (seen[0] if seen else None)


got = drive_setup(1000, 9000)
check("setup refuses below the threshold (driven through cmd_setup)",
      got[0] == "refused" and "arm B would be a null arm" in (got[1] or ""), got)
got = drive_setup(9000, 1000)
check("setup goes past the threshold above it (driven)", got[0] == "past-share", got)
check("setup ignores SIGHUP before its first check (driven)", got[2] == signal.SIG_IGN, got[2])

# 10. installed cap (Langston condition 4)
real_sh = m.sh
for value, ok in (("536870912", True), ("infinity", False), ("268435456", False), ("", False)):
    m.sh = lambda *a, check=True, v=value: type("P", (), {"stdout": v + "\n", "returncode": 0})()
    try:
        got = refuses(m.installed_memory_max)
    except Exception as exc:   # a crash is a failed check, never a pass
        got = "crash: %r" % exc
    check("installed MemoryMax %r %s" % (value, "accepted" if ok else "refused"),
          (got is None) if ok else (got == 2), got)
m.sh = real_sh
check("setup and run both read the installed cap (source)", src_text.count("= installed_memory_max()") == 2)
setup_src = src_text[src_text.index("def cmd_setup(a):"):]
setup_src = setup_src[:setup_src.index("\ndef ")]
check("setup's SIGHUP line is its first statement, so it precedes every mkdir (source, beside the driven check)",
      setup_src.splitlines()[1].strip().startswith("signal.signal(signal.SIGHUP, signal.SIG_IGN)"))

# 11. grade()
N = m.STARTUP_MARKS
full = {"marks": ["s%d" % i for i in range(N)], "samples": 3}
check("grade: A PASS on a kill", m.grade("a", 1, {}, 137, None, []) == "PASS")
check("grade: a live move outranks every other verdict",
      m.grade("a", 1, {}, 137, None, ["s"], ["x"], ["state/b.json"]) == "UNGRADED: a live input moved during the arm: state/b.json")
check("grade: A VOID without a kill", m.grade("a", 0, full, 0, None, []).startswith("VOID"))
check("grade: B complete", m.grade("b", 0, full, 0, "PASS", []) == "no kill, complete")
check("grade: B killed names the last stage", m.grade("b", 1, {"marks": ["s0", "s1"], "samples": 3}, 137, "PASS", [])
      == "killed or incomplete after s1")
check("grade: C PASS", m.grade("c", 0, full, 0, "PASS", []) == "PASS")
check("grade: C FAIL on a kill", m.grade("c", 1, full, 137, "PASS", []) == "FAIL")
check("grade: C FAIL on a non-zero exit", m.grade("c", 0, full, 1, "PASS", []) == "FAIL")
check("grade: C FAIL one stage short", m.grade("c", 0, {"marks": full["marks"][:-1], "samples": 3}, 0, "PASS", []) == "FAIL")
dup = {"marks": full["marks"][:-1] + [full["marks"][0]], "samples": 3}   # N rows, N-1 distinct
check("grade: a repeated stage never counts twice (C)", len(dup["marks"]) == N and m.grade("c", 0, dup, 0, "PASS", []) == "FAIL")
check("grade: a repeated stage never counts twice (B)", m.grade("b", 0, dup, 0, "PASS", []).startswith("killed or incomplete"))
check("grade: too few samples is UNGRADED", m.grade("c", 0, {"marks": full["marks"], "samples": m.MIN_SAMPLES - 1}, 0, "PASS", [])
      .startswith("UNGRADED: %d periodic samples" % (m.MIN_SAMPLES - 1)))
for arm in "bc":
    g = m.grade(arm, 0, full, 0, "VOID: x", [])
    check("grade: arm A not PASS forces %s UNGRADED" % arm.upper(), g == "UNGRADED: arm A did not establish the kill (VOID: x)", g)
    g = m.grade(arm, 0, full, 0, None, [])
    check("grade: no arm-A verdict forces %s UNGRADED" % arm.upper(), g.startswith("UNGRADED: arm A did not establish"), g)
check("grade: a membership fault overrides every arm",
      all(m.grade(x, 1, full, 0, "PASS", ["stranger"]) == "UNGRADED: the slice delta is not this arm's alone: stranger" for x in "abc"))

# 12. read_marks()
rm_dir = root / "marks"
rm_dir.mkdir()
def jl(name, rows, tail=""):
    f = rm_dir / name
    f.write_text("".join(json.dumps(r) + chr(10) for r in rows) + tail, encoding="utf-8")
    return f
rows = [{"kind": "mark", "stage": "s%d" % i, "memory_peak": 100 + i} for i in range(N)]
r = m.read_marks(jl("complete.jsonl", rows))
check("read_marks: complete", r["marks"] == ["s%d" % i for i in range(N)] and r["refused"] is None and r["peak_bytes"] == 100 + N - 1, r)
r = m.read_marks(jl("torn.jsonl", rows[:3], tail='{"kind": "mark", "st'))
check("read_marks: a torn last row ends the read, what came before stands", r["marks"] == ["s0", "s1", "s2"], r)
r = m.read_marks(jl("sampled.jsonl", [rows[0], {"kind": "sample", "memory_peak": 900}, rows[1], {"kind": "sample", "memory_peak": 50}]))
check("read_marks: periodic samples counted, peak over every row", r["samples"] == 2 and r["peak_bytes"] == 900 and r["marks"] == ["s0", "s1"], r)
r = m.read_marks(jl("refused.jsonl", [rows[0], {"kind": "mark", "stage": "refused", "error": "MemoryError"}]))
check("read_marks: a refused mark is not a stage", r["marks"] == ["s0"] and r["refused"] == "MemoryError", r)
r = m.read_marks(rm_dir / "absent.jsonl")
check("read_marks: a missing file grades nothing", r == {"rows": 0} and m.grade("c", 0, r, 0, "PASS", []).startswith("UNGRADED"), r)
# P10 receipt fix (Langston 1585657228038504462): the high-water is the MAX over mark rows, never the last row - the
# killed arm's last row is a sample, which carries no ru_maxrss_kib - and an absent figure is None, never 0
st = lambda a, s, k, p: {"anon": a, "slab_unreclaimable": s, "kernel_stack": k, "pagetables": p, "file": 999}
killed = [{"kind": "start"}, {"kind": "mark", "stage": "s0", "ru_maxrss_kib": 5000, "stat": st(10, 1, 1, 1)},
          {"kind": "mark", "stage": "s1", "ru_maxrss_kib": 9000, "stat": st(30, 2, 1, 1)},
          {"kind": "sample", "memory_peak": 700, "stat": st(80, 3, 2, 1)}]
r = m.read_marks(jl("killed.jsonl", killed, tail='{"kind": "sample", "me'))
check("read_marks: a killed arm (last row a sample, then torn) keeps the mark-row rss high-water",
      r["rss_max_kib"] == 9000 and r["last_kind"] == "sample", r)
check("read_marks: anon and the four-term are maxima over every row carrying them (file is not a term)",
      r["anon_max_bytes"] == 80 and r["four_term_max_bytes"] == 86 and r["peak_bytes"] == 700, r)
check("read_marks: a sample row's ru_maxrss_kib is not read (the key belongs to marks)",
      m.read_marks(jl("samprss.jsonl", [{"kind": "sample", "ru_maxrss_kib": 77}]))["rss_max_kib"] is None)
r = m.read_marks(jl("bare.jsonl", [{"kind": "mark", "stage": "s0"}, {"kind": "sample"}]))
check("read_marks: no cgroup, no stat, no rss -> every figure None, never a measured 0",
      r["peak_bytes"] is None and r["rss_max_kib"] is None and r["anon_max_bytes"] is None
      and r["four_term_max_bytes"] is None, r)
r = m.read_marks(jl("partial.jsonl", [{"kind": "sample", "stat": {"anon": 50, "slab_unreclaimable": 1}}]))
check("read_marks: a row missing a four-term key gives anon but no four-term", r["anon_max_bytes"] == 50
      and r["four_term_max_bytes"] is None, r)
check("read_marks: a zero reading is a measured zero, not absent",
      m.read_marks(jl("zero.jsonl", [{"kind": "mark", "stage": "s0", "memory_peak": 0}]))["peak_bytes"] == 0)
check("read_marks: no last_rss_kib key survives (its readers would read the wrong row)", "last_rss_kib" not in r, r)

# 13. live_running()
states = {"token-watch-followup.service": "activating", "token-watch-summary.service": "inactive"}
check("live_running: follow-up activating", m.live_running(states.get) == ["token-watch-followup.service=activating"])
states = {"token-watch-followup.service": "failed", "token-watch-summary.service": "deactivating"}
check("live_running: summary deactivating", m.live_running(states.get) == ["token-watch-summary.service=deactivating"])
check("live_running: inactive and failed are not running",
      m.live_running({"token-watch-followup.service": "inactive", "token-watch-summary.service": "failed"}.get) == [])
check("live_running: both live units are checked", set(m.LIVE_UNITS) == {"token-watch-followup.service", "token-watch-summary.service"})
def drive_guard(minute, live_state):
    """guard_window DRIVEN (FINDING-1): only the clock and systemctl are faked."""
    class Clock(m.datetime):
        @classmethod
        def now(cls, tz=None):
            return m.datetime(2026, 12, 23, 18, minute, tzinfo=tz)
    saved = (m.sh, m.datetime)
    m.datetime = Clock
    m.sh = lambda *c, check=True: type("P", (), {"stdout": live_state.get(c[2], "inactive") + "\n",
                                                 "returncode": 0})()
    try:
        return refusal(m.guard_window)
    finally:
        m.sh, m.datetime = saved


# All four running states, written out here rather than read from the launcher, so a state
# dropped from RUNNING_STATES fails this check instead of shrinking the loop (Langston, 21:20Z).
DRIVEN_RUNNING = ("active", "activating", "deactivating", "reloading")
check("RUNNING_STATES is exactly the four driven states", set(m.RUNNING_STATES) == set(DRIVEN_RUNNING), m.RUNNING_STATES)
for unit in m.LIVE_UNITS:
    for state in DRIVEN_RUNNING:
        got = drive_guard(20, {unit: state})
        check("guard_window refuses %s=%s inside the window (driven)" % (unit, state),
              got[0] == 2 and (got[1] or "").startswith("a live token-watch unit is running: ") and unit in got[1], got)
check("guard_window passes with both live units inactive (driven)", drive_guard(20, {}) == (None, None))
check("guard_window passes on failed units (driven)", drive_guard(20, {u: "failed" for u in m.LIVE_UNITS}) == (None, None))
got = drive_guard(10, {})
check("guard_window refuses outside :15-:40 (driven)", got[0] == 2 and (got[1] or "").startswith("run only between"), got)

# 14. cmd_run's gates, DRIVEN THROUGH cmd_run, on systemd bytes recorded from real transient units
#     (p10_systemd_recorded.json; Langston 1585364183124410420 (d)). The 2026-12-23 18:15Z slot refused every
#     run on the armed deadman timer; only systemctl is faked, and only with what systemd itself printed.
rec = json.loads((tool.parent / "p10_systemd_recorded.json").read_text())
DM_T, DM_S, ARM_U = m.DEADMAN + ".timer", m.DEADMAN + ".service", m.UNIT_PREFIX + "a-0123abcd.service"


class Reached(Exception):
    pass


class PastName(Exception):
    pass


LAST_ROWS = []


def drive(label, arm="a", past_verify=False, urandom=None, dry_cg=None, live="inactive", run=None):
    """cmd_run on one recorded snapshot. Default: cmd_verify is the stop ("reached-verify"). past_verify lets
    cmd_run go on to build the unit name (with urandom, if given, replacing os.urandom) and stops at the first
    read after the name check, slice_path ("past-name"). dry_cg instead points slice_path at a fake cgroup
    tree and sets DRY, so cmd_run reads members, the anchor's swap cap and the counters, and returns at the
    dry print ("returned"). run, with dry_cg, clears DRY and replaces subprocess.run, so cmd_run runs the
    whole non-dry path on the fake tree: the arm's systemd-run is that function. The printed rows are left
    in LAST_ROWS."""
    snap = rec[label]

    def fake_sh(*cmd, check=True):
        c = list(cmd)
        if c[:3] == ["/usr/bin/systemctl", "list-units", "--all"]:
            out = snap["list_units"]
        elif c[1:2] == ["is-active"] and c[2] in snap["is_active"]:
            out = snap["is_active"][c[2]]
        elif c[1:2] == ["is-active"] and c[2] == m.ANCHOR:
            out = "active\n"            # not recorded: the anchor's own check precedes both gates
        elif c[1:2] == ["is-active"] and c[2] in m.LIVE_UNITS:
            out = live + "\n"          # guard_window's live-unit check, also before the gates
        elif c[1:3] == ["show", "-p"]:
            out = "%d\n" % m.MEMORY_MAX
        elif run is not None and c[1:2] in (["stop"], ["reset-failed"]):
            out = ""                    # cmd_run's own cleanup after the arm's systemd-run
        else:
            raise AssertionError("drive(%s): unexpected command %r" % (label, c))
        return type("P", (), {"stdout": out, "stderr": "", "returncode": 0})()

    class Clock(m.datetime):
        @classmethod
        def now(cls, tz=None):
            return m.datetime(2026, 12, 23, 18, 20, tzinfo=tz)

    def reached(_a):
        raise Reached()

    def past_name():
        raise PastName()

    gate = root / "gate-replay"
    if past_verify and not (gate / ("arm-%s.manifest.json" % arm)).exists():
        gate.mkdir(exist_ok=True)
        (gate / ("arm-%s.manifest.json" % arm)).write_text(json.dumps({"utc": "2026-12-23T18:20:00+00:00", "files": {}}))
    saved = (m.sh, m.os.geteuid, m.datetime, m.cmd_verify, m.REPLAY, m.os.urandom, m.slice_path, m.DRY,
             m.subprocess.run)
    m.sh, m.os.geteuid, m.datetime, m.REPLAY = fake_sh, (lambda: 0), Clock, gate
    m.cmd_verify = (lambda _a: None) if past_verify else reached
    m.slice_path = (lambda: dry_cg) if dry_cg is not None else past_name
    m.DRY = dry_cg is not None and run is None
    if run is not None:
        m.subprocess.run = run
    if urandom is not None:
        m.os.urandom = urandom
    buf = io.StringIO()
    LAST_ROWS.clear()
    try:
        with contextlib.redirect_stdout(buf):
            m.cmd_run(argparse.Namespace(arm=arm))
        LAST_ROWS.extend(json.loads(x) for x in buf.getvalue().splitlines() if x.startswith("{"))
        return ("returned", None)
    except Reached:
        return ("reached-verify", None)
    except PastName:
        return ("past-name", None)
    except SystemExit:
        rows = [json.loads(x) for x in buf.getvalue().splitlines() if x.startswith("{")]
        return ("refused", next((r["reason"] for r in rows if r.get("event") == "refused"), None))
    finally:
        (m.sh, m.os.geteuid, m.datetime, m.cmd_verify, m.REPLAY, m.os.urandom, m.slice_path, m.DRY,
         m.subprocess.run) = saved


# The recording itself (Langston 1585382334046150737 ask 2): a recording taken from a FAILED systemd-run
# would show "no deadman" and silently become the fixture, and the recorder's cleanup claim was unchecked.
check("recorded: both systemd-run calls returned 0", (rec["arm_deadman_rc"], rec["arm_unit_rc"]) == (0, 0),
      (rec["arm_deadman_rc"], rec["arm_unit_rc"]))
clean = rec["6_clean"]
check("recorded: nothing of ours is left after cleanup (6_clean)",
      clean["list_units"] == "" and set(clean["is_active"].values()) == {"inactive\n"}, clean)
armed = rec["1_deadman_armed"]
check("recorded: the armed deadman timer is listed and reads active (the 18:15Z blocker)",
      DM_T in armed["list_units"] and armed["is_active"][DM_T] == "active\n", armed["is_active"])
got = drive("1_deadman_armed")
check("cmd_run: deadman armed, no arm running -> passes both gates", got == ("reached-verify", None), got)
got = drive("2_deadman_armed_arm_active")
check("cmd_run: a real arm unit active -> refuses 'another arm is running'",
      got[0] == "refused" and "another arm is running" in got[1] and ARM_U in got[1], got)
got = drive("3_deadman_armed_arm_stopped")
check("cmd_run: the arm unit stopped -> passes both gates", got == ("reached-verify", None), got)
got = drive("0_nothing")
check("cmd_run: no deadman -> refuses 'not armed'", got[0] == "refused" and "deadman timer is not armed" in got[1], got)
got = drive("4_deadman_fired_service_running")
check("cmd_run: the deadman fired, its teardown running -> refuses 'teardown is in flight'",
      got[0] == "refused" and "a teardown is in flight" in got[1], got)
got = drive("5_deadman_fired_service_done")
check("cmd_run: the deadman fired and finished -> refuses 'not armed'",
      got[0] == "refused" and "deadman timer is not armed" in got[1], got)
# The name check, DRIVEN (ask 1): a presence check on the source passed with the gate commented out.
got = drive("1_deadman_armed", past_verify=True)
check("cmd_run: a real 8-hex unit name passes the name check", got == ("past-name", None), got)
got = drive("1_deadman_armed", past_verify=True, urandom=lambda n: bytes(3))
check("cmd_run: a 6-hex unit name is refused by the name check",
      got[0] == "refused" and "does not match ARM_UNIT" in got[1] and "a-000000.service" in got[1], got)
# The whole dry path on a fake slice: members, the anchor's swap cap from its cgroup, the counters, the print.
dcg = root / "dry-cg"
cg(dcg, {m.ANCHOR: (["41"], 0)})
(dcg / "memory.events").write_text("low 0\nhigh 0\nmax 3\noom 1\noom_kill 1\noom_group_kill 0\n")
(dcg / "memory.stat").write_text("anon 1\nworkingset_refault_anon 7\npgmajfault 9\n")
(dcg / m.ANCHOR / "memory.swap.max").write_text("0\n")
got = drive("1_deadman_armed", past_verify=True, dry_cg=dcg)
start = next((r for r in LAST_ROWS if r.get("event") == "run-start"), {})
dry = [r["action"] for r in LAST_ROWS if r.get("event") == "dry"]
check("cmd_run dry: reaches the dry print on a ready slice", got == ("returned", None), got)
check("cmd_run dry: run-start carries the anchor's swap cap, the counters and the one member",
      start.get("anchor_swap_max") == "0" and start.get("store") == m.HOST["store"]
      and start.get("counters") == {"oom_kill": 1, "oom": 1, "max": 3, "workingset_refault_anon": 7, "pgmajfault": 9}
      and list(start.get("members", {}).get("children", {})) == [m.ANCHOR], start)
check("cmd_run dry: the printed action caps swap at 0 and captures at stop",
      len(dry) == 1 and "--property=MemorySwapMax=0" in dry[0] and "--property=ExecStopPost=" in dry[0], dry)
(dcg / m.ANCHOR / "memory.swap.max").write_text("max\n")
got = drive("1_deadman_armed", past_verify=True, dry_cg=dcg)
check("cmd_run dry: an anchor that could swap is refused",
      got[0] == "refused" and "anchor's memory.swap.max is 'max'" in got[1], got)
# B and C with both gates clear stop at arm A's receipt check: that refusal is what a dry run of b or c prints.
for arm in "bc":
    got = drive("1_deadman_armed", arm=arm)
    check("cmd_run: arm %s with both gates clear refuses 'arm A must run first'" % arm,
          got[0] == "refused" and "arm A must run first, exactly once: 0 run-a receipts" in got[1], got)

# 14b. The live cut census around a REAL arm (KD-261; Langston 1585406597797257337, PM 21:23Z), driven through
# cmd_run's non-dry path with the arm's systemd-run replaced. The arm itself cannot reach the live store
# (InaccessiblePaths); this proves the census that records the result, and that one move stops later arms.
(dcg / m.ANCHOR / "memory.swap.max").write_text("0\n")
rcpt = m.CUSTODY / "receipts"
m.CUSTODY.mkdir(parents=True, exist_ok=True)   # setup makes it on staging; write_receipt makes only receipts/
check("cmd_run dry: run-start counts the live cut it will compare after the arm",
      start.get("live_cut_files") == len(m.cut_census(m.LIVE, [])), start.get("live_cut_files"))


def fake_arm(touch):
    """The arm's systemd-run: optionally touch the live store, then leave a clean swapless capture, so the
    only possible refusal left is the live census."""
    def run(cmd, capture_output=True, text=True):
        if touch:
            touch()
        (gate_arm := m.REPLAY / "arm-a").mkdir(exist_ok=True)
        (gate_arm / m.STOPPOST).write_text("== memory.swap.max\n0\n== memory.max\n%d\n" % m.MEMORY_MAX)
        return type("P", (), {"stdout": "", "stderr": "", "returncode": 0})()
    return run


def last_run_receipt():
    found = sorted(rcpt.glob("run-a-*.json")) if rcpt.exists() else []
    return json.loads(found[-1].read_text()) if found else {}


shutil.rmtree(rcpt, ignore_errors=True)
got = drive("1_deadman_armed", past_verify=True, dry_cg=dcg, run=fake_arm(None))
body = last_run_receipt()
check("cmd_run real: an arm that touches nothing finishes without a refusal", got == ("returned", None), got)
check("cmd_run real: an arm that touches nothing records an empty live move list",
      body.get("swap_faults") == [] and body.get("live_moved") == [] and body.get("live_grown") == [] and "live input" not in str(body.get("verdict"))
      and body.get("live_cut_files") == len(m.cut_census(m.LIVE, [])), body.get("verdict"))
shutil.rmtree(rcpt, ignore_errors=True)
probe = m.LIVE / "dead" / "p10-selftest-appeared.json"
got = drive("1_deadman_armed", past_verify=True, dry_cg=dcg, run=fake_arm(lambda: probe.write_text("{}")))
body = last_run_receipt()
check("cmd_run real: a dead/ file appearing during the arm is recorded and the arm is UNGRADED",
      body.get("live_moved") == ["dead/p10-selftest-appeared.json appeared"]
      and body.get("verdict") == "UNGRADED: a live input moved during the arm: dead/p10-selftest-appeared.json appeared",
      (body.get("live_moved"), body.get("verdict")))
check("cmd_run real: that arm refuses on the live move alone (no swap or membership fault)",
      got == ("refused", "slice membership, swap cap or live store: dead/p10-selftest-appeared.json appeared")
      and body.get("swap_faults") == [] and body.get("membership_faults") == [], got)
for arm in "abc":
    got = drive("1_deadman_armed", arm=arm)
    check("cmd_run: after a live move, arm %s refuses before anything else runs" % arm,
          got[0] == "refused" and got[1].startswith("a live input moved during an earlier arm; no further arm runs: run-a-"), got)
probe.unlink()
shutil.rmtree(rcpt, ignore_errors=True)
shutil.rmtree(root / "gate-replay" / "arm-a", ignore_errors=True)
lm = root / "receipts-live"
check("live_moves: no receipts directory is no move", m.live_moves(lm) == [])
lm.mkdir()
(lm / "run-a-120000.json").write_text(json.dumps({"verdict": "PASS"}))
check("live_moves: a receipt without the field is no move", m.live_moves(lm) == [])
(lm / "run-b-121000.json").write_text("{torn")
check("live_moves: an unreadable receipt refuses", refuses(m.live_moves, lm) == 2)

# 15. custody copies beside the tool, and the STARTUP_MARKS coupling
cust = tool.parent / "p10_custody"
for (where, rel), pin in sorted(m.PINS.items()):
    if where != "custody":
        continue
    f = cust / Path(rel).name
    got = hashlib.sha256(f.read_bytes()).hexdigest() if f.exists() else None
    check("custody copy %s matches its PIN" % f.name, got == pin, got)
# STARTUP_MARKS: the launcher grades "complete" against a count; the runner emits a tuple. Read the tuple
# from the pinned runner copy without importing it (it imports the sampler), and require them to agree.
marks_node = next(n.value for n in ast.parse((cust / Path(m.RUNNER).name).read_text(encoding="utf-8")).body
                  if isinstance(n, ast.Assign) and any(getattr(t, "id", None) == "STARTUP_MARKS" for t in n.targets))
runner_marks = ast.literal_eval(marks_node)
check("STARTUP_MARKS equals the runner's distinct stages", m.STARTUP_MARKS == len(set(runner_marks)) == len(runner_marks),
      (m.STARTUP_MARKS, len(runner_marks), len(set(runner_marks))))

# 16. off-staging conditions (Langston 1585383412603289691 conditions 1-3; 1585384380027895809 Q2)
cmd16 = m.arm_command("a", m.UNIT_PREFIX + "a-0123abcd.service", m.REPLAY / "arm-a.manifest.json", "0" * 64,
                      "2026-12-23T18:20:00+00:00")
check("arm command caps swap at 0 beside the installed MemoryMax",
      "--property=MemorySwapMax=0" in cmd16 and "--property=MemoryMax=%d" % m.MEMORY_MAX in cmd16, cmd16)
post = [c for c in cmd16 if c.startswith("--property=ExecStopPost=")]
check("arm command writes its own cgroup files into the arm directory at stop",
      len(post) == 1 and str(m.REPLAY / "arm-a" / m.STOPPOST) in post[0] and m.STOPPOST_PY in post[0], post)
check("the stop-post code holds nothing systemd's Exec parser rewrites (double quote, dollar, percent, backslash)",
      not any(ch in m.STOPPOST_PY for ch in '"$%\\'))
seen, real_sh = [], m.sh
m.sh = lambda *c, check=True: seen.append(list(c)) or type("P", (), {"stdout": "", "returncode": 0})()
m.start_anchor()
m.sh = real_sh
check("the anchor caps swap at 0", seen and "--property=MemorySwapMax=0" in seen[0], seen)
out16 = root / "stoppost-test.txt"
proc = subprocess.run([sys.executable, "-B", "-c", m.STOPPOST_PY, str(out16), "memory.events", "no.such.file"],
                      capture_output=True, text=True)
got = m.read_stoppost(out16)
check("the stop-post code runs on this kernel and reads its own cgroup",
      proc.returncode == 0 and got is not None and set(got) == {"memory.events", "no.such.file"}
      and got["no.such.file"] == "MISSING" and "oom_kill" in got["memory.events"], (proc.returncode, proc.stderr[-200:], got))
check("no stop-post file reads as None", m.read_stoppost(root / "absent-stoppost.txt") is None)
capped = {"memory.swap.max": "0", "memory.max": str(m.MEMORY_MAX)}
check("swap faults: none on a swapless arm at the installed cap", m.swap_faults(capped) == [])
check("swap faults: swap.max of max is a fault",
      any("swap.max" in f for f in m.swap_faults(dict(capped, **{"memory.swap.max": "max"}))))
check("swap faults: a cap other than the installed one is a fault",
      any("memory.max" in f for f in m.swap_faults(dict(capped, **{"memory.max": "max"}))))
check("swap faults: no capture is a fault", m.swap_faults(None) != [])
check("grade: a swap fault leaves A UNGRADED even with a kill",
      m.grade("a", 1, {}, 137, None, [], ["arm memory.swap.max is 'max', not 0"]).startswith("UNGRADED"))
tp = root / "pin-test.py"
tp.write_bytes(b"x")
check("tool pin: a missing custody copy refuses", m.tool_pin_refusal("0" * 64, root / "absent.py") is not None)
check("tool pin: different bytes refuse", m.tool_pin_refusal("0" * 64, tp) is not None)
check("tool pin: the same bytes pass", m.tool_pin_refusal(sha(b"x"), tp) is None)
G = 1 << 30
check("disk: below the 12 GiB floor refuses even when the copy fits", m.disk_refusal(12 * G - 1, G) is not None)
check("disk: at the floor passes", m.disk_refusal(12 * G, G) is None)
check("disk: a copy larger than the floor needs its own size", m.disk_refusal(20 * G, 21 * G) is not None)
wdir = root / "watched"
(wdir / "x").mkdir(parents=True)
(wdir / "x" / "f").write_bytes(b"12345")
got = m.watched([str(wdir), str(root / "nope")])
check("watched: files and bytes, an absent path is None", got == {str(wdir): [1, 5], str(root / "nope"): None}, got)
check("watched paths are recorded, never part of the footprint",
      "watched" not in m.footprint({"replay": 1, "custody": 2, "units": [], "procs": [], "live": {}, "watched": got}))


class FakePwd:
    def __init__(self, users):
        self.users = users

    def getpwnam(self, name):
        if name not in self.users:
            raise KeyError(name)
        uid, shell = self.users[name]
        return type("R", (), {"pw_uid": uid, "pw_gid": uid, "pw_shell": shell})()


hf, real_pwd, nolog = root / "host.json", m.pwd, "/usr/sbin/nologin"


def host_try(users, body):
    m.pwd = FakePwd(users)
    if hf.exists():
        hf.unlink()
    if body is not None:
        hf.write_text(body if isinstance(body, str) else json.dumps(body))
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            return ("ok", m.load_host(hf))
    except SystemExit:
        return ("refused", buf.getvalue())
    finally:
        m.pwd = real_pwd


good = {"store": "SYNTHETIC", "user": "nobody", "watch": ["/srv/x"]}
check("host: no file is the live host",
      host_try({"tokenwatch": (999, nolog)}, None)
      == ("ok", {"store": "LIVE", "user": "tokenwatch", "watch": ["/srv/token-watch-review"]}))
check("host: a SYNTHETIC setting on a host with no tokenwatch account is accepted",
      host_try({"nobody": (65534, nolog)}, good) == ("ok", good))
check("host: refused on a host that has a tokenwatch account",
      host_try({"tokenwatch": (999, nolog), "nobody": (65534, nolog)}, good)[0] == "refused")
check("host: an account with a login shell is refused",
      host_try({"kyle": (1000, "/bin/bash")}, dict(good, user="kyle"))[0] == "refused")
check("host: root is refused", host_try({"root": (0, nolog)}, dict(good, user="root"))[0] == "refused")
check("host: an unknown account is refused", host_try({}, good)[0] == "refused")
check("host: store must say SYNTHETIC", host_try({"nobody": (65534, nolog)}, dict(good, store="LIVE"))[0] == "refused")
check("host: an extra key is refused", host_try({"nobody": (65534, nolog)}, dict(good, extra=1))[0] == "refused")
check("host: a relative watch path is refused",
      host_try({"nobody": (65534, nolog)}, dict(good, watch=["srv"]))[0] == "refused")
check("host: unreadable JSON is refused", host_try({"nobody": (65534, nolog)}, "{")[0] == "refused")

print("SELFTEST %d/%d passed%s" % (sum(results), len(results),
                                   "; SKIPPED %s" % ", ".join(skipped) if skipped else ""))
sys.exit(1 if not all(results) else 3 if skipped else 0)
