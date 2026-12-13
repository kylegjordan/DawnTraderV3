"""19c P4 post-hoc check of objects finished BEFORE the filter exit code was recorded (Langston 1581716187249778789 item 5).
p4_filter.py writes its symstats rows and its 'kept=' line only at EOF, so a filter that died mid-object leaves an object row
with no symstats rows and no kept= line after its REHYDRATE line. An object passes only if (a) it has one symstats row per
signal symbol of its table, (b) exactly one kept= line follows its LAST REHYDRATE line (a re-run supersedes), and (c)
lines_read equals manifest_rows; then kept>0 is OK, kept=0 with a seen= count above zero is NO-WINDOW-ROWS (the symbols
were read; the object has no row in a signal window - a coverage outcome), and kept=0 with seen=0 or no seen= line is
INSTRUMENT-FAILED (Langston 1581721432952668181 gap (ii)). Usage: python3 p4_posthoc.py <dir>"""
import csv, sys, re, os
W = sys.argv[1]
keys = list(csv.DictReader(open(os.path.join(W, 'p4_keys.csv'))))
syms = {}
for r in keys: syms.setdefault(r['table'], set()).add(r['symbol'])
stat = {}
for r in csv.DictReader(open(os.path.join(W, 'symstats.csv'))):
    stat.setdefault((r['table'], r['label']), []).append(r['symbol'])
kept, seen, cur = {}, {}, None
for line in open(os.path.join(W, 'job.log'), errors='replace'):
    m = re.match(r'\S+ REHYDRATE (\S+) (\S+) ', line)
    if m: cur = (m.group(1), m.group(2)); kept[cur] = []; seen[cur] = []; continue
    m = re.match(r'seen=(\d+)$', line.strip())
    if m and cur: seen[cur].append(int(m.group(1))); continue
    m = re.match(r'kept=(\d+)$', line.strip())
    if m and cur: kept[cur].append(int(m.group(1)))
w = csv.writer(sys.stdout, lineterminator='\n')
w.writerow(['table', 'label', 'checksum_ok', 'symstats_rows', 'symbols_expected', 'kept_lines', 'seen', 'kept', 'lines_read', 'manifest_rows', 'instrument'])
for r in csv.DictReader(open(os.path.join(W, 'objects.csv'))):
    k = (r['table'], r['label']); s = stat.get(k, []); kl = kept.get(k, []); sl = seen.get(k, [])
    ok = (r['checksum_ok'] == 'yes' and sorted(s) == sorted(syms.get(k[0], ())) and len(kl) == 1
          and r['lines_read'] == r['manifest_rows'])
    if r['checksum_ok'] != 'yes': inst = 'UNCOVERED-NO-OBJECT'
    elif not ok: inst = 'INSTRUMENT-FAILED'
    elif kl[0] > 0: inst = 'OK'
    elif len(sl) == 1 and sl[0] > 0: inst = 'NO-WINDOW-ROWS'
    else: inst = 'INSTRUMENT-FAILED'
    w.writerow([*k, r['checksum_ok'], len(s), len(syms.get(k[0], ())), len(kl), sl[-1] if sl else '', kl[-1] if kl else '', r['lines_read'], r['manifest_rows'], inst])
