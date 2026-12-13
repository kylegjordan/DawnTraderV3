"""19c P2 control: compare the committed 19a trades.csv with a re-run of the unchanged 19a script on
today's re-pulled bars, field by field, keyed on (tbl, sym, date). Usage: python diff_trades.py OLD NEW"""
import csv, sys
from collections import Counter
o = {(r['tbl'], r['sym'], r['date']): r for r in csv.DictReader(open(sys.argv[1], encoding='utf-8'))}
n = {(r['tbl'], r['sym'], r['date']): r for r in csv.DictReader(open(sys.argv[2], encoding='utf-8'))}
print("sessions old", len(o), "new", len(n), "same keys", set(o) == set(n))
diff = Counter()
for k in o:
    a, b = o[k], n[k]
    if any(a[c] != b.get(c) for c in a):
        diff[(a['group'], a['basis'], k[2], a['status'] + '->' + b['status'])] += 1
print("identical in every field:", len(o) - sum(diff.values()))
for k, v in sorted(diff.items()): print(v, *k)
