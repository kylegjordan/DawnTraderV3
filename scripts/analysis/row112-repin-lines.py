import sys,re,subprocess,difflib
doc=sys.argv[1]; P,A,B=sys.argv[2:5]
def git(*a): return subprocess.run(['git',*a],capture_output=True,text=True,encoding='utf-8').stdout
t=open(doc,encoding='utf-8').read()
# only the body before the Dec 23 re-pin heading is pinned at P
body=t.split('### December 23 re-pin')[0] + t.split('### Candidate winning-write contract')[1] if '### Candidate winning-write contract' in t else t
files=sys.argv[5:]
def mapper(old,new):
    sm=difflib.SequenceMatcher(None,old,new,autojunk=False); m={}
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): m[a+k+1]=b+k+1
    return m
for p in files:
    n=p.split('/')[-1]
    nums=set()
    for line in body.split('\n'):
        if n not in line: continue
        # table/aid forms: `path` (n, n) or | `path` | n, n |
        for m in re.finditer(re.escape(n)+r'`?\s*(?:\(|\|\s*)([0-9][0-9, ]*)',line):
            nums|= {int(x) for x in re.findall(r'\d+',m.group(1))}
        for m in re.finditer(re.escape(n)+r'((?::[0-9][0-9–,\-]*)+)',line):
            for part in re.split(r'[:,]',m.group(1)):
                mm=re.match(r'(\d+)(?:[–-](\d+))?$',part)
                if mm: nums|={int(mm.group(1)),int(mm.group(2) or mm.group(1))}
    if not nums: print('NO-CITES',p); continue
    sp,sa,sb=(git('show',f'{r}:{p}').split('\n') for r in (P,A,B))
    mpa,mab=mapper(sp,sa),mapper(sa,sb)
    out=[]
    for x in sorted(nums):
        a=mpa.get(x); b=mab.get(a) if a else None
        # a cite is unchanged only when its pin line is content-matched to the SAME number at the newest ref
        if a is None or b is None or x!=b: out.append(f'{x}->{a}->{b}')
    print(f'{p}: {len(nums)} cited lines, {len(nums)-len(out)} unchanged pin->{B[:9]}; moved or unmatched (pin->{A[:9]}->{B[:9]}): {out if out else "none"}')
