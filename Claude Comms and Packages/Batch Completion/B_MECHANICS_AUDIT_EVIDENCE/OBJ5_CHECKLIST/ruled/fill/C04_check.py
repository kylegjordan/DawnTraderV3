import re,sys,collections
a=open(sys.argv[1],encoding='utf-8').read().split('\n')
b=open(sys.argv[2],encoding='utf-8').read().split('\n')
b=[l for l in b if not l.startswith(('R4 out-of-function:','Cannot see:'))]
a=[l for l in a if l]; b=[l for l in b if l]
assert len(a)==len(b),(len(a),len(b))
for x,y in zip(a,b):
    pat='.+?'.join(map(re.escape,x.split('___')))
    assert re.fullmatch(pat,y),x
kind=None;c=collections.Counter();u=0
for l in b:
    m=re.match(r'\*\*(R\d[ab]?) ',l)
    if m: kind=m.group(1)
    u+=l.count('UNTRACED beyond')
    if kind=='R5' and ' ARM: ' in l:
        v=l.split(' ARM: ')[1]
        for k in ('diverted','unreachable','UNTRACED'):
            if v.startswith(k): c[k]+=1; break
        else:
            assert re.match(r'[TPSR]: ',v),v
            c[v[0]]+=1
print('lines ok; UNTRACED lines',u,dict(c),sum(c.values()))
