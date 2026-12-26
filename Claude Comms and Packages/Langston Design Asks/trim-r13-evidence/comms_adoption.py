#!/usr/bin/env python3
"""Wrapper-adoption share and the mistake list for the comms chain (Langston 1586385067104673847).

Runs the committed chains.py unchanged except for recording lines added inside measure()'s ledger reading: no count is
altered, and the script stops if its own totals differ from the ones chains.py returns.
  python comms_adoption.py <path to chains.py> <start> <end> --crew claude        (from ~/.claude/projects)
A comms attempt is 'wrapper' when its command runs chores/post.sh, 'direct' when it calls cc-send or the bridge itself.
Turns: a turn is counted once per kind of comms call made in it, so the kinds can sum to more than the chain's turns."""
import collections,io,os,re,sys
path=sys.argv.pop(1); sys.argv[0]=path
src=io.open(path,encoding='utf-8').read()
def patch(old,new):
    global src
    assert src.count(old)==1,(src.count(old),old); src=src.replace(old,new)
patch("                errors[chain][cause]+=1\n","                errors[chain][cause]+=1\n                if rows is not None and chain==COMMS: _ERR.append((cause,e_time(events[i]),bad and (bad['script'],bad['stage']),marker and marker[0],command,result))\n")
patch("                done[COMMS]+=1\n","                done[COMMS]+=1\n                if rows is not None: _OK.append((turn,command))\n")
patch("            calls[chain]+=1\n","            calls[chain]+=1\n            if rows is not None and chain==COMMS: _CALL.append((turn,command))\n")
patch("  window(S,E)\n","  DONE,ERR=window(S,E)\n") if src.endswith("  window(S,E)\n") else patch("else:\n  window(S,E)","else:\n  DONE,ERR=window(S,E)")
import datetime
def e_time(e): return datetime.datetime.fromtimestamp(e.t0,datetime.timezone.utc).strftime('%m-%dT%H:%M:%SZ')
g=dict(__name__='__main__',__file__=path,_ERR=[],_OK=[],_CALL=[],e_time=e_time)
sys.path.insert(0,os.path.dirname(os.path.abspath(path)))
exec(compile(src,path,'exec'),g)
C=g['COMMS']; WRAP=re.compile(r'chores/post\.sh')
def kind(c):
    c=c.replace('\\','/')
    if WRAP.search(c): return 'post, wrapper'
    if g['POST'].search(c): return 'post, direct'
    if 'cc-wake' in c: return 'wake watcher'
    if 'cc-discord-inbox' in c: return 'inbox read'
    return 'other'
assert len(g['_OK'])==g['DONE'][C] and sum(x[0]=='mistake' for x in g['_ERR'])==g['ERR'][C]['mistake']
ok=collections.Counter(kind(c) for _,c in g['_OK']); n=sum(ok.values())
print('\nADOPTION: completed comms attempts by form: '+', '.join(f'{k} {v} ({100*v/n:.1f}%)' for k,v in ok.most_common())+f'; total {n}')
cc=collections.Counter(kind(c) for _,c in g['_CALL']); tt=collections.defaultdict(set)
for t,c in g['_CALL']: tt[kind(c)].add(t)
print('ALL COMMS CALLS by kind (calls / turns): '+', '.join(f'{k} {v} / {len(tt[k])}' for k,v in cc.most_common())+f'; total {sum(cc.values())}')
print('MISTAKES AND OTHER FAILURES, one line each: cause | time | ledger script and stage | marker | form | first line of result')
for cause,t,row,mk,c,r in g['_ERR']:
    print(f"  {cause} | {t} | {row or 'no ledger row'} | {mk or '-'} | {kind(c)} | {' '.join(r.split())[:170]!r}")
