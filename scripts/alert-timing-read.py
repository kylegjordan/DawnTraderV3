# B-XSTOCK-SCAN-STALLS freeze repair, design B r2 §10 / §11 (Langston 1587100024188440597 item 2, P-11):
# the ONE read of the alert store's lock-timing file, for the two criteria that read it.
# Read-only. Runs ON STAGING, sent over stdin:
#     ssh root@188.245.193.8 'python3 - holds  2027-01-07T00:00:00Z 2027-01-08T00:00:00Z' < scripts/alert-timing-read.py
#     ssh root@188.245.193.8 'python3 - bursts 2027-01-07T14:30:00Z 2027-01-07T15:30:00Z' < scripts/alert-timing-read.py
#
#   holds  — criterion (a), read daily by CC-C (ANALYST) until 1,000 engine holds, interim at 300: the distribution of
#            hold_ms over role=index.js held lines in [since, until). Population: lock acquisitions through withLock in
#            system-alerts.ts by the engine process. NOT every acquisition on the alerts file: the watchdog store
#            (watchdog-alert-store.mjs) takes the same lock and records nothing. Magnitude, measured 2026-12-28 on the
#            live file (6,748 ids, last row per id): 29 rows with metadata.source == 'staging-liveness-watchdog'
#            (28 with a dedupe_key starting 'watchdog-'; 29 either), 0 created on Dec 24, 2 on the busiest day
#            (2026-07-16). Small either way. (An earlier figure of 31 / 3 had no stated predicate and did not reproduce:
#            Langston Gate C 1587192432397787269, re-measured by CC-C the same evening.)
#   bursts — criterion (b'), read once by CC-C after the first US-open hour after deploy: per minute, attempted
#            (held + refused), landed (held, wrote), no-op holds (held, not wrote: a deduped add parses the whole file
#            and writes nothing — a full-cost hold), threw (refused). Every role, broken out.
#
# `role` separates PROCESSES, not writers: the dispatcher timer and the CLI both run scripts/system-alerts.ts and
# share the string "system-alerts.ts". Never read that role as "the CLI".
# A `refused` line means the acquisition never entered: a lock timeout sits at the ~5,000 ms wait ceiling, any other
# fault (a non-EEXIST fs error, a failed owned-path removal) near 0 — so wait_ms is printed beside every refusal.
# The last line is a COUNT line naming the host and the file's whole line count: no COUNT line means the read did not
# finish; a host that is not staging means a stray copy was read; an absent file REFUSES (exit 2) — it means the
# instrument is not deployed, never "no writes".
import json, math, os, socket, sys
from collections import defaultdict

PATH = '/var/log/dawntrader/system-alerts.timing.jsonl'


def pct(xs, q):
    if not xs:
        return None
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, math.ceil(q * len(xs)) - 1))]   # nearest-rank: the ceil(q*n)-th value


def main(argv):
    if len(argv) != 4 or argv[1] not in ('holds', 'bursts'):
        print('usage: holds|bursts <since ISO> <until ISO>', file=sys.stderr)
        return 2
    mode, since, until = argv[1], argv[2].rstrip('Z'), argv[3].rstrip('Z')
    if not os.path.exists(PATH):
        print('REFUSED: %s absent on %s - the timing instrument is not deployed here' % (PATH, socket.gethostname()))
        return 2
    total = bad = 0
    rows = []
    with open(PATH, encoding='utf-8', errors='replace') as fh:
        for line in fh:
            total += 1
            try:
                r = json.loads(line)
            except ValueError:
                bad += 1
                continue
            at = str(r.get('at', '')).rstrip('Z')
            if since <= at < until:
                rows.append(r)
    if mode == 'holds':
        eng = [r for r in rows if r.get('role') == 'index.js']
        held = [float(r['hold_ms']) for r in eng if r.get('outcome') == 'held']
        print('HOLDS role=index.js held n=%d (target 1,000; interim 300) p50=%s p90=%s p99=%s max=%s ms' % (
            len(held), pct(held, .5), pct(held, .9), pct(held, .99), max(held) if held else None))
        print('HOLDS wrote=false (no-op holds) n=%d' % sum(1 for r in eng if r.get('outcome') == 'held' and not r.get('wrote')))
        for r in eng:
            if r.get('outcome') == 'refused':
                print('REFUSED at=%s op=%s wait_ms=%s' % (r.get('at'), r.get('op'), r.get('wait_ms')))
    else:
        per = defaultdict(lambda: defaultdict(int))
        for r in rows:
            m = str(r.get('at', ''))[:16]
            k = (m, r.get('role'))
            per[k]['attempted'] += 1
            if r.get('outcome') == 'refused':
                per[k]['threw'] += 1
                print('REFUSED at=%s role=%s op=%s wait_ms=%s' % (r.get('at'), r.get('role'), r.get('op'), r.get('wait_ms')))
            elif r.get('wrote'):
                per[k]['landed'] += 1
            else:
                per[k]['noop'] += 1
        for (m, role), c in sorted(per.items()):
            print('MINUTE %s role=%s attempted=%d landed=%d noop=%d threw=%d' % (
                m, role, c['attempted'], c['landed'], c['noop'], c['threw']))
        print('BURSTS window lines=%d threw=%d' % (len(rows), sum(c['threw'] for c in per.values())))
    print('COUNT | host=%s file_lines=%d unparsed=%d window_lines=%d window=[%sZ,%sZ)' % (
        socket.gethostname(), total, bad, len(rows), since, until))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
