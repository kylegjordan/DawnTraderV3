# B-ACCUMULATION-GATE (row 125) Step 3 P-4: the fail-closed hot-start check (pre-audit C-1).
# A cell is counted from HOT tables only. If any table a cell reads no longer holds the whole epoch, the cell is published
# as "expired hot, warm read owed", never as a count. Decided per (population, class, table) from two committed reads:
#   p4_hot_check.csv   the retention key (data_lifecycle scope) and the earliest aged-column value per table
#   p4_partitions.csv  each table's kind (plain 'r' or partitioned 'p') and every child's bounds
# The sweep (server/scripts/b75-retention-sweep.ts at 7f7c39a47) ages the two kinds differently, so the check does too:
#   PLAIN, archive: true (closed_trades :276, vts_open_trades :271): rows with aged column < cutoff are exported then
#     deleted, cutoff = the UTC day-floor of now - days (:1886-1895). A row at the epoch start e becomes deletable once
#     that cutoff passes e, i.e. from floor_day(e) + 1 day + days. Hot edge at read time = floor_day(read_at - days).
#   PARTITIONED (exit_decision_archive, B70_TABLES :225): whole CHILDREN are exported, verified and dropped. A child is
#     classified by NAME (sweep-slicing.ts classifyPartition :97-131) and is eligible (isPartitionEligible :146-152)
#       monthly `_YYYY_MM`:    rangeStart < first-of-month(now - days)  =>  from first day of the NEXT month + days
#       daily   `_YYYY_MM_DD`: rangeEnd <= now - days                    =>  from rangeEnd + days
#     (cutoffMonth :2300). The in-epoch rows sit in every child whose range ends after e; the epoch stops being complete
#     in hot at the EARLIEST of those children's eligibility moments. Hot edge at read time = the earliest rangeStart of
#     a child not yet eligible. An eligible child may still exist until the next sweep drops it; the check treats it as
#     gone (fail-closed). Children not yet created are newer than every existing one, so they become eligible later.
# REFUSALS (each refuses the cell, never counts it): a key absent or not a positive jsonb number (hot-horizon.ts
#   parseLifecycleNumber :30-32, decideEra :77-86); a child name the sweep cannot classify; a child whose name and
#   catalog bound disagree (the sweep trusts the name); a table whose catalog kind disagrees with the sweep spec.
# data_edge = the earliest row actually present; rows older than it are gone whatever the key says.
#   hot_start = the later of the key's hot edge and data_edge. epoch_start < hot_start  =>  expired_hot_warm_read_owed.
# Epoch membership is by opened_at (p6_vts.sql, cell_active.sql), and every in-epoch row has its aged column at or after
# the epoch start: closed_at >= opened_at, and an exit decision is captured after its trade opens (INFERRED-FROM-CODE:
# the archive records exit decisions). So hot_start <= epoch_start means no in-epoch row has aged out.
# usage: python p4_hot_check.py <p4_hot_check.csv> <p4_partitions.csv> <out csv>
import csv, re, sys
from datetime import datetime, timedelta, timezone

src, parts_src, out = sys.argv[1], sys.argv[2], sys.argv[3]
ts = lambda s: datetime.fromisoformat(re.sub(r'\+00$', '+00:00', s))
day = lambda d: datetime(d.year, d.month, d.day, tzinfo=timezone.utc)
next_month = lambda d: datetime(d.year + (d.month == 12), d.month % 12 + 1, 1, tzinfo=timezone.utc)

def rows(path):
    with open(path, newline='', encoding='utf-8') as f:
        r = [x for x in csv.reader(f) if x and x != ['SET']]
    return [dict(zip(r[0], x)) for x in r[1:]]

edge = {d['tbl']: d for d in rows(src)}
SWEEP = {'closed_trades': 'r', 'vts_open_trades': 'r', 'exit_decision_archive': 'p'}  # spec kind at 7f7c39a47
assert set(edge) == set(SWEEP), sorted(edge)

kind, children, bad = {}, {t: [] for t in SWEEP}, {t: [] for t in SWEEP}
for d in rows(parts_src):
    t = d['tbl']
    kind[t] = d['parent_kind']
    if not d['child']:
        continue
    m = re.fullmatch(r"FOR VALUES FROM \('([^']+)'\) TO \('([^']+)'\)", d['bound'])
    dm = re.search(r'_(\d{4})_(\d{2})_(\d{2})$', d['child'])
    mm = re.search(r'_(\d{4})_(\d{2})$', d['child'])
    if dm:
        k, s = 'daily', datetime(*map(int, dm.groups()), tzinfo=timezone.utc)
        e = s + timedelta(days=1)
    elif mm:
        k, s = 'monthly', datetime(int(mm[1]), int(mm[2]), 1, tzinfo=timezone.utc)
        e = next_month(s)
    else:
        bad[t].append(f"{d['child']}: name the sweep cannot classify")
        continue
    if not m or (ts(m[1]), ts(m[2])) != (s, e):
        bad[t].append(f"{d['child']}: catalog bound {d['bound']} differs from the name")
        continue
    children[t].append((d['child'], k, s, e))
assert set(kind) == set(SWEEP), sorted(kind)

def eligible_from(k, s, e, days):
    return (next_month(s) if k == 'monthly' else e) + timedelta(days=days)

CELLS = [  # population, class, epoch start (deploy boundary), tables the cell reads
    ('ACTIVE', 'crypto_spot', '2026-09-15 11:59:22+00', ['closed_trades']),
    ('ACTIVE', 'xstock_spot', '2026-11-07 19:06:27+00', ['closed_trades']),
    ('VTS', 'crypto_spot', '2026-11-07 15:15:11+00', ['vts_open_trades', 'exit_decision_archive']),
    ('VTS', 'xstock_spot', '2026-11-07 19:06:27+00', ['vts_open_trades', 'exit_decision_archive']),
]
H = ['population', 'cls', 'tbl', 'aging', 'epoch_start', 'key_name', 'key_days', 'key_edge', 'data_edge', 'hot_start',
     'state', 'hot_until', 'hot_until_basis',
     'ctl_state_1s_before_hot_until', 'ctl_state_at_hot_until']
out_rows = []
for pop, cls, ep, tables in CELLS:
    e0 = ts(ep)
    for t in tables:
        d = edge[t]
        read_at = ts(d['read_at'])
        base = [pop, cls, t]
        if kind[t] != SWEEP[t]:
            out_rows.append(base + ['', ep, d['key_name'], d['key_value'], '', d['data_edge'], '',
                                    'refused_kind', '', f"catalog kind {kind[t]}, sweep spec {SWEEP[t]}", '', ''])
            continue
        if not d['key_name'] or d['key_type'] != 'number' or float(d['key_value']) <= 0:
            out_rows.append(base + ['', ep, d['key_name'], d['key_value'], '', d['data_edge'], '', 'refused_key', '', '', '', ''])
            continue
        if bad[t]:
            out_rows.append(base + ['', ep, d['key_name'], d['key_value'], '', d['data_edge'], '', 'refused_partition',
                                    '', '; '.join(bad[t]), '', ''])
            continue
        days = float(d['key_value'])
        data_edge = ts(d['data_edge'])

        def decide(at):
            """(aging, key_edge, hot_until, basis, state) as the sweep would stand at time `at`."""
            if SWEEP[t] == 'r':
                key_edge = day(at - timedelta(days=days))
                until = day(e0) + timedelta(days=1 + days)
                aging = 'rows, day-floored cutoff'
                basis = f'rows closed at or after the epoch start leave once floor_day(now - {days:g}d) passes it'
            else:
                ch = sorted(children[t], key=lambda c: c[2])
                elig = [(c, eligible_from(c[1], c[2], c[3], days)) for c in ch]
                live = [c for c, x in elig if x > at]
                gone = [c for c, x in elig if x <= at]
                # eligibility must run oldest-first, or the hot edge is not a single boundary
                assert not live or not gone or max(c[2] for c in gone) < min(c[2] for c in live), 'not monotone'
                key_edge = min(c[2] for c in live) if live else at
                c, until = min(((c, x) for c, x in elig if c[3] > e0), key=lambda y: y[1])
                aging = 'whole children by name'
                basis = (f"{c[0]} ({c[1]}, {c[2]:%Y-%m-%d} to {c[3]:%Y-%m-%d}) holds the epoch start and is the "
                         f"first child holding in-epoch rows to become eligible")
            hot = max(key_edge, data_edge)
            state = 'hot_complete' if hot <= e0 and at < until else 'expired_hot_warm_read_owed'
            return aging, key_edge, hot, until, basis, state

        aging, key_edge, hot, until, basis, state = decide(read_at)
        # POSITIVE CONTROL: the same decision one second before and at hot_until must flip, or the check cannot see
        # the expiry it exists to catch. (data_edge is held at today's value; it can only move later.)
        ctl_before, ctl_at = decide(until - timedelta(seconds=1))[5], decide(until)[5]
        assert ctl_before == 'hot_complete', f'{t}: control one second before hot_until was not hot_complete'
        assert ctl_at == 'expired_hot_warm_read_owed', f'{t}: control at hot_until did not expire'
        out_rows.append(base + [aging, ep, d['key_name'], d['key_value'], key_edge.isoformat(), data_edge.isoformat(),
                                hot.isoformat(), state, until.isoformat(), basis, ctl_before, ctl_at])
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(H)
    w.writerows(out_rows)
for x in out_rows:
    print(' | '.join(map(str, x)))
