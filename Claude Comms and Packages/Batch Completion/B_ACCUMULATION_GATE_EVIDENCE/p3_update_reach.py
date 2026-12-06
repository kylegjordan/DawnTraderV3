# B-ACCUMULATION-GATE (row 125) Step 3 P-3: the field reach of storage.updateClosedTrade, from every caller's payload.
# Pre-audit §3.1 left it open: the method takes a partial row (ClosedTradeWrite<Partial<ClosedTrade>>, storage.ts:197 narrows
# only closeReason), so which columns it can overwrite is decided by its callers, not by its signature.
# Population: the non-test call sites at the ref, found with `git grep -n "updateClosedTrade\b" <ref>` excluding tests and
# markdown (4 calls; the other hits are comments and the declaration). Each payload is an object literal; this script reads
# the literal from the ref and lists its top-level keys. A spread (`...x`) is printed as such, never expanded silently.
# usage: python p3_update_reach.py <ref> <out csv>
import csv, os, re, subprocess, sys

ref, out = sys.argv[1], sys.argv[2]
ENG = 'server/services/active-execution-engine.ts'
SVC = 'server/services/active-engine-service.ts'
# (caller id, file, anchor regex for the line that OPENS the payload literal, how the payload reaches the call)
SITES = [
    ('engine_stop_cleanup', SVC, r'^\s*const close = \{\s*$', 'const close, passed at the updateClosedTrade call'),
    ('maker_fill_entry_stamp', ENG, r'^\s*const entryStamp = \{\s*$', 'const entryStamp, passed at the updateClosedTrade call'),
    ('never_filled', ENG, r'storage\.updateClosedTrade\(this\.mode, tradeId, \{\s*$', 'inline literal, cast as any'),
    ('close_position', ENG, r'^\s*const close = \{\s*$', 'const close, passed at the updateClosedTrade call'),
]

def show(path):
    return subprocess.run(['git', 'show', f'{ref}:{path}'], capture_output=True, text=True, encoding='utf-8', check=True).stdout.split('\n')

def keys_of(lines, start):
    """Top-level keys of the object literal opening on line `start` (0-based). Depth counts (), [], {} outside strings."""
    depth, keys, spreads = 0, [], []
    i = start
    first = True
    base = None  # depth just inside the payload's `{`, taken after the opening line (which may also open a call's `(`)
    while True:
        line = lines[i]
        code = re.sub(r"//.*$", '', line)
        code = re.sub(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"|`(?:[^`\\]|\\.)*`", "''", code)
        if not first:
            # entry starts at base depth: the line start (if the line opens at base depth) and after every
            # comma at base depth, so a line holding several entries (`fees: '0', slippage: '0', ...`) yields them all
            d, starts = depth, ([0] if depth == base else [])
            for j, ch in enumerate(code):
                if ch in '({[':
                    d += 1
                elif ch in ')}]':
                    d -= 1
                elif ch == ',' and d == base:
                    starts.append(j + 1)
            for s in starts:
                seg = code[s:]
                m = re.match(r'^\s*([A-Za-z_]\w*)\s*:(?!:)', seg)
                if m:
                    keys.append((m.group(1), i + 1))
                elif re.match(r'^\s*\.\.\.', seg):
                    spreads.append(i + 1)
        for ch in code:
            if ch in '({[':
                depth += 1
            elif ch in ')}]':
                depth -= 1
        if first:
            # the opening line: keys on it (none in these four sites) would be missed; assert there are none
            tail = code[code.rfind('{') + 1:]
            assert not re.search(r'\w+\s*:', tail), f'key on opening line {i+1}'
            first = False
            base = depth
        if depth < base and i > start:
            return keys, spreads, i + 1
        i += 1

rows = []
for cid, path, anchor, how in SITES:
    lines = show(path)
    hits = [n for n, l in enumerate(lines) if re.search(anchor, l)]
    if cid == 'close_position':
        hits = [n for n in hits if n > 6000]
    elif cid == 'engine_stop_cleanup':
        hits = [n for n in hits if 'closedAt' in lines[n + 1]]
    assert len(hits) == 1, f'{cid}: expected one anchor, got {[h+1 for h in hits]}'
    keys, spreads, end = keys_of(lines, hits[0])
    for k, ln in keys:
        rows.append([cid, path, hits[0] + 1, end, k, ln, how])
    for ln in spreads:
        # The only spread at the ref is close_position's IIFE. Read what it returns instead of assuming it.
        body = '\n'.join(lines[ln - 1:end])
        assert cid == 'close_position' and '...((() =>' in lines[ln - 1], f'{cid}: unexpected spread at {ln}'
        assert re.search(r'return Object\.keys\(_carry\)\.length\s*\?\s*\{ metadata:', body), 'spread return shape changed'
        rows.append([cid, path, hits[0] + 1, end, 'metadata (spread: written only when a carried key exists, '
                     'merged over the record metadata)', ln, how])
    print(f'{cid}: {path}:{hits[0]+1}-{end}  keys={len(keys)} spreads={len(spreads)}')

with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['caller', 'file', 'literal_start', 'literal_end', 'key', 'key_line', 'payload'])
    w.writerows(rows)
print('rows', len(rows))

# POPULATION CHECK: the four SITES must be every non-comment call at the ref (a fifth caller would be unread reach).
top = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
gg = subprocess.run(['git', 'grep', '-n', r'updateClosedTrade(', ref, '--', ':!*.test.ts', ':!*.md', ':!*.removed'],
                    capture_output=True, text=True, encoding='utf-8', check=True, cwd=top).stdout.strip().split('\n')
calls = [g for g in gg if re.search(r'storage\.updateClosedTrade\(', g.split(':', 3)[3]) and
         not g.split(':', 3)[3].lstrip().startswith(('//', '*'))]
print('call sites at ref:', len(calls))
for g in calls:
    print('  ', ':'.join(g.split(':', 3)[1:3]))
assert len(calls) == 4, 'caller population changed: read the new payload before using this table'

# INSTRUMENT REACH: every closed_trades column the instrument queries read, against the keys any payload writes.
# Reach is bounded to OPEN rows (storage.ts updateClosedTrade where clause: id, mode, closedAt IS NULL), so a write here
# is the booking of the record, never an edit of a booked one.
ev = os.path.dirname(os.path.abspath(out))
READERS = ['cell_active.sql', 'p8_cost.sql', 'p5_controls.sql', 'f2_defaults.sql', 'active_register.sql',
           'register_candidates.sql']
COLS = ['id', 'mode', 'asset_class', 'strategy_name', 'opened_at', 'closed_at', 'close_reason', 'entry_price',
        'entry_fee', 'entry_fee_rate', 'total_fee', 'exit_price', 'net_pnl', 'record_restored_from_position',
        'calibration_state']
camel = lambda s: re.sub(r'_([a-z])', lambda m: m.group(1).upper(), s)
schema = show('shared/schema.ts')
t0 = next(n for n, l in enumerate(schema) if 'pgTable("closed_trades"' in l)
t1 = next(n for n in range(t0 + 1, len(schema)) if schema[n].startswith('export const')) - 1  # the table's block ends before the next declaration
props = {m.group(2): m.group(1) for l in schema[t0:t1 + 1]
         for m in [re.match(r'^\s*(\w+):\s*\w+\("(\w+)"', l)] if m}
by_key = {}
for r in rows:
    by_key.setdefault(r[4].split(' ')[0], []).append(r[0])
irows = []
for c in COLS:
    readers = [s for s in READERS if re.search(rf'\b{c}\b', open(os.path.join(ev, s), encoding='utf-8').read())]
    prop = props.get(c)
    if prop:
        assert prop == camel(c), f'{c}: property {prop} is not the camel form'
    writers = sorted(set(by_key.get(prop, []))) if prop else []
    note = ('not a property of closedTradesTable at the ref (shared/schema.ts:%d-%d): no payload can name it' % (t0 + 1, t1 + 1)
            if not prop else ('written only by the close that books the record' if writers else 'no caller writes it'))
    irows.append([c, prop or '', '; '.join(readers), '; '.join(writers) or 'none', note])
iout = os.path.join(ev, 'p3_instrument_reach.csv')
with open(iout, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['column', 'property', 'read_by', 'written_by_updateClosedTrade_callers', 'note'])
    w.writerows(irows)
for r in irows:
    print(' | '.join(r))
