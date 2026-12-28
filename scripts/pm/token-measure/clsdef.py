import json,glob,os,collections,re

# ci-wait.sh prints one "<job>\t<conclusion>" row per job, then "CI GREEN <n>/<n> <sha>" with n = its job count.
# Every job set CI has had is listed, oldest first, so transcripts from before a cut-over still classify
# (B-CI-SPLIT-SLOW-TESTS P-4: four jobs before its cut-over, six after it, seven after its P-10 job).
CI_JOB_SETS = (
    ('TypeScript Check (baseline gate)', 'Test Suite', 'Build', 'Docker Build'),
    ('TypeScript Check (baseline gate)', 'Test Suite', 'Build', 'Docker Build',
     'Mutation tests (dt-sql)', 'Mutation tests (birth cap)'),
    ('TypeScript Check (baseline gate)', 'Test Suite', 'Build', 'Docker Build',
     'Mutation tests (dt-sql)', 'Mutation tests (birth cap)', 'Mutation tests (Token Watch P10)'),
)
CI_SUCCESS_ROW_SETS = tuple(frozenset(f'{job}\tsuccess' for job in jobs) for jobs in CI_JOB_SETS)
CI_GREEN = re.compile(r'CI GREEN ([0-9]+)/\1 ([0-9a-f]{40})[ \t]*')


def ci_green_refs(output):
    """The shas ci-wait.sh reported green: a summary line whose n rows immediately above it are
    exactly the success rows of a known n-job set, in any order."""
    refs = set()
    if 'CI GREEN ' not in output:
        return refs
    lines = output.splitlines()
    for index, line in enumerate(lines):
        summary = CI_GREEN.fullmatch(line)
        if not summary:
            continue
        n = int(summary[1])
        if index >= n and any(len(rows) == n and set(lines[index - n:index]) == rows for rows in CI_SUCCESS_ROW_SETS):
            refs.add(summary[2])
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
