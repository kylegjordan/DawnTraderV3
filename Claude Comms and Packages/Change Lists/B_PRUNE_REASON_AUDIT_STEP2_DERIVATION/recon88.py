"""C-1/Q3 reconciliation: map each of the 88 r8 table rows to items_v3 keys (by issue number, then by name),
and say which population predicate each key sits under.  usage: python -I recon88.py <S>"""
import sys, re, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + "/" + f, encoding="utf-8"))
items = J("items_v3.json"); t88 = J("table88.json"); pop = J("population_q3.json"); man = J("manual_extra.json")
byiss = collections.defaultdict(list); byname = {}
for i in items:
    for n in i["issues"]: byiss[n].append(i["key"])
    byname[(i.get("name") or "").lower()] = i["key"]
for m in man: byname[(m.get("name") or "").lower()] = m["key"]
def tname(s):
    m = re.match(r"\*\*(.+?)\*\*", s); return (m.group(1) if m else s)
rows = []; unmapped = []; multi = []
for r in t88:
    ks = list(byiss.get(r["issue"], [])) if r["issue"] else []
    if not ks:
        k = byname.get(tname(r["item"]).lower())
        if not k:
            for kk in pop:
                if kk.lower() in r["item"].lower() or (kk.startswith("rm:") and kk[3:] in r["item"]): k = kk; break
        ks = [k] if k else []
    if not ks: unmapped.append((r["line"], r["item"][:60]))
    if len(ks) > 1: multi.append((r["line"], r["issue"], ks))
    rows.append((r["line"], r["cls"], r["issue"], ks, [pop.get(k, ["NOT IN POPULATION"])[0].split()[0] for k in ks]))
print("rows", len(rows), "| unmapped", len(unmapped), unmapped, "| multi-key", multi)
print("table class x first predicate:", dict(collections.Counter((c, tuple(p)) for _, c, _, _, p in rows)))
tk = {k for *_, ks, _ in rows for k in ks}
print("distinct keys behind the table:", len(tk), "| in population:", len(tk & set(pop)))
print("population keys NOT behind any table row:", len(set(pop) - tk))
print(" by first predicate:", dict(collections.Counter(pop[k][0].split()[0] for k in set(pop) - tk)))
print(" ", sorted(set(pop) - tk))
json.dump(rows, open(S + "/recon88.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
