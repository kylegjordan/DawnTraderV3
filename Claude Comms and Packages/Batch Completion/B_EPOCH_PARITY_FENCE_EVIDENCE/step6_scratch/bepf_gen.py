import csv, sys, collections
sp = sys.argv[1]
cols = list(csv.DictReader(open(f'{sp}/bepf_cols.csv', encoding='utf-8')))
enums = list(csv.DictReader(open(f'{sp}/bepf_enums.csv', encoding='utf-8')))
mc = list(csv.DictReader(open(f'{sp}/bepf_mc.csv', encoding='utf-8')))
mig = list(csv.DictReader(open(f'{sp}/bepf_mig.csv', encoding='utf-8')))
q = lambda s: "'" + s.replace("'", "''") + "'"
out = ['-- B-EPOCH-PARITY-FENCE Step 6 scratch seed, generated from dt-sql exports of staging 2026-12-11', '\\set ON_ERROR_STOP on', 'BEGIN;']
by = collections.defaultdict(list)
for e in enums: by[e['typname']].append((int(float(e['enumsortorder']) * 1000), e['enumlabel']))
for t, ls in sorted(by.items()):
    out.append(f"CREATE TYPE {t} AS ENUM ({', '.join(q(l) for _, l in sorted(ls))});")
tabs = collections.OrderedDict()
for c in cols: tabs.setdefault(c['table_name'], []).append(c)
for t, cs in tabs.items():
    defs = []
    for c in sorted(cs, key=lambda c: int(c['ordinal_position'])):
        ty = c['udt_name'] if c['data_type'] == 'USER-DEFINED' else c['data_type']
        if c['data_type'] == 'character varying' and c['character_maximum_length']: ty = f"varchar({c['character_maximum_length']})"
        d = f" DEFAULT {c['column_default']}" if c['column_default'] else ''
        n = ' NOT NULL' if c['is_nullable'] == 'NO' else ''
        defs.append(f"  {c['column_name']} {ty}{d}{n}")
    out.append(f"CREATE TABLE {t} (\n" + ',\n'.join(defs) + '\n);')
for r in csv.DictReader(open(f'{sp}/bepf_cons.csv', encoding='utf-8')):
    out.append(f"ALTER TABLE {r['tbl']} ADD CONSTRAINT {r['conname']} {r['def']};")
for r in mc:
    out.append("INSERT INTO module_constants VALUES (" + ', '.join(q(r[k]) for k in ['module_name','exchange','asset_class','strategy','regime','constant_name']) + f", {q(r['value'])}::jsonb, {q(r['updated_at'])}::timestamptz, {q(r['updated_by']) if r['updated_by'] else 'NULL'});")
for r in mig:
    out.append(f"INSERT INTO _migrations (name, applied_at, checksum) VALUES ({q(r['name'])}, {q(r['applied_at_utc'])}::timestamptz, {q(r['checksum']) if r['checksum'] else 'NULL'});")
# synthetic VTS rows so A2 has shadow and non-shadow rows to map (counts stated in the evidence file)
syn = [('s1', True, 'paper', True), ('s2', True, 'paper', True), ('s3', True, 'paper', True), ('s4', True, 'paper', False), ('n1', False, None, True), ('n2', False, None, False)]
for i, sh, mode, closed in syn:
    ctx = '{"shadow": "true", "mode": "%s"}' % mode if sh else '{}'
    st = 'closed' if closed else 'open'
    out.append(f"INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('{i}', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{ctx}'::jsonb, {str(closed).lower()}, {'now()' if closed else 'NULL'}, '{st}');")
out.append('COMMIT;')
out.append("SELECT 'seed rows' AS what, (SELECT count(*) FROM module_constants) AS module_constants, (SELECT count(*) FROM _migrations) AS migrations, (SELECT count(*) FROM vts_open_trades) AS vts_rows, version();")
open(f'{sp}/bepf_seed.sql', 'w', encoding='utf-8', newline='\n').write('\n'.join(out) + '\n')
print(len(out), 'lines;', len(mc), 'mc rows;', len(mig), 'migrations;', len(tabs), 'tables')
