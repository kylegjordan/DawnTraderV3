import json, sys, collections
d=json.load(open(sys.argv[1])); b=d['b']; s=d['s']
day=collections.defaultdict(lambda:[0,0,0])
for k in set(b)|set(s):
    day[k[:10]][0]+=b.get(k,0); day[k[:10]][1]+=s.get(k,0); day[k[:10]][2]+=1
for k in sorted(day):
    bb,ss,n=day[k]; print(k,'births',bb,'switch',ss,'total',bb+ss,'hours',n)
