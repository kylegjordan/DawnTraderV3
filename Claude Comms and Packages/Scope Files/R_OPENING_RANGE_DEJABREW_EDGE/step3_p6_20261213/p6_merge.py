# 19c P6 merge (P6_NOTES section 5): join the P4 quote extracts and the P6 quote extracts into the one quote set P7
# prices from, de-duplicated on (table, symbol, captured_at). Computes no signal, return or outcome.
# Inputs, in order: P4 window file (quotes_window.csv.gz), P4 hot (hot_quotes.csv.gz), P6 archive (quotes6.csv.gz),
# P6 hot (hot_quotes6.csv.gz). The first column is named 'table' in archive files and 'tbl' in hot files; same position.
# A duplicate key whose other fields differ is a CONFLICT: counted, both rows written to the conflicts file, and the
# script exits 3 without writing the merged file - it never picks one silently.
# Prints rows per source, duplicates by source pair, and for P4-window x P6-archive duplicates whether each sits on its
# key's P6 win_from second (the expected overlap: P4's signal + 100 cut is inclusive, P6's window starts there).
# (Added after the run, comment only, Langston condition 2 msg 1581827396095447132.) The merged file has NO source
# column: which extract a row came from is not recoverable from it. The conflict comparison (val, below) compares
# exchange + bid..last and EXCLUDES label (r[1]), so a same-key row differing only in label counts as a duplicate,
# not a conflict.
# Usage: python3 p6_merge.py quotes_window.csv.gz hot_quotes.csv.gz quotes6.csv.gz hot_quotes6.csv.gz p6_keys.csv \
#        quotes_merged.csv.gz conflicts.csv
import sys, csv, gzip, collections
srcs = [('p4_window', sys.argv[1]), ('p4_hot', sys.argv[2]), ('p6_archive', sys.argv[3]), ('p6_hot', sys.argv[4])]
keys_p, out_p, conf_p = sys.argv[5:8]
win_from = {}
for k in csv.DictReader(open(keys_p, newline='')):
    win_from[(k['table'], k['symbol'], k['date'])] = k['win_from']
seen = {}
first = {}
n_src = collections.Counter()
dup_pair = collections.Counter()
dup_on_edge = collections.Counter()
conflicts = []
hdr0 = None
for lab, p in srcs:
    rd = csv.reader(gzip.open(p, 'rt', newline=''))
    hdr = next(rd)
    h = ['table'] + hdr[1:]
    if hdr0 is None:
        hdr0 = h
    elif h != hdr0:
        sys.exit('REFUSED: header of %s differs: %s' % (lab, hdr))
    for r in rd:
        n_src[lab] += 1
        key = (r[0], r[3], r[4])
        val = tuple(r[2:3] + r[5:])
        if key in seen:
            a = first[key]
            dup_pair[(a, lab)] += 1
            if seen[key][1] != val:
                conflicts.append((a, lab) + key + seen[key][1] + val)
            if a == 'p4_window' and lab == 'p6_archive':
                wf = win_from.get((r[0], r[3], r[4][:10]), '')
                dup_on_edge['on win_from second' if wf and r[4][:19] == wf[:19] else 'elsewhere'] += 1
            continue
        seen[key] = (r[1], val)
        first[key] = lab
for lab, _ in srcs:
    print('rows', lab, n_src[lab])
for (a, b), n in sorted(dup_pair.items()):
    print('duplicates', a, 'x', b, n)
for k, n in sorted(dup_on_edge.items()):
    print('p4_window x p6_archive duplicates', k, n)
print('conflicts', len(conflicts))
if conflicts:
    w = csv.writer(open(conf_p, 'w', newline=''), lineterminator='\n')
    w.writerow(['first_src', 'dup_src', 'table', 'symbol', 'captured_at', 'first_fields', 'dup_fields'])
    for c in conflicts:
        w.writerow(list(c[:5]) + ['|'.join(c[5:5 + len(c[5:]) // 2]), '|'.join(c[5 + len(c[5:]) // 2:])])
    sys.exit(3)
w = csv.writer(gzip.open(out_p, 'wt', newline=''), lineterminator='\n')
w.writerow(hdr0)
for key in sorted(seen):
    label, val = seen[key]
    w.writerow([key[0], label, val[0], key[1], key[2]] + list(val[1:]))
print('merged rows', len(seen), '= sum', sum(n_src.values()), '- duplicates', sum(dup_pair.values()))
