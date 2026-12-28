# Cuts OBJ-2 class A into reader-B chunks (method r2 section 5). Input: OBJ2_ENCFN_PIN.tsv.
# Rule: a function is never split; functions are packed in file order, file by file, into chunks
# of at most TARGET rows and MAXFN functions; a chunk closes early rather than exceed either. Output: OBJ2_CHUNKS.tsv.
import sys, collections
TARGET = 20
MAXFN = 12   # r1 P4: at most about 12 functions per chunk
rows = [l.rstrip('\r\n').split('\t') for l in open('OBJ2_ENCFN_PIN.tsv', encoding='utf-8')]
rows = [r for r in rows if r[0].startswith('A')]
fns = collections.OrderedDict()
for r in rows:
    fns.setdefault((r[3], r[5]), []).append(r)
chunks, cur = [], []
for key, rs in fns.items():
    if cur and (len(cur) + len(rs) > TARGET or len({(r[3], r[5]) for r in cur}) >= MAXFN):
        chunks.append(cur); cur = []
    cur = cur + rs
if cur: chunks.append(cur)
with open('OBJ2_CHUNKS.tsv', 'w', encoding='utf-8', newline='\n') as o:
    o.write('chunk\tid\tverdict_lead\taccessor\tfile\tline\tfunction\tstratum\n')
    for i, c in enumerate(chunks, 1):
        for r in c:
            st = 'R' if 'Required' in r[2] else 'N'
            o.write('Q%02d\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' % (i, r[0], r[1], r[2], r[3], r[4], r[5], st))
# Method r3: rows added after Langston's C-1 (1586395526935347371) have no lead reader, so both
# readers are new. They form their own chunks by stratum: N2 = getModuleConstants and
# getCachedModuleRowsForAssetClass; D = direct reads of the table that bypass the service.
add = [l.rstrip('\r\n').split('\t') for l in open('OBJ2_ENCFN_ADD.tsv', encoding='utf-8') if l.startswith('A')]
# Method r4 (Langston 1586399007469609084): D splits into in-app D (A303-A312) and scheduled D, DS
# (A313-A323: cron-installed scripts and the capacity gate the nightly verdict runner spawns).
for st, accs in (('N2', ('getModuleConstants', 'getCachedModuleRowsForAssetClass')), ('D', ('module_constants', 'moduleConstants')), ('DS', ('module_constants',))):
    c = [r for r in add if r[2] in accs and (st != 'D' or r[3].startswith('server/') and not r[3].startswith('server/scripts/')) and (st != 'DS' or r[3].startswith('server/scripts/'))]
    chunks.append(c)
    with open('OBJ2_CHUNKS.tsv', 'a', encoding='utf-8', newline='\n') as o:
        for r in c:
            o.write('Q%02d\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' % (len(chunks), r[0], r[1], r[2], r[3], r[4], r[5], st))
tot = 0
for i, c in enumerate(chunks, 1):
    tot += len(c)
    nf = len({(r[3], r[5]) for r in c}); files = len({r[3] for r in c})
    print('Q%02d rows %2d fns %2d files %2d R %2d N %2d' % (i, len(c), nf, files, sum('Required' in r[2] for r in c), sum('Required' not in r[2] for r in c)))
print('chunks', len(chunks), 'rows', tot, 'functions', len(fns))
