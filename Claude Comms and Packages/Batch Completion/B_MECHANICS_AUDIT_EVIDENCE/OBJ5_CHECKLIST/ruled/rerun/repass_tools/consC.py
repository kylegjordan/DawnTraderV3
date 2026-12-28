import sys,re,csv
new_f,rr=sys.argv[1],sys.argv[2]
CLS=sys.argv[3] if len(sys.argv)>3 else 'R1'
LET=re.compile(r'(?<![\w/.\-])([PSRT]):\s')
LETA=re.compile(r'(?<![\w/.\-])(T)\s*(?:→|->)')   # the brief's boundary form `T → R3` (Langston 1585499489169309789)
LETW=re.compile(r'letter\s+([PSR])\b')
def lset(t): return set(LET.findall(t))|set(LETW.findall(t))|set(LETA.findall(t))
def sections(path, keys):
    out,cur={},None
    for line in open(path,encoding='utf-8').read().split('\n'):
        if line.startswith('## '): cur=line[3:].strip(); out[cur]={}
        elif cur and ':' in line and line.split(':',1)[0] in keys: out[cur][line.split(':',1)[0]]=line.split(':',1)[1].strip()
    return out
cal=sections(rr+'/'+CLS+'_CALLEES_FILLED.md',{'REACHES THE CALL'}); han=sections(rr+'/'+CLS+'_HANDLERS_FILLED.md',{'LANDS'})
items={ (r['chunk'],r['anchor'],int(r['item'])):r for r in csv.DictReader(open(rr+'/'+CLS+'_ITEMS.tsv',encoding='utf-8'),delimiter='\t')}
key=None; bad=0; tot=0; acc=0
import os
ACC={}
if os.path.exists(rr+'/ACCEPTED_MISMATCHES.tsv'):
    for r in csv.DictReader(open(rr+'/ACCEPTED_MISMATCHES.tsv',encoding='utf-8'),delimiter='\t'):
        if r['class']==CLS: ACC[(r['chunk'],r['anchor'],int(r['item']))]=r['reason']
FIX=re.compile(r'(?<![\w/.\-])P: (?=[^|·]*?signal-orchestrator\.ts:3781)')
for line in open(new_f,encoding='utf-8').read().split('\n'):
    m=re.match(r'^### (C0\d) (.+) · item (\d+)$',line)
    if m: key=(m.group(1),m.group(2),int(m.group(3))); continue
    if key and line.startswith('LANDS:'):
        tot+=1; it=items[key]; ca=cal[it['callee']]['REACHES THE CALL']; kind=ca.split(':',1)[0].strip()
        lands=line.split(' · SINK:',1)[0]
        n=lset(lands if ('the same as the early exit' in lands and 'S' not in LET.findall(lands[6:])) else FIX.sub('S: ',lands))
        if kind=='no': exp=lset(ca.split(':',1)[1])
        else:
            exp=lset(FIX.sub('S: ',han[it['handler']]['LANDS'].split(' [re-pass')[0]))
            if kind=='partly': exp|=lset(ca.split('/',1)[1]) if '/' in ca else set()
        if 'signal-orchestrator.ts:3781' in lands:   # Langston Q3 1585487865020809227: S and P by arm, per reaching call
            n=lset(lands)
            if it['call'].rsplit(':',1)[1] in ('2808','3147') and it['handler']=='catch server/services/signal-orchestrator.ts:3781': exp=(exp-{'S'})|{'P'}
            else: exp|={'P','S'}
        if it['handler']=='catch server/services/active-execution-engine.ts:9161' and it['call'].startswith('server/services/active-execution-engine.ts:'):
            # per-item arm (Q3 principle): _openedTradeId is set at aee:9092; a call before it reaches only the R arm, after it only P
            exp=(exp-{'P','R'})|({'R'} if int(it['call'].rsplit(':',1)[1])<9092 else {'P'})
        if (n-{'T'})!=(exp-{'T'}) and key in ACC: acc+=1
        elif (n-{'T'})!=(exp-{'T'}):
            bad+=1; print('\n##',key,'| callee',kind,'| expect',''.join(sorted(exp)),'got',''.join(sorted(n)),'\n',it['handler'],'\n',lands[:700])
        key=None
print('\nitems',tot,'mismatch',bad,'accepted',acc)
