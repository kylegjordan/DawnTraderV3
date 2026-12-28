"""Count, over the WHOLE G and H census populations, the two census-rule defects the P-4 form sample found
(P4_SAMPLE_OBJ5_FORM_RESULT.md). Run from the rerun folder: python P4_FORM_DEFECT_COUNT.py <pin checkout>
  G-same-line: a guard-arm-terminates clause whose read is on the cut line itself. The census head-contains test
               requires the read strictly after the cut (n < rline), so a read inside a one-line block can only fall
               to guard-arm, whatever the arm does.
  H-adjacent:  a head-contains clause whose read is on the line right after the cut. The census "inside" test is
               all(...) over range(n, rline - 1), which is EMPTY then, so it is vacuously true. Split by the cut line:
    H-adjacent-open:     the cut line ends by opening a block ('{'), so the next line IS inside it: the form holds.
    H-adjacent-one-line: the cut line does not end with '{' (a one-line guard such as 'if (x) return y;'), so it
                         encloses nothing and the read is AFTER it: the census form is wrong for these.
  H-sibling:   a head-contains clause whose READ line sits at the cut's own indent (the census test stops one line
               short of the read, so it never looks at the read line itself): the read is a sibling arm's head
               ('} else if ...', '} catch') or follows the construct, not inside the cut's block.
A count here is of clauses with the defect's SHAPE; it says nothing about whether those clauses are right."""
import sys, io, contextlib
from pathlib import Path
src = Path('HAND_READ_LIST.py').read_text(encoding='utf-8')
hook = "res[k] += 1; ex[k].append((card, r, km.group(1), loc, line.strip()[:70]))"
assert src.count(hook) == 1
src = src.replace(hook, hook + "; ALLROWS.append((k, card, r, km.group(1), loc, readloc, n, rline, line.strip()))").split('def norm_same')[0]
g = {'ALLROWS': [], '__name__': 'hr'}
with contextlib.redirect_stdout(io.StringIO()):
    exec(compile(src, 'HAND_READ_LIST.py', 'exec'), g)
rows = g['ALLROWS']; pc = g['pc']
def samefile(a, b): return pc.norm(a).rsplit(':', 1)[0] == pc.norm(b).rsplit(':', 1)[0]
G = [x for x in rows if x[0] == 'guard-arm-terminates']; H = [x for x in rows if x[0] == 'head-contains']
gs = [x for x in G if samefile(x[4], x[5]) and x[6] == x[7]]
ha = [x for x in H if x[7] == x[6] + 1]
def opens(l): return pc.STRIP_LIT.sub(' ', l.split('//')[0]).rstrip().endswith('{')
hao = [x for x in ha if opens(x[8])]; ha1 = [x for x in ha if not opens(x[8])]
print(f'G guard-arm-terminates: {len(G)} clauses · G-same-line {len(gs)} on {len({x[1] for x in gs})} cards')
for x in gs: print('  G-same-line', x[1], x[2], x[3], x[4], '|', x[8][:90])
print(f'H head-contains: {len(H)} clauses · H-adjacent {len(ha)}: open {len(hao)}, one-line {len(ha1)} on {len({x[1] for x in ha1})} cards')
srcs = {}
def rl(loc):
    f, s = pc.source(loc); return s
hs = []
for x in H:
    s = rl(x[5])
    if s and pc._ind(s[x[7] - 1]) <= pc._ind(s[x[6] - 1]): hs.append(x)
print(f'H-sibling: {len(hs)} on {len({x[1] for x in hs})} cards')
for x in hs: print('  H-sibling', x[1], x[2], x[3], x[4], '-> read', x[5], '|', rl(x[5])[x[7] - 1].strip()[:70])
for x in ha1: print('  H-adjacent-one-line', x[1], x[2], x[3], x[4], '|', x[8][:90])
