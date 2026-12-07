"""Generate EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) SQL for the old vs new entry-quote lateral (row 152, Langston cond. 1).

argv: out_dir crypto_rows.csv xs_meta.csv
Writes one SQL file per (population, form); each file runs the statement twice so the second run is warm.
"""
import csv
import sys
from pathlib import Path

out_dir, crypto_csv, xs_csv = Path(sys.argv[1]), sys.argv[2], sys.argv[3]

def lit(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"

crypto = list(csv.DictReader(open(crypto_csv, encoding='utf-8')))
xs_syms = [line.strip() for line in open(xs_csv, encoding='utf-8') if line.strip().endswith('/USD')]

pops = {
    'crypto_blocked': ('crypto_spot_ticker_snap', [(r['symbol'], r['decided_at']) for r in crypto]),
    'xstock_offhours': ('xstock_spot_ticker_snap', [(s, '2026-12-06 12:00:00+00') for s in xs_syms]),
    'xstock_insession': ('xstock_spot_ticker_snap', [(s, '2026-12-07 07:50:00+00') for s in xs_syms]),
}

def stmt(table: str, rows, old: bool) -> str:
    syms = 'ARRAY[' + ','.join(lit(s) for s, _ in rows) + ']::text[]'
    ts = 'ARRAY[' + ','.join(lit(t) for _, t in rows) + ']::timestamptz[]'
    lower = "\n                 AND x.captured_at >= q.t - make_interval(secs => 75000::float8 / 1000)" if old else ''
    within = '' if old else ",\n              (s.captured_at >= q.t - make_interval(secs => 75000::float8 / 1000)) AS within"
    return f"""EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
SELECT q.ord, (extract(epoch FROM (q.t - s.captured_at)) * 1000)::float8 AS age_ms{within},
              s.ask::text AS ask, s.bid::text AS bid, s.last::text AS last
         FROM unnest({syms}, {ts}) WITH ORDINALITY AS q(sym, t, ord)
         CROSS JOIN LATERAL (
              SELECT x.captured_at, x.ask, x.bid, x.last FROM {table} x
               WHERE x.symbol = q.sym
                 AND x.captured_at <= q.t{lower}
               ORDER BY x.captured_at DESC
               LIMIT 1) s;
"""

for name, (table, rows) in pops.items():
    for form in ('old', 'new'):
        s = stmt(table, rows, form == 'old')
        (out_dir / f'ex_{name}_{form}.sql').write_text(s + s, encoding='utf-8')
        print(name, form, len(rows))
