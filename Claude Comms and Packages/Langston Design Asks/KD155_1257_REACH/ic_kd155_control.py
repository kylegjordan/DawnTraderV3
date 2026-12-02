"""KD-155 positive control: drive the REAL promote.run on a scratch root with
token_state stubbed, then run ic_kd155.py on that root and compare to the
answer predicted BEFORE running.

file 1 (equal-length rows): A no_pairs, B C D resolved.
  run 1: A deferred, not consumed; B C D consumed -> cursor = 3L = start of D.
  run 2: D re-read -> second lookup.
file 2 (sized so f1 < g < f1+f2): F1 F2 no_pairs, G resolved.
  run 1: cursor = g, inside F2.  run 2: starts mid-F2 (fragment), re-reads G.
E appended to file 1 after run 2 -> AHEAD of the cursor, must not count.

PREDICTED after run 1: skipped {A, F1 (behind), F2 (straddle)} = 3, twice 0.
PREDICTED after run 2 (+E): skipped {A, F1, F2} = 3, twice {D, G} = 2 mints,
  2 extra lookups, 0 arm changes.
"""
import json, os, subprocess, sys, tempfile
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
TW = r"C:\DawnTraderV3-infra\token-watch"
ROOT = tempfile.mkdtemp(prefix="ic_kd155_ctl_")
os.environ["TOKEN_WATCH_ROOT"] = ROOT
sys.path.insert(0, TW)
import store, providers, promote  # noqa: E402

store.ensure_dirs()
os.makedirs(os.path.join(ROOT, "births"), exist_ok=True)
CA = "2026-12-01T00:00:00+00:00"


def mint(c, n=44):
    return c * n


NO_PAIRS = set()


def fake_state(m):
    if m in NO_PAIRS:
        return {"socials": None}
    return {"socials": {"twitter": "https://x.com/t"}}


providers.token_state = fake_state


def row(m, pad=""):
    r = {"mint": m, "created_at": CA, "follow_reason": "deferred", "pad": pad}
    return (json.dumps(r) + "\n").encode()


f1 = os.path.join(ROOT, "births", "2026-12-01.jsonl")
rows1 = [row(mint(c)) for c in "ABCD"]
assert len({len(r) for r in rows1}) == 1
NO_PAIRS.add(mint("A"))
open(f1, "wb").write(b"".join(rows1))

f2 = os.path.join(ROOT, "births", "2026-12-02.jsonl")
F1, F2, G = row(mint("F"), "x" * 10), row(mint("H"), "x" * 60), row(mint("G"), "x" * 40)
NO_PAIRS.update({mint("F"), mint("H")})
assert len(F1) < len(G) < len(F1) + len(F2), (len(F1), len(G), len(F2))
open(f2, "wb").write(F1 + F2 + G)

now = datetime(2026, 12, 2, 1, 0, tzinfo=timezone.utc)


def measure(tag):
    out = subprocess.run([sys.executable, "-I", os.path.join(HERE, "ic_kd155.py"), ROOT],
                         capture_output=True, text=True)
    if out.returncode:
        print(out.stderr)
        sys.exit("measure failed")
    d = json.loads(out.stdout)
    print(tag, json.dumps({k: d[k] for k in (
        "SKIPPED_FOR_GOOD_distinct_mints", "skipped_parts", "PROCESSED_TWICE_mints",
        "processed_twice_extra_lookups", "processed_twice_arm_changed_mints",
        "attempts_keys_in_skipped", "rows_by_position_x_last_state")}))
    return d


s1 = promote.run(now)
st = json.load(open(os.path.join(ROOT, "state", "promote.json")))
print("run1", s1, "cursors", st["cursors"], "L", len(rows1[0]), "F1/F2/G", len(F1), len(F2), len(G))
d1 = measure("after1")
s2 = promote.run(now)
st = json.load(open(os.path.join(ROOT, "state", "promote.json")))
print("run2", s2, "cursors", st["cursors"])
with open(f1, "ab") as fh:
    fh.write(row(mint("E")))
d2 = measure("after2")

ok = (d1["SKIPPED_FOR_GOOD_distinct_mints"] == 3 and d1["PROCESSED_TWICE_mints"] == 0
      and d2["SKIPPED_FOR_GOOD_distinct_mints"] == 3 and d2["PROCESSED_TWICE_mints"] == 2
      and d2["processed_twice_extra_lookups"] == 2
      and d2["processed_twice_arm_changed_mints"] == 0)
print("CONTROL", "PASS" if ok else "FAIL", "root", ROOT)
sys.exit(0 if ok else 1)
