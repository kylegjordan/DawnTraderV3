import json,glob,os,collections,re

CI_GREEN = re.compile(r'CI GREEN 4/4 ([0-9a-f]{40})[ \t]*')
CI_JOBS = {'TypeScript Check (baseline gate)', 'Test Suite', 'Build', 'Docker Build'}
CI_SUCCESS_ROWS = {f'{job}\tsuccess' for job in CI_JOBS}


def ci_green_refs(output):
    refs = set()
    if 'CI GREEN 4/4 ' not in output:
        return refs
    lines = output.splitlines()
    for index, line in enumerate(lines[4:], 4):
        summary = CI_GREEN.fullmatch(line)
        if summary and set(lines[index - 4:index]) == CI_SUCCESS_ROWS:
            refs.add(summary[1])
    return refs


def cat(name,inp):
    s=json.dumps(inp)
    if name=='Bash':
        c=inp.get('command','')
        # B-WORKFLOW-TRIM OBJ-7: the chore scripts keep their chain's category, so before/after compare like with like
        if re.search(r'chores/(stage|commit-push)\.sh',c): return 'git save/sync'
        if re.search(r'chores/ci-wait\.sh',c): return 'CI'
        if re.search(r'chores/(post|rearm-watcher)\.sh',c): return 'comms (Discord, wake watcher)'
        if re.search(r'cc-send|discord-cc-bridge|cc-discord-inbox|cc-wake',c): return 'comms (Discord, wake watcher)'
        if re.search(r'dt-deploy|pm2 ',c): return 'deploy'
        if re.search(r'gh(\.exe)?"? run|gh run',c): return 'CI'
        if re.search(r'dt-sql|dt-api|188\.245\.193\.8|journalctl',c): return 'staging reads (DB, logs, API)'
        if re.search(r'npm (run )?test|vitest|tsc|node --test|pytest|npx ',c): return 'tests and type checks'
        if re.search(r'\bgit\b',c):
            if re.search(r'git (add|commit|push|fetch|pull|status|rev-list|stash)',c): return 'git save/sync'
            return 'git reading history/diffs'
        if re.search(r'1-system-manual|Claude Comms|MEMORY|\.claude/',c): return 'governance/records/memory'
        return 'other shell'
    if name in ('Read','Edit','Write','Grep','Glob'):
        p=inp.get('file_path') or inp.get('path') or ''
        if re.search(r'1-system-manual|Claude Comms|MEMORY|\.claude[/\\]memory|CLAUDE\.md|CONDUCT',p): return 'governance/records/memory'
        if name in ('Edit','Write'): return 'code edits'
        return 'code reading/search'
    if name=='Agent': return 'helpers'
    if name.startswith('mcp__claude-in-chrome') or 'Browser' in name: return 'browser checks'
    if name.startswith('mcp__ccd') or name in ('TaskStop','ToolSearch','CronCreate','CronList','CronDelete'): return 'app/plan/housekeeping'
    return 'other tools'
tot=collections.Counter(); ctx=collections.Counter(); notool=0; ntot=0
for folder in ['C--DawnTraderV3-old','C--DawnTraderV3-new','C--DawnTraderV3-analyst','C--DawnTraderV3-infra']:
    seen={}
    for f in glob.glob(folder+'/*.jsonl'):
        for l in open(f,encoding='utf-8',errors='ignore'):
            if '"assistant"' not in l: continue
