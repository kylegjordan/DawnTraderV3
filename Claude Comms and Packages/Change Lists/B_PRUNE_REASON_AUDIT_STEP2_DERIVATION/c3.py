"""C-3: re-implement scripts/inventory/issues_deep.py :16-20 (+ its :27-41 loop) over a RUNNING_ISSUES copy,
join per unify.py :72-81 (ALIAS / ISSUE_EQUIV), apply bucket_rules.py's word-match PRUNE test, and diff
both ways against items_v3.json.  usage: python -I c3.py <scratch dir> <RI file> <label>"""
import sys, re, json, collections
sys.stdout.reconfigure(encoding="utf-8")
S, RIF, LAB = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(RIF, encoding="utf-8").read().split("\n")
HEAD = re.compile(r"^(?:#{2,4}\s+|-\s+\*\*|\*\*)\**#(\d{2,4})\b[*\s]*(.*)$")
RESOLVED = re.compile(r"(✅\s*\**\s*(RESOLVED|CLOSED|FIXED|DONE|SHIPPED|DISCHARGED)|\bRESOLVED\s+20\d\d-\d\d-\d\d|\bCLOSED\s+20\d\d-\d\d-\d\d|CLOSED BY|RESOLVED BY)")
WITHDRAWN = re.compile(r"WITHDRAWN|NOT A (DEFECT|BUG|FINDING)|disposition 5", re.I)
PARKED = re.compile(r"PARKED|deliberately no calendar", re.I)
FOLDED = re.compile(r"FOLD(ED)?\s+(INTO|IN)\b|folded into|absorbed into|ABSORBED", re.I)
SUPERSEDED = re.compile(r"SUPERSEDED BY|superseded", re.I)
ISSUE_EQUIV = {"560": "377", "581": "P19-B8.5l"}
ALIAS = {"594": None, "983": "984"}
PRUNE_STATES = {"resolved-in-body", "withdrawn", "folded", "superseded"}
starts = [(i, m) for i, l in enumerate(lines) for m in [HEAD.match(l)] if m]
st = collections.defaultdict(set); src = collections.defaultdict(list)
for k, (i, m) in enumerate(starts):
    end = starts[k + 1][0] if k + 1 < len(starts) else len(lines)
    if not re.match(r"(OPEN|DEFERRED|IN PROGRESS|BLOCKED)\b", m.group(2)):
        continue
    body = "\n".join(lines[i:end])
    s = ("resolved-in-body" if RESOLVED.search(body) else "withdrawn" if WITHDRAWN.search(body)
         else "parked" if PARKED.search(body) else "folded" if FOLDED.search(body)
         else "superseded" if SUPERSEDED.search(body) else "open")
    n = m.group(1)
    if n in ALIAS and ALIAS[n] is None:
        continue
    n = ISSUE_EQUIV.get(n, ALIAS.get(n, n))
    st[n].add(s); src[n].append(i + 1)
items = json.load(open(S + "/items_v3.json", encoding="utf-8"))
iss_only = [i for i in items if i["phases"] == ["issue"]]
wm = lambda bs: bool(bs) and set(bs) <= PRUNE_STATES and "open" not in bs
agree = dis = 0; was_now = collections.Counter(); gone = []; changed = []
for it in iss_only:
    old = set(it.get("body_states") or [])
    present = [n for n in it["issues"] if n in st]
    new = set().union(*[st[n] for n in present]) if present else set()
    if not present:
        gone.append(it["key"]); continue
    if new == old: agree += 1
    else:
        dis += 1; changed.append((it["key"], sorted(old), sorted(new)))
    was_now[(wm(old), wm(new))] += 1
known = {n for it in items for n in it["issues"]}
new_entries = sorted((n for n in st if n not in known), key=lambda x: (len(x), x))
new_wm = [n for n in new_entries if wm(st[n])]
print(f"[{LAB}] OPEN-labelled entries matched: {sum(len(v) for v in src.values())} over {len(st)} numbers")
print(f"[{LAB}] items_v3 issue-only items: {len(iss_only)} | state set agrees {agree} | differs {dis} | no OPEN-labelled entry now {len(gone)}")
print(f"[{LAB}] word-match PRUNE (old, recomputed):", dict(was_now))
print(f"[{LAB}] OPEN-labelled numbers with no items_v3 item: {len(new_entries)}; of which would word-match-prune: {len(new_wm)}")
print(f"[{LAB}] first differing:", changed[:8])
print(f"[{LAB}] gone (first 15):", gone[:15])
print(f"[{LAB}] new word-match (first 20):", new_wm[:20])
json.dump(dict(changed=changed, gone=gone, new_entries=new_entries, new_wm=new_wm),
          open(f"{S}/c3_{LAB}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
