# entry-level reproduction at the build ref: join on items_v3 'sources' RUNNING_ISSUES.md:<line>
import sys, re, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S, RIF = sys.argv[1], sys.argv[2]
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "c3.py"), encoding="utf-8").read().split("starts = [")[0])  # c3.py beside this script
lines = open(RIF, encoding="utf-8").read().split("\n")
starts = [(i, m) for i, l in enumerate(lines) for m in [HEAD.match(l)] if m]
byline = {}
for k, (i, m) in enumerate(starts):
    end = starts[k + 1][0] if k + 1 < len(starts) else len(lines)
    if not re.match(r"(OPEN|DEFERRED|IN PROGRESS|BLOCKED)\b", m.group(2)): continue
    body = "\n".join(lines[i:end])
    byline[i + 1] = ("resolved-in-body" if RESOLVED.search(body) else "withdrawn" if WITHDRAWN.search(body)
         else "parked" if PARKED.search(body) else "folded" if FOLDED.search(body)
         else "superseded" if SUPERSEDED.search(body) else "open")
items = json.load(open(S + "/items_v3.json", encoding="utf-8"))
ok = bad = 0; miss = []; wmc = collections.Counter()
wm = lambda bs: bool(bs) and set(bs) <= PRUNE_STATES and "open" not in bs
for it in items:
    ls = [int(s.split(":")[1]) for s in it["sources"] if s.startswith("RUNNING_ISSUES.md:")]
    if not ls: continue
    new = {byline[l] for l in ls if l in byline}
    if len(new) == 0: miss.append(it["key"]); continue
    old = set(it.get("body_states") or [])
    if new == old: ok += 1
    else: bad += 1; print("DIFF", it["key"], sorted(old), sorted(new))
    if it["phases"] == ["issue"]: wmc[(wm(old), wm(new))] += 1
print("items with RI sources: agree", ok, "differ", bad, "unmatched", len(miss), miss[:5])
print("issue-only word-match PRUNE (old,new):", dict(wmc))
p = [it for it in items if it["bucket"] == "PRUNE" and it["why"].startswith("issue body")]
print("items_v3 word-match PRUNE:", len(p), "| #947 control:", [ (it["key"], it["issues"], it["body_states"], it["bucket"]) for it in items if "947" in it["issues"]])
