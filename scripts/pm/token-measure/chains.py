# B-WORKFLOW-TRIM OBJ-7, pre-audit r3 (Langston 1580717360632045599, M-1 M-2 M-4 M-6): the chore measures PER CHAIN ATTEMPT.
# OBJECT: Bash calls in the mechanical chains as clsdef.py classifies them, grouped into completed chain attempts, with each
# is_error result sorted into a cause class. POPULATION: the four building sessions' transcripts, same window as mistakes.py.
# Run from ~/.claude/projects.  usage: python3 chains.py [start] [end] [--sample N] [--crew claude|codex|both]
#
# DENOMINATORS (one completed attempt of each chain):
#   save/sync  a Bash call that pushes (`git push` or chores/commit-push.sh) and returned no error   -> "push landed"
#   CI         a push landed that is followed by at least one CI call before the next push            -> "CI wait"
#   comms      a Bash call that posts (cc-send, discord-cc-bridge.py send, chores/post.sh), no error  -> "post"
#   deploy     a dt-deploy call that returned no error (control chain: out of this batch)            -> "deploy"
# NUMERATOR (M-4): is_error true on the tool result, then sorted by the result text, first match wins:
#   traffic      push rejected / non-fast-forward / merge conflict (branch traffic, A-6)
#   environment  network or SSH failure, lock file held by another process
#   CI cancelled before jobs  cause unknown from the wrapper result alone; report outside the mistake numerator
#   (see sort() for the exact order) environment also takes a guard hook that timed out and failed closed;
#   intentional  a script's own deliberate STOP or assertion; probe  exit 1 when the last command is a search/comparison
#   mistake      everything else, including a command a guard hook refused (a real error, caught before harm)
# Hand check of the sort: --sample N prints N seeded-random save/sync errors with command and result text.
# LIMITS: a compound command lands in one chain only (first-match classifier); a push inside `a || b` that failed and was
# rescued counts as landed; turns = distinct assistant message ids carrying a chain call (several calls in one turn = one).
import json,glob,collections,os,sys,re,random
from datetime import datetime, timezone
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clsdef.py')).read().split('tot=collections.Counter()')[0])
sys.stdout.reconfigure(encoding='utf-8')
NS=int(sys.argv[sys.argv.index('--sample')+1]) if '--sample' in sys.argv else 0
args=[x for i,x in enumerate(sys.argv[1:],1) if not x.startswith('--') and sys.argv[i-1]!='--sample']
a=args
S=a[0] if len(a)>0 else '2026-12-01T09'; E=a[1] if len(a)>1 else '2026-12-07T10:40'
SAVE,CI,COMMS,DEP='git save/sync','CI','comms (Discord, wake watcher)','deploy'
MECH=[SAVE,CI,COMMS,DEP]
PUSH=re.compile(r'git push|chores/commit-push\.sh'); POST=re.compile(r'cc-send|discord-cc-bridge\.py"? send|chores/post\.sh')
HOOKTIME=re.compile(r'hook error.{0,200}(ETIMEDOUT|could not be run to completion)',re.I|re.S)
NEWLY={'index-changed','worktree-changed','blob-mismatch'}
TRAFFIC=re.compile(r'\[rejected\]|\[remote rejected\]|cannot lock ref|non-fast-forward|fetch first|CONFLICT \(|have diverged|Updates were rejected',re.I)
ENV=re.compile(r'timed out|Connection (reset|refused|closed)|Could not resolve|Failed to connect|ssh: connect|index\.lock|Permission denied \(publickey|Broken pipe',re.I)
INTENT=re.compile(r'\bSTOP #|AssertionError|\bassert\b')
SEARCH=re.compile(r'^\s*(grep|rg|diff|cmp|test|\[|which|command -v)\b')
CHORE_FAIL=re.compile(r'\bCHORE-FAIL ([\w-]+) stage=([a-z-]+):')
CI_FAIL=re.compile(r'\bCHORE-FAIL (ci-wait) stage=([a-z-]+):')
def text(x):
    c=x.get('content')
    if isinstance(c,list): c=' '.join(i.get('text','') for i in c if isinstance(i,dict))
    return c or ''
def sort(cmd,res,marker=None):
    # Langston r3 M-4 (1582679575559675993): the chore scripts stamp their own cause, CHORE-FAIL <script> stage=<name>
    # (_ledger.sh:14). Read the stamp, not the prose: the same event must sort the same way before and after the install.
    m=marker or CHORE_FAIL.search(res)
    if m:
        script,s=m.groups()
        if script=='ci-wait' and s=='superseded':
            return 'ci-cancelled-before-jobs'                 # exit 6 cannot distinguish branch traffic from a manual cancel
        if s=='behind': return 'traffic'                       # exit 67: another session pushed first, caught before the push
        if s=='guard': return 'environment' if 'did not finish' in res else 'mistake'   # exit 79: guard timed out / refused
        if s in NEWLY: return 'newly-caught'                   # exits 73/74/78: no counterpart in the baseline; reported, not judged
    # first match wins; order is part of the predicate (M-4)
    if HOOKTIME.search(res): return 'environment'          # a guard hook timed out and failed closed: not the session's error
    if 'hook error' in res: return 'mistake'               # a guard refused the command (bare commit, wrong push): a real error, caught
    if TRAFFIC.search(res): return 'traffic'               # another session pushed first: branch traffic (A-6)
    if ENV.search(res): return 'environment'
    if INTENT.search(res): return 'intentional'            # a script's own deliberate stop or assertion
    last=re.split(r'\|\||&&|;|\|',cmd.strip().splitlines()[-1] if cmd.strip() else '')[-1]
    if re.match(r'\s*Exit code 1\b',res) and SEARCH.search(last): return 'probe'   # last command was a search or comparison
    return 'mistake'


def measure(sources):
    calls=collections.Counter()
    errors=collections.defaultdict(collections.Counter)
    turns=collections.defaultdict(set)
    done=collections.Counter()
    samples=[]
    for source in sources:
        stream=None
        ci_open=False
        for file,turn,command,failed,result in source:
            if file!=stream:
                stream=file
                ci_open=False
            ci_failure=CI_FAIL.search(result)
            chain=CI if ci_failure or ci_green_refs(result) else cat('Bash',{'command':command})
            if chain not in MECH:
                continue
            turns[chain].add(turn)
            calls[chain]+=1
            if failed or ci_failure:
                cause=sort(command,result,ci_failure)
                errors[chain][cause]+=1
                if chain==SAVE:
                    samples.append((command[:160].replace('\n',' '),result[:220].replace('\n',' '),cause))
            if chain==SAVE and PUSH.search(command) and not failed:
                done[SAVE]+=1
                ci_open=True
            if chain==CI and ci_open:
                done[CI]+=1
                ci_open=False
            if chain==COMMS and POST.search(command) and not failed:
                done[COMMS]+=1
            if chain==DEP and 'dt-deploy' in command and not failed:
                done[DEP]+=1
    return calls,errors,turns,done,samples


if '--self-test' in sys.argv:
    wait=f'bash chores/ci-wait.sh {"a"*40}'
    cancellation='CHORE-FAIL ci-wait stage=superseded: run 1 cancelled with no jobs'
    faults=[sort(wait,'CHORE-FAIL ci-wait stage=usage: bad SHA') for _ in range(16)]
    assert sort(wait,cancellation)=='ci-cancelled-before-jobs'
    assert sort(wait,'CI wait: '+cancellation)=='ci-cancelled-before-jobs'
    assert sort(wait,'CHORE-FAIL ci-wait stage=no-jobs: startup_failure')=='mistake'
    expected=79*49/385
    limit=expected+2*expected**0.5
    assert faults.count('mistake') <= limit < (faults+['mistake']).count('mistake')
    assert (faults+[sort(wait,cancellation)]).count('mistake')==16
    events=[]
    for index in range(79):
        events.append(('fixture',index,'git push',False,''))
        if index < 78:
            failure=index < 16
            output='CHORE-FAIL ci-wait stage=usage: bad SHA' if failure else ''
            events.append(('fixture',index,wait,failure,output))
    variable_wait='bash "$ci_wait" "$sha" || true'
    startup_failure='CHORE-FAIL ci-wait stage=no-jobs: startup_failure'
    for command in (wait,variable_wait):
        for output,mistakes,cancelled in ((cancellation,16,1),(startup_failure,17,0)):
            replay=events+[('fixture',78,command,False,output)]
            counted,errors,_,completed,_=measure([replay])
            assert counted[CI]==completed[CI]==79
            assert errors[CI]['mistake']==mistakes
            assert errors[CI]['ci-cancelled-before-jobs']==cancelled
    print('PASS: 79 attempts for both literal and variable-path waits; cancellation = 16 mistakes + 1 cancellation; startup failure = 17 mistakes')
    jobs='\n'.join(sorted(CI_SUCCESS_ROWS))
    green=f'{jobs}\nCI GREEN 4/4 {"a"*40}'
    failed_waits=events+[('fixture',78,variable_wait,False,startup_failure)]
    for command in (wait,variable_wait):
        extra=[]
        for index in range(79,83):
            extra.extend([('fixture',index,'git push',False,''),('fixture',index,command,False,green)])
        _,errors,_,completed,_=measure([failed_waits+extra])
        assert completed[CI]==83 and errors[CI]['mistake']==17
        expected=completed[CI]*49/385
        assert errors[CI]['mistake'] < expected+2*expected**0.5
    false_green=green.replace('Docker Build\tsuccess','Docker Build\tskipped')
    _,_,_,completed,_=measure([failed_waits+[('fixture',79,'git push',False,''),
                                          ('fixture',79,variable_wait,False,false_green)]])
    assert completed[CI]==79
    print('PASS: four stamped variable-path successes preserve 83 CI attempts with 17 mistakes; skipped-job stamp does not count')
    sys.exit(0)

files=0
# KD-246 (Kyle 2026-12-16): the measure must read BOTH crews. --crew claude (default, reproduces the 12-01..12-07
# baseline) | codex | both. Each source yields the same event: (stream, turn, command, is_error, result text).
CREW=sys.argv[sys.argv.index('--crew')+1] if '--crew' in sys.argv else 'claude'
args=[x for x in args if x!=CREW or '--crew' not in sys.argv]
S=args[0] if len(args)>0 else S; E=args[1] if len(args)>1 else E
FOLDERS=['old','new','analyst','infra']


def utc_stamp(value):
  parsed = datetime.fromisoformat(value)
  return parsed.replace(tzinfo=timezone.utc) if parsed.tzinfo is None else parsed.astimezone(timezone.utc)


start, end = utc_stamp(S), utc_stamp(E)
start_ms, end_ms = start.timestamp() * 1000, end.timestamp() * 1000


def claude_events():
  global files
  for folder in ['C--DawnTraderV3-'+x for x in FOLDERS]:
    for f in sorted(glob.glob(folder+'/*.jsonl')):
      files+=1; pend={}
      for l in open(f,encoding='utf-8',errors='ignore'):
        try: d=json.loads(l)
        except: continue
        ts=d.get('timestamp','')
        if not ts or not (start <= utc_stamp(ts) < end): continue
        m=d.get('message') or {}
        for x in (m.get('content') or []) if isinstance(m.get('content'),list) else []:
          if not isinstance(x,dict): continue
          if x.get('type')=='tool_use' and x.get('name')=='Bash':
            pend[x.get('id')]=(x['input'].get('command',''),m.get('id') or d.get('uuid'))
          elif x.get('type')=='tool_result' and x.get('tool_use_id') in pend:
            c,t=pend.pop(x['tool_use_id']); yield f,t,c,bool(x.get('is_error')),text(x)
def codex_events():
  # Codex keeps every shell command in ~/.codex/thread_history_1.sqlite (item_type commandExecution: command, cwd,
  # exitCode, aggregatedOutput). Only the four building folders are read; other projects' threads are never opened.
  global files
  import sqlite3
  db=os.path.expanduser('~/.codex/thread_history_1.sqlite')
  con=sqlite3.connect(f'file:{db}?mode=ro',uri=True)
  cwds=['C:\\DawnTraderV3-'+x for x in FOLDERS]
  q=("select thread_id,turn_id,item_json from thread_items where item_type='commandExecution' "
     "and created_at_ms >= ? and created_at_ms < ? "
     "and json_extract(item_json,'$.cwd') in (?,?,?,?) order by thread_id,created_at_ms")
  seen=set()
  for th,tu,j in con.execute(q,[start_ms,end_ms,*cwds]):
    if th not in seen: seen.add(th); files+=1
    d=json.loads(j); rc=d.get('exitCode'); e=(rc not in (0,None)) or d.get('status') in ('failed','declined')
    # Same shape as a Claude error result, so sort() reads both crews alike.
    r=f"Exit code {rc}\n{d.get('aggregatedOutput') or ''}" if e else (d.get('aggregatedOutput') or '')
    yield th,tu,d.get('command',''),e,r
srcs={'claude':[claude_events],'codex':[codex_events],'both':[claude_events,codex_events]}[CREW]
calls,err,turns,done,samples=measure(source() for source in srcs)
print(f'crew {CREW} · window {S}..{E} · streams read {files} (Claude transcript files / Codex threads in the four building folders; turns outside the window are skipped)')
print('chain | completed attempts | Bash calls | turns | errors: mistake / traffic / environment / intentional / probe | newly caught (exits 73/74/78; reported, not judged) | CI cancelled before jobs (exit 6) | calls per attempt | turns per attempt | mistakes per 100 attempts')
print('A chain with 0 completed attempts prints n/a: no measurement, not a rate of 0.')
for k in MECH:
    n=done[k]; e=err[k]; r=lambda x: f'{x/n:.2f}' if n else 'n/a'
    rate=f"{100*e['mistake']/n:.1f}" if n else 'n/a'
    print(f"{k} | {n} | {calls[k]} | {len(turns[k])} | {e['mistake']} / {e['traffic']} / {e['environment']} / {e['intentional']} / {e['probe']} | {e['newly-caught']} | {e['ci-cancelled-before-jobs']} | "
          f"{r(calls[k])} | {r(len(turns[k]))} | {rate}")
if NS:
    random.seed(20261215)
    for c,r,cl in random.sample(samples,min(NS,len(samples))): print(f'[{cl}] CMD: {c}\n        RES: {r}')
