"""C-3 ordering predicate over the WHOLE population (population_q3.json), not only the 74/77 recompute that
neither.py reads: which population keys sit in no plan row and no after-live line at ref <r>.
Same hit() as neither.py.  usage: python -I neither3.py <S> <r>"""
import sys, json, re, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]; r = sys.argv[2]
J = lambda f: json.load(open(S + "/" + f, encoding="utf-8"))
pop = J("population_q3.json"); items = J("items_v3.json"); man = J("manual_extra.json")
rec = {i["key"]: i for i in items}; rec.update({m["key"]: m for m in man})
stl = open(S + f"/stl_{r}.md", encoding="utf-8").read(); pls = open(S + f"/pls_{r}.md", encoding="utf-8").read()
def hit(u, txt):
    for n in u.get("issues") or []:
        if re.search(r"#%s\b" % n, txt): return True
    k = u["key"]; nm = u.get("name")
    for t in (k, nm):
        if t and not t.startswith("#") and len(t) > 4 and re.search(re.escape(t.split(" ")[0]), txt): return True
    return False
c = collections.Counter(); neither = []; missing = [k for k in pop if k not in rec]
for k in pop:
    u = rec.get(k, {"key": k})
    a, b = hit(u, stl), hit(u, pls)
    c[(a, b)] += 1
    if not a and not b: neither.append(k)
print(r, "population", len(pop), "| no item record:", missing,
      {("plan" if a else "-") + "/" + ("afterlive" if b else "-"): n for (a, b), n in c.items()})
print(" neither", len(neither), "| by predicate:",
      dict(collections.Counter(p for k in neither for p in {x.split()[0] for x in pop[k]})))
k947 = [k for k in rec if "947" in (rec[k].get("issues") or [])]
print(" control #947:", k947, "in population", [k in pop for k in k947], "hit plan", [hit(rec[k], stl) for k in k947])
json.dump(sorted(neither), open(S + f"/neither3_{r}.json", "w", encoding="utf-8"), indent=1)
