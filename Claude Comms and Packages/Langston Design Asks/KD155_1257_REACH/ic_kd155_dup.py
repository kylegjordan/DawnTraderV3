"""KD-155 rider, READ-ONLY: of the tokens looked up again after a final arm, how
many have MORE THAN ONE deferred births row (a duplicate birth explains the second
lookup) vs exactly one (only a cursor re-read explains it). Also: are the second
lookups' births rows at a cursor boundary of the same file?
usage: python3 -I ic_kd155_dup.py ROOT
"""
import json, os, sys, collections

root = sys.argv[1]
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

final = set()
post = collections.Counter()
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
        m = r["mint"]
        if m in final:
            post[m] += 1
        b = r.get("becomes")
        if b is not None and b != "deferred":
            final.add(m)
del final

rows = collections.Counter()
files = collections.defaultdict(set)
bdir = os.path.join(root, "births")
for name in sorted(n for n in os.listdir(bdir) if n.endswith(".jsonl")):
    with open(os.path.join(bdir, name), "rb") as fh:
        for raw in fh:
            if b'"deferred"' not in raw:
                continue
            try:
                r = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(r, dict) or r.get("follow_reason") != "deferred" or not r.get("mint"):
                continue
            m = corr.get((r["mint"], r.get("created_at")), r["mint"])
            if m in post:
                rows[m] += 1
                files[m].add(name)

dist = collections.Counter(min(rows[m], 3) for m in post)
print(json.dumps({
    "post_final_mints": len(post),
    "post_final_extra_lookups": sum(post.values()),
    "deferred_births_rows_per_post_final_mint(3=3+)": {str(k): v for k, v in sorted(dist.items())},
    "multi_row_mints_spanning_2+_files": sum(1 for m in post if len(files[m]) > 1),
    "extra_lookups_on_single_row_mints": sum(n for m, n in post.items() if rows[m] == 1),
}, indent=1, sort_keys=True))
