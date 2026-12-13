# 19c P6: the warm objects to restore = the p4_need.csv rows (same table + label) holding an archive key of p6_keys.csv.
# Refuses if any archive key has no object. Writes p6_need.csv with the p4_need.csv header and prints the totals.
import csv, sys
keys, need, out = sys.argv[1:4]
want = {(r['table'], r['label']) for r in csv.DictReader(open(keys)) if r['source'] == 'archive'}
rows = list(csv.DictReader(open(need))); hdr = list(rows[0].keys())
pick = [r for r in rows if (r['table'], r['label']) in want]
miss = want - {(r['table'], r['label']) for r in pick}
if miss: sys.exit('archive keys with no object: %s' % sorted(miss))
with open(out, 'w', newline='') as f:
    w = csv.DictWriter(f, hdr, lineterminator='\n'); w.writeheader(); w.writerows(pick)
by = {}
for r in pick:
    b = by.setdefault(r['table'], [0, 0, 0]); b[0] += 1; b[1] += int(r['row_count']); b[2] += int(r['bytes_compressed'])
for t in sorted(by): print(t, 'objects', by[t][0], 'rows', by[t][1], 'bytes', by[t][2])
print('total objects', len(pick), 'labels', min(r['label'] for r in pick), '..', max(r['label'] for r in pick))
