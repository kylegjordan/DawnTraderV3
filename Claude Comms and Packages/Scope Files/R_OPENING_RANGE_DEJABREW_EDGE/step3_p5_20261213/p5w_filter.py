# R-OPENING-RANGE-DEJABREW-EDGE P5 / AMD-4 (b)(i), (b)(ii), FINDING-5: keep the revision-ledger rows the warm read needs.
# stdin: JSONL rows of one restored xstock_bar_revision_event object, already narrowed by grep -F to the 8 symbols.
# Keeps every revision (accepted or rejected) of the 8 traded xStock spot symbols for bars labelled
# [NY open, NY open + 90 min] on the 29 ledger dates (dates file). NY open = 13:30Z before 2026-11-02, else 14:30Z
# (US DST ended 2026-11-01; the ledger dates need no other rule). An object is partitioned by arrival day, so a bar
# labelled D can sit in object D (live) or D+1 (late re-certification); the job reads both.
# Writes no table. Appends to out.csv; prints seen= (rows of the 8 symbols read) and kept= to stderr.
import csv, json, sys
from datetime import datetime, timedelta

label, dates_file, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
SYMS = {'AAPL/USD', 'ANT/USD', 'GOOGL/USD', 'NVDA/USD', 'QQQ/USD', 'SPCX/USD', 'SPY/USD', 'TSLA/USD'}
dates = {l.strip() for l in open(dates_file) if l.strip()}
COLS = ['obj', 'symbol', 'interval_begin', 'visible_seq', 'visible_by', 'arrived_at', 'created_at', 'open', 'high',
        'low', 'close', 'payload_repeated_from_winner', 'reject_reason', 'payload_hash']

def ts(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))

seen = kept = 0
with open(out_path, 'a', newline='') as fo:
    w = csv.writer(fo)
    for line in sys.stdin:
        r = json.loads(line)
        if r.get('symbol') not in SYMS:
            continue
        seen += 1
        ib = ts(r['interval_begin'])
        d = ib.date().isoformat()
        if d not in dates:
            continue
        op = ib.replace(hour=13 if d < '2026-11-02' else 14, minute=30, second=0, microsecond=0)
        if not (op <= ib <= op + timedelta(minutes=90)):
            continue
        kept += 1
        w.writerow([label] + [r.get(c) for c in COLS[1:]])
print(f'seen={seen}', file=sys.stderr)
print(f'kept={kept}', file=sys.stderr)
