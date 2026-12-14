# P6 hot leg: one SELECT per hot key of p6_keys.csv over CAPTURED time [win_from, win_to], bounds inclusive
# to the whole second (upper bound written as < win_to + 1 s). Columns and form follow
# step3_p4_20261213/hot_quotes_split.sql exactly; only the window changes (P6_NOTES.md).
import csv, sys
from datetime import datetime, timedelta
keys, out = sys.argv[1], sys.argv[2]
F = '%Y-%m-%d %H:%M:%S'
rows = [r for r in csv.DictReader(open(keys)) if r['source'] == 'hot']
with open(out, 'w', newline='\n') as o:
    for r in rows:
        lo = datetime.strptime(r['win_from'], F); hi = datetime.strptime(r['win_to'], F) + timedelta(seconds=1)
        if not lo < hi: sys.exit('empty window ' + str(r))
        if "'" in r['symbol']: sys.exit('quote in symbol ' + r['symbol'])
        o.write("select '%s' as tbl, 'hot' as label, exchange, symbol, to_char(captured_at at time zone 'UTC','YYYY-MM-DD HH24:MI:SS.MS') || 'Z' as captured_at, bid, ask, bid_qty, ask_qty, last from %s where symbol='%s' and captured_at >= '%s+00' and captured_at < '%s+00' order by captured_at;\n"
                % (r['table'], r['table'], r['symbol'], lo.strftime(F), hi.strftime(F)))
print('hot keys', len(rows))
