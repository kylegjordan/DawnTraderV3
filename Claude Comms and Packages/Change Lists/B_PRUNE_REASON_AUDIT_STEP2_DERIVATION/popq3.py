"""Q3 population predicate at the pin inputs: every key whose removal rests on a word match or a status
cell rather than a cited closure.  Membership reason recorded per key.  usage: python -I popq3.py <S>"""
import sys, re, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S = sys.argv[1]
J = lambda f: json.load(open(S + "/" + f, encoding="utf-8"))
items = J("items_v3.json"); dec = J("decisions.json"); man = J("manual_extra.json"); t88 = J("table88.json")
RECORD = re.compile(r"\b[0-9a-f]{9,40}\b|_REPORT|COMPLETION|plan row|plan L\d|plan decision log|PHASE_19_PLAN|BATCH_CATALOG|CHANGES_AND_FIXES|POST_AUDIT_ROADMAP|ROADMAP|ruling|ruled|\bKD-\d+|\b1[5-9]\d{17}\b|msg", re.I)
mem = collections.defaultdict(list)
for i in items:
    if i["bucket"] != "PRUNE": continue
    k = i["key"]; kind = "word" if i["why"].startswith("issue body") else "cell"
    d = dec.get(k)
    if not d: mem[k].append(f"P1 undecided {kind}-match prune")
    else:
        b, why, fl = d
        if b == "UNCONFIRMED": mem[k].append(f"P2 decided UNCONFIRMED ({kind})")
        if fl == "verify": mem[k].append(f"P3 verify flag on {b} ({kind})")
        if b == "PRUNE" and fl != "verify" and not RECORD.search(why): mem[k].append(f"P5 decided PRUNE, decision cites no record ({kind})")
for m in man:
    if m.get("bucket") == "UNCONFIRMED": mem[m["key"]].append("P4 hand-added UNCONFIRMED")
# table rows decided since r8 (P6): table rows whose key is no longer undecided
byiss = collections.defaultdict(list)
for i in items:
    for n in i["issues"]: byiss[n].append(i["key"])
tab_keys = set()
for r in t88:
    ks = byiss.get(r["issue"], []) if r["issue"] else []
    tab_keys |= set(ks)
for k in tab_keys:
    if not any(x.startswith("P1") or x.startswith("P2") for x in mem.get(k, [])) and k in dec:
        mem[k].append(f"P6 table row (r8 render) decided since: {dec[k][0]}{'/verify' if dec[k][2]=='verify' else ''}")
c = collections.Counter(x.split()[0] for v in mem.values() for x in v)
print("keys in population:", len(mem), "| membership counts (a key may hold several):", dict(sorted(c.items())))
print("keys by first reason:", dict(collections.Counter(sorted(v)[0].split()[0] for v in mem.values())))
for k in sorted(mem):
    if any(x.startswith("P5") for x in mem[k]): print("  P5", k, "|", dec[k][1][:100])
json.dump({k: v for k, v in sorted(mem.items())}, open(S + "/population_q3.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
