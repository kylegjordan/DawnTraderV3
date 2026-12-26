# OBJ-2 third reader draw, under the rule pre-registered in method r4 amendment 4 (b18896e6a, updated 4f60afb7e).
# Population A = every scored disagreement Q01-Q20; population B = every AGREE row Q01-Q20.
# Draw 15 from A and 10 from B with random.Random(101).sample over each sorted list; hand the 25 as one list
# shuffled with random.Random(102). Usage: python OBJ2_THIRD_READER_DRAW.py  (run only after Q20 is settled).
import subprocess, sys, os, random, re
HERE = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable
def run(script, q):
    return subprocess.run([PY, '-X', 'utf8', '-I', os.path.join(HERE, script), q], capture_output=True, text=True, encoding='utf-8').stdout.splitlines()
dis, agree = [], []
for n in range(1, 18):
    for l in run('OBJ2_DIFF.py', 'Q%02d' % n):
        m = re.match(r'^(AGREE|DISAGREE|WILDCARD)\s+(A\d{3})', l)
        if m: (agree if m.group(1) == 'AGREE' else dis if m.group(1) == 'DISAGREE' else []).append(m.group(2))
# Out of the scored set, from the settle files: wildcard-only rows the diff tags DISAGREE (settle counts them apart),
# class-agree rows differing only on the log marker (not tallied), and the dominated rows (amendment 3).
WILD = 'A001 A002 A003 A006 A007 A008 A009 A028 A029 A030 A034 A035 A036 A037 A062 A065 A081 A108 A148 A149 A217 A251 A257'.split()
MARKER = 'A147 A187 A200 A201 A203 A273'.split()
DOMINATED = 'A218 A219 A220'.split()
scored = sorted(set(dis) - set(WILD) - set(MARKER) - set(DOMINATED))
assert len(scored) == 108, len(scored)
for n in range(18, 21):
    for l in run('OBJ2_DIFF_NEW.py', 'Q%02d' % n):
        m = re.match(r'^(AGREE|DISAGREE)\s+(A\d{3})', l)
        if m: (agree if m.group(1) == 'AGREE' else scored).append(m.group(2))
scored, agree = sorted(set(scored)), sorted(set(agree))
a = random.Random(101).sample(scored, min(15, len(scored)))
b = random.Random(101).sample(agree, min(10, len(agree)))
hand = a + b; random.Random(102).shuffle(hand)
print('population A (scored disagreements) n=%d: %s' % (len(scored), ' '.join(scored)))
print('population B (agree) n=%d: %s' % (len(agree), ' '.join(agree)))
print('drawn A (15): %s' % ' '.join(sorted(a)))
print('drawn B (10): %s' % ' '.join(sorted(b)))
print('HANDED TO THE THIRD READER (one list, shuffled): %s' % ' '.join(hand))
