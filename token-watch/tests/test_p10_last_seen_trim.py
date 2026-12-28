"""
token-watch -- B-TOKEN-WATCH P10 memory leg (2026-12-28): `last_seen` keeps only entries a reader can tell apart from
absence. The run's save drops the rest under its own counter, and `tools/trim_last_seen.py` does the same once,
offline, so the first graded run starts from a trimmed file.

L1  the predicate, both arms -- including the KEEP arm, which live data does not exercise (0 of 599,323 dead entries
    on staging carried `pairs` or a pool field on 2026-12-28), so silence on staging can never be cited for it.
L2  through `follow_up.run_hour`: the saved file loses the carries-nothing entry, keeps the rest, and the two removals
    count separately.
L3  behaviour: a coin found dead with no pairs is classified the same whether its entry is carries-nothing or absent;
    positive controls show the same run DOES read `pairs` and `pool_sol` when they are there.
L4  the reader fence: every field read from an entry in follow_up.py is in LAST_SEEN_READ_FIELDS, and nothing tests
    membership; a planted extra read is caught.
L5  the offline tool: dry run writes nothing; --apply trims and keeps a byte-identical before-copy; a second --apply
    and a held lock both refuse.

Run:  python3 tests/test_p10_last_seen_trim.py        (exit 0 = every check passed)
"""

import io
import json
import os
import re
import shutil
import sys
import tempfile
import tokenize
from contextlib import redirect_stdout, redirect_stderr
from datetime import datetime, timedelta, timezone

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = tempfile.mkdtemp(prefix="token-watch-p10ls-", dir=os.path.expanduser("~"))
os.environ["TOKEN_WATCH_ROOT"] = ROOT
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "tools"))

import store  # noqa: E402
import follow_up  # noqa: E402
import trim_last_seen  # noqa: E402

UTC = timezone.utc
PASS = FAIL = 0
NL = chr(10)


def check(label, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print("  ok   %s" % label)
    else:
        FAIL += 1
        print("  FAIL %s%s" % (label, (" :: %s" % (detail,)) if detail else ""))


def run_with(entries, now, token_state):
    """One run_hour over ONE stubbed bucket holding `entries` (the test_p5_error_requeue harness)."""
    saved = (follow_up.due_now, follow_up._buckets_to_read, follow_up._buckets_too_old, follow_up.providers.token_state,
             follow_up.providers.pool_sol_reserves, follow_up.promote.run, follow_up.summary.build)
    follow_up.due_now = lambda b: list(entries)
    follow_up._buckets_to_read = lambda n: [now.replace(minute=0, second=0, microsecond=0) - timedelta(hours=1)]
    follow_up._buckets_too_old = lambda n: 0
    follow_up.providers.token_state = token_state
    follow_up.providers.pool_sol_reserves = lambda pair: {"sol": None, "source": "test"}
    follow_up.promote.run = lambda n: {}
    follow_up.summary.build = lambda n: {}
    try:
        return follow_up.run_hour(now)
    finally:
        (follow_up.due_now, follow_up._buckets_to_read, follow_up._buckets_too_old, follow_up.providers.token_state,
         follow_up.providers.pool_sol_reserves, follow_up.promote.run, follow_up.summary.build) = saved


def deaths(mint):
    out = []
    p = store.tombstone_path()
    if os.path.exists(p):
        for raw in open(p, encoding="utf-8"):
            if raw.strip():
                r = json.loads(raw)
                if r.get("mint") == mint:
                    out.append(r)
    return out


def find_key(obj, key):
    if isinstance(obj, dict):
        if key in obj:
            return obj[key]
        for v in obj.values():
            r = find_key(v, key)
            if r is not None:
                return r
    return None


store.ensure_dirs()
T0 = datetime(2026, 12, 28, 12, 5, tzinfo=UTC)
PAST = (T0 - timedelta(hours=1)).isoformat()
NOTHING = {"alive": False, "pairs": 0}                       # the staging shape of all 599,323 trimmed entries
DEAD_NO_PAIRS = lambda m: {"alive": False, "pairs": 0, "evidence": "no_pairs_returned"}

print(NL + "=== L1. THE PREDICATE, BOTH ARMS")
carries = follow_up.last_seen_carries_nothing
check("L1 the fields are exactly the three the readers take",
      follow_up.LAST_SEEN_READ_FIELDS == ("pairs", "pool_sol", "pool_sol_source"), follow_up.LAST_SEEN_READ_FIELDS)
for label, entry in (("the staging shape {alive False, pairs 0}", NOTHING), ("an empty entry", {}),
                     ("pairs None, pools None", {"pairs": None, "pool_sol": None, "pool_sol_source": None}),
                     ("alive True but nothing readable", {"alive": True, "pairs": 0})):
    check("L1 TRIM: %s" % label, carries(entry) is True, entry)
for label, entry in (("a DEAD entry that saw a pool (pairs 1)", {"alive": False, "pairs": 1}),
                     ("a dead entry with pool_sol 0.0 (a value, not absence)", {"alive": False, "pool_sol": 0.0}),
                     ("a dead entry with only a pool source", {"alive": False, "pool_sol_source": "shed"}),
                     ("a live entry with pairs and pool", {"alive": True, "pairs": 2, "pool_sol": 6.19,
                                                           "pool_sol_source": "rpc"}),
                     ("not a dict", ["x"]), ("None", None)):
    check("L1 KEEP: %s" % label, carries(entry) is False, entry)

print(NL + "=== L2. THROUGH run_hour: THE SAVED FILE, AND TWO SEPARATE COUNTERS")
store.record_death("GONE", T0 - timedelta(days=1), "liquidity_pulled", "24h", {"pairs": 0}, created_at=None)
# GONENIL is tombstoned AND carries nothing -- the modal case on a run with deaths (an observation that returned no
# pairs writes pairs 0 + both pool fields None, then the same run tombstones the coin). It must count as PRUNED: the
# tombstone test comes first, so `last_seen_pruned` keeps its old meaning (Langston 1586975615100133417 F2).
store.record_death("GONENIL", T0 - timedelta(days=1), "faded", "24h", {"pairs": 0}, created_at=None)
store.save_state("last_seen", {"EMPTY": dict(NOTHING), "EMPTY2": {}, "KEEPDEAD": {"alive": False, "pairs": 1},
                               "LIVE": {"alive": True, "pairs": 1, "pool_sol": 3.0, "pool_sol_source": "rpc"},
                               "GONE": {"alive": True, "pairs": 1},
                               "GONENIL": {"alive": False, "pairs": 0, "pool_sol": None, "pool_sol_source": None}})
st = run_with([], T0, DEAD_NO_PAIRS)
saved = store.load_state("last_seen", {})
check("L2 both carries-nothing entries are gone from the saved file", "EMPTY" not in saved and "EMPTY2" not in saved,
      sorted(saved))
check("L2 the KEEP arm survives the real save (a dead entry carrying pairs)", "KEEPDEAD" in saved, sorted(saved))
check("L2 the live entry survives unchanged", saved.get("LIVE") == {"alive": True, "pairs": 1, "pool_sol": 3.0,
                                                                     "pool_sol_source": "rpc"}, saved.get("LIVE"))
check("L2 POSITIVE CONTROL: the tombstoned coin is pruned as before", "GONE" not in saved, sorted(saved))
check("L2 POSITIVE CONTROL: the tombstoned carries-nothing coin is gone too", "GONENIL" not in saved, sorted(saved))
check("L2 the two removals count separately: pruned 2 (GONE, and GONENIL, tombstoned AND carries-nothing, goes to "
      "pruned because the tombstone test comes first), trimmed 2",
      st.get("last_seen_pruned") == 2 and st.get("last_seen_trimmed") == 2, st)

print(NL + "=== L3. BEHAVIOUR: A CARRIES-NOTHING ENTRY IS READ EXACTLY AS ABSENCE")


def observe_dead(mint, entry):
    store.save_state("last_seen", {} if entry is None else {mint: entry})
    st = run_with([{"mint": mint, "age": "24h", "due_at": PAST}], T0, DEAD_NO_PAIRS)
    return st, deaths(mint)


st_abs, d_abs = observe_dead("ABS", None)
st_emp, d_emp = observe_dead("EMP", dict(NOTHING))
st_pos, d_pos = observe_dead("POS", {"alive": True, "pairs": 1, "pool_sol": 6.19, "pool_sol_source": "rpc"})
check("L3 absent entry: no death, one unclassified", not d_abs and st_abs.get("unclassified") == 1, (st_abs, d_abs))
check("L3 carries-nothing entry: the SAME -- no death, one unclassified",
      not d_emp and st_emp.get("unclassified") == 1, (st_emp, d_emp))
check("L3 POSITIVE CONTROL: an entry that saw a pool IS read -- liquidity_pulled recorded",
      len(d_pos) == 1 and d_pos[0].get("death_class", d_pos[0].get("class")) == "liquidity_pulled"
      or (len(d_pos) == 1 and "liquidity_pulled" in json.dumps(d_pos[0])), d_pos)
check("L3 POSITIVE CONTROL: its pool balance rides the tombstone (pool_sol is read)",
      len(d_pos) == 1 and find_key(d_pos[0], "last_pool_sol") == 6.19, d_pos)

print(NL + "=== L4. THE READER FENCE: EVERY FIELD READ FROM AN ENTRY IS IN THE TUPLE")


def code_only(src):
    """The source with every comment blanked (tokenize, so a '#' inside a string is not taken for one)."""
    lines = src.splitlines(True)
    for tok in tokenize.generate_tokens(io.StringIO(src).readline):
        if tok.type == tokenize.COMMENT:
            (r, c), (_, e) = tok.start, tok.end
            lines[r - 1] = lines[r - 1][:c] + " " * (e - c) + lines[r - 1][e:]
    return "".join(lines)


FULL = code_only(open(os.path.join(HERE, "follow_up.py"), encoding="utf-8").read())
# The entry readers live in classify_death (`previous`) and run_hour (`prev`, `_p`). `prev` in _advance_cursor is a
# different map (the cursor state), so the prev[...] / membership checks are scoped to run_hour's body.
_start = FULL.index("\ndef run_hour(")
_end = min([i for i in (FULL.find("\ndef ", _start + 1), FULL.find("\nif __name__", _start + 1)) if i > 0]
           or [len(FULL)])
SRC = FULL
RUN_HOUR = FULL[_start:_end]
READ = re.compile(r'\b(?:previous|_p)\.get\(\s*"([^"]+)"')
MEMBER = re.compile(r'\bin\s+prev\b(?!\.)')
INDEX_READ = re.compile(r'\bprev\[[^\]]+\](?!\s*=[^=])')
# ⛔ EVERY `prev.get(` IN run_hour IS ONE OF TWO KNOWN SHAPES (Langston 1586972152677007524, non-blocking finding,
#    2026-12-28): READ sees only reads bound through `previous` or `_p`, so `e = prev.get(mint) or {}; e.get("alive")`
#    or `(prev.get(mint) or {}).get("alive")` would pass it. The entry goes only into classify_death (whose reads READ
#    sees, as `previous`) or into `_p` (whose reads READ sees); any other use of prev.get( is a new reader and fails.
PREV_GET = re.compile(r'\bprev\.get\(')
PREV_GET_OK = (re.compile(r'\bclassify_death\(\s*state\s*,\s*prev\.get\(\s*mint\s*\)\s*\)'),
               re.compile(r'\b_p\s*=\s*prev\.get\(\s*mint\s*\)\s*or\s*\{\}'))


def prev_get_extra(body):
    """How many prev.get( in body are NOT one of the two known shapes (0 = clean)."""
    return len(PREV_GET.findall(body)) - sum(len(p.findall(body)) for p in PREV_GET_OK)


def fence(src, body):
    bad = sorted(set(READ.findall(src)) - set(follow_up.LAST_SEEN_READ_FIELDS))
    return bad, MEMBER.findall(body), INDEX_READ.findall(body)


check("L4 POSITIVE CONTROL: run_hour's body holds the two entry writes the fence must allow",
      len(re.findall(r'\bprev\[mint\]\s*=', RUN_HOUR)) == 2, len(re.findall(r'\bprev\[mint\]\s*=', RUN_HOUR)))
bad, member, idx = fence(SRC, RUN_HOUR)
check("L4 the readers take only pairs / pool_sol / pool_sol_source", not bad, bad)
check("L4 POSITIVE CONTROL: the fence sees the readers it vouches for",
      set(READ.findall(SRC)) == set(follow_up.LAST_SEEN_READ_FIELDS), sorted(set(READ.findall(SRC))))
check("L4 nothing tests `mint in prev`", not member, member)
check("L4 prev[...] appears only as an assignment target", not idx, idx)
plant = NL + '    x = previous.get("alive")' + NL + '    y = mint in prev' + NL + '    z = prev[mint]' + NL
pb, pm, pi = fence(SRC + plant, RUN_HOUR + plant)
check("L4 MUTANT: a planted read of another field is caught", pb == ["alive"], pb)
check("L4 MUTANT: a planted membership test is caught", bool(pm), pm)
check("L4 MUTANT: a planted index read is caught", bool(pi), pi)
check("L4 POSITIVE CONTROL: run_hour holds exactly the two known prev.get( shapes, once each",
      [len(p.findall(RUN_HOUR)) for p in PREV_GET_OK] == [1, 1], [len(p.findall(RUN_HOUR)) for p in PREV_GET_OK])
check("L4 every prev.get( in run_hour is one of the two known shapes", prev_get_extra(RUN_HOUR) == 0,
      prev_get_extra(RUN_HOUR))
for _lab, _pl in (("bound to another name", '    e = prev.get(mint) or {}' + NL + '    q = e.get("alive")'),
                  ("read inline", '    q = (prev.get(mint) or {}).get("alive")'),
                  ("bound bare", '    seen = prev.get(mint)' + NL + '    q = seen.get("alive")')):
    check("L4 MUTANT: a planted entry read %s is caught (Langston's three shapes)" % _lab,
          prev_get_extra(RUN_HOUR + NL + _pl + NL) == 1, prev_get_extra(RUN_HOUR + NL + _pl + NL))

print(NL + "=== L5. THE OFFLINE TOOL")
ORIG = {"A": dict(NOTHING), "B": {"alive": False, "pairs": 1}, "C": {"alive": True, "pairs": 1, "pool_sol": 1.5,
                                                                      "pool_sol_source": "rpc"}, "D": {}}
store.save_state("last_seen", ORIG)
path = store.state_path("last_seen")
before_copy = path + trim_last_seen.BEFORE_SUFFIX
sha0 = trim_last_seen.sha256(path)


def tool(*args):
    out, err = io.StringIO(), io.StringIO()
    with redirect_stdout(out), redirect_stderr(err):
        rc = trim_last_seen.main(list(args))
    return rc, out.getvalue(), err.getvalue()


rc, out, err = tool()
r = json.loads(out) if rc == 0 else {}
check("L5 dry run: exit 0, counts 4 -> 2, applied False", rc == 0 and r.get("entries_before") == 4
      and r.get("entries_kept") == 2 and r.get("applied") is False, (rc, out, err))
check("L5 dry run writes nothing: same sha256, no before-copy",
      trim_last_seen.sha256(path) == sha0 and not os.path.exists(before_copy))
rc, out, err = tool("--apply")
r = json.loads(out) if rc == 0 else {}
after = store.load_state("last_seen", {})
check("L5 --apply: the file holds exactly the kept entries", rc == 0 and sorted(after) == ["B", "C"], (rc, after, err))
check("L5 --apply: the before-copy is byte-identical to the original",
      os.path.exists(before_copy) and trim_last_seen.sha256(before_copy) == sha0 == r.get("sha256_before"))
check("L5 --apply: the receipt's after-sha is the file's", r.get("sha256_after") == trim_last_seen.sha256(path), r)
rc2, out2, err2 = tool("--apply")
check("L5 a second --apply REFUSES (exit 2) and changes nothing",
      rc2 == 2 and "before-copy" in err2 and trim_last_seen.sha256(before_copy) == sha0, (rc2, err2))
os.remove(before_copy)
with store.periodic_lock("intruder") as got:
    check("L5 POSITIVE CONTROL: the intruder holds the lock", got)
    rc3, out3, err3 = tool("--apply")
check("L5 a held lock REFUSES (exit 2) and writes nothing",
      rc3 == 2 and "lock" in err3 and not os.path.exists(before_copy), (rc3, err3))
os.remove(path)
rc4, out4, err4 = tool()
check("L5 a missing file REFUSES rather than reading as an empty map", rc4 == 2 and "does not exist" in err4,
      (rc4, err4))

shutil.rmtree(ROOT, ignore_errors=True)
print(NL + "%d passed, %d failed" % (PASS, FAIL))
sys.exit(1 if FAIL else 0)
