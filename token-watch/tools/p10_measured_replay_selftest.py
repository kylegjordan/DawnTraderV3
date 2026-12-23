#!/usr/bin/env python3
"""Self-test for p10_measured_replay.py on Linux, as root, against SYNTHETIC inputs under a test root.

It never reads the live store: LIVE and REPLAY are pointed at directories under the given test root
before any function runs. What it proves:
  1. the streaming last_seen cut keeps 1 entry in KEEP_EVERY, in order, and refuses malformed shapes;
  2. copy_coherent copies a still .json exactly, copies only the first-stat prefix of a growing .jsonl,
     and refuses a .json that changes during the copy;
  3. build_arm writes a private arm whose manifest matches its files, which verify accepts;
  4. verify refuses on the FIRST unexpected state: a flipped byte (same size), an extra file, a wrong mode;
  5. the arm-B cut gives a different last_seen with its own correct manifest record;
  6. the slice-membership check faults on a stranger member, a moved or restarted anchor, a process left in
     the arm unit, or a process directly in the slice, and passes a clean slice;
  7. B and C refuse to start without exactly one arm-A receipt;
  8. no program is run by a bare name, in either calling form (checked on the source).
Usage: python3 p10_measured_replay_selftest.py <tool path> <empty test root>   (exit 0 = all passed)
"""

import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

tool, root = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
if os.geteuid() != 0 or any(root.iterdir()):
    sys.exit("run as root against an empty test root")
spec = importlib.util.spec_from_file_location("replay", tool)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
m.LIVE, m.REPLAY, m.CUSTODY = root / "live", root / "replay", root / "custody"
results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + (" :: " + str(detail) if detail else ""), flush=True)


def refuses(fn, *args):
    try:
        fn(*args)
    except SystemExit as exc:
        return exc.code
    return None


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

# 3. build an arm from a synthetic seal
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

# --- every program the tool runs is named by absolute path, in every calling form (sh(...) and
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

# --- slice membership (Langston condition 1) against a fake cgroup tree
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

# --- arm A gate (Langston condition 2)
rc = root / "receipts-test"
check("B refuses with no A receipt", refuses(m.arm_a_result, rc) == 2)
rc.mkdir()
(rc / "run-a-120000.json").write_text(json.dumps({"verdict": "PASS"}))
check("A receipt read back", m.arm_a_result(rc) == ("PASS", "run-a-120000.json"))
(rc / "run-a-120500.json").write_text(json.dumps({"verdict": "VOID"}))
check("two A receipts refused", refuses(m.arm_a_result, rc) == 2)

print("SELFTEST %d/%d passed" % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
