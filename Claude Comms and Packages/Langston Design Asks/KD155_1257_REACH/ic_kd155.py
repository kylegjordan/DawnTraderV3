"""KD-155: READ-ONLY measurement of #1257's reach. Writes nothing.

(1) SKIPPED FOR GOOD: a births row with follow_reason "deferred" whose bytes are
    already behind its file's saved cursor (cursor only moves forward, promote.py:479,
    reset only on a file shrink) and whose token has no final check:
      A behind + last check `deferred`        (census "stranded")
      B behind or straddling + NO check record (never looked at)
      C straddling + last check `deferred`
(2) PROCESSED TWICE: a token with a check record after a final one (`becomes` not
    `deferred`), the number of such extra lookups, and how many changed arm.
usage: python3 -I ic_kd155.py ROOT
"""
import json, os, sys, collections
from datetime import datetime, timezone

root = sys.argv[1]
taken = datetime.now(timezone.utc).isoformat()
pr = json.load(open(os.path.join(root, "state", "promote.json"), encoding="utf-8"))
cursors, attempts = pr.get("cursors") or {}, pr.get("attempts") or {}

corr = {}
cp = os.path.join(root, "provenance", "mint-corrections.jsonl")
if os.path.exists(cp):
    for line in open(cp, encoding="utf-8"):
        try:
            r = json.loads(line)
        except ValueError:
            continue
        if r.get("recorded_mint") and r.get("corrected_mint") and r.get("created_at") \
                and r["recorded_mint"] != r["corrected_mint"]:
            corr[(r["recorded_mint"], r["created_at"])] = r["corrected_mint"]

CODE = {None: 0, "deferred": 1, "trait_carrier": 2, "control_sample": 3, "not_sampled": 4,
        "unresolved": 5}
NAME = {v: k for k, v in CODE.items()}
# packed per mint: last(3b) | first_final(3b)<<3 | changed(1b)<<6 | n_after<<7
st = {}
extra_lookups = 0
cpath = os.path.join(root, "study", "social-checks.jsonl")
csize = os.path.getsize(cpath)
done = 0
with open(cpath, "rb") as fh:
    for raw in fh:
        done += len(raw)
        if done > csize:
            break
        try:
            r = json.loads(raw)
        except ValueError:
            continue
        if not isinstance(r, dict) or not r.get("mint"):
            continue
        m, b = r["mint"], CODE.get(r.get("becomes"), 6)
        v = st.get(m, 0)
        ff, changed, after = (v >> 3) & 7, (v >> 6) & 1, v >> 7
        if ff:
            after += 1
            extra_lookups += 1
        if b not in (0, 1):
            if not ff:
                ff = b
            elif b != ff:
                changed = 1
        st[m] = (after << 7) | (changed << 6) | (ff << 3) | b

checked = len(st)
last_c = collections.Counter(NAME.get(v & 7, "other") for v in st.values())
post_final = sum(1 for v in st.values() if v >> 7)
arm_changed = sum(1 for v in st.values() if (v >> 6) & 1)
first_final = collections.Counter(NAME.get((v >> 3) & 7) for v in st.values() if v >> 7)

xtab = collections.Counter()
skipped = {"A_behind_last_deferred": set(), "B_never_checked": set(),
           "C_straddle_last_deferred": set()}
by_file = collections.Counter()
rows_deferred = 0
bdir = os.path.join(root, "births")
for name in sorted(n for n in os.listdir(bdir) if n.endswith(".jsonl")):
    cur = cursors.get(name, 0)
    path = os.path.join(bdir, name)
    size = os.path.getsize(path)
    pos = 0
    with open(path, "rb") as fh:
        for raw in fh:
            start, pos = pos, pos + len(raw)
            if pos > size or not raw.endswith(b"\n"):
                break
            if b'"deferred"' not in raw:
                continue
            try:
                r = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(r, dict) or r.get("follow_reason") != "deferred" or not r.get("mint"):
                continue
            rows_deferred += 1
            m = corr.get((r["mint"], r.get("created_at")), r["mint"])
            where = "behind" if pos <= cur else ("straddle" if start < cur else "ahead")
            last = NAME.get(st.get(m, 0) & 7, "other")
            xtab[(where, last)] += 1
            k = None
            if where == "behind" and last == "deferred":
                k = "A_behind_last_deferred"
            elif where != "ahead" and last is None:
                k = "B_never_checked"
            elif where == "straddle" and last == "deferred":
                k = "C_straddle_last_deferred"
            if k and m not in skipped[k]:
                skipped[k].add(m)
                by_file[name] += 1

allskip = set().union(*skipped.values())
out = {
    "taken_at": taken, "promote_checked_at": pr.get("checked_at"),
    "checks_bytes_read": csize, "births_files": len(os.listdir(bdir)), "cursors": len(cursors),
    "attempts_map_size": len(attempts),
    "attempts_keys_in_skipped": sum(1 for m in attempts if m in allskip),
    "checked_mints": checked,
    "last_check_state_by_mint": {str(k): v for k, v in last_c.items()},
    "births_rows_follow_reason_deferred": rows_deferred,
    "rows_by_position_x_last_state": {"%s|%s" % k: v for k, v in sorted(xtab.items(), key=str)},
    "SKIPPED_FOR_GOOD_distinct_mints": len(allskip),
    "skipped_parts": {k: len(v) for k, v in skipped.items()},
    "skipped_by_births_file": dict(sorted(by_file.items())),
    "PROCESSED_TWICE_mints": post_final,
    "processed_twice_extra_lookups": extra_lookups,
    "processed_twice_arm_changed_mints": arm_changed,
    "processed_twice_by_first_arm": {str(k): v for k, v in first_final.items()},
}
print(json.dumps(out, indent=1, sort_keys=True))
