"""19c P2 §5 control (Langston 1581721432952668181): for every product-session whose fields differ between
the committed 19a trades.csv (OLD) and a re-run (NEW), print the key and the NAMES of the differing fields
with old -> new values, then a tally of differing-field sets. Keyed on (tbl, sym, date).
Usage: python diff_fields.py OLD NEW"""
import csv, sys
from collections import Counter
o = {(r['tbl'], r['sym'], r['date']): r for r in csv.DictReader(open(sys.argv[1], encoding='utf-8', newline=''))}
n = {(r['tbl'], r['sym'], r['date']): r for r in csv.DictReader(open(sys.argv[2], encoding='utf-8', newline=''))}
print("sessions old", len(o), "new", len(n), "same keys", set(o) == set(n))
print("columns old", len(next(iter(o.values()))), "new", len(next(iter(n.values()))), "same columns", list(next(iter(o.values()))) == list(next(iter(n.values()))))
sets = Counter(); same = 0
for k in sorted(o):
    a, b = o[k], n[k]
    d = [c for c in a if a[c] != b.get(c)]
    if not d: same += 1; continue
    sets[(a['group'], tuple(d))] += 1
    print(*k, a['status'] + '->' + b['status'], 'differs in', d, '|', '; '.join('%s: %s -> %s' % (c, a[c], b.get(c)) for c in d))
print("identical in every field:", same)
print("tally of differing-field sets:")
for (g, d), v in sorted(sets.items()): print(' ', v, g, list(d))
