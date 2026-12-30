# B-WORKFLOW-TRIM OBJ-7, pre-audit r3 (Langston 1580717360632045599, M-1 M-2 M-4 M-6): the chore measures PER CHAIN ATTEMPT.
# OBJECT: Bash calls in the mechanical chains as clsdef.py classifies them, grouped into completed chain attempts, with each
# is_error result sorted into a cause class. POPULATION: the four building sessions' transcripts, same window as mistakes.py.
# Run from ~/.claude/projects.  usage: python3 chains.py [start] [end] [--sample N] [--crew claude|codex|both]
#
# DENOMINATORS (one completed attempt of each chain):
#   save/sync  a Bash call that pushes (`git push` or chores/commit-push.sh) and returned no error   -> "push landed"
#   CI         a push landed that is followed by at least one CI call before the next push, whatever it answered -> "CI wait"
#              ("answered" = that attempt also got a final result; printed beside it)
#   comms      a Bash call that posts (cc-send, discord-cc-bridge.py send, chores/post.sh), no error  -> "post"
#   deploy     a dt-deploy call that returned no error (control chain: out of this batch)            -> "deploy"
# NUMERATOR (M-4): is_error true on the tool result, then sorted by the result text, first match wins:
#   traffic      push rejected / non-fast-forward / merge conflict (branch traffic, A-6)
#   environment  network or SSH failure, lock file held by another process
#   CI cancelled before jobs  cause unknown from the wrapper result alone; report outside the mistake numerator
#   (see sort() for the exact order) environment also takes a guard hook that timed out and failed closed;
#   intentional  a script's own deliberate STOP or assertion; probe  exit 1 when the last command is a search/comparison
#   mistake      known command or guard failures attributable to the session
#   unmapped-stage / push-unconfirmed  printed separately and block a verdict pending readback
#   still running  a CI wait or check that correctly reported an unfinished run (r13): its own column, on both sides
# RUN LEDGER (r13, Langston 1585148626013917257; replaces the receipt Coltrane cleared on 12-17): each row the chore scripts
# write in ~/.claude/chore-runs.jsonl goes to at most ONE command: same clone, same script, written inside that command's own
# start and finish. A CI wait counts as an attempt only with such a row, so a saved CI log read back is not a new wait, and a
# wrapper's outcome is read from the row, because a pipe to `tail` hides the exit code. The row names the
# clone's HEAD, not the commit waited on, so it only settles two commands that finish in the same second: used any earlier it
# gives one side-by-side wait's row to the other (S9: 2 real waits lost). LIMIT: a replay of the SAME commit's log in the same
# clone and second could take the row; it is still one wait. Two genuine waits on the same commit that finish in the same second
# can swap rows: each still keeps one, and a row's stage must be in the command's own output, so no count changes.
# In the replacement interval, both wrapper blobs are pinned and a CI row must carry its waited-on SHA as ci_target.
# Hand check of the sort: --sample N prints N seeded-random save/sync errors with command and result text.
# LIMITS: a compound command lands in one chain only (first-match classifier); a push inside `a || b` that failed and was
# rescued counts as landed; turns = distinct assistant message ids carrying a chain call (several calls in one turn = one).
import json,glob,collections,os,sys,re,random,hashlib,shlex
from datetime import datetime, timezone
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clsdef.py')).read().split('tot=collections.Counter()')[0])
sys.stdout.reconfigure(encoding='utf-8')
NS=int(sys.argv[sys.argv.index('--sample')+1]) if '--sample' in sys.argv else 0
VALUE_FLAGS=('--sample','--crew','--verified-stage-blob','--verified-save-blob','--verified-ci-blob',
             '--verified-ci-limit','--verified-duty','--verified-evidence-out','--verified-evidence-in')
args=[x for i,x in enumerate(sys.argv[1:],1) if not x.startswith('--') and sys.argv[i-1] not in VALUE_FLAGS and '--baseline' not in sys.argv[max(0,i-2):i]]
a=args
S=a[0] if len(a)>0 else '2026-12-01T09'; E=a[1] if len(a)>1 else '2026-12-07T10:40'
SAVE,CI,COMMS,DEP='git save/sync','CI','comms (Discord, wake watcher)','deploy'
MECH=[SAVE,CI,COMMS,DEP]
PUSH=re.compile(r'git push|chores/commit-push\.sh'); POST=re.compile(r'cc-send|discord-cc-bridge\.py"? send|chores/post\.sh')
HOOKTIME=re.compile(r'hook error.{0,200}(ETIMEDOUT|could not be run to completion)',re.I|re.S)
NEWLY={'index-changed','worktree-changed','blob-mismatch'}
STAGE_MISTAKES={
    'stage': {'usage','repo','mixed-index','add','empty','receipt'},
    'commit-push': {'usage','repo','no-stage','paths-differ','mixed-index','commit','receipt'},
    'ci-wait': {'usage','no-run','timeout','no-jobs','job-set','red','not-success'},
    'post': {'usage','repo','names'},
}
STAGE_ENVIRONMENT={'stage': {'fetch'}, 'commit-push': {'fetch'}, 'ci-wait': {'gh'}}
TRAFFIC=re.compile(r'\[rejected\]|\[remote rejected\]|cannot lock ref|non-fast-forward|fetch first|CONFLICT \(|have diverged|Updates were rejected',re.I)
ENV=re.compile(r'timed out|Connection (reset|refused|closed)|Could not resolve|Failed to connect|ssh: connect|index\.lock|Permission denied \(publickey|Broken pipe',re.I)
INTENT=re.compile(r'\bSTOP #|AssertionError|\bassert\b')
SEARCH=re.compile(r'^\s*(grep|rg|diff|cmp|test|\[|which|command -v)\b')
CHORE_FAIL=re.compile(r'\bCHORE-FAIL ([\w-]+) stage=([a-z-]+):')
CI_FAIL=re.compile(r'\bCHORE-FAIL (ci-wait) stage=([a-z-]+):')
STILL_WRAP=re.compile(r'CI still running on [0-9a-f]{40} after (\d+)s')
# A hand-written check that turned an unfinished run into a non-zero exit. Both halves are needed: output that only MENTIONS a
# run in progress usually failed for another reason (hand check 12-23: 9 of 49 baseline mistakes qualify, 17 more only mention it).
GATE=re.compile(r'sys\.exit\(|\bexit [1-9]\b|\bthrow\b')
UNFINISHED=re.compile(r'"(?:in_progress|queued|pending)", ""\]|\b(?:in_progress|queued|pending)[ \t\r]*$',re.M)
SCRIPT=re.compile(r'chores/(stage|commit-push|ci-wait|post)\.sh')
FINAL={'green','red','not-success','job-set','no-jobs','superseded'}
PUSH_RECEIPT=re.compile(r'^PUSHED ([0-9a-f]{40})\s*$',re.M)
PINNED_CI=re.compile(r'chores/run-pinned\.sh["\']?\s+["\']?scripts/crew-tooling/chores/ci-wait\.sh["\']?'
                     r'\s+["\']?([0-9a-f]{40})["\']?\s+["\']?([0-9a-f]{40})(?=$|[\s"\'|;&])')
CHORES='scripts/crew-tooling/chores/'
UNCONFIRMED_SAVE=re.compile(r'^CHORE-FAIL commit-push stage=(?:push-unconfirmed:|receipt-write: cannot record outcome push-unconfirmed\b)',re.M)
CHAIN_SCRIPTS={SAVE:{'stage','commit-push'},CI:{'ci-wait'},COMMS:{'post'}}
Call=collections.namedtuple('Call','stream turn command failed result clone t0 t1',defaults=('',0.0,0.0))
SHELL_TOKEN=re.compile(r'''(?P<space>[ \t]+)|(?P<comment>\#[^\r\n]*)|(?P<boundary>[;&|\r\n]+)|(?P<word>(?:'[^']*'|"[^"]*"|[^\s;&|'\"])+)''')


def shell_commands(command):
    """Separate literal command delimiters before decoding quoted arguments."""
    words=[]
    position=0
    while position<len(command):
        token=SHELL_TOKEN.match(command,position)
        if token is None:
            raise ValueError('Cannot identify command boundaries in the recorded pinned chore call.')
        position=token.end()
        if token.lastgroup=='boundary':
            if words:
                yield words
                words=[]
        elif token.lastgroup=='word':
            words.extend(shlex.split(token.group(),comments=False))
    if words:
        yield words


def pinned_launches(command, depth=0):
    if 'run-pinned.sh' not in command or depth>3:
        return []
    # Strip continuations before normalizing Windows path separators.
    normalized=re.sub(r'[\\`]\r?\n','',command).replace('\\','/')
    found=[]
    for words in shell_commands(normalized):
        executable=words[0].rsplit('/',1)[-1].lower()
        if executable in ('pwsh','pwsh.exe','powershell','powershell.exe'):
            if words[1:2] and words[1].lower()=='-command':
                found.extend(pinned_launches(' '.join(words[2:]),depth+1))
            continue
        if executable in ('bash','bash.exe'):
            words=words[1:]
            if len(words)>=2 and words[0] in ('-c','-lc'):
                found.extend(pinned_launches(words[1],depth+1))
                continue
        if not words or words[0].removeprefix('./')!=CHORES+'run-pinned.sh':
            continue
        script_path,blob,flag,nonce,target=(words[1:]+['']*5)[:5]
        script=script_path.removeprefix('./').removeprefix(CHORES).removesuffix('.sh')
        if script in ('stage','commit-push','ci-wait'):
            valid_id=nonce if flag=='--receipt-id' and re.fullmatch(r'[0-9a-f]{32}',nonce) else ''
            found.append((script,blob,valid_id,target if valid_id and re.fullmatch(r'[0-9a-f]{40}',target) else ''))
    return found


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
        if script=='commit-push':
            if s in ('guard-timeout', 'guard-incomplete'): return 'environment'
            if s=='guard-refused': return 'mistake'
            if s=='push-rejected': return 'traffic'           # the registered baseline counts Git refusals as traffic
            if s=='push-unconfirmed': return 'push-unconfirmed'
            if s=='push' and TRAFFIC.search(res): return 'traffic'  # historical combined stage; ambiguous without Git's rejection
        if s in STAGE_ENVIRONMENT.get(script, ()): return 'environment'
        if s in STAGE_MISTAKES.get(script, ()): return 'environment' if ENV.search(res) else 'mistake'
        if script=='post' and s in ('copy','send'): return 'environment' if ENV.search(res) else 'mistake'
        return 'unmapped-stage'
    # first match wins; order is part of the predicate (M-4)
    if HOOKTIME.search(res): return 'environment'          # a guard hook timed out and failed closed: not the session's error
    if 'hook error' in res: return 'mistake'               # a guard refused the command (bare commit, wrong push): a real error, caught
    if TRAFFIC.search(res): return 'traffic'               # another session pushed first: branch traffic (A-6)
    if ENV.search(res): return 'environment'
    if INTENT.search(res): return 'intentional'            # a script's own deliberate stop or assertion
    last=re.split(r'\|\||&&|;|\|',cmd.strip().splitlines()[-1] if cmd.strip() else '')[-1]
    if re.match(r'\s*Exit code 1\b',res) and SEARCH.search(last): return 'probe'   # last command was a search or comparison
    return 'mistake'


def wrappers(e):
    """Chore scripts this command can have run: named in it, or stamped in its output (a wait started through a variable)."""
    names=set(SCRIPT.findall(e.command.replace('\\','/')))
    stamped=bool(CI_FAIL.search(e.result) or ci_green_refs(e.result))
    return names|({'ci-wait'} if stamped else set()),stamped


def pinned_ci_launch(command):
    """The measured invocation names the waiter blob first and the checked commit second."""
    normalized=command.replace('\\','/')
    identified=pinned_launches(command)
    if identified and any(launch[2] for launch in identified):
        script,blob,_,target=identified[0]
        return (blob,target) if len(identified)==1 and script=='ci-wait' and target else None
    launches=PINNED_CI.findall(normalized)
    return launches[0] if len(launches)==1 else None


def fits(e,stamped,r):
    if not (e.t0 < r['t']+1 and r['t'] <= e.t1): return False           # the ledger's time is a whole second
    if r['script']!='ci-wait' or not stamped: return True
    if r['stage']=='green': return bool(ci_green_refs(e.result))
    if r['stage'] not in {m[1] for m in CI_FAIL.findall(e.result)}: return False
    waited=[int(x) for x in STILL_WRAP.findall(e.result)]
    return r['stage']!='timeout' or any(e.t1-e.t0 >= x-1 for x in waited)   # a 300 s wait cannot finish in one second


def exact_invocation(e,launch,r):
    script,blob,nonce,target=launch
    return (bool(nonce) and r['clone']==e.clone and r['script']==script and r.get('invocation')==nonce and
            r.get('blob')==blob and r.get('blob_attested') is True and
            (script!='ci-wait' or bool(target) and target==r.get('ci_target')) and fits(e,False,r))


def prove(events,rows,verified_ci=False,duty=None,ambiguous=None):
    """{event index: [ledger rows]}; one row, one command. A command still short of rows for the runs it shows comes first
    (two waits side by side each get their own), then one that is named and stamped, then the earliest finish. Two that
    finish in the same second: the one that shows the row's commit, which is the clone's HEAD and not the commit waited on."""
    by=collections.defaultdict(list); won=collections.defaultdict(list)
    launches={}; invocations=collections.defaultdict(list)
    for i,e in enumerate(events):
        names,stamped=wrappers(e)
        if names: by[e.clone].append((i,e,names,stamped))
        if verified_ci and 'ci-wait' in names:
            launches[i]=pinned_ci_launch(e.command)
        verified=pinned_launches(e.command) if verified_ci else []
        if len(verified)==1:
            script,blob,nonce,target=verified[0]
            invocations[e.clone,nonce].append((i,e,script,blob,target))
    def full(i,e,script):
        runs=len(CI_FAIL.findall(e.result))+len(ci_green_refs(e.result)) if script=='ci-wait' else 0
        runs=runs or SCRIPT.findall(e.command.replace('\\','/')).count(script)
        return sum(r['script']==script for r in won[i])>=runs
    receipt_count=collections.Counter((r['clone'],r['invocation']) for r in rows if r.get('invocation')) if verified_ci else {}
    for r in sorted(rows,key=lambda r:r['t']):
        if r.get('duty_ambiguous') or r.get('invalid_invocation') or r.get('safety_only'):
            continue
        if verified_ci and r.get('invocation'):
            key=r['clone'],r['invocation']
            candidates=invocations.get(key,[])
            if len(candidates)==1 and receipt_count[key]==1:
                i,e,script,blob,target=candidates[0]
                if exact_invocation(e,(script,blob,key[1],target),r):
                    won[i].append(r)
            continue
        c=[]
        for i,e,names,stamped in by[r['clone']]:
            if r['script'] not in names:
                continue
            if verified_ci and r['script']=='ci-wait' and r.get('blob_attested') is True:
                if launches.get(i)!=(r.get('blob'),r.get('ci_target')) or not fits(e,False,r):
                    continue
                green_stamp = f"CI GREEN 7/7 {r['ci_target']}" in e.result.splitlines()
                stage_proof = r['stage']=='green' if green_stamp else (fits(e,stamped,r) if stamped else None)
            elif not fits(e,stamped,r):
                continue
            else:
                stage_proof = None
            c.append((2 if stage_proof is False else 1 if stage_proof is None else 0,
                      full(i,e,r['script']),not (stamped and SCRIPT.search(e.command.replace('\\','/'))),int(e.t1),
                      not (r.get('head') and r['head'] in e.command+e.result),e.t1,i))
        if c:
            best=min(c)
            if duty is not None:
                sides={duty.get(candidate[-1]) for candidate in c if candidate[0]==best[0]}
                if len(sides)>1:
                    ambiguous.add(id(r))
                    continue
            won[best[-1]].append(r)
    return won


def measure(sources,rows=None,verified_save_blob=None,verified_ci_blob=None,verified_stage_blob=None):
    """rows=None is the r12 reading (shell results only). With ledger rows, wrapper results must be proved by one."""
    calls=collections.Counter()
    errors=collections.defaultdict(collections.Counter)
    turns=collections.defaultdict(set)
    done=collections.Counter()
    samples=[]
    notes=collections.Counter(); checks=[]; first_ci=[]; rate_progress=[]
    def pinned(row,blob):
        return row.get('blob_attested') is True and row.get('blob')==blob
    for source in sources:
        events=[Call(*e) for e in source]
        won=prove(events,rows,verified_ci=bool(verified_ci_blob)) if rows is not None else {}
        notes['rows matched']+=sum(map(len,won.values())); used={id(r) for v in won.values() for r in v}
        if len(sources)==1:
            for r in rows or ():
                if id(r) not in used:
                    notes[f"row with no command: {r['script']} {r['stage']}"]+=1
                    if verified_save_blob and r['script']=='ci-wait' and r.get('blob_attested') is True:
                        kind='unmapped-stage' if pinned(r,verified_ci_blob) else 'unexpected-ci-version'
                        errors[CI][kind]+=1
                    if verified_save_blob and r['script']=='commit-push' and r.get('blob_attested') is True and r['stage']=='push-unconfirmed':
                        errors[SAVE]['push-unconfirmed']+=1
                        notes['unreconciled unconfirmed push']+=1
                    if verified_save_blob and (r.get('duty_ambiguous') or r.get('invalid_invocation')):
                        notes['unreconciled duty boundary']+=1
                        if r['script'] in CHAIN_SCRIPTS[SAVE]:
                            errors[SAVE]['unmapped-stage']+=1
        stream=None
        ci_open=ci_unanswered=False
        pending_saves=set(); measured_saves=set(); answered_saves=set()
        order=range(len(events))
        if verified_save_blob:
            # Threads are read separately. Restore the actual order for each clone's save/CI join.
            order=sorted(order,key=lambda i:(not won.get(i),
                         min((r.get('line',r['t']) for r in won.get(i,[])),default=events[i].t1),events[i].t1))
        for i in order:
            file,turn,command,failed,result,clone,*_=events[i]
            if file!=stream:
                stream=file
                ci_open=ci_unanswered=False
            ci_failure=CI_FAIL.search(result)
            green=ci_green_refs(result)
            shell_chain=cat('Bash',{'command':command})
            chain=CI if ci_failure or green else shell_chain
            if verified_save_blob:
                attached=[r for r in won.get(i,[]) if r.get('blob_attested') is True]
                if attached:
                    chain=SAVE if attached[0]['script'] in CHAIN_SCRIPTS[SAVE] else CI
            if chain not in MECH:
                continue
            mine=[r for r in won.get(i,[]) if r['script'] in CHAIN_SCRIPTS.get(chain,())]
            named=bool(CHAIN_SCRIPTS.get(chain,set())&set(SCRIPT.findall(command.replace('\\','/'))))
            unproved=rows is not None and chain==CI and not mine and (ci_failure or green or named)
            if unproved: notes['CI stamp without a row' if ci_failure or green else 'CI script named, no row']+=1
            eligible=mine
            measured_call=True
            if verified_save_blob and chain==SAVE:
                pins={'stage':verified_stage_blob,'commit-push':verified_save_blob}
                eligible=[r for r in mine if pinned(r,pins.get(r['script']))]
                if any(r.get('blob_attested') is True and not pinned(r,pins.get(r['script'])) for r in mine):
                    errors[SAVE]['unexpected-save-version']+=1
                measured_call=bool(eligible)
            elif verified_save_blob and chain==CI:
                launch=pinned_ci_launch(command)
                sha=launch[1] if launch else None
                save_key=(clone,sha)
                eligible=[r for r in mine if pinned(r,verified_ci_blob) and r.get('ci_target')==sha]
                if any(r.get('blob_attested') is True and not pinned(r,verified_ci_blob) for r in mine):
                    errors[CI]['unexpected-ci-version']+=1
                if mine and not eligible: notes['CI target missing or different in ledger']+=1
                measured_call=bool(eligible) and (save_key in pending_saves or save_key in measured_saves)
            if measured_call:
                turns[chain].add(turn)
                calls[chain]+=1
            else:
                notes[f'{chain}: calls outside verified cohort']+=1
                if verified_save_blob and chain in (SAVE,CI) and any(r.get('blob_attested') is not True for r in mine):
                    notes[f'{chain}: ordinary fallback receipts']+=1
            bad=next((r for r in (eligible if measured_call else mine) if r['exit']!=0),None)
            if bad: notes[f"failed with stage {bad['script']} {bad['stage']}"]+=1
            if bad and not failed and not ci_failure: notes[chain+': failure only the ledger shows']+=1
            verified_chore=bool(verified_save_blob and chain in (SAVE,CI) and measured_call)
            marker=None if verified_chore else ci_failure
            if bad:
                marker=CHORE_FAIL.search(f"CHORE-FAIL {bad['script']} stage={bad['stage']}:")
            shell_failure=failed and not verified_chore
            if verified_chore and failed and not bad:
                notes[f'{chain}: failed shell with successful verified chore']+=1
            if (shell_failure or marker) and not (unproved and (ci_failure or green)):
                outcome='' if verified_chore else result
                cause=sort(command,outcome,marker)
                if verified_chore and chain==SAVE and bad and bad['stage']=='guard':
                    cause='unmapped-stage'  # pre-repair wrappers used one ambiguous stage
                if chain==CI and cause=='mistake':
                    if marker and marker[2]=='timeout': cause='still-running-wait'
                    elif not marker and GATE.search(command) and UNFINISHED.search(result) and 'unexpected token' not in result: cause='still-running-check'; checks.append((file,turn,command,result))
                if measured_call or (named and cause in ('unmapped-stage','push-unconfirmed')):
                    errors[chain][cause]+=1
                else:
                    notes[f'{chain}: outside-cohort result {cause}']+=1
                if chain==SAVE:
                    samples.append((command[:160].replace('\n',' '),result[:220].replace('\n',' '),cause))
            receipts=[r for r in mine if r['script']=='commit-push' and r['exit']==0 and r['stage']=='pushed']
            direct_push=PUSH.search(command) and not failed and not bad and (not named or rows is None)
            completed_direct=direct_push and not mine and 'ALREADY PUBLISHED ' not in result
            if verified_save_blob:
                if chain==SAVE:
                    if completed_direct:
                        notes['shell-only saves excluded from verified intervals']+=1
                    stamped=set(PUSH_RECEIPT.findall(result))
                    proved={r.get('head') for r in receipts if pinned(r,verified_save_blob) and r.get('head') in stamped}
                    measured_launch=bool(pinned_launches(command))
                    if (any(pinned(r,verified_save_blob) and r.get('head') not in stamped for r in receipts) or
                        (measured_launch and named and stamped and not proved)):
                        errors[SAVE]['push-unconfirmed']+=1
                    new_saves={(clone,target) for target in proved}-pending_saves-measured_saves
                    pending_saves.update(new_saves)
                    done[SAVE]+=len(new_saves)
                elif chain==CI and measured_call:
                    if save_key in pending_saves:
                        pending_saves.remove(save_key); measured_saves.add(save_key)
                        done[CI]+=1
                        first_ci.append(eligible[0])
                    if save_key not in answered_saves and any(r['stage'] in FINAL for r in eligible):
                        answered_saves.add(save_key)
                        done['CI answered']+=1
                if chain in (SAVE,CI):
                    if measured_call:
                        mistakes=errors[chain]['mistake']+errors[chain]['still-running-wait']+errors[chain]['still-running-check']
                        rate_progress.append((eligible[0],chain,done[chain],mistakes))
                    continue
            if chain==SAVE and (receipts or completed_direct):
                done[SAVE]+=1
                ci_open=ci_unanswered=True
            if chain==CI and ci_open and not unproved:
                done[CI]+=1
                ci_open=False
            if chain==CI and ci_unanswered and not unproved:
                final=(green or (ci_failure and ci_failure[2] in FINAL)) if rows is None else any(r['stage'] in FINAL for r in mine)
                if final or (not mine and not ci_failure and re.search(r'\b(success|failure)\b',result) and not re.search(r'in_progress|\bqueued\b|\bpending\b',result)):
                    done['CI answered']+=1
                    ci_unanswered=False
            if chain==COMMS and (any(r['exit']==0 for r in mine) or (POST.search(command) and not failed and not bad)):
                done[COMMS]+=1
            if chain==DEP and 'dt-deploy' in command and not failed:
                done[DEP]+=1
    measure.notes=+notes; measure.checks=checks; measure.first_ci=first_ci; measure.rate_progress=rate_progress
    return calls,errors,turns,done,samples


def verified_prefix(events, rows, stop):
    # A whole-second timestamp cannot exclude a later line in the same second.
    # Keep the exact receipt prefix and its matched shell outcomes. Unlinked context
    # can be frozen only through the start of that second because it has no receipt order.
    matches=prove(events,rows,verified_ci=True)
    end_line=stop['line']
    kept=[]
    for i,e in enumerate(events):
        linked=matches.get(i)
        if (linked and any(r['line']<=end_line for r in linked)) or (not linked and e.t1<stop['t']):
            kept.append(e)
    return kept,[r for r in rows if r['line']<=end_line]


def verified_duty_slice(events, rows, spans, require_invocation=False):
    # Starts and finishes on different duty segments are outside this cohort.
    eligible={i: (start,end) for i,e in enumerate(events) for start,end in spans if start<=e.t0<e.t1<end}
    if require_invocation:
        rows=[dict(r,invalid_invocation=True) if r.get('blob_attested') is True and
              r['script'] in CHAIN_SCRIPTS[SAVE]|CHAIN_SCRIPTS[CI] and not r.get('invocation') else r for r in rows]
    rejected=set(); ambiguous=set(); matched=set(); safety=set()
    for i,linked in prove(events,rows,verified_ci=True,duty=eligible,ambiguous=ambiguous).items():
        matched.update(id(r) for r in linked)
        span=eligible.get(i)
        rejected.update(id(r) for r in linked if not span or not span[0]<=r['t']<span[1])
        if require_invocation and any(start<=events[i].t0<end for start,end in spans):
            safety.update(id(r) for r in linked if unconfirmed_push(r))
    kept=[]
    for r in rows:
        on_duty=any(start<=r['t']<end for start,end in spans)
        if not on_duty and id(r) not in safety:
            continue
        if id(r) in rejected:
            # Rate eligibility does not cancel a confirmed record of a push with no readback.
            if require_invocation and unconfirmed_push(r):
                kept.append(dict(r,safety_only=True))
            continue
        if id(r) in ambiguous or (require_invocation and r.get('invocation') and id(r) not in matched):
            r=dict(r,duty_ambiguous=True)
        kept.append(r)
    return [e for i,e in enumerate(events) if i in eligible],kept


def unconfirmed_push(row):
    return row['script']=='commit-push' and row.get('blob_attested') is True and row['stage']=='push-unconfirmed'


def verified_evidence_issues(events, rows):
    # Check the settled population before selecting a receipt cutoff. Dropping a missing
    # invocation could change both the verdict and which check ends the single interval.
    unconfirmed=[f"ledger line {r['line']} ({r['clone']}, {r.get('invocation') or 'no ID'})"
                 for r in rows if unconfirmed_push(r)]
    matches=prove(events,rows,verified_ci=True)
    missing=[]
    for i,e in enumerate(events):
        launches=pinned_launches(e.command)
        if launches and (len(launches)!=1 or sum(exact_invocation(e,launches[0],r) for r in matches.get(i,()))!=1):
            missing.extend(f"{e.clone}: {script} {nonce or '(missing or invalid receipt ID)'}" for script,_,nonce,_ in launches)
    return unconfirmed,missing


def require_verified_evidence(events, rows):
    unconfirmed,missing=verified_evidence_issues(events,rows)
    issues=[]
    if unconfirmed:
        issues.append('unconfirmed pushes require a recorded reviewer disposition: '+', '.join(unconfirmed))
    if missing:
        issues.append('settled commands without a unique matching receipt: '+', '.join(missing))
    if any(r.get('duty_ambiguous') or r.get('invalid_invocation') for r in rows):
        issues.append('reconcile uncertain duty or invocation identity on retained receipts')
    if issues:
        raise ValueError('Verified result and cutoff withheld. '+'. '.join(issues))


def unmapped_verified_outcome(row):
    script,stage=row['script'],row['stage']
    if row['exit']==0:
        return stage not in {'stage':{'staged'},'commit-push':{'pushed','already-published'},'ci-wait':{'green'}}[script]
    marker=CHORE_FAIL.fullmatch(f'CHORE-FAIL {script} stage={stage}:')
    return marker is None or stage=='guard' or sort('','',marker)=='unmapped-stage'


def check_started_calls(events, rows, spans, pins):
    """Keep publication and version safety independent of rate eligibility."""
    def starts(t):
        return any(lo<=t<hi for lo,hi in spans)

    calls=[(e,pinned_launches(e.command)) for e in events]
    started=[(e,launches) for e,launches in calls if launches and starts(e.t0)]
    settled=[e for e,_ in started if e.t1>e.t0]
    pending=[(e,launches) for e,launches in started if e.t1<=e.t0]
    claim_keys={(e.clone,script,nonce) for e,launches in started for script,_,nonce,_ in launches if nonce}
    pending_keys={(e.clone,script,nonce) for e,launches in pending for script,_,nonce,_ in launches if nonce}
    matched=prove(events,rows,verified_ci=True)
    off_duty={id(r) for i,linked in matched.items() if not starts(events[i].t0) and len(calls[i][1])==1
              for r in linked if exact_invocation(events[i],calls[i][1][0],r)}
    pending_rows=set()
    for r in rows:
        if id(r) in off_duty:
            continue
        if r.get('blob_attested') is not True or r['script'] not in pins:
            continue
        key=r['clone'],r['script'],r.get('invocation')
        if not (starts(r['t']) or key in claim_keys):
            continue
        if unconfirmed_push(r) or r.get('blob')!=pins[r['script']]:
            raise ValueError(f"Verified result withheld. Review unsafe {r['script']} receipt at line {r['line']}.")
        if unmapped_verified_outcome(r):
            raise ValueError(f"Verified result withheld. Reconcile unmapped {r['script']} outcome at line {r['line']}.")
        if key in pending_keys:
            pending_rows.add(id(r))
    for e,launches in started:
        if UNCONFIRMED_SAVE.search(e.result):
            raise ValueError(f'Verified result withheld. A Save by {e.clone} reported an unconfirmed push.')
        for script,blob,_,_ in launches:
            if pins[script]!=blob:
                raise ValueError(f'Verified result withheld. A {script} by {e.clone} used a different script version.')
    require_verified_evidence(settled,rows)
    proof=[]
    for i,linked in matched.items():
        e=events[i]
        if not starts(e.t0):
            continue
        for r in linked:
            if r.get('blob_attested') is not True:
                continue
            if r['script']=='commit-push':
                printed=set(PUSH_RECEIPT.findall(e.result))
                expected={r.get('head')} if r['stage']=='pushed' and r['exit']==0 else set()
                if printed!=expected:
                    raise ValueError(f"Verified result withheld. Save publication differs from its receipt at line {r['line']}.")
            proof.append((e,r))
    return [e for e,_ in pending], [r for r in rows if id(r) not in off_duty|pending_rows], proof


# Fixed comparison population approved for the sole KD-296 replacement measurement.
VERIFIED_BASELINE={'interval':['2026-11-25','2026-12-02'],
                   SAVE:[80,632], CI:[49,385], 'CI split':[40,385]}
VERIFIED_MINIMUM={SAVE:190,CI:204}
VERIFIED_BACKSTOP=datetime(2027,1,10,tzinfo=timezone.utc)


def first_pause(progress):
    for row,chain,attempts,mistakes in progress:
        if attempts>=79 and verdict(attempts,mistakes,*VERIFIED_BASELINE[chain])=='PAUSE':
            return {'line':row['line'],'chain':chain,'attempts':attempts,'mistakes':mistakes}
    return None


def line(attempts,base_mistakes,base_attempts):
    expected=attempts*base_mistakes/base_attempts
    return expected,expected+2*expected**0.5


def verdict(attempts,mistakes,base_mistakes,base_attempts):
    expected,limit=line(attempts,base_mistakes,base_attempts)
    return 'below the minimum, no verdict' if expected<10 else ('PAUSE' if mistakes>limit else 'under')


if '--self-test' in sys.argv or '--self-test-save' in sys.argv:
    if '--self-test-save' in sys.argv:
        command='bash scripts/crew-tooling/chores/commit-push.sh message path'
        def save_cause(stage, extra=''):
            return sort(command, f'CHORE-FAIL commit-push stage={stage}: {extra}')
        for stage, extra, expected in (
            ('push-rejected', '', 'traffic'),
            ('push-unconfirmed', '[rejected]', 'push-unconfirmed'),
            ('behind', '', 'traffic'),
            ('guard', '', 'mistake'),
            ('new-failure', '[rejected]', 'unmapped-stage'),
            ('push', '', 'unmapped-stage'),
            ('push', 'non-fast-forward', 'traffic'),
        ):
            assert save_cause(stage, extra)==expected, stage
        masked=[('fixture',0,command+' | tail -1',False,'GUARDS','old',0,9)]
        for stage, exit_code, attempts in (('pushed',0,1),('already-published',0,0),('push-unconfirmed',77,0)):
            proof=[dict(t=8,head='',script='commit-push',clone='old',stage=stage,exit=exit_code)]
            _,errors,_,done,_=measure([masked],proof)
            assert done[SAVE]==attempts and errors[SAVE]['push-unconfirmed']==(stage=='push-unconfirmed'), stage
        assert measure([masked],[])[3][SAVE]==0
        handwritten=[('fixture',0,'git push origin main | tail -1',False,'','old',0,9)]
        assert measure([handwritten],[])[3][SAVE]==1
        blob='1'*40
        assert measure([handwritten],[],verified_save_blob=blob)[3][SAVE]==0
        sha='a'*40
        old=dict(t=8,head=sha,script='commit-push',clone='old',stage='pushed',exit=0,blob='2'*40)
        stamped=[('fixture',0,command,False,f'PUSHED {sha}','old',0,9)]
        assert measure([stamped],[old],verified_save_blob=blob)[3][SAVE]==0
        approved=dict(old,blob=blob,blob_attested=True)
        assert measure([stamped],[dict(approved,blob_attested=False)],verified_save_blob=blob)[3][SAVE]==0
        assert measure([masked],[approved],verified_save_blob=blob)[3][SAVE]==0
        assert measure([stamped],[approved],verified_save_blob=blob)[3][SAVE]==1
        wait_rows=[]
        ci_blob='3'*40
        def wait_command(checked,version=ci_blob):
            return f'bash scripts/crew-tooling/chores/run-pinned.sh scripts/crew-tooling/chores/ci-wait.sh {version} {checked}'
        trials=[('b'*40,'b'*40,ci_blob,0),(sha,'b'*40,ci_blob,0),(sha,sha,'4'*40,0),
                (sha,sha,ci_blob,1),(sha,sha,ci_blob,1)]
        for i,(wait_sha,target,version,wanted) in enumerate(trials,1):
            output='\n'.join(sorted(CI_SUCCESS_ROW_SETS[2]))+f'\nCI GREEN 7/7 {wait_sha}'
            stamped.append(('fixture',i,wait_command(wait_sha,version),False,output,'old',i*10,i*10+8))
            wait_rows.append(dict(t=i*10+7,head='c'*40,ci_target=target,blob=version,blob_attested=True,script='ci-wait',clone='old',stage='green',exit=0))
            _,errors,_,counts,_=measure([stamped],[approved,*wait_rows],verified_save_blob=blob,verified_ci_blob=ci_blob)
            assert (counts[SAVE],counts[CI],counts['CI answered'])==(1,wanted,wanted)
            assert errors[CI]['unexpected-ci-version']==int(i>=3)
        population=[]
        population_rows=[]
        for i in range(204):
            target=f'{i+1:040x}'
            t=i*30
            jobs='\n'.join(sorted(CI_SUCCESS_ROW_SETS[2]))+f'\nCI GREEN 7/7 {target}'
            population.extend([('fixture',i,command,False,f'PUSHED {target}','old',t,t+8),
                               ('fixture',i,wait_command(target),False,jobs,'old',t+10,t+18)])
            population_rows.extend([dict(approved,t=t+7,head=target),
                                    dict(wait_rows[-1],t=t+17,ci_target=target)])
        for i in range(31):
            t=6120+i*10
            population.append(('fixture',205+i,'gh run view abc',True,'Exit code 1\nlookup failed','old',t,t+8))
        result=measure([population],population_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==204 and result[1][CI]['mistake']==0 and result[0][CI]==204
        assert measure.notes[f'{CI}: outside-cohort result mistake']==31
        mixed=list(population[:408])
        for i in range(1,63,2):
            file,turn,cmd,_,output,clone,t0,t1=mixed[i]
            mixed[i]=(file,turn,cmd+'; gh run view abc',True,output+'\nExit code 1\nlookup failed',clone,t0,t1)
        file,turn,cmd,_,output,clone,t0,t1=mixed[63]
        mixed[63]=(file,turn,cmd+' | tail -1',False,output.splitlines()[-1],clone,t0,t1)
        # A new thread may be returned before the thread containing its preceding save.
        result=measure([[('next-thread',*mixed[1][1:]),mixed[0],*mixed[2:]]],population_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==result[3]['CI answered']==204 and result[1][CI]['mistake']==0
        assert measure.notes[f'{CI}: failed shell with successful verified chore']==31
        file,turn,cmd,failed,output,_,t0,t1=mixed[1]
        other_clone=(file,turn,cmd,failed,output,'new',t0,t1)
        other_rows=[population_rows[0],dict(population_rows[1],clone='new')]
        result=measure([[mixed[0],other_clone]],other_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][SAVE]==1 and result[3][CI]==0 and result[1][CI]['mistake']==0
        target=population_rows[1]['ci_target']
        unrelated_ref='f'*40
        failure=f'CHORE-FAIL ci-wait stage=no-run: no CI run found for {target}\nlookup failed at {unrelated_ref}'
        initial_failure=list(population[:408])
        initial_failure[1]=('fixture',0,wait_command(target)+f'; gh run list --commit {unrelated_ref}',True,failure,'old',10,18)
        first_results=list(population_rows)
        first_results[1]=dict(first_results[1],stage='no-run',exit=3)
        result=measure([initial_failure],first_results,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==204 and result[1][CI]['mistake']==1
        missing_input=('fixture',0,wait_command(unrelated_ref),False,'','old',10,18)
        result=measure([[stamped[0],missing_input]],[approved,dict(first_results[1],ci_target=sha)],verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==0 and result[1][CI]['unmapped-stage']==1
        t=6500
        population.append(('fixture',236,wait_command(target)+f'; gh run list --commit {unrelated_ref}',True,failure,'old',t,t+8))
        population_rows.append(dict(population_rows[1],t=t+7,stage='no-run',exit=3))
        result=measure([population],population_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==204 and result[1][CI]['mistake']==1 and result[0][CI]==205
        saves=list(population[:380:2])
        for i in range(34):
            file,turn,cmd,_,output,clone,t0,t1=saves[i]
            saves[i]=(file,turn,cmd+'; gh run view abc',True,output+'\nExit code 1\nlookup failed',clone,t0,t1)
        result=measure([saves],population_rows[:380:2],verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][SAVE]==190 and result[1][SAVE]['mistake']==0
        assert measure.notes[f'{SAVE}: failed shell with successful verified chore']==34
        timeout_stamp='CHORE-FAIL commit-push stage=guard-timeout: guard exceeded its limit'
        full_timeout='GUARD-REFUSED fixture: did not finish (ETIMEDOUT)\n'+timeout_stamp
        refused_stamp='CHORE-FAIL commit-push stage=guard-refused: deliberate refusal'
        for shortened in (False,True):
            attempts=[]
            failures=[]
            for i in range(35):
                t=6600+10*i
                stage='guard-timeout' if i<34 else 'guard-refused'
                output=(timeout_stamp if shortened else full_timeout) if i<34 else refused_stamp
                attempts.append(('fixture',250+i,command,not shortened,output,'old',t,t+8))
                failures.append(dict(approved,t=t+7,stage=stage,exit=79))
            result=measure([saves+attempts],population_rows[:380:2]+failures,verified_save_blob=blob)
            assert (result[3][SAVE],result[1][SAVE]['environment'],result[1][SAVE]['mistake'])==(190,34,1)
            assert verdict(190,result[1][SAVE]['mistake'],80,632)=='under'
        result=measure([attempts[-1:]],[dict(failures[-1],stage='guard')],verified_save_blob=blob)
        assert result[1][SAVE]['unmapped-stage']==1 and result[1][SAVE]['mistake']==0
        print('PASS: verified Save and CI cohorts, exact installed CI inputs, shortened output, compound shell outcomes, and same-clone joins across threads')
        print('PASS: 34 guard timeouts and one refusal across 190 verified saves classify identically with full and shortened logs')
        # Distinct wait 204 and failing wait 205 append in the same second, and result-read order is reversed.
        extra_sha='c'*40
        tie_t=population_rows[407]['t']
        last_events=[Call(*e) for e in [
            *population[:407],
            ('fixture',204,command,False,f'PUSHED {extra_sha}','old',tie_t-6,tie_t-1),
            ('fixture',205,wait_command(extra_sha),True,'CHORE-FAIL ci-wait stage=red: failed','old',tie_t-1,tie_t+.1),
            ('fixture',203,wait_command(population_rows[407]['ci_target']),False,'','old',tie_t-4,tie_t+.9),
        ]]
        tie_rows=[dict(r,line=i+1) for i,r in enumerate([
            *population_rows[:407],dict(approved,t=tie_t-2,head=extra_sha),
            population_rows[407],dict(population_rows[407],t=tie_t,ci_target=extra_sha,stage='red',exit=1),
        ])]
        result=measure([last_events],tie_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert (result[3][CI],result[1][CI]['mistake'])==(205,1)
        stop=measure.first_ci[203]
        kept, kept_rows=verified_prefix(last_events,tie_rows,stop)
        result=measure([kept],kept_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert (result[3][CI],result[1][CI]['mistake'],kept_rows[-1]['line'])==(204,0,stop['line'])
        duty_probe=[Call('fixture',0,'cmd',False,'','old',t0,t1) for t0,t1 in ((0,2),(1,2),(2,4),(5,6),(6,8),(7,7))]
        assert [(e.t0,e.t1) for e in verified_duty_slice(duty_probe,[],[(1,4),(5,8)])[0]]==[(1,2),(5,6)]
        waits=[Call('fixture',i,wait_command(sha),False,'','old',t0,t1) for i,(t0,t1) in enumerate(((0,2),(5,6),(8,10)))]
        rows=[dict(wait_rows[-1],t=t,ci_target=sha) for t in (1.5,5.5,8.5,10.5)]
        duty_calls,duty_rows=verified_duty_slice(waits,rows,[(1,4),(5,9),(10,12)])
        assert duty_calls==[waits[1]] and [r['t'] for r in duty_rows]==[5.5,10.5]
        # A crossing timeout and on-duty green for the same exact SHA can share a receipt second.
        on_duty=[Call(*event) for event in population[:158]]
        duty_records=[dict(r) for r in population_rows[:158]]
        for i in range(1,32,2):
            on_duty[i]=on_duty[i]._replace(result='',failed=True)
            duty_records[i].update(stage='timeout',exit=2)
        last=on_duty[-1]
        time=duty_records[-1]['t']
        boundary=time+.5
        on_duty[-1]=last._replace(t1=time+.2)
        crossing=last._replace(t0=0,t1=time+.9,failed=True,result='CHORE-FAIL ci-wait stage=timeout: CI still running after 300s')
        timeout=dict(duty_records[-1],stage='timeout',exit=2)
        for attempts_at_boundary in ([*on_duty,crossing],[crossing,*on_duty]):
            for boundary_records in ([timeout,*duty_records],[*duty_records,timeout]):
                cut_calls,cut_rows=verified_duty_slice(attempts_at_boundary,boundary_records,[(0,boundary)])
                result=measure([cut_calls],cut_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
                assert (result[3][CI],result[1][CI]['still-running-wait'])==(79,16)
        on_duty[-1]=on_duty[-1]._replace(result='')
        cut_calls,cut_rows=verified_duty_slice([*on_duty,crossing._replace(result='')],[*duty_records,timeout],[(0,boundary)])
        result=measure([cut_calls],cut_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert (result[3][CI],result[1][CI]['unmapped-stage'],measure.notes['unreconciled duty boundary'])==(78,2,2)
        unconfirmed=dict(approved,stage='push-unconfirmed',exit=77)
        result=measure([[]],[unconfirmed],verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[1][SAVE]['push-unconfirmed']==measure.notes['unreconciled unconfirmed push']==1
        result=measure([[Call(*population[0])._replace(result='',failed=True)]],[unconfirmed],verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[1][SAVE]['push-unconfirmed']==1 and measure.notes['unreconciled unconfirmed push']==0
        # At the real rerun gate, each invocation is uniquely named in the command and its receipt.
        def identified(e,r,i):
            nonce=f'{i+1:032x}'
            command=f"bash scripts/crew-tooling/chores/run-pinned.sh scripts/crew-tooling/chores/{r['script']}.sh {r['blob']} --receipt-id {nonce} {r.get('ci_target','')}"
            return e._replace(command=command),dict(r,invocation=nonce)
        on_duty[-1]=on_duty[-1]._replace(result='',failed=True)
        duty_records[-1]=timeout
        identified_calls=[]; identified_rows=[]
        for i,(e,r) in enumerate(zip([*on_duty,crossing],[*duty_records,timeout])):
            e,r=identified(e,r,i)
            identified_calls.append(e); identified_rows.append(r)
        for items in (identified_rows,list(reversed(identified_rows))):
            cut_calls,cut_rows=verified_duty_slice(identified_calls,items,[(0,boundary)],require_invocation=True)
            result=measure([cut_calls],cut_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
            assert (result[3][CI],result[1][CI]['still-running-wait'],result[1][CI]['unmapped-stage'])==(79,17,0)
            assert verdict(79,17,49,385)=='PAUSE'
        duplicated=[*identified_rows,identified_rows[-2]]
        cut_calls,cut_rows=verified_duty_slice(identified_calls,duplicated,[(0,boundary)],require_invocation=True)
        result=measure([cut_calls],cut_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert (result[3][CI],result[1][CI]['unmapped-stage'],measure.notes['unreconciled duty boundary'])==(78,2,2)
        orphan_cmd,unconfirmed=identified(Call(*population[0]),unconfirmed,900)
        irrelevant=orphan_cmd._replace(command=orphan_cmd.command.replace(blob,'c'*40),t1=12,failed=True)
        cut_calls,cut_rows=verified_duty_slice([irrelevant],[unconfirmed],[(0,10)],require_invocation=True)
        result=measure([cut_calls],cut_rows,verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[1][SAVE]['push-unconfirmed']==measure.notes['unreconciled unconfirmed push']==1
        def blocked_evidence(calls,rows,expected):
            try:
                require_verified_evidence(calls,rows)
            except ValueError as error:
                assert expected in str(error), error
            else:
                raise AssertionError(f'graded incomplete evidence: {expected}')
        crossing_save=orphan_cmd._replace(t1=12,failed=True)
        for receipt_time in (8,10,11):
            cut_calls,cut_rows=verified_duty_slice([crossing_save],[dict(unconfirmed,line=1,t=receipt_time)],[(0,10)],require_invocation=True)
            assert not cut_calls and cut_rows[0]['safety_only']
            blocked_evidence(cut_calls,cut_rows,'unconfirmed pushes require a recorded reviewer disposition')
        assert UNCONFIRMED_SAVE.search('Exit code 79\nCHORE-FAIL commit-push stage=receipt-write: cannot record outcome push-unconfirmed (exit 77), invocation 0001')
        assert not UNCONFIRMED_SAVE.search('CHORE-FAIL commit-push stage=receipt-write: cannot record outcome pushed (exit 0)')
        for pairs in (zip(on_duty,duty_records), zip(last_events,tie_rows)):
            items=[identified(e,r,i) for i,(e,r) in enumerate(pairs)]
            saved_calls,saved_rows=map(list,zip(*items))
            require_verified_evidence(saved_calls,saved_rows)
            blocked_evidence(saved_calls,saved_rows[:1]+saved_rows[2:],
                             'settled commands without a unique matching receipt: old: ci-wait')
        quoted=saved_calls[1]._replace(command=saved_calls[1].command.replace('--receipt-id', "'--receipt-id'")+
                                      ' && bash scripts/crew-tooling/chores/post.sh body.md')
        other=dict(saved_rows[1],script='post',blob_attested=False,invocation=None)
        require_verified_evidence([quoted],[saved_rows[1],other])
        blocked_evidence([quoted],[other],'settled commands without a unique matching receipt: old: ci-wait')
        for continuation in ('\\','`'):
            wrapped=quoted._replace(command=quoted.command.replace(" '--receipt-id'",f" {continuation}\r\n '--receipt-id'"))
            require_verified_evidence([wrapped],[saved_rows[1]])
            blocked_evidence([wrapped],[],'settled commands without a unique matching receipt: old: ci-wait')
        missing_flag=quoted.command.split(" '--receipt-id'")[0]
        blocked_evidence([quoted._replace(command=missing_flag)],[],'missing or invalid receipt ID')
        example=quoted._replace(command=f'printf "%s" "example; {missing_flag}"')
        require_verified_evidence([example],[])
        require_verified_evidence([example._replace(command=f"printf '%s' ';' '{missing_flag}'")],[])
        after_comment=quoted._replace(command='printf ready # a comment ends at the newline\r\n'+quoted.command)
        require_verified_evidence([after_comment],[saved_rows[1]])
        blocked_evidence([after_comment],[],'settled commands without a unique matching receipt: old: ci-wait')
        mixed=saved_calls[1]._replace(command=saved_calls[1].command+
                                     " && printf '%s' scripts/crew-tooling/chores/stage.sh")
        measure([[saved_calls[0],mixed]],saved_rows[:2],blob,ci_blob)
        assert len(measure.first_ci)==1
        pins={'stage':'d'*40,'commit-push':blob,'ci-wait':ci_blob}
        assert check_started_calls([crossing_save._replace(t1=0)],[],[(0,10)],pins)[0]
        for evidence_rows,command in (
            ([dict(unconfirmed,line=1,t=11),dict(unconfirmed,line=2,t=11)],crossing_save),
            ([dict(unconfirmed,line=1,t=11,stage='pushed',blob='c'*40,exit=0)],irrelevant),
        ):
            try:
                check_started_calls([command],evidence_rows,[(0,10)],pins)
            except ValueError as error:
                assert 'unsafe commit-push receipt' in str(error),error
            else:
                raise AssertionError('crossing evidence cleared a mandatory stop')
        crossed_row=dict(unconfirmed,line=1,t=11,stage='pushed',exit=0)
        mismatched=crossing_save._replace(result='PUSHED '+'c'*40)
        try:
            check_started_calls([mismatched],[crossed_row],[(0,10)],pins)
        except ValueError as error:
            assert 'publication differs' in str(error),error
        else:
            raise AssertionError('crossing Save ignored contradictory publication')
        _,measured_rows,_=check_started_calls([mismatched],[crossed_row],[(10,15)],pins)
        assert not measured_rows
        off_duty_example=mismatched._replace(command="printf '%s' scripts/crew-tooling/chores/commit-push.sh")
        for checked_calls,checked_rows,spans,message in (
            ([off_duty_example],[dict(crossed_row,blob='c'*40,invocation=None)],[(10,15)],'unsafe commit-push receipt'),
            ([crossing_save],[dict(crossed_row,stage='unlisted',exit=81)],[(0,10)],'unmapped commit-push outcome'),
            ([saved_calls[1]],[dict(saved_rows[1],stage='unlisted',exit=81)],
             [(saved_calls[1].t0,saved_calls[1].t0+1)],'unmapped ci-wait outcome'),
        ):
            try:
                check_started_calls(checked_calls,checked_rows,spans,pins)
            except ValueError as error:
                assert message in str(error),error
            else:
                raise AssertionError(f'ignored unsafe receipt: {message}')
        open_ci=saved_calls[1]._replace(t1=0)
        pending,measured_rows,_=check_started_calls([open_ci],[saved_rows[1]],[(0,10000)],pins)
        assert pending==[open_ci] and not measured_rows
        pause=first_pause([({'line':159},CI,79,16),({'line':160},CI,80,17),({'line':408},CI,204,17)])
        assert pause=={'line':160,'chain':CI,'attempts':80,'mistakes':17}
        assert first_pause([({'line':160},CI,80,16)]) is None
        stage_times={r['script']:r['t'] for r in saved_rows}
        ordinary_call=Call('ordinary',999,'bash scripts/crew-tooling/chores/ci-wait.sh '+sha,
                           False,'','old',max(stage_times.values())+100,max(stage_times.values())+110)
        ordinary=dict(saved_rows[1],script='ci-wait',ci_target=sha,t=ordinary_call.t0+3,stage='timeout',exit=2,
                      blob=ci_blob,blob_attested=False,invocation=None,line=max(r['line'] for r in saved_rows)+1)
        result=measure([[*saved_calls,ordinary_call]],[*saved_rows,ordinary],verified_save_blob=blob,verified_ci_blob=ci_blob)
        assert result[3][CI]==205 and result[1][CI]['unexpected-ci-version']==0
        assert measure.notes[CI+': ordinary fallback receipts']==1
        assert len(verified_prefix([*saved_calls,ordinary_call],[*saved_rows,ordinary],measure.first_ci[203])[1])==measure.first_ci[203]['line']
        print('PASS: missing settled wait blocks the verdict and cutoff, and a matched crossing Save retains its hard stop')
        print('PASS: literal receipt IDs preserve 17 of 79 CI timeouts and the hard stop on a Save with no matching command')
        print('PASS: same-second append order freezes 204 of 205 waits, and duty boundaries exclude in-flight calls')
        sys.exit(0)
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
    jobs='\n'.join(sorted(CI_SUCCESS_ROW_SETS[0]))   # the four-job set, before the B-CI-SPLIT-SLOW-TESTS cut-over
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
    # B-CI-SPLIT-SLOW-TESTS P-4: the six-job set after the cut-over counts the same way, so neither set passes vacuously.
    six='\n'.join(sorted(CI_SUCCESS_ROW_SETS[1])); six_green=f'{six}\nCI GREEN 6/6 {"a"*40}'
    for command in (wait,variable_wait):
        extra=[]
        for index in range(79,83):
            extra.extend([('fixture',index,'git push',False,''),('fixture',index,command,False,six_green)])
        _,errors,_,completed,_=measure([failed_waits+extra])
        assert completed[CI]==83 and errors[CI]['mistake']==17
    six_false=six_green.replace('Mutation tests (birth cap)\tsuccess','Mutation tests (birth cap)\tskipped')
    _,_,_,completed,_=measure([failed_waits+[('fixture',79,'git push',False,''),('fixture',79,variable_wait,False,six_false)]])
    assert completed[CI]==79
    assert not ci_green_refs(f'{jobs}\nCI GREEN 6/6 {"a"*40}') and not ci_green_refs(f'{six}\nCI GREEN 4/4 {"a"*40}')
    print('PASS: six stamped successes after the cut-over also preserve 83 CI attempts; a skipped job, or a count that does not match its rows, does not count')
    # B-CI-SPLIT-SLOW-TESTS P-10: the seven-job set counts the same way; six rows under a 7/7 line, or seven under 6/6, do not.
    seven='\n'.join(sorted(CI_SUCCESS_ROW_SETS[2])); seven_green=f'{seven}\nCI GREEN 7/7 {"a"*40}'
    for command in (wait,variable_wait):
        extra=[]
        for index in range(79,83):
            extra.extend([('fixture',index,'git push',False,''),('fixture',index,command,False,seven_green)])
        _,errors,_,completed,_=measure([failed_waits+extra])
        assert completed[CI]==83 and errors[CI]['mistake']==17
    seven_false=seven_green.replace('Mutation tests (Token Watch P10)\tsuccess','Mutation tests (Token Watch P10)\tskipped')
    _,_,_,completed,_=measure([failed_waits+[('fixture',79,'git push',False,''),('fixture',79,variable_wait,False,seven_false)]])
    assert completed[CI]==79
    assert not ci_green_refs(f'{six}\nCI GREEN 7/7 {"a"*40}') and not ci_green_refs(f'{seven}\nCI GREEN 6/6 {"a"*40}')
    print('PASS: seven stamped successes after P-10 also preserve 83 CI attempts; a skipped seventh job, or a count that does not match its rows, does not count')
    # r13: the same week with clocks and a ledger. Push i lands at 1000*i; its wait runs from +10 to +310 s.
    def row(t,stage,clone='old',script='ci-wait',head=''):
        return dict(t=t,head=head,script=script,clone=clone,stage=stage,exit=0 if stage in('green','pushed') else 1)
    def push(i): return ('fixture',i,'git push',False,'','old',1000*i,1000*i+5)
    def wait_at(i,command,out,t0=None,t1=None,clone='old'):
        return ('fixture',i,command,False,out,clone,1000*i+10 if t0 is None else t0,1000*i+310.4 if t1 is None else t1)
    usage='CHORE-FAIL ci-wait stage=usage: bad SHA'
    week=[]; rows=[]
    for i in range(79):
        out=usage if i<17 else green
        week+=[push(i),wait_at(i,variable_wait,out)]; rows.append(row(1000*i+310,'usage' if i<17 else 'green'))
    def ci(events,rows_):
        _,e,_,d,_=measure([events],rows_); return d[CI],e[CI]
    n,e=ci(week,rows); assert (n,e['mistake'])==(79,17) and verdict(n,e['mistake'],49,385)=='PAUSE'
    replay=[x for i in range(79,83) for x in (push(i),wait_at(i,'Get-Content saved.log',green,1000*i+10,1000*i+11))]
    n,e=ci(week+replay,rows); assert (n,e['mistake'])==(79,17) and verdict(n,e['mistake'],49,385)=='PAUSE'
    n12=measure([week+replay])[3][CI]; assert n12==83                       # the r12 fault, shown present without the ledger
    real=[x for i in range(79,83) for x in (push(i),wait_at(i,variable_wait,green))]
    n,e=ci(week+real,rows+[row(1000*i+310,'green') for i in range(79,83)]); assert (n,e['mistake'])==(83,17)
    n,_=ci(week+[push(79),wait_at(79,'Get-Content saved.log','')],rows); assert n==79                     # an empty saved log
    n,e=ci(week+[push(79),wait_at(79,'Get-Content saved.log',cancellation)],rows); assert (n,e['ci-cancelled-before-jobs'])==(79,0)
    n,_=ci([push(0),wait_at(0,wait,green),push(1),wait_at(1,wait,green,305,310.2)],[row(310,'green')]); assert n==1   # one row, two commands
    n,_=ci([push(0),wait_at(0,wait,green)],[row(310,'green',clone='new')]); assert n==0                    # the wrong folder
    side=[push(0),wait_at(0,wait,green),('other',0,'git push',False,'','old',0,5),('other',1,wait,False,green,'old',10,310.6)]
    n,_=ci(side,[row(310,'green'),row(310,'green')]); assert n==2      # two waits side by side
    # Langston item 5: a replay inside the genuine wait's own second. One row is one wait, whichever command holds it.
    for near in (309.9,310.1,310.5):
        n,_=ci([push(0),wait_at(0,variable_wait,green),wait_at(0,'cat saved.log',green,near,near+.3)],[row(310,'green')]); assert n==1
    n,_=ci([push(0),wait_at(0,variable_wait,green),push(1),wait_at(1,'cat saved.log',green,310.5,310.8)],[row(310,'green')]); assert n==1
    # Langston Step 4 item 1: a replay of ANOTHER commit's log in the same second loses to the command that shows the row's commit.
    mine_,=ci_green_refs(green); other=green.replace(mine_,'b'*40)
    pair=[Call(*wait_at(0,'cat saved.log',other,310.0,310.2)),Call(*wait_at(0,'bash "$W" "$S"',green))]
    holder=lambda r: [i for i,v in prove(pair,[r]).items() if v]; assert (holder(row(310,'green',head=mine_)),holder(row(310,'green')))==([1],[0])
    # Two waits side by side, HEAD on the later one's commit: each keeps its own row.
    side=[Call(*wait_at(0,'bash "$W" "$S"',other,10,200.4)),Call(*wait_at(1,'bash "$W" "$S"',green,20,310.4))]
    assert {i:len(v) for i,v in prove(side,[row(200,'green',head=mine_),row(310,'green',head=mine_)]).items()}=={0:1,1:1}
    still=f'CHORE-FAIL ci-wait stage=timeout: CI still running on {"a"*40} after 300s: run 1 in_progress'
    n,_=ci([push(0),wait_at(0,'cat saved.log',still,309.9,310.2)],[row(310,'timeout')]); assert n==0       # too short to have waited 300 s
    n,e=ci([push(0),wait_at(0,variable_wait,still)],[row(310,'timeout')]); assert (n,e['mistake'],e['still-running-wait'])==(1,0,1)
    table='Test Suite in_progress \r\nBuild completed success\r\n'
    for command,want in (('gh run view 1; if(1){ exit 3 }','still-running-check'),('gh run view 1; Get-Command rg','mistake')):
        n,e=ci([push(0),('fixture',0,command,True,'Exit code 3\n'+table,'old',10,12)],[]); assert (n,e[want],sum(e.values()))==(1,1,1)
    hidden=[('fixture',0,'bash scripts/crew-tooling/chores/commit-push.sh m f | tail -1',False,'GUARDS','old',0,9)]
    _,e,_,d,_=measure([hidden],[row(8,'guard',script='commit-push')]); assert (d[SAVE],e[SAVE]['mistake'])==(0,1)   # a pipe hid the exit
    _,e,_,d,_=measure([hidden],[row(8,'pushed',script='commit-push')]); assert (d[SAVE],sum(e[SAVE].values()))==(1,0)
    print('PASS: ledger proof. 79/17 stays a pause with saved logs replayed; 83/17 with four genuine waits; empty log, copied cancellation, one row for two commands, wrong folder, same-second replay, still running on each side, piped exit code')
    sys.exit(0)

files=0
# KD-246 (Kyle 2026-12-16): the measure must read BOTH crews. --crew claude (default, reproduces the 12-01..12-07
# baseline) | codex | both. Each source yields the same event: (stream, turn, command, is_error, result text).
CREW=sys.argv[sys.argv.index('--crew')+1] if '--crew' in sys.argv else 'claude'
S=args[0] if len(args)>0 else S; E=args[1] if len(args)>1 else E
FOLDERS=['old','new','analyst','infra']


def utc_stamp(value):
  parsed = datetime.fromisoformat(value)
  return parsed.replace(tzinfo=timezone.utc) if parsed.tzinfo is None else parsed.astimezone(timezone.utc)


def ledger_rows():
  out=[]
  with open(os.path.expanduser('~/.claude/chore-runs.jsonl'),encoding='utf-8') as f:
    for line_number, record in enumerate(f,1):
      d=json.loads(record); clone=d['clone'].replace('\\','/').rstrip('/').rsplit('DawnTraderV3-',1)[-1].lower()
      if clone in FOLDERS: out.append(dict(d,t=utc_stamp(d['ts']).timestamp(),clone=clone,line=line_number))
  return out


BACKGROUND=re.compile(r'Command running in background with ID')
NOTE_ID=re.compile(r'<tool-use-id>(\w+)</tool-use-id>')
no_finish=0
def claude_events(start,end):
  # t0 = the call, t1 = its result. A background command's result only says it started, so its finish is the first task
  # notification naming it. Calls repeated in a forked or resumed transcript carry the same id and count once.
  global files,no_finish
  seen=set()
  for name in FOLDERS:
    for f in sorted(glob.glob('C--DawnTraderV3-'+name+'/*.jsonl')):
      files+=1; pend={}; got=[]; finish={}
      for l in open(f,encoding='utf-8',errors='ignore'):
        try: d=json.loads(l)
        except: continue
        ts=d.get('timestamp','')
        if not ts or not (start <= utc_stamp(ts) < end): continue
        now=utc_stamp(ts).timestamp()
        if '<task-notification>' in l:
          for t in NOTE_ID.findall(l): finish.setdefault(t,now)
        m=d.get('message') or {}
        for x in (m.get('content') or []) if isinstance(m.get('content'),list) else []:
          if not isinstance(x,dict): continue
          if x.get('type')=='tool_use' and x.get('name')=='Bash' and x.get('id') not in seen:
            seen.add(x.get('id')); pend[x.get('id')]=(x['input'].get('command',''),m.get('id') or d.get('uuid'),now)
          elif x.get('type')=='tool_result' and x.get('tool_use_id') in pend:
            c,t,t0=pend.pop(x['tool_use_id']); got.append((x['tool_use_id'],f,t,c,bool(x.get('is_error')),text(x),t0,now))
      for i,g,t,c,e,r,t0,t1 in got:
        if BACKGROUND.search(r):
          if i in finish: t1=finish[i]
          elif SCRIPT.search(c): no_finish+=1
        yield g,t,c,e,r,name,t0,t1
def codex_events(start,end,include_crossing=False):
  # Codex keeps every shell command in ~/.codex/thread_history_1.sqlite (item_type commandExecution: command, cwd,
  # exitCode, aggregatedOutput). Only the four building folders are read; other projects' threads are never opened.
  global files
  import sqlite3
  db=os.path.expanduser('~/.codex/thread_history_1.sqlite')
  con=sqlite3.connect(f'file:{db}?mode=ro',uri=True)
  cwds=['C:\\DawnTraderV3-'+x for x in FOLDERS]
  lower="(created_at_ms >= ? or completed_at_ms >= ?)" if include_crossing else "created_at_ms >= ?"
  q=("select thread_id,turn_id,started_at_ms,completed_at_ms,item_json from thread_items where item_type='commandExecution' "
     f"and {lower} and created_at_ms < ? "
     "and json_extract(item_json,'$.cwd') in (?,?,?,?) order by thread_id,created_at_ms")
  first_ms=start.timestamp()*1000
  bounds=[first_ms,first_ms] if include_crossing else [first_ms]
  seen=set()
  for th,tu,t0,t1,j in con.execute(q,[*bounds,end.timestamp()*1000,*cwds]):
    if th not in seen: seen.add(th); files+=1
    d=json.loads(j); rc=d.get('exitCode'); e=(rc not in (0,None)) or d.get('status') in ('failed','declined')
    # Same shape as a Claude error result, so sort() reads both crews alike.
    r=f"Exit code {rc}\n{d.get('aggregatedOutput') or ''}" if e else (d.get('aggregatedOutput') or '')
    yield th,tu,d.get('command',''),e,r,d['cwd'].rsplit('-',1)[-1].lower(),(t0 or 0)/1000,(t1 or 0)/1000
srcs={'claude':[claude_events],'codex':[codex_events],'both':[claude_events,codex_events]}[CREW]
def window(S,E,verified_save_blob=None,verified_ci_blob=None,verified_stage_blob=None):
  global files,no_finish
  files=no_finish=0
  window.pause=None
  window.terminal=False
  start,end=utc_stamp(S),utc_stamp(E)
  pins=[verified_stage_blob,verified_save_blob,verified_ci_blob]
  if verified_save_blob and evidence_in:
    with open(evidence_in,'rb') as f:
      payload=f.read()
    evidence=json.loads(payload)
    if evidence['interval']!=[start.isoformat(),end.isoformat()] or evidence['pins']!=pins or evidence['crew']!=CREW:
      sys.exit('Frozen evidence does not match the requested interval, crew and blobs')
    if evidence.get('baseline')!=VERIFIED_BASELINE:
      sys.exit('Frozen evidence does not bind the registered comparison population')
    events=[[Call(*event) for event in evidence['calls']]]; rows=evidence['rows']
    try:
      require_verified_evidence(events[0],rows)
      settled=[(Call(*event),row) for event,row in evidence['settlement']]
      if settled:
        check_started_calls([event for event,_ in settled],[row for _,row in settled],evidence['duty'],
                            dict(zip(('stage','commit-push','ci-wait'),pins)))
    except ValueError as error:
      sys.exit(str(error))
    files=len({call[0] for call in events[0]})
    window.pause=evidence['first_pause']
    window.terminal=True
    print(f"FROZEN EVIDENCE SHA-256 {hashlib.sha256(payload).hexdigest()} cutoff receipt line {evidence['cutoff_line']}")
  else:
    events=([list(codex_events(start,end,include_crossing=True))] if verified_save_blob and CREW=='codex'
            else [list(source(start,end)) for source in srcs])
    # Read across the right boundary only far enough to reconcile a command that started
    # inside it. The duty slice still excludes late rows from the measured population.
    ledger_end=max(end.timestamp(),max((e[7] for e in events[0]),default=0)+1) if verified_save_blob else end.timestamp()
    rows=[r for r in ledger_rows() if start.timestamp()<=r['t']<ledger_end and (CREW=='both' or r.get('crew')==CREW)]
  if verified_save_blob and not evidence_in:
    backstop=VERIFIED_BACKSTOP.timestamp()
    spans=[(lo,min(hi,backstop)) for lo,hi in verified_spans(start.timestamp(),end.timestamp()) if lo<backstop]
    source_calls=[Call(*e) for e in events[0]]
    try:
      pending,rows,proof=check_started_calls(source_calls,rows,spans,dict(zip(('stage','commit-push','ci-wait'),pins)))
      calls,rows=verified_duty_slice(source_calls,rows,spans,require_invocation=True)
      require_verified_evidence(calls,rows)
    except ValueError as error:
      sys.exit(str(error))
    events=[calls]
    stop=None
    result=measure(events,rows,verified_save_blob,verified_ci_blob,verified_stage_blob)
    if any(result[1][chain][reason] for chain in (SAVE,CI)
           for reason in ('unmapped-stage','push-unconfirmed','unexpected-save-version','unexpected-ci-version')):
      sys.exit('Verified result and cutoff withheld. Reconcile Save and CI stages, push confirmation and script versions.')
    limit=ci_limit or VERIFIED_MINIMUM[CI]
    stop=measure.first_ci[limit-1] if len(measure.first_ci)>=limit else None
    pause=first_pause(measure.rate_progress)
    if pause and (stop is None or pause['line']<=stop['line']):
      window.pause=pause
      stop=next(r for r in rows if r['line']==pause['line'])
    if stop:
      events[0],rows=verified_prefix(calls,rows,stop)
      print(f"MEASUREMENT CUTOFF at ledger line {stop['line']}, {stop['ts']}, clone {stop['clone']}")
    window.terminal=bool(stop) or end>=VERIFIED_BACKSTOP
    unsettled=[e for e in pending if stop is None or e.t0<stop['t']+1]
    if window.terminal and unsettled:
      for e in unsettled:
        print(f"OUTSTANDING CHORE {e.clone}, {e.turn}, {pinned_launches(e.command)}")
      sys.exit('Cutoff provisional. Settle outstanding Save or CI evidence before a terminal grade.')
    if evidence_out:
      if not window.terminal:
        sys.exit('The interval has reached neither its stop condition nor the hard backstop.')
      counted={r['line'] for r in rows}
      settlement=[(e,r) for e,r in proof if r['line'] not in counted and (stop is None or e.t0<stop['t']+1)]
      evidence={'interval':[start.isoformat(),end.isoformat()],'crew':CREW,'pins':pins,'duty':spans,
                'cutoff_line':stop['line'] if stop else None,'calls':events[0],'rows':rows,
                'baseline':VERIFIED_BASELINE,'first_pause':window.pause,'settlement':settlement}
      payload=json.dumps(evidence,ensure_ascii=False,sort_keys=True).encode('utf-8')
      with open(evidence_out,'xb') as f:
        f.write(payload)
      print(f"FROZEN EVIDENCE SHA-256 {hashlib.sha256(payload).hexdigest()} cutoff receipt line {evidence['cutoff_line']}")
  shell=measure(events)[1::2]          # r12 reading of the same events: errors, attempts
  calls,err,turns,done,samples=measure(events,rows,verified_save_blob,verified_ci_blob,verified_stage_blob); notes=measure.notes; checks=measure.checks
  if verified_save_blob and evidence_in and first_pause(measure.rate_progress)!=window.pause:
    sys.exit('Frozen evidence does not reproduce the first pause')
  print(f'\ncrew {CREW} · window {S}..{E} · streams read {files} (Claude transcript files / Codex threads in the four building folders; turns outside the window are skipped)')
  print(f'run ledger: {len(rows)} rows in the window, {notes.pop("rows matched",0)} matched to a command; background chore commands with no recorded finish {no_finish}; {dict(notes)}')
  print('chain | completed attempts (shell-only count) | Bash calls | turns | mistakes (shell-only count) | still running: wait / check | traffic / environment / intentional / probe | newly caught | CI cancelled before jobs | unmapped stage / push unconfirmed / unexpected save or CI version | commands per attempt | turns per attempt | mistakes per 100 attempts')
  print('A chain with 0 completed attempts prints n/a: no measurement, not a rate of 0. An attempt is one push, so repeat commands to repair a failure raise commands per attempt: that is where repair work is counted.')
  for k in MECH:
    n=done[k]; e=err[k]; r=lambda x: f'{x/n:.2f}' if n else 'n/a'
    rate=f"{100*e['mistake']/n:.1f}" if n else 'n/a'
    print(f"{k} | {n} ({shell[1][k]}) | {calls[k]} | {len(turns[k])} | {e['mistake']} ({sum(shell[0][k][x] for x in ('mistake','still-running-wait','still-running-check'))}) | {e['still-running-wait']} / {e['still-running-check']} | "
          f"{e['traffic']} / {e['environment']} / {e['intentional']} / {e['probe']} | {e['newly-caught']} | {e['ci-cancelled-before-jobs']} | "
          f"{e['unmapped-stage']} / {e['push-unconfirmed']} / {e['unexpected-save-version']+e['unexpected-ci-version']} | {r(calls[k])} | {r(len(turns[k]))} | {rate}")
  if done['CI answered']: print(
    f"CI attempts that got a final result: {done['CI answered']} of {done[CI]}; commands per answered attempt {calls[CI]/done['CI answered']:.2f}"
    +('' if rows else ' (no ledger in this window: an answer that arrived in a later notification is not seen, so this can undercount)'))
  for f,t,c,r in checks: print(f'STILL-RUNNING CHECK, to be read by hand: {str(f)[-40:]} {t} | {c[-120:]!r} -> {r[-120:]!r}')
  if NS:
    random.seed(20261215)
    for c,r,cl in random.sample(samples,min(NS,len(samples))): print(f'[{cl}] CMD: {c}\n        RES: {r}')
  return done,err


def verified_blob(flag):
  if flag not in sys.argv: return None
  i=sys.argv.index(flag)+1
  if CREW=='both' or i>=len(sys.argv) or not re.fullmatch(r'[0-9a-f]{40}',sys.argv[i]):
    sys.exit(f'{flag} requires a full blob SHA and one crew')
  return sys.argv[i]


verified_save_blob=verified_blob('--verified-save-blob')
verified_ci_blob=verified_blob('--verified-ci-blob')
verified_stage_blob=verified_blob('--verified-stage-blob')
if any((verified_save_blob,verified_ci_blob,verified_stage_blob)) and not all((verified_save_blob,verified_ci_blob,verified_stage_blob)):
  sys.exit('Verified measurement requires the stage, save and CI script blobs')

def flag_value(flag):
  return sys.argv[sys.argv.index(flag)+1] if flag in sys.argv else None


def verified_spans(start,end):
  duty=[sys.argv[i+1] for i,token in enumerate(sys.argv) if token=='--verified-duty']
  if not duty:
    return [(start,end)]
  spans=[]
  for interval in duty:
    left,right=interval.split('/',1)
    span=(utc_stamp(left).timestamp(),utc_stamp(right).timestamp())
    if not start<=span[0]<span[1]<=end or (spans and spans[-1][1]>span[0]):
      sys.exit('Verified duty spans must be chronological, non-overlapping and within the run')
    spans.append(span)
  return spans


ci_limit=int(flag_value('--verified-ci-limit') or 0)
evidence_out=flag_value('--verified-evidence-out')
evidence_in=flag_value('--verified-evidence-in')
if any((ci_limit,evidence_out,evidence_in,'--verified-duty' in sys.argv)) and (not verified_save_blob or CREW!='codex'):
  sys.exit('Verified cutoff, duty and evidence options require a pinned Codex run')
if ci_limit not in (0,VERIFIED_MINIMUM[CI]) or (evidence_in and (ci_limit or evidence_out or '--verified-duty' in sys.argv)):
  sys.exit('Use either live verified cutoff options or a frozen evidence file')

if verified_save_blob:
  if '--baseline' in sys.argv:
    i=sys.argv.index('--baseline')
    supplied=[utc_stamp(value) for value in sys.argv[i+1:i+3]]
    if supplied!=[utc_stamp(value) for value in VERIFIED_BASELINE['interval']]:
      sys.exit('KD-296 requires the registered November 25 to December 2 baseline')
  od,oe=window(S,E,verified_save_blob,verified_ci_blob,verified_stage_blob)
  print('\nKD-296 | baseline mistakes/attempts | observed mistakes/attempts | disposition')
  for label,chain,kinds in ((SAVE,SAVE,('mistake',)),
                            (CI,CI,('mistake','still-running-wait','still-running-check')),
                            ('CI split',CI,('mistake',))):
    b,n=VERIFIED_BASELINE[label]
    attempts=od[chain]
    mistakes=sum(oe[chain][kind] for kind in kinds)
    if label==chain and window.pause and window.pause['chain']==chain:
      hit=window.pause
      status=f"PAUSE at {hit['mistakes']}/{hit['attempts']} (receipt line {hit['line']})"
    elif window.terminal and attempts<VERIFIED_MINIMUM[chain]:
      status=f'ungraded, requires {VERIFIED_MINIMUM[chain]} eligible attempts'
    else:
      status=verdict(attempts,mistakes,b,n) if attempts>=79 else 'below the minimum, no verdict'
    print(f'{label} | {b}/{n} | {mistakes}/{attempts} | {status}')
elif '--baseline' in sys.argv:
  # Every rule is published, including the one that breaches (Langston 1585148626013917257 item 2).
  i=sys.argv.index('--baseline'); bd,be=window(sys.argv[i+1],sys.argv[i+2]); od,oe=window(S,E,verified_save_blob,verified_ci_blob,verified_stage_blob)
  W,K='still-running-wait','still-running-check'
  print('\nPAUSE RULE: mistakes > expected + 2*sqrt(expected), once expected reaches 10. chain and rule | baseline | observed | expected | line | verdict')
  for label,chain,base,obs in (
      ('save/sync',SAVE,(),()),('comms',COMMS,(),()),
      ('CI as registered (still running is a mistake on both sides)',CI,(W,K),(W,K)),
      ('CI, only the wrapper timeout removed (not like for like: the baseline keeps its own)',CI,(W,K),(K,)),
      ('CI, still running removed on both sides',CI,(),())):
    b=be[chain]['mistake']+sum(be[chain][x] for x in base); o=oe[chain]['mistake']+sum(oe[chain][x] for x in obs)
    if not bd[chain] or not od[chain]: print(f'{label} | no attempts'); continue
    if any(errors[chain][kind] for errors in (be,oe) for kind in ('unmapped-stage','push-unconfirmed','unexpected-save-version','unexpected-ci-version')):
      print(f'{label} | {b} of {bd[chain]} | {o} of {od[chain]} | ungraded: check unmapped stages, push confirmation and script versions'); continue
    x,l=line(od[chain],b,bd[chain]); print(f'{label} | {b} of {bd[chain]} | {o} of {od[chain]} | {x:.1f} | {l:.1f} | {verdict(od[chain],o,b,bd[chain])}')
else:
  window(S,E,verified_save_blob,verified_ci_blob,verified_stage_blob)
