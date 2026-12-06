import sys, re, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + "/" + f, encoding="utf-8"))
items = J("items_v3.json"); dec = J("decisions.json"); man = J("manual_extra.json"); t88 = J("table88.json")
byk = {i["key"]: i for i in items}
raw = [i for i in items if i["bucket"] == "PRUNE"]
kind = lambda i: "word" if i["why"].startswith("issue body") else "cell"
print("raw PRUNE", len(raw), collections.Counter(kind(i) for i in raw))
CITE = re.compile(r"\b[0-9a-f]{7,40}\b|COMPLETION_REPORT|_REPORT\.md|\bmsg\b|\b1[56]\d{17}\b|ruling|ruled|Langston|Kyle|KD-\d+|#\d{3,4}")
groups = collections.Counter(); keys = collections.defaultdict(set)
for i in raw:
    d = dec.get(i["key"])
    if not d: g = "undecided-" + kind(i)
    else:
        b, why, fl = d
        g = f"decided-{kind(i)}-{b}{'-verify' if fl=='verify' else ''}-{'cites' if CITE.search(why) else 'NOCITE'}"
    groups[g] += 1; keys[g].add(i["key"])
for g, n in sorted(groups.items()): print(f"  {n:3d} {g}")
# decided PRUNE (firm) with no citation: show whys
for g in sorted(keys):
    if "PRUNE" in g and "NOCITE" in g:
        for k in sorted(keys[g]): print("   NOCITE", k, "|", dec[k][1][:110])
