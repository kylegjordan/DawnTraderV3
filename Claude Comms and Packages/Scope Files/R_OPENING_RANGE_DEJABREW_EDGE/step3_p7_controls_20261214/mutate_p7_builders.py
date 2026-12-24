#!/usr/bin/env python3
"""Mutants for p7_builders.py: each must make test_p7_builders.py FAIL, judged by exit code AND the expected failure
line. Exit 0 = every mutant killed and the unmutated control passes. Anchors are single lines (eol unspecified).

    python -I mutate_p7_builders.py"""
import os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, 'p7_builders.py')
TEST = os.path.join(HERE, 'test_p7_builders.py')
# (name, find, replace, expected failure text)
MUTANTS = [
    ("M1 control stop at the range high", "    stop = lo", "    stop = max(m[x][1] for x in rng)",
     "1 control==walk19a"),
    ("M2 control target at two risks", "    target = entry + risk", "    target = entry + 2 * risk", "1 control==walk19a"),
    ("M3 control B walk one bar short", "    last = o + timedelta(minutes=89)", "    last = o + timedelta(minutes=88)",
     "1 control==walk19a"),
    ("M4 control both-hit goes to the target", "            if hit_s:", "            if hit_s and not hit_t:",
     "1 control==walk19a: rare both"),
    ("M5 control A holds 9 bars", "    a_bars = [entry_t + timedelta(minutes=i) for i in range(10)]",
     "    a_bars = [entry_t + timedelta(minutes=i) for i in range(9)]", "1 control==walk19a"),
    # (an expiry-price mutant is equivalent: when o+89 is present the loop's last close IS m[o+89][3])
    ("M6 control expiry drops the missing-last-bar note",
     "        exit_t, note = last, ('' if last in m else 'expiry_last_bar_missing_used_lastc')",
     "        exit_t, note = last, ''", "1 control==walk19a: rare expiry_missing_last"),
    ("M7 placebo shifted 59 minutes", "PLACEBO_SHIFT = timedelta(minutes=60)", "PLACEBO_SHIFT = timedelta(minutes=59)",
     "4 placebo"),
    ("M8 signal-open plant enters at the close", "    sig_open, sig_close = m[sig][0], m[sig][3]",
     "    sig_open, sig_close = m[sig][3], m[sig][3]", "2 look-ahead: signal-open A"),
    ("M9 gap measured from the signal open", "            'gap_close_to_next_open': (honest - sig_close) / sig_close}",
     "            'gap_close_to_next_open': (honest - sig_open) / sig_open}", "2 look-ahead: gap close -> next open"),
    ("M10 a short break priced as a long", "    if w['side'] != 1:", "    if False:", "3 short break"),
    ("M11 no-break reads an event as no-break", "    return pricing().walk19a(m, o).get('status') == 'no_event'",
     "    return pricing().walk19a(m, o).get('status') != 'data_gap'", "5 no-break: a break morning read as no-break"),
    ("M12 control risk zero is priced", "    if risk <= 0:", "    if risk < 0:", "6 risk: an entry exactly at the range low"),
]


def run(path):
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    p = subprocess.run([sys.executable, '-I', '-B', TEST, path], capture_output=True, text=True, timeout=600, env=env)
    return p.returncode, p.stdout + p.stderr


def main():
    src = open(TARGET, encoding='utf-8').read()
    rc, out = run(TARGET)
    print('control (unmutated): exit %d' % rc)
    if rc != 0:
        print(out[-600:])
        return 1
    killed = 0
    with tempfile.TemporaryDirectory(prefix='mut_p7b2_') as tmp:
        for name, a, b, expect in MUTANTS:
            n = src.count(a)
            if n != 1:
                print('REFUSED: %s anchor found %d times' % (name, n))
                return 1
            sub = os.path.join(tmp, 'm%02d' % len(os.listdir(tmp)))   # a fresh folder per mutant (no stale bytecode)
            os.mkdir(sub)
            path = os.path.join(sub, 'p7_builders.py')
            with open(path, 'w', encoding='utf-8', newline='\n') as f:
                f.write(src.replace(a, b))
            assert open(path, encoding='utf-8').read() != src
            rc, out = run(path)
            ok = rc != 0 and expect in out
            killed += ok
            print('%s %s: exit %d%s' % ('KILLED ' if ok else 'SURVIVED', name, rc, '' if ok else ' | ' + out[-400:]))
    print('mutate_p7_builders: %d/%d killed' % (killed, len(MUTANTS)))
    return 0 if killed == len(MUTANTS) else 1


if __name__ == '__main__':
    sys.exit(main())
