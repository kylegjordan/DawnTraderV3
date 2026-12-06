"""Appendix A: the 110-key population with predicate(s), the r8 table line(s) behind it, and issue numbers.
usage: python -I appx.py <S>"""
import sys, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + "/" + f, encoding="utf-8"))
pop = J("population_q3.json"); rows = J("recon88.json"); items = J("items_v3.json"); man = J("manual_extra.json")
iss = {i["key"]: i["issues"] for i in items}; iss.update({m["key"]: m.get("issues") or [] for m in man})
dec = J("decisions.json")
lines = collections.defaultdict(list)
for ln, cls, _, ks, _ in rows:
    for k in ks: lines[k].append(f":{ln}")
per = collections.Counter(); behind = collections.Counter()
for k, v in pop.items():
    for p in {x.split()[0] for x in v}:
        per[p] += 1
        if k in lines: behind[p] += 1
print("distinct keys per predicate:", dict(sorted(per.items())), "| of which behind a table row:", dict(sorted(behind.items())))
nums = collections.Counter(n for k in pop for n in iss.get(k, []))
print("issue numbers carried by more than one population key:", {n: [k for k in pop if n in iss.get(k, [])] for n, c in nums.items() if c > 1})
out = ["| # | key | issue(s) | predicate(s) | r8 table line(s) | decision at pin |", "|---|---|---|---|---|---|"]
for n, k in enumerate(sorted(pop, key=lambda x: (not x.startswith("#"), int(x[1:]) if x[1:].isdigit() else 0, x)), 1):
    ps = " · ".join(sorted({x.split()[0] for x in pop[k]}))
    d = dec.get(k); ds = f"{d[0]}{'/verify' if d[2] == 'verify' else ''}" if d else "—"
    out.append(f"| {n} | `{k}` | {', '.join('#' + x for x in iss.get(k, [])) or '—'} | {ps} | {' '.join(lines.get(k, [])) or '—'} | {ds} |")
open(S + "/appendixA.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
print("rows written", len(out) - 2)
