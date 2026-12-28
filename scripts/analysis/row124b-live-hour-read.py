# Row 124b live read (doc 2026-12-06_row124b-xstock-filter-axis.md item (6) / placement (2)): one regular-session
# hour's xStock [B79.0a][SCAN_CYCLE_DONE] duration_ms p50/p95/p99/max and its [B79.0a][SCAN_TIMEOUT] count, matched by
# boot and tick, a draining timed-out cycle counted once. Read-only; runs on staging:
#   ssh root@188.245.193.8 'python3 - 2026-12-28T16:00:00 2026-12-28T17:00:00 [--dump]' < scripts/analysis/row124b-live-hour-read.py
# --dump writes the sorted raw lines to stderr, byte-identical to the RECEIPT sha256 (no trailing newline).
# A gzip EOFError means a rotation compressed an archive while it was being read (seen 2026-12-28 17:01:18Z):
# re-run after the rotation settles; the script fails rather than reading a partial file.
# Inputs: every out__/error__ file for the day plus the live out.log/error.log, read with gzip-or-plain, lines kept
# only when their own timestamp prefix falls in [since, until). One boot is asserted by the identity samples taken at
# both ends (pid, restart count), not here; ticks are unique within a boot, so (tick) is the key and a line seen in
# both a rotated copy and the live file (copytruncate) counts once.
import calendar, glob, gzip, hashlib, math, os, re, socket, sys, time

since, until = sys.argv[1].replace('T', ' '), sys.argv[2].replace('T', ' ')
day = since[:10]
files = sorted(set(glob.glob('/var/log/dawntrader/out__%s_*.log*' % day) + glob.glob('/var/log/dawntrader/error__%s_*.log*' % day)
                   + glob.glob('/var/log/dawntrader/out__%s_*.log*' % until[:10]) + glob.glob('/var/log/dawntrader/error__%s_*.log*' % until[:10])
                   + ['/var/log/dawntrader/out.log', '/var/log/dawntrader/error.log']))
# A file last written before the window opened cannot hold a window line; skipping it avoids reading ~1 GB.
t0 = calendar.timegm(time.strptime(since, '%Y-%m-%d %H:%M:%S'))
skipped = [f for f in files if os.path.exists(f) and os.path.getmtime(f) < t0]
files = [f for f in files if f not in skipped]
TS = re.compile(r'^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) \+00:00: ')
DONE = re.compile(r'\[B79\.0a\]\[SCAN_CYCLE_DONE\] tick=(\d+) duration_ms=(\d+) db_roundtrip_ms=(\d+) attempted=(\d+) pairs_scanned=(\d+)')
TOUT = re.compile(r'\[B79\.0a\]\[SCAN_TIMEOUT\] tick=(\d+) duration_ms=(\d+)')
SKIP = re.compile(r'\[B79\.0a\]\[SKIP\] tickNumber=(\d+) reason=scan_in_progress')
done, tout, skip, raw = {}, {}, set(), set()
for f in files:
    op = gzip.open if f.endswith('.gz') else open
    try:
        with op(f, 'rt', encoding='utf-8', errors='replace') as fh:
            for line in fh:
                if '[B79.0a]' not in line:
                    continue
                m = TS.match(line)
                if not m or not (since <= m.group(1) < until):
                    continue
                d, t, s = DONE.search(line), TOUT.search(line), SKIP.search(line)
                if d:
                    done[int(d.group(1))] = (int(d.group(2)), int(d.group(3)), int(d.group(4)), int(d.group(5)), m.group(1))
                elif t:
                    tout[int(t.group(1))] = (int(t.group(2)), m.group(1))
                elif s:
                    skip.add(int(s.group(1)))
                else:
                    continue
                raw.add(line.rstrip('\n'))
    except OSError as e:
        print('UNREADABLE %s %s' % (f, e))


def pct(xs, q):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, math.ceil(q * len(xs)) - 1))] if xs else None


# A cycle per scheduled tick: a timed-out tick counts once; if it drained to a SCAN_CYCLE_DONE its full duration is
# the cycle's, else the timeout's elapsed (>= 25 s) stands as a lower bound.
cycles = {}
for k, v in done.items():
    cycles[k] = v[0]
for k, v in tout.items():
    if k not in cycles:
        cycles[k] = v[0]
dur = list(cycles.values())
ticks = sorted(cycles)
gaps = [b - a for a, b in zip(ticks, ticks[1:])]
print('FILES read: %s | skipped (last write before window): %d' % (' '.join(f.rsplit('/', 1)[1] for f in files), len(skipped)))
print('CYCLES n=%d (done=%d timeout=%d drained=%d timeout_only=%d) skip_scan_in_progress=%d' % (
    len(cycles), len(done), len(tout), len(set(tout) & set(done)), len(set(tout) - set(done)), len(skip)))
print('TICKS first=%s last=%s expected_at_30s=%s gaps!=30: %s' % (
    ticks[0] if ticks else None, ticks[-1] if ticks else None,
    (ticks[-1] - ticks[0]) // 30 + 1 if ticks else None, sorted(set(g for g in gaps if g != 30))))
print('DURATION_MS p50=%s p95=%s p99=%s max=%s min=%s' % (pct(dur, .5), pct(dur, .95), pct(dur, .99), max(dur) if dur else None, min(dur) if dur else None))
db = [v[1] for v in done.values()]
print('DB_ROUNDTRIP_MS p50=%s p95=%s max=%s' % (pct(db, .5), pct(db, .95), max(db) if db else None))
print('ATTEMPTED values=%s PAIRS_SCANNED p50=%s' % (sorted(set(v[2] for v in done.values())), pct([v[3] for v in done.values()], .5)))
print('SCAN_TIMEOUT count=%d %s' % (len(tout), sorted((k, v[0], v[1]) for k, v in tout.items())))
top = sorted(((v, k) for k, v in cycles.items()), reverse=True)[:5]
print('SLOWEST %s' % [(k, v, done.get(k, tout.get(k, (0, '')))[-1]) for v, k in top])
blob = '\n'.join(sorted(raw)).encode()
print('RECEIPT lines=%d sha256=%s' % (len(raw), hashlib.sha256(blob).hexdigest()))
if len(sys.argv) > 3 and sys.argv[3] == '--dump':
    sys.stderr.buffer.write(blob)
print('COUNT | host=%s window=[%sZ,%sZ)' % (socket.gethostname(), since, until))
