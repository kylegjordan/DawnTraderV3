import json, csv, sys, collections, copy
CUT='2026-12-06T11:00:00.000Z'
def pred(t):
    cr=t.get('closeReason') or ''
    return cr=='never_filled' or ((t.get('exitPrice') or 0)>0 and cr!='')
def extract(trades):
    out={}
    for t in trades:
        if t.get('mode')!='paper' or not t.get('closedAt'): continue
        if t['closedAt']>CUT: continue
        if not pred(t): continue
        out[t['id']]=(t['strategyName'],t['assetClass'])
    return out
trades=[]; total=set()
for off in (0,1000,2000,3000):
    d=json.load(open(f'api_{off}.json',encoding='utf-8')); trades+=d['trades']; total.add(d['totalCount'])
print('api rows fetched',len(trades),'totalCount',total, 'max closedAt', max(t['closedAt'] for t in trades))
api=extract(trades)
db={}
for r in csv.DictReader(open('db_ids.csv',encoding='utf-8')):
    db[r['id']]=(r['strategy_name'],r['asset_class'])
print('api extract',len(api),'db',len(db))
cells=collections.defaultdict(lambda:[set(),set()])
for i,c in api.items(): cells[c][0].add(i)
for i,c in db.items(): cells[c][1].add(i)
diff=0
for c,(a,b) in sorted(cells.items()):
    if a!=b: diff+=1; print('CELL DIFF',c,'api-only',sorted(a-b),'db-only',sorted(b-a))
print('cells',len(cells),'cells differing',diff,'id diffs',len(set(api)^set(db)))
# control: misclassify a COPY of one row, run through the unchanged extract
ctl=copy.deepcopy(trades); victim=next(t for t in ctl if t['id'] in api and t['closeReason']=='stop_hit')
victim['assetClass']='crypto_spot' if victim['assetClass']!='crypto_spot' else 'xstock_spot'
api2=extract(ctl); moved=[i for i in api2 if api2[i]!=db.get(i)]
print('control misclassified-copy: rows differing from db =',len(moved),moved)
ctl2=[t for t in trades if t['id']!=victim['id']]; api3=extract(ctl2)
print('control removal-by-predicate: missing from api =',len(set(db)-set(api3)))
