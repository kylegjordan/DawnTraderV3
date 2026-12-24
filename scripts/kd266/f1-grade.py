# KD-266 F1 grader (pre-audit r2d, Langston 1585669402060259389). Read-only.
# Usage: python3 f1-grade.py [FROM_ISO TO_ISO] [error-log files...]
#   With no window, grades every in-process burst over the drift lines found (the F-2 historic re-score).
# Burst  = maximal run, no gap > 2 s, over the time-ordered UNION of four in-process instruments:
#          operation log lines (NO_TRIGGER_ESCALATION / NO_TRIGGER_END), row created_at (mints),
#          decided* metadata epochs (marks: decidedAtMs and decided_<trade>), resolved_at (resolves).
#          fired_at is never a span source (it stamps a batch with one time).
# Block  = consecutive tickNumbers on DRIFT_WARNING lines. A burst sums every block it overlaps.
# r2e (Langston 1585678408631844905): END lines are excluded by default (a console.warn is not a whole-file
#   write, so not a dose; --with-end restores them); the whole-second allowance is +1.0 s when EITHER span end
#   is a whole-second log line (--both-ends restores r2d). The result is the RESIDUAL DISTRIBUTION
#   |span - sum(drift)| over bursts with drift, not a pass rate; the per-line bound is printed for reference only.
# Density = estimated sync write time / span, with writes = mints + marks + resolves and the per-write cost
#   scaled from today's F-4 median (--cost-ms, default 240 ms at the current row count) by rows(t)/rows(now).
#   An ESTIMATE, labelled. CONTIG = density >= 0.5; SPARSE below. The clock warns only above 100 ms per 1,000 ms
#   tick (central-clock.ts:44,117), so sparse writes are predicted to log few or no drift lines.
# Burst-with-no-stall is now counted (Langston E): CONTIG bursts with zero drift lines are the refutation
#   direction; SPARSE ones are listed apart.
# Transport (r2e): a resolve counts as an in-process op only when resolved_by_transport = 'engine';
#   'cli' and 'timer-script' run in another process and are excluded and counted; unstamped rows are kept as
#   'resolve_unstamped'. Mints carry no source field; out-of-process categories are filtered by OUTP.
# Reach (Langston A): with no window, ops are kept only inside the time span each SUPPLIED log file covers.
import json, glob, gzip, re, sys, datetime as dt, collections
U = dt.timezone.utc
def iso(s): return dt.datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
def logts(s): return dt.datetime.strptime(s, '%Y-%m-%d %H:%M:%S').replace(tzinfo=U).timestamp()
def fmt(t): return dt.datetime.fromtimestamp(t, U).strftime('%m-%d %H:%M:%S.%f')[:-3]
args = sys.argv[1:]
NO_END = '--with-end' not in args; EITHER = '--both-ends' not in args
WITH_OUTPROC = '--include-outproc' in args   # r2f: restore cli/timer-script resolves, ONLY to compare burst membership
COST = 240.0
for a in args:
    if a.startswith('--cost-ms='): COST = float(a.split('=')[1])
args = [a for a in args if not a.startswith('--')]
lo = hi = None
if len(args) >= 2 and 'T' in args[0]:
    lo, hi = iso(args[0]), iso(args[1]); args = args[2:]
files = args or sorted(glob.glob('/var/log/dawntrader/error__*.log*')) + ['/var/log/dawntrader/error.log']
OUTP = {'governance','verification','soak_verification','reminder','one_off','comms_decommission','weekend_restart_verification',
        'b46b_soak_analysis','scheduled_verification','test','reorg_b2_1_window','tec_selfheal_verify'}
ops = []    # (t, kind, ms_precision)
cover = []  # (first, last) log timestamp per supplied file
rx_t = re.compile(r'^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) \+00:00:')
drift = []  # (t, tick, ms)
rx_d = re.compile(r'^(\S+ \S+) \+00:00: \[CentralClock\]\[DRIFT_WARNING\] tickNumber=(\d+) drift=(\d+)ms')
rx_o = re.compile(r'^(\S+ \S+) \+00:00: \[8a-P[0-9a-z]+\]\[(?:VTS_)?NO_TRIGGER_(ESCALATION|END)\]')
for f in files:
    op = gzip.open if f.endswith('.gz') else open
    with op(f, 'rt', errors='replace') as h:
        f0 = f1 = None
        for line in h:
            mt = rx_t.match(line)
            if mt:
                tt = logts(mt.group(1)); f0 = tt if f0 is None else f0; f1 = tt
            if 'DRIFT_WARNING' in line:
                m = rx_d.match(line)
                if m: drift.append((logts(m.group(1)), int(m.group(2)), int(m.group(3))))
            elif 'NO_TRIGGER_' in line:
                m = rx_o.match(line)
                if m and not (NO_END and m.group(2) == 'END'): ops.append((logts(m.group(1)), 'log_' + m.group(2).lower(), False))
        if f0 is not None: cover.append((f0, f1))
mints_all = []
outproc = []  # resolves stamped cli / timer-script (system-alerts.ts:161 ResolveTransport)
outproc_all = 0  # the same, counted before the category filter below (whole file)
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: d = json.loads(l)
    except Exception: continue
    if d.get('resolved_at') and d.get('resolved_by_transport') in ('cli', 'timer-script'): outproc_all += 1
    if d.get('category') in OUTP or (d.get('title') or '').startswith('Deploy '): continue
    try: ops.append((iso(d['created_at']), 'mint', True)); mints_all.append(iso(d['created_at']))
    except Exception: pass
    m = d.get('metadata') if isinstance(d.get('metadata'), dict) else {}
    for k, v in m.items():
        if (k == 'decidedAtMs' or k.startswith('decided_')) and isinstance(v, (int, float)) and v > 1e12:
            ops.append((v / 1000.0, 'mark', True))
    if d.get('resolved_at'):
        tr = d.get('resolved_by_transport')
        try:
            t = iso(d['resolved_at'])
            if tr in ('cli', 'timer-script'):
                outproc.append(t)   # a separate process: never blocks the app's event loop
                if WITH_OUTPROC: ops.append((t, 'resolve_outproc', True))
            else: ops.append((t, 'resolve' if tr == 'engine' else 'resolve_unstamped', True))
        except Exception: pass
drift.sort(); ops.sort(); mints_all.sort()
import bisect
NNOW = max(len(mints_all), 1)
def rows_at(t): return bisect.bisect_right(mints_all, t)
if drift:
    print('REACH drift lines', len(drift), fmt(drift[0][0]), '->', fmt(drift[-1][0]), '| files', len(files))
if lo is not None:
    ops = [o for o in ops if lo <= o[0] <= hi]; drift = [x for x in drift if lo <= x[0] <= hi]
    print('WINDOW', fmt(lo), '->', fmt(hi), '| ops', len(ops), dict(collections.Counter(o[1] for o in ops)), '| drift lines', len(drift))
else:
    ops = [o for o in ops if any(c0 <= o[0] <= c1 for c0, c1 in cover)]
    print('REACH ops kept inside the supplied files\' coverage:', len(ops), '| files covered', len(cover))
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
print('BURST start | n (kinds) | span s | blocks | drift lines | sum drift ms | residual ms | ref bound ms | est write s | density | class | F1 grade')
# r2f F1 grade (Langston 1585688754092245035 item 2): a burst whose span is <= 3.0 s or whose estimated sync is under 3.0 s is
# graded against the ESTIMATE with one tick of quantisation (sum drift >= est - 1.0 s: matches-estimate, else does-not-fit) and
# never prints 'fits'; otherwise residual <= 3.0 s is 'fits', else 'does-not-fit'. A CONTIG burst with no drift line is arm (a).
grades = collections.Counter()
npass = nfail = 0; resid = []; nostall = []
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
    writes = k.get('mint', 0) + k.get('mark', 0) + k.get('resolve', 0) + k.get('resolve_unstamped', 0) + k.get('resolve_outproc', 0)
    est = writes * COST * rows_at(a) / NNOW / 1000.0
    dens = est / max(z - a, 1.0)
    cls = 'CONTIG' if dens >= 0.5 else 'SPARSE'
    if not lines and cls == 'CONTIG': g = 'REFUTES-arm-a'
    elif span_ms <= 3000 or est < 3.0: g = 'matches-estimate' if s >= est * 1000 - 1000 else 'does-not-fit'
    else: g = 'fits' if res <= 3000 else 'does-not-fit'
    grades[g] += 1
    if lines: resid.append((res, span_ms, fmt(a)))
    else: nostall.append((cls, fmt(a), len(b), dict(k), round(span_ms / 1000, 3), round(est, 2), round(dens, 2)))
    print(fmt(a), len(b), dict(k), round(span_ms / 1000, 3), len(ov), lines, s, round(res), bound, round(est, 2), round(dens, 2),
          cls + (' no-drift' if not lines else ''), g)
print('BLOCKS >= 10,000 ms with no overlapping burst (refutation arm 2):')
narm2 = 0
for i, blk in enumerate(blocks):
    s = sum(x[2] for x in blk)
    if s >= 10000 and i not in used:
        narm2 += 1; print('  ', fmt(blk[0][0]), 'ticks', blk[0][1], '-', blk[-1][1], s, 'ms')
print('ISOLATED drifts 1,000-2,999 ms not in any burst >= 10 ops:',
      sum(1 for i, blk in enumerate(blocks) if i not in used for x in blk if 1000 <= x[2] < 3000))
print('BURSTS WITH NO STALL (zero drift lines in [start, end+2 s]):')
for x in nostall: print('  ', *x)
r = sorted(x[0] for x in resid)
def q(p): return round(r[min(len(r) - 1, int(p * len(r)))]) if r else None
print('RESIDUAL ms over', len(r), 'bursts with drift: min', q(0), 'median', q(0.5), 'p90', q(0.9), 'max', q(1.0) if r else None)
outproc.sort()
if lo is not None: outproc = [t for t in outproc if lo <= t <= hi]
print('OUT-OF-PROCESS resolves (cli / timer-script): whole file', outproc_all, '| after the category filter', len(outproc),
      '| RESTORED for membership comparison' if WITH_OUTPROC else '| excluded')
print('F1 GRADES:', dict(grades))
print('SUMMARY bursts>=10:', len(big), '| with drift', len(r), '| no-stall CONTIG', sum(1 for x in nostall if x[0] == 'CONTIG'),
      'SPARSE', sum(1 for x in nostall if x[0] == 'SPARSE'), '| arm-2 blocks', narm2, '| ref-bound pass', npass, 'fail', nfail)
