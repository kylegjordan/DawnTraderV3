#!/usr/bin/env python3
"""B-UNIVERSE-REFRESH-ACTS Step 7 -- derivation for the 8c Phase B release predicate.

Reads the staging app's stdout log (plain or .gz) and prints, for every
[8a-P3][VTS_TOUCH] line in a UTC window:

    minute  xs_looks  xs_noside  share%  boot_id  boot_age_min

  xs_looks   = xstock_spot exitLooks         (the denominator, per pass)
  xs_noside  = xstock_spot exitNoTransactableSide
  share%     = xs_noside / xs_looks * 100
  boot_id    = increments each time frictionSinceBoot recomposed DROPS
               (a process restart resets every since-boot counter)
  boot_age   = minutes since the first VTS_TOUCH line of that boot seen in
               the files read. A boot whose first line falls before the
               window or before the first file is marked '>=' (lower bound).

Run on staging (read-only, no app or DB access):
  python3 - <window-start> <window-end> <file> [<file> ...] < this_script
  e.g. python3 - 2026-12-01T07:00 2026-12-01T11:00 \
         /var/log/dawntrader/out__2026-12-01_05-01-49.log.gz \
         /var/log/dawntrader/out__2026-12-01_11-00-34.log.gz

Files must be passed in time order. Pass at least the file BEFORE the window
so boot age is measured, not bounded.
"""
import gzip
import re
import sys

LINE = re.compile(
    r'^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}):\d{2} \+00:00: \[8a-P3\]\[VTS_TOUCH\] .*?'
    r'xstock_spot\{exitLooks=(\d+) exitNoTransactableSide=(\d+) .*?'
    r'frictionSinceBoot=recomposed:(\d+)'
)


def lines(paths):
    for p in paths:
        op = gzip.open if p.endswith('.gz') else open
        with op(p, 'rt', errors='replace') as f:
            for ln in f:
                if 'VTS_TOUCH' in ln:
                    yield ln


def main():
    start, end, paths = sys.argv[1], sys.argv[2], sys.argv[3:]
    if not paths:
        sys.exit('REFUSED: no files given')
    boot_id, last_recomposed, boot_first, bounded = 0, None, None, True
    seen = rows = 0
    print('minute            xs_looks xs_noside share%  boot boot_age_min')
    for ln in lines(paths):
        m = LINE.match(ln)
        if not m:
            continue
        seen += 1
        day, hm, looks, noside, recomposed = m.groups()
        looks, noside, recomposed = int(looks), int(noside), int(recomposed)
        minute = f'{day}T{hm}'
        mins = int(hm[:2]) * 60 + int(hm[3:])
        abs_min = (day, mins)
        if last_recomposed is None:
            boot_first, bounded = abs_min, True   # first line read: age is a lower bound
        elif recomposed < last_recomposed:
            boot_id += 1
            boot_first, bounded = abs_min, False
        last_recomposed = recomposed
        if not (start <= minute < end):
            continue
        rows += 1
        age = (mins - boot_first[1]) + (0 if day == boot_first[0] else 1440)
        share = f'{100 * noside / looks:5.1f}' if looks else '  n/a'
        print(f'{minute}  {looks:8d} {noside:9d} {share}  {boot_id:4d} {">=" if bounded else "  "}{age}')
    print(f'COUNT: {seen} VTS_TOUCH lines parsed across {len(paths)} file(s); {rows} in window [{start}, {end})')
    if seen == 0:
        sys.exit('REFUSED: parsed zero VTS_TOUCH lines -- the instrument saw nothing')


if __name__ == '__main__':
    main()
