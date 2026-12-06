# B-ACCUMULATION-GATE (row 125) Step 3 P-4: the fail-closed hot-start check (pre-audit C-1).
# A cell is counted from HOT tables only. If any table a cell reads no longer holds the whole epoch, the cell is published
# as "expired hot, warm read owed", never as a count. Decided per (population, class, table) from p4_hot_check.csv:
#   key_edge  = read_at - key days. Same decision as hot-horizon.ts decideEra (:72-104): an era start older than
#               now - horizon is refused. A key that is absent, or not a positive jsonb number, REFUSES (:77-86, :30-32).
#   data_edge = the earliest row actually present. Rows older than it are gone whatever the key says.
#   hot_start = the later of the two. epoch_start < hot_start  =>  expired_hot_warm_read_owed.
# Epoch starts are the deploy boundaries used by the instrument queries (cell_active.sql, p6_vts.sql headers cite each).
# The check compares the epoch start with the table edge. The sweep ages rows by the column named in edge_col
# (b75-retention-sweep.ts:225 exit_decision_archive by captured_at; :271 vts_open_trades and :276 closed_trades by
# closed_at). Epoch membership is by opened_at (p6_vts.sql, cell_active.sql), and every in-epoch row has its aged column
# at or after the epoch start: closed_at >= opened_at, and an exit decision is captured after its trade opens
# (INFERRED-FROM-CODE: the archive records exit decisions). So hot_start <= epoch_start means no in-epoch row aged out.
# The key edge is conservative for a partitioned table: a daily partition older than it may still exist until the next
# sweep, and this check treats it as gone (fail-closed).
# usage: python p4_hot_check.py <p4_hot_check.csv> <out csv>
import csv, sys
from datetime import datetime, timedelta

src, out = sys.argv[1], sys.argv[2]
ts = lambda s: datetime.fromisoformat(s.replace('+00', '+00:00'))
with open(src, newline='', encoding='utf-8') as f:
    r = [x for x in csv.reader(f) if x and x != ['SET']]
edge = {d['tbl']: d for d in (dict(zip(r[0], x)) for x in r[1:])}
assert set(edge) == {'closed_trades', 'vts_open_trades', 'exit_decision_archive'}, sorted(edge)

CELLS = [  # population, class, epoch start (deploy boundary), tables the cell reads
    ('ACTIVE', 'crypto_spot', '2026-09-15 11:59:22+00', ['closed_trades']),
    ('ACTIVE', 'xstock_spot', '2026-11-07 19:06:27+00', ['closed_trades']),
    ('VTS', 'crypto_spot', '2026-11-07 15:15:11+00', ['vts_open_trades', 'exit_decision_archive']),
    ('VTS', 'xstock_spot', '2026-11-07 19:06:27+00', ['vts_open_trades', 'exit_decision_archive']),
]
H = ['population', 'cls', 'tbl', 'epoch_start', 'key_name', 'key_days', 'key_edge', 'data_edge', 'hot_start', 'state',
     'hot_until']
rows = []
for pop, cls, ep, tables in CELLS:
    e = ts(ep)
    for t in tables:
        d = edge[t]
        read_at = ts(d['read_at'])
        ok_key = d['key_type'] == 'number' and float(d['key_value']) > 0
        if not d['key_name'] or not ok_key:
            rows.append([pop, cls, t, ep, d['key_name'], d['key_value'], '', d['data_edge'], '', 'refused_key', ''])
            continue
        days = float(d['key_value'])
        key_edge = read_at - timedelta(days=days)
        data_edge = ts(d['data_edge'])
        hot = max(key_edge, data_edge)
        state = 'hot_complete' if hot <= e else 'expired_hot_warm_read_owed'
        # the moment the key edge passes the epoch start; after it the cell must be read from warm
        until = (e + timedelta(days=days)).isoformat()
        rows.append([pop, cls, t, ep, d['key_name'], d['key_value'], key_edge.isoformat(), data_edge.isoformat(),
                     hot.isoformat(), state, until])
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(H)
    w.writerows(rows)
for x in rows:
    print(' | '.join(map(str, x)))
