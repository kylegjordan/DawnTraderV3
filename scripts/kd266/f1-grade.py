# KD-266 F1 grader (pre-audit r2d, Langston 1585669402060259389). Read-only.
# Usage: python3 f1-grade.py [FROM_ISO TO_ISO] [error-log files...]
#   With no window, grades every in-process burst over the drift lines found (the F-2 historic re-score).
# Burst  = maximal run, no gap > 2 s, over the time-ordered UNION of four in-process instruments:
#          operation log lines (NO_TRIGGER_ESCALATION / NO_TRIGGER_END), row created_at (mints),
#          decided* metadata epochs (marks: decidedAtMs and decided_<trade>), resolved_at (resolves).
#          fired_at is never a span source (it stamps a batch with one time).
# Block  = consecutive tickNumbers on DRIFT_WARNING lines. A burst sums every block it overlaps.
# Rule   = |span - sum(drift)| <= 1.0 s x drift lines, +1.0 s when both span ends are whole-second log lines.
# Flags: --no-end drops VTS_NO_TRIGGER_END (a log of the same event the ms 'mark' already carries);
#        --either-plus1 adds the 1.0 s when EITHER span end is a whole-second log line.
import json, glob, gzip, re, sys, datetime as dt, collections
U = dt.timezone.utc
def iso(s): return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
def logts(s): return dt.datetime.strptime(s, '%Y-%m-%d %H:%M:%S').replace(tzinfo=U).timestamp()
def fmt(t): return dt.datetime.fromtimestamp(t, U).strftime('%m-%d %H:%M:%S.%f')[:-3]
args = sys.argv[1:]
NO_END = '--no-end' in args; EITHER = '--either-plus1' in args
args = [a for a in args if not a.startswith('--')]
lo = hi = None
if len(args) >= 2 and 'T' in args[0]:
    lo, hi = iso(args[0]), iso(args[1]); args = args[2:]
files = args or sorted(glob.glob('/var/log/dawntrader/error__*.log*')) + ['/var/log/dawntrader/error.log']
OUTP = {'governance','verification','soak_verification','reminder','one_off','comms_decommission','weekend_restart_verification',
        'b46b_soak_analysis','scheduled_verification','test','reorg_b2_1_window','tec_selfheal_verify'}
ops = []    # (t, kind, ms_precision)
drift = []  # (t, tick, ms)
rx_d = re.compile(r'^(\S+ \S+) \+00:00: \[CentralClock\]\[DRIFT_WARNING\] tickNumber=(\d+) drift=(\d+)ms')
rx_o = re.compile(r'^(\S+ \S+) \+00:00: \[8a-P[0-9a-z]+\]\[(?:VTS_)?NO_TRIGGER_(ESCALATION|END)\]')
for f in files:
    op = gzip.open if f.endswith('.gz') else open
    with op(f, 'rt', errors='replace') as h:
        for line in h:
            if 'DRIFT_WARNING' in line:
                m = rx_d.match(line)
                if m: drift.append((logts(m.group(1)), int(m.group(2)), int(m.group(3))))
            elif 'NO_TRIGGER_' in line:
                m = rx_o.match(line)
                if m and not (NO_END and m.group(2) == 'END'): ops.append((logts(m.group(1)), 'log_' + m.group(2).lower(), False))
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: d = json.loads(l)
    except Exception: continue
    if d.get('category') in OUTP or (d.get('title') or '').startswith('Deploy '): continue
    try: ops.append((iso(d['created_at']), 'mint', True))
    except Exception: pass
    m = d.get('metadata') if isinstance(d.get('metadata'), dict) else {}
    for k, v in m.items():
        if (k == 'decidedAtMs' or k.startswith('decided_')) and isinstance(v, (int, float)) and v > 1e12:
            ops.append((v / 1000.0, 'mark', True))
    if d.get('resolved_at'):
        try: ops.append((iso(d['resolved_at']), 'resolve', True))
        except Exception: pass
drift.sort(); ops.sort()
if drift:
    print('REACH drift lines', len(drift), fmt(drift[0][0]), '->', fmt(drift[-1][0]), '| files', len(files))
if lo is not None:
    ops = [o for o in ops if lo <= o[0] <= hi]; drift = [x for x in drift if lo <= x[0] <= hi]
    print('WINDOW', fmt(lo), '->', fmt(hi), '| ops', len(ops), dict(collections.Counter(o[1] for o in ops)), '| drift lines', len(drift))
else:
    a0, z0 = drift[0][0], drift[-1][0] + 60
    ops = [o for o in ops if a0 <= o[0] <= z0]
# drift blocks
blocks = []
for x in drift:
    if blocks and x[1] == blocks[-1][-1][1] + 1: blocks[-1].append(x)
    else: blocks.append([x])
# bursts
bursts = []
for o in ops:
    if bursts and o[0] - bursts[-1][-1][0] <= 2.0: bursts[-1].append(o)
    else: bursts.append([o])
big = [b for b in bursts if len(b) >= 10]
print('DOSE: largest burst', max((len(b) for b in bursts), default=0), 'ops; bursts >= 100 ops:', sum(1 for b in bursts if len(b) >= 100),
      '; bursts >= 10 ops:', len(big))
used = set()
print('BURST start | n (kinds) | span s | blocks | drift lines | sum drift ms | residual ms | bound ms | verdict')
npass = nfail = 0
for b in big:
    a, z = b[0][0], b[-1][0]
    # a drift line logged at T reports the stall ending at T: overlap = line time in [a, z + 2]
    ov = [i for i, blk in enumerate(blocks) if any(a <= x[0] <= z + 2.0 for x in blk)]
    lines = sum(len(blocks[i]) for i in ov); s = sum(x[2] for i in ov for x in blocks[i])
    for i in ov: used.add(i)
    span_ms = (z - a) * 1000
    whole = ((not b[0][2]) or (not b[-1][2])) if EITHER else ((not b[0][2]) and (not b[-1][2]))
    bound = 1000 * lines + (1000 if whole else 0)
    res = abs(span_ms - s)
    ok = res <= bound if lines else None
    if ok is True: npass += 1
    elif ok is False: nfail += 1
    k = collections.Counter(o[1] for o in b)
    print(fmt(a), len(b), dict(k), round(span_ms / 1000, 3), len(ov), lines, s, round(res), bound,
          'PASS' if ok else ('FAIL' if ok is False else 'no drift'))
print('BLOCKS >= 10,000 ms with no overlapping burst (refutation arm 2):')
narm2 = 0
for i, blk in enumerate(blocks):
    s = sum(x[2] for x in blk)
    if s >= 10000 and i not in used:
        narm2 += 1; print('  ', fmt(blk[0][0]), 'ticks', blk[0][1], '-', blk[-1][1], s, 'ms')
print('ISOLATED drifts 1,000-2,999 ms not in any burst >= 10 ops:',
      sum(1 for i, blk in enumerate(blocks) if i not in used for x in blk if 1000 <= x[2] < 3000))
print('SUMMARY bursts>=10:', len(big), 'pass', npass, 'fail', nfail, '| arm-2 blocks', narm2)
