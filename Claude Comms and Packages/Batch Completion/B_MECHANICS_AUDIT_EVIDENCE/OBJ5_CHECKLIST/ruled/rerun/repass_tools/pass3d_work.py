"""Pass 3d worklist (Langston 1585557700107046963): the flagged pass-3 groups read CONTAINED (59, of which H25 is already
re-traced in 3c, so 58), re-read with the 3c brief, one arm per item, plus 4 unlabelled positive controls = pre-correction
sink text of 3c WRONG groups (S27, S23, S39, S45). Key written separately.
usage: python -I pass3d_work.py <rerun dir> <pass3_key.tsv> <pass3_verdicts.md> <pass3_work.md> <pass3c_work.md> <out_work.md> <out_key.tsv>"""
import sys, os, re, csv, random
RR, KEY, V3, W3, W3C, OW, OK = sys.argv[1:8]
k = {r['id']: r for r in csv.DictReader(open(KEY, encoding='utf-8'), delimiter='\t')}
v = dict(re.findall(r'^## (H\d\d) · VERDICT: (\S+)', open(V3, encoding='utf-8').read(), re.M))
ids = [h for h in k if k[h]['stratum'] == 'screen-flagged' and v[h] == 'CONTAINED' and h != 'H25']
assert len(ids) == 58, len(ids)
def blocks(path, pfx):
    t = open(path, encoding='utf-8').read(); out = {}
    for b in re.split(rf'^## (?={pfx}\d\d )', t, flags=re.M)[1:]:
        hid = b[:3]; head = b.split('\n')[0].split(' · ', 1)[1]
        sink = re.search(r'^- CELL SINK TEXT: *(.*)$', b, re.M).group(1).strip()
        at = re.search(r'^- AT: (.*)$', b, re.M).group(1).strip()
        out[hid] = (head, sink, at)
    return out
b3, b3c = blocks(W3, 'H'), blocks(W3C, 'S')
def arm_at(at, sink, must_be_live):
    f, n = at.split(';')[0].strip().rsplit(':', 1); L = open(os.path.join(RR, f), encoding='utf-8').read().split('\n'); n = int(n)
    line = L[n - 1]
    if must_be_live: assert sink in line and 'was: ' + sink not in line, (at, sink[:60])
    if ' · SINK:' in line: return line.split(' · SINK:')[0].replace('LANDS: ', '', 1)
    for j in range(n - 2, max(0, n - 8), -1):
        if L[j].startswith(('LANDS', 'handler row', 'P ARM', '- P ARM')): return L[j]
    return L[n - 2]
def strip_notes(x):
    # drop bracketed provenance notes (ruling ids, CC-A attestations) so targets and controls read alike
    out, i = [], 0
    while i < len(x):
        if x.startswith(' [', i):
            d, j = 0, i + 1
            while j < len(x):
                d += (x[j] == '[') - (x[j] == ']')
                if d == 0: break
                j += 1
            if ('Langston' in x[i:j] or 'CC-A' in x[i:j]): i = j + 1; continue
        out.append(x[i]); i += 1
    return ''.join(out)
def split_arms(stratum, hid, head, sink, arm, at):
    if ' · thrown arm: ' not in sink: return [(stratum, hid, head, sink, arm, at)]
    s1, s2 = sink.split(' · thrown arm: ', 1); s1 = s1.replace('refusal arm: ', '', 1)
    a1, a2 = arm.split(' | ', 1)
    return [(stratum, hid + '.a', head, s1, a1, at), (stratum, hid + '.b', head, s2, 'LANDS: ' + a2, at)]
items = []
for h in ids:
    head, sink, at = b3[h]
    items += split_arms('target', h, head, sink, arm_at(at, sink, True), at)
for c in ('S27', 'S23', 'S39', 'S45'):
    head, sink, at = b3c[c]
    items += split_arms('control', c, head, sink, arm_at(at, sink, False), at)
items = [(a, b, c, strip_notes(d), strip_notes(e), f) for a, b, c, d, e, f in items]
assert not any('Langston' in it[3] + it[4] or 'CC-A' in it[3] + it[4] for it in items)
random.Random(20261224 + 4).shuffle(items)
with open(OW, 'w', encoding='utf-8', newline='\n') as o, open(OK, 'w', encoding='utf-8', newline='\n') as kf:
    kf.write('id\tstratum\tsource\n')
    o.write('# Pass 3d worklist: sink correctness only, one arm per item\n\n'
            'Read every path:line at the pin checkout (8c8b46bf6). Each item names ONE arm: the ARM line is what the failure does at the handler; '
            'the CELL SINK TEXT is the claim about where that arm\'s value stops. Judge that arm only.\n\n')
    for i, it in enumerate(items, 1):
        did = f'D{i:02d}'; kf.write(f'{did}\t{it[0]}\t{it[1]}\n')
        o.write(f'## {did} · {it[2]}\n- ARM: {it[4][:700]}\n- CELL SINK TEXT: {it[3]}\n\n')
print(len(items), sum(1 for i in items if i[0] == 'control'))
