"""19c P4 post-hoc check of objects finished BEFORE the filter exit code was recorded (Langston 1581716187249778789 item 5).
p4_filter.py writes its symstats rows and its 'kept=' line only at EOF, so a filter that died mid-object leaves an object row
with no symstats rows and no kept= line after its REHYDRATE line. An object passes only if (a) it has one symstats row per
signal symbol of its table, (b) a kept= line follows its REHYDRATE line before the next one, and (c) lines_read equals
manifest_rows. Anything else is INSTRUMENT-FAILED and is re-run. Usage: python3 p4_posthoc.py <dir>"""
import csv, sys, re, os
W = sys.argv[1]
keys = list(csv.DictReader(open(os.path.join(W, 'p4_keys.csv'))))
syms = {}
for r in keys: syms.setdefault(r['table'], set()).add(r['symbol'])
stat = {}
for r in csv.DictReader(open(os.path.join(W, 'symstats.csv'))):
    stat.setdefault((r['table'], r['label']), []).append(r['symbol'])
kept, cur = {}, None
for line in open(os.path.join(W, 'job.log'), errors='replace'):
    m = re.match(r'\S+ REHYDRATE (\S+) (\S+) ', line)
    if m: cur = (m.group(1), m.group(2)); continue
    m = re.match(r'kept=(\d+)$', line.strip())
    if m and cur: kept.setdefault(cur, []).append(int(m.group(1)))
w = csv.writer(sys.stdout, lineterminator='\n')
w.writerow(['table', 'label', 'checksum_ok', 'symstats_rows', 'symbols_expected', 'kept_lines', 'lines_read', 'manifest_rows', 'instrument'])
for r in csv.DictReader(open(os.path.join(W, 'objects.csv'))):
    k = (r['table'], r['label']); s = stat.get(k, []); kl = kept.get(k, [])
    ok = (r['checksum_ok'] == 'yes' and sorted(s) == sorted(syms.get(k[0], ())) and len(kl) == 1
          and r['lines_read'] == r['manifest_rows'])
    if r['checksum_ok'] != 'yes': inst = 'UNCOVERED-NO-OBJECT'
    else: inst = 'OK' if ok else 'INSTRUMENT-FAILED'
    w.writerow([*k, r['checksum_ok'], len(s), len(syms.get(k[0], ())), len(kl), r['lines_read'], r['manifest_rows'], inst])
