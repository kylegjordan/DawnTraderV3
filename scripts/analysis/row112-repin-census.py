import sys,re,subprocess
doc,A,B,P=sys.argv[1:5]  # doc path, old ref, new ref, audit pin
def git(*a): return subprocess.run(['git',*a],capture_output=True,text=True,encoding='utf-8').stdout
t=open(doc,encoding='utf-8').read()
names=sorted(set(re.findall(r'([A-Za-z0-9_.-]+\.ts)\b',t)))
def paths(ref):
    return [p for p in git('ls-tree','-r','--name-only',ref).splitlines() if p.endswith('.ts') and not p.startswith(('1-system-manual/','bridge/','node_modules/')) and '/_archive/' not in p]
PA,PB=paths(A),paths(B)
tot=0
moved=[]
for n in names:
    ca=[p for p in PA if p.split('/')[-1]==n]; cb=[p for p in PB if p.split('/')[-1]==n]
    allp=sorted(set(ca)|set(cb))
    for p in allp:
        c=len(git('log','--format=%h',f'{A}..{B}','--',p).split())
        ba=git('rev-parse',f'{A}:{p}').strip() if p in ca else 'ABSENT'
        bb=git('rev-parse',f'{B}:{p}').strip() if p in cb else 'ABSENT'
        if c or ba!=bb:
            moved.append(p); print(f'MOVED {c} commits  {p}  {ba[:8]}->{bb[:8]}  (name {n}, {len(allp)} paths)')
        tot+=1
print('paths checked',tot,'names',len(names),'moved',len(moved))
# content-addressed range check on moved files
for p in moved:
    n=p.split('/')[-1]
    cites=re.findall(re.escape(n)+r'((?::[0-9][0-9–,\-]*)+)',t)
    rngs=[]
    for c in cites:
        for part in re.split(r'[:,]',c):
            if not part: continue
            m=re.match(r'(\d+)(?:[–-](\d+))?$',part)
            if m: rngs.append((int(m.group(1)),int(m.group(2) or m.group(1))))
    if not rngs: continue
    src={r:git('show',f'{r}:{p}').split('\n') for r in (P,A,B)}
    for a,b in sorted(set(rngs)):
        blk=src[P][a-1:b]
        def find(lines):
            hits=[i+1 for i in range(len(lines)-len(blk)+1) if lines[i:i+len(blk)]==blk]
            return hits
        print(f'  {n}:{a}-{b} @pin -> {A[:9]} {find(src[A])} -> {B[:9]} {find(src[B])}')
